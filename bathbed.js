/* Glimmer Trail: Bath and Bed Looks. The pet is now IN the bathtub with foam in front of it, and UNDER a quilt on the bed.
   What it does (looks only; nothing is saved, no meters, stars or sounds are touched, and the walking and the Wash/Nap buttons work exactly as before):
   - Wash: when the pet is standing at the tub and Wash is pressed, the pet hops up so it sits in the tub, a front wall of the tub with foam bubbles and the little duck is drawn over its lower half, it stays
     for about BATH_MS (3.6 seconds, a little longer than the wiggle), then hops back out. While it bathes, taps on the room do nothing, as when it sleeps.
   - Nap: while the pet sleeps on the bed (the Nap trip puts the class pm-onbed on the stage), a striped quilt is drawn over its body from the middle to the feet, and gently rises and falls like breathing.
   - The overlays are drawn here (no downloads), sit in the room above the pet, cannot be tapped, and are removed when the room is redrawn. If anything cannot be found, nothing is drawn and the old look stays.
   Knobs (also in DEV_GUIDE.md): SEAT, BATH_MS, QUILT_FROM, QUILT_OVER in BB below. Live test: GTBathBed.BB.SEAT=.8 then wash again. Loaded after washtrip.js. */
(function(){
"use strict";
const $=(s,r=document)=>r.querySelector(s);
const reduced=()=>document.body.classList.contains("reduce")||(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const BB={SEAT:.74,BATH_MS:3600,BATH_MS_REDUCED:2000,NEAR:.08,QUILT_FROM:.34,QUILT_OVER:.12};
let bath=null,quilt=null;
const room=()=>$("#ph-room"),stage=()=>$("#ph-room .ph-stage"),pet=()=>$("#ph-pet");
const roomsOn=()=>{const R=window.GTRooms;return !!(R&&R.state&&$("#ph-room .pm-world"))};
function art(label){
  const rm=room();if(!rm)return null;
  const w=$(".pm-world.in",rm);if(!w)return null;
  const p=[...w.querySelectorAll(".pm-prop")].find(x=>x.getAttribute("aria-label")===label);if(!p)return null;
  const e=$(".pm-pe",p)||p,r=e.getBoundingClientRect();
  return r.width>0&&r.height>0?r:null;
}
function box(el,r,rr){el.style.left=(r.left-rr.left)+"px";el.style.top=(r.top-rr.top)+"px";el.style.width=r.width+"px";el.style.height=r.height+"px"}

/* ---------- the tub ---------- */
const FOAM=[[14,24,5],[26,21,6],[38,25,5],[50,20,6.4],[62,24,5],[76,21,6],[86,25,4.6]];
const TUB='<svg viewBox="0 0 96 68" width="100%" height="100%" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M6 30H90V42Q90 56 76 56H20Q6 56 6 42Z" fill="#fff" stroke="#9cc4e0" stroke-width="2.4"/><rect x="10" y="33" width="76" height="8" rx="3" fill="#bfe6ff" opacity=".75"/><rect x="2" y="22" width="92" height="8" rx="4" fill="#fff" stroke="#9cc4e0" stroke-width="2.4"/><g class="bb-foam">'+FOAM.map(c=>'<circle cx="'+c[0]+'" cy="'+c[1]+'" r="'+c[2]+'" fill="#fff" stroke="#bfe6ff" stroke-width="1.6"/>').join("")+'</g><text x="68" y="31" font-size="12" class="bb-duck">🦆</text></svg>';
function startBath(){
  if(bath||!roomsOn())return;
  const rm=room(),st=stage(),a=art("Bath");if(!rm||!st||!a)return;
  const rr=rm.getBoundingClientRect(),sr=st.getBoundingClientRect();
  const dy=Math.round((a.top+a.height*BB.SEAT)-sr.bottom);
  const el=document.createElement("div");el.className="bb-tub";el.setAttribute("aria-hidden","true");el.innerHTML=TUB;
  box(el,a,rr);rm.appendChild(el);
  st.classList.add("bb-in");st.style.setProperty("translate","0 "+dy+"px");
  requestAnimationFrame(()=>el.classList.add("on"));
  bath={el,st,dy,tm:setTimeout(endBath,reduced()?BB.BATH_MS_REDUCED:BB.BATH_MS)};
}
function endBath(){
  if(!bath)return;const b=bath;bath=null;clearTimeout(b.tm);
  try{b.st.style.removeProperty("translate");b.st.classList.remove("bb-in")}catch(e){}
  b.el.classList.remove("on");setTimeout(()=>{if(b.el.isConnected)b.el.remove()},reduced()?0:500);
}
document.addEventListener("click",e=>{
  const b=e.target.closest&&e.target.closest('#ph-dock [data-act="wash"]');
  if(!b||b.disabled||!roomsOn())return;
  try{
    const R=window.GTRooms,c=window.GTProps&&window.GTProps.center("Bath");
    if(c!=null&&R.state.place==="in"&&Math.abs(R.state.pf.in-c)<=BB.NEAR)setTimeout(startBath,0);
  }catch(e2){}
},true);
/* while bathing: no walking */
const still=e=>{
  if(!bath)return;
  const t=e.target;if(!t||!t.closest||!t.closest("#ph-room"))return;
  if(t.closest("#ph-pet,.pm-shop,.ph-juke"))return;
  e.stopPropagation();if(e.type==="click")e.preventDefault();
};
["click","pointerdown","pointerup"].forEach(t=>document.addEventListener(t,still,true));
document.addEventListener("keydown",e=>{if(bath&&(e.key==="ArrowLeft"||e.key==="ArrowRight")){e.stopImmediatePropagation();e.preventDefault()}},true);

/* ---------- the quilt ---------- */
const QUILT='<svg viewBox="0 0 100 60" width="100%" height="100%" preserveAspectRatio="none" aria-hidden="true" focusable="false"><defs><clipPath id="bbQc"><path d="M3 16Q3 6 14 6H88Q98 6 98 16V50Q98 57 90 57H12Q3 57 3 48Z"/></clipPath></defs><g class="bb-q"><path d="M3 16Q3 6 14 6H88Q98 6 98 16V50Q98 57 90 57H12Q3 57 3 48Z" fill="#8ec5ff"/><g clip-path="url(#bbQc)"><path d="M26 0V60M46 0V60M66 0V60M86 0V60" stroke="#fff" stroke-width="7" opacity=".6"/><rect x="0" y="0" width="14" height="60" fill="#fff" opacity=".92"/></g><path d="M3 16Q3 6 14 6H88Q98 6 98 16V50Q98 57 90 57H12Q3 57 3 48Z" fill="none" stroke="#3b2f55" stroke-width="2.2" stroke-linejoin="round"/><path d="M18 14H88" stroke="#3b2f55" stroke-width="1.2" stroke-dasharray="3 3" opacity=".35"/></g></svg>';
function quiltRect(p,rr){
  const r=p.getBoundingClientRect(),rot=parseFloat(getComputedStyle(p).rotate)||0,dir=rot>=0?-1:1;
  let L,R;
  if(dir>0){L=r.left+r.width*BB.QUILT_FROM;R=r.right+r.width*BB.QUILT_OVER}
  else{L=r.left-r.width*BB.QUILT_OVER;R=r.right-r.width*BB.QUILT_FROM}
  return {left:L,top:r.top+r.height*.30,width:R-L,height:r.height*.66,dir};
}
function tick(){
  const rm=room(),st=stage(),p=pet();
  const want=!!(rm&&st&&p&&st.classList.contains("pm-onbed")&&p.classList.contains("ph-sleep")&&!bath);
  if(quilt&&(!want||!quilt.el.isConnected)){const q=quilt;quilt=null;q.el.classList.remove("on");setTimeout(()=>{if(q.el.isConnected)q.el.remove()},reduced()?0:450)}
  if(want){
    if(!quilt){
      const el=document.createElement("div");el.className="bb-quilt";el.setAttribute("aria-hidden","true");el.innerHTML=QUILT;rm.appendChild(el);quilt={el};
      requestAnimationFrame(()=>{if(quilt&&quilt.el===el)el.classList.add("on")});
    }
    const rr=rm.getBoundingClientRect(),q=quiltRect(p,rr);
    box(quilt.el,{left:q.left,top:q.top,width:q.width,height:q.height},rr);
    quilt.el.style.transform=q.dir<0?"scaleX(-1)":"";
  }
}
function css(){
  if(document.getElementById("bb-css"))return;
  const s=document.createElement("style");s.id="bb-css";
  s.textContent=
".bb-tub,.bb-quilt{position:absolute;z-index:2;pointer-events:none;opacity:0;transition:opacity .25s}.bb-tub.on,.bb-quilt.on{opacity:1}.bb-quilt{transition:opacity .35s .3s}"+
".ph-stage.bb-in .pa-shadow{display:none}"+
".bb-foam circle{transform-box:fill-box;transform-origin:50% 100%;animation:bbBob 1.6s ease-in-out infinite}.bb-foam circle:nth-child(2n){animation-delay:-.5s}.bb-foam circle:nth-child(3n){animation-delay:-1s}.bb-duck{animation:bbBob 2.2s ease-in-out infinite}"+
".bb-quilt svg{transform-origin:50% 100%;animation:bbBreathe 3.2s ease-in-out infinite}"+
"@keyframes bbBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-1.6px)}}@keyframes bbBreathe{0%,100%{transform:scaleY(1)}50%{transform:scaleY(1.05)}}"+
"body.reduce .bb-foam circle,body.reduce .bb-duck,body.reduce .bb-quilt svg,body.reduce .bb-tub,body.reduce .bb-quilt{animation:none;transition:none}"+
"@media (prefers-reduced-motion:reduce){.bb-foam circle,.bb-duck,.bb-quilt svg,.bb-tub,.bb-quilt{animation:none;transition:none}}";
  document.head.appendChild(s);
}
function start(){css();setInterval(tick,120);window.addEventListener("resize",()=>{if(bath)endBath()})}
window.GTBathBed={BB,startBath,endBath};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
