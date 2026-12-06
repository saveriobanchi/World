/* =====================================================================
   FATE · the omens you may lay on the world, the red thread of a life,
   and the atlas of years
   ===================================================================== */
/* Twenty arcana. `on` names what each must be laid upon:
   s a settlement · r a realm · l any land · a anywhere · w the whole world */
const ARCANA={
  wanderer:{n:'The Wanderer',num:0,on:'s',say:'Lay it on a town. One of its children will take up the road and hunt whatever preys on the land.'},
  prophet:{n:'The Prophet',num:1,on:'s',say:'Lay it on a town. A voice there will name a new god, and the realm will listen.'},
  crown:{n:'The Crown',num:2,on:'r',say:'Lay it on a realm. Its years will turn golden.'},
  wedding:{n:'The Wedding',num:3,on:'r',say:'Lay it on a realm. Its ruler will wed into the strongest neighbouring house, and the two will swear alliance.'},
  tower:{n:'The Tower',num:4,on:'s',say:'Lay it on a city. Fire will fall from the sky and bring its towers down.'},
  comet:{n:'The Comet',num:5,on:'r',say:'Lay it on a realm. Its ruler will read the sky as a call to war.'},
  dove:{n:'The Dove',num:6,on:'r',say:'Lay it on a realm. Every war it fights will end, and its borders will rest.'},
  rat:{n:'The Rat',num:7,on:'s',say:'Lay it on a city. A plague will begin there and travel the roads.'},
  dragon:{n:'The Dragon',num:8,on:'a',say:'Lay it on the wild or the deep. Something old will wake there.'},
  scholar:{n:'The Scholar',num:9,on:'r',say:'Lay it on a realm. A great mind will be born to it.'},
  harvest:{n:'The Harvest',num:10,on:'r',say:'Lay it on a realm. Its granaries will overflow and its people multiply.'},
  night:{n:'The Long Night',num:11,on:'w',say:'Play it on the world. The sun will dim, and summer will not come for years.'},
  usurper:{n:'The Usurper',num:12,on:'r',say:'Lay it on a realm. It will tear itself in two.'},
  horde:{n:'The Horde',num:13,on:'l',say:'Lay it on far land. Riders will come out of it, hungry for plunder.'},
  founder:{n:'The Founder',num:14,on:'l',say:'Lay it on open land. A people will raise their first hearths there.'},
  schism:{n:'The Schism',num:15,on:'r',say:'Lay it on a realm. Its faith will crack in two.'},
  wild:{n:'The Wild Star',num:16,on:'l',say:'Lay it anywhere on land. Magic will pour out, scar the earth, and teach whoever survives.'},
  wonder:{n:'The Wonder',num:17,on:'s',say:'Lay it on a city. Its people will raise something the ages will remember.'},
  voyage:{n:'The Voyage',num:18,on:'r',say:'Lay it on a realm with a harbour. Its ships will find a far shore and plant a colony there.'},
  oath:{n:'The Oath',num:19,on:'r',say:'Lay it on a realm. A captain will kneel and swear to lead its armies to glory.'},
};
const ARC_KEYS=Object.keys(ARCANA);
const ON_WORD={s:'a town or city',r:'a realm',l:'land',a:'land or sea',w:'the world'};
const HAND_MAX=5;
function fateCfg(){return S.cfg||{}}
function fateEvery(){return fateCfg().fate||10}
function initFate(){if(!S.fate)S.fate={hand:[],next:S.year+fateEvery(),played:[]};if(!S.atlas)S.atlas=[];if(S.thread===undefined)S.thread=null}
function drawOmen(){
  const held=new Set(S.fate.hand),recent=new Set(S.fate.played.slice(-4).map(p=>p.k));
  const pool=ARC_KEYS.filter(k=>!held.has(k));
  return wpick(pool,k=>recent.has(k)?.3:1);
}
function dealHand(n){initFate();for(let i=0;i<n;i++)S.fate.hand.push(drawOmen())}
// once a year: a new omen comes to hand, the atlas is copied every decade
function fateYear(){
  initFate();
  if(S.year>=S.fate.next){
    if(S.fate.hand.length<HAND_MAX){const k=drawOmen();S.fate.hand.push(k);X.newOmen=k}
    S.fate.next=S.year+fateEvery();
  }
  if(S.year%10===0)snapAtlas();
}

