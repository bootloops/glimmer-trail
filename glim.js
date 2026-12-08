/* Glimmer Trail: Glim companion. A small floating firefly that can help on any screen.
   - Always works with no AI: hints, "pick for me", breathing, check-ins, fun facts, jokes and cheers are built in.
   - If a grown-up connects a local AI (Ollama) and switches on "Glim Chat", children can also chat with Glim.
   - It flutters calmly between free spots at the edges of the screen, never on top of buttons or text, and parks quietly
     in a corner during quests and games. Grown-ups choose Off, Still, Calm or Playful in Grown-ups > Settings.
   Loaded before grownups.js. Uses window.GT_API (S, D, prof, save, go, speak, readOn, esc) when present. */
(function(){
"use strict";
const A=()=>window.GT_API;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const rnd=a=>a[Math.floor(Math.random()*a.length)];
const rr=(a,b)=>a+Math.random()*(b-a);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const reduced=()=>document.body.classList.contains("reduce")||(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches);

const SVG='<svg class="gl-svg" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="78" r="30" fill="#ffe27a" opacity=".55"/><g class="gl-wl"><ellipse cx="38" cy="50" rx="20" ry="11" fill="#cffaf3" stroke="#7de3d6" stroke-width="2" transform="rotate(-28 38 50)"/></g><g class="gl-wr"><ellipse cx="82" cy="50" rx="20" ry="11" fill="#cffaf3" stroke="#7de3d6" stroke-width="2" transform="rotate(28 82 50)"/></g><ellipse cx="60" cy="56" rx="17" ry="20" fill="#5b4a7a"/><ellipse cx="60" cy="82" rx="14" ry="16" fill="#ffd54a"/><circle cx="53" cy="52" r="5" fill="#fff"/><circle cx="67" cy="52" r="5" fill="#fff"/><circle cx="54" cy="53" r="2.4" fill="#3b2f55"/><circle cx="68" cy="53" r="2.4" fill="#3b2f55"/><path d="M53 63 Q60 70 67 63" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M52 38 Q46 28 40 30 M68 38 Q74 28 80 30" stroke="#5b4a7a" stroke-width="3" fill="none" stroke-linecap="round"/></svg>';

/* ---------- built-in words (no AI needed) ---------- */
const FACTS=["Fireflies make their own light. It is called bioluminescence.","An octopus has three hearts.","Butterflies taste with their feet.","Bees do a wiggle dance to tell friends where the flowers are.","Hummingbirds can fly backwards.","A giraffe has seven neck bones, the same number as you.","Sea otters hold hands while they sleep so they don't float apart.","Honey can stay good for a very, very long time.","A group of flamingos is called a flamboyance.","Dolphins rest one half of their brain at a time when they sleep.","Starfish do not have a brain.","Your heart is about the size of your fist.","On the Moon there is no wind, so footprints can last a very long time.","Young sunflowers turn their faces to follow the sun.","Venus spins so slowly that one day there is longer than its whole year.","When you practice something, your brain grows new connections. Mistakes help it grow!"];
const JOKES=["What is a firefly's favorite game? Glow and seek!","Why did the cookie go to the doctor? It felt crumby!","What do you call a sleeping dinosaur? A dino-snore!","Why did the banana go to the doctor? It wasn't peeling well!","What do you call a bear with no teeth? A gummy bear!","What did the ocean say to the beach? Nothing, it just waved!","Why was the math book sad? It had too many problems!","What kind of key opens a banana? A mon-key!"];
const CHEERS=["You are doing great. I believe in you!","Every try makes your brain stronger. Keep going!","I love how kind and curious you are.","Small steps still count. Look how far you have come!","Mistakes are how we learn. You've got this!","You make the whole trail glow. ✨","Take your time. There is no rush.","I'm proud of you for trying."];
const WONDERS=["I wonder why the stars twinkle. What do you wonder about?","I wonder how birds know where to fly. What is your big question today?","I wonder what plants dream about. What do you wonder?","I wonder why rainbows are curved. Ask a grown-up what they think!"];
const HINTS=["Take your time. Look carefully at everything on the screen.","Try one thing. If it's not right, that's okay. Mistakes help your brain grow!","Read it once more, slowly. I'll wait right here.","Break it into small steps. What is the very first one?","Look for a pattern or a clue. What do you notice?"];
const TIPS={map:["Tap an island to play!","Try Today's Trail for a bonus!","Need an idea? Tap me!"],pet:["Your buddy loves you!","Try the Menu for new things."],play:["Pick a game. Have fun!"],other:["I'm here if you need me!"]};
const FEEL={happy:["I love that! Happy feelings are fun to share. 🌟",[]],okay:["Okay is okay. Want to try something gentle together?",["pick","breathe"]],sad:["I'm sorry you feel sad. It's okay to feel sad. A slow breath can help, and so can a hug from a grown-up.",["breathe"]],mad:["Big mad feelings are real. Let's take three slow, calm breaths together.",["breathe"]],sleepy:["Sleepy? Maybe a drink of water and a little rest would feel nice.",["breathe"]],worried:["Worries can feel big. You can always tell a grown-up you trust. Want to breathe together?",["breathe"]]};
const BLOCK=/\b(kill|killed|killing|death|die|dying|dead|blood|gun|guns|weapon|weapons|sex|sexy|naked|nude|porn|drug|drugs|alcohol|beer|wine|vodka|cigarette|bomb|shoot|murder|hate|stupid|dumb|suicide|knife|punch)\b|scary monster|hurt yourself/i;
const DISTRESS=/\b(hurts? me|hits? me|touch(es|ed)? me|abus\w*|want to die|kill myself|hate myself|nobody loves me|no one loves me|run away|scared of (him|her|them|my))\b/i;
const PII=/(\d{5,}|@|https?:|www\.|\b(my (real |full )?name is|i live (at|on|in)|my address|phone number|password|my school is)\b)/i;
const URLISH=/https?:|www\.|\.com\b|\.org\b/i;

/* ---------- settings ---------- */
function S(){try{return A()&&A().S&&A().S()}catch(e){return null}}
function cfg(){const s=S(),g=(s&&s.settings&&s.settings.glim)||{};return{mode:["off","still","calm","play"].includes(g.mode)?g.mode:"calm",chat:g.chat===true}}
function setCfg(k,v){const s=S();if(!s)return;s.settings=s.settings||{};s.settings.glim=Object.assign({mode:"calm",chat:false},s.settings.glim,{[k]:v});try{A().save()}catch(e){}window.dispatchEvent(new Event("glim:settings"))}
function aiCfg(){const s=S(),ai=(s&&s.settings&&s.settings.ai)||{};return{url:String(ai.url||"http://localhost:11434").replace(/\/+$/,""),model:ai.model||""}}
const prof=()=>{try{return A().prof()}catch(e){return null}};
const esc=t=>{try{return A().esc(t)}catch(e){return String(t).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}};

/* ---------- where am I? ---------- */
function ctxMode(){
  const v=$("#view");if(!v||!prof())return"hide";
  if(v.querySelector(".gu,#nm,.avatars"))return"hide";
  if(v.querySelector(".qwrap,.qbar,#gbox,canvas"))return"focus";
  return"free";
}
function kind(){
  const v=$("#view");if(!v)return"other";
  if(v.querySelector(".qwrap"))return"quest";
  if(document.body.classList.contains("view-map"))return"map";
  if(v.querySelector(".ph-wrap"))return"pet";
  if(v.querySelector(".qbar,#gbox,canvas"))return"game";
  if(v.querySelector(".tiles"))return"play";
  return"other";
}
const SCREEN={quest:"a learning quest",map:"the world map",pet:"the Pet House",game:"a game",play:"the Play area",other:"the app"};
const modalOpen=()=>!!$("#overlay .modal");

/* ---------- finding a free spot ---------- */
const INTERACT="button,a,input,select,textarea,label,summary,canvas,[role=button],[role=tab],.island,.dslot";
const AVOID="#nav,#top,.mv-dock,.mv-pop,.ph-dock,.ph-bar,.ph-meters-row,.qbar,.modal,#toast,.confetti,#glim-panel,#glim-say";
const hasText=e=>[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim());
function blocked(x,y,s){
  for(const [fx,fy] of [[.5,.5],[.15,.15],[.85,.15],[.15,.85],[.85,.85]]){
    const list=document.elementsFromPoint(x+s*fx,y+s*fy);
    const top=list.find(e=>!e.closest("#glim-fly,#glim-say"));
    if(!top||top===document.documentElement||top===document.body)continue;
    if(top.closest(INTERACT)||top.closest(AVOID)||hasText(top))return true;
    if(top.matches("img,svg,video")){const r=top.getBoundingClientRect();if(r.width<300&&r.height<300)return true}
  }
  return false;
}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function findSpot(s,minDist,band){
  const W=innerWidth,H=innerHeight,step=Math.max(56,s+8),c=[];
  for(let x=6;x<=W-s-6;x+=step)for(let y=6;y<=H-s-6;y+=step){if(band&&!(x<band||x>W-s-band))continue;c.push([x,y])}
  for(const [x,y] of shuffle(c)){if(minDist&&Math.hypot(x-pos.x,y-pos.y)<minDist)continue;if(!blocked(x,y,s))return{x,y}}
  return null;
}
function cornerSpot(s){
  const W=innerWidth,H=innerHeight,m=8;
  for(const [x,y] of [[W-s-m,H-s-m],[W-s-m,m],[m,H-s-m],[m,m],[W-s-m,Math.round(H/2)],[m,Math.round(H/2)]])if(!blocked(x,y,s))return{x,y};
  return null;
}

/* ---------- the floating firefly ---------- */
let fly,say,panel,pos={x:-80,y:120},placed=false,size=52,wanderT=0,lastTouch=0,lastSay=0,flying=false,token=0,upT=0;
function build(){
  if(fly)return;
  fly=document.createElement("button");fly.id="glim-fly";fly.type="button";fly.className="gl-hide";
  fly.setAttribute("aria-label","Glim the firefly. Tap for help.");fly.innerHTML='<span class="gl-in">'+SVG+"</span>";
  say=document.createElement("div");say.id="glim-say";say.setAttribute("role","status");say.hidden=true;
  panel=document.createElement("div");panel.id="glim-panel";panel.hidden=true;panel.setAttribute("role","dialog");panel.setAttribute("aria-label","Glim the firefly");
  panel.innerHTML='<div class="gl-head"><span class="gl-ava">'+SVG+'</span><b>Glim</b><button type="button" class="gl-x" aria-label="Close">✕</button></div><div class="gl-msgs" id="gl-msgs" aria-live="polite"></div><div class="gl-chips" id="gl-chips"></div><form class="gl-form" id="gl-form" hidden><input id="gl-in" type="text" maxlength="140" autocomplete="off" placeholder="Ask Glim something…" aria-label="Message for Glim"><button type="submit" class="big gl-send" aria-label="Send">➤</button></form>';
  document.body.append(fly,say,panel);
  fly.style.transform="translate("+pos.x+"px,"+pos.y+"px)";
  fly.onclick=()=>panelOpen()?closePanel():openPanel();
  $(".gl-x",panel).onclick=()=>closePanel();
  $("#gl-form",panel).onsubmit=e=>{e.preventDefault();const i=$("#gl-in",panel),t=i.value;i.value="";send(t)};
  document.addEventListener("pointerdown",e=>{lastTouch=Date.now();if(panelOpen()&&!e.target.closest("#glim-panel,#glim-fly"))closePanel()},true);
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&panelOpen())closePanel()});
}
function moveTo(sp,ms){
  const dx=sp.x-pos.x;
  if(Math.abs(dx)>20)fly.classList.toggle("flip",dx<0);
  fly.style.setProperty("--gt",(ms||2400)+"ms");
  fly.style.transform="translate("+Math.round(sp.x)+"px,"+Math.round(sp.y)+"px)";
  pos={x:sp.x,y:sp.y};placed=true;
  if(!say.hidden)placeSay();
}
function placeSay(){
  const w=Math.min(230,innerWidth-16),x=Math.max(8,Math.min(innerWidth-w-8,pos.x+size/2-w/2));
  say.style.width="auto";say.style.maxWidth=w+"px";say.style.left=x+"px";
  const h=say.offsetHeight||40,above=pos.y>h+14;
  say.style.top=(above?pos.y-h-8:pos.y+size+8)+"px";
}
let sayT=0;
function speak(text,ms){
  if(!say||fly.classList.contains("gl-hide")||panelOpen())return;
  say.textContent=text;say.hidden=false;say.classList.remove("show");placeSay();void say.offsetWidth;say.classList.add("show");
  lastSay=Date.now();clearTimeout(sayT);sayT=setTimeout(()=>{say.classList.remove("show");setTimeout(()=>{say.hidden=true},300)},ms||4500);
}
function update(){
  if(!fly)return;
  const c=cfg(),m=ctxMode(),on=c.mode!=="off"&&m!=="hide"&&!modalOpen()&&!document.hidden;
  document.body.classList.toggle("gl-on",c.mode!=="off");
  fly.classList.toggle("gl-hide",!on);
  if(!on){closePanel();clearTimeout(wanderT);return}
  size=m==="focus"?38:52;fly.style.setProperty("--gs",size+"px");fly.classList.toggle("focus",m==="focus");
  const first=!placed;
  if(first){pos={x:innerWidth+10,y:Math.round(innerHeight*.3)};fly.style.setProperty("--gt","0ms");fly.style.transform="translate("+pos.x+"px,"+pos.y+"px)";void fly.offsetWidth}
  if(first||blocked(pos.x,pos.y,size)){
    const sp=m==="focus"?cornerSpot(size):findSpot(size,0,c.mode==="play"?0:Math.round(size*2.2))||findSpot(size,0,0);
    if(sp)moveTo(sp,first?2600:1400);else fly.classList.add("gl-hide");
  }
  schedule();
}
function queue(){clearTimeout(upT);upT=setTimeout(update,140)}
function schedule(){
  clearTimeout(wanderT);
  const c=cfg();if(c.mode==="off"||c.mode==="still"||reduced()||ctxMode()!=="free"||document.body.classList.contains("gd-sleep")||document.body.classList.contains("gd-on"))return;
  const r=c.mode==="play"?[8000,15000]:[26000,48000];
  wanderT=setTimeout(async()=>{
    if(!panelOpen()&&!document.hidden&&!modalOpen()&&!document.body.classList.contains("gd-sleep")&&!document.body.classList.contains("gd-on")&&Date.now()-lastTouch>3000)await flit(c.mode==="play"?2+Math.floor(Math.random()*3):1+Math.floor(Math.random()*2));
    schedule();
  },rr(r[0],r[1]));
}
async function flit(n){
  if(flying||!fly||fly.classList.contains("gl-hide"))return;
  const c=cfg(),my=++token;flying=true;fly.classList.add("flying");
  try{
    for(let i=0;i<n;i++){
      if(my!==token||ctxMode()!=="free"||modalOpen()||panelOpen())break;
      const sp=findSpot(size,150,c.mode==="play"?0:Math.round(size*2.2));if(!sp)break;
      const ms=Math.round(rr(1500,2400));moveTo(sp,ms);await sleep(ms+250);
    }
  }finally{flying=false;fly.classList.remove("flying")}
  const k=kind(),chance=cfg().mode==="play"?.45:.18;
  if(Math.random()<chance&&Date.now()-lastSay>90000&&TIPS[k])speak(rnd(TIPS[k]),4200);
}
function hop(){if(!fly)return;fly.classList.remove("hop");void fly.offsetWidth;fly.classList.add("hop");setTimeout(()=>fly.classList.remove("hop"),900)}

