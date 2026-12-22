/* Glimmer Trail: Interstellar+ (the look, the Cosmos and the lessons runner). An advanced tier for older explorers (ages 11 and up).
   It is not a paid account and nothing leaves the device: it is a setting on an explorer, like their age group. Everything is rule-based, written ahead of time,
   and works offline. No tracking, no network, no AI-written text.
   - Turn it on: "New explorer" has an Interstellar+ choice, and Grown-ups has a switch for each explorer (so an existing explorer can try it, and go back).
   - A different look and feel: deep-space theme, glass cards, glowing buttons, a starfield. It re-skins the shared parts of the app (top bar, bottom bar, cards,
     buttons, chips, pop-ups). Games and the Pet House keep their own pictures.
   - Two bottom-bar buttons change for Interstellar+ explorers: Map becomes Cosmos, Story Nook becomes Lab. The Trail Map and the Story Nook are one tap away from Cosmos.
   - Cosmos: six galaxies (units) of lessons about waves and sound, resonance, electricity and magnetism, light and energy, your body's signals, and thinking like a
     scientist. Each lesson is a few short slides, a question or two and often a hands-on lab. Lessons are written in plain, accurate language and give honest answers
     to "can sound heal?" and "what is the human energy field?": what science measures, what traditions say, and how to test a claim.
   - Lab: five interactive labs (cymatics Wave Lab, Resonance, Circuit, Light Spectrum, Body Signals). Needs interstellar_labs.js and interstellar_data.js.
   - Progress is saved in the explorer's data (d.cosmos). Finishing a lesson gives stars. Parents see lesson and lab activity in the Parent Window log. */
