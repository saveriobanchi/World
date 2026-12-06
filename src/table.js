/* =====================================================================
   THE TABLE · Fate's hand, laying omens, the red thread, genesis,
   and the atlas of years
   ===================================================================== */
let casting=null;   // {k, hover} while an omen is being laid
let scrub=null;     // the atlas turned back: {y, o, names, cells, sx, sy, era}
const roman0=n=>n===0?'0':roman(n);
const cardArt=k=>(ART.arcana&&ART.arcana[k])||'';

/* ---------- the hand ---------- */
let handKey='';
function renderHand(force){
  if(!S||!S.fate)return;
  const hand=S.fate.hand,key=hand.join()+'|'+(casting?casting.k:'')+'|'+S.fate.next+'|'+(S.year>=S.fate.next);
  if(!force&&key===handKey)return;handKey=key;
  const n=hand.length,mid=(n-1)/2;
  $('#hand').innerHTML=hand.map((k,i)=>{const A=ARCANA[k];
    return`<button type="button" class="omen${casting&&casting.k===k?' on':''}" role="listitem" data-k="${k}" style="--r:${((i-mid)*4.5).toFixed(1)}deg;--y:${(Math.abs(i-mid)**1.6*4).toFixed(1)}px;--x:${i*46}px;z-index:${i+1}" aria-label="${A.n}. ${A.say}">
      <img src="${cardArt(k)}" alt="" draggable="false"><span class="o-num">${roman0(A.num)}</span><span class="o-nm">${A.n.replace(/^The /,'')}</span></button>`}).join('')
    ||`<div class="hand-empty"><img src="${cardArt('back')}" alt=""><span>The deck is shuffling</span></div>`;
  $('#hand').style.setProperty('--w',`${Math.max(1,n-1)*46+108}px`);
  const yrs=S.fate.next-S.year;
  $('#omenNext').innerHTML=fateEvery()>1000?'<i>You have chosen only to watch</i>':
    n>=HAND_MAX?'<span class="lz-h">Your hand is full</span>':
    `<span class="lz-h">Next omen</span><i>${yrs<=0?'within the year':'in '+yrs+' year'+(yrs===1?'':'s')}</i>`;
}
$('#hand').addEventListener('click',e=>{const b=e.target.closest('.omen');if(!b)return;if(casting&&casting.k===b.dataset.k)endCast();else beginCast(b.dataset.k)});

/* ---------- laying an omen ---------- */
function beginCast(k){
  if(scrub)clearScrub();
  casting={k,hover:null};const A=ARCANA[k];
  const el=$('#cast');
  el.innerHTML=`<img class="cast-art" src="${cardArt(k)}" alt="">
    <div class="cast-txt"><div class="lz-h">Arcanum ${roman0(A.num)}</div><h3>${A.n}</h3><p class="say">${A.say}</p>
    <p class="cast-how" id="castHow">${A.on==='w'?'This omen falls on every land at once.':`Choose ${ON_WORD[A.on]} on the map.`}</p>
    <div class="cast-acts">${A.on==='w'?'<button type="button" class="btn-line thread" id="castWorld"><span>Lay it on the world</span></button>':''}<button type="button" class="btn-line" id="castCancel"><span>Keep it for now</span></button></div></div>`;
  el.hidden=false;$('#app').classList.add('casting');renderHand(true);
  $('#castCancel').onclick=endCast;if($('#castWorld'))$('#castWorld').onclick=()=>layOmen(null);
}
function endCast(){casting=null;$('#cast').hidden=true;$('#app').classList.remove('casting');$('#tip').hidden=true;renderHand(true)}
function castHover(c,mx,my){
  if(!casting)return;const A=ARCANA[casting.k];if(A.on==='w')return;
  casting.hover=c?omenTarget(casting.k,c.cell):null;const h=casting.hover;
  const tip=$('#tip');
  if(!c||!h){tip.hidden=true;return}
  let what='';if(h.ok){const t=h.target;what=t.s?t.s.name:t.r?t.r.name:near(t.cell%W,(t.cell/W)|0).replace(/^\w/,m=>m.toUpperCase())}
  tip.innerHTML=h.ok?`<span class="hc-ico" style="--d:var(--thread)">${emb('fate')}</span><b>${A.n}</b><span class="k">upon ${what}</span>`:`<span class="hc-ico" style="--d:var(--bone-3)">${emb('fate')}</span><b>${A.n}</b><span class="k">${h.why}</span>`;
  tip.hidden=false;
  if(mx!=null){const tw=tip.offsetWidth,tht=tip.offsetHeight;tip.style.left=clamp(mx+18,4,cw-tw-4)+'px';tip.style.top=clamp(my+18,4,ch-tht-4)+'px'}
}
function layOmen(c){
  if(!casting)return;const k=casting.k,res=castOmen(k,c?c.cell:null);
  if(!res.ok){const how=$('#castHow');if(how){how.textContent=res.why;how.classList.add('warn')}return}
  // the card flies from the hand to where it fell
  const src=$(`#hand .omen[data-k="${k}"]`)||$('#cast .cast-art');
  if(src&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    const r=src.getBoundingClientRect(),s=base*view.z,tx=res.x!=null?view.ox+(res.x+.5)*s:cw/2,ty=res.y!=null?view.oy+(res.y+.5)*s:ch/2;
    const f=document.createElement('img');f.src=cardArt(k);f.className='omen-fly';Object.assign(f.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});document.body.appendChild(f);
    f.animate([{transform:'none',opacity:1},{transform:`translate(${tx-r.left-r.width/2}px,${ty-r.top-r.height/2}px) scale(.25) rotate(8deg)`,opacity:.2}],{duration:700,easing:'cubic-bezier(.5,0,.2,1)'}).onfinish=()=>f.remove();
  }
  if(res.x!=null)setTimeout(()=>fx.push({x:res.x,y:res.y,t:performance.now(),c:'fate',imp:3,omen:1}),600);
  endCast();flushLog();uiDirty=true;Sound.cue&&Sound.cue('fate');save();
}

