/* Glimmer Trail: Local AI card for Grown-ups. One place, at the top of the Create tab, to connect the local AI (Ollama) and pick a model.
   - Before: you had to open "Idea Workshop" (further down) to connect anything, even for Make a Story.
   - Now: a "Local AI" card shows whether it is ready and holds the address box, Connect button and Model list.
   - It MOVES the existing controls (#aiurl, #aiconn, #aimodel); their saved settings and behaviour are unchanged.
   - Connect messages are copied up to the card, so you see them where you pressed the button.
   - A short "Can't connect?" help explains the usual causes (allowed origin, network address, secure-page rules).
   - It also tidies the Make a Story card: left-aligned, a labelled full-width idea box, no oversized icon.
   Loaded after grownups.js. Nothing new is saved. */
(function(){
"use strict";
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const cfg=()=>{try{return window.GT_API.S().settings.ai||{}}catch(e){return {}}};
const lab=el=>{const p=el&&el.previousElementSibling;return p&&p.tagName==="LABEL"?p:null};
let last="";

function paint(hub){
  const c=cfg(),ok=!!c.model;
  hub.classList.toggle("ok",ok);
  $("#ai-hub-t",hub).textContent=ok?"Local AI is ready":"Local AI is not set up yet";
  $("#ai-hub-s",hub).textContent=ok?"Model: "+c.model+(c.url?"  ·  "+c.url:""):"Add your Ollama address, press Connect, then pick a model.";
  const tg=$("#ai-hub-toggle",hub);
  if(tg&&!tg.dataset.touched){const open=!ok;$("#ai-hub-body",hub).hidden=!open;tg.setAttribute("aria-expanded",String(open));tg.textContent=open?"Hide":(ok?"Change":"Set up")}
  const secure=location.protocol==="https:"&&/^http:\/\//i.test(String(c.url||""));
  $("#ai-hub-https",hub).hidden=!secure;
  const st=$("#ai-story-hint");if(st)st.hidden=ok;
}
function tidyStory(gu){
  const inp=$("#mktopic",gu);if(!inp)return;
  const card=inp.closest(".card");if(!card||card.classList.contains("ai-story"))return;
  card.classList.add("ai-story");card.classList.remove("center");
  const first=card.firstElementChild;
  if(first&&first.tagName==="DIV"&&/font-size:\s*3rem/.test(first.getAttribute("style")||""))first.hidden=true;
  const h=$("h2",card);if(h&&!/✨/.test(h.textContent))h.textContent="✨ "+h.textContent;
  if(!card.querySelector("label.ai-lab")){const l=document.createElement("label");l.className="ai-lab";l.htmlFor="mktopic";l.textContent="Story idea";inp.before(l)}
  const hint=document.createElement("p");hint.id="ai-story-hint";hint.className="muted ai-story-hint";hint.hidden=true;
  hint.textContent="The local AI is not set up yet. Use the Local AI card above first.";
  const mkg=$("#mkg",card);if(mkg)mkg.before(hint);
}
function build(gu){
  if($("#ai-hub",gu))return;
  const panel=$('.gu-panel[data-p="create"]',gu);if(!panel)return;
  const url=$("#aiurl",gu),conn=$("#aiconn",gu),model=$("#aimodel",gu),aist=$("#aist",gu);
  tidyStory(gu);
  if(!url||!conn||!model)return;
  const hub=document.createElement("div");hub.id="ai-hub";hub.className="card ai-hub";
  hub.innerHTML='<div class="ai-hub-head"><span class="ai-dot" aria-hidden="true"></span><div class="ai-hub-txt"><b id="ai-hub-t"></b><span class="muted" id="ai-hub-s"></span></div><button type="button" class="ghost" id="ai-hub-toggle" aria-expanded="false" aria-controls="ai-hub-body">Set up</button></div>'
   +'<div class="ai-hub-body" id="ai-hub-body" hidden><p class="muted ai-hub-https" id="ai-hub-https" hidden>This page is opened over https. Some browsers block a plain http address on your network. If Connect fails, open Can\'t connect? below.</p><div id="ai-hub-slot"></div><div class="muted ai-hub-msg" id="ai-hub-msg" role="status" aria-live="polite"></div>'
   +'<details class="ai-help"><summary>Can\'t connect?</summary><ul><li>Ollama must be running. Use its address, like http://localhost:11434, or the computer\'s network address, like http://192.168.1.20:11434.</li><li>To reach it from another device, start Ollama with OLLAMA_HOST=0.0.0.0.</li><li>Allow this site to talk to Ollama: set OLLAMA_ORIGINS to this site\'s address, then restart Ollama.</li><li>Chrome and Edge may ask to connect to devices on your network. Choose Allow.</li><li>Safari and Firefox can block a plain http address from a secure page. Serve the app from your own network, or put Ollama behind an https address.</li></ul></details></div>';
  const slot=$("#ai-hub-slot",hub);
  [lab(url),url,(conn.parentElement&&conn.parentElement!==conn.closest(".card")&&!conn.parentElement.querySelector("#aigen,#aimodel,#aiurl"))?conn.parentElement:conn,lab(model),model].forEach(n=>{if(n)slot.appendChild(n)});
  panel.prepend(hub);
  $("#ai-hub-toggle",hub).onclick=e=>{const b=e.currentTarget,body=$("#ai-hub-body",hub),open=body.hidden;b.dataset.touched="1";body.hidden=!open;b.setAttribute("aria-expanded",String(open));b.textContent=open?"Hide":(cfg().model?"Change":"Set up")};
  gu.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(b.id==="aiconn")last="conn";else if(b.id==="aigen"||b.id==="aiweek")last="gen";else return;if(last==="conn"){$("#ai-hub-msg",hub).textContent="";$("#ai-hub-toggle",hub).dataset.touched="1"}},true);
  if(aist)new MutationObserver(()=>{if(last==="conn")$("#ai-hub-msg",hub).textContent=aist.textContent;paint(hub)}).observe(aist,{childList:true,characterData:true,subtree:true});
  model.addEventListener("change",()=>setTimeout(()=>paint(hub),50));
  paint(hub);
}
function run(){
  const v=$("#view"),gu=v&&v.querySelector(".gu");
  if(!gu||gu.dataset.tabs!=="1")return;
  build(gu);
}
function start(){
  const v=$("#view");if(!v)return;
  new MutationObserver(()=>setTimeout(run,40)).observe(v,{childList:true});
  setTimeout(run,60);
}
window.GTAIHub={run,paint};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
