/* =====================================================================
   CLAUDE AT THE TABLE
   Claude writes into the world in three places, and only when the viewer asks:
     · Genesis can dream a whole world from one line: its name, tongues, faiths, laws, marvels and legends.
     · The Unwritten, the twenty-first arcanum, lets Claude write one event nobody scripted.
     · Every sheet can tell its subject's legend, drawn from the chronicle.
   Without Claude (a saved copy of the page, a refusal, a limit) the atlas keeps its own generators,
   and the Unwritten is written by chance instead.
   ===================================================================== */
const AI={s:null,ok:false};
const AI_HIDE=new Set(['not_granted','sampling_disabled','not_declared','capability_disabled','capability_removed']);
function aiInit(){
  let p=null;try{p=window.claude&&typeof window.claude.use==='function'?window.claude.use('sample'):null}catch(e){p=null}
  if(p&&p.then)p.then(s=>{if(s){AI.s=s;AI.ok=true;aiLight()}}).catch(()=>{});
}
// what to tell the viewer when a call fails; permanent refusals hide every Claude affordance
function aiFail(e){const c=(e&&e.code)||'upstream_error';
  if(AI_HIDE.has(c)){AI.ok=false;aiLight();return null}
  if(c==='cancelled')return null;
  if(c==='rate_limited')return e.reason==='usage_limit'?'You have reached your Claude usage limit for now.':'Claude is busy. Try again in a little while.';
  if(c==='session_expired')return'Sign in to Claude again, then try once more.';
  if(c==='invalid_json')return'Claude’s answer came back garbled. Try again.';
  if(c==='prompt_too_large')return'There is too much history to send at once.';
  return'Claude could not answer just now. Try again.';
}
function aiLight(){
  document.body.classList.toggle('has-ai',AI.ok);
  const box=$('#gDreamBox');if(box)box.hidden=!AI.ok;
  if(S&&sel)renderDetail();
}
const plain=h=>new DOMParser().parseFromString(String(h||''),'text/html').body.textContent.replace(/\s+/g,' ').trim();
function worldBrief(){
  const laws=(S.laws||[]).map(k=>`${LAWS_W[k].n} (${LAWS_W[k].d})`).join(' ');
  const realms=S.realms.filter(r=>r.alive&&r.overlord==null).sort((a,b)=>(X.pop[b.id]||0)-(X.pop[a.id]||0)).slice(0,7)
    .map(r=>`${r.name} (${RACES[r.race].pl}, keeping the ${faithOf(r).name})`).join('; ');
  const era=S.eras[S.eras.length-1];
  return`The world is called ${S.name}. It is now year ${S.year}, in ${era?era.name:'its first age'}. Laws that hold only in this world: ${laws||'none beyond the common ones'}. Before the first realms, ${S.elders||'a vanished people'} lived here. The great realms today: ${realms||'none'}.`;
}
// put chronicle links back on the names Claude used, so its prose reads like the rest of the chronicle
const A_=(c,ref)=>t=>`<a class="ref ${c}" data-ref="${ref}">${t}</a>`;
function linkNames(text,links,made){let out=esc(text);const put=[];
  links.forEach(([name,wrap],j)=>{if(!name||name.length<3)return;const full=esc(name),bare=full.replace(/^the /i,''),low=out.toLowerCase();
    let i=low.indexOf(full.toLowerCase()),len=full.length;if(i<0){i=low.indexOf(bare.toLowerCase());len=bare.length}
    if(i<0){if(j===0&&made)out+=` ${made===2?'Their name was':'They called it'} \u0001${put.push(wrap(full))-1}\u0002.`;return}
    out=out.slice(0,i)+`\u0001${put.push(wrap(out.slice(i,i+len)))-1}\u0002`+out.slice(i+len)});
  return out.replace(/\u0001(\d+)\u0002/g,(m,k)=>put[+k])}