(function(){
"use strict";
const A=()=>window.GT_API;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const prof=()=>{try{return A().prof()}catch(e){return null}};
const isI=()=>{const p=prof();return !!(p&&p.tier==="i")};
const DATA=()=>window.GTCosmosData||{units:[],facts:[]};
const LABS=()=>window.GTCosmosLabs||{};
const IMG="assets/interstellar/";
const st=()=>{const d=A().D();d.cosmos=d.cosmos||{};d.cosmos.done=d.cosmos.done||{};d.cosmos.labs=d.cosmos.labs||{};return d.cosmos};
const log=(k,a,o)=>{try{if(window.GTLog)window.GTLog.add(k,a,o)}catch(e){}};
const reduced=()=>document.body.classList.contains("reduce")||(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const lessons=()=>DATA().units.reduce((a,u)=>a.concat(u.lessons.map(l=>Object.assign({unit:u},l))),[]);
const unitDone=u=>u.lessons.filter(l=>st().done[l.id]).length;
/* ================= the look ================= */
function css(){
  if($("#is-css"))return;
  const s=document.createElement("style");s.id="is-css";
  s.textContent=`
body.tier-i{--i-bg:#070816;--i-card:rgba(22,24,58,.66);--i-card2:rgba(36,38,86,.72);--i-line:rgba(165,155,255,.30);--i-text:#eceeff;--i-dim:#aab1da;--i-glow:#8b7bff;--i-teal:#46e0d0;--i-gold:#ffd27a;--i-pink:#ff8fd0;
 background:#070816 url(${IMG}is_bg.webp) center top/cover fixed no-repeat !important;color:var(--i-text) !important}
body.tier-i #view,body.tier-i #top,body.tier-i main{background:transparent !important;color:var(--i-text)}
body.tier-i h1,body.tier-i h2,body.tier-i h3,body.tier-i h4,body.tier-i p,body.tier-i label,body.tier-i b,body.tier-i li{color:inherit}
body.tier-i .muted,body.tier-i small{color:var(--i-dim) !important}
body.tier-i a{color:var(--i-teal)}
body.tier-i .card,body.tier-i .item,body.tier-i .modal,body.tier-i .ph-modal,body.tier-i .gu .card{background:var(--i-card) !important;color:var(--i-text) !important;border:1px solid var(--i-line) !important;box-shadow:0 8px 30px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.06) !important;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}
body.tier-i .big,body.tier-i button.big{background:linear-gradient(135deg,#6f5cff,#2fd1c2) !important;color:#fff !important;border:0 !important;box-shadow:0 0 22px rgba(111,92,255,.55),0 4px 0 rgba(0,0,0,.35) !important;text-shadow:0 1px 2px rgba(0,0,0,.4)}
body.tier-i .big.teal{background:linear-gradient(135deg,#2fd1c2,#3b8bff) !important}
body.tier-i .big[disabled]{opacity:.45;box-shadow:none !important}
body.tier-i .ghost,body.tier-i .chip,body.tier-i .qbtn,body.tier-i .tab,body.tier-i .band,body.tier-i .avbtn,body.tier-i .tile{background:rgba(255,255,255,.07) !important;color:var(--i-text) !important;border:1px solid var(--i-line) !important}
body.tier-i .chip.on,body.tier-i .tab.on,body.tier-i .band.on,body.tier-i .ghost.on{background:rgba(139,123,255,.28) !important;border-color:var(--i-glow) !important;box-shadow:0 0 14px rgba(139,123,255,.45)}
body.tier-i .ghost.danger{color:#ff9aa8 !important}
body.tier-i input,body.tier-i select,body.tier-i textarea{background:rgba(5,6,22,.75) !important;color:var(--i-text) !important;border:1.5px solid var(--i-line) !important;border-radius:12px}
body.tier-i input::placeholder{color:var(--i-dim)}
body.tier-i #top .who,body.tier-i #top .pill{background:rgba(22,24,58,.7) !important;color:var(--i-text) !important;border:1px solid var(--i-line) !important;backdrop-filter:blur(8px)}
body.tier-i #top .is-badge{background:linear-gradient(135deg,rgba(111,92,255,.55),rgba(47,209,194,.45)) !important;font-weight:800;letter-spacing:.02em}
body.tier-i #nav{background:rgba(9,10,32,.82) !important;border-top:1px solid var(--i-line) !important;backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);box-shadow:0 -6px 30px rgba(0,0,0,.4) !important}
body.tier-i .nbtn{color:var(--i-dim) !important;background:transparent !important}
body.tier-i .nbtn.on{color:#fff !important;background:rgba(139,123,255,.22) !important;box-shadow:0 0 18px rgba(139,123,255,.5)}
body.tier-i .qbar h2{color:var(--i-text)}
body.tier-i .nudge{background:rgba(255,210,122,.12) !important;color:var(--i-gold) !important;border:1px solid rgba(255,210,122,.4) !important}
/* Interstellar+ screens */
.is{max-width:760px;margin:0 auto;padding-bottom:12px;color:var(--i-text,#eceeff)}
.is *{box-sizing:border-box}
.is-hero{position:relative;min-height:170px;border-radius:22px;overflow:hidden;margin:6px 0 12px;background:#0b0c2a url(${IMG}is_hero.webp) center/cover no-repeat;border:1px solid rgba(165,155,255,.3);box-shadow:0 10px 40px rgba(60,40,160,.35)}
.is-hero:after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(5,6,22,.78),rgba(5,6,22,.15) 70%)}
.is-hero-t{position:relative;z-index:1;padding:22px 20px}
.is-hero-t h2{margin:2px 0 6px;font-size:2rem;letter-spacing:.02em;background:linear-gradient(90deg,#fff,#b9b0ff 55%,#7ff0e2);-webkit-background-clip:text;background-clip:text;color:transparent !important}
.is-hero-t p{margin:0;max-width:30em;opacity:.92}
.is-stats{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0}
.is-stat{flex:1 1 90px;text-align:center;padding:10px 6px;border-radius:14px;background:rgba(22,24,58,.66);border:1px solid rgba(165,155,255,.3)}
.is-stat b{display:block;font-size:1.35rem;color:#ffd27a}
.is-stat small{opacity:.85}
.is-mission{display:flex;gap:12px;align-items:center;flex-wrap:wrap}
.is-mission .t{flex:1 1 180px}
.is-units{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px;margin:8px 0}
.is-unit{position:relative;display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;padding:14px 8px 12px;border-radius:18px;border:1px solid rgba(165,155,255,.3);background:rgba(22,24,58,.62);color:inherit;font:inherit;cursor:pointer;min-height:176px}
.is-unit:hover,.is-unit:focus-visible{border-color:#8b7bff;box-shadow:0 0 22px rgba(139,123,255,.5)}
.is-unit img{width:84px;height:84px;object-fit:contain;filter:drop-shadow(0 0 14px rgba(139,123,255,.55))}
.is-unit b{font-size:1rem}.is-unit small{opacity:.85}
.is-bar{height:6px;border-radius:99px;background:rgba(255,255,255,.12);width:80%;overflow:hidden}.is-bar i{display:block;height:100%;background:linear-gradient(90deg,#8b7bff,#46e0d0)}
.is-unit.done:after{content:"✓";position:absolute;top:8px;right:10px;color:#46e0d0;font-weight:900}
.is-back{display:inline-flex;align-items:center;gap:6px;margin:4px 0 8px}
.is-uh{display:flex;gap:14px;align-items:center;margin:6px 0}
.is-uh img{width:84px;height:84px;object-fit:contain;filter:drop-shadow(0 0 16px rgba(139,123,255,.6))}
.is-uh h2{margin:0}
.is-les{display:flex;align-items:center;gap:10px;width:100%;text-align:left;padding:14px;margin:8px 0;border-radius:16px;border:1px solid rgba(165,155,255,.3);background:rgba(22,24,58,.62);color:inherit;font:inherit;cursor:pointer;min-height:64px}
.is-les:hover{border-color:#8b7bff}
.is-les .n{flex:0 0 36px;height:36px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:rgba(139,123,255,.25);font-weight:900}
.is-les.done .n{background:#2fd1c2;color:#06122a}
.is-les .t{flex:1;min-width:0}.is-les small{display:block}
.is-dots{display:flex;gap:6px;justify-content:center;margin:8px 0}.is-dots i{width:9px;height:9px;border-radius:50%;background:rgba(255,255,255,.2)}.is-dots i.on{background:#46e0d0;box-shadow:0 0 8px #46e0d0}.is-dots i.cur{background:#8b7bff;box-shadow:0 0 10px #8b7bff;transform:scale(1.25)}
.is-slide{min-height:170px}.is-slide h3{margin:4px 0 8px;color:#ffd27a !important}.is-slide p{font-size:1.08rem;line-height:1.55;margin:.4em 0}
.is-key{margin-top:10px;padding:10px 12px;border-left:3px solid #46e0d0;background:rgba(70,224,208,.1);border-radius:0 12px 12px 0}
.is-nav{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}.is-nav .big{flex:1 1 140px;margin:0}.is-nav .ghost{min-height:48px}
.is-q h3{margin:0 0 10px;line-height:1.35}
.is-opt{display:block;width:100%;text-align:left;padding:13px 14px;margin:8px 0;border-radius:14px;border:1.5px solid rgba(165,155,255,.35);background:rgba(255,255,255,.06);color:inherit;font:inherit;font-size:1.02rem;cursor:pointer;min-height:52px}
.is-opt:hover{border-color:#8b7bff}.is-opt.good{border-color:#46e0d0;background:rgba(70,224,208,.2)}.is-opt.bad{border-color:#ff8fa3;background:rgba(255,143,163,.16)}
.is-why{margin-top:8px;padding:10px 12px;border-radius:12px;background:rgba(255,255,255,.07)}
.is-lab{margin-top:8px}
.is-labs{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
.is-labtile{display:flex;flex-direction:column;align-items:center;gap:4px;padding:16px 8px;text-align:center;border-radius:16px;border:1px solid rgba(165,155,255,.3);background:rgba(22,24,58,.62);color:inherit;font:inherit;cursor:pointer;min-height:130px}
.is-labtile span{font-size:2rem}
.is-canvas{display:block;width:100%;border-radius:14px;background:#04051a;border:1px solid rgba(165,155,255,.3)}
.is-ctl{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;margin:10px 0}
.is-ctl label{font-weight:800;min-width:76px}.is-ctl input[type=range]{flex:1 1 160px;min-width:120px;accent-color:#8b7bff;height:34px}
.is-read{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}.is-read span{padding:6px 10px;border-radius:99px;background:rgba(255,255,255,.08);border:1px solid rgba(165,155,255,.25);font-variant-numeric:tabular-nums}
.is-read b{color:#ffd27a}
.is-note{font-size:.95rem;opacity:.92;line-height:1.5}
.is-sw{padding:2px 0 8px}
@media (prefers-reduced-motion:no-preference){.is-hero{animation:isDrift 40s ease-in-out infinite alternate;background-size:115%}@keyframes isDrift{from{background-position:0% 50%}to{background-position:100% 50%}}.is-unit img{animation:isFloat 6s ease-in-out infinite}.is-unit:nth-child(2n) img{animation-delay:-2s}.is-unit:nth-child(3n) img{animation-delay:-4s}@keyframes isFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}}

/* ---- fixes: Glim's cards, Glim's panel, pop-ups, lists and fonts ---- */
body.tier-i{font-family:"Segoe UI","Inter","Helvetica Neue",system-ui,-apple-system,sans-serif !important}
body.tier-i button,body.tier-i input,body.tier-i select,body.tier-i textarea{font-family:inherit}
body.tier-i #gd-offer,body.tier-i #gd-card{background:rgba(14,16,48,.96) !important;border:1.5px solid #8b7bff !important;color:#eceeff !important;box-shadow:0 0 34px rgba(139,123,255,.45),0 10px 30px rgba(0,0,0,.5) !important}
body.tier-i #gd-offer p,body.tier-i #gd-text{color:#eceeff !important}
body.tier-i #gd-ring{border-color:#46e0d0 !important}
body.tier-i .gd-dots i{background:rgba(255,255,255,.25)}body.tier-i .gd-dots i.on{background:#46e0d0}body.tier-i .gd-dots i.now{background:#8b7bff}
body.tier-i #glim-panel{background:rgba(14,16,48,.96) !important;color:#eceeff !important;border:1.5px solid #8b7bff !important}
body.tier-i .gl-m.gl-bot{background:rgba(255,255,255,.1) !important;color:#eceeff !important}
body.tier-i .gl-m.gl-mine{background:rgba(111,92,255,.55) !important;color:#fff !important}
body.tier-i select option{background:#101236;color:#eceeff}
body.tier-i table,body.tier-i th,body.tier-i td{color:var(--i-text) !important;border-color:var(--i-line) !important}
body.tier-i .switch button{background:rgba(255,255,255,.1) !important;color:var(--i-text) !important;border:1px solid var(--i-line) !important}
body.tier-i .switch button.on{background:rgba(70,224,208,.28) !important;border-color:#46e0d0 !important}
body.tier-i .tile small,body.tier-i .tile .muted{color:var(--i-dim) !important}

/* ---- the Star Map ---- */
body.tier-i.view-map:not(.is-trail) #view{visibility:hidden}
.is-hero.is-sm{min-height:120px}.is-hero.is-sm .is-hero-t{padding:16px 18px}.is-hero.is-sm h2{font-size:1.7rem}
.is-map{position:relative;width:100%;border-radius:22px;overflow:hidden;border:1px solid rgba(165,155,255,.35);background:#04051a url(${IMG}is_map_bg.webp) center top/100% 100% no-repeat;box-shadow:0 10px 40px rgba(40,30,120,.45),inset 0 0 60px rgba(0,0,0,.35)}
.is-orbit{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.is-orbit path{fill:none;vector-effect:non-scaling-stroke;stroke-linecap:round}
.is-orbit .o1{stroke:rgba(139,123,255,.35);stroke-width:7px;filter:blur(3px)}
.is-orbit .o2{stroke:#b9b0ff;stroke-width:2.5px;stroke-dasharray:2 9}
.is-orbit .cl{stroke:rgba(255,255,255,.28);stroke-width:1.5px;stroke-dasharray:1 5}
.is-pn{position:absolute;transform:translate(-50%,-50%);width:148px;display:flex;flex-direction:column;align-items:center;gap:3px;text-align:center;background:none !important;border:0 !important;padding:0;color:inherit;font:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
.is-pn img{width:112px;height:112px;object-fit:contain;filter:drop-shadow(0 0 14px rgba(139,123,255,.6));transition:transform .2s}
.is-pn:hover img,.is-pn:focus-visible img{transform:scale(1.08)}
.is-pn:focus-visible{outline:3px solid #46e0d0;outline-offset:4px;border-radius:18px}
.is-pn b{font-size:.98rem;text-shadow:0 1px 6px #000,0 0 10px #000}.is-pn small{opacity:.95;text-shadow:0 1px 5px #000}
.is-pn .is-bar{width:70%}
.is-pn.done:after{content:"✓";position:absolute;top:6px;right:22px;width:24px;height:24px;border-radius:50%;background:#2fd1c2;color:#06122a;font-weight:900;display:flex;align-items:center;justify-content:center}
.is-pn.next img{filter:drop-shadow(0 0 22px #ffd27a)}
.is-pn.next:before{content:"You are here";position:absolute;top:-10px;padding:2px 10px;border-radius:99px;background:#ffd27a;color:#2a1a00;font-size:.72rem;font-weight:800}
.is-rg{position:absolute;left:0;right:0;text-align:center;font-weight:800;letter-spacing:.03em;text-shadow:0 1px 6px #000}
.is-rg small{opacity:.85;font-weight:600;margin-left:6px}
.is-qs{position:absolute;transform:translate(-50%,-50%);width:62px;display:flex;flex-direction:column;align-items:center;gap:3px;background:none !important;border:0 !important;padding:0;color:inherit;font:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
.is-qs span{width:52px;height:52px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:1.6rem;background:rgba(10,12,40,.82);border:2px solid var(--c);box-shadow:0 0 14px var(--c);opacity:.78}
.is-qs.lit span{opacity:1;background:rgba(255,255,255,.14);box-shadow:0 0 22px var(--c),0 0 6px #fff inset}
.is-qs small{font-size:.7rem;line-height:1.15;text-shadow:0 1px 5px #000,0 0 8px #000}
.is-qs:focus-visible{outline:3px solid #46e0d0;border-radius:14px}
@media (prefers-reduced-motion:no-preference){.is-pn.next img{animation:isPulse 2.4s ease-in-out infinite}@keyframes isPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.07)}}.is-qs.lit span{animation:isTw 3s ease-in-out infinite}@keyframes isTw{0%,100%{box-shadow:0 0 22px var(--c),0 0 6px #fff inset}50%{box-shadow:0 0 30px var(--c),0 0 10px #fff inset}}}
`;
  document.head.appendChild(s);
}
/* ================= turning it on ================= */
let landed=null,cleanup=null;
function applyTier(){
  const on=isI();
  document.body.classList.toggle("tier-i",on);
  if(!on)unguard();else sched(document.body);
  const pills=$("#top .pills");
  if(on&&pills&&!$(".is-badge",pills)){const b=document.createElement("span");b.className="pill is-badge";b.textContent="🪐 Interstellar+";pills.insertBefore(b,pills.firstChild)}
  if(!on&&pills){const b=$(".is-badge",pills);if(b)b.remove()}
  nav();
}
function nav(){
  const n=$("#nav");if(!n)return;
  if(!isI()){return}
  const mk=(sel,id,emoji,label,sec)=>{
    const b=$(`.nbtn[data-v="${sel}"]`,n);if(!b||b.dataset.is)return;
    b.dataset.is=id;b.innerHTML=`<span>${emoji}</span>${label}`;b.setAttribute("aria-label",label);
    b.onclick=()=>A().go("lessons",{i:sec});
  };
  mk("map","cosmos","🪐","Cosmos","cosmos");
  mk("nook","lab","🔬","Lab","lab");
  const root=$("#is-root"),sec=root&&root.dataset.sec;
  if(sec){
    $$(".nbtn",n).forEach(b=>b.classList.remove("on"));
    const on=$(`.nbtn[data-is="${sec==="lab"||sec==="labview"?"lab":"cosmos"}"]`,n);if(on)on.classList.add("on");
  }
}
/* ================= small helpers ================= */
const stop=()=>{if(cleanup){try{cleanup()}catch(e){}cleanup=null}};
function shell(sec,inner){
  stop();
  const v=$("#view");if(!v)return null;
  v.innerHTML=`<div class="is" id="is-root" data-sec="${sec}">${inner}</div>`;
  window.scrollTo(0,0);nav();
  return $("#is-root");
}
const go=(i,o)=>A().go("lessons",Object.assign({i},o||{}));
const planet=u=>`<img src="${IMG}is_planet${u.p}.webp" alt="" width="84" height="84" loading="lazy">`;
function award(n){
  if(!n)return;
  try{const d=A().D();d.stars=(d.stars||0)+n;A().save();A().chrome()}catch(e){}
}
/* ================= Cosmos (home) ================= */
function next(){
  const c=st().done;return lessons().find(l=>!c[l.id])||null;
}
function wonder(){
  const f=DATA().facts||[];if(!f.length)return "";
  const d=new Date(),k=d.getFullYear()*372+d.getMonth()*31+d.getDate();
  return f[k%f.length];
}
function tagline(done,total,name){
  if(!total)return "Welcome, "+name+".";
  if(!done)return "Your first mission is waiting, "+name+". Let's find out how the universe works.";
  if(done>=total)return "Every galaxy explored, "+name+". Revisit any lab, or try to beat your quiz scores.";
  if(done/total>.6)return "You are well into the journey, "+name+". The last galaxies are the most surprising.";
  return "Welcome back, "+name+". Pick up where you left off.";
}
function cosmos(){
  const p=prof(),D=DATA(),all=lessons(),done=all.filter(l=>st().done[l.id]).length,nx=next(),labs=Object.keys(st().labs).length,nl=Object.keys(LABS()).length;
  const stars=(()=>{try{const d=A().D();return (d.stars||0)-(d.spent||0)}catch(e){return 0}})();
  /* the Star Map: the six galaxies are planets on a winding orbit, and the trail quests are three constellations below them */
  const GTD=window.GT||{},regs=GTD.REGIONS||[],QS=GTD.QUESTS||[],dn=(()=>{try{return A().D().done||{}}catch(e){return{}}})();
  const ROW=176,TOP=100,XS=[26,70,32,72,28,68],n=D.units.length;
  const pos=D.units.map((u,i)=>({u,x:XS[i%XS.length],y:TOP+i*ROW}));
  const qTop=TOP+(n-1)*ROW+150,RH=222,H=qTop+regs.length*RH+24;
  const path=pos.map((q,i)=>i?`C ${pos[i-1].x} ${(pos[i-1].y+q.y)/2}, ${q.x} ${(pos[i-1].y+q.y)/2}, ${q.x} ${q.y}`:`M ${q.x} ${q.y}`).join(" ");
  const nu=nx?nx.unit.id:"";
  const planets=pos.map(({u,x,y})=>{const k=unitDone(u),t=u.lessons.length;return `<button type="button" class="is-pn ${k===t?"done":""} ${u.id===nu?"next":""}" data-u="${u.id}" style="left:${x}%;top:${y}px" aria-label="${esc(u.title)}, ${k} of ${t} lessons done">${planet(u)}<b>${esc(u.title)}</b><small>${k} of ${t} lessons</small><span class="is-bar"><i style="width:${Math.round(k/t*100)}%"></i></span></button>`}).join("");
  const cons=regs.map((r,ri)=>{
    const ids=r.quests||[],lit=ids.filter(id=>dn[id]&&dn[id].count).length,top=qTop+ri*RH;
    const stars_=ids.map((id,i)=>{const q=QS.find(x=>x.id===id);if(!q)return "";const m=Math.max(1,ids.length-1),x=11+i/m*78,y=top+76+Math.round(38*Math.sin(i*1.25+ri)),c=dn[id]&&dn[id].count;
      return `<button type="button" class="is-qs ${c?"lit":""}" data-q="${esc(id)}" style="left:${x}%;top:${y}px;--c:${q.color||"#8b7bff"}" aria-label="${esc(q.title)}${c?", done":""}"><span>${q.emoji}</span><small>${esc(q.title)}</small></button>`}).join("");
    const pts=ids.map((id,i)=>{const m=Math.max(1,ids.length-1);return [11+i/m*78,top+76+Math.round(38*Math.sin(i*1.25+ri))]});
    const line=pts.length>1?`<path d="M ${pts.map(q=>q.join(" ")).join(" L ")}" class="cl"/>`:"";
    return {head:`<div class="is-rg" style="top:${top+4}px">✦ ${esc(r.title||"Constellation")} <small>${lit} of ${ids.length} lit</small></div>`,stars:stars_,line};
  });
  shell("cosmos",`<section class="is-hero is-sm"><div class="is-hero-t"><small>Glimmer Trail</small><h2>Interstellar+</h2><p>${esc(tagline(done,all.length,p.name))}</p></div></section>
  <div class="is-stats"><div class="is-stat"><b>${done}/${all.length}</b><small>lessons</small></div><div class="is-stat"><b>${labs}/${nl}</b><small>labs tried</small></div><div class="is-stat"><b>${stars}</b><small>stars</small></div></div>
  ${nx?`<section class="card is-mission"><div class="t"><small>🚀 Next mission</small><br><b>${esc(nx.title)}</b><br><small>${esc(nx.unit.title)}</small></div><button type="button" class="big" id="is-go" style="margin:0;min-width:130px">${done?"Continue":"Start"}</button></section>`:""}
  <h3>Star map</h3>
  <div class="is-map" id="is-map" style="height:${H}px"><svg class="is-orbit" viewBox="0 0 100 ${H}" preserveAspectRatio="none" aria-hidden="true"><path d="${path}" class="o1"/><path d="${path}" class="o2"/>${cons.map(c=>c.line).join("")}</svg>${planets}${cons.map(c=>c.head+c.stars).join("")}</div>
  ${wonder()?`<section class="card"><small>✨ Today's wonder</small><p style="margin:.3em 0 0">${esc(wonder())}</p></section>`:""}
  <div class="is-nav"><button type="button" class="ghost" id="is-lab">🔬 Open the Lab</button><button type="button" class="ghost" id="is-nook">📚 Story Nook</button></div>`);
  const r=$("#is-root");
  $$(".is-pn",r).forEach(b=>b.onclick=()=>go("unit",{u:b.dataset.u}));
  $$(".is-qs",r).forEach(b=>b.onclick=()=>{const id=b.dataset.q;try{if(window.GTPet&&window.GTPet.goQuest)window.GTPet.goQuest(window.GT_API,id,()=>A().go("quest",id));else A().go("quest",id)}catch(e){A().go("quest",id)}});
  const g=$("#is-go",r);if(g)g.onclick=()=>go("lesson",{l:nx.id,fresh:1});
  $("#is-lab",r).onclick=()=>go("lab");$("#is-nook",r).onclick=()=>A().go("nook");
}
/* ================= a galaxy (unit) ================= */
function unit(id){
  const u=DATA().units.find(x=>x.id===id);if(!u)return cosmos();
  const c=st().done;
  shell("cosmos",`<button type="button" class="ghost is-back" id="is-b">← Cosmos</button><div class="is-uh">${planet(u)}<div><h2>${esc(u.title)}</h2><small>${esc(u.blurb)}</small></div></div>
  ${u.lessons.map((l,i)=>`<button type="button" class="is-les ${c[l.id]?"done":""}" data-l="${l.id}"><span class="n">${c[l.id]?"✓":i+1}</span><span class="t"><b>${esc(l.title)}</b><small>${esc(l.sub||"")}${c[l.id]?` · quiz ${c[l.id].score}/${c[l.id].of}`:""}</small></span><span aria-hidden="true">›</span></button>`).join("")}
  ${u.lab&&LABS()[u.lab]?`<h3>Hands-on</h3><button type="button" class="is-les" data-lab="${u.lab}"><span class="n">${LABS()[u.lab].icon}</span><span class="t"><b>${esc(LABS()[u.lab].title)}</b><small>${esc(LABS()[u.lab].blurb)}</small></span><span aria-hidden="true">›</span></button>`:""}`);
  const r=$("#is-root");
  $("#is-b",r).onclick=()=>go("cosmos");
  $$("[data-l]",r).forEach(b=>b.onclick=()=>go("lesson",{l:b.dataset.l,fresh:1}));
  $$("[data-lab]",r).forEach(b=>b.onclick=()=>go("labview",{lab:b.dataset.lab,from:"unit:"+u.id}));
}
/* ================= a lesson ================= */
let LS=null;
function lesson(id,o){
  const all=lessons(),L=all.find(x=>x.id===id);if(!L)return cosmos();
  if(!LS||LS.id!==id||(o&&o.fresh))LS={id,i:0,phase:"slides",q:0,score:0,picked:null};
  drawLesson(L);
}
function drawLesson(L){
  const u=L.unit,total=L.slides.length+L.quiz.length;
  const r=shell("cosmos",`<button type="button" class="ghost is-back" id="is-b">← ${esc(u.title)}</button><div class="is-uh" style="margin:0">${planet(u)}<div><small>${esc(u.title)}</small><h2 style="font-size:1.35rem">${esc(L.title)}</h2></div></div><div class="is-dots" aria-hidden="true">${Array.from({length:total},(_,k)=>{const pos=LS.phase==="slides"?LS.i:L.slides.length+LS.q;return `<i class="${k<pos?"on":k===pos?"cur":""}"></i>`}).join("")}</div><section class="card" id="is-body"></section>`);
  $("#is-b",r).onclick=()=>go("unit",{u:u.id});
  const body=$("#is-body",r);
  if(LS.phase==="slides"){
    const s=L.slides[LS.i],last=LS.i===L.slides.length-1;
    body.innerHTML=`<div class="is-slide"><h3>${esc(s.h||"")}</h3>${s.t.map(x=>`<p>${esc(x)}</p>`).join("")}${s.k?`<div class="is-key"><b>Key idea:</b> ${esc(s.k)}</div>`:""}</div>
    ${s.lab&&LABS()[s.lab]?`<div class="is-nav"><button type="button" class="ghost" id="is-openlab">${LABS()[s.lab].icon} Try it in the ${esc(LABS()[s.lab].title)}</button></div>`:""}
    <div class="is-nav">${LS.i?'<button type="button" class="ghost" id="is-prev">← Back</button>':""}<button type="button" class="big" id="is-next">${last?"Check what I learned":"Next"}</button></div>`;
    const pv=$("#is-prev",body);if(pv)pv.onclick=()=>{LS.i--;drawLesson(L)};
    $("#is-next",body).onclick=()=>{if(last){LS.phase="quiz";LS.q=0;LS.score=0;LS.picked=null}else LS.i++;drawLesson(L)};
    const ol=$("#is-openlab",body);if(ol)ol.onclick=()=>go("labview",{lab:s.lab,from:"lesson:"+L.id});
  }else if(LS.phase==="quiz"){
    const q=L.quiz[LS.q];
    body.innerHTML=`<div class="is-q"><small>Question ${LS.q+1} of ${L.quiz.length}</small><h3>${esc(q.q)}</h3>${q.o.map((t,k)=>`<button type="button" class="is-opt ${LS.picked!=null?(k===q.a?"good":k===LS.picked?"bad":""):""}" data-k="${k}" ${LS.picked!=null?"disabled":""}>${esc(t)}</button>`).join("")}${LS.picked!=null?`<div class="is-why" role="status"><b>${LS.picked===q.a?"Yes! ":"Not quite. "}</b>${esc(q.why)}</div><div class="is-nav"><button type="button" class="big" id="is-qn">${LS.q===L.quiz.length-1?"See my result":"Next question"}</button></div>`:""}</div>`;
    $$(".is-opt",body).forEach(b=>b.onclick=()=>{LS.picked=+b.dataset.k;if(LS.picked===q.a)LS.score++;drawLesson(L)});
    const qn=$("#is-qn",body);if(qn)qn.onclick=()=>{LS.picked=null;if(LS.q===L.quiz.length-1)finish(L);else{LS.q++;drawLesson(L)}};
  }else{
    const n=L.quiz.length,perfect=LS.score===n,next=lessons().find(x=>!st().done[x.id]&&x.id!==L.id);
    body.innerHTML=`<div class="is-slide center"><h3>${perfect?"🌟 Perfect!":LS.score>=Math.ceil(n/2)?"✅ Lesson complete":"📘 Lesson complete"}</h3><p>You got ${LS.score} of ${n} questions right.</p>${LS.earned?`<p>⭐ +${LS.earned} stars</p>`:""}<p class="muted">${esc(L.wrap||"")}</p></div><div class="is-nav"><button type="button" class="ghost" id="is-again">↻ Try the questions again</button>${next?`<button type="button" class="big" id="is-nl">Next: ${esc(next.title)}</button>`:`<button type="button" class="big" id="is-home">Back to Cosmos</button>`}</div>`;
    $("#is-again",body).onclick=()=>{LS={id:L.id,i:0,phase:"quiz",q:0,score:0,picked:null};drawLesson(L)};
    const nl=$("#is-nl",body);if(nl)nl.onclick=()=>go("lesson",{l:next.id,fresh:1});
    const hm=$("#is-home",body);if(hm)hm.onclick=()=>go("cosmos");
  }
}
function finish(L){
  const c=st(),prev=c.done[L.id],n=L.quiz.length;
  const was=unitDone(L.unit)===L.unit.lessons.length;
  let earned=0;
  if(!prev)earned=2+(LS.score===n?1:0);
  else if(prev.score<n&&LS.score===n)earned=1;
  c.done[L.id]={score:Math.max(prev?prev.score:0,LS.score),of:n,at:Date.now()};
  LS.phase="done";LS.earned=earned;award(earned);A().save();
  log("cosmos_lesson",L.title,{score:LS.score,of:n});
  if(!was&&unitDone(L.unit)===L.unit.lessons.length){try{A().confetti();A().toast("Galaxy explored: "+L.unit.title+" 🪐")}catch(e){}}
  drawLesson(L);
}
/* ================= labs ================= */
function labHub(){
  const L=LABS();
  shell("lab",`<section class="is-hero" style="min-height:120px"><div class="is-hero-t"><small>Interstellar+</small><h2 style="font-size:1.7rem">The Lab</h2><p>Hands-on experiments you can see, hear and play with. Nothing breaks. Try anything.</p></div></section>
  <div class="is-labs">${Object.keys(L).map(k=>`<button type="button" class="is-labtile" data-lab="${k}"><span>${L[k].icon}</span><b>${esc(L[k].title)}</b><small>${esc(L[k].blurb)}</small>${st().labs[k]?'<small style="color:#46e0d0 !important">✓ tried</small>':""}</button>`).join("")}</div>`);
  $$("#is-root [data-lab]").forEach(b=>b.onclick=()=>go("labview",{lab:b.dataset.lab,from:"lab"}));
}
function labView(id,from){
  const L=LABS()[id];if(!L)return labHub();
  const back=!from||from==="lab"?{t:"← Lab",f:()=>go("lab")}:from.indexOf("unit:")===0?{t:"← Back",f:()=>go("unit",{u:from.slice(5)})}:from.indexOf("lesson:")===0?{t:"← Back to the lesson",f:()=>go("lesson",{l:from.slice(7)})}:{t:"← Lab",f:()=>go("lab")};
  shell(from&&from!=="lab"?"cosmos":"lab",`<button type="button" class="ghost is-back" id="is-b">${esc(back.t)}</button><h2 style="margin:4px 0">${L.icon} ${esc(L.title)}</h2><p class="muted" style="margin:.2em 0 .6em">${esc(L.blurb)}</p><div class="is-lab" id="is-labbox"></div>`);
  $("#is-b").onclick=()=>{stop();back.f()};
  const c=st();if(!c.labs[id]){c.labs[id]=Date.now();A().save();log("cosmos_lab",L.title)}
  const api={A:A(),esc,reduced,log,sound:()=>{const au=window.GTAudio;return !!(au&&au.isOn&&au.isOn())}};
  try{cleanup=L.mount($("#is-labbox"),api)||null}catch(e){$("#is-labbox").innerHTML='<p class="muted">This lab could not start on this device.</p>'}
}
/* ================= the Lessons button hands our screens to us ================= */
function hook(){
  const G=window.GTLessons;
  if(G&&!G.__is){
    const orig=G.view;
    G.view=function(p){
      if(p&&p.i&&isI()){
        ({cosmos:()=>cosmos(),unit:()=>unit(p.u),lesson:()=>lesson(p.l,p),lab:()=>labHub(),labview:()=>labView(p.lab,p.from)}[p.i]||cosmos)();return;
      }
      return orig?orig.apply(this,arguments):undefined;
    };
    G.__is=1;return true;
  }
  return !!(G&&G.__is);
}
/* ================= Explorers choose it, grown-ups can switch it ================= */
function creation(){
  const b=$("#bds");if(!b||$("#is-pick",b))return;
  const e=$('.band[data-v="e"]',b);
  const t=document.createElement("button");t.type="button";t.id="is-pick";t.className="band";t.dataset.v="e";t.dataset.tier="i";
  t.innerHTML='<span>🪐</span>Interstellar+<small>ages 11 and up</small>';
  b.appendChild(t);
  t.onclick=ev=>{ev.stopPropagation();if(e)e.click();$$("#bds .band").forEach(x=>x.classList.remove("on"));t.classList.add("on");window.__isPick=true};
  if(e)e.addEventListener("click",()=>{window.__isPick=false},true);
  $$("#bds .band").forEach(x=>{if(x!==t)x.addEventListener("click",()=>{window.__isPick=false},true)});
}
document.addEventListener("click",ev=>{
  const g=ev.target.closest&&ev.target.closest("#go");
  if(!g||!window.__isPick)return;
  window.__isPick=false;
  const before=(A().S().profiles||[]).length;
  setTimeout(()=>{
    const S=A().S(),ps=S.profiles||[];
    if(ps.length>before){const p=ps[ps.length-1];p.tier="i";A().save();applyTier();landed=null;try{A().go("lessons",{i:"cosmos"})}catch(e){}}
  },0);
},true);
function grownups(){
  const v=$("#view"),gu=v&&$(".gu",v);if(!gu||$("#is-gu",gu))return;
  const hs=$$("h3",gu),anchor=hs.find(h=>/^Settings/.test(h.textContent));if(!anchor)return;
  const ps=A().S().profiles||[];
  anchor.insertAdjacentHTML("beforebegin",`<h3>🪐 Interstellar+</h3><div class="card" id="is-gu"><p class="muted" style="margin-top:0">An advanced mode for explorers aged 11 and up: a deep-space look and lessons on waves, resonance, electricity, light and the body's signals. It is a setting, not an account, and nothing leaves this device. Turn it on or off for each explorer.</p>${ps.map(p=>`<div class="switch" style="margin:6px 0"><span>${esc(p.avatar)} ${esc(p.name)}</span><button type="button" data-ip="${esc(p.id)}" class="${p.tier==="i"?"on":""}">${p.tier==="i"?"On":"Off"}</button></div>`).join("")}</div>`);
  $$("[data-ip]",gu).forEach(b=>b.onclick=()=>{
    const p=ps.find(x=>x.id===b.dataset.ip);if(!p)return;
    if(p.tier==="i")delete p.tier;else p.tier="i";
    A().save();b.textContent=p.tier==="i"?"On":"Off";b.classList.toggle("on",p.tier==="i");
    try{A().chrome()}catch(e){}applyTier();
  });
}
/* ================= start ================= */
function tick(){
  hook();creation();grownups();
  if(isI()&&document.body.classList.contains("view-map")){
    const p=prof();
    if(!window.__isTrail){landed=p.id;try{A().go("lessons",{i:"cosmos"})}catch(e){}}
  }
  if(!$("#is-root")&&cleanup)stop();
}
/* Safety net: anything that ends up with light text on a light background (Glim's cards, pop-ups, older screens) gets dark text, so nothing is pale on white */
const lumOf=m=>(0.2126*m[0]+0.7152*m[1]+0.0722*m[2])/255;
function effBg(el){
  for(let e=el,n=0;e&&n<12;e=e.parentElement,n++){
    const m=getComputedStyle(e).backgroundColor.match(/[\d.]+/g);
    if(m&&(m.length<4||+m[3]>.55))return lumOf(m);
  }
  return 0;
}
function guard(root){
  if(!isI()||!root||root.nodeType!==1)return;
  const list=[root].concat($$("*",root)).slice(0,600);
  for(const el of list){
    if(/^(SVG|CANVAS|IMG|SCRIPT|STYLE|PATH|G|CIRCLE|RECT)$/i.test(el.tagName)||el.closest("svg,#gd-ring"))continue;
    if(el.tagName!=="INPUT"&&el.tagName!=="SELECT"&&![...el.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))continue;
    const cs=getComputedStyle(el);
    if(/gradient/.test(cs.backgroundImage))continue;
    const cm=cs.color.match(/[\d.]+/g);if(!cm||(cm.length>3&&+cm[3]<.3))continue;
    if(lumOf(cm)<.55)continue;
    if(effBg(el)>.62){el.style.setProperty("color","#1c2340","important");el.dataset.isg="1"}
  }
}
function unguard(){$$("[data-isg]").forEach(e=>{e.style.removeProperty("color");delete e.dataset.isg})}
let gq=new Set(),gt=0;
function sched(n){if(!n||n.nodeType!==1||gq.size>60)return;gq.add(n);if(gt)return;gt=setTimeout(()=>{gt=0;const q=[...gq];gq.clear();q.forEach(x=>{if(x.isConnected)guard(x)})},120)}
function start(){
  css();
  new MutationObserver(ms=>{if(!isI())return;ms.forEach(m=>m.addedNodes.forEach(sched))}).observe(document.body,{childList:true,subtree:true});
  const v=$("#view"),t=$("#top"),n=$("#nav");
  if(v)new MutationObserver(tick).observe(v,{childList:true,subtree:true});
  if(t)new MutationObserver(applyTier).observe(t,{childList:true});
  if(n)new MutationObserver(nav).observe(n,{childList:true});
  applyTier();tick();
  let k=0;const iv=setInterval(()=>{tick();if(hook()||++k>60)clearInterval(iv)},300);
}
window.GTCosmos={isI,cosmos,unit,lesson,labHub,labView,apply:applyTier,_lessons:lessons};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
