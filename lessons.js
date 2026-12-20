/* Glimmer Trail: Lessons. A tab of learning paths: short, ordered trails of lessons you can follow, or ignore and jump around in.
   - Every path is open to everyone, always. Nothing is locked. The paths for your age band come first ("For you"), the rest are under "More paths".
   - A path is just a list of lesson ids. Each lesson (a "step") is a small object: how to open it, and how to tell it is done from data already saved
     (a finished quest, traced letters, solved puzzles). So progress is never entered by hand and never goes out of date.
   - "Just for me" is a built-in fallback path. It needs no AI: it takes the next unfinished lesson from each path for your age band and mixes heart, mind, body and skills.
   - While you are inside a lesson that was opened from a path, a small bar offers "Path" and "Next lesson", and the lesson's own Back button returns to the path.
   - Quests (the lessons on the map) work the same way when opened from a path: the bar stays, finishing one (even a replay) shows the same "Lesson complete" popup with "Up next" and the countdown,
     and the quest's own Back and "Back to my path" buttons return to the path. A quest is seen as finished when its saved count goes up. The popup waits until the quest's results have been read aloud.
   - Other modules add lessons and paths with GTLessons.addStep(...) and GTLessons.addPath(...). Time Match and the grown-ups' AI path builder will use these.
     Paths made by AI can only choose from lessons that exist here (by id), so the AI never writes lesson content.
   Saves only d.lessons: the last lesson opened, and which whole paths were finished (for one star bonus each). Loaded after storymaker.js. */
(function(){
"use strict";
const A=()=>window.GT_API;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const band=()=>{try{return A().band()}catch(e){return "p"}};
const D=()=>A().D(),save=()=>{try{A().save()}catch(e){}};
/* data.js declares GT with const, which is NOT a property of window, so it must be read as the plain name GT */
const GTD=()=>{try{if(typeof GT!=="undefined")return GT}catch(e){}return window.GT||null};
const BANDS=()=>(GTD()&&GTD().BANDS)||{};
const tierLabel=t=>{const b=BANDS()[t];return b?b.emoji+" "+b.label:String(t)};
const L=()=>{const d=D();d.lessons=d.lessons||{last:null,done:{}};d.lessons.done=d.lessons.done||{};return d.lessons};
const say=t=>{try{if(A().readOn&&A().readOn())A().speak(String(t).replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/gu,""))}catch(e){}};
const log=(k,id,x)=>{try{if(window.GTLog)window.GTLog.add(k,id,x||{})}catch(e){}};

/* ---------- lessons (steps) ---------- */
const STEPS={};
function addStep(s){
  if(!s||typeof s.id!=="string"||!s.id||typeof s.go!=="function"||typeof s.done!=="function")return false;
  STEPS[s.id]=Object.assign({e:"⭐",dom:"skills",title:s.id,why:""},s);return true;
}
const doneQ=id=>{try{return !!(D().done||{})[id]}catch(e){return false}};
/* what a child sees under a lesson: the short line written for their age (GT.KID, kidtext.js), or the older wording */
const whyOf=s=>{try{const k=s.qid&&GTD()&&GTD().KID&&GTD().KID[s.qid];if(k)return "Practice "+(k[band()]||k.p)}catch(e){}return s.why||""};
function addQuestSteps(){
  const qs=(GTD()&&GTD().QUESTS)||[];
  qs.forEach(q=>addStep({id:"q_"+q.id,qid:q.id,title:q.title,e:q.emoji,why:q.skill,dom:q.domain,done:()=>doneQ(q.id),count:()=>{try{return ((D().done||{})[q.id]||{}).count||0}catch(e){return 0}},go:()=>A().go("quest",q.id)}));
}
const trMap=()=>((D().trace||{}).done)||{};
const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>String(a+i));
function addTrace(id,title,e,chars,why){
  addStep({id,title,e,why,dom:"skills",
    prog:()=>{const m=trMap();return [chars.filter(c=>m[c]).length,chars.length]},
    done:()=>{const m=trMap();return chars.every(c=>m[c])},
    go:()=>window.GTTrace.run?window.GTTrace.run(chars):window.GTTrace.open(),avail:()=>!!(window.GTTrace&&window.GTTrace.open)});
}
function addBuiltInSteps(){
  addQuestSteps();
  addTrace("tr_pre","Warm-up shapes","✏️",["~down","~across","~circle","~cross","~slide","~square","~triangle","~zigzag","~wave","~hills"],"Lines and shapes warm up your writing hand.");
  addTrace("tr_straight","Straight-line letters","🔤",[..."LFEHTI"],"The easiest letters first: L, F, E, H, T, I.");
  addTrace("tr_curvy","Lines and curves","🔡",[..."DBPUJ"],"Letters that mix straight lines and curves.");
  addTrace("tr_curves","Curvy letters","🌀",[..."COGQS"],"Round letters: C, O, G, Q, S.");
  addTrace("tr_slants","Slanted letters","📐",[..."RAKMNVWXYZ"],"Letters with slanted lines.");
  addTrace("tr_num","Numbers 0 to 9","🔢",[..."0123456789"],"Write every number from 0 to 9.");
  addTrace("tr_teen","Numbers 10 to 20","🔟",range(10,20),"Two-digit numbers.");
  addStep({id:"tr_name",title:"Write my name",e:"⭐",why:"Trace every letter of your own name.",dom:"skills",
    done:()=>Object.keys(((D().trace||{}).names)||{}).length>0,go:()=>window.GTTrace.open(),avail:()=>!!(window.GTTrace&&window.GTTrace.open)});
  addStep({id:"lab_5",title:"Pattern Lab: solve 5",e:"🔬",why:"Find the rule that makes a pattern.",dom:"mind",tiers:["p","e"],
    prog:()=>[Math.min(5,((D().lab||{}).solved)||0),5],done:()=>(((D().lab||{}).solved)||0)>=5,
    go:()=>window.GTLab.open("lab"),avail:()=>!!(window.GTLab&&window.GTLab.open)});
  addStep({id:"cube_1",title:"Solve a Puzzle Cube",e:"🧊",why:"Plan your turns and solve it by yourself.",dom:"mind",tiers:["p","e"],
    done:()=>Object.keys(((D().cube||{}).solved)||{}).length>0,go:()=>window.GTCube.open(),avail:()=>!!(window.GTCube&&window.GTCube.open)});
}

