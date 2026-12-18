/* Glimmer Trail: Compact Menus. Makes every menu that pops up inside a scene smaller and easier to handle: the kitchen and washroom activity cards, the Recipe Book, the story book, the snack and toy pop-up and the pet card.
   WHY: on a normal screen the pop-up only has the space between the top of the room and the pet's head, and the big pictures, big text, big tiles and big buttons did not fit, so only the top of the answer tiles showed and you had to scroll.
   WHAT CHANGES (only sizes and spacing, nothing about what the menus do): smaller pictures, text, tiles, buttons and close buttons, tiles that fit as many to a row as the card is wide (so six fruits sit in one or two rows), thinner outlines, and tighter gaps.
   The menus keep their cartoon look and all of their touch targets stay at least 36 pixels, which is still easy to tap. The pop-ups also use all the room above the pet, not just when there is a lot of it.
   Tune it live in the Console: document.documentElement.style.setProperty("--cp", 0.9) makes everything a bit smaller, 1.15 a bit bigger. Loaded after phlayout.js. */
(function(){
"use strict";
function css(){
  if(document.getElementById("cp-css"))return;
  const s=document.createElement("style");s.id="cp-css";
  const r=n=>`calc(${n}rem*var(--cp,1))`,p=n=>`calc(${n}px*var(--cp,1))`;
  s.textContent=[
  /* kitchen and washroom activity cards, recipe book */
  `#ph-room .kc-card{border-width:3px;border-radius:18px;box-shadow:0 5px 0 rgba(59,47,85,.28),0 12px 22px rgba(59,47,85,.22)}`,
  `#ph-room .kc-head{padding:${p(3)} ${p(6)} ${p(3)} ${p(10)};font-size:${r(.88)}}`,
  `#ph-room .kc-x{width:${p(30)};height:${p(30)};border-width:2px;font-size:${r(.85)}}`,
  `#ph-room .kc-body{padding:${p(6)} ${p(10)}}`,
  `#ph-room .kc-pic{font-size:${r(1.7)};line-height:1.1;margin:0 0 ${p(4)}}#ph-room .kc-pic.big{font-size:${r(2.4)}}`,
  `#ph-room .kc-text{font-size:${r(.88)};line-height:1.25;margin:0 0 ${p(6)}}#ph-room .kc-text.small{font-size:${r(.78)}}`,
  `#ph-room .kc-foot{padding:${p(4)} ${p(8)} ${p(7)};gap:${p(6)}}#ph-room .kc-dots i{width:${p(7)};height:${p(7)}}#ph-room .kc-dots{gap:${p(4)}}`,
  `#ph-room .kc-btn{min-width:${p(36)};min-height:${p(36)};padding:0 ${p(10)};border-width:2px;border-radius:12px;box-shadow:0 3px 0 #3b2f55;font-size:${r(.82)}}#ph-room .kc-btn.sm{min-height:${p(30)};padding:0 ${p(8)};font-size:${r(.74)}}`,
  `#ph-room .kc-opts,#ph-room .kc-opts.n2,#ph-room .kc-opts.n5{grid-template-columns:repeat(auto-fit,minmax(${p(60)},1fr));gap:${p(6)};margin-top:${p(4)}}`,
  `#ph-room .kc-opt{min-height:${p(48)};padding:${p(3)} ${p(2)};border-width:2px;border-radius:12px;box-shadow:0 3px 0 #3b2f55;gap:1px}#ph-room .kc-opt span{font-size:${r(1.4)}}#ph-room .kc-opt small{font-size:${r(.62)}}`,
  `#ph-room .kc-big{width:${p(84)};height:${p(84)};border-width:3px;box-shadow:0 4px 0 #3b2f55;margin:${p(2)} auto}#ph-room .kc-big span{font-size:${r(2)}}#ph-room .kc-big b{font-size:${r(.8)}}`,
  `#ph-room .kc-abc{gap:2px;margin:0 0 ${p(2)}}#ph-room .kc-abc i{width:${p(14)};height:${p(16)};font-size:${r(.62)};border-radius:4px}`,
  `#ph-room .kc-prog{height:${p(12)};margin:${p(4)} ${p(6)}}`,
  `#ph-room .kc-sticker{padding:${p(3)} ${p(10)};margin:${p(2)} 0;font-size:${r(.8)}}#ph-room .kc-real{margin-top:${p(4)};padding:${p(5)} ${p(9)}}#ph-room .kc-real p{font-size:${r(.76)};line-height:1.3}`,
  `#ph-room .kc-rec{margin:${p(5)} 0;padding:${p(5)} ${p(8)};border-radius:10px}#ph-room .kc-rhead span:first-child{font-size:${r(1.25)}}#ph-room .kc-rhead{gap:${p(6)};font-size:${r(.88)}}#ph-room .kc-badge{font-size:${r(.72)}}#ph-room .kc-rtip{font-size:${r(.72)};margin-top:${p(3)}}`,
  /* the washroom activities (Wash Your Hands, Brush Your Teeth) and Bath Time are drawn a bit bigger so all of them can be read and tapped easily */
  `#ph-room .kc-card.kc-xl{--cp:1.25}`,
  `#ph-room .bth-card{--cp:1.3}`,
  `#ph-room .bth-head{padding:${p(4)} ${p(8)} ${p(4)} ${p(12)};font-size:${r(.88)};gap:${p(8)}}`,
  `#ph-room .bth-x,#ph-room .bth-snd{width:${p(30)};height:${p(30)};font-size:${r(.85)}}`,
  `#ph-room .bth-body{padding:${p(6)} ${p(10)} ${p(10)}}#ph-room .bth-text{margin:0 0 ${p(6)};font-size:${r(.82)};line-height:1.3}`,
  `#ph-room .bth-row{gap:${p(8)}}#ph-room .bth-tool,#ph-room .bth-pick{min-height:${p(54)};padding:${p(3)} ${p(6)}}#ph-room .bth-tool span,#ph-room .bth-pick span{font-size:${r(1.6)}}#ph-room .bth-tool small,#ph-room .bth-pick small{font-size:${r(.78)}}`,
  `#ph-room .bth-dots{gap:${p(4)}}#ph-room .bth-dots i{width:${p(8)};height:${p(8)}}`,
  /* story book */
  `#ph-room .pb-book{border-width:3px;border-radius:18px;box-shadow:0 5px 0 rgba(59,47,85,.28),0 12px 22px rgba(59,47,85,.22)}`,
  `#ph-room .pb-head{padding:${p(3)} ${p(6)} ${p(3)} ${p(10)};font-size:${r(.88)}}#ph-room .pb-x{width:${p(30)};height:${p(30)};border-width:2px;font-size:${r(.85)}}`,
  `#ph-room .pb-body{padding:${p(6)} ${p(10)}}#ph-room .pb-pic{font-size:${r(2)};line-height:1.1;margin:0 0 ${p(4)}}#ph-room .pb-text{font-size:${r(.92)};line-height:1.3}#ph-room .pb-bonus{margin-top:${p(4)};font-size:${r(.85)}}`,
  `#ph-room .pb-foot{padding:${p(4)} ${p(8)} ${p(7)};gap:${p(6)}}#ph-room .pb-btn{min-width:${p(38)};min-height:${p(38)};padding:0 ${p(10)};border-width:2px;border-radius:12px;box-shadow:0 3px 0 #3b2f55;font-size:${r(.95)}}#ph-room .pb-dots i{width:${p(8)};height:${p(8)}}`,
  `#ph-room .pb-opts{grid-template-columns:repeat(auto-fit,minmax(${p(66)},1fr));gap:${p(6)};margin-top:${p(6)}}#ph-room .pb-opt{min-height:${p(52)};padding:${p(3)} ${p(2)};border-width:2px;border-radius:12px;box-shadow:0 3px 0 #3b2f55}#ph-room .pb-opt span{font-size:${r(1.5)}}#ph-room .pb-opt small{font-size:${r(.65)}}`,
  /* snack and toy pop-up, Stop playing */
  `#ph-wrap #ph-dock.tray{border-width:3px;border-radius:18px;box-shadow:0 5px 0 rgba(59,47,85,.28),0 12px 22px rgba(59,47,85,.22)}`,
  `#ph-wrap #ph-dock.tray .phm-title{padding:${p(3)} ${p(40)} ${p(3)} ${p(12)};font-size:${r(.88)};border-radius:14px 14px 0 0}`,
  `#ph-wrap #ph-dock.tray .ph-back{width:${p(32)};height:${p(32)};top:-11px;right:-9px;border-width:2px}#ph-wrap #ph-dock.tray .ph-back::before{font-size:${r(.95)}}`,
  `#ph-wrap #ph-dock.tray .ph-items{grid-template-columns:repeat(auto-fit,minmax(${p(64)},1fr));gap:${p(6)};padding:${p(6)} ${p(8)};max-height:calc(var(--pm-h,300px) - ${p(40)})}`,
  `#ph-wrap #ph-dock.tray .ph-it{min-height:${p(54)};padding:${p(3)} ${p(2)};border-width:2px;border-radius:12px;box-shadow:0 3px 0 #3b2f55}#ph-wrap #ph-dock.tray .ph-it span{font-size:${r(1.6)}}#ph-wrap #ph-dock.tray .ph-it small{font-size:${r(.62)}}`,
  `#ph-wrap #ph-dock.playing{border-width:3px;padding:1px ${p(4)}}#ph-wrap #ph-dock.playing .ph-stop{min-height:${p(34)};font-size:${r(.82)}}#ph-wrap #ph-dock.playing .ph-stop span{font-size:${r(1.1)}}`,
  /* pet card */
  `#overlay .pc-modal{border-width:3px;border-radius:18px}#overlay .pc-head{padding:${p(8)} ${p(46)} ${p(4)} ${p(12)}}#overlay .pc-emo{font-size:${r(2)}}#overlay .pc-x{width:${p(30)};height:${p(30)};top:${p(6)};right:${p(6)};border-width:2px}`,
  `#overlay .pc-tabs{padding:${p(6)} ${p(8)} 0}#overlay .pc-tabs button{min-height:${p(34)};border-width:2px;font-size:${r(.8)}}#overlay .pc-body{padding:${p(8)} ${p(12)} ${p(12)};font-size:${r(.86)}}#overlay .pc-row{padding:${p(5)} 0}#overlay .pc-chips span{padding:${p(2)} ${p(9)};font-size:${r(.78)}}#overlay .pc-ax{font-size:${r(.8)};margin:2px 0}`,
  /* very short pop-ups: keep controls reachable */
  `@media (max-height:700px){#ph-room .kc-pic,#ph-room .pb-pic{font-size:${r(1.4)}}}`
  ].join("");
  document.head.appendChild(s);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",css);else css();
window.GTCompact={css};
})();