/* ---------- 1 · dreaming a world ---------- */
const LAW_MENU=()=>Object.entries(LAWS_W).map(([k,L])=>`${k}: ${L.n}. ${L.d}`).join('\n');
function dreamPrompt(premise,races){
  const peoples=races.map(r=>`"${r}": {"culture": "one phrase on how these ${RACES[r].pl} live in this world", "stems": [16 to 24 invented name roots, 2 to 5 letters, lowercase, all in one consistent sound], "place_endings": [8 to 12 suffixes for towns, 1 to 5 letters], "realm_endings": [3 to 5 suffixes for realm names], "male_endings": [4 to 6], "female_endings": [4 to 6], "faith": "the name of their first faith, e.g. Choir of the Drowned Bell"}`).join(',\n    ');
  return`You are dreaming up a fantasy world for a living atlas, a simulation that will then run by itself for centuries. Read the viewer's premise and invent the world's bones in its spirit. Make every name your own: no names from existing books, games or films. Each people needs its own unmistakable sound, so a reader could tell an elven town from a dwarven one by its name alone. A town name is a stem plus a place ending, e.g. stem "vel" + ending "athar" makes Velathar, so choose stems and endings that join well.

The premise: """${premise}"""

Choose up to three laws of nature from this list (use the keys), only ones the premise suggests:
${LAW_MENU()}

Reply with only this JSON:
{
  "world": "the world's name, one or two words",
  "age": "the name of its first age, e.g. The Age of Salt",
  "folk": "the vanished people who lived here before everyone else, e.g. the Glass Kings",
  "land": "isles" or "continents" or "pangaea", or null if the premise does not say,
  "laws": ["law keys"],
  "peoples": {
    ${peoples}
  },
  "landmarks": {"volcano": "name", "tree": "name of a vast ancient tree", "stones": "name of a stone circle", "whirl": "name of a whirlpool", "elder": "name of the elder ruins"},
  "legends": ["two or three single-sentence creation legends, told the way this world's people tell them"]
}`;
}
let dreamCtl=null;
async function dreamWorld(premise,races,onStatus){
  dreamCtl=new AbortController();
  const d=await AI.s.json(dreamPrompt(premise,races),{signal:dreamCtl.signal,modelTier:'default',onText:({text})=>{
    const m=[...text.matchAll(/"(world|age|folk|faith|culture|volcano|tree|stones|whirl|elder)"\s*:\s*"([^"]{2,60})"/g)].pop();
    onStatus(m?`Dreaming… ${m[2]}`:'Thinking…')}});
  dreamCtl=null;
  if(!d||typeof d!=='object'||Array.isArray(d))throw{code:'invalid_json'};
  const out={world:d.world,age:d.age,folk:d.folk,laws:Array.isArray(d.laws)?d.laws.filter(k=>LAWS_W[k]).slice(0,3):[],peoples:d.peoples&&typeof d.peoples==='object'?d.peoples:{},
    landmarks:{},legends:Array.isArray(d.legends)?d.legends.filter(t=>typeof t==='string').slice(0,3):[]};
  if(['isles','continents','pangaea'].includes(d.land))out.land=d.land;
  if(d.landmarks&&typeof d.landmarks==='object')for(const k of['volcano','tree','stones','whirl','elder']){const n=sanitizeName(d.landmarks[k],32).replace(/^The /,'the ');if(n)out.landmarks[k]=n}
  return out;
}

