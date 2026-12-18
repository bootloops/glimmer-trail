/* Glimmer Trail: Milestone scenes. A short animated scene of lanterns and lights for each lantern milestone of the day.
   - First light (1 lantern), Three glowing (3), Six glowing (6) and Ten glowing (10) play when the bonus is paid (starbalance.js sends a "gt-milestone" event).
   - The Firefly Festival (the first time all 15 lanterns are lit) plays a festival of lights: a night sky, many coloured lanterns rising and fireworks.
   - The Grand Glow (all lanterns glowing on a later day) plays a golden sky with bigger fireworks and falling sparkles.
   - The Festival and Grand Glow scenes start when their pop-up appears (found by its title), so nothing in app.js or lanterns.js is edited.
   - Scenes are only pictures: they never block a tap and remove themselves. With Reduce motion on, they show a short soft glow and the banner instead.
   - Tune the lengths and counts in MS below (also in DEV_GUIDE.md). Try one in the Console: GTMilestones.play("festival"). Loaded after starbalance.js. */
(function(){
"use strict";
const A=()=>window.GT_API;
const MS={SECS:{first:3,three:3.4,six:4,ten:4.6,festival:7,grand:7},LANTERNS:{first:1,three:3,six:6,ten:14,festival:26,grand:18},BURSTS:{festival:7,grand:9},COLORS:["#ff8a3d","#ffd54a","#ff6b9a","#6ee7b7","#7dd3fc","#c4b5fd"],DEBOUNCE:3500};
const TITLE={first:"First light!",three:"Three lanterns glowing!",six:"Six lanterns glowing!",ten:"Ten lanterns glowing!",festival:"Firefly Festival!",grand:"Grand Glow!"};
const reduced=()=>document.body.classList.contains("reduce")||(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const rnd=(a,b)=>a+Math.random()*(b-a);
let last={k:"",t:0},timer=0;
function chime(kind){
  try{
    const a=A(),notes=kind==="festival"||kind==="grand"?[523,659,784,1047,1319]:kind==="ten"?[523,659,784,1047]:kind==="six"?[523,659,784]:kind==="three"?[523,659]:[659];
    notes.forEach((f,i)=>setTimeout(()=>{try{a.tone(f,.35,.08)}catch(e){}},i*180));
  }catch(e){}
}
function burst(root,x,y,color,n){
  const b=document.createElement("div");b.className="msc-burst";b.style.left=x+"%";b.style.top=y+"%";
  for(let i=0;i<n;i++){
    const s=document.createElement("i"),ang=i/n*Math.PI*2,r=rnd(46,92);
    s.style.setProperty("--dx",Math.round(Math.cos(ang)*r)+"px");s.style.setProperty("--dy",Math.round(Math.sin(ang)*r)+"px");
    s.style.background=color;s.style.boxShadow="0 0 8px 2px "+color;b.appendChild(s);
  }
  b.style.animationDelay=rnd(0,2.4).toFixed(2)+"s";b.style.setProperty("--bd",b.style.animationDelay);
  root.appendChild(b);
}
function lantern(root,i,total,kind){
  const l=document.createElement("span"),big=kind==="first"?3.4:kind==="three"?2.6:kind==="six"?2.2:1.6;
  l.className="msc-l";l.textContent="🏮";
  const spread=total===1?50:total<=6?12+i*(76/Math.max(1,total-1)):rnd(4,94);
  l.style.left=spread+"%";l.style.fontSize=(big*rnd(.85,1.2)).toFixed(2)+"rem";
  l.style.animationDuration=(MS.SECS[kind]*rnd(.7,.95)).toFixed(2)+"s";l.style.animationDelay=(total<=6?i*.25:rnd(0,MS.SECS[kind]*.45)).toFixed(2)+"s";
  l.style.setProperty("--sway",Math.round(rnd(-26,26))+"px");
  if(kind==="festival"||kind==="grand")l.style.filter="hue-rotate("+Math.round(rnd(-40,160))+"deg) drop-shadow(0 0 10px rgba(255,200,90,.9))";
  else l.style.filter="drop-shadow(0 0 10px rgba(255,200,90,.9))";
  root.appendChild(l);
}
function sparkle(root,n,fall){
  for(let i=0;i<n;i++){
    const s=document.createElement("span");s.className=fall?"msc-fall":"msc-sp";s.textContent=fall?"✨":"✦";
    s.style.left=rnd(2,96)+"%";s.style.top=fall?"-6%":rnd(10,80)+"%";s.style.animationDelay=rnd(0,3).toFixed(2)+"s";s.style.fontSize=rnd(.8,1.5).toFixed(2)+"rem";
    root.appendChild(s);
  }
}
function css(){
  if(document.getElementById("msc-css"))return;
  const s=document.createElement("style");s.id="msc-css";
  s.textContent=
".msc-scene{position:fixed;inset:0;z-index:60;pointer-events:none;overflow:hidden;animation:mscIn .5s both}.msc-scene.out{animation:mscOut .7s both}"+
".msc-scene.festival{background:radial-gradient(ellipse at 50% 100%,rgba(255,170,60,.35),rgba(20,16,70,.78) 70%)}"+
".msc-scene.grand{background:linear-gradient(180deg,rgba(255,236,150,.55),rgba(255,170,70,.35) 55%,rgba(120,60,160,.45))}"+
".msc-scene.ten{background:linear-gradient(180deg,rgba(255,170,90,.0),rgba(255,160,70,.32))}.msc-scene.six{background:linear-gradient(180deg,rgba(255,200,120,0),rgba(255,190,90,.22))}"+
".msc-aur{position:absolute;left:-20%;right:-20%;height:38%;top:6%;filter:blur(22px);opacity:.75;animation:mscAur 5s ease-in-out infinite alternate}.msc-aur.a{background:linear-gradient(90deg,transparent,#ffe27a,#ffb347,transparent)}.msc-aur.b{top:26%;background:linear-gradient(90deg,transparent,#ff9ad5,#c4b5fd,transparent);animation-duration:6.5s}"+
".msc-l{position:absolute;bottom:-12%;animation-name:mscUp;animation-timing-function:ease-in;animation-fill-mode:both}"+
".msc-sp{position:absolute;color:#fff6c2;text-shadow:0 0 8px #ffd54a;animation:mscTw 1.4s ease-in-out infinite}.msc-fall{position:absolute;animation:mscFall 3.4s linear infinite}"+
".msc-burst{position:absolute;width:0;height:0;animation:mscBurstBox 1.7s ease-out both}.msc-burst i{position:absolute;left:0;top:0;width:6px;height:6px;border-radius:50%;animation:mscBurst 1.4s ease-out both;animation-delay:inherit}"+
".msc-banner{position:absolute;left:50%;top:14%;transform:translateX(-50%);padding:10px 22px;border-radius:999px;background:rgba(59,47,85,.9);color:#fff;font-weight:900;font-size:1.25rem;box-shadow:0 0 24px rgba(255,213,74,.9);white-space:nowrap;animation:mscPop .7s cubic-bezier(.2,1.6,.4,1) both}"+
".msc-banner small{display:block;font-size:.8rem;font-weight:700;color:#ffe27a;text-align:center}"+
"@keyframes mscIn{from{opacity:0}to{opacity:1}}@keyframes mscOut{to{opacity:0}}@keyframes mscUp{0%{transform:translate(0,0);opacity:0}12%{opacity:1}100%{transform:translate(var(--sway),-118vh);opacity:.9}}"+
"@keyframes mscTw{0%,100%{opacity:.2;transform:scale(.7)}50%{opacity:1;transform:scale(1.2)}}@keyframes mscFall{from{transform:translateY(0)}to{transform:translateY(112vh)}}"+
"@keyframes mscBurstBox{0%,100%{opacity:1}}@keyframes mscBurst{0%{transform:translate(0,0) scale(1);opacity:1}100%{transform:translate(var(--dx),var(--dy)) scale(.2);opacity:0}}"+
"@keyframes mscAur{from{transform:translateX(-6%) skewX(-6deg)}to{transform:translateX(6%) skewX(6deg)}}@keyframes mscPop{from{transform:translateX(-50%) scale(.4);opacity:0}to{transform:translateX(-50%) scale(1);opacity:1}}"+
"body.reduce .msc-l,body.reduce .msc-sp,body.reduce .msc-fall,body.reduce .msc-burst,body.reduce .msc-aur{display:none}body.reduce .msc-scene{animation:none}";
  document.head.appendChild(s);
}
function stop(){
  clearTimeout(timer);
  const o=document.getElementById("msc-scene");if(o)o.remove();
}
function play(kind,detail){
  if(!MS.SECS[kind])return false;
  const now=Date.now();
  if(last.k===kind&&now-last.t<MS.DEBOUNCE)return false;
  last={k:kind,t:now};
  css();stop();
  const root=document.createElement("div");root.id="msc-scene";root.className="msc-scene "+kind;root.setAttribute("aria-hidden","true");
  const secs=reduced()?2:MS.SECS[kind];
  if(!reduced()){
    if(kind==="grand"){const a=document.createElement("div");a.className="msc-aur a";const b=document.createElement("div");b.className="msc-aur b";root.append(a,b)}
    const n=MS.LANTERNS[kind];for(let i=0;i<n;i++)lantern(root,i,n,kind);
    if(kind==="festival"||kind==="grand"){const bn=MS.BURSTS[kind];for(let i=0;i<bn;i++)burst(root,rnd(10,90),rnd(14,52),MS.COLORS[i%MS.COLORS.length],kind==="grand"?18:14)}
    sparkle(root,kind==="first"?6:kind==="three"?10:kind==="six"?14:kind==="ten"?18:24,false);
    if(kind==="grand")sparkle(root,18,true);
  }
  const b=document.createElement("div");b.className="msc-banner";
  b.innerHTML=TITLE[kind]+(detail&&detail.bonus>0?"<small>+"+detail.bonus+" ⭐ bonus</small>":"");
  root.appendChild(b);
  document.body.appendChild(root);chime(kind);
  timer=setTimeout(()=>{root.classList.add("out");timer=setTimeout(stop,750)},secs*1000);
  return true;
}
/* the Festival and Grand Glow pop-ups are found by their titles */
function watchOverlay(){
  const o=document.getElementById("overlay");if(!o)return;
  new MutationObserver(()=>{
    const m=o.querySelector(".modal");if(!m)return;
    const h=m.querySelector("h2"),t=h?h.textContent:"";
    if(/Firefly Festival!/.test(t))play("festival");
    else if(/Grand Glow!/.test(t))play("grand");
  }).observe(o,{childList:true,subtree:true});
}
function start(){
  css();
  window.addEventListener("gt-milestone",e=>{
    const d=e.detail||{};
    if(d.kind&&d.kind!=="festival"&&d.kind!=="grand")setTimeout(()=>play(d.kind,d),700);
  });
  watchOverlay();
}
window.GTMilestones={MS,play,stop};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
