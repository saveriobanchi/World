/* =====================================================================
   LORE · what makes each world unlike the last: its tongues, the laws
   of its nature, its named wonders of the land, and its portents
   ===================================================================== */

/* ---------- tongues ---------- */
// Every people speaks one of several tongues. A world keeps a random share of that tongue's
// syllables and invents more from its sounds, so no two worlds name their towns alike.
const T_=(ps,pe,ce,gm,gf,on,v,co)=>({ps:ps.split(' '),pe:pe.split(' '),ce:ce.split(' '),gm:gm.split(' '),gf:gf.split(' '),on:on.split(' '),v:v.split(' '),co:co.split(' ')});
const withSounds=(n,on,v,co)=>Object.assign({on:on.split(' '),v:v.split(' '),co:co.split(' ')},n);
const TONGUES={
  human:{
    hearth:withSounds(NM.human,'br c d f g h l m r st th w','a e i o u ea','n rd ld m s rn th l'),
    imperial:T_('Aur Val Cass Luc Mar Ser Tib Ver Oct Cor Aem Fla Sev Pel Ant Clau Dom Hel Vit Quin','entum ia ona ium ara ica opolis ano eto ella ora esa','ia ium ana oria esia onia','ius us ian o inus ar','ia a ina ella illa ena','c l m n p r s t v qu fl tr','a e i o u ae au','n r s l x nt rc'),
    steppe:T_('Kar Tem Bat Ulu Ars Tog Boz Yer Ash Kyz Tur Sar Alt Ord Jal Kes','abad tash kul kent sar dar ul tag sai zhar ar kan','stan ar ai uk yr','ur at ek an bek ai','a ay gul ira ana','k t b s z y ch zh d','a u e i o y','r n k sh l t'),
    sun:T_('Qas Zah Am Sab Har Nur Kas Dar Rah Iz Mer Tar Sul Bah Jen Hal','ar ah im abad esh an iya un ath ir ara','ia an ad esh ir','ir ad an im ul ash','a ah ina is ara','q z s h n r d m k','a i u aa e','r d m n sh h l'),
    north:T_('Hrafn Ulf Sig Thor Grim Bjor Ey Arn Kol Hal Ragn Sten Vik Tor Ing Sval','heim vik stad fjord by holm nes gard dal vin sund borg','ia mark land ey und','ir ulf ar mund bjorn ald','a hild run dis frid veig','h sk st th v r g b','a e i o u ey','r n k ld rn f'),
    fen:T_('Dun Bal Kil Glen Ard Llan Caer Pen Tre Aber Inver Mor Bryn Cul Rath Ros','more dair wyn gal ach an ross dee loch nant fell tor','ia aid wen ach ar','an ach wen ic ar og','a wen eth ra ine','d b c g ll m br t','a e i o y ae','n r ch dd l th'),
  },
  elf:{
    leaf:withSounds(NM.elf,'l s th n v r y','a e i ae ia','l n th s r'),
    sylvan:T_('Ys Sha Ael Ivi Lae Nae Eir Sio Thae Ylu Vey Ari Isse Lio Mie Oen','nore lith shae ven ilith yse ael orin ene ithil asse lune','ae iel ys ath ene','ael is ion eth or','ae iel ys ia ene','s sh l n th v y','a e i y ae ie','l n s th r'),
    star:T_('Cael Elen Tin Mir Cir Aen Sel Ner Ol Aur Lum Fi Vae Sor Elar Ith','dil wen ion quen orin anar ilme ethil aste ondo rill emar','ion ar ande ir esse','ion dil ar endil as','iel wen e ande isse','c l m n s t v','a e i o ae','l n r s nd'),
  },
  dwarf:{
    stone:withSounds(NM.dwarf,'b d g k m r t th','a o u i','r k m n rd'),
    deep:T_('Khar Dum Gab Zor Bar Kel Nar Uz Grund Mag Az Tar Bund Gor Hag Rok','dum zul gar bad khar ul dun rak az gol','ul ak az un ar','ur ak in or od','a ul ra is dun','kh d g z b n t r','a u o i','r k z m d l n'),
    iron:T_('Eis Stahl Grub Ham Kes Ber Stein Glut Erz Kup Tief Fun Ess Kohl Gru Wolf','berg stein tal heim burg grube hall fels horn wald','ia mark land heim reich','in helm bold rik mar olf','a hild gund ra trud','b d g k st w h r','a e i o u ei','n rg l st m'),
  },
  orc:{
    war:withSounds(NM.orc,'g gr k kr m n r th z','a u o','g k sh z r th'),
    ash:T_('Azg Ghul Murz Shag Drog Gnaz Kruul Vash Zog Hrak Grub Thrak Nug Barg Sko Yag','nak gul dush mar rot zag ghash uk bul thak','ul ak ash uz og','ak ug ash nak','ga sha ka a','g gh z sh kr dr th','a u o','k z g sh r th'),
    blood:T_("Kra Zul Mo Ga Ru Va Tor Khe Nu Sha Gro Ur Da Ma Ko Ri","'zul 'gor 'ak 'mog 'tash 'ruk 'zar 'goth 'nash 'kul","'ak 'uz 'ar 'og","'ak 'ug 'ruk 'zar","'a 'ka 'sha 'ra",'k z m g r v t sh','a u o e','k z r g sh'),
  },
  halfling:{
    shire:withSounds(NM.halfling,'b p t m n l w h f','a e i o u','b m p n ck'),
    meadow:T_('Bel Clair Fleur Mar Bon Rou Pel Sau Mira Gai Lu Ver Jol Cour Doux Rem','mont ville combe pre ette bourg lieu val court eau','ette ine onne ac','ot in et ou ard','ette ine elle ie ou','b c d l m p r v j','a e i o u ou','l n r t s'),
    dyke:T_('Bram Wil Hoek Dob Pim Kees Mol Rij Zand Lem Tuin Vos Lob Gerr Hen Joop','dam hoek wyk drecht huis veld dorp sloot meer brug','ia land rijk oord','je ke em yn o','ke tje ie a ine','b d h k m p v w z','a e i o oo ij','k m n s t'),
  },
};
function makeTongue(race,R){
  const fam=TONGUES[race],keys=Object.keys(fam),k=keys[Math.floor(R()*keys.length)],t=fam[k];
  const one=a=>a[Math.floor(R()*a.length)];
  const take=(a,f,min)=>{const o=a.filter(()=>R()<f);for(let n=0;o.length<min&&n<60;n++){const x=one(a);if(!o.includes(x))o.push(x)}return o};
  const L={k,ps:take(t.ps,.65,10),pe:take(t.pe,.7,7),ce:take(t.ce,.8,4),gm:take(t.gm,.8,4),gf:take(t.gf,.8,4)};
  for(let i=0;i<10;i++){let s=one(t.on)+one(t.v);if(R()<.6)s+=one(t.co);s=cap1(s);if(s.length>=2&&!L.ps.includes(s))L.ps.push(s)}
  // a dialect borrows a few endings from a sister tongue
  if(R()<.35){const o=fam[keys[(keys.indexOf(k)+1+Math.floor(R()*(keys.length-1)))%keys.length]];for(let i=0;i<3;i++){const e=one(o.pe);if(!L.pe.includes(e))L.pe.push(e)}}
  return L;
}
// a vanished people's tongue, for elder ruins and nameless things
const ELDER={on:'x th q v z k r n y s ch'.split(' '),v:'a o u y ae'.split(' '),co:'th n x l r q m'.split(' '),end:'thar qua onn ix ath ul yr eth oth'.split(' ')};
function elderWord(R=rand){const one=a=>a[Math.floor(R()*a.length)];let s=one(ELDER.on)+one(ELDER.v);if(R()<.5)s+=one(ELDER.co)+one(ELDER.v);return cap1(s+one(ELDER.end))}

