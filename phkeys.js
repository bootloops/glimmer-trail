/* Glimmer Trail: Pet House keys. Walk the pet around the Pet House with the keyboard, the same way as in the adventure levels.
   - Left and right arrows (or A and D): hold to walk along the room. The pet turns to face the way it walks and the view follows. Tap-to-walk and swipes still work.
   - Up arrow, W or Space: a little hop.
   - Enter or E: use the thing the pet is standing next to (the glowing one): the toys, the bed, the closet, the door and so on.
   - Shift with left or right (or Page Up and Page Down): jump to the next room (what the plain arrows did before).
   - Keys do nothing while a pop-up is open, while typing, or while the pet is busy napping or in the bath, so nothing gets in the way.
   - Uses the room's own walking (GTRooms in pethouse.js); nothing new is saved. A small hint shows the first few times on a computer. Loaded after pethouse.js. */
(function(){
"use strict";
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const R=()=>window.GTRooms;
const KN={SPEED:.42,REACH:.13,HINTS:3,HOP_MS:900};
const held={l:0,r:0};
let raf=0,last=0,hintN=0,nearEl=null;
const reduced=()=>document.body.classList.contains("reduce")||(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const typing=t=>!!t&&(/INPUT|TEXTAREA|SELECT/.test(t.tagName||"")||t.isContentEditable);
function ready(){
  const g=R(),room=$("#ph-room");
  if(!g||!g.state||!g.place||!g.camFor||!room||!room.querySelector(".pm-world")||!$(".ph-stage",room))return null;
  if($("#overlay .modal,#overlay .ph-modal"))return null;
  if($(".kc-card,.pb-book",room))return null;
  const pet=$("#ph-pet"),st=$(".ph-stage",room);
  if(!pet||pet.classList.contains("ph-sleep")||pet.classList.contains("ph-wash")||st.classList.contains("pm-onbed"))return null;
  return {g,room,pet,st};
}
function nA(g){return g.nA()}
function frame(ts){
  raf=0;
  const c=ready();
  if(!c||(!held.l&&!held.r)){clear(c);return}
  const g=c.g,S=g.state,k=S.place,dt=Math.min(.05,last?(ts-last)/1000:.016);last=ts;
  const dir=(held.r?1:0)-(held.l?1:0);
  if(dir){
    S.tok++;S.last=Date.now();
    const n=nA(g);
    S.pf[k]=Math.max(.07,Math.min(n-.07,S.pf[k]+dir*KN.SPEED*dt));
    if(S.cam[k]==null)S.cam[k]=g.camFor(S.pf[k]);
    S.cam[k]+=(g.camFor(S.pf[k])-S.cam[k])*Math.min(1,dt*7);
    c.st.classList.add("pm-walk");c.st.classList.toggle("pm-flip",dir<0);
    g.place();
  }
  mark(c);
  raf=requestAnimationFrame(frame);
}
function clear(c){
  last=0;
  c=c||ready();
  const st=$(".ph-stage");if(st)st.classList.remove("pm-walk");
  if(c)mark(c);
}
/* the thing in front of the pet glows, so Enter has an obvious target */
function nearest(c){
  const sr=c.st.getBoundingClientRect(),cx=sr.left+sr.width/2,W=c.room.clientWidth||1;
  let best=null,bd=KN.REACH*W+30;
  $$(".pm-prop",c.room).forEach(b=>{
    if(b.closest(".pm-world.in")&&c.g.state.place!=="in"||b.closest(".pm-world.out")&&c.g.state.place!=="out")return;
    const r=b.getBoundingClientRect();if(r.width<2)return;
    const rr=c.room.getBoundingClientRect();if(r.right<rr.left||r.left>rr.right)return;
    const d=Math.abs(r.left+r.width/2-cx);
    if(d<bd){bd=d;best=b}
  });
  return best;
}
function mark(c){
  const b=nearest(c);
  if(b===nearEl)return;
  if(nearEl)nearEl.classList.remove("pk-near");
  nearEl=b;if(b)b.classList.add("pk-near");
}
function hop(c){
  const p=c.pet;if(p.classList.contains("ph-play"))return;
  p.classList.add("ph-play");setTimeout(()=>p.classList.remove("ph-play"),KN.HOP_MS);
  try{window.GT_API.tone(540+Math.random()*120,.18,.06)}catch(e){}
  c.g.state.last=Date.now();
}
function useNear(c){
  const b=nearest(c);
  if(b){c.g.state.last=Date.now();b.click()}
}
function onDown(e){
  if(e.ctrlKey||e.metaKey||e.altKey||typing(e.target))return;
  const k=e.key,c=ready();if(!c)return;
  const dir=k==="ArrowLeft"||k==="a"||k==="A"?-1:k==="ArrowRight"||k==="d"||k==="D"?1:0;
  if(dir&&e.shiftKey){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)c.g.step(dir);return}
  if(dir){
    e.preventDefault();e.stopImmediatePropagation();
    if(dir<0)held.l=1;else held.r=1;
    hideHint();if(!raf)raf=requestAnimationFrame(frame);return;
  }
  if(k==="PageUp"||k==="PageDown"){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)c.g.step(k==="PageUp"?-1:1);return}
  const onBtn=/^(BUTTON|A)$/.test((e.target||{}).tagName||"");
  if(k==="ArrowUp"||k==="w"||k==="W"||(k===" "&&!onBtn)){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)hop(c);return}
  if((k==="Enter"&&!onBtn)||k==="e"||k==="E"){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)useNear(c)}
}
function onUp(e){
  const k=e.key;
  if(k==="ArrowLeft"||k==="a"||k==="A")held.l=0;
  if(k==="ArrowRight"||k==="d"||k==="D")held.r=0;
}
function reset(){held.l=0;held.r=0}
/* a small reminder on computers, the first few times */
function hideHint(){const h=$(".pk-hint");if(h)h.remove()}
function showHint(){
  const room=$("#ph-room");if(!room||$(".pk-hint",room)||!room.querySelector(".pm-world"))return;
  if(!(window.matchMedia&&window.matchMedia("(hover: hover) and (pointer: fine)").matches))return;
  let n=0;try{n=+localStorage.getItem("glimmerTrail.pkhint")||0}catch(e){}
  if(n>=KN.HINTS||hintN)return;hintN=1;
  try{localStorage.setItem("glimmerTrail.pkhint",String(n+1))}catch(e){}
  const h=document.createElement("div");h.className="pk-hint";h.setAttribute("aria-hidden","true");h.textContent="← → walk · Space hop · Enter use";
  room.appendChild(h);setTimeout(()=>{h.remove()},9000);
}
function css(){
  if($("#pk-css"))return;
  const s=document.createElement("style");s.id="pk-css";
  s.textContent=".pm-prop.pk-near{filter:drop-shadow(0 0 7px #fde047) drop-shadow(0 0 3px #fff)}.pm-prop.pk-near .pm-pl{background:#fde047;color:#3b2f55}"+
  ".pk-hint{position:absolute;left:50%;bottom:8px;transform:translateX(-50%);z-index:6;padding:5px 12px;border-radius:999px;background:rgba(59,47,85,.82);color:#fff;font-size:.8rem;font-weight:700;pointer-events:none;white-space:nowrap;animation:pkIn .4s both}"+
  "@keyframes pkIn{from{opacity:0}to{opacity:1}}body.reduce .pk-hint{animation:none}";
  document.head.appendChild(s);
}
function start(){
  css();
  window.addEventListener("keydown",onDown,true);
  window.addEventListener("keyup",onUp,true);
  window.addEventListener("blur",reset);
  const v=document.getElementById("view");
  if(v)new MutationObserver(()=>{reset();nearEl=null;setTimeout(showHint,600)}).observe(v,{childList:true,subtree:false});
  setTimeout(showHint,800);
}
window.GTPetKeys={KN,held,nearest:()=>{const c=ready();return c?nearest(c):null}};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
