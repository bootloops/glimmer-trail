/* Glimmer Trail: Wall Line. Puts the furniture and things in every Pet House room (and outside) against the back wall, all standing on the seam where the wall meets the floor (the baseboard line), with the walking space in front for the pet.
   Before, things stood near the bottom of the picture, so they looked like they were in front of the wall and the pet had little room. Now the bottom of each drawn thing, and of the door, sits on the seam (or on the fence base, tree base or water line outside).
   - Every room has its own seam, worked out from its own picture so it stays in the right place at any screen size: Playroom, Home, Kitchen, Washroom, Yard, Park and Pond. The drawn furniture is measured by its real bottom (not the label box), so the labels now sit under it, on the floor.
   - Emoji things (the door, toys, the bed...) leave a little empty space under the picture inside their box; that space is taken out so their feet touch the seam too.
   - The drawn furniture is sized to match the wall behind it (the same scale as the room picture), as long as it still fits the width of the room.
   - Floating and hanging things (the butterflies, the rainbow, the recipe board, the toothbrush shelf, the menorah and kinara) keep their own height. Small things on the floor in front of something (the Christmas presents) sit a little lower, in front of it.
   - The Playroom bed moves up with the line, and the sleeping pet moves up with it, so it still lies on the bed.
   - Nothing about what things do changes: names, order, left and right places, walking, the bath trip and the nap trip are the same.
   - To tune a room live in the Console: GTWallLine.KN.LINE_U.kitchen=208, then GTWallLine.apply(). A bigger number is lower on the screen. Loaded after phkitchen.js. */
