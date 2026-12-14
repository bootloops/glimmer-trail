/* Glimmer Trail: Bath Time. Washing the pet is now a little activity, not just a few seconds of bubbles.
   HOW IT PLAYS: tap Wash (or the Bath). The pet walks to the tub as before, and when it gets there the bath begins instead of splashing at once. The action buttons at the bottom are swapped for one step at a time,
   and the pet talks you through it in its speech bubble:
     1. Check the water: pick warm (hot and cold say why not, kindly). A grown-up runs the real bath and stays close.
     2. Scrub with the sponge (tap 8 times). 3. Lather the shampoo (tap 6). 4. Rinse with the shower (tap 5). 5. Dry with the towel (tap 6).
   The pet sits in the tub (bathbed.js) and wiggles and blows bubbles at every tap. At the end the pet is washed exactly as before: its Clean meter fills, the caring star for the day, the Grown-ups log and "All clean and sparkly!" all come
   from the original Wash button, which is pressed for you at the end. No extra stars are paid and nothing new is saved.
   Stop (✕ or Esc) at any time: the pet climbs out, nothing is lost and nothing is given, and the buttons come back. Leaving the Pet House also cleans everything up.
   The room is not edited: the buttons are only moved out of the way and put back untouched. If the rooms are not showing, Wash works as before. Knobs: BT below (also in DEV_GUIDE.md). Loaded after washtrip.js and before bathbed.js. */
