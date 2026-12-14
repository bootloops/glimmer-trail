/* Glimmer Trail: Grown-ups Repair. Keeps the Grown-ups page tidy when a section is added after the tabs were made.
   What went wrong: some sections (Pet's character is one) are added a moment after grownups.js has folded the page into tabs. They look for the heading of the section
   that should come after them, and that heading was by then inside a folded panel's title bar, so the new section was placed INSIDE the other panel's title: its heading,
   its text and the next heading ended up side by side in one squeezed row.
   What this does: whenever a panel title holds more than its own heading, the extra headings and the content after them are moved out into their own folded sections, just before
   that panel, in the same shape grownups.js makes. It does nothing when everything is already in order, so it is safe to run again and again.
   Only moves things around; nothing is saved. Loaded last. */
(function(){
"use strict";
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
let t=0;
function section(h3){
  const det=document.createElement("details"),sum=document.createElement("summary"),body=document.createElement("div");
  det.className="gu-sec";body.className="gu-body";
  sum.appendChild(h3);det.appendChild(sum);det.appendChild(body);
  return {det,body};
}
function repair(){
  const gu=$("#view .gu");if(!gu||gu.dataset.tabs!=="1")return 0;
  let moved=0;
  $$("details.gu-sec>summary",gu).forEach(sum=>{
    const kids=[...sum.children];
    if(kids.length<2)return;
    const own=[...kids].reverse().find(k=>k.tagName==="H3");if(!own)return;
    const at=kids.indexOf(own),stray=kids.slice(0,at),after=kids.slice(at+1);
    if(!stray.length&&!after.length)return;
    const det=sum.parentElement;let cur=null;
    stray.forEach(k=>{
      if(k.tagName==="H3"){cur=section(k);det.before(cur.det);moved++}
      else if(cur)cur.body.appendChild(k);
      else det.before(k);
    });
    const body=det.querySelector(":scope>.gu-body");
    after.forEach(k=>{if(body)body.appendChild(k);else det.appendChild(k)});
  });
  return moved;
}
function start(){
  const v=$("#view");if(!v)return;
  new MutationObserver(()=>{clearTimeout(t);t=setTimeout(repair,60)}).observe(v,{childList:true,subtree:true});
  setTimeout(repair,200);
}
window.GTGuRepair={repair};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
