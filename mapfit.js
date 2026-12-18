/* Glimmer Trail: Map fit. The home map fills the screen inside a small rounded frame and scrolls on its own;
   the top bar, Glim, Today's Trail and the lantern count float above it and stay put.
   Loaded after worldmap.js. Uses window.GTWorld and window.GTPet when present. */
(function(){
"use strict";
const A=()=>window.GT_API;
const view=()=>document.getElementById("view");
let lastGreet=0,greetT=0,raf=0,bound=false,saved=0,lastKey="";
function el(tag,cls,id){const e=document.createElement(tag);if(cls)e.className=cls;if(id)e.id=id;return e}
function repet(){try{if(window.GTPet&&window.GTPet.mapPet&&document.querySelector(".map-pet")&&A())window.GTPet.mapPet(A(),true)}catch(e){}}
function fit(){
  const v=view(),st=v&&v.querySelector("#mv-stage");if(!st)return;
  const w=st.querySelector(".world"),dock=document.getElementById("mv-dock");if(!w||!dock)return;
  const hud=document.getElementById("top"),hudH=hud?hud.offsetHeight:0;
  v.style.setProperty("--mvd",dock.offsetHeight+"px");
  const padTop=hudH+6,padBot=dock.offsetHeight+26,SW=st.clientWidth,SH=st.clientHeight;
  const r=parseFloat(w.style.getPropertyValue("--wr"))||2/3;
  const Wd=Math.min(2600,Math.max(SW,Math.ceil((SH-padTop-padBot)*r))),Hd=Math.round(Wd/r),over=Wd>SW+1;
  w.style.width=Wd+"px";w.style.height=Hd+"px";w.style.aspectRatio="auto";w.style.maxWidth="none";w.style.flex="none";
  let ot=1e9,ob=-1e9;const wr0=w.getBoundingClientRect();
  w.querySelectorAll(".island,.island *").forEach(n=>{const q=n.getBoundingClientRect();if(!q.width&&!q.height)return;ot=Math.min(ot,q.top);ob=Math.max(ob,q.bottom)});
  const topOver=ot<1e9?Math.max(0,Math.ceil(wr0.top-ot)):0,botOver=ob>-1e9?Math.max(0,Math.ceil(ob-wr0.bottom)):0;
  w.style.margin=(padTop+topOver)+"px "+(over?"0":"auto")+" "+(padBot+botOver)+"px";
  st.style.overflowX=over?"auto":"hidden";
  if(!st.dataset.init){
    st.dataset.init="1";
    if(over)st.scrollLeft=Math.round((Wd-SW)/2);
    st.scrollTop=saved;
  }
  w.style.setProperty("--cg",Math.floor(Wd*.27)+"px");
  w.style.setProperty("--u",Math.max(.6,Math.min(1.2,Wd/480)).toFixed(3));
  st.classList.toggle("tight",Wd<320);
  try{if(window.GTWorld&&window.GTWorld.draw)window.GTWorld.draw()}catch(e){}
  const key=[Wd,Hd,padTop,padBot,topOver,botOver,SW].join();if(key!==lastKey){lastKey=key;repet()}
}
function refit(){cancelAnimationFrame(raf);raf=requestAnimationFrame(fit)}
function closeAll(v){
  (v||view()).querySelectorAll(".mv-pop").forEach(p=>{p.hidden=true});
  const t=document.querySelector(".mv-trailbtn");if(t)t.setAttribute("aria-expanded","false");
}
function openPop(v,p){
  closeAll(v);p.hidden=false;
  if(p.classList.contains("mv-trailpop")){const t=document.querySelector(".mv-trailbtn");if(t)t.setAttribute("aria-expanded","true")}
}
function refreshTrail(v){
  const b=document.querySelector(".mv-trailbtn"),d=v.querySelector(".mv-trailpop .dailyc");if(!b||!d)return;
  const got=d.querySelectorAll(".dslot.got").length,tot=d.querySelectorAll(".dslot").length||3;
  const ready=!!d.querySelector(".rw-btn.ready"),done=!!d.querySelector(".rw-btn.done");
  b.classList.toggle("ready",ready);b.classList.toggle("done",done&&!ready);
  b.innerHTML=`<span aria-hidden="true">${ready?"🎁":done?"✅":"🌟"}</span> Today's Trail <b>${got}/${tot}</b>`;
}
function organize(){
  const v=view();if(!v||!document.body.classList.contains("view-map")||v.querySelector("#mv-stage"))return;
  const world=v.querySelector(".world"),daily=v.querySelector(".dailyc"),glim=v.querySelector(".glimrow");
  if(!world||!daily||!glim||v.querySelector(".w-edit"))return;
  const nav=v.querySelector(".w-nav"),mapb=v.querySelector(".mapb");
  const m=((mapb&&mapb.textContent)||"").match(/(\d+)\s*of\s*(\d+)/),all=m?m[2]:"15";let lit=m?m[1]:"0";try{const gs=window.GTLanterns&&window.GTLanterns.state&&window.GTLanterns.state();if(gs&&gs.active)lit=String(gs.lit.length)}catch(e){}
  const stage=el("div","mv-stage","mv-stage");
  world.before(stage);stage.appendChild(world);
  stage.addEventListener("scroll",()=>{saved=stage.scrollTop},{passive:true});
  if(nav)nav.hidden=true;
  if(mapb&&mapb.parentElement&&mapb.parentElement!==v)mapb.parentElement.hidden=true;
  const dock=el("div","mv-dock","mv-dock");
  dock.innerHTML=`<button type="button" class="mv-btn mv-glimbtn" aria-label="Glim says hello"></button><button type="button" class="mv-btn mv-trailbtn" aria-haspopup="dialog" aria-expanded="false"></button><span class="mv-btn mv-lit" role="status" aria-label="${lit} of ${all} lanterns lit">🏮 <b>${lit}</b>/${all}</span>`;
  const gs=glim.querySelector("svg.glim");if(gs)dock.querySelector(".mv-glimbtn").appendChild(gs.cloneNode(true));else dock.querySelector(".mv-glimbtn").textContent="🪲";
  const gp=el("div","mv-pop mv-glimpop","mv-glimpop"),tp=el("div","mv-pop mv-trailpop","mv-trailpop");
  gp.hidden=tp.hidden=true;tp.setAttribute("role","dialog");tp.setAttribute("aria-label","Today's Trail");
  gp.appendChild(glim);
  const x=el("button","mv-x");x.type="button";x.setAttribute("aria-label","Close");x.textContent="✖";
  tp.appendChild(x);tp.appendChild(daily);
  v.appendChild(dock);v.appendChild(gp);v.appendChild(tp);
  lastKey="";v.classList.add("mv-on");document.body.classList.add("mv-active");
  dock.querySelector(".mv-glimbtn").onclick=()=>{if(gp.hidden)openPop(v,gp);else closeAll(v);clearTimeout(greetT)};
  dock.querySelector(".mv-trailbtn").onclick=()=>{if(tp.hidden)openPop(v,tp);else closeAll(v);clearTimeout(greetT)};
  x.onclick=()=>closeAll(v);
  refreshTrail(v);setTimeout(()=>refreshTrail(v),400);
  new MutationObserver(()=>refreshTrail(v)).observe(tp,{childList:true,subtree:true});
  const img=world.querySelector("img");if(img)img.addEventListener("load",refit);
  new MutationObserver(refit).observe(world,{attributes:true,attributeFilter:["style"]});
  fit();setTimeout(refit,700);
  clearTimeout(greetT);
  if(Date.now()-lastGreet>90000){
    lastGreet=Date.now();openPop(v,gp);
    greetT=setTimeout(()=>{if(!gp.hidden)gp.hidden=true},9000);
  }
}
function onView(){
  const v=view();if(!v)return;
  const has=!!v.querySelector("#mv-stage");
  if(!has){v.classList.remove("mv-on");v.style.removeProperty("--mvd");document.body.classList.remove("mv-active")}
  if(!has&&document.body.classList.contains("view-map"))organize();
}
function start(){
  const v=view();if(!v)return;
  new MutationObserver(onView).observe(v,{childList:true});
  if(!bound){
    bound=true;
    window.addEventListener("resize",refit);window.addEventListener("orientationchange",refit);
    document.addEventListener("click",e=>{
      const vv=view();if(!vv||!vv.querySelector(".mv-pop:not([hidden])"))return;
      if(e.target.closest&&e.target.closest(".mv-pop,.mv-dock"))return;
      closeAll(vv);
    });
    document.addEventListener("keydown",e=>{if(e.key==="Escape"){const vv=view();if(vv&&vv.querySelector(".mv-pop:not([hidden])"))closeAll(vv)}});
  }
  onView();
}
window.GTMapFit={fit:refit};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
