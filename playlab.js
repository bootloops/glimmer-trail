/* Glimmer Trail: Play Lab. Age-aware Play tab, the Glow Snake game (all ages) and Pattern Lab (Explorers).
   Explorers (ages 9-11) see harder games and the toddler-style ones are tucked away; Grown-ups can switch "Show all games" on.
   Loaded after app.js. Uses window.GT_API; sounds come from window.GTAudio when present. Nothing leaves the device. */
(function(){
"use strict";
const A=()=>window.GT_API;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const band=()=>{try{return A().band()}catch(e){return "p"}};
const D=()=>A().D(),save=()=>A().save(),esc=s=>A().esc(s);
const sfx=(k,...a)=>{try{if(window.GTAudio&&window.GTAudio[k])window.GTAudio[k](...a)}catch(e){}};
const SOL=[396,417,528,639,741,852];
const reduced=()=>document.body.classList.contains("reduce")||(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const showAll=()=>{try{return !!A().S().settings.showAllGames}catch(e){return false}};
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
let dbg={};
let autoT=0;
const LAB={perSolve:1,perDay:10,levelUp:1};
const autoOn=()=>{try{return A().S().settings.autoNext!==false}catch(e){return true}};
const speaking=()=>{try{return !!(window.speechSynthesis&&window.speechSynthesis.speaking)}catch(e){return false}};
const dayKey=()=>{const t=new Date();return t.getFullYear()+"-"+String(t.getMonth()+1).padStart(2,"0")+"-"+String(t.getDate()).padStart(2,"0")};
/* after a solved puzzle: show a time bar on Next puzzle, then move on by itself (Stay holds it) */
function schedule(go,stay,ms,next){
  if(!autoOn())return;
  go.classList.add("pl-auto");go.style.setProperty("--auto",ms+"ms");
  const stop=()=>{clearTimeout(autoT);go.classList.remove("pl-auto");if(stay)stay.hidden=true};
  if(stay){stay.hidden=false;stay.onclick=stop}
  let waited=0;
  const tryGo=()=>{
    if(!go.isConnected)return;
    if($("#ls-done")){stop();return}
    if(speaking()&&waited<6000){waited+=300;autoT=setTimeout(tryGo,300);return}
    next();
  };
  autoT=setTimeout(tryGo,ms);
}

/* ---------- Play home: age-aware tiles ---------- */
function decoratePlay(){
  const v=$("#view");if(!v||!A()||!A().D)return;
  const tiles=v.querySelector(".tiles");
  if(!tiles||!tiles.querySelector('[data-s="calm"]')||tiles.querySelector('[data-s="lab"]'))return;
  const add=(s,e,l)=>{const b=document.createElement("button");b.className="tile";b.dataset.s=s;b.innerHTML=`<span>${e}</span>${l}`;b.onclick=()=>open(s);tiles.appendChild(b)};
  if(band()==="e"){
    if(!showAll())["bubble","pattern"].forEach(k=>{const t=tiles.querySelector(`[data-s="${k}"]`);if(t)t.remove()});
    add("lab","🔬","Pattern Lab");
    const p=v.querySelector("p.muted");if(!showAll()&&p)p.textContent="Challenges and free play. No timers, no rush.";
  }
}
function open(s){if(s==="lab")labView()}
function head(title){return `<div class="qbar"><button class="qbtn" id="pb" aria-label="Back">←</button><h2 style="margin:0;flex:1">${title}</h2></div>`}

/* ---------- Pattern Lab (Explorers) ---------- */
function genPat(L){
  L=Math.max(1,Math.min(7,L));let seq=[],rule="",hint="",n=6;
  if(L===1){const a=rnd(2,15),k=rnd(3,9);seq=Array.from({length:n},(_,i)=>a+i*k);rule=`add ${k} each time`;hint="Look at the gap between neighbours."}
  else if(L===2){const a=rnd(1,4),m=rnd(2,3);seq=Array.from({length:n},(_,i)=>a*m**i);rule=`multiply by ${m} each time`;hint="Each number is a multiple of the one before."}
  else if(L===3){const a=rnd(1,10),x=rnd(2,5),y=rnd(6,9);seq=[a];for(let i=1;i<n+1;i++)seq.push(seq[i-1]+(i%2?x:y));rule=`add ${x}, then add ${y}, and repeat`;hint="The gaps take turns. Look at every other gap."}
  else if(L===4){const s=rnd(1,4),c=rnd(0,5);seq=Array.from({length:n},(_,i)=>(s+i)**2+c);rule=c?`square numbers, plus ${c}`:"square numbers (1×1, 2×2, 3×3…)";hint="The gaps themselves are growing by the same amount."}
  else if(L===5){seq=[rnd(1,4),rnd(2,6)];while(seq.length<n+1)seq.push(seq[seq.length-1]+seq[seq.length-2]);rule="each number is the sum of the two before it";hint="Try adding two neighbours together."}
  else if(L===6){const s=rnd(4,9),k=rnd(1,3);seq=[s];for(let i=1;i<n+1;i++)seq.push(i%2?seq[i-1]*2:seq[i-1]-k);rule=`double, then subtract ${k}, and repeat`;hint="Two different steps take turns."}
  else{const a=rnd(1,5),k=rnd(2,4),b=rnd(1,3),m=2;const A1=[a],B1=[b];for(let i=1;i<4;i++){A1.push(A1[i-1]+k);B1.push(B1[i-1]*m)}seq=[];for(let i=0;i<4;i++){seq.push(A1[i]);seq.push(B1[i])}rule=`two patterns take turns: one adds ${k}, the other doubles`;hint="Split it into two lists: the 1st, 3rd, 5th… and the 2nd, 4th, 6th…"}
  const ans=seq[seq.length-1],show=seq.slice(0,-1),gap=Math.abs(seq[seq.length-1]-seq[seq.length-2])||2;
  const pool=new Set([ans+1,ans-1,ans+gap,ans-gap,ans+2,ans*2,ans-2,ans+10].filter(x=>x!==ans&&x>0));
  for(let k=3;pool.size<3;k++){[ans+k,ans-k].forEach(x=>{if(x>0&&x!==ans)pool.add(x)})}
  const opts=shuf([ans,...shuf([...pool]).slice(0,3)]);
  return {seq,show,ans,opts,rule,hint,L};
}
function labView(){
  const v=$("#view"),d=D();d.lab=d.lab||{lvl:1,hi:0,lo:0,solved:0};const lab=d.lab;
  const draw=()=>{
    clearTimeout(autoT);const pz=genPat(lab.lvl);let tries=0,done=false;dbg.pz=pz;
    v.innerHTML=head("Pattern Lab 🔬")+`<div class="center" style="margin-bottom:6px"><span class="pill">🎚️ Level ${lab.lvl}</span> <span class="pill">🧩 ${lab.solved} solved</span></div>
    <div class="q-card"><p class="center" style="font-weight:800;margin:0 0 4px">What comes next?</p><div class="pzseq">${pz.show.map(x=>`<b>${x}</b>`).join("")}<b class="q">?</b></div>
    <div class="chips" id="pc" style="justify-content:center">${pz.opts.map(o=>`<button class="chip lg" type="button" data-v="${o}">${o}</button>`).join("")}</div><div id="pn"></div>
    <button class="ghost" id="hint" type="button">💡 Hint</button><button class="big" id="go" hidden type="button">Next puzzle</button><button class="ghost" id="stay" hidden type="button">⏸ Stay</button></div>`;
    $("#pb").onclick=()=>A().go("play");
    $("#hint").onclick=()=>{$("#pn").innerHTML=`<div class="nudge">${esc(pz.hint)}</div>`};
    $$("#pc .chip").forEach(c=>c.onclick=()=>{
      if(done)return;
      if(+c.dataset.v===pz.ans){
        done=true;$$("#pc .chip").forEach(x=>x.disabled=true);c.classList.add("on");
        sfx("cue","done");try{A().confetti()}catch(e){}
        lab.solved++;
        if(!tries){lab.hi++;lab.lo=0}else{lab.hi=0}
        let msg="";if(lab.hi>=3&&lab.lvl<7){lab.lvl++;lab.hi=0;msg="Level up! ⭐ Pattern Lab is now level "+lab.lvl}
        let earn=0;const dk=dayKey();if(lab.sd!==dk){lab.sd=dk;lab.sn=0}
        if((lab.sn||0)<LAB.perDay){lab.sn=(lab.sn||0)+1;earn+=LAB.perSolve}
        if(msg)earn+=LAB.levelUp;
        if(earn){const dd=D();dd.stars=(dd.stars||0)+earn;try{A().chrome()}catch(e){}}
        save();if(msg)A().toast(msg);
        const note=(earn?" +"+earn+" ⭐":"")+(lab.sn>=LAB.perDay?" That is all the stars for today, but keep playing for fun!":"");
        $("#pn").innerHTML=`<div class="nudge ok">Yes! The rule: ${esc(pz.rule)}. 💡${note}</div>`;
        try{if(A().readOn&&A().readOn())A().speak("Yes! The rule: "+pz.rule)}catch(e){}
        const go=$("#go"),stay=$("#stay");go.hidden=false;go.onclick=()=>{clearTimeout(autoT);draw()};
        schedule(go,stay,3200+(msg?1500:0)+(earn?400:0),draw);
      }else{
        tries++;c.classList.add("shake");c.disabled=true;lab.hi=0;lab.lo++;
        if(lab.lo>=3&&lab.lvl>1){lab.lvl--;lab.lo=0;A().toast("Glim made it a little easier. Mistakes help brains grow!")}
        save();$("#pn").innerHTML=`<div class="nudge">Not yet! Check how the numbers change, or tap Hint. 💭</div>`;
      }
    });
  };
  draw();
}

/* ---------- Grown-ups: show all games ---------- */
function injectGU(){
  const v=$("#view"),a=A();
  const gu=v&&v.querySelector(".gu");if(!gu||!a||gu.querySelector("#pl-sec"))return;
  const anchor=$$("h3",gu).find(h=>/^Settings/.test(h.textContent));if(!anchor)return;
  const on=showAll();
  anchor.insertAdjacentHTML("beforebegin",`<h3>🎮 Games</h3><div class="card" id="pl-sec"><div class="switch"><span>Show all Play games to Explorers (ages 9–11)</span><button id="pl-all" class="${on?"on":""}" type="button">${on?"On":"Off"}</button></div><p class="muted" style="margin-top:6px">Explorers normally see harder games. Turn this on to bring back Calm Bubble and Pattern Play.</p></div>`);
  $("#pl-all").onclick=e=>{const s=a.S().settings;s.showAllGames=!s.showAllGames;a.save();e.currentTarget.textContent=s.showAllGames?"On":"Off";e.currentTarget.classList.toggle("on",!!s.showAllGames)};
}
function start(){
  const v=$("#view");if(!v)return;
  new MutationObserver(()=>{decoratePlay();injectGU()}).observe(v,{childList:true});
  decoratePlay();injectGU();
}
window.GTLab={open,genPat,_dbg:()=>dbg};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