/* ---------- laying an omen ---------- */
// resolve a click on the map into what the omen needs; returns {ok, target, why}
function omenTarget(k,cell){
  const A=ARCANA[k];if(A.on==='w')return{ok:true,target:{}};
  if(cell==null||cell<0||cell>=N)return{ok:false,why:'Choose a place on the map.'};
  const x=cell%W,y=(cell/W)|0,land=isLand(G.biome[cell]),o=S.owner[cell];
  if(A.on==='s'){let best=null,bd=20;for(const s of S.sets){const d=d2(s.x,s.y,x,y);if(d<bd){bd=d;best=s}}
    return best?{ok:true,target:{s:best},x:best.x,y:best.y}:{ok:false,why:'Lay this on a town or city.'}}
  if(A.on==='r'){if(o>=0&&S.realms[o].alive){const r=S.realms[o],c=X.byId.get(r.cap);return{ok:true,target:{r},x:c?c.x:x,y:c?c.y:y}}
    return{ok:false,why:'Lay this on the land of a realm.'}}
  if(A.on==='l'){if(!land)return{ok:false,why:'Lay this on land.'};if(k==='founder'&&tooClose(x,y,4))return{ok:false,why:'Too close to a town. Choose open land.'};
    if(k==='horde'&&tooClose(x,y,5))return{ok:false,why:'Too close to a town. The horde must gather in the wilds.'};return{ok:true,target:{cell},x,y}}
  return{ok:true,target:{cell},x,y};
}
function castOmen(k,cell){
  const t=omenTarget(k,cell);if(!t.ok)return t;
  const why=OMEN_FX[k](t.target);
  if(typeof why==='string')return{ok:false,why};
  const i=S.fate.hand.indexOf(k);if(i>=0)S.fate.hand.splice(i,1);
  S.fate.played.push({k,y:S.year,x:t.x,yy:t.y});if(S.fate.played.length>200)S.fate.played.shift();
  agg();computeBorders();dirtyPol=true;dirtyNet=true;
  return{ok:true,x:t.x,y:t.y};
}
const FL=(k,t,refs,x,y)=>log(2,'fate',`Fate laid ${ARCANA[k].n.replace(/^The /,'the ')} upon ${t}`,refs,x,y,{fate:1});
function neighbours(r){const out=new Set();for(const[k]of X.border){const a=Math.floor(k/4096),b=k%4096;if(a===r.id&&S.realms[b]&&S.realms[b].alive)out.add(b);else if(b===r.id&&S.realms[a]&&S.realms[a].alive)out.add(a)}return[...out].map(i=>S.realms[i])}
function nearestRealm(x,y){let best=null,bd=1e9;for(const s of S.sets){const d=d2(s.x,s.y,x,y);if(d<bd){bd=d;best=S.realms[s.realm]}}return best}
const OMEN_FX={
  wanderer({s}){const r=S.realms[s.realm],f=chance(.4);
    const h={id:S.nid++,name:given(r.race,f),f,race:r.race,realm:r.id,home:s.name,hx:s.x,hy:s.y,born:S.year-ri(17,22),alive:true,ep:'the Fated',deeds:4};
    S.heroes.push(h);FL('wanderer',`${sn(s)}. ${hn(h)} took up ${RACES[r.race].weapon} and set out on the road${S.beasts.some(b=>b.alive)?', sworn to hunt the monsters of the age':''}.`,['s'+s.id,'r'+r.id,'h'+h.id],s.x,s.y);
    return h},
  prophet({s}){const r=S.realms[s.realm],f=newFaith(s);r.faith=f.id;r.stab=Math.max(0,r.stab-6);
    FL('prophet',`${sn(s)}. A prophet rose there and proclaimed the ${f.name}, a faith that ${TENETS[f.tenets[0]].d} and ${TENETS[f.tenets[1]].d}. ${rn(r)} embraced it.`,['s'+s.id,'r'+r.id],s.x,s.y)},
  crown({r}){r.golden=Math.max(r.golden||0,S.year)+ri(25,40);r.stab=Math.min(100,r.stab+25);r.gold+=500;const c=X.byId.get(r.cap);
    FL('crown',`${rn(r)}. Under ${rulerStr(r)} a golden age began.`,['r'+r.id],c?c.x:null,c?c.y:null)},
  wedding({r}){let cands=neighbours(r).filter(o=>o.id!==r.overlord);if(!cands.length)cands=S.realms.filter(o=>o.alive&&o.id!==r.id);if(!cands.length)return'There is no house left to marry into.';
    const o=cands.reduce((a,b)=>power(b)>power(a)?b:a),key=rkey(r.id,o.id);const w=findWar(r.id,o.id);if(w)makePeace(w);
    r.ruler.spouse={name:given(o.race,!r.ruler.f),dyn:o.ruler.dyn,realm:o.id,race:o.race};S.allies[key]=S.year;S.rel[key]=Math.max(S.rel[key]||0,75);delete S.truce[key];
    const c=X.byId.get(r.cap);FL('wedding',`${rn(r)}. ${rulerStr(r)} married ${r.ruler.spouse.name} of House ${o.ruler.dyn}${w?', ending their war':''}, and ${rn(r)} and ${rn(o)} swore alliance.`,['r'+r.id,'r'+o.id],c?c.x:null,c?c.y:null)},
  tower({s}){const lost=Object.keys(s.b).map(k=>BUILD[k].n.toLowerCase());s.b={};const dead=s.pop*(.3+rand()*.2);s.pop-=dead;
    if(s.pop<450){FL('tower',`${sn(s)}. Fire fell from a clear sky.`,['s'+s.id],s.x,s.y);destroySettlement(s,'burned to the ground',[],'fire');return}
    FL('tower',`${sn(s)}. Fire fell from a clear sky and ${fmtDead(dead)} died${lost.length?`; the ${lost.slice(0,3).join(', ')} ${lost.length===1?'was':'were'} lost`:''}.`,['s'+s.id,'r'+s.realm],s.x,s.y)},
  comet({r}){const ns=neighbours(r).filter(o=>!findWar(r.id,o.id)&&o.id!==r.overlord&&o.overlord!==r.id);if(!ns.length)return'This realm has no neighbour to covet.';
    const t=ns.reduce((a,b)=>power(b)<power(a)?b:a);const c=X.byId.get(r.cap);
    FL('comet',`${rn(r)}. A comet burned over ${c?sn(c):rn(r)}, and ${rulerStr(r)} named it a sign.`,['r'+r.id],c?c.x:null,c?c.y:null);
    delete S.truce[rkey(r.id,t.id)];delete S.allies[rkey(r.id,t.id)];S.rel[rkey(r.id,t.id)]=-60;declareWar(r,t,null,'a sign in the heavens')},
  dove({r}){const ws=S.wars.filter(w=>w.a===r.id||w.b===r.id);const c=X.byId.get(r.cap);
    FL('dove',`${rn(r)}. ${ws.length?`Its ${ws.length===1?'war was':ws.length+' wars were'} laid down`:'Its borders were blessed with rest'}.`,['r'+r.id],c?c.x:null,c?c.y:null);
    for(const w of ws)makePeace(w);for(const o of neighbours(r)){const k=rkey(r.id,o.id);S.truce[k]=Math.max(S.truce[k]||0,S.year+30);S.rel[k]=Math.max(S.rel[k]||0,20)}
    r.stab=Math.min(100,r.stab+12)},
  rat({s}){const p={id:S.nid++,name:`the ${pick(PL_A)} ${pick(PL_B)}`,born:S.year,act:{[s.id]:S.tick},dead:0,sev:.04+rand()*.05,inf:.9+rand()*.5,cities:1};S.plagues.push(p);s.immune=S.year+40;
    FL('rat',`${sn(s)}. ${capF(p.name)} broke out in its alleys.`,['s'+s.id,'r'+s.realm],s.x,s.y)},
  dragon({cell}){const x=cell%W,y=(cell/W)|0,sea=!isLand(G.biome[cell]);
    FL('dragon',`the ${sea?'deep':'wild'} ${near(x,y)}.`,[],x,y);spawnBeast({kind:sea?'serpent':G.biome[cell]===B.HILLS?'giant':'dragon',cell})},
  scholar({r}){const ss=setsOf(r.id);if(!ss.length)return'This realm has no towns.';const s=wpick(ss,s=>s.pop),mage=r.k.arcane>=2&&chance(.4),kind=mage?'mage':'scholar',f=chance(.45);
    const p={id:S.nid++,kind,name:given(r.race,f),f,realm:r.id,home:s.name,born:S.year-ri(18,26),alive:true,works:[],deeds:2,race:r.race};S.greats.push(p);
    const fld=FK.reduce((a,b)=>r.k[b]<r.k[a]?b:a);let gain='';if(r.k[fld]<6){const lv=r.k[fld];r.k[fld]++;gain=` Within a few years ${rn(r)} had mastered ${FIELDS[fld].l[lv]}.`}
    FL('scholar',`${rn(r)}. ${mage?'The Archmage':'The scholar'} ${gn(p)} was born in ${sn(s)}.${gain}`,['r'+r.id,'s'+s.id,'g'+p.id],s.x,s.y)},
  harvest({r}){const ss=setsOf(r.id);for(const s of ss){s.food=(s.food||0)+1.2;s.pop*=1.08;s.unrest=0}r.stab=Math.min(100,r.stab+10);const c=X.byId.get(r.cap);
    FL('harvest',`${rn(r)}. The granaries of ${ss.length} town${ss.length===1?'':'s'} overflowed, and the people multiplied.`,['r'+r.id],c?c.x:null,c?c.y:null)},
  night(){const ext=S.winter>S.year;S.winter=Math.max(S.winter||0,S.year)+ri(5,10);
    FL('night',`the world. ${ext?'The long winter deepened':'The sun dimmed, and a long winter fell across '+S.name}. Harvests failed from the coasts to the mountains.`,[])},
  usurper({r}){if(setsOf(r.id).length<3)return'This realm is too small to tear apart.';const c=X.byId.get(r.cap);
    FL('usurper',`${rn(r)}. A pretender rose against ${rulerStr(r)}.`,['r'+r.id],c?c.x:null,c?c.y:null);civilWar(r,'a pretender to the throne');r.stab=Math.max(0,r.stab-20)},
  horde({cell}){const x=cell%W,y=(cell/W)|0;const r=makeRealm('orc',{tier:0,k:{agri:0,metal:2,sea:0,arcane:0,letters:0},gold:1500});r.custom=`The ${r.core} Horde`;r.name=r.custom;
    const s=addSettlement(r,cell,ri(1800,3200));r.cap=s.id;agg();
    FL('horde',`the land ${near(x,y)}. Out of it rode ${rn(r)}, thousands strong.`,['r'+r.id],x,y);
    const tgt=S.sets.filter(t=>t.realm!==r.id).sort((a,b)=>d2(a.x,a.y,x,y)-d2(b.x,b.y,x,y))[0];
    if(tgt){computeBorders();S.rel[rkey(r.id,tgt.realm)]=-80;declareWar(r,S.realms[tgt.realm],null,'plunder')}},
  founder({cell}){const x=cell%W,y=(cell/W)|0,o=S.owner[cell];
    if(o>=0&&S.realms[o].alive){const r=S.realms[o],s=addSettlement(r,cell,ri(500,1000));FL('founder',`the land ${near(x,y)}. Settlers of ${rn(r)} founded ${sn(s)} there.`,['r'+r.id,'s'+s.id],x,y);return}
    const races=fateCfg().races||RK;const race=races.reduce((a,b)=>RACES[b].habit[G.biome[cell]]>RACES[a].habit[G.biome[cell]]?b:a);
    const r=makeRealm(race),s=addSettlement(r,cell,ri(400,800));r.cap=s.id;
    FL('founder',`the land ${near(x,y)}. A people of ${RACES[race].pl} raised their first hearths there and named themselves ${rn(r)}.`,['r'+r.id,'s'+s.id],x,y)},
  schism({r}){const f=faithOf(r),c=X.byId.get(r.cap);const nf=newFaith(c,f);r.faith=nf.id;r.stab=Math.max(0,r.stab-10);
    FL('schism',`${rn(r)}. Its preachers denounced the ${f.name} as corrupt and founded the ${nf.name}.`,['r'+r.id],c?c.x:null,c?c.y:null)},
  wild({cell}){const x=cell%W,y=(cell/W)|0,rad=ri(3,5);S.scars.push({kind:'blight',x,y,r:rad,until:S.year+ri(60,140),cause:'the Wild Star'});
    let dead=0;for(const t of S.sets.slice())if(d2(t.x,t.y,x,y)<=rad*rad){if(t.pop<700){dead+=t.pop;destroySettlement(t,'was unmade by wild magic',[],'blight')}else{dead+=t.pop*.35;t.pop*=.65}}
    const r=S.owner[cell]>=0&&S.realms[S.owner[cell]].alive?S.realms[S.owner[cell]]:nearestRealm(x,y);let gain='';
    if(r&&r.alive&&r.k.arcane<6){const lv=r.k.arcane;r.k.arcane=Math.min(6,r.k.arcane+(lv<3?2:1));gain=` The mages of ${rn(r)} studied the scar and learned ${FIELDS.arcane.l[lv]}.`}
    FL('wild',`the land ${near(x,y)}. Wild magic poured out and scarred the earth${dead>0?`, and ${fmtDead(dead)} perished`:''}.${gain}`,r?['r'+r.id]:[],x,y)},
  voyage({r}){const ports=setsOf(r.id).filter(s=>s.port);if(!ports.length)return'This realm has no harbour to sail from.';const c=X.byId.get(r.cap)||ports[0];
    const far=X.free.filter(i=>G.coast[i]&&!tooClose(i%W,(i/W)|0,6)&&d2(i%W,(i/W)|0,c.x,c.y)>400);if(!far.length)return'There is no unclaimed shore left to find.';
    const cell=wpick(far,i=>1/(1+Math.sqrt(d2(i%W,(i/W)|0,c.x,c.y)))),s=addSettlement(r,cell,ri(350,700));if(r.k.sea<6)r.k.sea++;
    const p=ports.reduce((a,b)=>b.pop>a.pop?b:a);FL('voyage',`${rn(r)}. Ships sailed from ${sn(p)} beyond the edge of the charts and founded ${sn(s)} ${near(s.x,s.y)}.`,['r'+r.id,'s'+s.id,'s'+p.id],s.x,s.y)},
  oath({r}){const ss=setsOf(r.id);if(!ss.length)return'This realm has no towns.';const s=wpick(ss,s=>s.pop),f=chance(.35);
    const p={id:S.nid++,kind:'general',name:given(r.race,f),f,realm:r.id,home:s.name,born:S.year-ri(20,28),alive:true,works:[],deeds:3,race:r.race};S.greats.push(p);r.stab=Math.min(100,r.stab+8);
    if(X.atWar.has(r.id))raiseArmies(r);FL('oath',`${rn(r)}. In ${sn(s)}, ${gn(p)} knelt before ${rulerStr(r)} and swore to lead its armies.`,['r'+r.id,'s'+s.id,'g'+p.id],s.x,s.y)},
  wonder({s}){const r=S.realms[s.realm],n=`the ${pick(WON_A)} ${pick(WON_B)}`;s.w.push({n,y:S.year});r.stab=Math.min(100,r.stab+8);s.pop*=1.05;
    FL('wonder',`${sn(s)}. Its people raised ${n}, and pilgrims came from every realm to see it.`,['s'+s.id,'r'+r.id],s.x,s.y)},
};

