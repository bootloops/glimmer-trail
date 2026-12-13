/* Glimmer Trail: Pet House scene controls and small-screen fit.
   WHY: on a phone the four big Feed / Play / Wash / Nap buttons used up a lot of the screen, the top bar wrapped into tall narrow buttons, and the Menu button ran off the edge.
   WHAT CHANGES (only how things are shown and reached; every action still goes through the Pet House's own buttons, so meters, stars, trips to the bed and bath and sounds are exactly as before):
   - The big button row is hidden. The things in the rooms already do these jobs: Snacks in the Kitchen (feed), Toys in the Playroom (play), the Bed (nap) and the Bath in the Washroom (wash).
   - The pet asks for what it needs: when a need is low a little bubble pops up over its head (🍎 hungry, 🎾 bored, 🫧 dirty, 🌙 sleepy). Tap it and the pet gets it.
   - The four meters at the top are buttons too: tap the 🍎 to feed, 🎾 to play, 🫧 to wash, 🌙 to nap.
   - The snack and toy choices open as a small cartoon pop-up inside the room (a title, big picture tiles, a round close button and a tail pointing at the pet), not as a bar under the scene. Stop playing is a small pill at the bottom of the room.
   - Under 420px wide the top bar stays on one line (name, Free pet, Menu), the meters sit in one row of four, and the bottom tabs are a little smaller. The room is measured again after these changes.
   Needs the Pet House (pethouse.js, petbrain.js, naptrip.js, washtrip.js) and loads after them. Test a low need: GTPet.P().t.tum=Date.now()-12*3.6e6 then reopen the Pet House. Turn it off by removing the script line in index.html. */
