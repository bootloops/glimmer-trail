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
const KN={H:300,PET:46,WALK:120,ACCEL:900,GRAV:1900,JUMP:640,AIR:1.4,COYOTE:.12,BUFFER:.14,SWIPE_PX:36,SWIPE_MS:450,TAP_PX:12,LEAD:50,EASE:6,SQUASH:.18,BREATH_IN:3.5,BREATH_OUT:3.5,BREATHS:2,MSG_S:2.8,FALL_Y:380,NEAR_ST:34,PICK_R:34,EDGE:8,HOP_LOOK:12,HOP_REACH:118,RING_R:26,RING_LEAVE:70,REARM:90,ZONE_R:30,STICK_R:40,STICK_DEAD:.18,STICK_JUMP:.55,STICK_MIN:.45,SECRET_R:28,SECRETS:2,GIFT_CAP:2,SPARKLE_STEP:1,SPARKLE_SECRET:2,WATER:262,SURF:274,SWIM:90,SWIM_EDGE:16,CLIMB_T:.45,PUSH_T:.45,JUMPOUT_R:70,RESCUE_S:20,AUTO_S:1,HINT_S:6};
const DF=(k,b,base,o)=>window.GTDifficulty?window.GTDifficulty.n(k,b,base,o):base;
const reduced=()=>document.body.classList.contains("reduce")||(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const sfx=(inst,f,len,v)=>{try{if(window.GTAudio&&window.GTAudio.play&&window.GTAudio.isOn())window.GTAudio.play(inst,f,null,len,v)}catch(e){}};
const cue=k=>{try{if(window.GTAudio&&window.GTAudio.cue)window.GTAudio.cue(k)}catch(e){}};

/* ---------- controls: walking stick, tap and swipe, or both ---------- */
function ctlMode(band){
  let m="auto";try{m=A().S().settings.advControls||"auto"}catch(e){}
  if(m==="auto"){
    const touch=(window.matchMedia&&window.matchMedia("(pointer: coarse)").matches)||(navigator.maxTouchPoints||0)>0;
    m=touch?(band==="s"?"both":"stick"):"tap";
  }
  return {stick:m==="stick"||m==="both"||m==="all",tap:m==="tap"||m==="both"||m==="all",mode:m};
}
/* ---------- a level, made for the child's age group ---------- */
function makeLevel(band,opts){
  const segs=opts&&opts.segs?opts.segs:DF("rounds",band,5,{min:3,max:8}),gap=DF("range",band,64,{min:40,max:100}),nb=DF("qty",band,6,{min:4,max:10});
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
  if(p.climb)return;
  if(p.swim){swimJump();return}
  if(!p.air||p.coyote>0){p.vy=-KN.JUMP;p.air=true;p.coyote=0;S.buf=0;S.squash=-.6;sfx("chirp",660,.2,.05);hideHint()}
  else S.buf=KN.BUFFER;
}
function hideHint(){const h=$("#pf-hint");if(h&&!h.hidden)h.hidden=true}
function respawn(){
  const S=ST,p=S.pet;
  p.x=S.check.x;p.y=S.check.y;p.vx=0;p.vy=0;p.air=false;p.swim=0;p.climb=null;p.coyote=KN.COYOTE;S.target=null;S.falls++;S.blink=1;
  say("Whoops! A bubble floated you back. 🫧",true);sfx("bubble",520,.2,.05);
}
/* ---------- swimming: falling in the pond is a splash, not a restart ---------- */
function gapAt(L,x){
  let l=-1e9,r=1e9;
  L.plats.forEach(p=>{const e=p.x+p.w;if(e<=x&&e>l)l=e;if(p.x>=x&&p.x<r)r=p.x});
  return {l:l<-1e8?0:l,r:r>1e8?L.w:r};
}
function edgePlat(L,g,side){return L.plats.find(q=>side<0?Math.abs(q.x+q.w-g.l)<1:Math.abs(q.x-g.r)<1)||null}
function enterWater(S){
  const L=S.L,p=S.pet;
  const on=L.plats.find(q=>p.x>q.x&&p.x<q.x+q.w);
  if(on)p.x=(p.x-on.x<on.x+on.w-p.x)?on.x-12:on.x+on.w+12;
  const g=gapAt(L,p.x);
  p.x=clamp(p.x,g.l+10,g.r-10);
  p.swim=1;p.swimT=0;p.pushT=0;p.hinted=0;p.vy=0;p.vx*=.3;p.air=true;p.coyote=0;S.target=null;S.falls++;
  S.ripples.push({x:p.x,y:KN.WATER+2,t:0});
  sfx("bubble",300,.25,.07);
  say("Splash! Swim to the side and climb out. 💦",true);
}
function startClimb(S,side){
  const L=S.L,p=S.pet,g=gapAt(L,p.x),pl=edgePlat(L,g,side);
  if(!pl){respawn();p.swim=0;return}
  p.climb={t:0,x0:p.x,y0:p.y,x1:side<0?pl.x+pl.w-16:pl.x+16,y1:pl.y};p.face=side;S.target=null;
  sfx("chirp",560,.15,.05);
}
function swimJump(){
  const S=ST;if(!S||S.done||S.popup)return;
  const L=S.L,p=S.pet;if(p.climb)return;
  const g=gapAt(L,p.x),c=[],lp=edgePlat(L,g,-1),rp=edgePlat(L,g,1);
  if(lp&&p.x-g.l<=KN.JUMPOUT_R)c.push({s:-1,d:p.x-g.l,pl:lp});
  if(rp&&g.r-p.x<=KN.JUMPOUT_R)c.push({s:1,d:g.r-p.x,pl:rp});
  if(!c.length){S.ripples.push({x:p.x,y:KN.WATER+2,t:0});say("Swim next to the land, then jump out! 💦",true);return}
  c.sort((a,b)=>a.d-b.d);const j=c.find(q=>q.s===p.face)||c[0];
  p.swim=0;p.air=true;p.coyote=0;p.vy=-KN.JUMP*1.05;p.face=j.s;S.buf=0;
  S.target=j.s<0?j.pl.x+j.pl.w-40:j.pl.x+40;
  S.ripples.push({x:p.x,y:KN.WATER+2,t:0});sfx("chirp",700,.2,.05);hideHint();
}
function stepWater(S,dt,dir){
  const L=S.L,p=S.pet;
  if(p.climb){
    const c=p.climb;c.t+=dt;const u=Math.min(1,c.t/KN.CLIMB_T);
    p.x=c.x0+(c.x1-c.x0)*u;p.y=c.y0+(c.y1-c.y0)*u-Math.sin(u*Math.PI)*22;p.vx=0;p.vy=0;
    if(u>=1){p.climb=null;p.swim=0;p.air=false;p.x=c.x1;p.y=c.y1;p.coyote=KN.COYOTE;S.squash=1;say("Nice climb! 🌟",true);sfx("chirp",740,.2,.05)}
    return;
  }
  p.swimT+=dt;
  const g=gapAt(L,p.x),lo=g.l+10,hi=g.r-10,lp=edgePlat(L,g,-1),rp=edgePlat(L,g,1);
  if(S.assist&&p.swimT>KN.AUTO_S&&S.target==null&&!S.keys.l&&!S.keys.r){
    const goL=lp&&(!rp||p.x-g.l<=g.r-p.x);S.target=goL?lo:hi;
  }
  if(p.swimT>KN.RESCUE_S){
    const side=(lp&&(!rp||p.x-g.l<=g.r-p.x))?-1:1;
    say("A friendly bubble lifts you out. 🫧",true);startClimb(S,side);return;
  }
  if(!p.hinted&&p.swimT>KN.HINT_S){p.hinted=1;say("Tap next to the land, or press ⬆ near it to jump out.",true)}
  const want=dir*(S.amag||1)*KN.SWIM,ac=KN.ACCEL*dt;
  p.vx=p.vx<want?Math.min(want,p.vx+ac):Math.max(want,p.vx-ac);
  p.x=clamp(p.x+p.vx*dt,lo,hi);
  const atL=!!lp&&p.x<=g.l+KN.SWIM_EDGE,atR=!!rp&&p.x>=g.r-KN.SWIM_EDGE;
  const push=(atL&&(dir<0||S.assist))||(atR&&(dir>0||S.assist));
  p.pushT=push?p.pushT+dt:0;
  if(p.pushT>(S.assist?.25:KN.PUSH_T)){startClimb(S,atL?-1:1);return}
  const ty=KN.SURF+(reduced()?0:Math.sin(S.t*3)*2);
  p.y+=(ty-p.y)*Math.min(1,8*dt);p.vy=0;
}
function showStation(){
  const S=ST;S.popup=true;S.target=null;S.pet.vx=0;S.stick.ax=0;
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
  let dir=0,amag=1;
  if(S.keys.l)dir-=1;if(S.keys.r)dir+=1;
  if(!dir&&S.stick&&S.stick.on&&S.stick.ax){dir=S.stick.ax<0?-1:1;amag=Math.max(KN.STICK_MIN,Math.abs(S.stick.ax))}
  S.amag=amag;
  if(S.popup){dir=0;S.target=null}
  else if(dir!==0)S.target=null;
  else if(S.target!=null){const dx=S.target-p.x;if(Math.abs(dx)<5)S.target=null;else dir=Math.sign(dx)}
  const want=dir*amag*KN.WALK*(p.air?KN.AIR:1),ac=KN.ACCEL*dt;
  p.vx=p.vx<want?Math.min(want,p.vx+ac):Math.max(want,p.vx-ac);
  if(dir!==0)p.face=dir;
  if(p.climb||p.swim)stepWater(S,dt,dir);
  else{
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
  if(!landed&&p.vy>0&&p.y>=KN.SURF-4)enterWater(S);
  if(S.buf>0){S.buf-=dt;if(!p.air||p.coyote>0)jump()}
  if(p.y>KN.FALL_Y)respawn();
  }
  S.squash+=(0-S.squash)*Math.min(1,dt*7);
  p.bob+=dt*Math.abs(p.vx)*.09;
  /* checkpoints, bubbles */
  L.checks.forEach(c=>{if(p.x>=c.x&&c.x>S.check.x&&!p.air)S.check=c});
  L.bubbles.forEach(b=>{
    if(b.got)return;
    if(Math.hypot(p.x-b.x,(p.y-KN.PET*.5)-b.y)<KN.PICK_R){
      b.got=1;S.got++;if(S.quest)S.quest.bub=S.got;S.pops.push({x:b.x,y:b.y,t:0});sfx("bubble",700+(S.got%5)*60,.12,.05);updateChips();
      if(S.got===L.bubbles.length)say("You found every bubble! ✨",true);
    }
  });
  S.pops=S.pops.filter(q=>(q.t+=dt)<.5);
  S.floats=S.floats.filter(f=>(f.t+=dt)<1.3);
  sceneStep(S,dt);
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
  if(S.armed&&sd<KN.NEAR_ST&&!p.air&&!S.popup&&!S.quest)showStation();
  if(S.quest)questStep(S,dt);
  /* the camera */
  const vw=S.vw/S.sc,aim=p.x-vw/2+p.face*KN.LEAD;
  S.cam=reduced()?clamp(aim,0,Math.max(0,L.w-vw)):clamp(S.cam+(aim-S.cam)*Math.min(1,KN.EASE*dt),0,Math.max(0,L.w-vw));
}
function updateChips(){
  const S=ST;if(!S)return;
  const c=$("#pf-count");if(c)c.textContent="🫧 "+S.got+" of "+S.L.bubbles.length;
  const m=$("#pf-calm");if(m)m.textContent=S.quest?"🏮 "+S.quest.done+" of "+S.quest.n:"🪷 "+S.calm+" of "+S.L.rings.length;
}

/* ---------- drawing ---------- */
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}