/* ---------- the help panel ---------- */
let chat=[],onlineAt=0,online=false,busy=false,lastAsk=0,greeted="";
const panelOpen=()=>!!panel&&!panel.hidden;
function addMsg(who,text){
  const m=$("#gl-msgs",panel),d=document.createElement("div");d.className="gl-m "+(who==="me"?"gl-mine":"gl-bot");d.textContent=text;m.appendChild(d);m.scrollTop=m.scrollHeight;
  if(who==="glim"){try{if(A().readOn&&A().readOn())A().speak(text)}catch(e){}}
  return d;
}
function setChips(list){
  const box=$("#gl-chips",panel);box.innerHTML="";
  list.forEach(([label,fn])=>{const b=document.createElement("button");b.type="button";b.className="chip";b.textContent=label;b.onclick=()=>fn();box.appendChild(b)});
}
function greeting(){
  const k=kind(),h=new Date().getHours(),tod=h<12?"Good morning":h<18?"Hello":"Good evening";
  if(k==="map"){const b=$(".glimrow .bubble");const t=b?b.textContent.replace(/\s+/g," ").trim():"";if(t)return t}
  if(k==="quest")return"You're doing great. Take your time. I'm right here if you need a hint.";
  if(k==="pet")return"Your buddy is happy to see you! What shall we do?";
  if(k==="game")return"Have fun! Need a hint or a little break?";
  return tod+"! What would you like to do?";
}
async function refreshOnline(){
  const c=cfg(),ai=aiCfg();
  if(!c.chat||!ai.model){online=false;return false}
  if(Date.now()-onlineAt<45000)return online;
  onlineAt=Date.now();
  try{const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),2500);const r=await fetch(ai.url+"/api/tags",{signal:ctl.signal});clearTimeout(t);online=r.ok}catch(e){online=false}
  return online;
}
async function openPanel(){
  if(!panel||fly.classList.contains("gl-hide"))return;
  clearTimeout(sayT);say.hidden=true;
  panel.hidden=false;fly.classList.add("open");hop();
  const key=kind();
  if(greeted!==key){greeted=key;addMsg("glim",greeting())}
  buildChips();
  const ok=await refreshOnline();
  $("#gl-form",panel).hidden=!ok;buildChips();
  if(ok)setTimeout(()=>{const i=$("#gl-in",panel);if(i&&panelOpen())i.focus()},60);
  else setTimeout(()=>{const x=$(".gl-x",panel);if(x&&panelOpen())x.focus()},60);
}
function closePanel(){if(!panel||panel.hidden)return;panel.hidden=true;if(fly)fly.classList.remove("open")}
function buildChips(){
  const k=kind(),c=[],ok=online&&cfg().chat;
  if(ok){c.push(["💬 Tell me something amazing",()=>send("Tell me something amazing about animals or nature.")]);if(k==="quest"||k==="game")c.push(["💡 Hint",hint]);else c.push(["📖 Tell me a short story",()=>send("Tell me a very short, gentle story.")])}
  if(k==="map"){c.push(["🌟 Pick for me",pickForMe],["🎒 Today's Trail",openTrail],["🐾 My pet",()=>nav("Pet House")])}
  if(k==="quest"||k==="game"){if(!ok)c.push(["💡 Hint",hint]);c.push(["🔊 Read it to me",readScreen]);if(k==="quest")c.push(["🗺️ Back to map",backToMap])}
  if(k==="pet")c.push(["🍎 Feed",()=>petAct("feed")],["🎾 Play",()=>petAct("play")],["🫧 Wash",()=>petAct("wash")],["🌙 Nap",()=>petAct("nap")]);
  if(k==="play"||k==="other")c.push(["🌟 Pick a quest",pickForMe]);
  c.push(["😮‍💨 Breathe with me",breathe],["🙂 How I feel",checkin],["💡 Fun fact",()=>bank(FACTS,"f")],["😄 Joke",()=>bank(JOKES,"j")],["🎉 Cheer me on",cheer]);
  setChips(c.slice(0,9));
}
const used={};
function bank(list,key){used[key]=used[key]||[];let pool=list.filter((_,i)=>!used[key].includes(i));if(!pool.length){used[key]=[];pool=list}const t=rnd(pool);used[key].push(list.indexOf(t));addMsg("glim",t);hop()}
function cheer(){addMsg("glim",rnd(CHEERS));hop();sparkle()}
function sparkle(){if(!fly||reduced())return;const s=document.createElement("span");s.className="gl-spark";s.textContent=rnd(["✨","⭐","💛"]);fly.appendChild(s);setTimeout(()=>s.remove(),1300)}
function checkin(){
  addMsg("glim","How are you feeling right now?");
  const L=[["😊 Happy","happy"],["😐 Okay","okay"],["😢 Sad","sad"],["😠 Mad","mad"],["😴 Sleepy","sleepy"],["😟 Worried","worried"]];
  setChips(L.map(([lab,k])=>[lab,()=>{addMsg("me",lab.slice(2).trim());const [t,more]=FEEL[k];addMsg("glim",t);sparkle();
    const c=[];if(more.includes("breathe"))c.push(["😮‍💨 Breathe with me",breathe]);if(more.includes("pick"))c.push(["🌟 Pick for me",pickForMe]);c.push(["Something else",buildChips]);setChips(c)}]));
}
function nav(label){
  const b=$$("#nav .nbtn").find(x=>x.textContent.toLowerCase().includes(label.toLowerCase()));
  closePanel();if(b){b.click();return true}return false;
}
function breathe(){closePanel();try{A().go("play","bubble")}catch(e){nav("Play")}}
function backToMap(){const b=$("#qback");closePanel();if(b)b.click();else nav("Map")}
function openTrail(){closePanel();const b=$(".mv-trailbtn");if(b)b.click();else{const d=$(".dailyc");if(d)d.scrollIntoView({block:"center",behavior:reduced()?"auto":"smooth"})}}
function petAct(a){const b=$('#ph-dock [data-act="'+a+'"]');closePanel();if(b&&!b.disabled)b.click()}
function pickForMe(){
  if(kind()!=="map"){if(nav("Map"))setTimeout(pickForMe,1100);return}
  let isl=($(".island .suggest")||{}).closest?$(".island .suggest").closest(".island"):null;
  if(!isl){const open=$$(".island:not(.done)");isl=open.length?rnd(open):rnd($$(".island"))}
  closePanel();if(!isl){speak("Tap any island you like!",4500);return}
  const t=(($(".lbl",isl)||{}).textContent||"this one").trim();
  try{isl.scrollIntoView({block:"center",inline:"center",behavior:reduced()?"auto":"smooth"})}catch(e){}
  isl.classList.add("gl-glow");setTimeout(()=>isl.classList.remove("gl-glow"),7000);
  setTimeout(()=>speak("How about “"+t+"”? I made it glow for you!",5500),400);
}
function screenText(){
  const parts=[];const b=$("#bub");if(b)parts.push(b.textContent);const q=$("#qbody");if(q)parts.push(q.innerText||q.textContent);
  return parts.join(" ").replace(/\s+/g," ").trim().slice(0,300);
}
function readScreen(){const t=screenText();closePanel();if(t){try{A().speak(t)}catch(e){}}else speak("I don't see anything to read here.",3500)}
function hint(){
  if(online&&cfg().chat){send("Can I have a small hint for what's on my screen? Please don't tell me the answer.",true);return}
  const h=$("#hint");if(h){closePanel();h.click();return}
  addMsg("glim",rnd(HINTS));hop();
}

