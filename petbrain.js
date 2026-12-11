/* Glimmer Trail: Free Pet (experimental). The pet decides what to do by itself in the Pet House.
   - World is data: every prop in the room is read from the screen and mapped to TAGS (WORLD.tags), and the pet picks a
     tag to visit ("play", "rest", "nature"), never a hard-coded object. New props with no entry get the tag "curious".
   - Feelings: joy, calm, curious, sleepy, lonely, playful. They drift with the real pet meters (read only), with time
     alone, and with how each visit turned out. Liked and disliked tags are remembered (d.pet.brain.prefs).
   - Actions: think, listen, dance, sleep (in place) and visit (walk to a tagged prop, using GTRooms.walkTo).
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
const WORLD={
  tags:{
    "Toys":["play","fun","active"],"Stories":["quiet","learn","cozy"],"Nap":["rest","cozy"],"Closet":["dress","look"],
    "Snacks":["food"],"Mix":["food","fun"],"Bath":["clean","fun"],"Soap":["clean","fun"],"Mirror":["look","fun"],
    "Flowers":["nature","calm"],"Shade":["rest","nature","calm"],"Kick":["play","active"],"Chase":["play","active","nature"],
    "Ducks":["animals","nature"],"Frog":["animals","fun"],"Rainbow":["wonder","calm"],
    "Snowman":["play","wonder"],"Tree":["wonder","cozy"],"Presents":["wonder","fun"],"Pond":["nature","calm"]
  },
  fallbackTags:["curious"],
  tagFeeling:{play:"playful",fun:"joy",active:"playful",rest:"sleepy",cozy:"sleepy",calm:"calm",nature:"calm",quiet:"calm",
    learn:"curious",wonder:"curious",animals:"curious",curious:"curious",look:"joy",dress:"joy",food:"@tum",clean:"@cln"},
  actions:{
    think:{emo:{curious:.7,calm:.5},fx:["💭"],lines:["Hmm… I wonder what is over there.","I am thinking a happy thought.","What a nice day to be a pet."]},
    listen:{emo:{lonely:.7,calm:.5,curious:.3},fx:["🎧","🎵"],lines:["Shh… I hear something lovely.","Listening… was that a cricket?"]},
    dance:{emo:{joy:.8,playful:.8},fx:["🎶","✨","🎶"],lines:["La la la! Watch me wiggle!","I cannot stop dancing!","Twirl, twirl, twirl!"]},
    sleep:{emo:{sleepy:1.1},fx:["💤","💤"],lines:["I will rest my eyes a little… zzz","So cozy. Zzz…"]},
    visit:{emo:{curious:.5,playful:.3,joy:.2},fx:["✨"],lines:["Let's go see!"]}
  },
  lonelyLines:["I wish my friend would come say hi.","Is anybody there? I miss you!"],
  tagLines:{
    play:["Playtime! Yippee!"],fun:["This is so much fun!"],active:["Zoom zoom zoom!"],rest:["Ahh, a nice quiet spot."],cozy:["So snuggly here."],
    calm:["Peaceful and calm."],nature:["I love being outside."],quiet:["Shh, a quiet little moment."],learn:["I am learning something new!"],
    wonder:["Wow! Look at that!"],animals:["Hello, little friends!"],curious:["Ooh, what is this?"],look:["Look at me!"],dress:["Maybe something fancy to wear?"],
    food:["My tummy says yum!"],clean:["Splish splash!"]
  }
};
const ACTS=["think","listen","dance","sleep","visit"];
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
  const recent=b.mem.slice(-2).map(m=>m.a);
  ACTS.forEach(a=>{
    if(a==="visit"){
      ps.forEach(p=>{
        const t=p.tags.reduce((s,tg)=>s+feel(tg,b)+(b.prefs[tg]||0)*.5,0)/p.tags.length;
        c.push({a:"visit",prop:p,tag:p.tags.slice().sort((x,y)=>feel(y,b)+(b.prefs[y]||0)-feel(x,b)-(b.prefs[x]||0))[0],s:t+.3*b.emo.curious+Math.random()*.3-(recent.includes("visit")?.15:0)});
      });
      return;
    }
    const w=WORLD.actions[a].emo;let s=0;for(const m in w)s+=w[m]*b.emo[m];
    if(recent.includes(a))s-=.4;
    c.push({a,s:s+Math.random()*.3});
  });
  c.sort((x,y)=>y.s-x.s);return c[0];
}

/* ---------- model brain ---------- */
function cfgAI(){try{return (A().S().settings||{}).ai||{}}catch(e){return {}}}
function valid(j,ps){
  if(!j||typeof j!=="object")return null;
  const a=String(j.action||"").toLowerCase().trim();if(!ACTS.includes(a))return null;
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
  const state={feelings:{},needs:{},likes:topPrefs(b),tags:allTags(ps),recent:b.mem.slice(-3).map(m=>m.a+(m.tag?":"+m.tag:""))};
  MOODS.forEach(m=>state.feelings[m]=Math.round(b.emo[m]*100)/100);
  ["tum","fun","cln","rst"].forEach(k=>state.needs[NEEDKEY[k]]=Math.round(need(k)*100)/100);
  const sys='You control a small, gentle pet in a children\'s game. Reply with ONLY one JSON object: {"action":"think|listen|dance|sleep|visit","tag":"<one of tags, only when action is visit>","mood":"joy|calm|curious|sleepy|lonely|playful"}. Pick what fits the pet\'s feelings and needs. Vary your choices. Never repeat the last action twice.';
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
  say(rnd(WORLD.tagLines[tag]||WORLD.tagLines.curious));fx(["✨"].concat(v>.05?["💛"]:[]));cls("ph-play",1100);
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
  if(d.a==="listen"&&b.emo.lonely>.6)say(rnd(WORLD.lonelyLines));else say(rnd(def.lines));
  fx(def.fx);
  if(d.a==="dance"){[0,500,1000].forEach(ms=>setTimeout(()=>cls("ph-play",450),ms));b.emo.joy=clamp(b.emo.joy+.1)}
  else if(d.a==="sleep"){cls("ph-sleep",3600);b.emo.sleepy=clamp(b.emo.sleepy*.5)}
  else if(d.a==="listen"){cls("ph-love",1600);b.emo.calm=clamp(b.emo.calm+.1)}
  else cls("ph-play",900);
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
    const ps=props();drift(b);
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
window.GTPetBrain={tick,world:WORLD,state:brain,props,fallback:()=>{const b=B();return b&&fallback(b,props())}};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
