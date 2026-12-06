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
  unwritten:{n:'The Unwritten',num:20,on:'x',say:'Lay it anywhere, on land or sea. What happens there is written by no rule of this world. Not even Fate knows.'},
};
const ARC_KEYS=Object.keys(ARCANA);
const ON_WORD={s:'a town or city',r:'a realm',l:'land',a:'land or sea',x:'anywhere',w:'the world'};
const HAND_MAX=5;
function fateCfg(){return S.cfg||{}}
function fateEvery(){return fateCfg().fate||10}
function initFate(){
  if(!S.fate)S.fate={hand:[],next:S.year+fateEvery(),played:[]};
  const F=S.fate;if(!F.offers)F.offers=[];if(!F.past)F.past=[];if(F.prophecy===undefined)F.prophecy=null;if(F.kept==null)F.kept=0;if(F.calm==null)F.calm=0;
  if(F.nextProphecy==null)F.nextProphecy=S.year+8+Math.floor(Math.random()*8);
  if(!S.atlas)S.atlas=[];if(S.thread===undefined)S.thread=null}
const watching=()=>fateEvery()>1000;
// omens come sealed: Fate breaks the seal and keeps one of two (three, when a prophecy is kept)
function drawOmens(n){const F=S.fate,held=new Set([...F.hand,...F.offers.flat()]),recent=new Set(F.played.slice(-4).map(p=>p.k)),out=[];
  for(let i=0;i<n;i++){const pool=ARC_KEYS.filter(k=>!held.has(k)&&!out.includes(k));out.push(wpick(pool,omenWeight(recent)))}return out}
