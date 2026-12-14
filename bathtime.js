/* Glimmer Trail: Bath Time. Washing the pet is now a little activity, not just a few seconds of bubbles.
   HOW IT PLAYS: tap Wash (or the Bath). The pet walks to the tub as before, and when it gets there the bath begins instead of splashing at once. A small Bath Time popup opens in the room just above the pet, in the same
   look as the sink's "Wash Your Hands" popup (orange title bar, round X, big picture buttons, step dots and a read-aloud button), one step at a time, and the pet talks you through it in its speech bubble:
     1. Check the water: pick warm (hot and cold say why not, kindly). A grown-up runs the real bath and stays close.
     2. Scrub with the sponge (tap 8 times). 3. Lather the shampoo (tap 6). 4. Rinse with the shower (tap 5). 5. Dry with the towel (tap 6).
   The pet sits in the tub (bathbed.js) and wiggles and blows bubbles at every tap. At the end the pet is washed exactly as before: its Clean meter fills, the caring star for the day, the Grown-ups log and "All clean and sparkly!" all come
   from the original Wash button, which is pressed for you at the end. No extra stars are paid and nothing new is saved.
   Stop (the X on the popup, or Esc) at any time: the pet climbs out, nothing is lost and nothing is given. While the bath is on, the Wash, Feed, Play and Nap buttons and the room are paused, with a kind note
   (on window, so it runs before the Nap and Wash trips). If the tub picture is lost (for example the window is resized) it is put back. Leaving the Pet House cleans everything up.
   All class names start with bth- and the key styles are also set on the popup itself, so no other style sheet can hide it (an earlier version used bt- names and its style sheet never loaded).
   If the rooms are not showing, Wash works as before. Knobs: BT below (also in DEV_GUIDE.md). Loaded after washtrip.js and before bathbed.js. */