/* ---------- 2 · the Unwritten ---------- */
// what Claude may make happen; each is checked against the place before it is offered
const UW={
  blessing:{d:'the realm here prospers: full granaries, calm, gold',need:'r',fx:'miracle'},
  plague:{d:'a sickness begins in the nearest town and travels the roads (name it)',need:'s',fx:'plague'},
  fire:{d:'fire takes the nearest town',need:'s',fx:'fire'},
  quake:{d:'the earth shakes here',need:'',fx:'quake'},
  flood:{d:'the waters rise over the nearby lowlands',need:'',fx:'flood'},
  beast:{d:'a monster wakes here (name it)',need:'',fx:'slay'},
  prophet:{d:'a new faith is born in the nearest town (name it)',need:'s',fx:'prophet'},
  wonder:{d:'the nearest town raises a wonder (name it)',need:'s',fx:'wonder'},
  hero:{d:'someone from the nearest town takes up the road as a hero (name them)',need:'s',fx:'slay'},
  war:{d:'the realm here goes to war with a neighbour',need:'n',fx:'battle'},
  peace:{d:'the wars of the realm here end',need:'w',fx:'miracle'},
  gold:{d:'a great treasure is found',need:'r',fx:'relic'},
  learning:{d:'the realm here learns something new',need:'r',fx:'relic'},
  marvel:{d:'a new marvel appears in the land: a stone circle or a great tree, or a whirlpool at sea (name it)',need:'',fx:'stones'},
  exodus:{d:'the nearest town is emptied, its people gone',need:'s',fx:'ruin'},
  omen:{d:'nothing changes but what people believe',need:'',fx:'portent'},
};
function placeOf(cell){
  const x=cell%W,y=(cell/W)|0,land=isLand(G.biome[cell]),o=S.owner[cell];
  let s=null,bd=144;for(const t of S.sets){const d=d2(t.x,t.y,x,y);if(d<bd){bd=d;s=t}}
  const r=o>=0&&S.realms[o].alive?S.realms[o]:s?S.realms[s.realm]:null;
  const ns=r?neighbours(r).filter(q=>!findWar(r.id,q.id)&&q.id!==r.overlord&&q.overlord!==r.id):[];
  const wars=r?S.wars.filter(w=>w.a===r.id||w.b===r.id):[];
  const beasts=S.beasts.filter(b=>b.alive&&d2(b.x,b.y,x,y)<400),marks=S.marks.filter(m=>d2(m.x,m.y,x,y)<400);
  const ok=k=>{const n=UW[k].need;return n===''||(n==='s'&&s)||(n==='r'&&r)||(n==='n'&&r&&ns.length)||(n==='w'&&wars.length)};
  return{x,y,land,s,r,ns,wars,beasts,marks,cell,effects:Object.keys(UW).filter(ok)};
}
function placeBrief(P){
  const L=[];L.push(`The card fell on ${P.land?BIOME[G.biome[P.cell]].n.toLowerCase()+' land':'the open sea'} ${plain(near(P.x,P.y))}.`);
  if(P.r)L.push(`It is ${P.r.alive&&S.owner[P.cell]===P.r.id?'within':'close to'} ${P.r.name}, a ${RACES[P.r.race].n.toLowerCase()} realm ruled by ${plain(rulerStr(P.r))} of House ${P.r.ruler.dyn}, keeping the ${faithOf(P.r).name}${P.wars.length?`, at war with ${P.wars.map(w=>S.realms[w.a===P.r.id?w.b:w.a].name).join(' and ')}`:''}. Its motto: "${P.r.motto}".`);
  if(P.s)L.push(`The nearest town is ${P.s.name}, a ${kind(P.s.pop).toLowerCase()} of ${fmt(P.s.pop)}${Object.keys(P.s.b).length?`, with its ${Object.keys(P.s.b).map(k=>BUILD[k].n.toLowerCase()).join(', ')}`:''}${P.s.w.length?`, home to ${P.s.w.map(w=>w.n).join(' and ')}`:''}.`);
  if(P.marks.length)L.push(`Nearby: ${P.marks.map(m=>`${capF(m.name)} (${MARK[m.k].n.toLowerCase()})`).join(', ')}.`);
  if(P.beasts.length)L.push(`Abroad in these parts: ${P.beasts.map(b=>`${b.name}, a ${b.kind}`).join('; ')}.`);
  const recent=S.log.filter(e=>e.x!=null&&d2(e.x,e.yy,P.x,P.y)<256&&e.c!=='fate').slice(-6).map(e=>`Year ${e.y}: ${plain(e.t)}`);
  if(recent.length)L.push(`Lately, near here:\n${recent.join('\n')}`);
  return L.join('\n');
}
function unwritePrompt(P){
  return`You are Fate's hand in a living fantasy atlas, a world that simulates itself. The viewer has laid the Unwritten, a card that lets something happen that no rule of the simulation would produce. Write that one event.

${worldBrief()}

${placeBrief(P)}

Choose exactly one effect from this list; the simulation will carry it out:
${P.effects.map(k=>`${k}: ${UW[k].d}`).join('\n')}

Make it strange, specific and true to this world: a small uncanny detail is better than spectacle. Prefer an effect that grows out of what is happening here. Use only the names given above, plus at most one new name for what you create.

Reply with only this JSON:
{"title": "2 to 5 words", "text": "one or two sentences in the past tense, as a chronicler would record it, at most 55 words", "effect": "one key from the list", "name": "the new name if the effect creates something, else an empty string"}`;
}
// the hand of chance writes when Claude cannot
const UW_TALES={
  blessing:P=>['The Unlooked-for Spring',`Every well in ${P.r.name} ran sweet with milk for a single morning. That year no child there went hungry, and no one could say why.`],
  plague:P=>['The Grey Visitor',`A stranger with no shadow passed through ${P.s.name} and asked for water at every door. Those who gave it fell sick before the moon turned.`],
  fire:P=>['The Candle in the Granary',`A candle no one had lit was found burning in the granary of ${P.s.name}. By dawn half the town was ash.`],
  quake:P=>['The Ground Turned Over',`The earth ${plain(near(P.x,P.y))} rolled like a sleeper turning in bed. Old wells ran dry and new springs broke from the stones.`],
  flood:P=>['The Sea Remembered',`The water rose ${plain(near(P.x,P.y))} with no storm behind it, as if the sea had remembered land it used to own.`],
  beast:P=>['Something Woke',`Herders ${plain(near(P.x,P.y))} found tracks too large to be any animal, and smoke rising from a hill that had never smoked.`],
  prophet:P=>['A Voice in the Market',`A mute girl in ${P.s.name} spoke one morning, and what she said became a creed by evening.`],
  wonder:P=>['The Work of One Night',`The people of ${P.s.name} woke to find a tower standing in the square, finished, and no one who would admit to building it.`],
  hero:P=>['The Road Calls',`A child of ${P.s.name} dreamt the same road three nights running, and on the fourth day took a sword and walked it.`],
  war:P=>['An Insult Written Down',`A letter no one sent reached the court of ${P.r.name}, full of insults in a neighbour's hand. The court did not wait to ask.`],
  peace:P=>['The Silent Spring',`The war-horns of ${P.r.name} would not sound. Captains blew until they bled, then went home.`],
  gold:P=>['The Plough Struck Gold',`A ploughman of ${P.r.name} turned up a crown so old its jewels had become glass. The treasury bought it and grew fat.`],
  learning:P=>['The Book That Wrote Itself',`A book with blank pages was found on the steps of a school in ${P.r.name}. Each night a little more of it was written.`],
  marvel:P=>[P.land?'The Stones That Were Always There':'The Mouth in the Sea',P.land?`Stones stood ${plain(near(P.x,P.y))} where there had been none, and the oldest folk swore there always had been.`:`The sea ${plain(near(P.x,P.y))} opened a slow, turning mouth and did not close it again.`],
  exodus:P=>['The Empty Town',`One morning ${P.s.name} was found empty: bread in the ovens, doors open, and every soul gone.`],
  omen:P=>['A Page Left Blank',`For one whole season, nothing ${plain(near(P.x,P.y))} cast a shadow. Then the shadows came back, and nobody spoke of it.`],
};
function uwChance(P){const w={omen:.5,marvel:1.4,beast:1,quake:.7,flood:P.land?.3:1,blessing:1,plague:.8,fire:.7,prophet:1,wonder:1,hero:1,war:.7,peace:1,gold:.8,learning:1,exodus:.4};
  const k=wpick(P.effects,k=>w[k]||.5),[title,text]=UW_TALES[k](P);return{title,text,effect:k,name:''}}
