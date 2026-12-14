/* Glimmer Trail: Time Match. Match each clock to the time that goes with it, like two halves of a puzzle card that click together.
   - Open it from the Game Room on the Play tab, or from the Time Teller path in Lessons. It uses the shared clocks.js for the drawing and wording.
   - Tap a clock, then tap its time. Or drag one onto the other. A right match clicks together, lights up and reads the time aloud ("half past three").
   - Gentle by design: no timer, no lives, no score that goes down. A wrong try shakes and gives a clue about the short and long hands; Hint shows one pair.
   - Every board is made by code, so the clocks and times are always correct. The local AI is never used for time facts.
   - Levels: 1 o'clock, 2 half past, 3 quarters, 4 five minutes, 5 any minute. "Numbers" matches 3:30, "Words" matches "half past three".
     Three clean boards in a row go up a level, a few hard ones in a row go down a level (private, on this device).
   - The first finished board each day gives +1 star. Saved in d.time (level, mode, counts, last star day). Loaded after lessons.js. */
(function(){
"use strict";
const A=()=>window.GT_API;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const C=()=>window.GTClock;
const band=()=>{try{return A().band()}catch(e){return "p"}};
const D=()=>A().D(),save=()=>{try{A().save()}catch(e){}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const reduced=()=>document.body.classList.contains("reduce")||(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const sfx=(k,...a)=>{try{if(window.GTAudio&&window.GTAudio[k])window.GTAudio[k](...a)}catch(e){}};
const tone=f=>{try{A().tone(f,.15,.07)}catch(e){}};
const say=t=>{try{if(A().readOn&&A().readOn())A().speak(String(t).replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/gu,""))}catch(e){}};
const realDay=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
let PEND=null,CUR=null,INTRO=false;
const LEVELS=[[1,"o'clock"],[2,"half past"],[3,"quarters"],[4,"5 minutes"],[5,"any minute"]];
const T=()=>{const d=D();const t=d.time=d.time||{};if(!t.lvl)t.lvl={s:1,p:2,e:3}[band()]||2;if(!t.mode)t.mode="d";t.hi=t.hi||0;t.lo=t.lo||0;t.boards=t.boards||0;t.done=t.done||{};return t};

function lessonCtx(){const L=window.GTLessons,c=L&&L.current&&L.current();return c&&PEND&&c.s===PEND&&!c.was?c:null}
/* ---------- making a board (always correct, never two the same) ---------- */
function gen(lvl,n,mode){
  const c=C(),out=[],seen=new Set();let guard=0;
  while(out.length<n&&guard++<500){
    const t=c.rnd(lvl),key=c.digital(t.h,t.m);
    if(seen.has(key))continue;
    if(lvl===1&&out.some(x=>x.h===t.h))continue;
    seen.add(key);out.push({id:out.length,h:t.h,m:t.m,txt:mode==="w"?c.words(t.h,t.m):c.digital(t.h,t.m),words:c.words(t.h,t.m)});
  }
  return out;
}
function hintFor(p){
  const hr=C().h12(p.h);
  const mm=p.m===0?"The long blue hand is on the 12, so it is o'clock.":p.m===30?"The long blue hand is on the 6, so it is half past.":p.m===15?"The long blue hand is on the 3, so it is quarter past.":p.m===45?"The long blue hand is on the 9, so it is quarter to the next hour.":`Count by fives from the 12 to find the minutes: the long blue hand shows ${p.m}.`;
  return `The short red hand is near the ${hr}. ${mm}`;
}

/* ---------- the screen ---------- */
const head=t=>`<div class="qbar"><button class="qbtn" id="pb" type="button" aria-label="Back">←</button><h2 style="margin:0;flex:1">${t}</h2><button class="qbtn" id="tm-help" type="button" aria-label="How to read a clock" title="How to read a clock">?</button></div>`;
function open(o){
  o=o||{};PEND=o.step||null;
  const v=$("#view");if(!v||!C())return;
  const t=T();
  if(o.lvl>=1&&o.lvl<=5)t.lvl=o.lvl;
  if(o.mode==="d"||o.mode==="w")t.mode=o.mode;
  save();
  INTRO=true;
  newBoard();
}
function newBoard(){
  const v=$("#view"),t=T(),c=C(),lc=lessonCtx();
  const n=band()==="s"?3:4,pairs=gen(t.lvl,n,t.mode);
  const S={pairs,matched:new Set(),sel:null,miss:0,tries:0,finished:false,top:pairs.map(p=>p.id),bot:shuf(pairs.map(p=>p.id)),dragged:false};CUR=S;
  v.innerHTML=head("Time Match 🕐")+`
  <div class="tm-top"><div class="chips tm-lv" role="group" aria-label="Level">${LEVELS.map(([l,n2])=>`<button type="button" class="chip ${l===t.lvl?"on":""}" data-l="${l}" aria-label="Level ${l}, ${n2}">${l}<small> ${n2}</small></button>`).join("")}</div>
  <div class="chips tm-md" role="group" aria-label="Match with"><button type="button" class="chip ${t.mode==="d"?"on":""}" data-m="d">🔢 Numbers</button><button type="button" class="chip ${t.mode==="w"?"on":""}" data-m="w">💬 Words</button></div></div>
  <p class="center tm-msg" id="tm-msg" role="status" aria-live="polite">Tap a clock, then tap the time that goes with it.</p>
  <div class="tm-help" id="tm-helpbox" hidden><div class="tm-hx">${c.svg(3,30,{size:120,label:"Example clock showing half past three"})}</div><p><b style="color:#ef4444">Short red hand</b> shows the hour.<br><b style="color:#2563eb">Long blue hand</b> shows the minutes.<br>The long hand on 12 is o'clock, on 6 is half past, on 3 is quarter past and on 9 is quarter to.</p></div>
  <div class="tm-row tm-clocks" id="tm-top" aria-label="Clocks"></div>
  <div class="tm-row tm-times ${t.mode==="w"?"words":""}" id="tm-bot" aria-label="Times"></div>
  <div class="tm-tray" id="tm-tray" aria-label="Matched pairs"></div>
  <div class="row tm-acts"><button class="ghost" id="tm-hint" type="button">💡 Hint</button><button class="ghost" id="tm-new" type="button">↻ New clocks</button></div>`;
  $("#pb").onclick=()=>A().go("play");
  $("#tm-help").onclick=()=>{const b=$("#tm-helpbox");b.hidden=!b.hidden};
  if(lc){const tp=$(".tm-top"),st=(window.GTLessons._STEPS||{})[lc.s]||{title:"Lesson"};if(tp)tp.innerHTML=`<div class="tm-lesson">🎓 <b>${esc(st.title)}</b> · Board ${Math.min((t.done[t.lvl+"-"+t.mode]||0)+1,2)} of 2</div>`}
  $$(".tm-lv .chip",v).forEach(b=>b.onclick=()=>{t.lvl=+b.dataset.l;t.hi=0;t.lo=0;save();newBoard()});
  $$(".tm-md .chip",v).forEach(b=>b.onclick=()=>{t.mode=b.dataset.m;save();newBoard()});
  $("#tm-new").onclick=newBoard;
  $("#tm-hint").onclick=()=>hint(S);
  paint(S);
  if(INTRO){INTRO=false;say((lc?(((window.GTLessons._STEPS||{})[lc.s]||{}).title||"Time Match")+". ":"Time Match. ")+"Match each clock with its time. Tap a clock, then tap the time that goes with it.")}
}
const msg=t=>{const e=$("#tm-msg");if(e)e.textContent=t};
function paint(S){
  const t=T(),c=C();
  const clockBtn=id=>{const p=S.pairs[id];return S.matched.has(id)?`<span class="tm-gap" aria-hidden="true"></span>`:`<button type="button" class="tm-card tm-clock ${S.sel&&S.sel.k==="c"&&S.sel.id===id?"sel":""}" data-k="c" data-id="${id}" aria-label="Clock ${S.top.indexOf(id)+1}: ${c.words(p.h,p.m)}">${c.svg(p.h,p.m,{size:86,label:""})}</button>`};
  const timeBtn=id=>{const p=S.pairs[id];return S.matched.has(id)?`<span class="tm-gap" aria-hidden="true"></span>`:`<button type="button" class="tm-card tm-time ${S.sel&&S.sel.k==="t"&&S.sel.id===id?"sel":""}" data-k="t" data-id="${id}"><span class="${t.mode==="w"?"tm-w":"tm-d"}">${esc(p.txt)}</span></button>`};
  $("#tm-top").innerHTML=S.top.map(clockBtn).join("");
  $("#tm-bot").innerHTML=S.bot.map(timeBtn).join("");
  bind(S);
}
function bind(S){
  $$(".tm-card").forEach(b=>{
    b.onclick=()=>{if(S.dragged){S.dragged=false;return}tap(S,b.dataset.k,+b.dataset.id)};
    b.onpointerdown=e=>startDrag(S,b,e);
  });
}
function tap(S,k,id){
  if(S.matched.has(id))return;
  tone(k==="c"?440:520);
  if(!S.sel||S.sel.k===k&&S.sel.id!==id||S.sel.k===k){S.sel={k,id};paint(S);
    const p=S.pairs[id];{const m=k==="c"?"Now tap the time that goes with this clock.":"Now tap the clock that goes with this time.";msg(m);say(m)}return}
  attempt(S,S.sel.k==="c"?S.sel.id:id,S.sel.k==="c"?id:S.sel.id);
}
function attempt(S,clockId,timeId){
  S.tries++;
  if(clockId===timeId)return match(S,clockId);
  S.miss++;S.sel=null;
  const cb=$(`.tm-clock[data-id="${clockId}"]`),tb=$(`.tm-time[data-id="${timeId}"]`);
  [cb,tb].forEach(x=>{if(x){x.classList.add("shake");x.classList.remove("sel");setTimeout(()=>x&&x.classList.remove("shake"),420)}});
  tone(220);
  {const m="Not a match yet. "+hintFor(S.pairs[clockId]);msg(m);say(m)}
}
function match(S,id){
  const p=S.pairs[id],c=C();
  S.matched.add(id);S.sel=null;
  sfx("cue","done");tone(660);setTimeout(()=>tone(880),110);
  const tray=$("#tm-tray");
  tray.insertAdjacentHTML("beforeend",`<div class="tm-joined ${reduced()?"":"pop"}"><div class="tm-jc">${c.svg(p.h,p.m,{size:64,label:""})}</div><div class="tm-jt ${T().mode==="w"?"w":""}">${esc(c.digital(p.h,p.m))}<small>${esc(p.words)}</small></div></div>`);
  paint(S);
  msg(`Yes! ${p.words}. ✨`);say(p.words);
  setTimeout(()=>{if(!S.finished&&S.matched.size===S.pairs.length){S.finished=true;finish(S)}},reduced()?0:350);
}
function hint(S){
  const left=S.pairs.filter(p=>!S.matched.has(p.id));if(!left.length)return;
  const p=left[Math.floor(Math.random()*left.length)];
  $$(`[data-id="${p.id}"]`).forEach(x=>{if(x.classList.contains("tm-card")){x.classList.add("hint");setTimeout(()=>x.classList.remove("hint"),2600)}});
  {const m="Try these two. "+hintFor(p);msg(m);say(m)}
}
function finish(S){
  const t=T(),d=D(),key=t.lvl+"-"+t.mode;
  t.boards++;t.done[key]=(t.done[key]||0)+1;
  const clean=S.miss<=1,hard=S.miss>=4;
  let extra="";
  const lc=lessonCtx();
  if(lc){}else if(clean){t.hi++;t.lo=0}else if(hard){t.lo++;t.hi=0}else{t.hi=0;t.lo=0}
  let lvlMsg="";
  if(!lc&&t.hi>=3&&t.lvl<5){t.lvl++;t.hi=0;lvlMsg=` Level up! Now level ${t.lvl}: ${LEVELS[t.lvl-1][1]}.`}
  else if(!lc&&t.lo>=3&&t.lvl>1){t.lvl--;t.lo=0;lvlMsg=" Glim made the clocks a little easier. Mistakes help brains grow!"}
  const day=realDay();
  if(t.star!==day){t.star=day;d.stars=(d.stars||0)+1;extra=" +1 ⭐";try{A().chrome()}catch(e){}}
  save();try{if(window.GTLog)window.GTLog.add("time_match",key,{miss:S.miss})}catch(e){}
  try{A().confetti()}catch(e){}
  if(lc){
    const need=2,n=t.done[key]||0;
    if(n>=need){msg(`You matched them all!${extra} Lesson complete! ✨`);say("You matched them all! Lesson complete!");try{window.GTLessons.complete(lc.s)}catch(e){}}
    else{msg(`Board ${n} of ${need} done!${extra} The next clocks are coming up…`);say("Great! Here are the next clocks.");const my=S;setTimeout(()=>{if(PEND===lc.s&&CUR===my&&$("#tm-top"))newBoard()},2300)}
    return;
  }
  msg(`You matched them all!${extra}${lvlMsg}`);say("You matched them all!");
  const tray=$("#tm-tray");
  tray.insertAdjacentHTML("afterend",`<div class="center"><button class="big" id="tm-next" type="button">Next clocks ▶</button></div>`);
  $("#tm-next").onclick=newBoard;
  const nb=$("#tm-next");if(nb)try{nb.focus({preventScroll:true})}catch(e){}
}

/* ---------- dragging (optional: tapping always works) ---------- */
function startDrag(S,b,e){
  if(e.button>0||S.matched.has(+b.dataset.id))return;
  const x0=e.clientX,y0=e.clientY;let ghost=null,over=null;
  const k=b.dataset.k,id=+b.dataset.id;
  const move=ev=>{
    const dx=ev.clientX-x0,dy=ev.clientY-y0;
    if(!ghost&&Math.hypot(dx,dy)>10){
      ghost=b.cloneNode(true);ghost.classList.add("tm-ghost");ghost.removeAttribute("id");
      const r=b.getBoundingClientRect();ghost.style.width=r.width+"px";ghost.style.height=r.height+"px";document.body.appendChild(ghost);b.classList.add("lift");S.dragged=true;
    }
    if(ghost){
      ghost.style.left=(ev.clientX-ghost.offsetWidth/2)+"px";ghost.style.top=(ev.clientY-ghost.offsetHeight/2)+"px";
      ghost.style.display="none";const el=document.elementFromPoint(ev.clientX,ev.clientY);ghost.style.display="";
      const tgt=el&&el.closest?el.closest(".tm-card"):null;
      const ok=tgt&&tgt.dataset.k!==k?tgt:null;
      if(over!==ok){if(over)over.classList.remove("over");over=ok;if(over)over.classList.add("over")}
    }
  };
  const up=()=>{
    document.removeEventListener("pointermove",move);document.removeEventListener("pointerup",up);document.removeEventListener("pointercancel",up);
    if(ghost){ghost.remove();b.classList.remove("lift");if(over){over.classList.remove("over");const oid=+over.dataset.id;if(!S.matched.has(oid))attempt(S,k==="c"?id:oid,k==="c"?oid:id)}setTimeout(()=>{S.dragged=false},0)}
  };
  document.addEventListener("pointermove",move);document.addEventListener("pointerup",up);document.addEventListener("pointercancel",up);
}

/* ---------- the tile in the Game Room, and the lessons ---------- */
function decoratePlay(){
  const v=$("#view");if(!v||!A()||!A().D)return;
  const h=$$("h2",v).find(x=>/Game Room/.test(x.textContent));if(!h)return;
  let tiles=h.nextElementSibling;while(tiles&&!(tiles.classList&&tiles.classList.contains("tiles")))tiles=tiles.nextElementSibling;
  if(!tiles||tiles.querySelector('[data-s="time"]'))return;
  const b=document.createElement("button");b.className="tile";b.dataset.s="time";b.innerHTML="<span>🕐</span>Time Match<small>Clocks &amp; time</small>";b.onclick=()=>open();tiles.appendChild(b);
}
let reg=false;
function regLessons(){
  const Ls=window.GTLessons;if(reg||!Ls||!Ls.addStep)return reg;
  const n=(l,m)=>(((D().time||{}).done)||{})[l+"-"+m]||0;
  const st=(id,title,e,lvl,m,tiers,why)=>Ls.addStep({id,title,e,why,dom:"mind",tiers,prog:()=>[Math.min(2,n(lvl,m)),2],done:()=>n(lvl,m)>=2,go:()=>open({lvl,mode:m,step:id}),avail:()=>!!C()});
  st("t_oclock","O'clock","🕐",1,"d",null,"Match clocks to times on the hour.");
  st("t_half","Half past","🕧",2,"d",null,"The long hand on the 6 means half past.");
  st("t_quarter","Quarter past and to","🕒",3,"d",["p","e"],"The long hand on 3 or 9.");
  st("t_five","Five-minute steps","🕔",4,"d",["p","e"],"Count by fives around the clock.");
  st("t_words","Say the time in words","💬",3,"w",["p","e"],"Match clocks to words like \"quarter to four\".");
  st("t_any","Any minute","⏱️",5,"d",["e"],"Read the exact minute.");
  Ls.addPath({id:"time",title:"Time Teller",e:"⏰",color:"#fdba74",blurb:"Read analog clocks and match them to digital times and words.",steps:["t_oclock","t_half","t_quarter","t_five","t_words","t_any"]});
  reg=true;return true;
}
function start(){
  const v=$("#view");
  if(v){new MutationObserver(decoratePlay).observe(v,{childList:true});decoratePlay()}
  let n=0;const iv=setInterval(()=>{if(regLessons()||++n>50)clearInterval(iv)},100);regLessons();
}
window.GTTimeMatch={open,gen,hintFor};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