/* ---------- a new omen arrives ---------- */
function omenArrived(k){
  const A=ARCANA[k],el=document.createElement('div');el.className='herald omen-herald';el.style.setProperty('--d','var(--thread)');
  el.innerHTML=`<img class="oh-art" src="${cardArt(k)}" alt=""><div><span class="yy">An omen comes to your hand</span><b class="oh-nm">${A.n}</b><span class="oh-say">${A.say}</span></div>`;
  el.addEventListener('click',()=>{el.remove();beginCast(k)});
  const box=$('#toasts');box.prepend(el);while(box.children.length>1)box.lastChild.remove();
  setTimeout(()=>{el.classList.add('out');setTimeout(()=>el.remove(),500)},9000);
}

/* ---------- the red thread ---------- */
let threadKey='';
function renderThread(force){
  const el=$('#thread'),T=S&&S.thread;
  if(!T){if(!el.hidden){el.hidden=true;threadKey=''}return}
  const key=T.ref+'|'+T.lines.length+'|'+T.ended+'|'+S.year;if(!force&&key===threadKey)return;threadKey=key;
  const o=threadOf(T.ref)||{},yrs=S.year-T.since;
  const lines=T.lines.filter(l=>l.i>=1||T.lines.length<6).slice(-3).reverse();
  el.innerHTML=`<div class="th-h"><span class="lz-h">The red thread</span><button type="button" class="th-x" id="thCut" aria-label="Let go of the thread" data-tip="Let go"><svg class="i"><use href="#i-x"/></svg></button></div>
    <button type="button" class="th-nm" data-ref="${'rsbg'.includes(T.ref[0])?T.ref:''}">${o.name||T.name}</button>
    <div class="th-sub">${capF(T.kind)}${T.ended?`, the thread ${T.fate==='died'?'ended with a death':'was cut'} in anno ${T.ended}`:`, followed for ${yrs<1?'less than a year':yrs+' year'+(yrs===1?'':'s')}`}</div>
    <div class="th-lines">${lines.map(l=>`<p><span class="th-y">${l.y}</span>${l.t}</p>`).join('')||'<p class="th-quiet">Nothing has happened yet. Wait, and watch.</p>'}</div>`;
  el.hidden=false;
  $('#thCut').onclick=()=>{cutThread();renderThread(true);syncThreadBtn()};
}
function syncThreadBtn(){const b=$('#threadBtn');if(!b)return;const ref=sel&&'rsbg'.includes(sel.t)?sel.t+sel.id:null;b.hidden=!ref;
  const on=!!(ref&&S.thread&&S.thread.ref===ref&&!S.thread.ended);b.setAttribute('aria-pressed',String(on));b.dataset.tip=on?'Let go of the thread':'Follow the red thread'}
$('#threadBtn').addEventListener('click',()=>{if(!sel)return;const ref=sel.t+sel.id;if(S.thread&&S.thread.ref===ref&&!S.thread.ended)cutThread();else followThread(ref);renderThread(true);syncThreadBtn()});

