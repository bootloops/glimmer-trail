/* Glimmer Trail: Pet Walk (adventure step 6). Take the pet for a walk.
   A gentle walk along a calm path in the adventure engine. Along the way the pet and child come across things to wonder about: a question, something to notice, or a small "what if".
   What they find depends on the time of day (morning, afternoon, evening, night, from the clock), and the sky, light and little night-time glows follow it.
   - Starts from a "Walk" button on the map (only for explorers who have Adventure style on), and from Grown-ups, Settings, "Pet walk" (which also lets a grown-up pick the time of day to try).
   - Ideas: 32 built-in ideas (eight for each time of day), each written in a simple version for Seedlings, a standard one, and a "go deeper" line for Explorers; plus any ideas a grown-up approved in the Adventure Workshop (GTAdvPacks.walks). Recently seen ideas are not repeated.
   - Nothing is scored. A walk has 3 ideas for Seedlings, 4 for Sprouts and 5 for Explorers, then home. Children can answer by telling their pet, noticing, imagining, or (Sprouts and Explorers) writing a short note, which goes in the private Inner Garden journal and is shared with a grown-up only if the child chooses.
   - Rewards are gentle: sparkles for bubbles and ideas, the secret spots from the adventure levels, +1 star for the first walk of each day, and a keepsake toy for the pet the first time each time of day is walked.
   - Uses the adventure engine through GTPlatformer.bridge. Saves in d.walk (counts, the first walk of each day, recently seen ideas) and settings.walkTod. Loaded after platformer.js. */
