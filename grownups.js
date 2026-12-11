/* Glimmer Trail: Grown-ups tabs. Sorts the long Grown-ups page into four tabs (Progress, Create, Settings, Data & about)
   and folds every section into a tap-to-open panel, so the page stays short and easy to navigate.
   It only rearranges what is already on the page, so every existing section and button keeps working.
   Loaded last (after the modules that add sections to Grown-ups). */
(function(){
"use strict";
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const TABS=[["progress","📊","Progress"],["create","🎨","Create"],["settings","⚙️","Settings"],["data","🔐","Data & about"]];
const RULES=[
  ["create",/idea workshop|approved ideas|pet store workshop|learning path|kept stories|make a story/i],
  ["settings",/^\W*(settings|sound|games|map layout)\b/i],
  ["data",/your data|privacy|about glimmer/i],
  ["progress",/adapts|progress|skills|activity|heart cove|mind meadow|body hills/i]
];
const classify=t=>{for(const [k,re] of RULES)if(re.test(t))return k;return null};
let lastTab="progress";
const openState=new Map();
const reduced=()=>document.body.classList.contains("reduce")||(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches);

function organize(){
  const v=$("#view"),gu=v&&v.querySelector(".gu");
  if(!gu||gu.dataset.tabs)return;
  gu.dataset.tabs="1";
  const kids=[...gu.children],h1=kids.find(k=>k.tagName==="H1");
  const panels={},tail={data:[]},firstOf={};
  TABS.forEach(([k])=>{const p=document.createElement("div");p.className="gu-panel";p.dataset.p=k;p.setAttribute("role","tabpanel");p.hidden=true;panels[k]=p});
  let cat=null,body=null;
  for(const k of kids){
    if(k===h1)continue;
    if(k.tagName==="H3"){
      cat=classify(k.textContent)||cat||"progress";
      const key=k.textContent.trim(),det=document.createElement("details"),sum=document.createElement("summary");
      det.className="gu-sec";sum.appendChild(k);det.appendChild(sum);
      body=document.createElement("div");body.className="gu-body";det.appendChild(body);
      const first=!firstOf[cat];firstOf[cat]=1;
      det.open=openState.has(key)?openState.get(key):first;
      det.addEventListener("toggle",()=>openState.set(key,det.open));
      panels[cat].appendChild(det);continue;
    }
    if(!body){
      const t=((k.querySelector&&k.querySelector("h2"))||{}).textContent||"";
      if(/story/i.test(t))panels.create.appendChild(k);
      else if(/about/i.test(t))tail.data.push(k);
      else panels.progress.appendChild(k);
      continue;
    }
    body.appendChild(k);
  }
  tail.data.forEach(k=>panels.data.appendChild(k));
  const sp=panels.settings,sd=$$(":scope>details",sp).find(d=>/^settings$/i.test(d.querySelector("summary").textContent.trim()));
  if(sd&&sd!==sp.firstElementChild){
    const prev=sp.firstElementChild;sp.prepend(sd);
    if(!openState.has(sd.querySelector("summary").textContent.trim()))sd.open=true;
    if(!openState.has(prev.querySelector("summary").textContent.trim()))prev.open=false;
  }
  const nav=document.createElement("div");nav.className="gu-tabs";nav.setAttribute("role","tablist");nav.setAttribute("aria-label","Grown-ups sections");
  const live=TABS.filter(([k])=>panels[k].children.length);
  nav.innerHTML=live.map(([k,e,l])=>`<button type="button" role="tab" data-t="${k}" aria-selected="false">${e} ${l}</button>`).join("");
  if(h1)h1.after(nav);else gu.prepend(nav);
  let anchor=nav;live.forEach(([k])=>{anchor.after(panels[k]);anchor=panels[k]});
  const select=(k,scroll)=>{
    if(!panels[k]||!panels[k].children.length)k=live[0][0];
    lastTab=k;
    live.forEach(([t])=>{panels[t].hidden=t!==k});
    $$("button",nav).forEach(b=>{const on=b.dataset.t===k;b.classList.toggle("on",on);b.setAttribute("aria-selected",String(on))});
    if(scroll){const top=nav.getBoundingClientRect().top+window.scrollY-8;if(window.scrollY>top)window.scrollTo({top:Math.max(0,top),behavior:reduced()?"auto":"smooth"})}
  };
  $$("button",nav).forEach(b=>b.onclick=()=>select(b.dataset.t,true));
  select(lastTab,false);
}
function start(){
  const v=$("#view");if(!v)return;
  new MutationObserver(()=>setTimeout(organize,0)).observe(v,{childList:true});
  setTimeout(organize,0);
}
window.GTGrown={organize,classify};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
