/* Glimmer Trail: Trace & Write. Warm up with lines and shapes, then trace capital letters A to Z, numbers (0 to 9, 10 to 20, tens) and your own name.
   - Each character shows numbered start dots and arrows, and a helper hand can show how it is written ("Show me").
   - Follow the path to paint it in. It is forgiving: Seedlings get a wide path, Explorers a narrower one. No timers, no scores that go down.
   - Warm-up shapes come first, in the order hands learn them: down, across, circle, cross, slide, square, triangle, zigzag, wave, hills.
   - Pick a letter from the groups handwriting teachers use (straight lines first), or run the whole alphabet A to Z, or count 0 to 20 in order.
   - "My name" traces the letters of a name one after another. Each letter comes with a picture word and each number with things to count.
   - When a character is finished, a Next button floats over the bottom of the board, so the page never grows or scrolls.
   - After each character, the board moves on by itself after a short pause (a thin bar on the Next button shows the time left, Stay holds it, Next goes now). It waits for read-aloud to finish, never loops, and flows on into the next section; it can be turned off in Grown-ups, Settings.
   Stars: +1 for each new character (shape, letter or number) the first time, +1 for finishing a section (warm-ups, each letter group, 0-9, 10-20, tens), +2 for the whole alphabet and for 0 to 20,
   +1 for each of your first 5 different names, and the first finish each day still gives +1. Repeats never earn more. Saved in d.trace (what is done, sections, stars earned, the last name).
   The Trace tile shows on the Play tab for Seedlings and Sprouts (Explorers when "Show all games" is on). Loaded after snowday.js. */
