/* Glimmer Trail: Glim guide. Friendly guided tours that highlight what to tap, plus gentle help when it's quiet.
   - Works with no AI. "Show me around" tours for each screen and "Show me how" step-by-step flows (feed the pet, dress
     the pet, go outside, start a quest...). The tapped thing is highlighted and the child really taps it.
   - First visit to a screen: Glim offers a quick tour (twice at most, then never again unless replayed).
   - When nothing is touched for a while Glim gives a gentle tip, then a gentler one, then a "still there?" and goes to sleep.
     Speech is used only if read-aloud is on, never in quiet hours (8 pm to 7 am by default), and never more than three times in
     a quiet spell, so a child who has fallen asleep is not woken up. Any touch wakes Glim.
   - Works with the Glim companion (glim.js): adds chips to its panel and understands "how do I ... ?" questions.
   Loaded after glim.js. Uses window.GT_API (S, D, prof, save, speak, readOn) and window.GTGlim when present. */
(function(){
"use strict";
const A=()=>window.GT_API;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const rnd=a=>a[Math.floor(Math.random()*a.length)];
const reduced=()=>document.body.classList.contains("reduce")||(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const esc=t=>String(t).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const SVG='<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="78" r="30" fill="#ffe27a" opacity=".55"/><ellipse cx="38" cy="50" rx="20" ry="11" fill="#cffaf3" stroke="#7de3d6" stroke-width="2" transform="rotate(-28 38 50)"/><ellipse cx="82" cy="50" rx="20" ry="11" fill="#cffaf3" stroke="#7de3d6" stroke-width="2" transform="rotate(28 82 50)"/><ellipse cx="60" cy="56" rx="17" ry="20" fill="#5b4a7a"/><ellipse cx="60" cy="82" rx="14" ry="16" fill="#ffd54a"/><circle cx="53" cy="52" r="5" fill="#fff"/><circle cx="67" cy="52" r="5" fill="#fff"/><circle cx="54" cy="53" r="2.4" fill="#3b2f55"/><circle cx="68" cy="53" r="2.4" fill="#3b2f55"/><path d="M53 63 Q60 70 67 63" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/></svg>';

/* ---------- settings (Grown-ups) and what each explorer has seen ---------- */
function S(){try{return A()&&A().S&&A().S()}catch(e){return null}}
function gcfg(){const s=S(),g=(s&&s.settings&&s.settings.glim&&s.settings.glim.guide)||{};return{tips:g.tips!==false,auto:g.auto!==false,quiet:g.quiet!==false}}
function setG(k,v){const s=S();if(!s)return;s.settings=s.settings||{};s.settings.glim=s.settings.glim||{};s.settings.glim.guide=Object.assign({tips:true,auto:true,quiet:true},s.settings.glim.guide,{[k]:v});try{A().save()}catch(e){}}
function seen(){try{const d=A().D();d.guideSeen=d.guideSeen||{};return d.guideSeen}catch(e){return{}}}
function mark(k,v){try{seen()[k]=v;A().save()}catch(e){}}
const glimOff=()=>{const s=S(),g=(s&&s.settings&&s.settings.glim)||{};return g.mode==="off"};
const readOn=()=>{try{return !!(A().readOn&&A().readOn())}catch(e){return false}};
const quietNow=()=>{if(!gcfg().quiet)return false;const h=new Date().getHours();return h>=20||h<7};
let spokeAt=0;
function say(text){
  if(!readOn()||quietNow()||document.hidden)return;
  try{A().speak(String(text).replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/gu,""));spokeAt=Date.now()}catch(e){}
}
const hush=()=>{if(Date.now()-spokeAt<12000){try{window.speechSynthesis&&window.speechSynthesis.cancel()}catch(e){}spokeAt=0}};

/* ---------- where am I? ---------- */
function page(){
  const v=$("#view");if(!v)return"";
  try{if(!A().prof())return""}catch(e){return""}
  if(v.querySelector(".gu,#nm,.avatars"))return"";
  if(v.querySelector(".qwrap"))return"quest";
  if(document.body.classList.contains("view-map"))return"map";
  if(v.querySelector(".ph-wrap"))return"pet";
  if(v.querySelector(".reader"))return"story";
  if(v.querySelector(".qbar,#gbox,canvas"))return"game";
  if(v.querySelector(".tiles"))return"play";
  if(v.querySelector(".tabs"))return"journal";
  return"other";
}
const modalOpen=()=>!!$("#overlay .modal");
const nav=label=>()=>$$("#nav .nbtn").find(b=>b.textContent.toLowerCase().includes(label.toLowerCase()))||null;
const islandPick=()=>{const s=$(".island .suggest");return s?s.closest(".island"):($$(".island:not(.done)")[0]||$(".island"))};

/* ---------- the tours ---------- */
const TOURS={
 map:[
  {t:"Hi, I'm Glim! This is your world. Every bubble is a lantern quest you can play."},
  {t:"This is Today's Trail. Light three lanterns to win a bonus and a prize.",sel:()=>$(".mv-trailbtn")||$(".dailyc"),opt:1},
  {t:"Here are your stars and sparkles.",sel:()=>$("#top .pills"),opt:1},
  {t:"Use these buttons to go to Play, the Story Nook, your Journal and your Pet House.",sel:()=>$("#nav"),opt:1},
  {t:"Let's start! Tap the island that says “Glim picks this!”",sel:islandPick,act:"click",scroll:1,pad:10}
 ],
 pet:[
  {t:"Welcome to your Pet House! Tap your pet to give it a cuddle.",sel:()=>$("#ph-pet"),act:"click"},
  {t:"These bars show how your pet feels. Keep them full and your pet stays happy.",sel:()=>$("#ph-meters"),opt:1},
  {t:"Tap Feed to give your pet a snack.",sel:()=>$('#ph-dock [data-act="feed"]'),act:"click"},
  {t:"Pick something yummy!",sel:()=>$("#ph-dock .ph-it"),act:"click",wait:2500,opt:1},
  {t:"You can also Play, Wash and Nap with these buttons.",sel:()=>$("#ph-dock"),opt:1},
  {t:"This is the Closet. Tap it to dress up your pet!",sel:()=>$(".pm-closet"),opt:1},
  {t:"Use the arrows to walk to other rooms. The kitchen door goes outside!",sel:()=>$(".pm-arrow:not([hidden])"),opt:1},
  {t:"The Menu has the Store, Closet and Music.",sel:()=>$("#ph-menu"),opt:1}
 ],
 play:[{t:"Pick a game to play. Calm Corner and Doodle Pad have no scores and no rush.",sel:()=>$(".tiles .tile"),pad:10,opt:1}],
 journal:[{t:"Tap a tab to see what you've saved: wonders, feelings, thank-yous and doodles.",sel:()=>$(".tabs"),opt:1}],
 story:[{t:"Tap any word to hear it. Tap the speaker to hear the whole page.",sel:()=>$(".reader .w")||$(".reader"),opt:1}],
 quest:[
  {t:"This arrow takes you back to the map any time.",sel:()=>$("#qback"),opt:1},
  {t:"These dots show how far you are.",sel:()=>$("#qdots"),opt:1},
  {t:"Tap the speaker to hear it read aloud.",sel:()=>$("#qread")||$("#spk"),opt:1},
  {t:"Do the activity here. Take your time, there is no rush!",sel:()=>$("#qbody"),opt:1}
 ],
 other:[{t:"Use these buttons to go places. I'm always here if you need me.",sel:()=>$("#nav"),opt:1}]
};
const NAMES={map:"the map",pet:"your Pet House",play:"the Play area",journal:"your Journal",story:"the Story Nook",quest:"this quest",other:"the app"};
const HOW={
 quest:{l:"🌟 Start a quest",re:/quest|lantern|island|start|first/i,steps:[{nav:"Map",need:"map",t:"First, tap Map to see your world."},{t:"Tap the island that says “Glim picks this!”",sel:islandPick,act:"click",scroll:1,pad:10}]},
 trail:{l:"🎒 Today's Trail",re:/trail|bonus|prize|chest|reward/i,steps:[{nav:"Map",need:"map",t:"First, tap Map."},{t:"Tap Today's Trail.",sel:()=>$(".mv-trailbtn"),act:"click",opt:1},{t:"Light all three lanterns to win bonus stars and a prize chest!",sel:()=>$(".mv-trailpop .dailyc")||$(".dailyc"),opt:1}]},
 feed:{l:"🍎 Feed my pet",re:/feed|hungry|snack|food|eat/i,steps:[{nav:"Pet House",need:"pet",t:"First, tap Pet House."},{t:"Tap Feed.",sel:()=>$('#ph-dock [data-act="feed"]'),act:"click"},{t:"Pick a snack for your pet!",sel:()=>$("#ph-dock .ph-it"),act:"click",wait:2500,opt:1}]},
 dress:{l:"👕 Dress my pet",re:/dress|closet|hat|wear|clothes|crown|glasses|outfit/i,steps:[{nav:"Pet House",need:"pet",t:"First, tap Pet House."},{t:"Tap the Closet to open it.",sel:()=>$(".pm-closet")||$("#ph-menu"),act:"click"},{t:"If you don't see your clothes, tap the Closet tab.",sel:()=>$('#overlay [data-tab="closet"]:not(.on)'),act:"click",wait:900,opt:1},{t:"Tap something to put it on your pet!",sel:()=>$("#overlay [data-use]:not(.on)"),act:"click",wait:2500,opt:1}]},
 outside:{l:"🚪 Go outside",re:/outside|yard|park|pond|garden|door/i,steps:[{nav:"Pet House",need:"pet",t:"First, tap Pet House."},{t:"Tap the arrow to walk to the next room.",sel:()=>$(".pm-arrow.r:not([hidden])"),act:"click",opt:1},{t:"Tap the Outside door to go out and play!",sel:()=>$('.pm-prop[aria-label="Outside"]'),act:"click",wait:3500,opt:1}]},
 game:{l:"🎮 Play a game",re:/game|play/i,steps:[{nav:"Play",need:"play",t:"First, tap Play."},{t:"Pick a game!",sel:()=>$(".tiles .tile"),act:"click",pad:10,opt:1}]},
 story:{l:"📖 Read a story",re:/story|book|read/i,steps:[{nav:"Story",need:"story",t:"Tap Story Nook to find a book."}]},
 sound:{l:"🔊 Sounds and reading aloud",re:/sound|hear|aloud|volume|speaker/i,steps:[{t:"This speaker button turns sounds on or off.",sel:()=>$("#top .pills button:last-child")||$("#top .pills"),opt:1}]}
};

/* ---------- the tour engine ---------- */
let T=null,raf=0,ui=null;
function buildUI(){
  if(ui)return ui;
  const d=document.createElement("div");d.id="gd-root";
  d.innerHTML='<div class="gd-b" data-s="t"></div><div class="gd-b" data-s="b"></div><div class="gd-b" data-s="l"></div><div class="gd-b" data-s="r"></div><div id="gd-ring"></div><div id="gd-hand" aria-hidden="true">👆</div>'
   +'<div id="gd-card" role="dialog" aria-label="Glim\'s guide" aria-live="polite"><div class="gd-top"><span class="gd-ava">'+SVG+'</span><p id="gd-text"></p></div><div class="gd-dots" id="gd-dots"></div><div class="gd-btns"><button type="button" class="ghost" id="gd-back">◀ Back</button><button type="button" class="ghost" id="gd-read" aria-label="Read aloud">🔊</button><button type="button" class="ghost" id="gd-skip">✕ Skip</button><button type="button" class="big gd-next" id="gd-next">Next ▶</button></div></div>';
  document.body.appendChild(d);ui=d;
  $("#gd-next").onclick=()=>advance(1);
  $("#gd-back").onclick=()=>advance(-1);
  $("#gd-skip").onclick=()=>stop(false);
  $("#gd-read").onclick=()=>{if(T)try{A().speak(T.st.t.replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/gu,""))}catch(e){}};
  $$(".gd-b",d).forEach(b=>b.addEventListener("pointerdown",ev=>{ev.preventDefault();const r=$("#gd-ring");if(r){r.classList.remove("gd-shake");void r.offsetWidth;r.classList.add("gd-shake")}}));
  return d;
}
function startTour(steps,opts){
  if(!steps||!steps.length)return;
  stop(true);hush();
  buildUI();document.body.classList.add("gd-on");
  T={steps:steps.slice(),i:-1,page:(opts&&opts.page)||null,key:(opts&&opts.key)||null,tok:0,el:null,st:null,idle:0,t0:Date.now()};
  advance(1);
  cancelAnimationFrame(raf);raf=requestAnimationFrame(frame);
}
function stop(silent,done){
  if(!T){document.body.classList.remove("gd-on");return}
  const key=T.key;T=null;cancelAnimationFrame(raf);
  document.body.classList.remove("gd-on");
  if(ui)ui.classList.remove("on");
  if(key)mark(key,1);
  if(!silent&&done&&window.GTGlim)window.GTGlim.speak("You've got it! Tap me any time you need a hand.",4200);
}
function advance(dir){
  if(!T)return;
  let i=T.i+dir;
  if(i>=T.steps.length){stop(false,true);return}
  if(i<0)i=0;
  T.i=i;T.tok++;enter(T.tok,0);
}
function enter(tok,tries){
  if(!T||tok!==T.tok)return;
  const st=T.steps[T.i];T.st=st;
  if(st.need&&page()===st.need){advance(1);return}
  const sel=st.nav?nav(st.nav):st.sel;
  const el=sel?sel():null;
  if(sel&&!el){
    const limit=Math.ceil((st.wait||(st.nav?1200:1500))/150);
    if(tries<limit){setTimeout(()=>enter(tok,tries+1),150);return}
    if(st.opt||st.nav){advance(1);return}
  }
  T.el=el||null;T.idle=Date.now();
  if(el&&st.scroll){try{el.scrollIntoView({block:"center",inline:"center",behavior:reduced()?"auto":"smooth"})}catch(e){}}
  const click=(st.act==="click"||!!st.nav)&&!!el;
  const n=T.steps.length;
  $("#gd-text").textContent=st.t;
  $("#gd-dots").innerHTML=T.steps.map((_,k)=>'<i class="'+(k===T.i?"now":k<T.i?"on":"")+'"></i>').join("");
  $("#gd-back").hidden=T.i===0;
  const nx=$("#gd-next");nx.textContent=click?"Skip step ▶":(T.i===n-1?"Done ✓":"Next ▶");nx.classList.toggle("soft",click);
  ui.classList.add("on");ui.classList.toggle("nohole",!el);$("#gd-ring").style.pointerEvents=click?"none":"auto";
  $("#gd-hand").hidden=!el;
  hush();say(st.t);
  place();
  setTimeout(()=>{if(T&&tok===T.tok)nx.focus({preventScroll:true})},50);
}
function place(){
  if(!T||!ui)return;
  const card=$("#gd-card"),ring=$("#gd-ring"),hand=$("#gd-hand"),W=innerWidth,H=innerHeight;
  const el=T.el&&T.el.isConnected?T.el:null;
  if(T.el&&!el){T.el=null;ui.classList.add("nohole")}
  const bl={t:$('.gd-b[data-s="t"]'),b:$('.gd-b[data-s="b"]'),l:$('.gd-b[data-s="l"]'),r:$('.gd-b[data-s="r"]')};
  const cw=Math.min(360,W-20);card.style.width=cw+"px";
  const ch=card.offsetHeight||150;
  if(!el){
    bl.t.style.cssText="left:0;top:0;width:"+W+"px;height:"+H+"px";
    ["b","l","r"].forEach(k=>{bl[k].style.cssText="width:0;height:0"});
    ring.style.cssText="width:0;height:0";
    card.style.left=Math.round((W-cw)/2)+"px";card.style.top=Math.round(Math.max(10,(H-ch)/2))+"px";return;
  }
  const r=el.getBoundingClientRect(),pad=(T.st.pad==null?8:T.st.pad);
  const x=Math.max(0,r.left-pad),y=Math.max(0,r.top-pad),w=Math.min(W-x,r.width+pad*2),h=Math.min(H-y,r.height+pad*2);
  ring.style.cssText="left:"+x+"px;top:"+y+"px;width:"+w+"px;height:"+h+"px";
  bl.t.style.cssText="left:0;top:0;width:"+W+"px;height:"+y+"px";
  bl.b.style.cssText="left:0;top:"+(y+h)+"px;width:"+W+"px;height:"+Math.max(0,H-y-h)+"px";
  bl.l.style.cssText="left:0;top:"+y+"px;width:"+x+"px;height:"+h+"px";
  bl.r.style.cssText="left:"+(x+w)+"px;top:"+y+"px;width:"+Math.max(0,W-x-w)+"px;height:"+h+"px";
  const below=y+h+ch+16<=H,above=y-ch-16>=0;
  let cy;if(below)cy=y+h+14;else if(above)cy=y-ch-14;else cy=Math.max(10,H-ch-10);
  const cx=Math.max(10,Math.min(W-cw-10,x+w/2-cw/2));
  card.style.left=Math.round(cx)+"px";card.style.top=Math.round(cy)+"px";
  const up=below||!above;hand.textContent=up?"👆":"👇";
  hand.style.left=Math.round(Math.max(4,Math.min(W-40,x+w/2-14)))+"px";
  hand.style.top=Math.round(up?y+h-4:y-34)+"px";
}
function frame(){
  if(!T)return;
  place();
  /* resting too long on a step: say it once more, then let the child be */
  const idle=Date.now()-T.idle;
  if(idle>45000&&!T.again){T.again=1;hush();say(T.st.t)}
  if(idle>110000){stop(true);sleep();return}
  if(T&&T.page&&page()!==T.page&&!modalOpen()){stop(true);return}
  raf=requestAnimationFrame(frame);
}
document.addEventListener("click",ev=>{
  if(!T||!T.el||!(T.st.act==="click"||T.st.nav))return;
  if(ev.target.closest&&ev.target.closest("#gd-root"))return;
  if(T.el.contains(ev.target)){const tok=T.tok;setTimeout(()=>{if(T&&tok===T.tok)advance(1)},420)}
},true);
document.addEventListener("keydown",ev=>{if(T&&ev.key==="Escape")stop(false)});
window.addEventListener("resize",()=>{if(T)place()});

/* ---------- gentle help when it is quiet, and sleeping ---------- */
const IDLE={map:40,pet:70,play:50,journal:60,other:75};
const TIP1={
 map:["Not sure what to try? Tap the island that says “Glim picks this!”",()=>islandPick()],
 pet:["Your pet would love a snack or a game. Tap Feed or Play!",()=>$("#ph-dock")],
 play:["Pick a game to try. They are all gentle.",()=>$(".tiles .tile")],
 journal:["Tap a tab to see what you've saved.",()=>$(".tabs")],
 other:["I'm here if you want help. Tap me!",null]
};
let lastAct=Date.now(),stage=0,prompts=[],lastPos=null,sleeping=false;
function pulse(el){if(!el)return;el.classList.add("gd-pulse");setTimeout(()=>el.classList.remove("gd-pulse"),6500)}
function bubble(t){try{if(window.GTGlim)window.GTGlim.speak(t,6500)}catch(e){}}
function sleep(){sleeping=true;stage=4;document.body.classList.add("gd-sleep")}
function wake(){
  if(!sleeping)return;sleeping=false;document.body.classList.remove("gd-sleep");
  setTimeout(()=>bubble("Welcome back! 💛"),250);
}
function activity(ev){
  if(ev&&ev.type==="pointermove"){
    const p=[ev.clientX,ev.clientY];
    if(lastPos&&Math.hypot(p[0]-lastPos[0],p[1]-lastPos[1])<12)return;
    lastPos=p;
  }
  lastAct=Date.now();hush();
  if(T)T.idle=Date.now();
  if(sleeping)wake();
  stage=0;
}
["pointerdown","pointermove","keydown","touchstart","wheel"].forEach(e=>document.addEventListener(e,activity,{capture:true,passive:true}));
document.addEventListener("scroll",()=>activity(),{capture:true,passive:true});
document.addEventListener("visibilitychange",()=>{if(!document.hidden){lastAct=Date.now();if(!sleeping)stage=0}});
function budget(){const h=Date.now()-3600000;prompts=prompts.filter(t=>t>h);return prompts.length<6}
function tick(){
  if(document.hidden||T||sleeping||modalOpen()||!gcfg().tips||glimOff())return;
  const p=page();if(!IDLE[p])return;
  const idle=(Date.now()-lastAct)/1000,base=IDLE[p];
  const pan=$("#glim-panel");if(pan&&!pan.hidden)return;
  if(stage===0&&idle>=base){
    if(!budget()){sleep();return}
    stage=1;prompts.push(Date.now());
    const [t,tg]=TIP1[p];bubble(t);say(t);if(tg)pulse(tg());return;
  }
  if(stage===1&&idle>=base+45){
    stage=2;const t="Want me to show you around? Tap me and choose “Show me around”.";
    bubble(t);say(t);const f=$("#glim-fly");if(f){f.classList.add("nudge");setTimeout(()=>f.classList.remove("nudge"),6000)}return;
  }
  if(stage===2&&idle>=base+105){
    stage=3;const t="Are you still there? I'll take a little rest. Tap anywhere to wake me.";
    bubble(t);say(t);return;
  }
  if(stage===3&&idle>=base+150){sleep()}
}
setInterval(tick,2000);

/* ---------- first-visit offer ---------- */
let offerFor="",offerT=0,pageT=0,lastPage="";
function offer(p){
  if(!gcfg().auto||T||modalOpen()||!TOURS[p]||p==="other"||p==="quest")return;
  const s=seen();if(s[p])return;
  const n=s[p+"_o"]||0;if(n>=2){mark(p,1);return}
  buildUI();hideOffer();
  const o=document.createElement("div");o.id="gd-offer";o.setAttribute("role","dialog");o.setAttribute("aria-label","Glim offers a tour");
  const q="Want a quick tour of "+NAMES[p]+"?";
  o.innerHTML='<span class="gd-ava">'+SVG+'</span><div><p>'+esc(q)+'</p><div class="gd-btns"><button type="button" class="ghost" id="gd-no">Not now</button><button type="button" class="big gd-next" id="gd-yes">Show me! ✨</button></div></div>';
  document.body.appendChild(o);
  $("#gd-yes").onclick=()=>{hideOffer();startTour(TOURS[p],{page:p,key:p})};
  $("#gd-no").onclick=()=>{mark(p+"_o",n+1);if(n+1>=2)mark(p,1);hideOffer()};
  hush();say(q);
  offerT=setTimeout(()=>{if($("#gd-offer")){mark(p+"_o",n+1);if(n+1>=2)mark(p,1);hideOffer()}},22000);
}
function hideOffer(){clearTimeout(offerT);const o=$("#gd-offer");if(o)o.remove()}
setInterval(()=>{
  const p=page();
  if(p!==lastPage){lastPage=p;pageT=Date.now();hideOffer();return}
  if(p&&!sleeping&&Date.now()-pageT>2600&&offerFor!==p+"@"+pageT&&!$("#gd-offer")&&Date.now()-lastAct<20000){offerFor=p+"@"+pageT;offer(p)}
},1000);

/* ---------- Glim panel: chips and "how do I...?" ---------- */
function showHow(){
  const box=$("#gl-chips");if(!box)return;
  box.innerHTML="";
  const mk=(label,fn)=>{const b=document.createElement("button");b.type="button";b.className="chip";b.textContent=label;b.onclick=fn;b.dataset.gd="1";box.appendChild(b)};
  Object.keys(HOW).forEach(k=>mk(HOW[k].l,()=>{closeGlim();startTour(HOW[k].steps)}));
  mk("◀ Back",()=>{if(window.GTGlim)window.GTGlim.open()});
}
function closeGlim(){if(window.GTGlim)window.GTGlim.close()}
function addChips(){
  const box=$("#gl-chips");if(!box||$("[data-gd]",box))return;
  const p=page(),mk=(label,fn)=>{const b=document.createElement("button");b.type="button";b.className="chip";b.textContent=label;b.onclick=fn;b.dataset.gd="1";return b};
  const first=box.firstChild,add=[];
  if(p&&TOURS[p])add.push(mk("🧭 Show me around",()=>{closeGlim();startTour(TOURS[p],{page:p,key:p})}));
  add.push(mk("❓ Show me how…",showHow));
  add.forEach(b=>box.insertBefore(b,first));
}
function watchPanel(){
  const box=$("#gl-chips");if(!box||box.dataset.gdw)return;
  box.dataset.gdw="1";new MutationObserver(addChips).observe(box,{childList:true});addChips();
}
document.addEventListener("submit",ev=>{
  const f=ev.target;if(!f||f.id!=="gl-form")return;
  const inp=$("#gl-in",f),text=(inp&&inp.value||"").trim();
  if(!text||!/how|where|show|help|tour|guide|what do i|can i|teach/i.test(text))return;
  let k=Object.keys(HOW).find(x=>HOW[x].re.test(text));
  let steps=k?HOW[k].steps:null;
  if(!steps){const p=page();if(p&&TOURS[p]&&/show|tour|guide|around|help/i.test(text))steps=TOURS[p]}
  if(!steps)return;
  ev.preventDefault();ev.stopImmediatePropagation();
  inp.value="";
  const m=$("#gl-msgs");if(m)m.insertAdjacentHTML("beforeend",'<div class="gl-m gl-mine">'+esc(text.slice(0,140))+'</div><div class="gl-m gl-bot">Sure! Watch me. ✨</div>');
  setTimeout(()=>{closeGlim();startTour(steps)},500);
},true);

/* ---------- Grown-ups: settings card ---------- */
function cardHTML(){
  const g=gcfg(),sw=(id,on,label)=>'<div class="switch"><span>'+label+'</span><button type="button" id="'+id+'" class="'+(on?"on":"")+'" aria-pressed="'+on+'">'+(on?"On":"Off")+"</button></div>";
  return '<div class="card" id="gd-sec">'+sw("gd-tips",g.tips,"Gentle tips when it's quiet")+sw("gd-auto",g.auto,"Offer a quick tour on new screens")+sw("gd-quiet",g.quiet,"Quiet hours: no speech from 8 pm to 7 am")
   +'<p class="muted">Glim only speaks if Read aloud is on and it is not quiet hours. After a few tips with no touch, Glim says goodnight and rests until the screen is touched, so a child who has fallen asleep is not woken.</p><button type="button" class="ghost" id="gd-replay">Replay all tours</button> <span class="muted" id="gd-rmsg"></span></div>';
}
function bindCard(){
  [["gd-tips","tips"],["gd-auto","auto"],["gd-quiet","quiet"]].forEach(([id,k])=>{const b=$("#"+id);if(!b)return;b.onclick=()=>{const on=!gcfg()[k];setG(k,on);b.className=on?"on":"";b.textContent=on?"On":"Off";b.setAttribute("aria-pressed",String(on))}});
  const r=$("#gd-replay");if(r)r.onclick=()=>{const s=S();if(s&&s.data)Object.values(s.data).forEach(d=>{if(d)delete d.guideSeen});try{A().save()}catch(e){}$("#gd-rmsg").textContent="Done. Tours will be offered again."};
}
function injectGrown(){
  const gl=$("#gl-sec");if(!gl||$("#gd-sec")||!S())return;
  gl.insertAdjacentHTML("afterend",cardHTML());bindCard();
}
function start(){
  const v=$("#view");if(!v)return;
  new MutationObserver(()=>{injectGrown();watchPanel()}).observe(v,{childList:true});
  new MutationObserver(watchPanel).observe(document.body,{childList:true});
  watchPanel();injectGrown();
}
window.GTGuide={startTour,tours:TOURS,how:HOW,page,stop,state:()=>({T,stage,sleeping})};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
