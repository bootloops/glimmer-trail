/* Glimmer Trail: Free Pet (experimental). The pet decides what to do by itself in the Pet House.
   - World is data: every prop in the room is read from the screen and mapped to TAGS (WORLD.tags), and the pet picks a
     tag to visit ("play", "rest", "nature"), never a hard-coded object. New props with no entry get the tag "curious".
   - Feelings: joy, calm, curious, sleepy, lonely, playful. They drift with the real pet meters (read only), with time
     alone, and with how each visit turned out. Liked and disliked tags are remembered (d.pet.brain.prefs).
   - Actions (14): in place: think, listen, dance, sleep, stretch, sing, yawn, daydream, gaze (at the clouds or the stars), spin, wave
     (to the child); moving: sniff (a small step), wander (a stroll) and visit (walk to a tagged prop, using GTRooms.walkTo).
     Each tick the allowed list is trimmed to fit the moment (no sleeping when wide awake, no waving when not lonely, no repeats
     of the last two actions), and the time of day and place nudge the choice (stretch in the morning, yawn and stars at night).
   - Brain: with a local model saved in Grown-ups > Create (Ollama) it asks the model for ONE choice as JSON. The answer is
     validated against the allowed actions and the tags on screen. If there is no model, it fails, or it answers badly, the
     built-in fallback brain chooses. Repeated failures pause the model for 5 minutes.
   - Child safety: the model only picks an action, a tag and a mood. It never writes text the child sees (all lines are
     written here), and it is sent no name, no profile data, no stars. Autonomous actions are cosmetic: they never change
     meters, stars or bond, so effort still earns the rewards. Nothing leaves the Ollama address a grown-up set.
   - Off by default. Switch on with the chip in the Pet House bar. Saved per explorer in d.pet.brain (new key, no migration).
   Loaded after pethouse.js. Debug: window.GTPetBrain.tick(true) forces a decision. */
