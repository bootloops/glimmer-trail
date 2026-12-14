/* Glimmer Trail: Wash Trip. The Wash button now needs the washroom: tap it anywhere and the pet walks home to the bathtub, then has its bath.
   - Tap Wash (or the Bath in the washroom): if the pet is already at the bathtub it washes at once, as before.
   - Otherwise the pet says it is bath time, walks to the Washroom (coming back inside first if it is outside) and washes in the tub.
   - It uses the Pet House's own walking and its Bath prop, so nothing new is saved and meters, stars and sounds are exactly what Wash already did.
   - If the rooms are not showing (older screen), Wash simply works as before. Loaded after pethouse.js. */
(function(){
"use strict";
const A=()=>window.GT_API;
const $=(s,r=document)=>r.querySelector(s);
const reduced=()=>document.body.classList.contains("reduce")||(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const WASH_AREA=3,BATH_X=.3,NEAR=.06;
const bathPF=()=>{try{const c=window.GTProps&&window.GTProps.center("Bath");if(c!=null)return c}catch(e){}return WASH_AREA+BATH_X};
let trip=0,tripT=0;
const say=t=>{const e=$("#ph-say");if(e)e.textContent=t;try{if(A().readOn&&A().readOn())A().speak(String(t).replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/gu,""))}catch(e2){}};
const roomsOn=()=>{const R=window.GTRooms;return !!(R&&R.state&&$("#ph-room .pm-world"))};
const atBath=()=>{const s=window.GTRooms.state;return s.place==="in"&&Math.abs(s.pf.in-bathPF())<=NEAR};
const bathProp=()=>$('#ph-room .pm-world.in .pm-prop[data-i="'+WASH_AREA+'"][data-j="0"]');
function finish(){trip=0;clearTimeout(tripT)}
function go(){
  const R=window.GTRooms;
  R.walkTo(bathPF(),()=>{const b=$('#ph-dock [data-act="wash"]');if(b&&b.isConnected){trip=2;b.click()}else finish()});
}
function start(){
  const R=window.GTRooms;
  trip=1;clearTimeout(tripT);tripT=setTimeout(finish,12000);
  say("Bath time! Let's go to the washroom. 🛁");
  if(R.state.place==="out"){R.switchPlace("in");setTimeout(go,reduced()?60:760)}else go();
}
document.addEventListener("click",e=>{
  const b=e.target.closest&&e.target.closest('#ph-dock [data-act="wash"]');
  if(!b||b.disabled||!roomsOn())return;
  if(trip===2||atBath()){finish();return}
  e.preventDefault();e.stopImmediatePropagation();
  if(!trip)start();
},true);
window.GTWashTrip={start,atBath};
})();
