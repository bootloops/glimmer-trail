/* Glimmer Trail: Bath and Bed Looks. The pet sits IN the bathtub with foam in front of it, and sleeps ON the bed.
   What it does (looks only; nothing is saved, no meters, stars or sounds are touched, and the walking and the Wash/Nap buttons work exactly as before):
   - Wash: when the pet is standing at the tub and Wash is pressed, the pet hops up so it sits in the tub with its face above the edge, a front wall of the tub with foam bubbles and the little duck is drawn over its lower part
     (and follows the tub's little bob), it stays about BATH_MS (3.6 seconds), then hops back out. While it bathes, taps on the room do nothing, as when it sleeps.
   - Nap: while the pet sleeps at the bed it is lifted onto the bed, sitting up in its sleeping picture (which already has its blue blanket), not turned on its side, so it looks tucked in on the mattress.
     It comes back down when it wakes. This does not depend on the Nap trip's own lying-down class, so it also works when that class is missing.
   - The tub overlay is drawn here (no downloads), sits above the pet, cannot be tapped, and is removed when the room is redrawn. If a prop or the stage cannot be found, nothing changes and the old look stays.
   Knobs (also in DEV_GUIDE.md): SEAT, BATH_MS, BED_SEAT, BED_TILT in BB below. Live test: GTBathBed.BB.BED_SEAT=.9, then nap again. Loaded after washtrip.js. */