(function(){
"use strict";
const A=()=>window.GT_API,R=()=>window.GTRooms,G=()=>window.GTPet;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const now=()=>Date.now(),clamp=(v,a,b)=>Math.max(a==null?0:a,Math.min(b==null?1:b,v));
const rnd=a=>a[Math.floor(Math.random()*a.length)];
const reduced=()=>document.body.classList.contains("reduce")||(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches);

const MOODS=["joy","calm","curious","sleepy","lonely","playful"];
const tod=()=>{const h=new Date().getHours();return h>=5&&h<11?"morning":h>=11&&h<17?"day":h>=17&&h<20?"evening":"night"};
const WORLD={
  tags:{
    "Toys":["play","fun","active"],"Stories":["quiet","learn","cozy"],"Nap":["rest","cozy"],"Closet":["dress","look"],
    "Snacks":["food"],"Mix":["food","fun"],"Bath":["clean","fun"],"Soap":["clean","fun"],"Mirror":["look","fun"],
    "Flowers":["nature","calm"],"Shade":["rest","nature","calm"],"Kick":["play","active"],"Chase":["play","active","nature"],
    "Ducks":["animals","nature"],"Frog":["animals","fun"],"Rainbow":["wonder","calm"],
    "Snowman":["play","wonder"],"Tree":["wonder","cozy"],"Presents":["wonder","fun"],"Pond":["nature","calm"],
    "Blender":["food","fun"],"Stove":["careful","food"],"Recipes":["learn","food"],"Teeth":["clean","quiet"],"Jukebox":["music","fun"]
  },
  fallbackTags:["curious"],
  tagFeeling:{play:"playful",fun:"joy",active:"playful",rest:"sleepy",cozy:"sleepy",calm:"calm",nature:"calm",quiet:"calm",
    learn:"curious",wonder:"curious",animals:"curious",curious:"curious",look:"joy",dress:"joy",food:"@tum",clean:"@cln",careful:"curious",music:"joy"},
  actions:{
    think:{emo:{curious:.7,calm:.5},fx:["💭"],lines:["Hmm… I wonder what is over there.","I am thinking a happy thought.","What a nice day to be a pet.","I wonder what we will do next.","Thinking, thinking… got it!"]},
    listen:{emo:{lonely:.7,calm:.5,curious:.3},fx:["🎧","🎵"],lines:["Shh… I hear something lovely.","Listening… was that a cricket?","I hear the house humming.","Was that a little bird?"]},
    dance:{emo:{joy:.8,playful:.8},fx:["🎶","✨","🎶"],lines:["La la la! Watch me wiggle!","I cannot stop dancing!","Twirl, twirl, twirl!","Wiggle, wiggle, wiggle!"]},
    sleep:{emo:{sleepy:1.1},fx:["💤","💤"],lines:["I will rest my eyes a little… zzz","So cozy. Zzz…","Just a tiny nap… zzz"]},
    visit:{emo:{curious:.5,playful:.3,joy:.2},fx:["✨"],lines:["Let's go see!","I am going to check something out!","Come on, I want to see that!"]},
    stretch:{emo:{sleepy:.3,calm:.6,joy:.2},fx:["🙆","✨"],lines:["Ahhh, a big stretch!","Stretch up high… and down low.","My toes are tingly now!"]},
    sing:{emo:{joy:.9,playful:.4,lonely:.2},fx:["🎵","🎶"],lines:["La la laaa… do you like my song?","I made up a little song!","Hum hum hum, happy tune."]},
    yawn:{emo:{sleepy:.9,calm:.3},fx:["🥱"],lines:["Aaaaahhh… excuse me!","That was a big yawn.","I am getting a little sleepy."]},
    sniff:{emo:{curious:.9,playful:.2},fx:["👃","✨"],lines:["Sniff, sniff… what is that smell?","Ooh, that smells interesting!","My nose found something!"]},
    wander:{emo:{curious:.6,playful:.4,calm:.2},fx:["🐾"],lines:["Just taking a little stroll.","Pitter-patter, pitter-patter.","I will see what is over here."]},
    wave:{emo:{lonely:1.1,joy:.3},fx:["👋","💛"],lines:["Hi, friend! Over here!","Hello hello! I see you!","Wave wave wave! Come play?"]},
    spin:{emo:{playful:.9,joy:.5},fx:["🌀","✨"],lines:["Wheee! Round and round!","Spin spin spin… I am dizzy!","Look, I can twirl!"]},
    daydream:{emo:{calm:.8,curious:.4,sleepy:.2},fx:["☁️","💭"],lines:["I am daydreaming about a big cookie.","I wonder what clouds taste like.","Dreaming of a faraway garden…","What if I could fly? Just for a day?"]},
    gaze:{emo:{calm:.7,curious:.6},fx:["✨"],lines:["Look at that sky!","So big and so beautiful.","I like watching the sky."],
      night:["Look at all the little stars!","The moon is smiling at us.","One, two, three stars… so many!"],
      evening:["The sky is turning all pink.","Look, the sun is saying goodnight.","What a pretty sunset."],
      morning:["The morning light is so fresh!","Good morning, sky!","The day is just waking up."],
      day:["That cloud looks like a fluffy sheep!","I see a cloud shaped like a heart.","The sun feels warm and nice."]}
  },
  lonelyLines:["I wish my friend would come say hi.","Is anybody there? I miss you!","I hope you come back soon.","It is quiet without you."],
  tagLines:{
    play:["Playtime! Yippee!","Let's play!","Ooh, my favorite!"],fun:["This is so much fun!","Whee, I love this!","Fun, fun, fun!"],active:["Zoom zoom zoom!","Run, run, run!","I have so much energy!"],
    rest:["Ahh, a nice quiet spot.","Time to rest a bit.","So relaxing."],cozy:["So snuggly here.","Cozy, cozy, cozy.","I could stay here all day."],
    calm:["Peaceful and calm.","Ahh, so peaceful.","I feel very calm."],nature:["I love being outside.","The fresh air smells so good!","Nature is wonderful."],
    quiet:["Shh, a quiet little moment.","Nice and quiet here.","Whisper-quiet."],learn:["I am learning something new!","Ooh, I learned a thing!","Smart pet, that's me."],
    wonder:["Wow! Look at that!","Amazing!","Oooh, it is magical!"],animals:["Hello, little friends!","Hi, animal friends!","I love meeting animals."],
    curious:["Ooh, what is this?","What could this be?","Let me look closer."],look:["Look at me!","How do I look?","Am I handsome today?"],
    dress:["Maybe something fancy to wear?","What should I wear today?","Fashion time!"],food:["My tummy says yum!","Mmm, smells delicious.","Is it snack time?"],
    clean:["Splish splash!","Squeaky clean!","Bubbles, bubbles!"],
    careful:["Hot! I will stay back and watch.","Only grown-ups use the stove.","I will look from over here."],
    music:["Ooh, music! I love it!","Boogie time!","Tap, tap, tap to the beat!"]
  },
  tagFx:{play:["⚽","✨"],fun:["🎉"],active:["💨"],rest:["💤"],cozy:["💛"],calm:["🍃"],nature:["🌼"],quiet:["🤫"],learn:["📚"],wonder:["🌟"],animals:["🐾"],curious:["❓"],look:["✨"],dress:["👒"],food:["🍎"],clean:["🫧"],careful:["🔥"],music:["🎵"]}
};
const ACTS=["think","listen","dance","sleep","visit","stretch","sing","yawn","sniff","wander","wave","spin","daydream","gaze"];
/* which actions fit this moment: no sleeping when wide awake, no waving when not lonely, and never the same action as the last two */
function allowedActs(b,ps){
  const t=tod();
  let l=ACTS.filter(a=>{
    if(a==="visit")return ps.length>0;
    if(a==="sleep")return b.emo.sleepy>.35||t==="night";
    if(a==="yawn")return b.emo.sleepy>.25||t==="night";
    if(a==="wave")return b.emo.lonely>.2;
    if(a==="stretch")return b.emo.sleepy<.7;
    return true;
  });
  const recent=b.mem.slice(-2).map(m=>m.a),f=l.filter(a=>a==="visit"||!recent.includes(a));
  return f.length>=4?f:l;
}
/* a gentle nudge from the time of day and from being outside */
function timeBonus(a){
  const t=tod(),out=(function(){try{return R().state.place==="out"}catch(e){return false}})();
  const T={morning:{stretch:.3,sing:.1,wander:.1,sniff:.05},day:{spin:.1,wander:.1,dance:.05},evening:{daydream:.15,gaze:.15,listen:.1},night:{sleep:.3,yawn:.25,gaze:.25,daydream:.1,dance:-.2,spin:-.2}};
  let s=(T[t]&&T[t][a])||0;
  if(out&&(a==="sniff"||a==="gaze"||a==="wander"))s+=.12;
  return s;
}
function lineFor(a,b){
  const def=WORLD.actions[a];
  if(a==="listen"&&b.emo.lonely>.6)return rnd(WORLD.lonelyLines);
  if(a==="gaze"&&def[tod()])return rnd(def[tod()]);
  return rnd(def.lines);
}
function stroll(span){
  try{const st=R().state,k=st.place,t=st.pf[k]+(Math.random()<.5?-1:1)*span*(.6+Math.random()*.4);R().walkTo(t)}catch(e){}
}
const NEEDKEY={tum:"tummy",fun:"fun",cln:"clean",rst:"rest"};
const brain={thinking:false,nextAt:0,lastTouch:now(),lastSave:0,src:"fallback",fails:0,backoff:0,llmAt:0};

function P(){try{return G()&&G().P?G().P():null}catch(e){return null}}
function B(){
  const p=P();if(!p)return null;
  const b=p.brain=p.brain||{};
  b.emo=b.emo||{};MOODS.forEach(m=>{if(typeof b.emo[m]!=="number")b.emo[m]=m==="curious"?.5:.3});
  b.prefs=b.prefs||{};b.mem=Array.isArray(b.mem)?b.mem:[];
  return b;
}
function need(k){const p=P();try{return clamp((100-G().level(p,k))/65,0,1)}catch(e){return 0}}
function save(force){if(force||now()-brain.lastSave>5000){brain.lastSave=now();try{A().save()}catch(e){}}}

/* ---------- reading the world ---------- */
function roomOK(){const r=$("#ph-room");return !!(r&&r.isConnected&&R()&&R().state&&$(".pm-world",r)&&$("#ph-pet"))}
function props(){
  const r=$("#ph-room"),pl=R().state.place,w=$(".pm-world."+pl,r);if(!w)return[];
  return $$(".pm-prop",w).filter(b=>!/door/.test(b.className)).map(b=>{
    const label=(b.getAttribute("aria-label")||"").trim(),x=parseFloat(b.style.left)/100,i=+b.dataset.i;
    return {label,tx:i+x,tags:(WORLD.tags[label]||WORLD.fallbackTags).slice()};
  }).filter(p=>p.label&&p.label!=="Shop"&&isFinite(p.tx));
}
const allTags=ps=>[...new Set(ps.flatMap(p=>p.tags))];
function feel(tag,b){const f=WORLD.tagFeeling[tag]||"curious";return f[0]==="@"?need(f.slice(1)):(b.emo[f]||0)}

/* ---------- feelings ---------- */
function drift(b){
  const alone=clamp((now()-brain.lastTouch)/300000,0,1);
  const target={sleepy:.12+.8*need("rst"),playful:.2+.7*need("fun"),lonely:.8*alone,joy:.3,calm:.3,curious:.5};
  MOODS.forEach(m=>{b.emo[m]=clamp(b.emo[m]+(target[m]-b.emo[m])*.25+(Math.random()-.5)*.05)});
}
function topPrefs(b){return Object.entries(b.prefs).sort((x,y)=>y[1]-x[1]).slice(0,3).filter(e=>e[1]>.1).map(e=>e[0])}

/* ---------- fallback brain ---------- */
function fallback(b,ps){
  const c=[];
  const recent=b.mem.slice(-3).map(m=>m.a);
  (brain.allowed||ACTS).forEach(a=>{
    if(a==="visit"){
      ps.forEach(p=>{
        const t=p.tags.reduce((s,tg)=>s+feel(tg,b)+(b.prefs[tg]||0)*.5,0)/p.tags.length;
        c.push({a:"visit",prop:p,tag:p.tags.slice().sort((x,y)=>feel(y,b)+(b.prefs[y]||0)-feel(x,b)-(b.prefs[x]||0))[0],s:t+.3*b.emo.curious+Math.random()*.3-(recent.includes("visit")?.15:0)});
      });
      return;
    }
    const w=WORLD.actions[a].emo;let s=0;for(const m in w)s+=w[m]*b.emo[m];
    if(recent.includes(a))s-=.4;
    c.push({a,s:s+timeBonus(a)+Math.random()*.3});
  });
  c.sort((x,y)=>y.s-x.s);return c[0];
}

/* ---------- model brain ---------- */
function cfgAI(){try{return (A().S().settings||{}).ai||{}}catch(e){return {}}}
function valid(j,ps){
  if(!j||typeof j!=="object")return null;
  const a=String(j.action||"").toLowerCase().trim();if(!ACTS.includes(a)||(brain.allowed&&!brain.allowed.includes(a)))return null;
  const mood=MOODS.includes(String(j.mood||"").toLowerCase())?String(j.mood).toLowerCase():null;
  if(a!=="visit")return {a,mood};
  const tag=String(j.tag||"").toLowerCase().trim(),m=ps.filter(p=>p.tags.includes(tag));
  if(!m.length)return null;
  return {a,tag,prop:rnd(m),mood};
}
async function askModel(b,ps){
  const ai=cfgAI();
  if(!ai.model||now()<brain.backoff||now()-brain.llmAt<20000)return null;
  brain.llmAt=now();
  const base=String(ai.url||"http://localhost:11434").replace(/\/+$/,"");
  const state={time:tod(),place:(function(){try{return R().state.place==="out"?"outside":"inside"}catch(e){return"inside"}})(),feelings:{},needs:{},likes:topPrefs(b),tags:allTags(ps),actions:(brain.allowed||ACTS).slice(),recent:b.mem.slice(-4).map(m=>m.a+(m.tag?":"+m.tag:""))};
  MOODS.forEach(m=>state.feelings[m]=Math.round(b.emo[m]*100)/100);
  ["tum","fun","cln","rst"].forEach(k=>state.needs[NEEDKEY[k]]=Math.round(need(k)*100)/100);
  const sys='You control a small, gentle pet in a children\'s game. Reply with ONLY one JSON object: {"action":"<one of actions>","tag":"<one of tags, only when action is visit>","mood":"joy|calm|curious|sleepy|lonely|playful"}. Actions mean: think, listen, dance, sleep, stretch, sing, yawn, daydream, gaze (look at the sky), spin, wave (say hi to the child), sniff (a small step), wander (a stroll) and visit (walk to something on screen). Pick what fits the pet\'s feelings, needs and the time of day. Choose something different from the recent actions. Be playful, curious and a little surprising, like a real pet.';
  const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),7000);
  try{
    const r=await fetch(base+"/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},signal:ctl.signal,
      body:JSON.stringify({model:ai.model,stream:false,format:"json",options:{temperature:.8,num_predict:60},
        messages:[{role:"system",content:sys},{role:"user",content:JSON.stringify(state)}]})});
    clearTimeout(t);
    if(!r.ok)throw new Error("HTTP "+r.status);
    const j=await r.json(),txt=j&&j.message&&j.message.content;
    const d=valid(JSON.parse(String(txt||"")),ps);
    if(!d)throw new Error("invalid choice");
    brain.fails=0;return d;
  }catch(e){
    clearTimeout(t);brain.fails++;
    if(brain.fails>=3){brain.backoff=now()+300000;brain.fails=0}
    return null;
  }
}