(function(){
"use strict";
const A=()=>window.GT_API,G=()=>window.GTPet;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const ACT={tum:"feed",fun:"play",cln:"wash",rst:"nap"},EMO={tum:"🍎",fun:"🎾",cln:"🫧",rst:"🌙"};
const WHY={tum:"I am hungry. Tap to feed me.",fun:"I want to play. Tap to play.",cln:"I need a bath. Tap to wash me.",rst:"I am sleepy. Tap to nap."};
const TITLE={food:"🍎 Snacks",toy:"🎾 Toys"};
const NEED_BELOW=60;
const say=t=>{const e=$("#ph-say");if(e)e.textContent=t};
const asleep=()=>{const p=$("#ph-pet");return !!(p&&p.classList.contains("ph-sleep"))};
function dockClick(act){
  if(asleep()){say("Shh… I am sleeping.");return}
  const back=$("#ph-dock .ph-back");if(back)back.click();
  if($("#ph-dock .ph-stop")){say("Let's finish playing first. Tap Stop playing.");return}
  const b=$('#ph-dock [data-act="'+act+'"]');if(b&&!b.disabled)b.click();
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

/* ---------- the pop-up menu inside the room ---------- */
function popup(){
  const d=$("#ph-dock"),room=$("#ph-room"),wrap=$("#ph-wrap");if(!d||!room||!wrap)return;
  const tray=d.classList.contains("tray"),play=d.classList.contains("playing");
  if(!tray&&!play){if(d.getAttribute("style"))d.removeAttribute("style");return}
  if(tray&&!$(".phm-title",d)){
    const first=$(".ph-it[data-id]",d);let cat="";
    try{const it=first&&G().BY[first.dataset.id];cat=it?it.cat:""}catch(e){}
    d.insertAdjacentHTML("afterbegin",'<div class="phm-title">'+(TITLE[cat]||"🎒 Pick one")+"</div>");
  }
  const rr=room.getBoundingClientRect(),wr=wrap.getBoundingClientRect(),pr=($("#ph-pet")||room).getBoundingClientRect();
  const rw=rr.width,rh=rr.height,rl=rr.left-wr.left,rt=rr.top-wr.top;
  if(tray){
    const w=Math.min(rw*.92,430),left=rl+(rw-w)/2,petTop=pr.top-wr.top;
    let maxH=Math.min(rh*.66,380),bottom=wr.height-(petTop-22);
    const avail=petTop-22-(rt+8);
    if(avail>=150)maxH=Math.min(maxH,avail);else{bottom=wr.height-(rt+8+maxH)}
    d.style.left=left+"px";d.style.width=w+"px";d.style.right="auto";d.style.top="auto";d.style.bottom=bottom+"px";
    d.style.maxHeight=maxH+"px";d.style.setProperty("--pm-h",maxH+"px");
    const tx=Math.max(34,Math.min(w-34,pr.left+pr.width/2-(wr.left+left)));
    d.style.setProperty("--tail",tx+"px");
  }else{
    d.style.left=(rl+rw/2)+"px";d.style.width="auto";d.style.right="auto";d.style.top="auto";d.style.bottom=(wr.height-(rt+rh-14))+"px";d.style.maxHeight="";
  }
}
let dockWatch=null,dockObs=null;
function watchDock(){
  const d=$("#ph-dock");if(!d||d===dockWatch)return;
  dockWatch=d;if(dockObs)dockObs.disconnect();
  dockObs=new MutationObserver(()=>popup());
  dockObs.observe(d,{attributes:true,attributeFilter:["class"],childList:true});
  popup();
}

function css(){
  if(document.getElementById("phs-css"))return;
  const s=document.createElement("style");s.id="phs-css";
  const INK="#3b2f55";
  s.textContent=
  "#ph-wrap{position:relative}"+
  "#ph-dock:not(.tray):not(.playing){display:none!important}"+
  "#ph-dock.tray{position:absolute;z-index:30;display:flex!important;overflow:visible!important;flex-direction:column;align-items:stretch;gap:0;padding:0;margin:0;background:#fffaf0;border:4px solid "+INK+";border-radius:24px;box-shadow:0 7px 0 rgba(59,47,85,.28),0 18px 30px rgba(59,47,85,.25);transform-origin:var(--tail,50%) 100%;animation:phmPop .26s cubic-bezier(.2,1.4,.4,1) both}"+
  "#ph-dock.tray::after{content:\"\";position:absolute;left:var(--tail,50%);bottom:-19px;margin-left:-13px;border:13px solid transparent;border-top:15px solid "+INK+";border-bottom:0}"+
  "#ph-dock.tray::before{content:\"\";position:absolute;left:var(--tail,50%);bottom:-11px;margin-left:-9px;border:9px solid transparent;border-top:11px solid #fffaf0;border-bottom:0;z-index:2}"+
  ".phm-title{flex:0 0 auto;display:flex;align-items:center;justify-content:center;padding:7px 46px 7px 16px;background:linear-gradient(180deg,#ffb454,#fb923c);color:#fff;font-weight:900;font-size:1.05rem;border-radius:19px 19px 0 0;text-shadow:0 2px 0 rgba(0,0,0,.2);letter-spacing:.02em}"+
  "#ph-dock.tray .ph-back{position:absolute;top:-14px;right:-12px;width:42px;height:42px;min-height:0;min-width:0;padding:0;margin:0;border-radius:50%;border:3px solid "+INK+";background:#fff;font-size:0;line-height:1;z-index:4;box-shadow:0 3px 0 rgba(59,47,85,.3);display:grid;place-items:center}"+
  "#ph-dock.tray .ph-back *{display:none}"+
  "#ph-dock.tray .ph-back::before{content:\"✕\";font-size:1.15rem;font-weight:900;color:"+INK+"}"+
  "#ph-dock.tray .ph-items{display:grid!important;grid-template-columns:repeat(3,1fr);gap:8px;padding:10px;margin:0;overflow-y:auto;overflow-x:hidden;max-height:calc(var(--pm-h,300px) - 52px);flex:1 1 auto}"+
  "#ph-dock.tray .ph-it{min-width:0;min-height:82px;padding:6px 2px;margin:0;border:3px solid "+INK+";border-radius:16px;background:#fff;box-shadow:0 4px 0 "+INK+";display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;font-weight:900;color:"+INK+";transition:transform .08s,box-shadow .08s}"+
  "#ph-dock.tray .ph-it span{font-size:2.1rem;line-height:1.05;display:block}#ph-dock.tray .ph-it small{font-size:.72rem;line-height:1.1;font-weight:900}"+
  "#ph-dock.tray .ph-it:active{transform:translateY(3px);box-shadow:0 1px 0 "+INK+"}"+
  "#ph-dock.playing{position:absolute;z-index:30;transform:translateX(-50%);display:flex!important;overflow:visible!important;padding:2px 6px;margin:0;background:#fff;border:4px solid "+INK+";border-radius:999px;box-shadow:0 5px 0 rgba(59,47,85,.3)}"+
  "#ph-dock.playing .ph-stop{display:flex;align-items:center;gap:6px;min-height:42px;padding:0 10px;border:0;background:transparent;font-weight:900;color:"+INK+";font-size:.95rem}#ph-dock.playing .ph-stop span{font-size:1.3rem}"+
  "@keyframes phmPop{0%{opacity:0;transform:scale(.55)}100%{opacity:1;transform:scale(1)}}"+
  ".ph-need{position:absolute;left:50%;top:-18px;margin-left:-22px;width:44px;height:44px;border-radius:50%;border:3px solid #ffd54a;background:#fff;font-size:1.5rem;line-height:1;display:grid;place-items:center;z-index:6;padding:0;box-shadow:0 4px 10px rgba(0,0,0,.2);animation:phsNeed 1.8s ease-in-out infinite}"+
  ".ph-need::after{content:\"\";position:absolute;left:50%;bottom:-9px;margin-left:-6px;border:6px solid transparent;border-top-color:#ffd54a;border-bottom:0}"+
  ".pm-flip .ph-need{transform:scaleX(-1)}"+
  "@keyframes phsNeed{0%,100%{top:-18px}50%{top:-25px}}"+
  "#ph-meters .ph-mini[data-m]{cursor:pointer;min-height:36px}#ph-meters .ph-mini[data-m]:active{transform:scale(.96)}"+
  "body.reduce .ph-need,body.reduce #ph-dock.tray{animation:none}@media (prefers-reduced-motion:reduce){.ph-need,#ph-dock.tray{animation:none}}"+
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
   "#ph-dock.tray .ph-items{grid-template-columns:repeat(3,1fr);gap:6px;padding:8px}#ph-dock.tray .ph-it{min-height:74px}#ph-dock.tray .ph-it span{font-size:1.8rem}"+
   "#nav{gap:2px;padding-left:4px;padding-right:4px}#nav .nbtn{font-size:.62rem;min-height:54px;padding:0 1px;max-width:none}#nav .nbtn span{font-size:1.4rem}"+
  "}";
  document.head.appendChild(s);
}
let tm=0,sig="";
const barSig=()=>{const b=$(".ph-bar"),m=$("#ph-meters");return [b?b.offsetHeight:0,m?m.offsetHeight:0,innerWidth].join("x")};
function sweep(){
  meters();paintNeed();watchDock();
  const s=barSig();
  if(s!==sig){sig=s;refit()}
}
function start(){
  css();
  const v=document.getElementById("view");if(!v)return;
  new MutationObserver(()=>{clearTimeout(tm);tm=setTimeout(sweep,120)}).observe(v,{childList:true,subtree:true});
  window.addEventListener("resize",()=>{clearTimeout(tm);tm=setTimeout(()=>{refit();popup()},150)});
  setInterval(()=>{if($("#ph-room"))paintNeed()},2500);
  sweep();
}
window.GTPetScene={sweep,dockClick,popup};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
