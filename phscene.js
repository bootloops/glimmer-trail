/* Glimmer Trail: Pet House scene controls and small-screen fit.
   WHY: on a phone the four big Feed / Play / Wash / Nap buttons used up a lot of the screen, the top bar wrapped into tall narrow buttons, and the Menu button ran off the edge.
   WHAT CHANGES (only how things are shown and reached; every action still goes through the Pet House's own buttons, so meters, stars, trips to the bed and bath and sounds are exactly as before):
   - The big button row is hidden. The food and toy trays (and the Stop playing button) still slide up over the bottom of the room when they are needed.
   - Things in the room do the same jobs: in the Home room there are four small props, a Bowl (feed), Toys (play), Bubbles (wash, the pet walks to the bath) and Bed (nap, the pet walks to the bed). The Kitchen, Playroom and Washroom props already did these.
   - The pet asks for what it needs: when a need is low a little bubble pops up over its head (🍎 hungry, 🎾 bored, 🫧 dirty, 🌙 sleepy). Tap it and the pet gets it.
   - The four meters at the top are buttons too: tap the 🍎 to feed, 🎾 to play, 🫧 to wash, 🌙 to nap.
   - Under 420px wide the top bar stays on one line (name, Free pet, Menu), the meters sit in one row of four, and the bottom tabs are a little smaller.
   - The room is measured again after these changes, so nothing gets covered.
   Needs the Pet House (pethouse.js, petbrain.js, naptrip.js, washtrip.js) and loads after them. Test a low need: GTPet.P().t.tum=Date.now()-12*3.6e6 then reopen the Pet House. Turn it off by removing the script line in index.html. */