(function(){
"use strict";
const A=()=>window.GT_API;
const $=(s,r=document)=>r.querySelector(s);
const reduced=()=>document.body.classList.contains("reduce")||(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const BT={SCRUB:8,LATHER:6,RINSE:5,DRY:6,NEAR:.08,AFTER_MS:2400};
const STEPS=[
 {k:"pick",say:"Let's check the water first! A grown-up runs the bath and stays close. What should it feel like?",opts:[["🔥","Hot",0,"Ouch, too hot! Hot water can hurt. Warm is just right."],["🙂","Warm",1,"Ahh, just right! Warm and cozy."],["🧊","Cold",0,"Brrr, too cold! Let's try warm."]]},
 {k:"tap",e:"🧽",w:"Scrub",n:()=>BT.SCRUB,say:"Scrub, scrub! Tap the sponge. Behind the ears too!",lines:["Scrub, scrub, scrub!","Under the chin!","Squeaky clean shell!","Tickly toes!"],fx:["🫧","✨"]},
 {k:"tap",e:"🧴",w:"Shampoo",n:()=>BT.LATHER,say:"Now the shampoo. Tap to make big, bubbly foam!",lines:["Bubbles on my head!","So much foam!","Fluffy bubble hat!"],fx:["🫧","🫧","💙"]},
 {k:"tap",e:"🚿",w:"Rinse",n:()=>BT.RINSE,say:"Rinse time! Tap the shower to wash the bubbles away.",lines:["Splish, splash!","Whoosh! Bubbles go down the drain.","Almost all rinsed!"],fx:["💦","💧"]},
 {k:"tap",e:"🧣",w:"Towel",n:()=>BT.DRY,say:"Out we hop! Tap the towel to dry off.",lines:["Pat, pat, pat.","Nice and fluffy!","All dry and snuggly!"],fx:["✨","💛"]}
];
let S=null;
const room=()=>$("#ph-room"),dock=()=>$("#ph-dock");
const roomsOn=()=>{const R=window.GTRooms;return !!(R&&R.state&&$("#ph-room .pm-world"))};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const plain=s=>String(s).replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF\uFE0F]/gu,"").trim();
const tone=(f,d)=>{try{A().tone(f,d||.15,.07)}catch(e){}};
function say(t){
  const e=$("#ph-say");if(e)e.textContent=t;
  try{const a=A();if(a&&a.readOn&&a.readOn()&&a.speak)a.speak(plain(t))}catch(e2){}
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
function wiggle(){const p=$("#ph-pet");if(!p||reduced())return;p.classList.add("ph-wash");clearTimeout(S&&S.wg);if(S)S.wg=setTimeout(()=>{const q=$("#ph-pet");if(q)q.classList.remove("ph-wash")},500)}
function keep(){
  if(!S)return;
  const d=dock();
  if(!d||!d.isConnected||!d.classList.contains("bt-dock")||!room()||!room().isConnected||!$("#ph-room .pm-world")){abort(true);return}
  try{window.GTRooms.state.last=Date.now()}catch(e){}
  try{window.GTPetBrain.state.lastTouch=Date.now()}catch(e){}
}
/* ---------- the buttons ---------- */
function paint(html){
  const d=dock();if(!d||!S)return;
  d.className="ph-dock bt-dock";d.innerHTML=html+'<button class="ph-stop bt-stop" type="button" aria-label="Stop the bath">✕</button>';
  const x=$(".bt-stop",d);if(x)x.onclick=()=>stop();
}
function dots(){return '<span class="bt-dots" aria-hidden="true">'+STEPS.map((_,i)=>'<i class="'+(i<S.i?"done":i===S.i?"on":"")+'"></i>').join("")+"</span>"}
function step(){
  if(!S)return;
  if(S.i>=STEPS.length){finish();return}
  const s=STEPS[S.i];S.cnt=0;S.busy=false;
  say(s.say);
  if(s.k==="pick"){
    paint(s.opts.map((o,j)=>'<button class="bt-pick" type="button" data-j="'+j+'"><span aria-hidden="true">'+o[0]+"</span><small>"+esc(o[1])+"</small></button>").join("")+dots());
    document.querySelectorAll("#ph-dock .bt-pick").forEach(b=>b.onclick=()=>{
      if(!S||S.busy)return;
      const o=s.opts[+b.dataset.j];
      if(o[2]){S.busy=true;b.classList.add("ok");tone(660);fx(["✨","💧"]);say(o[3]);S.tm=setTimeout(()=>{if(S){S.i++;step()}},reduced()?300:1300)}
      else{b.classList.add("no");b.disabled=true;tone(300,.2);say(o[3])}
    });
  }else{
    const n=s.n();
    paint('<button class="bt-tool" type="button" aria-label="'+esc(s.w)+'"><span aria-hidden="true">'+s.e+"</span><small>"+esc(s.w)+' <b id="bt-c">0 / '+n+"</b></small></button>"+dots());
    const t=$("#ph-dock .bt-tool");
    if(t)t.onclick=()=>{
      if(!S||S.busy)return;
      S.cnt++;tone(480+S.cnt*40,.1);wiggle();fx(s.fx);
      const c=$("#bt-c");if(c)c.textContent=S.cnt+" / "+n;
      if(S.cnt%3===0&&S.cnt<n)say(s.lines[(S.cnt/3-1)%s.lines.length]);
      if(S.cnt>=n){S.busy=true;tone(784,.25);fx(["⭐","✨"]);S.tm=setTimeout(()=>{if(S){S.i++;step()}},reduced()?250:700)}
    };
  }
}
/* ---------- starting, stopping, finishing ---------- */
function leave(){
  if(!S)return;const s=S;S=null;
  clearTimeout(s.tm);clearTimeout(s.wg);clearInterval(s.iv);document.removeEventListener("keydown",onKey,true);
  const p=$("#ph-pet");if(p)p.classList.remove("ph-wash");
  const d=dock();
  if(d&&d.isConnected&&s.kids&&s.kids.length){d.replaceChildren(...s.kids);d.className=s.cls}
  try{const g=window.GTBathBed;if(g){g.BB.BATH_MS=s.keepMs;g.BB.BATH_MS_REDUCED=s.keepMsR}}catch(e){}
  return s;
}
function stop(){
  if(!S)return;
  const s=leave();
  try{window.GTBathBed&&window.GTBathBed.endBath()}catch(e){}
  say("That's okay! We can finish the bath later. 💛");
}
function abort(){const s=leave();try{window.GTBathBed&&window.GTBathBed.endBath()}catch(e){}}
function finish(){
  if(!S)return;
  const s=leave();
  tone(784,.4);
  /* the original Wash does the real work: Clean meter, caring star, log, "All clean and sparkly!" */
  S0.finale=true;
  const b=$('#ph-dock [data-act="wash"]');
  if(b&&!b.disabled)b.click();else S0.finale=false;
  setTimeout(()=>{try{window.GTBathBed&&window.GTBathBed.endBath()}catch(e){}},BT.AFTER_MS);
}
const S0={finale:false};
function onKey(e){if(S&&e.key==="Escape"){e.preventDefault();e.stopPropagation();stop()}}
function begin(){
  const d=dock();if(!d||S)return;
  const g=window.GTBathBed;
  S={i:0,cnt:0,busy:false,kids:[...d.childNodes],cls:d.className,keepMs:g?g.BB.BATH_MS:3600,keepMsR:g?g.BB.BATH_MS_REDUCED:2000};
  S.iv=setInterval(keep,1000);document.addEventListener("keydown",onKey,true);
  try{if(g){g.BB.BATH_MS=600000;g.BB.BATH_MS_REDUCED=600000;g.startBath()}}catch(e){}
  step();
}
const atBath=()=>{try{const R=window.GTRooms,c=window.GTProps&&window.GTProps.center("Bath");return c!=null&&R.state.place==="in"&&Math.abs(R.state.pf.in-c)<=BT.NEAR}catch(e){return false}};
document.addEventListener("click",e=>{
  const b=e.target.closest&&e.target.closest('#ph-dock [data-act="wash"]');
  if(!b||b.disabled||!roomsOn())return;
  if(S0.finale){S0.finale=false;return}
  if(S)return;
  if(!atBath())return;
  e.preventDefault();e.stopImmediatePropagation();
  begin();
},true);
function css(){
  if(document.getElementById("bt-css"))return;
  const s=document.createElement("style");s.id="bt-css";
  s.textContent=
".ph-dock.bt-dock{display:flex;gap:8px;align-items:stretch;justify-content:center;flex-wrap:nowrap}"+
".bt-tool,.bt-pick{flex:1 1 0;min-width:0;min-height:60px;border:0;border-radius:18px;background:linear-gradient(180deg,#5eead4,#14b8a6);color:#06403a;font-weight:900;box-shadow:0 5px 0 #0d8579;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.1;padding:4px 6px}"+
".bt-tool:active,.bt-pick:active{transform:translateY(3px);box-shadow:0 2px 0 #0d8579}.bt-tool span,.bt-pick span{font-size:1.8rem}.bt-tool small,.bt-pick small{font-size:.78rem;font-weight:800}"+
".bt-pick.ok{background:linear-gradient(180deg,#86efac,#22c55e);box-shadow:0 5px 0 #15803d}.bt-pick.no{background:#e5e1ef;box-shadow:0 5px 0 #b8b0cf;color:#7a6e94}"+
".bt-dots{display:flex;flex-direction:column;justify-content:center;gap:4px;padding:0 2px}.bt-dots i{display:block;width:9px;height:9px;border-radius:50%;background:#d9d2c3}.bt-dots i.on{background:#fb923c;transform:scale(1.2)}.bt-dots i.done{background:#22c55e}"+
".bt-stop{flex:0 0 52px;min-height:60px;border-radius:18px;font-weight:900}";
  document.head.appendChild(s);
}
function start(){css()}
window.GTBathTime={BT,STEPS,begin,stop};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
