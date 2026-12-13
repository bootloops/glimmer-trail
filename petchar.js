/* Glimmer Trail: Pet Character. Gives every pet a personality, a memory and a friendship with the explorer. Inspired by how Pino (the autonomous kiwi) has a sheet of traits, a diary and a way to be known.
   WHAT IT ADDS (nothing is sent anywhere; every word the child sees is written here, and the local AI model, if there is one, is not involved):
   - A personality sheet for each of the 12 pets (Fox, Panda, Unicorn, Tiger, Owl, Frog, Octopus, Turtle, Penguin, Butterfly, Whale, Lion; any other pet gets a friendly default): three traits, a favorite snack, a favorite place, a quirk, and one gentle worry.
     The sheet also seeds what the Free pet likes (petbrain.js), so different pets choose different things to do.
   - Four personality bars (Playful, Curious, Cuddly, Brave) that start from the sheet and drift a little with what you do together, never more than DRIFT (20) points from where they started. The Grown-ups page shows the sheet next to the drift.
   - Quirks: now and then, when nothing is going on, the pet does its own little move (the fox pounces on its tail, the owl turns its head, the turtle tucks in for a peek...).
   - The Pet Diary: a daily page written in the pet's voice from what really happened (snacks, play, baths, naps, stories, lanterns and what was learned, comforting, quirks). Kept for 14 days.
   - A morning hello: the first time you open the Pet House each day the pet says something it "dreamed" about from yesterday, or that it missed you after a few days away.
   - Two friendship ladders, kept apart: Friendship ("my pet knows me": care, visits, stories and learning, with a daily limit) and Understanding ("I know my pet": find the favorite snack, the favorite place, the quirk and the worry, and help with the worry).
     Stars cannot buy either one. Level-ups give a small one-time star gift (LEVEL_STARS).
   - The worry: tap the thing the pet worries about (the fox and the Mirror), the pet says it is nervous, and a little hug bubble shows up. Tap it (or the pet) to comfort. Three comforts and the pet is brave about it for good.
   - A round 📔 button on the Pet House scene opens the card (About, Diary, Friends). Grown-ups get a read-only "Pet's character" card with the sheet, the drift and the diary.
   Saved in d.pc (per explorer, no migration). Loaded after phstory.js. Test another day: GTPetChar.at("2026-12-20"), then GTPetChar.at(null). Remove the script line in index.html to turn it all off. */
