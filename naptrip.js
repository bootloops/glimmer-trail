/* Glimmer Trail: Nap Trip. The Nap button now needs the bed: tap it anywhere and the pet walks to the bed in the Playroom, then goes to sleep there.
   - Tap Nap (or the Bed in the Playroom): if the pet is already at the bed it naps at once, as before.
   - Otherwise the pet says it is sleepy time, walks to the Playroom bed (coming back inside first if it is outside) and falls asleep.
   - While it sleeps (a few seconds) it cannot be walked anywhere: taps on the room, the props and the arrows, swipes and the arrow keys do nothing, and the pet does not wander off.
   - The bed is drawn bigger (see styles.css, --bed-scale) and the pet walks onto the middle of it, lifts up and lies down on it while it sleeps (--bed-lift, --bed-tilt).
   - It uses the Pet House's own walking and the existing nap code, so meters, stars and sounds are exactly what Nap already did. Nothing new is saved.
   - If the rooms are not showing, Nap simply works as before. Loaded after pethouse.js. */
(function(){
"use strict";
const A=()=>window.GT_API;
const $=(s,r=document)=>r.querySelector(s);
const reduced=()=>document.body.classList.contains("reduce")||(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const BED_AREA=0,BED_X=.8,ON=.04;
const bedPF=()=>{try{const c=window.GTProps&&window.GTProps.center("Nap");if(c!=null)return c}catch(e){}return BED_AREA+BED_X};
let trip=0,tripT=0;
const say=t=>{const e=$("#ph-say");if(e)e.textContent=t;try{if(A().readOn&&A().readOn())A().speak(String(t).replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/gu,""))}catch(e2){}};
const roomsOn=()=>{const R=window.GTRooms;return !!(R&&R.state&&$("#ph-room .pm-world"))};
const onBed=()=>{const s=window.GTRooms.state;return s.place==="in"&&Math.abs(s.pf.in-bedPF())<=ON};
const asleep=()=>{const p=$("#ph-pet");return !!(p&&p.classList.contains("ph-sleep"))};
function finish(){trip=0;clearTimeout(tripT)}
function go(){
  window.GTRooms.walkTo(bedPF(),()=>{const btn=$('#ph-dock [data-act="nap"]');if(btn&&btn.isConnected&&!btn.disabled){trip=2;btn.click()}else finish()});
}
function start(){
  const R=window.GTRooms;
  trip=1;clearTimeout(tripT);tripT=setTimeout(finish,14000);
  say("Sleepy time! Let's go to the bed. 🛏️");
  R.state.last=Date.now();
  if(R.state.place==="out"){R.switchPlace("in");setTimeout(go,reduced()?60:760)}else go();
}
/* the Nap button */
document.addEventListener("click",e=>{
  const b=e.target.closest&&e.target.closest('#ph-dock [data-act="nap"]');
  if(!b||b.disabled||!roomsOn())return;
  if(trip===2||onBed()){finish();window.GTRooms.state.last=Date.now();return}
  e.preventDefault();e.stopImmediatePropagation();
  if(!trip)start();
},true);
/* asleep: no walking */
const still=e=>{
  if(!asleep())return;
  const t=e.target;if(!t||!t.closest||!t.closest("#ph-room"))return;
  if(t.closest("#ph-pet,.pm-shop,.ph-juke"))return;
  e.stopPropagation();if(e.type==="click")e.preventDefault();
};
["click","pointerdown","pointerup"].forEach(t=>document.addEventListener(t,still,true));
document.addEventListener("keydown",e=>{if(asleep()&&(e.key==="ArrowLeft"||e.key==="ArrowRight")){e.stopImmediatePropagation();e.preventDefault()}},true);
/* the bed prop, drawn bigger. Set inline so animations and other rules cannot undo it. Live test: document.documentElement.style.setProperty("--bed-scale","4") */
function bigBed(){
  const el=$('#ph-room .pm-panel.pm-play .pm-prop[aria-label="Nap"] .pm-pe')||$('#ph-room .pm-prop[aria-label="Nap"] .pm-pe');
  if(!el)return;
  const v=parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--bed-scale"))||2.4;
  if(el.dataset.bed!==String(v)){el.dataset.bed=String(v);el.style.display="inline-block";el.style.zoom=String(v)}
}
/* lie on the bed while asleep */
setInterval(()=>{
  bigBed();
  const st=$(".ph-stage");if(!st)return;
  const on=roomsOn()&&asleep()&&onBed();
  if(st.classList.contains("pm-onbed")!==on)st.classList.toggle("pm-onbed",on);
},250);
window.GTNapTrip={start,onBed};
})();