(function(){
"use strict";
const A=()=>window.GT_API;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const NS="http://www.w3.org/2000/svg";
const band=()=>{try{return A().band()}catch(e){return "p"}};
const D=()=>A().D(),save=()=>{try{A().save()}catch(e){}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const reduced=()=>document.body.classList.contains("reduce")||(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const sfx=(k,...a)=>{try{if(window.GTAudio&&window.GTAudio[k])window.GTAudio[k](...a)}catch(e){}};
const tick=f=>{try{A().tone(f,.08,.05)}catch(e){}};
const realDay=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const dist=(x,y,p)=>Math.hypot(x-p[0],y-p[1]);
const autoOn=()=>{try{return A().S().settings.autoNext!==false}catch(e){return true}};
const speaking=()=>{try{return !!(window.speechSynthesis&&window.speechSynthesis.speaking)}catch(e){return false}};

/* Each character is a list of strokes, drawn in a 100 x 140 box. The first point of a stroke is where to start.
   Numbers with more than one digit put the digits side by side. Warm-up shapes start with ~. */
const GL={"A":["M50 15 L15 125","M50 15 L85 125","M28 88 L72 88"],"B":["M20 15 V125","M20 15 H52 C86 15 86 68 52 68 H20","M20 68 H56 C94 68 94 125 56 125 H20"],"C":["M84 34 C72 6 14 8 14 70 C14 132 72 134 84 106"],"D":["M20 15 V125","M20 15 H46 C96 15 96 125 46 125 H20"],"E":["M20 15 V125","M20 15 H80","M20 70 H70","M20 125 H80"],"F":["M20 15 V125","M20 15 H80","M20 70 H70"],"G":["M84 34 C72 6 14 8 14 70 C14 132 84 134 84 88 H52"],"H":["M20 15 V125","M80 15 V125","M20 70 H80"],"I":["M50 15 V125","M30 15 H70","M30 125 H70"],"J":["M66 15 V92 C66 138 16 136 14 100"],"K":["M20 15 V125","M80 15 L20 72","M38 56 L82 125"],"L":["M25 15 V125 H80"],"M":["M15 125 V15 L50 82 L85 15 V125"],"N":["M20 125 V15 L80 125 V15"],"O":["M50 12 C16 12 12 40 12 70 C12 104 24 128 50 128 C76 128 88 104 88 70 C88 40 84 12 50 12"],"P":["M20 15 V125","M20 15 H54 C90 15 90 70 54 70 H20"],"Q":["M50 12 C16 12 12 40 12 70 C12 104 24 128 50 128 C76 128 88 104 88 70 C88 40 84 12 50 12","M58 96 L86 130"],"R":["M20 15 V125","M20 15 H54 C90 15 90 68 54 68 H20","M50 68 L86 125"],"S":["M82 30 C70 6 18 10 18 40 C18 72 82 68 82 100 C82 136 26 138 14 108"],"T":["M15 15 H85","M50 15 V125"],"U":["M18 15 V88 C18 142 82 142 82 88 V15"],"V":["M15 15 L50 125 L85 15"],"W":["M10 15 L30 125 L50 55 L70 125 L90 15"],"X":["M18 15 L82 125","M82 15 L18 125"],"Y":["M15 15 L50 70","M85 15 L50 70 V125"],"Z":["M18 15 H82 L18 125 H82"],"0":["M50 12 C16 12 12 40 12 70 C12 104 24 128 50 128 C76 128 88 104 88 70 C88 40 84 12 50 12"],"1":["M32 38 L55 15 V125"],"2":["M20 46 C20 6 80 6 80 46 C80 78 40 96 18 125 H85"],"3":["M20 26 C42 0 82 10 78 40 C75 64 48 68 40 68 C82 68 88 102 76 120 C60 140 26 136 14 110"],"4":["M62 15 L12 90 H88","M62 15 V125"],"5":["M78 15 H25 L20 66 C50 50 86 66 82 96 C80 132 36 138 14 110"],"6":["M76 20 C44 8 16 46 16 88 C16 142 84 140 84 96 C84 56 26 54 18 92"],"7":["M15 15 H85 L40 125"],"8":["M50 15 C18 15 18 68 50 68 C82 68 82 15 50 15","M50 68 C8 68 8 125 50 125 C92 125 92 68 50 68"],"9":["M82 52 C82 8 18 8 18 45 C18 82 82 82 82 52 C82 100 76 126 30 128"],"~down":["M50 20 V120"],"~across":["M15 70 H85"],"~circle":["M50 12 C16 12 12 40 12 70 C12 104 24 128 50 128 C76 128 88 104 88 70 C88 40 84 12 50 12"],"~cross":["M50 20 V120","M15 70 H85"],"~slide":["M20 20 L80 120"],"~square":["M20 25 H80 V115 H20 V25"],"~triangle":["M50 20 L82 118 H18 L50 20"],"~zigzag":["M10 35 L30 105 L50 35 L70 105 L90 35"],"~wave":["M8 70 C22 18 38 18 50 70 C62 122 78 122 92 70"],"~hills":["M10 105 C10 40 40 40 50 105 C60 40 90 40 90 105"]};
const PRE=[
 {k:"~down",e:"⬇️",n:"Down",tip:"Start at the top and slide straight down."},
 {k:"~across",e:"➡️",n:"Across",tip:"Start on the left and zoom to the right."},
 {k:"~circle",e:"⭕",n:"Circle",tip:"Go round and round, back to where you started."},
 {k:"~cross",e:"➕",n:"Cross",tip:"Down first, then across. You made a cross!"},
 {k:"~slide",e:"↘️",n:"Slide",tip:"Slide down the slide, from the top to the bottom."},
 {k:"~square",e:"⬜",n:"Square",tip:"Across, down, back, up. Four corners!"},
 {k:"~triangle",e:"🔺",n:"Triangle",tip:"Down one side, across the bottom, and back up."},
 {k:"~zigzag",e:"⚡",n:"Zigzag",tip:"Up and down like pointy mountains."},
 {k:"~wave",e:"🌊",n:"Wave",tip:"Wiggle like a wave in the sea."},
 {k:"~hills",e:"⛰️",n:"Hills",tip:"Hop over the hills."}
];
const PRE_BY=Object.fromEntries(PRE.map(p=>[p.k,p]));
const WORDS={A:["🍎","apple"],B:["🐻","bear"],C:["🐱","cat"],D:["🐶","dog"],E:["🐘","elephant"],F:["🐟","fish"],G:["🍇","grapes"],H:["🎩","hat"],I:["🍦","ice cream"],J:["🧃","juice"],K:["🪁","kite"],L:["🦁","lion"],M:["🌙","moon"],N:["🥜","nut"],O:["🦉","owl"],P:["🐷","pig"],Q:["👑","queen"],R:["🌈","rainbow"],S:["☀️","sun"],T:["🌳","tree"],U:["☂️","umbrella"],V:["🎻","violin"],W:["🐳","whale"],X:["📦","box, which ends with x"],Y:["🪀","yo-yo"],Z:["🦓","zebra"]};
const ONES=["zero","one","two","three","four","five","six","seven","eight","nine","ten","eleven","twelve","thirteen","fourteen","fifteen","sixteen","seventeen","eighteen","nineteen","twenty"];
const TENS={30:"thirty",40:"forty",50:"fifty",60:"sixty",70:"seventy",80:"eighty",90:"ninety",100:"one hundred"};
const numWord=n=>{n=+n;return n<=20?ONES[n]:TENS[n]||String(n)};
const GROUPS=[["Straight lines","LFEHTI"],["Lines and curves","DBPUJ"],["Curves","COGQS"],["Slants","RAKMNVWXYZ"]];
const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>String(a+i));
const SEQ={
  pre:PRE.map(p=>p.k),
  fam:[...GROUPS.map(g=>g[1]).join("")],
  az:[..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"],
  n9:range(0,9),
  n20:range(0,20),
  teen:range(10,20),
  tens:["30","40","50","60","70","80","90","100"]
};
const ENDS=["az","n20","pre"];
const CHAIN={n9:"teen",teen:"tens"};
const END_MSG={az:"You traced every letter from A to Z! 🎉",fam:"You traced all the letter groups! 🎉",n20:"You traced every number from 0 to 20! 🎉",tens:"You counted all the way to 100! 🎉",pre:"You finished all the warm-ups! 🎉",lesson:"You finished this lesson! 🎉"};
const STAR={char:1,sect:1,name:1,names:5};
const SECT=[{id:"pre",n:"Warm-ups",keys:SEQ.pre}].concat(GROUPS.map((g,i)=>({id:"g"+i,n:g[0],keys:[...g[1]]})),[{id:"n9",n:"Numbers 0 to 9",keys:SEQ.n9},{id:"teen",n:"Numbers 10 to 20",keys:SEQ.teen},{id:"tens",n:"Counting by tens",keys:SEQ.tens},{id:"az",n:"The whole alphabet",keys:SEQ.az,bonus:2},{id:"n20",n:"Counting 0 to 20",keys:SEQ.n20,bonus:2}]);
let tab=null,cur=null,seqName="fam",moreNums=false,nameCtx=null,raf=0,autoT=0,lessonList=null,lessonReplay=false;

const say=t=>{try{if(A().readOn&&A().readOn())A().speak(String(t).replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/gu,""))}catch(e){}};
const isNum=c=>/^\d+$/.test(c);
const label=c=>PRE_BY[c]?`${PRE_BY[c].n}. ${PRE_BY[c].tip}`:isNum(c)?`${c}. This is the number ${numWord(c)}.`:`${c}. ${c} is for ${WORDS[c][1]}.`;
const doneMap=()=>((D().trace||{}).done)||{};
/* A name becomes a list of capital letters A to Z (accents and spaces are dropped). */
const nameLetters=s=>[...String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toUpperCase().replace(/[^A-Z]/g,"")].slice(0,12);
const myName=()=>{let n="";try{n=(D().trace||{}).name||A().prof().name||""}catch(e){}return n};

/* ---------- picking a character ---------- */
const head=t=>`<div class="qbar"><button class="qbtn" id="pb" type="button" aria-label="Back">←</button><h2 style="margin:0;flex:1">${t}</h2></div>`;
function pick(){
  cancelAnimationFrame(raf);clearTimeout(autoT);cur=null;nameCtx=null;
  const v=$("#view"),done=doneMap();
  if(tab===null)tab=(band()==="s"&&!SEQ.pre.some(k=>done[k]))?"pre":"abc";
  const key=(c,s)=>`<button type="button" class="tr-key ${isNum(c)&&c.length>1?"wide":""} ${done[c]?"done":""}" data-c="${c}" data-s="${s}" aria-label="${isNum(c)?"Number "+c:"Letter "+c}${done[c]?", done":""}">${c}${done[c]?"<i>⭐</i>":""}</button>`;
  const grid=(list,s)=>`<div class="tr-grid">${list.map(c=>key(c,s)).join("")}</div>`;
  const cnt=a=>{const n3=a.filter(c=>done[c]).length;return ` <small class="muted">${n3}/${a.length}${n3===a.length?" ⭐":""}</small>`};
  let body="";
  if(tab==="pre"){
    const n=SEQ.pre.filter(k=>done[k]).length,nxt=SEQ.pre.find(k=>!done[k]);
    body=`<div class="tr-course"><button type="button" class="big teal" id="tr-course" data-c="${nxt||"~down"}" data-s="pre">✏️ Warm up · ${n&&nxt?"Continue with "+PRE_BY[nxt].n:"Start with Down"}</button><p class="muted center" style="margin:4px 0 0">${n} of ${PRE.length} warm-ups done</p></div>
      <div class="tr-grid pre">${PRE.map(p=>`<button type="button" class="tr-key pre ${done[p.k]?"done":""}" data-c="${p.k}" data-s="pre" aria-label="${p.n}${done[p.k]?", done":""}"><span aria-hidden="true">${p.e}</span><small>${p.n}</small>${done[p.k]?"<i>⭐</i>":""}</button>`).join("")}</div>`;
  }else if(tab==="abc"){
    const n=SEQ.az.filter(c=>done[c]).length,nxt=SEQ.az.find(c=>!done[c]);
    body=`<div class="tr-course"><button type="button" class="big teal" id="tr-course" data-c="${nxt||"A"}" data-s="az">🔤 Trace A to Z · ${n&&nxt?"Continue at "+nxt:"Start at A"}</button><p class="muted center" style="margin:4px 0 0">${n} of 26 letters done</p></div>`
      +GROUPS.map(g=>`<h3 class="tr-h">${g[0]}${cnt([...g[1]])}</h3>${grid([...g[1]],"fam")}`).join("");
  }else if(tab==="num"){
    const n=SEQ.n20.filter(c=>done[c]).length,nxt=SEQ.n20.find(c=>!done[c]);
    body=`<div class="tr-course"><button type="button" class="big teal" id="tr-course" data-c="${nxt||"0"}" data-s="n20">🔢 Count 0 to 20 · ${n&&nxt?"Continue at "+nxt:"Start at 0"}</button><p class="muted center" style="margin:4px 0 0">${n} of 21 numbers done</p></div>`
      +`<h3 class="tr-h">Numbers 0 to 9${cnt(SEQ.n9)}</h3>${grid(SEQ.n9,"n9")}`
      +`<div class="center" style="margin-top:10px"><button type="button" class="ghost" id="tr-more" aria-expanded="${moreNums}">${moreNums?"Fewer numbers ▲":"More numbers ▼"}</button></div>`
      +(moreNums?`<h3 class="tr-h">10 to 20${cnt(SEQ.teen)}</h3>${grid(SEQ.teen,"teen")}<h3 class="tr-h">Counting by tens${cnt(SEQ.tens)}</h3>${grid(SEQ.tens,"tens")}`:"");
  }else{
    const nm=myName(),L=nameLetters(nm);
    body=`<div class="card center tr-namecard"><p style="margin:0 0 6px;font-weight:800">Trace the letters of a name</p>
      <input type="text" id="tr-name" maxlength="12" value="${esc(nm)}" aria-label="Name to trace" autocomplete="off" autocapitalize="words" spellcheck="false">
      <div class="tr-name" id="tr-prev" aria-live="polite">${L.map(c=>`<span>${c}</span>`).join("")}</div>
      <p class="muted" id="tr-nmsg" style="margin:6px 0;min-height:1.4em">${L.length?"":"Type a name with the letters A to Z."}</p>
      <button type="button" class="big teal" id="tr-goname" ${L.length?"":"disabled"}>✏️ Trace this name</button></div>`;
  }
  const earned=(D().trace||{}).earned||0,earnedLine=earned?`<p class="center muted" style="margin:2px 0">⭐ ${earned} stars earned from tracing. Spend them in the Pet House shop!</p>`:"";
  const tb=(t,e,l)=>`<button type="button" class="tab ${tab===t?"on":""}" data-t="${t}">${e} ${l}</button>`;
  v.innerHTML=head("Trace &amp; Write ✏️")+`<div class="tabs tr-tabs">${tb("pre","✏️","Warm-up")}${tb("abc","🔤","ABC")}${tb("num","🔢","123")}${tb("name","⭐","My name")}</div>${earnedLine}
  <p class="muted" style="margin:4px 0 10px">${tab==="pre"?"Warm up your hand with lines and shapes. Trace them with your finger or the mouse.":tab==="name"?"Names are traced one letter at a time.":"Tap one, then trace it with your finger or the mouse."}</p>${body}`;
  $("#pb").onclick=()=>A().go("play");
  $$(".tabs .tab",v).forEach(b=>b.onclick=()=>{tab=b.dataset.t;pick()});
  $$(".tr-key,#tr-course",v).forEach(b=>b.onclick=()=>{seqName=b.dataset.s;trace(b.dataset.c)});
  const mo=$("#tr-more");if(mo)mo.onclick=()=>{moreNums=!moreNums;pick()};
  const ni=$("#tr-name");
  if(ni){
    const upd=()=>{const L=nameLetters(ni.value),raw=ni.value.normalize("NFD").replace(/[\u0300-\u036f\s'-]/g,"");$("#tr-prev").innerHTML=L.map(c=>`<span>${c}</span>`).join("");$("#tr-goname").disabled=!L.length;$("#tr-nmsg").textContent=!L.length?"Type a name with the letters A to Z.":/[^A-Za-z]/.test(raw)?"Only the letters A to Z can be traced.":""};
    ni.oninput=upd;upd();
    $("#tr-goname").onclick=()=>{const L=nameLetters(ni.value);if(!L.length)return;const d=D();d.trace=d.trace||{done:{},star:""};d.trace.name=ni.value.trim().slice(0,12);save();seqName="name";nameCtx={letters:L,i:0,name:L.join("")};trace(L[0])};
  }
}

/* ---------- tracing ---------- */
function sampleStrokes(ch){
  let svg=$("#tr-svg");
  if(!svg){svg=document.createElementNS(NS,"svg");svg.id="tr-svg";svg.setAttribute("width","0");svg.setAttribute("height","0");svg.style.cssText="position:absolute;width:0;height:0;overflow:hidden";svg.setAttribute("aria-hidden","true");document.body.appendChild(svg)}
  const out=[],parts=PRE_BY[ch]?[ch]:[...ch];
  parts.forEach((c,k)=>GL[c].forEach(d=>{
    const p=document.createElementNS(NS,"path");p.setAttribute("d",d);svg.appendChild(p);
    const L=p.getTotalLength(),n=Math.max(10,Math.round(L/3)),pts=[];
    for(let i=0;i<=n;i++){const q=p.getPointAtLength(L*i/n);pts.push([q.x+k*100,q.y])}
    svg.removeChild(p);
    out.push({pts,n,L,idx:0,done:false});
  }));
  return out;
}
function nextOf(ch){
  if(seqName==="name"&&nameCtx)return nameCtx.i+1<nameCtx.letters.length?nameCtx.letters[nameCtx.i+1]:null;
  if(seqName==="lesson"&&lessonList){const li=lessonList.indexOf(ch),dm=doneMap();if(li<0)return lessonList[0];const rest=lessonList.slice(li+1);return lessonReplay?(rest[0]||null):(rest.find(c=>!dm[c])||null)}
  const list=SEQ[seqName]||SEQ.fam,i=list.indexOf(ch);
  if(i<0)return list[0];
  if(i+1<list.length)return list[i+1];
  return CHAIN[seqName]?SEQ[CHAIN[seqName]][0]:null;
}
function trace(ch){
  cancelAnimationFrame(raf);clearTimeout(autoT);cur=ch;
  const b=band(),TOL={s:13,p:10,e:8}[b]||10,LOOK=12,UW=100*(PRE_BY[ch]?1:ch.length);
  const strokes=sampleStrokes(ch),multi=strokes.length>1;
  let si=0,active=false,down=false,ink=[],finished=false,demo=null,slip=0,t0=performance.now();
  const pre=PRE_BY[ch],num=isNum(ch),w=(num||pre)?null:WORDS[ch],nm=seqName==="name"?nameCtx:null;
  const count=+ch;
  const things=!num?"":count>20?"🔟".repeat(count/10):count===0?"nothing yet!":"⭐".repeat(count);
  const v=$("#view");
  const strip=nm?`<div class="tr-name" aria-label="Name: ${esc(nm.name)}">${nm.letters.map((c,k)=>`<span class="${k<nm.i?"done":k===nm.i?"now":""}">${c}</span>`).join("")}</div>`:"";
  v.innerHTML=head("Trace &amp; Write ✏️")+strip+`<div class="center tr-info"><span class="tr-pic" aria-hidden="true">${pre?pre.e:num?"":w[0]}</span><b id="tr-line">${pre?pre.n:num?`${ch} is for ${numWord(ch)}`:`${ch} is for ${w[1]}`}</b></div>
  ${num?`<div class="center tr-stars" aria-label="${count>20?count/10+" tens":ch+" things"}">${things}</div>`:""}
  <div class="tr-wrap" style="--tw:${UW};aspect-ratio:${UW}/140"><canvas id="tr-cv" role="img" aria-label="Trace the ${pre?pre.n.toLowerCase()+" shape":num?"number "+ch:"letter "+ch}"></canvas></div>
  <p class="center muted" id="tr-msg" aria-live="polite" style="min-height:1.6em;margin:2px 0">${pre?esc(pre.tip):"Start at the dot"+(multi?" with the number 1":"")+"."}</p>
  <div class="row" style="justify-content:center"><button class="ghost" id="tr-hear" type="button">🔊 Hear</button><button class="ghost" id="tr-show" type="button">👆 Show me</button><button class="ghost" id="tr-again" type="button">↺ Again</button></div>
  <div class="row" style="justify-content:center;margin-top:8px"><button class="ghost" id="tr-all" type="button">${pre?"All warm-ups":nm?"My name":num?"All numbers":"All letters"}</button><button class="ghost" id="tr-stay" type="button" hidden>⏸ Stay</button><button class="ghost" id="tr-next" type="button">Next ▶</button></div>`;
  $("#pb").onclick=()=>A().go("play");
  const cv=$("#tr-cv"),ctx=cv.getContext("2d");
  const msg=t=>{const e=$("#tr-msg");if(e)e.textContent=t};
  function size(){
    const r=cv.parentNode.getBoundingClientRect(),dpr=window.devicePixelRatio||1;
    cv.width=Math.max(10,Math.round(r.width*dpr));cv.height=Math.max(10,Math.round(r.height*dpr));
  }
  size();
  const ro=window.ResizeObserver?new ResizeObserver(size):null;if(ro)ro.observe(cv.parentNode);
  const pos=e=>{const r=cv.getBoundingClientRect();return [(e.clientX-r.left)/r.width*UW,(e.clientY-r.top)/r.height*140]};
  function line(pts,upto,w,col,alpha){
    if(pts.length<2)return;ctx.beginPath();ctx.moveTo(pts[0][0],pts[0][1]);
    for(let i=1;i<=Math.min(upto,pts.length-1);i++)ctx.lineTo(pts[i][0],pts[i][1]);
    ctx.lineWidth=w;ctx.strokeStyle=col;ctx.globalAlpha=alpha==null?1:alpha;ctx.stroke();ctx.globalAlpha=1;
  }
  function frame(now){
    if(!cv.isConnected||cur!==ch){if(ro)ro.disconnect();return}
    const s=cv.width/UW;ctx.setTransform(s,0,0,s,0,0);ctx.clearRect(0,0,UW,cv.height/s);
    ctx.lineCap="round";ctx.lineJoin="round";
    for(const st of strokes){line(st.pts,st.n,TOL*1.7,"#e8eefc");}
    for(const st of strokes){ctx.setLineDash([2,7]);line(st.pts,st.n,1.6,"#9bb0d8");ctx.setLineDash([])}
    strokes.forEach(st=>{if(st.done)line(st.pts,st.n,TOL*1.5,"#7be0a4");else if(st.idx>0)line(st.pts,st.idx,TOL*1.5,"#7be0a4")});
    ink.forEach(seg=>line(seg,seg.length,3.2,"#6d3fe0",.85));
    if(!finished&&strokes[si]){
      const st=strokes[si],p=st.pts[st.idx],pulse=reduced()?0:Math.sin((now-t0)/260)*1.6;
      if(st.idx===0){
        const a=st.pts[Math.min(8,st.n)],ang=Math.atan2(a[1]-p[1],a[0]-p[0]);
        ctx.fillStyle="#ff8a3d";ctx.beginPath();ctx.arc(p[0],p[1],7.5+pulse,0,7);ctx.fill();
        ctx.fillStyle="#fff";ctx.font="bold 9px sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(multi?String(si+1):"●",p[0],p[1]+.5);
        ctx.save();ctx.translate(a[0],a[1]);ctx.rotate(ang);ctx.fillStyle="#ff8a3d";ctx.beginPath();ctx.moveTo(6,0);ctx.lineTo(-3,-5);ctx.lineTo(-3,5);ctx.closePath();ctx.fill();ctx.restore();
      }else{
        ctx.fillStyle=active?"#4ade80":"#ffd54a";ctx.beginPath();ctx.arc(p[0],p[1],6+pulse*.6,0,7);ctx.fill();
      }
    }
    if(slip>0)slip--;
    if(demo){
      const st=strokes[demo.k];demo.f+=1.1;const i=Math.min(st.n,Math.round(demo.f));
      const p=st.pts[i];ctx.font="16px sans-serif";ctx.textAlign="left";ctx.textBaseline="top";ctx.fillText("👆",p[0]-4,p[1]-2);
      line(st.pts,i,TOL*1.2,"#ffd54a",.6);
      if(demo.f>=st.n+10){if(demo.k<strokes.length-1){demo.k++;demo.f=0}else demo=null}
    }
    raf=requestAnimationFrame(frame);
  }
  raf=requestAnimationFrame(frame);

  function strokeDone(){
    const st=strokes[si];st.done=true;st.idx=st.n;ink=[];active=false;tick(660);
    si++;
    if(si>=strokes.length)finish();
    else msg(`Great! Now the next line. Start at the dot with the number ${si+1}.`);
  }
  function finish(){
    finished=true;sfx("cue","done");try{A().confetti()}catch(e){}
    const d=D();d.trace=d.trace||{done:{},star:""};d.trace.done=d.trace.done||{};
    const first=!d.trace.done[ch];d.trace.done[ch]=(d.trace.done[ch]||0)+1;
    const lastOfName=nm&&nm.i===nm.letters.length-1;
    let newName=false;if(lastOfName){d.trace.names=d.trace.names||{};newName=!d.trace.names[nm.name]&&Object.keys(d.trace.names).length<STAR.names;d.trace.names[nm.name]=(d.trace.names[nm.name]||0)+1}
    let earn=0;const why=[],got=[];
    if(first){earn+=STAR.char;why.push(pre?"new shape":num?"new number":"new letter")}
    const t=realDay();if(d.trace.star!==t){d.trace.star=t;earn+=1;why.push("today's star")}
    if(newName){earn+=STAR.name;why.push("new name")}
    d.trace.sect=d.trace.sect||{};
    SECT.forEach(s=>{if(s.keys.includes(ch)&&!d.trace.sect[s.id]&&s.keys.every(k=>d.trace.done[k])){d.trace.sect[s.id]=1;earn+=s.bonus||STAR.sect;got.push(s.n);why.push("section bonus")}});
    let extra="";
    if(earn){d.stars=(d.stars||0)+earn;d.trace.earned=(d.trace.earned||0)+earn;extra=" +"+earn+" ⭐";try{A().chrome()}catch(e){}}
    save();try{if(window.GTLog)window.GTLog.add("trace",ch,{first})}catch(e){}
    const whyLine=earn?" ("+why.join(", ")+")":"",sectLine=got.length?" "+got.join(" and ")+" complete! 🎉":"";
    if(got.length){try{A().toast(got[0]+" complete! "+extra.trim())}catch(e){}}
    msg(lastOfName?`You wrote the whole name: ${nm.name}! 🎉${extra}${whyLine}`:`You wrote it! ✨${extra}${whyLine}${sectLine}`);
    const wrap=$(".tr-wrap"),nx=nextOf(ch);
    if(wrap){wrap.insertAdjacentHTML("beforeend",`<button class="big tr-float" id="tr-go" type="button">${nx?(nm?"Next letter ▶":"Next ▶"):"All done! 🎉"}</button>`);$("#tr-go").onclick=nextCh}
    say(lastOfName?`You wrote the whole name, ${nm.name.split("").join(" ")}!`:`You wrote it! ${label(ch)}`);
    scheduleAuto(!!nx,got.length>0||!!lastOfName||earn>1,first);
  }
  function scheduleAuto(hasNext,big,first){
    if(!autoOn())return;
    const go=$("#tr-go"),stay=$("#tr-stay");if(!go)return;
    const ms=(b==="s"?3200:2400)+(big?1800:first?600:0);
    go.classList.add("auto");go.style.setProperty("--auto",ms+"ms");
    const stop=()=>{clearTimeout(autoT);go.classList.remove("auto");if(stay)stay.hidden=true};
    if(stay){stay.hidden=false;stay.onclick=()=>{stop();msg("Take your time. Tap the button when you are ready.")}}
    let waited=0;
    const tryGo=()=>{
      if(cur!==ch||!go.isConnected)return;
      if($("#ls-done")){stop();return}
      if(speaking()&&waited<6000){waited+=300;autoT=setTimeout(tryGo,300);return}
      nextCh();
    };
    autoT=setTimeout(tryGo,ms);
  }
  function nextCh(){clearTimeout(autoT);
    const nx=nextOf(ch);
    if(nx){if(nm)nm.i++;const cs=CHAIN[seqName];if(cs&&SEQ[seqName]&&!SEQ[seqName].includes(nx))seqName=cs;trace(nx)}
    else{
      const wasName=!!nm;pick();
      try{A().toast(wasName?"You traced the whole name! 🎉":(END_MSG[seqName]||"Great tracing! 🎉"))}catch(e){}
    }
  }
  cv.addEventListener("pointerdown",e=>{
    e.preventDefault();if(finished)return;
    if(demo){demo=null;return}
    try{cv.setPointerCapture(e.pointerId)}catch(_){}
    down=true;const [x,y]=pos(e),st=strokes[si];ink.push([[x,y]]);
    const lim=st.idx===0?TOL*1.6:TOL*2.2;
    active=dist(x,y,st.pts[st.idx])<=lim;
    if(!active)msg(st.idx===0?"Start at the orange dot.":"Go back to the yellow dot to keep going.");
  });
  cv.addEventListener("pointermove",e=>{
    if(!down||finished)return;e.preventDefault();
    const [x,y]=pos(e);const seg=ink[ink.length-1];if(seg)seg.push([x,y]);
    if(!active)return;
    const st=strokes[si];let best=-1;
    for(let j=st.idx;j<=Math.min(st.n,st.idx+LOOK);j++){if(dist(x,y,st.pts[j])<=TOL)best=j}
    if(best>st.idx){if(best-st.idx>2)tick(400+st.idx*4);st.idx=best;if(slip===0)msg("Keep going!")}
    else if(dist(x,y,st.pts[st.idx])>TOL*2.6){active=false;slip=20;msg("Oops, let's go back to the yellow dot.")}
    if(st.idx>=st.n-2)strokeDone();
  });
  const up=()=>{down=false;active=false};
  cv.addEventListener("pointerup",up);cv.addEventListener("pointercancel",up);cv.addEventListener("pointerleave",()=>{if(down)up()});
  $("#tr-hear").onclick=()=>{try{if(A().speak)A().speak(label(ch))}catch(e){}};
  $("#tr-show").onclick=()=>{if(finished)return;ink=[];demo={k:si,f:0}};
  $("#tr-again").onclick=()=>trace(ch);
  $("#tr-all").onclick=pick;
  $("#tr-next").onclick=nextCh;
  say(label(ch));
  if(b==="s"&&!reduced())setTimeout(()=>{if(cur===ch&&!finished&&!down)demo={k:0,f:0}},500);
  window.__trace={ch,strokes,get si(){return si},get finished(){return finished}};
}

/* ---------- the tile on the Play tab ---------- */
function decoratePlay(){
  const v=$("#view");if(!v||!A()||!A().D)return;
  const tiles=v.querySelector(".tiles");
  if(!tiles||!tiles.querySelector('[data-s="calm"]')||tiles.querySelector('[data-s="trace"]'))return;
  let all=false;try{all=!!A().S().settings.showAllGames}catch(e){}
  if(band()==="e"&&!all)return;
  const b=document.createElement("button");b.className="tile";b.dataset.s="trace";b.innerHTML="<span>✏️</span>Trace &amp; Write";b.onclick=()=>{seqName="fam";tab=null;pick()};tiles.appendChild(b);
}
function start(){
  const v=$("#view");if(!v)return;
  new MutationObserver(decoratePlay).observe(v,{childList:true});
  decoratePlay();
}
function run(chars){
  const list=(chars||[]).filter(c=>GL[c]||[...c].every(x=>GL[x]));
  if(!list.length)return pick();
  const dm=doneMap(),first=list.find(c=>!dm[c]);
  lessonList=list;lessonReplay=!first;seqName="lesson";nameCtx=null;
  trace(first||list[0]);
}
window.GTTrace={open:pick,run,trace,glyphs:GL,nameLetters};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