(function(){
"use strict";
const A=()=>window.GT_API,G=()=>window.GTPet,R=()=>window.GTRooms;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduced=()=>document.body.classList.contains("reduce")||(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const KN={DRIFT:20,DAY_POINTS:14,LEVELS:[0,15,45,100],LEVEL_NAMES:["New friends","Buddies","Best pals","Heart friends"],LEVEL_STARS:[0,3,5,10],QUIRK_EVERY:90000,WORRY_STEPS:3,BRAVE_STARS:3};
const POINTS={visit:2,feed:1,play:1,wash:1,nap:1,story:2,quest:1,comfort:2,brave:5,quirk:0,cook:2,clean:1};
const CAPS={visit:1,feed:4,play:3,wash:2,nap:2,quest:12,story:3,comfort:3,brave:1,quirk:2,cook:3,clean:3};
const AXN=["Playful","Curious","Cuddly","Brave"];
/* ---------- the sheets: ax = [playful, curious, cuddly, brave] ---------- */
const SHEETS={
 "🦊":{n:"Fox",traits:["Curious","Clever","Playful"],food:["berr","straw"],place:"Chase",ax:[70,80,50,50],like:["nature","active","curious"],dislike:["quiet"],hello:"I am a fox. I love to explore!",quirk:{say:"Gotcha, tail!",diary:"pounced on my own tail",anim:"pounce",fx:["💨"]},worry:{prop:"Mirror",say:"Who is that fox in the mirror? Will you stay with me?",ok:"Thank you for staying. It is only me!",done:"The mirror is my friend now!"}},
 "🐼":{n:"Panda",traits:["Gentle","Sleepy","Hungry"],food:["apple","carrot"],place:"Shade",ax:[45,55,85,40],like:["food","cozy","rest"],dislike:["active"],hello:"I am a panda. I love snacks and naps.",quirk:{say:"Roly-poly!",diary:"rolled around like a roly-poly",anim:"roll",fx:["🌀"]},worry:{prop:"Bath",say:"The bath looks so big and splashy. Will you stay with me?",ok:"Thank you for staying. Splash is not so scary.",done:"I love my bath now!"}},
 "🦄":{n:"Unicorn",traits:["Dreamy","Kind","Sparkly"],food:["straw","honey","berr"],place:"Rainbow",ax:[60,65,75,45],like:["look","wonder","dress"],dislike:[],hello:"I am a unicorn. I love rainbows and sparkles.",quirk:{say:"Sparkle, sparkle!",diary:"made sparkles with my horn",anim:"twirl",fx:["✨","✨"]},worry:{prop:"Nap",say:"The dark bed makes me nervous. Will you stay with me?",ok:"Thank you for staying. Your light helps me.",done:"Bedtime is cozy now!"}},
 "🐯":{n:"Tiger",traits:["Bold","Energetic","Proud"],food:["honey","cookie"],place:"Kick",ax:[85,55,45,80],like:["active","play","nature"],dislike:["quiet"],hello:"I am a tiger. I love to run and play.",quirk:{say:"Stretch time!",diary:"stretched like a big cat",anim:"stretch",fx:["💪"]},worry:{prop:"Ducks",say:"Those ducks quack so loud! Will you stay with me?",ok:"Thank you for staying. Quack is not so loud now.",done:"The ducks are my pals now!"}},
 "🦉":{n:"Owl",traits:["Wise","Quiet","Curious"],food:["berr"],place:"Stories",ax:[40,90,55,50],like:["learn","quiet","wonder"],dislike:["active"],hello:"I am an owl. I love stories and learning.",quirk:{say:"Hoo? Hoo is there?",diary:"turned my head almost all the way around",anim:"tilt",fx:["❓"]},worry:{prop:"Soap",say:"Pop! Pop! The bubbles make me jump. Will you stay with me?",ok:"Thank you for staying. Pop is not so scary.",done:"I like bubbles now!"}},
 "🐸":{n:"Frog",traits:["Bouncy","Cheerful","Splashy"],food:["carrot","berr"],place:"Ducks",ax:[80,60,55,55],like:["animals","fun","nature"],dislike:[],hello:"I am a frog. I love to hop and splash!",quirk:{say:"Ribbit-hop!",diary:"hop-hop-hopped in a circle",anim:"hop",fx:["💦"]},worry:{prop:"Closet",say:"It is so dark inside the closet. Will you stay with me?",ok:"Thank you for staying. It is only clothes.",done:"The closet is not scary now!"}},
 "🐙":{n:"Octopus",traits:["Clever","Wiggly","Shy"],food:["berr","straw"],place:"Bath",ax:[65,80,65,35],like:["clean","fun","curious"],dislike:[],hello:"I am an octopus. I have eight arms for hugs!",quirk:{say:"Eight arms, eight hugs!",diary:"waved all eight arms",anim:"wiggle",fx:["💞"]},worry:{prop:"Kick",say:"A flying ball! Will you stay with me?",ok:"Thank you for staying. I can watch it now.",done:"I can kick the ball now!"}},
 "🐢":{n:"Turtle",traits:["Calm","Patient","Steady"],food:["carrot","apple"],place:"Flowers",ax:[40,60,70,45],like:["calm","cozy","nature"],dislike:["active"],hello:"I am a turtle. Slow and steady is my way.",quirk:{say:"Peekaboo!",diary:"tucked into my shell for a peek",anim:"hide",fx:["🐚"]},worry:{prop:"Chase",say:"The butterflies are so fast! Will you stay with me?",ok:"Thank you for staying. I can watch them now.",done:"I love the butterflies now!"}},
 "🐧":{n:"Penguin",traits:["Friendly","Silly","Chilly"],food:["berr","apple"],place:"Ducks",ax:[75,55,70,50],like:["fun","clean","animals"],dislike:[],hello:"I am a penguin. I love to slide and splash!",quirk:{say:"Wheee, slide!",diary:"slid on my tummy",anim:"slide",fx:["❄️"]},worry:{prop:"Mix",say:"The kitchen is so warm. Will you stay with me?",ok:"Thank you for staying. It is not so hot.",done:"I like the kitchen now!"}},
 "🦋":{n:"Butterfly",traits:["Graceful","Light","Dreamy"],food:["honey"],place:"Flowers",ax:[65,70,60,40],like:["nature","look","calm"],dislike:[],hello:"I am a butterfly. I love flowers!",quirk:{say:"Flutter, flutter!",diary:"fluttered in a happy loop",anim:"flutter",fx:["🌸"]},worry:{prop:"Shade",say:"The big shadow is dark. Will you stay with me?",ok:"Thank you for staying. Shade is cool and cozy.",done:"I like the shade now!"}},
 "🐋":{n:"Whale",traits:["Gentle","Musical","Big-hearted"],food:["berr","apple"],place:"Rainbow",ax:[50,65,85,55],like:["calm","clean","wonder"],dislike:[],hello:"I am a whale. I love to sing.",quirk:{say:"Woooo-ooo~",diary:"sang a low whale song",anim:"bob",fx:["🎵","🎵"]},worry:{prop:"Frog",say:"Ribbit! That surprised me. Will you stay with me?",ok:"Thank you for staying. Frogs are friendly.",done:"The frog is my friend now!"}},
 "🦁":{n:"Lion",traits:["Brave","Loud","Loyal"],food:["cookie","honey"],place:"Mirror",ax:[70,50,60,85],like:["play","active","look"],dislike:[],hello:"I am a lion. Rawr! (A tiny one.)",quirk:{say:"Rawr! (a tiny one)",diary:"gave a tiny, polite roar",anim:"roar",fx:["🦁"]},worry:{prop:"Soap",say:"The bubbles tickle my nose! Will you stay with me?",ok:"Thank you for staying. Tickles are okay.",done:"I love bubbles now!"}}
};
const DEFAULT={n:"Pet",traits:["Friendly","Happy","Curious"],food:[],place:"Toys",ax:[60,60,60,50],like:[],dislike:[],hello:"I am so happy to be your pet!",quirk:{say:"Happy wiggle!",diary:"did a happy wiggle",anim:"wiggle",fx:["💖"]},worry:{prop:"Closet",say:"It is dark in the closet. Will you stay with me?",ok:"Thank you for staying with me.",done:"The closet is fine now!"}};
const MORAL={"The Little Lantern":"Small lights can be brave.","Three Berries":"Sharing makes everyone happy.","Tiny Turtle's Hill":"Trying again works.","The Rainy Day Rainbow":"Waiting was worth it.","Goodnight, Moon":"A cozy bedtime feels nice.","The Color Garden":"Caring helps things grow."};
const key=e=>String(e||"").replace(/\uFE0F/g,"").trim();
const sheetFor=sp=>SHEETS[sp==="🐳"?"🐋":sp]||DEFAULT;
const pad=n=>String(n).padStart(2,"0");
let forced=null;
const todayStr=()=>forced||(()=>{const d=new Date();return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate())})();
const dayDiff=(a,b)=>{const p=s=>{const [y,m,d]=s.split("-").map(Number);return new Date(y,m-1,d)};return Math.round((p(b)-p(a))/864e5)};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const cname=()=>{try{return A().prof().name}catch(e){return "friend"}};
const plain=s=>String(s).replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF\uFE0F]/gu,"").trim();
function petEmoji(){
  const p=$("#ph-pet");if(!p)return null;
  const pick=n=>{const m=n&&(n.textContent||"").match(/\p{Extended_Pictographic}/u);return m?key(m[0]):null};
  const em=pick($(".pa-emo",p));if(em)return em;
  const cl=p.cloneNode(true);$$(".ph-hat,svg",cl).forEach(x=>x.remove());
  return pick(cl);
}
/* ---------- state ---------- */
function setup(c,sp){
  const S=sheetFor(sp);
  c.sp=sp;c.base=S.ax.slice();c.ax=S.ax.slice();
  c.fav={food:null,place:S.place};
  c.worry={prop:S.worry.prop,n:0,done:false};
  c.found={food:0,place:0,quirk:0,worry:0,brave:0};
  c.seeded=false;c.lastQuirk=0;
}
function pcs(){
  const a=A();let d;try{d=a.D()}catch(e){return null}
  if(!d)return null;
  let c=d.pc;
  if(!c||typeof c!=="object"){c=d.pc={v:1,log:{},fp:0,fpd:{date:"",n:0},lvl:0,seen:"",intro:0,read:0}}
  c.log=c.log||{};c.fpd=c.fpd||{date:"",n:0};
  const sp=petEmoji()||c.sp||"default";
  if(c.sp!==sp)setup(c,sp);
  if(!c.seeded)seed(c);
  return c;
}
function seed(c){
  const g=G();let p;try{p=g&&g.P&&g.P()}catch(e){p=null}
  if(!p)return;
  const S=sheetFor(c.sp),b=p.brain=p.brain||{};b.prefs=b.prefs||{};
  S.like.forEach(t=>{if(b.prefs[t]==null)b.prefs[t]=.35});
  S.dislike.forEach(t=>{if(b.prefs[t]==null)b.prefs[t]=-.3});
  c.seeded=true;
}
function foods(){
  const g=G(),by=(g&&g.BY)||{};
  return Object.keys(by).map(k=>{const i=by[k];return i&&i.cat==="food"?{id:i.id||k,n:i.n||"",e:i.e||"🍎"}:null}).filter(Boolean);
}
function favFood(c){
  if(c.fav.food)return c.fav.food;
  const list=foods();if(!list.length)return null;
  const S=sheetFor(c.sp);let f=null;
  for(const kw of S.food){f=list.find(i=>i.n.toLowerCase().includes(kw));if(f)break}
  if(!f){let h=0;String(c.sp).split("").forEach(ch=>{h=(h*31+ch.charCodeAt(0))>>>0});f=list[h%list.length]}
  c.fav.food=f.id;return f.id;
}
const foodInfo=id=>{const g=G(),i=g&&g.BY&&g.BY[id];return i?{id,n:i.n||id,e:i.e||"🍎"}:null};
function save(){try{A().save()}catch(e){}}
function say(t){
  const e=$("#ph-say");if(e)e.textContent=t;
  try{const a=A();if(a&&a.readOn&&a.readOn()&&a.speak&&!(window.speechSynthesis&&window.speechSynthesis.speaking))a.speak(plain(t))}catch(err){}
}
function fx(list){
  const r=$("#ph-room");if(!r||!list)return;
  list.forEach((e,i)=>{const s=document.createElement("span");s.className="ph-fx";s.textContent=e;s.style.left=(34+Math.random()*32)+"%";s.style.animationDelay=(i*.12)+"s";r.appendChild(s);setTimeout(()=>s.remove(),1800)});
}
function cls(c,ms){const el=$("#ph-pet");if(!el)return;el.classList.add(c);setTimeout(()=>el.classList.remove(c),ms||1200)}
/* ---------- events, points and drift ---------- */
const NUDGE={cook:[1,1,1,0],clean:[0,1,1,0],feed:[2,0,1,0],play:[1,0,0,0],wash:[0,0,1,0],nap:[0,0,1,0],story:[0,1,0,0],quest:[0,1,0,0],comfort:[0,0,1,2],brave:[0,0,0,3],visit:[0,0,1,0]};
function nudge(c,type){
  const n=NUDGE[type];if(!n)return;
  for(let i=0;i<4;i++){if(n[i]){c.ax[i]=Math.max(c.base[i]-KN.DRIFT,Math.min(c.base[i]+KN.DRIFT,c.ax[i]+n[i]*.5))}}
}
function addPoints(c,type){
  const t=todayStr(),p=POINTS[type]||0;if(!p)return;
  if(c.fpd.date!==t){c.fpd.date=t;c.fpd.n=0}
  const room=Math.max(0,KN.DAY_POINTS-c.fpd.n),give=Math.min(room,p);if(give<=0)return;
  c.fpd.n+=give;c.fp+=give;levelCheck(c);
}
function levelOf(fp){let l=0;KN.LEVELS.forEach((v,i)=>{if(fp>=v)l=i});return l}
function levelCheck(c){
  const l=levelOf(c.fp);
  while(c.lvl<l){
    c.lvl++;const a=A(),d=a.D(),st=KN.LEVEL_STARS[c.lvl]||0;
    if(st)d.stars=(d.stars||0)+st;
    try{a.chrome()}catch(e){}
    if(window.GTLog)window.GTLog.add("pet_level",KN.LEVEL_NAMES[c.lvl],{stars:st});
    try{a.toast("💛 You and your pet are now "+KN.LEVEL_NAMES[c.lvl]+"!"+(st?" +"+st+" ⭐":""))}catch(e){}
    setTimeout(()=>{say("We are "+KN.LEVEL_NAMES[c.lvl].toLowerCase()+" now! I am so happy!");fx(["💛","✨","💛"]);cls("ph-love",1600)},700);
  }
}
function ev(type,data){
  const c=pcs();if(!c)return false;
  const t=todayStr(),L=c.log[t]||(c.log[t]=[]);
  if(L.filter(e=>e.t===type).length>=(CAPS[type]||3))return false;
  L.push(Object.assign({t:type},data||{}));
  c.last=t;
  addPoints(c,type);nudge(c,type);
  const keep=Object.keys(c.log).sort().slice(-14);Object.keys(c.log).forEach(k=>{if(!keep.includes(k))delete c.log[k]});
  save();flagDot();
  return true;
}
function discover(c,k){
  if(c.found[k])return false;
  c.found[k]=1;
  try{A().toast("🔎 You found out something about your pet!")}catch(e){}
  return true;
}
/* ---------- reading the day: diary lines ---------- */
function skillOf(id){try{const q=GT.QUESTS.find(x=>x.id===id);return q&&q.skill?String(q.skill):null}catch(e){return null}}
function lines(c,date){
  const L=c.log[date]||[],S=sheetFor(c.sp),out=[],me=cname();
  const of=t=>L.filter(e=>e.t===t);
  if(of("visit").length)out.push(`${me} came to see me today!`);
  const fe=of("feed");
  if(fe.length){
    const names=[...new Set(fe.map(e=>e.name).filter(Boolean))];
    const fav=[...new Set(fe.filter(e=>e.fav&&e.name).map(e=>e.name))];
    out.push(`${me} gave me ${names.length?names.join(" and "):"a snack"}.${fav.length?" "+fav.join(" and ")+(fav.length>1?" are":" is")+" my favorite!":" Yum!"}`);
  }
  const pl=of("play");
  if(pl.length){const n=[...new Set(pl.map(e=>e.name).filter(Boolean))];out.push(`We played${n.length?" with "+n.join(" and "):""}!`)}
  if(of("wash").length)out.push("I had a bubbly bath. Squeaky clean!");
  if(of("nap").length)out.push("I took a cozy nap.");
  of("cook").forEach(e=>{out.push(`${me} and I cooked ${e.name}. It was fun!`)});
  if(of("clean").length)out.push(`${me} and I practiced “${of("clean")[0].name}” together.`);
  of("story").forEach(e=>{out.push(`We read “${e.title}”. ${MORAL[e.title]||"It was lovely."}`)});
  const qs=of("quest");
  if(qs.length){
    const sk=[...new Set(qs.map(e=>e.skill).filter(Boolean))].slice(0,2);
    out.push(`${me} lit ${qs.length===1?"a lantern":qs.length+" lanterns"}${sk.length?" and I learned about "+sk.join(" and ")+"!":"!"}`);
  }
  if(of("comfort").length)out.push(`${me} stayed with me near the ${c.worry.prop}. I felt braver.`);
  if(of("brave").length)out.push(`I am not worried about the ${c.worry.prop} any more!`);
  if(of("quirk").length)out.push(`I ${S.quirk.diary}. Did you see?`);
  return out;
}
/* ---------- morning hello ---------- */
function dream(c,date){
  const L=c.log[date]||[],S=sheetFor(c.sp),of=t=>L.filter(e=>e.t===t);
  if(of("brave").length)return `I dreamed I was brave near the ${c.worry.prop}!`;
  const st=of("story")[0];if(st)return `I dreamed about “${st.title}”!`;
  const ck=of("cook")[0];if(ck)return `I dreamed we were cooking ${ck.name}!`;
  const q=of("quest").find(e=>e.skill);if(q)return `I dreamed we were learning about ${q.skill}!`;
  const f=of("feed")[0];if(f&&f.name)return `I dreamed about ${f.name}. Yum!`;
  const p=of("play")[0];if(p&&p.name)return `I dreamed we were playing with ${p.name}!`;
  if(of("quirk").length)return `I dreamed I ${S.quirk.diary}!`;
  return "I dreamed about a big, bright rainbow!";
}
function greet(){
  const c=pcs();if(!c||!$("#ph-room"))return;
  const t=todayStr();if(c.seen===t)return;
  const S=sheetFor(c.sp),me=cname(),prev=Object.keys(c.log).filter(k=>k<t&&c.log[k].length).sort().pop();
  let msg;
  if(!c.intro){c.intro=1;msg=`Hi ${me}! ${S.hello}`}
  else{
    const gap=prev?dayDiff(prev,t):0;
    if(gap>=3)msg=`You came back, ${me}! I missed you so much!`;
    else if(prev)msg=`Good morning, ${me}! ${dream(c,prev)}`;
    else msg=`Good morning, ${me}!`;
  }
  c.seen=t;ev("visit");save();
  setTimeout(()=>{if($("#ph-room")){say(msg);fx(["💛"]);cls("ph-love",1400)}},900);
}
/* ---------- quirks ---------- */
function quirk(force){
  const c=pcs();if(!c)return false;
  const pet=$("#ph-pet"),body=pet&&$(".ph-body",pet),st=$(".ph-stage");
  if(!pet||!body)return false;
  if(!force){
    const bad=["ph-sleep","ph-eat","ph-wash","ph-play","ph-love"].some(k=>pet.classList.contains(k));
    if(bad||(st&&st.classList.contains("pm-walk"))||$("#ph-dock.tray,#ph-dock.playing,#ph-toy")||$("#overlay .modal,#overlay .ph-modal")||$(".pb-book")||document.hidden)return false;
    let idle=Infinity;try{idle=Date.now()-R().state.last}catch(e){}
    if(idle<8000)return false;
    if(Date.now()-(c.lastQuirk||0)<KN.QUIRK_EVERY)return false;
  }
  const S=sheetFor(c.sp);c.lastQuirk=Date.now();
  say(S.quirk.say);fx(S.quirk.fx);
  if(!reduced()){body.dataset.q=S.quirk.anim;body.classList.add("pc-q");setTimeout(()=>{body.classList.remove("pc-q");delete body.dataset.q},1700)}
  ev("quirk");
  if(discover(c,"quirk"))save();
  return true;
}
/* ---------- the worry and comfort ---------- */
let comfortUntil=0,comfortT=0;
function worryTap(c){
  if(c.worry.done)return;
  const S=sheetFor(c.sp);
  setTimeout(()=>{
    if(!$("#ph-room"))return;
    say(S.worry.say);cls("ph-sad",1200);
    if(discover(c,"worry"))save();
    openComfort();
  },700);
}
function openComfort(){
  const st=$(".ph-stage");if(!st)return;
  comfortUntil=Date.now()+10000;document.body.classList.add("pc-comf");
  let b=$(".pc-comfort",st);
  if(!b){b=document.createElement("button");b.type="button";b.className="pc-comfort";b.textContent="🤗";b.setAttribute("aria-label","Comfort your pet");b.onclick=()=>comfort();st.appendChild(b)}
  clearTimeout(comfortT);comfortT=setTimeout(closeComfort,10000);
}
function closeComfort(){comfortUntil=0;document.body.classList.remove("pc-comf");const b=$(".pc-comfort");if(b)b.remove()}
function comfort(){
  if(Date.now()>comfortUntil)return;
  const c=pcs();if(!c||c.worry.done)return;
  const S=sheetFor(c.sp);
  closeComfort();
  c.worry.n++;ev("comfort");
  fx(["💛","🤗"]);cls("ph-love",1500);
  if(c.worry.n>=KN.WORRY_STEPS){
    c.worry.done=true;
    const d=A().D();d.stars=(d.stars||0)+KN.BRAVE_STARS;
    ev("brave");discover(c,"brave");
    if(window.GTLog)window.GTLog.add("pet_brave",c.worry.prop,{stars:KN.BRAVE_STARS});
    save();try{A().chrome();A().confetti();A().tone(784,.6,.1)}catch(e){}
    setTimeout(()=>{say(S.worry.done+" 🌟");fx(["🌟","🎉","🌟"])},500);
    try{A().toast("🌟 Your pet is brave now! +"+KN.BRAVE_STARS+" ⭐")}catch(e){}
  }else{
    save();
    setTimeout(()=>say(S.worry.ok+" ("+c.worry.n+" of "+KN.WORRY_STEPS+")"),300);
  }
}
/* ---------- listening to what happens ---------- */
function onClick(e){
  const t=e.target;if(!t||!t.closest||!t.closest("#ph-dock,#ph-room,#ph-pet,.pc-comfort"))return;
  const c=pcs();if(!c)return;
  const it=t.closest("#ph-dock.tray .ph-it[data-id]");
  if(it){
    const g=G(),info=g&&g.BY&&g.BY[it.dataset.id];if(!info)return;
    if(info.cat==="food"){
      const fav=favFood(c)===(info.id||it.dataset.id);
      ev("feed",{name:info.n||"a snack",fav});
      if(fav){
        const first=discover(c,"food");save();
        setTimeout(()=>{say(first?"My favorite! You found it, "+cname()+"!":"My favorite snack! Thank you!");fx(["💛","✨"])},650);
      }
    }else if(info.cat==="toy")ev("play",{name:info.n||"a toy"});
    return;
  }
  const b=t.closest("#ph-dock [data-act]");
  if(b&&!b.disabled){const a=b.dataset.act;if(a==="wash"||a==="nap")ev(a);return}
  const pr=t.closest(".pm-prop");
  if(pr){
    const label=pr.getAttribute("aria-label")||"";
    if(label===c.worry.prop)worryTap(c);
    if(label===c.fav.place){
      const first=discover(c,"place");save();
      setTimeout(()=>{say(first?`I love the ${label}! Now you know my favorite place!`:`I love the ${label}!`);fx(["💛"])},900);
    }
    return;
  }
  if(t.closest("#ph-pet")&&Date.now()<comfortUntil)comfort();
}
function wrapLog(){
  if(!window.GTLog||window.GTLog.__pc)return;
  const add=window.GTLog.add;
  window.GTLog.add=function(k,id,x){
    const out=add.apply(this,arguments);
    try{
      if(k==="quest_done")ev("quest",{id,skill:skillOf(id)});
      else if(k==="pet_story")ev("story",{title:id});
      else if(k==="pet_cook")ev("cook",{name:id});
      else if(k==="pet_clean")ev("clean",{name:id});
    }catch(e){}
    return out;
  };
  window.GTLog.__pc=1;
}
/* ---------- the card ---------- */
function ladders(c){
  const fp=c.fp,l=levelOf(fp),next=KN.LEVELS[l+1],prev=KN.LEVELS[l];
  const frac=next==null?1:(fp-prev)/(next-prev);
  const nf=Object.values(c.found).reduce((a,b)=>a+b,0),UN=["Curious friend","Good listener","Pet whisperer","Best buddy"],ul=nf>=5?3:nf>=4?2:nf>=2?1:0;
  return {fp,l,frac,next,nf,ul,uname:UN[ul],fname:KN.LEVEL_NAMES[l]};
}
function barHTML(f){return `<div class="pc-bar"><i style="width:${Math.round(Math.max(0,Math.min(1,f))*100)}%"></i></div>`}
function aboutHTML(c){
  const S=sheetFor(c.sp),ff=favFood(c),fi=ff&&foodInfo(ff);
  const q=(ok,txt,hint)=>ok?txt:`❓ <span class="muted">${hint}</span>`;
  const row=(l,v)=>`<div class="pc-row"><b>${l}</b><span>${v}</span></div>`;
  const bars=AXN.map((n,i)=>{const dlt=Math.round(c.ax[i]-c.base[i]);return `<div class="pc-ax"><span>${n}</span><div class="pc-bar"><i style="width:${Math.round(c.ax[i])}%"></i></div><small>${dlt>=3?"▲":dlt<=-3?"▼":""}</small></div>`}).join("");
  return `<div class="pc-chips">${S.traits.map(t=>`<span>${esc(t)}</span>`).join("")}</div>`+
   row("Favorite snack",q(c.found.food&&fi,fi?fi.e+" "+esc(fi.n):"","Try different snacks!"))+
   row("Favorite place",q(c.found.place,"📍 The "+esc(c.fav.place),"Visit different things!"))+
   row("Special move",q(c.found.quirk,"✨ "+esc(S.quirk.diary.replace(/^./,m=>m.toUpperCase())),"Watch closely…"))+
   row("A little worry",c.worry.done?`🌟 Not worried about the ${esc(c.worry.prop)} any more!`:q(c.found.worry,`💭 The ${esc(c.worry.prop)} (${c.worry.n} of ${KN.WORRY_STEPS} hugs)`,"Is something scary?"))+
   `<h4>My personality</h4>${bars}<p class="muted pc-tiny">It changes a little as we do things together.</p>`;
}
function diaryHTML(c){
  const days=Object.keys(c.log).filter(k=>c.log[k].length).sort().reverse().slice(0,7);
  if(!days.length)return '<p class="muted">Nothing here yet. Play with me, and I will write it down!</p>';
  const t=todayStr();
  return days.map(k=>{const label=k===t?"Today":dayDiff(k,t)===1?"Yesterday":k;const ls=lines(c,k);return `<div class="pc-day"><b>${esc(label)}</b><ul>${ls.map(x=>`<li>${esc(x)}</li>`).join("")}</ul></div>`}).join("");
}
function friendsHTML(c){
  const L=ladders(c),found=(k,l)=>`<li>${c.found[k]?"✅":"⬜"} ${l}</li>`;
  return `<div class="pc-lane"><h4>💛 Friendship: ${esc(L.fname)}</h4>${barHTML(L.frac)}<small class="muted">${L.next==null?"The very best friends!":(L.next-L.fp)+" more hearts to "+esc(KN.LEVEL_NAMES[L.l+1])}. Care, visits, stories and learning grow it.</small></div>`+
   `<div class="pc-lane"><h4>🔎 Understanding: ${esc(L.uname)}</h4>${barHTML(L.nf/5)}<ul class="pc-list">${found("food","Favorite snack")}${found("place","Favorite place")}${found("quirk","Special move")}${found("worry","A little worry")}${found("brave","Helped with the worry")}</ul><small class="muted">Notice things about your pet to learn who it is.</small></div>`;
}
let tab="about";
function openCard(){
  const o=document.getElementById("overlay"),c=pcs();if(!o||!c)return;
  const S=sheetFor(c.sp);c.read=Date.now();save();flagDot();
  const draw=()=>{
    const body=tab==="diary"?diaryHTML(c):tab==="friends"?friendsHTML(c):aboutHTML(c);
    o.innerHTML=`<div class="modal pc-modal" role="dialog" aria-label="About my pet"><button class="pc-x" type="button" aria-label="Close">✕</button><div class="pc-head"><span class="pc-emo" aria-hidden="true">${c.sp&&c.sp!=="default"?c.sp:"🐾"}</span><div><b>My ${esc(S.n)}</b><div class="muted">${esc(S.traits.join(" · "))}</div></div></div><div class="pc-tabs" role="tablist">${[["about","📝 About"],["diary","📔 Diary"],["friends","💛 Friends"]].map(([k,l])=>`<button type="button" role="tab" class="${tab===k?"on":""}" data-t="${k}">${l}</button>`).join("")}</div><div class="pc-body">${body}</div></div>`;
    $(".pc-x",o).onclick=()=>{o.innerHTML="";o.onclick=null};
    $$(".pc-tabs button",o).forEach(b=>b.onclick=()=>{tab=b.dataset.t;draw()});
  };
  draw();o.onclick=e=>{if(e.target===o){o.innerHTML="";o.onclick=null}};
}
function flagDot(){
  const b=$(".pc-btn");if(!b)return;
  const c=pcs();if(!c)return;
  const t=todayStr(),n=(c.log[t]||[]).length,seen=c.readN&&c.readN.d===t?c.readN.n:0;
  b.classList.toggle("new",n>seen);
}
function injectBtn(){
  const r=$("#ph-room");if(!r||!r.querySelector(".pm-world")||r.querySelector(".pc-btn"))return;
  const b=document.createElement("button");b.type="button";b.className="pc-btn";b.setAttribute("aria-label","About my pet and my diary");b.innerHTML='<span aria-hidden="true">📔</span>';
  b.onclick=ev=>{ev.stopPropagation();const c=pcs();if(c){c.readN={d:todayStr(),n:(c.log[todayStr()]||[]).length}}openCard();flagDot()};
  r.appendChild(b);flagDot();
}
function injectGU(){
  const v=document.getElementById("view"),gu=v&&v.querySelector(".gu");if(!gu||gu.querySelector("#pc-gu"))return;
  const hs=$$("h3",gu),anchor=hs.find(h=>/Activity/.test(h.textContent))||hs.find(h=>/Pet Store Workshop/.test(h.textContent))||hs.find(h=>/^Your data/.test(h.textContent));
  if(!anchor)return;
  const c=pcs();if(!c)return;
  const S=sheetFor(c.sp),L=ladders(c);
  const ax=AXN.map((n,i)=>`${n} ${Math.round(c.ax[i])} (started at ${c.base[i]})`).join(", ");
  const days=Object.keys(c.log).filter(k=>c.log[k].length).sort().reverse().slice(0,3).map(k=>`<p><b>${esc(k)}</b><br>${lines(c,k).map(esc).join("<br>")}</p>`).join("")||"<p class='muted'>No diary yet.</p>";
  anchor.insertAdjacentHTML("beforebegin",`<h3>🐾 Pet's character</h3><div class="card" id="pc-gu"><p><b>${esc(S.n)}</b>: ${esc(S.traits.join(", "))}. Favorite snack and place, a special move and a gentle worry (${esc(c.worry.prop)}) are discovered by the child.</p><p>Personality: ${esc(ax)}. It can drift up to ${KN.DRIFT} points from where it started.</p><p>Friendship: ${esc(L.fname)} (${L.fp} hearts). Understanding: ${esc(L.uname)} (${L.nf} of 5 found).</p>${days}<p class="muted">All words come from this app. Nothing is sent anywhere, and stars cannot buy friendship.</p></div>`);
}
function css(){
  if(document.getElementById("pc-css"))return;
  const s=document.createElement("style");s.id="pc-css";const INK="#3b2f55";
  s.textContent=
  ".pc-btn{position:absolute;left:8px;top:46px;z-index:6;width:42px;height:42px;min-height:0;padding:0;border-radius:50%;border:3px solid "+INK+";background:#fff;box-shadow:0 3px 0 rgba(59,47,85,.3);font-size:1.25rem;line-height:1}"+
  ".pc-btn.new::after{content:\"\";position:absolute;top:-3px;right:-3px;width:14px;height:14px;border-radius:50%;background:#ef4444;border:2px solid #fff}"+
  ".pc-modal{max-width:430px;width:92%;max-height:86vh;overflow:hidden;display:flex;flex-direction:column;padding:0;position:relative;text-align:left;border:4px solid "+INK+";border-radius:22px;background:#fffaf0}"+
  ".pc-x{position:absolute;top:8px;right:8px;width:36px;height:36px;min-height:0;padding:0;border-radius:50%;border:3px solid "+INK+";background:#fff;color:"+INK+";font-weight:900;z-index:2}"+
  ".pc-head{display:flex;align-items:center;gap:12px;padding:14px 56px 8px 16px;background:linear-gradient(180deg,#ffe9a8,#ffd54a)}.pc-emo{font-size:2.6rem;line-height:1}"+
  ".pc-tabs{display:flex;gap:6px;padding:8px 10px 0}.pc-tabs button{flex:1;min-height:42px;border:3px solid "+INK+";border-bottom:0;border-radius:14px 14px 0 0;background:#f4eeff;font-weight:900;color:"+INK+";font-size:.9rem}.pc-tabs button.on{background:#fff}"+
  ".pc-body{padding:12px 16px 16px;overflow-y:auto;background:#fff;border-top:3px solid "+INK+"}.pc-body h4{margin:14px 0 6px}"+
  ".pc-chips{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px}.pc-chips span{padding:4px 12px;border-radius:99px;background:#e9e1fb;font-weight:900;font-size:.85rem}"+
  ".pc-row{display:flex;justify-content:space-between;gap:10px;padding:8px 0;border-bottom:2px dashed #eadfc9}.pc-row span{text-align:right}"+
  ".pc-ax{display:grid;grid-template-columns:72px 1fr 18px;align-items:center;gap:8px;margin:4px 0;font-weight:800;font-size:.9rem}"+
  ".pc-bar{height:12px;border-radius:99px;background:#e9e1fb;overflow:hidden}.pc-bar i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#ffd54a,#fb923c)}"+
  ".pc-day{margin:0 0 12px}.pc-day ul,.pc-list{margin:4px 0 0;padding-left:20px}.pc-list{list-style:none;padding:0}.pc-lane{margin-bottom:14px}.pc-tiny{font-size:.75rem}"+
  ".pc-comfort{position:absolute;left:50%;top:-18px;margin-left:-24px;width:48px;height:48px;border-radius:50%;border:3px solid #f9a8d4;background:#fff;font-size:1.6rem;line-height:1;z-index:7;padding:0;box-shadow:0 4px 10px rgba(0,0,0,.2);animation:pcBob 1.4s ease-in-out infinite}"+
  "body.pc-comf .ph-need{display:none}@keyframes pcBob{0%,100%{top:-18px}50%{top:-24px}}"+
  ".ph-body.pc-q{animation-duration:1.6s!important;animation-iteration-count:1!important;animation-timing-function:ease-in-out!important;transform-origin:50% 90%}"+
  ".ph-body.pc-q[data-q=pounce]{animation-name:pcPounce!important}.ph-body.pc-q[data-q=roll]{animation-name:pcRoll!important}.ph-body.pc-q[data-q=twirl]{animation-name:pcTwirl!important}.ph-body.pc-q[data-q=stretch]{animation-name:pcStretch!important}.ph-body.pc-q[data-q=tilt]{animation-name:pcTilt!important}.ph-body.pc-q[data-q=hop]{animation-name:pcHop!important}.ph-body.pc-q[data-q=wiggle]{animation-name:pcWiggle!important}.ph-body.pc-q[data-q=hide]{animation-name:pcHide!important}.ph-body.pc-q[data-q=slide]{animation-name:pcSlide!important}.ph-body.pc-q[data-q=flutter]{animation-name:pcFlutter!important}.ph-body.pc-q[data-q=bob]{animation-name:pcBobq!important}.ph-body.pc-q[data-q=roar]{animation-name:pcRoar!important}"+
  "@keyframes pcPounce{0%{transform:none}30%{transform:translateY(-16px) rotate(-8deg)}55%{transform:translateY(2px) scale(1.08,.9)}75%{transform:translateY(-8px) rotate(6deg)}100%{transform:none}}"+
  "@keyframes pcRoll{0%,100%{transform:none}25%{transform:rotate(-10deg)}50%{transform:rotate(10deg)}75%{transform:rotate(-6deg)}}"+
  "@keyframes pcTwirl{0%{transform:none}50%{transform:rotate(14deg) scale(1.1)}100%{transform:none}}"+
  "@keyframes pcStretch{0%,100%{transform:none}40%,70%{transform:scale(1.15,.86)}}"+
  "@keyframes pcTilt{0%,100%{transform:none}30%,70%{transform:rotate(18deg)}}"+
  "@keyframes pcHop{0%,100%{transform:none}20%{transform:translateY(-18px)}40%{transform:none}60%{transform:translateY(-18px)}80%{transform:none}}"+
  "@keyframes pcWiggle{0%,100%{transform:none}15%{transform:rotate(-7deg)}35%{transform:rotate(7deg)}55%{transform:rotate(-5deg)}75%{transform:rotate(5deg)}}"+
  "@keyframes pcHide{0%,100%{transform:none}30%,70%{transform:scale(.7) translateY(10px)}}"+
  "@keyframes pcSlide{0%,100%{transform:none}40%,60%{transform:translateX(16px) rotate(10deg)}}"+
  "@keyframes pcFlutter{0%,100%{transform:none}25%{transform:translateY(-10px) rotate(-6deg)}50%{transform:translateY(-4px) rotate(6deg)}75%{transform:translateY(-12px) rotate(-4deg)}}"+
  "@keyframes pcBobq{0%,100%{transform:none}30%,70%{transform:translateY(-8px)}}"+
  "@keyframes pcRoar{0%,100%{transform:none}30%{transform:scale(1.15)}40%,60%{transform:scale(1.15) rotate(-3deg)}50%{transform:scale(1.15) rotate(3deg)}}"+
  "body.reduce .pc-comfort{animation:none}@media (prefers-reduced-motion:reduce){.pc-comfort{animation:none}}";
  document.head.appendChild(s);
}
let tm=0;
function sweep(){
  injectBtn();injectGU();
  if($("#ph-room")&&$(".ph-body"))greet();
}
function start(){
  css();wrapLog();
  document.addEventListener("click",onClick,true);
  const v=document.getElementById("view");
  if(v)new MutationObserver(()=>{clearTimeout(tm);tm=setTimeout(sweep,150)}).observe(v,{childList:true,subtree:true});
  setInterval(()=>{if($("#ph-room")&&Math.random()<.4)quirk(false)},8000);
  sweep();
}
window.GTPetChar={state:()=>JSON.parse(JSON.stringify(pcs()||{})),quirk:()=>quirk(true),open:openCard,lines:d=>{const c=pcs();return c?lines(c,d||todayStr()):[]},at:d=>{forced=d||null},KN,SHEETS,sweep};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
