/* =====================================================================
   THE TABLE · Fate's hand, sealed omens, prophecies, laying omens,
   the red thread, the book of Fate, genesis, the introduction,
   and the atlas of years
   ===================================================================== */
let casting=null;   // {k, hover, valid, vt} while an omen is being laid
let scrub=null;     // the atlas turned back: {y, o, names, cells, sx, sy, era}
const roman0=n=>n===0?'0':roman(n);
const cardArt=k=>(ART.arcana&&ART.arcana[k])||'';
const plateArt=k=>(ART.plate&&ART.plate[k])||cardArt('back');
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const ON_SHORT={s:'on a town',r:'on a realm',l:'on open land',a:'on the wild or the deep',x:'anywhere at all',w:'on the whole world'};

// a wax seal: an uneven red disc pressed with a four-point star
const SEAL=(()=>{let d='';for(let i=0;i<=28;i++){const a=i/28*Math.PI*2,r=18+Math.sin(i*2.7)*1.1+Math.cos(i*1.3)*.8;d+=(i?'L':'M')+(20+Math.cos(a)*r).toFixed(1)+' '+(20+Math.sin(a)*r).toFixed(1)}
  return`<svg class="seal" viewBox="0 0 40 40" aria-hidden="true"><path d="${d}Z" fill="#8f3328"/><circle cx="20" cy="20" r="12.5" fill="none" stroke="#c4594b" stroke-width="1" opacity=".7"/><path d="M20 10Q21 19 30 20Q21 21 20 30Q19 21 10 20Q19 19 20 10Z" fill="#e9b7a8" opacity=".85"/></svg>`})();

/* ---------- the hand: cards rest low on the table and rise when you reach for them ---------- */
let handKey='';
function renderHand(force){
  if(!S||!S.fate)return;
  const F=S.fate,hand=F.hand,offers=F.offers;
  const key=hand.join()+'|'+offers.map(o=>o.length).join()+'|'+(casting?casting.k:'')+'|'+F.next+'|'+(S.year>=F.next);
  if(!force&&key===handKey)return;handKey=key;
  const items=[...hand.map(k=>({k})),...offers.map((o,i)=>({offer:i,o}))],n=items.length,mid=(n-1)/2;
  $('#hand').innerHTML=items.map((it,i)=>{
    const st=`--r:${((i-mid)*4.5).toFixed(1)}deg;--y:${(Math.abs(i-mid)**1.6*4).toFixed(1)}px;--x:${i*46}px;z-index:${i+1}`;
    if(it.k){const A=ARCANA[it.k];
      return`<button type="button" class="omen${casting&&casting.k===it.k?' on':''}" role="listitem" data-k="${it.k}" style="${st}" aria-label="${A.n}. ${A.say}">
        <img src="${cardArt(it.k)}" alt="" draggable="false"><span class="o-num">${roman0(A.num)}</span><span class="o-nm">${A.n.replace(/^The /,'')}</span></button>`}
    return`<button type="button" class="omen sealed${it.o.length>2?' gift':''}" role="listitem" data-offer="${it.offer}" style="${st}" aria-label="A sealed omen. Break the seal to choose one of ${it.o.length}.">
      <img src="${cardArt('back')}" alt="" draggable="false">${SEAL}<span class="o-nm">${it.o.length>2?'A gift':'Sealed'}</span></button>`}).join('')
    ||`<div class="hand-empty"><img src="${cardArt('back')}" alt=""><span>${watching()?'Only watching':'The deck is shuffling'}</span></div>`;
  $('#hand').style.setProperty('--w',`${Math.max(1,n-1)*46+108}px`);
  const yrs=F.next-S.year;
  $('#omenNext').innerHTML=watching()?'you have chosen only to watch':
    offers.length?`<b>${offers.length} sealed</b>, break the seal`:
    heldCount()>=HAND_MAX?'your hand is full':`next omen ${yrs<=0?'within the year':'in '+yrs+' year'+(yrs===1?'':'s')}`;
}
const handEl=$('#hand'),fateEl=$('.fate');
handEl.addEventListener('click',e=>{const b=e.target.closest('.omen');if(!b)return;
  if(b.dataset.offer!=null){openChoose(+b.dataset.offer);return}
  if(casting&&casting.k===b.dataset.k)endCast();else beginCast(b.dataset.k)});
