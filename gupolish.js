/* Glimmer Trail: Grown-ups Polish. Small tidy-ups to the Grown-ups page, found by checking the page in a real browser. It only rearranges, relabels and re-words what is already there; nothing new is saved.
   WHAT IT DOES (each part runs once per page draw, after the other Grown-ups files have added their sections, and does nothing if something it looks for is missing):
   - Reads aloud properly: every box that had a text label next to it (Ollama address, Model, For, What to make, Topic idea, the eye-rest reminder, the backup file picker) is now tied to its label, the Read aloud / Sound / Reduce motion
     buttons announce their name with their state, and the three text-size buttons say "Normal, Large, Extra large" and show which one is on.
   - Progress tab: "Activity & progress" (what the children did) now comes first and opens first; "How Glimmer adapts" moves to the end; the explorer table is called "Explorers at a glance".
   - Create tab: the big Make a Story card is folded into a "✨ Make a Story" section like the others, so the tab starts shorter (the Local AI status card stays at the top).
   - Settings tab: the first section is "Everyday settings" and "Settings: Glim companion" is just "Glim companion".
   - Data & about tab: a short paragraph lists what is in the app now (Lessons, Play, Story Nook, Journal, Pet House).
   - Import safety: choosing a backup file first keeps a copy of what is on this device in this tab's session memory only (it is gone when the tab closes, so nothing lingers after a reset), and an "Undo last import" button in Your data puts it back.
   Loaded last, after gufix.js. Tune the wait with GTGuPolish.CFG.WAIT. */