/* ---------- laws of nature: two or three per world ---------- */
const LAWS_W={
  twinmoons:{n:'Two moons',ico:'moon',d:'Two moons pull at the seas. Rivers flood often and eclipses are common.',m:{flood:2.2,eclipse:5,serpent:1.5}},
  ashen:{n:'Restless mountains',ico:'volcano',d:'The mountains smoke and grumble. Eruptions and earthquakes are frequent.',m:{quake:2.2,volcano:3.2}},
  longwinter:{n:'Cruel winters',ico:'snowflake',d:'Winters are long and bitter, and the Long Winter comes far more often.',m:{winter:4,frost:1.7}},
  plaguewind:{n:'Sickly winds',ico:'virus',d:'Disease rides on the wind. Plagues break out twice as often.',m:{plague:2.2}},
  dragons:{n:'An age of dragons',ico:'dragon',d:'Dragons are many and hungry.',m:{beast:2,beastcap:1.7,dragon:2.4}},
  wildmagic:{n:'Wild magic',ico:'wand',d:'Magic runs wild. Archmages are many, witchlight burns in the sky, and mistakes are terrible.',m:{mage:1.8,blight:1.8,surge:1}},
  truce:{n:'The gods frown on war',ico:'dove',d:'Wars are rarer here, and peace comes sooner.',m:{war:.55}},
  strife:{n:'Blood feuds',ico:'swords',d:'Old grudges run deep. Wars break out often.',m:{war:1.6}},
  faithful:{n:'The gods walk near',ico:'sparkles',d:'Prophets are many, miracles happen, and faith spreads fast.',m:{prophet:2.5,conv:1.6,miracle:1}},
  bountiful:{n:'A generous earth',ico:'wheat',d:'The soil is rich and peoples multiply quickly.',m:{grow:1.18}},
  seafarers:{n:'The sea calls',ico:'sailboat',d:'Ships sail farther, colonies spread, and pirates prosper.',m:{searange:1.4,pirate:1.8,whale:2}},
  precursors:{n:'Ruins of an elder race',ico:'building-arch',d:'The ruins of a vanished people dot the land. Their relics hold great secrets, and curses.',m:{relic:1.6}},
  nomads:{n:'Riders from the wastes',ico:'horse',d:'Hordes ride out of the wastes far more often.',m:{horde:4}},
  heroes:{n:'An age of heroes',ico:'shield-star',d:'Heroes are many and their deeds are great.',m:{hero:2.2,slay:1.25}},
  stars:{n:'Falling stars',ico:'comet',d:'Stars fall often and comets fill the sky. Star-iron lies where they land.',m:{comet:4,starfall:6}},
  deepwood:{n:'The woods are awake',ico:'trees',d:'The forests are alive and jealous of their ground.',m:{grove:2.5}},
};
const LAW_CLASH=[['truce','strife']];
const LM=k=>{let v=1;for(const l of S.laws||[]){const x=LAWS_W[l]&&LAWS_W[l].m[k];if(x!=null)v*=x}return v};
const hasLaw=l=>(S.laws||[]).includes(l);
function rollLaws(seed,want){
  const R=mulberry(seed^0x1A3F5),keys=Object.keys(LAWS_W),out=[];
  for(const w of want||[])if(LAWS_W[w]&&!out.includes(w)&&out.length<3)out.push(w);
  const n=R()<.35?3:2;
  for(let t=0;t<60&&out.length<n;t++){const k=keys[Math.floor(R()*keys.length)];if(out.includes(k))continue;if(LAW_CLASH.some(c=>c.includes(k)&&c.some(o=>o!==k&&out.includes(o))))continue;out.push(k)}
  return out;
}

