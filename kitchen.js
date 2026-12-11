/* Glimmer Trail: Kitchen recipes and the Mailbox. Two small, calm, no-timer activities for the Pet House.
   - Kitchen: tap the 🥣 Mix bowl to open the Recipe Book. Each recipe is a few steps: count the ingredients, stir, put steps in order, pick the right one,
     use fractions (Explorers) and read a clock. When the dish is ready you give it to your pet. It fills the pet's tummy and counts as a day of care.
     The first dish each day earns 1 star. Nothing runs out, nothing is random, and there are no wrong-answer penalties (just a hint).
   - Yard: the 📬 Mailbox holds one postcard from Glim each day (a kind idea to try at home). Opening it earns 1 star. The flag is up when there is mail.
     Old postcards can be read again.
   - Recipes are plain data (RECIPES below), so more can be added later, including ones a grown-up approves from the local AI.
   Needs clocks.js, and the "Mix" and "Mailbox" things in the Pet House (pethouse.js). Saves only counts: d.kitchen (cooked, starDay) and d.mail (day, got). */
(function(){
"use strict";
const A=()=>window.GT_API;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduced=()=>document.body.classList.contains("reduce")||(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const band=()=>{try{return A().band()}catch(e){return "p"}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const tone=f=>{try{A().tone(f,.15,.07)}catch(e){}};
const speak=t=>{try{if(A().readOn&&A().readOn())A().speak(String(t).replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/gu,""))}catch(e){}};
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const today=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const dayNo=()=>{const d=new Date();return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)};
const clk=()=>window.GTClock;

/* ---------- recipes (data) ----------
   k: count (tap to add, then Done), stir (tap the spoon n times), order (tap the cards in order, cards listed in the right order),
      pick (choose one: options are [text, isRight]), scoop (like count, with a fraction scoop), clock (read a clock, options are times),
      clockpick (a time is shown in numbers, pick the clock that shows it) */
const RECIPES=[
 {id:"fruit",e:"🥣",n:"Fruit Bowl",for:"s",dish:"🍓",steps:[
  {k:"count",say:"Let's add 3 strawberries. Tap the pile, then tap Done!",item:"🍓",n:3},
  {k:"count",say:"Now add 2 bananas.",item:"🍌",n:2},
  {k:"stir",say:"Stir it up! Tap the spoon 5 times.",n:5},
  {k:"pick",say:"Which fruit is yellow?",opts:[["🍌",1],["🍓",0],["🫐",0]]}]},
 {id:"sandwich",e:"🥪",n:"Sandwich Stack",for:"p",dish:"🥪",steps:[
  {k:"order",say:"What do we do first? Tap the steps in order.",cards:["Wash your hands 🧼","Get two slices of bread 🍞","Add the cheese 🧀","Put the top on 🥪"]},
  {k:"count",say:"Add 4 slices of tomato.",item:"🍅",n:4},
  {k:"count",say:"Add 5 pieces of lettuce.",item:"🥬",n:5},
  {k:"clockpick",say:"Lunch is at 12:00. Which clock shows lunch time?",time:[12,0],decoys:[[6,0],[3,0]]}]},
 {id:"pancakes",e:"🥞",n:"Pancake Party",for:"e",dish:"🥞",steps:[
  {k:"scoop",say:"The recipe needs ¾ cup of flour. Your scoop holds ¼ cup. How many scoops?",item:"🌾",frac:"¼ cup",n:3,sum:"3 × ¼ = ¾"},
  {k:"scoop",say:"Now ½ cup of milk. Your scoop holds ¼ cup.",item:"🥛",frac:"¼ cup",n:2,sum:"2 × ¼ = ½"},
  {k:"order",say:"Put the cooking steps in order.",cards:["Mix the batter","Pour some on the pan","Wait for bubbles","Flip it over","Serve it up"]},
  {k:"clock",say:"The pancakes go in the pan at 3:00 and cook for 15 minutes. What time are they ready?",time:[3,15],start:[3,0],opts:["3:15","3:30","4:15"]}]}
];
const POSTCARDS=[
 ["🌞","Look out of a window. Is it day or night? How do you know?"],
 ["🕰️","Find a clock at home. Can you point to the short hand? That one shows the hour."],
 ["🍓","Count five fruits in your kitchen. Which one is your favorite?"],
 ["🐢","Slow and steady! Take three slow breaths with your pet."],
 ["🧦","Find two things that match. A pair is two things that go together."],
 ["🌈","Name three things you can see that are red."],
 ["🎵","Clap a beat: clap, clap, rest. Can your pet copy you?"],
 ["🥣","Ask a grown-up if you can help stir something today."],
 ["📖","Read a page of a story together. What do you think happens next?"],
 ["💧","Water helps plants grow. Can you help water a plant?"],
 ["🧹","Tidy up five things. Count them as you go!"],
 ["🌙","Good night! What was the best part of your day?"],
 ["🔢","Count the steps from your door to the kitchen."],
 ["🕐","At bedtime, look at a clock. Which number is the short hand near?"]
];

/* ---------- saved counts ---------- */
const K=()=>{const d=A().D();d.kitchen=d.kitchen||{cooked:{},starDay:""};d.kitchen.cooked=d.kitchen.cooked||{};return d.kitchen};
const M=()=>{const d=A().D();d.mail=d.mail||{day:"",got:[]};d.mail.got=d.mail.got||[];return d.mail};
const save=()=>{try{A().save()}catch(e){}};
const log=(k,id,x)=>{try{if(window.GTLog)window.GTLog.add(k,id,x||{})}catch(e){}};

/* ---------- overlay ---------- */
let CTX=null,OV=null,lastFocus=null;
function shell(title){
  close(true);
  lastFocus=document.activeElement;
  OV=document.createElement("div");OV.className="kc";OV.setAttribute("role","dialog");OV.setAttribute("aria-modal","true");OV.setAttribute("aria-label",title);
  OV.innerHTML=`<div class="kc-card"><div class="kc-top"><h2 id="kc-title"></h2><button class="kc-rd" id="kc-rd" type="button" aria-label="Read aloud">🔊</button><button class="kc-x" id="kc-x" type="button" aria-label="Close">✕</button></div><div id="kc-body"></div></div>`;
  document.body.appendChild(OV);
  OV.addEventListener("click",e=>{if(e.target===OV)close()});
  $("#kc-x").onclick=()=>close();
  document.addEventListener("keydown",onKey,true);
  return $("#kc-body");
}
function onKey(e){if(OV&&e.key==="Escape"){e.preventDefault();e.stopPropagation();close()}}
function close(quiet){
  document.removeEventListener("keydown",onKey,true);
  if(OV){OV.remove();OV=null}
  try{if(window.speechSynthesis)speechSynthesis.cancel()}catch(e){}
  if(!quiet&&lastFocus&&lastFocus.focus)try{lastFocus.focus()}catch(e){}
}
const setTitle=(t,read)=>{$("#kc-title").textContent=t;const b=$("#kc-rd");b.onclick=()=>speak(read||t)};

/* ---------- recipe book ---------- */
function book(){
  const b=shell("Recipe Book");setTitle("🥣 Recipe Book","Recipe Book. Pick something to make.");
  const k=K(),me=band();
  b.innerHTML=`<p class="kc-say">Pick something to make for your pet!</p><div class="kc-recs">${RECIPES.map(r=>`<button type="button" class="kc-rec ${r.for===me?"rec":""}" data-id="${r.id}"><span class="kc-re">${r.e}</span><b>${esc(r.n)}</b><small>${r.for===me?"Good for you":"Cooked "+(k.cooked[r.id]||0)+" time"+((k.cooked[r.id]||0)===1?"":"s")}</small></button>`).join("")}</div>`;
  $$(".kc-rec",b).forEach(x=>x.onclick=()=>cook(RECIPES.find(r=>r.id===x.dataset.id)));
  const f=$(".kc-rec.rec",b)||$(".kc-rec",b);if(f)try{f.focus({preventScroll:true})}catch(e){}
}
function cook(r){
  const b=shell(r.n);setTitle(r.e+" "+r.n,r.n);
  let i=0;
  const dots=()=>r.steps.map((_,j)=>`<i class="${j<i?"on":j===i?"now":""}"></i>`).join("");
  function step(){
    if(i>=r.steps.length)return done(r);
    const s=r.steps[i];
    b.innerHTML=`<div class="kc-dots" aria-label="Step ${i+1} of ${r.steps.length}">${dots()}</div><p class="kc-say" id="kc-say">${esc(s.say)}</p><div class="kc-stage" id="kc-stage"></div><div class="kc-msg" id="kc-msg" role="status" aria-live="polite"></div>`;
    $("#kc-rd").onclick=()=>speak(s.say);speak(s.say);
    ({count,scoop:count,stir,order,pick,clock:clockQ,clockpick})[s.k](s,()=>{i++;setTimeout(step,900)});
  }
  step();
}
const msg=(t,ok)=>{const m=$("#kc-msg");if(m){m.textContent=t;m.className="kc-msg"+(ok?" ok":"")}};
const win=(t)=>{msg(t,true);tone(660);setTimeout(()=>tone(880),120)};

function count(s,next){
  const st=$("#kc-stage");let n=0,done=false;
  st.innerHTML=`<div class="kc-bowl" aria-hidden="true"><div class="kc-in" id="kc-in"></div></div><div class="kc-cnt" id="kc-cnt" aria-live="polite">0</div><div class="kc-row"><button type="button" class="kc-pile" id="kc-add" aria-label="Add one ${esc(s.item)}"><span>${s.item}</span><small>${s.frac?"Tap to add a scoop ("+esc(s.frac)+")":"Tap to add one"}</small></button><button type="button" class="ghost" id="kc-undo">↩ Undo</button><button type="button" class="big" id="kc-ok">Done!</button></div>`;
  const draw=()=>{$("#kc-cnt").textContent=n;const inn=$("#kc-in");inn.innerHTML="";for(let j=0;j<n;j++){const sp=document.createElement("span");sp.textContent=s.item;sp.style.setProperty("--r",((j*47)%30-15)+"deg");sp.style.left=(8+((j*23)%76))+"%";sp.style.bottom=(4+Math.floor(j/4)*22)+"px";inn.appendChild(sp)}};
  $("#kc-add").onclick=()=>{if(done)return;n=Math.min(n+1,20);draw();tone(420+n*40);speak(String(n));msg("")};
  $("#kc-undo").onclick=()=>{if(done||!n)return;n--;draw();msg("")};
  $("#kc-ok").onclick=()=>{
    if(done)return;
    if(n===s.n){done=true;win(s.sum?`Yes! ${s.sum}`:`Yes! ${s.n} is just right.`);speak(s.sum||`${s.n} is just right`);next()}
    else if(n<s.n)msg(`Not yet. We need ${s.n} and you have ${n}. Tap the pile to add more.`);
    else msg(`That is too many. We need ${s.n} and you have ${n}. Tap Undo to take some out.`);
  };
}
function stir(s,next){
  const st=$("#kc-stage");let n=0;
  st.innerHTML=`<div class="kc-bowl big" aria-hidden="true"><div class="kc-swirl" id="kc-sw"></div></div><div class="kc-stirs" id="kc-st">${Array.from({length:s.n},()=>"<i></i>").join("")}</div><div class="kc-row"><button type="button" class="kc-pile" id="kc-sp" aria-label="Stir with the spoon"><span id="kc-spo">🥄</span><small>Tap to stir</small></button></div>`;
  $("#kc-sp").onclick=()=>{
    if(n>=s.n)return;n++;tone(330+n*50);
    $$("#kc-st i")[n-1].classList.add("on");
    const sw=$("#kc-sw");sw.style.transform=`rotate(${n*72}deg)`;
    if(n===s.n){$("#kc-sp").disabled=true;win("Mmm, nicely stirred!");next()}
  };
}
function order(s,next){
  const st=$("#kc-stage");let at=0,miss=0;
  const cards=shuf(s.cards.map((t,i)=>({t,i})));
  st.innerHTML=`<ol class="kc-slots">${s.cards.map((_,j)=>`<li data-j="${j}"><b>${j+1}</b><span></span></li>`).join("")}</ol><div class="kc-cards">${cards.map(c=>`<button type="button" class="kc-card2" data-i="${c.i}">${esc(c.t)}</button>`).join("")}</div>`;
  $$(".kc-card2",st).forEach(b=>b.onclick=()=>{
    if(b.disabled)return;
    if(+b.dataset.i===at){
      b.disabled=true;b.classList.add("placed");$(`.kc-slots li[data-j="${at}"] span`,st).textContent=b.textContent;$(`.kc-slots li[data-j="${at}"]`,st).classList.add("full");
      at++;tone(500+at*60);msg("");
      if(at===s.cards.length){win("You put them in the right order!");next()}
    }else{
      miss++;b.classList.add("shake");setTimeout(()=>b.classList.remove("shake"),420);
      msg(miss>=2?`Hint: step ${at+1} is "${s.cards[at]}".`:`Not yet. What comes ${at?"next":"first"}?`);
    }
  });
}
function pick(s,next){
  const st=$("#kc-stage");let miss=0;
  st.innerHTML=`<div class="kc-opts">${shuf(s.opts).map(o=>`<button type="button" class="chip lg" data-r="${o[1]}">${o[0]}</button>`).join("")}</div>`;
  $$(".chip",st).forEach(b=>b.onclick=()=>{
    if(+b.dataset.r){$$(".chip",st).forEach(x=>x.disabled=true);b.classList.add("on");win("Yes!");next()}
    else{miss++;b.classList.add("shake");b.disabled=true;msg("Not that one. Try another!")}
  });
}
function clockQ(s,next){
  const st=$("#kc-stage"),C=clk();let miss=0;
  st.innerHTML=`<div class="kc-clock">${C?C.svg(s.start[0],s.start[1],{size:150}):""}</div><div class="kc-opts">${shuf(s.opts).map(o=>`<button type="button" class="chip lg" data-t="${o}">${o}</button>`).join("")}</div>`;
  const right=C?C.digital(s.time[0],s.time[1]):s.opts[0];
  $$(".chip",st).forEach(b=>b.onclick=()=>{
    if(b.dataset.t===right){$$(".chip",st).forEach(x=>x.disabled=true);b.classList.add("on");st.querySelector(".kc-clock").innerHTML=C.svg(s.time[0],s.time[1],{size:150});win(`Yes! ${right} is ${C.words(s.time[0],s.time[1])}.`);speak(C.words(s.time[0],s.time[1]));next()}
    else{miss++;b.classList.add("shake");b.disabled=true;msg("Count on from the start time. Try another!")}
  });
}
function clockpick(s,next){
  const st=$("#kc-stage"),C=clk();
  const opts=shuf([s.time,...s.decoys]);
  st.innerHTML=`<div class="kc-digital">${C?C.digital(s.time[0],s.time[1]):""}</div><div class="kc-clocks">${opts.map(t=>`<button type="button" class="kc-cb" data-r="${t===s.time?1:0}" aria-label="Clock showing ${C?C.words(t[0],t[1]):""}">${C?C.svg(t[0],t[1],{size:110,label:""}):""}</button>`).join("")}</div>`;
  $$(".kc-cb",st).forEach(b=>b.onclick=()=>{
    if(+b.dataset.r){$$(".kc-cb",st).forEach(x=>x.disabled=true);b.classList.add("on");win("Yes! "+C.words(s.time[0],s.time[1])+".");speak(C.words(s.time[0],s.time[1]));next()}
    else{b.classList.add("shake");b.disabled=true;msg("Look at the short hand. Which number should it point to?")}
  });
}

/* ---------- finishing: give the dish to the pet ---------- */
function done(r){
  const b=$("#kc-body");setTitle(r.e+" "+r.n,"Your "+r.n+" is ready!");
  const name=(()=>{try{return A().prof().name}catch(e){return "your pet"}})();
  b.innerHTML=`<div class="kc-fin"><div class="kc-dish" aria-hidden="true">${r.dish}</div><h3>Your ${esc(r.n)} is ready!</h3><p class="kc-say">Give it to ${esc(name)}.</p><button type="button" class="big" id="kc-give">🍽️ Give to ${esc(name)}</button></div>`;
  speak("Your "+r.n+" is ready! Give it to "+name);
  $("#kc-give").onclick=()=>{
    const k=K();k.cooked[r.id]=(k.cooked[r.id]||0)+1;
    let star="";if(k.starDay!==today()){k.starDay=today();const d=A().D();d.stars=(d.stars||0)+1;star=" +1 ⭐ for cooking today!";try{A().chrome()}catch(e){}}
    feedPet();save();log("kitchen",r.id,{});
    try{A().confetti()}catch(e){}
    close();
    if(CTX){try{CTX.fx([r.dish,"💛",r.dish]);CTX.hop();CTX.say(`Yum, yum! ${r.dish} Thank you, ${name}!${star}`)}catch(e){}}
  };
}
function feedPet(){
  const g=window.GTPet;if(!g||!g.P)return;
  try{
    const p=g.P(),t=today();
    p.t.tum=Date.now();p.bond=(p.bond||0)+2;p.days=p.days||[];if(!p.days.includes(t))p.days.push(t);
    p.gold=p.gold||{};p.gold.tum=Date.now()+18000;
    const m=$('#ph-meters [data-m="tum"]');
    if(m){const bar=$(".mbar b",m);if(bar)bar.style.width=g.level(p,"tum")+"%";m.classList.add("gold","boost");setTimeout(()=>m.classList.remove("boost"),1100)}
  }catch(e){}
}

/* ---------- the Mailbox ---------- */
const card=()=>POSTCARDS[dayNo()%POSTCARDS.length];
const hasMail=()=>M().day!==today();
function paintBox(){
  try{const w=window.GTPetBrain&&window.GTPetBrain.world;if(w&&w.tags&&!w.tags.Mailbox)w.tags.Mailbox=["wonder","curious"]}catch(e){}
  const b=$('.pm-prop[aria-label="Mailbox"]');if(!b)return;
  const e=$(".pm-pe",b);const want=hasMail()?"📬":"📭";if(e&&e.textContent!==want)e.textContent=want;
  b.classList.toggle("has",hasMail());
}
function mail(){
  if(!hasMail())return history(true);
  const [e,t]=card(),b=shell("Postcard");setTitle("📬 A postcard from Glim","A postcard from Glim. "+t);
  b.innerHTML=`<div class="kc-post"><div class="kc-stamp" aria-hidden="true">${e}</div><p class="kc-say">${esc(t)}</p><button type="button" class="big" id="kc-claim">Thank you, Glim! +1 ⭐</button></div>`;
  speak(t);
  $("#kc-claim").onclick=()=>{
    const m=M();m.day=today();m.got=m.got||[];m.got.push(dayNo()%POSTCARDS.length);m.got=m.got.slice(-14);
    const d=A().D();d.stars=(d.stars||0)+1;try{A().chrome()}catch(e2){}
    save();log("mail","",{});paintBox();try{A().confetti()}catch(e3){}tone(784);
    close();if(CTX){try{CTX.fx(["💌","⭐"]);CTX.hop();CTX.say("A postcard! "+t+" +1 ⭐")}catch(e4){}}
  };
}
function history(empty){
  const b=shell("Postcards"),m=M(),got=[...new Set(m.got||[])].reverse().slice(0,6);
  setTitle("📭 Postcards","Postcards");
  b.innerHTML=`${empty?'<p class="kc-say">No new mail today. Come back tomorrow!</p>':""}${got.length?`<div class="kc-old">${got.map(i=>`<div class="kc-oldc"><span aria-hidden="true">${POSTCARDS[i][0]}</span><p>${esc(POSTCARDS[i][1])}</p></div>`).join("")}</div>`:'<p class="muted kc-say">Your postcards will be kept here.</p>'}`;
}

/* ---------- hook into the Pet House ---------- */
const prev=window.GTRoomAct;
window.GTRoomAct=function(a,ctx){
  if(a==="mix"||a==="mail"){CTX=ctx;if(a==="mix")book();else mail();return true}
  return prev?prev(a,ctx):false;
};
function start(){
  const v=document.getElementById("view");if(!v)return;
  new MutationObserver(paintBox).observe(v,{childList:true,subtree:true});
  paintBox();
}
window.GTKitchen={book,cook,mail,RECIPES,POSTCARDS,hasMail,paintBox};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