/* ---------- scenery: trees, flowers, clouds, birds, animals and the seasons (ADVENTURE_PLAN.md, step 3) ---------- */
const SC={CLOUDS:6,BIRDS:3,PARTS:26,TREE_EVERY:170,FLOWERS:9,SCARE:90,PERCH_SCARE:110,HOP:70,FISH_MIN:5,FISH_MAX:9};
const SEA={
 spring:{name:"Spring",sky:["#bfe0f7","#f7dff0","#fff1e4"],hill:["#d7ecdc","#bfe3cc"],land:"#9bd86f",hi:"#b8e68f",soil:"#b4a6d4",water:"#9adbea",leaf:["#f7b7d2","#fbd3e4","#9bd86f"],trunk:"#8b6a54",part:"petal",sun:"rgba(255,236,170,",flowers:["#ff9ac4","#ffffff","#ffd75e","#b48cff"]},
 summer:{name:"Summer",sky:["#9fd3f7","#d7ecfb","#fff1c4"],hill:["#cfe9c6","#a9dc9f"],land:"#79c85f",hi:"#94dc78",soil:"#a99bcc",water:"#8fd6e8",leaf:["#4fae5a","#62c06a","#7ad07c"],trunk:"#7b5a44",part:"pollen",sun:"rgba(255,230,140,",flowers:["#ffd23f","#ff6b6b","#b48cff","#ffffff"]},
 autumn:{name:"Autumn",sky:["#f2c7a5","#f9e0c6","#fff0d8"],hill:["#efd2a8","#e7b98a"],land:"#b9c86a",hi:"#d0d97f",soil:"#b39a8a",water:"#9ecfd6",leaf:["#f08a3c","#e65f4a","#f4c04a"],trunk:"#7a5a46",part:"leaf",sun:"rgba(255,200,120,",flowers:["#f08a3c","#e65f4a","#f4c04a"]},
 winter:{name:"Winter",sky:["#c5d3f2","#e6e5f8","#f7f1fa"],hill:["#eef0fb","#dde4f6"],land:"#eef3fb",hi:"#ffffff",soil:"#a9b5d6",water:"#a6d3e6",leaf:["#ffffff"],trunk:"#6e5a52",part:"snow",sun:"rgba(255,255,255,",flowers:[]}
};
function seasonNow(){
  let s="auto";try{s=A().S().settings.advSeason||"auto"}catch(e){}
  if(SEA[s])return s;
  try{const g=window.GTSeason&&window.GTSeason.season&&window.GTSeason.season();if(SEA[g])return g}catch(e){}
  const m=new Date().getMonth();
  return m>=2&&m<=4?"spring":m>=5&&m<=7?"summer":m>=8&&m<=10?"autumn":"winter";
}
function rng(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const EMF='system-ui,"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
function em(c,ch,x,y,size,flip,al){c.save();c.globalAlpha=al==null?1:al;c.translate(x,y);if(flip)c.scale(-1,1);c.font=size+"px "+EMF;c.textAlign="center";c.textBaseline="alphabetic";c.fillText(ch,0,0);c.restore()}
function blob(c,x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
function buildScene(L,sea,seed){
  const r=rng(seed),R=(a,b)=>a+(b-a)*r(),P=SEA[sea],sc={sea,lk:L.look||{},clouds:[],far:[],props:[],pads:[],reeds:[],ducks:[],birds:[],parts:[],crit:[],perch:[],flies:[],fish:{t:3,x:0,y:0,s:0,k:0}};
  for(let i=0;i<SC.CLOUDS;i++)sc.clouds.push({x:R(0,1100),y:R(14,90),s:R(.7,1.4),sp:R(4,9)});
  for(let x=0;x<L.w*.45+700;x+=R(55,90))sc.far.push({x,h:R(46,96),k:r()<.35?1:0});
  for(let i=0;i<(sea==="winter"?2:SC.BIRDS);i++)sc.birds.push({x:R(0,1200),y:R(36,110),sp:R(14,24),ph:R(0,6)});
  for(let i=0;i<SC.PARTS;i++)sc.parts.push({x:R(0,900),y:R(0,600),sp:R(18,40),dr:R(-12,12),ph:R(0,6.3),sz:R(1.6,3.6),c:Math.floor(r()*3)});
  const avoid=(x)=>Math.abs(x-L.start.x-70)<46||Math.abs(x-L.station.x)<70;
  L.plats.forEach((p,i)=>{
    const nT=Math.max(1,Math.floor(p.w/SC.TREE_EVERY));
    for(let k=0;k<nT;k++){
      const x=p.x+40+(p.w-80)*((k+.5)/nT)+R(-18,18);if(avoid(x))continue;
      const t={t:"tree",x,y:p.y,h:R(86,128),k:sea==="winter"?(r()<.7?1:0):(r()<.3?1:0),sw:R(0,6)};
      sc.props.push(t);
      if(i>0&&sc.perch.length<3&&r()<.6)t.bird={s:0,t:0},sc.perch.push(t);
    }
    for(let k=0;k<2;k++){const x=p.x+R(24,p.w-24);if(!avoid(x))sc.props.push({t:"bush",x,y:p.y,r:R(10,15)})}
    if(sea==="spring"||sea==="summer"){const n=Math.round(SC.FLOWERS*p.w/320);for(let k=0;k<n;k++){const x=p.x+R(12,p.w-12);if(!avoid(x))sc.props.push({t:"flower",x,y:p.y,c:P.flowers[Math.floor(r()*P.flowers.length)],h:R(10,17),ph:R(0,6)})}}
    if(sea==="autumn"){for(let k=0;k<2;k++){const x=p.x+R(20,p.w-20);if(!avoid(x))sc.props.push({t:"mush",x,y:p.y,s:R(.8,1.2)})}if(r()<.7){const x=p.x+R(30,p.w-30);if(!avoid(x))sc.props.push({t:"em",ch:"🎃",x,y:p.y,s:20})}}
    if(sea==="winter"){for(let k=0;k<3;k++){const x=p.x+R(16,p.w-16);if(!avoid(x))sc.props.push({t:"mound",x,y:p.y,w:R(18,34)})}}
    for(let k=0;k<Math.round(p.w/45);k++)sc.props.push({t:"grass",x:p.x+R(6,p.w-6),y:p.y,h:R(5,10)});
    if(r()<.6)sc.props.push({t:"rock",x:p.x+R(20,p.w-20),y:p.y,w:R(8,14)});
  });
  if(sea==="winter"&&L.plats.length>2){const p=L.plats[2];sc.props.push({t:"em",ch:"⛄",x:p.x+p.w*.28,y:p.y,s:34})}
  const sx=L.start.x+70;sc.props.push({t:"sign",x:sx,y:L.plats[0].y});
  for(let x=60;x<L.w;x+=R(90,150))sc.pads.push({x,y:R(266,276),r:R(11,16),f:r()<.5,ph:R(0,6)});
  L.plats.slice(0,-1).forEach((p,i)=>{const n=L.plats[i+1],e=p.x+p.w,g=n.x-e;sc.reeds.push({x:e+R(5,14),h:R(26,40),ph:R(0,6)},{x:n.x-R(5,14),h:R(24,38),ph:R(0,6)});if(i%2===0)sc.ducks.push({x:e+g/2,g,ph:R(0,6)})});
  const fr=sc.pads.filter(p=>p.x>300&&p.x<L.w-300)[1];if(fr)sc.frog={pad:fr,s:0,t:0,ox:0,oy:0};
  const ce=(L.look&&L.look.crit)||(sea==="autumn"?"🐿️":"🐇");
  [1,3].forEach(i=>{const p=L.plats[i];if(p&&(sea!=="summer"||i===1)){const x=p.x+p.w*(i===1?.72:.3);if(!avoid(x))sc.crit.push({ch:ce,p,x,y:p.y,s:0,t:0,dir:1})}});
  if(sea==="summer")for(let i=0;i<12;i++)sc.flies.push({x:R(0,L.w),y:R(150,250),ph:R(0,6),k:i%3===0?"🦋":""});
  if(sea==="spring")for(let i=0;i<4;i++)sc.flies.push({x:R(0,L.w),y:R(170,230),ph:R(0,6),k:"🦋"});
  if(L.look&&L.look.extra){const r2=rng(seed+99);L.plats.forEach((p,i)=>{if(i===0)return;L.look.extra.forEach((k,j)=>{if(r2()<.7){const x=p.x+40+r2()*(p.w-80);if(!avoid(x))sc.props.push(k==="book"?{t:"em",ch:"📚",x,y:p.y,s:20}:{t:"cairn",x,y:p.y,h:10+r2()*8})}})})}
  return sc;
}
function sceneStep(S,dt){
  const n=S.scn;if(!n||reduced())return;
  const px=S.pet.x;
  n.perch.forEach(t=>{const b=t.bird,d=Math.abs(px-t.x);
    if(b.s===0&&d<SC.PERCH_SCARE){b.s=1;b.t=0}
    else if(b.s===1){b.t+=dt;if(b.t>3){b.s=2;b.t=0}}
    else if(b.s===2){if(d>260){b.t+=dt;if(b.t>5){b.s=0;b.t=0}}else b.t=0}});
  const f=n.frog;
  if(f){const d=Math.abs(px-f.pad.x);
    if(f.s===0&&d<SC.SCARE){f.s=1;f.t=0}
    else if(f.s===1){f.t+=dt;if(f.t>.8){f.s=2;f.t=0}}
    else if(f.s===2){if(d>150){f.t+=dt;if(f.t>4){f.s=0}}else f.t=0}}
  n.crit.forEach(c=>{const d=px-c.x;
    if(c.s===0&&Math.abs(d)<SC.SCARE&&Math.abs(S.pet.y-c.y)<30){c.s=1;c.t=0;c.dir=d>0?-1:1;c.x0=c.x;c.tx=Math.max(c.p.x+14,Math.min(c.p.x+c.p.w-14,c.x+c.dir*SC.HOP))}
    else if(c.s===1){c.t+=dt;const u=Math.min(1,c.t/.6);c.x=c.x0+(c.tx-c.x0)*u;if(u>=1)c.s=0}});
  const fi=n.fish;fi.t-=dt;
  if(fi.s===0&&fi.t<=0){fi.s=1;fi.k=0;fi.x=S.cam+(S.vw/S.sc)*(.2+.6*((S.t*.37)%1));fi.y=266}
  else if(fi.s===1){fi.k+=dt;if(fi.k>.9){fi.s=0;fi.t=SC.FISH_MIN+((S.t*7)%1)*(SC.FISH_MAX-SC.FISH_MIN)}}
}
function tree(c,t,sea,time,rm){
  const P=SEA[sea],x=t.x,y=t.y,h=t.h,sway=rm?0:Math.sin(time*.9+t.sw)*1.5;
  c.fillStyle=P.trunk;
  if(t.k===1){
    c.fillRect(x-3,y-h*.22,6,h*.22);
    const cols=sea==="winter"?["#7fb59c","#93c4ac"]:sea==="autumn"?["#6aa06a","#7db27a"]:["#4f9a67","#62ad78"];
    for(let i=0;i<3;i++){const w=h*.3-i*h*.055,yy=y-h*.16-i*h*.25,tipx=x+sway*(i+1)*.4;
      c.fillStyle=cols[i%2];c.beginPath();c.moveTo(tipx,yy-h*.34);c.lineTo(x+w,yy);c.lineTo(x-w,yy);c.closePath();c.fill();
      if(sea==="winter"){c.fillStyle="#fff";c.beginPath();c.moveTo(tipx,yy-h*.34);c.lineTo(tipx+w*.55,yy-h*.34+w*.9);c.quadraticCurveTo(tipx,yy-h*.34+w*.6,tipx-w*.55,yy-h*.34+w*.9);c.closePath();c.fill()}}
  }else{
    c.fillRect(x-4,y-h*.5,8,h*.5);
    if(sea==="winter"){
      c.strokeStyle=P.trunk;c.lineWidth=3;c.lineCap="round";
      [[-1,.9],[1,.8],[-1,.65],[1,.55]].forEach(([d,u])=>{c.beginPath();c.moveTo(x,y-h*u*.55);c.lineTo(x+d*h*.28+sway,y-h*u*.55-h*.2);c.stroke()});
      c.fillStyle="#fff";[[-.28,.78],[.28,.72],[0,1]].forEach(([dx,u])=>{c.beginPath();c.ellipse(x+dx*h+sway,y-h*u*.78,9,3.5,0,0,Math.PI*2);c.fill()});
    }else{
      const L0=P.leaf,cy=y-h*.66;
      blob(c,x-h*.16+sway,cy+h*.06,h*.2,L0[0]);blob(c,x+h*.17+sway,cy+h*.05,h*.19,L0[1%L0.length]);blob(c,x+sway,cy-h*.1,h*.24,L0[2%L0.length]);blob(c,x-h*.02+sway,cy+h*.08,h*.2,L0[0]);
      if(sea==="spring"){c.fillStyle="#fff";[[-.12,.02],[.14,-.1],[.02,.16]].forEach(([dx,dy])=>{c.beginPath();c.arc(x+dx*h+sway,cy+dy*h,2.2,0,Math.PI*2);c.fill()})}
    }
  }
}
function prop(c,q,sea,time,rm){
  const P=SEA[sea];
  if(q.t==="bush"){blob(c,q.x-q.r*.6,q.y-q.r*.5,q.r*.7,sea==="winter"?"#8fbba6":sea==="autumn"?"#8aa85e":"#4fae5a");blob(c,q.x+q.r*.5,q.y-q.r*.6,q.r*.8,sea==="winter"?"#9cc7b2":sea==="autumn"?"#9ab86a":"#62c06a");blob(c,q.x,q.y-q.r*.9,q.r*.75,sea==="winter"?"#a7d0bb":sea==="autumn"?"#a8c474":"#76d07d");if(sea==="winter"){c.fillStyle="#fff";c.beginPath();c.ellipse(q.x,q.y-q.r*1.55,q.r*.7,q.r*.28,0,0,Math.PI*2);c.fill();blob(c,q.x+3,q.y-q.r*.8,1.8,"#e5484d");blob(c,q.x-4,q.y-q.r*.6,1.8,"#e5484d")}}
  else if(q.t==="flower"){const sw=rm?0:Math.sin(time*1.6+q.ph)*1.2;c.strokeStyle="#5aa84a";c.lineWidth=2;c.beginPath();c.moveTo(q.x,q.y);c.lineTo(q.x+sw,q.y-q.h);c.stroke();for(let i=0;i<5;i++){const a=i*Math.PI*2/5;blob(c,q.x+sw+Math.cos(a)*3.2,q.y-q.h+Math.sin(a)*3.2,2.4,q.c)}blob(c,q.x+sw,q.y-q.h,2,"#fff2a8")}
  else if(q.t==="mush"){c.fillStyle="#fff1de";c.fillRect(q.x-2*q.s,q.y-6*q.s,4*q.s,6*q.s);c.fillStyle="#e5484d";c.beginPath();c.ellipse(q.x,q.y-6*q.s,7*q.s,5*q.s,0,Math.PI,0);c.fill();blob(c,q.x-2*q.s,q.y-8*q.s,1.3,"#fff");blob(c,q.x+2.5*q.s,q.y-7.5*q.s,1.1,"#fff")}
  else if(q.t==="mound"){c.fillStyle="#fff";c.beginPath();c.ellipse(q.x,q.y-1,q.w,q.w*.28,0,Math.PI,0);c.fill()}
  else if(q.t==="grass"){c.strokeStyle=sea==="winter"?"#c9d8ee":sea==="autumn"?"#a9b85a":"#5fb94e";c.lineWidth=1.6;c.lineCap="round";c.beginPath();c.moveTo(q.x-2,q.y);c.lineTo(q.x-3,q.y-q.h);c.moveTo(q.x,q.y);c.lineTo(q.x,q.y-q.h*1.2);c.moveTo(q.x+2,q.y);c.lineTo(q.x+3.5,q.y-q.h*.9);c.stroke()}
  else if(q.t==="rock"){c.fillStyle=sea==="winter"?"#c3cde0":"#b5b0c4";c.beginPath();c.ellipse(q.x,q.y-3,q.w,q.w*.5,0,Math.PI,0);c.closePath();c.fill();if(sea==="winter"){c.fillStyle="#fff";c.beginPath();c.ellipse(q.x,q.y-q.w*.5-2,q.w*.7,2.5,0,0,Math.PI*2);c.fill()}}
  else if(q.t==="em")em(c,q.ch,q.x,q.y,q.s,false);
  else if(q.t==="cairn"){c.fillStyle="#b5b0c4";[[0,0,9],[0,-7,7],[0,-13,5]].forEach(([dx,dy,r],i)=>{c.beginPath();c.ellipse(q.x+dx,q.y-3+dy*1,r*(1+q.h/40),r*.55,0,0,Math.PI*2);c.fill();c.fillStyle=i?"#cfc9dc":"#a9a3bd"})}
  else if(q.t==="sign"){c.fillStyle="#8b6a54";c.fillRect(q.x-2,q.y-34,4,34);c.fillStyle="#d8b48a";rr(c,q.x-20,q.y-44,40,20,5);c.fill();c.strokeStyle="#8b6a54";c.lineWidth=2;c.stroke();c.fillStyle="#6b4a3a";c.beginPath();c.moveTo(q.x-11,q.y-36);c.lineTo(q.x+5,q.y-36);c.lineTo(q.x+5,q.y-41);c.lineTo(q.x+14,q.y-34);c.lineTo(q.x+5,q.y-27);c.lineTo(q.x+5,q.y-32);c.lineTo(q.x-11,q.y-32);c.closePath();c.fill()}
}
function skyAndFar(S,c,W,H,sc,rm,P){
  const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,P.sky[0]);g.addColorStop(.6,P.sky[1]);g.addColorStop(1,P.sky[2]);c.fillStyle=g;c.fillRect(0,0,W,H);
  if(S.scn.lk.tint){c.fillStyle=S.scn.lk.tint;c.fillRect(0,0,W,H)}
  const sg=c.createRadialGradient(W*.82,46*sc,2,W*.82,46*sc,70*sc);sg.addColorStop(0,P.sun+".9)");sg.addColorStop(1,P.sun+"0)");c.fillStyle=sg;c.beginPath();c.arc(W*.82,46*sc,70*sc,0,Math.PI*2);c.fill();
  const t=rm?0:S.t,n=S.scn;
  n.clouds.forEach(k=>{const span=W+500*sc,sx=(((k.x*sc-S.cam*sc*.12+t*k.sp*sc)%span)+span)%span-200*sc,y=k.y*sc,s=k.s*sc;c.fillStyle=S.scn.sea==="winter"?"rgba(255,255,255,.85)":"rgba(255,255,255,.8)";
    [[0,0,22],[24,-6,18],[-22,-3,16],[44,3,13],[-40,4,12]].forEach(([dx,dy,r])=>{c.beginPath();c.arc(sx+dx*s,y+dy*s,r*s,0,Math.PI*2);c.fill()});c.fillRect(sx-40*s,y+2*s,84*s,14*s)});
  const layer=(f,col,amp,base)=>{c.fillStyle=col;c.beginPath();c.moveTo(0,H);for(let x=0;x<=W+20;x+=20){const wx=x/sc+(rm?0:S.cam*f);c.lineTo(x,(base-Math.sin(wx*.012)*amp-Math.sin(wx*.031)*amp*.4)*sc)}c.lineTo(W,H);c.closePath();c.fill()};
  layer(.25,P.hill[0],34,170);
  n.far.forEach(f=>{const sx=(f.x-S.cam*.45)*sc;if(sx<-40||sx>W+40)return;
    if(n.lk.far==="mountains"){
      /* each mountain has a lit left side, a shaded right side and a snow cap with a jagged edge, so it reads as a mountain even when they overlap */
      const b2=200*sc,h2=f.h*sc*(f.k?1.15:1.5),w2=h2*.55,win=n.sea==="winter",ch=h2*.26,cw=w2*.26;
      c.fillStyle=win?"#c6d2ee":"#aebfd6";c.beginPath();c.moveTo(sx,b2-h2);c.lineTo(sx+w2,b2);c.lineTo(sx-w2,b2);c.closePath();c.fill();
      c.fillStyle=win?"#a9b9dc":"#8ea4c2";c.beginPath();c.moveTo(sx,b2-h2);c.lineTo(sx+w2,b2);c.lineTo(sx+w2*.1,b2);c.lineTo(sx-w2*.05,b2-h2*.45);c.closePath();c.fill();
      c.fillStyle="#fff";c.beginPath();c.moveTo(sx,b2-h2);c.lineTo(sx+cw,b2-h2+ch);c.lineTo(sx+cw*.45,b2-h2+ch*.78);c.lineTo(sx,b2-h2+ch*1.05);c.lineTo(sx-cw*.5,b2-h2+ch*.78);c.lineTo(sx-cw,b2-h2+ch);c.closePath();c.fill();return}c.fillStyle=n.sea==="winter"?"#d5def2":n.sea==="autumn"?"#e0b988":"#bcdcc9";const base=(190+Math.sin((f.x)*.02)*8)*sc,h=f.h*sc*.8;
    if(f.k){c.beginPath();c.moveTo(sx,base-h);c.lineTo(sx+h*.3,base);c.lineTo(sx-h*.3,base);c.closePath();c.fill()}else{c.beginPath();c.arc(sx,base-h*.55,h*.34,0,Math.PI*2);c.fill();c.fillRect(sx-2*sc,base-h*.3,4*sc,h*.3)}});
  layer(.5,P.hill[1],26,205);
  n.birds.forEach(b=>{const span=W+260*sc,sx=(((b.x*sc+t*b.sp*sc-S.cam*sc*.2)%span)+span)%span-130*sc,y=(b.y+(rm?0:Math.sin(t*3+b.ph)*5))*sc;em(c,n.lk.bird||"🐦",sx,y,16*sc,true,.85)});
}
function worldScenery(S,c,P,sea,rm,when){
  const n=S.scn,t=rm?0:S.t,L=S.L;
  if(when==="water"){
    n.pads.forEach(p=>{c.fillStyle="#6fbf73";c.beginPath();c.ellipse(p.x,p.y+(rm?0:Math.sin(t*1.2+p.ph)*1),p.r,p.r*.38,0,0,Math.PI*2);c.fill();if(p.f&&sea!=="winter")blob(c,p.x+3,p.y-3,3.2,sea==="autumn"?"#f4c04a":"#ff9ac4")});
    n.reeds.forEach(r=>{const sw=rm?0:Math.sin(t*1.3+r.ph)*3;c.strokeStyle="#6aa65a";c.lineWidth=2.4;c.lineCap="round";c.beginPath();c.moveTo(r.x,288);c.quadraticCurveTo(r.x+sw*.5,288-r.h*.5,r.x+sw,288-r.h);c.stroke();c.fillStyle="#8a5a3c";c.fillRect(r.x+sw-2,288-r.h-8,4,10)});
    n.ducks.forEach(d=>{const x=d.x+(rm?0:Math.sin(t*.25+d.ph)*d.g*.28),f=Math.cos(t*.25+d.ph)>0;em(c,n.lk.duck||"🦆",x,276+(rm?0:Math.sin(t*1.6+d.ph)*1.2),20,f)});
    const f=n.frog;if(f){const px=f.pad.x,py=f.pad.y;if(f.s===0)em(c,n.lk.frog||"🐸",px,py-1,18,false);else if(f.s===1){const u=Math.min(1,f.t/.8);em(c,n.lk.frog||"🐸",px+u*26,py-Math.sin(u*Math.PI)*34+u*14,18,false,1-u*.4)}}
    const fi=n.fish;if(fi.s===1){const u=fi.k/.9,y=fi.y-Math.sin(u*Math.PI)*46;em(c,n.lk.fish||"🐟",fi.x+u*30,y,16,true);c.globalAlpha=Math.max(0,1-Math.abs(u-.05)*8)*.7+Math.max(0,1-Math.abs(u-.95)*8)*.7;c.strokeStyle="#fff";c.lineWidth=2;c.beginPath();c.ellipse(fi.x+(u<.5?0:30),267,6+u*8,2.4,0,0,Math.PI*2);c.stroke();c.globalAlpha=1}
    if(sea==="summer")n.flies.filter(q=>!q.k).forEach(q=>{const a=.35+.65*Math.max(0,Math.sin(t*2+q.ph)),x=q.x+(rm?0:Math.sin(t*.6+q.ph)*14),y=q.y+(rm?0:Math.cos(t*.8+q.ph)*8);c.fillStyle="rgba(255,244,150,"+(a*.35)+")";c.beginPath();c.arc(x,y,7,0,Math.PI*2);c.fill();c.fillStyle="rgba(255,250,200,"+a+")";c.beginPath();c.arc(x,y,1.8,0,Math.PI*2);c.fill()});
  }else if(when==="land"){
    const st=L.station;const bg=c.createLinearGradient(0,0,0,st.y-40);bg.addColorStop(0,"rgba(255,226,122,0)");bg.addColorStop(1,"rgba(255,226,122,.30)");c.fillStyle=bg;c.fillRect(st.x-16,0,32,st.y-40);
    if(L.band==="s"||L.band==="p"){c.save();c.setLineDash([1,9]);c.lineCap="round";c.lineWidth=4;c.strokeStyle="rgba(255,255,255,.75)";L.plats.slice(0,-1).forEach((p,i)=>{const nx=L.plats[i+1],x0=p.x+p.w-4,y0=p.y-8,x1=nx.x+4,y1=nx.y-8,top=Math.min(y0,y1)-60;c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo((x0+x1)/2,top*2-(y0+y1)/2,x1,y1);c.stroke()});c.restore()}
  }else if(when==="back"){
    n.props.forEach(q=>{if(q.t==="tree")tree(c,q,sea,t,rm)});
    n.props.forEach(q=>{if(q.t!=="tree")prop(c,q,sea,t,rm)});
    n.perch.forEach(q=>{const b=q.bird;if(b.s===0)em(c,n.lk.perch||"🐦",q.x-q.h*.08,q.y-q.h*.82,15,false);else if(b.s===1){const u=b.t/3;em(c,n.lk.perch||"🐦",q.x-q.h*.08+u*140,q.y-q.h*.82-u*95,15,true,1-u)}});
    n.crit.forEach(q=>{const hop=q.s===1?Math.sin(Math.min(1,q.t/.6)*Math.PI*3)*Math.abs(Math.sin(Math.min(1,q.t/.6)*Math.PI*3))*9:0;em(c,q.ch,q.x,q.y-Math.abs(hop),20,q.dir>0&&q.s===1||(q.s===0&&false))});
    n.flies.filter(q=>q.k).forEach(q=>{const x=q.x+(rm?0:Math.sin(t*.9+q.ph)*30),y=q.y+(rm?0:Math.cos(t*1.3+q.ph)*14);em(c,q.k,x,y,14,false,.95)});
  }
}
function particles(S,c,W,H,sc,rm,P){
  const n=S.scn,t=rm?0:S.t;
  n.parts.forEach(p=>{
    const x=(((p.x*sc+t*p.dr*sc+(rm?0:Math.sin(t+p.ph)*14*sc))%(W+40))+W+40)%(W+40)-20,y=(((p.y*sc+t*p.sp*sc*(P.part==="pollen"?-.25:1))%(H+40))+H+40)%(H+40)-20;
    if(P.part==="snow"){c.fillStyle="rgba(255,255,255,.9)";c.beginPath();c.arc(x,y,p.sz*sc*.8,0,Math.PI*2);c.fill()}
    else if(P.part==="petal"){c.fillStyle=p.c?"rgba(255,182,210,.9)":"rgba(255,222,236,.9)";c.beginPath();c.ellipse(x,y,3.4*sc,1.8*sc,t*2+p.ph,0,Math.PI*2);c.fill()}
    else if(P.part==="leaf"){c.fillStyle=["#f08a3c","#e65f4a","#f4c04a"][p.c];c.beginPath();c.ellipse(x,y,4*sc,2*sc,t*1.5+p.ph,0,Math.PI*2);c.fill()}
    else{c.fillStyle="rgba(255,244,170,.7)";c.beginPath();c.arc(x,y,p.sz*sc*.5,0,Math.PI*2);c.fill()}
  });
}
function draw(){
  const S=ST;if(!S||!S.ctx)return;
  const c=S.ctx,L=S.L,sc=S.sc,dpr=S.dpr,W=S.vw,H=S.vh,rm=reduced(),n=S.scn,sea=n.sea,P=SEA[sea];
  c.setTransform(dpr,0,0,dpr,0,0);
  skyAndFar(S,c,W,H,sc,rm,P);
  c.setTransform(dpr*sc,0,0,dpr*sc,-S.cam*dpr*sc,0);
  const t=S.t;
  c.fillStyle=(n.sea!=="winter"&&n.lk.water)||P.water;c.fillRect(S.cam-10,262,W/sc+20,H/sc-250);
  c.strokeStyle="rgba(255,255,255,.55)";c.lineWidth=2;
  for(let x=Math.floor(S.cam/40)*40;x<S.cam+W/sc+40;x+=40){c.beginPath();c.arc(x,268+(rm?0:Math.sin(t*1.4+x)*1.5),9,Math.PI,0);c.stroke()}
  worldScenery(S,c,P,sea,rm,"water");
  L.plats.forEach(p=>{
    c.fillStyle=P.soil;rr(c,p.x,p.y,p.w,150,14);c.fill();
    c.fillStyle=P.land;rr(c,p.x-4,p.y-6,p.w+8,16,8);c.fill();
    c.fillStyle=sea==="winter"?"rgba(150,170,210,.25)":"rgba(255,255,255,.25)";rr(c,p.x+8,p.y-4,p.w-16,4,2);c.fill();
    if(sea==="winter"){c.fillStyle="#e6f1fb";for(let x=p.x+10;x<p.x+p.w-6;x+=28){c.beginPath();c.moveTo(x,p.y+9);c.lineTo(x+4,p.y+9);c.lineTo(x+2,p.y+9+6+((x*7)%7));c.closePath();c.fill()}}
  });
  worldScenery(S,c,P,sea,rm,"land");
  if(S.pet.swim&&!S.pet.climb){const g=gapAt(L,S.pet.x),bo=rm?0:Math.sin(t*5)*3;c.strokeStyle="#fff";c.lineWidth=3;c.lineCap="round";c.lineJoin="round";[[-1,g.l+8],[1,g.r-8]].forEach(([sd,ex])=>{if(!edgePlat(L,g,sd))return;[0,10].forEach(o=>{c.globalAlpha=1-o/22;c.beginPath();c.moveTo(ex-7,KN.WATER-14-o-bo);c.lineTo(ex,KN.WATER-22-o-bo);c.lineTo(ex+7,KN.WATER-14-o-bo);c.stroke()})});c.globalAlpha=1}
  worldScenery(S,c,P,sea,rm,"back");
  L.rings.forEach(r=>{
    const a=r.done?.5:1,rad=22+r.s*16;
    c.save();c.globalAlpha=a;c.strokeStyle=r.phase===1?"#ff9ad0":"#f9c4e1";c.lineWidth=4;c.beginPath();c.ellipse(r.x,r.y-2,rad,rad*.28,0,0,Math.PI*2);c.stroke();
    c.font="22px "+EMF;c.textAlign="center";c.fillText("🪷",r.x,r.y-8);
    if(r.phase===1){const gr=c.createRadialGradient(r.x,r.y-50,4,r.x,r.y-50,40+r.s*30);gr.addColorStop(0,"rgba(255,255,255,.7)");gr.addColorStop(1,"rgba(255,255,255,0)");c.fillStyle=gr;c.beginPath();c.arc(r.x,r.y-50,40+r.s*30,0,Math.PI*2);c.fill()}
    c.restore();
  });
  const st=L.station;
  c.fillStyle="#b9b0cf";rr(c,st.x-18,st.y-34,36,34,6);c.fill();c.fillStyle="#d3cbe6";rr(c,st.x-22,st.y-40,44,10,5);c.fill();
  const lit=S.quest?S.quest.idx===S.quest.n-1:S.popup;
  c.font="34px "+EMF;c.textAlign="center";c.globalAlpha=lit?1:.55;c.fillText("🏮",st.x,st.y-48);c.globalAlpha=1;
  if(lit){const gr=c.createRadialGradient(st.x,st.y-58,4,st.x,st.y-58,60);gr.addColorStop(0,"rgba(255,226,122,.7)");gr.addColorStop(1,"rgba(255,226,122,0)");c.fillStyle=gr;c.beginPath();c.arc(st.x,st.y-58,60,0,Math.PI*2);c.fill()}
  if(S.quest){drawZones(S,c,t,rm);drawSecrets(S,c,t,rm)}
  L.bubbles.forEach((b,i)=>{
    if(b.got)return;
    const by=b.y+(rm?0:Math.sin(t*2+i)*4),gr=c.createRadialGradient(b.x-5,by-6,2,b.x,by,15);
    gr.addColorStop(0,"rgba(255,255,255,.95)");gr.addColorStop(.6,"rgba(160,230,245,.55)");gr.addColorStop(1,"rgba(120,200,240,.35)");
    c.fillStyle=gr;c.beginPath();c.arc(b.x,by,15,0,Math.PI*2);c.fill();c.strokeStyle="rgba(255,255,255,.8)";c.lineWidth=1.5;c.stroke();
  });
  S.pops.forEach(q=>{c.globalAlpha=1-q.t/.5;c.strokeStyle="#fff";c.lineWidth=2;c.beginPath();c.arc(q.x,q.y,15+q.t*50,0,Math.PI*2);c.stroke();c.globalAlpha=1});
  S.floats.forEach(f=>{if(f.t<0)return;c.globalAlpha=Math.max(0,1-f.t/1.3);c.font="700 15px "+EMF;c.textAlign="center";c.fillStyle="#fff";c.strokeStyle="rgba(80,50,140,.55)";c.lineWidth=3;c.strokeText(f.txt,f.x,f.y-f.t*26);c.fillText(f.txt,f.x,f.y-f.t*26);c.globalAlpha=1});
  S.ripples.forEach(r=>{c.globalAlpha=1-r.t/.7;c.strokeStyle="#fff";c.lineWidth=3;c.beginPath();c.ellipse(r.x,r.y,8+r.t*40,3+r.t*12,0,0,Math.PI*2);c.stroke();c.globalAlpha=1});
  L.rings.forEach(r=>{if(r.phase!==1)return;const rad=18+r.s*34;c.fillStyle="rgba(255,255,255,.28)";c.strokeStyle="rgba(255,255,255,.8)";c.lineWidth=2;c.beginPath();c.arc(r.x,r.y-90,rad,0,Math.PI*2);c.fill();c.stroke()});
  c.setTransform(dpr,0,0,dpr,0,0);
  particles(S,c,W,H,sc,rm,P);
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
  el.classList.toggle("pf-swimming",!!p.swim);el.style.setProperty("--pw",(S.scn.sea!=="winter"&&S.scn.lk.water)||SEA[S.scn.sea].water);
  el.style.opacity=S.blink>0&&Math.floor(S.t*10)%2?".35":"1";
}

/* ---------- starting and stopping ---------- */
/* the level uses the rest of the screen down to the bottom menu, so pop-ups have room and nothing feels cramped */
function fitStage(stage){
  const a=document.activeElement;if(a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName||""))return;
  const nav=document.getElementById("nav"),nh=nav&&getComputedStyle(nav).display!=="none"?nav.offsetHeight:0;
  const top=stage.getBoundingClientRect().top,avail=Math.floor(window.innerHeight-top-nh-14),want=Math.max(240,Math.min(avail,820));
  if(Math.abs(stage.offsetHeight-want)>1)stage.style.height=want+"px";
}
function sizeUp(){
  const S=ST,stage=$("#pf-stage"),cv=$("#pf-cv");if(!S||!stage||!cv)return;
  fitStage(stage);
  const w=Math.max(200,stage.clientWidth),h=Math.max(200,stage.clientHeight),dpr=Math.min(2,window.devicePixelRatio||1);
  S.vw=w;S.vh=h;S.sc=h/KN.H;S.dpr=dpr;cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);S.ctx=cv.getContext("2d");
}
let off=[];
function listen(t,ev,fn,o){t.addEventListener(ev,fn,o);off.push(()=>t.removeEventListener(ev,fn,o))}
function teardown(){
  try{if(ST&&ST.quest&&QH.run===ST.quest)QH.run=null}catch(e){}
  if(ST){ST.done=true;cancelAnimationFrame(ST.raf);if(ST.ro)ST.ro.disconnect()}
  off.forEach(f=>{try{f()}catch(e){}});off=[];
}
function open(L,opts){
  opts=opts||{};
  const v=$("#view");if(!v)return false;
  teardown();
  let band=opts.band||"p";const pet=opts.pet||(function(){try{return A().prof().avatar}catch(e){return ""}})()||"🐾";
  css();
  const ctl=ctlMode(band);
  v.innerHTML='<div class="pf-root" id="pf-root"><div class="qbar"><button class="qbtn" id="pf-back" type="button" aria-label="Back">←</button><h2 style="margin:0;flex:1">'+(opts.quest?esc(opts.quest.q.emoji):"🫧")+' '+esc(L.title||"Level")+'</h2><button class="ghost" id="pf-skip" type="button">'+(opts.quest?"Classic way":"Skip")+'</button></div>'
   +'<div class="pf-chips"><span class="pill" id="pf-count"></span><span class="pill" id="pf-calm"></span></div>'
   +'<div class="pf-stage" id="pf-stage" tabindex="0" aria-label="Adventure level. Tap the ground to walk. Use the jump button to jump."><canvas class="pf-cv" id="pf-cv" aria-hidden="true"></canvas>'
   +'<div class="pf-pet" id="pf-pet" aria-hidden="true"><div class="pf-flip"><span class="ph-body">'+esc(pet)+'</span></div><span class="pf-water"></span></div>'
   +'<div class="pf-hint" id="pf-hint">'+(ctl.stick&&ctl.tap?"Drag the stick or tap to walk · ⬆ jumps":ctl.stick?"Drag the stick to walk · push up or press ⬆ to jump":"Tap to walk · swipe up or press ⬆ to jump")+'</div><div class="pf-msg" id="pf-msg" role="status" aria-live="polite"></div>'
   +'<div class="pf-stick" id="pf-stick" role="group" aria-label="Walking stick. Drag left or right to walk, push up to jump"'+(ctl.stick?"":" hidden")+'><div class="pf-knob" id="pf-knob"></div></div><button class="pf-jump" id="pf-jump" type="button" aria-label="Jump">⬆</button><div class="pf-st" id="pf-st" hidden></div><div class="pf-qp" id="pf-qp" hidden role="region" aria-label="Activity"><div class="bubble" id="bub"></div><div class="qbody" id="qbody"></div><button class="ghost pf-notnow" id="pf-notnow" type="button">Not now</button></div></div></div>';
  const lv=JSON.parse(JSON.stringify(L));
  ST={L:lv,opts,t:0,cam:0,sc:1,vw:360,vh:300,dpr:1,assist:opts.assist!=null?!!opts.assist:band==="s",done:false,popup:false,armed:false,
      pet:{x:lv.start.x,y:lv.start.y,vx:0,vy:0,air:false,coyote:KN.COYOTE,face:1,bob:0,swim:0,swimT:0,pushT:0,climb:null,hinted:0},check:{x:lv.start.x,y:lv.start.y},
      stick:{on:ctl.stick,ax:0,pid:null,up:false},ctl,jbT:0,target:null,keys:{l:0,r:0},buf:0,squash:0,blink:0,got:0,calm:0,falls:0,ripples:[],pops:[],floats:[],msg:"",msgT:0,raf:0,last:0};
  const S=ST;
  S.pet.y=lv.start.y;
  S.scn=buildScene(lv,opts.season&&SEA[opts.season]?opts.season:seasonNow(),(lv.plats.length*131+lv.w+(lv.id||"").length*17)|0);
  if(opts.quest)initQuest(S,opts.quest);
  sizeUp();updateChips();
  const stage=$("#pf-stage");
  if(window.ResizeObserver){S.ro=new ResizeObserver(()=>{sizeUp()});S.ro.observe(stage)}
  listen(window,"resize",sizeUp);
  $("#pf-back").onclick=()=>{if(opts.quest&&opts.quest.H)try{opts.quest.H.clearQ()}catch(e){}teardown();exitTo(opts)};
  $("#pf-skip").onclick=()=>opts.quest?questClassic():finishLevel(true);
  const jb=$("#pf-jump");
  jb.onpointerdown=e=>{e.preventDefault();e.stopPropagation();S.jbT=performance.now();jump()};
  jb.onclick=e=>{e.stopPropagation();if(performance.now()-S.jbT<500)return;jump()};
  const sk=$("#pf-stick"),kn=$("#pf-knob"),SR=KN.STICK_R;
  if(sk&&kn){
    const place=(x,y)=>{kn.style.transform="translate("+x.toFixed(1)+"px,"+y.toFixed(1)+"px)"};
    const move=e=>{
      const r=sk.getBoundingClientRect();let dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2);
      const m=Math.hypot(dx,dy);if(m>SR){dx=dx/m*SR;dy=dy/m*SR}
      place(dx,dy);const ax=dx/SR;S.stick.ax=Math.abs(ax)<KN.STICK_DEAD?0:ax;
      if(dy<-KN.STICK_JUMP*SR){if(!S.stick.up){S.stick.up=true;jump()}}else if(dy>-.3*SR)S.stick.up=false;
    };
    const end=e=>{if(e.pointerId!==S.stick.pid)return;S.stick.pid=null;S.stick.ax=0;S.stick.up=false;place(0,0)};
    sk.addEventListener("pointerdown",e=>{if(S.done||!S.stick.on||S.stick.pid!=null)return;S.stick.pid=e.pointerId;try{sk.setPointerCapture(e.pointerId)}catch(err){}e.preventDefault();e.stopPropagation();hideHint();move(e)});
    sk.addEventListener("pointermove",e=>{if(e.pointerId===S.stick.pid){e.preventDefault();move(e)}});
    sk.addEventListener("pointerup",end);sk.addEventListener("pointercancel",end);sk.addEventListener("lostpointercapture",end);
  }
  let down=null;
  stage.addEventListener("pointerdown",e=>{if(e.target.closest("button,.pf-st,.pf-qp,.pf-stick"))return;down={x:e.clientX,y:e.clientY,t:performance.now()};try{stage.setPointerCapture(e.pointerId)}catch(err){}});
  stage.addEventListener("pointerup",e=>{
    if(!down||S.done)return;const d=down;down=null;
    const dx=e.clientX-d.x,dy=e.clientY-d.y,dt=performance.now()-d.t;
    if(!S.ctl.tap)return;
    if(dy<-KN.SWIPE_PX&&Math.abs(dy)>Math.abs(dx)&&dt<KN.SWIPE_MS){jump();return}
    if(Math.hypot(dx,dy)<=KN.TAP_PX&&!S.popup){
      const r=stage.getBoundingClientRect(),wx=clamp(S.cam+(e.clientX-r.left)/S.sc,10,S.L.w-10);
      S.target=wx;S.ripples.push({x:wx,y:S.pet.y,t:0});hideHint();
    }
  });
  stage.addEventListener("pointercancel",()=>{down=null});
  const key=(e,on)=>{
    if(S.done||(S.popup&&on))return;const k=e.key;let hit=true;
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
  say(opts.quest?"Tap the ground to walk. Look for the glowing spot!":"Tap the ground to walk. Find the lantern!",true);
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

/* ---------- quests inside the adventure (step 4a) ----------
   The quest's own steps (intro, its activities, the closing question) are found one by one in the level, in order.
   app.js offers the steps to GTQuestHost.take() just before it would show the first one. If an adventure is not wanted, take() says no and the classic quest runs exactly as before.
   Each step is run by app.js itself (its own page, its own checks, stars and lantern); the level only decides WHEN a step appears (when the pet enters its glowing spot). */
const QREC={
  breathe:{zones:[{e:"📜",t:"A message in a bottle"},{e:"🪞",t:"The still pool"},{e:"🫧",t:"The breathing bubble"},{e:"✨",t:"The fireflies"},{e:"🏮",t:"The lantern"}]}
};
const CHEER={
  s:["Yay! You did it, NAME!","Hooray! Great job!","Wow! So good!","You are glowing!","Wonderful!","Yay!","Hooray!","Wow!"],
  p:["Nice work, NAME!","That felt good.","Well done!","You are doing great.","Lovely.","Nice!","Great!","Well done, NAME!"],
  e:["Nice work, NAME.","That felt good.","Well done.","Steady and strong.","Lovely.","Nice.","Great.","Well done, NAME."]
};
const QH=window.GTQuestHost=window.GTQuestHost||{armed:null,bypass:null};
/* Every quest gets its spots made from its own steps: the first is a message, the last is the lantern, the ones between use the region's pictures.
   QREC (above) can give a quest its own pictures and names. NOQ lists quests that should always play the classic way. */
const NOQ=[];
const ICONS={heart:["🪞","🫧","✨","💞","🫙","🌸"],mind:["🔍","💭","🦉","🌻","🧩","📚"],body:["🪨","🌿","🦘","🥁","⛰️","🍃"]};
function genRec(q,n){
  const set=ICONS[q.domain]||ICONS.heart,zones=[];
  for(let i=0;i<n;i++)zones.push(i===0?{e:"📜",t:"A message"}:i===n-1?{e:"🏮",t:"The lantern"}:{e:set[(i-1)%set.length],t:"Something to find"});
  return {zones};
}
/* The look of each region: heart is the pond (the default), mind is a quiet meadow stream, body is hills and mountains. */
const LOOKS={
  heart:{},
  mind:{perch:"🦉",bird:"🦋",duck:"🦢",fish:"🐠",water:"#a9bdf2",tint:"rgba(190,170,255,.14)",extra:["book"],crit:"🐇"},
  body:{perch:"🦅",bird:"🕊️",duck:"🦆",fish:"🐟",water:"#8fd8c8",tint:"rgba(255,210,140,.10)",far:"mountains",extra:["cairn"],crit:"🐐"}
};
function makeQuestLevel(band,n,title,look){
  const segs=Math.max(DF("rounds",band,5,{min:3,max:8}),Math.min(8,Math.ceil((n-1)/2)+2));
  const L=makeLevel(band,{segs});
  L.id="quest";L.title=title;L.rings=[];L.look=look||{};
  const spots=[],near=(x,a,d)=>Math.abs(x-a)<d;
  [120,90,70].some(stepX=>{
    spots.length=0;
    L.plats.forEach(p=>{for(let x=p.x+80;x<=p.x+p.w-80;x+=stepX){if(!near(x,L.start.x+70,110)&&!near(x,L.station.x,120)&&x>L.start.x+140)spots.push({x:Math.round(x),y:p.y})}});
    return spots.length>=n-1;
  });
  const zones=[];
  for(let k=0;k<n-1;k++){const s=spots[Math.min(spots.length-1,Math.floor((k+.5)*spots.length/Math.max(1,n-1)))];zones.push({x:s.x,y:s.y})}
  zones.push({x:L.station.x,y:L.station.y});
  L.zones=zones;
  const cand=[];
  L.plats.forEach(p=>{for(let x=p.x+50;x<=p.x+p.w-50;x+=70){if(!near(x,L.start.x+70,90)&&!near(x,L.station.x,110)&&!zones.some(z=>near(x,z.x,90)))cand.push({x:Math.round(x),y:p.y,found:0})}});
  L.secrets=[];
  for(let k=0;k<KN.SECRETS&&cand.length;k++)L.secrets.push(cand[Math.min(cand.length-1,Math.floor((k+1)*cand.length/(KN.SECRETS+1)))]);
  return L;
}
function initQuest(S,qo){
  const rec=qo.rec,n=qo.n,zones=S.L.zones.map((z,i)=>{const r=rec.zones[i]||{};return {i,x:z.x,y:z.y,e:i===n-1?"🏮":(r.e||qo.q.emoji),t:r.t||(i===n-1?"The lantern":"Something to find"),st:i===0?1:0}});
  S.quest={q:qo.q,id:qo.id,Q:qo.Q,H:qo.H,n,zones,idx:0,done:0,armed:true,orig:qo.orig,finished:false,sparkles:0,bub:0,found:0,gifts:[],settled:false};
  QH.run=S.quest;
  updateChips();
}
function openQuest(Q,id,H,rec){
  const a=A(),band=a.band(),q=Q.q,n=Q.steps.length;
  if(n<2||!$("#view"))return false;
  const L=makeQuestLevel(band,n,q.title,LOOKS[q.domain]),orig=Q.steps.slice();
  for(let i=1;i<n;i++)Q.steps[i]=(i=>()=>arrive(i))(i);
  const ok=open(L,{band,assist:band==="s",quest:{q,id,Q,H,rec,n,orig},onExit:()=>a.go("map")});
  if(!ok){for(let i=0;i<n;i++)Q.steps[i]=orig[i];return false}
  return true;
}
QH.take=function(Q,id,H){
  try{
    const arm=QH.armed;QH.armed=null;
    if(QH.bypass===id){QH.bypass=null;return false}
    if(!arm||arm.id!==id||Date.now()-arm.t>30000)return false;
    const a=A(),prof=a.prof();
    if(!prof||!prof.adv||NOQ.indexOf(id)>=0||!Q.q)return false;
    return openQuest(Q,id,H,QREC[id]||genRec(Q.q,Q.steps.length));
  }catch(e){try{console.error("platformer",e)}catch(e2){}return false}
};
function questClassic(){
  const S=ST;if(!S||!S.quest)return;
  const id=S.quest.id,H=S.quest.H;
  try{H.clearQ()}catch(e){}
  QH.bypass=id;teardown();
  try{A().go("quest",id)}catch(e){QH.bypass=null}
}
function showPanel(S,on){
  const el=$("#pf-qp");if(el)el.hidden=!on;
  const j=$("#pf-jump");if(j)j.hidden=!!on;
  const sk=$("#pf-stick");if(sk)sk.hidden=!!on||!S.ctl.stick;
  S.keys.l=0;S.keys.r=0;S.stick.ax=0;S.stick.up=false;
}
function openZone(S,z){
  const Z=S.quest;
  S.popup=true;S.target=null;S.pet.vx=0;z.st=1;
  showPanel(S,true);sfx("bubble",640,.15,.05);
  const nb=$("#pf-notnow");if(nb)nb.onclick=()=>{try{Z.H.clearQ()}catch(e){}closePanel(S,true)};
  try{Z.orig[z.i]();const f=$("#pf-qp button");if(f)f.focus({preventScroll:true})}catch(e){try{console.error("platformer",e)}catch(e2){}closePanel(S,true)}
}
function closePanel(S,notNow){
  showPanel(S,false);S.popup=false;
  if(notNow&&S.quest)S.quest.armed=false;
}
function arrive(i){
  const S=ST;if(!S||!S.quest||S.done)return;
  const Z=S.quest,prev=Z.zones[Z.idx];
  prev.st=2;Z.done++;Z.idx=i;Z.zones[i].st=1;Z.armed=true;
  closePanel(S,false);
  const nm=(function(){try{return A().prof().name}catch(e){return ""}})(),list=CHEER[S.L.band]||CHEER.p;
  say(list[(Z.done-1)%list.length].replace("NAME",nm),true);
  for(let k=0;k<4;k++)S.pops.push({x:prev.x+(k-1.5)*14,y:prev.y-44-(k%2)*10,t:-k*.08});
  Z.sparkles+=KN.SPARKLE_STEP;S.floats.push({x:prev.x,y:prev.y-60,t:0,txt:"+"+KN.SPARKLE_STEP+" ✨"});
  S.squash=-.6;cue("done");sfx("chirp",780,.2,.05);updateChips();
}
function questStep(S,dt){
  const Z=S.quest,p=S.pet,z=Z.zones[Z.idx];
  if(!S.popup)S.L.secrets.forEach(s=>{if(!s.found&&Math.hypot(p.x-s.x,(p.y-22)-(s.y-22))<KN.SECRET_R)foundSecret(S,s)});
  if(!z||S.popup||Z.finished)return;
  if(!Z.armed){if(Math.abs(p.x-z.x)>KN.REARM)Z.armed=true;return}
  if(Math.abs(p.x-z.x)<KN.ZONE_R&&!p.air&&!p.swim&&!p.climb)openZone(S,z);
}
function drawZones(S,c,t,rm){
  const Z=S.quest,col=Z.q.color||"#5eead4";
  Z.zones.forEach((z,k)=>{
    if(k===Z.n-1)return;
    const bob=rm?0:Math.sin(t*2+k)*4;
    if(z.st===2){
      c.fillStyle=col;c.globalAlpha=.85;c.beginPath();c.arc(z.x,z.y-30,11,0,Math.PI*2);c.fill();c.globalAlpha=1;
      c.strokeStyle="#fff";c.lineWidth=2.6;c.lineCap="round";c.lineJoin="round";c.beginPath();c.moveTo(z.x-5,z.y-30);c.lineTo(z.x-1,z.y-26);c.lineTo(z.x+6,z.y-35);c.stroke();
    }else if(z.st===1){
      const pu=rm?0:Math.sin(t*3)*5,gr=c.createRadialGradient(z.x,z.y-40,4,z.x,z.y-40,40+pu);
      gr.addColorStop(0,"rgba(255,255,255,.85)");gr.addColorStop(.6,col+"88");gr.addColorStop(1,"rgba(255,255,255,0)");
      c.fillStyle=gr;c.beginPath();c.arc(z.x,z.y-40,40+pu,0,Math.PI*2);c.fill();
      const bg=c.createLinearGradient(0,0,0,z.y-60);bg.addColorStop(0,"rgba(255,255,255,0)");bg.addColorStop(1,"rgba(255,255,255,.35)");c.fillStyle=bg;c.fillRect(z.x-12,0,24,z.y-60);
      em(c,z.e,z.x,z.y-30+bob,32,false);
      c.fillStyle="#fff";c.beginPath();const ay=z.y-84-(rm?0:Math.abs(Math.sin(t*3))*6);c.moveTo(z.x-8,ay);c.lineTo(z.x+8,ay);c.lineTo(z.x,ay+10);c.closePath();c.fill();
    }else{
      em(c,z.e,z.x,z.y-30,24,false,.28);
    }
  });
}
function drawSecrets(S,c,t,rm){
  const big=S.L.band==="s"?1.5:1;
  S.L.secrets.forEach((s,k)=>{
    if(s.found)return;
    const a=rm?.6:.35+.45*Math.max(0,Math.sin(t*2.2+k*1.7)),r=5*big;
    c.globalAlpha=a;c.fillStyle="#fff";c.beginPath();
    for(let i=0;i<8;i++){const ang=i*Math.PI/4,rad=i%2?r*.35:r;c.lineTo(s.x+Math.cos(ang)*rad,s.y-22+Math.sin(ang)*rad)}
    c.closePath();c.fill();c.globalAlpha=1;
  });
}
function installHost(){
  registerKeeps();
  const LG=window.GTLog;
  if(LG&&typeof LG.add==="function"&&!LG.__avq){const o=LG.add;LG.add=function(k,a){const out=o.apply(this,arguments);if(k==="quest_done"){try{onQuestDone(a)}catch(e){}}return out};LG.__avq=1}
  const g=window.GTPet;
  if(g&&typeof g.goQuest==="function"&&!g.goQuest.__av){
    const o=g.goQuest,w=function(a,id,done){QH.armed={id,t:Date.now()};return o.apply(this,arguments)};
    w.__av=1;g.goQuest=w;
  }
}

/* ---------- sparkles, keepsakes and secret gifts (step 4b) ----------
   Sparkles: points for finding things in a level (bubbles, one per step, and secret spots). They are cosmetic and are not stars.
   Keepsake: one souvenir toy per quest, given the first time its adventure is finished (see KEEP).
   Secret spots: faint twinkles hidden in the level. Each holds a gift picked at random from the prizes the pet does not own yet (the pool in rewards.js), up to KN.GIFT_CAP gifts a day. After that a secret still gives extra sparkles.
   Nothing is ever taken away and nothing is bought. Stars come only from finishing a quest, as before. */
const KEEP={};
[["breathe","av_shell","🐚","Seashell"],["nameit","av_glass","🔍","Magnifying glass"],["kindheart","av_letter","💌","Love letter"],["thankjar","av_jar","🫙","Little jar"],["tryagain","av_boomerang","🪃","Boomerang"],
 ["notice","av_feather","🪶","Feather"],["wonder","av_star","🌠","Shooting star"],["askwhy","av_compass","🧭","Compass"],["teach","av_crayons","🖍️","Crayons"],["memory","av_candle","🕯️","Candle"],["focus","av_looking","🔎","Looking glass"],["sortit","av_basket","🧺","Basket"],
 ["stretch","av_sunflower","🌻","Sunflower"],["moves","av_boots","🥾","Hiking boots"],["beat","av_drum","🥁","Drum"]
].forEach(k=>{KEEP[k[0]]={id:k[1],cat:"toy",e:k[2],n:k[3],p:0,b:2,prize:true}});
let RAND=Math.random;
const ymd=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
function AV(){const d=A().D(),a=d.av=d.av||{};a.sparkles=a.sparkles||0;a.gifts=a.gifts||{};a.keeps=a.keeps||{};return a}
function registerKeeps(){
  const g=window.GTPet;if(!g||!g.ITEMS||!g.BY)return;
  Object.keys(KEEP).forEach(k=>{const i=KEEP[k];if(!g.BY[i.id]){g.ITEMS.push(i);g.BY[i.id]=i}});
}
function pickGift(){
  const R=window.GTRewards,g=window.GTPet;
  if(!R||!R.POOL||!g||!g.P)return null;
  try{if(R.register)R.register()}catch(e){}
  const p=g.P(),pool=R.POOL.filter(i=>!p.owned[i.id]);
  return pool.length?pool[Math.floor(RAND()*pool.length)]:null;
}
function foundSecret(S,s){
  const Z=S.quest;s.found=1;Z.found++;
  let it=null;
  try{const av=AV(),day=ymd();if((av.gifts[day]||0)<KN.GIFT_CAP){it=pickGift();if(it){window.GTPet.P().owned[it.id]=1;av.gifts[day]=(av.gifts[day]||0)+1;A().save()}}}catch(e){it=null}
  Z.sparkles+=KN.SPARKLE_SECRET;
  for(let k=0;k<5;k++)S.pops.push({x:s.x+(k-2)*12,y:s.y-24-(k%2)*10,t:-k*.06});
  S.floats.push({x:s.x,y:s.y-50,t:0,txt:"+"+KN.SPARKLE_SECRET+" ✨"});
  if(it){
    Z.gifts.push(it);S.floats.push({x:s.x,y:s.y-76,t:-.3,txt:it.e});
    const where=(it.cat==="wear"||it.cat==="home")?"Find it in the Pet House closet.":"It is waiting in the Pet House.";
    say("A secret! You found "+it.e+" "+it.n+"! "+where,true);
  }else say("A secret spot! Extra sparkles for you. ✨",true);
  cue("done");sfx("chirp",880,.25,.06);S.squash=-.7;
}
function onQuestDone(id){
  const Z=QH.run;
  if(!Z||Z.id!==id||Z.settled)return;
  Z.settled=true;
  const av=AV(),total=Z.bub+Z.sparkles;
  av.sparkles+=total;
  let keep=null;
  const kp=KEEP[id],g=window.GTPet;
  if(kp&&g&&g.P){registerKeeps();const p=g.P();if(!p.owned[kp.id]){p.owned[kp.id]=1;av.keeps[id]=ymd();keep=kp}}
  A().save();
  QH.reward={id,total,bub:Z.bub,steps:Z.sparkles,found:Z.found,gifts:Z.gifts.slice(),keep};
}
function rewardCard(){
  const R=QH.reward;if(!R)return;
  const v=$("#view"),h=v&&v.querySelector("h1");
  if(!h||!/Lantern lit/.test(h.textContent))return;
  QH.reward=null;
  const a=A(),e=a.esc||(s=>s);
  const first=v.querySelector(".card"),mapb=v.querySelector("#mapb");
  let html='<div class="nudge ok" style="margin:10px 0">✨ '+R.total+' sparkle'+(R.total===1?"":"s")+' from your adventure'+(R.found?" · "+R.found+" secret"+(R.found===1?"":"s")+" found":"")+'</div>';
  if(R.keep)html+='<div class="tre" style="margin-bottom:8px;text-align:left"><span>'+e(R.keep.e)+'</span><div><b>New keepsake: '+e(R.keep.n)+'</b><br><small class="muted">Play with it in the Pet House.</small></div></div>';
  R.gifts.forEach(i=>{html+='<div class="tre" style="margin-bottom:8px;text-align:left"><span>'+e(i.e)+'</span><div><b>Secret gift: '+e(i.n)+'</b><br><small class="muted">Found in the adventure.</small></div></div>'});
  if(first)first.insertAdjacentHTML("afterend",html);else if(mapb)mapb.insertAdjacentHTML("beforebegin",html);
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
".pf-pet .pa{width:100%!important;height:100%!important;max-width:none!important;max-height:none!important;display:block;overflow:visible}.pf-pet .pa-emo{display:none!important}.pf-water{position:absolute;left:-8%;right:-8%;bottom:-2%;height:42%;border-radius:45% 45% 10% 10%/70% 70% 10% 10%;background:linear-gradient(rgba(255,255,255,.55),var(--pw,#9ad9e8) 55%);display:none;pointer-events:none}.pf-swimming .pf-water{display:block}"+
".pf-jump{position:absolute;right:14px;bottom:14px;width:68px;height:68px;border-radius:50%;border:4px solid #fff;background:#8b5cf6;color:#fff;font-size:1.8rem;z-index:3;box-shadow:0 4px 14px rgba(70,50,120,.35);cursor:pointer}"+
".pf-jump:active{transform:scale(.94)}.pf-hint{position:absolute;left:0;right:0;top:10px;text-align:center;font-weight:800;color:#4b3a7a;z-index:3;pointer-events:none;text-shadow:0 1px 0 rgba(255,255,255,.8)}"+
".pf-msg{position:absolute;left:50%;transform:translateX(-50%);top:42px;z-index:3;padding:8px 12px;border-radius:14px;background:rgba(255,255,255,.9);font-weight:800;color:#3b2f55;opacity:0;transition:opacity .25s;pointer-events:none;width:fit-content;max-width:calc(100% - 24px);text-align:center}"+
".pf-stick{position:absolute;left:14px;bottom:14px;width:104px;height:104px;border-radius:50%;background:rgba(255,255,255,.38);border:3px solid rgba(255,255,255,.8);z-index:3;touch-action:none;box-shadow:inset 0 0 14px rgba(120,90,200,.25)}.pf-stick[hidden]{display:none}.pf-stick::before{content:\"◀   ▶\";position:absolute;left:0;right:0;top:50%;margin-top:-9px;text-align:center;font-size:12px;color:rgba(75,58,122,.55);pointer-events:none}.pf-stick::after{content:\"▲\";position:absolute;left:0;right:0;top:3px;text-align:center;font-size:11px;color:rgba(75,58,122,.55);pointer-events:none}"+
".pf-knob{position:absolute;left:50%;top:50%;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;background:#8b5cf6;border:3px solid #fff;box-shadow:0 3px 10px rgba(70,50,120,.4);pointer-events:none}"+
".pf-msg.on{opacity:1}body.reduce .pf-msg{transition:none}"+
".pf-qp{position:absolute;left:8px;right:8px;bottom:8px;max-height:92%;overflow:auto;touch-action:pan-y;-webkit-overflow-scrolling:touch;z-index:5;background:rgba(255,255,255,.97);border-radius:20px;padding:10px 12px;box-shadow:0 8px 28px rgba(60,40,110,.3)}.pf-qp[hidden]{display:none}.pf-qp input,.pf-qp textarea{user-select:text;-webkit-user-select:text}.pf-qp .bubble{margin:0 0 8px}.pf-notnow{margin-top:8px;width:100%}"+
".pf-st{position:absolute;left:0;top:0;right:0;bottom:0;display:flex;align-items:center;justify-content:center;background:rgba(40,30,70,.35);z-index:4}.pf-st[hidden]{display:none}"+
".pf-stc{background:#fff;border-radius:22px;padding:18px 22px;text-align:center;display:flex;flex-direction:column;gap:8px;align-items:center;max-width:280px}.pf-ste{font-size:3rem}.pf-str{display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-top:6px}";
  document.head.appendChild(s);
}

/* ---------- Grown-ups: try a test level ---------- */
function injectGU(){
  const v=$("#view"),a=A(),gu=v&&v.querySelector(".gu");if(!gu||!a||!a.S||gu.querySelector("#pf-sec"))return;
  const anchor=[...gu.querySelectorAll("h3")].find(h=>/^Settings/.test(h.textContent));if(!anchor)return;
  let cur="p";try{cur=a.band()}catch(e){}
  let curS="auto";try{curS=a.S().settings.advSeason||"auto"}catch(e){}
  let curC="auto";try{curC=a.S().settings.advControls||"auto"}catch(e){}
  let profs=[];try{profs=a.S().profiles||[]}catch(e){}
  const advHTML=profs.length?'<h4 style="margin:0 0 4px">Adventure style</h4><p class="muted" style="margin:0 0 6px">Off for everyone until you turn it on. It covers every quest on the map.</p>'+profs.map(p=>'<div class="switch"><span>'+esc(p.avatar||"")+' '+esc(p.name||"")+'</span><button type="button" class="'+(p.adv?"on":"")+'" data-adv="'+esc(p.id)+'" aria-label="Adventure style for '+esc(p.name||"")+'">'+(p.adv?"On":"Off")+'</button></div>').join(""):"";
  const B=(window.GT&&window.GT.BANDS)||{s:{label:"Seedlings"},p:{label:"Sprouts"},e:{label:"Explorers"}};
  anchor.insertAdjacentHTML("beforebegin",'<h3>🧭 Settings: Adventure levels (preview)</h3><div class="card" id="pf-sec">'+advHTML+'<p>Side-scrolling levels where your pet explores a small world. This is a preview. Turn Adventure style on for an explorer above to play the quests from the map inside a level. Everyone else plays the classic way. You can also try a test level below.</p><label for="pf-band">Try it as</label><select id="pf-band">'+["s","p","e"].map(k=>'<option value="'+k+'"'+(k===cur?" selected":"")+">"+esc((B[k]||{label:k}).label)+"</option>").join("")+'</select><label for="pf-season" style="display:block;margin-top:8px">Scenery season</label><select id="pf-season">'+["auto","spring","summer","autumn","winter"].map(k=>'<option value="'+k+'"'+(k===curS?" selected":"")+">"+(k==="auto"?"Auto (follows the app's season)":SEA[k].name)+"</option>").join("")+'</select><label for="pf-ctl" style="display:block;margin-top:8px">Controls</label><select id="pf-ctl">'+[["auto","Automatic (a stick on touch screens)"],["stick","Walking stick and jump button"],["tap","Tap, swipe and jump button"],["all","All of them"]].map(k=>'<option value="'+k[0]+'"'+(k[0]===curC?" selected":"")+">"+k[1]+"</option>").join("")+'</select><div class="row" style="margin-top:10px"><button class="big" id="pf-try" type="button">▶ Try the test level</button></div><p class="muted" style="margin-top:8px">Seedlings get walking help and shorter levels. Sprouts and Explorers jump over the gaps themselves. The season changes the trees, flowers, weather and animals.</p></div>');
  document.querySelectorAll("#pf-sec [data-adv]").forEach(b=>b.onclick=()=>{try{const p=a.S().profiles.find(x=>String(x.id)===b.dataset.adv);if(!p)return;p.adv=!p.adv;if(a.save)a.save();b.classList.toggle("on",!!p.adv);b.textContent=p.adv?"On":"Off"}catch(err){}});
  $("#pf-ctl").onchange=e=>{try{a.S().settings.advControls=e.target.value;if(a.save)a.save()}catch(err){}};
  $("#pf-season").onchange=e=>{try{a.S().settings.advSeason=e.target.value==="auto"?"auto":e.target.value;if(a.save)a.save()}catch(err){}};
  $("#pf-try").onclick=()=>{const b=$("#pf-band").value;open(makeLevel(b),{band:b,onStation:()=>{try{a.toast("🏮 This is where the quest will open.")}catch(e){}exitTo(null)}})};
}
function start(){const v=$("#view");if(!v)return;new MutationObserver(()=>{injectGU();installHost();rewardCard()}).observe(v,{childList:true});injectGU();installHost();setTimeout(installHost,1500)}
window.GTPlatformer={bridge:{open,arrive,say,LOOKS},open,makeLevel,ctlMode,QREC,LOOKS,genRec,KEEP,_rand:v=>{RAND=v||Math.random},KN,SC,SEA,_gap:gapAt,close:()=>{teardown();ST=null},_step:step,_draw:draw,_jump:jump,_state:()=>ST,_alive:()=>!!ST&&!ST.done};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