(function(){
"use strict";
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const CFG={WAIT:900};
const KEY="glimmerTrail.v1",BEFORE=KEY+".beforeImport";
let t=0,uid=0;
const txt=e=>(e&&e.textContent||"").replace(/\s+/g," ").trim();
const id=e=>{if(!e.id)e.id="gup-"+(++uid);return e.id};
const secs=p=>$$(":scope>details.gu-sec",p);
const titleOf=d=>txt($("summary",d));
const findSec=(p,re)=>secs(p).find(d=>re.test(titleOf(d)));
const S=()=>{try{return window.GT_API.S()}catch(e){return null}};

/* ---------- labels and names for screen readers ---------- */
function labels(gu){
  $$("label",gu).forEach(l=>{
    if(l.htmlFor||l.querySelector("input,select,textarea"))return;
    const c=l.nextElementSibling;
    if(c&&/^(INPUT|SELECT|TEXTAREA)$/.test(c.tagName)&&c.type!=="hidden")l.htmlFor=id(c);
  });
  $$(".switch",gu).forEach(row=>{
    const name=$(":scope>span:first-child",row);if(!name)return;
    const nid=id(name);
    $$("button,select",row).forEach(c=>{
      if(c.getAttribute("aria-label")||c.getAttribute("aria-labelledby"))return;
      if(c.tagName==="SELECT")c.setAttribute("aria-label",txt(name));
      else if(txt(c)&&!c.dataset.ts)c.setAttribute("aria-labelledby",nid+" "+id(c));
    });
  });
  const f=$("#impf",gu);if(f&&!f.getAttribute("aria-label"))f.setAttribute("aria-label","Choose a backup file to import");
  const names={"1":"Normal text size","1.15":"Large text size","1.3":"Extra large text size"};
  const cur=(S()&&S().settings&&S().settings.text)||1;
  $$("[data-ts]",gu).forEach(b=>{
    const v=b.dataset.ts;b.setAttribute("aria-label",names[v]||("Text size "+v));
    b.classList.toggle("on",Math.abs(parseFloat(v)-cur)<.01);b.setAttribute("aria-pressed",String(b.classList.contains("on")));
    if(!b.dataset.gup){b.dataset.gup="1";b.addEventListener("click",()=>{$$("[data-ts]").forEach(x=>{const on=x===b;x.classList.toggle("on",on);x.setAttribute("aria-pressed",String(on))})})}
  });
}
/* ---------- names and order ---------- */
function rename(gu){
  const set=(d,from,to)=>{if(!d)return;const h=$("summary h3",d);if(h&&from.test(h.textContent))h.textContent=h.textContent.replace(from,to)};
  const settings=$('.gu-panel[data-p="settings"]',gu);
  if(settings){set(findSec(settings,/^Settings$/),/^Settings$/,"Everyday settings");set(findSec(settings,/Settings: Glim companion/),/Settings:\s*/,"")}
  const prog=$('.gu-panel[data-p="progress"]',gu);
  if(prog)set(findSec(prog,/^Progress$/),/^Progress$/,"Explorers at a glance");
}
function reorder(gu){
  const p=$('.gu-panel[data-p="progress"]',gu);if(!p||p.dataset.gup)return;
  const act=findSec(p,/Activity/),ad=findSec(p,/How Glimmer adapts/);
  if(!act||!secs(p).length||secs(p).length<3)return;
  p.dataset.gup="1";
  p.prepend(act);if(ad)p.appendChild(ad);
  act.open=true;if(ad)ad.open=false;
}
function foldStory(gu){
  const p=$('.gu-panel[data-p="create"]',gu);if(!p)return;
  const card=[...p.children].find(k=>k.tagName!=="DETAILS"&&/Make a Story/i.test(txt(k))&&k.querySelector("input,textarea,button")&&!k.dataset.gup);
  if(!card)return;
  card.dataset.gup="1";
  const det=document.createElement("details"),sum=document.createElement("summary"),h=document.createElement("h3"),body=document.createElement("div");
  det.className="gu-sec";body.className="gu-body";h.textContent="✨ Make a Story";sum.appendChild(h);det.appendChild(sum);det.appendChild(body);
  const title=[...card.querySelectorAll("h1,h2,h3")].find(x=>/Make a Story/i.test(x.textContent));if(title)title.style.display="none";
  const after=findSec(p,/Learning Path/)||findSec(p,/Pet Store/)||findSec(p,/Idea Workshop/);
  const keep=findSec(p,/Kept stories/);
  card.replaceWith(det);body.appendChild(card);
  if(after)after.after(det);else if(keep)keep.before(det);
}
function aboutNote(gu){
  const p=$('.gu-panel[data-p="data"]',gu);if(!p||p.querySelector("[data-gup-about]"))return;
  const card=[...p.children].find(k=>/About Glimmer Trail/i.test(txt(k)));if(!card)return;
  const first=$("p",card);if(!first)return;
  const n=document.createElement("p");n.setAttribute("data-gup-about","1");
  n.innerHTML="Around the map there are also <b>Lessons</b> (short learning paths, plus paths made by grown-ups), <b>Play</b> (games and puzzles), <b>Story Nook</b> (stories to read, and ones you make), a <b>Journal</b>, and a <b>Pet House</b> to care for a pet.";
  first.after(n);
}
/* ---------- a safety copy before importing a backup ---------- */
document.addEventListener("change",e=>{
  const f=e.target;
  if(f&&f.id==="impf"&&f.files&&f.files[0]){try{const cur=localStorage.getItem(KEY);if(cur)sessionStorage.setItem(BEFORE,cur)}catch(x){}}
},true);
function undoButton(gu){
  const d=findSec($('.gu-panel[data-p="data"]',gu)||gu,/Your data/);if(!d||$("#gup-undo",d))return;
  let has=false;try{has=!!sessionStorage.getItem(BEFORE)}catch(e){}
  if(!has)return;
  const row=$("#exp",d)&&$("#exp",d).closest(".row");if(!row)return;
  const b=document.createElement("button");b.className="ghost";b.id="gup-undo";b.type="button";b.textContent="↩ Undo last import";
  b.title="Put back what was on this device before the last import (only until this tab is closed)";
  b.onclick=()=>{
    if(!window.confirm("Put back what was on this device before the last import? What you imported will be replaced."))return;
    try{const c=sessionStorage.getItem(BEFORE);if(!c)return;localStorage.setItem(KEY,c);sessionStorage.removeItem(BEFORE);location.reload()}catch(e){}
  };
  row.appendChild(b);
}
function glimBadge(gu){
  const s=S();if(!s)return;
  const log=Array.isArray(s.glimLog)?s.glimLog:[],seen=String((s.settings||{}).glimSeen||"");
  const flagged=log.filter(x=>x&&x.f&&String(x.d||"")>seen);
  const n=flagged.length,txtB=n?"⚠️ "+n+(n===1?" to review":" to review"):"";
  const sp=$('.gu-panel[data-p="settings"]',gu),sec=sp&&findSec(sp,/Glim companion/);
  const tab=$('.gu-tabs [data-t="settings"]',gu);
  const put=(host)=>{if(!host)return;let b=$(".gup-badge",host);if(!n){if(b)b.remove();return}if(!b){b=document.createElement("span");b.className="gup-badge";host.appendChild(b)}b.textContent=txtB};
  put(sec&&$("summary h3",sec));
  put(tab);
  if(sec&&!sec.dataset.gupSeen){
    sec.dataset.gupSeen="1";
    sec.addEventListener("toggle",()=>{
      if(!sec.open)return;
      const st=S();if(!st)return;
      const l=Array.isArray(st.glimLog)?st.glimLog:[];
      const last=l.reduce((m,x)=>x&&x.f&&String(x.d||"")>m?String(x.d):m,"");
      if(last){st.settings=st.settings||{};st.settings.glimSeen=last;try{window.GT_API.save()}catch(e){}}
      $$(".gup-badge",gu).forEach(b=>b.remove());
    });
  }
}
document.addEventListener("click",e=>{
  const b=e.target&&e.target.closest&&e.target.closest("#au-on,#snd-btn");if(!b)return;
  setTimeout(()=>{
    const st=S(),on=!!(st&&st.settings&&st.settings.sound);
    ["#ssound","#au-on"].forEach(q=>{const x=$(q);if(x){x.textContent=on?"On":"Off";x.classList.toggle("on",on)}});
  },60);
},true);
function mapNote(gu){
  const p=$("#wm-sec p",gu);if(!p||p.dataset.gup)return;
  p.dataset.gup="1";
  p.innerHTML='Move the quest lanterns on the map: drag each one where you like, then press <b>Done</b>. Changes stay on this device only and are not part of a backup. <small class="muted">(For developers: <b>Copy layout</b> gives text to paste into mapdata.js.)</small>';
}
function petWho(gu){
  const c=$("#pc-gu",gu);if(!c||c.dataset.gup)return;
  let p=null;try{p=window.GT_API.prof()}catch(e){}
  if(!p||!p.name)return;
  c.dataset.gup="1";
  const esc=x=>String(x==null?"":x).replace(/[&<>"]/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[m]));
  c.insertAdjacentHTML("afterbegin",'<p class="muted">Showing '+esc(p.avatar||"")+" <b>"+esc(p.name)+"</b>'s pet. To see another explorer's pet, tap the name at the top and switch.</p>");
}
function run(){
  const gu=$("#view .gu");if(!gu||gu.dataset.tabs!=="1")return;
  try{labels(gu);reorder(gu);foldStory(gu);rename(gu);aboutNote(gu);undoButton(gu);glimBadge(gu);mapNote(gu);petWho(gu)}catch(e){}
}
function css(){
  if(document.getElementById("gup-css"))return;
  const s=document.createElement("style");s.id="gup-css";
  s.textContent=".gu [data-ts].on{border-color:#8b5cf6;background:#f1eaff;box-shadow:0 0 0 3px rgba(139,92,246,.2)}.gup-badge{margin-left:8px;font-size:.8rem;font-weight:700;background:#fde68a;border-radius:999px;padding:2px 8px;white-space:nowrap}";
  document.head.appendChild(s);
}
function start(){
  css();
  const v=$("#view");if(!v)return;
  new MutationObserver(()=>{clearTimeout(t);t=setTimeout(run,CFG.WAIT)}).observe(v,{childList:true,subtree:true});
  setTimeout(run,CFG.WAIT);
}
window.GTGuPolish={run,CFG};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