/* ---------- paths ---------- */
const PATHS=[];
function addPath(def){
  if(!def||typeof def.id!=="string"||!def.id||!Array.isArray(def.steps)||def.steps.length<1)return false;
  const p=Object.assign({e:"🧭",color:"#c4b5fd",blurb:"",tiers:["s","p","e"]},def,{title:String(def.title||def.id).slice(0,40),blurb:String(def.blurb||"").slice(0,120),steps:def.steps.filter(x=>typeof x==="string")});
  const i=PATHS.findIndex(x=>x.id===p.id);if(i>=0)PATHS[i]=p;else PATHS.push(p);return true;
}
function addBuiltInPaths(){
  addPath({id:"heart",title:"Heart & Calm",e:"💗",color:"#f9a8d4",blurb:"Feelings, kindness and calm.",steps:["q_breathe","q_nameit","q_kindheart","q_thankjar","q_tryagain"]});
  addPath({id:"mind",title:"Curious Mind",e:"🧠",color:"#c4b5fd",blurb:"Notice, wonder, ask why and remember.",steps:["q_notice","q_wonder","q_askwhy","q_teach","q_memory","q_focus","q_sortit"]});
  addPath({id:"body",title:"Moving Body",e:"💪",color:"#86efac",blurb:"Stretch, move like animals and tap a beat.",steps:["q_stretch","q_moves","q_beat"]});
  addPath({id:"letters",title:"Letters & Numbers",e:"✏️",color:"#fcd34d",blurb:"Trace shapes, letters and numbers, then your own name.",tiers:["s","p"],steps:["tr_pre","tr_straight","tr_curvy","tr_curves","tr_slants","tr_num","tr_teen","tr_name"]});
  addPath({id:"thinking",title:"Thinking Games",e:"🧩",color:"#7dd3fc",blurb:"Sort, spot, find patterns and solve puzzles.",tiers:["p","e"],steps:["q_sortit","q_focus","lab_5","cube_1"]});
}
const tier=()=>band();
const fits=(x,t)=>!x.tiers||x.tiers.includes(t);
function stepsOf(path){
  const t=tier(),all=path.steps.map(id=>STEPS[id]).filter(s=>s&&(!s.avail||s.avail()));
  const mine=all.filter(s=>fits(s,t));
  return mine.length?mine:all;
}
function progress(path){
  const ss=stepsOf(path),n=ss.filter(s=>{try{return s.done()}catch(e){return false}}).length;
  return {n,total:ss.length,steps:ss,complete:ss.length>0&&n===ss.length};
}
/* The fallback brain: no AI. Next unfinished lesson from each path for this age, mixed across heart, mind, body and skills. */
function personal(){
  const t=tier(),fromPaths=PATHS.filter(p=>p.id!=="me"&&fits(p,t));
  const queue=fromPaths.map(p=>{const pr=progress(p);return pr.steps.filter(s=>!s.done())}).filter(q=>q.length);
  const order=["heart","mind","body","skills"],picked=[],seen=new Set();
  let guard=0;
  while(picked.length<5&&queue.some(q=>q.length)&&guard++<40){
    for(const dom of order){
      if(picked.length>=5)break;
      const q=queue.find(x=>x.length&&x[0].dom===dom&&!seen.has(x[0].id))||null;
      if(q){const s=q.shift();seen.add(s.id);picked.push(s.id)}
    }
    if(!queue.some(q=>q.length&&!seen.has(q[0].id))){
      const left=queue.find(q=>q.length);if(!left)break;
      while(left.length&&picked.length<5){const s=left.shift();if(!seen.has(s.id)){seen.add(s.id);picked.push(s.id)}}
    }
  }
  return {id:"me",title:"Just for me",e:"✨",color:"#fde68a",blurb:picked.length?"The best next steps for you, picked from every path.":"You finished every lesson for your age. Replay any of them!",tiers:["s","p","e"],steps:picked,dynamic:true};
}
const PATH=id=>id==="me"?personal():PATHS.find(p=>p.id===id);