// the hand rises when reached for, and lowers only after the pointer has truly left it
let lowerT=0;
handEl.addEventListener('pointerover',e=>{if(e.pointerType!=='mouse')return;clearTimeout(lowerT);fateEl.classList.add('raised');const b=e.target.closest('.omen');if(b)showReading(b)});
fateEl.addEventListener('pointerleave',()=>{clearTimeout(lowerT);lowerT=setTimeout(()=>{fateEl.classList.remove('raised');hideReading()},260)});
handEl.addEventListener('focusin',e=>{const b=e.target.closest('.omen');if(b){fateEl.classList.add('raised');showReading(b)}});
handEl.addEventListener('focusout',()=>{fateEl.classList.remove('raised');hideReading()});

/* the reading: what a card says, shown above the hand while you hold it */
function showReading(b){
  const el=$('#reading');
  if(b.dataset.offer!=null){const o=S.fate.offers[+b.dataset.offer];if(!o)return;
    el.innerHTML=`<div class="rd-k">${o.length>2?'A gift for a prophecy kept':'An omen, sealed'}</div><div class="rd-nm">Break the seal</div><p class="rd-say">Choose one of ${o.length===3?'three':'two'} omens to keep. The other${o.length===3?'s return':' returns'} to the deck.</p>`}
  else{const A=ARCANA[b.dataset.k];
    el.innerHTML=`<div class="rd-k">Arcanum ${roman0(A.num)} · ${ON_SHORT[A.on]}</div><div class="rd-nm">${A.n}</div><p class="rd-say">${A.say}</p><div class="rd-do">${casting&&casting.k===b.dataset.k?'Click again to keep it':A.on==='w'?'Click to lay it upon the world':'Click to take it up, then choose the place'}</div>`}
  el.hidden=false;
}
function hideReading(){$('#reading').hidden=true}

/* ---------- breaking the seal: keep one of two ---------- */
let choosing=null;
function openChoose(i){
  const o=S.fate.offers[i];if(!o)return;if(casting)endCast();choosing=i;hideReading();
  const el=$('#choose'),gift=o.length>2;
  el.innerHTML=`<div class="ch-h">${SEAL}<div class="lz-h">${gift?'A prophecy kept':'The seal is broken'}</div><h3>${gift?'Fate offers a gift':'Choose an omen'}</h3><p>Keep one. ${gift?'The others return':'The other returns'} to the deck.</p></div>
    <div class="ch-cards">${o.map((k,j)=>{const A=ARCANA[k];return`<button type="button" class="ch-card" data-k="${k}" style="--i:${j}"><img src="${cardArt(k)}" alt=""><span class="ch-num">Arcanum ${roman0(A.num)} · ${ON_SHORT[A.on]}</span><b>${A.n}</b><i>${A.say}</i></button>`}).join('')}</div>
    <button type="button" class="ch-later" id="chLater">Decide later</button>`;
  el.hidden=false;$('#scrim').hidden=false;el.classList.remove('done');
  $('#chLater').onclick=closeChoose;
  for(const b of el.querySelectorAll('.ch-card'))b.onclick=()=>{
    if(!takeOffer(i,b.dataset.k))return;b.classList.add('kept');el.classList.add('done');
    setTimeout(()=>{closeChoose();renderHand(true);save();const nb=$(`#hand .omen[data-k="${b.dataset.k}"]`);if(nb){nb.classList.add('arrive');setTimeout(()=>nb.classList.remove('arrive'),900)}},reduced()?0:480)};
  setTimeout(()=>{const f=el.querySelector('.ch-card');if(f)f.focus()},30);
}
function closeChoose(){choosing=null;$('#choose').hidden=true;if($('#palette').hidden&&$('#genesis').hidden&&$('#banner').hidden&&$('#intro').hidden)$('#scrim').hidden=true;renderHand(true)}

/* ---------- laying an omen ---------- */
function validTargets(k){const A=ARCANA[k];
  if(A.on==='s')return{sets:S.sets.map(s=>s.id)};
  if(A.on==='r')return{realms:S.realms.filter(r=>r.alive&&!(OMEN_OK[k]&&OMEN_OK[k](r))).map(r=>r.id)};
  return{}}
