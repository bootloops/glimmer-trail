/* Glimmer Trail: Pet Buddy. Your pet keeps you company during quests and games, and cheers when things go well.
   Loaded after petworld.js. Decoration only: it never blocks a tap and nothing is stored. */
(function(){
"use strict";
const A=()=>window.GT_API,G=()=>window.GTPet;
let last=0;
function faces(){
  const g=G(),a=A();if(!g||!g.P||!a||!a.prof())return"";
  const prof=a.prof(),p=g.P(),w=k=>p.worn&&p.worn[k]&&g.BY&&g.BY[p.worn[k]]?g.BY[p.worn[k]].e:"";
  return `<span class="ph-body">${prof.avatar}</span><span class="ph-hat">${w("head")}</span><span class="ph-face">${w("face")}</span>`;
}
function react(kind){
  const b=document.querySelector(".buddy");if(!b)return;
  const n=Date.now();if(kind==="hop"&&n-last<500)return;last=n;
  b.classList.remove("hop","cheer");void b.offsetWidth;b.classList.add(kind==="cheer"?"cheer":"hop");
  if(kind==="cheer"){const s=document.createElement("span");s.className="bd-fx";s.textContent=["💛","⭐","✨"][Math.floor(Math.random()*3)];b.appendChild(s);setTimeout(()=>s.remove(),1400)}
  setTimeout(()=>b.classList.remove("hop","cheer"),1300);
}
function wrapTone(){
  const a=A();if(!a||a.__buddy)return;
  const t=a.tone;a.tone=function(f){try{if(f>=600)react("cheer");else if(f>=380)react("hop")}catch(e){}return t.apply(this,arguments)};
  a.__buddy=1;
}
function mount(){
  wrapTone();
  const view=document.getElementById("view");if(!view)return;
  const old=document.querySelector(".buddy");
  let host=view.querySelector(".qwrap .glimrow");
  if(!host&&view.querySelector("#gbox"))host=view.querySelector(".qbar");
  if(!host||!faces()){if(old)old.remove();return}
  if(old&&old.parentNode===host)return;
  if(old)old.remove();
  const b=document.createElement("span");b.className="buddy";b.setAttribute("aria-hidden","true");
  b.innerHTML=`<span class="bd-in">${faces()}</span>`;
  b.onclick=()=>react("hop");
  if(host.classList.contains("glimrow"))host.insertBefore(b,host.children[1]||null);else host.appendChild(b);
}
function start(){
  const view=document.getElementById("view");if(!view)return;
  new MutationObserver(mount).observe(view,{childList:true});
  new MutationObserver(ms=>{for(const m of ms){const t=m.target;if(t&&(t.id==="qbody"||t.id==="bub")){react("hop");break}}}).observe(view,{childList:true,subtree:true});
  new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes)if(n.classList&&n.classList.contains("confetti")){react("cheer");return}}).observe(document.body,{childList:true});
  mount();
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
