/* Glimmer Trail: Rocket Ball. A side-on car soccer game: drive your little car, jump, dash and boost to knock the big ball into the far goal.
   - Shown in the Play tab's game list for every age group and for Interstellar+ (which gets a neon deep-space arena).
   - Seedlings: a big light ball, wide goals, a slow friendly opponent, and a boost that never runs out (first to 3 goals).
     Sprouts: a medium opponent, a 90 second match. Explorers and Interstellar+: a faster opponent that learns as you win (levels 1 to 10), boost pads, overtime.
   - Controls: left and right buttons (or the arrow keys / A and D), Jump (Up / W / Space; press again in the air for a dash), Boost (Shift / Down).
     Hold Jump and Boost together in the air to fly up. Touch buttons work with several fingers at once.
   - Calm and private: no timers that punish, no chat, nothing leaves the device. The opponent is simple rules, not AI. Stars: 2 for a win, 1 for playing.
   - Respects Reduce motion (no shake, fewer sparks) and the Soft sounds setting. Saves the level with the explorer's skill record. */
(function(){
"use strict";
const W=800,H=400,FLOOR=H-34,CEIL=12,CW=58,CH=26;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const prof=a=>{try{return a.prof()}catch(e){return {name:"Kit",avatar:"🦊"}}};
const reduced=()=>document.body.classList.contains("reduce")||(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches);
function config(band,lvl,tier){
  const seed=band==="s",spr=band==="p";
  const d=seed?0:spr?.25:clamp((lvl-1)/9,0,1)*.8+.2;
  return {seed,spr,tier,
    ballR:seed?30:24,goalH:seed?150:spr?125:108,ballG:seed?520:680,
    oppSpeed:seed?.4:spr?.6:.78+d*.3,oppBoost:!seed,react:seed?.7:spr?.45:.34-d*.16,jumpP:seed?.2:spr?.5:.65+d*.3,
    time:seed?0:spr?90:100,goalsToWin:seed?3:0,infBoost:seed,boostPads:!seed,d};
}
function newMatch(cfg){
  const S={cfg,t:cfg.time,score:[0,0],over:false,freeze:1.2,banner:"Kick off!",bt:1.2,ot:false,pads:[],parts:[],shake:0,msgs:[],touch:{},k:{},clock:0,lastHit:0,
    car:{x:W*.22,y:FLOOR,vx:0,vy:0,on:true,dir:1,boost:cfg.infBoost?100:55,j2:0,can2:false,jh:false,col:"#22c3b5",me:true},
    opp:{x:W*.78,y:FLOOR,vx:0,vy:0,on:true,dir:-1,boost:55,j2:0,can2:false,jh:false,col:"#fb923c",me:false,ai:{tx:W*.7,tm:0,jt:0,bt:0}},
    ball:{x:W/2,y:FLOOR-120,vx:0,vy:0,r:cfg.ballR,spin:0}};
  if(cfg.boostPads)[.25,.5,.75].forEach(f=>S.pads.push({x:W*f,cd:0}));
  return S;
}
function resetPlay(S){
  const c=S.car,o=S.opp,b=S.ball;
  Object.assign(c,{x:W*.22,y:FLOOR,vx:0,vy:0,on:true,dir:1,can2:false});
  Object.assign(o,{x:W*.78,y:FLOOR,vx:0,vy:0,on:true,dir:-1,can2:false});
  Object.assign(b,{x:W/2,y:FLOOR-120,vx:0,vy:0,spin:0});
  S.freeze=1.1;
}
function spark(S,x,y,n,col,spd,life){
  if(reduced())n=Math.ceil(n/3);
  for(let i=0;i<n;i++){const a=Math.random()*6.283,v=(.3+Math.random())*(spd||140);S.parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:(life||.5)*(.6+Math.random()*.6),m:life||.5,col,r:2+Math.random()*2.5})}
  if(S.parts.length>240)S.parts.splice(0,S.parts.length-240);
}
function driveCar(S,c,inp,dt,speedMul,allowBoost){
  const cfg=S.cfg,dir=(inp.r?1:0)-(inp.l?1:0);
  if(dir)c.dir=dir;
  const bst=allowBoost&&inp.b&&(c.boost>0||cfg.infBoost&&c.me);
  let boosting=false;
  if(c.on){
    const max=(bst?560:330)*speedMul,acc=(bst?1900:1500)*speedMul;
    if(dir)c.vx+=dir*acc*dt;else c.vx*=Math.exp(-4.2*dt);
    c.vx=clamp(c.vx,-max,max);
    if(bst&&dir)boosting=true;
    if(inp.jp){c.vy=-500;c.on=false;c.can2=true;c.j2=1.4}
  }else{
    if(dir)c.vx+=dir*620*dt*speedMul;
    if(inp.jp&&c.can2){c.can2=false;const d=dir||c.dir;c.vx=d*clamp(Math.abs(c.vx)+240,300,520);c.vy=Math.min(c.vy,-230);spark(S,c.x,c.y-10,8,"#fff",120,.35)}
    if(bst){
      boosting=true;
      if(inp.j){c.vy-=2300*dt}else c.vx+=c.dir*1500*dt*speedMul;
    }
    c.vx=clamp(c.vx,-620,620);
  }
  if(boosting){
    if(!(cfg.infBoost&&c.me))c.boost=Math.max(0,c.boost-(c.me?36:30)*dt);
    spark(S,c.x-c.dir*CW*.45,c.y-8,1,Math.random()<.5?"#ffb020":"#ff5a3c",90,.3);
  }else if(cfg.infBoost&&c.me)c.boost=100;
  c.flame=boosting;
  c.vy+=1250*dt;c.vy=clamp(c.vy,-760,900);
  c.x+=c.vx*dt;c.y+=c.vy*dt;
  if(c.x<CW/2){c.x=CW/2;c.vx=Math.max(0,c.vx)}
  if(c.x>W-CW/2){c.x=W-CW/2;c.vx=Math.min(0,c.vx)}
  if(c.y<=CEIL+CH){c.y=CEIL+CH;c.vy=Math.max(0,c.vy)}
  if(c.y>=FLOOR){c.y=FLOOR;if(!c.on&&c.vy>200)spark(S,c.x,c.y,4,"#ffffff88",90,.3);c.vy=0;c.on=true}
  else c.on=false;
  if(c.on)c.can2=false;
}
function pads(S,c,dt){
  S.pads.forEach(p=>{
    if(p.cd>0){p.cd-=dt;return}
    if(Math.abs(c.x-p.x)<34&&c.y>FLOOR-8&&c.boost<100){c.boost=Math.min(100,c.boost+45);p.cd=6;spark(S,p.x,FLOOR-4,10,"#ffe066",120,.5)}
  });
}
function aiInput(S,o,dt){
  const cfg=S.cfg,b=S.ball,ai=o.ai,inp={l:false,r:false,j:false,jp:false,b:false};
  ai.tm-=dt;ai.jt-=dt;
  if(ai.tm<=0){
    ai.tm=cfg.react*(.7+Math.random()*.6);
    const bx=b.x+b.vx*.22,err=(Math.random()-.5)*60*(1-cfg.d*.6);
    if(b.x>o.x-10)ai.tx=clamp(b.x-70,40,W-40)+err;
    else ai.tx=clamp(bx+80,40,W-40)+err;
    if(S.ot||b.x>W*.62&&b.vx>60)ai.tx=clamp(Math.max(ai.tx,W-110),40,W-40);
  }
  const dx=ai.tx-o.x;
  if(dx>14)inp.r=true;else if(dx<-14)inp.l=true;
  const near=Math.abs(b.x-o.x)<120,high=b.y<o.y-CH-14;
  if(near&&ai.jt<=0&&o.on&&(high||Math.random()<.03)&&Math.random()<cfg.jumpP){inp.jp=true;ai.jt=.8}
  if(!o.on&&near&&o.can2&&b.y<o.y-10&&Math.random()<.05)inp.jp=true;
  if(cfg.oppBoost&&Math.abs(dx)>180&&o.boost>25&&Math.random()<.9)inp.b=true;
  return inp;
}
function ballStep(S,dt,hit){
  const b=S.ball,cfg=S.cfg,r=b.r,gh=cfg.goalH;
  b.vy+=cfg.ballG*dt;
  const sp=Math.hypot(b.vx,b.vy);if(sp>900){b.vx*=900/sp;b.vy*=900/sp}
  b.vx*=Math.exp(-.05*dt);b.x+=b.vx*dt;b.y+=b.vy*dt;b.spin+=b.vx*dt/r;
  if(b.y>FLOOR-r){b.y=FLOOR-r;if(b.vy>60){b.vy=-b.vy*.72;hit("floor")}else b.vy=0;b.vx*=Math.exp(-.28*dt)}
  if(b.y<CEIL+r){b.y=CEIL+r;b.vy=Math.abs(b.vy)*.7}
  const postY=FLOOR-gh;
  [0,W].forEach(px=>{
    const dx=b.x-px,dy=b.y-postY,d=Math.hypot(dx,dy);
    if(d<r+5){const nx=dx/(d||1),ny=dy/(d||1),vn=b.vx*nx+b.vy*ny;b.x=px+nx*(r+5);b.y=postY+ny*(r+5);if(vn<0){b.vx-=1.8*vn*nx;b.vy-=1.8*vn*ny;hit("post")}}
  });
  if(b.y-r<postY){
    if(b.x<r){b.x=r;if(b.vx<0){b.vx=-b.vx*.8;hit("wall")}}
    if(b.x>W-r){b.x=W-r;if(b.vx>0){b.vx=-b.vx*.8;hit("wall")}}
  }
  if(b.x<-r*.6)return 1;
  if(b.x>W+r*.6)return 0;
  if(b.x<r&&b.y-r>=postY&&b.x<-r*.2)return 1;
  return -1;
}
function carBall(S,c,hit){
  const b=S.ball,r=b.r,l=c.x-CW/2,rt=c.x+CW/2,t=c.y-CH,bt=c.y;
  const px=clamp(b.x,l,rt),py=clamp(b.y,t,bt);
  let dx=b.x-px,dy=b.y-py,d=Math.hypot(dx,dy);
  if(d>=r)return;
  let nx,ny;
  if(d<.001){nx=b.x<c.x?-1:1;ny=-.3;const n=Math.hypot(nx,ny);nx/=n;ny/=n;d=0}else{nx=dx/d;ny=dy/d}
  b.x+=nx*(r-d);b.y+=ny*(r-d);
  const vn=(b.vx-c.vx)*nx+(b.vy-c.vy)*ny;
  if(vn<0){
    const k=(1+.82)*(c.flame?1.2:1);
    b.vx+=-vn*k*nx+c.vx*.18;b.vy+=-vn*k*ny+c.vy*.1;
    if(Math.abs(vn)>70){hit(c.me?"kick":"okick");spark(S,b.x,b.y,6,"#fff",120,.3)}
  }
}
function carCar(S){
  const a=S.car,o=S.opp;
  if(Math.abs(a.x-o.x)<CW&&Math.abs(a.y-o.y)<CH){
    const push=(CW-Math.abs(a.x-o.x))/2+.5,s=a.x<o.x?-1:1;
    a.x+=s*push;o.x-=s*push;
    const va=a.vx,vo=o.vx;a.vx=vo*.6+va*.1;o.vx=va*.6+vo*.1;
  }
}
function step(S,dt,inp,hit,onGoal){
  if(S.over)return;
  S.clock+=dt;
  if(S.bt>0)S.bt-=dt;
  S.shake=Math.max(0,S.shake-dt*3);
  S.parts.forEach(p=>{p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=260*dt});S.parts=S.parts.filter(p=>p.life>0);
  if(S.freeze>0){S.freeze-=dt;if(S.freeze<=0){S.banner="";}
    driveCar(S,S.car,{},dt,1,false);driveCar(S,S.opp,{},dt,1,false);return}
  if(S.cfg.time&&!S.ot){S.t-=dt;if(S.t<=0){S.t=0;if(S.score[0]===S.score[1]){S.ot=true;S.ota=0;S.banner="Overtime! Next goal wins";S.bt=2}else{S.over=true;return finish(S)}}}
  if(S.ot){S.ota+=dt;if(S.ota>45){S.over=true;return finish(S)}}
  const o=S.opp;
  driveCar(S,S.car,inp,dt,1,true);
  driveCar(S,o,aiInput(S,o,dt),dt,S.cfg.oppSpeed,S.cfg.oppBoost);
  if(S.cfg.boostPads){pads(S,S.car,dt);pads(S,o,dt)}
  carCar(S);
  const gx=ballStep(S,dt,hit);
  carBall(S,S.car,hit);carBall(S,o,hit);
  if(gx>=0){
    const who=gx===1?1:0;
    S.score[who]++;S.banner=who===0?"GOAL! 🎉":"Goal for the other team";S.bt=1.4;S.shake=reduced()?0:.6;
    spark(S,gx===1?30:W-30,FLOOR-60,26,who===0?"#ffe066":"#9ae6ff",260,.9);
    onGoal(who);
    if(S.cfg.goalsToWin&&S.score[who]>=S.cfg.goalsToWin||S.ot){S.over=true;S.freeze=0;return finish(S)}
    resetPlay(S);
  }
}
function finish(S){S.result=S.score[0]>S.score[1]?"win":S.score[0]<S.score[1]?"loss":"draw"}
/* ---------- drawing ---------- */
const STARS=Array.from({length:70},(_,i)=>[(i*97.3)%W,(i*53.7)%(FLOOR-20),.6+(i%5)*.35]);
function draw(ctx,S){
  const I=S.cfg.tier==="i",cfg=S.cfg,b=S.ball;
  ctx.save();
  if(S.shake>0){ctx.translate((Math.random()-.5)*8*S.shake,(Math.random()-.5)*8*S.shake)}
  const g=ctx.createLinearGradient(0,0,0,FLOOR);
  if(I){g.addColorStop(0,"#05071a");g.addColorStop(1,"#1b1450")}else{g.addColorStop(0,"#79d2ff");g.addColorStop(1,"#e4f7ff")}
  ctx.fillStyle=g;ctx.fillRect(-10,-10,W+20,H+20);
  if(I){ctx.fillStyle="#fff";STARS.forEach(([x,y,r])=>{ctx.globalAlpha=.4+.5*Math.abs(Math.sin(S.clock*.7+x));ctx.beginPath();ctx.arc(x,y,r,0,6.283);ctx.fill()});ctx.globalAlpha=1;
    const ng=ctx.createRadialGradient(W*.7,FLOOR*.4,10,W*.7,FLOOR*.4,260);ng.addColorStop(0,"rgba(140,90,255,.35)");ng.addColorStop(1,"rgba(140,90,255,0)");ctx.fillStyle=ng;ctx.fillRect(0,0,W,H)}
  else{ctx.fillStyle="#bfeaa8";ctx.beginPath();ctx.moveTo(0,FLOOR-60);ctx.quadraticCurveTo(200,FLOOR-130,400,FLOOR-70);ctx.quadraticCurveTo(600,FLOOR-20,W,FLOOR-90);ctx.lineTo(W,FLOOR);ctx.lineTo(0,FLOOR);ctx.fill();
    ctx.fillStyle="#fff";[[120,60],[430,40],[640,70]].forEach(([x,y])=>{ctx.beginPath();ctx.ellipse(x,y,46,16,0,0,6.283);ctx.ellipse(x+28,y-6,30,14,0,0,6.283);ctx.fill()})}
  ctx.fillStyle=I?"#0d1b3d":"#58c25a";ctx.fillRect(0,FLOOR,W,H-FLOOR);
  ctx.fillStyle=I?"#37e0ff":"#fff";ctx.globalAlpha=I?.9:.7;ctx.fillRect(0,FLOOR,W,3);ctx.globalAlpha=1;
  if(!I){ctx.strokeStyle="#ffffff88";ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(W/2,FLOOR);ctx.lineTo(W/2,H);ctx.stroke()}
  S.pads.forEach(p=>{ctx.fillStyle=p.cd>0?"#8884":(I?"#ffd34d":"#ffb020");ctx.fillRect(p.x-24,FLOOR+6,48,6)});
  [0,1].forEach(side=>{
    const gh=cfg.goalH,x0=side?W:0,s=side?-1:1;
    ctx.fillStyle=I?"rgba(120,80,255,.28)":"rgba(255,255,255,.22)";ctx.fillRect(side?W-50:0,FLOOR-gh,50,gh);
    ctx.strokeStyle=I?(side?"#ff7ad9":"#37e0ff"):(side?"#ff8a5c":"#2bb5a8");ctx.lineWidth=4;ctx.strokeRect(side?W-50:-4,FLOOR-gh,54,gh);
    ctx.lineWidth=1;ctx.strokeStyle="#ffffff66";for(let i=1;i<6;i++){const x=x0+s*i*8;ctx.beginPath();ctx.moveTo(x,FLOOR-gh);ctx.lineTo(x,FLOOR);ctx.stroke()}
    for(let j=1;j<6;j++){const y=FLOOR-gh+j*gh/6;ctx.beginPath();ctx.moveTo(x0,y);ctx.lineTo(x0+s*50,y);ctx.stroke()}
    ctx.fillStyle=ctx.strokeStyle=I?(side?"#ff7ad9":"#37e0ff"):(side?"#ff8a5c":"#2bb5a8");ctx.beginPath();ctx.arc(x0,FLOOR-gh,6,0,6.283);ctx.fill();
  });
  S.parts.forEach(p=>{ctx.globalAlpha=clamp(p.life/p.m,0,1);ctx.fillStyle=p.col;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,6.283);ctx.fill()});ctx.globalAlpha=1;
  [S.opp,S.car].forEach(c=>drawCar(ctx,S,c));
  ctx.save();ctx.translate(b.x,b.y);
  if(I){ctx.shadowColor="#9ae6ff";ctx.shadowBlur=18}
  ctx.fillStyle="#fff";ctx.beginPath();ctx.arc(0,0,b.r,0,6.283);ctx.fill();ctx.shadowBlur=0;
  ctx.rotate(b.spin);ctx.fillStyle="#2b2f4a";
  for(let i=0;i<5;i++){ctx.rotate(6.283/5);ctx.beginPath();ctx.arc(b.r*.58,0,b.r*.22,0,6.283);ctx.fill()}
  ctx.beginPath();ctx.arc(0,0,b.r*.24,0,6.283);ctx.fill();
  ctx.strokeStyle="#0003";ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,0,b.r,0,6.283);ctx.stroke();
  ctx.restore();
  ctx.restore();
  hud(ctx,S);
}
function drawCar(ctx,S,c){
  ctx.save();ctx.translate(c.x,c.y);
  if(c.dir<0)ctx.scale(-1,1);
  ctx.rotate(clamp(c.vy*.0005,-.3,.3));
  if(c.flame){ctx.fillStyle="#ffb020";ctx.beginPath();ctx.moveTo(-CW/2,-14);ctx.lineTo(-CW/2-26-Math.random()*12,-9);ctx.lineTo(-CW/2,-4);ctx.fill();ctx.fillStyle="#ff5a3c";ctx.beginPath();ctx.moveTo(-CW/2,-12);ctx.lineTo(-CW/2-14-Math.random()*8,-9);ctx.lineTo(-CW/2,-6);ctx.fill()}
  ctx.fillStyle=c.col;ctx.beginPath();ctx.roundRect?ctx.roundRect(-CW/2,-CH+4,CW,CH-8,8):ctx.rect(-CW/2,-CH+4,CW,CH-8);ctx.fill();
  ctx.fillStyle="#ffffff55";ctx.beginPath();ctx.roundRect?ctx.roundRect(-CW/2+6,-CH,CW*.5,14,7):ctx.rect(-CW/2+6,-CH,CW*.5,14);ctx.fill();
  ctx.fillStyle="#1c2540";ctx.beginPath();ctx.arc(-CW*.28,-2,7,0,6.283);ctx.arc(CW*.28,-2,7,0,6.283);ctx.fill();
  ctx.fillStyle="#cfd8ff";ctx.beginPath();ctx.arc(-CW*.28,-2,3,0,6.283);ctx.arc(CW*.28,-2,3,0,6.283);ctx.fill();
  ctx.restore();
  ctx.font="18px system-ui,sans-serif";ctx.textAlign="center";ctx.fillText(c.me?(S.avatar||"🐾"):"🤖",c.x,c.y-CH-4);
}
function hud(ctx,S){
  ctx.font="800 26px system-ui,sans-serif";ctx.textAlign="center";
  const I=S.cfg.tier==="i";
  ctx.fillStyle=I?"#0008":"#ffffffcc";ctx.beginPath();ctx.roundRect?ctx.roundRect(W/2-80,6,160,38,14):ctx.rect(W/2-80,6,160,38);ctx.fill();
  ctx.fillStyle=I?"#fff":"#25304f";ctx.fillText(S.score[0]+"  –  "+S.score[1],W/2,34);
  if(S.cfg.time){ctx.font="700 14px system-ui,sans-serif";ctx.fillStyle=I?"#cfe":"#3a4a78";ctx.fillText(S.ot?"Overtime":Math.ceil(S.t)+"s",W/2,58)}
  else if(S.cfg.goalsToWin){ctx.font="700 13px system-ui,sans-serif";ctx.fillStyle=I?"#cfe":"#3a4a78";ctx.fillText("First to "+S.cfg.goalsToWin,W/2,58)}
  if(!S.cfg.infBoost){ctx.fillStyle="#0003";ctx.fillRect(14,14,110,12);ctx.fillStyle=S.car.boost>20?"#ffb020":"#ff5a3c";ctx.fillRect(14,14,110*S.car.boost/100,12);ctx.font="700 11px system-ui,sans-serif";ctx.textAlign="left";ctx.fillStyle=I?"#fff":"#25304f";ctx.fillText("BOOST",16,40)}
  if(S.bt>0&&S.banner){ctx.font="800 44px system-ui,sans-serif";ctx.textAlign="center";ctx.globalAlpha=clamp(S.bt*1.5,0,1);ctx.fillStyle=I?"#9ae6ff":"#ff7a2f";ctx.strokeStyle="#fff";ctx.lineWidth=6;ctx.strokeText(S.banner,W/2,H/2-20);ctx.fillText(S.banner,W/2,H/2-20);ctx.globalAlpha=1}
}
/* ---------- the game screen ---------- */
function css(){
  if(document.getElementById("rb-css"))return;
  const s=document.createElement("style");s.id="rb-css";
  s.textContent=`.rb{max-width:820px;margin:0 auto;-webkit-user-select:none;user-select:none}
.rb canvas{width:100%;height:auto;aspect-ratio:2/1;display:block;border-radius:16px;touch-action:none;background:#79d2ff}
.rb-pad{display:flex;gap:8px;margin:10px 0;touch-action:none}
.rb-pad .b{flex:1 1 0;min-height:64px;border-radius:16px;border:2px solid #cbd5e1;background:#fff;font:inherit;font-weight:800;font-size:1.05rem;touch-action:none;-webkit-tap-highlight-color:transparent;cursor:pointer;color:#25304f}
.rb-pad .b.dn{background:#c4b5fd;border-color:#7c3aed;transform:scale(.97)}
.rb-pad .gap{flex:.25}
.rb-hint{font-size:.85rem;opacity:.75;margin:4px 2px}
.rb-over{display:flex;flex-direction:column;gap:8px;align-items:center;text-align:center;padding:14px}
body.tier-i .rb-pad .b{background:rgba(20,26,70,.8);border-color:#5b6bff;color:#e8ecff}body.tier-i .rb-pad .b.dn{background:#4b3fd8}`;
  document.head.appendChild(s);
}
function run(root,a){
  css();
  const p=prof(a),band=(()=>{try{return a.band()}catch(e){return "p"}})(),tier=p.tier==="i"?"i":"";
  const sk=a.SK("rocketball"),lvl=clamp(sk.lvl||1,1,10);
  const cfg=config(band,lvl,tier);
  let S=newMatch(cfg);S.avatar=p.avatar;
  let raf=0,last=0,started=false,alive=true,acc=0;
  root.innerHTML=`<div class="rb"><canvas id="rb-c" width="${W}" height="${H}" aria-label="Rocket Ball game. Drive left and right, jump, and boost to push the ball into the right-hand goal."></canvas>
  <div class="rb-pad" id="rb-pad"><button class="b" data-k="l" aria-label="Drive left">◀</button><button class="b" data-k="r" aria-label="Drive right">▶</button><span class="gap"></span><button class="b" data-k="j" aria-label="Jump. Tap again in the air to dash.">⤒ Jump</button>${cfg.infBoost?"":'<button class="b" data-k="b" aria-label="Boost">🔥 Boost</button>'}</div>
  <p class="rb-hint">Knock the ball into the <b>right-hand goal</b>. ${cfg.infBoost?"Your boost never runs out. ":"Grab the gold pads for boost. "}Tap Jump again in the air to dash.${cfg.infBoost?"":" Hold Jump and Boost in the air to fly."} Keys: arrows or A D, Space to jump, Shift to boost.</p>
  <div class="card rb-over" id="rb-start"><b style="font-size:1.2rem">🚀 Rocket Ball</b><span class="muted">${cfg.goalsToWin?"First to "+cfg.goalsToWin+" goals wins.":"Score the most goals before time runs out."}</span><button class="big teal" id="rb-go" type="button">Kick off!</button></div></div>`;
  const cv=root.querySelector("#rb-c"),ctx=cv.getContext("2d");
  const inp={l:false,r:false,j:false,b:false,jp:false};
  const setK=(k,v)=>{if(k==="j"&&v&&!inp.j)inp.jp=true;inp[k]=v};
  const down={};
  root.querySelectorAll("#rb-pad .b").forEach(b=>{
    const k=b.dataset.k;
    b.addEventListener("pointerdown",e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(x){}down[e.pointerId]=k;b.classList.add("dn");setK(k,true)});
    const up=e=>{if(down[e.pointerId]!==k)return;delete down[e.pointerId];b.classList.remove("dn");if(!Object.values(down).includes(k))setK(k,false)};
    b.addEventListener("pointerup",up);b.addEventListener("pointercancel",up);b.addEventListener("lostpointercapture",up);b.addEventListener("contextmenu",e=>e.preventDefault());
  });
  const KM={ArrowLeft:"l",a:"l",A:"l",ArrowRight:"r",d:"r",D:"r",ArrowUp:"j",w:"j",W:"j"," ":"j",Shift:"b",ArrowDown:"b",s:"b",S:"b"};
  const kd=e=>{const k=KM[e.key];if(!k||!root.isConnected)return;if(/INPUT|TEXTAREA|SELECT/.test((e.target||{}).tagName||""))return;e.preventDefault();if(!e.repeat||k!=="j")setK(k,true)};
  const ku=e=>{const k=KM[e.key];if(k)setK(k,false)};
  document.addEventListener("keydown",kd);document.addEventListener("keyup",ku);
  const sound=(kind)=>{try{const au=window.GTAudio;if(!au||!au.isOn())return;if(kind==="goal")au.seq([528,639,852],"bell",.09,.07);else if(kind==="kick"){const n=performance.now();if(n-(sound.t||0)>90){sound.t=n;au.play("marimba",300+Math.random()*80,null,.12,.06)}}}catch(e){}};
  const hit=k=>{if(k==="kick"||k==="okick"||k==="post")sound("kick")};
  const onGoal=who=>{sound("goal");try{if(window.GTLog)window.GTLog.add("rocket_goal",who===0?"you":"opponent")}catch(e){}};
  function end(){
    alive=false;cancelAnimationFrame(raf);
    const res=S.result,win=res==="win";
    try{sk.plays=(sk.plays||0)+1;if(win){sk.hi=(sk.hi||0)+1;if(band!=="s")sk.lvl=Math.min(10,lvl+1)}else if(res==="loss"&&band!=="s"&&lvl>1&&(sk.lo=(sk.lo||0)+1)%2===0)sk.lvl=lvl-1;
      const d=a.D();d.stars=(d.stars||0)+(win?2:1);a.save();if(win){try{a.confetti()}catch(e){}}}catch(e){}
    try{if(window.GTLog)window.GTLog.add("game_play","rocketball",{result:res,score:S.score.join("-")})}catch(e){}
    const box=document.createElement("div");box.className="card rb-over";
    box.innerHTML=`<b style="font-size:1.3rem">${win?"🏆 You win!":res==="draw"?"🤝 A draw!":"Good game!"}</b><span>Final score: ${S.score[0]} – ${S.score[1]}</span><span class="muted">${win?"+2 stars":"+1 star for playing"}${band!=="s"&&win&&lvl<10?" · the opponent gets a little faster":""}</span><button class="big teal" id="rb-again" type="button">Play again</button>`;
    root.querySelector(".rb").appendChild(box);
    box.querySelector("#rb-again").onclick=()=>run(root,a);
    cleanup(false);
  }
  function cleanup(all){if(all!==false){alive=false;cancelAnimationFrame(raf)}document.removeEventListener("keydown",kd);document.removeEventListener("keyup",ku)}
  function loop(ts){
    if(!alive)return;
    if(!root.isConnected){cleanup(true);return}
    raf=requestAnimationFrame(loop);
    if(!last)last=ts;let dt=Math.min(.05,(ts-last)/1000);last=ts;
    if(document.hidden||!started){draw(ctx,S);return}
    acc+=dt;
    while(acc>=1/120){
      step(S,1/120,inp,hit,onGoal);inp.jp=false;acc-=1/120;
      if(S.over){draw(ctx,S);end();return}
    }
    draw(ctx,S);
  }
  const go=root.querySelector("#rb-go");
  go.onclick=()=>{started=true;root.querySelector("#rb-start").remove();try{const au=window.GTAudio;if(au&&au.ctx){const c=au.ctx();if(c&&c.state==="suspended")c.resume()}}catch(e){}};
  raf=requestAnimationFrame(loop);
}
window.GTGames=window.GTGames||[];
{const G={id:"rocketball",emoji:"🚀",title:"Rocket Ball",skill:"Fast thinking and aiming",run};const i=window.GTGames.findIndex(x=>x.id===G.id);if(i>=0)window.GTGames[i]=G;else window.GTGames.push(G)}
window.GTRocket={_t:{config,newMatch,step,resetPlay,aiInput,W,H,FLOOR,CW,CH}};
})();