// the Unwritten surfaces more often when Claude is at the table to write it
const omenWeight=recent=>k=>(recent.has(k)?.3:1)*(k==='unwritten'&&AI.ok?2.2:1);
const heldCount=()=>S.fate.hand.length+S.fate.offers.length;
function takeOffer(i,k){const F=S.fate,o=F.offers[i];if(!o||!o.includes(k))return false;F.offers.splice(i,1);F.hand.push(k);return true}
function drawOmen(){
  const held=new Set(S.fate.hand),recent=new Set(S.fate.played.slice(-4).map(p=>p.k));
  const pool=ARC_KEYS.filter(k=>!held.has(k));
  return wpick(pool,omenWeight(recent));
}
function dealHand(n){initFate();for(let i=0;i<n;i++)S.fate.hand.push(drawOmen())}
// once a year: a new omen comes to hand, the atlas is copied every decade
function fateYear(){
  initFate();
  if(S.year>=S.fate.next){
    if(heldCount()<HAND_MAX){const o=drawOmens(2);S.fate.offers.push(o);X.newOffer=o}
    S.fate.next=S.year+fateEvery();
  }
  prophecyYear();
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
  if(A.on==='r'){if(o>=0&&S.realms[o].alive){const r=S.realms[o],c=X.byId.get(r.cap),why=OMEN_OK[k]&&OMEN_OK[k](r);
      if(why)return{ok:false,why:`${r.name}: ${why.charAt(0).toLowerCase()+why.slice(1)}`,x:c?c.x:x,y:c?c.y:y};return{ok:true,target:{r},x:c?c.x:x,y:c?c.y:y}}
    return{ok:false,why:'Lay this on the land of a realm.'}}
  if(A.on==='l'){if(!land)return{ok:false,why:'Lay this on land.'};if(k==='founder'&&tooClose(x,y,4))return{ok:false,why:'Too close to a town. Choose open land.'};
    if(k==='horde'&&tooClose(x,y,5))return{ok:false,why:'Too close to a town. The horde must gather in the wilds.'};return{ok:true,target:{cell},x,y}}
  return{ok:true,target:{cell},x,y};
}
function castOmen(k,cell){
  const t=omenTarget(k,cell);if(!t.ok)return t;
  X.fateRefs=[];const why=OMEN_FX[k](t.target);
  if(typeof why==='string')return{ok:false,why};
  const i=S.fate.hand.indexOf(k);if(i>=0)S.fate.hand.splice(i,1);
  const tn=t.target.s?t.target.s.name:t.target.r?t.target.r.name:A_ON_NAME(k,t);
  S.fate.played.push({k,y:S.year,x:t.x,yy:t.y,refs:(X.fateRefs||[]).slice(0,4),on:tn});if(S.fate.played.length>200)S.fate.played.shift();
  agg();computeBorders();dirtyPol=true;dirtyNet=true;
  return{ok:true,x:t.x,y:t.y};
}
const FL=(k,t,refs,x,y)=>(X.fateRefs=refs,log(2,'fate',`Fate laid ${ARCANA[k].n.replace(/^The /,'the ')} upon ${t}`,refs,x,y,{fate:1}));
function neighbours(r){const out=new Set();for(const[k]of X.border){const a=Math.floor(k/4096),b=k%4096;if(a===r.id&&S.realms[b]&&S.realms[b].alive)out.add(b);else if(b===r.id&&S.realms[a]&&S.realms[a].alive)out.add(a)}return[...out].map(i=>S.realms[i])}
function nearestRealm(x,y){let best=null,bd=1e9;for(const s of S.sets){const d=d2(s.x,s.y,x,y);if(d<bd){bd=d;best=S.realms[s.realm]}}return best}
const A_ON_NAME=(k,t)=>ARCANA[k].on==='w'?'the world':t.target.cell!=null?'the land '+near(t.target.cell%W,(t.target.cell/W)|0):'';
const OMEN_OK={
  wedding:r=>S.realms.some(o=>o.alive&&o.id!==r.id)?null:'There is no house left to marry into.',
  comet:r=>neighbours(r).some(o=>!findWar(r.id,o.id)&&o.id!==r.overlord&&o.overlord!==r.id)?null:'It has no neighbour left to covet.',
  usurper:r=>setsOf(r.id).length>=3?null:'It is too small to tear apart.',
  scholar:r=>setsOf(r.id).length?null:'It has no towns.',
  oath:r=>setsOf(r.id).length?null:'It has no towns.',
  voyage:r=>setsOf(r.id).some(s=>s.port)?null:'It has no harbour to sail from.',
};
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
  unwritten({cell}){const x=cell%W,y=(cell/W)|0;FL('unwritten',`the ${isLand(G.biome[cell])?'land':'sea'} ${near(x,y)}, and left the page blank.`,[],x,y);unwrite(cell)},
  wonder({s}){const r=S.realms[s.realm],n=`the ${pick(WON_A)} ${pick(WON_B)}`;s.w.push({n,y:S.year});r.stab=Math.min(100,r.stab+8);s.pop*=1.05;
    FL('wonder',`${sn(s)}. Its people raised ${n}, and pilgrims came from every realm to see it.`,['s'+s.id,'r'+r.id],s.x,s.y)},
};