function applyUnwritten(P,eff,name){
  const{x,y,s,r,cell}=P,refs=[],links=[];let made=0;if(s){refs.push('s'+s.id);links.push([s.name,A_('s','s'+s.id)])}if(r){refs.push('r'+r.id);links.push([r.name,t=>rlink(r,t)])}
  let nm=sanitizeName(name,40);if(['marvel','wonder'].includes(eff))nm=nm.replace(/^The /,'the ');if(eff==='prophet')nm=nm.replace(/^the /i,'');
  switch(eff){
    case'blessing':for(const t of setsOf(r.id)){t.food=(t.food||0)+.8;t.unrest=0}r.stab=Math.min(100,r.stab+15);r.gold+=400;break;
    case'plague':{const p={id:S.nid++,name:nm?nm.replace(/^the /i,''):`the ${pick(PL_A)} ${pick(PL_B)}`,born:S.year,act:{[s.id]:S.tick},dead:0,sev:.04+rand()*.05,inf:.9+rand()*.5,cities:1};if(!/^the /i.test(p.name))p.name='the '+p.name;S.plagues.push(p);s.immune=S.year+40;break}
    case'fire':{const lost=Object.keys(s.b);for(const k of lost)if(chance(.6))delete s.b[k];s.pop*=.72;if(s.pop<350){destroySettlement(s,'burned to the ground',[],'fire');refs.shift()}break}
    case'quake':for(const t of S.sets.slice()){const d=d2(t.x,t.y,x,y);if(d>49)continue;t.pop*=1-(.25*(1-Math.sqrt(d)/7));if(t.b.walls&&chance(.5))delete t.b.walls}break;
    case'flood':for(const t of S.sets){if(d2(t.x,t.y,x,y)>64||!(t.port||G.river[t.cell]))continue;t.pop*=.85;t.food=Math.max(0,(t.food||0)-.4)}break;
    case'beast':{const b=G.biome[cell],k=!P.land?'serpent':b===B.HILLS||(b!==B.MOUNTAIN&&b!==B.PEAK&&chance(.4))?'giant':'dragon';
      const bb=spawnBeast({kind:k,cell,name:nm||undefined,quiet:true});if(bb){refs.push('b'+bb.id);links.unshift([bb.name,A_('b','b'+bb.id)]);made=1}break}
    case'prophet':{const f=newFaith(s,null,nm||null);r.faith=f.id;r.stab=Math.max(0,r.stab-5);links.unshift([f.name,t=>`<i>${t}</i>`]);made=1;break}
    case'wonder':{const n=nm||`the ${pick(WON_A)} ${pick(WON_B)}`;s.w.push({n,y:S.year});links.unshift([n,t=>`<i>${t}</i>`]);made=1;s.pop*=1.04;S.realms[s.realm].stab=Math.min(100,S.realms[s.realm].stab+8);break}
    case'hero':{const R=S.realms[s.realm],f=chance(.4),h={id:S.nid++,name:nm||given(R.race,f),f,race:R.race,realm:R.id,home:s.name,hx:s.x,hy:s.y,born:S.year-ri(17,22),alive:true,ep:nm?'':'the Unwritten',deeds:4};S.heroes.push(h);refs.push('h'+h.id);links.unshift([h.name,t=>`<span class="hero">${t}</span>`]);made=2;break}
    case'war':{const t=P.ns.reduce((a,b)=>power(b)<power(a)?b:a);delete S.truce[rkey(r.id,t.id)];delete S.allies[rkey(r.id,t.id)];S.rel[rkey(r.id,t.id)]=-60;refs.push('r'+t.id);links.push([t.name,q=>rlink(t,q)]);declareWar(r,t,null,'what was written');break}
    case'peace':for(const w of P.wars.slice())makePeace(w);r.stab=Math.min(100,r.stab+8);break;
    case'gold':r.gold+=ri(600,1600);break;
    case'learning':{const f=FK.reduce((a,b)=>r.k[b]<r.k[a]?b:a);if(r.k[f]<6)r.k[f]++;break}
    case'marvel':{let k=P.land?(chance(.5)?'stones':'tree'):'whirl';const m=addMark(k,x,y,{dream:nm||null});refs.push('m'+m.id);links.unshift([m.name,A_('m','m'+m.id)]);made=1;break}
    case'exodus':if(s.pop<2500){destroySettlement(s,'was found empty one morning',[],'ruin');refs.shift()}else{s.pop*=.6;s.unrest=Math.min(1,s.unrest+.3)}break;
  }
  return{refs,links,made};
}
const UW_LOCK={};
function unwrite(cell){
  const P=placeOf(cell),wx=P.x+.5,wy=P.y+.5;
  const finish=(o,silent)=>{let eff=P.effects.includes(o.effect)?o.effect:'omen';
    const P2=placeOf(cell);if(!P2.effects.includes(eff))eff='omen';   // the world may have moved on while Claude wrote
    const{refs,links,made}=applyUnwritten(P2,eff,o.name);
    const title=sanitizeName(o.title,48)||'The Unwritten',text=String(o.text||'').replace(/\s+/g,' ').trim().slice(0,420);
    log(2,'unwritten',`<b class="uw-t">${esc(title)}.</b> ${linkNames(text,links,made)}${silent?' <span class="uw-by">(Claude was silent, so chance wrote it.)</span>':''}`,refs,P.x,P.y,{fxc:UW[eff].fx});
    agg();computeBorders();dirtyPol=true;dirtyNet=true;flushLog();uiDirty=true;save()};
  if(!AI.ok){finish(uwChance(P));return}
  const key=cell+':'+S.tick;if(UW_LOCK[key])return;UW_LOCK[key]=1;
  addEmit('scribe',wx,wy,60000,{sc:1});const em=EMIT[EMIT.length-1];
  AI.s.json(unwritePrompt(P),{modelTier:'default'}).then(o=>{em.dur=0;
    if(!o||typeof o!=='object'||typeof o.text!=='string')throw{code:'invalid_json'};finish(o)})
    .catch(e=>{em.dur=0;aiFail(e);finish(uwChance(placeOf(cell)),true)});
}

