/* Glimmer Trail: Game Night 2. Pong and Air Hockey to play with your pet buddy.
   - Pong with Buddy: drag your paddle left and right. Play against Buddy (first to 3 or 5 points), or play Rally together: you and Buddy keep the ball going and count the bounces up to a goal.
   - Air Hockey with Buddy: drag your mallet around your half and shoot the puck into Buddy's goal. First to 3 or 5 goals.
   - Buddy's speed, reactions and aim follow its level (1 to 5), which follows how you do: two strong results in a row make Buddy a little harder, two tough ones a little gentler.
   - Gentle by design: no clocks, a calm 3-2-1 before every serve, a pause button, and the game pauses by itself if you switch away. Buddy cheers and says good game. Rally never has a loser.
   - Buddy plays from simple rules on this device. No AI model. Each finished game gives +1 star.
   - Uses the shared Buddy kit from gamenight.js (so that file must be loaded first). Nothing here is saved except the usual per-game level and stars. Loaded after gamenight.js. */
(function(){
"use strict";
const kit=window.GTNight&&window.GTNight.kit;
if(!kit)return;
const {$,$$,esc,rand,pick,reduced,later,stopAll,tone,who,petHTML,mood,say,finishGame,PERF,resultCard,introCard,LINES}=kit;
const W=300,H=460,TAU=Math.PI*2;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const lv=n=>Math.max(1,Math.min(5,(n|0)||1));
Object.assign(LINES,{
 goalYou:["Goal! Great shot, {n}!","Wow, you scored!","What a shot!"],
 goalPet:["I got one! Good game so far!","Goal for me! Next one's yours?","Ooh, that one got past you. Try again!"],
 pointYou:["Point for you! Nice one!","You got me!","Great hit, {n}!"],
 pointPet:["Point for me! Ready again?","I got that one! Your serve next?","Whoosh! That one went past."],
 miss:["Oops! Let's start the rally again.","Whoops, it got away. Ready?","No problem! Again!"],
 ready:["Ready? Here we go!","Get ready!","3, 2, 1…"],
 rallyWin:["We did it! What a rally, {n}!","Team Buddy and {n} did it!"],
 pauseL:["Taking a break! Tap Play when you're ready."]
});

/* ---------- levels and tuning ---------- */
const PONG={s:{pw:84,v0:150,vmax:240,win:3,rally:5},p:{pw:68,v0:190,vmax:320,win:5,rally:8},e:{pw:58,v0:220,vmax:380,win:5,rally:10}};
const PAI={v:[100,140,190,250,320],react:[.5,.4,.3,.22,.15],err:[.85,.6,.4,.22,.08]};
const HOCKEY={s:{win:3,goalW:130,mr:26},p:{win:3,goalW:110,mr:23},e:{win:5,goalW:100,mr:21}};
/* lapse: how often Buddy looks the wrong way while defending (so goals can be scored at every level) */
const HAI={v:[120,165,215,275,345],react:[.5,.38,.28,.2,.13],err:[80,56,36,20,8],pred:[0,0,1,1,1],lapse:[.3,.24,.2,.15,.1]};
const refl=(x,r)=>{const w=W-2*r;let u=((x-r)%(2*w)+2*w)%(2*w);return r+(u>w?2*w-u:u)};
const ev=(s,k,x)=>s.events.push({k,x});

/* ---------- Pong core ---------- */
function makePong(o){
  const cfg=PONG[o.band]||PONG.p,L=lv(o.L);
  const target=o.mode==="rally"?cfg.rally+3*(L-1):0;
  const s={kind:"pong",mode:o.mode,cfg,Lv:o.Lv||{top:L,bottom:L},aiSides:o.aiSides||["top"],target,
    ball:{x:W/2,y:H/2,vx:0,vy:0,r:7},pad:{top:{x:W/2,y:30,w:cfg.pw,h:10},bottom:{x:W/2,y:H-30,w:cfg.pw,h:10}},
    score:{you:0,pet:0},streak:0,best:0,misses:0,hits:0,state:"serve",serveT:2.2,serveDir:1,t:0,winner:null,events:[],ai:{},paused:false};
  return s;
}
function pongAI(s,side,dt){
  const p=s.pad[side],b=s.ball,L=lv(s.Lv[side]),rally=s.mode==="rally"&&side==="top";
  const st=s.ai[side]||(s.ai[side]={t:0,tx:W/2});
  st.t-=dt;
  if(st.t<=0){
    st.t=PAI.react[L-1];
    const toward=side==="top"?b.vy<0:b.vy>0;
    let tx=W/2;
    if(toward&&s.state==="play"){
      tx=b.x;
      if(L>=3||rally){const dy=Math.abs(p.y-b.y),t=dy/Math.max(20,Math.abs(b.vy));tx=refl(b.x+b.vx*t,b.r)}
    }
    const e=rally?.18:PAI.err[L-1];
    st.tx=tx+(Math.random()*2-1)*e*p.w;
  }
  const cap=(rally?260:PAI.v[L-1])*dt,dx=st.tx-p.x;
  p.x=clamp(p.x+clamp(dx,-cap,cap),p.w/2,W-p.w/2);
}
function padHit(s,side){
  const p=s.pad[side],b=s.ball,top=side==="top";
  if(top?b.vy>=0:b.vy<=0)return false;
  const edge=top?p.y+p.h/2+b.r:p.y-p.h/2-b.r;
  const crossed=top?(b.y<=edge&&b.y>p.y-p.h):(b.y>=edge&&b.y<p.y+p.h);
  if(!crossed||Math.abs(b.x-p.x)>p.w/2+b.r)return false;
  const u=clamp((b.x-p.x)/(p.w/2),-1,1),ang=u*(Math.PI/3),sp=Math.min(s.cfg.vmax,Math.hypot(b.vx,b.vy)*1.04+3);
  b.vx=Math.sin(ang)*sp;b.vy=(top?1:-1)*Math.cos(ang)*sp;b.y=edge;
  return true;
}
function pongServe(s){
  const b=s.ball;b.x=W/2;b.y=H/2;b.vx=b.vy=0;s.state="serve";s.serveT=1.9;
}
function pongUpdate(s,dt,input){
  if(s.paused||s.state==="over")return;
  s.t+=dt;
  const pb=s.pad.bottom;
  if(!s.aiSides.includes("bottom")&&input&&input.x!=null){const mx=900*dt;pb.x+=clamp(input.x-pb.x,-mx,mx)}
  pb.x=clamp(pb.x,pb.w/2,W-pb.w/2);
  for(const side of s.aiSides)pongAI(s,side,dt);
  if(s.state==="serve"){
    s.serveT-=dt;
    if(s.serveT<=0){
      const ang=(Math.random()*2-1)*.4,v=s.cfg.v0,b=s.ball;
      b.vx=Math.sin(ang)*v;b.vy=s.serveDir*Math.cos(ang)*v;s.state="play";ev(s,"serve");
    }
    return;
  }
  const b=s.ball;b.x+=b.vx*dt;b.y+=b.vy*dt;
  if(b.x<b.r){b.x=b.r;b.vx=Math.abs(b.vx);ev(s,"wall")}
  else if(b.x>W-b.r){b.x=W-b.r;b.vx=-Math.abs(b.vx);ev(s,"wall")}
  for(const side of ["top","bottom"]){
    if(padHit(s,side)){
      s.hits++;ev(s,"hit",side);
      if(s.mode==="rally"){
        s.streak++;if(s.streak>s.best)s.best=s.streak;
        if(s.streak>=s.target){s.state="over";s.winner="team";ev(s,"over");return}
      }
    }
  }
  if(b.y>H+b.r*2||b.y<-b.r*2){
    const conceded=b.y>H?"bottom":"top";
    if(s.mode==="rally"){
      if(conceded==="bottom")s.misses++;
      s.streak=0;s.serveDir=1;ev(s,conceded==="bottom"?"miss":"petmiss");pongServe(s);return;
    }
    if(conceded==="bottom"){s.score.pet++;s.serveDir=1;ev(s,"pointPet")}
    else{s.score.you++;s.serveDir=-1;ev(s,"pointYou")}
    if(s.score.you>=s.cfg.win||s.score.pet>=s.cfg.win){s.state="over";s.winner=s.score.you>s.score.pet?"you":"pet";ev(s,"over");return}
    pongServe(s);
  }
}

/* ---------- Air Hockey core ---------- */
function makeHockey(o){
  const cfg=HOCKEY[o.band]||HOCKEY.p,L=lv(o.L);
  const s={kind:"hockey",mode:"vs",cfg,Lv:o.Lv||{top:L,bottom:L},aiSides:o.aiSides||["top"],
    puck:{x:W/2,y:H*.66,vx:0,vy:0,r:11},mal:{top:{x:W/2,y:70,vx:0,vy:0,r:cfg.mr},bottom:{x:W/2,y:H-70,vx:0,vy:0,r:cfg.mr}},
    score:{you:0,pet:0},state:"serve",serveT:2.2,serveAt:{x:W/2,y:H*.66},t:0,still:0,winner:null,events:[],ai:{},paused:false};
  return s;
}
function hockeyAI(s,side,h){
  const L=lv(s.Lv[side]),st=s.ai[side]||(s.ai[side]={t:0,tx:W/2,ty:70});
  const m=s.mal[side],p=s.puck,top=side==="top",Y=y=>top?y:H-y,f=top?1:-1;
  st.t-=h;
  if(st.t<=0){
    st.t=HAI.react[L-1];
    const px=p.x,py=Y(p.y),pvx=p.vx,pvy=f*p.vy,e=HAI.err[L-1]*(Math.random()*2-1),R=m.r+p.r;
    if(py<H/2-R*.4&&pvy>-220&&s.state==="play"){
      const aimX=clamp(W/2+e*1.2,40,W-40);
      let dx=aimX-px,dy=(H+20)-py;const d=Math.hypot(dx,dy)||1;dx/=d;dy/=d;
      let tx=px-dx*R*.9,ty=py-dy*R*.9;
      if(Y(m.y)>py-4){tx=px+(m.x>=px?1:-1)*(R+14);ty=py-R*.6}
      else if(Math.hypot(m.x-tx,Y(m.y)-ty)<12){tx=px+dx*26;ty=py+dy*26}
      st.tx=tx;st.ty=ty;
    }else{
      let ex=px;
      if(HAI.pred[L-1]&&pvy<-40&&s.state==="play"){const tt=(py-70)/-pvy;ex=refl(px+pvx*tt,p.r)}
      if(Math.random()<HAI.lapse[L-1])ex+=(Math.random()<.5?-1:1)*s.cfg.goalW*.6;
      const g=s.cfg.goalW/2+16;
      st.tx=clamp(ex+e*.5,W/2-g,W/2+g);st.ty=62;
    }
  }
  return {x:st.tx,y:Y(st.ty)};
}
function moveMallet(m,tx,ty,cap,h,side){
  const top=side==="top",minY=top?m.r:H/2+m.r+2,maxY=top?H/2-m.r-2:H-m.r;
  tx=clamp(tx,m.r,W-m.r);ty=clamp(ty,minY,maxY);
  const ox=m.x,oy=m.y,dx=tx-m.x,dy=ty-m.y,d=Math.hypot(dx,dy),step=Math.min(d,cap*h);
  if(d>0){m.x+=dx/d*step;m.y+=dy/d*step}
  m.vx=(m.x-ox)/h;m.vy=(m.y-oy)/h;
}
function hockeyStep(s,h,input){
  const {mal,puck,cfg}=s;
  for(const side of ["top","bottom"]){
    const m=mal[side];let t;
    if(s.aiSides.includes(side)){t=hockeyAI(s,side,h);moveMallet(m,t.x,t.y,HAI.v[lv(s.Lv[side])-1],h,side)}
    else if(input&&input.x!=null)moveMallet(m,input.x,input.y,950,h,side);
    else moveMallet(m,m.x,m.y,0,h,side);
  }
  if(s.state==="serve"){
    puck.x=s.serveAt.x;puck.y=s.serveAt.y;puck.vx=puck.vy=0;
    s.serveT-=h;if(s.serveT<=0){s.state="play";ev(s,"serve")}
    return;
  }
  puck.x+=puck.vx*h;puck.y+=puck.vy*h;
  const fr=Math.max(0,1-.32*h);puck.vx*=fr;puck.vy*=fr;
  for(const side of ["top","bottom"]){
    const m=mal[side];let dx=puck.x-m.x,dy=puck.y-m.y,d=Math.hypot(dx,dy);const R=m.r+puck.r;
    if(d<R){
      if(d<.001){dx=0;dy=side==="top"?1:-1;d=1}
      const nx=dx/d,ny=dy/d;puck.x=m.x+nx*R;puck.y=m.y+ny*R;
      const vrel=(puck.vx-m.vx)*nx+(puck.vy-m.vy)*ny;
      if(vrel<0){puck.vx-=1.88*vrel*nx;puck.vy-=1.88*vrel*ny;if(-vrel>70)ev(s,"hit",side)}
    }
  }
  const sp=Math.hypot(puck.vx,puck.vy);if(sp>620){puck.vx*=620/sp;puck.vy*=620/sp}
  const gap=Math.abs(puck.x-W/2)<=cfg.goalW/2;
  if(puck.x<puck.r){puck.x=puck.r;puck.vx=Math.abs(puck.vx)*.92;ev(s,"wall")}
  else if(puck.x>W-puck.r){puck.x=W-puck.r;puck.vx=-Math.abs(puck.vx)*.92;ev(s,"wall")}
  if(puck.y<puck.r&&!gap){puck.y=puck.r;puck.vy=Math.abs(puck.vy)*.92;ev(s,"wall")}
  else if(puck.y>H-puck.r&&!gap){puck.y=H-puck.r;puck.vy=-Math.abs(puck.vy)*.92;ev(s,"wall")}
  if(puck.y<-puck.r||puck.y>H+puck.r){
    const you=puck.y<0;
    if(you){s.score.you++;ev(s,"goalYou");s.serveAt={x:W/2,y:H*.34}}
    else{s.score.pet++;ev(s,"goalPet");s.serveAt={x:W/2,y:H*.66}}
    if(s.score.you>=cfg.win||s.score.pet>=cfg.win){s.state="over";s.winner=s.score.you>s.score.pet?"you":"pet";ev(s,"over");return}
    s.state="serve";s.serveT=1.9;s.still=0;
    mal.top.x=W/2;mal.top.y=70;mal.bottom.x=W/2;mal.bottom.y=H-70;
    return;
  }
  if(Math.hypot(puck.vx,puck.vy)<14){s.still+=h;if(s.still>3){s.still=0;puck.vx=(Math.random()*2-1)*50;puck.vy=(H/2-puck.y)*.6}}else s.still=0;
}
function hockeyUpdate(s,dt,input){
  if(s.paused||s.state==="over")return;
  s.t+=dt;
  const n=3;for(let i=0;i<n;i++){hockeyStep(s,dt/n,input);if(s.state==="over")break}
}

/* ---------- drawing ---------- */
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function emoji(c,ch,x,y,size){c.font=size+'px system-ui,"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';c.textAlign="center";c.textBaseline="middle";c.fillText(ch,x,y+size*.06)}
function drawTable(c,s,P){
  const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,"#1b2f6b");g.addColorStop(.5,"#243d86");g.addColorStop(1,"#1b2f6b");
  c.fillStyle=g;c.fillRect(0,0,W,H);
  c.strokeStyle="rgba(255,255,255,.35)";c.lineWidth=2;c.setLineDash([8,8]);c.beginPath();c.moveTo(0,H/2);c.lineTo(W,H/2);c.stroke();c.setLineDash([]);
  if(s.kind==="hockey"){
    c.beginPath();c.arc(W/2,H/2,42,0,TAU);c.stroke();
    const gw=s.cfg.goalW;c.fillStyle="rgba(253,224,71,.85)";c.fillRect(W/2-gw/2,0,gw,6);c.fillRect(W/2-gw/2,H-6,gw,6);
    c.strokeStyle="rgba(255,255,255,.18)";c.beginPath();c.arc(W/2,0,gw*.62,0,Math.PI);c.stroke();c.beginPath();c.arc(W/2,H,gw*.62,Math.PI,TAU);c.stroke();
  }
  c.strokeStyle="rgba(255,255,255,.5)";c.lineWidth=4;c.strokeRect(2,2,W-4,H-4);
}
function draw(c,s,P,me){
  drawTable(c,s,P);
  if(s.kind==="pong"){
    for(const side of ["top","bottom"]){const p=s.pad[side];c.fillStyle=side==="top"?"#a78bfa":"#fbbf24";rr(c,p.x-p.w/2,p.y-p.h/2,p.w,p.h,5);c.fill()}
    const b=s.ball;c.fillStyle="rgba(255,255,255,.25)";c.beginPath();c.arc(b.x,b.y,b.r*1.8,0,TAU);c.fill();c.fillStyle="#fff";c.beginPath();c.arc(b.x,b.y,b.r,0,TAU);c.fill();
  }else{
    const m=s.mal;
    for(const side of ["top","bottom"]){const k=m[side];c.fillStyle=side==="top"?"#7c3aed":"#f59e0b";c.beginPath();c.arc(k.x,k.y,k.r,0,TAU);c.fill();c.fillStyle="rgba(255,255,255,.35)";c.beginPath();c.arc(k.x,k.y,k.r*.72,0,TAU);c.fill();emoji(c,side==="top"?P.av:"⭐",k.x,k.y,k.r*1.15)}
    const p=s.puck;c.fillStyle="rgba(255,255,255,.25)";c.beginPath();c.arc(p.x,p.y,p.r*1.6,0,TAU);c.fill();c.fillStyle="#111827";c.beginPath();c.arc(p.x,p.y,p.r,0,TAU);c.fill();c.strokeStyle="#fff";c.lineWidth=2;c.stroke();
  }
  if(s.state==="serve"){
    const n=Math.ceil(s.serveT),txt=n>=3?"3":n===2?"2":n===1?"1":"Go!";
    c.fillStyle="rgba(255,255,255,.9)";c.font="900 64px system-ui,sans-serif";c.textAlign="center";c.textBaseline="middle";c.fillText(txt,W/2,H/2-60);
  }
  if(s.paused){c.fillStyle="rgba(10,10,40,.6)";c.fillRect(0,0,W,H);c.fillStyle="#fff";c.font="900 34px system-ui,sans-serif";c.textAlign="center";c.fillText("Paused",W/2,H/2)}
}

/* ---------- running a game on screen ---------- */
function run(root,a,kind,mode){
  stopAll();
  const P=who(a),band=a.band(),id=kind==="hockey"?"airhockey":mode==="rally"?"pongrally":"pong";
  const L=lv(a.SK(id).lvl),my={};
  const s=kind==="hockey"?makeHockey({band,L}):makePong({band,L,mode});
  const title=kind==="hockey"?"Air Hockey with Buddy":mode==="rally"?"Pong Rally with Buddy":"Pong with Buddy";
  root.innerHTML=`<div class="gn-top">${petHTML(P)}<div class="gn-score" id="pd-score" aria-live="polite"></div></div><div class="pd-wrap"><canvas id="pd-cv" class="pd-cv" aria-label="${esc(title)} game board"></canvas></div><div class="center pd-ctl"><button type="button" class="ghost" id="pd-pause">⏸ Pause</button></div><p class="muted center pd-help" id="pd-help"></p>`;
  const cv=$("#pd-cv"),c=cv.getContext("2d");
  const input={x:W/2,y:H-70};
  let raf=0,last=0,fitW=0,keys={l:0,r:0};
  $("#pd-help").textContent=kind==="hockey"?"Drag to move your mallet on your half. Hit the puck into Buddy's goal at the top!":"Drag left and right to move your paddle (or use the arrow keys).";
  const fit=()=>{const w=Math.min(root.clientWidth||320,360),dpr=Math.min(2,window.devicePixelRatio||1);fitW=w;cv.style.width=w+"px";cv.style.height=Math.round(w*H/W)+"px";cv.width=Math.round(w*dpr);cv.height=Math.round(w*H/W*dpr);c.setTransform(cv.width/W,0,0,cv.height/H,0,0)};
  fit();
  const hud=()=>{
    const el=$("#pd-score");if(!el)return;
    el.innerHTML=s.mode==="rally"?`<span>Rally <b>${s.streak}</b> of ${s.target}</span><span>Best <b>${s.best}</b></span>`:`<span>You <b>${s.score.you}</b></span><span>Buddy <b>${s.score.pet}</b></span>`;
  };
  hud();
  const pos=e=>{const r=cv.getBoundingClientRect();return {x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H-(e.pointerType==="touch"&&kind==="hockey"?32:0)}};
  const aim=e=>{const p=pos(e);input.x=p.x;if(kind==="hockey")input.y=p.y};
  let down=false;
  cv.addEventListener("pointerdown",e=>{down=true;aim(e);try{cv.setPointerCapture(e.pointerId)}catch(x){}});
  cv.addEventListener("pointermove",e=>{if(down||e.pointerType==="mouse")aim(e)});
  const up=()=>{down=false};cv.addEventListener("pointerup",up);cv.addEventListener("pointercancel",up);
  const onKey=e=>{
    if(!cv.isConnected){document.removeEventListener("keydown",onKey);document.removeEventListener("keyup",onUp);return}
    if(e.key==="ArrowLeft"||e.key==="a"||e.key==="A"){keys.l=1;e.preventDefault()}else if(e.key==="ArrowRight"||e.key==="d"||e.key==="D"){keys.r=1;e.preventDefault()}else if(e.key==="p"||e.key==="P")pause();
  };
  const onUp=e=>{if(e.key==="ArrowLeft"||e.key==="a"||e.key==="A")keys.l=0;else if(e.key==="ArrowRight"||e.key==="d"||e.key==="D")keys.r=0};
  document.addEventListener("keydown",onKey);document.addEventListener("keyup",onUp);
  const vis=()=>{if(!cv.isConnected){document.removeEventListener("visibilitychange",vis);return}if(document.hidden&&!s.paused&&s.state!=="over")pause()};
  document.addEventListener("visibilitychange",vis);
  window.addEventListener("resize",()=>{if(cv.isConnected)fit()});
  function pause(){
    if(s.state==="over")return;
    s.paused=!s.paused;const b=$("#pd-pause");if(b)b.textContent=s.paused?"▶ Play":"⏸ Pause";
    if(s.paused)say(a,P,"pauseL");
  }
  $("#pd-pause").onclick=pause;
  function handle(){
    const evs=s.events.splice(0);
    for(const e of evs){
      switch(e.k){
        case "hit":tone(a,e.x==="top"?330:440,.08,.06);break;
        case "wall":if(!reduced())tone(a,260,.04,.03);break;
        case "serve":mood("happy");break;
        case "pointYou":case "goalYou":tone(a,784,.35,.1);mood("sad");say(a,P,e.k==="goalYou"?"goalYou":"pointYou");hud();break;
        case "pointPet":case "goalPet":tone(a,330,.3,.08);mood("happy");say(a,P,e.k==="goalPet"?"goalPet":"pointPet");hud();break;
        case "miss":tone(a,200,.3,.08);say(a,P,"miss");hud();break;
        case "petmiss":hud();break;
        case "over":over();break;
      }
    }
    if(s.mode==="rally"&&evs.some(e=>e.k==="hit")){hud();if(s.streak>0&&s.streak%5===0&&s.streak<s.target)say(a,P,`${s.streak} in a row! Keep going! ✨`)}
  }
  function over(){
    my.done=true;
    let result,ttl,detail,ln;
    if(s.mode==="rally"){
      result="team";ttl="We did it together!";ln="rallyWin";
      detail=`A rally of ${s.target}${s.misses?", after "+s.misses+" restart"+(s.misses===1?"":"s"):", with no restarts"}.`;
      finishGame(a,{id,result,perf:s.misses<=2?.9:s.misses<=5?.6:.3});
    }else{
      result=s.winner==="you"?"win":"lose";ttl=result==="win"?"You won!":"Buddy won!";ln=result;
      detail=`Final score: you ${s.score.you}, Buddy ${s.score.pet}.`;
      finishGame(a,{id,result,perf:PERF[result]});
    }
    later(()=>{if(root.isConnected)resultCard(root,a,P,{result,title:ttl,detail,line:ln,again:()=>kind==="hockey"?hockeyIntro(root,a):pongIntro(root,a)})},reduced()?700:1400);
  }
  function frame(ts){
    if(!cv.isConnected){return}
    const dt=Math.min(.033,(ts-last)/1000||0);last=ts;
    if(kind==="pong"&&(keys.l||keys.r))input.x=clamp(input.x+(keys.r-keys.l)*320*dt,0,W);
    if(kind==="hockey")input.y=clamp(input.y,0,H);
    (kind==="hockey"?hockeyUpdate:pongUpdate)(s,dt,input);
    handle();
    draw(c,s,P,my);
    if(!my.done)raf=requestAnimationFrame(frame);
  }
  say(a,P,"ready",false);
  raf=requestAnimationFrame(frame);
  window.GTNight2._run=()=>({s,input});
}

/* ---------- intros ---------- */
function pongIntro(root,a){
  stopAll();
  const P=who(a),L=lv(a.SK("pong").lvl);
  introCard(root,a,P,{emoji:"🏓",title:"Pong with Buddy",level:L,text:"Slide your paddle to bounce the ball back. Play against Buddy, or play <b>Rally</b> and keep the ball going together!",buttons:`<button class="big" id="pd-vs" type="button">Play against Buddy</button><button class="ghost" id="pd-rally" type="button" style="margin-top:10px">Rally together</button>`});
  $("#pd-vs").onclick=()=>run(root,a,"pong","vs");$("#pd-rally").onclick=()=>run(root,a,"pong","rally");
}
function hockeyIntro(root,a){
  stopAll();
  const P=who(a),L=lv(a.SK("airhockey").lvl);
  introCard(root,a,P,{emoji:"🏒",title:"Air Hockey with Buddy",level:L,text:"Move your mallet and shoot the puck into Buddy's goal. Stop Buddy from getting one into yours!",buttons:`<button class="big" id="pd-go" type="button">Let's play!</button>`});
  $("#pd-go").onclick=()=>run(root,a,"hockey","vs");
}

/* ---------- styles and registration ---------- */
function css(){
  if($("#pd-css"))return;
  const st=document.createElement("style");st.id="pd-css";
  st.textContent=".pd-wrap{display:flex;justify-content:center;margin:8px 0}.pd-cv{touch-action:none;border-radius:16px;box-shadow:0 4px 0 rgba(0,0,0,.18);max-width:100%;background:#1b2f6b}.pd-ctl{margin:6px 0}.pd-help{font-size:.9rem;margin:4px 0}";
  document.head.appendChild(st);
}
const GAMES=[
 {id:"pong",emoji:"🏓",title:"Pong with Buddy",skill:"Tracking & reaction",run:pongIntro},
 {id:"airhockey",emoji:"🏒",title:"Air Hockey with Buddy",skill:"Aim & coordination",run:hockeyIntro}
];
window.GTGames=window.GTGames||[];
GAMES.forEach(g=>{const i=window.GTGames.findIndex(x=>x.id===g.id);if(i>=0)window.GTGames[i]=g;else window.GTGames.push(g)});
window.GTNight2={games:()=>GAMES.map(g=>g.id),_t:{makePong,pongUpdate,makeHockey,hockeyUpdate,PONG,HOCKEY,W,H}};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",css);else css();
})();
