/* Glimmer Trail: Pill Sheets. The ⭐ stars and ✨ glow-days pills at the top now open a small, friendly sheet.
   - ⭐ My stars: how many you have, how many you earned today and in all, the Glow Jar (with how far to the free gift), how many lanterns still pay full stars today,
     a button to visit the Pet Store, and a short list of ways to earn stars.
   - ✨ My glow days: what the number means (days you came to play), this week at a glance (a tick for each day you finished Today's Trail, a dot for each day you visited),
     your sparkle streak and best streak and when the next special chest comes, how Today's Trail is going, Grand Glow days and your title, and a button that opens the prize chest or goes to the map.
   - It only reads what the app already saves (stars, the Glow Jar, the sparkle streak, Today's Trail, Grand Glow) and saves nothing. If a part is missing it simply leaves that line out.
   - The pills become real buttons (keyboard and screen reader friendly), and the main line is read aloud when Read aloud is on. Nothing in app.js is edited. Loaded last. */
(function(){
"use strict";
const A=()=>window.GT_API;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const pad=n=>String(n).padStart(2,"0");
const ymd=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
const today=()=>ymd(new Date());
const shift=(s,n)=>{const [y,m,d]=s.split("-").map(Number);return ymd(new Date(y,m-1,d+n))};
const say=t=>{try{if(A().readOn&&A().readOn())A().speak(String(t).replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/gu,""))}catch(e){}};
const D=()=>{try{return A().D()||{}}catch(e){return {}}};
const MILES=[3,7,14,30],LETTERS=["M","T","W","T","F","S","S"];

/* ---------- reading what the app already knows ---------- */
function starInfo(){
  const d=D();
  try{if(window.GTStarBalance&&window.GTStarBalance.sync)window.GTStarBalance.sync()}catch(e){}
  const SB=(window.GTStarBalance&&window.GTStarBalance.SB)||null,sb=d.sb||{};
  const has=Math.max(0,(d.stars||0)-(d.spent||0));
  const o={has,today:sb.date===today()?(sb.today||0):0,total:sb.total||d.stars||0};
  if(SB){
    o.cap=SB.JAR_CAP;o.jar=Math.min(sb.jar||0,SB.JAR_CAP);o.fills=sb.fills||0;
    const used=sb.date===today()?(sb.full||0):0;
    o.fullLeft=Math.max(0,SB.QUEST_FULL-used);o.fullStars=SB.QUEST_STARS;o.afterStars=SB.QUEST_AFTER;
  }
  return o;
}
function glowInfo(){
  const d=D(),t=today(),r=d.rw||{days:[],streak:0,best:0,last:null,claimed:[]};
  try{if(window.GTRewards&&window.GTRewards.sync)window.GTRewards.sync()}catch(e){}
  const rr=d.rw||r,days=rr.days||[],visits=d.visits||[];
  const cur=rr.last===t||rr.last===shift(t,-1)?(rr.streak||0):0;
  const now=new Date(),dow=(now.getDay()+6)%7,mon=shift(t,-dow);
  const week=LETTERS.map((l,i)=>{const k=shift(mon,i);return {l,k,trail:days.includes(k),visit:visits.includes(k),today:k===t,future:k>t}});
  const dl=d.daily&&d.daily.date===t?d.daily:{got:[]};
  const claimedToday=(rr.claimed||[]).some(c=>c.date===t);
  const state=claimedToday?"done":days.includes(t)?"ready":"locked";
  const g=d.glow||{},grand=g.grand||0;
  let title="";
  try{const T=(window.GTLanterns&&window.GTLanterns.GL&&window.GTLanterns.GL.titles)||{};Object.keys(T).map(Number).sort((a,b)=>a-b).forEach(k=>{if(grand>=k)title=T[k]})}catch(e){}
  return {visits:visits.length,cur,best:rr.best||0,next:MILES.find(m=>m>cur),week,got:Math.min(3,(dl.got||[]).length),state,grand,title};
}

/* ---------- the sheets ---------- */
function modal(html){
  const o=document.getElementById("overlay");if(!o)return null;
  o.innerHTML='<div class="modal ps-modal" role="dialog" aria-modal="true">'+html+'</div>';
  o.onclick=e=>{if(e.target===o)close()};
  const x=$("#ps-x",o);if(x){x.onclick=close;try{x.focus({preventScroll:true})}catch(e){}}
  return o;
}
function close(){const o=document.getElementById("overlay");if(o){o.innerHTML="";o.onclick=null}}
function starsSheet(){
  const s=starInfo();
  const jar=s.cap?`<div class="ps-jar"><div class="ps-row"><b>🫙 Glow Jar</b><span>${s.jar} of ${s.cap} ⭐</span></div><div class="ps-bar" role="img" aria-label="${s.jar} of ${s.cap} stars in the jar"><i style="width:${Math.min(100,Math.round(s.jar/s.cap*100))}%"></i></div><small class="muted">${Math.max(0,s.cap-s.jar)} more stars for a free gift!</small></div>`:"";
  const lant=s.cap?`<p class="ps-line">🏮 ${s.fullLeft>0?`${s.fullLeft} more ${s.fullLeft===1?"lantern pays":"lanterns pay"} ${s.fullStars} ⭐ today. After that each pays ${s.afterStars} ⭐. Tomorrow starts fresh!`:`Today's big-star lanterns are done. New ones pay ${s.afterStars} ⭐ now. Tomorrow starts fresh!`}</p>`:"";
  modal(`<button class="ps-x" id="ps-x" type="button" aria-label="Close">✕</button><div class="em" aria-hidden="true">⭐</div><h2>My stars</h2>
  <p class="ps-big"><b>${s.has}</b> ⭐ to spend</p>
  <p class="ps-line">Today you earned <b>${s.today}</b> ⭐. In all you earned <b>${s.total}</b> ⭐.</p>${jar}${lant}
  <button class="big" id="ps-go" type="button">🐾 Visit the Pet Store</button>
  <details class="ps-more"><summary>How can I earn stars?</summary><ul><li>🏮 Light lanterns on the map</li><li>🎁 Finish Today's Trail and check in</li><li>✏️ Trace letters and numbers</li><li>🎓 Finish lessons for the first time</li><li>🎮 Play games and read stories</li></ul><p class="muted">Stars come from trying, not from being fast.</p></details>`);
  const g=$("#ps-go");if(g)g.onclick=()=>{close();try{A().go("pet")}catch(e){}};
  say("You have "+s.has+" stars. Today you earned "+s.today+".");
}
function glowSheet(){
  const g=glowInfo();
  const week=`<div class="ps-week" aria-label="This week">${g.week.map(w=>`<span class="ps-day ${w.trail?"on":""} ${w.today?"today":""} ${w.future?"fut":""}">${w.l}<i>${w.trail?"✓":w.visit?"•":""}</i></span>`).join("")}</div><small class="muted">✓ finished Today's Trail · • came to play</small>`;
  const streak=g.cur>=2?`✨ ${g.cur} days in a row! Best: ${g.best}.`:g.cur===1?"✨ Great start! Come back tomorrow to grow your streak.":g.best?`Welcome back! Let's start a new streak. Best so far: ${g.best}.`:"Finish Today's Trail to start a sparkle streak.";
  const next=g.next?` A special chest waits at ${g.next} days.`:"";
  const trail=g.state==="done"?"✅ Today's prize is collected. See you tomorrow!":g.state==="ready"?"🎁 Today's Trail is done! Your prize is waiting.":`🏮 Today's Trail: ${g.got} of 3 lanterns lit.`;
  const btn=g.state==="ready"?"🎁 Open my prize chest":g.state==="done"?"🗺️ Go to the map":"🏮 Light a lantern";
  const grand=g.grand?`<p class="ps-line">🎆 Grand Glow days: <b>${g.grand}</b>${g.title?` · Title: <b>${esc(g.title)}</b>`:""}</p>`:"";
  modal(`<button class="ps-x" id="ps-x" type="button" aria-label="Close">✕</button><div class="em" aria-hidden="true">✨</div><h2>My glow days</h2>
  <p class="ps-big"><b>${g.visits}</b> glow ${g.visits===1?"day":"days"}</p><p class="ps-line muted">A glow day is a day you came to play.</p>
  ${week}<p class="ps-line">${streak}${next}</p><p class="ps-line">${trail}</p>${grand}
  <button class="big" id="ps-go" type="button">${btn}</button>`);
  const b=$("#ps-go"),st=g.state;
  if(b)b.onclick=()=>{
    close();
    try{A().go("map")}catch(e){}
    if(st==="ready")setTimeout(()=>{const o=document.getElementById("rw-open");if(o)o.click()},350);
  };
  say("You have visited "+g.visits+(g.visits===1?" day. ":" days. ")+(g.cur>=2?"Your sparkle streak is "+g.cur+" days.":"Keep going!"));
}

/* ---------- making the pills buttons ---------- */
function decorate(){
  const top=document.getElementById("top");if(!top)return;
  $$('.pill[title="Stars"],.pill[title="Glow days"]',top).forEach(p=>{
    if(p.dataset.ps)return;
    const stars=p.getAttribute("title")==="Stars";
    p.dataset.ps=stars?"stars":"glow";
    p.setAttribute("role","button");p.tabIndex=0;
    p.setAttribute("aria-label",(stars?"My stars: ":"My glow days: ")+p.textContent.replace(/[^\d]/g,"")+". Tap to see more.");
  });
}
function open(kind){if(kind==="stars")starsSheet();else glowSheet()}
function css(){
  if(document.getElementById("ps-css"))return;
  const s=document.createElement("style");s.id="ps-css";
  s.textContent=
".pill[data-ps]{cursor:pointer}.pill[data-ps]:hover{filter:brightness(1.05)}.pill[data-ps]:focus-visible{outline:3px solid #6d3fe0;outline-offset:2px}"+
".ps-modal{position:relative;max-width:420px;text-align:center}.ps-x{position:absolute;top:8px;right:8px;width:40px;height:40px;border-radius:50%;border:0;background:#f1ecff;font-size:1.1rem;cursor:pointer}"+
".ps-big{font-size:1.5rem;margin:4px 0}.ps-line{margin:6px 0}.ps-row{display:flex;justify-content:space-between;align-items:baseline;gap:8px}"+
".ps-jar{margin:10px 0;padding:8px 12px;border:3px dashed #d9c9ff;border-radius:18px;background:#faf6ff;text-align:left}"+
".ps-bar{height:12px;margin:6px 0;border-radius:99px;background:#e9e1fb;overflow:hidden}.ps-bar i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#ffd54a,#fb923c)}"+
".ps-week{display:flex;gap:6px;justify-content:center;margin:8px 0 2px}.ps-day{display:flex;flex-direction:column;align-items:center;min-width:34px;padding:4px 2px;border-radius:12px;background:#f3f0fa;font-weight:800;font-size:.85rem}"+
".ps-day i{font-style:normal;min-height:1.1em}.ps-day.on{background:#bbf7d0}.ps-day.today{outline:3px solid #6d3fe0}.ps-day.fut{opacity:.55}"+
".ps-more{text-align:left;margin:10px 0 0}.ps-more ul{margin:6px 0;padding-left:20px;text-align:left}"+
".ps-modal .big{margin-top:10px}";
  document.head.appendChild(s);
}
function start(){
  css();
  const top=document.getElementById("top");if(!top)return;
  new MutationObserver(decorate).observe(top,{childList:true});decorate();
  top.addEventListener("click",e=>{const p=e.target.closest&&e.target.closest('.pill[title="Stars"],.pill[title="Glow days"]');if(p)open(p.getAttribute("title")==="Stars"?"stars":"glow")});
  top.addEventListener("keydown",e=>{if(e.key!=="Enter"&&e.key!==" ")return;const p=e.target.closest&&e.target.closest('.pill[data-ps]');if(p){e.preventDefault();open(p.dataset.ps)}});
}
window.GTPillSheets={open,starInfo,glowInfo};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