/* ---------- 3 · legends ---------- */
let taleJob=null,taleErr=null;
function subjectBrief(ref){
  const t=ref[0],id=+ref.slice(1);
  if(t==='r'){const r=S.realms[id];if(!r)return null;const ru=r.ruler;
    return{name:r.name,what:'realm',facts:`${r.name}: a ${RACES[r.race].n.toLowerCase()} ${r.tier===2?'empire':r.tier===1?'kingdom':'tribe'}, founded in year ${r.founded}${r.alive?`, now ruled by ${plain(rulerStr(r))} of House ${ru.dyn}, whose traits are ${ru.traits.join(', ')}`:`, fallen in year ${r.fell}`}. Faith: the ${faithOf(r).name}. Motto: "${r.motto}". ${r.reigns.length?`Earlier rulers: ${r.reigns.slice(-6).map(g=>`${plain(g.s)} (House ${g.d}, ${g.a} to ${g.b})`).join('; ')}.`:''}`}}
  if(t==='s'){const s=S.sets.find(q=>q.id===id);if(!s){const ru=S.ruins.find(q=>q.sid===id);return ru?{name:ru.name,what:'ruined city',facts:`The ruins of ${ru.name}, founded ${ru.founded}, destroyed ${ru.year}; at its height ${fmt(ru.peak)} lived there.`}:null}
    const r=S.realms[s.realm];return{name:s.name,what:'town',facts:`${s.name}: a ${kind(s.pop).toLowerCase()} of ${fmt(s.pop)} in ${r.name}, founded in year ${s.founded}, on ${BIOME[G.biome[s.cell]].n.toLowerCase()} land${G.river[s.cell]?' by a river':''}${s.port?', with a harbour':''}. ${Object.keys(s.b).length?`It has ${Object.keys(s.b).map(k=>BUILD[k].n.toLowerCase()).join(', ')}.`:''} ${s.w.length?`Its wonders: ${s.w.map(w=>w.n).join(', ')}.`:''}`}}
  if(t==='g'){const p=S.greats.find(q=>q.id===id);if(!p)return null;return{name:p.name,what:GREAT[p.kind].n.toLowerCase(),facts:`${p.name}: ${GREAT[p.kind].n.toLowerCase()} of ${S.realms[p.realm].name}, born in ${p.home}${p.alive?'':`, died ${p.died||'long ago'}`}. ${p.works.length?`Works: ${p.works.map(w=>`${w.n} (${w.y})`).join('; ')}.`:''}`}}
  if(t==='b'){const b=S.beasts.find(q=>q.id===id);if(!b)return null;return{name:b.name,what:b.kind,facts:`${b.name}: a ${b.kind}, first seen in year ${b.born}, might ${b.power} of 12, who has killed ${fmtDead(b.kills)}${b.alive?' and is still abroad':b.slain?`, slain in year ${b.slain}`:', and has vanished'}.`}}
  if(t==='m'){const m=S.marks.find(q=>q.id===id);if(!m)return null;return{name:capF(m.name),what:MARK[m.k].n.toLowerCase(),facts:`${capF(m.name)}: ${MARK[m.k].n.toLowerCase()}. ${MARK[m.k].d}${m.k==='elder'?` Raised by ${S.elders}.`:''}${m.dead?` It burned in year ${m.dead}.`:''}`}}
  if(t==='w'){const w=S.wars.find(q=>q.id===id);if(!w)return null;return{name:w.name,what:'war',facts:`${w.name}, between ${S.realms[w.a].name} and ${S.realms[w.b].name}, begun in year ${w.start}: ${w.battles} battles, ${w.sieges} sieges so far.`}}
  return null;
}
function talePrompt(ref,B){
  const t=ref[0],id=ref.slice(1),pred=t==='w'?(()=>{const w=S.wars.find(q=>q.id===+id);return e=>w&&e.y>=w.start&&e.r.includes('r'+w.a)&&e.r.includes('r'+w.b)})():byRef(ref);
  const hist=S.log.filter(pred).slice(-28).map(e=>`Year ${e.y}: ${plain(e.t)}`).join('\n');
  return`You are the voice of a chronicler in an imagined fantasy world that simulates itself. Tell the legend of ${B.name}, a ${B.what}, the way the common people of this world tell it by the fire: 110 to 150 words of plain prose in two short paragraphs, past tense, vivid and particular, and true to the record below. You may add small telling details (a song, a saying, what children are warned) but never contradict the record, never invent other realms, and never mention any year after ${S.year}. No title, no markdown, no lists.

${worldBrief()}

The subject: ${B.facts}

What the chronicle records of it, oldest first:
${hist||'Nothing yet beyond the facts above.'}`;
}
function legendSlot(ref){
  if(taleJob&&taleJob.ref===ref)return`<div class="tale live"><h4 class="h">The legend</h4><p class="tale-t" id="taleTxt">${taleJob.text?esc(taleJob.text):'<span class="tale-wait">Thinking…</span>'}</p><button type="button" class="tale-act" data-tale-stop>${ico('x')}<span>Stop</span></button></div>`;
  const t=S.tales&&S.tales[ref];
  if(t)return`<div class="tale"><h4 class="h">The legend</h4><p class="tale-t">${esc(t.t)}</p><div class="tale-f"><span>As told in anno ${t.y}</span>${AI.ok&&!taleJob?`<button type="button" class="tale-act" data-tale="${ref}">${ico('refresh')}<span>Tell it anew</span></button>`:''}</div></div>`;
  if(!AI.ok)return'';
  return`<div class="tale-ask"><button type="button" class="btn-line tale-btn" data-tale="${ref}"${taleJob?' disabled':''}>${ico('script')}<span>Tell its legend</span></button>${taleErr&&taleErr.ref===ref?`<p class="tale-err" role="status">${esc(taleErr.msg)}</p>`:''}</div>`;
}
function tellLegend(ref){
  if(!AI.ok||taleJob)return;const B=subjectBrief(ref);if(!B)return;
  taleErr=null;const ctl=new AbortController();taleJob={ref,text:'',ctl};renderDetail();
  AI.s(talePrompt(ref,B),{signal:ctl.signal,modelTier:'default',onText:({text})=>{if(!taleJob||taleJob.ctl!==ctl)return;taleJob.text=text;const el=$('#taleTxt');if(el)el.textContent=text}})
    .then(res=>{const txt=String(res&&res.text||'').trim();taleJob=null;if(txt){S.tales[ref]={t:txt.slice(0,1600),y:S.year};save()}if(sel)renderDetail()})
    .catch(e=>{const part=taleJob&&taleJob.text;taleJob=null;const msg=aiFail(e);if(msg)taleErr={ref,msg};
      else if(e&&e.code==='cancelled'&&part&&part.length>80){S.tales[ref]={t:part.trim()+'…',y:S.year}}
      if(sel)renderDetail()});
}
$('#detail').addEventListener('click',e=>{
  const st=e.target.closest('[data-tale-stop]');if(st){if(taleJob)taleJob.ctl.abort();return}
  const b=e.target.closest('[data-tale]');if(b&&!b.disabled)tellLegend(b.dataset.tale);
});

