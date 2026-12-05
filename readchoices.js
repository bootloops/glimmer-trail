/* Glimmer Trail: Read choices aloud. When Glim reads a question, the answers are read too, one at a time,
   each with a soft glow while it is being read. Tapping an answer (or leaving the screen) stops the reading.
   Used by app.js through window.GTRead.stage(). */
(function(){
"use strict";
const ss=window.speechSynthesis;
let tok=0,hl=null,active=false,orig=null;
const EMO=/[\u{1F300}-\u{1FAFF}\u2600-\u27BF\uFE0F\u200D]/gu;
const clean=t=>String(t||"").replace(EMO,"").replace(/\s+/g," ").trim();
const reduced=()=>document.body.classList.contains("reduce")||(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches);
function clearHL(){if(hl){hl.classList.remove("reading");hl=null}}
/* any other code that cancels speech (leaving a quest, tapping another speaker button) also stops this reading */
if(ss&&typeof ss.cancel==="function"&&!ss.cancel.__gt){
  orig=ss.cancel.bind(ss);
  const c=function(){tok++;active=false;clearHL();return orig()};
  c.__gt=1;ss.cancel=c;
}
function labelOf(el){
  const c=el.cloneNode(true);
  c.querySelectorAll(".chip,button,.nudge,input,textarea,select").forEach(x=>x.remove());
  let t=clean(c.textContent);
  if(!/[A-Za-z0-9]/.test(t)&&!el.matches(".q-card>p,.pzseq,.answer"))t=clean(el.getAttribute("aria-label")||el.title||"");
  return t;
}
function items(){
  const root=document.getElementById("qbody");if(!root)return [];
  const vis=e=>!e.hidden&&!e.closest("[hidden]")&&e.getClientRects().length>0;
  const pick=sel=>[...root.querySelectorAll(sel)].filter(vis).map(e=>({el:e,t:e.matches(".chip,.bin,.seqc")?clean(e.textContent)||clean(e.getAttribute("aria-label")||e.title||""):labelOf(e)})).filter(x=>x.t);
  return pick(".q-card>p,.pzseq,.answer").concat(pick(".chip,.bin,.seqc"));
}
function stage(say,speakFn){
  if(!ss||typeof SpeechSynthesisUtterance==="undefined")return speakFn(say);
  const list=items();
  if(!list.length)return speakFn(say);
  tok++;const my=tok;active=true;clearHL();
  try{(orig||ss.cancel.bind(ss))()}catch(e){}
  let band="p";try{band=window.GT_API.band()}catch(e){}
  const queue=[{el:null,t:clean(say)}].concat(list);
  const run=i=>{
    if(my!==tok)return;
    if(i>=queue.length){active=false;clearHL();return}
    const it=queue[i];
    clearHL();
    if(it.el){hl=it.el;it.el.classList.add("reading");try{it.el.scrollIntoView({block:"nearest",behavior:reduced()?"auto":"smooth"})}catch(e){}}
    const u=new SpeechSynthesisUtterance(it.t);
    u.rate=band==="s"?.85:.95;u.pitch=1.1;
    let fin=false,wd=0;
    const finish=()=>{
      if(fin)return;fin=true;clearTimeout(wd);
      if(my!==tok)return;
      clearHL();
      setTimeout(()=>run(i+1),it.el?260:420);
    };
    u.onend=finish;
    u.onerror=()=>{if(my===tok){active=false;clearHL()}};
    wd=setTimeout(finish,Math.max(2500,it.t.length*130+1500));
    try{ss.speak(u)}catch(e){active=false;clearHL()}
  };
  run(0);
}
document.addEventListener("click",e=>{
  if(active&&ss&&e.target.closest&&e.target.closest("#qbody"))ss.cancel();
},true);
window.GTRead={stage};
})();
