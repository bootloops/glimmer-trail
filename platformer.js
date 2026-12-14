/* Glimmer Trail: Platformer (adventure levels, step 2 of 5). A small side-scrolling level where the child's pet explores, collects glowing bubbles and reaches a lantern station.
   STATUS: engine and one test level only. It is NOT on the map yet. Try it from Grown-ups, Settings, "Adventure levels (preview)". See ADVENTURE_PLAN.md.
   HOW IT PLAYS: tap the ground to walk there (a ripple shows where). A big round button, or a swipe up, jumps. On a keyboard: arrow keys or A and D, space to jump.
   Seedlings get walking help: the pet hops small gaps by itself. Falling in the pond is never a loss: a bubble floats the pet back to the last checkpoint. No timers, no lives, no enemies, no score that goes down. Skip and Back are always there.
   THE PET: the child's own pet in the drawn art (petart.js), front-facing, bouncing along and flipping to face the way it walks. If the art is not available it is the emoji.
   NUMBERS come from GTDifficulty (difficulty.js): rounds = how many stretches of land, range = how wide the gaps are, qty = how many bubbles. Every other number is in KN below (also in DEV_GUIDE.md).
   Everything is in this file under the pf- prefix, nothing is saved, and nothing is sent anywhere. Loaded after pillsheets.js. Remove its script line in index.html to turn it all off. */
