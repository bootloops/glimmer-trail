/* Glimmer Trail: Daily Lanterns. Once an explorer has lit all the lanterns for the first time (the Firefly Festival), the lanterns rest every night and can be lit again each day.
   - Nothing is lost: stars, levels, finished quests and every earlier lantern stay saved. Only the glow on the map starts fresh each morning.
   - The first day after the Festival the lanterns are dark again. Light them by playing the quests as usual; each one glows for the rest of that day, and the map counts "glowing today".
   - Light all of them in one day for a Grand Glow: +5 stars, and it is counted. Lantern titles come at 1, 5, 15 and 30 Grand Glows, each with a special pet item.
   - Before the Festival nothing changes at all. The Today's Trail card, the prize chest and the check-in are separate.
   - Saved in d.glow = {start, date, lit, said, grand, grandDate}. The map is only repainted (classes and text); no quest or star code is touched.
   - Test another day in the Console: GTLanterns.at("2026-12-20"), then GTLanterns.at(null). Loaded after worldmap.js. */
(function(){
"use strict";
const A=()=>window.GT_API,G=()=>window.GTPet;
const GL={grandStars:5,toasts:[5,10],masterAt:[1,5,15,30],titles:{1:"Lantern Lighter",5:"Glow Keeper",15:"Lantern Master",30:"Firefly Legend"}};
const pad=n=>String(n).padStart(2,"0");
const ymd=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
let forced=null;
const today=()=>forced||ymd(new Date());
const shift=(s,n)=>{const [y,m,d]=s.split("-").map(Number);const x=new Date(y,m-1,d+n);return ymd(x)};
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const total=()=>(typeof GT!=="undefined"&&GT.QUESTS&&GT.QUESTS.length)||15;
const gl=d=>{const g=d.glow||(d.glow={});g.lit=g.lit||[];g.said=g.said||[];return g};
const roll=(g,t)=>{if(g.date!==t){g.date=t;g.lit=[];g.said=[]}};
const esc=s=>{const a=A();return a&&a.esc?a.esc(s):String(s)};
function on(d,g,t){
  if(!d.festival)return false;
  if(!g.start)g.start=shift(t,1);
  return t>=g.start;
}
function rare(d){
  const R=window.GTRewards,g=G(),p=g&&g.P?g.P():null;if(!p)return null;
  try{if(R&&R.register)R.register()}catch(e){}
  const pool=(R?R.RARE.concat(R.POOL):[]).filter(i=>!p.owned[i.id]);
  if(!pool.length)return null;
  const it=pool[Math.floor(Math.random()*pool.length)];p.owned[it.id]=1;return it;
}
function modal(html){const o=document.getElementById("overlay");if(!o)return null;o.innerHTML=`<div class="modal">${html}</div>`;o.onclick=e=>{if(e.target===o){o.innerHTML="";o.onclick=null}};return o}
function close(){const o=document.getElementById("overlay");if(o){o.innerHTML="";o.onclick=null}}
function grand(a,d,g,again){
  if(document.querySelector("#overlay .modal")){if(!again)setTimeout(()=>grand(a,d,g,true),2500);return}
  g.grandDate=today();g.grand=(g.grand||0)+1;
  d.stars=(d.stars||0)+GL.grandStars;
  const title=GL.titles[g.grand],it=GL.masterAt.includes(g.grand)?rare(d):null;
  if(GL.masterAt.includes(g.grand)&&!it)d.stars+=10;
  a.save();try{a.chrome();a.confetti();a.tone(784,.8,.1)}catch(e){}
  if(window.GTLog)window.GTLog.add("grand_glow",String(g.grand),{n:g.grand});
  const name=esc(a.prof().name);
  modal(`<div class="em" aria-hidden="true">🎆</div><h2>Grand Glow!</h2><p>All ${total()} lanterns are glowing today, ${name}!</p><p><b>+${GL.grandStars} ⭐</b></p>${title?`<p>New title: <b>${esc(title)}</b> ✨</p>`:""}${it?`<div class="em" aria-hidden="true">${it.e}</div><p>${esc(it.n)} is now in ${name}'s Pet House!</p>`:""}<p class="muted">Grand Glow days: ${g.grand}</p><button class="big" id="gl-ok" type="button">Hooray!</button>`);
  const ok=document.getElementById("gl-ok");if(ok)ok.onclick=close;
}
function decorate(){
  const a=A(),v=document.getElementById("view");if(!a||!a.D||!v)return;
  const isl=$$(".island[data-q]",v);if(!isl.length)return;
  const d=a.D(),g=gl(d),t=today(),had=g.start;
  roll(g,t);
  const active=on(d,g,t);
  if(!had&&g.start)a.save();
  const note=v.querySelector(".gl-note");
  if(!active){isl.forEach(b=>{delete b.dataset.gl});if(note)note.remove();return}
  const lit=new Set(g.lit),n=isl.filter(b=>lit.has(b.dataset.q)).length;
  const ml=v.querySelector(".mv-lit");
  if(ml){
    const tot=total();
    ml.innerHTML="🏮 <b>"+n+"</b>/"+tot;
    ml.setAttribute("aria-label",n+" of "+tot+" lanterns glowing today");
    ml.title="Lanterns glowing today. They rest every night, so light them again each day!";
    if(!ml.dataset.gl){ml.dataset.gl="1";ml.setAttribute("role","button");ml.tabIndex=0;const say=()=>{try{a.toast("🌙 The lanterns rest every night. Light them again today!"+(()=>{try{const m=window.GTStarBalance.milestones();return m&&m.next?" "+m.next.left+" more for "+(m.next.bonus>0?"+"+m.next.bonus+" ⭐.":"the Grand Glow."):""}catch(e){return""}})())}catch(e){}};ml.addEventListener("click",say);ml.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();say()}})}
  }
  isl.forEach(b=>{
    const id=b.dataset.q,l=lit.has(id);
    b.dataset.gl=l?"1":"0";b.classList.toggle("done",l);
    const st=b.querySelector(".st");if(st&&st.firstChild&&st.firstChild.nodeType===3)st.firstChild.nodeValue=l?"⭐":"🌙";
    const lbl=(b.querySelector(".lbl")||{}).textContent||id;
    b.setAttribute("aria-label",lbl+(l?", glowing today":", dark"));
  });
  const regs=(typeof GT!=="undefined"&&GT.REGIONS)||[];
  $$(".w-nav button[data-first]",v).forEach(b=>{
    const r=regs.find(x=>x.quests&&x.quests[0]===b.dataset.first);if(!r)return;
    const c=r.quests.filter(q=>lit.has(q)).length,i=b.querySelector("i");
    if(i)i.textContent=c+"/"+r.quests.length;
    b.setAttribute("aria-label",(b.title||"")+", "+c+" of "+r.quests.length+" lanterns glowing today");
  });
  $$(".region",v).forEach(sec=>{const t2=sec.querySelector(".trail"),r=regs.find(x=>t2&&x.id===t2.dataset.r),i=sec.querySelector(".rhead i");if(r&&i)i.textContent=r.quests.filter(q=>lit.has(q)).length+"/"+r.quests.length});
  const mb=v.querySelector(".mapb");
  if(mb){
    mb.textContent="🏮 "+n+" of "+total()+" lanterns glowing today";
    if(!v.querySelector(".gl-note"))mb.insertAdjacentHTML("afterend",'<small class="muted gl-note" style="display:block;margin-top:4px">🌙 The lanterns rest every night. Light them again today!</small>');
  }
  GL.toasts.forEach(k=>{if(n>=k&&!g.said.includes(k)){g.said.push(k);a.save();a.toast(k+" lanterns glowing today! ✨")}});
  if(n>=total()&&g.grandDate!==t)grand(a,d,g);
}
let tm=0;
const later=()=>{clearTimeout(tm);tm=setTimeout(decorate,140)};
function css(){
  if(document.getElementById("gl-css"))return;
  const s=document.createElement("style");s.id="gl-css";
  s.textContent='.island[data-gl="0"] .disc{filter:grayscale(.35) brightness(1);opacity:.95}.island[data-gl="1"] .disc{box-shadow:0 0 0 6px rgba(255,213,74,.55),0 0 26px rgba(255,213,74,.85)}';
  document.head.appendChild(s);
}
function start(){
  css();
  if(window.GTLog&&!window.GTLog.__gl){
    const add=window.GTLog.add;
    window.GTLog.add=function(k,id){
      const out=add.apply(this,arguments);
      if(k==="quest_done"){try{const a=A(),d=a.D(),g=gl(d);roll(g,today());if(id&&!g.lit.includes(id)){g.lit.push(id);a.save()}}catch(e){}}
      return out;
    };
    window.GTLog.__gl=1;
  }
  const v=document.getElementById("view");
  if(v){new MutationObserver(later).observe(v,{childList:true});later()}
}
window.GTLanterns={decorate,at:d=>{forced=d||null;decorate()},GL,state:()=>{const a=A(),d=a.D(),g=gl(d);return {active:on(d,g,today()),lit:g.lit.slice(),grand:g.grand||0,start:g.start||null}}};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