/* ---------- opening a lesson ---------- */
let CTX=null,launching=false,doneT=0,cdT=0;
const CFG={secs:5,gap:900,questSecs:8,questGap:2600};
/* after "Play this again" the quest may run as an adventure (no quest screen for a while), so the path is kept for up to this long */
const HOLD_MS=20*60*1000;
const autoOn=()=>{try{return A().S().settings.autoNext!==false}catch(e){return true}};
function clearCtx(){if(CTX&&CTX.iv)clearInterval(CTX.iv);clearTimeout(doneT);clearInterval(cdT);const d=$("#ls-done");if(d)d.remove();CTX=null;const b=$("#ls-bar");if(b)b.remove();document.body.classList.remove("ls-has-bar")}
function launch(path,s,keep){
  const l=L();l.last={p:path.id,s:s.id};save();log("lesson",s.id,{p:path.id});
  launching=true;clearTimeout(doneT);clearInterval(cdT);if(CTX&&CTX.iv)clearInterval(CTX.iv);{const o=$("#ls-done");if(o)o.remove()}
  const ids=keep?keep.slice():progress(path).steps.map(x=>x.id);if(!ids.includes(s.id))ids.push(s.id);
  const isQ=typeof s.count==="function";
  let was=false;if(!isQ){try{was=!!s.done()}catch(e){}}
  let c0=0;if(isQ){try{c0=s.count()}catch(e){}}
  CTX={path:path.id,title:path.title,s:s.id,ids,was,q:isQ,c0,gone:0,fired:false,iv:setInterval(watch,700)};
  try{s.go()}catch(e){clearCtx();launching=false;try{A().toast("That lesson is not available right now.")}catch(e2){}return}
  Promise.resolve().then(()=>{launching=false});
  showBar(path,s);
}
function nextOf(){
  if(!CTX)return null;
  const list=CTX.ids.map(id=>STEPS[id]).filter(x=>x&&(!x.avail||x.avail()));
  const i=list.findIndex(x=>x.id===CTX.s),open=x=>{try{return !x.done()}catch(e){return true}};
  return list.slice(i+1).find(open)||list.slice(0,Math.max(0,i)).find(open)||null;
}
function watch(){
  if(!CTX||launching||CTX.fired)return;
  const s=STEPS[CTX.s];
  if(CTX.q){
    let n=0;try{n=s.count()}catch(e){}
    if(n>CTX.c0){questDone();return}
    if($(".qwrap")){CTX.hold=0;CTX.gone=0}
    else if($("#ls-done")||(CTX.hold&&Date.now()<CTX.hold))CTX.gone=0;
    else if(++CTX.gone>=3)clearCtx();
    return;
  }
  if(CTX.was)return;
  let d=false;try{d=!!(s&&s.done())}catch(e){}
  if(d)finish(CTX.s);
}
function questDone(){
  const c=CTX;c.fired=true;
  const m=$("#mapb");if(m)m.textContent="Back to my path";
  const nb=$("#nxt");if(nb){const nx=nextOf();nb.hidden=false;nb.textContent=nx?"Next lesson: "+nx.e+" "+nx.title:"See my path"}
  const wait=n=>{
    if(CTX!==c)return;
    let sp=false;try{sp=!!(window.speechSynthesis&&window.speechSynthesis.speaking)}catch(e){}
    if(sp&&n<20){doneT=setTimeout(()=>wait(n+1),600);return}
    showDone();
  };
  doneT=setTimeout(()=>wait(0),CFG.questGap);
}
function waitSpeech(c,n){
  if(CTX!==c)return;
  let sp=false;try{sp=!!(window.speechSynthesis&&window.speechSynthesis.speaking)}catch(e){}
  if(sp&&n<20){doneT=setTimeout(()=>waitSpeech(c,n+1),600);return}
  c.pend=false;showDone();
}
/* explicit = the lesson itself reported it finished (GTLessons.complete), so replays count too */
function finish(id,explicit){
  if(!CTX||CTX.s!==id)return;
  if(CTX.fired){if(!explicit||CTX.pend||$("#ls-done")||Date.now()-(CTX.at||0)<4000)return}
  else if(CTX.was&&!explicit)return;
  CTX.fired=true;CTX.pend=true;CTX.at=Date.now();const c=CTX;
  clearTimeout(doneT);
  doneT=setTimeout(()=>waitSpeech(c,0),CFG.gap);
}
function showDone(){
  const c=CTX;if(!c)return;
  const path=PATH(c.path)||{id:c.path,title:c.title||"this path",steps:c.ids},nx=nextOf();
  const old=$("#ls-done");if(old)old.remove();
  const el=document.createElement("div");el.id="ls-done";el.className="ls-done";el.setAttribute("role","alertdialog");el.setAttribute("aria-live","assertive");el.setAttribute("aria-label","Lesson complete");
  el.innerHTML=`<div class="ls-dc"><div class="ls-de" aria-hidden="true">🎉</div><b>${nx?"Lesson complete!":"You finished the path!"}</b><span>${nx?"Up next: "+nx.e+" "+esc(nx.title):esc(c.title||"")}</span><div class="ls-dr"><button type="button" class="big" id="ls-go"></button><button type="button" class="ghost" id="ls-stay">${nx?"Stay here":"Keep playing"}</button></div></div>`;
  document.body.appendChild(el);
  let left=autoOn()?(c.q?CFG.questSecs:CFG.secs):0;
  const label=()=>{$("#ls-go").textContent=(nx?"Go ▶":"See my path")+(left>0?" ("+left+")":"")};
  const go=()=>{clearInterval(cdT);el.remove();if(nx)launch(path,nx,c.ids);else{clearCtx();openPath(c.path)}};
  label();$("#ls-go").onclick=go;
  $("#ls-stay").onclick=()=>{clearInterval(cdT);el.remove()};
  say(nx?"Lesson complete! Up next: "+nx.title:"You finished the path!");
  try{$("#ls-go").focus({preventScroll:true})}catch(e){}
  if(left>0)cdT=setInterval(()=>{left--;if(left<=0)go();else label()},1000);
}
function showBar(path,s){
  const total=CTX?CTX.ids.length:progress(path).total,i=CTX?CTX.ids.indexOf(s.id):0;
  let b=$("#ls-bar");if(b)b.remove();
  b=document.createElement("div");b.id="ls-bar";b.className="ls-pathbar";b.setAttribute("role","region");b.setAttribute("aria-label","Learning path");
  b.innerHTML=`<button type="button" class="ls-pb" data-a="path" aria-label="Back to the path">☰</button><span class="ls-pt"><b>${esc(s.title)}</b><small>Lesson ${Math.max(1,i+1)} of ${total} · ${esc(path.title)}</small></span><button type="button" class="ls-pb next" data-a="next">${nextOf()?"Next ▶":"Finish ✓"}</button>`;
  document.body.appendChild(b);document.body.classList.add("ls-has-bar");
  const nav=document.getElementById("nav"),h=nav&&getComputedStyle(nav).display!=="none"?nav.offsetHeight:0;b.style.bottom=h+"px";
  $('[data-a="path"]',b).onclick=()=>{clearCtx();openPath(path.id)};
  $('[data-a="next"]',b).onclick=()=>{
    const nx=nextOf(),keep=CTX&&CTX.ids;
    if(nx)launch(path,nx,keep);else{clearCtx();openPath(path.id)}
  };
}
function openPath(id){try{A().go("lessons",{path:id})}catch(e){}}