/* ---------- prophecies: what Fate has foreseen, and may help bring about ---------- */
const FRAC=[[20,'a twentieth'],[16,'a sixteenth'],[12,'a twelfth'],[10,'a tenth'],[8,'an eighth'],[6,'a sixth'],[5,'a fifth'],[4,'a quarter'],[3,'a third'],[2,'half']];
// how fast a realm's people have grown over the last few decades (1 = not at all)
function momentum(id){const h=S.hist;if(!h||h.length<4)return 1;const now=h[h.length-1].p[id]||0,then=h[Math.max(0,h.length-8)].p[id]||0;return then?clamp(now/then,.3,4):1.5}
function known(){let c=0;for(const r of S.realms)if(r.alive)c+=X.cells[r.id]||0;return Math.max(1,c)}
const shareOf=id=>(X.cells[id]||0)/known();
function faithShare(f){let c=0;for(const r of S.realms)if(r.alive&&r.faith===f)c+=X.cells[r.id]||0;return c/known()}
const PROPH={
  fall:{help:['usurper','comet','rat','horde','tower'],
    make(){const rs=S.realms.filter(r=>r.alive&&r.overlord==null&&setsOf(r.id).length>=4&&S.year-r.founded>=10);if(!rs.length)return null;
      const r=wpick(rs,r=>(S.wars.some(w=>w.a===r.id||w.b===r.id)?6:1)*((r.stab??60)<45?3:1)/momentum(r.id)),n=setsOf(r.id).length;
      return{a:r.id,n,nm:r.name,txt:`the ${r.name} shall be broken`,done:`The ${r.name} was broken, as had been foretold.`,refs:['r'+r.id]}},
    check:p=>!S.realms[p.a].alive||setsOf(p.a).length<=Math.floor(p.n*2/3),
    progress(p){const k=setsOf(p.a).length,need=k-Math.floor(p.n*2/3);return`It holds ${k} of the ${p.n} towns it had; ${need} more must be lost.`}},
  rise:{help:['crown','comet','oath','harvest','wedding'],
    make(){const rs=S.realms.filter(r=>r.alive&&r.overlord==null&&setsOf(r.id).length>=2&&setsOf(r.id).length<=14);if(!rs.length)return null;const r=wpick(rs,r=>momentum(r.id)**2),n=setsOf(r.id).length,t=n+Math.max(2,Math.ceil(n*.3));
      return{a:r.id,d:t,nm:r.name,txt:`the ${r.name} shall hold ${t} towns`,done:`The ${r.name} came to hold ${t} towns, as had been foretold.`,refs:['r'+r.id]}},
    check:p=>S.realms[p.a].alive&&setsOf(p.a).length>=p.d,lost:p=>!S.realms[p.a].alive,
    progress(p){const k=setsOf(p.a).length;return`It holds ${k} town${k===1?'':'s'}; it needs ${p.d}.`}},
  empire:{help:['comet','oath','crown','harvest','usurper'],
    make(){const rs=S.realms.filter(r=>r.alive).sort((a,b)=>shareOf(b.id)-shareOf(a.id));if(rs.length<3)return null;const top=rs[0],c=rs.slice(1,4).filter(r=>shareOf(r.id)>shareOf(top.id)*.55);if(!c.length)return null;const r=wpick(c,r=>shareOf(r.id)*momentum(r.id));
      return{a:r.id,b:top.id,nm:r.name,txt:`the ${r.name} shall become the greatest realm in the known world`,done:`The ${r.name} became the greatest realm in the known world, as had been foretold.`,refs:['r'+r.id,'r'+top.id]}},
    check:p=>{if(!S.realms[p.a].alive)return false;const m=shareOf(p.a);return!S.realms.some(r=>r.alive&&r.id!==p.a&&shareOf(r.id)>m)},lost:p=>!S.realms[p.a].alive,
    progress(p){const r=S.realms.filter(r=>r.alive&&r.id!==p.a).reduce((a,b)=>!a||shareOf(b.id)>shareOf(a.id)?b:a,null);return r?`It rules ${(shareOf(p.a)*100).toFixed(1)}% of the known world; the ${r.name}, the greatest, rules ${(shareOf(r.id)*100).toFixed(1)}%.`:''}},
  peace:{help:['dove','wedding'],
    make(){if(S.wars.length<1)return null;return{txt:`the world shall know ten years without war`,done:`The world knew ten years without war, as had been foretold.`,refs:[]}},
    check:()=>S.fate.calm>=10,
    progress(){const n=new Set(S.wars.map(w=>w.name)).size;return n?`${n} war${n>1?'s are':' is'} being fought.`:`The world has been at peace for ${S.fate.calm} year${S.fate.calm===1?'':'s'}.`}},
  faith:{help:['comet','crown','harvest','prophet'],
    make(){if(rand()<.5)return null;const fs={};for(const r of S.realms)if(r.alive)fs[r.faith]=1;const c=Object.keys(fs).map(Number).filter(f=>faithShare(f)>.06&&faithShare(f)<.4);if(!c.length)return null;
      const f=pick(c),cur=faithShare(f),fr=FRAC.find(([d])=>1/d>=cur*1.15);if(!fr)return null;const F=S.faiths[f];
      return{a:f,d:fr[0],nm:F.name,txt:`the ${F.name} shall be kept across ${fr[1]} of the known world`,done:`The ${F.name} came to be kept across ${fr[1]} of the known world, as had been foretold.`,refs:[]}},
    check:p=>faithShare(p.a)>=1/p.d,
    progress(p){return`It is kept across ${(faithShare(p.a)*100).toFixed(1)}% of the known world; it needs ${(100/p.d).toFixed(0)}%.`}},
  slay:{help:['wanderer','oath'],
    make(){const bs=S.beasts.filter(b=>b.alive&&S.year-b.born>=2);if(!bs.length)return null;const b=wpick(bs,b=>1+Math.min(20,(b.kills||0)/500));
      return{a:b.id,nm:b.name,txt:`${b.name} shall be slain`,done:`${b.name} was slain, as had been foretold.`,refs:['b'+b.id]}},
    check:p=>{const b=S.beasts.find(q=>q.id===p.a);return!b||!b.alive},
    progress(p){const b=S.beasts.find(q=>q.id===p.a);return b?`The ${b.kind} has claimed ${fmtDead(b.kills||0)} lives.`:''}},
  city:{help:['harvest','wonder','crown'],
    make(){const m=Math.max(0,...S.sets.map(s=>s.pop));if(m<2000)return null;const n=Math.ceil(m*1.12/1000)*1000;
      const w=n.toLocaleString('en-GB');return{a:n,txt:`a city of ${w} souls shall stand in ${S.name}`,done:`A city of ${w} souls rose in ${S.name}, as had been foretold.`,refs:[]}},
    check:p=>S.sets.some(s=>s.pop>=p.a),
    progress(p){const s=S.sets.reduce((a,b)=>b.pop>a.pop?b:a,S.sets[0]);return s?`The greatest, ${s.name}, holds ${Math.round(s.pop).toLocaleString('en-GB')}.`:''}},
  learn:{help:['scholar','wild','voyage'],
    make(){const t=Math.max(0,...S.realms.filter(r=>r.alive).map(r=>techOf(r))),m=Math.floor(t);if(m>=6||t-m<.45)return null;
      return{a:m+1,txt:`a realm shall enter the Age of ${TECH_AGE[m+1]}`,done:`A realm entered the Age of ${TECH_AGE[m+1]}, as had been foretold.`,refs:[]}},
    check:p=>S.realms.some(r=>r.alive&&techOf(r)>=p.a),
    progress(){const r=S.realms.filter(r=>r.alive).reduce((a,b)=>techOf(b)>techOf(a)?b:a,S.realms.find(r=>r.alive));return r?`The most learned, the ${r.name}, stands at ${techOf(r).toFixed(1)} of ${'6'}.`:''}},
};
const PROPH_KEYS=Object.keys(PROPH);
function prophecyYear(){
  const F=S.fate;
  if(!S.wars.length)F.calm++;else F.calm=0;
  if(watching())return;
  const p=F.prophecy;
  if(p){const P=PROPH[p.k];
    if(P.check(p)){F.prophecy=null;F.kept++;F.past.push({k:p.k,txt:p.txt,by:p.by,y:S.year,ok:true});F.nextProphecy=S.year+8+Math.floor(rand()*8);
      log(2,'fate',p.done,p.refs||[]);const o=drawOmens(3);F.offers.push(o);X.newOffer=o;X.prophecyEnd={ok:true,p};return}
    if(S.year>=p.by||(P.lost&&P.lost(p))){F.prophecy=null;F.past.push({k:p.k,txt:p.txt,by:p.by,y:S.year,ok:false});F.nextProphecy=S.year+10+Math.floor(rand()*8);
      log(1,'fate',`The prophecy that ${p.txt} came to nothing.`,p.refs||[]);X.prophecyEnd={ok:false,p};return}
    return}
  if(S.year<F.nextProphecy)return;
  const last=F.past.length?F.past[F.past.length-1].k:null;
  for(const k of PROPH_KEYS.filter(k=>k!==last).sort(()=>rand()-.5)){const q=PROPH[k].make();if(!q)continue;
    q.k=k;q.y=S.year;q.by=S.year+Math.max(40,Math.min(100,fateEvery()*6))+Math.floor(rand()*12);F.prophecy=q;
    log(1,'fate',`A prophecy was spoken: before anno ${q.by}, ${q.txt}.`,q.refs||[]);X.newProphecy=q;return}
  F.nextProphecy=S.year+5;
}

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
