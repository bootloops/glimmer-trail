/* Glimmer Trail: Go Outside (Phase 5). One calm outdoor idea a day, with your pet buddy cheering you on.
   - Open "Go Outside" in the Game Room. Buddy asks you to check with a grown-up, then asks what the sky is like (sunny, cloudy, rainy, snowy, windy, or staying in). You get ONE idea for the day that fits the weather, the season and the time of day, for example "find three different leaves", "listen for one bird", "find something round", "watch the clouds", or, when it is rainy or you are staying in, a window idea.
   - The idea stays the same all day. Come back, tap "I'm back!", say what you noticed (or just "done"), and Buddy celebrates. That gives +1 star, once a day. A day with no idea done is simply a day with no idea done: there are no streaks to lose.
   - Safety is built in: every idea says to go with a grown-up, stay where they can see you, and never look straight at the sun. Nothing is touched that could hurt (no picking up litter, no touching animals).
   - No camera, no location, no network and no AI model. The season comes from the month on this device (northern seasons), the time of day from the device clock, and the weather from what the child taps. Everything is saved only on this device and logged for the Grown-ups Activity list.
   - Uses the shared Buddy kit from gamenight.js. Loaded after reflect.js. */
(function(){
"use strict";
const kit=window.GTNight&&window.GTNight.kit;
if(!kit)return;
const {$,$$,esc,pick,shuf,reduced,later,stopAll,tone,who,petHTML,mood,say}=kit;
const pad=n=>String(n).padStart(2,"0");
const dkey=(t)=>{const d=new Date(t==null?Date.now():t);return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate())};
const SEASON=m=>m===12||m<=2?"winter":m<=5?"spring":m<=8?"summer":"fall";
const WEATHER=[["sun","☀️","Sunny"],["cloud","☁️","Cloudy"],["rain","🌧️","Rainy"],["snow","❄️","Snowy"],["wind","🌬️","Windy"],["in","🏠","Staying in today"]];
const NICE=["sun","cloud","wind"],ALLOUT=["sun","cloud","wind","rain","snow"],INSIDE=["in","rain","snow"];
const P=(id,e,kind,text,textS,o)=>Object.assign({id,e,kind,text,textS:textS||text,w:NICE},o||{});
const PROMPTS=[
 P("leaves","🍃","look","Find three different leaves. How are they different?","Find three leaves. Are they the same?",{s:["spring","summer","fall"]}),
 P("bird","🐦","listen","Stand still and listen for one bird. Can you tell where it is?","Stand still. Can you hear a bird?",{w:["sun","cloud"]}),
 P("round","⚪","look","Spot something round. How many round things can you find?","Find something round.",{w:ALLOUT.slice(0,3)}),
 P("cloud","☁️","look","Look up at the clouds. Can you find one that looks like something?","Look up. Can you see a cloud shape?",{w:["sun","cloud"]}),
 P("shadow","🌞","move","Find your shadow. Can you make it tall? Can you make it small?","Find your shadow. Make it tall!",{w:["sun"],day:true}),
 P("puddle","🪞","look","With your grown-up, look at a puddle. What do you see in it?","Look at a puddle. What do you see?",{w:["rain"]}),
 P("rain","🌧️","listen","Listen to the rain from a doorway with your grown-up. Is it fast or slow?","Listen to the rain. Fast or slow?",{w:["rain"]}),
 P("snow","❄️","look","Look closely at snow or frost. What shapes do you see?","Look at the snow. What do you see?",{w:["snow"]}),
 P("wind","🌬️","touch","Feel the wind on your face. Which way are the leaves or flags moving?","Feel the wind. What is moving?",{w:["wind","cloud"]}),
 P("colours","🌈","look","Find something red, something yellow and something green.","Find something red.",{w:ALLOUT.slice(0,3)}),
 P("tree","🌳","touch","Find a big tree. Touch its bark gently. Is it rough or smooth?","Touch a tree gently. Rough or smooth?",{w:["sun","cloud","wind"]}),
 P("tiny","🐜","look","Look for a tiny creature, but don't touch it. What is it doing?","Look for a tiny bug. Don't touch!",{w:["sun","cloud"],s:["spring","summer","fall"],day:true}),
 P("flower","🌼","look","Find a flower. How many petals does it have?","Find a flower. Count the petals.",{w:["sun","cloud"],s:["spring","summer"]}),
 P("seed","🌰","look","Find a seed or a nut. Where might it grow?","Find a seed or a nut.",{w:["sun","cloud","wind"],s:["fall"]}),
 P("frost","🧊","touch","Look for ice, frost or a cold window. How does it look?","Look for something icy.",{w:["sun","cloud","snow"],s:["winter"]}),
 P("moon","🌙","look","Look at the sky tonight with your grown-up. Is the moon out? What shape is it?","Look for the moon tonight.",{w:["sun","cloud","wind"],ev:true}),
 P("sunset","🌇","look","Watch the sky change colour. (Never look straight at the sun.) What colours do you see?","Look at the sky colours.",{w:["sun","cloud"],ev:true}),
 P("hop","🦘","move","Hop, skip or tiptoe for ten steps. Which one was the most fun?","Hop ten times!",{w:["sun","cloud","wind"]}),
 P("hello","👋","kind","Say a kind hello to someone you know, with your grown-up beside you.","Say a kind hello.",{w:["sun","cloud","wind"]}),
 P("care","🌍","kind","Find one way to take care of nature with your grown-up, like watering a plant or putting a leaf back on the soil.","Help a plant with a grown-up.",{w:["sun","cloud","wind"],s:["spring","summer","fall"]}),
 P("window1","🪟","look","Look out a window. Find three things that are moving.","Look out the window. What moves?",{w:INSIDE}),
 P("window2","👂","listen","Open a window a little with your grown-up and listen. What sounds do you hear?","Listen at the window. What do you hear?",{w:INSIDE}),
 P("window3","🔭","look","From a window, find the farthest thing you can see. What is it?","Find the farthest thing you can see.",{w:INSIDE}),
 P("naturein","🪨","touch","Find something from nature inside your home, like a plant, a shell or a stone. How does it feel?","Find something from nature inside.",{w:INSIDE})
];
const NOTICED={
 look:["I saw something new","It was bigger than I thought","It was smaller than I thought"],
 listen:["I heard something new","It was louder than I thought","It was very quiet"],
 touch:["It felt rough","It felt smooth","It felt different from what I expected"],
 move:["It was fun!","It made me feel strong","I want to do it again"],
 kind:["They smiled back","It made me feel happy","I felt a little shy, and that's okay"]
};
const REPLY={
 look:"Wow, good noticing! Looking closely is a superpower.",
 listen:"Great listening! Your ears noticed so much.",
 touch:"Nice! Our hands can notice things our eyes miss.",
 move:"Moving your body feels good. Well done!",
 kind:"That was kind of you. Kind hellos make the world warmer."
};
/* ---------- choosing the day's idea ---------- */
function choose(weather,now,recent){
  const d=new Date(now),season=SEASON(d.getMonth()+1),hour=d.getHours();
  let pool=PROMPTS.filter(p=>p.w.includes(weather)&&(!p.s||p.s.includes(season))&&(p.ev?hour>=17&&weather!=="in":true)&&!(p.day&&hour>=17));
  if(weather==="in")pool=PROMPTS.filter(p=>p.w.includes("in")&&!p.ev);
  let fresh=pool.filter(p=>!(recent||[]).includes(p.id));
  if(!fresh.length)fresh=pool;
  if(!fresh.length)fresh=PROMPTS.filter(p=>p.w.includes("in"));
  return pick(fresh);
}
/* ---------- saved state ---------- */
const store=a=>{let d={};try{d=a.D()}catch(e){}if(!d.outside||typeof d.outside!=="object")d.outside={};const o=d.outside;if(!Array.isArray(o.days))o.days=[];if(!Array.isArray(o.recent))o.recent=[];return o};
const save=a=>{try{a.save()}catch(e){}};
const prompt=id=>PROMPTS.find(p=>p.id===id);
const SAFE="Go with a grown-up. Stay where they can see you. Never look straight at the sun.",SAFE_IN="Ask a grown-up before you open a window. Never lean out.";
function outside(root,a){
  stopAll();
  const P_=who(a),seed=a.band()==="s",o=store(a),today=dkey();
  const t=o.today;
  const say_=txt=>say(a,P_,txt);
  const home=()=>{try{stopAll();a.go("play")}catch(e){}};
  const frame=(inner)=>{root.innerHTML=`<div class="card center og-card"><h2>🌳 Go Outside</h2>${petHTML(P_)}${inner}<p class="muted og-days">Days outside so far: <b>${o.days.length}</b></p><button type="button" class="ghost" id="og-back" style="margin-top:6px">Back to Play</button></div>`;$("#og-back").onclick=home};
  const txtOf=p=>seed?p.textS:p.text;
  if(t&&t.date===today&&t.done){
    const p=prompt(t.id)||{};
    frame(`<div style="font-size:3.4rem" aria-hidden="true">🎉</div><h3>Today's adventure is done!</h3><p>${esc(p.e||"")} ${esc(txtOf(p)||"")}</p><p class="muted">Come back tomorrow for a new idea. Resting is good too.</p>`);
    mood("happy");say_("You already had today's adventure, "+esc(P_.name)+"! See you tomorrow. 💛");
    return;
  }
  if(t&&t.date===today&&t.pending)return doing(t);
  if(t&&t.pending&&t.date!==today)return yesterday(t);
  return ask();
  function yesterday(y){
    const p=prompt(y.id)||{};
    frame(`<div style="font-size:3rem" aria-hidden="true">${esc(p.e||"🌳")}</div><h3>Yesterday's idea</h3><p>${esc(txtOf(p)||"")}</p><p>Did you get to try it?</p><button type="button" class="big" id="og-yes">Yes, I did it!</button><button type="button" class="ghost" id="og-no" style="margin-top:8px">Not this time</button>`);
    mood("happy");say_("Did you get to try yesterday's idea?");
    $("#og-yes").onclick=()=>{y.date=today;y.pending=true;save(a);noticed(y,p)};
    $("#og-no").onclick=()=>{delete o.today;save(a);say_("That's okay! Not every day is an outside day.");later(ask,reduced()?300:1200)};
  }
  function ask(){
    frame(`<p>First, ask a grown-up if it is a good time to go outside.</p><p class="og-q">What is the sky like today?</p><div class="og-weather">${WEATHER.map(w=>`<button type="button" class="og-w" data-w="${w[0]}" aria-label="${w[2]}"><span aria-hidden="true">${w[1]}</span><small>${w[2]}</small></button>`).join("")}</div>`);
    mood("happy");say_("Let's find today's outside idea. What is the sky like?");
    $$(".og-w").forEach(b=>b.onclick=()=>{
      const p=choose(b.dataset.w,Date.now(),o.recent);
      o.today={date:today,id:p.id,weather:b.dataset.w,pending:true};
      o.recent.unshift(p.id);if(o.recent.length>12)o.recent.length=12;
      save(a);tone(a,620,.2,.07);doing(o.today);
    });
  }
  function doing(td,late){
    const p=prompt(td.id)||PROMPTS[0];
    frame(`<div style="font-size:4rem" aria-hidden="true">${esc(p.e)}</div><p class="og-idea">${esc(txtOf(p))}</p><p class="muted og-safe">${esc(p.w.includes("in")?SAFE_IN:SAFE)}</p><button type="button" class="big" id="og-back2">I'm back!</button><p class="muted">Take your time. This will wait for you.</p>`);
    mood("happy");say_(txtOf(p));
    $("#og-back2").onclick=()=>noticed(td,p);
  }
  function noticed(td,p){
    const opts=NOTICED[p.kind]||NOTICED.look;
    frame(`<div style="font-size:3rem" aria-hidden="true">${esc(p.e)}</div><p class="og-q">What did you notice?</p><div class="og-opts">${opts.map((x,i)=>`<button type="button" class="ghost og-opt" data-i="${i}">${esc(x)}</button>`).join("")}<button type="button" class="ghost og-opt" data-i="-1">I'm just done</button></div>`);
    mood("happy");say_("Welcome back! What did you notice?");
    $$(".og-opt").forEach(b=>b.onclick=()=>finish(td,p,+b.dataset.i,opts));
  }
  function finish(td,p,i,opts){
    td.pending=false;td.done=true;td.noticed=i>=0?opts[i]:"";
    if(!o.days.includes(today)){o.days.push(today);if(o.days.length>400)o.days.splice(0,o.days.length-400)}
    let first=!td.starred;
    if(first){td.starred=true;try{const d=a.D();d.stars=(d.stars||0)+1;if(a.chrome)a.chrome()}catch(e){}}
    save(a);
    try{if(window.GTLog)window.GTLog.add("outside",p.id,{weather:td.weather,noticed:td.noticed})}catch(e){}
    try{a.confetti()}catch(e){}
    tone(a,784,.3,.1);
    frame(`<div style="font-size:3.4rem" aria-hidden="true">🥰</div><h3>Great job going outside!</h3><p>${esc(REPLY[p.kind]||REPLY.look)}</p><p class="muted">+1 ⭐ for today's adventure</p><p class="muted">Come back tomorrow for a new idea.</p>`);
    mood("happy");say_(REPLY[p.kind]||REPLY.look);
  }
}
function css(){
  if($("#og-css"))return;
  const s=document.createElement("style");s.id="og-css";
  s.textContent=".og-q{font-weight:800;margin:10px 0 6px}.og-weather{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:8px 0}.og-w{display:flex;flex-direction:column;align-items:center;padding:10px 4px;border-radius:16px;border:3px solid #c4b5fd;background:#fff;cursor:pointer;font:inherit}.og-w span{font-size:2rem}.og-w small{font-size:.85rem}.og-w:focus-visible,.og-opt:focus-visible{outline:3px solid #fde68a}"+
  ".og-idea{font-size:1.2rem;font-weight:800;margin:8px 0}.og-safe{font-size:.9rem}.og-opts{display:flex;flex-direction:column;gap:8px;margin:8px 0}.og-days{margin-top:10px}";
  document.head.appendChild(s);
}
const GAME={id:"outside",emoji:"🌳",title:"Go Outside",skill:"Noticing the world",run:outside};
window.GTGames=window.GTGames||[];
{const i=window.GTGames.findIndex(x=>x.id===GAME.id);if(i>=0)window.GTGames[i]=GAME;else window.GTGames.push(GAME)}
window.GTOutside={_t:{PROMPTS,choose,SEASON,dkey},open:outside};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",css);else css();
})();