/* ---------- screens ---------- */
const head=t=>`<div class="qbar"><button class="qbtn" id="ls-back" type="button" aria-label="Back">←</button><h2 style="margin:0;flex:1">${t}</h2></div>`;
function card(p,showTier){
  const pr=progress(p),pct=pr.total?Math.round(pr.n/pr.total*100):0;
  return `<button type="button" class="ls-card" data-p="${esc(p.id)}" style="--c:${esc(p.color)}" aria-label="${esc(p.title)}. ${pr.n} of ${pr.total} lessons done"><span class="ls-e" aria-hidden="true">${p.e}</span><span class="ls-t"><b>${esc(p.title)}</b><small>${esc(p.blurb)}</small>${p.custom?'<small class="ls-tier">Made by a grown-up ✨</small>':""}${showTier?`<small class="ls-tier">For ${p.tiers.map(tierLabel).join(", ")}</small>`:""}<i class="ls-prog" aria-hidden="true"><b style="width:${pct}%"></b></i></span><em class="ls-n">${pr.n}/${pr.total}</em></button>`;
}
function home(){
  const v=$("#view"),t=tier(),l=L();
  const mine=PATHS.filter(p=>fits(p,t)),other=PATHS.filter(p=>!fits(p,t));
  const me=personal();
  let cont="";
  const last=l.last&&PATH(l.last.p);
  if(last){
    const pr=progress(last),nx=pr.steps.find(s=>!s.done());
    if(nx)cont=`<button type="button" class="ls-cont" id="ls-cont"><span aria-hidden="true">${nx.e}</span><span><b>Continue: ${esc(nx.title)}</b><small>${esc(last.title)}</small></span><em aria-hidden="true">▶</em></button>`;
  }
  v.innerHTML=head("Lessons 🎓")+`<p class="muted ls-intro">Pick a path and follow it, or jump to any lesson you like. Every path is open.</p>${cont}
  <h3 class="ls-h">For ${esc(tierLabel(t))}</h3>${card(me,false)}${mine.map(p=>card(p,false)).join("")}
  ${other.length?`<h3 class="ls-h">More paths to explore</h3>${other.map(p=>card(p,true)).join("")}`:""}`;
  $("#ls-back").onclick=()=>A().go("map");
  $$(".ls-card",v).forEach(b=>b.onclick=()=>openPath(b.dataset.p));
  const c=$("#ls-cont");if(c)c.onclick=()=>{const pth=PATH(l.last.p),nx=pth&&progress(pth).steps.find(s=>!s.done());if(pth&&nx)launch(pth,nx)};
}
function pathView(path){
  const v=$("#view"),pr=progress(path),pct=pr.total?Math.round(pr.n/pr.total*100):0;
  const nxt=pr.steps.find(s=>!s.done());
  let cele="";
  if(pr.complete&&!path.dynamic){
    const l=L();
    if(!l.done[path.id]){
      l.done[path.id]=1;const d=D();d.stars=(d.stars||0)+2;save();try{A().chrome();A().confetti();A().toast("You finished "+path.title+"! +2 ⭐")}catch(e){}
      log("lesson_path",path.id);
    }
    cele=`<div class="nudge ok ls-cele">You finished this path! 🎉 You can replay any lesson.</div>`;
  }
  v.innerHTML=head(`${path.e} ${esc(path.title)}`)+`<p class="muted ls-intro">${esc(path.blurb)}</p>
  <div class="ls-big" style="--c:${esc(path.color)}"><i class="ls-prog" role="img" aria-label="${pr.n} of ${pr.total} lessons done"><b style="width:${pct}%"></b></i><small>${pr.n} of ${pr.total} lessons done</small></div>${cele}
  ${pr.steps.length?`<ol class="ls-trail">${pr.steps.map((s,i)=>{
    const dn=s.done(),isNext=nxt&&nxt.id===s.id,pg=s.prog?s.prog():null;
    return `<li class="ls-step ${dn?"done":""} ${isNext?"next":""}"><button type="button" data-s="${esc(s.id)}" aria-label="${esc(s.title)}${dn?", done":isNext?", up next":""}"><span class="ls-dot" aria-hidden="true">${dn?"⭐":s.e}</span><span class="ls-st"><b>${esc(s.title)}</b><small>${esc(whyOf(s))}${pg&&!dn?` · ${pg[0]} of ${pg[1]}`:""}</small></span>${isNext?`<em class="ls-go">Start</em>`:dn?`<em class="ls-go quiet">Again</em>`:`<em class="ls-go quiet">Open</em>`}</button></li>`}).join("")}</ol>`
   :`<p class="muted center">No lessons here yet.</p>`}`;
  $("#ls-back").onclick=()=>openPath("");
  $$(".ls-step button",v).forEach(b=>b.onclick=()=>{const s=STEPS[b.dataset.s];if(s)launch(path,s)});
  if(path.dynamic&&nxt)say("Here are the best next steps for you.");
}
function view(p){
  clearCtx();
  const v=$("#view");if(!v)return;
  const id=p&&typeof p==="object"?p.path:null,path=id?PATH(id):null;
  if(path)pathView(path);else home();
}