function castHow(k){const A=ARCANA[k],v=casting&&casting.valid;
  if(A.on==='w')return'This omen falls on every land at once.';
  if(A.on==='r'){const n=v&&v.realms?v.realms.length:0;return n?`${n} realm${n===1?' can':'s can'} take it. They are marked with a red star.`:'No realm can take it now. Keep it for later.'}
  if(A.on==='s')return'Every town is ringed in red. Choose one.';
  if(k==='founder')return'Choose open land, away from any town.';
  if(k==='horde')return'Choose wild land far from any town.';
  if(A.on==='x')return`Choose any place: a city, a field, the open sea. ${AI.ok?'Claude':'Chance'} will write what happens there.`;
  return'Choose a place in the wild, or out on the deep.'}
function beginCast(k){
  if(scrub)clearScrub();hideReading();fateEl.classList.remove('raised');
  casting={k,hover:null,valid:validTargets(k),vt:performance.now()};const A=ARCANA[k];
  const el=$('#cast');
  el.innerHTML=`<img class="cast-art" src="${cardArt(k)}" alt="">
    <div class="cast-txt"><div class="lz-h">Arcanum ${roman0(A.num)} · ${ON_SHORT[A.on]}</div><h3>${A.n}</h3><p class="say">${A.say}</p>
    <p class="cast-how" id="castHow">${castHow(k)}</p>
    <div class="cast-acts">${A.on==='w'?'<button type="button" class="btn-line thread" id="castWorld"><span>Lay it on the world</span></button>':''}<button type="button" class="btn-line" id="castCancel"><span>Keep it for now</span></button><span class="cast-key"><kbd>Esc</kbd> to keep it</span></div></div>`;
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
  tip.innerHTML=h.ok?`<span class="hc-ico" style="--d:var(--thread)">${emb('fate')}</span><b>${A.n}</b><span class="k">upon ${what}. Click to lay it.</span>`:`<span class="hc-ico" style="--d:var(--bone-3)">${emb('fate')}</span><b>${A.n}</b><span class="k">${h.why}</span>`;
  tip.hidden=false;
  if(mx!=null){const tw=tip.offsetWidth,tht=tip.offsetHeight;tip.style.left=clamp(mx+18,4,cw-tw-4)+'px';tip.style.top=clamp(my+18,4,ch-tht-4)+'px'}
}
function layOmen(c){
  if(!casting)return;const k=casting.k,res=castOmen(k,c?c.cell:null);
  if(!res.ok){const how=$('#castHow');if(how){how.textContent=res.why;how.classList.add('warn')}return}
  // the card flies from the hand to where it fell
  const src=$('#cast .cast-art')||$(`#hand .omen[data-k="${k}"]`);
  if(src&&!reduced()){
    const r=src.getBoundingClientRect(),s=base*view.z,tx=res.x!=null?view.ox+(res.x+.5)*s:cw/2,ty=res.y!=null?view.oy+(res.y+.5)*s:ch/2;
    const f=document.createElement('img');f.src=cardArt(k);f.className='omen-fly';Object.assign(f.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});document.body.appendChild(f);
    f.animate([{transform:'none',opacity:1},{transform:`translate(${tx-r.left-r.width/2}px,${ty-r.top-r.height/2}px) scale(.2) rotate(10deg)`,opacity:.15}],{duration:720,easing:'cubic-bezier(.5,0,.2,1)'}).onfinish=()=>f.remove();
  }
  if(res.x!=null)setTimeout(()=>fx.push({x:res.x,y:res.y,t:performance.now(),c:'fate',imp:3,omen:1}),600);
  endCast();flushLog();uiDirty=true;Sound.cue&&Sound.cue('fate');save();
}