/* ---------- the red thread: one life, followed ---------- */
function threadOf(ref){
  const t=ref[0],id=+ref.slice(1);
  if(t==='r'){const r=S.realms[id];return r?{name:r.name,kind:'realm',alive:r.alive}:null}
  if(t==='s'){const s=X.byId.get(id);return s?{name:s.name,kind:'city',alive:true}:{name:'a fallen city',kind:'city',alive:false}}
  if(t==='b'){const b=S.beasts.find(q=>q.id===id);return b?{name:b.name,kind:b.kind,alive:b.alive}:null}
  if(t==='g'){const p=S.greats.find(q=>q.id===id);return p?{name:p.name,kind:p.kind,alive:p.alive}:null}
  if(t==='h'){const h=S.heroes.find(q=>q.id===id);return h?{name:h.name+(h.ep?' '+h.ep:''),kind:'hero',alive:h.alive,nm:h.name}:null}
  return null;
}
function threadPos(ref){
  const t=ref[0],id=+ref.slice(1);
  if(t==='r'){const r=S.realms[id];if(!r||!r.alive)return null;const c=X.byId.get(r.cap);return c?[c.x,c.y]:null}
  if(t==='s'){const s=X.byId.get(id);return s?[s.x,s.y]:null}
  if(t==='b'){const b=S.beasts.find(q=>q.id===id);return b&&b.alive?[b.x,b.y]:null}
  if(t==='g'){const p=S.greats.find(q=>q.id===id);if(!p||!p.alive)return null;const s=S.sets.find(q=>q.name===p.home)||X.byId.get(S.realms[p.realm].cap);return s?[s.x,s.y]:null}
  if(t==='h'){const h=S.heroes.find(q=>q.id===id);return h&&h.alive?[h.hx,h.hy]:null}
  return null;
}
function followThread(ref){
  const o=threadOf(ref);if(!o)return;const p=threadPos(ref);
  S.thread={ref,name:o.name,kind:o.kind,nm:o.nm||null,since:S.year,pts:p?[[p[0],p[1],S.year]]:[],knots:[],lines:[],ended:null};
  // gather what the chronicle already remembers of this life
  for(const e of S.log)if(threadMatch(e))threadAdd(e);
}
function cutThread(){S.thread=null}
function threadMatch(e){const T=S.thread;return T&&(e.r.includes(T.ref)||(T.nm&&e.t.includes(T.nm)))}
function threadAdd(e){const T=S.thread;
  if(e.i>=1||T.ref[0]!=='r'){T.lines.push({y:e.y,s:e.s,t:e.t,c:e.c,i:e.i});if(T.lines.length>60)T.lines.shift()}
  if(e.x!=null&&e.i>=1){T.knots.push([e.x,e.yy,e.y,e.c]);if(T.knots.length>80)T.knots.shift()}}
