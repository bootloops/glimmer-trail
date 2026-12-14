/* Glimmer Trail: Local AI card for Grown-ups. One place, at the top of the Create tab, to connect the local AI (Ollama) and pick a model.
   - It MOVES the existing controls (#aiurl, #aiconn, #aimodel); their saved settings and behaviour are unchanged.
   - The status dot is LIVE: with a saved model it asks your Ollama (GET /api/tags, nothing else is sent) and shows
     green = connected, amber = checking or the saved model is not installed, red = cannot reach it, grey = not set up.
   - A saved model alone never counts as connected. If the model list is empty it is filled from what Ollama reports.
   - Connect messages are copied up to the card. "Can't connect?" lists the usual fixes.
   - It also tidies the Make a Story card: left-aligned, a labelled full-width idea box, no oversized icon.
   Loaded after grownups.js. Nothing new is saved. */
(function(){
"use strict";
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const cfg=()=>{try{return window.GT_API.S().settings.ai||{}}catch(e){return {}}};
const lab=el=>{const p=el&&el.previousElementSibling;return p&&p.tagName==="LABEL"?p:null};
const base=()=>String(cfg().url||"http://localhost:11434").replace(/\/+$/,"");
const isLan=u=>{try{const h=new URL(/^[a-z]+:\/\//i.test(u)?u:"http://"+u).hostname.toLowerCase().replace(/^\[|\]$/g,"");return h==="localhost"||h==="::1"||/^127\./.test(h)||/^10\./.test(h)||/^192\.168\./.test(h)||/^172\.(1[6-9]|2\d|3[01])\./.test(h)||/^169\.254\./.test(h)||/\.local$/.test(h)||h.indexOf(".")<0}catch(e){return true}};
const local=u=>/^https?:\/\/(localhost|127\.\d+\.\d+\.\d+|\[::1\])(:|\/|$)/i.test(String(u||""));
let last="",st="unset",tok=0;

const TXT={
  unset:["Local AI is not set up yet",()=>"Add your Ollama address, press Connect, then pick a model."],
  reach:["Ollama found. Pick a model",()=>"Choose a model below."],
  checking:["Checking the local AI…",()=>"Saved model: "+cfg().model+"  ·  "+base()],
  ok:["Local AI is connected",()=>"Model: "+cfg().model+"  ·  "+base()],
  missing:["Connected, but the saved model is not installed",()=>"Saved: "+cfg().model+". Pick another model below."],
  down:["Cannot reach the local AI",()=>"Address: "+base()+". Press Connect, or open Can't connect? below."]
};
function paint(hub){
  const saved=!!cfg().model;
  if(!saved&&(st==="ok"||st==="checking"||st==="missing"))st="unset";
  const [t,s]=TXT[st]||TXT.unset;
  hub.classList.toggle("ok",st==="ok");
  hub.classList.toggle("bad",st==="down");
  hub.classList.toggle("warn",st==="checking"||st==="missing"||st==="reach");
  $("#ai-hub-t",hub).textContent=t;$("#ai-hub-s",hub).textContent=s();
  const tg=$("#ai-hub-toggle",hub),body=$("#ai-hub-body",hub);
  if(tg&&!tg.dataset.touched){const open=st!=="ok";body.hidden=!open;tg.setAttribute("aria-expanded",String(open));tg.textContent=open?"Hide":"Change"}
  const secure=location.protocol==="https:"&&/^http:\/\//i.test(String(cfg().url||""))&&!local(cfg().url);
  $("#ai-hub-https",hub).hidden=!secure;
  const rp=$("#ai-hub-remote",hub);if(rp)rp.hidden=!cfg().url||isLan(cfg().url);
  const hint=$("#ai-story-hint");if(hint){hint.hidden=st==="ok";hint.textContent=st==="down"?"The local AI cannot be reached right now. Check the Local AI card above.":"The local AI is not ready yet. Use the Local AI card above first."}
}
function fill(names){
  const sel=$("#aimodel"),c=cfg();if(!sel||!names.length||sel.options.length>1)return;
  sel.innerHTML="";
  if(!(c.model&&names.includes(c.model))){const p=document.createElement("option");p.value="";p.textContent="Pick a model…";sel.appendChild(p)}
  names.forEach(n=>{const o=document.createElement("option");o.value=o.textContent=n;sel.appendChild(o)});
  sel.value=c.model&&names.includes(c.model)?c.model:"";
}
async function ping(hub){
  const c=cfg(),my=++tok;
  if(!c.model){st=st==="down"?"down":"unset";paint(hub);return}
  st="checking";paint(hub);
  try{
    const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),3500);
    const r=await fetch(base()+"/api/tags",{signal:ctl.signal,cache:"no-store"});clearTimeout(t);
    if(!r.ok)throw new Error("HTTP "+r.status);
    const j=await r.json(),names=(j.models||[]).map(m=>m&&m.name).filter(Boolean);
    if(my!==tok)return;
    fill(names);st=names.includes(c.model)?"ok":"missing";
  }catch(e){if(my!==tok)return;st="down"}
  paint(hub);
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
   +'<div class="ai-hub-body" id="ai-hub-body" hidden><p class="muted ai-hub-https" id="ai-hub-remote" hidden>This address is not on your own computer or home network. Ideas, stories and progress summaries would be sent there. Use an address you run yourself.</p><p class="muted ai-hub-https" id="ai-hub-https" hidden>This page is opened over https. Some browsers block a plain http address on your network. If Connect fails, open Can\'t connect? below.</p><div id="ai-hub-slot"></div><div class="muted ai-hub-msg" id="ai-hub-msg" role="status" aria-live="polite"></div>'
   +'<details class="ai-help"><summary>Can\'t connect?</summary><ul><li>Ollama must be running. Use its address, like http://localhost:11434, or the computer\'s network address, like http://192.168.1.20:11434.</li><li>To reach it from another device, start Ollama with OLLAMA_HOST=0.0.0.0.</li><li>Allow this site to talk to Ollama: set OLLAMA_ORIGINS to this site\'s address, then restart Ollama.</li><li>Chrome and Edge may ask to connect to devices on your network. Choose Allow.</li><li>Safari and Firefox can block a plain http address from a secure page. Serve the app from your own network, or put Ollama behind an https address.</li></ul></details></div>';
  const slot=$("#ai-hub-slot",hub);
  [lab(url),url,(conn.parentElement&&conn.parentElement!==conn.closest(".card")&&!conn.parentElement.querySelector("#aigen,#aimodel,#aiurl"))?conn.parentElement:conn,lab(model),model].forEach(n=>{if(n)slot.appendChild(n)});
  panel.prepend(hub);
  $("#ai-hub-toggle",hub).onclick=e=>{const b=e.currentTarget,body=$("#ai-hub-body",hub),open=body.hidden;b.dataset.touched="1";body.hidden=!open;b.setAttribute("aria-expanded",String(open));b.textContent=open?"Hide":"Change"};
  gu.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(b.id==="aiconn")last="conn";else if(b.id==="aigen"||b.id==="aiweek")last="gen";else return;if(last==="conn"){$("#ai-hub-msg",hub).textContent="";$("#ai-hub-toggle",hub).dataset.touched="1";tok++;st=cfg().model?"checking":"unset";paint(hub)}},true);
  if(aist)new MutationObserver(()=>{
    const t=aist.textContent||"";
    if(last==="conn"){$("#ai-hub-msg",hub).textContent=t;
      if(/^Cannot reach/i.test(t)){tok++;st="down"}
      else if(/^Connected/i.test(t)){setTimeout(()=>ping(hub),150)}
      paint(hub)}
  }).observe(aist,{childList:true,characterData:true,subtree:true});
  model.addEventListener("change",()=>setTimeout(()=>ping(hub),80));
  url.addEventListener("change",()=>setTimeout(()=>paint(hub),60));
  paint(hub);ping(hub);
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
window.GTAIHub={run,paint,ping};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
