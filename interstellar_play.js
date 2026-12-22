/* Glimmer Trail: the sorted Play hub (all age groups). Loaded after interstellar_read.js. Rule-based and offline.
   The Play page becomes a compact, sorted grid: small icons, three or more to a row, grouped under headings
   (Calm and create, Brain games, Action and arcade, More), with a search box, group buttons and a "Jump back in" row of the games played last.
   The game tiles themselves are the app's own buttons (they are re-ordered with CSS, not rebuilt), so every game keeps working exactly as before. */
(function(){
"use strict";
const C=window.GTCosmos;if(!C||!C.H)return;
const A=()=>window.GT_API,$=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const GROUPS=[
 {k:"calm",t:"🧘 Calm and create",re:/calm|bubble|breath|doodle|draw|paint|colou?r|music|studio|jukebox|song|story|sticker|toolbox|mood|relax|zen/},
 {k:"brain",t:"🧠 Brain games",re:/pattern|puzzle|lab|memory|match|think|logic|word|number|math|sequence|trivia|quiz|riddle|code|maze|sort|count|spell|detective|science/},
 {k:"action",t:"🚀 Action and arcade",re:/glow|arena|rocket|ball|rhythm|dash|dodg|cart|hop|run|jump|catch|race|pong|adventure|explor|journey|chase|space|night|game|fly|pet/}
];
const MORE={k:"more",t:"✨ More"};
const group=t=>{const s=((t.dataset.s||"")+" "+(t.textContent||"")).toLowerCase();for(const g of GROUPS)if(g.re.test(s))return g;return MORE};
let FILTER="all",QUERY="",busy=false,timer=null;
const isPlay=()=>{const h=$("#view h1");return !!(h&&/^\s*Play/i.test(h.textContent))&&!!$("#view .tiles")};
const st=()=>{const c=C.H.st();c.recent=c.recent||[];return c};
const band=()=>{try{const S=A().S(),p=(S.profiles||[]).find(x=>x.id===S.current);return p&&p.band||"e"}catch(e){return"e"}};
function organize(){
  if(!isPlay())return;
  const v=$("#view"),first=$(".tiles",v);if(!first)return;
  busy=true;
  try{
    $$(".tiles",v).forEach(c=>{if(c!==first)$$(".tile",c).forEach(t=>first.appendChild(t))});
    const tiles=$$(".tile",first).filter(t=>t.dataset.s||t.textContent.trim());
    const sig=tiles.map(t=>t.dataset.s||t.textContent).join("|");
    if($("#ip-bar")&&first.dataset.sig===sig){apply();return}
    $$(".ip-h",first).forEach(h=>h.remove());const old=$("#ip-bar");if(old)old.remove();
    const used=[...GROUPS,MORE].filter(g=>tiles.some(t=>group(t)===g));
    const order={};[...GROUPS,MORE].forEach((g,i)=>order[g.k]=(i+1)*1000);
    tiles.forEach((t,i)=>{const g=group(t);t.dataset.ipg=g.k;t.style.order=order[g.k]+i});
    used.forEach(g=>{const h=document.createElement("div");h.className="ip-h";h.dataset.ipg=g.k;h.textContent=g.t;h.style.order=order[g.k]-1;first.appendChild(h)});
    first.dataset.sig=sig;first.classList.add("ip-grid");first.classList.toggle("ip-s",band()==="s");
    const rec=st().recent.map(k=>tiles.find(t=>(t.dataset.s||t.textContent)===k)).filter(Boolean).slice(0,4);
    const bar=document.createElement("div");bar.id="ip-bar";
    bar.innerHTML=`<input type="search" id="ip-q" placeholder="Find a game" aria-label="Find a game" autocomplete="off" value="${QUERY.replace(/"/g,"&quot;")}"><div class="ip-chips"><button type="button" class="chip" data-f="all">All</button>${used.map(g=>`<button type="button" class="chip" data-f="${g.k}">${g.t}</button>`).join("")}</div>${rec.length?`<div class="ip-rec"><small>Jump back in</small>${rec.map((t,i)=>{const sp=t.querySelector("span"),em=sp?sp.textContent.trim():"",lab=t.textContent.replace(em,"").replace(/\s+/g," ").trim();return `<button type="button" class="chip ip-r" data-r="${i}">${em?em+" ":""}${lab}</button>`}).join("")}</div>`:""}`;
    first.parentNode.insertBefore(bar,first);
    $$("[data-f]",bar).forEach(b=>b.onclick=()=>{FILTER=b.dataset.f;apply()});
    $("#ip-q",bar).oninput=e=>{QUERY=e.target.value;apply()};
    $$(".ip-r",bar).forEach(b=>b.onclick=()=>rec[+b.dataset.r].click());
    apply();
  }finally{setTimeout(()=>{busy=false},0)}
}
function apply(){
  const v=$("#view"),first=$(".tiles",v);if(!first)return;
  const q=QUERY.trim().toLowerCase();
  $$(".tile",first).forEach(t=>{const g=t.dataset.ipg;const ok=(FILTER==="all"||g===FILTER)&&(!q||t.textContent.toLowerCase().indexOf(q)>=0);t.classList.toggle("ip-hide",!ok)});
  $$(".ip-h",first).forEach(h=>{const any=$$(`.tile[data-ipg="${h.dataset.ipg}"]`,first).some(t=>!t.classList.contains("ip-hide"));h.classList.toggle("ip-hide",!any)});
  $$("#ip-bar [data-f]").forEach(b=>b.classList.toggle("on",b.dataset.f===FILTER));
  let none=$("#ip-none");const shown=$$(".tile",first).some(t=>!t.classList.contains("ip-hide"));
  if(!shown){if(!none){none=document.createElement("p");none.id="ip-none";none.className="muted";none.textContent="No games match. Try clearing the search.";first.parentNode.insertBefore(none,first.nextSibling)}}else if(none)none.remove();
}
function schedule(){if(busy)return;clearTimeout(timer);timer=setTimeout(organize,450)}
document.addEventListener("click",e=>{
  const t=e.target.closest&&e.target.closest("#view .tiles .tile");if(!t||!isPlay())return;
  const k=t.dataset.s||t.textContent,c=st();c.recent=[k].concat(c.recent.filter(x=>x!==k)).slice(0,6);try{A().save()}catch(err){}
},true);
function start(){
  const v=$("#view");if(!v){setTimeout(start,300);return}
  new MutationObserver(()=>{if(!busy&&isPlay())schedule()}).observe(v,{childList:true,subtree:true});
  const s=document.createElement("style");s.id="ip-css";s.textContent=`
#view .tiles.ip-grid{display:grid !important;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:6px 0 12px}
@media (min-width:560px){#view .tiles.ip-grid{grid-template-columns:repeat(4,minmax(0,1fr))}}
@media (min-width:820px){#view .tiles.ip-grid{grid-template-columns:repeat(6,minmax(0,1fr))}}
#view .tiles.ip-grid .tile{min-height:0 !important;height:auto !important;width:auto !important;margin:0 !important;padding:10px 4px 8px !important;display:flex !important;flex-direction:column;align-items:center;justify-content:flex-start;gap:5px;font-size:.78rem !important;line-height:1.15;text-align:center;border-radius:14px}
#view .tiles.ip-grid .tile>span:first-child{font-size:1.7rem !important;line-height:1;display:block}
#view .tiles.ip-grid .tile img{width:32px !important;height:32px !important;object-fit:contain}
#view .tiles.ip-grid .tile.ip-hide,#view .ip-h.ip-hide{display:none !important}
#view .tiles.ip-s{grid-template-columns:repeat(2,minmax(0,1fr)) !important;gap:12px}
#view .tiles.ip-s .tile{padding:16px 6px 12px !important;font-size:1rem !important;border-radius:20px}
#view .tiles.ip-s .tile>span:first-child{font-size:2.6rem !important}
#view .tiles.ip-s .tile img{width:52px !important;height:52px !important}
body:has(.tiles.ip-s) #ip-q,body:has(.tiles.ip-s) .ip-chips{display:none}
.ip-h{grid-column:1/-1;margin:8px 2px 0;font-weight:800;font-size:.95rem;letter-spacing:.02em;color:#5b46e6}
body.tier-i .ip-h{color:#ffd27a}
.ip-s .ip-h,.ip-h{font-size:1rem}
.ip-grid>.ip-h:first-of-type{margin-top:2px}
#ip-bar{margin:6px 0 2px}#ip-bar input{width:100%;min-height:44px;padding:0 14px;font-size:1rem}
.ip-chips{display:flex;gap:6px;overflow-x:auto;padding:8px 0 2px;scrollbar-width:none;-webkit-overflow-scrolling:touch}.ip-chips::-webkit-scrollbar{display:none}
.ip-chips .chip,.ip-rec .chip{flex:0 0 auto;min-height:40px;padding:4px 12px;white-space:nowrap}
.ip-rec{display:flex;gap:6px;align-items:center;overflow-x:auto;padding:4px 0;scrollbar-width:none}.ip-rec::-webkit-scrollbar{display:none}.ip-rec small{flex:0 0 auto;opacity:.8}
body.tier-i #view>h1{font-size:1.6rem;margin:2px 0}body.tier-i #view>p.muted{margin:0 0 4px}
`;document.head.appendChild(s);
  if(isPlay())schedule();
}
start();
})();