/* ---------- wiring ---------- */
function injectSwitch(){
  const sec=$("#pl-sec");if(!sec||$("#ls-auto",sec)||!A()||!A().S)return;
  const on=autoOn();
  sec.insertAdjacentHTML("beforeend",`<div class="switch" style="margin-top:8px"><span>Move on by itself (lessons and tracing)</span><button id="ls-auto" class="${on?"on":""}" type="button">${on?"On":"Off"}</button></div>`);
  $("#ls-auto").onclick=e=>{const s=A().S().settings;s.autoNext=s.autoNext===false;A().save();const o=s.autoNext!==false,b=e.currentTarget;b.textContent=o?"On":"Off";b.classList.toggle("on",o)};
}

/* quests opened from a path: their own Back and Back to my path buttons lead to the path */
document.addEventListener("click",e=>{
  if(!CTX||!CTX.q||!e.target||!e.target.closest)return;
  const t=e.target.closest("#mapb,#leave,#qback,#again,#nxt");if(!t)return;
  if(t.id==="again"){clearTimeout(doneT);clearInterval(cdT);const o=$("#ls-done");if(o)o.remove();CTX.fired=false;CTX.gone=0;CTX.hold=Date.now()+HOLD_MS;try{CTX.c0=STEPS[CTX.s].count()}catch(x){}return}
  if(t.id==="nxt"){
    e.preventDefault();e.stopImmediatePropagation();
    const c=CTX,nx=nextOf(),path=PATH(c.path)||{id:c.path,title:c.title||"this path",steps:c.ids};
    clearTimeout(doneT);clearInterval(cdT);const o=$("#ls-done");if(o)o.remove();
    if(nx)launch(path,nx,c.ids);else{clearCtx();openPath(c.path)}
    return;
  }
  if(t.id==="qback"){const at=$$("#qdots i").findIndex(i=>i.classList.contains("now"));if(at>0)return}
  e.preventDefault();e.stopImmediatePropagation();
  const id=CTX.path;clearCtx();openPath(id);
},true);