/* ---------- named wonders of the land ---------- */
const MARK={
  volcano:{n:'Volcano',sym:'crater',ico:'volcano',d:'A burning mountain. It sleeps for lifetimes, and wakes in fire.'},
  tree:{n:'Great tree',sym:'oak',ico:'tree',d:'A tree older than any realm. Pilgrims tie ribbons to its lowest boughs.'},
  stones:{n:'Standing stones',sym:'stones',ico:'star',d:'Raised by no one living. On the longest night, they are said to sing.'},
  whirl:{n:'Whirlpool',sym:'whirlc',ico:'ripple',d:'A churning mouth in the sea. Sailors give it a wide berth and a coin.'},
  elder:{n:'Elder ruins',sym:'ruins',ico:'building-arch',d:'The ruins of a people who were gone before the first fires were lit.'},
  crater:{n:'Star crater',sym:'crater',ico:'comet',d:'Where a star fell. Smiths prize the black iron found in the pit.'},
};
const MARK_DOM={volcano:'disaster',tree:'nature',stones:'magic',whirl:'disaster',elder:'knowledge',crater:'magic'};
const ELDER_FOLK=['the Vanished','the Serpent Kings','the Star-Folk','the Grey Builders','the Moon-Born','the Eyeless Ones','the First Singers','the Drowned Court'];
const mn=(m,c)=>`<a class="ref m" data-ref="m${m.id}">${c?capF(m.name):m.name}</a>`;
function markName(k,o={}){
  const e=()=>elderWord();
  if(o.dream)return o.dream;
  if(k==='volcano')return pick([()=>`Mount ${e()}`,()=>`the ${pick(['Smoking','Burning','Grey','Red','Sleeping','Iron','Ashen'])} ${pick(['Throne','Crown','Anvil','Mother','Forge','Tooth','Hearth'])}`,()=>`the Hearth of ${e()}`])();
  if(k==='tree')return pick([()=>`the ${pick(['Mother','Elder','Whispering','Silver','Grandfather','Weeping','Thousand-Year','Hollow'])} ${pick(['Oak','Ash','Yew','Tree','Elm','Linden'])}`,()=>`the ${pick(['Oak','Ash','Yew'])} of ${e()}`])();
  if(k==='stones')return pick([()=>`the ${pick(['Nine','Seven','Twelve','Thirteen','Five'])} ${pick(['Maidens','Kings','Sisters','Watchers','Dancers','Mourners','Giants'])}`,()=>`the Stones of ${e()}`,()=>`the ${e()} Ring`])();
  if(k==='whirl')return pick([()=>`the Maw of ${e()}`,()=>`the ${pick(['Old Woman’s','Devil’s','Weeping','Hungry','Black'])} ${pick(['Churn','Cauldron','Gyre','Mouth'])}`])();
  if(k==='elder')return e();
  if(k==='crater')return `the ${pick(['Starfall','Star-Pit','Fallen Star','Black Pit'])} of ${o.near||e()}`;
  return e();
}
function addMark(k,x,y,o={}){
  const m={id:S.nid++,k,name:markName(k,o),x,y,born:S.year};if(o.baked){m.baked=1;m.tx=o.v[2];m.ty=o.v[3];m.by=o.v[4];m.vw=o.v[5]}
  S.marks.push(m);return m;
}
function freeCell(test,minD=10){
  for(let t=0;t<600;t++){const i=(rand()*N)|0,x=i%W,y=(i/W)|0;if(!test(i))continue;if(S.marks.some(m=>d2(m.x,m.y,x,y)<minD*minD))continue;return i}
  return -1;
}
function placeMarks(names){
  names=names||{};
  const vs=(G.volcs||[]).slice();shuffle(vs);
  const nv=hasLaw('ashen')?3:vs.length?1:0;
  for(let k=0;k<nv;k++){
    if(vs[k])addMark('volcano',vs[k][0],vs[k][1],{baked:1,v:vs[k],dream:k===0?names.volcano:null});
    else{const i=freeCell(i=>G.biome[i]===B.PEAK||G.biome[i]===B.MOUNTAIN);if(i>=0)addMark('volcano',i%W,(i/W)|0,{dream:k===0?names.volcano:null})}}
  const put=(k,n,test,dream)=>{for(let j=0;j<n;j++){const i=freeCell(test);if(i>=0)addMark(k,i%W,(i/W)|0,{dream:j===0?dream:null})}};
  put('tree',hasLaw('deepwood')?3:1,i=>G.biome[i]===B.FOREST||G.biome[i]===B.JUNGLE||G.biome[i]===B.TAIGA,names.tree);
  put('stones',chance(.5)?2:1,i=>G.biome[i]===B.PLAINS||G.biome[i]===B.HILLS||G.biome[i]===B.TUNDRA||G.biome[i]===B.SAVANNA,names.stones);
  put('whirl',hasLaw('twinmoons')?2:(names.whirl||chance(.65))?1:0,i=>!isLand(G.biome[i])&&G.seaDist[i]>=2&&G.seaDist[i]<=5,names.whirl);
  put('elder',hasLaw('precursors')?5:chance(.45)?1:0,i=>isLand(G.biome[i])&&G.biome[i]!==B.PEAK&&G.biome[i]!==B.SNOW,names.elder);
  if(!S.elders)S.elders=names.folk||pick(ELDER_FOLK);
}

