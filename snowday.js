/* Glimmer Trail: Snow Day. Two winter activities on the Play tab: build a snowman and build a snow fort.
   - Snowman: roll three snowballs and stack them biggest first (ordering by size), then decorate and count the buttons.
   - Snow fort: add blocks to each column until the wall matches the picture (counting, patterns, copying; Explorers peek and remember).
   Easier for Seedlings, harder for Explorers. A first finish each day gives +1 star. Saved in d.snow (counts only).
   The Snow Day tile shows in winter (see GTSeason) and when a winter celebration is on. Loaded after seasonhouse.js. */
(function(){
"use strict";
const A=()=>window.GT_API,S=()=>window.GTSeason;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const band=()=>{try{return A().band()}catch(e){return "p"}};
const D=()=>A().D(),save=()=>{try{A().save()}catch(e){}};
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const reduced=()=>document.body.classList.contains("reduce")||(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const sfx=(k,...a)=>{try{if(window.GTAudio&&window.GTAudio[k])window.GTAudio[k](...a)}catch(e){}};
const realDay=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const winterOn=()=>{try{return S().season()==="winter"||S().info().list.some(i=>["christmas","hanukkah","kwanzaa","newyear"].includes(i.c.id))}catch(e){return false}};
let tab="man";

function say(t){
  const e=$("#sd-say");if(e)e.textContent=t;
  try{if(A().readOn&&A().readOn())A().speak(String(t).replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/gu,""))}catch(e2){}
}
function reward(kind){
  const d=D();d.snow=d.snow||{men:0,forts:0,star:{}};d.snow.star=d.snow.star||{};
  d.snow[kind]=(d.snow[kind]||0)+1;
  let extra="";const t=realDay();
  if(d.snow.star[kind]!==t){d.snow.star[kind]=t;d.stars=(d.stars||0)+1;extra=" +1 ⭐";try{A().chrome()}catch(e){}}
  save();try{if(window.GTLog)window.GTLog.add("snow_"+kind,"",{})}catch(e){}
  try{A().confetti()}catch(e){}sfx("cue","done");
  return extra;
}
const head=()=>`<div class="qbar"><button class="qbtn" id="pb" type="button" aria-label="Back">←</button><h2 style="margin:0;flex:1">Snow Day ❄️</h2></div>
<div class="tabs"><button type="button" class="tab ${tab==="man"?"on":""}" data-t="man">⛄ Snowman</button><button type="button" class="tab ${tab==="fort"?"on":""}" data-t="fort">🏰 Snow fort</button></div>
<div id="sd-body"></div>`;
function open(t){
  if(t)tab=t;
  const v=$("#view");if(!v)return;
  v.innerHTML=head();
  $("#pb").onclick=()=>A().go("play");
  $$(".tabs .tab",v).forEach(b=>b.onclick=()=>open(b.dataset.t));
  if(tab==="fort")fort();else man();
}

/* ---------- Snowman ---------- */
const HATS=["🎩","🧢","👑"],SCARVES=["#ef4444","#22c55e","#3b82f6"];
function man(){
  const b=band(),N=b==="s"?3:b==="p"?4:5;
  const m={stack:[],eyes:0,nose:0,btn:0,arms:0,hat:null,scarf:null,open:null,pile:shuf([3,2,1]),done:false};
  const body=$("#sd-body");
  const next=()=>3-m.stack.length;
  function ballHTML(size,i){
    const top=i===2,mid=i===1;
    let inner="";
    if(top){
      if(m.eyes)inner+='<i class="sd-eye l"></i><i class="sd-eye r"></i>';
      if(m.nose)inner+='<span class="sd-nose">🥕</span>';
      if(m.hat)inner+=`<span class="sd-hat">${m.hat}</span>`;
      if(m.scarf)inner+=`<span class="sd-scarf" style="background:${m.scarf}"></span>`;
    }
    if(mid){
      inner+=Array.from({length:m.btn},(_,k)=>`<i class="sd-btn" style="top:${18+k*(60/Math.max(N,3))}%"></i>`).join("");
      if(m.arms)inner+='<span class="sd-arm l">🌿</span><span class="sd-arm r">🌿</span>';
    }
    return `<div class="sd-ball s${size}" data-i="${i}">${inner}</div>`;
  }
  function tasks(){
    const left=[];
    const btn=(id,lab,done)=>`<button type="button" class="chip ${done?"on":""}" data-k="${id}" ${done?"disabled":""}>${lab}${done?" ✓":""}</button>`;
    let h='<div class="chips" id="sd-tasks">';
    h+=btn("eyes","👀 Eyes",!!m.eyes)+btn("nose","🥕 Nose",!!m.nose);
    h+=`<button type="button" class="chip ${m.btn>=N?"on":""}" data-k="btn" ${m.btn>=N?"disabled":""}>🔘 Buttons ${m.btn}/${N}${m.btn>=N?" ✓":""}</button>`;
    h+=btn("arms","🌿 Arms",!!m.arms);
    h+=`<button type="button" class="chip ${m.hat?"on":""}" data-k="hat">🎩 Hat${m.hat?" ✓":""}</button><button type="button" class="chip ${m.scarf?"on":""}" data-k="scarf">🧣 Scarf${m.scarf?" ✓":""}</button></div>`;
    if(m.open==="hat")h+=`<div class="chips sd-pick">${HATS.map(x=>`<button type="button" class="chip lg ${m.hat===x?"on":""}" data-hat="${x}">${x}</button>`).join("")}</div>`;
    if(m.open==="scarf")h+=`<div class="chips sd-pick">${SCARVES.map(x=>`<button type="button" class="chip lg ${m.scarf===x?"on":""}" data-sc="${x}" aria-label="Scarf colour"><i class="sd-sw" style="background:${x}"></i></button>`).join("")}</div>`;
    return h;
  }
  function complete(){return m.eyes&&m.nose&&m.btn>=N&&m.arms&&m.hat&&m.scarf}
  function paint(msg){
    const rolling=m.stack.length<3;
    body.innerHTML=`<p class="center sd-say" id="sd-say" aria-live="polite">${msg||""}</p>
    <div class="sd-stage"><div class="sd-ground"></div><div class="sd-stack">${m.stack.map((s,i)=>ballHTML(s,i)).join("")}</div></div>
    ${m.done?`<div class="center"><button class="big" id="sd-again" type="button">Build another ⛄</button></div>`
      :rolling?`<p class="center muted">Tap the snowballs. Which one goes first?</p><div class="sd-pile" id="sd-pile">${m.pile.map(s=>`<button type="button" class="sd-ball s${s} pile ${b==="s"&&s===next()?"hint":""}" data-s="${s}" aria-label="${s===3?"Big":s===2?"Medium":"Small"} snowball"></button>`).join("")}</div>`
      :tasks()}`;
    if(m.done)$("#sd-again").onclick=man;
    $$("#sd-pile .pile").forEach(bt=>bt.onclick=()=>{
      const s=+bt.dataset.s;
      if(s===next()){m.stack.push(s);m.pile=m.pile.filter(x=>x!==s);sfx("tone",440+s*60,.2,.08);
        paint(m.stack.length===1?"Big and round. This one holds everything up!":m.stack.length===2?"Now the middle one!":"The small one goes on top. Time to decorate!")}
      else{bt.classList.add("shake");say(m.stack.length?"Almost! Pick the biggest one that is left.":"Not that one. The biggest goes on the bottom so it can hold the rest up!")}
    });
    $$("#sd-tasks [data-k]").forEach(bt=>bt.onclick=()=>{
      const k=bt.dataset.k;
      if(k==="eyes"){m.eyes=1;paint("Two coal eyes. Now he can see!")}
      else if(k==="nose"){m.nose=1;paint("A carrot nose. Sniff, sniff!")}
      else if(k==="arms"){m.arms=1;paint("Stick arms. Two of them!")}
      else if(k==="btn"){if(m.btn<N){m.btn++;paint(m.btn+(m.btn===N?"! That's "+N+" buttons. You counted them all!":""))}}
      else{m.open=m.open===k?null:k;paint()}
    });
    $$("#sd-body [data-hat]").forEach(bt=>bt.onclick=()=>{m.hat=bt.dataset.hat;m.open=null;paint("What a fine hat!")});
    $$("#sd-body [data-sc]").forEach(bt=>bt.onclick=()=>{m.scarf=bt.dataset.sc;m.open=null;paint("A cozy scarf!")});
    if(!m.done&&!rolling&&complete()){
      m.done=true;const ex=reward("men");const n=(D().snow||{}).men||1;
      paint(`Your snowman is finished! You counted ${N} buttons. ⛄${ex}`);
      const s=$("#sd-say");if(s&&n>1)s.textContent+=` That's snowman number ${n}!`;
      try{if(A().readOn&&A().readOn())A().speak("Your snowman is finished!")}catch(e){}
    }else if(msg)say(msg);
  }
  paint("Let's build a snowman! First, roll three snowballs.");
}

/* ---------- Snow fort ---------- */
function targets(b){
  if(b==="s")return shuf([[1,2,1],[2,2,2],[2,1,2]]);
  if(b==="p")return Array.from({length:3},()=>{let h;do{h=Array.from({length:4},()=>rnd(1,3))}while(h.every(x=>x===h[0]));return h});
  return Array.from({length:3},()=>{const a=rnd(1,4),c=rnd(1,4),d=rnd(1,4);return [a,c,d,c,a]});
}
function fort(){
  const b=band(),T=targets(b),body=$("#sd-body"),MAXH=b==="e"?5:4;
  let r=0,cur=[],won=false,peek=b==="e",peekT=null;
  function start(){
    cur=T[r].map(()=>0);won=false;peek=b==="e";clearTimeout(peekT);
    paint(r===0?"Build the wall so it matches the picture. Tap a column to add a block.":"New wall! Look at the picture.");
    if(b==="e")peekT=setTimeout(()=>{peek=false;if(!won)paint()},4000);
  }
  function miniHTML(){
    return `<div class="sd-cols mini ${b!=="e"||peek?"":"hide"}" aria-label="Picture to copy">${T[r].map(h=>`<div class="sd-c">${Array.from({length:h},()=>'<i class="sd-blk"></i>').join("")}${b==="s"?`<b>${h}</b>`:""}</div>`).join("")}</div>`;
  }
  function paint(msg){
    const t=T[r];
    body.innerHTML=`<p class="center sd-say" id="sd-say" aria-live="polite">${msg||""}</p>
    <div class="center"><span class="pill">🏰 Wall ${r+1} of 3</span></div>
    <div class="sd-card"><p class="center muted" style="margin:0">Copy this</p>${miniHTML()}
    ${b==="e"&&!peek?'<div class="center"><button class="ghost" id="sd-peek" type="button">👀 Peek</button></div>':""}</div>
    <div class="sd-stage fort"><div class="sd-ground"></div><div class="sd-cols">${cur.map((h,i)=>`<button type="button" class="sd-c col" data-i="${i}" aria-label="Column ${i+1}, ${h} block${h===1?"":"s"}. Tap to add a block.">${Array.from({length:h},()=>'<i class="sd-blk"></i>').join("")}${won?"":`<em class="sd-plus">＋</em>`}</button>`).join("")}</div></div>
    <div class="row" style="justify-content:center;margin-top:8px"><button class="ghost" id="sd-undo" type="button" ${won?"disabled":""}>↩ Take one off</button>${won?`<button class="big" id="sd-nx" type="button" style="margin:0;width:auto;min-width:200px">${r<2?"Next wall →":"Raise the flag 🚩"}</button>`:""}</div>`;
    const pk=$("#sd-peek");if(pk)pk.onclick=()=>{peek=true;paint();clearTimeout(peekT);peekT=setTimeout(()=>{peek=false;if(!won)paint()},3000)};
    $$("#sd-body .col").forEach(c=>c.onclick=()=>{
      if(won)return;const i=+c.dataset.i;
      if(cur[i]>=MAXH){say("That column is full!");return}
      cur[i]++;sfx("tone",330+cur[i]*70,.15,.07);
      if(cur.every((h,k)=>h===t[k])){won=true;sfx("cue","done");
        if(r===2){const ex=reward("forts");paint(`The fort is finished and the flag is flying! 🚩${ex}`)}
        else paint("The wall matches! ✨")}
      else{
        const over=cur[i]>t[i];
        paint(over?"That column is taller than the picture. Tap ↩ to take one off.":cur[i]===t[i]?"That column is just right!":"");
      }
    });
    $("#sd-undo").onclick=()=>{
      let i=-1;for(let k=cur.length-1;k>=0;k--){if(cur[k]>t[k]){i=k;break}}
      if(i<0)for(let k=cur.length-1;k>=0;k--){if(cur[k]>0){i=k;break}}
      if(i>=0&&!won){cur[i]--;paint("Taken off.")}else if(!won)say("There is nothing to take off yet.")
    };
    const nx=$("#sd-nx");if(nx)nx.onclick=()=>{if(r<2){r++;start()}else{open("fort")}};
    if(msg&&!msg.startsWith("The fort is finished"))say(msg);
    if(msg&&msg.startsWith("The fort is finished")){try{if(A().readOn&&A().readOn())A().speak("The fort is finished and the flag is flying!")}catch(e){}}
  }
  start();
}

/* ---------- the tile on the Play tab ---------- */
function decoratePlay(){
  const v=$("#view");if(!v||!A()||!A().D)return;
  const tiles=v.querySelector(".tiles");
  if(!tiles||!tiles.querySelector('[data-s="calm"]')||tiles.querySelector('[data-s="snow"]')||!winterOn())return;
  const b=document.createElement("button");b.className="tile";b.dataset.s="snow";b.innerHTML="<span>⛄</span>Snow Day";b.onclick=()=>open();tiles.appendChild(b);
}
function start(){
  const v=$("#view");if(!v)return;
  new MutationObserver(decoratePlay).observe(v,{childList:true});
  decoratePlay();
}
window.GTSnow={open,targets};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