(function(){
"use strict";
const $=(s,r=document)=>r.querySelector(s);
const reduced=()=>document.body.classList.contains("reduce")||(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const BB={SEAT:.58,BATH_MS:3600,BATH_MS_REDUCED:2000,NEAR:.08,BED_SEAT:.86,BED_NEAR:.12,BED_TILT:0};
let bath=null,bed=null;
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
/* where the pet's feet stand when it is on the floor (ignores any lift that is already applied) */
function floorBottom(rm,st){return rm.getBoundingClientRect().bottom-(parseFloat(getComputedStyle(st).bottom)||0)}
function nearProp(label,tol){
  try{const R=window.GTRooms,c=window.GTProps&&window.GTProps.center(label);return c!=null&&R.state.place==="in"&&Math.abs(R.state.pf.in-c)<=tol}catch(e){return false}
}

/* ---------- the tub ---------- */
const FOAM=[[14,24,5],[26,21,6],[38,25,5],[50,20,6.4],[62,24,5],[76,21,6],[86,25,4.6]];
const TUB='<svg viewBox="0 0 96 68" width="100%" height="100%" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M6 30H90V42Q90 56 76 56H20Q6 56 6 42Z" fill="#fff" stroke="#9cc4e0" stroke-width="2.4"/><rect x="10" y="33" width="76" height="8" rx="3" fill="#bfe6ff" opacity=".75"/><rect x="2" y="22" width="92" height="8" rx="4" fill="#fff" stroke="#9cc4e0" stroke-width="2.4"/><g class="bb-foam">'+FOAM.map(c=>'<circle cx="'+c[0]+'" cy="'+c[1]+'" r="'+c[2]+'" fill="#fff" stroke="#bfe6ff" stroke-width="1.6"/>').join("")+'</g><text x="68" y="31" font-size="12" class="bb-duck">🦆</text></svg>';
function follow(){
  if(!bath)return;
  const rm=room(),a=art("Bath");
  if(!rm||!bath.el.isConnected){endBath();return}
  if(a)box(bath.el,a,rm.getBoundingClientRect());
  requestAnimationFrame(follow);
}
function startBath(){
  if(bath||!roomsOn())return;
  const rm=room(),st=stage(),a=art("Bath");if(!rm||!st||!a)return;
  const rr=rm.getBoundingClientRect();
  const dy=Math.round((a.top+a.height*BB.SEAT)-floorBottom(rm,st));
  const el=document.createElement("div");el.className="bb-tub";el.setAttribute("aria-hidden","true");el.innerHTML=TUB;
  box(el,a,rr);rm.appendChild(el);
  st.classList.add("bb-in");st.style.setProperty("translate","0 "+dy+"px");
  requestAnimationFrame(()=>el.classList.add("on"));
  bath={el,st,tm:setTimeout(endBath,reduced()?BB.BATH_MS_REDUCED:BB.BATH_MS)};
  requestAnimationFrame(follow);
}
function endBath(){
  if(!bath)return;const b=bath;bath=null;clearTimeout(b.tm);
  try{b.st.style.removeProperty("translate");b.st.classList.remove("bb-in")}catch(e){}
  b.el.classList.remove("on");setTimeout(()=>{if(b.el.isConnected)b.el.remove()},reduced()?0:500);
}
document.addEventListener("click",e=>{
  const b=e.target.closest&&e.target.closest('#ph-dock [data-act="wash"]');
  if(!b||b.disabled||!roomsOn())return;
  if(nearProp("Bath",BB.NEAR))setTimeout(startBath,0);
},true);
/* while bathing: no walking */
const still=e=>{
  if(!bath)return;
  const t=e.target;if(!t||!t.closest||!t.closest("#ph-room"))return;
  if(t.closest("#ph-pet,.pm-shop,.ph-juke,.bth-card"))return;
  e.stopPropagation();if(e.type==="click")e.preventDefault();
};
["click","pointerdown","pointerup"].forEach(t=>document.addEventListener(t,still,true));
document.addEventListener("keydown",e=>{if(bath&&(e.key==="ArrowLeft"||e.key==="ArrowRight")){e.stopImmediatePropagation();e.preventDefault()}},true);

/* ---------- the bed ---------- */
function dropBed(){
  if(!bed)return;const b=bed;bed=null;
  try{b.st.style.removeProperty("translate");b.st.classList.remove("bb-bed");if(b.p)b.p.style.removeProperty("rotate")}catch(e){}
}
function tick(){
  const rm=room(),st=stage(),p=pet();
  const want=!!(rm&&st&&p&&roomsOn()&&!bath&&p.classList.contains("ph-sleep")&&nearProp("Nap",BB.BED_NEAR));
  if(bed&&(!want||bed.st!==st||!bed.st.isConnected))dropBed();
  if(!want)return;
  const a=art("Nap");if(!a)return;
  const dy=Math.round((a.top+a.height*BB.BED_SEAT)-floorBottom(rm,st));
  if(!bed||Math.abs(dy-bed.dy)>1){
    st.style.setProperty("translate","0 "+dy+"px");
    p.style.setProperty("rotate",BB.BED_TILT+"deg");
    st.classList.add("bb-bed");
    bed={st,p,dy};
  }
}
function css(){
  if(document.getElementById("bb-css"))return;
  const s=document.createElement("style");s.id="bb-css";
  s.textContent=
".bb-tub{position:absolute;z-index:2;pointer-events:none;opacity:0;transition:opacity .25s}.bb-tub.on{opacity:1}"+
".ph-stage.bb-in .pa-shadow,.ph-stage.bb-bed .pa-shadow{display:none}"+
".bb-foam circle{transform-box:fill-box;transform-origin:50% 100%;animation:bbBob 1.6s ease-in-out infinite}.bb-foam circle:nth-child(2n){animation-delay:-.5s}.bb-foam circle:nth-child(3n){animation-delay:-1s}.bb-duck{animation:bbBob 2.2s ease-in-out infinite}"+
"@keyframes bbBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-1.6px)}}"+
"body.reduce .bb-foam circle,body.reduce .bb-duck,body.reduce .bb-tub{animation:none;transition:none}"+
"@media (prefers-reduced-motion:reduce){.bb-foam circle,.bb-duck,.bb-tub{animation:none;transition:none}}";
  document.head.appendChild(s);
}
function start(){css();setInterval(tick,120);window.addEventListener("resize",()=>{if(bath)endBath()})}
window.GTBathBed={BB,startBath,endBath};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