/* ---------- portents: the small strange things a chronicle remembers ---------- */
const PORTENTS=[
  ['a calf was born with two heads','ill'],['the wells ran red for three days','ill'],['frogs fell with the rain','odd'],
  ['every bell rang at midnight, though no hand touched a rope','ill'],['a white stag walked through the market and was gone','good'],
  ['fishermen netted a fish with a gold ring in its belly','good'],['the river ran backwards for an hour','odd'],['a child spoke in a tongue no one knew','odd'],
  ['the statues in the temple wept','ill'],['moths in their millions darkened the sky','odd'],['a hermit came down from the hills claiming to be three hundred years old','odd'],
  ['ravens gathered on the walls and would not leave','ill'],['the dead were seen walking the walls at dusk','ill'],['a strange star hung over the rooftops for a week','good'],
  ['the mice fled the granaries in a single night','ill'],['a beggar paid for his bread in coins no one could read','odd'],
  ['the wind sang in the chimneys a tune everyone knew and no one had learned','odd'],['bees swarmed the crown of the old statue','good'],
  ['a well-digger broke into a cavern of blue crystal','good'],['snow fell in midsummer, but only on the temple','odd'],['a wolf with silver eyes followed the night watch','ill'],
  ['the millpond froze in a single summer night','odd'],['the old oak in the square bloomed in winter','good'],['all the dogs howled at once, at noon','ill'],
  ['a girl dreamt the names of every ruler to come, and wrote them down','odd'],['an eagle dropped an iron crown in the square','good'],
  ['twins were born holding hands','good'],['the shadows ran the wrong way for a whole afternoon','odd'],['a rain of tiny silver fish fell on the fields','odd'],
  ['every candle in the city guttered blue','ill'],['a stranger in grey bought every mirror in the market','odd'],['a spring of warm water burst from the steps of the hall','good'],
];
const PORT_SEA=[['a ship with no crew drifted into the harbour','ill'],['the tide went out and did not return until morning','ill'],['a mermaid was seen combing her hair on the harbour wall','odd'],['a whale beached itself below the walls, and fed the town all winter','good']];
const READ={good:['Priests called it a blessing','The folk took heart','Seers promised a golden age','It was taken as a good sign'],
  ill:['Seers foretold war','Many fled to the countryside','The folk barred their doors','Priests called for penance','No one slept easily that year'],
  odd:['Scholars argued over it for years','No one could agree what it meant','It is spoken of still','The chroniclers wrote it down and moved on']};
