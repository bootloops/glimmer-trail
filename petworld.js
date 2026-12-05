/* Glimmer Trail: Pet World. Illustrated pet-house backdrops and the pet that walks the map trail.
   Loaded after pet.js. Uses window.GT_API and window.GTPet. Nothing leaves the device. */
(function(){
"use strict";
const A=()=>window.GT_API,G=()=>window.GTPet;

/* ---------- backdrops (inline SVG, drawn here, no images to download) ---------- */
const WALLC={wall_sky:"#bfe6ff",wall_sun:"#ffe9a8",wall_pink:"#ffd1e6",wall_meadow:"#c9efc0",wall_night:"#2b2559"};
const FLOORC={floor_wood:"#c8956a",floor_grass:"#7ccf6a",floor_rug:"#e8798a",floor_cloud:"#f4f8ff"};
const grad=(id,stops)=>`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map(([o,c])=>`<stop offset="${o}" stop-color="${c}"/>`).join("")}</linearGradient>`;
const dots=(list,fill,r)=>list.map(([x,y,rr])=>`<circle cx="${x}" cy="${y}" r="${rr||r}" fill="${fill}"/>`).join("");
const SC={
 scene_cozy:(w,f)=>`<defs>${grad("gSky",[[0,"#9fdcff"],[1,"#e8f8ff"]])}</defs><rect width="400" height="300" fill="${w}"/><rect y="148" width="400" height="10" fill="#fff" opacity=".35"/><rect y="158" width="400" height="46" fill="#000" opacity=".05"/><rect y="204" width="400" height="96" fill="${f}"/><path d="M0 236H400M0 268H400M90 204V236M250 204V236M40 236V268M180 236V268M320 236V268M120 268V300M280 268V300" stroke="#000" stroke-opacity=".12" stroke-width="2" fill="none"/><rect y="200" width="400" height="6" fill="#000" opacity=".15"/><g transform="translate(30 30)"><rect width="104" height="92" rx="10" fill="#9a7550"/><rect x="7" y="7" width="90" height="78" rx="6" fill="url(#gSky)"/><circle cx="68" cy="28" r="11" fill="#ffe27a"/><ellipse cx="36" cy="46" rx="18" ry="8" fill="#fff"/><ellipse cx="46" cy="42" rx="12" ry="8" fill="#fff"/><rect x="50" y="7" width="4" height="78" fill="#9a7550"/><rect x="7" y="44" width="90" height="4" fill="#9a7550"/><path d="M-6 -4Q18 40 -6 96L10 96Q24 44 10 -4Z" fill="#f9a8d4"/><path d="M110 -4Q86 40 110 96L94 96Q80 44 94 -4Z" fill="#f9a8d4"/></g><g transform="translate(272 76)"><rect width="100" height="8" rx="3" fill="#9a7550"/><rect x="8" y="-30" width="12" height="30" fill="#ef4444"/><rect x="22" y="-36" width="10" height="36" fill="#3b82f6"/><rect x="34" y="-26" width="14" height="26" fill="#22c55e"/><rect x="50" y="-32" width="10" height="32" fill="#facc15"/><circle cx="82" cy="-12" r="12" fill="#a855f7" opacity=".85"/></g>`,
 scene_meadow:()=>`<defs>${grad("gM",[[0,"#8fd3ff"],[1,"#eaf9ff"]])}</defs><rect width="400" height="300" fill="url(#gM)"/><circle cx="330" cy="52" r="26" fill="#ffe27a"/><ellipse cx="90" cy="60" rx="38" ry="13" fill="#fff"/><ellipse cx="116" cy="52" rx="26" ry="12" fill="#fff"/><ellipse cx="230" cy="90" rx="30" ry="10" fill="#fff"/><path d="M0 170Q90 110 200 165T400 150V215H0Z" fill="#8bd88a"/><path d="M0 192Q120 142 260 192T400 182V235H0Z" fill="#6cc46a"/><rect y="206" width="400" height="94" fill="#5eb85c"/><path d="M0 182H400M0 196H400" stroke="#c89b5f" stroke-width="4"/><path d="M20 174V206M80 174V206M140 174V206M200 174V206M260 174V206M320 174V206M380 174V206" stroke="#c89b5f" stroke-width="7" stroke-linecap="round"/>${dots([[40,250],[110,270],[190,246],[260,276],[330,252],[370,284],[70,288]],"#f9a8d4",6)}${dots([[40,250],[110,270],[190,246],[260,276],[330,252],[370,284],[70,288]],"#ffd54a",2.5)}`,
 scene_beach:()=>`<defs>${grad("gB",[[0,"#8fd3ff"],[1,"#d9f3ff"]])}</defs><rect width="400" height="300" fill="url(#gB)"/><circle cx="320" cy="56" r="28" fill="#ffe27a"/><rect y="140" width="400" height="66" fill="#3fb8e0"/><path d="M0 160Q25 150 50 160T100 160T150 160T200 160T250 160T300 160T350 160T400 160M0 182Q25 172 50 182T100 182T150 182T200 182T250 182T300 182T350 182T400 182" stroke="#fff" stroke-width="3" fill="none" opacity=".7"/><path d="M290 150L290 120L318 150Z" fill="#fff"/><path d="M284 152H324L316 160H292Z" fill="#c2410c"/><path d="M0 204Q200 188 400 204V300H0Z" fill="#f5deb3"/><path d="M0 230Q200 214 400 230" stroke="#e7c98f" stroke-width="3" fill="none"/><path d="M62 214Q74 150 52 96" stroke="#8b5a2b" stroke-width="10" fill="none" stroke-linecap="round"/><g fill="#2f9e44"><ellipse cx="28" cy="98" rx="30" ry="9" transform="rotate(-22 28 98)"/><ellipse cx="78" cy="94" rx="30" ry="9" transform="rotate(22 78 94)"/><ellipse cx="52" cy="80" rx="26" ry="8" transform="rotate(-85 52 80)"/><ellipse cx="38" cy="112" rx="24" ry="8" transform="rotate(35 38 112)"/></g><ellipse cx="300" cy="262" rx="12" ry="8" fill="#f9a8d4"/><ellipse cx="344" cy="278" rx="9" ry="6" fill="#fda4af"/>`,
 scene_space:()=>`<defs>${grad("gS",[[0,"#0b0a2a"],[1,"#2b2559"]])}</defs><rect width="400" height="300" fill="url(#gS)"/>${dots([[30,30],[80,74],[140,24],[200,64],[260,30],[336,92],[374,40],[112,124],[292,132],[50,146],[222,112],[352,150],[170,150]],"#fff",1.8)}<circle cx="322" cy="70" r="30" fill="#f9a8d4"/><ellipse cx="322" cy="70" rx="48" ry="9" fill="none" stroke="#fff" stroke-width="3" transform="rotate(-18 322 70)"/><circle cx="72" cy="62" r="15" fill="#e5e7eb"/><circle cx="68" cy="58" r="3" fill="#cbd5e1"/><ellipse cx="200" cy="340" rx="320" ry="140" fill="#9ca3af"/><ellipse cx="90" cy="236" rx="22" ry="7" fill="#6b7280"/><ellipse cx="300" cy="256" rx="28" ry="8" fill="#6b7280"/><ellipse cx="190" cy="280" rx="18" ry="5" fill="#6b7280"/>`,
 scene_treehouse:()=>`<defs>${grad("gT",[[0,"#9fdcff"],[1,"#e8f8ff"]])}</defs><rect width="400" height="300" fill="#e0b987"/><path d="M40 0V204M80 0V204M120 0V204M160 0V204M200 0V204M240 0V204M280 0V204M320 0V204M360 0V204" stroke="#000" stroke-opacity=".1" stroke-width="3"/><circle cx="116" cy="92" r="46" fill="url(#gT)"/><circle cx="116" cy="92" r="46" fill="none" stroke="#8b5a2b" stroke-width="9"/><path d="M116 46V138M70 92H162" stroke="#8b5a2b" stroke-width="5"/><rect y="204" width="400" height="96" fill="#a8743f"/><path d="M0 236H400M0 268H400M100 204V236M260 204V236M50 236V268M190 236V268M330 236V268" stroke="#000" stroke-opacity=".15" stroke-width="2" fill="none"/><rect y="200" width="400" height="6" fill="#000" opacity=".18"/><path d="M290 0V44" stroke="#6b4423" stroke-width="3"/><circle cx="290" cy="56" r="14" fill="#ffd54a"/><circle cx="290" cy="56" r="22" fill="#ffd54a" opacity=".25"/>${dots([[370,30,34],[340,70,28],[390,90,24],[20,20,26],[44,50,22]],"#4ade80")}${dots([[370,30,18],[340,70,14]],"#22c55e")}`,
 scene_sea:()=>`<defs>${grad("gU",[[0,"#7fd8f5"],[1,"#2a7fbf"]])}</defs><rect width="400" height="300" fill="url(#gU)"/><path d="M60 0L120 0L200 210L90 210Z M220 0L260 0L340 210L270 210Z" fill="#fff" opacity=".1"/><path d="M0 238Q100 220 200 236T400 232V300H0Z" fill="#f2d49b"/><path d="M40 240Q30 200 46 170M60 240Q70 196 56 160M330 238Q318 196 336 160" stroke="#22c55e" stroke-width="8" fill="none" stroke-linecap="round"/><g fill="none" stroke="#fff" stroke-width="2" opacity=".8"><circle cx="150" cy="150" r="8"/><circle cx="168" cy="118" r="5"/><circle cx="140" cy="86" r="10"/><circle cx="290" cy="110" r="7"/><circle cx="310" cy="70" r="4"/></g><g><ellipse cx="260" cy="170" rx="22" ry="12" fill="#fb923c"/><path d="M280 170L300 156V184Z" fill="#fb923c"/><circle cx="248" cy="166" r="2.5" fill="#fff"/></g><g><ellipse cx="90" cy="110" rx="16" ry="9" fill="#f9a8d4"/><path d="M104 110L118 100V120Z" fill="#f9a8d4"/><circle cx="82" cy="107" r="2" fill="#fff"/></g>`
};
const SCENE_IDS=Object.keys(SC);
function scene(id,wall,floor){
  const f=SC[id]||SC.scene_cozy;
  return `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${f(WALLC[wall]||"#bfe6ff",FLOORC[floor]||"#c8956a")}</svg>`;
}
window.GTPetArt={scene,SCENE_IDS};

/* ---------- pet on the map ---------- */
let token=0;
const reduced=()=>document.body.classList.contains("reduce")||(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches);
function camera(el,smooth){
  const nav=document.getElementById("nav"),navH=nav&&getComputedStyle(nav).display!=="none"?nav.offsetHeight:0;
  const r=el.getBoundingClientRect(),mid=(window.innerHeight-navH)/2;
  const top=Math.max(0,window.scrollY+r.top+r.height/2-mid);
  window.scrollTo({top,behavior:smooth&&!reduced()?"smooth":"auto"});
}
function mapPet(a,instant){
  const g=G();if(!g||!g.P)return;
  const islands=[...document.querySelectorAll("#view .island")];if(!islands.length)return;
  const p=g.P(),prof=a.prof();if(!prof)return;
  const ids=islands.map(i=>i.dataset.q);
  const to=ids.includes(p.dest)?p.dest:ids.includes(p.at)?p.at:ids[0];
  const from=ids.includes(p.at)?p.at:to;
  document.querySelectorAll(".map-pet").forEach(e=>e.remove());
  const tIsl=islands[ids.indexOf(to)],fIsl=islands[ids.indexOf(from)];
  const trail=tIsl.closest(".trail"),fTrail=fIsl.closest(".trail");if(!trail)return;
  const name=a.esc(prof.name);
  const worn=k=>p.worn&&p.worn[k]&&g.BY&&g.BY[p.worn[k]]?g.BY[p.worn[k]].e:"";
  const needs=[["tum","🍎"],["fun","🎾"],["cln","🫧"],["rst","💤"]].filter(x=>g.level&&g.level(p,x[0])<60).sort((x,y)=>g.level(p,x[0])-g.level(p,y[0]));
  const el=document.createElement("div");
  el.className="map-pet";el.setAttribute("role","button");el.tabIndex=0;el.setAttribute("aria-label","Your pet "+prof.name+". Tap to say hi");
  el.innerHTML=`<span class="mp-in"><span class="ph-body">${prof.avatar}</span><span class="ph-hat">${worn("head")}</span><span class="ph-face">${worn("face")}</span>${needs.length?`<span class="mp-need" aria-hidden="true">${needs[0][1]}</span>`:""}</span>`;
  const pos=(isl,tr)=>{
    const t=tr.getBoundingClientRect(),d=isl.querySelector(".disc").getBoundingClientRect();
    const cx=d.left-t.left+d.width/2,cy=d.top-t.top+d.height/2,side=cx<t.width/2?1:-1;
    return {cx,cy,ox:side*72,oy:26,w:t.width};
  };
  const put=(x,y)=>{el.style.left=x+"px";el.style.top=y+"px"};
  const rest=pos(tIsl,trail);
  const tok=++token;
  let free=false;
  const stop=()=>{free=true};
  const finish=()=>{
    el.classList.remove("walking");put(rest.cx+rest.ox,rest.cy+rest.oy);
    ["wheel","touchstart","keydown"].forEach(ev=>window.removeEventListener(ev,stop));
    if(p.at!==to){p.at=to;a.save()}
  };
  const hello=()=>{
    const old=el.querySelector(".mp-say");if(old){old.remove();return}
    const b=document.createElement("div");b.className="mp-say";
    const x=parseFloat(el.style.left)||0,w=el.parentNode?el.parentNode.getBoundingClientRect().width:rest.w;
    if(x>w*.62)b.classList.add("r");else if(x<w*.38)b.classList.add("l");
    b.innerHTML=`<span>${g.needMsg?g.needMsg(p,name):"Hi "+name+"! 💛"}</span><button class="ghost" type="button">🏠 Pet House</button>`;
    b.querySelector("button").onclick=ev=>{ev.stopPropagation();a.go("pet")};
    el.appendChild(b);el.classList.add("hop");a.later(()=>el.classList.remove("hop"),900);a.later(()=>b.remove(),6000);
    a.tone(520,.25,.08);
  };
  el.onclick=ev=>{if(ev.target.closest&&ev.target.closest(".mp-say"))return;hello()};
  el.onkeydown=ev=>{if(ev.key==="Enter"||ev.key===" "){ev.preventDefault();hello()}};
  if(instant){trail.appendChild(el);finish();return}

  /* Start where the pet last rested, then glide the view to it, then walk. */
  const sameTrail=fTrail===trail;
  const startTrail=sameTrail?trail:fTrail,start=pos(fIsl,startTrail);
  startTrail.appendChild(el);put(start.cx+start.ox,start.cy+start.oy);
  const calm=reduced(),wait=calm?0:700;
  const walk=()=>{
    if(tok!==token||!el.isConnected)return;
    if(from===to){finish();return}
    const path=trail.querySelector("svg.path path");
    let pts=[{x:start.cx,y:start.cy},{x:rest.cx,y:rest.cy}];
    if(path&&path.getTotalLength){const L=path.getTotalLength();if(L>0){pts=[];for(let i=0;i<=240;i++)pts.push(path.getPointAtLength(L*i/240))}}
    const near=(cx,cy)=>{let b=0,bd=1e12;pts.forEach((q,i)=>{const dd=(q.x-cx)**2+(q.y-cy)**2;if(dd<bd){bd=dd;b=i}});return b};
    const N=pts.length-1,i0=pts.length>2?near(start.cx,start.cy):0,i1=pts.length>2?near(rest.cx,rest.cy):N;
    const dur=Math.min(3200,900+Math.abs(i1-i0)*8);let t0=null;
    el.classList.add("walking");
    ["wheel","touchstart","keydown"].forEach(ev=>window.addEventListener(ev,stop,{passive:true}));
    const nav=document.getElementById("nav"),navH=nav&&getComputedStyle(nav).display!=="none"?nav.offsetHeight:0;
    const step=ts=>{
      if(tok!==token||!el.isConnected){["wheel","touchstart","keydown"].forEach(ev=>window.removeEventListener(ev,stop));return}
      if(t0===null)t0=ts;
      const u=Math.min(1,(ts-t0)/dur),e=u*u*(3-2*u),k=Math.max(0,Math.min(N,i0+(i1-i0)*e)),lo=Math.floor(k),hi=Math.min(N,lo+1),fr=k-lo;
      const x=pts[lo].x+(pts[hi].x-pts[lo].x)*fr,y=pts[lo].y+(pts[hi].y-pts[lo].y)*fr;
      put(x+start.ox+(rest.ox-start.ox)*e,y+start.oy+(rest.oy-start.oy)*e);
      if(!free){const r=el.getBoundingClientRect(),diff=r.top+r.height/2-(window.innerHeight-navH)/2;if(Math.abs(diff)>70)window.scrollBy(0,diff*.12)}
      if(u<1)requestAnimationFrame(step);else finish();
    };
    requestAnimationFrame(step);
  };
  a.later(()=>{
    if(tok!==token||!el.isConnected)return;
    camera(el,true);
    if(from===to){finish();return}
    if(!sameTrail){
      a.later(()=>{trail.appendChild(el);put(rest.cx+rest.ox,rest.cy+rest.oy);el.classList.add("hop");a.later(()=>el.classList.remove("hop"),900);camera(el,true);finish()},calm?0:900);
      return;
    }
    a.later(walk,calm?0:900);
  },wait);
}
function visit(id){try{const p=G().P();p.dest=id;A().save()}catch(e){}}
let going=false;
function goQuest(a,id,done){
  if(going)return;
  const g=G(),el=document.querySelector("#view .map-pet"),isl=document.querySelector('#view .island[data-q="'+id+'"]');
  visit(id);
  const arrive=()=>{try{const p=g.P();p.at=id;a.save()}catch(e){}};
  if(!g||!g.P||!el||!isl||reduced()){arrive();return done()}
  const trail=isl.closest(".trail");
  if(!trail||el.parentNode!==trail){arrive();return done()}
  going=true;const tok=++token,p=g.P();
  const t=trail.getBoundingClientRect();
  const center=i=>{const d=i.querySelector(".disc").getBoundingClientRect();return {cx:d.left-t.left+d.width/2,cy:d.top-t.top+d.height/2}};
  const to=center(isl),side=to.cx<t.width/2?1:-1,tx=to.cx+side*72,ty=to.cy+26;
  const fromIsl=document.querySelector('#view .island[data-q="'+p.at+'"]')||isl,fr=center(fromIsl);
  const sx=parseFloat(el.style.left),sy=parseFloat(el.style.top);
  const so={x:isFinite(sx)?sx-fr.cx:side*72,y:isFinite(sy)?sy-fr.cy:26};
  const put=(x,y)=>{el.style.left=x+"px";el.style.top=y+"px"};
  const end=()=>{
    el.classList.remove("walking");put(tx,ty);arrive();el.classList.add("hop");
    setTimeout(()=>{if(tok!==token||!el.isConnected){going=false;return}going=false;el.classList.remove("hop");done()},320);
  };
  if(fromIsl===isl){end();return}
  const path=trail.querySelector("svg.path path");
  let pts=[{x:fr.cx,y:fr.cy},{x:to.cx,y:to.cy}];
  if(path&&path.getTotalLength){const L=path.getTotalLength();if(L>0){pts=[];for(let i=0;i<=240;i++)pts.push(path.getPointAtLength(L*i/240))}}
  const near=(cx,cy)=>{let b=0,bd=1e12;pts.forEach((q,i)=>{const dd=(q.x-cx)**2+(q.y-cy)**2;if(dd<bd){bd=dd;b=i}});return b};
  const N=pts.length-1,i0=pts.length>2?near(fr.cx,fr.cy):0,i1=pts.length>2?near(to.cx,to.cy):N;
  const dur=Math.min(1800,600+Math.abs(i1-i0)*6);let t0=null;
  el.classList.add("walking");
  const nav=document.getElementById("nav"),navH=nav&&getComputedStyle(nav).display!=="none"?nav.offsetHeight:0;
  const step=ts=>{
    if(tok!==token||!el.isConnected){going=false;return}
    if(t0===null)t0=ts;
    const u=Math.min(1,(ts-t0)/dur),e=u*u*(3-2*u),k=Math.max(0,Math.min(N,i0+(i1-i0)*e)),lo=Math.floor(k),hi=Math.min(N,lo+1),f=k-lo;
    const x=pts[lo].x+(pts[hi].x-pts[lo].x)*f,y=pts[lo].y+(pts[hi].y-pts[lo].y)*f;
    put(x+so.x+(side*72-so.x)*e,y+so.y+(26-so.y)*e);
    const r=el.getBoundingClientRect(),diff=r.top+r.height/2-(window.innerHeight-navH)/2;
    if(Math.abs(diff)>70)window.scrollBy(0,diff*.15);
    if(u<1)requestAnimationFrame(step);else end();
  };
  requestAnimationFrame(step);
}
let rz=0;
window.addEventListener("resize",()=>{clearTimeout(rz);rz=setTimeout(()=>{if(document.querySelector(".map-pet")&&A())mapPet(A(),true)},150)});
if(window.GTPet){window.GTPet.mapPet=mapPet;window.GTPet.visit=visit;window.GTPet.goQuest=goQuest}
else window.GTPet={mapPet,visit,goQuest};
})();