/* ---------- genesis ---------- */
const gform=$('#genesis');
function openGenesis(){
  $('#gName').value='';$('#gName').placeholder='left to chance';$('#gSeed').value='';$('#gSeed').placeholder=String((Math.random()*1e6)|0);
  gform.hidden=false;$('#scrim').hidden=false;$('#settings').hidden=true;$('#settingsBtn').setAttribute('aria-expanded','false');setTimeout(()=>$('#gName').focus(),20);
}
function closeGenesis(){gform.hidden=true;$('#scrim').hidden=true}
for(const grp of $$('#genesis .choice'))grp.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(grp.classList.contains('multi')){const on=b.getAttribute('aria-pressed')==='true';if(on&&grp.querySelectorAll('[aria-pressed="true"]').length===1)return;b.setAttribute('aria-pressed',String(!on))}
  else for(const o of grp.querySelectorAll('button'))o.setAttribute('aria-pressed',String(o===b))});
$('#gCancel').addEventListener('click',closeGenesis);
gform.addEventListener('submit',e=>{e.preventDefault();
  const val=k=>gform.querySelector(`.choice[data-k="${k}"] [aria-pressed="true"]`).dataset.v;
  const cfg={name:$('#gName').value.trim().slice(0,24)||null,land:val('land'),races:[...gform.querySelectorAll('.choice[data-k="races"] [aria-pressed="true"]')].map(b=>b.dataset.v),
    peoples:+val('peoples'),monsters:+val('monsters'),magic:+val('magic'),fate:+val('fate')};
  if(cfg.name)cfg.name=cfg.name.replace(/\b\w/g,m=>m.toUpperCase());
  const sv=($('#gSeed').value.trim()||$('#gSeed').placeholder);let seed=/^\d+$/.test(sv)?(+sv)%2147483647:0;
  if(!seed){for(const ch of sv)seed=(seed*31+ch.charCodeAt(0))>>>0;seed%=2147483647}
  closeGenesis();if(scrub)clearScrub();if(casting)endCast();genesis(seed,cfg);
});

/* ---------- the atlas of years ---------- */
function setScrub(year){
  if(!S.atlas||!S.atlas.length||year>=S.year-4){clearScrub();return}
  const a=atlasAt(year);if(!a){clearScrub();return}
  if(scrub&&scrub.y===a.y)return;
  const o=unrle(a.o),cells={},sx={},sy={};
  for(let i=0;i<N;i++){const v=o[i];if(v<0)continue;cells[v]=(cells[v]||0)+1;sx[v]=(sx[v]||0)+i%W;sy[v]=(sy[v]||0)+((i/W)|0)}
  scrub={y:a.y,o,names:a.n||{},cells,sx,sy,era:a.e};
  $('#scrubLbl').innerHTML=`The atlas as it stood in <b>anno ${a.y}</b>${a.e?`, <i>${a.e}</i>`:''}`;$('#scrubBack').hidden=false;
  $('#app').classList.add('scrubbing');dirtyPol=true;bgKey='';chartDirty=true;
}
function clearScrub(){if(!scrub)return;scrub=null;$('#scrubLbl').textContent='Drag across the years to turn the atlas back';$('#scrubBack').hidden=true;$('#app').classList.remove('scrubbing');dirtyPol=true;bgKey='';chartDirty=true}
$('#scrubBack').addEventListener('click',clearScrub);
(function(){let down=false;const yearAt=e=>{const hs=S&&S.hist;if(!hs||hs.length<2)return null;const r=chartCv.getBoundingClientRect(),pw=chartW-CH_PAD.l-CH_PAD.r;
    return Math.round(hs[0].y+clamp((e.clientX-r.left-CH_PAD.l)/pw,0,1)*(hs[hs.length-1].y-hs[0].y))};
  chartCv.addEventListener('pointerdown',e=>{const y=yearAt(e);if(y==null)return;down=true;chartCv.setPointerCapture(e.pointerId);setScrub(y)});
  chartCv.addEventListener('pointermove',e=>{if(down){const y=yearAt(e);if(y!=null)setScrub(y)}});
  chartCv.addEventListener('pointerup',()=>{down=false});chartCv.addEventListener('pointercancel',()=>{down=false});
})();

/* ---------- called by the frame loop ---------- */
function tableTick(){
  if(!S)return;
  if(X.newOmen){const k=X.newOmen;X.newOmen=null;if(!X.silent)omenArrived(k)}
  renderHand();renderThread();
}
