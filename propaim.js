/* Glimmer Trail: Prop Aim. Finds where a piece of furniture really is in the Pet House, so the pet walks to the furniture and not to where it used to be.
   - GTProps.center("Nap") and GTProps.center("Bath") return the spot (in room widths, the same unit the pet's walking uses) of the middle of that prop as drawn right now,
     read from the screen. Season decorations, the Washroom and Kitchen makeover, the wall line and the compact menus all move props; the Nap trip and the Wash trip used fixed numbers and
     so stopped beside the bed and the bath. They now ask here first. If the prop cannot be read at that moment (for example while the room is hidden) they use the last spot that was read,
     and only if there never was one, the old fixed numbers.
   - Only reads the page. Nothing is saved. Loaded before naptrip.js. */
(function(){
"use strict";
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const LAST={};
const last=label=>LAST[label]==null?null:LAST[label];
function read(label,place){
  const rm=$("#ph-room");if(!rm)return null;
  const world=$(".pm-world."+(place||"in"),rm);if(!world)return null;
  const prop=$$(".pm-prop",world).find(p=>p.getAttribute("aria-label")===label);if(!prop)return null;
  const W=rm.clientWidth;if(!W)return null;
  const wr=world.getBoundingClientRect(),el=$(".pm-pe",prop)||prop;
  let r=el.getBoundingClientRect();
  if(!(r.width>0))r=prop.getBoundingClientRect();
  if(!(r.width>0)||!(wr.width>0))return null;
  const pf=((r.left+r.width/2)-wr.left)/W,n=Math.round(wr.width/W);
  if(!isFinite(pf)||pf<=0||pf>=n)return null;
  return Math.round(pf*1000)/1000;
}
function center(label,place){
  try{const v=read(label,place);if(v!=null){LAST[label]=v;return v}}catch(e){}
  return last(label);
}
window.GTProps={center};
})();
