/* Glimmer Trail: Kindness 1 (Phase 1). Kindness and repair, played with your pet buddy.
   - Buddy's Hard Day: six short stories where Buddy has a tough moment (a tower falls, being left out, a broken toy, thunder, losing a game, missing home).
     You choose how to help. Older children also name how Buddy feels. Kind choices fill Buddy's hearts. A less kind choice never costs anything: Buddy gently says how it feels and you try another.
     Seedlings get one short step with two choices, Sprouts and Explorers get three steps with three choices.
   - Calm Corner: pick a feeling, breathe together with Buddy (a growing and shrinking circle, with the words and counts on screen), then say how you feel now. No timers or scores.
   - Good game moment: when any Game Night game ends, a small "Say something kind?" row appears on the result card: high five, good game, or kind words for Buddy to answer. It is always optional and never delays the result.
   - Everything is built in, nothing is written by an AI model, nothing leaves the device. Each finished story or calm moment gives +1 star and is logged on the device.
   - Uses the shared Buddy kit from gamenight.js (so that file must be loaded first). Loaded after gamenight5.js. */
(function(){
"use strict";
const kit=window.GTNight&&window.GTNight.kit;
if(!kit)return;
const {$,$$,esc,rand,pick,shuf,reduced,later,stopAll,tone,who,petHTML,mood,say,LINES}=kit;
let lastA=null;
const FEEL=[["😢","sad"],["😨","scared"],["😠","cross"],["🥺","lonely"],["😟","worried"]];
const kd=a=>{let d={};try{d=a.D()}catch(e){}if(!d.kind||typeof d.kind!=="object")d.kind={};const k=d.kind;if(!k.stories)k.stories={};k.goodGames=k.goodGames|0;k.calm=k.calm|0;return k};
const save=a=>{try{a.save()}catch(e){}};
function award(a,id,extra){
  try{const d=a.D();d.stars=(d.stars||0)+1;save(a);if(a.chrome)a.chrome()}catch(e){}
  try{if(window.GTLog)window.GTLog.add("kind",id,extra||{})}catch(e){}
  try{a.confetti()}catch(e){}
}
/* ---------- the stories ---------- */
const S=(t,q,r)=>({t,q,r});
const STORIES=[
 {id:"tower",emoji:"🧱",title:"The Tumbling Tower",
  setup:"Buddy worked so hard on a tall block tower. Then it fell down with a crash! Buddy's ears droop.",setupS:"Buddy's tall tower fell down. Crash!",feel:[0,2],
  steps:[
   {q:"What could you do to help Buddy?",o:[S("Give Buddy a gentle hug",2,"Ahh, that feels cozy. Thank you!"),S("Say, “Don't worry, it's just blocks”",1,"Thanks for trying. It still feels a bit sad, but it helps that you're here."),S("Walk away and play something else",0,"Hmm, that makes me feel more alone. Could you try something else?")]},
   {q:"Buddy takes a big breath. What next?",o:[S("Build a new tower together, one block at a time",2,"A new tower! This one will be even better."),S("Look for a different game",1,"Maybe later. I'd like to try again with you."),S("Laugh and point at the blocks",0,"Laughing makes me feel worse. Can you try a kinder way?")]}]},
 {id:"leftout",emoji:"🎈",title:"Left Out",
  setup:"Buddy asked to join a game, but the others said, “Not now.” Buddy is standing all by itself.",setupS:"The others said no to Buddy. Buddy is alone.",feel:[3,0],
  steps:[
   {q:"How can you be a friend to Buddy?",o:[S("Say, “Come and play with me!”",2,"Yes! Now I don't feel alone."),S("Sit next to Buddy and say, “I'm here”",1,"Thank you for sitting with me. That helps."),S("Tell Buddy to stop being sad",0,"I can't just stop. It helps when someone listens. Could you try another way?")]},
   {q:"Buddy asks, “Why did that happen?” What can you say?",o:[S("“I'm not sure, but it's not your fault. You're a good friend.”",2,"Thank you. I needed to hear that."),S("“Maybe they were busy.”",1,"Maybe. I still feel a bit sad, but thank you."),S("“Maybe you're not much fun.”",0,"That hurts. Can you say something kinder?")]}]},
 {id:"toy",emoji:"🧸",title:"Oops, I Broke It",
  setup:"Buddy was playing and accidentally broke a friend's toy. Buddy feels terrible.",setupS:"Buddy broke a friend's toy by accident. Oh no!",feel:[4,0],
  steps:[
   {q:"What could Buddy do first?",o:[S("Tell the friend the truth and say sorry",2,"Telling the truth is brave. Thank you for helping me."),S("Ask a grown-up for help",1,"Good idea. A grown-up can help too."),S("Hide the toy and say nothing",0,"I'd feel even worse hiding it. Can you help me pick a braver way?")]},
   {q:"How can Buddy make it better?",o:[S("Offer to help fix it, and say it was an accident",2,"Yes. Helping to fix it feels so much better."),S("Say, “I'll be more careful next time”",1,"I will try. That helps a bit."),S("Say that someone else did it",0,"That isn't fair to them. Can you pick a fairer way?")]}]},
 {id:"thunder",emoji:"⛈️",title:"The Loud Thunder",
  setup:"Thunder rumbles outside. Buddy hides under a blanket and shivers.",setupS:"Thunder! Buddy is scared.",feel:[1,4],
  steps:[
   {q:"What could you say to Buddy?",o:[S("Sit close and say, “I'm right here”",2,"That makes me feel safe. Thank you."),S("Say, “It's far away”",1,"That helps a little."),S("Say, “Don't be silly!”",0,"My feelings are real. Could you try something kinder?")]},
   {q:"What helps Buddy feel safer?",o:[S("Breathe slowly together: in, and out",2,"In… and out… I feel calmer already."),S("Wrap up in a cozy blanket",1,"Cozy! That's nice."),S("Say, “Stop shaking!”",0,"I can't help it. Can you pick something gentler?")]}]},
 {id:"lostgame",emoji:"🎲",title:"A Grumpy Moment",
  setup:"Buddy lost a game and feels grumpy. Buddy crosses its arms.",setupS:"Buddy lost a game. Grumpy!",feel:[2,0],
  steps:[
   {q:"What can you say to Buddy?",o:[S("“Good game! You tried really hard.”",2,"Thank you. That helps me feel better."),S("“We can play again later.”",1,"Okay. Maybe later."),S("“I won, ha ha!”",0,"Ouch, that makes grumpy worse. Could you try a kinder way?")]},
   {q:"How can you both feel better?",o:[S("Share a high five and say what you liked",2,"High five! I liked the game too."),S("Take a snack break",1,"A snack sounds good."),S("Say, “You always lose”",0,"That isn't true, and it hurts. Can you pick a kinder idea?")]}]},
 {id:"home",emoji:"🏠",title:"Missing Home",
  setup:"It's getting dark, and Buddy misses home and family. Buddy's eyes are watery.",setupS:"Buddy misses home. Sniff.",feel:[3,0],
  steps:[
   {q:"What could you say to Buddy?",o:[S("“It's okay to miss them.”",2,"Thank you. Just hearing that helps."),S("“They will be back soon.”",1,"I hope so. That's nice to hear."),S("“Stop crying.”",0,"I can't stop that fast. Could you try something gentler?")]},
   {q:"What could cheer Buddy up?",o:[S("Draw a picture for them together",2,"A picture! I'll show them when I see them."),S("Look at the stars together",1,"So many stars. They're pretty."),S("Say, “That's silly”",0,"It doesn't feel silly to me. Can you pick something kinder?")]}]}
];
const mkBtn=(cls,id,txt)=>`<button type="button" class="${cls}" id="${id}">${txt}</button>`;
const back=a=>{stopAll();a.go("play")};
/* ---------- Buddy's Hard Day ---------- */
function stories(root,a){
  lastA=a;stopAll();
  const P=who(a),k=kd(a);
  root.innerHTML=`<div class="card center"><h2>Buddy's Hard Day 💛</h2>${petHTML(P)}<p>Buddy needs a kind friend. Pick a story.</p><div class="kd-menu">${STORIES.map(s=>`<button type="button" class="big kd-story" data-id="${s.id}"><span aria-hidden="true">${s.emoji}</span> ${esc(s.title)}${k.stories[s.id]?` <span class="kd-done" aria-label="done">✓</span>`:""}</button>`).join("")}</div><button type="button" class="ghost" id="kd-back" style="margin-top:10px">Back to Play</button></div>`;
  mood("sad");say(a,P,"Buddy had a hard day. Will you help?");
  $$(".kd-story").forEach(b=>b.onclick=()=>play(root,a,STORIES.find(s=>s.id===b.dataset.id)));
  $("#kd-back").onclick=()=>back(a);
}
function play(root,a,story){
  stopAll();
  const P=who(a),band=a.band(),seed=band==="s";
  const steps=seed?[{q:story.steps[0].q,o:story.steps[0].o.filter(x=>x.q!==1)}]:story.steps;
  const maxHearts=steps.length*2;let hearts=0,idx=0,stage=seed?"help":"feel";
  root.innerHTML=`<div class="card center"><div class="gn-top">${petHTML(P)}<div class="kd-hearts" id="kd-hearts" aria-live="polite"></div></div><h2>${story.emoji} ${esc(story.title)}</h2><p class="kd-setup" id="kd-setup">${esc(seed?story.setupS:story.setup)}</p><p class="kd-q" id="kd-q"></p><div id="kd-opts"></div><div id="kd-next"></div></div>`;
  const paintHearts=()=>{$("#kd-hearts").setAttribute("aria-label",`${hearts} of ${maxHearts} hearts`);$("#kd-hearts").innerHTML=Array.from({length:maxHearts},(_,i)=>`<span class="${i<hearts?"on":""}" aria-hidden="true">${i<hearts?"❤️":"🤍"}</span>`).join("")};
  paintHearts();mood("sad");say(a,P,seed?story.setupS:story.setup);
  const askFeel=()=>{
    $("#kd-q").textContent="How might Buddy feel?";
    $("#kd-opts").innerHTML=`<div class="kd-feels">${FEEL.map((f,i)=>`<button type="button" class="kd-feel" data-i="${i}" aria-label="${f[1]}"><span aria-hidden="true">${f[0]}</span><small>${f[1]}</small></button>`).join("")}</div>`;
    $("#kd-next").innerHTML="";
    $$(".kd-feel").forEach(b=>b.onclick=()=>{
      const i=+b.dataset.i,fit=story.feel.includes(i);
      tone(a,fit?600:440,.15,.06);
      say(a,P,fit?`Yes, I feel ${FEEL[i][1]}. Thank you for noticing.`:`Maybe a little! Mostly I feel ${FEEL[story.feel[0]][1]}.`);
      $("#kd-opts").innerHTML="";stage="help";
      $("#kd-next").innerHTML=mkBtn("big","kd-go","Help Buddy");$("#kd-go").onclick=askHelp;
    });
  };
  const askHelp=()=>{
    const st=steps[idx];
    $("#kd-q").textContent=st.q;$("#kd-next").innerHTML="";
    const opts=shuf(st.o);
    $("#kd-opts").innerHTML=opts.map((o,i)=>`<button type="button" class="big kd-opt" data-i="${i}">${esc(o.t)}</button>`).join("");
    $$(".kd-opt").forEach(b=>b.onclick=()=>{
      const o=opts[+b.dataset.i];say(a,P,o.r);
      if(o.q===0){b.disabled=true;b.classList.add("kd-try");tone(a,330,.15,.05);return}
      hearts+=o.q;paintHearts();tone(a,o.q===2?780:560,.25,.08);mood("happy");
      $("#kd-opts").innerHTML="";
      const last=idx>=steps.length-1;
      $("#kd-next").innerHTML=mkBtn("big","kd-go",last?"Finish":"Next");
      $("#kd-go").onclick=()=>{if(last)finish();else{idx++;mood("sad");askHelp()}};
    });
  };
  const finish=()=>{
    const k=kd(a);k.stories[story.id]=(k.stories[story.id]|0)+1;save(a);
    award(a,"story:"+story.id,{hearts,max:maxHearts});
    const great=hearts>=Math.ceil(maxHearts*.75);
    root.innerHTML=`<div class="card center"><div style="font-size:3.4rem" aria-hidden="true">${great?"🥰":"🤗"}</div>${petHTML(P)}<h2>${great?"Buddy feels so much better!":"Buddy feels a little better."}</h2><div class="kd-hearts" aria-label="${hearts} of ${maxHearts} hearts">${Array.from({length:maxHearts},(_,i)=>i<hearts?"❤️":"🤍").join("")}</div><p class="muted">${great?"You were kind and caring.":"Being kind takes practice, and you showed up."}</p><p class="muted">+1 ⭐ for being kind!</p><button type="button" class="big" id="kd-more">Another story</button><button type="button" class="ghost" id="kd-back" style="margin-top:10px">Back to Play</button></div>`;
    mood("happy");say(a,P,great?`Thank you, ${esc(P.name)}. You made my day better. 💛`:`Thank you for helping me, ${esc(P.name)}. 💛`);
    $("#kd-more").onclick=()=>stories(root,a);$("#kd-back").onclick=()=>back(a);
  };
  if(seed)askHelp();else askFeel();
}
/* ---------- Calm Corner ---------- */
function calm(root,a){
  lastA=a;stopAll();
  const P=who(a),seed=a.band()==="s",rounds=seed?2:3,T=seed?{in:3,hold:1,out:3}:{in:4,hold:2,out:4};
  root.innerHTML=`<div class="card center"><h2>Calm Corner 🌬️</h2>${petHTML(P)}<p id="cc-q">How are you feeling right now?</p><div id="cc-body"></div></div>`;
  mood("happy");say(a,P,"Let's take a calm moment together.");
  const body=$("#cc-body"),q=$("#cc-q");
  const feels=FEEL.concat([["🤷","not sure"]]);
  body.innerHTML=`<div class="kd-feels">${feels.map((f,i)=>`<button type="button" class="kd-feel" data-i="${i}" aria-label="${f[1]}"><span aria-hidden="true">${f[0]}</span><small>${f[1]}</small></button>`).join("")}</div><button type="button" class="ghost" id="cc-back" style="margin-top:12px">Back to Play</button>`;
  $("#cc-back").onclick=()=>back(a);
  $$(".kd-feel").forEach(b=>b.onclick=()=>{const f=feels[+b.dataset.i];say(a,P,f[1]==="not sure"?"That's okay. Not sure is a feeling too. Let's breathe.":`It's okay to feel ${f[1]}. Let's breathe together.`);later(breathe,reduced()?600:1400)});
  function breathe(){
    q.textContent="Breathe with Buddy";
    body.innerHTML=`<div class="cc-wrap"><div class="cc-circle" id="cc-c" aria-hidden="true"></div><div class="cc-word" id="cc-w" role="status" aria-live="polite"></div><div class="cc-num" id="cc-n" aria-hidden="true"></div></div><div class="muted" id="cc-r"></div><button type="button" class="ghost" id="cc-skip" style="margin-top:12px">I'm done</button>`;
    $("#cc-skip").onclick=ending;
    let round=0;
    const phase=(name,secs,word,scale,next)=>{
      const c=$("#cc-c");if(!c)return;
      c.style.transition=reduced()?"none":`transform ${secs}s ease-in-out`;c.style.transform=`scale(${scale})`;
      $("#cc-w").textContent=word;
      let n=secs;const tick=()=>{const el=$("#cc-n");if(!el)return;el.textContent=n;if(n>1){n--;later(tick,1000)}else later(next,1000)};
      tick();
    };
    const go=()=>{
      if(!$("#cc-c"))return;
      if(round>=rounds)return ending();
      $("#cc-r").textContent=`Breath ${round+1} of ${rounds}`;
      phase("in",T.in,"Breathe in…",1.5,()=>phase("hold",T.hold,"Hold…",1.5,()=>phase("out",T.out,"Breathe out…",.8,()=>{round++;go()})));
    };
    go();
  }
  function ending(){
    stopAll();
    q.textContent="How do you feel now?";
    body.innerHTML=`<div class="kd-feels"><button type="button" class="kd-feel" data-r="better"><span aria-hidden="true">😌</span><small>better</small></button><button type="button" class="kd-feel" data-r="same"><span aria-hidden="true">😐</span><small>the same</small></button><button type="button" class="kd-feel" data-r="unsure"><span aria-hidden="true">🤷</span><small>not sure</small></button></div>`;
    say(a,P,"Great breathing, "+esc(P.name)+"!");
    $$(".kd-feel").forEach(b=>b.onclick=()=>{
      const r=b.dataset.r;
      const k=kd(a);k.calm++;save(a);award(a,"calm",{felt:r});
      q.textContent="";
      body.innerHTML=`<p class="muted">+1 ⭐ for taking a calm moment!</p><button type="button" class="big" id="cc-again">Breathe again</button><button type="button" class="ghost" id="cc-back2" style="margin-top:10px">Back to Play</button>`;
      mood("happy");say(a,P,r==="better"?"I'm glad you feel better. 💛":r==="same"?"That's okay. Calm can take a little time. I'm here with you.":"That's okay. You can come back any time.");
      $("#cc-again").onclick=()=>calm(root,a);$("#cc-back2").onclick=()=>back(a);
    });
  }
}
/* ---------- good game moment on every Game Night result card ---------- */
const KIND_CHIPS=[["I liked your move","Aww, thank you! I liked yours too."],["I had fun playing with you","Me too! You're my favourite to play with."],["Thanks for playing with me","Thank you for playing with me. 💛"]];
function decorate(){
  const el=document.querySelector(".gn-res:not([data-kind])");if(!el)return;
  el.dataset.kind="1";
  const again=el.querySelector("#gn-again");if(!again)return;
  const box=document.createElement("div");box.className="kd-gg";
  box.innerHTML=`<p class="muted">Say something kind?</p><div class="kd-row"><button type="button" class="ghost" data-k="five">🙌 High five</button><button type="button" class="ghost" data-k="gg">👏 Good game</button><button type="button" class="ghost" data-k="kind">💬 Kind words</button></div><div class="kd-chips" id="kd-chips"></div><p class="kd-thanks" id="kd-thanks" aria-live="polite"></p>`;
  el.insertBefore(box,again);
  let counted=false;
  const P=lastA?who(lastA):{name:"friend",av:"🐾"};
  const reply=t=>{say(lastA||{},P,t);try{tone(lastA,700,.2,.07)}catch(e){}if(!counted&&lastA){counted=true;const k=kd(lastA);k.goodGames++;save(lastA);const th=$("#kd-thanks");if(th)th.textContent="💛 That was kind!";try{if(window.GTLog)window.GTLog.add("kind","goodgame",{})}catch(e){}}else if(!lastA){const th=$("#kd-thanks");if(th)th.textContent="💛 That was kind!"}};
  box.querySelectorAll("button[data-k]").forEach(b=>b.onclick=()=>{
    const k=b.dataset.k;
    if(k==="five")reply("High five! 🙌 That felt great!");
    else if(k==="gg")reply(`Good game, ${esc(P.name)}! Thank you for playing with me.`);
    else{
      $("#kd-chips").innerHTML=KIND_CHIPS.map((c,i)=>`<button type="button" class="ghost kd-chip" data-i="${i}">${esc(c[0])}</button>`).join("");
      box.querySelectorAll(".kd-chip").forEach(ch=>ch.onclick=()=>{reply(KIND_CHIPS[+ch.dataset.i][1]);$("#kd-chips").innerHTML=""});
    }
  });
}
let obs=null;
function watch(){
  if(obs||!window.MutationObserver||!document.body)return;
  let pend=false;
  obs=new MutationObserver(()=>{if(pend)return;pend=true;setTimeout(()=>{pend=false;try{decorate()}catch(e){}},0)});
  obs.observe(document.body,{childList:true,subtree:true});
}
/* ---------- styles and registration ---------- */
function css(){
  if($("#kd-css"))return;
  const st=document.createElement("style");st.id="kd-css";
  st.textContent=
".kd-menu{display:flex;flex-direction:column;gap:8px;margin:8px 0}.kd-story,.kd-opt{display:block;width:100%;text-align:left}.kd-done{color:#16a34a;font-weight:800}"+
".kd-setup{font-size:1.1rem}.kd-q{font-weight:800;font-size:1.1rem;margin:10px 0 4px}.kd-opt{margin:8px 0}.kd-opt.kd-try{opacity:.55}"+
".kd-hearts{display:flex;gap:4px;font-size:1.5rem;justify-content:center;margin:6px 0}"+
".kd-feels{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin:8px 0}.kd-feel{display:flex;flex-direction:column;align-items:center;min-width:84px;padding:10px;border-radius:16px;border:3px solid #c4b5fd;background:#fff;cursor:pointer;font:inherit}.kd-feel span{font-size:2.2rem}.kd-feel small{font-size:.9rem}.kd-feel:focus-visible,.kd-story:focus-visible,.kd-opt:focus-visible{outline:3px solid #fde68a}"+
".kd-gg{margin:12px 0}.kd-row,.kd-chips{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:6px 0}.kd-thanks{font-weight:800;min-height:1.4em;margin:4px 0}"+
".cc-wrap{position:relative;height:220px;display:flex;align-items:center;justify-content:center}.cc-circle{width:110px;height:110px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#e9d5ff,#a78bfa);box-shadow:0 0 28px rgba(167,139,250,.6);transform:scale(.8)}.cc-word{position:absolute;bottom:2px;font-weight:800;font-size:1.3rem}.cc-num{position:absolute;font-size:2.2rem;font-weight:800;color:#4c1d95}"+
"body.reduce .cc-circle{transition:none!important}@media (prefers-reduced-motion:reduce){.cc-circle{transition:none!important}}";
  document.head.appendChild(st);
}
const GAMES=[
 {id:"kindstory",emoji:"💛",title:"Buddy's Hard Day",skill:"Kindness & feelings",run:stories},
 {id:"calm",emoji:"🌬️",title:"Calm Corner",skill:"Feelings & breathing",run:calm}
];
window.GTGames=window.GTGames||[];
GAMES.forEach(g=>{const i=window.GTGames.findIndex(x=>x.id===g.id);if(i>=0)window.GTGames[i]=g;else window.GTGames.push(g)});
window.GTGames.forEach(g=>{if(g&&typeof g.run==="function"&&!g.__kd){const o=g.run;g.run=function(root,a){lastA=a;return o.apply(this,arguments)};g.__kd=1}});
window.GTKind={stories:()=>STORIES.map(s=>s.id),_t:{STORIES,decorate}};
const boot=()=>{css();watch()};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();
})();
