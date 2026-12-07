/* Glimmer Trail: Trace & Write. Trace capital letters A to Z and the numbers 0 to 9 with a finger or a mouse.
   - Each letter shows numbered start dots and arrows, and the pet's helper hand can show how it is written ("Show me").
   - Follow the path to paint it in. It is forgiving: Seedlings get a wide path, Explorers a narrower one. No timers, no scores that go down.
   - Letters are grouped the way handwriting teachers introduce them: straight lines first, then lines and curves, then curves, then slants.
   - Each letter comes with a picture word ("A is for apple") and each number with that many stars to count.
   Finishing a new character gives a sticker. The first finish each day gives +1 star. Saved in d.trace (what is done, nothing else).
   The Trace tile shows on the Play tab for Seedlings and Sprouts (Explorers when "Show all games" is on). Loaded after snowday.js. */
(function(){
"use strict";
const A=()=>window.GT_API;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const NS="http://www.w3.org/2000/svg";
const band=()=>{try{return A().band()}catch(e){return "p"}};
const D=()=>A().D(),save=()=>{try{A().save()}catch(e){}};
const reduced=()=>document.body.classList.contains("reduce")||(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const sfx=(k,...a)=>{try{if(window.GTAudio&&window.GTAudio[k])window.GTAudio[k](...a)}catch(e){}};
const tick=f=>{try{A().tone(f,.08,.05)}catch(e){}};
const realDay=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const dist=(x,y,p)=>Math.hypot(x-p[0],y-p[1]);

/* Each character is a list of strokes, drawn in a 100 x 140 box. The first point of a stroke is where to start. */
const GL={"A":["M50 15 L15 125","M50 15 L85 125","M28 88 L72 88"],"B":["M20 15 V125","M20 15 H52 C86 15 86 68 52 68 H20","M20 68 H56 C94 68 94 125 56 125 H20"],"C":["M84 34 C72 6 14 8 14 70 C14 132 72 134 84 106"],"D":["M20 15 V125","M20 15 H46 C96 15 96 125 46 125 H20"],"E":["M20 15 V125","M20 15 H80","M20 70 H70","M20 125 H80"],"F":["M20 15 V125","M20 15 H80","M20 70 H70"],"G":["M84 34 C72 6 14 8 14 70 C14 132 84 134 84 88 H52"],"H":["M20 15 V125","M80 15 V125","M20 70 H80"],"I":["M50 15 V125","M30 15 H70","M30 125 H70"],"J":["M66 15 V92 C66 138 16 136 14 100"],"K":["M20 15 V125","M80 15 L20 72","M38 56 L82 125"],"L":["M25 15 V125 H80"],"M":["M15 125 V15 L50 82 L85 15 V125"],"N":["M20 125 V15 L80 125 V15"],"O":["M50 12 C16 12 12 40 12 70 C12 104 24 128 50 128 C76 128 88 104 88 70 C88 40 84 12 50 12"],"P":["M20 15 V125","M20 15 H54 C90 15 90 70 54 70 H20"],"Q":["M50 12 C16 12 12 40 12 70 C12 104 24 128 50 128 C76 128 88 104 88 70 C88 40 84 12 50 12","M58 96 L86 130"],"R":["M20 15 V125","M20 15 H54 C90 15 90 68 54 68 H20","M50 68 L86 125"],"S":["M82 30 C70 6 18 10 18 40 C18 72 82 68 82 100 C82 136 26 138 14 108"],"T":["M15 15 H85","M50 15 V125"],"U":["M18 15 V88 C18 142 82 142 82 88 V15"],"V":["M15 15 L50 125 L85 15"],"W":["M10 15 L30 125 L50 55 L70 125 L90 15"],"X":["M18 15 L82 125","M82 15 L18 125"],"Y":["M15 15 L50 70","M85 15 L50 70 V125"],"Z":["M18 15 H82 L18 125 H82"],"0":["M50 12 C16 12 12 40 12 70 C12 104 24 128 50 128 C76 128 88 104 88 70 C88 40 84 12 50 12"],"1":["M32 38 L55 15 V125"],"2":["M20 46 C20 6 80 6 80 46 C80 78 40 96 18 125 H85"],"3":["M20 26 C42 0 82 10 78 40 C75 64 48 68 40 68 C82 68 88 102 76 120 C60 140 26 136 14 110"],"4":["M62 15 L12 90 H88","M62 15 V125"],"5":["M78 15 H25 L20 66 C50 50 86 66 82 96 C80 132 36 138 14 110"],"6":["M76 20 C44 8 16 46 16 88 C16 142 84 140 84 96 C84 56 26 54 18 92"],"7":["M15 15 H85 L40 125"],"8":["M50 15 C18 15 18 68 50 68 C82 68 82 15 50 15","M50 68 C8 68 8 125 50 125 C92 125 92 68 50 68"],"9":["M82 52 C82 8 18 8 18 45 C18 82 82 82 82 52 C82 100 76 126 30 128"]};
const WORDS={A:["🍎","apple"],B:["🐻","bear"],C:["🐱","cat"],D:["🐶","dog"],E:["🐘","elephant"],F:["🐟","fish"],G:["🍇","grapes"],H:["🎩","hat"],I:["🍦","ice cream"],J:["🧃","juice"],K:["🪁","kite"],L:["🦁","lion"],M:["🌙","moon"],N:["🥜","nut"],O:["🦉","owl"],P:["🐷","pig"],Q:["👑","queen"],R:["🌈","rainbow"],S:["☀️","sun"],T:["🌳","tree"],U:["☂️","umbrella"],V:["🎻","violin"],W:["🐳","whale"],X:["📦","box, which ends with x"],Y:["🪀","yo-yo"],Z:["🦓","zebra"]};
const NUMW=["zero","one","two","three","four","five","six","seven","eight","nine"];
const GROUPS=[["Straight lines","LFEHTI"],["Lines and curves","DBPUJ"],["Curves","COGQS"],["Slants","RAKMNVWXYZ"]];
const ORDER={abc:GROUPS.map(g=>g[1]).join(""),num:"0123456789"};
let tab="abc",cur=null,raf=0;

const say=t=>{try{if(A().readOn&&A().readOn())A().speak(String(t).replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/gu,""))}catch(e){}};
const label=ch=>/\d/.test(ch)?`${ch}. This is the number ${NUMW[+ch]}.`:`${ch}. ${ch} is for ${WORDS[ch][1]}.`;

/* ---------- picking a character ---------- */
const head=t=>`<div class="qbar"><button class="qbtn" id="pb" type="button" aria-label="Back">←</button><h2 style="margin:0;flex:1">${t}</h2></div>`;
function pick(){
  cancelAnimationFrame(raf);cur=null;
  const v=$("#view"),done=(D().trace||{}).done||{};
  const key=c=>`<button type="button" class="tr-key ${done[c]?"done":""}" data-c="${c}" aria-label="${/\d/.test(c)?"Number "+c:"Letter "+c}${done[c]?", done":""}">${c}${done[c]?"<i>⭐</i>":""}</button>`;
  v.innerHTML=head("Trace &amp; Write ✏️")+`<div class="tabs"><button type="button" class="tab ${tab==="abc"?"on":""}" data-t="abc">ABC</button><button type="button" class="tab ${tab==="num"?"on":""}" data-t="num">123</button></div>
  <p class="muted" style="margin:4px 0 10px">Tap one, then trace it with your finger or the mouse.</p>
  ${tab==="abc"?GROUPS.map(g=>`<h3 class="tr-h">${g[0]}</h3><div class="tr-grid">${[...g[1]].map(key).join("")}</div>`).join(""):`<div class="tr-grid">${[...ORDER.num].map(key).join("")}</div>`}`;
  $("#pb").onclick=()=>A().go("play");
  $$(".tabs .tab",v).forEach(b=>b.onclick=()=>{tab=b.dataset.t;pick()});
  $$(".tr-key",v).forEach(b=>b.onclick=()=>trace(b.dataset.c));
}

/* ---------- tracing ---------- */
function sampleStrokes(ch){
  let svg=$("#tr-svg");
  if(!svg){svg=document.createElementNS(NS,"svg");svg.id="tr-svg";svg.setAttribute("width","0");svg.setAttribute("height","0");svg.style.cssText="position:absolute;width:0;height:0;overflow:hidden";svg.setAttribute("aria-hidden","true");document.body.appendChild(svg)}
  return GL[ch].map(d=>{
    const p=document.createElementNS(NS,"path");p.setAttribute("d",d);svg.appendChild(p);
    const L=p.getTotalLength(),n=Math.max(10,Math.round(L/3)),pts=[];
    for(let i=0;i<=n;i++){const q=p.getPointAtLength(L*i/n);pts.push([q.x,q.y])}
    svg.removeChild(p);
    return {d,pts,n,L,idx:0,done:false};
  });
}
function trace(ch){
  cancelAnimationFrame(raf);cur=ch;
  const b=band(),TOL={s:13,p:10,e:8}[b]||10,LOOK=12;
  const strokes=sampleStrokes(ch),multi=strokes.length>1;
  let si=0,active=false,down=false,ink=[],finished=false,demo=null,slip=0,t0=performance.now();
  const isNum=/\d/.test(ch),w=isNum?null:WORDS[ch];
  const v=$("#view");
  v.innerHTML=head("Trace &amp; Write ✏️")+`<div class="center tr-info"><span class="tr-pic" aria-hidden="true">${isNum?"":w[0]}</span><b id="tr-line">${isNum?`${ch} is for ${NUMW[+ch]}`:`${ch} is for ${w[1]}`}</b></div>
  ${isNum?`<div class="center tr-stars" aria-label="${ch} stars">${ch==="0"?"nothing yet!":"⭐".repeat(+ch)}</div>`:""}
  <div class="tr-wrap"><canvas id="tr-cv" role="img" aria-label="Trace the ${isNum?"number":"letter"} ${ch}"></canvas></div>
  <p class="center muted" id="tr-msg" aria-live="polite" style="min-height:1.6em;margin:2px 0">Start at the dot${multi?" with the number 1":""}.</p>
  <div class="row" style="justify-content:center"><button class="ghost" id="tr-hear" type="button">🔊 Hear</button><button class="ghost" id="tr-show" type="button">👆 Show me</button><button class="ghost" id="tr-again" type="button">↺ Again</button></div>
  <div class="row" style="justify-content:center;margin-top:8px"><button class="ghost" id="tr-all" type="button">All ${isNum?"numbers":"letters"}</button><button class="ghost" id="tr-next" type="button">Next ▶</button></div>
  <div id="tr-win"></div>`;
  $("#pb").onclick=()=>A().go("play");
  const cv=$("#tr-cv"),ctx=cv.getContext("2d");
  const msg=t=>{const e=$("#tr-msg");if(e)e.textContent=t};
  function size(){
    const r=cv.parentNode.getBoundingClientRect(),dpr=window.devicePixelRatio||1;
    cv.width=Math.max(10,Math.round(r.width*dpr));cv.height=Math.max(10,Math.round(r.height*dpr));
  }
  size();
  const ro=window.ResizeObserver?new ResizeObserver(size):null;if(ro)ro.observe(cv.parentNode);
  const pos=e=>{const r=cv.getBoundingClientRect();return [(e.clientX-r.left)/r.width*100,(e.clientY-r.top)/r.height*140]};
  function line(pts,upto,w,col,alpha){
    if(pts.length<2)return;ctx.beginPath();ctx.moveTo(pts[0][0],pts[0][1]);
    for(let i=1;i<=Math.min(upto,pts.length-1);i++)ctx.lineTo(pts[i][0],pts[i][1]);
    ctx.lineWidth=w;ctx.strokeStyle=col;ctx.globalAlpha=alpha==null?1:alpha;ctx.stroke();ctx.globalAlpha=1;
  }
  function frame(now){
    if(!cv.isConnected||cur!==ch){if(ro)ro.disconnect();return}
    const s=cv.width/100;ctx.setTransform(s,0,0,s,0,0);ctx.clearRect(0,0,100,cv.height/s);
    ctx.lineCap="round";ctx.lineJoin="round";
    for(const st of strokes){line(st.pts,st.n,TOL*1.7,"#e8eefc");}
    for(const st of strokes){ctx.setLineDash([2,7]);line(st.pts,st.n,1.6,"#9bb0d8");ctx.setLineDash([])}
    strokes.forEach((st,k)=>{if(st.done)line(st.pts,st.n,TOL*1.5,"#7be0a4");else if(st.idx>0)line(st.pts,st.idx,TOL*1.5,"#7be0a4")});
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
    if(slip>0){slip--}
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
    let extra="";const t=realDay();if(d.trace.star!==t){d.trace.star=t;d.stars=(d.stars||0)+1;extra=" +1 ⭐";try{A().chrome()}catch(e){}}
    save();try{if(window.GTLog)window.GTLog.add("trace",ch,{first})}catch(e){}
    msg(`You wrote it! ✨${first?" A new sticker!":""}${extra}`);
    const wn=$("#tr-win");if(wn)wn.innerHTML=`<button class="big" id="tr-go" type="button">Next ▶</button>`;
    if(wn)$("#tr-go").onclick=nextCh;
    say(`You wrote it! ${label(ch)}`);
  }
  function nextCh(){const o=ORDER[isNum?"num":"abc"];trace(o[(o.indexOf(ch)+1)%o.length])}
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
    if(best>st.idx){if(best-st.idx>2)tick(400+st.idx*4);st.idx=best;if(msg&&slip===0)msg("Keep going!")}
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
  const b=document.createElement("button");b.className="tile";b.dataset.s="trace";b.innerHTML="<span>✏️</span>Trace &amp; Write";b.onclick=pick;tiles.appendChild(b);
}
function start(){
  const v=$("#view");if(!v)return;
  new MutationObserver(decoratePlay).observe(v,{childList:true});
  decoratePlay();
}
window.GTTrace={open:pick,trace,glyphs:GL};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