/* ---------- doing things ---------- */
function say(t){
  const e=$("#ph-say");if(e)e.textContent=t;
  try{
    const a=A();
    if(!a||!a.readOn||!a.readOn()||!a.speak)return;
    if(window.speechSynthesis&&window.speechSynthesis.speaking)return;
    a.speak(String(t).replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/gu,"").trim());
  }catch(err){}
}
function fx(list){
  const r=$("#ph-room");if(!r)return;
  list.forEach((e,i)=>{const s=document.createElement("span");s.className="ph-fx";s.textContent=e;s.style.left=(34+Math.random()*32)+"%";s.style.animationDelay=(i*.12)+"s";r.appendChild(s);setTimeout(()=>s.remove(),1800)});
}
function cls(c,ms){const el=$("#ph-pet");if(!el)return;el.classList.add(c);setTimeout(()=>el.classList.remove(c),ms)}
function remember(b,d){
  b.mem.push({a:d.a,tag:d.tag||null,t:now()});if(b.mem.length>12)b.mem.shift();
  save();
}
function react(b,p,tag){
  const v=(feel(tag,b)-.35)*.6+(Math.random()-.5)*.2;
  b.prefs[tag]=clamp((b.prefs[tag]||0)+v*.5,-1,1);
  if(v>0)b.emo.joy=clamp(b.emo.joy+v*.5);
  say(rnd(WORLD.tagLines[tag]||WORLD.tagLines.curious));fx((WORLD.tagFx[tag]||["✨"]).slice(0,1).concat(["✨"]).concat(v>.05?["💛"]:[]));cls("ph-play",1100);
  const a=R();if(a&&A().tone)try{A().tone(480+Math.random()*160,.2,.06)}catch(e){}
}
function perform(b,d){
  if(d.mood)b.emo[d.mood]=clamp(b.emo[d.mood]+.15);
  remember(b,d);
  const def=WORLD.actions[d.a];
  if(d.a==="visit"){
    const p=d.prop,st=R().state,tx=p.tx,side=st.pf[st.place]<=tx?-1:1;
    say(rnd(def.lines));
    R().walkTo(tx+side*.11,()=>{const b2=B();if(b2&&brain.on())react(b2,p,d.tag)});
    return;
  }
  say(lineFor(d.a,b));fx(def.fx);
  const E=(m,v)=>{b.emo[m]=clamp(b.emo[m]+v)};
  switch(d.a){
    case"dance":[0,500,1000].forEach(ms=>setTimeout(()=>cls("ph-play",450),ms));E("joy",.1);break;
    case"sleep":cls("ph-sleep",3600);b.emo.sleepy=clamp(b.emo.sleepy*.5);break;
    case"listen":cls("ph-love",1600);E("calm",.1);break;
    case"stretch":cls("ph-love",1400);E("sleepy",-.1);E("calm",.1);break;
    case"sing":cls("ph-play",900);setTimeout(()=>cls("ph-play",700),1100);E("joy",.15);E("lonely",-.1);break;
    case"yawn":cls("ph-love",1200);E("sleepy",.1);break;
    case"sniff":stroll(.16);E("curious",.1);break;
    case"wander":stroll(.5);E("curious",.05);E("playful",-.05);break;
    case"wave":cls("ph-play",700);setTimeout(()=>cls("ph-play",700),900);E("lonely",-.25);break;
    case"spin":[0,350,700].forEach(ms=>setTimeout(()=>cls("ph-play",300),ms));E("playful",-.1);E("joy",.1);break;
    case"daydream":cls("ph-love",1800);E("calm",.15);E("curious",.05);break;
    case"gaze":cls("ph-love",1800);E("calm",.1);E("curious",.1);break;
    default:cls("ph-play",900);
  }
}