(function(){
"use strict";
const A=()=>window.GT_API;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const PW={IDEAS:{s:3,p:4,e:5},START:340,SPACING:430,TAIL:320,BUBBLE_EVERY:150,SEEN_KEEP:24,STARS_PER_DAY:1,MAXNOTE:400};
const TODS=[["morning","🌅","Morning"],["afternoon","☀️","Afternoon"],["evening","🌇","Evening"],["night","🌙","Night"]];
const KIND={q:{e:"❓",l:"A question to wonder about"},t:{e:"👀",l:"Something to notice"},s:{e:"💭",l:"A little what-if"}};
const I=(tod,k,t,s,f)=>({tod,k,t,s,f});
const OPT=[
 ["🌸 Something pretty","🐞 A tiny creature","🍃 A secret path","✨ A surprise"],
 ["🐦 Birds","💨 Wind","🌳 Leaves","🚗 Far-away sounds","🤫 Quiet"],
 ["💌 Good morning!","🌈 Have a great day","🎵 A little song","🗺️ Where to go"],
 ["🌼 A flower","🐛 A bug","🌅 The light","🐦 A bird"],
 ["🤗 Give a hug","🎁 Share something","💬 Say something kind","🧹 Help out"],
 ["🎁 Under a leaf","🌳 In a tree","🏠 At home","🧁 In my lunch"],
 ["🌬️ Cool","☀️ Warm","💧 A bit damp","🧸 Just right"],
 ["📚 Reading","🎨 Drawing","🏃 Running","🧩 Puzzles","🤝 Being kind"],
 ["⛰️ A hill","🌳 A tree","☁️ A cloud","🏠 A building"],
 ["⬅️ It points left","➡️ It points right","📏 It is long","⚫ It is short"],
 ["🎒 Snacks","🔦 A flashlight","🧸 A friend","🗺️ A map"],
 ["🍂 A leaf","💧 A puddle","☁️ A cloud","🌱 A plant"],
 ["🌌 Space","🐋 Animals","🔧 How things work","🎶 Music"],
 ["🐉 A dragon","🏰 A castle","🐑 A sheep","🚀 A rocket"],
 ["🐜 An ant","🌿 A seed","💎 A pebble","🕸️ A web"],
 ["📖 I learned something","💛 I was kind","🔁 I kept trying","🎉 I helped"],
 ["🍽️ Food","🎮 Playing","👨‍👩‍👧 Family","📚 Learning","🌳 Being outside"],
 ["🟠 Orange","💗 Pink","💜 Purple","🟡 Gold","🔵 Blue"],
 ["✨ Goodnight!","💛 Thank you","🌟 See you tomorrow","🎵 A little song"],
 ["👩 A grown-up","🧒 A friend","🐾 My pet","🧑‍🏫 A teacher"],
 ["🐦 Birds","🚗 Cars","🗣️ Voices","🌬️ The wind"],
 ["😄 A laugh","🌈 A rainbow","🤗 A hug","🍦 A treat"],
 ["😮‍💨 I took a breath","🤗 Someone helped","💪 I kept trying","🗣️ I told someone"],
 ["🐦 A bird going home","🌼 A closing flower","🌞 The sun","🐝 A bee"],
 ["🌙 The moon","🦗 Crickets","💨 The wind","🤫 My breathing"],
 ["🌙 The moon","⭐ A bright star","☁️ Clouds","🛩️ A plane"],
 ["❓ Why are you shiny?","🐇 Who lives up there?","💤 Are you sleepy?","🌍 Can you see my house?"],
 ["🤗 Someone's hug","🎈 Something fun","🍰 Something tasty","📚 Something I learned"],
 ["🫁 My belly moves","💨 Cool air in","🔥 Warm air out","💓 My heart"],
 ["🏝️ A beach","🚀 Space","🏰 A castle","🌊 Under the sea"],
 ["🤗 I love you","🙏 Thank you","😊 You make me happy","🌙 Sweet dreams"],
 ["🛏️ My bed","🧸 A teddy","🤗 A hug","💡 A night light"]
];
const OPTLINE=["I like that one.","Ooh, good choice!","Me too, I think!","What a lovely thought.","I never thought of that!"];
const IDEAS=[
 I("morning","q","What do you hope to find on our walk today?","What do you want to find today?","What is one small thing you hope for today?"),
 I("morning","t","Listen for three different sounds. Which one is farthest away?","What sounds can you hear?","Which sound do you only notice when you stop and listen?"),
 I("morning","s","What if the first bird you see has a message for you? What might it say?","What if a bird could talk? What would it say?","What would you most like a bird to tell you?"),
 I("morning","t","Look for something that is waking up: a flower, a bug, the light. How can you tell?","Look! What is waking up?","What helps living things wake up and start their day?"),
 I("morning","q","What is one kind thing you could do for someone today?","Who can you be kind to today?","How might a small kind act change someone's day, or yours?"),
 I("morning","s","What if today had a secret surprise hidden in it? Where might it be?","What if today has a surprise?","What small surprises are already hiding in an ordinary day?"),
 I("morning","t","Feel the air on your face. Is it warm, cool, or in between? How does your body feel?","How does the air feel?","How does your body feel right now, from your head to your toes?"),
 I("morning","q","What is one thing you want to get a tiny bit better at today?","What do you want to try today?","What is the smallest first step toward it?"),
 I("afternoon","q","What is the biggest thing you can see from here?","What is the biggest thing you see?","How would it look from far away, or from above?"),
 I("afternoon","t","Look at your shadow. Which way does it point, and why do you think that is?","Where is your shadow?","What do shadows tell us about where the sun is?"),
 I("afternoon","s","What if the path ahead led somewhere you have never been? What would you pack?","What if this path goes somewhere new?","What would you hope to find, and what would you need to be brave?"),
 I("afternoon","t","Find something that has changed since yesterday: a leaf, a puddle, a cloud. What changed it?","What looks different today?","What is something that changes so slowly you hardly ever notice?"),
 I("afternoon","q","What is something you are curious about right now?","What do you wonder about?","How could you find out more about it?"),
 I("afternoon","s","What if every cloud was a story? What story is that one telling?","What shape is that cloud?","What story would you tell about it?"),
 I("afternoon","t","Look for something tiny that is hard to see. What does it do?","Find something very small.","Why might tiny things matter a lot?"),
 I("afternoon","q","What is something you are proud of from this week?","What did you do well this week?","What made it possible?"),
 I("evening","q","What was the best part of your day?","What was the best part of today?","What made it good, and who was part of it?"),
 I("evening","t","The light is turning golden. What colors do you see in the sky?","What colors are in the sky?","Why do you think the sky changes color as the sun goes down?"),
 I("evening","s","What if the fireflies came out to say goodnight? What would they flash?","What if the fireflies say hello?","What would you say back?"),
 I("evening","q","Who helped you today? How could you say thank you?","Who helped you today?","What do you think it felt like for them to help you?"),
 I("evening","t","Notice how the day is slowing down. What is getting quieter?","What is getting quiet?","How does your body feel when things get quiet?"),
 I("evening","s","What if you could keep one moment from today in a jar? Which one?","Which moment would you keep?","What makes that moment worth keeping?"),
 I("evening","q","Was there a moment today that was hard? What helped?","Was anything hard today?","What would you tell a friend who had the same moment?"),
 I("evening","t","Find something that is getting ready to rest: a bird heading home, a flower closing.","Who is going home?","What does everything need in order to rest well?"),
 I("night","q","What is something quiet you can notice right now?","What is quiet right now?","What do you hear when you really listen?"),
 I("night","t","Find the moon or a star. Even if clouds hide it, it is still there. What do you think about that?","Can you find the moon or a star?","Starlight can travel for many years. What does it mean that we see light from long ago?"),
 I("night","s","What if the moon walked with us? What would you ask it?","What if the moon walks with us?","What do you think the moon has seen?"),
 I("night","q","What is one thing you are glad about from today?","What are you glad about?","What do you want to remember tomorrow?"),
 I("night","t","Take three slow breaths and listen to the night. What do you notice?","Take three slow breaths.","Which feeling would you like to let go of tonight?"),
 I("night","s","What if dreams were little adventures? Where would you like to go tonight?","Where would you like to dream?","What makes a dream feel special?"),
 I("night","q","What would you like to say to someone you love before sleep?","Who do you love?","What small thing could you do for them tomorrow?"),
 I("night","t","Notice the dark. It can feel big and cozy at the same time. What helps you feel safe and cozy?","What makes you feel cozy?","Who or what helps you feel safe?")
].map((x,i)=>Object.assign(x,{id:"w"+i,o:(OPT[i]||[]).slice()}));
const REPLY={
 qtold:["Thank you for telling me. I love hearing your thoughts.","Mmm, that is interesting. I will remember it.","I like how you think!"],
 qwrote:["Saved for later. Your thoughts matter.","I will keep that safe for you.","What a thoughtful note."],
 qthink:["Take your time. Good thoughts grow slowly.","Thinking is a wonderful thing to do.","We can keep wondering as we walk."],
 tyes:["Good noticing! The world has so much to see.","You have sharp eyes!","I saw it too. We make a good team."],
 thard:["That is okay. Some things need a slow look. We will try again.","Noticing is a practice. It gets easier."],
 skind:["A kind idea. Kindness makes everything brighter.","I like how your heart works."],
 sbrave:["That sounds brave. Brave can be one small step.","Brave and careful is a good mix."],
 scurious:["Ooh, curiosity! What might we discover?","Curious minds find the best things."]
};
const GREET={morning:"Good morning! Let us walk and wonder.",afternoon:"Lovely afternoon for a walk!",evening:"Golden evening light. Let us wander.",night:"A quiet night walk. Let us go slowly."};
const KEEPW={morning:["av_w_daisy","🌼","Daisy"],afternoon:["av_w_clover","🍀","Clover"],evening:["av_w_postcard","🖼️","Sunset postcard"],night:["av_w_moon","🌙","Little moon"]};
const pickOf=a=>a[Math.floor(Math.random()*a.length)];
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const ymd=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
function todNow(d){const h=(d||new Date()).getHours();return h>=21||h<5?"night":h<11?"morning":h<17?"afternoon":"evening"}
function todPick(){let m="auto";try{m=A().S().settings.walkTod||"auto"}catch(e){}return TODS.some(t=>t[0]===m)?m:todNow()}
const todInfo=t=>TODS.find(x=>x[0]===t)||TODS[1];
const WK=()=>{const d=A().D(),w=d.walk=d.walk||{};w.n=w.n||0;w.days=w.days||{};w.tod=w.tod||{};w.seen=Array.isArray(w.seen)?w.seen:[];return w};
const save=()=>{try{A().save()}catch(e){}};
function registerKeeps(){
  const g=window.GTPet;if(!g||!g.ITEMS||!g.BY)return;
  Object.keys(KEEPW).forEach(t=>{const k=KEEPW[t];if(!g.BY[k[0]]){const it={id:k[0],cat:"toy",e:k[1],n:k[2],p:0,b:2,prize:true};g.ITEMS.push(it);g.BY[it.id]=it}});
}

/* ---------- choosing the ideas for a walk ---------- */
function ideasFor(tod,band,k){
  let pool=IDEAS.filter(x=>x.tod===tod);
  try{
    const ap=window.GTAdvPacks;
    if(ap&&ap.walks)ap.walks(tod,band).filter(w=>w&&w.ai&&w.t&&(band!=="s"||w.t.length<=70)).forEach(w=>pool.push({id:"a"+w.id,tod,k:w.k,t:w.t,s:w.t,f:""}));
  }catch(e){}
  const w=WK(),fresh=pool.filter(x=>w.seen.indexOf(x.id)<0);
  let src=fresh.length>=k?fresh:pool;
  src=shuf(src);
  const out=[];
  while(out.length<k&&src.length){
    const last=out.length?out[out.length-1].k:"",i=src.findIndex(x=>x.k!==last),x=src.splice(i>=0?i:0,1)[0];
    out.push(x);
  }
  return out;
}

/* ---------- the level ---------- */
function makeWalkLevel(band,k,look){
  const n=k+1,zones=[];
  for(let i=0;i<n;i++)zones.push({x:PW.START+i*PW.SPACING,y:230});
  const sx=zones[n-1].x,w=sx+PW.TAIL,bubbles=[];
  for(let x=200;x<sx+160;x+=PW.BUBBLE_EVERY)if(!zones.some(z=>Math.abs(z.x-x)<50))bubbles.push({x,y:196,got:0});
  const mid=i=>Math.round((zones[i].x+zones[i+1].x)/2),secrets=[{x:mid(0),y:230,found:0},{x:mid(n-2),y:230,found:0}];
  return {id:"walk",title:"A walk with your pet",w:w+60,plats:[{x:0,y:230,w}],checks:[],rings:[],bubbles,station:{x:sx,y:230},start:{x:60,y:230},band,gap:64,zones,secrets,look:look||{}};
}

/* ---------- the walk ---------- */
let W=null;
const bridge=()=>window.GTPlatformer&&window.GTPlatformer.bridge;
const speak=t=>{try{if(A().readOn&&A().readOn())A().speak(String(t).replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/gu,""))}catch(e){}};
function start(o){
  o=o||{};
  const b=bridge(),a=A();if(!b||!a||!$("#view"))return false;
  registerKeeps();
  const prof=a.prof(),band=a.band(),tod=o.tod||todPick(),k=PW.IDEAS[band]||PW.IDEAS.p,ideas=ideasFor(tod,band,k);
  if(!ideas.length)return false;
  const regions=["heart","mind","body"],look=b.LOOKS[pickOf(regions)]||{},L=makeWalkLevel(band,k,look),n=k+1;
  const pet=(prof&&prof.avatar)||"🐾";
  W={tod,band,ideas,pet,i:0,n,test:!!o.test,fav:null,done:false,notes:0};
  const q={id:"walk",title:"A walk with your pet",emoji:"🐾",color:"#fbbf24",domain:"mind"},orig=[];
  for(let i=0;i<n;i++)orig.push(i===n-1?()=>homeStep():(i=>()=>ideaStep(i))(i));
  const Q={q,steps:orig.slice()};
  for(let i=1;i<n;i++)Q.steps[i]=(i=>()=>b.arrive(i))(i);
  const rec={zones:ideas.map(x=>({e:KIND[x.k].e,t:KIND[x.k].l})).concat([{e:"🏡",t:"Home"}])};
  const ok=b.open(L,{band,assist:band==="s",quest:{q,id:"walk",Q,H:{clearQ(){}},rec,n,orig},onExit:()=>{cancelAdv();W=null;try{a.go("map")}catch(e){}}});
  if(!ok){W=null;return false}
  setTimeout(()=>decorate(tod),0);
  const sk=$("#pf-skip");if(sk)sk.hidden=true;
  const hint=$("#pf-hint");if(hint)hint.textContent=hint.textContent.replace(/·.*$/,"")+" · glowing spots hold things to wonder about";
  try{b.say(GREET[tod],true)}catch(e){}
  return true;
}
function decorate(tod){
  const st=$("#pf-stage");if(!st||$(".pwk-wash",st))return;
  st.dataset.tod=tod;
  let h='<div class="pwk-wash '+tod+'" aria-hidden="true"></div><div class="pwk-sky '+tod+'" aria-hidden="true">';
  if(tod==="night"){h+='<span class="pwk-moon">🌙</span>';for(let i=0;i<16;i++)h+='<i class="pwk-star" style="left:'+((i*37+11)%96)+'%;top:'+((i*17+5)%34)+'%;animation-delay:'+(i%5)*.4+'s"></i>';for(let i=0;i<9;i++)h+='<i class="pwk-ff" style="left:'+((i*29+8)%92)+'%;top:'+(52+(i*13)%36)+'%;animation-delay:'+(i%4)*.7+'s"></i>'}
  else if(tod==="evening"){h+='<span class="pwk-sun low">🌇</span>';for(let i=0;i<5;i++)h+='<i class="pwk-ff gold" style="left:'+((i*31+14)%88)+'%;top:'+(58+(i*11)%28)+'%;animation-delay:'+(i%3)*.8+'s"></i>'}
  else if(tod==="morning")h+='<span class="pwk-sun rise">🌅</span>';
  else h+='<span class="pwk-sun high">☀️</span>';
  st.insertAdjacentHTML("beforeend",h+"</div>");
}
const bubbleSet=t=>{const e=$("#bub");if(e)e.textContent=t};
const body=h=>{const e=$("#qbody");if(e)e.innerHTML=h};
/* after an answer the walk carries on by itself once the pet has finished speaking (or after a short read time when Read aloud is off) */
let advT=0,advP=0;
const cancelAdv=()=>{clearTimeout(advT);clearInterval(advP);advT=advP=0};
function speakThen(t,cb,gap){
  cancelAdv();
  gap=gap==null?700:gap;
  let said=false;
  try{if(A().readOn&&A().readOn()&&window.speechSynthesis){A().speak(String(t));said=true}}catch(e){}
  const fallback=Math.max(2600,Math.min(6500,String(t).split(/\s+/).length*320))+(gap>1500?gap:0);
  if(!said){advT=setTimeout(cb,fallback);return}
  const t0=Date.now();let started=false;
  advP=setInterval(()=>{
    const sp=window.speechSynthesis.speaking;if(sp)started=true;
    const waited=Date.now()-t0;
    if((started&&!sp)||(!started&&waited>1500)||waited>25000){clearInterval(advP);advP=0;advT=setTimeout(cb,started?gap:fallback)}
  },150);
}
function goOn(i){
  cancelAdv();
  try{
    const S=window.GTPlatformer._state(),qp=$("#pf-qp");
    if(!W||W.done||!S||!S.quest||S.quest.idx!==i||!qp||qp.hidden)return;
    S.quest.Q.steps[i+1]();
  }catch(e){}
}
const next=i=>{const nb=$("#pwk-next");if(nb)nb.onclick=()=>goOn(i)};
function ideaStep(i){
  const it=W.ideas[i],band=W.band,text=band==="s"&&it.s?it.s:it.t,kd=KIND[it.k];
  bubbleSet(W.pet+" "+text);speak(text);
  const opts=(it.o||[]).slice(0,band==="s"?3:6),multi=it.k==="t"&&opts.length>0;
  const generic={q:[["🗣️","I told my pet","qtold"]].concat(band!=="s"?[["✍️","Write it down","qwrite"]]:[]).concat([["🤔","I am still thinking","qthink"]]),
    t:[["👀","I noticed!","tyes"],["🤔","It is hard to see","thard"]],
    s:[["💗","Be kind","skind"],["🦁","Be brave","sbrave"],["🔍","Be curious","scurious"]]}[it.k];
  const side=it.k==="t"?[["🤔","Hard to see","thard"],["🗣️","Tell my pet","qtold"]]:[["🗣️","Tell my pet","qtold"]].concat(band!=="s"?[["✍️","Write my own","qwrite"]]:[]).concat([["🤔","Still thinking","qthink"]]);
  const btn=(c,cls)=>'<button type="button" class="'+cls+' pwk-chip" data-r="'+c[2]+'">'+c[0]+" "+esc(c[1])+"</button>";
  let h='<p class="muted pwk-kind">'+kd.e+" "+esc(kd.l)+(multi?" · tap any you like":"")+"</p>";
  if(opts.length)h+='<div class="pwk-opts'+(band==="s"?" lg":"")+'">'+opts.map((o,j)=>'<button type="button" class="chip pwk-opt" data-j="'+j+'">'+esc(o)+"</button>").join("")+'</div><div class="pwk-side">'+side.map(c=>btn(c,"ghost")).join("")+"</div>";
  else h+='<div class="pwk-chips">'+generic.map(c=>btn(c,"chip")).join("")+"</div>";
  body(h+'<div id="pwk-reply"></div>');
  const mark=()=>{if(W.seenMark!==i){W.seenMark=i;const w=WK();w.seen.push(it.id);if(w.seen.length>PW.SEEN_KEEP)w.seen=w.seen.slice(-PW.SEEN_KEEP);save()}};
  const reply=(r,custom,keep)=>{
    const line=custom||pickOf(REPLY[r]);
    let x='<p class="pwk-pet">'+esc(W.pet+" "+line)+"</p>";
    if(band==="e"&&it.f)x+='<p class="pwk-deeper">🕯️ Go deeper: '+esc(it.f)+"</p>";
    x+='<p class="pwk-go"><span>Walking on in a moment…</span><button class="ghost" id="pwk-next" type="button">Go now ▶</button></p>';
    $("#pwk-reply").innerHTML=x;
    speakThen(line+(band==="e"&&it.f?" "+it.f:""),()=>goOn(i),multi?2600:700);
    if(!keep)$$(".pwk-chip").forEach(b=>b.disabled=true);
    if(!keep&&!multi)$$(".pwk-opt").forEach(b=>b.disabled=true);
    if(!keep&&!multi)$$(".pwk-opts,.pwk-side,.pwk-chips,.pwk-kind").forEach(e=>{e.style.display="none"});
    if(multi){$$(".pwk-side,.pwk-kind").forEach(e=>{e.style.display="none"});$$(".pwk-opts").forEach(e=>e.classList.add("compact"))}
    next(i);mark();
    const nb=$("#pwk-next");if(nb)try{nb.focus({preventScroll:true})}catch(e){}
  };
  $$(".pwk-opt").forEach(b=>b.onclick=()=>{
    if(multi){
      b.classList.toggle("on");
      const sel=$$(".pwk-opt.on").map(x=>x.textContent.trim());
      if(!sel.length){$("#pwk-reply").innerHTML="";return}
      reply("tyes","You noticed "+(sel.length===1?sel[0]:sel.length+" things")+". Good eyes!",true);
      return;
    }
    $$(".pwk-opt").forEach(x=>{x.classList.toggle("on",x===b)});
    reply(it.k==="t"?"tyes":"qtold",b.textContent.trim()+". "+pickOf(OPTLINE));
  });
  $$(".pwk-chip").forEach(b=>b.onclick=()=>{
    const r=b.dataset.r;
    if(r!=="qwrite"){reply(r);return}
    $$(".pwk-chip,.pwk-opt").forEach(x=>x.disabled=true);
    $$(".pwk-opts,.pwk-side,.pwk-chips").forEach(e=>{e.style.display="none"});
    $("#pwk-reply").innerHTML='<label class="sr-only" for="pwk-ta">Your note</label><textarea id="pwk-ta" class="ig-ta" maxlength="'+PW.MAXNOTE+'" rows="3" placeholder="Write a little here."></textarea><label class="ig-share"><input type="checkbox" id="pwk-share"> Share this with my grown-up</label><p class="muted" style="font-size:.85rem">Your journal stays on this device. Only notes you choose to share can be seen by a grown-up.</p><div class="row"><button class="big" id="pwk-save" type="button" disabled>Save to my journal 🌱</button><button class="ghost" id="pwk-skipw" type="button">Skip</button></div>';
    const ta=$("#pwk-ta"),sv=$("#pwk-save");
    ta.oninput=()=>{sv.disabled=ta.value.trim().length<3};
    sv.onclick=()=>{addNote(text,ta.value.trim().slice(0,PW.MAXNOTE),!!$("#pwk-share").checked);W.notes++;reply("qwrote")};
    $("#pwk-skipw").onclick=()=>reply("qthink");
    try{ta.focus({preventScroll:true})}catch(e){}
  });
}
function addNote(q,t,share){
  const d=A().D(),g=d.garden=d.garden||{};g.n=g.n||{};g.seeds=g.seeds||{};if(!Array.isArray(g.notes))g.notes=[];
  g.notes.push({k:"walk|"+Date.now(),l:"walk",q,t,share,at:Date.now()});
  if(g.notes.length>300)g.notes=g.notes.slice(-300);
  save();
}
function homeStep(){
  bubbleSet(W.pet+" We are home! What was your favorite part of our walk?");speak("We are home! What was your favorite part of our walk?");
  const opts=W.ideas.map((x,i)=>[KIND[x.k].e,(W.band==="s"&&x.s?x.s:x.t).replace(/^(.{44}).+$/,"$1…")]).concat([["🌟","All of it"]]);
  body('<div class="pwk-chips">'+opts.map((o,i)=>'<button type="button" class="chip pwk-fav" data-i="'+i+'">'+o[0]+" "+esc(o[1])+"</button>").join("")+'</div><div id="pwk-reply"></div>');
  $$(".pwk-fav").forEach(b=>b.onclick=()=>{
    $$(".pwk-fav").forEach(x=>x.disabled=true);W.fav=+b.dataset.i;
    const line=pickOf(["I loved that part too.","That was a good one. Thank you for walking with me.","Me too. Let us do it again soon."]);
    $("#pwk-reply").innerHTML='<p class="pwk-pet">'+esc(W.pet+" "+line)+'</p><div class="row"><button class="big" id="pwk-finish" type="button">Finish the walk 🌟</button></div>';
    speakThen(line,()=>{if(W&&!W.done)endWalk()},600);$("#pwk-finish").onclick=()=>{cancelAdv();endWalk()};
    try{$("#pwk-finish").focus({preventScroll:true})}catch(e){}
  });
}
function endWalk(){
  if(!W||W.done)return;W.done=true;cancelAdv();
  const a=A(),d=a.D(),w=WK(),S=window.GTPlatformer._state(),Z=S&&S.quest;
  const total=Z?(Z.bub||0)+(Z.sparkles||0):0,day=ymd();
  const av=d.av=d.av||{};av.sparkles=(av.sparkles||0)+total;
  let star=0,keep=null;
  w.n++;w.tod[W.tod]=(w.tod[W.tod]||0)+1;
  if(!w.days[day]&&!W.test){w.days[day]=1;star=PW.STARS_PER_DAY;d.stars=(d.stars||0)+star;try{a.chrome()}catch(e){}}
  const kp=KEEPW[W.tod],g=window.GTPet;
  if(kp&&g&&g.P&&!W.test){registerKeeps();const p=g.P();if(!p.owned[kp[0]]){p.owned[kp[0]]=1;keep=kp}}
  save();try{a.confetti()}catch(e){}
  const gifts=Z?Z.gifts.slice():[];
  bubbleSet(W.pet+" What a lovely walk!");
  body('<div class="pwk-end"><p><b>Walk complete! ✨</b></p><p>✨ '+total+" sparkle"+(total===1?"":"s")+(Z&&Z.found?" · "+Z.found+" secret"+(Z.found===1?"":"s")+" found":"")+"</p>"+(star?"<p>+"+star+" ⭐ for your walk today</p>":"")+(keep?'<div class="tre" style="margin-bottom:8px;text-align:left"><span>'+esc(keep[1])+'</span><div><b>New keepsake: '+esc(keep[2])+'</b><br><small class="muted">Play with it in the Pet House.</small></div></div>':"")+gifts.map(i=>'<div class="tre" style="margin-bottom:8px;text-align:left"><span>'+esc(i.e)+'</span><div><b>Secret gift: '+esc(i.n)+'</b></div></div>').join("")+'</div><div class="row"><button class="big" id="pwk-map" type="button">Back to the map</button></div>');
  speak("Walk complete!");
  $("#pwk-map").onclick=()=>{const b=$("#pf-back");if(b)b.click()};
  const nb=$("#pf-notnow");if(nb)nb.hidden=true;
}

/* ---------- starting a walk from the map and from Grown-ups ---------- */
function placeBtn(b){
  const nav=$("#nav"),h=nav&&getComputedStyle(nav).display!=="none"?nav.offsetHeight:0,dk=$("#mv-dock");
  let bottom=h+14;
  if(dk&&dk.offsetHeight){const r=dk.getBoundingClientRect();if(r.top>0)bottom=Math.max(bottom,Math.round(window.innerHeight-r.top+10))}
  b.style.bottom=bottom+"px";
}
function injectBtn(){
  const v=$("#view");if(!v||!A()||!A().prof||$("#pwk-btn")||$("#pf-root"))return;
  if(!v.querySelector(".island"))return;
  let p=null;try{p=A().prof()}catch(e){}
  if(!p||!p.adv||!bridge())return;
  const t=todInfo(todPick()),b=document.createElement("button");
  b.id="pwk-btn";b.type="button";b.className="pwk-btn";b.innerHTML="<span aria-hidden=\"true\">"+t[1]+"</span> "+esc(t[2])+" walk";
  b.setAttribute("aria-label","Take your pet for a "+t[2].toLowerCase()+" walk");
  placeBtn(b);
  b.onclick=()=>{start()};
  v.appendChild(b);
  setTimeout(()=>placeBtn(b),350);
}
function counts(){let ap=0;try{ap=(window.GTAdvPacks?window.GTAdvPacks.walks("",""):[]).filter(w=>w.ai).length}catch(e){}return {builtin:IDEAS.length,approved:ap}}
function injectGU(){
  const v=$("#view"),gu=v&&v.querySelector(".gu"),pf=gu&&gu.querySelector("#pf-sec");
  if(!gu||!pf||gu.querySelector("#pwk-sec")||!A()||!A().S)return;
  let cur="auto";try{cur=A().S().settings.walkTod||"auto"}catch(e){}
  const c=counts();
  pf.insertAdjacentHTML("afterend",'<h3>🐾 Settings: Pet walk (preview)</h3><div class="card" id="pwk-sec"><p>A calm walk with the pet where things to wonder about (a question, something to notice, a little what-if) wait along the path. What they find follows the time of day. A <b>Walk</b> button shows on the map for explorers who have Adventure style on. Answers are never scored; Sprouts and Explorers can write a short note, which stays private unless the child shares it.</p><label for="pwk-tod">Time of day</label><select id="pwk-tod">'+[["auto","Automatic (the clock)"]].concat(TODS.map(t=>[t[0],t[1]+" "+t[2]])).map(k=>'<option value="'+k[0]+'"'+(k[0]===cur?" selected":"")+">"+esc(k[1])+"</option>").join("")+'</select><div class="row" style="margin-top:10px"><button class="big" id="pwk-try" type="button">▶ Try a walk</button></div><p class="muted" style="margin-top:8px">'+c.builtin+" ideas are built in"+(c.approved?", plus "+c.approved+" approved in the Adventure Workshop":"")+". Approved ideas from the Adventure Workshop are mixed in automatically.</p></div>");
  $("#pwk-tod").onchange=e=>{try{A().S().settings.walkTod=e.target.value;if(A().save)A().save()}catch(err){}};
  $("#pwk-try").onclick=()=>{if(!start({test:true}))try{A().toast("The walk is not available right now.")}catch(e){}};
}
function css(){
  if($("#pwk-css"))return;
  const s=document.createElement("style");s.id="pwk-css";
  s.textContent=
".pwk-btn{position:fixed;left:12px;z-index:30;padding:10px 16px;border-radius:999px;border:3px solid #fff;background:#f59e0b;color:#fff;font-weight:800;font-size:1rem;box-shadow:0 4px 14px rgba(70,50,20,.35);cursor:pointer}.pwk-btn:active{transform:scale(.96)}"+
".pwk-wash{position:absolute;inset:0;pointer-events:none;z-index:2}.pwk-wash.night{background:rgba(25,30,90,.46);mix-blend-mode:multiply}.pwk-wash.evening{background:rgba(255,140,70,.20);mix-blend-mode:multiply}.pwk-wash.morning{background:rgba(255,205,225,.16)}"+
".pwk-sky{position:absolute;inset:0;pointer-events:none;z-index:2;overflow:hidden}.pwk-moon{position:absolute;right:14%;top:8%;font-size:2.4rem;filter:drop-shadow(0 0 12px rgba(255,250,210,.9))}"+
".pwk-sun{position:absolute;font-size:2.6rem}.pwk-sun.low{right:10%;top:18%;filter:drop-shadow(0 0 14px rgba(255,150,60,.9))}.pwk-sun.rise{left:10%;top:16%;filter:drop-shadow(0 0 14px rgba(255,190,120,.9))}.pwk-sun.high{right:12%;top:6%;filter:drop-shadow(0 0 16px rgba(255,230,120,.9))}"+
".pwk-star{position:absolute;width:3px;height:3px;border-radius:50%;background:#fff;box-shadow:0 0 6px #fff;animation:pwTw 3s ease-in-out infinite}"+
".pwk-ff{position:absolute;width:6px;height:6px;border-radius:50%;background:#fff9a8;box-shadow:0 0 10px 3px rgba(255,245,150,.85);animation:pwFf 5s ease-in-out infinite}.pwk-ff.gold{background:#ffd27a;box-shadow:0 0 10px 3px rgba(255,190,90,.8)}"+
"@keyframes pwTw{0%,100%{opacity:.25}50%{opacity:1}}@keyframes pwFf{0%,100%{transform:translate(0,0);opacity:.3}50%{transform:translate(14px,-18px);opacity:1}}"+
"body.reduce .pwk-star,body.reduce .pwk-ff{animation:none;opacity:.8}"+
".pwk-chips{display:flex;flex-direction:column;gap:8px;margin:8px 0}.pwk-chip,.pwk-fav{text-align:left}.pwk-chip:disabled,.pwk-fav:disabled{opacity:.55}.pwk-kind{margin:0}.pwk-pet{background:#fef3c7;border-radius:12px;padding:8px 12px;font-weight:700}.pwk-deeper{background:#ede9fe;border-radius:12px;padding:8px 12px;font-weight:600}.pwk-end p{margin:6px 0}"+
".pwk-opts{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:8px 0}.pwk-opt{min-height:54px;text-align:left;justify-content:flex-start;font-weight:800}.pwk-opt.on{background:#fde68a;border-color:#f59e0b}.pwk-opts.lg{grid-template-columns:1fr}.pwk-opts.lg .pwk-opt{min-height:64px;font-size:1.1rem}.pwk-opt{color:#3b2f55}"+
".pwk-opts.compact .pwk-opt{min-height:44px;padding-top:4px;padding-bottom:4px}.pwk-side{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0 6px}.pwk-side .pwk-chip{flex:1 1 auto;min-height:42px;font-size:.9rem}"+
".pwk-go{margin:6px 0 0;display:flex;align-items:center;justify-content:space-between;gap:8px;color:#6b5a8a;font-weight:700}.pwk-go .ghost{min-height:38px;white-space:nowrap}";
  document.head.appendChild(s);
}
function boot(){
  css();registerKeeps();
  window.addEventListener("resize",()=>{const b=$("#pwk-btn");if(b)placeBtn(b)});
  const v=$("#view");
  if(v){new MutationObserver(()=>{registerKeeps();injectBtn();injectGU()}).observe(v,{childList:true});injectBtn();injectGU()}
}
window.GTPetWalk={start,ideas:IDEAS,PW,todNow,makeWalkLevel,ideasFor};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();
})();