/* ---------- chat (only when a grown-up turned it on and the local AI is reachable) ---------- */
function sys(){
  const p=prof()||{},b=window.GT&&window.GT.BANDS&&window.GT.BANDS[p.band],ages=b?b.ages:"5 to 8",d=(A().D&&A().D())||{};
  const lit=Object.keys(d.done||{}).length,total=(window.GT&&window.GT.QUESTS&&window.GT.QUESTS.length)||15,txt=screenText();
  return "You are Glim, a friendly firefly guide inside Glimmer Trail, a gentle learning game for children. You are talking with a child aged "+ages+". "
   +"Reply in 1 to 3 short, simple sentences (under 45 words) at that reading level. Be warm, playful and encouraging, and use at most one emoji. "
   +"Never ask for or repeat personal details such as real names, addresses, schools, phone numbers or passwords. "
   +"Never talk about violence, scary, romantic, adult or unsafe things; gently steer to something fun and kind instead. "
   +"If the child seems sad, hurt, scared or unsafe, be kind and tell them to talk to a grown-up they trust right away. "
   +"Do not give medical advice. Do not claim to be a person. Do not include links. "
   +"If asked for an answer to a puzzle or quest, give a hint or ask a guiding question instead of the answer. Praise effort, not speed. "
   +"The child is currently on "+SCREEN[kind()]+". They have lit "+lit+" of "+total+" lanterns and have "+((d.stars)||0)+" stars. "+(txt?"What is on their screen: "+txt:"");
}
function cleanReply(t){
  t=String(t||"").replace(/<think>[\s\S]*?<\/think>/gi,"").replace(/[*_#`>]+/g,"").replace(/\s+/g," ").trim();
  if(t.length>300){const cut=t.slice(0,300),i=Math.max(cut.lastIndexOf(". "),cut.lastIndexOf("! "),cut.lastIndexOf("? "));t=i>60?cut.slice(0,i+1):cut.replace(/\s+\S*$/,"")+"…"}
  return t;
}
function logChat(q,a,flag){
  const s=S();if(!s)return;
  s.glimLog=Array.isArray(s.glimLog)?s.glimLog:[];
  const p=prof()||{};s.glimLog.push({d:new Date().toISOString(),av:p.avatar||"",q:String(q).slice(0,140),a:String(a).slice(0,320),f:flag?1:0});
  while(s.glimLog.length>30)s.glimLog.shift();
  try{A().save()}catch(e){}
}
async function aiReply(text){
  const ai=aiCfg(),ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),30000);
  try{
    const msgs=[{role:"system",content:sys()},...chat.slice(-6),{role:"user",content:text}];
    const r=await fetch(ai.url+"/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},signal:ctl.signal,body:JSON.stringify({model:ai.model,stream:false,messages:msgs,options:{temperature:.6,num_predict:120}})});
    if(!r.ok)throw new Error("HTTP "+r.status);
    const j=await r.json(),out=cleanReply(j&&j.message&&j.message.content);
    if(!out||BLOCK.test(out)||URLISH.test(out))throw new Error("unsafe");
    return out;
  }finally{clearTimeout(t)}
}
async function send(raw,silent){
  const text=String(raw||"").replace(/[<>]/g,"").replace(/\s+/g," ").trim().slice(0,140);
  if(!text||busy||Date.now()-lastAsk<1200)return;
  lastAsk=Date.now();
  if(!silent)addMsg("me",text);
  if(DISTRESS.test(text)){const a="I'm so glad you told me. Please tell a grown-up you trust right now. They want to help you. 💛";addMsg("glim",a);logChat(text,a,true);return}
  if(PII.test(text)||BLOCK.test(text)){const pii=PII.test(text),a="Let's keep that private. Let's talk about something fun instead, like animals, stars, or a story!";addMsg("glim",a);logChat(pii?"(private details, not sent)":text,a,!pii);return}
  busy=true;const form=$("#gl-form",panel);form.classList.add("busy");
  const typing=addMsg("glim","…");typing.classList.add("typing");
  let a,fell=false,flag=false;
  try{a=await aiReply(text);chat.push({role:"user",content:text},{role:"assistant",content:a})}
  catch(e){fell=true;flag=!!(e&&e.message==="unsafe");a=e&&e.message==="unsafe"?"Hmm, let's try a different idea! Want a fun fact instead?":"My thinking cap needs a rest. I can still help with hints, fun facts and more!";online=e&&e.message==="unsafe"?online:false;if(!online)onlineAt=Date.now()}
  typing.remove();busy=false;form.classList.remove("busy");
  addMsg("glim",a);logChat(text,a,flag);hop();
  if(!online){$("#gl-form",panel).hidden=true}
  buildChips();
}

/* ---------- Grown-ups: settings card ---------- */
const MODES=[["off","Off (no floating Glim)"],["still","Still (rests in a corner)"],["calm","Calm (gentle flutters)"],["play","Playful (more flutters)"]];
function cardHTML(){
  const c=cfg(),ai=aiCfg(),s=S(),log=(s&&Array.isArray(s.glimLog)?s.glimLog:[]).slice(-10).reverse();
  const status=ai.model?"Local AI: "+esc(ai.model)+" (connect and test it in Grown-ups, Create, Local AI).":"No local AI is connected yet. Glim still works with built-in hints, check-ins, fun facts and breathing.";
  return '<div class="card" id="gl-sec"><div class="switch"><span>Floating Glim</span><select id="gl-mode" aria-label="Floating Glim">'+MODES.map(([k,l])=>'<option value="'+k+'"'+(c.mode===k?" selected":"")+">"+l+"</option>").join("")+'</select></div>'
   +'<div class="switch"><span>Let children chat with Glim</span><button type="button" id="gl-chat" class="'+(c.chat?"on":"")+'" aria-pressed="'+c.chat+'">'+(c.chat?"On":"Off")+"</button></div>"
   +'<p class="muted" id="gl-ai">'+status+'</p><p class="muted">Chat is off unless you switch it on, and it needs your own local AI (Ollama). When it is on, what a child types and a few words about their current screen go only to your Ollama. The nickname is never sent. Replies are checked, and anything unsafe is swapped for a gentle built-in answer. Private details and worrying messages are not sent to the AI at all. Idea Workshop ideas are still always reviewed by you.</p>'
   +'<details class="gl-log"><summary>Recent chats ('+(s&&s.glimLog?s.glimLog.length:0)+')</summary>'+(log.length?log.map(x=>'<div class="item">'+(x.f?"⚠️ ":"")+esc(x.av||"")+" <b>"+esc(x.q)+"</b><br>Glim: "+esc(x.a)+'<br><small class="muted">'+esc(String(x.d).slice(0,16).replace("T"," "))+"</small></div>").join("")+'<button type="button" class="ghost danger" id="gl-clear" style="margin-top:8px">Clear chats</button>':'<p class="muted">No chats yet.</p>')+"</details></div>";
}
function bindCard(root){
  const m=$("#gl-mode",root),c=$("#gl-chat",root),x=$("#gl-clear",root);
  if(m)m.onchange=()=>{setCfg("mode",m.value);queue()};
  if(c)c.onclick=()=>{const on=!cfg().chat;setCfg("chat",on);c.className=on?"on":"";c.textContent=on?"On":"Off";c.setAttribute("aria-pressed",String(on));onlineAt=0;online=false};
  if(x)x.onclick=()=>{const s=S();if(s){s.glimLog=[];try{A().save()}catch(e){}}const d=$("#gl-sec");if(d){d.outerHTML=cardHTML();bindCard($("#gl-sec"))}};
}
function injectGrown(){
  const v=$("#view"),gu=v&&v.querySelector(".gu");if(!gu||gu.querySelector("#gl-sec")||!S())return;
  const html='<h3>🧚 Settings: Glim companion</h3>'+cardHTML();
  if(gu.dataset.tabs){
    const sp=gu.querySelector('.gu-panel[data-p="settings"]');if(!sp)return;
    sp.insertAdjacentHTML("beforeend",'<details class="gu-sec"><summary><h3>🧚 Settings: Glim companion</h3></summary><div class="gu-body">'+cardHTML()+"</div></details>");
  }else{
    const hs=$$("h3",gu),anchor=hs.find(h=>/^\W*Settings$/i.test(h.textContent.trim()))||hs.find(h=>/Your data/i.test(h.textContent));
    if(!anchor)return;anchor.insertAdjacentHTML("beforebegin",html);
  }
  bindCard($("#gl-sec"));
}

/* ---------- start ---------- */
function start(){
  const v=$("#view");if(!v)return;
  build();
  const obs=()=>{injectGrown();queue()};
  new MutationObserver(obs).observe(v,{childList:true});
  const ov=$("#overlay");if(ov)new MutationObserver(queue).observe(ov,{childList:true});
  new MutationObserver(queue).observe(document.body,{attributes:true,attributeFilter:["class"]});
  new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes)if(n.classList&&n.classList.contains("confetti")){hop();sparkle();if(ctxMode()==="free"&&cfg().mode!=="still"&&Date.now()-lastSay>6000)speak(rnd(["Hooray!","You did it! 🌟","Wow, great job!"]),3200);return}}).observe(document.body,{childList:true});
  window.addEventListener("resize",queue);window.addEventListener("glim:settings",queue);
  document.addEventListener("visibilitychange",queue);
  let st=0;document.addEventListener("scroll",()=>{clearTimeout(st);st=setTimeout(update,650)},true);
  let nudges=0,lastIn=Date.now(),vk=0;
  ["pointerdown","keydown"].forEach(ev=>document.addEventListener(ev,()=>{lastIn=Date.now()},true));
  new MutationObserver(()=>{nudges=0;lastIn=Date.now();vk++}).observe(v,{childList:true});
  setInterval(()=>{
    if(!fly||fly.classList.contains("gl-hide")||panelOpen()||ctxMode()!=="focus"||cfg().mode==="off"||nudges>=2)return;
    if(Date.now()-lastIn>55000){nudges++;lastIn=Date.now();fly.classList.add("nudge");setTimeout(()=>fly.classList.remove("nudge"),5000);if(cfg().mode!=="still")speak("Need a hint? Tap me.",5000)}
  },5000);
  injectGrown();update();
}
window.GTGlim={open:openPanel,close:closePanel,speak,update,findSpot,blocked,cfg};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