(function(){
"use strict";
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const KN={LINE_U:{play:204.5,kitchen:206.5,wash:206.5,yard:208.5,park:216,pond:232},HOME_FLOOR:.71,HOME_OFF:.004,PRESENT_B:10,PRESENT_DROP:.03,EMOJI_BASE:.12,KCU_BOOST:1.15,BOARD_GAP:10,WIN_LEFT_U:144};
const KINDS=["play","home","kitchen","wash","yard","park","pond"];
const FLOORC={floor_wood:"#c8956a",floor_grass:"#7ccf6a",floor_rug:"#e8798a",floor_cloud:"#f4f8ff"};
const kindOf=p=>KINDS.find(k=>p.classList.contains("pm-"+k));
const rgb=h=>{const m=/^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(h);return m?`rgb(${parseInt(m[1],16)}, ${parseInt(m[2],16)}, ${parseInt(m[3],16)})`:""};
function homeFloorTop(panel,W,H){
  let want="rgb(200, 149, 106)";
  try{const h=window.GTPet.P().home||{};want=rgb(FLOORC[h.floor]||"#c8956a")}catch(e){}
  const pr=panel.getBoundingClientRect();
  for(const el of $$("*",panel)){
    if(el.closest(".pm-prop"))continue;
    if(el.offsetWidth<W*.9)continue;
    if(getComputedStyle(el).backgroundColor!==want)continue;
    const top=el.getBoundingClientRect().top-pr.top;
    if(top>H*.4&&top<H*.92)return top;
  }
  return KN.HOME_FLOOR*H;
}
function lineY(panel){
  const k=kindOf(panel);if(!k)return null;
  const W=panel.clientWidth,H=panel.clientHeight;if(!W||!H)return null;
  if(k==="home")return homeFloorTop(panel,W,H)+KN.HOME_OFF*H;
  const s=Math.max(W/400,H/300),off=(300*s-H)/2;
  return KN.LINE_U[k]*s-off;
}
function kcuOf(room){
  const W=room.clientWidth,H=room.clientHeight;if(!W||!H)return null;
  return Math.min(Math.max(W/400,H/300),KN.KCU_BOOST*W/400);
}
function placeBoard(panel){
  const bd=$$(".pm-prop",panel).find(b=>b.getAttribute("aria-label")==="Recipes");if(!bd)return;
  const W=panel.clientWidth,H=panel.clientHeight;if(!W||!H)return;
  const s=Math.max(W/400,H/300),offX=(400*s-W)/2,winL=KN.WIN_LEFT_U*s-offX,w=bd.getBoundingClientRect().width||50;
  const c=Math.max(w/2+4,winL-w/2-KN.BOARD_GAP);
  bd.style.left=(c/W*100).toFixed(2)+"%";
  if(!bd.dataset.kct)bd.dataset.kct=String(parseFloat(bd.style.top)||26);
  const mixEl=$$(".pm-prop",panel).find(b=>b.getAttribute("aria-label")==="Mix"),mixSvg=mixEl&&$("svg",mixEl);
  if(mixSvg){
    const pr=panel.getBoundingClientRect(),offY=(300*s-H)/2,h=bd.getBoundingClientRect().height,mixTop=mixSvg.getBoundingClientRect().top-pr.top;
    const top=Math.max(76*s-offY+2,Math.min(parseFloat(bd.dataset.kct)/100*H,mixTop-h-4));
    bd.style.top=Math.round(top)+"px";
  }
}
function apply(){
  const room=$("#ph-room");if(!room)return;
  const ku=kcuOf(room);if(ku)room.style.setProperty("--kcu",ku+"px");
  let bedShift=null;
  $$(".pm-world .pm-panel",room).forEach(panel=>{
    const L=lineY(panel),H=panel.clientHeight;if(L==null)return;
    if(panel.classList.contains("pm-kitchen"))placeBoard(panel);
    $$(".pm-prop",panel).forEach(el=>{
      if(!el.dataset.kcl){
        const hasTop=el.style.top!==""&&el.style.top!=null&&!/^\s*$/.test(el.style.top);
        el.dataset.kcl=(hasTop||el.classList.contains("float"))?"top":"floor";
        const b=parseFloat(el.style.bottom);el.dataset.kcb=el.style.bottom&&/%$/.test(el.style.bottom)&&isFinite(b)?String(b):"";
      }
      if(el.dataset.kcl!=="floor")return;
      const pe=$(".pm-pe",el);if(!pe)return;
      const peR=pe.getBoundingClientRect(),label=Math.max(0,el.getBoundingClientRect().height-peR.height);
      const b0=el.dataset.kcb===""?null:parseFloat(el.dataset.kcb);
      const drop=b0!=null&&b0<=KN.PRESENT_B?KN.PRESENT_DROP*H:0;
      const emoji=!pe.querySelector("svg")&&(pe.textContent||"").trim().length>0?KN.EMOJI_BASE*peR.height:0;
      const bottom=Math.round(H-L-label-drop-emoji);
      el.style.bottom=bottom+"px";
      if(el.getAttribute("aria-label")==="Nap"&&panel.classList.contains("pm-play")&&b0!=null)bedShift=bottom-H*b0/100;
    });
  });
  const st=$(".ph-stage",room);
  if(st&&bedShift!=null)st.style.setProperty("--kc-bedshift",Math.round(bedShift)+"px");
}
function css(){
  if(document.getElementById("wl-css"))return;
  const s=document.createElement("style");s.id="wl-css";
  s.textContent=".kc-prop .pm-pe{display:block!important;height:auto!important;line-height:0!important}.ph-stage.pm-onbed{translate:0 calc(var(--kc-bedshift,0px)*-1);transition:translate .3s ease}body.reduce .ph-stage.pm-onbed{transition:none}";
  document.head.appendChild(s);
}
let tm=0,ro=null,watched=null;
function sweep(){
  const room=$("#ph-room");
  if(room&&room.querySelector(".pm-world")){
    apply();
    if(window.ResizeObserver&&watched!==room){if(ro)ro.disconnect();ro=new ResizeObserver(()=>{clearTimeout(tm);tm=setTimeout(apply,30)});ro.observe(room);watched=room}
  }
}
function start(){
  css();
  const v=document.getElementById("view");
  if(v)new MutationObserver(()=>{clearTimeout(tm);tm=setTimeout(sweep,160)}).observe(v,{childList:true,subtree:true});
  window.addEventListener("resize",()=>{clearTimeout(tm);tm=setTimeout(apply,120)});
  sweep();
}
window.GTWallLine={KN,apply,lineY,sweep};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
