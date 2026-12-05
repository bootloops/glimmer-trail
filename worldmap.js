/* Glimmer Trail: World Map. The quest lanterns sit at fixed spots on the map picture, and the picture
   scrolls with them. Grown-ups can drag each lantern into place and copy the layout into mapdata.js.
   Loaded after rewards.js. Uses window.GT_API, window.GTPet (pet walk) and window.GT_MAP (saved layout). */
(function(){
"use strict";
const A=()=>window.GT_API;
const KN="glimmerTrail.mapnodes",KR="glimmerTrail.mapratio";
const lsGet=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const lsSet=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const reduced=()=>document.body.classList.contains("reduce")||(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches);
let ratio=+lsGet(KR,2/3)||2/3,editing=false,pending=null,nodes={},order=[];

/* learn the picture's shape so lanterns keep their places at any screen size */
const pre=new Image();
pre.onload=()=>{
  if(!pre.naturalWidth||!pre.naturalHeight)return;
  const r=pre.naturalWidth/pre.naturalHeight;
  if(Math.abs(r-ratio)<.001)return;
  ratio=r;lsSet(KR,r);
  const w=document.querySelector(".world");
  if(w){w.style.setProperty("--wr",String(r));requestAnimationFrame(()=>{draw();petAgain()})}
};
pre.src="map_bg.png";
function petAgain(){if(window.GTPet&&window.GTPet.mapPet&&document.querySelector(".map-pet")&&A())window.GTPet.mapPet(A(),true)}

/* where each lantern sits, as percentages of the picture: device edits > mapdata.js > gentle default curve */
function defaults(ids){
  /* three lanterns per row, snaking down the picture so nothing overlaps on a phone */
  const cols=[22,50,78],o={},rows=Math.max(1,Math.ceil(ids.length/3));
  ids.forEach((id,i)=>{
    const r=Math.floor(i/3),c=i%3,x=cols[r%2?2-c:c];
    o[id]=[x,Math.round(10+(rows>1?r*(80/(rows-1)):40))];
  });
  return o;
}
function load(ids){
  const def=defaults(ids),file=(window.GT_MAP&&window.GT_MAP.nodes)||{},dev=lsGet(KN,{}),out={};
  ids.forEach(id=>{
    const c=[dev[id],file[id],def[id]].find(p=>Array.isArray(p)&&p.length===2&&isFinite(p[0])&&isFinite(p[1]));
    out[id]=[clamp(+c[0],1,99),clamp(+c[1],1,99)];
  });
  return out;
}
function fireflies(){
  let h="";
  for(let i=0;i<16;i++){
    const r=n=>(Math.random()*n).toFixed(1);
    h+=`<i style="--x:${r(96)}%;--y:${r(96)}%;--t:${(7+Math.random()*7).toFixed(1)}s;--d:-${r(8)}s;--dx:${(Math.random()*60-30).toFixed(0)}px;--dy:${(-10-Math.random()*40).toFixed(0)}px"></i>`;
  }
  return h;
}
function place(){
  const w=document.querySelector(".world");if(!w)return;
  w.querySelectorAll(".island").forEach(b=>{const p=nodes[b.dataset.q];if(p){b.style.left=p[0]+"%";b.style.top=p[1]+"%"}});
  w.querySelectorAll(".w-region").forEach(l=>{const p=nodes[l.dataset.first];if(p){l.style.left=p[0]+"%";l.style.top=`calc(${p[1]}% - var(--dr,36px) - 34px)`}});
}
function draw(){
  const w=document.querySelector(".world");if(!w)return;
  const s=w.querySelector("svg.path"),W=w.clientWidth,H=w.clientHeight;if(!s||!W||!H)return;
  s.setAttribute("viewBox",`0 0 ${W} ${H}`);
  const P=order.map(id=>nodes[id]).filter(Boolean).map(([x,y])=>[x/100*W,y/100*H]);
  if(P.length<2){s.innerHTML="";return}
  let d=`M${P[0][0].toFixed(1)},${P[0][1].toFixed(1)}`;
  for(let i=0;i<P.length-1;i++){
    const p0=P[i-1]||P[i],p1=P[i],p2=P[i+1],p3=P[i+2]||p2;
    const c1=[p1[0]+(p2[0]-p0[0])/6,p1[1]+(p2[1]-p0[1])/6],c2=[p2[0]-(p3[0]-p1[0])/6,p2[1]-(p3[1]-p1[1])/6];
    d+=` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
  }
  s.innerHTML=`<path d="${d}" fill="none" stroke="rgba(120,90,40,.28)" stroke-width="11" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#fffaf0" stroke-width="7" stroke-linecap="round" stroke-dasharray="1 15"/>`;
}
let bound=false;
function build(){
  const v=document.getElementById("view"),a=A();if(!v||!a)return;
  const regs=[...v.querySelectorAll(".region")];if(!regs.length||v.querySelector(".world"))return;
  const ed=editing;editing=false;
  const info=regs.map(r=>{
    const t=r.querySelector(".trail"),h=r.querySelector(".rhead")||document.createElement("div");
    return {id:t?t.dataset.r:"",color:r.style.getPropertyValue("--rc").trim(),emoji:(h.querySelector(".re")||{}).textContent||"",title:(h.querySelector("b")||{}).textContent||"",count:(h.querySelector("i")||{}).textContent||"",ids:[...r.querySelectorAll(".island")].map(b=>b.dataset.q)};
  });
  order=info.reduce((o,r)=>o.concat(r.ids),[]);
  nodes=load(order);
  const world=document.createElement("section");
  world.className="trail world";world.dataset.r="world";world.setAttribute("aria-label","Quest map");
  world.style.setProperty("--wr",String(ratio));
  world.innerHTML=`<div class="w-art" aria-hidden="true"><img src="map_bg.png" alt="" decoding="async"></div><svg class="path" aria-hidden="true"></svg><div class="w-fx" aria-hidden="true">${fireflies()}</div>`;
  const img=world.querySelector("img");img.onerror=()=>img.remove();
  regs.forEach(r=>r.querySelectorAll(".island").forEach(b=>{b.style.setProperty("--i",String(order.indexOf(b.dataset.q)));world.appendChild(b)}));
  info.forEach(r=>{
    if(!r.ids.length)return;
    const l=document.createElement("div");l.className="w-region";l.dataset.r=r.id;l.dataset.first=r.ids[0];l.style.setProperty("--rc",r.color);
    l.innerHTML=`${r.emoji} ${r.title} <i>${r.count}</i>`;world.appendChild(l);
  });
  const nav=document.createElement("div");nav.className="w-nav";
  nav.innerHTML=info.map(r=>`<button type="button" data-go="${r.id}" style="--rc:${r.color}">${r.emoji} ${r.title}</button>`).join("")+`<button type="button" data-go="pet">🐾 My pet</button>`;
  regs[0].before(nav);regs[0].before(world);regs.forEach(r=>r.remove());
  nav.querySelectorAll("button").forEach(b=>b.onclick=()=>{
    const k=b.dataset.go,t=k==="pet"?document.querySelector(".map-pet"):world.querySelector(`.w-region[data-r="${k}"]`);
    if(t)t.scrollIntoView({behavior:reduced()?"auto":"smooth",block:"center"});else a.toast("Your pet is on the way!");
  });
  place();draw();
  if(!bound){bound=true;window.addEventListener("resize",()=>{draw()})}
  if(pending){const b=world.querySelector(`.island[data-q="${pending}"]`);if(b)b.classList.add("pop");pending=null}
  if(ed)enableEdit(world);
}

/* ----- grown-up layout editor ----- */
function layoutText(){return "window.GT_MAP="+JSON.stringify({nodes},null,1)+";\n"}
function enableEdit(world){
  const a=A();world.classList.add("editing");
  const bar=document.createElement("div");bar.className="w-edit";
  bar.innerHTML=`<b>Drag each lantern to its spot</b><div class="row"><button class="ghost" data-a="copy" type="button">📋 Copy layout</button><button class="ghost" data-a="reset" type="button">↺ Reset</button><button class="big teal" data-a="done" type="button">Done</button></div><textarea readonly hidden aria-label="Layout text" rows="5"></textarea>`;
  world.after(bar);
  const ta=bar.querySelector("textarea");
  bar.querySelector('[data-a="copy"]').onclick=()=>{
    const t=layoutText();
    const show=()=>{ta.hidden=false;ta.value=t;ta.focus();ta.select()};
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(()=>a.toast("Layout copied. Paste it into mapdata.js"),show);else show();
  };
  bar.querySelector('[data-a="reset"]').onclick=()=>{try{localStorage.removeItem(KN)}catch(e){}nodes=load(order);place();draw();a.toast("Back to the saved layout")};
  bar.querySelector('[data-a="done"]').onclick=()=>{a.go("map")};
  world.querySelectorAll(".island").forEach(b=>{
    b.onclick=e=>e.preventDefault();
    let ox=0,oy=0,on=false;
    b.addEventListener("pointerdown",ev=>{
      ev.preventDefault();on=true;try{b.setPointerCapture(ev.pointerId)}catch(e){}
      const d=b.querySelector(".disc").getBoundingClientRect();ox=ev.clientX-(d.left+d.width/2);oy=ev.clientY-(d.top+d.height/2);
    });
    b.addEventListener("pointermove",ev=>{
      if(!on)return;const r=world.getBoundingClientRect();
      nodes[b.dataset.q]=[+clamp((ev.clientX-ox-r.left)/r.width*100,1,99).toFixed(1),+clamp((ev.clientY-oy-r.top)/r.height*100,1,99).toFixed(1)];
      place();draw();
    });
    const up=()=>{if(on){on=false;lsSet(KN,nodes)}};
    b.addEventListener("pointerup",up);b.addEventListener("pointercancel",up);
  });
}

/* ----- Grown-ups card ----- */
function injectGU(){
  const v=document.getElementById("view"),a=A();
  const gu=v&&v.querySelector(".gu");if(!gu||!a||gu.querySelector("#wm-sec"))return;
  const hs=[...gu.querySelectorAll("h3")];
  const anchor=hs.find(h=>/Pet Store Workshop/.test(h.textContent))||hs.find(h=>/Activity/.test(h.textContent))||hs.find(h=>/^Kept stories/.test(h.textContent))||hs.find(h=>/^Your data/.test(h.textContent));
  if(!anchor)return;
  anchor.insertAdjacentHTML("beforebegin",`<h3>🗺️ Map layout</h3><div class="card" id="wm-sec"><p>Place each quest lantern exactly where you want it on the map picture. Drag them into position, then copy the layout and paste it into <b>mapdata.js</b> to keep it for every device.</p><button class="big" id="wm-edit" type="button">Move quest points</button></div>`);
  document.getElementById("wm-edit").onclick=()=>{editing=true;a.go("map")};
}
function start(){
  if(window.GTLog&&!window.GTLog.__wm){
    const add=window.GTLog.add;
    window.GTLog.add=function(k,a,x){if(k==="quest_done")pending=a;return add.apply(this,arguments)};
    window.GTLog.__wm=1;
  }
  const v=document.getElementById("view");
  if(v){new MutationObserver(injectGU).observe(v,{childList:true});injectGU()}
}
window.GTWorld={build,draw,place};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