/* ---------- heralds of Fate ---------- */
function fateHerald(html,onClick,ms=10000){
  const el=document.createElement('div');el.className='herald omen-herald';el.style.setProperty('--d','var(--thread)');el.innerHTML=html;
  el.addEventListener('click',()=>{el.remove();onClick&&onClick()});
  const box=$('#toasts');box.prepend(el);while(box.children.length>1)box.lastChild.remove();
  setTimeout(()=>{el.classList.add('out');setTimeout(()=>el.remove(),500)},ms);
}
function omenOffered(o){
  const i=S.fate.offers.indexOf(o);if(i<0)return;const gift=o.length>2;
  fateHerald(`<span class="oh-pair">${o.map(()=>`<img src="${cardArt('back')}" alt="">`).join('')}</span><div><span class="yy">${gift?'A prophecy kept':'An omen comes to your hand'}</span><b class="oh-nm">${gift?'A gift of three':'Sealed, one of two'}</b><span class="oh-say">Break the seal and keep the omen you want.</span></div>`,()=>openChoose(S.fate.offers.indexOf(o)));
}
function prophecyHerald(p,end){
  const head=end?(end.ok?'The prophecy is fulfilled':'The prophecy came to nothing'):'A prophecy is spoken';
  const body=end?(end.ok?'Fate is pleased. A gift of three omens awaits you.':'Its hour has passed. Another will be spoken.'):`Before anno ${p.by}, ${p.txt}.`;
  fateHerald(`<span class="oh-seal">${SEAL}</span><div><span class="yy">${head}</span><b class="oh-nm">${end?capF(p.txt):'Fate has foreseen'}</b><span class="oh-say">${body}</span></div>`,()=>{if(end&&end.ok&&S.fate.offers.length)openChoose(S.fate.offers.length-1);else openFateBook()},12000);
}

/* ---------- the prophecy above the hand ---------- */
let prophKey='';
function renderProphecy(force){
  const el=$('#prophecy'),p=S&&S.fate&&S.fate.prophecy;
  const key=p?p.txt+'|'+p.by+'|'+S.year:'';if(!force&&key===prophKey)return;prophKey=key;
  if(!p||watching()){el.hidden=true;return}
  const left=p.by-S.year;
  el.innerHTML=`${SEAL}<span class="pr-t"><span class="pr-k">Prophecy · ${left<=0?'this year':left+' year'+(left===1?'':'s')+' left'}</span><span class="pr-txt">${capF(p.txt)}.</span></span>`;
  el.hidden=false;
}
$('#prophecy').addEventListener('click',()=>openFateBook());
function openFateBook(){if(sel){navStack.length=0;sel=null;$('#view-detail').hidden=true}if(!sideOpen)toggleSide(true);setTab('fate')}

/* ---------- the book of Fate: the prophecy, the hand, and every omen's echoes ---------- */
function echoesOf(p){if(!p.refs||!p.refs.length)return[];const out=[];
  for(const e of S.log){if(e.y<p.y||e.y>p.y+80||e.i<1||e.c==='fate')continue;if(e.r&&e.r.some(r=>p.refs.includes(r))){out.push(e);if(out.length>=3)break}}return out}