function wire(){
  const a=A();if(!a||!a.go||a.__ls)return false;
  const orig=a.go;
  a.go=function(v,p){
    if(CTX&&!launching){
      if(v==="play"){const id=CTX.path;clearCtx();return orig.call(this,"lessons",{path:id})}
      if(v!=="lessons")clearCtx();
    }
    return orig.apply(this,arguments);
  };
  a.__ls=1;
  ["nav","top"].forEach(id=>{const el=document.getElementById(id);if(el)el.addEventListener("click",()=>{if(CTX&&!launching)clearCtx()},true)});
  return true;
}
function start(){const vw=$("#view");if(vw)new MutationObserver(injectSwitch).observe(vw,{childList:true});let n=0;const t=setInterval(()=>{if(wire()||++n>50)clearInterval(t)},100);wire()}
function removePath(id){const i=PATHS.findIndex(p=>p.id===id&&p.custom);if(i<0)return false;PATHS.splice(i,1);return true}
addBuiltInSteps();addBuiltInPaths();
window.GTLessons={view,addStep,addPath,removePath,complete:id=>finish(id,true),current:()=>CTX?{p:CTX.path,s:CTX.s,was:CTX.was}:null,_cfg:CFG,steps:()=>Object.values(STEPS).filter(s=>!s.avail||s.avail()).map(s=>({id:s.id,title:s.title,e:s.e,dom:s.dom,tiers:s.tiers||null})),paths:()=>PATHS.slice(),personal,progress,launch,_STEPS:STEPS};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