/* ---------- the dream field on the genesis form ---------- */
function dreamStatus(t,warn){const el=$('#gDreamSt');if(!el)return;el.textContent=t||'';el.classList.toggle('warn',!!warn)}
function dreamBusy(on){const go=$('#gGo'),stop=$('#gDreamStop');if(go){go.disabled=on;go.querySelector('span').textContent=on?'Dreaming…':($('#gDream').value.trim()&&AI.ok?'Dream it and begin':'Let it begin')}if(stop)stop.hidden=!on}
$('#gDream').addEventListener('input',()=>dreamBusy(false));
$('#gDreamStop').addEventListener('click',()=>{if(dreamCtl)dreamCtl.abort()});
// called by the genesis form: resolves with the dream, or null to begin without one
async function maybeDream(races){
  const premise=$('#gDream').value.trim().slice(0,400);if(!premise||!AI.ok)return null;
  dreamBusy(true);dreamStatus('Thinking…');
  try{const d=await dreamWorld(premise,races,t=>dreamStatus(t));dreamBusy(false);dreamStatus('');return d}
  catch(e){dreamCtl=null;dreamBusy(false);const msg=aiFail(e);dreamStatus(msg||(e&&e.code==='cancelled'?'Stopped. Change the dream, or clear it to leave the world to chance.':''),!!msg);throw e}
}