function renderFate(){
  if(!S||!S.fate)return;const F=S.fate,p=F.prophecy,resolved=F.past.length;
  let h=`<div class="fb-top"><div><b>${F.played.length}</b><span>omen${F.played.length===1?'':'s'} laid</span></div><div><b>${F.kept}</b><span>prophec${F.kept===1?'y':'ies'} kept</span></div><div><b>${F.hand.length}</b><span>in your hand</span></div></div>`;
  if(watching())h+=`<p class="empty">You chose, at the world's genesis, only to watch. Fate keeps its cards to itself.</p>`;
  h+=`<div class="sect">Prophecy</div>`;
  if(p){const P=PROPH[p.k],left=p.by-S.year,span=Math.max(1,p.by-p.y),pr=P.progress?P.progress(p):'';
    h+=`<div class="pr-card">${SEAL}<div><div class="pr-k">Before anno ${p.by} · ${left<=0?'this year':left+' year'+(left===1?'':'s')+' left'}</div><div class="pr-big">${capF(p.txt)}.</div>
      ${pr?`<p class="pr-now">${pr}</p>`:''}<div class="pr-bar"><i style="width:${clamp((S.year-p.y)/span*100,0,100).toFixed(1)}%"></i></div>
      <div class="pr-help"><span class="lz-h">Omens that may serve</span><div>${P.help.map(k=>`<span class="pr-chip${F.hand.includes(k)?' held':''}"${F.hand.includes(k)?` data-cast="${k}" role="button" tabindex="0"`:''}>${ARCANA[k].n.replace(/^The /,'')}</span>`).join('')}</div></div>
      <p class="pr-note">Keep it, and Fate will offer you a gift of three omens.</p></div></div>`}
  else if(!watching())h+=`<p class="empty">No prophecy has been spoken. Fate will see further ${F.nextProphecy-S.year>0?`in about ${F.nextProphecy-S.year} years`:'soon'}.</p>`;
  if(F.offers.length)h+=`<button type="button" class="btn-line thread fb-open" data-offer="0"><span>Break the seal · ${F.offers.length} omen${F.offers.length>1?'s await':' awaits'}</span></button>`;
  h+=`<div class="sect">Your hand</div>`+(F.hand.length?F.hand.map(k=>{const A=ARCANA[k];return`<button type="button" class="fb-card" data-cast="${k}"><img src="${cardArt(k)}" alt=""><span><b>${A.n}</b><i>${A.say}</i></span></button>`}).join(''):'<p class="empty">Your hand is empty. Omens come every few years.</p>');
  const played=F.played.slice(-14).reverse();
  h+=`<div class="sect">What Fate has done</div>`+(played.length?played.map(q=>{const A=ARCANA[q.k],ec=echoesOf(q);
    return`<div class="fb-led"><img src="${cardArt(q.k)}" alt=""><div><div class="fb-lh"><b>${A.n}</b><span>anno ${q.y}</span></div><div class="fb-on">${q.on?'upon '+q.on:''}</div>
      ${ec.length?`<ul class="fb-echo">${ec.map(e=>`<li><span>${e.y}</span>${e.t}</li>`).join('')}</ul>`:`<div class="fb-quiet">${S.year-q.y<3?'Its echoes have yet to be heard.':'No echo reached the chronicle.'}</div>`}</div></div>`}).join(''):'<p class="empty">You have not yet laid an omen. Choose a card in your hand, then a place on the map.</p>');
  if(F.past.length)h+=`<div class="sect">Prophecies past</div><ul class="fb-past">${F.past.slice(-10).reverse().map(q=>`<li class="${q.ok?'ok':'no'}"><span>${q.ok?'Kept':'Lost'}</span>${capF(q.txt)}<small>${q.ok?'fulfilled in anno '+q.y:'until anno '+q.by}</small></li>`).join('')}</ul>`;
  $('#view-fate').innerHTML=h;
}
$('#view-fate').addEventListener('click',e=>{const c=e.target.closest('[data-cast]');if(c){beginCast(c.dataset.cast);return}const o=e.target.closest('[data-offer]');if(o)openChoose(+o.dataset.offer)});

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
  const on=!!(ref&&S.thread&&S.thread.ref===ref&&!S.thread.ended);b.setAttribute('aria-pressed',String(on));$('#threadLbl').textContent=on?'Following':'Follow'}
$('#threadBtn').addEventListener('click',()=>{if(!sel)return;const ref=sel.t+sel.id;if(S.thread&&S.thread.ref===ref&&!S.thread.ended)cutThread();else followThread(ref);renderThread(true);syncThreadBtn()});

/* ---------- genesis ---------- */
const gform=$('#genesis');
function openGenesis(){
  $('#gName').value='';$('#gName').placeholder='left to chance';dreamStatus('Claude will name its peoples, faiths, laws, marvels and first legends.');dreamBusy(false);$('#gSeed').value='';$('#gSeed').placeholder=String((Math.random()*1e6)|0);
  gform.hidden=false;$('#scrim').hidden=false;$('#settings').hidden=true;$('#settingsBtn').setAttribute('aria-expanded','false');setTimeout(()=>$('#gName').focus(),20);
}
function closeGenesis(){gform.hidden=true;$('#scrim').hidden=true}
for(const grp of $$('#genesis .choice'))grp.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(grp.classList.contains('multi')){const on=b.getAttribute('aria-pressed')==='true';if(on&&grp.querySelectorAll('[aria-pressed="true"]').length===1)return;b.setAttribute('aria-pressed',String(!on))}
  else for(const o of grp.querySelectorAll('button'))o.setAttribute('aria-pressed',String(o===b))});
