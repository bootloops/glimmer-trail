/* Glimmer Trail: full-screen game stage (all age groups). Loaded after interstellar_play.js. Offline, rule-based.
   When a game from the Play page is open (the app puts it in #gbox), the game uses the whole screen: the top bar and bottom bar step out of the way (the
   back arrow stays), and the game is scaled up or down, in proportion, to fill the space that is left. Nothing inside the game is changed: it is the
   same game, drawn larger or smaller by the browser's zoom, so taps and drags still land where they should.
   A game that already covers the screen itself (it uses a fixed full-screen layer) is left exactly as it is.
   A long page that would have to shrink to less than about half size (the Music Studio is one) is not shrunk: it stays full size, the bars stay, and it scrolls. */
(function(){
"use strict";
const $=(s,r=document)=>r.querySelector(s);
const can=(()=>{try{return !!(window.CSS&&CSS.supports&&CSS.supports("zoom","1.5"))}catch(e){return false}})();
const NOSCALE=["letter blast"];
let last="",raf=0,ro=null,roBox=null;
function css(){
  if($("#gs-css"))return;
  const s=document.createElement("style");s.id="gs-css";
  s.textContent=`
body.gm-on{overflow:hidden !important}
body.gm-on #top,body.gm-on #nav{display:none !important}
body.gm-on #view{padding:6px 8px !important;min-height:0 !important;height:100dvh;overflow:hidden}
body.gm-on #view .qbar{margin:0 0 4px;min-height:44px}
body.gm-on #gbox{margin-left:auto !important;margin-right:auto !important;max-width:none !important}
`;
  document.head.appendChild(s);
}
function fixedInside(box){
  const all=box.querySelectorAll("*");
  for(let i=0;i<all.length&&i<400;i++){if(getComputedStyle(all[i]).position==="fixed")return true}
  return false;
}
function layout(){
  raf=0;
  const box=$("#gbox"),view=$("#view");
  if(!box||!view){exit();return}
  /* games that work out where things go by measuring the screen (they misplace things when the stage zooms them) are left at normal size: add a lowercase part of the game's title to this list */
  const ttl=(($(".qbar h2",view)||{}).textContent||"").toLowerCase();
  if(NOSCALE.some(n=>ttl.indexOf(n)>=0))box.dataset.gsMode="scroll";
  /* a long, scrolling page (the Music Studio, or anything too tall to shrink to one screen) keeps normal size and scrolls, with the bars in place */
  if(box.dataset.gsMode==="scroll"||box.querySelector("#ms-root")){box.dataset.gsMode="scroll";document.body.classList.remove("gm-on");box.style.zoom="";box.style.width="";return}
  document.body.classList.add("gm-on");
  if(!can||box.dataset.nostage||fixedInside(box)){box.style.zoom="";box.style.width="";return}
  const bar=$(".qbar",view),barH=bar?bar.getBoundingClientRect().height+4:0;
  /* never wider than the page's own content column, so on a desktop the game stays inside the content box */
  const vcs=getComputedStyle(view),colW=view.clientWidth-(parseFloat(vcs.paddingLeft)||0)-(parseFloat(vcs.paddingRight)||0);
  const availW=Math.max(200,Math.min(window.innerWidth-16,colW>0?colW:window.innerWidth-16)),availH=Math.max(200,window.innerHeight-barH-14);
  box.style.zoom="1";box.style.width="";
  const bl=box.getBoundingClientRect().left;let x0=1e9,x1=0,fill=false,panels=0;
  box.querySelectorAll("*").forEach(e=>{
    const r=e.getBoundingClientRect();if(r.width<=0||r.height<=0||getComputedStyle(e).visibility==="hidden")return;
    if(r.width>=availW-6){if(/^(CANVAS|SVG|IMG|VIDEO|IFRAME)$/i.test(e.tagName))fill=true;return}
    if(r.width>=40&&r.height>=40){panels++;x0=Math.min(x0,r.left-bl);x1=Math.max(x1,r.right-bl)}
  });
  const Wc=(fill||!panels)?availW:Math.max(160,Math.ceil(x1-x0)),H0=Math.max(1,box.offsetHeight);
  let k=Math.min(availW/Wc,availH/H0);
  if(k<.55){box.dataset.gsMode="scroll";document.body.classList.remove("gm-on");box.style.zoom="";box.style.width="";return}
  k=Math.max(.5,Math.min(k,2));k=Math.round(k*100)/100;
  const sig=[Wc,H0,k,availW,availH].join("|");
  box.style.width=Wc+"px";box.style.zoom=String(k);
  last=sig;
}
function queue(){if(!raf)raf=requestAnimationFrame(layout)}
function exit(){
  document.body.classList.remove("gm-on");
  if(ro){try{ro.disconnect()}catch(e){}ro=null;roBox=null}
}
function check(){
  const box=$("#gbox");
  if(!box){if(document.body.classList.contains("gm-on"))exit();return}
  if(window.ResizeObserver&&roBox!==box){
    if(ro)try{ro.disconnect()}catch(e){}
    ro=new ResizeObserver(()=>{if(!raf){setTimeout(queue,60)}});ro.observe(box);roBox=box;
  }
  queue();setTimeout(queue,250);setTimeout(queue,900);
}
function start(){
  const v=$("#view");if(!v){setTimeout(start,300);return}
  css();
  new MutationObserver(()=>check()).observe(v,{childList:true,subtree:true});
  window.addEventListener("resize",()=>{if($("#gbox"))queue()});
  window.addEventListener("orientationchange",()=>setTimeout(()=>{if($("#gbox"))queue()},250));
  check();
}
start();
})();
