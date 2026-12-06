/* =====================================================================
   FX · the living chart
   Particles, an animation for each kind of event, and the ambient life
   of the map: ships and caravans on their roads, armies on the march,
   beasts about their lairs, smoking mountains, whales, snow and leaves.
   All of it is drawn in screen space over the painted map, and all of it
   uses Math.random, never the world's seeded rand(): watching a world
   never changes what happens in it.
   ===================================================================== */
const REDUCED=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
const PT=[],SCR=[],EMIT=[],SKY=[],STRIKE=new Map();let shake=0;
const R_=Math.random,rr=(a,b)=>a+R_()*(b-a);
const SYM={};
function loadSyms(){const L=src=>new Promise(res=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>res(null);i.src=src});return Promise.all(Object.entries(ART.sym||{}).map(([k,u])=>L(u).then(i=>{SYM[k]=i})))}
// which way each engraving faces: 1 right, -1 left
const FACE={army:1,rider:-1,riders:1,cog:-1,carrack:-1,galleon:1,dragon:1,camels:-1,giant:-1,whale:1,serpent:1,seabeast:-1,reaper:1,pilgrim:-1,lich:1};
function drawSym(k,x,y,w,o={}){
  const im=SYM[k];if(!im)return 0;const h=w*im.height/im.width;
  ctx.save();ctx.translate(x,y+(o.bob||0));if(o.rot)ctx.rotate(o.rot);
  const face=FACE[k]||1,want=o.dir||face;if(want!==face)ctx.scale(-1,1);
  if(o.sy)ctx.scale(1,o.sy);
  if(o.alpha!=null)ctx.globalAlpha=o.alpha;
  ctx.drawImage(im,-w/2,-h*(o.anchor??.78),w,h);
  ctx.restore();return h;
}

/* ---------- particles ---------- */
const PK={
  smoke:{s:'puff',c:'50,42,36',a:.5,drag:.6,g:-5,grow:1.4},
  smoke2:{s:'puff',c:'196,186,168',a:.42,drag:.6,g:-6,grow:1.5},
  steam:{s:'puff',c:'236,240,244',a:.4,drag:.7,g:-9,grow:1.4},
  dust:{s:'puff',c:'164,136,96',a:.38,drag:1.6,g:-3,grow:1.1},
  miasma:{s:'puff',c:'140,168,92',a:.2,drag:.5,g:-2,grow:.9},
  shade:{s:'puff',c:'104,70,156',a:.26,drag:.5,g:-5,grow:.8},
  ember:{s:'glow',c:'255,146,56',a:1,add:1,drag:.8,g:-20,flick:1},
  flame:{s:'glow',c:'255,116,38',a:.9,add:1,drag:1.4,g:-34,grow:-.6},
  spark:{s:'glow',c:'255,226,160',a:1,add:1,drag:.5,g:95},
  mote:{s:'glow',c:'255,212,128',a:.9,add:1,drag:.4,g:-9,flick:1},
  vmote:{s:'glow',c:'186,148,255',a:.9,add:1,drag:.4,g:-9,flick:1},
  gmote:{s:'glow',c:'166,228,140',a:.85,add:1,drag:.4,g:-7,flick:1},
  rmote:{s:'glow',c:'232,96,72',a:.95,add:1,drag:.5,g:-12,flick:1},
  ash:{s:'fleck',c:'44,38,34',a:.75,drag:.8,g:14,spin:1},
  ink:{s:'ink',c:'30,22,15',a:.82,drag:6,g:0,stay:1},
  water:{s:'dot',c:'214,234,242',a:.85,drag:.3,g:115},
  glint:{s:'star',c:'252,242,214',a:.85,drag:0,g:0},
  snow:{s:'dot',c:'252,253,255',a:.92,drag:0,g:0,scr:1},
  leaf:{s:'fleck',c:'184,102,42',a:.85,drag:0,g:0,scr:1,spin:1},
  foam:{s:'puff',c:'238,240,234',a:.5,drag:1.2,g:0,grow:.8},
};
const SPR=new Map();
function spr(kind,col,v=0){
  const key=kind+col+v;let c=SPR.get(key);if(c)return c;
  c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');
  if(kind==='puff'){const gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,`rgba(${col},1)`);gr.addColorStop(.45,`rgba(${col},.5)`);gr.addColorStop(1,`rgba(${col},0)`);g.fillStyle=gr;g.fillRect(0,0,64,64)}
  else if(kind==='glow'){const gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,252,236,1)');gr.addColorStop(.16,`rgba(${col},.95)`);gr.addColorStop(.5,`rgba(${col},.22)`);gr.addColorStop(1,`rgba(${col},0)`);g.fillStyle=gr;g.fillRect(0,0,64,64)}
  else if(kind==='dot'){g.fillStyle=`rgba(${col},1)`;g.beginPath();g.arc(32,32,24,0,7);g.fill()}
  else if(kind==='fleck'){g.fillStyle=`rgba(${col},1)`;g.beginPath();g.ellipse(32,32,28,11,.5,0,7);g.fill()}
  else if(kind==='star'){g.fillStyle=`rgba(${col},1)`;star4(g,32,32,30)}
  else if(kind==='ink'){g.fillStyle=`rgba(${col},1)`;const q=mulberry(v*977+13);
    for(let i=0;i<8;i++){const a=q()*7,d=q()*12;g.beginPath();g.arc(32+Math.cos(a)*d,32+Math.sin(a)*d,5+q()*9,0,7);g.fill()}
    for(let i=0;i<7;i++){const a=q()*7,d=18+q()*11;g.beginPath();g.arc(32+Math.cos(a)*d,32+Math.sin(a)*d,1.2+q()*2.6,0,7);g.fill()}}
  SPR.set(key,c);return c;
}
const PCAP=REDUCED?500:1800;
// emit n particles of kind k at a world point (wx,wy), offset ox/oy pixels
function emit(k,wx,wy,n,o={}){
  if(REDUCED)n=Math.ceil(n*.35);
  for(let i=0;i<n;i++){if(PT.length>=PCAP)return;
    const dir=o.dir??-Math.PI/2,cone=o.cone??Math.PI*2,a=dir+(R_()-.5)*cone,sp=rr(...(o.sp||[10,30]));
    const sd=o.spread||0,ang=R_()*7,dd=Math.sqrt(R_())*sd;
    PT.push({k,wx,wy,ox:(o.ox||0)+Math.cos(ang)*dd,oy:(o.oy||0)+Math.sin(ang)*dd*(o.flat||1),vx:Math.cos(a)*sp+(o.vx||0),vy:Math.sin(a)*sp+(o.vy||0),
      age:0,life:rr(...(o.life||[1,2])),size:rr(...(o.size||[4,8])),rot:R_()*7,vr:(R_()-.5)*4,ph:R_()*7,v:(R_()*3)|0});
  }
}
function emitScr(k,x,y,o){if(PT.length>=PCAP)return;PT.push({k,wx:null,wy:null,ox:x,oy:y,vx:o.vx||0,vy:o.vy||0,age:0,life:o.life||8,size:o.size||2,rot:R_()*7,vr:(R_()-.5)*3,ph:R_()*7,v:0})}
function drawParticles(dt,s){
  const W0=view.ox,H0=view.oy;
  for(let i=PT.length-1;i>=0;i--){const p=PT[i],K=PK[p.k];p.age+=dt;
    if(p.age>=p.life||(K.scr&&p.oy>ch+20)){PT[i]=PT[PT.length-1];PT.pop();continue}
    const dr=Math.exp(-K.drag*dt);p.vx*=dr;p.vy=p.vy*dr+K.g*dt;
    if(p.k==='snow'||p.k==='leaf')p.ox+=Math.sin(p.age*1.4+p.ph)*(p.k==='leaf'?28:10)*dt;
    p.ox+=p.vx*dt;p.oy+=p.vy*dt;if(K.spin)p.rot+=p.vr*dt;
  }
  for(let pass=0;pass<2;pass++){
    ctx.globalCompositeOperation=pass?'lighter':'source-over';
    for(const p of PT){const K=PK[p.k];if(!!K.add!==!!pass)continue;
      const x=p.wx==null?p.ox:W0+p.wx*s+p.ox,y=p.wy==null?p.oy:H0+p.wy*s+p.oy;
      if(x<-40||y<-40||x>cw+40||y>ch+40)continue;
      const t=p.age/p.life;let a=K.a*Math.min(1,t*7)*(K.stay?(t<.55?1:1-(t-.55)/.45):(1-t));
      if(K.flick)a*=.62+.38*Math.sin(p.age*26+p.ph);
      if(a<=.01)continue;
      const sz=Math.max(.5,p.size*(1+(K.grow||0)*t));
      ctx.globalAlpha=a;const im=spr(K.s,K.c,K.s==='ink'?p.v:0);
      if(K.spin||K.s==='ink'){ctx.save();ctx.translate(x,y);ctx.rotate(p.rot);ctx.drawImage(im,-sz/2,-sz/2,sz,sz);ctx.restore()}
      else ctx.drawImage(im,x-sz/2,y-sz/2,sz,sz);
    }
  }
  ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
}