$('#gCancel').addEventListener('click',closeGenesis);
gform.addEventListener('submit',async e=>{e.preventDefault();if($('#gGo').disabled)return;
  const val=k=>gform.querySelector(`.choice[data-k="${k}"] [aria-pressed="true"]`).dataset.v;
  const cfg={name:$('#gName').value.trim().slice(0,24)||null,land:val('land'),races:[...gform.querySelectorAll('.choice[data-k="races"] [aria-pressed="true"]')].map(b=>b.dataset.v),
    peoples:+val('peoples'),monsters:+val('monsters'),magic:+val('magic'),fate:+val('fate')};
  if(cfg.name)cfg.name=cfg.name.replace(/\b\w/g,m=>m.toUpperCase());
  const sv=($('#gSeed').value.trim()||$('#gSeed').placeholder);let seed=/^\d+$/.test(sv)?(+sv)%2147483647:0;
  if(!seed){for(const ch of sv)seed=(seed*31+ch.charCodeAt(0))>>>0;seed%=2147483647}
  try{const d=await maybeDream(cfg.races);if(d){cfg.dream=d;if(d.land)cfg.land=d.land}}catch(err){return}
  closeGenesis();if(scrub)clearScrub();if(casting)endCast();genesis(seed,cfg);
});

/* ---------- the introduction: three cards, dealt once ---------- */
const INTRO_KEY='living-atlas-intro-1';
function openIntro(){
  const el=$('#intro');
  const card=(art,n,h,t)=>`<div class="in-card"><img src="${art}" alt=""><span class="in-n">${n}</span><h3>${h}</h3><p>${t}</p></div>`;
  el.innerHTML=`<div class="in-h"><div class="lz-h">The Living Atlas</div><h2>You sit at Fate's table</h2><p>Below you a world lives by itself. It needs nothing from you, and every touch you give it echoes for centuries.</p></div>
    <div class="in-cards">
      ${card(plateArt('watch'),'I','Watch','Seasons turn on their own. Realms rise, marry, war and fall. Click anything on the map to read its story in the codex.')}
      ${card(plateArt('omens'),'II','Lay omens','Every few years a sealed omen comes to your hand. Keep one card, then lay it on the map. History bends, but it is never scripted.')}
      ${card(plateArt('thread'),'III','Follow &amp; foresee','Follow one life with the red thread. Turn the atlas back through the years. Keep Fate’s prophecies, and Fate grows generous.')}
    </div>
    <button type="button" class="btn-line gold in-go" id="inGo"><span>Take your seat</span></button>`;
  el.hidden=false;$('#scrim').hidden=false;$('#settings').hidden=true;
  $('#inGo').onclick=closeIntro;setTimeout(()=>$('#inGo').focus(),30);
}
function closeIntro(){$('#intro').hidden=true;$('#scrim').hidden=true;try{localStorage.setItem(INTRO_KEY,'1')}catch(e){}}
function maybeIntro(){let seen=false;try{seen=!!localStorage.getItem(INTRO_KEY)}catch(e){}if(!seen&&$('#banner').hidden)openIntro()}
$('#introBtn').addEventListener('click',openIntro);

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
function clearScrub(){if(!scrub)return;scrub=null;$('#scrubLbl').textContent='Drag along the years to turn the atlas back';$('#scrubBack').hidden=true;$('#app').classList.remove('scrubbing');dirtyPol=true;bgKey='';chartDirty=true}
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
  if(X.newOffer){const o=X.newOffer;X.newOffer=null;if(!X.silent&&!X.prophecyEnd)omenOffered(o)}
  if(X.prophecyEnd){const e=X.prophecyEnd;X.prophecyEnd=null;if(!X.silent)prophecyHerald(e.p,e)}
  if(X.newProphecy){const p=X.newProphecy;X.newProphecy=null;if(!X.silent)prophecyHerald(p)}
  if(casting&&performance.now()-casting.vt>1500){casting.valid=validTargets(casting.k);casting.vt=performance.now()}
  renderHand();renderThread();renderProphecy();
}
