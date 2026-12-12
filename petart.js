/* Glimmer Trail: Pet Art. Draws the pet as a little animated picture instead of an emoji (Fox, Panda and Unicorn first; every other pet keeps its emoji).
   - The picture sits exactly where the emoji was, at the same size, so hats, glasses, the map pet, the Pet House and the dollhouse all keep working.
   - It blinks, breathes and twitches its ears, glances around by itself and follows your finger or mouse with its eyes in the Pet House.
   - Faces change with what the pet is doing: smiling, eating, heart eyes when cuddled, eyes closed when sleeping or washing, sleepy or sad when a need is low.
   - Reduce Motion stops every animation. Grown-ups, Settings has a switch to go back to emoji (settings.petArt = false).
   - Drawn here as SVG (nothing to download). Nothing is saved except that one switch. Loaded after petbrain.js. */
(function(){
"use strict";
const A=()=>window.GT_API;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduced=()=>document.body.classList.contains("reduce")||(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const enabled=()=>{try{return A().S().settings.petArt!==false}catch(e){return true}};
const INK="#2a1a1a";

/* ---------- parts shared by every pet ---------- */
const eye=(cx,cy,rx,ry,iris,lid,lash)=>`<g class="pa-eye"><g class="pa-ball"><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#fff"/><g class="pa-pup"><ellipse cx="${cx}" cy="${cy+.6}" rx="${(rx*.68).toFixed(1)}" ry="${(ry*.74).toFixed(1)}" fill="${iris}"/><ellipse cx="${cx}" cy="${cy+.8}" rx="${(rx*.4).toFixed(1)}" ry="${(ry*.5).toFixed(1)}" fill="#1b1220"/><circle cx="${(cx-rx*.25).toFixed(1)}" cy="${(cy-ry*.28).toFixed(1)}" r="${(rx*.2).toFixed(1)}" fill="#fff"/><circle cx="${(cx+rx*.22).toFixed(1)}" cy="${(cy+ry*.26).toFixed(1)}" r="${(rx*.1).toFixed(1)}" fill="#fff" opacity=".8"/></g><ellipse class="pa-lid" cx="${cx}" cy="${cy}" rx="${rx+.9}" ry="${ry+.9}" fill="${lid}"/>${lash||""}</g><path class="pa-closed" d="M${cx-rx} ${cy+1} Q${cx} ${cy+rx*.9} ${cx+rx} ${cy+1}" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/><path class="pa-heart" d="M${cx} ${cy+rx*.9} C${cx-rx*1.5} ${cy-rx*.1} ${cx-rx*.8} ${cy-rx*1.1} ${cx} ${cy-rx*.35} C${cx+rx*.8} ${cy-rx*1.1} ${cx+rx*1.5} ${cy-rx*.1} ${cx} ${cy+rx*.9}Z" fill="#ff4f7d"/></g>`;
const mouth=(x,y,ink)=>`<g class="pa-mouth"><g class="m-smile"><path d="M${x} ${y} V${y+4} M${x} ${y+4} Q${x-5} ${y+9} ${x-10} ${y+5} M${x} ${y+4} Q${x+5} ${y+9} ${x+10} ${y+5}" fill="none" stroke="${ink}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></g><g class="m-sad"><path d="M${x} ${y} V${y+3} M${x} ${y+3} Q${x-5} ${y+1} ${x-10} ${y+6} M${x} ${y+3} Q${x+5} ${y+1} ${x+10} ${y+6}" fill="none" stroke="${ink}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></g><g class="m-open"><path d="M${x-8} ${y+4} Q${x} ${y+19} ${x+8} ${y+4} Z" fill="#7a1f2b"/><path d="M${x-4} ${y+11} Q${x} ${y+15} ${x+4} ${y+11} Q${x} ${y+8} ${x-4} ${y+11}Z" fill="#ff7b8b"/></g></g>`;
const blush=(x1,x2,y,col)=>`<g class="pa-blush"><ellipse cx="${x1}" cy="${y}" rx="6.5" ry="4.2" fill="${col}" opacity=".45"/><ellipse cx="${x2}" cy="${y}" rx="6.5" ry="4.2" fill="${col}" opacity=".45"/></g>`;
const wrap=(cls,body)=>`<svg class="pa ${cls}" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><g class="pa-head">${body}</g></svg>`;

/* ---------- the pets ---------- */
function fox(){
  const ear=(m)=>{const X=x=>m?100-x:x;return `<g class="pa-ear ${m?"r":"l"}"><path d="M${X(6)} 6 L${X(42)} 30 L${X(10)} 54Z" fill="#e8741f"/><path d="M${X(13)} 17 L${X(34)} 31 L${X(15)} 45Z" fill="#3a2323"/><path d="M${X(15)} 22 L${X(29)} 31 L${X(17)} 40Z" fill="#ffb199"/></g>`};
  return wrap("pa-fox",ear(0)+ear(1)+
   `<path d="M50 28 C72 28 90 34 93 54 C92 76 72 94 50 94 C28 94 8 76 7 54 C10 34 28 28 50 28Z" fill="#f28a2e"/>
    <ellipse cx="50" cy="45" rx="9" ry="14" fill="#f7a04a" opacity=".6"/>
    <path d="M10 56 C18 70 32 76 50 76 C68 76 82 70 90 56 C88 78 70 94 50 94 C30 94 12 78 10 56Z" fill="#fff3e2"/>
    ${blush(22,78,68,"#ff8f9d")}
    <path d="M27 47 Q34 44 40 47 M60 47 Q66 44 73 47" fill="none" stroke="#a24d12" stroke-width="2" stroke-linecap="round" opacity=".7"/>
    ${eye(34,57,7.2,8.2,"#8a4310","#f28a2e")}${eye(66,57,7.2,8.2,"#8a4310","#f28a2e")}
    <path d="M44 72 Q50 68 56 72 Q54 78 50 79 Q46 78 44 72Z" fill="${INK}"/><ellipse cx="48" cy="71.5" rx="2" ry="1" fill="#fff" opacity=".6"/>
    ${mouth(50,79,INK)}`);
}
function panda(){
  const ear=x=>`<g class="pa-ear ${x<50?"l":"r"}"><circle cx="${x}" cy="21" r="14" fill="#1d1b24"/><circle cx="${x}" cy="22" r="7" fill="#46424f"/></g>`;
  return wrap("pa-panda",ear(20)+ear(80)+
   `<ellipse cx="50" cy="58" rx="43" ry="37" fill="#fff" stroke="#e2e0ec" stroke-width="2"/>
    <ellipse cx="50" cy="86" rx="26" ry="8" fill="#f0eff7"/>
    <ellipse cx="33" cy="57" rx="11" ry="14" transform="rotate(-22 33 57)" fill="#1d1b24"/><ellipse cx="67" cy="57" rx="11" ry="14" transform="rotate(22 67 57)" fill="#1d1b24"/>
    ${blush(18,82,74,"#ff9ab0")}
    ${eye(33,57,5.6,6.8,"#5a4636","#1d1b24")}${eye(67,57,5.6,6.8,"#5a4636","#1d1b24")}
    <path d="M43 69 Q50 64 57 69 Q55 75 50 76 Q45 75 43 69Z" fill="#1d1b24"/><ellipse cx="47.5" cy="68" rx="2" ry="1" fill="#fff" opacity=".5"/>
    ${mouth(50,76,"#1d1b24")}`);
}
function unicorn(){
  const mane=(m)=>{const X=x=>m?100-x:x;return `<path d="M${X(14)} 40 C${X(-4)} 50 ${X(-2)} 80 ${X(16)} 90 C${X(10)} 74 ${X(14)} 58 ${X(22)} 48Z" fill="#ff8fc7"/><path d="M${X(8)} 54 C${X(-6)} 68 ${X(0)} 90 ${X(20)} 95 C${X(12)} 80 ${X(14)} 66 ${X(20)} 58Z" fill="#b48cff"/><path d="M${X(10)} 70 C${X(2)} 80 ${X(8)} 96 ${X(22)} 98 C${X(16)} 88 ${X(16)} 80 ${X(20)} 74Z" fill="#7cc7ff"/>`};
  const ear=m=>{const X=x=>m?100-x:x;return `<g class="pa-ear ${m?"r":"l"}"><path d="M${X(18)} 34 L${X(20)} 8 L${X(40)} 26Z" fill="#fff8fd" stroke="#efd5e6" stroke-width="1.5" stroke-linejoin="round"/><path d="M${X(22)} 28 L${X(23)} 15 L${X(33)} 25Z" fill="#ffc0dc"/></g>`};
  return wrap("pa-unicorn",mane(0)+mane(1)+ear(0)+ear(1)+
   `<path d="M50 24 C74 24 90 40 90 60 C90 80 74 95 50 95 C26 95 10 80 10 60 C10 40 26 24 50 24Z" fill="#fff8fd" stroke="#efd5e6" stroke-width="1.5"/>
    <ellipse cx="50" cy="81" rx="23" ry="13" fill="#ffe4f1"/>
    <path d="M30 31 C34 47 48 47 52 30 C58 45 70 45 74 33 C66 26 56 24 50 24 C42 24 34 27 30 31Z" fill="#ff8fc7"/><path d="M26 35 C28 49 40 53 44 37 C38 33 32 33 26 35Z" fill="#b48cff"/>
    <g class="pa-horn"><path d="M50 -4 L41 28 L59 28Z" fill="#ffd75e" stroke="#f0b42c" stroke-width="1" stroke-linejoin="round"/><path d="M46 13 L54 11 M44 20 L56 18 M43 26 L57 24" stroke="#e0a21a" stroke-width="1.6" stroke-linecap="round"/></g>
    ${blush(22,78,74,"#ff9ac4")}
    ${eye(33,60,7.2,8.4,"#8a5cf0","#fff8fd",`<path d="M25 53 L21 50 M28.5 51 L26 47" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>`)}${eye(67,60,7.2,8.4,"#8a5cf0","#fff8fd",`<path d="M75 53 L79 50 M71.5 51 L74 47" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>`)}
    <ellipse cx="43" cy="80" rx="2.2" ry="2.8" fill="#e08fb5"/><ellipse cx="57" cy="80" rx="2.2" ry="2.8" fill="#e08fb5"/>
    ${mouth(50,84,"#b0527f")}`);
}
const ART={"🦊":fox,"🐼":panda,"🦄":unicorn};
const has=e=>!!ART[String(e||"").trim()];
const svg=e=>{const f=ART[String(e||"").trim()];return f?f():""};

/* ---------- putting the picture where the emoji was ---------- */
function decorate(){
  if(!enabled())return;
  const v=$("#view");if(!v)return;
  $$(".ph-body",v).forEach(el=>{
    if(el.dataset.art)return;
    const t=(el.textContent||"").trim(),f=ART[t];if(!f)return;
    el.dataset.art="1";
    el.innerHTML=f()+`<span class="pa-emo">${t}</span>`;
    const s=$(".pa",el);if(s)s.style.setProperty("--bd",(-Math.random()*5).toFixed(2)+"s"),s.style.setProperty("--ed",(-Math.random()*7).toFixed(2)+"s"),s.dataset.mood="happy";
  });
  syncMood();
}
let pend=0;
const later=()=>{if(pend)return;pend=setTimeout(()=>{pend=0;decorate()},30)};

/* ---------- mood from the pet's needs ---------- */
function syncMood(){
  const g=window.GTPet;let low=100,rest=100;
  try{const p=g.P();["tum","fun","cln","rst"].forEach(k=>{const l=g.level(p,k);if(l<low)low=l;if(k==="rst")rest=l})}catch(e){return}
  const m=low<45?(rest===low?"sleepy":"sad"):"happy";
  $$("#view .pa").forEach(s=>{if(s.dataset.mood!==m)s.dataset.mood=m});
}

/* ---------- eyes that look around and follow a finger ---------- */
let px=null,py=null,pAt=0,raf=0,glance=[0,0],gAt=0;
function flipX(el){
  let s=1;
  for(let n=el;n&&n!==document.body;n=n.parentElement){
    const t=getComputedStyle(n).transform;
    if(t&&t!=="none"){const m=/matrix(?:3d)?\(([^)]+)\)/.exec(t);if(m&&parseFloat(m[1].split(",")[0])<0)s=-s}
  }
  return s;
}
function aim(){
  raf=0;
  const s=$("#ph-pet .pa");if(!s||reduced())return;
  const r=s.getBoundingClientRect();
  let ex=glance[0],ey=glance[1];
  if(px!==null&&Date.now()-pAt<4500){
    const dx=px-(r.left+r.width/2),dy=py-(r.top+r.height*.55),d=Math.hypot(dx,dy)||1,k=Math.min(1,d/160);
    ex=flipX(s)*dx/d*2.6*k;ey=dy/d*2.2*k;
  }
  s.style.setProperty("--ex",ex.toFixed(2));s.style.setProperty("--ey",ey.toFixed(2));
}
function ask(){if(!raf)raf=requestAnimationFrame(aim)}
function point(e){px=e.clientX;py=e.clientY;pAt=Date.now();ask()}
function wander(){
  if(reduced()||document.hidden)return;
  if(Date.now()-gAt>3200+Math.random()*3000){gAt=Date.now();glance=Math.random()<.35?[0,0]:[(Math.random()*2-1)*2.2,(Math.random()*2-1)*1.4];ask()}
}

/* ---------- Grown-ups, Settings: a switch back to emoji ---------- */
function injectSwitch(){
  const sec=$("#pl-sec");if(!sec||$("#pa-sw",sec)||!A()||!A().S)return;
  const on=enabled();
  sec.insertAdjacentHTML("beforeend",`<div class="switch" style="margin-top:8px"><span>Drawn pet pictures (Fox, Panda, Unicorn)</span><button id="pa-sw" class="${on?"on":""}" type="button">${on?"On":"Off"}</button></div><p class="muted" style="margin-top:6px">Turn off to show the plain emoji pet. Takes effect the next time the Pet House opens.</p>`);
  $("#pa-sw").onclick=e=>{const s=A().S().settings;s.petArt=s.petArt===false;A().save();const b=e.currentTarget,on2=s.petArt!==false;b.textContent=on2?"On":"Off";b.classList.toggle("on",on2)};
}
function start(){
  const v=$("#view");if(!v)return;
  new MutationObserver(()=>{later();injectSwitch()}).observe(v,{childList:true,subtree:true});
  document.addEventListener("pointermove",point,{passive:true});
  document.addEventListener("pointerdown",point,{passive:true});
  setInterval(wander,1200);setInterval(syncMood,6000);
  decorate();
}
window.GTPetSVG={has,svg,decorate,syncMood};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