/* ---------- emitters: fires, plumes, columns that burn for a while ---------- */
function addEmit(k,wx,wy,dur,o={}){if(EMIT.length>40)EMIT.shift();EMIT.push(Object.assign({k,wx,wy,t0:performance.now()+(o.delay||0),dur,acc:0,sc:1},o))}
function runEmitters(now,dt,zk){
  for(let i=EMIT.length-1;i>=0;i--){const e=EMIT[i];if(now<e.t0)continue;const p=(now-e.t0)/e.dur;if(p>=1){EMIT.splice(i,1);continue}
    const env=Math.min(1,p*5)*(1-p*p),sc=e.sc*zk;
    if(e.k==='burn'){
      if(R_()<dt*16*env)emit('flame',e.wx,e.wy,1,{spread:6*sc,sp:[4,14],cone:1,size:[7*sc,13*sc],life:[.5,1]});
      if(R_()<dt*9*env)emit('smoke',e.wx,e.wy,1,{spread:5*sc,oy:-8*sc,sp:[6,16],cone:.8,size:[10*sc,18*sc],life:[2.2,3.6],vx:7});
      if(R_()<dt*10*env)emit('ember',e.wx,e.wy,1,{spread:6*sc,sp:[14,40],cone:1.2,size:[2,4],life:[1,2]});
    }else if(e.k==='plume'){
      if(R_()<dt*20*env)emit('smoke',e.wx,e.wy,1,{ox:e.ox||0,oy:e.oy||0,spread:4*sc,sp:[22,46],cone:.5,size:[12*sc,22*sc],life:[3,5],vx:9});
      if(R_()<dt*18*env)emit('ember',e.wx,e.wy,1,{ox:e.ox||0,oy:e.oy||0,spread:3*sc,sp:[40,90],cone:.9,size:[2,4.5],life:[1.2,2.4]});
      if(R_()<dt*7*env)emit('ash',e.wx,e.wy,1,{ox:(e.ox||0)+rr(-40,40)*sc,oy:(e.oy||0)-rr(30,60)*sc,sp:[2,8],size:[2,3.5],life:[3,5]});
      if(R_()<dt*6*env)emit('flame',e.wx,e.wy,1,{ox:e.ox||0,oy:e.oy||0,spread:3*sc,sp:[10,30],cone:.6,size:[8*sc,14*sc],life:[.5,.9]});
    }else if(e.k==='column'){
      if(R_()<dt*5*env)emit('smoke',e.wx,e.wy,1,{spread:4*sc,sp:[8,18],cone:.5,size:[8*sc,14*sc],life:[2.5,4],vx:6});
      if(R_()<dt*2*env)emit('ember',e.wx,e.wy,1,{spread:4*sc,sp:[10,28],cone:1,size:[2,3],life:[.8,1.6]});
    }else if(e.k==='scribe'){const a=now/500;
      if(R_()<dt*22)emit('rmote',e.wx,e.wy,1,{ox:Math.cos(a)*16*sc,oy:Math.sin(a)*9*sc-6,sp:[4,12],size:[3,5],life:[1.2,2]});
      if(R_()<dt*8)emit('ink',e.wx,e.wy,1,{spread:5*sc,sp:[6,16],size:[3,6],life:[1.6,2.6],flat:.6});
    }else if(e.k==='miasma'){
      if(R_()<dt*10*env)emit('miasma',e.wx,e.wy,1,{spread:14*sc,sp:[3,9],size:[14*sc,26*sc],life:[2.5,4]});
    }
  }
}