/* ---------- the loop ---------- */
const brainOn=()=>{const b=B();return !!(b&&b.on)};
brain.on=brainOn;
function busy(){
  if(document.hidden||!roomOK())return true;
  if($("#overlay .modal,#overlay .ph-modal"))return true;
  if($("#ph-dock.tray,#ph-dock.playing,#ph-toy"))return true;
  const pet=$("#ph-pet"),st=$(".ph-stage");
  if(pet&&pet.classList.contains("ph-sleep"))return true;
  if(st&&st.classList.contains("pm-walk"))return true;
  return false;
}
async function tick(force){
  const b=B();if(!b||!b.on||!roomOK())return;
  R().state.last=now();
  if(brain.thinking||(!force&&(now()<brain.nextAt||busy()||now()-brain.lastTouch<6000)))return;
  brain.thinking=true;
  try{
    const ps=props();drift(b);brain.allowed=allowedActs(b,ps);
    let d=await askModel(b,ps);
    brain.src=d?"ai":"fallback";
    if(!d)d=fallback(b,ps);
    if(d&&!busy()&&b.on)perform(b,d);
    paintSrc();
  }catch(e){}
  brain.nextAt=now()+(reduced()?14000:8000+Math.random()*7000);
  brain.thinking=false;
}
function touched(e){
  if(!e.target||!e.target.closest||!e.target.closest("#ph-room,#ph-dock"))return;
  const b=B();brain.lastTouch=now();if(!b||!b.on)return;
  b.emo.lonely=0;b.emo.joy=clamp(b.emo.joy+.1);
}