(function(){
"use strict";
const A=()=>window.GT_API,G=()=>window.GTPet,R=()=>window.GTRooms;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const ACT={tum:"feed",fun:"play",cln:"wash",rst:"nap"},EMO={tum:"🍎",fun:"🎾",cln:"🫧",rst:"🌙"};
const WHY={tum:"I am hungry. Tap to feed me.",fun:"I want to play. Tap to play.",cln:"I need a bath. Tap to wash me.",rst:"I am sleepy. Tap to nap."};
const HOME=[{e:"🥣",l:"Bowl",x:.5,act:"feed"},{e:"🧸",l:"Toys",x:.64,act:"play"},{e:"🫧",l:"Bubbles",x:.78,act:"wash"},{e:"🛏️",l:"Bed",x:.92,act:"nap"}];
const NEED_BELOW=60;
const say=t=>{const e=$("#ph-say");if(e)e.textContent=t};
const asleep=()=>{const p=$("#ph-pet");return !!(p&&p.classList.contains("ph-sleep"))};
function dockClick(act){
  if(asleep()){say("Shh… I am sleeping.");return}
  const back=$("#ph-dock .ph-back");if(back)back.click();
  if($("#ph-dock .ph-stop")){say("Let's finish playing first. Tap Stop playing.");return}
  const b=$('#ph-dock [data-act="'+act+'"]');if(b&&!b.disabled)b.click();
}
function useProp(b){
  const act=b.dataset.act;
  if(asleep()){say("Shh… I am sleeping.");return}
  if(act==="nap"||act==="wash"){dockClick(act);return}
  const r=R();
  if(r&&r.state&&r.state.place==="in"&&r.walkTo){
    const home=b.closest(".pm-panel"),world=home&&home.parentElement,i=world?[...world.children].filter(c=>c.classList.contains("pm-panel")).indexOf(home):1;
    const tx=(i<0?1:i)+ +b.dataset.x,side=r.state.pf.in<=tx?-1:1;
    r.state.last=Date.now();
    r.walkTo(tx+side*.1,()=>dockClick(act));
  }else dockClick(act);
}
function homeProps(){
  const home=$("#ph-room .pm-world.in .pm-home");if(!home||$(".ph-hp",home))return false;
  home.insertAdjacentHTML("beforeend",HOME.map(p=>`<button type="button" class="ph-hp" data-act="${p.act}" data-x="${p.x}" style="left:${p.x*100}%" aria-label="${p.l}"><span class="ph-he" aria-hidden="true">${p.e}</span><span class="ph-hl">${p.l}</span></button>`).join(""));
  $$(".ph-hp",home).forEach(b=>b.onclick=()=>useProp(b));
  return true;
}
function meters(){
  $$("#ph-meters .ph-mini[data-m]").forEach(m=>{
    if(m.dataset.tap)return;m.dataset.tap="1";m.setAttribute("role","button");m.setAttribute("tabindex","0");
    const go=()=>{const a=ACT[m.dataset.m];if(a)dockClick(a)};
    m.addEventListener("click",go);
    m.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();go()}});
  });
}
function lowest(){
  const g=G();let p;try{p=g&&g.P&&g.P()}catch(e){return null}
  if(!p)return null;
  let best=null;
  ["tum","fun","cln","rst"].forEach(k=>{try{const l=g.level(p,k);if(l<NEED_BELOW&&(!best||l<best.l))best={k,l}}catch(e){}});
  return best;
}
function paintNeed(){
  const st=$(".ph-stage"),pet=$("#ph-pet");let nb=st&&$(".ph-need",st);
  const n=lowest();
  const hide=!n||!pet||!st||pet.classList.contains("ph-sleep")||$("#ph-dock.tray,#ph-dock.playing,#ph-toy")||$("#overlay .modal,#overlay .ph-modal");
  if(hide){if(nb)nb.remove();return}
  if(!nb){
    nb=document.createElement("button");nb.type="button";nb.className="ph-need";st.appendChild(nb);
    nb.onclick=()=>dockClick(ACT[nb.dataset.k]);
  }
  if(nb.dataset.k!==n.k){nb.dataset.k=n.k;nb.textContent=EMO[n.k];nb.setAttribute("aria-label",WHY[n.k]);nb.title=WHY[n.k]}
}
function refit(){try{if(window.__phFit)window.__phFit()}catch(e){}}
function css(){
  if(document.getElementById("phs-css"))return;
  const s=document.createElement("style");s.id="phs-css";
  s.textContent=
  "#ph-wrap{position:relative}"+
  "#ph-dock:not(.tray):not(.playing){display:none!important}"+
  "#ph-dock.tray,#ph-dock.playing{position:absolute;left:6px;right:6px;bottom:6px;z-index:30;background:rgba(255,247,232,.97);border:3px solid var(--line);border-radius:20px;padding:8px;box-shadow:0 10px 30px rgba(59,47,85,.28)}"+
  ".ph-hp{position:absolute;bottom:15%;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:2px;background:transparent;border:0;padding:2px;z-index:3;cursor:pointer}"+
  ".ph-hp .ph-he{font-size:2rem;line-height:1;filter:drop-shadow(0 3px 2px rgba(0,0,0,.22));transition:transform .15s}"+
  ".ph-hp:active .ph-he{transform:scale(1.15)}"+
  ".ph-hp .ph-hl{font-size:.66rem;font-weight:900;background:rgba(255,255,255,.94);border-radius:999px;padding:0 8px;line-height:1.5;color:var(--ink);box-shadow:0 2px 5px rgba(0,0,0,.12);white-space:nowrap}"+
  ".ph-need{position:absolute;left:50%;top:-18px;margin-left:-22px;width:44px;height:44px;border-radius:50%;border:3px solid #ffd54a;background:#fff;font-size:1.5rem;line-height:1;display:grid;place-items:center;z-index:6;padding:0;box-shadow:0 4px 10px rgba(0,0,0,.2);animation:phsNeed 1.8s ease-in-out infinite}"+
  ".ph-need::after{content:\"\";position:absolute;left:50%;bottom:-9px;margin-left:-6px;border:6px solid transparent;border-top-color:#ffd54a;border-bottom:0}"+
  ".pm-flip .ph-need{transform:scaleX(-1)}"+
  "@keyframes phsNeed{0%,100%{top:-18px}50%{top:-25px}}"+
  "#ph-meters .ph-mini[data-m]{cursor:pointer;min-height:36px}#ph-meters .ph-mini[data-m]:active{transform:scale(.96)}"+
  "body.reduce .ph-need{animation:none}@media (prefers-reduced-motion:reduce){.ph-need{animation:none}}"+
  "@media (max-width:420px){"+
   ".ph-bar{display:flex!important;flex-wrap:nowrap!important;align-items:center;gap:6px!important;min-width:0}"+
   ".ph-bar .ph-who{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:1.1rem}"+
   ".ph-bar .ph-who small{display:none}"+
   "#pb-toggle{flex:0 0 auto;min-height:40px;padding:6px 10px;white-space:nowrap;font-size:0;line-height:1}"+
   "#pb-toggle::before{content:\"🧪 Free pet\";font-size:.78rem}#pb-toggle::after{content:\"●\";font-size:.8rem;margin-left:6px;color:#c9c3d6}#pb-toggle.on::after{color:#22c55e}"+
   "#pb-src{display:none!important}"+
   "#ph-menu{flex:0 0 auto;min-height:40px;padding:6px 12px;white-space:nowrap;font-size:.85rem}"+
   "#ph-meters{display:grid!important;grid-template-columns:repeat(4,1fr);gap:6px}"+
   "#ph-meters .ph-mini{min-width:0;padding:4px 6px;gap:4px}#ph-meters .ph-mini .mbar{flex:1 1 auto;min-width:0}"+
   ".ph-hp .ph-he{font-size:1.7rem}.ph-hp .ph-hl{font-size:.6rem;padding:0 6px}"+
   "#nav{gap:2px;padding-left:4px;padding-right:4px}#nav .nbtn{font-size:.62rem;min-height:54px;padding:0 1px;max-width:none}#nav .nbtn span{font-size:1.4rem}"+
  "}";
  document.head.appendChild(s);
}
let tm=0,sig="";
const barSig=()=>{const b=$(".ph-bar"),m=$("#ph-meters"),d=$("#ph-dock");return [b?b.offsetHeight:0,m?m.offsetHeight:0,d&&getComputedStyle(d).display!=="none"?1:0,innerWidth].join("x")};
function sweep(){
  const added=homeProps();meters();paintNeed();
  const s=barSig();
  if(added||s!==sig){sig=s;refit()}
}
function start(){
  css();
  const v=document.getElementById("view");if(!v)return;
  new MutationObserver(()=>{clearTimeout(tm);tm=setTimeout(sweep,120)}).observe(v,{childList:true,subtree:true});
  window.addEventListener("resize",()=>{clearTimeout(tm);tm=setTimeout(refit,150)});
  setInterval(()=>{if($("#ph-room"))paintNeed()},2500);
  sweep();
}
window.GTPetScene={sweep,useProp,dockClick,HOME};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