function portent(){
  if(!S.sets.length)return;
  const s=pick(S.sets),pool=s.port&&chance(.3)?PORT_SEA:PORTENTS,[t,kind]=pick(pool),r=S.realms[s.realm];
  if(kind==='good'){r.stab=Math.min(100,r.stab+3);s.pop*=1.01}else if(kind==='ill'){r.stab=Math.max(0,r.stab-3);s.unrest=Math.min(1,s.unrest+.1)}
  log(kind==='odd'?0:chance(.3)?1:0,'portent',`In ${sn(s)}, ${t}. ${pick(READ[kind])}.`,['s'+s.id,'r'+r.id],s.x,s.y,{tone:kind});
}

/* ---------- richer names ---------- */
const WAR_A=['Red','Broken','Iron','Weeping','Burning','Silent','Twin','Black','Golden','Hollow','Last','Long'];
const WAR_B=['Crown','Banner','Oath','Rose','Throne','Bridge','Wolf','Gate','Spear','Tower','Winter','Harvest'];
function warTitle(att,def){
  return pick([()=>`The War of ${pick(WAR_N)}`,()=>`The ${att.core}–${def.core} War`,()=>`The War of the ${pick(WAR_A)} ${pick(WAR_B)}`,
    ()=>`The War of ${att.ruler.name}’s ${pick(['Claim','Pride','Wrath','Oath','Folly','Grief'])}`,()=>`The ${pick(['Summer','Hollow','Bitter','Kinslayers’','Bread','Bell','Salt'])} War`])();
}
const F_C=['Teachings','Mysteries','Song','Path','Vigil','Testament','Lantern'];
function faithTitle(origin){
  const r=origin?S.realms[origin.realm]:null,race=r?r.race:pick(RK);
  return pick([()=>pick(F_P).replace('{x}',pick(F_A)+' '+pick(F_B)),()=>pick(F_P).replace('{x}',pick(F_A)+' '+pick(F_B)),
    ()=>`${pick(F_C)} of ${given(race,chance(.4))}`,()=>`${pick(F_C)} of the ${pick(F_B)}`,()=>`${pick(['Old','Hidden','Narrow','Bright','Quiet'])} Way of ${coreName(race)}`])();
}
const PL_C=['Sweat','Fever','Cough','Pox','Rot','Shakes','Sleep'];
function plagueTitle(o){
  return pick([()=>`the ${pick(PL_A)} ${pick(PL_B)}`,()=>`the ${pick(PL_A)} ${pick(PL_B)}`,()=>`the ${o.name} ${pick(PL_C)}`,()=>`the ${pick(PL_C)} of ${o.name}`,()=>`the ${pick(['Dancing','Singing','Bleeding','Burning','Sleeping','Laughing'])} ${pick(['Sickness','Death','Mania','Plague'])}`])();
}
function wonderTitle(r){
  return pick([()=>`the ${pick(WON_A)} ${pick(WON_B)}`,()=>`the ${pick(WON_A)} ${pick(WON_B)}`,()=>`the ${pick(WON_B)} of ${r.ruler.name}`,()=>`the ${pick(['Great','High','Hanging','Thousand-Step','Sunlit','Drowned'])} ${pick(WON_B)} of ${r.core}`])();
}
const OUT_A=['Red','Black','Grey','Laughing','Hollow','Iron','Rusty','Silent','Bloody','Hanged','Ragged','Merry'],OUT_B=['Hands','Knives','Wolves','Crows','Boars','Spears','Brothers','Ravens','Masks','Hounds','Foxes'];
const SEA_A=['Salt','Black','Red','Drowned','Brine','Tide','Gull','Kraken','Storm','Grey'],SEA_B=['Reavers','Wolves','Sisters','Teeth','Sails','Dogs','Corsairs','Crown','Widows','Knives'];
function outlawTitle(kind,race){
  const used=new Set(S.bands.map(b=>b.name));
  for(let t=0;t<12;t++){const n=kind==='pirate'?pick([()=>pick(PIRATE_N),()=>`the ${pick(SEA_A)} ${pick(SEA_B)}`,()=>`${given(race||'human',chance(.3))}’s ${pick(SEA_B)}`])():pick([()=>pick(BANDIT_N),()=>`the ${pick(OUT_A)} ${pick(OUT_B)}`,()=>`${given(race||'human',chance(.3))}’s ${pick(OUT_B)}`])();if(!used.has(n))return n}
  return kind==='pirate'?'the Sea Dogs':'the Nameless';
}