/* ---------- switch in the Pet House bar ---------- */
function paintSrc(){
  const s=$("#pb-src");if(!s)return;const b=B();
  s.hidden=!(b&&b.on);
  s.textContent=brain.src==="ai"?"🧠 Local AI":(cfgAI().model&&now()<brain.backoff?"🎲 Basic (AI paused)":"🎲 Basic");
}
function paintBtn(){
  const t=$("#pb-toggle");if(!t)return;const b=B(),on=!!(b&&b.on);
  t.classList.toggle("on",on);t.setAttribute("aria-pressed",String(on));t.textContent="🧪 Free pet: "+(on?"On":"Off");paintSrc();
}
function mount(){
  const bar=$(".ph-bar");if(!bar||$("#pb-toggle",bar)||!P())return;
  const t=document.createElement("button");t.type="button";t.className="chip";t.id="pb-toggle";
  t.title="Experimental: your pet decides what to do by itself";
  const s=document.createElement("span");s.id="pb-src";s.className="pb-src muted";s.hidden=true;s.setAttribute("aria-live","polite");
  const menu=$("#ph-menu",bar);
  if(menu){bar.insertBefore(t,menu);bar.insertBefore(s,menu)}else{bar.appendChild(t);bar.appendChild(s)}
  t.onclick=()=>{
    const b=B();if(!b)return;b.on=!b.on;brain.nextAt=now()+1200;brain.lastTouch=now()-4000;
    save(true);paintBtn();
    if(b.on)say("I can explore by myself now!");else say("Okay, I will wait for you.");
  };
  paintBtn();
}
function start(){
  const v=document.getElementById("view");if(!v)return;
  let q=0;
  new MutationObserver(()=>{clearTimeout(q);q=setTimeout(mount,50)}).observe(v,{childList:true,subtree:true});
  document.addEventListener("click",touched,true);
  setInterval(()=>{tick(false)},1000);
  setTimeout(mount,80);
}
window.GTPetBrain={tick,world:WORLD,state:brain,acts:ACTS,tod,props,fallback:()=>{const b=B();return b&&fallback(b,props())}};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
