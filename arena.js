/* Glimmer Trail: Glow Arena. A kid-friendly, Slither-style arena for all ages.
   Glide around a big glowing world collecting sparkles, grow a trail of emoji beads, zoom with a boost, grab power-ups, and
   share the arena with friendly bot snakes. Bumping into a trail only pops you into sparkles; you float right back, a little
   shorter. Three-minute rounds, no losing, no chat. Everything runs on this device.
   Loaded after codetrail.js. Uses window.GT_API; sounds come from window.GTAudio when present. */
(function(){
"use strict";
const A=()=>window.GT_API;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const band=()=>{try{return A().band()}catch(e){return "p"}};
const D=()=>A().D(),save=()=>A().save(),esc=s=>A().esc(s);
const sfx=(k,...a)=>{try{if(window.GTAudio&&window.GTAudio[k])window.GTAudio[k](...a)}catch(e){}};
const SOL=[396,417,528,639,741,852];
const TAU=Math.PI*2;
const rand=(a,b)=>a+Math.random()*(b-a);
const norm=a=>{while(a>Math.PI)a-=TAU;while(a<-Math.PI)a+=TAU;return a};
const BOTS=[["Pip","🦊","🍓"],["Luna","🐼","🫐"],["Bumble","🐸","🍀"],["Zippy","🦄","🌸"],["Nova","🐙","🍇"],["Fern","🐯","🍊"],["Echo","🦉","⭐"],["Tilly","🐢","🍋"],["Mochi","🐰","🍑"],["Sprout","🐻","🥝"]];
const BODIES=["🍓","🫐","🍊","🍀","⭐","🌸","🍇","🍋"];
const CFG={s:{bots:5,speed:.82,time:150,R:1100,loss:.25},p:{bots:7,speed:.92,time:180,R:1300,loss:.4},e:{bots:9,speed:1,time:180,R:1500,loss:.5}};
const POW={magnet:["🧲","Magnet",8],shield:["🛡️","Shield",8],zoom:["⚡","Zoom",6],star:["⭐","Star",0]};
const HUES=[340,200,130,50,280,20,170,300,90,230];
let dbg={};

/* ---------- Play tab tile ---------- */
function decorate(){
  const v=$("#view");if(!v||!A()||!A().D)return;
  const tiles=v.querySelector(".tiles");
  if(!tiles||!tiles.querySelector('[data-s="calm"]')||tiles.querySelector('[data-s="arena"]'))return;
  const b=document.createElement("button");b.className="tile";b.dataset.s="arena";b.innerHTML="<span>🌌</span>Glow Arena";b.onclick=()=>arenaView();
  const after=tiles.querySelector('[data-s="code"],[data-s="lab"]');after?after.after(b):tiles.appendChild(b);
}

/* ---------- the game ---------- */
function arenaView(){
  const v=$("#view"),d=D();d.arena=d.arena||{best:0,body:"🍓"};
  const prof=A().prof()||{name:"Me",avatar:"🐍"},bd=band(),cfg=CFG[bd]||CFG.p;
  v.innerHTML=`<div class="qbar"><button class="qbtn" id="pb" aria-label="Back">←</button><h2 style="margin:0;flex:1">Glow Arena 🌌</h2></div>
  <div class="arn-hud"><span class="pill">⏱ <b id="arn-time">0:00</b></span><span class="pill">✨ <b id="arn-score">0</b></span><span id="arn-pw" class="arn-pw"></span><button class="pill arn-pause" id="arn-pause" type="button" aria-label="Pause">⏸</button></div>
  <div class="arn-wrap" id="arn"><canvas id="arn-cv" aria-label="Glow Arena game board"></canvas><div class="arn-lb" id="arn-lb" aria-hidden="true"></div><button class="arn-boost" id="arn-boost" type="button" aria-label="Zoom boost. Hold to go faster">⚡</button><div class="arn-ov" id="arn-ov"></div></div>
  <p class="muted center" style="font-size:.85rem">Drag to steer. Hold ⚡ to zoom (it costs a little length). On a keyboard: ← → or A D, and Space to zoom.</p>`;
  const cv=$("#arn-cv"),ctx=cv.getContext("2d"),ov=$("#arn-ov");
  let W=320,H=480,G=null,raf=0,hudT=0,lastTs=0;
  const fit=()=>{const dpr=Math.min(2,window.devicePixelRatio||1);W=cv.clientWidth||320;H=cv.clientHeight||480;cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0)};
  const spr=new Map();
  const sprite=ch=>{let c=spr.get(ch);if(c)return c;c=document.createElement("canvas");c.width=c.height=64;const x=c.getContext("2d");x.font="50px serif";x.textAlign="center";x.textBaseline="middle";x.fillText(ch,32,36);spr.set(ch,c);return c};
  const rad=s=>8+Math.min(11,Math.max(0,s.len-8)*.09);
  const spacing=s=>rad(s)*.85;

  function mkSnake(name,avatar,body,hue,bot){return {name,avatar,body,hue,bot,x:0,y:0,ang:0,tang:0,len:8,pts:[],fx:{},shield:0,alive:true,respawn:0,boost:false,boostUntil:0,drop:0,think:Math.random()*.2,score:0,pops:0,tgt:null}}
  function place(s){
    let x=0,y=0;
    for(let t=0;t<40;t++){const rr=Math.sqrt(Math.random())*(G.R-260),a=rand(0,TAU);x=Math.cos(a)*rr;y=Math.sin(a)*rr;if(G.snakes.every(o=>o===s||!o.alive||Math.hypot(o.x-x,o.y-y)>260))break}
    s.x=x;s.y=y;s.ang=s.tang=rand(0,TAU);
    const n=Math.max(6,Math.round(s.len)),sp=spacing(s);s.pts=[];
    for(let i=0;i<n;i++)s.pts.push({x:x-Math.cos(s.ang)*i*sp,y:y-Math.sin(s.ang)*i*sp});
  }
  function addPellet(x,y,v,hue){G.pellets.push({x,y,v,h:hue==null?Math.floor(rand(0,360)):hue})}
  function randomPellet(){const rr=Math.sqrt(Math.random())*(G.R-40),a=rand(0,TAU);addPellet(Math.cos(a)*rr,Math.sin(a)*rr,rand(.8,1.4))}
  function randomItem(){const keys=["magnet","shield","zoom","star","star"],rr=Math.sqrt(Math.random())*(G.R-120),a=rand(0,TAU);G.items.push({x:Math.cos(a)*rr,y:Math.sin(a)*rr,type:keys[Math.floor(Math.random()*keys.length)],ph:rand(0,6)})}
  function newGame(body){
    d.arena.body=body;save();
    G={R:cfg.R,pellets:[],items:[],snakes:[],t:cfg.time,status:"ready",cam:{x:0,y:0},parts:[],floats:[],shake:0,tick:0,standings:null,eatSnd:0,keys:{l:0,r:0}};
    const me=mkSnake(prof.name,prof.avatar,body,HUES[0],false);me.shield=3;
    G.player=me;G.snakes.push(me);
    const bots=BOTS.filter(b=>b[1]!==prof.avatar).slice(0,cfg.bots);
    bots.forEach((b,i)=>G.snakes.push(mkSnake(b[0],b[1],b[2],HUES[(i+1)%HUES.length],true)));
    G.snakes.forEach(s=>place(s));
    for(let i=0;i<Math.round(G.R*.45);i++)randomPellet();
    for(let i=0;i<6;i++)randomItem();
    G.cam.x=me.x;G.cam.y=me.y;
    showOv("ready");hud(true);dbg.G=()=>G;
  }
  function showOv(kind){
    if(kind==="run"){ov.hidden=true;return}
    ov.hidden=false;
    if(kind==="ready"){
      ov.innerHTML=`<div><div style="font-size:2.6rem">🌌✨</div><h2 style="margin:2px 0">Glow Arena</h2><p>Collect sparkles, grow your trail, and glide past the friendly snakes. Bumps only pop you into sparkles!</p><p><b>Pick your trail:</b></p><div class="arn-bodies">${BODIES.map(b=>`<button type="button" class="arn-b ${b===d.arena.body?"on":""}" data-b="${b}" aria-label="Trail ${b}">${b}</button>`).join("")}</div><button class="big teal" id="arn-go" type="button">Play</button></div>`;
      $$(".arn-b",ov).forEach(x=>x.onclick=e=>{e.stopPropagation();d.arena.body=x.dataset.b;G.player.body=x.dataset.b;save();$$(".arn-b",ov).forEach(y=>y.classList.toggle("on",y===x))});
      $("#arn-go").onclick=e=>{e.stopPropagation();begin()};
    }else if(kind==="paused"){
      ov.innerHTML=`<div><div style="font-size:3rem">⏸</div><p><b>Paused</b></p><p>Tap to keep playing</p></div>`;
    }else{
      const st=G.standings||[],me=st.findIndex(s=>s.me)+1;
      ov.innerHTML=`<div><div style="font-size:2.6rem">${me===1?"🏆":"🌟"}</div><h2 style="margin:2px 0">${me===1?"You glowed the brightest!":"Great glowing!"}</h2><p>You collected <b>${Math.round((G.player.len-8)*10)}</b> glow.${Math.round((G.player.len-8)*10)>=d.arena.best?" That is your best!":" Best: "+d.arena.best}</p><ol class="arn-board">${st.slice(0,6).map(s=>`<li class="${s.me?"me":""}">${s.avatar} ${esc(s.name)} <b>${s.glow}</b></li>`).join("")}</ol><button class="big teal" id="arn-again" type="button">Play again</button></div>`;
      $("#arn-again").onclick=e=>{e.stopPropagation();newGame(d.arena.body)};
    }
  }
  function begin(){if(G.status==="ready"||G.status==="paused"){G.status="run";showOv("run");sfx("cue","done")}}
  function pause(){if(G.status==="run"){G.status="paused";showOv("paused")}else if(G.status==="paused")begin()}
  function endRound(){
    G.status="over";G.t=0;
    G.standings=G.snakes.map(s=>({name:s.name,avatar:s.avatar,glow:Math.round((s.len-8)*10),me:s===G.player})).sort((a,b)=>b.glow-a.glow);
    const mine=Math.round((G.player.len-8)*10);if(mine>d.arena.best){d.arena.best=mine}
    save();if(window.GTLog)window.GTLog.add("arena",mine+" glow");
    sfx("cue","chest");showOv("over");
  }

  /* --- movement --- */
  function stepSnake(s,dt){
    const m=3.4*dt;s.ang+=Math.max(-m,Math.min(m,norm(s.tang-s.ang)));
    const free=s.fx.zoom>0,boosting=s.boost&&(free||s.len>9);
    let sp=140*(s.bot?cfg.speed:1)*(boosting?1.75:1)*(free?1.2:1);
    s.x+=Math.cos(s.ang)*sp*dt;s.y+=Math.sin(s.ang)*sp*dt;
    const dist=Math.hypot(s.x,s.y);
    if(dist>G.R-24){const k=(G.R-24)/dist;s.x*=k;s.y*=k}
    if(dist>G.R-80){const back=Math.atan2(-s.y,-s.x);s.ang+=norm(back-s.ang)*Math.min(1,3.2*dt);s.tang=s.ang}
    s.pts[0].x=s.x;s.pts[0].y=s.y;
    const gap=spacing(s);
    for(let i=1;i<s.pts.length;i++){const p=s.pts[i-1],q=s.pts[i],dx=p.x-q.x,dy=p.y-q.y,dd=Math.hypot(dx,dy);if(dd>gap){const k=(dd-gap)/dd;q.x+=dx*k;q.y+=dy*k}}
    if(boosting&&!free){
      s.len=Math.max(8,s.len-.9*dt);s.drop+=dt;
      if(s.drop>.14){s.drop=0;const t=s.pts[s.pts.length-1];addPellet(t.x,t.y,.35,s.hue)}
    }
    const want=Math.max(6,Math.round(s.len));
    while(s.pts.length<want){const t=s.pts[s.pts.length-1];s.pts.push({x:t.x,y:t.y})}
    while(s.pts.length>want)s.pts.pop();
  }
  function pop(s){
    if(!s.alive)return;
    for(let i=0;i<s.pts.length;i+=2)addPellet(s.pts[i].x+rand(-6,6),s.pts[i].y+rand(-6,6),1.2,s.hue);
    for(let i=0;i<12;i++)G.parts.push({x:s.x,y:s.y,vx:rand(-160,160),vy:rand(-160,160),life:1,h:s.hue});
    s.alive=false;s.respawn=s.bot?2:1.4;s.pops++;s.len=Math.max(8,8+(s.len-8)*(1-cfg.loss));
    if(s===G.player){G.shake=.35;sfx("play","pad",220,null,.4,.06);G.floats.push({x:s.x,y:s.y-30,text:"Poof! Floating back…",life:1.6})}
  }
  function respawn(s){place(s);s.alive=true;s.shield=3;s.fx={};s.boost=false}
  function apply(s,type){
    if(type==="star"){s.len+=4;for(let i=0;i<8;i++)G.parts.push({x:s.x,y:s.y,vx:rand(-120,120),vy:rand(-120,120),life:1,h:50})}
    else s.fx[type]=POW[type][2];
    if(s===G.player){G.floats.push({x:s.x,y:s.y-34,text:POW[type][0]+" "+POW[type][1]+"!",life:1.4});sfx("cue","gold")}
  }

  /* --- friendly bots --- */
  function think(b){
    const now=performance.now();
    let tgt=null,bd=1e12;
    for(const p of G.pellets){const dd=(p.x-b.x)**2+(p.y-b.y)**2;if(dd<bd){bd=dd;tgt=p}}
    for(const it of G.items){const dd=(it.x-b.x)**2+(it.y-b.y)**2;if(dd<160000&&dd<bd*2){bd=dd;tgt=it}}
    if(!tgt)tgt={x:0,y:0};
    const rr=rad(b);let bestA=b.ang,bestS=-1e9;
    for(const da of [0,.45,-.45,.9,-.9,1.5,-1.5]){
      const a=b.ang+da;let sc=-Math.abs(da)*10;
      for(const L of [60,130]){
        const px=b.x+Math.cos(a)*L,py=b.y+Math.sin(a)*L;
        if(Math.hypot(px,py)>G.R-70)sc-=900/(L/60);
        for(const o of G.snakes){
          if(o===b||!o.alive)continue;
          const lim=(rad(o)+rr+14)**2;
          for(let i=0;i<o.pts.length;i+=2){const q=o.pts[i];if((q.x-px)**2+(q.y-py)**2<lim){sc-=700/(L/60);break}}
        }
        if(L===130)sc-=Math.hypot(tgt.x-px,tgt.y-py)*.5;
      }
      if(sc>bestS){bestS=sc;bestA=a}
    }
    b.tang=bestA;
    b.boost=now<b.boostUntil;
    if(!b.boost&&b.len>14&&bd>90000&&Math.random()<.06)b.boostUntil=now+700;
  }

  /* --- simulation --- */
  function update(dt){
    if(G.status!=="run")return;
    G.t-=dt;if(G.t<=0){endRound();return}
    const me=G.player;
    if(G.keys.l||G.keys.r)me.tang=me.ang+(G.keys.r-G.keys.l)*1.2;
    for(const s of G.snakes){
      if(!s.alive){s.respawn-=dt;if(s.respawn<=0)respawn(s);continue}
      for(const k in s.fx){s.fx[k]-=dt;if(s.fx[k]<=0)delete s.fx[k]}
      s.shield=Math.max(0,s.shield-dt);
      if(s.bot){s.think-=dt;if(s.think<=0){think(s);s.think=.12}}
      stepSnake(s,dt);
    }
    const live=G.snakes.filter(s=>s.alive);
    for(const s of live){
      if(s.shield>0||s.fx.shield>0)continue;
      const r=rad(s)*.75;
      for(const o of live){
        if(o===s)continue;
        const lim=r+rad(o)*.8;let hit=false;
        for(let i=1;i<o.pts.length;i++){const q=o.pts[i];if((q.x-s.x)**2+(q.y-s.y)**2<lim*lim){hit=true;break}}
        if(hit){pop(s);break}
      }
    }
    for(const s of G.snakes){
      if(!s.alive)continue;
      const re=rad(s)+16,mag=s.fx.magnet>0;
      for(let i=G.pellets.length-1;i>=0;i--){
        const p=G.pellets[i];let dx=s.x-p.x,dy=s.y-p.y,dd=dx*dx+dy*dy;
        if(mag&&dd<30000&&dd>1){const k=Math.sqrt(dd);p.x+=dx/k*320*dt;p.y+=dy/k*320*dt;dx=s.x-p.x;dy=s.y-p.y;dd=dx*dx+dy*dy}
        if(dd<re*re){
          s.len+=p.v*.5;G.pellets[i]=G.pellets[G.pellets.length-1];G.pellets.pop();
          if(s===me&&performance.now()-G.eatSnd>80){G.eatSnd=performance.now();sfx("play","harp",SOL[Math.floor(me.len*3)%6]*(me.len>40?2:1),null,.2,.05)}
          if(G.pellets.length<Math.round(G.R*.45))randomPellet();
        }
      }
      for(let i=G.items.length-1;i>=0;i--){
        const it=G.items[i];if((it.x-s.x)**2+(it.y-s.y)**2<(rad(s)+20)**2){apply(s,it.type);G.items.splice(i,1);randomItem()}
      }
    }
    while(G.pellets.length<Math.round(G.R*.45))randomPellet();
    for(const p of G.parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt*1.4}
    G.parts=G.parts.filter(p=>p.life>0);
    for(const f of G.floats){f.y-=20*dt;f.life-=dt}
    G.floats=G.floats.filter(f=>f.life>0);
    G.shake=Math.max(0,G.shake-dt);
    const k=Math.min(1,8*dt);G.cam.x+=(me.x-G.cam.x)*k;G.cam.y+=(me.y-G.cam.y)*k;
  }

  /* --- drawing --- */
  function draw(ts){
    const me=G.player,zoom=Math.max(.62,1-(me.len-8)*.004);
    const wx=x=>(x-G.cam.x)*zoom+W/2,wy=y=>(y-G.cam.y)*zoom+H/2;
    ctx.save();
    if(G.shake>0)ctx.translate(rand(-4,4),rand(-4,4));
    const bg=ctx.createLinearGradient(0,0,0,H);bg.addColorStop(0,"#2a2656");bg.addColorStop(1,"#17163a");ctx.fillStyle=bg;ctx.fillRect(-8,-8,W+16,H+16);
    ctx.fillStyle="rgba(255,255,255,.07)";
    const gs=90*zoom,ox=((-G.cam.x*zoom+W/2)%gs+gs)%gs,oy=((-G.cam.y*zoom+H/2)%gs+gs)%gs;
    for(let x=ox-gs;x<W+gs;x+=gs)for(let y=oy-gs;y<H+gs;y+=gs){ctx.beginPath();ctx.arc(x,y,2.2,0,TAU);ctx.fill()}
    ctx.save();ctx.beginPath();ctx.rect(-10,-10,W+20,H+20);ctx.arc(wx(0),wy(0),G.R*zoom,0,TAU,true);ctx.fillStyle="rgba(8,6,28,.72)";ctx.fill("evenodd");ctx.restore();
    ctx.strokeStyle="rgba(167,139,250,.75)";ctx.lineWidth=5;ctx.beginPath();ctx.arc(wx(0),wy(0),G.R*zoom,0,TAU);ctx.stroke();
    const vis=(x,y,m)=>{const sx=wx(x),sy=wy(y);return sx>-m&&sx<W+m&&sy>-m&&sy<H+m};
    for(const p of G.pellets){if(!vis(p.x,p.y,20))continue;const sx=wx(p.x),sy=wy(p.y),r=(3.5+p.v*2)*zoom;ctx.fillStyle=`hsla(${p.h},90%,70%,.28)`;ctx.beginPath();ctx.arc(sx,sy,r*2,0,TAU);ctx.fill();ctx.fillStyle=`hsl(${p.h},95%,78%)`;ctx.beginPath();ctx.arc(sx,sy,r,0,TAU);ctx.fill()}
    for(const it of G.items){if(!vis(it.x,it.y,40))continue;const sx=wx(it.x),sy=wy(it.y),pul=1+Math.sin(ts/220+it.ph)*.12,r=22*zoom*pul;ctx.fillStyle="rgba(255,240,150,.25)";ctx.beginPath();ctx.arc(sx,sy,r*1.5,0,TAU);ctx.fill();ctx.drawImage(sprite(POW[it.type][0]),sx-r,sy-r,r*2,r*2)}
    const order=G.snakes.filter(s=>s.alive).sort((a,b)=>a.len-b.len);
    for(const s of order){
      const r=rad(s)*zoom,n=s.pts.length,sh=s.shield>0||s.fx.shield>0;
      if(s.fx.magnet>0){ctx.strokeStyle="rgba(255,255,255,.18)";ctx.lineWidth=2;ctx.beginPath();ctx.arc(wx(s.x),wy(s.y),173*zoom,0,TAU);ctx.stroke()}
      for(let i=n-1;i>=1;i--){
        const p=s.pts[i];if(!vis(p.x,p.y,40))continue;
        const sx=wx(p.x),sy=wy(p.y),k=i/n,rr=r*(1-.25*k);
        ctx.fillStyle=`hsla(${s.hue},80%,62%,${.55-.15*k})`;ctx.beginPath();ctx.arc(sx,sy,rr,0,TAU);ctx.fill();
        ctx.drawImage(sprite(s.body),sx-rr*.95,sy-rr*.95,rr*1.9,rr*1.9);
      }
      const hx=wx(s.x),hy=wy(s.y),hr=r*1.35;
      ctx.fillStyle=`hsla(${s.hue},90%,70%,.35)`;ctx.beginPath();ctx.arc(hx,hy,hr*1.25,0,TAU);ctx.fill();
      ctx.drawImage(sprite(s.avatar),hx-hr,hy-hr,hr*2,hr*2);
      if(sh){ctx.strokeStyle=`rgba(150,230,255,${.55+.25*Math.sin(ts/90)})`;ctx.lineWidth=3;ctx.beginPath();ctx.arc(hx,hy,hr*1.45,0,TAU);ctx.stroke()}
      ctx.font=`800 ${Math.max(11,12*zoom+2)}px system-ui,sans-serif`;ctx.textAlign="center";ctx.fillStyle="rgba(255,255,255,.9)";ctx.fillText(s.name,hx,hy-hr*1.6);
    }
    for(const p of G.parts){ctx.fillStyle=`hsla(${p.h},90%,75%,${Math.max(0,p.life)})`;ctx.beginPath();ctx.arc(wx(p.x),wy(p.y),4*zoom+1,0,TAU);ctx.fill()}
    ctx.textAlign="center";
    for(const f of G.floats){ctx.fillStyle=`rgba(255,255,255,${Math.min(1,f.life)})`;ctx.font="800 15px system-ui,sans-serif";ctx.fillText(f.text,wx(f.x),wy(f.y))}
    /* minimap */
    const mr=44,mx=mr+10,my=H-mr-10;
    ctx.fillStyle="rgba(8,6,28,.55)";ctx.beginPath();ctx.arc(mx,my,mr,0,TAU);ctx.fill();ctx.strokeStyle="rgba(167,139,250,.8)";ctx.lineWidth=2;ctx.stroke();
    for(const s of G.snakes){if(!s.alive)continue;ctx.fillStyle=s===me?"#fff":`hsl(${s.hue},80%,65%)`;ctx.beginPath();ctx.arc(mx+s.x/G.R*mr,my+s.y/G.R*mr,s===me?4:2.6,0,TAU);ctx.fill()}
    if(!me.alive){ctx.fillStyle="rgba(255,255,255,.14)";ctx.fillRect(0,0,W,H)}
    ctx.restore();
  }
  function hud(force){
    const t=Math.max(0,Math.ceil(G.t)),m=Math.floor(t/60),s=t%60;
    $("#arn-time").textContent=m+":"+String(s).padStart(2,"0");
    $("#arn-score").textContent=Math.round((G.player.len-8)*10);
    $("#arn-pw").innerHTML=Object.entries(G.player.fx).map(([k,v])=>`<span class="pill" title="${POW[k][1]}">${POW[k][0]} ${Math.ceil(v)}</span>`).join("");
    const top=G.snakes.slice().sort((a,b)=>b.len-a.len).slice(0,3);
    $("#arn-lb").innerHTML=top.map((s,i)=>`<div class="${s===G.player?"me":""}">${i+1} ${s.avatar} ${Math.round((s.len-8)*10)}</div>`).join("");
  }
  function frame(ts){
    if(!cv.isConnected)return;
    const dt=Math.min(.05,(ts-lastTs)/1000||0);lastTs=ts;
    if(G.status==="run"){update(dt);hudT+=dt;if(hudT>.25){hudT=0;hud()}}
    draw(ts);raf=requestAnimationFrame(frame);
  }

  /* --- controls --- */
  let steering=false;
  const aim=e=>{const r=cv.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2);if(Math.hypot(dx,dy)>14)G.player.tang=Math.atan2(dy,dx)};
  cv.addEventListener("pointerdown",e=>{if(G.status==="paused"){begin();return}if(G.status!=="run")return;steering=true;aim(e);try{cv.setPointerCapture(e.pointerId)}catch(x){}});
  cv.addEventListener("pointermove",e=>{if(G.status==="run"&&(steering||e.pointerType==="mouse"))aim(e)});
  const stopSteer=()=>{steering=false};
  cv.addEventListener("pointerup",stopSteer);cv.addEventListener("pointercancel",stopSteer);
  ov.addEventListener("click",()=>{if(G.status==="paused")begin()});
  const bb=$("#arn-boost"),setBoost=on=>{G.player.boost=on;bb.classList.toggle("on",on)};
  bb.addEventListener("pointerdown",e=>{e.preventDefault();setBoost(true);try{bb.setPointerCapture(e.pointerId)}catch(x){}});
  ["pointerup","pointercancel","pointerleave"].forEach(ev=>bb.addEventListener(ev,()=>setBoost(false)));
  const onKey=e=>{
    if(!cv.isConnected){document.removeEventListener("keydown",onKey);document.removeEventListener("keyup",onUp);return}
    const k=e.key;
    if(k==="ArrowLeft"||k==="a"||k==="A"){G.keys.l=1;e.preventDefault()}
    else if(k==="ArrowRight"||k==="d"||k==="D"){G.keys.r=1;e.preventDefault()}
    else if(k===" "){e.preventDefault();if(G.status==="ready")begin();else setBoost(true)}
    else if(k==="p"||k==="P")pause();
  };
  const onUp=e=>{const k=e.key;if(k==="ArrowLeft"||k==="a"||k==="A")G.keys.l=0;else if(k==="ArrowRight"||k==="d"||k==="D")G.keys.r=0;else if(k===" ")setBoost(false)};
  document.addEventListener("keydown",onKey);document.addEventListener("keyup",onUp);
  const vis=()=>{if(!cv.isConnected){document.removeEventListener("visibilitychange",vis);return}if(document.hidden&&G.status==="run")pause()};
  document.addEventListener("visibilitychange",vis);
  $("#arn-pause").onclick=pause;
  $("#pb").onclick=()=>A().go("play");
  fit();window.addEventListener("resize",()=>{if(cv.isConnected)fit()});
  newGame(d.arena.body||"🍓");
  raf=requestAnimationFrame(frame);
  dbg.update=update;dbg.begin=begin;dbg.newGame=newGame;dbg.pop=pop;dbg.rad=rad;dbg.hud=hud;
}
function start(){
  const v=$("#view");if(!v)return;
  new MutationObserver(decorate).observe(v,{childList:true});decorate();
}
window.GTArena={open:arenaView,_dbg:dbg};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
