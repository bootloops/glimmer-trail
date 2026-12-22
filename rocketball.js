/* Glimmer Trail: Rocket Ball. A side-on car soccer game: drive your little car, jump, dash and boost to knock the big ball into the far goal.
   - Shown in the Play tab's game list for every age group and for Interstellar+ (which gets a neon deep-space arena).
   - Seedlings: a big light ball, wide goals, a slow friendly opponent, and a boost that never runs out (first to 3 goals).
     Sprouts: a medium opponent, a 90 second match. Explorers and Interstellar+: a faster opponent that learns as you win (levels 1 to 10), boost pads, overtime.
   - Controls: a thumbstick (slide left or right; the further you slide the faster you drive), a Jump button (press again in the air for a dash) and a Boost button
     with a ring that shows how much boost is left. Keys: arrows or A and D, Space to jump, Shift to boost, P to pause, F for full screen.
   - Full screen: the scene fills the whole screen (the real full-screen mode where the browser allows it, a full-window layer where it does not), with the controls laid over it.
     The kick-off, pause and result windows sit on top of the scene, not below it. A 3, 2, 1 countdown starts every match.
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
  const S={cfg,t:cfg.time,score:[0,0],over:false,freeze:1.2,banner:"",bt:0,ot:false,pads:[],parts:[],shake:0,msgs:[],touch:{},k:{},clock:0,lastHit:0,
    car:{x:W*.22,y:FLOOR,vx:0,vy:0,on:true,dir:1,boost:cfg.infBoost?100:55,j2:0,can2:false,jh:false,col:"#22c3b5",me:true},
    opp:{x:W*.78,y:FLOOR,vx:0,vy:0,on:true,dir:-1,boost:55,j2:0,can2:false,jh:false,col:"#fb923c",me:false,ai:{tx:W*.7,tm:0,jt:0,bt:0}},
    ball:{x:W/2,y:FLOOR-120,vx:0,vy:0,r:cfg.ballR,spin:0},trail:[],cd:0};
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
  const cfg=S.cfg,ax=(inp.ax!=null&&Math.abs(inp.ax)>0)?inp.ax:((inp.r?1:0)-(inp.l?1:0)),mag=Math.min(1,Math.abs(ax)),dir=mag>.15?(ax>0?1:-1):0,ak=inp.ax!=null&&Math.abs(inp.ax)>0?.55+.45*mag:1;
  if(dir)c.dir=dir;
  const bst=allowBoost&&inp.b&&(c.boost>0||cfg.infBoost&&c.me);
  let boosting=false;
  if(c.on){
    const max=(bst?560:330)*speedMul*ak,acc=(bst?1900:1500)*speedMul*ak;
    if(dir)c.vx+=dir*acc*dt;else c.vx*=Math.exp(-4.2*dt);
    c.vx=clamp(c.vx,-max,max);
    if(bst&&dir)boosting=true;
    if(inp.jp){c.vy=-500;c.on=false;c.can2=true;c.j2=1.4}
  }else{
    if(dir)c.vx+=dir*620*dt*speedMul*ak;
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
  if(S.freeze>0){S.freeze-=dt;if(S.cd>0){S.cd-=dt;if(S.cd<=0){S.cd=0;S.banner="GO!";S.bt=.8}}else if(S.freeze<=0){S.banner="";}
    driveCar(S,S.car,{},dt,1,false);driveCar(S,S.opp,{},dt,1,false);return}
  if(S.cfg.time&&!S.ot){S.t-=dt;if(S.t<=0){S.t=0;if(S.score[0]===S.score[1]){S.ot=true;S.ota=0;S.banner="Overtime! Next goal wins";S.bt=2}else{S.over=true;return finish(S)}}}
  if(S.ot){S.ota+=dt;if(S.ota>45){S.over=true;return finish(S)}}
  const o=S.opp;
  driveCar(S,S.car,inp,dt,1,true);
  driveCar(S,o,aiInput(S,o,dt),dt,S.cfg.oppSpeed,S.cfg.oppBoost);
  if(S.cfg.boostPads){pads(S,S.car,dt);pads(S,o,dt)}
  carCar(S);
  const gx=ballStep(S,dt,hit);
  S.trail.forEach(t=>t.l-=dt);S.trail=S.trail.filter(t=>t.l>0);if(!reduced()&&Math.hypot(S.ball.vx,S.ball.vy)>430){S.trail.push({x:S.ball.x,y:S.ball.y,l:.22});if(S.trail.length>16)S.trail.shift()}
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
  [S.car,S.opp].forEach(c=>{const h=clamp((FLOOR-c.y)/160,0,1);ctx.globalAlpha=.28*(1-h*.7);ctx.fillStyle="#000";ctx.beginPath();ctx.ellipse(c.x,FLOOR+4,CW*.5*(1-h*.4),4,0,0,6.283);ctx.fill()});
  {const h=clamp((FLOOR-b.y)/220,0,1);ctx.globalAlpha=.26*(1-h*.7);ctx.fillStyle="#000";ctx.beginPath();ctx.ellipse(b.x,FLOOR+4,b.r*(1-h*.4),4,0,0,6.283);ctx.fill();ctx.globalAlpha=1}
  S.trail.forEach(t=>{ctx.globalAlpha=clamp(t.l/.22,0,1)*.28;ctx.fillStyle=I?"#9ae6ff":"#fff";ctx.beginPath();ctx.arc(t.x,t.y,b.r*.8*clamp(t.l/.22,.3,1),0,6.283);ctx.fill()});ctx.globalAlpha=1;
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
  if(S.cd>0){const n=Math.ceil(S.cd),f=S.cd-Math.floor(S.cd);ctx.save();ctx.textAlign="center";ctx.font="900 "+Math.round(96+f*30)+"px system-ui,sans-serif";ctx.globalAlpha=.35+f*.65;ctx.fillStyle=I?"#9ae6ff":"#ff7a2f";ctx.strokeStyle="#fff";ctx.lineWidth=8;ctx.strokeText(String(n),W/2,H/2+20);ctx.fillText(String(n),W/2,H/2+20);ctx.restore()}
}
/* ---------- the game screen ---------- */
function css(){
  if(document.getElementById("rb-css"))return;
  const s=document.createElement("style");s.id="rb-css";
  s.textContent=`
.rb{position:relative;max-width:860px;margin:0 auto;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;touch-action:none;--cs:clamp(104px,30vmin,150px);--bs:clamp(70px,21vmin,98px)}
.rb-view{position:relative;width:100%;border-radius:18px;overflow:hidden;background:#79d2ff;box-shadow:0 6px 24px rgba(20,30,80,.25)}
.rb-view canvas{display:block;width:100%;height:auto;aspect-ratio:2/1;touch-action:none}
.rb-top{position:absolute;top:8px;left:8px;right:8px;display:flex;justify-content:space-between;pointer-events:none;z-index:2}
.rb-ib{pointer-events:auto;width:44px;height:44px;border-radius:50%;border:1.5px solid rgba(255,255,255,.7);background:rgba(20,28,70,.55);color:#fff;font-size:1.15rem;line-height:1;cursor:pointer;padding:0;backdrop-filter:blur(4px);-webkit-tap-highlight-color:transparent}
.rb-ib:active{background:rgba(90,100,255,.8)}
.rb-ov{position:absolute;inset:0;z-index:3;display:flex;align-items:center;justify-content:center;background:rgba(6,10,34,.55);backdrop-filter:blur(2px);padding:8px;box-sizing:border-box}
.rb-card{display:flex;flex-direction:column;gap:8px;align-items:center;text-align:center;max-width:min(94%,440px);max-height:100%;overflow:auto;padding:14px 18px;border-radius:20px;background:rgba(255,255,255,.96);color:#25304f;box-shadow:0 10px 36px rgba(0,0,0,.35)}
.rb-card b.t{font-size:1.25rem}.rb-card .sub{font-size:.9rem;opacity:.85;line-height:1.35}
.rb-card button{font:inherit;font-weight:800;border-radius:16px;border:0;min-height:50px;padding:0 22px;cursor:pointer;width:100%}
.rb-card .go{background:linear-gradient(135deg,#22c3b5,#4f7cff);color:#fff;font-size:1.1rem;min-height:56px}
.rb-card .ghost2{background:#eef0ff;color:#25304f}
.rb-legend{display:flex;gap:10px;font-size:.78rem;opacity:.8;flex-wrap:wrap;justify-content:center}
.rb-deck{display:flex;justify-content:space-between;align-items:flex-end;gap:12px;padding:12px 6px 6px;touch-action:none}
.rb-deck.rb-hide{display:none}
.rb-stick{position:relative;width:var(--cs);height:var(--cs);flex:0 0 auto;touch-action:none;-webkit-tap-highlight-color:transparent}
.rb-base{position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle at 50% 40%,rgba(255,255,255,.55),rgba(120,140,255,.28));border:3px solid rgba(90,100,200,.55);box-shadow:inset 0 0 18px rgba(60,70,160,.25)}
.rb-stick:before,.rb-stick:after{content:"◀";position:absolute;top:50%;left:10%;transform:translateY(-50%);font-size:calc(var(--cs)*.14);color:rgba(60,70,150,.6);z-index:1}
.rb-stick:after{content:"▶";left:auto;right:10%}
.rb-knob{position:absolute;left:50%;top:50%;width:calc(var(--cs)*.44);height:calc(var(--cs)*.44);margin:calc(var(--cs)*-.22) 0 0 calc(var(--cs)*-.22);border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,#8aa0ff 70%);border:3px solid #5b6bff;box-shadow:0 4px 12px rgba(30,40,120,.45);z-index:2;will-change:transform}
.rb-stick.dn .rb-base{border-color:#4f7cff;background:radial-gradient(circle at 50% 40%,rgba(255,255,255,.7),rgba(100,130,255,.4))}
.rb-btns{display:flex;align-items:flex-end;gap:14px;flex:0 0 auto}
.rb-btn{position:relative;width:var(--bs);height:var(--bs);border-radius:50%;border:3px solid #fff;font:inherit;color:#fff;font-weight:800;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0;cursor:pointer;padding:0;touch-action:none;-webkit-tap-highlight-color:transparent;box-shadow:0 5px 14px rgba(20,30,80,.4);transition:transform .06s}
.rb-btn span{font-size:calc(var(--bs)*.4);line-height:1}.rb-btn small{font-size:calc(var(--bs)*.16);letter-spacing:.04em;text-transform:uppercase}
.rb-btn.jump{background:linear-gradient(160deg,#35d6c4,#128f96)}
.rb-btn.boost{background:linear-gradient(160deg,#ffb23d,#f0562c);margin-bottom:calc(var(--bs)*.42)}
.rb-btn.boost:after{content:"";position:absolute;inset:-9px;border-radius:50%;background:conic-gradient(#ffe066 calc(var(--bp,100)*1%),rgba(0,0,0,.18) 0);-webkit-mask:radial-gradient(circle,transparent calc(50% - 1px),#000 calc(50% + 0px));mask:radial-gradient(circle,transparent calc(50% - 1px),#000 calc(50% + 0px));z-index:-1}
.rb-btn.dn{transform:scale(.92);filter:brightness(1.15)}
.rb-hint{font-size:.85rem;opacity:.75;margin:6px 2px}
body.rb-fs-on{overflow:hidden !important}
.rb.fs{position:fixed;inset:0;z-index:2147483000;max-width:none;margin:0;background:#05061a;display:flex;align-items:center;justify-content:center}
.rb.fs .rb-view{width:min(100vw,200vh);width:min(100vw,200dvh);height:auto;border-radius:0;box-shadow:none}
.rb.fs .rb-hint{display:none}
.rb.fs .rb-deck{position:absolute;inset:0;padding:0;pointer-events:none;display:block}
.rb.fs .rb-deck.rb-hide{display:block}
.rb.fs .rb-stick{position:absolute;left:max(16px,env(safe-area-inset-left));bottom:max(16px,env(safe-area-inset-bottom));pointer-events:auto;opacity:.92}
.rb.fs .rb-btns{position:absolute;right:max(16px,env(safe-area-inset-right));bottom:max(16px,env(safe-area-inset-bottom));pointer-events:auto;opacity:.95}
.rb.fs .rb-top{top:max(8px,env(safe-area-inset-top));left:max(8px,env(safe-area-inset-left));right:max(8px,env(safe-area-inset-right))}
@media (orientation:landscape) and (max-height:520px){.rb.fs .rb-base{opacity:.8}.rb.fs .rb-stick{opacity:.8}.rb.fs .rb-btn{opacity:.88}}
.rb.rb-i .rb-view{background:#0b0f33;box-shadow:0 0 0 1px rgba(120,130,255,.4),0 8px 30px rgba(60,40,200,.35)}
.rb.rb-i .rb-card{background:rgba(14,18,56,.96);color:#eceeff;border:1px solid rgba(139,123,255,.5)}.rb.rb-i .rb-card .ghost2{background:rgba(255,255,255,.1);color:#eceeff}
.rb.rb-i .rb-base{background:radial-gradient(circle at 50% 40%,rgba(140,150,255,.35),rgba(40,50,160,.3));border-color:rgba(139,123,255,.8)}
.rb.rb-i .rb-stick:before,.rb.rb-i .rb-stick:after{color:rgba(200,210,255,.7)}
@media (prefers-reduced-motion:reduce){.rb-btn{transition:none}}
@media (max-width:560px){.rb:not(.fs) .rb-card{padding:10px 12px;gap:6px}.rb:not(.fs) .rb-card .sub,.rb:not(.fs) .rb-legend{display:none}.rb:not(.fs) .rb-card button{min-height:44px}.rb:not(.fs) .rb-card .go{min-height:48px}.rb:not(.fs) .rb-card b.t{font-size:1.1rem}}`;
  document.head.appendChild(s);
}
function run(root,a,opt){
  css();
  root.dataset.nostage="1";root.style.zoom="";root.style.width="";
  const p=prof(a),band=(()=>{try{return a.band()}catch(e){return "p"}})(),tier=p.tier==="i"?"i":"";
  const sk=a.SK("rocketball"),lvl=clamp(sk.lvl||1,1,10);
  const cfg=config(band,lvl,tier);
  let S=newMatch(cfg);S.avatar=p.avatar;
  let raf=0,last=0,started=false,alive=true,acc=0,paused=false,fs=false,over=false;
  const touch=(window.matchMedia&&window.matchMedia("(pointer:coarse)").matches)||(navigator.maxTouchPoints>0)||window.innerWidth<900;
  const $=s=>root.querySelector(s);
  const goal=cfg.goalsToWin?"First to "+cfg.goalsToWin+" goals wins.":"Score the most goals before time runs out.";
  const startHTML=()=>`<div class="rb-card"><b class="t">🚀 Rocket Ball</b><span class="sub">Knock the ball into the <b>right-hand goal</b>. ${goal}${cfg.infBoost?" Your boost never runs out.":" Grab the gold pads for boost."}</span>
    <div class="rb-legend"><span>🕹️ stick: drive</span><span>⤒ jump (tap again in the air to dash)</span>${cfg.infBoost?"":"<span>🔥 boost (hold both in the air to fly)</span>"}</div>
    <button type="button" class="go" id="rb-go">Kick off!${touch?" ⛶":""}</button>
    <button type="button" class="ghost2" id="rb-here">${touch?"Play in the page":"⛶ Full screen"}</button></div>`;
  root.innerHTML=`<div class="rb ${tier==="i"?"rb-i":""}" id="rb"><div class="rb-view" id="rb-view"><canvas id="rb-c" width="${W}" height="${H}" aria-label="Rocket Ball game. Drive left and right, jump, and boost to push the ball into the right-hand goal."></canvas>
   <div class="rb-top"><button class="rb-ib" id="rb-pause" type="button" aria-label="Pause">⏸</button><button class="rb-ib" id="rb-fs" type="button" aria-label="Full screen">⛶</button></div>
   <div class="rb-ov" id="rb-ov" role="dialog" aria-label="Rocket Ball">${startHTML()}</div></div>
  <div class="rb-deck ${touch?"":"rb-hide"}" id="rb-deck"><div class="rb-stick" id="rb-stick" role="application" aria-label="Thumbstick: slide left or right to drive"><div class="rb-base"></div><div class="rb-knob" id="rb-knob"></div></div>
   <div class="rb-btns">${cfg.infBoost?"":'<button class="rb-btn boost" data-k="b" type="button" aria-label="Boost"><span>🔥</span><small>Boost</small></button>'}<button class="rb-btn jump" data-k="j" type="button" aria-label="Jump. Tap again in the air to dash."><span>⤒</span><small>Jump</small></button></div></div>
  <p class="rb-hint">Knock the ball into the <b>right-hand goal</b>. ${cfg.infBoost?"Your boost never runs out. ":"Grab the gold pads for boost. "}Tap Jump again in the air to dash.${cfg.infBoost?"":" Hold Jump and Boost in the air to fly."} Keys: arrows or A D, Space to jump, Shift to boost, P to pause, F for full screen.</p></div>`;
  const stage=$("#rb"),view=$("#rb-view"),cv=$("#rb-c"),ctx=cv.getContext("2d"),ov=$("#rb-ov");
  const inp={l:false,r:false,j:false,b:false,jp:false,ax:null};
  const setK=(k,v)=>{if(k==="j"&&v&&!inp.j)inp.jp=true;inp[k]=v};
  const buzz=()=>{try{if(navigator.vibrate&&!reduced())navigator.vibrate(7)}catch(e){}};
  /* sharp drawing at any size */
  let sc=1;
  const fit=()=>{const dpr=Math.min(2,window.devicePixelRatio||1),css=cv.clientWidth||W,t=clamp(Math.round(css*dpr),W,1760);if(cv.width!==t){cv.width=t;cv.height=Math.round(t/2)}sc=cv.width/W};
  let ro=null;if(window.ResizeObserver){ro=new ResizeObserver(fit);ro.observe(cv)}
  window.addEventListener("resize",fit);fit();
  /* thumbstick */
  const stick=$("#rb-stick"),knob=$("#rb-knob");let sid=null;
  const sMove=e=>{const r=stick.getBoundingClientRect(),R=r.width*.34;let dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2);const m=Math.hypot(dx,dy);if(m>R){dx=dx/m*R;dy=dy/m*R}
    knob.style.transform="translate("+dx.toFixed(1)+"px,"+(dy*.35).toFixed(1)+"px)";const v=dx/R;inp.ax=Math.abs(v)<.16?0:v};
  stick.addEventListener("pointerdown",e=>{e.preventDefault();if(sid!==null)return;sid=e.pointerId;try{stick.setPointerCapture(sid)}catch(x){}stick.classList.add("dn");sMove(e)});
  stick.addEventListener("pointermove",e=>{if(e.pointerId===sid)sMove(e)});
  const sRel=e=>{if(e.pointerId!==sid)return;sid=null;inp.ax=null;knob.style.transform="";stick.classList.remove("dn")};
  ["pointerup","pointercancel","lostpointercapture"].forEach(t=>stick.addEventListener(t,sRel));stick.addEventListener("contextmenu",e=>e.preventDefault());
  /* jump and boost */
  const down={};
  root.querySelectorAll(".rb-btn").forEach(b=>{
    const k=b.dataset.k;
    b.addEventListener("pointerdown",e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch(x){}down[e.pointerId]=k;b.classList.add("dn");setK(k,true);buzz()});
    const up=e=>{if(down[e.pointerId]!==k)return;delete down[e.pointerId];b.classList.remove("dn");if(!Object.values(down).includes(k))setK(k,false)};
    ["pointerup","pointercancel","lostpointercapture"].forEach(t=>b.addEventListener(t,up));b.addEventListener("contextmenu",e=>e.preventDefault());
  });
  const releaseAll=()=>{inp.l=inp.r=inp.j=inp.b=false;inp.ax=null;knob.style.transform="";stick.classList.remove("dn");sid=null;Object.keys(down).forEach(k=>delete down[k]);root.querySelectorAll(".rb-btn").forEach(b=>b.classList.remove("dn"))};
  /* full screen (the real thing where the browser allows it, a fixed full-window layer where it does not) */
  const setFS=on=>{
    if(on===fs)return;fs=on;stage.classList.toggle("fs",on);document.body.classList.toggle("rb-fs-on",on);
    const fsb=$("#rb-fs");if(fsb)fsb.setAttribute("aria-label",on?"Leave full screen":"Full screen");
    try{
      if(on){const f=stage.requestFullscreen||stage.webkitRequestFullscreen;if(f){const r=f.call(stage);if(r&&r.catch)r.catch(()=>{})}
        if(screen.orientation&&screen.orientation.lock){const r=screen.orientation.lock("landscape");if(r&&r.catch)r.catch(()=>{})}}
      else{const el=document.fullscreenElement||document.webkitFullscreenElement;if(el){const f=document.exitFullscreen||document.webkitExitFullscreen;if(f){const r=f.call(document);if(r&&r.catch)r.catch(()=>{})}}
        if(screen.orientation&&screen.orientation.unlock)screen.orientation.unlock()}
    }catch(e){}
    setTimeout(fit,60);
  };
  const onFsChange=()=>{const el=document.fullscreenElement||document.webkitFullscreenElement;if(fs&&!el&&stage.dataset.realfs==="1"){stage.dataset.realfs="";fs=false;stage.classList.remove("fs");document.body.classList.remove("rb-fs-on");if(started&&!over)pause(true);setTimeout(fit,60)}else if(el===stage)stage.dataset.realfs="1"};
  document.addEventListener("fullscreenchange",onFsChange);document.addEventListener("webkitfullscreenchange",onFsChange);
  $("#rb-fs").onclick=()=>setFS(!fs);
  /* pause */
  function pause(on){
    if(over||!started)return;paused=on;releaseAll();
    if(on){ov.hidden=false;ov.style.display="flex";ov.innerHTML=`<div class="rb-card"><b class="t">⏸ Paused</b><button type="button" class="go" id="rb-res">Resume</button><button type="button" class="ghost2" id="rb-rst">Restart the match</button><button type="button" class="ghost2" id="rb-quit">Back to the games</button></div>`;
      $("#rb-res").onclick=()=>pause(false);$("#rb-rst").onclick=()=>{const w=fs;cleanup(true,true);run(root,a,{auto:true,fs:w})};$("#rb-quit").onclick=()=>{setFS(false);cleanup(true);try{a.go("play")}catch(e){}}}
    else{ov.innerHTML="";ov.style.display="none";last=0}
  }
  $("#rb-pause").onclick=()=>{if(started&&!over)pause(!paused)};
  /* keys */
  const KM={ArrowLeft:"l",a:"l",A:"l",ArrowRight:"r",d:"r",D:"r",ArrowUp:"j",w:"j",W:"j"," ":"j",Shift:"b",ArrowDown:"b",s:"b",S:"b"};
  const kd=e=>{if(!root.isConnected)return;if(/INPUT|TEXTAREA|SELECT/.test((e.target||{}).tagName||""))return;
    if(e.key==="p"||e.key==="P"){e.preventDefault();if(started&&!over)pause(!paused);return}
    if(e.key==="f"||e.key==="F"){e.preventDefault();setFS(!fs);return}
    const k=KM[e.key];if(!k)return;e.preventDefault();if(!e.repeat||k!=="j")setK(k,true)};
  const ku=e=>{const k=KM[e.key];if(k)setK(k,false)};
  document.addEventListener("keydown",kd);document.addEventListener("keyup",ku);
  /* sound and rewards (unchanged) */
  const sound=(kind)=>{try{const au=window.GTAudio;if(!au||!au.isOn())return;if(kind==="goal")au.seq([528,639,852],"bell",.09,.07);else if(kind==="kick"){const n=performance.now();if(n-(sound.t||0)>90){sound.t=n;au.play("marimba",300+Math.random()*80,null,.12,.06)}}}catch(e){}};
  const hit=k=>{if(k==="kick"||k==="okick"||k==="post")sound("kick")};
  const onGoal=who=>{sound("goal");try{if(window.GTLog)window.GTLog.add("rocket_goal",who===0?"you":"opponent")}catch(e){}};
  function end(){
    over=true;alive=false;cancelAnimationFrame(raf);releaseAll();
    const res=S.result,win=res==="win";
    try{sk.plays=(sk.plays||0)+1;if(win){sk.hi=(sk.hi||0)+1;if(band!=="s")sk.lvl=Math.min(10,lvl+1)}else if(res==="loss"&&band!=="s"&&lvl>1&&(sk.lo=(sk.lo||0)+1)%2===0)sk.lvl=lvl-1;
      const d=a.D();d.stars=(d.stars||0)+(win?2:1);a.save();if(win){try{a.confetti()}catch(e){}}}catch(e){}
    try{if(window.GTLog)window.GTLog.add("game_play","rocketball",{result:res,score:S.score.join("-")})}catch(e){}
    ov.style.display="flex";
    ov.innerHTML=`<div class="rb-card"><b class="t">${win?"🏆 You win!":res==="draw"?"🤝 A draw!":"Good game!"}</b><span class="sub" style="font-size:1.1rem">Final score: <b>${S.score[0]} – ${S.score[1]}</b></span><span class="sub">${win?"+2 stars":"+1 star for playing"}${band!=="s"&&win&&lvl<10?" · the opponent gets a little faster":""}</span><button type="button" class="go" id="rb-again">Play again</button><button type="button" class="ghost2" id="rb-quit">Back to the games</button></div>`;
    $("#rb-again").onclick=()=>{const w=fs;cleanup(true,true);run(root,a,{auto:true,fs:w})};
    $("#rb-quit").onclick=()=>{setFS(false);cleanup(true);try{a.go("play")}catch(e){}};
    cleanup(false);
  }
  function cleanup(all,keep){
    if(all!==false){alive=false;cancelAnimationFrame(raf)}
    document.removeEventListener("keydown",kd);document.removeEventListener("keyup",ku);
    if(all!==false){document.removeEventListener("fullscreenchange",onFsChange);document.removeEventListener("webkitfullscreenchange",onFsChange);window.removeEventListener("resize",fit);if(ro)ro.disconnect();if(fs){fs=false;document.body.classList.remove("rb-fs-on");if(!keep)try{const el=document.fullscreenElement||document.webkitFullscreenElement;if(el)(document.exitFullscreen||document.webkitExitFullscreen).call(document);if(screen.orientation&&screen.orientation.unlock)screen.orientation.unlock()}catch(e){}}}
  }
  function loop(ts){
    if(!alive)return;
    if(!root.isConnected){cleanup(true);return}
    raf=requestAnimationFrame(loop);
    if(!last)last=ts;let dt=Math.min(.05,(ts-last)/1000);last=ts;
    const bb=root.querySelector(".rb-btn.boost");if(bb)bb.style.setProperty("--bp",String(Math.round(S.car.boost)));
    ctx.setTransform(sc,0,0,sc,0,0);
    if(document.hidden||!started||paused){draw(ctx,S);return}
    acc+=dt;
    while(acc>=1/120){
      step(S,1/120,inp,hit,onGoal);inp.jp=false;acc-=1/120;
      if(S.over){draw(ctx,S);end();return}
    }
    draw(ctx,S);
  }
  const begin=full=>{
    started=true;S.freeze=3;S.cd=3;S.banner="";ov.innerHTML="";ov.style.display="none";
    try{const au=window.GTAudio;if(au&&au.ctx){const c=au.ctx();if(c&&c.state==="suspended")c.resume()}}catch(e){}
    if(full)setFS(true);
  };
  $("#rb-go").onclick=()=>begin(touch);
  $("#rb-here").onclick=()=>{if(touch)begin(false);else begin(true)};
  window.GTRocket=window.GTRocket||{};window.GTRocket._live=()=>({S,inp,get fs(){return fs},get paused(){return paused},get started(){return started}});
  raf=requestAnimationFrame(loop);
  if(opt&&opt.auto)begin(!!opt.fs);
}
window.GTGames=window.GTGames||[];
{const G={id:"rocketball",emoji:"🚀",title:"Rocket Ball",skill:"Fast thinking and aiming",run};const i=window.GTGames.findIndex(x=>x.id===G.id);if(i>=0)window.GTGames[i]=G;else window.GTGames.push(G)}
window.GTRocket={_t:{config,newMatch,step,resetPlay,aiInput,W,H,FLOOR,CW,CH}};
})();