/* ---------- scripted moments ---------- */
const AUR=document.createElement('canvas');AUR.width=64;AUR.height=32;
function addScr(k,wx,wy,dur,o={}){if(SCR.length>60)SCR.shift();SCR.push(Object.assign({k,wx,wy,t0:performance.now()+(o.delay||0),dur},o))}
const easeBack=t=>{const c=1.9;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)};
function drawScripts(now,s,zk,ground){
  for(let i=SCR.length-1;i>=0;i--){const q=SCR[i];if(!!q.ground!==ground)continue;if(now<q.t0)continue;const p=(now-q.t0)/q.dur;if(p>=1){SCR.splice(i,1);continue}
    const x=view.ox+q.wx*s,y=view.oy+q.wy*s;if(x<-200||y<-200||x>cw+200||y>ch+200)continue;
    ctx.save();
    if(q.k==='ring'){ctx.strokeStyle=q.col;for(let k=0;k<(q.n||1);k++){const pk=clamp(p*(1+(q.n||1)*.25)-k*.25,0,1);if(pk<=0||pk>=1)continue;ctx.globalAlpha=(1-pk)*(q.a||.9);ctx.lineWidth=(q.w||2)*(1-pk*.6);ctx.beginPath();ctx.ellipse(x,y,(q.r0||4)+pk*q.r1*zk,((q.r0||4)+pk*q.r1*zk)*(q.flat||1),0,0,7);ctx.stroke()}}
    else if(q.k==='wash'){const r=q.r1*zk*(1-Math.pow(1-p,3));ctx.globalAlpha=.42*(1-p);ctx.fillStyle=q.col;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();ctx.globalAlpha=.8*(1-p);ctx.strokeStyle=q.col;ctx.lineWidth=2;ctx.stroke()}
    else if(q.k==='stamp'){const pin=Math.min(1,p/.14),sc=easeBack(pin),out=p>.72?1-(p-.72)/.28:1;drawSym(q.sym,x,y-(q.lift||0)*p,q.size*zk*Math.max(.01,sc),{alpha:out*Math.min(1,pin*2),dir:q.dir})}
    else if(q.k==='rays'){ctx.globalCompositeOperation='lighter';const env=Math.sin(Math.PI*p),L=(q.r||64)*zk,n=q.n||12;ctx.translate(x,y);ctx.rotate(now/4000+(q.ph||0));
      for(let k=0;k<n;k++){ctx.rotate(Math.PI*2/n);const l=L*(.6+.4*Math.sin(k*2.3+now/300));const g=ctx.createLinearGradient(0,0,0,-l);g.addColorStop(0,`rgba(${q.col},${.55*env})`);g.addColorStop(1,`rgba(${q.col},0)`);ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(-2.4*zk,0);ctx.lineTo(0,-l);ctx.lineTo(2.4*zk,0);ctx.fill()}}
    else if(q.k==='flash'){ctx.globalCompositeOperation='lighter';const r=(q.r||40)*zk*(.4+p*.8),g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(${q.col},${.9*(1-p)})`);g.addColorStop(1,`rgba(${q.col},0)`);ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)}
    else if(q.k==='cracks'){ctx.globalAlpha=(p<.08?p/.08:1)*(1-p)*.9;ctx.strokeStyle='rgba(30,20,12,1)';ctx.lineWidth=1.3;ctx.lineJoin='round';const g=Math.min(1,p*6);
      for(const c of q.segs){ctx.beginPath();ctx.moveTo(x,y);const m=Math.max(1,Math.floor(c.length*g));for(let k=0;k<m;k++)ctx.lineTo(x+c[k][0]*zk,y+c[k][1]*zk);ctx.stroke()}}
    else if(q.k==='bloom'){const e=1-Math.pow(1-p,3);ctx.fillStyle=q.col||'rgba(30,22,15,1)';ctx.globalAlpha=(1-p)*.9;for(let k=0;k<10;k++){const a=k/10*Math.PI*2+(q.ph||0),d=(4+e*20)*zk;ctx.beginPath();ctx.arc(x+Math.cos(a)*d,y+Math.sin(a)*d*.8,Math.max(.3,2.4*(1-e))*zk,0,7);ctx.fill()}
      ctx.globalAlpha=Math.min(1,p*4)*(1-p*.5);ctx.beginPath();ctx.arc(x,y,3*e*zk,0,7);ctx.fill()}
    else if(q.k==='banner'){const r=S.realms[q.realm];const img=r&&bannerImage(r);if(img){const w=Math.round(14*zk),h=Math.round(w*100/60),e=1-Math.pow(1-Math.min(1,p*2.2),3),out=p>.7?1-(p-.7)/.3:1;ctx.globalAlpha=out;ctx.drawImage(img,x-w/2,y-12-e*22*zk-h,w,h)}}
    else if(q.k==='streak'){const k=Math.min(1,p/.55),hx=x+q.fx*(1-k),hy=y+q.fy*(1-k);if(p<.55){ctx.globalCompositeOperation='lighter';const tx=hx+q.fx*.35,ty=hy+q.fy*.35,g=ctx.createLinearGradient(hx,hy,tx,ty);g.addColorStop(0,`rgba(${q.col},.95)`);g.addColorStop(1,`rgba(${q.col},0)`);ctx.strokeStyle=g;ctx.lineCap='round';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(hx,hy);ctx.lineTo(tx,ty);ctx.stroke();ctx.drawImage(spr('glow',q.col),hx-14,hy-14,28,28)}}
    else if(q.k==='aurora'){const env=Math.sin(Math.PI*p),T=now/1000,a=AUR.getContext('2d');a.clearRect(0,0,64,32);
      for(let k=0;k<64;k++){const u=k/63,h=13+7*Math.sin(k*.19+T*1.3)+4*Math.sin(k*.43-T*.8),top=30-h-Math.sin(u*Math.PI)*8,c=`${120+66*u|0},${255-115*u|0},${190+65*u|0}`;
        const g=a.createLinearGradient(0,top+h,0,top);g.addColorStop(0,`rgba(${c},0)`);g.addColorStop(.3,`rgba(${c},${.42+.3*Math.sin(k*.31+T*2.1)})`);g.addColorStop(1,`rgba(${c},0)`);a.fillStyle=g;a.fillRect(k,top,1,h)}
      ctx.globalCompositeOperation='lighter';ctx.globalAlpha=env*.8;ctx.imageSmoothingEnabled=true;ctx.drawImage(AUR,x-140*zk,y-128*zk,280*zk,120*zk)}
    else if(q.k==='voyage'){const e=p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2,mx=(q.x0+q.wx)/2-(q.wy-q.y0)*.2,my=(q.y0+q.wy)/2+(q.wx-q.x0)*.2;
      const bx=(1-e)*(1-e)*q.x0+2*(1-e)*e*mx+e*e*q.wx,by=(1-e)*(1-e)*q.y0+2*(1-e)*e*my+e*e*q.wy,dx=2*(1-e)*(mx-q.x0)+2*e*(q.wx-mx);
      const px=view.ox+bx*s,py=view.oy+by*s,al=Math.min(1,(1-p)*5,p*8);
      if(R_()<.4)emit('foam',bx,by,1,{ox:-Math.sign(dx)*9*zk,oy:3,sp:[2,6],size:[4,8],life:[1,1.8]});
      drawSym(q.sym||'galleon',px,py,30*zk,{dir:dx<0?-1:1,alpha:al,rot:Math.sin(now/400)*.05,bob:Math.sin(now/300)*1.2})}
    ctx.restore();
  }
}
function crackSegs(){const out=[];const n=ri2(5,8);for(let k=0;k<n;k++){let a=k/n*Math.PI*2+rr(-.3,.3),x=0,y=0;const seg=[];const L=rr(18,40);for(let j=0;j<7;j++){a+=rr(-.5,.5);x+=Math.cos(a)*L/7;y+=Math.sin(a)*L/7*.75;seg.push([x,y])}out.push(seg)}return out}
const ri2=(a,b)=>a+Math.floor(R_()*(b-a+1));

/* ---------- the sky: comets, eclipses ---------- */
const SKYCOL={green:'150,255,176',crimson:'255,96,90',silver:'232,238,255',golden:'255,214,120',violet:'204,156,255'};
function skyFx(k,col){if(X.silent||!S||typeof performance==='undefined')return;const now=performance.now();
  if(k==='comet'){const l2r=R_()<.5;SKY.push({k,t0:now,dur:7000,col:SKYCOL[col]||SKYCOL.silver,x0:l2r?-.1:1.1,y0:rr(.05,.3),x1:l2r?1.1:-.1,y1:rr(.1,.45)})}
  else SKY.push({k,t0:now,dur:5200})}
function drawSky(now){
  for(let i=SKY.length-1;i>=0;i--){const q=SKY[i],p=(now-q.t0)/q.dur;if(p>=1){SKY.splice(i,1);continue}
    ctx.save();
    if(q.k==='comet'){const hx=lerp(q.x0,q.x1,p)*cw,hy=lerp(q.y0,q.y1,p)*ch,dx=(q.x1-q.x0)*cw,dy=(q.y1-q.y0)*ch,L=Math.hypot(dx,dy),ux=dx/L,uy=dy/L,tl=220;
      ctx.globalCompositeOperation='lighter';const env=Math.min(1,p*6,(1-p)*6);
      for(let k=0;k<3;k++){const g=ctx.createLinearGradient(hx,hy,hx-ux*tl*(1+k*.4),hy-uy*tl*(1+k*.4));g.addColorStop(0,`rgba(${q.col},${.7*env/(k+1)})`);g.addColorStop(1,`rgba(${q.col},0)`);ctx.strokeStyle=g;ctx.lineWidth=(3-k)*2;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(hx,hy);ctx.lineTo(hx-ux*tl*(1+k*.4)-uy*k*6,hy-uy*tl*(1+k*.4)+ux*k*6);ctx.stroke()}
      ctx.globalAlpha=env;ctx.drawImage(spr('glow',q.col),hx-18,hy-18,36,36)}
    else if(q.k==='eclipse'){const env=Math.sin(Math.PI*p);ctx.fillStyle=`rgba(8,6,14,${.5*env})`;ctx.fillRect(0,0,cw,ch);
      const x=cw*.5,y=Math.min(140,ch*.2);ctx.globalCompositeOperation='lighter';const g=ctx.createRadialGradient(x,y,20,x,y,70);g.addColorStop(0,`rgba(255,236,200,${.9*env})`);g.addColorStop(.25,`rgba(255,210,150,${.35*env})`);g.addColorStop(1,'rgba(255,200,140,0)');ctx.fillStyle=g;ctx.fillRect(x-70,y-70,140,140);
      ctx.globalCompositeOperation='source-over';ctx.fillStyle=`rgba(6,5,8,${env})`;ctx.beginPath();ctx.arc(x,y,21,0,7);ctx.fill()}
    ctx.restore();
  }
}

/* ---------- what each event looks like ---------- */
const BEASTS=new Set(['dragon','giant','serpent','lich']);
function onEvent(f,now){
  if(now-f.t>1500)return;
  const s=base*view.z,zk=Math.min(1.6,Math.sqrt(view.z)),x=view.ox+(f.x+.5)*s,y=view.oy+(f.y+.5)*s;
  if(x<-140||y<-140||x>cw+140||y>ch+140)return;
  const wx=f.x+.5,wy=f.y+.5,big=f.imp>=2,c=f.c;
  const sh=a=>{if(!REDUCED)shake=Math.max(shake,a)};
  if(f.omen){emit('rmote',wx,wy,26,{spread:10,sp:[20,60],size:[3,6],life:[1.2,2.4]});emit('mote',wx,wy,14,{spread:8,sp:[10,40],size:[3,5],life:[1.5,2.6]});addScr('flash',wx,wy,700,{col:'255,150,110',r:46});return}
  if(f.beast!=null&&BEASTS.has(c)){const b=S.beasts.find(q=>q.id===f.beast);if(b){STRIKE.set(b.id,{t0:now,dur:3000,wx,wy});
    if(c==='dragon'){addEmit('burn',wx,wy,big?7000:4500,{delay:1000,sc:big?1.4:1});addScr('flash',wx,wy,700,{col:'255,150,70',r:44,delay:1000})}
    else if(c==='serpent'){addScr('ring',wx,wy,2400,{col:'rgba(214,234,242,1)',r1:30,n:3,w:2,flat:.5,delay:900,ground:1});emit('water',wx,wy,22,{dir:-Math.PI/2,cone:1.2,sp:[40,90],size:[2,3.5],life:[.8,1.3]})}
    else if(c==='giant'){sh(4);emit('dust',wx,wy,16,{spread:10,sp:[10,30],size:[10,18],life:[1.5,2.6],flat:.5});addScr('cracks',wx,wy,4000,{segs:crackSegs(),ground:1,delay:900})}
    else{emit('shade',wx,wy,22,{spread:14,sp:[4,14],size:[16,28],life:[2.5,4]});addScr('ring',wx,wy,2000,{col:'rgba(150,110,220,1)',r1:34,n:2,w:2,ground:1})}}}
  switch(c){
    case 'battle':{const k=Math.min(1.8,.8+(f.dead||1000)/6000);
      emit('ink',wx,wy,Math.round(9*k),{sp:[50,120],size:[5,11],life:[3,5],flat:.7});
      emit('smoke2',wx,wy,Math.round(10*k),{spread:10,sp:[6,18],size:[12,22],life:[2,3.4],oy:-6});
      emit('spark',wx,wy,Math.round(16*k),{dir:-Math.PI/2,cone:2.2,sp:[60,130],size:[2,3.5],life:[.4,.9],oy:-8});
      addScr('ring',wx,wy,1400,{col:'rgba(200,87,74,1)',r1:30*k,n:2,ground:1});
      addScr('stamp',wx,wy,2600,{sym:'battle',size:46*Math.min(1.25,k),lift:6});
      if((f.dead||0)>4000)sh(3);break}
    case 'siege':case 'capture':{const r=f.realm!=null?S.realms[f.realm]:null;
      if(r)addScr('wash',wx,wy,1800,{col:r.color,r1:38,ground:1});
      if(r)addScr('banner',wx,wy,2600,{realm:r.id});
      if(c==='siege')addEmit('burn',wx,wy,3800,{sc:.9});else emit('smoke2',wx,wy,6,{spread:6,sp:[6,14],size:[10,16],life:[1.6,2.6]});break}
    case 'ruin':case 'eruption':case 'blight':case 'grove':
      if(c==='eruption'){const m=f.r&&f.r[0]&&f.r[0][0]==='m'?S.marks.find(q=>q.id===+f.r[0].slice(1)):null;
        if(m){const tx=(m.tx??m.x+.5),ty=(m.ty??m.y+.5)-(m.tx==null?.9:0);addEmit('plume',tx,ty,9000,{sc:1.3});addScr('flash',tx,ty,900,{col:'255,140,60',r:60});sh(5);break}
        addEmit('burn',wx,wy,5000,{sc:1.1});sh(3);break}
      if(c==='blight'){emit('vmote',wx,wy,30,{spread:20,sp:[8,30],size:[3,6],life:[1.5,3]});addScr('rays',wx,wy,3200,{col:'186,140,255',r:70,n:14});addScr('cracks',wx,wy,5000,{segs:crackSegs(),ground:1});break}
      if(c==='grove'){emit('gmote',wx,wy,22,{spread:14,sp:[6,20],size:[3,5],life:[1.5,3]});if(f.imp>=1)addEmit('column',wx,wy,3000);break}
      addEmit('burn',wx,wy,big?7000:5000,{sc:big?1.35:1.05});emit('dust',wx,wy,12,{spread:8,sp:[8,24],size:[12,20],life:[1.6,2.8],flat:.5});break;
    case 'fire':case 'revolt':addEmit('burn',wx,wy,c==='fire'?5500:3500,{sc:c==='fire'?1.15:.9});break;
    case 'quake':sh(big?7:5);addScr('cracks',wx,wy,5500,{segs:crackSegs(),ground:1});emit('dust',wx,wy,18,{spread:14,sp:[8,26],size:[12,22],life:[1.8,3],flat:.5});addScr('ring',wx,wy,1400,{col:'rgba(120,90,60,1)',r1:40,n:3,flat:.6,ground:1});break;
    case 'flood':addScr('ring',wx,wy,3200,{col:'rgba(160,206,224,1)',r1:42,n:4,flat:.6,w:2.2,ground:1});emit('water',wx,wy,18,{cone:1.6,sp:[30,70],size:[2,3],life:[.7,1.2]});break;
    case 'plague':emit('miasma',wx,wy,14,{spread:16,sp:[4,12],size:[18,30],life:[3,5]});if(big)addScr('stamp',wx,wy,3600,{sym:'reaper',size:40,lift:4});break;
    case 'prophet':case 'faith':case 'miracle':case 'holy':case 'schism':addScr('rays',wx,wy,3400,{col:c==='schism'?'220,180,150':'255,232,170',r:big?80:60});emit('mote',wx,wy,big?26:14,{spread:12,sp:[6,22],size:[3,5],life:[1.6,3]});if(big)addScr('flash',wx,wy,900,{col:'255,236,190',r:40});break;
    case 'pilgrim':addScr('stamp',wx,wy,3000,{sym:'pilgrim',size:30});break;
    case 'wonder':addScr('rays',wx,wy,4200,{col:'255,206,120',r:90,n:16});emit('mote',wx,wy,30,{spread:14,sp:[6,26],size:[3,6],life:[2,3.5]});addScr('flash',wx,wy,1000,{col:'255,220,150',r:50});break;
    case 'found':case 'people':case 'colony':if(!f.ship)addScr('bloom',wx,wy,1800,{ph:R_()*7,ground:1});break;
    case 'slay':addScr('flash',wx,wy,900,{col:'255,226,150',r:56});emit('spark',wx,wy,30,{cone:Math.PI*2,sp:[50,140],size:[2,4],life:[.5,1.1]});emit('mote',wx,wy,18,{spread:8,sp:[10,30],size:[3,6],life:[1.5,2.8]});addScr('ring',wx,wy,1600,{col:'rgba(255,214,130,1)',r1:44,n:2});break;
    case 'starfall':addScr('streak',wx,wy,2200,{col:'255,236,200',fx:-260*zk,fy:-220*zk});addScr('flash',wx,wy,1100,{col:'255,220,170',r:70,delay:1200});addScr('ring',wx,wy,1600,{col:'rgba(255,220,170,1)',r1:56,n:3,delay:1200});
      setTimeout(()=>{sh(6);emit('ember',wx,wy,26,{cone:Math.PI*2,sp:[40,110],size:[2,4.5],life:[1,2]});emit('smoke',wx,wy,12,{spread:8,sp:[10,30],size:[14,24],life:[2.4,4]})},1200);break;
    case 'surge':addScr('aurora',wx,wy,7000);emit('vmote',wx,wy,22,{spread:30,sp:[4,16],size:[3,5],life:[2,3.5],oy:-30});break;
    case 'stones':addScr('rays',wx,wy,3600,{col:'200,190,255',r:56,n:9});emit('vmote',wx,wy,16,{spread:12,sp:[4,14],size:[3,5],life:[2,3.2]});break;
    case 'relic':emit('mote',wx,wy,18,{spread:10,sp:[6,20],size:[3,5],life:[1.6,3]});emit('dust',wx,wy,8,{spread:8,sp:[6,14],size:[10,16],life:[1.5,2.4]});break;
    case 'maw':addScr('ring',wx,wy,3000,{col:'rgba(190,220,232,1)',r1:30,n:4,flat:.5,ground:1});break;
    case 'portent':emit(f.tone==='good'?'mote':f.tone==='ill'?'shade':'vmote',wx,wy,f.tone==='ill'?10:12,{spread:10,sp:[4,14],size:f.tone==='ill'?[12,20]:[3,5],life:[1.6,3]});break;
    case 'bandit':case 'pirate':if(f.imp>=1)emit('smoke2',wx,wy,6,{spread:5,sp:[5,12],size:[9,14],life:[1.6,2.6]});else addEmit('column',wx,wy,2200,{sc:.8});break;
    case 'army':emit('dust',wx,wy,22,{spread:22,sp:[8,24],size:[14,24],life:[2,3.4],flat:.5});break;
    case 'legend':case 'law':break;
    case 'unwritten':if(f.fxc&&f.fxc!=='unwritten'&&f.fxc!=='omen')onEvent(Object.assign({},f,{c:f.fxc,imp:2,fxc:null}),now);addScr('rays',wx,wy,4200,{col:'232,120,96',r:80,n:13});emit('rmote',wx,wy,24,{spread:12,sp:[8,26],size:[3,5],life:[2,3.5]});addScr('flash',wx,wy,900,{col:'255,170,140',r:46});break;
  }
}

/* ---------- ambient life ---------- */
const amb={alpha:new Map(),ripple:new Map(),whales:[],lastW:0};
const qb=(a,m,b,t)=>(1-t)*(1-t)*a+2*(1-t)*t*m+t*t*b, qd=(a,m,b,t)=>2*(1-t)*(m-a)+2*t*(b-m);
function seaAt(x,y){const i=clamp(Math.floor(y),0,H-1)*W+clamp(Math.floor(x),0,W-1);return!isLand(G.biome[i])}
function routeLife(T,dt,s,zk,inView){
  if(mode==='density')return;
  const X0=view.ox,Y0=view.oy;
  for(const r of net.sea){if(r.ax==null)continue;const L=Math.hypot(r.bx-r.ax,r.by-r.ay)+1,period=Math.max(22,L*1.5),n=r.v>7?2:1;
    for(let k=0;k<n;k++){const key=r.id*4+k,ph=hash2(r.id,k,11);let u=((T/period+ph)%1)*2;const back=u>1;if(back)u=2-u;
      const t=clamp((u-.05)/.9,0,1),e=t*t*(3-2*t)*.35+t*.65,x=qb(r.ax,r.mx,r.bx,e),y=qb(r.ay,r.my,r.by,e),px=X0+x*s,py=Y0+y*s;
      if(!inView(px,py,40))continue;
      let al=amb.alpha.get(key)??0;al=clamp(al+(seaAt(x,y)&&t>0&&t<1?1:-1)*dt*2.2,0,1);amb.alpha.set(key,al);if(al<=.01)continue;
      const dx=qd(r.ax,r.mx,r.bx,e)*(back?-1:1),R=S.realms[back?r.rb:r.ra],tech=R?R.k.sea:0,sym=tech>=4?'galleon':tech>=2?'carrack':'cog';
      const w=(sym==='galleon'?24:21)*zk;
      if(al>.6&&R_()<dt*3)emit('foam',x,y,1,{ox:-Math.sign(dx)*w*.42,oy:2,sp:[2,6],size:[4*zk,8*zk],life:[1.2,2]});
      ctx.globalAlpha=al*.5;ctx.strokeStyle='rgba(238,240,234,.9)';ctx.lineWidth=1;ctx.beginPath();const sg=-Math.sign(dx);ctx.moveTo(px+sg*w*.3,py+2);ctx.lineTo(px+sg*w*.75,py-1);ctx.moveTo(px+sg*w*.3,py+3);ctx.lineTo(px+sg*w*.75,py+6);ctx.stroke();ctx.globalAlpha=1;
      const h=drawSym(sym,px,py,w,{dir:dx<0?-1:1,alpha:al,rot:Math.sin(T*1.8+key)*.05,bob:Math.sin(T*1.6+key)*1.1});
      if(R&&h)pennant(px+(dx<0?-1:1)*w*.04,py-h*.78+Math.sin(T*1.6+key)*1.1,R.color,T+key,al,dx<0?-1:1);
    }}
  if(view.z>=2.1&&(mode==='realms'||mode==='trade'||mode==='terrain'||mode==='peoples')){
    for(const r of net.land){if(r.ax==null)continue;const L=Math.hypot(r.bx-r.ax,r.by-r.ay)+1,period=Math.max(30,L*3.2),key=r.id*4+3,ph=hash2(r.id,3,17);
      let u=((T/period+ph)%1)*2;const back=u>1;if(back)u=2-u;const t=clamp((u-.06)/.88,0,1);if(t<=0||t>=1)continue;
      const x=qb(r.ax,r.mx,r.bx,t),y=qb(r.ay,r.my,r.by,t),px=X0+x*s,py=Y0+y*s;if(!inView(px,py,30)||seaAt(x,y))continue;
      const dx=qd(r.ax,r.mx,r.bx,t)*(back?-1:1);const al=Math.min(1,t*8,(1-t)*8);
      if(R_()<dt*1.5)emit('dust',x,y,1,{ox:-Math.sign(dx)*8,oy:2,sp:[3,8],size:[6,10],life:[1,1.8],flat:.5});
      drawSym('camels',px,py,26*zk,{dir:dx<0?-1:1,alpha:al,bob:-Math.abs(Math.sin(T*3+key))*1})}}
}
function pennant(x,y,col,T,al,dir){ctx.save();ctx.globalAlpha=al;ctx.strokeStyle='rgba(30,22,15,.9)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y-7);ctx.stroke();
  ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(x,y-7);const f=Math.sin(T*6)*1.4;ctx.quadraticCurveTo(x+dir*5,y-8+f,x+dir*10,y-5.5+f);ctx.quadraticCurveTo(x+dir*5,y-4.5+f*.6,x,y-3.5);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore()}
function whales(T,dt,s,zk,inView,now){
  if(view.z<1.25||mode==='density')return;
  const want=hasLaw('seafarers')?4:2;
  while(amb.whales.length<want){let c=-1;for(let t=0;t<80;t++){const i=(R_()*N)|0;if(G.biome[i]===B.DEEP&&G.seaDist[i]>=4){c=i;break}}if(c<0)break;amb.whales.push({x:c%W+.5,y:((c/W)|0)+.5,t0:now+rr(0,14000),dir:R_()<.5?-1:1,sp:0})}
  for(let i=amb.whales.length-1;i>=0;i--){const w=amb.whales[i],p=(now-w.t0)/22000;if(p<0)continue;if(p>=1){amb.whales.splice(i,1);continue}
    const vis=p<.35?Math.min(1,p/.06,(0.35-p)/.06):0;if(vis<=0)continue;
    const x=view.ox+w.x*s+w.dir*p*60,y=view.oy+w.y*s;if(!inView(x,y,40))continue;
    if(!w.sp&&p>.12){w.sp=1;emit('water',(x-view.ox)/s,(y-view.oy)/s,16,{ox:w.dir*6,oy:-12*zk,dir:-Math.PI/2,cone:.5,sp:[40,80],size:[1.5,3],life:[.7,1.2]});emit('steam',(x-view.ox)/s,(y-view.oy)/s,3,{ox:w.dir*6,oy:-18*zk,sp:[6,14],size:[6,10],life:[1,1.6]})}
    drawSym('whale',x,y,32*zk,{dir:w.dir,alpha:vis,bob:Math.sin(T*1.4+i)*1.2,anchor:.6})}
}
function seasonal(dt,now){
  if(REDUCED)return;
  const winter=S.season===3||S.winter>S.year,long=S.winter>S.year,area=cw*ch/1.4e6;
  if(winter){let n=(long?110:44)*LMs('snow')*area*dt;while(n>0){if(R_()<n)emitScr('snow',rr(-20,cw+20),-10,{vy:rr(16,38),life:40,size:rr(1.2,3)});n-=1}}
  else if(S.season===2){let n=4*area*dt;while(n>0){if(R_()<n)emitScr('leaf',rr(-20,cw),-10,{vy:rr(18,34),vx:rr(8,24),life:40,size:rr(3,5)});n-=1}}
  // glints on the sea
  let g=5*area*dt;while(g>0){if(R_()<g){const x=rr(0,cw),y=rr(0,ch),s=base*view.z,wx=(x-view.ox)/s,wy=(y-view.oy)/s;if(wx>=0&&wy>=0&&wx<W&&wy<H&&seaAt(wx,wy))emit('glint',wx,wy,1,{sp:[0,0],size:[3,6],life:[.7,1.3]})}g-=1}
}
const LMs=k=>hasLaw('longwinter')&&k==='snow'?1.5:1;
function ambientEmit(dt,s,zk,inView){
  // sieges: smoke over the walls
  for(const a of S.armies){if(a.state!=='siege')continue;const t=X.byId.get(a.target);if(!t)continue;const x=view.ox+(t.x+.5)*s,y=view.oy+(t.y+.5)*s;if(!inView(x,y,60))continue;
    if(R_()<dt*3.2)emit('smoke',t.x+.5,t.y+.5,1,{spread:5*zk,sp:[6,16],cone:.6,size:[9*zk,16*zk],life:[2.5,4],vx:6});
    if(R_()<dt*1.4)emit('ember',t.x+.5,t.y+.5,1,{spread:5*zk,sp:[10,30],cone:1,size:[2,3],life:[.8,1.5]})}
  // plague: a sour mist hangs over the sick
  for(const p of S.plagues)for(const id in p.act){const t=X.byId.get(+id);if(!t)continue;const x=view.ox+(t.x+.5)*s,y=view.oy+(t.y+.5)*s;if(!inView(x,y,60))continue;
    if(R_()<dt*2.2)emit('miasma',t.x+.5,t.y+.5,1,{spread:12*zk,sp:[3,8],size:[16*zk,28*zk],life:[3,5]})}
  // volcanoes breathe
  for(const m of S.marks){if(m.k!=='volcano'||m.dead)continue;const tx=m.tx??m.x+.5,ty=(m.ty??m.y+.5);const x=view.ox+tx*s,y=view.oy+ty*s-(m.tx==null?18*zk:0);if(!inView(x,y,80))continue;
    const hot=m.erupt>S.year,wy=(y-view.oy)/s;
    if(hot){if(R_()<dt*9)emit('smoke',tx,wy,1,{spread:3*zk,sp:[16,34],cone:.5,size:[12*zk,22*zk],life:[3,5],vx:8});if(R_()<dt*6)emit('ember',tx,wy,1,{spread:2*zk,sp:[30,70],cone:.8,size:[2,4],life:[1,2]})}
    else if(R_()<dt*(hasLaw('ashen')?1.4:.6))emit('smoke2',tx,wy,1,{spread:2*zk,sp:[6,14],cone:.4,size:[6*zk,11*zk],life:[3,5],vx:5})}
}

/* ---------- armies, campaigns, beasts ---------- */
function armySym(a,r){return r.custom&&/Horde/.test(r.custom)||r.race==='orc'?'riders':a.size<900?'rider':'army'}
const armySz=(a,zk)=>clamp(32+Math.sqrt(a.size)/4,36,60)*Math.min(1.25,Math.sqrt(zk));
function drawArmy(a,x,y,dt,T,zk,s){
  const R=S.realms[a.realm],t=a.target!=null?X.byId.get(a.target):null,home=X.byId.get(a.home);
  const tx=a.state==='retreat'?(home?home.x:a.x):t?t.x:a.x,dir=tx<(a._x??a.x)-.05?-1:1;
  const sz=armySz(a,zk),march=a.state==='march'&&t;
  const bob=march?-Math.abs(Math.sin(T*5+a.id))*1.6:0,al=a.state==='retreat'?.62:1;
  if(a.state==='siege'&&t){const tx2=view.ox+(t.x+.5)*s,ty2=view.oy+(t.y+.5)*s;drawSym('tents',tx2+(a.id%2?1:-1)*18*zk,ty2+10*zk,30*zk,{alpha:.95})}
  ctx.globalAlpha=al*.55;ctx.fillStyle=R.color;ctx.beginPath();ctx.ellipse(x,y+2,sz*.42,sz*.1,0,0,7);ctx.fill();ctx.globalAlpha=1;
  const sym=armySym(a,R),h=drawSym(sym,x,y,sz,{dir,alpha:al,bob});
  if(h)pennant(x-dir*sz*.3,y-h*.78+bob,R.color,T+a.id,al,dir);
  if(march&&R_()<dt*4&&view.z>1.2)emit('dust',(a._x??a.x)+.5,(a._y??a.y)+.5,1,{ox:-dir*sz*.35,oy:1,sp:[3,9],size:[7,12],life:[1,1.8],flat:.4});
  return h||sz;
}
function drawCampaign(a,sx,sy,T){
  if(a.target==null||a.state!=='march')return;const t=X.byId.get(a.target);if(!t)return;const R=S.realms[a.realm];
  const x0=sx(a._x??a.x),y0=sy(a._y??a.y),x1=sx(t.x),y1=sy(t.y),dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy);if(L<26)return;
  const nx=-dy/L,ny=dx/L,bend=(a.id%2?1:-1)*L*.12,mx=(x0+x1)/2+nx*bend,my=(y0+y1)/2+ny*bend;
  const st=Math.min(.35,18/L),en=1-Math.min(.3,16/L),M=18,left=[],right=[];
  for(let k=0;k<=M;k++){const u=st+(en-st)*k/M,px=qb(x0,mx,x1,u),py=qb(y0,my,y1,u),tx=qd(x0,mx,x1,u),ty=qd(y0,my,y1,u),tl=Math.hypot(tx,ty)||1,w=lerp(1.2,4.2,k/M);
    left.push([px-ty/tl*w,py+tx/tl*w]);right.push([px+ty/tl*w,py-tx/tl*w])}
  const ue=en,hx=qb(x0,mx,x1,ue),hy=qb(y0,my,y1,ue),htx=qd(x0,mx,x1,ue),hty=qd(y0,my,y1,ue),hl=Math.hypot(htx,hty)||1,ux=htx/hl,uy=hty/hl;
  ctx.save();ctx.globalAlpha=.62;ctx.fillStyle=R.color;ctx.strokeStyle='rgba(30,22,15,.55)';ctx.lineWidth=.8;
  ctx.beginPath();ctx.moveTo(left[0][0],left[0][1]);for(const p of left)ctx.lineTo(p[0],p[1]);
  ctx.lineTo(hx-uy*8,hy+ux*8);ctx.lineTo(hx+ux*11,hy+uy*11);ctx.lineTo(hx+uy*8,hy-ux*8);
  for(let k=right.length-1;k>=0;k--)ctx.lineTo(right[k][0],right[k][1]);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.globalAlpha=.7;ctx.strokeStyle='rgba(250,240,220,.8)';ctx.lineWidth=1;ctx.setLineDash([3,7]);ctx.lineDashOffset=-T*16;ctx.beginPath();ctx.moveTo(qb(x0,mx,x1,st),qb(y0,my,y1,st));ctx.quadraticCurveTo(mx,my,hx,hy);ctx.stroke();ctx.setLineDash([]);
  ctx.restore();
}
function drawBeast(b,bx,by,T,dt,zk,now,s){
  const st=STRIKE.get(b.id);let x=bx,y=by,dir=1,sz,sym,extra={};
  if(st&&now-st.t0>st.dur)STRIKE.delete(b.id);
  const sp=st&&now-st.t0<=st.dur?(now-st.t0)/st.dur:-1,tx=st?view.ox+st.wx*s:0,ty=st?view.oy+st.wy*s:0;
  if(b.kind==='dragon'){sym='dragon';sz=54*Math.min(1.3,zk);
    const th=T*.42+b.id*1.7,R=clamp(2.6*s,22,74);let px=bx+Math.cos(th)*R,py=by+Math.sin(th)*R*.42-20*zk;dir=-Math.sin(th)<0?-1:1;
    if(sp>=0){const k=sp<.35?sp/.35:sp<.7?1:1-(sp-.7)/.3,e=k*k*(3-2*k),hx=tx+(tx>bx?-28:28)*zk,hy=ty-26*zk;px=lerp(px,hx,e);py=lerp(py,hy,e);dir=sp<.7?(tx>bx?1:-1):(tx>bx?-1:1);
      if(sp>.3&&sp<.74){const fd=Math.atan2(ty-(py-sz*.25),tx-(px+dir*sz*.42)),n=Math.floor(dt*62+R_());for(let k=0;k<n;k++)emit('flame',(px-view.ox)/s,(py-view.oy)/s,1,{ox:dir*sz*.42,oy:-sz*.25,dir:fd,cone:.3,sp:[80,150],size:[10,20],life:[.4,.8]});
        if(R_()<dt*14)emit('smoke',(px-view.ox)/s,(py-view.oy)/s,1,{ox:dir*sz*.42+Math.cos(fd)*40,oy:-sz*.25+Math.sin(fd)*40,sp:[10,26],cone:1,size:[12,22],life:[1.4,2.4]})}}
    else if(R_()<dt*.12)emit('ember',(px-view.ox)/s,(py-view.oy)/s,8,{ox:dir*sz*.45,oy:-sz*.3,dir:dir>0?.3:Math.PI-.3,cone:.5,sp:[30,60],size:[2,4],life:[.5,1]});
    const gy=by+(py-by+20*zk)*.2+4;ctx.globalAlpha=.22;ctx.fillStyle='#120c08';ctx.beginPath();ctx.ellipse(px,gy,sz*.34,sz*.08,0,0,7);ctx.fill();ctx.globalAlpha=1;
    x=px;y=py;extra={sy:1+Math.sin(T*8+b.id)*.08}}
  else if(b.kind==='serpent'){sym=b.id%2?'serpent':'seabeast';sz=44*Math.min(1.3,zk);y=by+Math.sin(T*1.3+b.id)*2.2;
    const last=amb.ripple.get(b.id)||0;if(now-last>2800){amb.ripple.set(b.id,now);addScr('ring',b.x+.5,b.y+.5,2400,{col:'rgba(214,234,242,1)',r1:26,n:2,w:1.4,flat:.45,ground:1})}
    if(sp>=0){const e=Math.sin(Math.PI*sp);x=lerp(bx,tx,e*.85);y=lerp(y,ty,e*.85)}dir=Math.sin(T*.2+b.id)>0?1:-1}
  else if(b.kind==='giant'){sym='giant';sz=40*Math.min(1.3,zk);const w=Math.sin(T*.22+b.id);x=bx+w*12*zk;dir=Math.cos(T*.22+b.id)>0?1:-1;y=by-Math.abs(Math.sin(T*2.4+b.id))*1.6;
    if(sp>=0){const e=Math.sin(Math.PI*Math.min(1,sp*1.3));x=lerp(x,tx,e*.8);y=lerp(y,ty,e*.8);dir=tx>bx?1:-1}
    if(R_()<dt*.9)emit('dust',(x-view.ox)/s,(by-view.oy)/s,1,{spread:4,sp:[3,8],size:[7,12],life:[1,1.8],flat:.4})}
  else{sym='lich';sz=36*Math.min(1.3,zk);y=by+Math.sin(T*1.1+b.id)*2.2-2;
    const g=ctx.createRadialGradient(x,y-sz*.3,2,x,y-sz*.3,sz*.9);g.addColorStop(0,'rgba(140,96,210,.38)');g.addColorStop(1,'rgba(140,96,210,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y-sz*.3,sz*.9,0,7);ctx.fill();
    if(R_()<dt*2.2)emit('shade',b.x+.5,b.y+.5,1,{spread:12,sp:[4,10],size:[12,20],life:[2,3.4]})}
  drawSym(sym,x,y,sz,Object.assign({dir},extra));
  return{x,y,sz};
}

/* ---------- landmarks and battlefields ---------- */
const MSIZE={tree:34,stones:34,elder:32,whirl:36,crater:24,volcano:28};
function drawMarks(T,s,zk,inView,fits){
  if(mode==='density')return;
  ctx.textAlign='center';ctx.textBaseline='middle';
  for(const m of S.marks){const x=view.ox+(m.x+.5)*s,y=view.oy+(m.y+.5)*s;if(!inView(x,y,60))continue;
    const w=MSIZE[m.k]*Math.min(1.4,zk);let top=y-w*.6;
    if(m.k==='whirl'){const im=SYM.whirlc;if(im){ctx.save();ctx.translate(x,y);ctx.scale(1,.5);ctx.rotate(-T*.7);ctx.globalAlpha=.85;ctx.drawImage(im,-w/2,-w/2,w,w);ctx.restore()}top=y-w*.35}
    else if(m.k==='volcano'){if(m.baked)top=view.oy+(m.ty??m.y)*s-6;else drawSym('crater',x,y,w);
      if(m.erupt>S.year){const bx=m.tx!=null?view.ox+m.tx*s:x,by=m.by!=null?view.oy+m.by*s:y,ew=m.vw?m.vw*s*1.05:w*1.25;const h=drawSym('erupt',bx,by,ew,{alpha:.96});top=by-(h||ew)*.8}}
    else{const h=drawSym(MARK[m.k].sym,x,y,w,{alpha:m.dead?.45:1});top=y-(h||w)*.8}
    if(sel&&sel.t==='m'&&sel.id===m.id){ctx.strokeStyle=THREAD;ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y-w*.2,w*.55+4+Math.sin(T*4)*1.5,0,7);ctx.stroke()}
    if(view.z>=1.5&&opts.labels>0){const nm=capF(m.name);ctx.font=`italic 600 14px 'Cormorant Garamond', Georgia, serif`;const tw=ctx.measureText(nm).width;const ly=top-8;
      if(fits(x-tw/2-2,ly-7,tw+4,14)){ctx.lineWidth=3;ctx.strokeStyle='rgba(234,220,190,.78)';ctx.strokeText(nm,x,ly);ctx.fillStyle=m.dead?'#6a5a48':'#3b2a1a';ctx.fillText(nm,x,ly)}}
  }
  ctx.textAlign='left';
}
function drawFields(s,zk,inView,fits){
  if(view.z<2.2||mode==='density'||!S.fields)return;
  ctx.textAlign='center';ctx.textBaseline='middle';
  for(let i=S.fields.length-1,n=0;i>=0&&n<28;i--){const f=S.fields[i],age=S.year-f.yr;if(age>220)continue;if((f.d||0)<1500&&age>30)continue;n++;const x=view.ox+(f.x+.5)*s,y=view.oy+(f.y+.5)*s;if(!inView(x,y))continue;
    const a=.85*(1-age/240);ctx.globalAlpha=a;drawToken(ctx,'swords',x,y,12*Math.min(1.3,zk),'#3a2a1c',{halo:2});
    if(view.z>=3){ctx.font=`italic 500 12px 'Cormorant Garamond', Georgia, serif`;const lb=String(f.yr);const tw=ctx.measureText(lb).width;if(fits(x-tw/2,y+7,tw,11)){ctx.lineWidth=2.5;ctx.strokeStyle='rgba(234,220,190,.7)';ctx.strokeText(lb,x,y+12);ctx.fillStyle='#3a2a1c';ctx.fillText(lb,x,y+12)}}
    ctx.globalAlpha=1}
  ctx.textAlign='left';
}

/* ---------- the two passes called by draw() ---------- */
function fxGround(now,dt,s,sx,sy,inView,fits){
  const T=now/1000,zk=Math.min(1.6,Math.sqrt(view.z));
  drawFields(s,zk,inView,fits);
  drawMarks(T,s,zk,inView,fits);
  routeLife(T,dt,s,zk,inView);
  whales(T,dt,s,zk,inView,now);
  drawScripts(now,s,zk,true);
  if(mode!=='density')for(const a of S.armies)drawCampaign(a,sx,sy,T);
}
function fxAir(now,dt,s){
  const zk=Math.min(1.6,Math.sqrt(view.z)),inView=(x,y,m=24)=>x>-m&&y>-m&&x<cw+m&&y<ch+m;
  ambientEmit(dt,s,zk,inView);seasonal(dt,now);runEmitters(now,dt,zk);
  drawParticles(dt,s);
  drawScripts(now,s,zk,false);
}
function shakeOffset(dt){if(shake<.05){shake=0;return[0,0]}const o=[(R_()-.5)*shake*2,(R_()-.5)*shake*2];shake*=Math.pow(.02,dt);return o}
function clearFx(){PT.length=0;SCR.length=0;EMIT.length=0;SKY.length=0;STRIKE.clear();amb.whales.length=0;amb.alpha.clear();shake=0}