(function(){
"use strict";
const A=()=>window.GT_API;
const $=(s,r=document)=>r.querySelector(s);
const reduced=()=>document.body.classList.contains("reduce")||(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const BT={SCRUB:8,LATHER:6,RINSE:5,DRY:6,NEAR:.08,AFTER_MS:2400};
const STEPS=[
 {k:"pick",t:"How should the water feel?",say:"Let's check the water first! A grown-up runs the bath and stays close. What should it feel like?",opts:[["🔥","Hot",0,"Ouch, too hot! Hot water can hurt. Warm is just right."],["🙂","Warm",1,"Ahh, just right! Warm and cozy."],["🧊","Cold",0,"Brrr, too cold! Let's try warm."]]},
 {k:"tap",t:"Tap the sponge to scrub!",e:"🧽",w:"Scrub",n:()=>BT.SCRUB,say:"Scrub, scrub! Tap the sponge. Behind the ears too!",lines:["Scrub, scrub, scrub!","Under the chin!","Squeaky clean shell!","Tickly toes!"],fx:["🫧","✨"]},
 {k:"tap",t:"Tap the shampoo for bubbles!",e:"🧴",w:"Shampoo",n:()=>BT.LATHER,say:"Now the shampoo. Tap to make big, bubbly foam!",lines:["Bubbles on my head!","So much foam!","Fluffy bubble hat!"],fx:["🫧","🫧","💙"]},
 {k:"tap",t:"Tap the shower to rinse!",e:"🚿",w:"Rinse",n:()=>BT.RINSE,say:"Rinse time! Tap the shower to wash the bubbles away.",lines:["Splish, splash!","Whoosh! Bubbles go down the drain.","Almost all rinsed!"],fx:["💦","💧"]},
 {k:"tap",t:"Tap the towel to dry off!",e:"🧣",w:"Towel",n:()=>BT.DRY,say:"Out we hop! Tap the towel to dry off.",lines:["Pat, pat, pat.","Nice and fluffy!","All dry and snuggly!"],fx:["✨","💛"]}
];
let S=null;
const S0={finale:false};
const room=()=>$("#ph-room");
const roomsOn=()=>{const R=window.GTRooms;return !!(R&&R.state&&$("#ph-room .pm-world"))};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const plain=s=>String(s).replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF\uFE0F]/gu,"").trim();
const tone=(f,d)=>{try{A().tone(f,d||.15,.07)}catch(e){}};
function speak(t){try{const a=A();if(a&&a.speak)a.speak(plain(t))}catch(e){}}
function say(t){
  const e=$("#ph-say");if(e)e.textContent=t;
  try{const a=A();if(a&&a.readOn&&a.readOn())speak(t)}catch(e2){}
}
function fx(list){
  const rm=room(),p=$("#ph-pet");if(!rm||!p||!list)return;
  const rr=rm.getBoundingClientRect(),pr=p.getBoundingClientRect();
  list.forEach((e,i)=>{
    const s=document.createElement("span");s.className="ph-fx";s.textContent=e;
    s.style.left=Math.max(6,Math.min(88,((pr.left+pr.width*(.25+Math.random()*.5))-rr.left)/rr.width*100))+"%";
    s.style.bottom=Math.max(10,rr.bottom-pr.top-pr.height*.35)+"px";
    s.style.animationDelay=(i*.12)+"s";rm.appendChild(s);setTimeout(()=>s.remove(),1800);
  });
}
function wiggle(){const p=$("#ph-pet");if(!p||reduced())return;p.classList.add("ph-wash");if(S){clearTimeout(S.wg);S.wg=setTimeout(()=>{const q=$("#ph-pet");if(q)q.classList.remove("ph-wash")},500)}}
/* the key look is set on the popup itself, so nothing else can hide it */
function styleCard(c){
  const s=c.style;
  s.position="absolute";s.zIndex="30";s.background="#fff";s.border="3px solid #3b2f55";s.borderRadius="18px";s.overflow="hidden";
  s.boxShadow="0 5px 0 rgba(59,47,85,.28),0 12px 22px rgba(59,47,85,.22)";s.boxSizing="border-box";s.textAlign="center";s.pointerEvents="auto";
}
function layout(){
  const c=S&&S.card;if(!c||!c.isConnected)return;
  const rm=room();if(!rm)return;
  const rr=rm.getBoundingClientRect(),w=Math.min(rm.clientWidth*.94,440);
  c.style.width=w+"px";c.style.left=((rm.clientWidth-w)/2)+"px";
  let top=6;
  try{
    const g=window.GTBathBed,tub=document.querySelector('#ph-room .pm-world.in .pm-prop[aria-label="Bath"] .pm-pe'),p=$("#ph-pet");
    if(tub&&p){
      const tr=tub.getBoundingClientRect(),ph=p.getBoundingClientRect().height,seat=g?g.BB.SEAT:.58;
      const petTop=(tr.top+tr.height*seat-ph)-rr.top;
      top=Math.max(6,Math.round(petTop-c.offsetHeight-10));
    }
  }catch(e){}
  c.style.top=top+"px";
}
function ensureTub(){
  try{const g=window.GTBathBed;if(g&&!$("#ph-room .bb-tub")){g.BB.BATH_MS=600000;g.BB.BATH_MS_REDUCED=600000;g.startBath()}}catch(e){}
}
function keep(){
  if(!S)return;
  const rm=room();
  if(!rm||!rm.isConnected||!S.card.isConnected||!$("#ph-room .pm-world")){abort();return}
  ensureTub();layout();
  try{window.GTRooms.state.last=Date.now()}catch(e){}
  try{window.GTPetBrain.state.lastTouch=Date.now()}catch(e){}
}
/* ---------- the popup ---------- */
function dots(){return '<span class="bth-dots" aria-hidden="true">'+STEPS.map((_,i)=>'<i class="'+(i<S.i?"done":i===S.i?"on":"")+'"></i>').join("")+"</span>"}
function paint(text,rowHTML){
  if(!S)return;
  S.card.innerHTML='<div class="bth-head"><span class="bth-title">🛁 Bath Time</span>'+dots()+'<button class="bth-snd" type="button" aria-label="Read to me">🔊</button><button class="bth-x" type="button" aria-label="Stop the bath">✕</button></div>'+
    '<div class="bth-body"><p class="bth-text">'+esc(text)+'</p><div class="bth-row">'+rowHTML+'</div></div>';
  const x=$(".bth-x",S.card);if(x)x.onclick=()=>stop();
  const sn=$(".bth-snd",S.card);if(sn)sn.onclick=()=>speak(STEPS[Math.min(S.i,STEPS.length-1)].say);
  layout();
}
function step(){
  if(!S)return;
  if(S.i>=STEPS.length){finish();return}
  const s=STEPS[S.i];S.cnt=0;S.busy=false;
  say(s.say);
  if(s.k==="pick"){
    paint(s.t,s.opts.map((o,j)=>'<button class="bth-pick" type="button" data-j="'+j+'"><span aria-hidden="true">'+o[0]+"</span><small>"+esc(o[1])+"</small></button>").join(""));
    S.card.querySelectorAll(".bth-pick").forEach(b=>b.onclick=()=>{
      if(!S||S.busy)return;
      const o=s.opts[+b.dataset.j];
      if(o[2]){S.busy=true;b.classList.add("ok");tone(660);fx(["✨","💧"]);say(o[3]);S.tm=setTimeout(()=>{if(S){S.i++;step()}},reduced()?300:1300)}
      else{b.classList.add("no");b.disabled=true;tone(300,.2);say(o[3])}
    });
  }else{
    const n=s.n();
    paint(s.t,'<button class="bth-tool" type="button" aria-label="'+esc(s.w)+'"><span aria-hidden="true">'+s.e+"</span><small>"+esc(s.w)+' <b class="bth-c">0 / '+n+"</b></small></button>");
    const t=$(".bth-tool",S.card);
    if(t)t.onclick=()=>{
      if(!S||S.busy)return;
      S.cnt++;tone(480+S.cnt*40,.1);wiggle();fx(s.fx);
      const c=$(".bth-c",S.card);if(c)c.textContent=S.cnt+" / "+n;
      if(S.cnt%3===0&&S.cnt<n)say(s.lines[(S.cnt/3-1)%s.lines.length]);
      if(S.cnt>=n){S.busy=true;tone(784,.25);fx(["⭐","✨"]);S.tm=setTimeout(()=>{if(S){S.i++;step()}},reduced()?250:700)}
    };
  }
}
/* ---------- starting, stopping, finishing ---------- */
function leave(){
  if(!S)return null;const s=S;S=null;
  clearTimeout(s.tm);clearTimeout(s.wg);clearInterval(s.iv);document.removeEventListener("keydown",onKey,true);
  const p=$("#ph-pet");if(p)p.classList.remove("ph-wash");
  if(s.card&&s.card.isConnected)s.card.remove();
  try{const g=window.GTBathBed;if(g){g.BB.BATH_MS=s.keepMs;g.BB.BATH_MS_REDUCED=s.keepMsR}}catch(e){}
  return s;
}
function endTub(){try{window.GTBathBed&&window.GTBathBed.endBath()}catch(e){}}
function stop(){if(!S)return;leave();endTub();say("That's okay! We can finish the bath later. 💛")}
function abort(){leave();endTub()}
function finish(){
  if(!S)return;
  leave();tone(784,.4);
  /* the original Wash does the real work: Clean meter, caring star, log, "All clean and sparkly!" */
  S0.finale=true;
  const b=$('#ph-dock [data-act="wash"]');
  if(b&&!b.disabled)b.click();
  S0.finale=false;
  setTimeout(endTub,BT.AFTER_MS);
}
function onKey(e){if(S&&e.key==="Escape"){e.preventDefault();e.stopPropagation();stop()}}
function begin(){
  const rm=room();if(!rm||S)return;
  const g=window.GTBathBed;
  const card=document.createElement("div");card.className="bth-card";card.setAttribute("role","dialog");card.setAttribute("aria-label","Bath Time");
  styleCard(card);
  ["click","pointerdown","pointerup"].forEach(t=>card.addEventListener(t,ev=>ev.stopPropagation()));
  rm.appendChild(card);
  S={i:0,cnt:0,busy:false,card,keepMs:g?g.BB.BATH_MS:3600,keepMsR:g?g.BB.BATH_MS_REDUCED:2000};
  S.iv=setInterval(keep,1000);document.addEventListener("keydown",onKey,true);
  try{if(g){g.BB.BATH_MS=600000;g.BB.BATH_MS_REDUCED=600000;g.startBath()}}catch(e){}
  step();
}
const atBath=()=>{try{const R=window.GTRooms,c=window.GTProps&&window.GTProps.center("Bath");return c!=null&&R.state.place==="in"&&Math.abs(R.state.pf.in-c)<=BT.NEAR}catch(e){return false}};
/* while the bath is on, the other pet buttons wait (on window, so this runs before the Nap and Wash trips) */
window.addEventListener("click",e=>{
  const t=e.target;
  if(S&&t&&t.closest&&t.closest("#ph-dock,#ph-meters")){e.preventDefault();e.stopImmediatePropagation();say("We're in the middle of a bath! Tap the ✕ if you want to stop. 🛁")}
},true);
document.addEventListener("click",e=>{
  const t=e.target;if(!t||!t.closest)return;
  const b=t.closest('#ph-dock [data-act="wash"]');
  if(!b||b.disabled||!roomsOn())return;
  if(S0.finale)return;
  if(!atBath())return;
  e.preventDefault();e.stopImmediatePropagation();
  begin();
},true);
function css(){
  if(document.getElementById("bth-css"))return;
  const s=document.createElement("style");s.id="bth-css";
  s.textContent=
".bth-card{animation:bthPop .25s}"+
".bth-head{display:flex;align-items:center;gap:8px;padding:3px 6px 3px 10px;background:linear-gradient(180deg,#fb923c,#ea580c);color:#fff;font-weight:900;font-size:.88rem}"+
".bth-title{margin-right:auto;white-space:nowrap}.bth-x{width:30px;height:30px;border-radius:50%;border:2px solid #3b2f55;background:#fff;color:#3b2f55;font-weight:900;font-size:.85rem;padding:0;line-height:1}"+
".bth-body{padding:5px 10px 8px}.bth-text{margin:0 0 5px;font-size:.82rem;font-weight:800;line-height:1.25;color:#3b2f55}"+
".bth-row{display:flex;gap:8px}"+
".bth-tool,.bth-pick{flex:1 1 0;min-width:0;min-height:54px;border:3px solid #3b2f55;border-radius:12px;background:#fff;color:#3b2f55;font-weight:900;box-shadow:0 3px 0 #3b2f55;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.1;padding:3px 6px}"+
".bth-tool:active,.bth-pick:active{transform:translateY(3px);box-shadow:0 0 0 #3b2f55}.bth-tool span,.bth-pick span{font-size:1.6rem}.bth-tool small,.bth-pick small{font-size:.78rem;font-weight:800}"+
".bth-pick.ok{background:#bbf7d0}.bth-pick.no{background:#e5e1ef;color:#7a6e94}"+
""+
".bth-dots{display:flex;gap:4px;align-items:center}.bth-dots i{display:block;width:8px;height:8px;border-radius:50%;background:#ffd9b8}.bth-dots i.on{background:#fff;transform:scale(1.25)}.bth-dots i.done{background:#86efac}"+
".bth-snd{width:30px;height:30px;border-radius:50%;border:2px solid #3b2f55;background:#fff;font-size:.85rem;padding:0;line-height:1}"+
"@keyframes bthPop{0%{transform:scale(.92);opacity:0}100%{transform:scale(1);opacity:1}}body.reduce .bth-card{animation:none}@media (prefers-reduced-motion:reduce){.bth-card{animation:none}}";
  document.head.appendChild(s);
}
function start(){css()}
window.GTBathTime={BT,STEPS,begin,stop};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