/* ---------- the lore's own seasons: wonders of the land, laws, portents ---------- */
const RELICS=['a sealed jar of black glass','a crown that hums when touched','star-charts carved in jade','a door that opens onto nothing','a book that writes itself',
  'a mirror that shows tomorrow','a sleeping man of iron','a lens of perfect crystal','the bones of a thing with nine arms','a map of a world that is not this one','a bell no one can ring'];
function loreSeason(){
  if(!S.marks)return;
  if(chance(.055))portent();
  // falling stars
  if(chance(.0009*LM('starfall')))starfall();
  // witchlight
  if(LM('surge')&&hasLaw('wildmagic')&&chance(.012)){const rs=S.realms.filter(r=>r.alive);if(rs.length){const r=pick(rs),c=X.byId.get(r.cap);if(c){
    let txt=`Witchlight burned in the sky over ${rn(r)} for ${ri(3,12)} nights.`;
    if(r.k.arcane<6&&chance(.35)){const lv=r.k.arcane;r.k.arcane++;txt+=` Its wizards learned ${FIELDS.arcane.l[lv]} from the light.`}else txt+=' Cattle would not graze, and children dreamt in colours.';
    log(1,'surge',txt,['r'+r.id],c.x,c.y)}}}
  // miracles
  if(hasLaw('faithful')&&chance(.012)&&S.sets.length){const s=wpick(S.sets,t=>t.b.temple?3:1),r=S.realms[s.realm],f=faithOf(r);
    s.pop*=1.03;r.stab=Math.min(100,r.stab+5);
    log(1,'miracle',`In ${sn(s)}, ${pick(['a spring of healing water rose in the temple yard','the blind saw again at the altar','a drowned child woke on the shore','the plague-sick rose from their beds on the same morning','oil burned for a month in an empty lamp'])}. Pilgrims of the ${f.name} came from every land.`,['s'+s.id,'r'+r.id],s.x,s.y)}
  if(S.season!==3)return;
  for(const m of S.marks){if(m.dead)continue;
    const owner=S.owner[m.y*W+m.x],R=owner>=0?S.realms[owner]:null;
    if(m.k==='volcano'&&!(m.erupt>S.year)&&chance(.0032*LM('volcano')))erupt(m);
    else if(m.k==='tree'){
      if(R&&chance(.012)){R.stab=Math.min(100,R.stab+2);log(0,'grove',`Pilgrims from across ${rn(R)} came to tie ribbons on ${mn(m)}.`,['m'+m.id,'r'+R.id],m.x,m.y)}
      if(LM('grove')>1&&chance(.03)){const s=S.sets.find(t=>t.pop<700&&d2(t.x,t.y,m.x,m.y)<64);if(s)destroySettlement(s,`was swallowed by the woods around ${mn(m)}`,['m'+m.id],'grove')}
      if(S.armies.some(a=>d2(a.x,a.y,m.x,m.y)<9)&&chance(.08)){m.dead=S.year;log(2,'fire',`Soldiers set ${mn(m)} alight. It burned for nine days, and the land around it mourned.`,['m'+m.id],m.x,m.y)}
    }
    else if(m.k==='stones'&&chance(.014)){
      const blight=hasLaw('wildmagic')&&chance(.35);
      if(blight){S.scars.push({kind:'blight',x:m.x,y:m.y,r:ri(2,4),until:S.year+ri(30,80),cause:m.name});log(2,'surge',`On the longest night ${mn(m)} sang, and the land around them withered into wild magic.`,['m'+m.id],m.x,m.y)}
      else{if(R&&R.k.arcane<6&&chance(.25)){const lv=R.k.arcane;R.k.arcane++}
        log(1,'stones',`On the longest night ${mn(m)} ${pick(['glowed with a pale light','sang a single long note','cast shadows toward the moon','were found ringed with frost flowers'])}. ${R?`Hedge-witches of ${rn(R)} gathered there by the hundred.`:'No one was there to see it but the shepherds.'}`,['m'+m.id,R&&'r'+R.id],m.x,m.y)}
    }
    else if(m.k==='whirl'&&chance(.04)){
      const lane=(X.routes||[]).find(t=>{if(!t.sea)return false;const a=X.byId.get(t.a),b=X.byId.get(t.b);return a&&b&&d2((a.x+b.x)/2,(a.y+b.y)/2,m.x,m.y)<20*20});
      if(lane){const r=S.realms[lane.ra],loss=Math.min(r.gold*.12,300);r.gold-=loss;
        log(1,'maw',`A merchant fleet of ${rn(r)} was dragged down by ${mn(m)}, with ${fmt(loss)} crowns of cargo.`,['m'+m.id,'r'+r.id],m.x,m.y)}
    }
    else if(m.k==='elder'&&R&&(m.delved||0)<3&&chance(.02*LM('relic'))){
      m.delved=(m.delved||0)+1;const relic=pick(RELICS);
      if(chance(.28)){spawnBeast({kind:'lich',cell:m.y*W+m.x,ruin:{name:m.name}});log(1,'relic',`Delvers of ${rn(R)} broke into the deepest vault of ${mn(m)} and found ${relic}. Something woke.`,['m'+m.id,'r'+R.id],m.x,m.y)}
      else{const f=FK.reduce((a,b)=>R.k[b]<R.k[a]?b:a,FK[0]),lv=R.k[f];if(lv<6)R.k[f]++;
        log(1,'relic',`Delvers of ${rn(R)} found ${relic} in the ruins of ${mn(m)}${lv<6?`, and from it learned ${FIELDS[f].l[lv]}`:''}.`,['m'+m.id,'r'+R.id],m.x,m.y)}
    }
  }
}
function erupt(m){
  m.erupt=S.year+ri(1,3);let dead=0;
  for(const s of S.sets.slice()){const d=d2(s.x,s.y,m.x,m.y);if(d>49)continue;const k=1-Math.sqrt(d)/7;
    if(s.pop<900&&d<16&&chance(.55)){dead+=s.pop;destroySettlement(s,`was buried under the ash of ${mn(m)}`,['m'+m.id],'eruption')}
    else{const l=s.pop*(.08+.3*k);s.pop-=l;dead+=l}}
  S.scars.push({kind:'ash',x:m.x,y:m.y,r:ri(3,5),until:S.year+ri(20,60)});
  log(2,'eruption',`${mn(m,1)} woke in fire. Ash fell for a season${dead>50?` and ${fmtDead(dead)} died`:' across the empty hills'}.`,['m'+m.id],m.x,m.y);
}
function starfall(){
  const i=freeCell(i=>isLand(G.biome[i])&&G.biome[i]!==B.SNOW,6);if(i<0)return;const x=i%W,y=(i/W)|0;
  const s=S.sets.reduce((a,b)=>!a||d2(b.x,b.y,x,y)<d2(a.x,a.y,x,y)?b:a,null),close=s&&d2(s.x,s.y,x,y)<9;
  const m=addMark('crater',x,y,{near:s&&d2(s.x,s.y,x,y)<400?s.name:null});
  let tail='';
  if(close){const l=s.pop*(.1+rand()*.25);s.pop-=l;tail=` It struck near ${sn(s)}, and ${fmtDead(l)} died in the fire.`}
  const owner=S.owner[i],R=owner>=0?S.realms[owner]:null;
  if(R&&R.k.metal<6&&chance(.6)){const lv=R.k.metal;R.k.metal++;tail+=` Smiths of ${rn(R)} dug star-iron from the pit and learned ${FIELDS.metal.l[lv]}.`}
  log(2,'starfall',`A star fell from the sky and struck the earth ${near(x,y)}, leaving ${mn(m)}.${tail}`,['m'+m.id,close&&'s'+s.id,R&&'r'+R.id],x,y);
}

