/* Glimmer Trail: Nap Trip. The Nap button now needs the bed: tap it anywhere and the pet walks to the bed in the Playroom, then goes to sleep there.
   - Tap Nap (or the Bed in the Playroom): if the pet is already at the bed it naps at once, as before.
   - Otherwise the pet says it is sleepy time, walks to the Playroom bed (coming back inside first if it is outside) and falls asleep.
   - While it sleeps (a few seconds) it cannot be walked anywhere: taps on the room, the props and the arrows, swipes and the arrow keys do nothing, and the pet does not wander off.
   - It uses the Pet House's own walking and Bed prop and the existing nap code, so meters, stars and sounds are exactly what Nap already did. Nothing new is saved.
   - If the rooms are not showing, Nap simply works as before. Loaded after pethouse.js. */
(function(){
"use strict";
const A=()=>window.GT_API;
const $=(s,r=document)=>r.querySelector(s);
const reduced=()=>document.body.classList.contains("reduce")||(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const BED_AREA=0,BED_PROP=2,BED_X=.8,NEAR=.3;
let trip=0,tripT=0;
const say=t=>{const e=$("#ph-say");if(e)e.textContent=t;try{if(A().readOn&&A().readOn())A().speak(String(t).replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/gu,""))}catch(e2){}};
const roomsOn=()=>{const R=window.GTRooms;return !!(R&&R.state&&$("#ph-room .pm-world"))};
const atBed=()=>{const s=window.GTRooms.state;return s.place==="in"&&Math.abs(s.pf.in-(BED_AREA+BED_X))<=NEAR};
const bedProp=()=>$('#ph-room .pm-world.in .pm-prop[data-i="'+BED_AREA+'"][data-j="'+BED_PROP+'"]');
const asleep=()=>{const p=$("#ph-pet");return !!(p&&p.classList.contains("ph-sleep"))};
function finish(){trip=0;clearTimeout(tripT)}
function go(){
  const p=bedProp();
  if(p){p.click();return}
  const R=window.GTRooms,btn=$('#ph-dock [data-act="nap"]');
  R.walkTo(BED_AREA+BED_X+.11,()=>{if(btn&&btn.isConnected){trip=2;btn.click()}});
}
function start(){
  const R=window.GTRooms;
  trip=1;clearTimeout(tripT);tripT=setTimeout(finish,14000);
  say("Sleepy time! Let's go to the bed. 🛏️");
  if(R.state.place==="out"){R.switchPlace("in");setTimeout(go,reduced()?60:760)}else go();
}
/* the Nap button */
document.addEventListener("click",e=>{
  const b=e.target.closest&&e.target.closest('#ph-dock [data-act="nap"]');
  if(!b||b.disabled||!roomsOn())return;
  if(trip===2||atBed()){finish();window.GTRooms.state.last=Date.now();return}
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
window.GTNapTrip={start,atBed};
})();