function threadNote(e){if(S&&S.thread&&!S.thread.ended&&threadMatch(e))threadAdd(e)}
function threadStep(){
  const T=S&&S.thread;if(!T||T.ended)return;
  const p=threadPos(T.ref);
  if(!p){T.ended=S.year;const o=threadOf(T.ref);T.fate=o&&o.alive===false?'died':'ended';return}
  const l=T.pts[T.pts.length-1];if(!l||d2(l[0],l[1],p[0],p[1])>=2.2){T.pts.push([p[0],p[1],S.year]);if(T.pts.length>500)T.pts=T.pts.filter((_,i,a)=>i%2===0||i===a.length-1)}
}

/* ---------- the atlas of years: borders copied every decade ---------- */
// each run is two characters: owner and length, shifted above the control range (a decade of borders costs a few kilobytes)
const AK=0x102;
function rle(a){let out='',v=a[0],n=1;for(let i=1;i<a.length;i++){if(a[i]===v)n++;else{out+=String.fromCharCode(v+AK,n+AK);v=a[i];n=1}}return out+String.fromCharCode(v+AK,n+AK)}
function unrle(r){const a=new Int16Array(N).fill(-1);let p=0;
  if(typeof r==='string'){for(let i=0;i<r.length;i+=2){const v=r.charCodeAt(i)-AK,n=r.charCodeAt(i+1)-AK;a.fill(v,p,Math.min(N,p+n));p+=n}}
  else for(let i=0;i<r.length;i+=2){a.fill(r[i],p,Math.min(N,p+r[i+1]));p+=r[i+1]}
  return a}
function snapAtlas(){
  const names={};for(const r of S.realms)if(r.alive)names[r.id]=r.name;
  const last=S.atlas[S.atlas.length-1];if(last&&last.y===S.year)return;
  S.atlas.push({y:S.year,o:rle(S.owner),n:names,e:(S.eras[S.eras.length-1]||{}).name||''});
  if(S.atlas.length>120){const keep=[];const half=S.atlas.length>>1;for(let i=0;i<S.atlas.length;i++)if(i>=half||i%2===0)keep.push(S.atlas[i]);S.atlas=keep}
}
function atlasAt(year){let best=null;for(const a of S.atlas||[]){if(a.y<=year)best=a;else break}return best||(S.atlas||[])[0]||null}