/* ---------- a world's lore is fixed at its genesis ---------- */
function sanitizeName(t,max=28){t=String(t||'').replace(/[^A-Za-zÀ-ɏ' \-’]/g,'').replace(/\s+/g,' ').trim();return t.slice(0,max)}
function tongueFromDream(race,p,R){
  const base=makeTongue(race,R);if(!p||typeof p!=='object')return base;
  const list=(a,re,max)=>Array.isArray(a)?[...new Set(a.map(x=>String(x).trim().toLowerCase()).filter(x=>re.test(x)))].slice(0,max):[];
  const st=/^[a-zÀ-ɏ][a-zÀ-ɏ']{0,8}$/,en=/^[a-zÀ-ɏ'][a-zÀ-ɏ']{0,7}$/;
  const ps=list(p.stems,st,40).map(cap1),pe=list(p.place_endings,en,24),ce=list(p.realm_endings,en,12),gm=list(p.male_endings,en,12),gf=list(p.female_endings,en,12);
  if(ps.length<6||pe.length<4)return base;
  return{k:'dreamt',ps,pe,ce:ce.length>=2?ce:base.ce,gm:gm.length>=3?gm:base.gm,gf:gf.length>=3?gf:base.gf,culture:sanitizeName(p.culture,60)};
}
function initLore(cfg){
  const d=cfg.dream||null;
  S.lang={};for(const race of RK){const R=mulberry((S.seed^0x7F4A7C15)+RK.indexOf(race)*7919);S.lang[race]=d&&d.peoples?tongueFromDream(race,d.peoples[race],R):makeTongue(race,R)}
  S.marks=[];S.fields=[];S.tales={};
  if(d&&d.folk)S.elders=sanitizeName(d.folk,32);
}