(function(){
"use strict";
const A=()=>window.GT_API;
const $=(s,r=document)=>r.querySelector(s);
const KN={H:300,PET:46,WALK:120,ACCEL:900,GRAV:1900,JUMP:640,AIR:1.4,COYOTE:.12,BUFFER:.14,SWIPE_PX:36,SWIPE_MS:450,TAP_PX:12,LEAD:50,EASE:6,SQUASH:.18,BREATH_IN:3.5,BREATH_OUT:3.5,BREATHS:2,MSG_S:2.8,FALL_Y:380,NEAR_ST:34,PICK_R:34,EDGE:8,HOP_LOOK:12,HOP_REACH:118,RING_R:26,RING_LEAVE:70,REARM:90};
const DF=(k,b,base,o)=>window.GTDifficulty?window.GTDifficulty.n(k,b,base,o):base;
const reduced=()=>document.body.classList.contains("reduce")||(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const sfx=(inst,f,len,v)=>{try{if(window.GTAudio&&window.GTAudio.play&&window.GTAudio.isOn())window.GTAudio.play(inst,f,null,len,v)}catch(e){}};
const cue=k=>{try{if(window.GTAudio&&window.GTAudio.cue)window.GTAudio.cue(k)}catch(e){}};

/* ---------- a level, made for the child's age group ---------- */
function makeLevel(band){
  const segs=DF("rounds",band,5,{min:3,max:8}),gap=DF("range",band,64,{min:40,max:100}),nb=DF("qty",band,6,{min:4,max:10});
  const Y=[230,200,230,205,230,195,230,210],plats=[],checks=[],rings=[];
  let x=0;
  for(let i=0;i<segs;i++){
    const first=i===0,last=i===segs-1,w=first?380:last?400:300+((i*53)%60),y=first||last?230:Y[i%Y.length];
    plats.push({x,y,w});
    if(i>0&&i%2===0&&!last)checks.push({x:x+24,y});
    if((i===1||i===3)&&!last)rings.push({x:x+Math.round(w/2),y,phase:0,t:0,s:0});
    x+=w+gap;
  }
  const lp=plats[plats.length-1],bubbles=[];
  for(let k=0;k<nb;k++){
    const i=Math.min(segs-1,Math.floor(k*segs/nb)),p=plats[i];
    if(k%3===1&&i<segs-1)bubbles.push({x:p.x+p.w+gap/2,y:Math.min(p.y,plats[i+1].y)-108,got:0});
    else bubbles.push({x:Math.min(p.x+80+((k*67)%Math.max(60,p.w-160)),i===segs-1?p.x+p.w-190:1e9),y:p.y-(k%3===2&&band!=="s"?84:34),got:0});
  }
  return {id:"test",title:"Test pond",w:lp.x+lp.w+60,plats,checks,rings,bubbles,station:{x:lp.x+lp.w-110,y:lp.y},start:{x:60,y:plats[0].y},band,gap};
}

/* ---------- the running game ---------- */
let ST=null;
const supportAt=(L,x,y)=>L.plats.some(p=>x>=p.x-KN.EDGE&&x<=p.x+p.w+KN.EDGE&&Math.abs(p.y-y)<=2);
function nextPlat(L,x,dir,y){
  let best=null;
  L.plats.forEach(p=>{
    const d=dir>0?p.x-x:x-(p.x+p.w);
    if(d<-4||d>KN.HOP_REACH||p.y-y<-95||p.y-y>70)return;
    if(!best||d<best.d)best={p,d};
  });
  return best;
}
function say(t,speak){
  if(!ST)return;
  ST.msg=t;ST.msgT=KN.MSG_S;const m=$("#pf-msg");if(m){m.textContent=t;m.classList.add("on")}
  if(speak){try{if(A().readOn&&A().readOn())A().speak(String(t).replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/gu,""))}catch(e){}}
}
function jump(){
  const S=ST;
  if(!S||S.done||S.popup)return;
  const p=S.pet;
  if(!p.air||p.coyote>0){p.vy=-KN.JUMP;p.air=true;p.coyote=0;S.buf=0;S.squash=-.6;sfx("chirp",660,.2,.05);hideHint()}
  else S.buf=KN.BUFFER;
}
function hideHint(){const h=$("#pf-hint");if(h&&!h.hidden)h.hidden=true}
function respawn(){
  const S=ST,p=S.pet;
  p.x=S.check.x;p.y=S.check.y;p.vx=0;p.vy=0;p.air=false;p.coyote=KN.COYOTE;S.target=null;S.falls++;S.blink=1;
  say("Whoops! A bubble floated you back. 🫧",true);sfx("bubble",520,.2,.05);
}
function showStation(){
  const S=ST;S.popup=true;S.target=null;S.pet.vx=0;
  const el=$("#pf-st");if(!el)return;
  el.hidden=false;
  el.innerHTML='<div class="pf-stc" role="dialog" aria-label="Lantern station"><div class="pf-ste" aria-hidden="true">🏮</div><b>You made it!</b><span>Ready for the next part?</span><div class="pf-str"><button type="button" class="big" id="pf-go">Start</button><button type="button" class="ghost" id="pf-no">Not yet</button></div></div>';
  cue("done");say("You made it! Ready for the next part?",true);
  $("#pf-go").onclick=()=>{if(S.done)return;finishLevel(false)};
  $("#pf-no").onclick=()=>{S.popup=false;S.armed=false;el.hidden=true;el.innerHTML=""};
  try{$("#pf-go").focus({preventScroll:true})}catch(e){}
}
function finishLevel(skipped){
  const S=ST;if(!S||S.done)return;
  const info={id:S.L.id,bubbles:S.got,total:S.L.bubbles.length,calm:S.calm,falls:S.falls,skipped:!!skipped};
  teardown();
  try{if(skipped){if(S.opts.onSkip)S.opts.onSkip(info);else exitTo(S.opts)}else{if(S.opts.onStation)S.opts.onStation(info);else exitTo(S.opts)}}catch(e){}
}
function exitTo(o){try{if(o&&o.onExit)o.onExit();else A().go("grown")}catch(e){}}
function step(dt){
  const S=ST;if(!S||S.done)return;
  const L=S.L,p=S.pet;
  dt=Math.min(dt,.05);S.t+=dt;
  if(S.msgT>0){S.msgT-=dt;if(S.msgT<=0){const m=$("#pf-msg");if(m)m.classList.remove("on")}}
  if(S.blink>0)S.blink=Math.max(0,S.blink-dt*1.5);
  S.ripples=S.ripples.filter(r=>(r.t+=dt)<.7);
  /* what the child wants */
  let dir=0;
  if(S.keys.l)dir-=1;if(S.keys.r)dir+=1;
  if(S.popup){dir=0;S.target=null}
  else if(dir!==0)S.target=null;
  else if(S.target!=null){const dx=S.target-p.x;if(Math.abs(dx)<5)S.target=null;else dir=Math.sign(dx)}
  const want=dir*KN.WALK*(p.air?KN.AIR:1),ac=KN.ACCEL*dt;
  p.vx=p.vx<want?Math.min(want,p.vx+ac):Math.max(want,p.vx-ac);
  if(dir!==0)p.face=dir;
  /* walking help: hop a small gap by itself */
  if(S.assist&&!p.air&&dir!==0){
    const near=S.target==null||Math.abs(S.target-p.x)>KN.HOP_LOOK+6;
    if(near&&!supportAt(L,p.x+dir*KN.HOP_LOOK,p.y)&&nextPlat(L,p.x,dir,p.y))jump();
  }
  p.x=clamp(p.x+p.vx*dt,0,L.w);
  /* up and down */
  const prevY=p.y;
  p.vy+=KN.GRAV*dt;p.y+=p.vy*dt;
  let landed=false;
  if(p.vy>=0)for(const pl of L.plats){
    if(p.x>=pl.x-KN.EDGE&&p.x<=pl.x+pl.w+KN.EDGE&&prevY<=pl.y+6&&p.y>=pl.y){p.y=pl.y;p.vy=0;landed=true;break}
  }
  if(landed){if(p.air){S.squash=1;if(!reduced())sfx("bubble",330,.08,.03)}p.air=false;p.coyote=KN.COYOTE}
  else{p.air=true;p.coyote=Math.max(0,p.coyote-dt)}
  if(S.buf>0){S.buf-=dt;if(!p.air||p.coyote>0)jump()}
  if(p.y>KN.FALL_Y)respawn();
  S.squash+=(0-S.squash)*Math.min(1,dt*7);
  p.bob+=dt*Math.abs(p.vx)*.09;
  /* checkpoints, bubbles */
  L.checks.forEach(c=>{if(p.x>=c.x&&c.x>S.check.x&&!p.air)S.check=c});
  L.bubbles.forEach(b=>{
    if(b.got)return;
    if(Math.hypot(p.x-b.x,(p.y-KN.PET*.5)-b.y)<KN.PICK_R){
      b.got=1;S.got++;S.pops.push({x:b.x,y:b.y,t:0});sfx("bubble",700+(S.got%5)*60,.12,.05);updateChips();
      if(S.got===L.bubbles.length)say("You found every bubble! ✨",true);
    }
  });
  S.pops=S.pops.filter(q=>(q.t+=dt)<.5);
  /* the calm rings */
  L.rings.forEach(r=>{
    const d=Math.abs(p.x-r.x);
    if(r.phase===0&&d<KN.RING_R&&!p.air&&!S.popup&&!r.done){r.phase=1;r.t=0;r.last="";}
    if(r.phase===1){
      if(d>KN.RING_LEAVE){r.phase=0;r.s=0;return}
      r.t+=dt;
      const cyc=KN.BREATH_IN+KN.BREATH_OUT,pos=r.t%cyc,inh=pos<KN.BREATH_IN;
      r.s=inh?pos/KN.BREATH_IN:1-(pos-KN.BREATH_IN)/KN.BREATH_OUT;
      const w=inh?"Breathe in…":"Breathe out…";
      if(r.last!==w){r.last=w;say(w,true)}
      if(r.t>=cyc*KN.BREATHS){r.phase=2;r.done=1;r.s=0;S.calm++;updateChips();say("Lovely. Calm and steady. 🪷",true);cue("meter")}
    }
  });
  /* the lantern station */
  const sd=Math.abs(p.x-L.station.x);
  if(sd>KN.REARM)S.armed=true;
  if(S.armed&&sd<KN.NEAR_ST&&!p.air&&!S.popup)showStation();
  /* the camera */
  const vw=S.vw/S.sc,aim=p.x-vw/2+p.face*KN.LEAD;
  S.cam=reduced()?clamp(aim,0,Math.max(0,L.w-vw)):clamp(S.cam+(aim-S.cam)*Math.min(1,KN.EASE*dt),0,Math.max(0,L.w-vw));
}
function updateChips(){
  const S=ST;if(!S)return;
  const c=$("#pf-count");if(c)c.textContent="🫧 "+S.got+" of "+S.L.bubbles.length;
  const m=$("#pf-calm");if(m)m.textContent="🪷 "+S.calm+" of "+S.L.rings.length;
}

/* ---------- drawing ---------- */
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function draw(){
  const S=ST;if(!S||!S.ctx)return;
  const c=S.ctx,L=S.L,sc=S.sc,dpr=S.dpr,W=S.vw,H=S.vh,rm=reduced();
  c.setTransform(dpr,0,0,dpr,0,0);
  const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,"#bfb3f2");g.addColorStop(.6,"#f3d4e6");g.addColorStop(1,"#fde7d9");
  c.fillStyle=g;c.fillRect(0,0,W,H);
  const layer=(f,col,amp,base)=>{
    c.fillStyle=col;c.beginPath();c.moveTo(0,H);
    for(let x=0;x<=W+20;x+=20){const wx=x/sc+(rm?0:S.cam*f);c.lineTo(x,(base-Math.sin(wx*.012)*amp-Math.sin(wx*.031)*amp*.4)*sc)}
    c.lineTo(W,H);c.closePath();c.fill();
  };
  layer(.25,"#dccdf6",34,170);layer(.5,"#c6dff3",26,205);
  c.setTransform(dpr*sc,0,0,dpr*sc,-S.cam*dpr*sc,0);
  const t=S.t;
  /* pond */
  c.fillStyle="#9ad9e8";c.fillRect(S.cam-10,262,W/sc+20,H/sc-250);
  c.strokeStyle="rgba(255,255,255,.55)";c.lineWidth=2;
  for(let x=Math.floor(S.cam/40)*40;x<S.cam+W/sc+40;x+=40){c.beginPath();c.arc(x,268+(rm?0:Math.sin(t*1.4+x)*1.5),9,Math.PI,0);c.stroke()}
  /* land */
  L.plats.forEach(p=>{
    c.fillStyle="#a99bcc";rr(c,p.x,p.y,p.w,60,14);c.fill();
    c.fillStyle="#8ed081";rr(c,p.x-4,p.y-6,p.w+8,16,8);c.fill();
    c.fillStyle="rgba(255,255,255,.25)";rr(c,p.x+8,p.y-4,p.w-16,4,2);c.fill();
  });
  /* lotus rings */
  L.rings.forEach(r=>{
    const a=r.done?.5:1,rad=22+r.s*16;
    c.save();c.globalAlpha=a;c.strokeStyle=r.phase===1?"#ff9ad0":"#f9c4e1";c.lineWidth=4;c.beginPath();c.ellipse(r.x,r.y-2,rad,rad*.28,0,0,Math.PI*2);c.stroke();
    c.font="22px system-ui,sans-serif";c.textAlign="center";c.fillText("🪷",r.x,r.y-8);
    if(r.phase===1){const gr=c.createRadialGradient(r.x,r.y-50,4,r.x,r.y-50,40+r.s*30);gr.addColorStop(0,"rgba(255,255,255,.7)");gr.addColorStop(1,"rgba(255,255,255,0)");c.fillStyle=gr;c.beginPath();c.arc(r.x,r.y-50,40+r.s*30,0,Math.PI*2);c.fill()}
    c.restore();
  });
  /* lantern station */
  const st=L.station;
  c.fillStyle="#b9b0cf";rr(c,st.x-18,st.y-34,36,34,6);c.fill();c.fillStyle="#d3cbe6";rr(c,st.x-22,st.y-40,44,10,5);c.fill();
  c.font="34px system-ui,sans-serif";c.textAlign="center";c.globalAlpha=S.popup?1:.55;c.fillText("🏮",st.x,st.y-48);c.globalAlpha=1;
  if(S.popup){const gr=c.createRadialGradient(st.x,st.y-58,4,st.x,st.y-58,60);gr.addColorStop(0,"rgba(255,226,122,.7)");gr.addColorStop(1,"rgba(255,226,122,0)");c.fillStyle=gr;c.beginPath();c.arc(st.x,st.y-58,60,0,Math.PI*2);c.fill()}
  /* bubbles */
  L.bubbles.forEach((b,i)=>{
    if(b.got)return;
    const by=b.y+(rm?0:Math.sin(t*2+i)*4),gr=c.createRadialGradient(b.x-5,by-6,2,b.x,by,15);
    gr.addColorStop(0,"rgba(255,255,255,.95)");gr.addColorStop(.6,"rgba(160,230,245,.55)");gr.addColorStop(1,"rgba(120,200,240,.35)");
    c.fillStyle=gr;c.beginPath();c.arc(b.x,by,15,0,Math.PI*2);c.fill();c.strokeStyle="rgba(255,255,255,.8)";c.lineWidth=1.5;c.stroke();
  });
  S.pops.forEach(q=>{c.globalAlpha=1-q.t/.5;c.strokeStyle="#fff";c.lineWidth=2;c.beginPath();c.arc(q.x,q.y,15+q.t*50,0,Math.PI*2);c.stroke();c.globalAlpha=1});
  S.ripples.forEach(r=>{c.globalAlpha=1-r.t/.7;c.strokeStyle="#fff";c.lineWidth=3;c.beginPath();c.ellipse(r.x,r.y,8+r.t*40,3+r.t*12,0,0,Math.PI*2);c.stroke();c.globalAlpha=1});
  /* the big soft breathing bubble over a ring */
  L.rings.forEach(r=>{if(r.phase!==1)return;const rad=18+r.s*34;c.fillStyle="rgba(255,255,255,.28)";c.strokeStyle="rgba(255,255,255,.8)";c.lineWidth=2;c.beginPath();c.arc(r.x,r.y-90,rad,0,Math.PI*2);c.fill();c.stroke()});
  placePet();
}
function placePet(){
  const S=ST,el=$("#pf-pet");if(!el)return;
  const p=S.pet,sc=S.sc,px=KN.PET*sc,rm=reduced();
  const bob=!p.air&&Math.abs(p.vx)>10&&!rm?-Math.abs(Math.sin(p.bob))*4*sc:0;
  const sq=rm?0:S.squash*KN.SQUASH,sx=1+sq,sy=1-sq;
  el.style.width=px+"px";el.style.height=px+"px";el.style.setProperty("--ps",px+"px");
  el.style.transform="translate3d("+((p.x-S.cam)*sc-px/2).toFixed(1)+"px,"+(p.y*sc-px+bob).toFixed(1)+"px,0)";
  const f=el.firstElementChild;if(f)f.style.transform="scale("+(p.face<0?-sx:sx).toFixed(3)+","+sy.toFixed(3)+")";
  el.style.opacity=S.blink>0&&Math.floor(S.t*10)%2?".35":"1";
}

/* ---------- starting and stopping ---------- */
function sizeUp(){
  const S=ST,stage=$("#pf-stage"),cv=$("#pf-cv");if(!S||!stage||!cv)return;
  const w=Math.max(200,stage.clientWidth),h=Math.max(200,stage.clientHeight),dpr=Math.min(2,window.devicePixelRatio||1);
  S.vw=w;S.vh=h;S.sc=h/KN.H;S.dpr=dpr;cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);S.ctx=cv.getContext("2d");
}
let off=[];
function listen(t,ev,fn,o){t.addEventListener(ev,fn,o);off.push(()=>t.removeEventListener(ev,fn,o))}
function teardown(){
  if(ST){ST.done=true;cancelAnimationFrame(ST.raf);if(ST.ro)ST.ro.disconnect()}
  off.forEach(f=>{try{f()}catch(e){}});off=[];
}
function open(L,opts){
  opts=opts||{};
  const v=$("#view");if(!v)return false;
  teardown();
  let band=opts.band||"p";const pet=opts.pet||(function(){try{return A().prof().avatar}catch(e){return ""}})()||"🐾";
  css();
  v.innerHTML='<div class="pf-root" id="pf-root"><div class="qbar"><button class="qbtn" id="pf-back" type="button" aria-label="Back">←</button><h2 style="margin:0;flex:1">🫧 '+esc(L.title||"Level")+'</h2><button class="ghost" id="pf-skip" type="button">Skip</button></div>'
   +'<div class="pf-chips"><span class="pill" id="pf-count"></span><span class="pill" id="pf-calm"></span></div>'
   +'<div class="pf-stage" id="pf-stage" tabindex="0" aria-label="Adventure level. Tap the ground to walk. Use the jump button to jump."><canvas class="pf-cv" id="pf-cv" aria-hidden="true"></canvas>'
   +'<div class="pf-pet" id="pf-pet" aria-hidden="true"><div class="pf-flip"><span class="ph-body">'+esc(pet)+'</span></div></div>'
   +'<div class="pf-hint" id="pf-hint">Tap to walk · swipe up or press ⬆ to jump</div><div class="pf-msg" id="pf-msg" role="status" aria-live="polite"></div>'
   +'<button class="pf-jump" id="pf-jump" type="button" aria-label="Jump">⬆</button><div class="pf-st" id="pf-st" hidden></div></div></div>';
  const lv=JSON.parse(JSON.stringify(L));
  ST={L:lv,opts,t:0,cam:0,sc:1,vw:360,vh:300,dpr:1,assist:opts.assist!=null?!!opts.assist:band==="s",done:false,popup:false,armed:false,
      pet:{x:lv.start.x,y:lv.start.y,vx:0,vy:0,air:false,coyote:KN.COYOTE,face:1,bob:0},check:{x:lv.start.x,y:lv.start.y},
      target:null,keys:{l:0,r:0},buf:0,squash:0,blink:0,got:0,calm:0,falls:0,ripples:[],pops:[],msg:"",msgT:0,raf:0,last:0};
  const S=ST;
  S.pet.y=lv.start.y;
  sizeUp();updateChips();
  const stage=$("#pf-stage");
  if(window.ResizeObserver){S.ro=new ResizeObserver(()=>{sizeUp()});S.ro.observe(stage)}
  listen(window,"resize",sizeUp);
  $("#pf-back").onclick=()=>{teardown();exitTo(opts)};
  $("#pf-skip").onclick=()=>finishLevel(true);
  $("#pf-jump").onclick=e=>{e.stopPropagation();jump()};
  let down=null;
  stage.addEventListener("pointerdown",e=>{if(e.target.closest("button,.pf-st"))return;down={x:e.clientX,y:e.clientY,t:performance.now()};try{stage.setPointerCapture(e.pointerId)}catch(err){}});
  stage.addEventListener("pointerup",e=>{
    if(!down||S.done)return;const d=down;down=null;
    const dx=e.clientX-d.x,dy=e.clientY-d.y,dt=performance.now()-d.t;
    if(dy<-KN.SWIPE_PX&&Math.abs(dy)>Math.abs(dx)&&dt<KN.SWIPE_MS){jump();return}
    if(Math.hypot(dx,dy)<=KN.TAP_PX&&!S.popup){
      const r=stage.getBoundingClientRect(),wx=clamp(S.cam+(e.clientX-r.left)/S.sc,10,S.L.w-10);
      S.target=wx;S.ripples.push({x:wx,y:S.pet.y,t:0});hideHint();
    }
  });
  stage.addEventListener("pointercancel",()=>{down=null});
  const key=(e,on)=>{
    if(S.done)return;const k=e.key;let hit=true;
    if(k==="ArrowLeft"||k==="a"||k==="A")S.keys.l=on?1:0;
    else if(k==="ArrowRight"||k==="d"||k==="D")S.keys.r=on?1:0;
    else if((k===" "||k==="ArrowUp"||k==="w"||k==="W")&&on){if(!e.repeat)jump()}
    else hit=false;
    if(hit){e.preventDefault();hideHint()}
  };
  listen(window,"keydown",e=>{if(e.target&&/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;key(e,true)});
  listen(window,"keyup",e=>key(e,false));
  const decorate=()=>{try{if(window.GTPetSVG&&typeof window.GTPetSVG.decorate==="function")window.GTPetSVG.decorate()}catch(e){}};
  decorate();
  say("Tap the ground to walk. Find the lantern!",true);
  if(!opts.noLoop){
    const loop=ts=>{
      if(!ST||ST!==S||S.done)return;
      if(!document.getElementById("pf-root")){teardown();return}
      const dt=S.last?(ts-S.last)/1000:0;S.last=ts;
      try{step(dt);draw()}catch(err){if(!S.err){S.err=1;try{console.error("platformer",err)}catch(e2){}}}S.raf=requestAnimationFrame(loop);
    };
    S.raf=requestAnimationFrame(loop);
  }else draw();
  return true;
}

/* ---------- styles ---------- */
function css(){
  if($("#pf-css"))return;
  const s=document.createElement("style");s.id="pf-css";
  s.textContent=
".pf-root{max-width:900px;margin:0 auto}.pf-chips{display:flex;gap:8px;justify-content:center;margin:6px 0}"+
".pf-stage{position:relative;height:min(58vh,480px);min-height:240px;border-radius:22px;overflow:hidden;touch-action:none;user-select:none;-webkit-user-select:none;background:#cdbff2;outline:none;box-shadow:0 6px 22px rgba(70,50,120,.18)}"+
".pf-stage:focus-visible{box-shadow:0 0 0 4px #8b5cf6}.pf-cv{position:absolute;left:0;top:0;width:100%;height:100%;display:block}"+
".pf-pet{position:absolute;left:0;top:0;will-change:transform;pointer-events:none;z-index:2}.pf-flip{width:100%;height:100%;transform-origin:50% 100%}"+
".pf-pet .ph-body{display:block!important;position:static!important;width:100%!important;height:100%!important;font-size:calc(var(--ps,46px)*.88)!important;line-height:1!important;text-align:center;transform:none!important;animation:none!important}"+
".pf-pet .pa{width:100%!important;height:100%!important;max-width:none!important;max-height:none!important;display:block;overflow:visible}.pf-pet .pa-emo{display:none!important}"+
".pf-jump{position:absolute;right:14px;bottom:14px;width:68px;height:68px;border-radius:50%;border:4px solid #fff;background:#8b5cf6;color:#fff;font-size:1.8rem;z-index:3;box-shadow:0 4px 14px rgba(70,50,120,.35);cursor:pointer}"+
".pf-jump:active{transform:scale(.94)}.pf-hint{position:absolute;left:0;right:0;top:10px;text-align:center;font-weight:800;color:#4b3a7a;z-index:3;pointer-events:none;text-shadow:0 1px 0 rgba(255,255,255,.8)}"+
".pf-msg{position:absolute;left:12px;right:96px;bottom:18px;z-index:3;padding:8px 12px;border-radius:14px;background:rgba(255,255,255,.88);font-weight:800;color:#3b2f55;opacity:0;transition:opacity .25s;pointer-events:none;width:fit-content;max-width:calc(100% - 110px)}"+
".pf-msg.on{opacity:1}body.reduce .pf-msg{transition:none}"+
".pf-st{position:absolute;left:0;top:0;right:0;bottom:0;display:flex;align-items:center;justify-content:center;background:rgba(40,30,70,.35);z-index:4}.pf-st[hidden]{display:none}"+
".pf-stc{background:#fff;border-radius:22px;padding:18px 22px;text-align:center;display:flex;flex-direction:column;gap:8px;align-items:center;max-width:280px}.pf-ste{font-size:3rem}.pf-str{display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:6px}";
  document.head.appendChild(s);
}

/* ---------- Grown-ups: try a test level ---------- */
function injectGU(){
  const v=$("#view"),a=A(),gu=v&&v.querySelector(".gu");if(!gu||!a||!a.S||gu.querySelector("#pf-sec"))return;
  const anchor=[...gu.querySelectorAll("h3")].find(h=>/^Settings/.test(h.textContent));if(!anchor)return;
  let cur="p";try{cur=a.band()}catch(e){}
  const B=(window.GT&&window.GT.BANDS)||{s:{label:"Seedlings"},p:{label:"Sprouts"},e:{label:"Explorers"}};
  anchor.insertAdjacentHTML("beforebegin",'<h3>🧭 Settings: Adventure levels (preview)</h3><div class="card" id="pf-sec"><p>Side-scrolling levels where your pet explores a small world. This is a preview: the levels are not on the map yet. Try a test level to see how it plays.</p><label for="pf-band">Try it as</label><select id="pf-band">'+["s","p","e"].map(k=>'<option value="'+k+'"'+(k===cur?" selected":"")+">"+esc((B[k]||{label:k}).label)+"</option>").join("")+'</select><div class="row" style="margin-top:10px"><button class="big" id="pf-try" type="button">▶ Try the test level</button></div><p class="muted" style="margin-top:8px">Seedlings get walking help and shorter levels. Sprouts and Explorers jump over the gaps themselves.</p></div>');
  $("#pf-try").onclick=()=>{const b=$("#pf-band").value;open(makeLevel(b),{band:b,onStation:()=>{try{a.toast("🏮 This is where the quest will open.")}catch(e){}exitTo(null)}})};
}
function start(){const v=$("#view");if(!v)return;new MutationObserver(injectGU).observe(v,{childList:true});injectGU()}
window.GTPlatformer={open,makeLevel,KN,close:()=>{teardown();ST=null},_step:step,_draw:draw,_jump:jump,_state:()=>ST,_alive:()=>!!ST&&!ST.done};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
