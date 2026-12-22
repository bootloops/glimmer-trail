/* Glimmer Trail — app logic. No accounts, no tracking. Data stays in this browser (localStorage). */
(function(){
"use strict";
const KEY="glimmerTrail.v1";
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=a=>a[Math.floor(Math.random()*a.length)];
const words=t=>t.trim().split(/\s+/).filter(Boolean).length;
const today=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const QUEST=id=>GT.QUESTS.find(q=>q.id===id);
/* what a child reads about a lesson: the short line for their age (GT.KID in kidtext.js), else the grown-up wording */
const kidSkill=q=>{try{const k=GT.KID&&GT.KID[q.id];return k?(k[band()]||k.p):q.skill}catch(e){return q.skill}};
const TOTAL=GT.QUESTS.length;

/* ---------- state ---------- */
function blank(){return {v:2,profiles:[],current:null,settings:{read:null,sound:false,text:1,reduce:false,breakMin:20,ai:{url:"http://localhost:11434",model:""}},data:{},packs:{chains:[],scenarios:[],wonders:[],moves:[]}}}
function load(){try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&Array.isArray(s.profiles)){const b=blank();const o=Object.assign(b,s,{settings:Object.assign(b.settings,s.settings||{}),data:s.data||{},packs:Object.assign(b.packs,s.packs||{})});o.settings.ai=Object.assign(b.settings.ai,(s.settings||{}).ai||{});return o}}catch(e){}return blank()}
let S=load();
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){toast("Storage is full. Ask a grown-up to export and reset.")}}
const prof=()=>S.profiles.find(p=>p.id===S.current);
function D(){const id=S.current;if(!S.data[id])S.data[id]={};const d=S.data[id];
  const def={stars:0,visits:[],done:{},wonders:[],feelings:[],teachings:[],brave:0,breaths:0,doodles:[],treasures:[],festival:false,skill:{},toolbox:[],gratitude:[],kind:{count:0,mission:null},bodyfeel:[],daily:null,regions:[]};
  for(const k in def)if(d[k]===undefined)d[k]=def[k];return d}
const band=()=>prof()?prof().band:"p";
const T=o=>{try{const g=window.GTGlimVoice;if(g&&typeof g.tier==="function"&&g.tier()==="i"&&o.i)return o.i}catch(e){}return o[band()]||o.p};
const readOn=()=>S.settings.read===null?band()==="s":S.settings.read;
const packs=()=>S.packs;

/* ---------- adaptive levels (private, on-device) ---------- */
const ADAPT=["tryagain","nameit","memory","focus","sortit","stretch","moves","beat"];
const SK=id=>{const d=D();return d.skill[id]||(d.skill[id]={lvl:1,plays:0,hi:0,lo:0})};
const lvl=id=>SK(id).lvl;
function record(id,perf){
  const s=SK(id);s.plays++;
  if(perf>=.8){s.hi++;s.lo=0}else if(perf<.4){s.lo++;s.hi=0}else{s.hi=0;s.lo=0}
  let msg="";
  if(s.hi>=2&&s.lvl<5){s.lvl++;s.hi=0;msg="Level up! ⭐ "+QUEST(id).title+" is now level "+s.lvl}
  else if(s.lo>=2&&s.lvl>1){s.lvl--;s.lo=0;msg="Glim made "+QUEST(id).title+" a little easier"}
  save();if(msg)toast(msg);
}

/* ---------- helpers ---------- */
let timers=[];
const later=(f,ms)=>{const id=setTimeout(f,ms);timers.push(id);return id};
const clearTimers=()=>{timers.forEach(clearTimeout);timers=[]};
function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove("show"),2800)}
function speak(t){try{if(!("speechSynthesis" in window))return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(String(t).replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/gu,""));u.rate=band()==="s"?.85:.95;u.pitch=1.1;speechSynthesis.speak(u)}catch(e){}}
let ac;
function tone(freq,dur,vol){if(!S.settings.sound)return;try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();const o=ac.createOscillator(),g=ac.createGain();o.type="sine";o.frequency.value=freq;const t=ac.currentTime;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol||.1,t+.03);g.gain.exponentialRampToValueAtTime(.0001,t+(dur||1));o.connect(g);g.connect(ac.destination);o.start();o.stop(t+(dur||1)+.05)}catch(e){}}
const chime=kind=>tone(kind==="in"?392:kind==="out"?330:523,kind==="done"?1.4:1.1,.1);
function confetti(){if(S.settings.reduce)return;const c=document.createElement("div");c.className="confetti";const em=["✨","⭐","🌟","🎈","💛","🫧"];for(let i=0;i<30;i++){const s=document.createElement("i");s.textContent=em[i%em.length];s.style.left=Math.random()*100+"%";s.style.animationDuration=(2.5+Math.random()*2.5)+"s";s.style.animationDelay=Math.random()*.8+"s";c.appendChild(s)}document.body.appendChild(c);setTimeout(()=>c.remove(),6000)}
const GLIM=()=>`<svg class="glim" viewBox="0 0 120 120" aria-hidden="true"><circle class="glow" cx="60" cy="78" r="30" fill="#ffe27a" opacity=".55"/><ellipse class="wl" cx="38" cy="50" rx="20" ry="11" fill="#cffaf3" stroke="#7de3d6" stroke-width="2" transform="rotate(-28 38 50)"/><ellipse class="wr" cx="82" cy="50" rx="20" ry="11" fill="#cffaf3" stroke="#7de3d6" stroke-width="2" transform="rotate(28 82 50)"/><ellipse cx="60" cy="56" rx="17" ry="20" fill="#5b4a7a"/><ellipse cx="60" cy="82" rx="14" ry="16" fill="#ffd54a"/><circle cx="53" cy="52" r="5" fill="#fff"/><circle cx="67" cy="52" r="5" fill="#fff"/><circle cx="54" cy="53" r="2.4" fill="#3b2f55"/><circle cx="68" cy="53" r="2.4" fill="#3b2f55"/><path d="M53 63 Q60 70 67 63" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M52 38 Q46 28 40 30M68 38 Q74 28 80 30" stroke="#5b4a7a" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`;

/* map background: drop map_bg.png in the project root; falls back to a painted gradient */
(function(){const im=new Image();im.onload=()=>document.documentElement.style.setProperty("--mapimg",'url("map_bg.png")');im.src="map_bg.png"})();

/* ---------- overlay ---------- */
function modal(html,opts){const o=$("#overlay");o.innerHTML=`<div class="modal" role="dialog" aria-modal="true">${html}</div>`;o.onclick=e=>{if(e.target===o&&!(opts&&opts.sticky))closeModal()};return o.firstChild}
function closeModal(){const o=$("#overlay");o.innerHTML="";o.onclick=null}
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&$("#overlay").firstChild&&!$("#overlay").firstChild.dataset.sticky)closeModal()});
function confirmBox(msg,yes){modal(`<div class="em">⚠️</div><h2>${esc(msg)}</h2><button class="big" id="cy" style="background:#dc2626;box-shadow:0 6px 0 #991b1b">Yes</button><button class="ghost" id="cn" style="margin-top:10px">No, keep it</button>`);$("#cy").onclick=()=>{closeModal();yes()};$("#cn").onclick=closeModal}

/* ---------- chrome / routing ---------- */
let view="who",tab="wonders",unlockedAt=0,Q=null;
function applySettings(){document.documentElement.style.setProperty("--ts",S.settings.text);document.body.classList.toggle("reduce",!!S.settings.reduce)}
function chrome(){
  const bare=view==="who"||view==="quest";
  document.body.classList.toggle("no-nav",bare);document.body.classList.toggle("no-top",bare);
  document.body.classList.toggle("view-map",view==="map");
  const p=prof(),top=$("#top");
  if(p&&!bare){const d=D();top.innerHTML=`<button class="who" id="whochip" aria-label="Switch explorer"><span class="av">${p.avatar}</span>${esc(p.name)}</button><div class="pills"><span class="pill" title="Stars">⭐ ${d.stars-(d.spent||0)}</span><span class="pill" title="Glow days">✨ ${d.visits.length}</span></div>`;$("#whochip").onclick=()=>go("who")}else top.innerHTML="";
  const items=[["map","🗺️","Map"],["lessons","🎓","Lessons"],["play","🎈","Play"],["nook","📚","Story Nook"],["journal","📖","Journal"],["pet","🐾","Pet House"],["grown","🔒","Grown-ups"]];
  $("#nav").innerHTML=items.map(([id,e,l])=>`<button class="nbtn ${(view===id||(id==="pet"&&view==="garden"))?"on":""}" data-v="${id}" aria-label="${l}"><span>${e}</span>${l}</button>`).join("");
  $$("#nav .nbtn").forEach(b=>b.onclick=()=>{b.dataset.v==="grown"?gate():go(b.dataset.v)});
}
function clearQ(){clearTimers();try{if("speechSynthesis" in window)speechSynthesis.cancel()}catch(e){}}
function go(v,p){
  clearQ();
  if(!prof()&&v!=="who")v="who";
  view=v;window.scrollTo(0,0);
  chrome();
  const fn={who:viewWho,map:viewMap,play:viewPlay,nook:viewNook,journal:viewJournal,garden:viewGarden,lessons:p=>window.GTLessons?window.GTLessons.view(p):viewMap(),pet:viewPet,grown:viewGrown,quest:startQuest}[v]||viewMap;
  fn(p);
  const m=$("#view");if(m)m.focus({preventScroll:true});
}
function recordVisit(){const d=D(),t=today();if(window.GTLog)window.GTLog.add("open","");if(!d.visits.includes(t)){d.visits.push(t);save()}}

/* ---------- who / profiles ---------- */
function viewWho(){
  const v=$("#view");
  if(!S.profiles.length)return viewCreate();
  v.innerHTML=`<div class="center"><div style="display:flex;justify-content:center">${GLIM()}</div><h1>Glimmer Trail</h1><p class="muted">Who is exploring today?</p></div>
  <div class="avatars">${S.profiles.map(p=>`<button class="avbtn" data-id="${p.id}"><span class="big-av">${p.avatar}</span>${esc(p.name)}<small class="muted">${GT.BANDS[p.band].label}</small></button>`).join("")}${S.profiles.length<4?`<button class="avbtn" id="addp"><span class="big-av">➕</span>New explorer</button>`:""}</div>
  <p class="center muted">Everything stays on this device. No accounts. No ads.</p>`;
  $$(".avbtn[data-id]").forEach(b=>b.onclick=()=>{S.current=b.dataset.id;save();recordVisit();go("map")});
  const a=$("#addp");if(a)a.onclick=viewCreate;
}
function viewCreate(){
  view="who";chrome();
  const v=$("#view");let name="",av=GT.AVATARS[0],bd="p";
  v.innerHTML=`<div class="center"><div style="display:flex;justify-content:center">${GLIM()}</div><h1>Hi! I'm Glim 🌟</h1><p class="muted">I'm a firefly who loves learning. What's your nickname?</p></div>
  <div class="card"><label for="nm"><b>Nickname</b> <span class="muted">(you don't need to use your real name)</span></label><input id="nm" type="text" maxlength="12" autocomplete="off" placeholder="Type here">
  <p style="margin-top:14px"><b>Pick your buddy</b></p><div class="pick" id="avs">${GT.AVATARS.map((a,i)=>`<button class="pickav ${i?"":"on"}" data-v="${a}" aria-label="Buddy ${i+1}">${a}</button>`).join("")}</div>
  <p><b>How old are you?</b></p><div class="bands" id="bds">${Object.entries(GT.BANDS).map(([k,b])=>`<button class="band ${k==="p"?"on":""}" data-v="${k}"><span>${b.emoji}</span>${b.label}<small>ages ${b.ages}</small></button>`).join("")}</div>
  <button class="big" id="go" disabled>Let's go!</button>${S.profiles.length?`<button class="ghost" id="cancel" style="margin-top:10px">Back</button>`:""}</div>`;
  const chk=()=>{$("#go").disabled=name.trim().length<1};
  $("#nm").oninput=e=>{name=e.target.value;chk()};
  $$("#avs .pickav").forEach(b=>b.onclick=()=>{$$("#avs .pickav").forEach(x=>x.classList.remove("on"));b.classList.add("on");av=b.dataset.v});
  $$("#bds .band").forEach(b=>b.onclick=()=>{$$("#bds .band").forEach(x=>x.classList.remove("on"));b.classList.add("on");bd=b.dataset.v});
  $("#go").onclick=()=>{const p={id:"p"+Date.now(),name:name.trim().slice(0,12),avatar:av,band:bd};S.profiles.push(p);S.current=p.id;save();recordVisit();go("map")};
  const c=$("#cancel");if(c)c.onclick=viewWho;
}

/* ---------- Glim's picks: daily trail balances heart, mind, and body ---------- */
function ensureDaily(){
  const d=D(),t=today();
  if(d.daily&&d.daily.date===t)return d.daily;
  const ids=GT.REGIONS.map(r=>{
    const qs=shuf(r.quests.map(QUEST));
    qs.sort((a,b)=>((d.done[a.id]||{}).last||"").localeCompare((d.done[b.id]||{}).last||""));
    return qs[0].id;
  });
  d.daily={date:t,ids,got:[],bonus:false};save();return d.daily;
}
const lit=()=>Object.keys(D().done).length;

/* ---------- map ---------- */
function islandHTML(q,nx){
  const d=D(),c=(d.done[q.id]||{}).count||0,sk=d.skill[q.id];
  return `<button class="island ${c?"done":""}" data-q="${q.id}" style="--c:${q.color}" aria-label="${q.title}${c?", done":""}">${nx===q.id?`<span class="suggest">Glim picks this!</span>`:""}<span class="disc">${q.emoji}</span><span class="lbl">${q.title}</span><span class="st">${c?"⭐".repeat(Math.min(3,c)):"&nbsp;"}${sk&&sk.plays&&ADAPT.includes(q.id)?` <em class="lv">Lv ${sk.lvl}</em>`:""}</span></button>`;
}
function viewMap(){
  const v=$("#view"),d=D(),p=prof(),dl=ensureDaily();
  const nx=dl.ids.find(id=>!dl.got.includes(id))||null,all=lit()>=TOTAL;
  const hi=all?`You lit every lantern, ${esc(p.name)}! Come back to practice anytime.`:T({s:`Hi ${esc(p.name)}! Tap an island to play.`,p:`Hi ${esc(p.name)}! Try today's trail, or pick any island.`,e:`Welcome back, ${esc(p.name)}. Today's trail balances heart, mind, and body.`});
  v.innerHTML=`<div class="glimrow">${GLIM()}<div class="bubble"><button class="spk" id="mspk" aria-label="Read aloud">🔊</button>${hi}</div></div>
  <div class="card dailyc"><b>🌟 Today's Trail</b>${dl.got.length===3?` <span class="ok">All done! 🎉</span>`:""}<div class="dslots">${dl.ids.map(id=>{const q=QUEST(id),g=dl.got.includes(id);return `<button class="dslot ${g?"got":""}" data-q="${id}" style="--c:${q.color}"><span>${q.emoji}</span><small>${q.title}</small>${g?"<i>✓</i>":""}</button>`}).join("")}</div><small class="muted">One for your heart, one for your mind, one for your body. Finish all three for a bonus.</small></div>
  ${GT.REGIONS.map(r=>{const qs=r.quests.map(QUEST),n=qs.filter(q=>d.done[q.id]).length;return `<section class="region" style="--rc:${r.color}"><div class="rhead"><span class="re">${r.emoji}</span><div><b>${r.title}</b><small>${r.desc}</small></div><i>${n}/${qs.length}</i></div><div class="trail" data-r="${r.id}"><svg class="path" aria-hidden="true"></svg>${qs.map(q=>islandHTML(q,nx)).join("")}</div></section>`}).join("")}
  <p class="center"><b class="mapb">🏮 ${lit()} of ${TOTAL} lanterns lit</b></p>`;
  $$(".island,.dslot").forEach(b=>b.onclick=()=>{const id=b.dataset.q;if(window.GTPet&&window.GTPet.goQuest)window.GTPet.goQuest(window.GT_API,id,()=>go("quest",id));else go("quest",id)});
  $("#mspk").onclick=()=>speak(hi.replace(/&[a-z#0-9]+;/g,""));
  if(readOn())speak(hi);
  requestAnimationFrame(()=>{if(window.GTWorld)window.GTWorld.build();drawPath();if(window.GTPet&&window.GTPet.mapPet)window.GTPet.mapPet(window.GT_API)});
  if(all&&!d.festival){d.festival=true;save();later(festival,500)}
}
function drawPath(){
  if(view!=="map")return;
  $$(".trail:not(.world)").forEach(t=>{
    const s=$("svg.path",t),tr=t.getBoundingClientRect();if(!s||!tr.width)return;
    const pts=$$(".island .disc",t).map(d=>{const r=d.getBoundingClientRect();return [r.left-tr.left+r.width/2,r.top-tr.top+r.height/2]});
    if(pts.length<2)return;
    s.setAttribute("viewBox",`0 0 ${tr.width} ${tr.height}`);
    let dd=`M${pts[0][0]},${pts[0][1]}`;
    for(let i=1;i<pts.length;i++){const [x0,y0]=pts[i-1],[x1,y1]=pts[i],my=(y0+y1)/2;dd+=` C${x0},${my} ${x1},${my} ${x1},${y1}`}
    s.innerHTML=`<path d="${dd}" fill="none" stroke="rgba(120,90,40,.25)" stroke-width="11" stroke-linecap="round"/><path d="${dd}" fill="none" stroke="#fffaf0" stroke-width="7" stroke-linecap="round" stroke-dasharray="1 15"/>`;
  });
}
window.addEventListener("resize",()=>{if(view==="map")drawPath()});
function festival(){confetti();chime("done");modal(`<div class="em">🎆</div><h2>Firefly Festival!</h2><p>You lit every lantern across Heart Cove, Mind Meadow, and Body Hills. You practiced feelings, kindness, thinking, curiosity, moving, and rhythm. Those are the skills that help you learn anything.</p><button class="big" id="ok">Hooray!</button>`);$("#ok").onclick=closeModal}

/* ---------- gate for grown-ups ---------- */
function gate(){
  if(Date.now()-unlockedAt<5*60000)return go("grown");
  const a=6+Math.floor(Math.random()*7),b=6+Math.floor(Math.random()*4);
  modal(`<div class="em">🔒</div><h2>Grown-ups area</h2><p>Quick check: what is <b>${a} + ${b}</b>?</p><input id="ga" type="text" inputmode="numeric" autocomplete="off" style="text-align:center;font-size:1.4rem"><div id="gmsg" class="muted" style="min-height:1.5em"></div><button class="big" id="gok">Open</button><button class="ghost" id="gx" style="margin-top:10px">Cancel</button>`);
  const tryIt=()=>{if(parseInt($("#ga").value,10)===a+b){unlockedAt=Date.now();closeModal();go("grown")}else{$("#gmsg").textContent="Not quite. Ask a grown-up to help.";$("#ga").value=""}};
  $("#gok").onclick=tryIt;$("#ga").onkeydown=e=>{if(e.key==="Enter")tryIt()};$("#gx").onclick=closeModal;$("#ga").focus();
}

/* ---------- quest runtime ---------- */
const RUN={};
function chipPick(root,onChange,multi){
  const chips=$$(".chip",root);
  chips.forEach(c=>c.onclick=()=>{
    if(multi)c.classList.toggle("on");else{chips.forEach(x=>x.classList.remove("on"));c.classList.add("on")}
    onChange(multi?chips.filter(x=>x.classList.contains("on")).map(x=>x.dataset.v):c.dataset.v)});
}
function dots(){const el=$("#qdots");if(!el||!Q)return;el.innerHTML=Q.steps.map((_,i)=>`<i class="${i<Q.i?"on":""} ${i===Q.i?"now":""}"></i>`).join("")}
function stage(say,html){
  clearTimers();Q.say=say;
  $("#bub").innerHTML=`<button class="spk" id="spk" aria-label="Read aloud">🔊</button>${esc(say)}`;
  $("#qbody").innerHTML=html;
  $("#spk").onclick=()=>readStage(say);
  if(readOn())readStage(say);
  dots();window.scrollTo(0,0);
}
function next(){Q.i++;Q.steps[Q.i]()}
function readStage(say){if(window.GTRead)window.GTRead.stage(say,speak);else speak(say)}
function startQuest(id){
  const q=QUEST(id);if(!q)return go("map");
  if(window.GTPet&&window.GTPet.visit)window.GTPet.visit(id);
  if(window.GTLog)window.GTLog.add("quest_start",id);
  Q={q,i:0,steps:[],say:""};
  $("#view").innerHTML=`<div class="qwrap" style="--c:${q.color}"><div class="qbar"><button class="qbtn" id="qback" aria-label="Back to map">←</button><div class="dots" id="qdots" style="--c:${q.color}"></div><button class="qbtn" id="qread" aria-label="Read aloud">🔊</button></div><div class="glimrow">${GLIM()}<div class="bubble" id="bub"></div></div><div class="qbody" id="qbody"></div></div>`;
  $("#qback").onclick=()=>{if(Q.i===0)return go("map");modal(`<div class="em">🌙</div><h2>Leave for now?</h2><p>Glim will wait for you.</p><button class="big teal" id="stay">Keep playing</button><button class="ghost" id="leave" style="margin-top:10px">Back to map</button>`);$("#stay").onclick=closeModal;$("#leave").onclick=()=>{closeModal();go("map")}};
  $("#qread").onclick=()=>readStage(Q.say);
  const lv=ADAPT.includes(id)&&SK(id).plays?` (Level ${SK(id).lvl})`:"";
  const intro=()=>{stage(q.intro[band()]+lv,`<div class="center" style="font-size:5rem">${q.emoji}</div><button class="big" id="go">Let's go!</button>`);$("#go").onclick=next};
  Q.steps=[intro,...RUN[id](),reflect];
  if(window.GTQuestHost&&window.GTQuestHost.take&&window.GTQuestHost.take(Q,id,{next,stage,dots,clearQ,complete}))return;
  Q.steps[0]();
}
function reflect(){
  const q=Q.q;
  stage("Which one feels true for you today?",`<div class="chips" id="rc" style="flex-direction:column">${shuf(q.learn).map(l=>`<button class="chip" data-v="${esc(l)}">💛 ${esc(l)}</button>`).join("")}</div><button class="big" id="go" disabled>Finish</button>`);
  chipPick($("#rc"),()=>{$("#go").disabled=false});
  $("#go").onclick=complete;
}
const feelHTML=id=>`<div class="chips" id="${id}">${GT.FEELINGS.map(f=>`<button class="chip lg" data-v="${f.e}" aria-label="${f.t}" title="${f.t}">${f.e}</button>`).join("")}</div>`;

/* breathing bubble (Breathe + Play) */
function runBubble({cycles,secs,onDone}){
  const bb=$("#bb"),bl=$("#bl"),cy=$("#cyc"),st=$("#start");let n=0;
  const paint=()=>{cy.innerHTML=Array.from({length:cycles},(_,i)=>`<i class="${i<n?"on":""}"></i>`).join("")};paint();
  bb.style.transitionDuration=secs+"s";
  const cycle=()=>{
    if(n>=cycles){bl.textContent="Great job!";chime("done");later(onDone,900);return}
    bl.textContent="Breathe in…";bb.classList.add("grow");chime("in");
    later(()=>{bl.textContent="Breathe out…";bb.classList.remove("grow");chime("out");later(()=>{n++;paint();cycle()},secs*1000)},secs*1000);
  };
  st.onclick=()=>{st.hidden=true;cycle()};
}
const bubbleHTML=`<div class="bubwrap"><div class="bb" id="bb"><span id="bl">Ready?</span></div></div><div class="center"><div class="cyc" id="cyc" style="justify-content:center"></div></div><button class="big teal" id="start">Start</button>`;

/* ===== HEART COVE ===== */
RUN.breathe=()=>{
  const b=band(),cyc={s:3,p:4,e:5}[b],secs={s:3,p:4,e:4}[b];let before,after;
  return [
    ()=>{stage(T({s:"How does your body feel right now?",p:"How are you feeling right now?",e:"Quick check-in: how are you feeling right now?"}),feelHTML("fb")+`<button class="big" id="go" disabled>Next</button>`);chipPick($("#fb"),v=>{before=v;$("#go").disabled=false});$("#go").onclick=next},
    ()=>{stage(T({s:"Breathe in as the bubble grows. Breathe out as it shrinks.",p:`Breathe in as the bubble grows and out as it shrinks. We will do ${cyc} breaths.`,e:`Inhale as the bubble expands, exhale as it shrinks. ${cyc} slow breaths.`}),bubbleHTML);runBubble({cycles:cyc,secs,onDone:()=>{D().breaths+=cyc;save();next()}})},
    ()=>{stage("How do you feel now?",feelHTML("fa")+`<button class="big" id="go" disabled>Next</button>`);chipPick($("#fa"),v=>{after=v;$("#go").disabled=false});$("#go").onclick=()=>{D().feelings.push({d:today(),b:before,a:after});save();next()}}
  ];
};

RUN.nameit=()=>{
  const b=band(),L=lvl("nameit");
  const feel=GT.FEEL_WORDS.filter(f=>f.bands.includes(b));
  const all=[...GT.SCENARIOS,...packs().scenarios].filter(s=>(s.bands||"spe").includes(b)&&s.lvl<=Math.min(3,L+1)&&s.ok.some(k=>feel.some(f=>f.k===k)));
  const picks=shuf(all).slice(0,b==="s"?2:3);
  let first=0,spots=[],tools=[];
  const steps=picks.map(sc=>()=>{
    let tries=0;const txt=(b==="s"&&sc.s)?sc.s:sc.t;
    stage(T({s:"How would they feel?",p:"How would you feel?",e:"Read the situation. What feeling might fit?"}),`<div class="q-card center"><div style="font-size:3.2rem">${sc.e}</div><p style="font-size:1.15rem;font-weight:800">${esc(txt)}</p></div><div class="chips" id="fl" style="justify-content:center">${feel.map(f=>`<button class="chip" data-v="${f.k}">${f.e} ${f.t}</button>`).join("")}</div><div id="nd"></div><button class="big" id="go" hidden>Next</button>`);
    $$("#fl .chip").forEach(c=>c.onclick=()=>{
      if(sc.ok.includes(c.dataset.v)){
        if(!tries)first++;c.classList.add("on");$$("#fl .chip").forEach(x=>x.disabled=true);
        const f=feel.find(x=>x.k===c.dataset.v);
        $("#nd").innerHTML=`<div class="nudge ok">Yes, ${f.t.toLowerCase()} makes sense. ${sc.ok.length>1?"Other people might feel something different, and that is okay too!":"Feelings are clues."}</div>`;
        chime("done");$("#go").hidden=false;$("#go").onclick=next;
      }else{tries++;c.classList.add("shake");c.disabled=true;$("#nd").innerHTML=`<div class="nudge">Hmm, think about how your body might feel. Try another one 💭</div>`}
    });
  });
  if(b!=="s")steps.push(()=>{stage("Where do you feel big feelings in your body?",`<div class="chips" id="sp">${GT.BODY_SPOTS.map(x=>`<button class="chip" data-v="${x}">${x}</button>`).join("")}</div><button class="big" id="go" disabled>Next</button>`);chipPick($("#sp"),v=>{spots=v;$("#go").disabled=!v.length},true);$("#go").onclick=next});
  steps.push(()=>{
    const list=b==="s"?GT.TOOLBOX.slice(0,4):GT.TOOLBOX;
    stage("Pick tools for your feelings toolbox. You can use them anytime!",`<div class="chips" id="tb" style="flex-direction:column">${list.map(t=>`<button class="chip" data-v="${t.k}">${t.e} ${t.t}</button>`).join("")}</div><button class="big" id="go" disabled>Save my toolbox</button>`);
    chipPick($("#tb"),v=>{tools=v;$("#go").disabled=!v.length},true);
    $("#go").onclick=()=>{const d=D();tools.forEach(k=>{if(!d.toolbox.includes(k))d.toolbox.push(k)});save();record("nameit",picks.length?first/picks.length:1);toast("Toolbox saved. Find it in Play → Calm Corner 🧰");next()};
  });
  return steps;
};

RUN.kindheart=()=>{
  const b=band(),d=D(),k=d.kind||(d.kind={count:0,mission:null});
  const steps=[];
  if(k.mission&&!k.closed&&k.d!==today()){
    steps.push(()=>{stage(`Last time you planned a kindness mission: "${k.mission}". Did you do it?`,`<div class="chips" id="km"><button class="chip" data-v="y">✅ Yes, I did!</button><button class="chip" data-v="n">⏳ Not yet</button></div><div id="nd"></div><button class="big" id="go" disabled>Next</button>`);
      chipPick($("#km"),v=>{$("#go").disabled=false;if(v==="y")$("#nd").innerHTML=`<div class="nudge ok">That is wonderful! Kindness grows when we practice it. 💞</div>`;else $("#nd").innerHTML=`<div class="nudge">That is okay. You can still do it today!</div>`;k.pending=v});
      $("#go").onclick=()=>{if(k.pending==="y"){k.count++;k.closed=true;D().stars+=1;toast("+1 star for your kindness!")}delete k.pending;save();next()}});
  }
  const sc=shuf(GT.KIND_SCEN).slice(0,b==="s"?1:2);let first=0;
  sc.forEach(s=>steps.push(()=>{
    let tries=0;const opts=shuf(b==="s"?s.opts.filter(o=>o.k!==1):s.opts);
    stage(T({s:"What is the kindest thing to do?",p:"Which choice is the kindest?",e:"Imagine how they feel. Which choice is the kindest?"}),`<div class="q-card center"><div style="font-size:3.2rem">${s.e}</div><p style="font-size:1.15rem;font-weight:800">${esc(s.t)}</p></div><div class="chips" id="ko" style="flex-direction:column">${opts.map((o,i)=>`<button class="chip" data-k="${o.k}" data-v="${i}">${esc(o.t)}</button>`).join("")}</div><div id="nd"></div><button class="big" id="go" hidden>Next</button>`);
    $$("#ko .chip").forEach(c=>c.onclick=()=>{
      const kk=+c.dataset.k;
      if(kk===2){if(!tries)first++;$$("#ko .chip").forEach(x=>x.disabled=true);c.classList.add("on");$("#nd").innerHTML=`<div class="nudge ok">Yes! That shows you care. 💞</div>`;chime("done");$("#go").hidden=false;$("#go").onclick=next}
      else{tries++;c.classList.add("shake");c.disabled=true;$("#nd").innerHTML=`<div class="nudge">${kk===1?"That is okay, but can you think of an even kinder way?":"Hmm, how might they feel? Try another choice."}</div>`}
    });
  }));
  steps.push(()=>{let m=null;const opts=shuf(GT.MISSIONS).slice(0,3);
    stage("Pick a kindness mission for today. I will ask how it went next time!",`<div class="chips" id="ms" style="flex-direction:column">${opts.map(o=>`<button class="chip" data-v="${esc(o)}">💌 ${esc(o)}</button>`).join("")}</div><button class="big" id="go" disabled>I'll do it!</button>`);
    chipPick($("#ms"),v=>{m=v;$("#go").disabled=false});
    $("#go").onclick=()=>{const kk=D().kind;kk.mission=m;kk.d=today();kk.closed=false;save();next()}});
  return steps;
};

RUN.thankjar=()=>{
  const b=band(),prompt=pick(GT.THANK_PROMPTS);let items=[];
  const keep=()=>{D().gratitude.push({p:prompt,items,d:today()});save();toast("Added to your Thank-You Jar 🫙")};
  if(b==="s")return [()=>{stage("What are you thankful for? Tap two or more.",`<div class="chips" id="tj" style="flex-direction:column">${GT.THANK_CHIPS.map(c=>`<button class="chip" data-v="${esc(c)}">${esc(c)}</button>`).join("")}</div><button class="big" id="go" disabled>Put in the jar</button>`);chipPick($("#tj"),v=>{items=v;$("#go").disabled=v.length<2},true);$("#go").onclick=()=>{keep();next()}}];
  const n=b==="p"?2:3;
  return [()=>{stage("Today's thank-you question: "+prompt+".",Array.from({length:n},(_,i)=>`<label>Thank-you #${i+1}</label><input class="ti" type="text" maxlength="90" placeholder="I am thankful for…"${b==="e"?"":""}>`).join("")+(b==="e"?`<p class="muted">Try to add a "because…" to at least one.</p>`:"")+`<button class="big" id="go" disabled>Put in the jar</button>`);
    const ins=$$(".ti");const upd=()=>{$("#go").disabled=!ins.every(x=>words(x.value)>=(b==="e"?2:1)&&x.value.trim().length>=3)};ins.forEach(x=>x.oninput=upd);
    $("#go").onclick=()=>{items=ins.map(x=>x.value.trim());keep();next()}}];
};

/* ---- puzzle generator: unlimited, adapts to level ---- */
function genPuzzle(b,L){
  L=Math.max(1,Math.min(5,L));
  if(b==="s"){
    const sets=[["🔴","🔵","🟢"],["🐱","🐶","🐰"],["⭐","🌙","☀️"],["🍎","🍌","🍇"]];const s=shuf(pick(sets));
    const pats=[[[0,1,0,1,0],4],[[0,0,1,0,0,1],5],[[0,1,2,0,1,2],5],[[0,1,1,0,1,1],5],[[0,0,1,1,0,0,1,1],7]];
    const [pt,sh]=pats[L-1];const full=pt.map(i=>s[i]);
    return {seq:full.slice(0,sh),ans:full[sh],opts:s.slice(),hint:"Look at the pattern. What comes after the last one?"};
  }
  let seq,hint="Look at how the numbers change each time.";
  const r=(a,z)=>a+Math.floor(Math.random()*(z-a+1));
  if(b==="p"){
    if(L===1){const k=pick([2,3,5]),s=r(1,8);seq=[0,1,2,3,4].map(i=>s+i*k)}
    else if(L===2){const k=pick([4,6,7,9]),s=r(2,12);seq=[0,1,2,3,4].map(i=>s+i*k)}
    else if(L===3){const s=r(1,3);seq=[0,1,2,3,4].map(i=>s*Math.pow(2,i));hint="Each number is doubled."}
    else if(L===4){const k=pick([3,4,5]),s=r(40,60);seq=[0,1,2,3,4].map(i=>s-i*k);hint="The numbers are going down. By how much?"}
    else{const o=r(0,3);seq=[1,2,3,4,5].map(i=>(i+o)*(i+o));hint="These are square numbers: 1×1, 2×2, 3×3…"}
  }else{
    if(L===1){const m=pick([2,3]),s=r(1,4);seq=[0,1,2,3,4].map(i=>s*Math.pow(m,i));hint="What do you multiply by each time?"}
    else if(L===2){let a=r(1,3),c=r(2,4);seq=[a,c];for(let i=2;i<6;i++)seq.push(seq[i-1]+seq[i-2]);hint="Add the two numbers before it."}
    else if(L===3){const o=r(1,3);seq=[0,1,2,3,4].map(i=>(i+o)*(i+o+1));hint="Look at how much the gaps grow."}
    else if(L===4){const o=r(1,3);seq=[0,1,2,3,4].map(i=>(i+o)*(i+o)+1);hint="Think of square numbers, then add one."}
    else{let v=r(1,4);seq=[v];for(let i=1;i<6;i++)seq.push(i%2?seq[i-1]+3:seq[i-1]*2);hint="Two steps repeat: one adds, one doubles."}
  }
  const ans=seq[seq.length-1],show=seq.slice(0,-1);
  const set=new Set([ans]);const d=Math.abs(ans-seq[seq.length-2])||2;
  [ans+1,ans-1,ans+d,ans-d,ans+2,ans*2].forEach(x=>{if(set.size<4&&x>0)set.add(x)});
  let g=3;while(set.size<4){set.add(ans+g++)}
  return {seq:show.map(String),ans:String(ans),opts:[...set].map(String),hint};
}
function puzzleHTML(pz){return `<div class="q-card"><div class="pzseq">${pz.seq.map(x=>`<b>${esc(x)}</b>`).join("")}<b class="q">?</b></div><div class="chips" id="pc" style="justify-content:center">${shuf(pz.opts).map(o=>`<button class="chip lg" data-v="${esc(o)}">${esc(o)}</button>`).join("")}</div><div id="pn"></div><button class="ghost" id="hint">💡 Hint</button></div><button class="big" id="go" hidden>Next</button>`}
function puzzleBind(pz,onRight,onWrong){
  $("#hint").onclick=()=>{$("#pn").innerHTML=`<div class="nudge">💡 ${esc(pz.hint)}</div>`};
  $$("#pc .chip").forEach(c=>c.onclick=()=>{
    if(c.dataset.v===pz.ans){$$("#pc .chip").forEach(x=>x.disabled=true);c.classList.add("on");$("#pn").innerHTML=`<div class="nudge ok">You got it! 🎉</div>`;chime("done");$("#go").hidden=false;onRight()}
    else{c.classList.add("shake");setTimeout(()=>c.classList.remove("shake"),420);c.disabled=true;D().brave++;save();if(onWrong)onWrong();$("#pn").innerHTML=`<div class="nudge">Not yet! Mistakes help your brain grow. Try again 💪</div>`}
  });
}
RUN.tryagain=()=>{
  const b=band(),L=lvl("tryagain");let first=0;const R=3;
  const steps=Array.from({length:R},(_,i)=>()=>{
    const pz=genPuzzle(b,L);let wrong=false;
    stage(i===0?"Which one comes next? Take your time.":`Puzzle ${i+1}. You can do it!`,puzzleHTML(pz));
    puzzleBind(pz,()=>{if(!wrong)first++;$("#go").onclick=next},()=>{wrong=true});
  });
  steps.push(()=>{stage("What helped you most? Pick all that are true.",`<div class="chips" id="stc" style="flex-direction:column">${GT.STRATEGIES.map(s=>`<button class="chip" data-v="${esc(s)}">${esc(s)}</button>`).join("")}</div><button class="big" id="go" disabled>Next</button>`);chipPick($("#stc"),v=>{$("#go").disabled=!v.length},true);$("#go").onclick=()=>{record("tryagain",first/R);next()}});
  return steps;
};

/* ===== MIND MEADOW ===== */
RUN.notice=()=>{
  const b=band(),n={s:3,p:4,e:5}[b],got=[];
  const body=shuf(GT.SENSES.filter(x=>x.k!=="mind")).slice(0,b==="s"?3:n-1),mind=GT.SENSES.find(x=>x.k==="mind");
  const steps=[...body,...(b!=="s"&&mind?[mind]:[])].map(s=>()=>{
    if(b==="e"){
      stage(s.say.e,`<div class="q-card"><label for="ni"><b>${s.e}</b> What do you notice?</label><input id="ni" type="text" maxlength="60" autocomplete="off" placeholder="I notice…"><button class="big" id="go" disabled>Next</button></div>`);
      const inp=$("#ni");inp.oninput=()=>{$("#go").disabled=inp.value.trim().length<3};
      $("#go").onclick=()=>{got.push([s.e,inp.value.trim()]);next()};
    }else{
      let sel;
      stage(s.say[b],`<div class="chips" id="sch">${shuf(s.opts).slice(0,5).map(o=>`<button class="chip" data-v="${esc(o)}">${esc(o)}</button>`).join("")}</div><button class="big" id="go" disabled>Next</button>`);
      chipPick($("#sch"),v=>{sel=v;$("#go").disabled=false});
      $("#go").onclick=()=>{got.push([s.e,sel]);next()};
    }
  });
  steps.push(()=>{stage("Look at everything you noticed!",`<div class="q-card">${got.map(g=>`<p style="font-size:1.1rem"><b>${g[0]}</b> ${esc(g[1])}</p>`).join("")}</div><button class="big" id="go">Next</button>`);$("#go").onclick=next});
  return steps;
};

RUN.wonder=()=>{
  const b=band();let q="",guess="",how=[],ti=0;
  const keep=()=>{D().wonders.push({q,guess,how,d:today()});save();toast("Saved in your Wonder Jar 🫙")};
  const howStep=multi=>()=>{
    stage(multi?"How could you find out? Pick one or more.":"Who or what can help us find out?",`<div class="chips" id="hc">${GT.FIND_OUT.map(f=>`<button class="chip" data-v="${esc(f.t)}">${f.e} ${esc(f.t)}</button>`).join("")}</div><button class="big" id="go" disabled>Save my wonder</button>`);
    chipPick($("#hc"),v=>{how=multi?v:[v];$("#go").disabled=!how.length},multi);
    $("#go").onclick=()=>{keep();next()};
  };
  const extra=packs().wonders.filter(w=>!w.band||w.band===b);
  if(b==="s"){const cards=shuf([...GT.WONDER_CARDS,...extra]).slice(0,6);return [
    ()=>{stage("Tap the picture you are curious about.",`<div class="chips" id="wc">${cards.map((c,i)=>`<button class="chip lg" data-v="${i}" aria-label="${esc(c.q)}">${esc(c.e)}</button>`).join("")}</div><div class="q-card" id="wq" style="min-height:70px;font-weight:800">Tap a picture…</div><button class="big" id="go" disabled>Next</button>`);
      chipPick($("#wc"),v=>{q=cards[+v].q;$("#wq").textContent="💭 "+q;if(readOn())speak(q);$("#go").disabled=false});$("#go").onclick=next},
    howStep(false)]}
  if(b==="p"){const topics=[...GT.WONDER_TOPICS];if(extra.length)topics.push({e:"✨",t:"New ideas",qs:shuf(extra).slice(0,3).map(x=>x.q)});return [
    ()=>{stage("What are you curious about?",`<div class="chips" id="tc">${topics.map((t,i)=>`<button class="chip" data-v="${i}">${t.e} ${t.t}</button>`).join("")}</div><button class="big" id="go" disabled>Next</button>`);
      chipPick($("#tc"),v=>{ti=+v;$("#go").disabled=false});$("#go").onclick=next},
    ()=>{const t=topics[ti];let sel=null;
      stage("Pick a question to wonder about, or write your own.",`<div class="chips" id="qc" style="flex-direction:column">${t.qs.map(x=>`<button class="chip" data-v="${esc(x)}">💭 ${esc(x)}</button>`).join("")}<button class="chip" data-v="__own">✏️ My own question</button></div><input id="own" type="text" maxlength="80" placeholder="I wonder…" hidden><button class="big" id="go" disabled>Next</button>`);
      const upd=()=>{$("#go").disabled=!(sel&&(sel!=="__own"||words($("#own").value)>=3))};
      chipPick($("#qc"),v=>{sel=v;$("#own").hidden=v!=="__own";upd()});$("#own").oninput=upd;
      $("#go").onclick=()=>{q=sel==="__own"?$("#own").value.trim():sel;next()}},
    howStep(false)]}
  return [
    ()=>{stage("Write a question you really wonder about. Tap a starter if you like.",`<div class="chips" id="sc">${GT.WONDER_STEMS.map(s=>`<button class="chip" data-v="${esc(s)}">${esc(s)}</button>`).join("")}</div>${(GT.WONDER_IDEAS||[]).length?`<p class="muted" style="margin:8px 0 2px">Need an idea? Tap one to start with it.</p><div class="chips" id="ide" style="flex-direction:column">${shuf(GT.WONDER_IDEAS).slice(0,4).map(x=>`<button class="chip" data-v="${esc(x)}">💭 ${esc(x)}</button>`).join("")}</div>`:`<div id="ide"></div>`}<textarea id="wq" maxlength="160" placeholder="I wonder why…"></textarea><div class="count">At least 5 words</div><button class="big" id="go" disabled>Next</button>`);
      const ta=$("#wq");chipPick($("#sc"),v=>{if(!ta.value.trim())ta.value=v+" ";ta.focus()});chipPick($("#ide"),v=>{ta.value=v;ta.focus();ta.oninput&&ta.oninput()});
      ta.oninput=()=>{$("#go").disabled=words(ta.value)<5};$("#go").onclick=()=>{q=ta.value.trim();next()}},
    ()=>{stage("Make a prediction! What do you think the answer might be?",`<div class="answer">💭 ${esc(q)}</div><textarea id="gs" maxlength="200" placeholder="I think…"></textarea><div class="count">At least 4 words. A guess is great, being right is not required.</div><button class="big" id="go" disabled>Next</button>`);
      const ta=$("#gs");ta.oninput=()=>{$("#go").disabled=words(ta.value)<4};$("#go").onclick=()=>{guess=ta.value.trim();next()}},
    howStep(true)];
};

RUN.askwhy=()=>{
  const b=band(),n=b==="s"?2:3;let chain,chosen=[];
  const pool=shuf([...GT.CHAINS.filter(c=>!c.bands||c.bands.includes(b)),...packs().chains.filter(c=>!c.band||c.band===b)]).slice(0,3);
  const steps=[()=>{stage("Pick something to follow with 'why'.",`<div class="chips" id="cc">${pool.map((c,i)=>`<button class="chip" data-v="${i}">${esc(c.e||"💡")} ${esc(c.title)}</button>`).join("")}</div><button class="big" id="go" disabled>Start the why trail</button>`);
    chipPick($("#cc"),v=>{chain=pool[+v];chosen=[];$("#go").disabled=false});$("#go").onclick=next}];
  for(let i=0;i<n;i++)steps.push(()=>{
    const stmt=i===0?chain.start:chosen[i-1].a;
    stage(i===0?"Which question do you want to ask?":"Ooh! Which question do you want to ask next?",`<div class="answer">💡 ${esc(stmt)}</div><div class="chips" id="wy" style="flex-direction:column">${chain.steps[i].opts.map((o,j)=>`<button class="chip" data-v="${j}">❓ ${esc(o.q)}</button>`).join("")}</div><div id="ans"></div>`);
    chipPick($("#wy"),v=>{const o=chain.steps[i].opts[+v];chosen[i]=o;$("#wy").hidden=true;$("#ans").innerHTML=`<div class="answer">✨ ${esc(o.a)}</div><button class="big" id="go">${i<n-1?"Next why →":"Done"}</button>`;if(readOn())speak(o.a);$("#go").onclick=next});
  });
  steps.push(()=>{let surprise=null,more=null;
    stage("Which answer surprised you the most?",`<div class="chips" id="sp" style="flex-direction:column">${chosen.map((c,i)=>`<button class="chip" data-v="${i}">${esc(c.q)}</button>`).join("")}</div><p><b>Where could you learn even more?</b></p><div class="chips" id="mo">${GT.WHERE_MORE.map(w=>`<button class="chip" data-v="${esc(w.t)}">${w.e} ${esc(w.t)}</button>`).join("")}</div><button class="big" id="go" disabled>Next</button>`);
    const upd=()=>{$("#go").disabled=!(surprise!==null&&more)};
    chipPick($("#sp"),v=>{surprise=v;upd()});chipPick($("#mo"),v=>{more=v;upd()});$("#go").onclick=next});
  return steps;
};

RUN.teach=()=>{
  const b=band();
  const saveT=(topic,text,extra)=>{D().teachings.push(Object.assign({topic,text,d:today()},extra||{}));save()};
  if(b==="s"){
    const seq=pick(GT.TEACH_SEQ);
    return [
      ()=>{let at=0;const order=shuf(seq.steps.map((s,i)=>i));
        stage(`Help Glim learn: ${seq.title}. What do we do first?`,`<div class="slots" id="slots">${seq.steps.map((s,i)=>`<div class="slot" data-i="${i}">${i+1}</div>`).join("")}</div><div class="seq-cards" id="sq">${order.map(i=>`<button class="seqc" data-i="${i}"><span>${seq.steps[i][0]}</span>${esc(seq.steps[i][1])}</button>`).join("")}</div><div id="nd"></div><button class="big" id="go" hidden>Next</button>`);
        $$(".seqc").forEach(c=>c.onclick=()=>{
          if(c.classList.contains("placed"))return;
          if(+c.dataset.i===at){c.classList.add("placed");const sl=$(`.slot[data-i="${at}"]`);sl.classList.add("full");sl.innerHTML=`<span style="font-size:1.6rem">${seq.steps[at][0]}</span> ${esc(seq.steps[at][1])}`;at++;$("#nd").innerHTML="";chime("out");
            if(at>=seq.steps.length){$("#nd").innerHTML=`<div class="nudge ok">You did it! 🎉</div>`;$("#go").hidden=false;$("#go").onclick=next}}
          else{c.classList.add("shake");setTimeout(()=>c.classList.remove("shake"),420);D().brave++;save();$("#nd").innerHTML=`<div class="nudge">Not yet! What comes ${at===0?"first":"next"}? Try again 💪</div>`}
        })},
      ()=>{stage("Now tell Glim the steps out loud, with a grown-up or a stuffed friend!",`<div class="center" style="font-size:4rem">🗣️</div><button class="big" id="go">I told Glim!</button>`);$("#go").onclick=()=>{saveT(seq.title,seq.steps.map(s=>s[1]).join(", then "));next()}}
    ];
  }
  if(b==="p")return [
    ()=>{stage("What is something you can do really well? Tell Glim.",`<input id="tp" type="text" maxlength="50" placeholder="I can…"><button class="big" id="go" disabled>Next</button>`);const i=$("#tp");i.oninput=()=>{$("#go").disabled=words(i.value)<2};$("#go").onclick=()=>{Q.topic=i.value.trim();next()}},
    ()=>{stage(`Teach Glim "${Q.topic}" in three steps.`,`<label>First…</label><input class="st" type="text" maxlength="80"><label>Next…</label><input class="st" type="text" maxlength="80"><label>Last…</label><input class="st" type="text" maxlength="80"><button class="big" id="go" disabled>Next</button>`);
      const ins=$$(".st");const upd=()=>{$("#go").disabled=!ins.every(x=>x.value.trim().length>=3)};ins.forEach(x=>x.oninput=upd);$("#go").onclick=()=>{Q.steps3=ins.map(x=>x.value.trim());next()}},
    ()=>{stage("Thanks! Glim has a question: what could be tricky for someone just learning this?",`<textarea id="tr" maxlength="160" placeholder="It could be tricky because…"></textarea><div class="count">At least 3 words</div><button class="big" id="go" disabled>Next</button>`);const t=$("#tr");t.oninput=()=>{$("#go").disabled=words(t.value)<3};$("#go").onclick=()=>{saveT(Q.topic,Q.steps3.join(", then "),{tricky:t.value.trim()});next()}}
  ];
  return [
    ()=>{stage("Pick something to teach Glim, or write your own.",`<div class="chips" id="tt" style="flex-direction:column">${GT.TEACH_TOPICS.map(t=>`<button class="chip" data-v="${esc(t)}">${esc(t)}</button>`).join("")}<button class="chip" data-v="__own">✏️ My own topic</button></div><input id="ot" type="text" maxlength="60" placeholder="My topic" hidden><button class="big" id="go" disabled>Next</button>`);
      let sel=null;const upd=()=>{$("#go").disabled=!(sel&&(sel!=="__own"||$("#ot").value.trim().length>=3))};
      chipPick($("#tt"),v=>{sel=v;$("#ot").hidden=v!=="__own";upd()});$("#ot").oninput=upd;$("#go").onclick=()=>{Q.topic=sel==="__own"?$("#ot").value.trim():sel;next()}},
    ()=>{stage(`Explain "${Q.topic}" to Glim in your own words. Pretend Glim is 8 years old.`,`<textarea id="ex" maxlength="600" placeholder="Glim, here is how it works…"></textarea><div class="count" id="wc">0 / 25 words</div><label class="chip" style="display:flex"><input type="checkbox" class="ck"> I used simple words</label><label class="chip" style="display:flex"><input type="checkbox" class="ck"> I gave an example</label><label class="chip" style="display:flex"><input type="checkbox" class="ck"> I said it in my own words</label><button class="big" id="go" disabled>Next</button>`);
      const ta=$("#ex"),cks=$$(".ck");const upd=()=>{$("#wc").textContent=`${words(ta.value)} / 25 words`;$("#go").disabled=!(words(ta.value)>=25&&cks.every(c=>c.checked))};ta.oninput=upd;cks.forEach(c=>c.onchange=upd);$("#go").onclick=()=>{Q.text=ta.value.trim();next()}},
    ()=>{const f=pick(GT.TEACH_FOLLOW);stage("Glim is curious: "+f,`<textarea id="fa" maxlength="300" placeholder="Good question! I would say…"></textarea><div class="count" id="wc">0 / 8 words</div><button class="big" id="go" disabled>Teach Glim</button>`);
      const ta=$("#fa");ta.oninput=()=>{$("#wc").textContent=`${words(ta.value)} / 8 words`;$("#go").disabled=words(ta.value)<8};$("#go").onclick=()=>{saveT(Q.topic,Q.text,{follow:f,answer:ta.value.trim()});next()}}
  ];
};

RUN.memory=()=>{
  const b=band(),L=lvl("memory"),k=L>=4?6:4,base={s:2,p:3,e:3}[b]+Math.floor((L-1)*.8);let firstOk=0;
  const mk=r=>()=>{
    const len=Math.min(9,base+r);
    const seq=Array.from({length:len},()=>Math.floor(Math.random()*k));
    let pos=0,miss=0,busy=true;
    stage(r===0?"Watch the lanterns glow. Then copy the order!":`Round ${r+1}: a little longer!`,`<div class="lgrid k${k}" id="lg">${Array.from({length:k},(_,i)=>`<button class="lan" data-i="${i}" style="--lc:${GT.LANTERN_COLORS[i]}" aria-label="Lantern ${i+1}"><span>🏮</span></button>`).join("")}</div><div id="nd" class="nudge" style="text-align:center">Watch…</div><div class="row" style="justify-content:center"><button class="ghost" id="rep">👀 Watch again</button></div><button class="big" id="go" hidden>Next</button>`);
    const lan=$$(".lan");
    const flash=(i,ms)=>{lan[i].classList.add("lit");tone(GT.LANTERN_TONES[i],.5,.12);later(()=>lan[i].classList.remove("lit"),ms||450)};
    const play=()=>{busy=true;pos=0;$("#nd").className="nudge";$("#nd").textContent="Watch…";seq.forEach((i,j)=>later(()=>flash(i),500+j*750));later(()=>{busy=false;$("#nd").textContent="Your turn! Tap the lanterns in the same order."},500+len*750)};
    lan.forEach((l,i)=>l.onclick=()=>{
      if(busy)return;flash(i,250);
      if(i===seq[pos]){pos++;if(pos===len){busy=true;if(!miss)firstOk++;$("#nd").className="nudge ok";$("#nd").textContent=`You remembered all ${len}! 🎉`;$("#go").hidden=false;$("#rep").hidden=true;chime("done");$("#go").onclick=r===2?()=>{record("memory",firstOk/3);next()}:next}}
      else{miss++;D().brave++;save();busy=true;$("#nd").textContent="Not yet! Let's watch again 💪";later(play,1100)}
    });
    $("#rep").onclick=()=>{if(!busy)play()};
    later(play,400);
  };
  return [mk(0),mk(1),mk(2)];
};

RUN.focus=()=>{
  const b=band(),L=lvl("focus"),n=Math.min(6,{s:3,p:4,e:5}[b]+(L>=4?1:0)),tier=Math.min(3,Math.max(1,Math.ceil(L/2)+(b==="e"?1:0))),R=5;let ok=0;
  const mk=r=>()=>{
    const pr=pick(GT.FOCUS_TIERS[tier-1]),sw=Math.random()<.5,main=sw?pr[1]:pr[0],odd=sw?pr[0]:pr[1],oi=Math.floor(Math.random()*n*n);let wrong=0;
    stage(r===0?"Find the one that is different. Take your time!":`Round ${r+1} of ${R}`,`<div class="fgrid" style="--n:${n}">${Array.from({length:n*n},(_,i)=>`<button class="fc" data-i="${i}">${i===oi?odd:main}</button>`).join("")}</div><div id="nd"></div>`);
    $$(".fc").forEach(c=>c.onclick=()=>{
      if(+c.dataset.i===oi){c.classList.add("good");if(!wrong)ok++;$$(".fc").forEach(x=>x.disabled=true);$("#nd").innerHTML=`<div class="nudge ok">Found it! 🎉</div>`;chime("done");later(()=>{if(r===R-1)record("focus",ok/R);next()},900)}
      else{wrong++;c.classList.add("shake");c.disabled=true;D().brave++;save();$("#nd").innerHTML=`<div class="nudge">Not yet! Look closely 🔍</div>`}
    });
  };
  return Array.from({length:R},(_,r)=>mk(r));
};

RUN.sortit=()=>{
  const b=band(),L=lvl("sortit");let pool=GT.SORT_RULES[b].filter(r=>r.lvl<=Math.min(3,L+1));if(pool.length<2)pool=GT.SORT_RULES[b];
  const rules=shuf(pool).slice(0,b==="s"?2:3),per=b==="s"?4:6;let total=0,first=0;
  return rules.map((rule,ri)=>()=>{
    const nb=rule.bins.length,byBin=rule.bins.map((_,i)=>shuf(rule.items.filter(x=>x[2]===i)));
    let items=[];for(let j=0;j<per;j++){const it=byBin[j%nb][Math.floor(j/nb)];if(it)items.push(it)}
    items=shuf(items);let at=0,miss=false;
    const show=()=>{
      const it=items[at];
      $("#qbody").innerHTML=`<div class="q-card center"><small class="muted">Item ${at+1} of ${items.length}</small><div style="font-size:4.2rem;line-height:1.1">${esc(it[0])}</div><b style="font-size:1.2rem">${esc(it[1])}</b></div><div class="bins n${nb}">${rule.bins.map((x,i)=>`<button class="bin" data-b="${i}">${esc(x)}</button>`).join("")}</div><div id="nd"></div><button class="big" id="go" hidden>Next</button>`;
      $$(".bin").forEach(bn=>bn.onclick=()=>{
        if(+bn.dataset.b===it[2]){if(!miss)first++;total++;miss=false;chime("out");at++;if(at>=items.length){$("#qbody").innerHTML=`<div class="nudge ok" style="text-align:center">All sorted! 🎉</div><button class="big" id="go">Next</button>`;$("#go").onclick=()=>{if(ri===rules.length-1)record("sortit",total?first/total:1);next()}}else show()}
        else{miss=true;bn.classList.add("shake");setTimeout(()=>bn.classList.remove("shake"),420);D().brave++;save();$("#nd").innerHTML=`<div class="nudge">Not yet! 💡 ${esc(rule.hint)}</div>`}
      });
    };
    stage(ri===0?"Which basket does each one belong in?":"New sorting rule! Look at the baskets.",``);show();
  });
};

/* ===== BODY HILLS ===== */
RUN.stretch=()=>{
  const b=band(),L=lvl("stretch"),secs=Math.min(16,{s:6,p:8,e:10}[b]+(L-1)*2),n=Math.min(8,{s:4,p:5,e:5}[b]+Math.floor(L/2));
  const poses=shuf(GT.POSES).slice(0,n);let feel;
  const steps=[()=>{stage("First, make some space around you. Move gently and stop if anything hurts. A grown-up can join you!",`<div class="center" style="font-size:4rem">🧘</div><button class="big" id="go">I have space!</button>`);$("#go").onclick=next}];
  poses.forEach((ps,i)=>steps.push(()=>{
    let left=secs;
    stage(ps.how,`<div class="center"><div style="font-size:5rem">${ps.e}</div><h2>${esc(ps.t)}</h2><div class="count-ring" id="cd">${left}</div></div><button class="big teal" id="go" disabled>Hold…</button>`);
    const tick=()=>{left--;const c=$("#cd");if(!c)return;c.textContent=left>0?left:"✓";if(left<=0){$("#go").disabled=false;$("#go").textContent=i<poses.length-1?"Next stretch":"All done!";chime("done")}else later(tick,1000)};
    later(tick,1000);$("#go").onclick=next;
  }));
  steps.push(()=>{stage("How does your body feel now?",`<div class="chips" id="bf">${GT.BODY_FEEL.map(f=>`<button class="chip" data-v="${f.k}">${f.e} ${f.t}</button>`).join("")}</div><button class="big" id="go" disabled>Next</button>`);chipPick($("#bf"),v=>{feel=v;$("#go").disabled=false});$("#go").onclick=()=>{D().bodyfeel.push({d:today(),a:"stretch",f:feel});record("stretch",1);next()}});
  return steps;
};

RUN.moves=()=>{
  const b=band(),L=lvl("moves"),reps={s:4,p:6,e:8}[b]+2*(L-1);
  const pool=[...GT.MOVES,...packs().moves.filter(m=>!m.band||m.band===b)];
  const cards=shuf(pool).slice(0,3);
  const steps=[()=>{stage("Find a safe, open space with no furniture nearby. Move at your own pace and have a grown-up nearby!",`<div class="center" style="font-size:4rem">🦘</div><button class="big" id="go">I have space!</button>`);$("#go").onclick=next}];
  cards.forEach((mv,i)=>steps.push(()=>{
    const last=i===cards.length-1;
    if(mv.timed){
      let left=(mv.secs||10)+(L-1)*2;
      stage(mv.how,`<div class="center"><div style="font-size:5rem">${mv.e}</div><h2>${esc(mv.name)}</h2><div class="count-ring" id="cd">${left}</div></div><button class="big teal" id="go" disabled>Balance…</button>`);
      const tick=()=>{left--;const c=$("#cd");if(!c)return;c.textContent=left>0?left:"✓";if(left<=0){$("#go").disabled=false;$("#go").textContent=last?"All done!":"Next move";chime("done")}else later(tick,1000)};
      later(tick,1000);$("#go").onclick=next;return;
    }
    let n=0,lastT=0;
    stage(mv.how,`<div class="center"><button class="repbtn" id="rb" aria-label="Count one"><span>${esc(mv.e)}</span></button><h2>${esc(mv.name)}</h2><div class="count-ring" id="cn">0 / ${reps}</div><div id="nd"></div></div><button class="big" id="go" hidden>${last?"All done!":"Next move"}</button>`);
    $("#rb").onclick=()=>{
      const t=Date.now();if(t-lastT<450){$("#nd").innerHTML=`<div class="nudge">Nice and steady! Do the move, then tap 🐢</div>`;return}
      lastT=t;n++;$("#cn").textContent=`${n} / ${reps}`;tone(300+n*30,.25,.08);
      const rb=$("#rb");rb.classList.remove("bounce");void rb.offsetWidth;rb.classList.add("bounce");
      if(n>=reps){$("#rb").disabled=true;$("#nd").innerHTML=`<div class="nudge ok">You did ${reps} ${esc(mv.unit||"reps")}! 💪</div>`;chime("done");$("#go").hidden=false;$("#go").onclick=last?()=>{record("moves",1);next()}:next}
    };
  }));
  return steps;
};

RUN.beat=()=>{
  const b=band(),L=Math.min(b==="s"?3:5,lvl("beat")),R=3,unit=b==="s"?760:640;let ok=0;
  const mk=r=>()=>{
    const gaps=pick(GT.BEATS[Math.max(0,Math.min(4,L-1+(r===2&&L<5?1:0)))]),N=gaps.length+1;
    const times=[0];gaps.forEach(g=>times.push(times[times.length-1]+g*unit));
    const sum=gaps.reduce((a,c)=>a+c,0);let taps=[],ready=false,tries=0,idle=null;
    stage(r===0?"Listen to the beat. Then tap it back on the drum!":`Round ${r+1}: a new rhythm!`,`<div class="beatdots" id="bd">${times.map(()=>`<i></i>`).join("")}</div><div class="center"><button class="pad2" id="pd" aria-label="Drum"><span>🥁</span></button></div><div id="nd" class="nudge" style="text-align:center">Listen…</div><div class="row" style="justify-content:center"><button class="ghost" id="lis">👂 Listen again</button><button class="ghost" id="snd">${S.settings.sound?"🔊 Sound on":"🔇 Sound off"}</button><button class="ghost" id="bstay" hidden>⏸ Stay</button></div><button class="big" id="go" hidden>Next</button>`);
    const pad=$("#pd"),dotsEl=$$("#bd i");
    const hit=()=>{pad.classList.remove("bounce");void pad.offsetWidth;pad.classList.add("bounce");tone(220,.25,.14);try{navigator.vibrate&&navigator.vibrate(15)}catch(e){}};
    /* a green dot for every tap that matches the beat (an orange one when it does not) */
    const mark=k=>{
      const d=dotsEl[k];if(!d)return;
      let okTap=true;
      if(k>0){const exp=gaps[k-1]*unit,act=taps[k]-taps[k-1];okTap=Math.abs(act-exp)<=Math.max(140,exp*.3)}
      d.classList.remove("ok","miss");void d.offsetWidth;d.classList.add(okTap?"ok":"miss");
      if(k<N-1)$("#nd").textContent=okTap?`Nice! ${k+1} of ${N}. Keep going!`:"Not quite that one. Keep the beat going!";
    };
    /* after a matched rhythm the Next button moves on by itself, with a thin line showing the time left (Stay holds it) */
    const beatAuto=adv=>{
      const go=$("#go"),stay=$("#bstay"),bd=$("#bd");if(bd)bd.classList.add("win");
      if(S.settings.autoNext===false)return;
      const ms=b==="s"?3600:2800;let t=0,waited=0;
      go.classList.add("bt-auto");go.style.setProperty("--auto",ms+"ms");
      if(stay){stay.hidden=false;stay.onclick=()=>{clearTimeout(t);go.classList.remove("bt-auto");stay.hidden=true;$("#nd").textContent="Take your time. Tap Next when you are ready."}}
      const fire=()=>{
        if(!go.isConnected)return;
        let sp=false;try{sp=!!(window.speechSynthesis&&window.speechSynthesis.speaking)}catch(e){}
        if(sp&&waited<6000){waited+=300;t=later(fire,300);return}
        adv();
      };
      t=later(fire,ms);
    };
    const listen=()=>{ready=false;taps=[];dotsEl.forEach(x=>x.classList.remove("on","ok","miss"));const bd0=$("#bd");if(bd0)bd0.classList.remove("win");$("#nd").className="nudge";$("#nd").textContent="Listen…";
      times.forEach((t,i)=>later(()=>{dotsEl[i].classList.add("on");hit()},500+t));
      later(()=>{ready=true;dotsEl.forEach(x=>x.classList.remove("on"));$("#nd").textContent=`Your turn! Tap ${N} beats.`},500+times[times.length-1]+600)};
    const evaluate=()=>{
      ready=false;
      const expGaps=gaps.map(g=>g*unit),actGaps=[];
      for(let i=1;i<N;i++)actGaps.push(taps[i]-taps[i-1]);
      const tempo=actGaps.reduce((a,c)=>a+c,0)/sum;
      let good=tempo>=unit*.55&&tempo<=unit*1.7,tooFast=tempo<unit*.55,tooSlow=tempo>unit*1.7;
      for(let i=0;i<actGaps.length;i++){const exp=expGaps[i],act=actGaps[i];if(Math.abs(act-exp)>Math.max(140,exp*.3))good=false}
      if(good){if(!tries)ok++;$("#nd").className="nudge ok";$("#nd").textContent="You matched the rhythm! 🎉";chime("done");$("#go").hidden=false;const adv=r===R-1?()=>{record("beat",ok/R);next()}:next;$("#go").onclick=adv;beatAuto(adv)}
      else{tries++;D().brave++;save();$("#nd").className="nudge";$("#nd").textContent=tooFast?"A little too fast. Listen again and keep the same speed. 🐢":tooSlow?"A little too slow. Listen again and keep the same speed. 🐇":"Not yet! Listen again for the pattern, then try 💪";later(listen,1300)}
    };
    pad.onpointerdown=e=>{e.preventDefault();if(!ready)return;hit();taps.push(performance.now());clearTimeout(idle);mark(taps.length-1);
      if(taps.length>=N)evaluate();else idle=later(()=>{taps=[];dotsEl.forEach(x=>x.classList.remove("ok","miss"));$("#nd").textContent=`Take your time. Tap all ${N} beats, then I will check!`},3200)};
    $("#lis").onclick=listen;
    $("#snd").onclick=()=>{S.settings.sound=!S.settings.sound;save();$("#snd").textContent=S.settings.sound?"🔊 Sound on":"🔇 Sound off"};
    later(listen,300);
  };
  return Array.from({length:R},(_,r)=>mk(r));
};

/* ---------- treasures & completion ---------- */
const TREAS=[
 {id:"first",e:"🏮",t:"First Lantern",d:"Light your first lantern",ok:d=>Object.keys(d.done).length>=1},
 {id:"heart",e:"💗",t:"Heart Cove Hero",d:"Light every lantern in Heart Cove",ok:d=>GT.REGIONS[0].quests.every(q=>d.done[q])},
 {id:"mind",e:"🧠",t:"Mind Meadow Master",d:"Light every lantern in Mind Meadow",ok:d=>GT.REGIONS[1].quests.every(q=>d.done[q])},
 {id:"body",e:"💪",t:"Body Hills Champion",d:"Light every lantern in Body Hills",ok:d=>GT.REGIONS[2].quests.every(q=>d.done[q])},
 {id:"all",e:"🎆",t:"Firefly Festival",d:"Light every lantern",ok:d=>Object.keys(d.done).length>=TOTAL},
 {id:"breaths",e:"🫧",t:"Bubble Blower",d:"Take 10 calm breaths",ok:d=>d.breaths>=10},
 {id:"wonders",e:"💭",t:"Wonder Collector",d:"Save 5 wonders",ok:d=>d.wonders.length>=5},
 {id:"brave",e:"💪",t:"Brave Tries",d:"Try again 10 times",ok:d=>d.brave>=10},
 {id:"glow",e:"✨",t:"Glow Days",d:"Visit on 3 different days",ok:d=>d.visits.length>=3},
 {id:"teach",e:"🤝",t:"Little Teacher",d:"Teach Glim 3 times",ok:d=>d.teachings.length>=3},
 {id:"kind",e:"💞",t:"Kind Heart",d:"Finish 2 kindness missions",ok:d=>(d.kind&&d.kind.count>=2)},
 {id:"thanks",e:"🫙",t:"Thank-You Jar",d:"Fill the jar 3 times",ok:d=>d.gratitude.length>=3},
 {id:"lvl3",e:"🚀",t:"Level 3",d:"Reach level 3 in any game",ok:d=>Object.values(d.skill).some(s=>s.lvl>=3)},
 {id:"mover",e:"🏃",t:"Mover",d:"Move your body 5 times",ok:d=>d.bodyfeel.length>=5||["stretch","moves","beat"].reduce((a,q)=>a+((d.done[q]||{}).count||0),0)>=5}
];
function checkTreasures(){const d=D(),fresh=[];TREAS.forEach(t=>{if(!d.treasures.includes(t.id)&&t.ok(d)){d.treasures.push(t.id);fresh.push(t)}});if(fresh.length)save();return fresh}
/* start a quest from a button that is not on the map (Today's trail, Play this again): if Adventure style is on for this explorer it opens as an adventure, otherwise as the classic quest, exactly like tapping its island on the map */
function playQuest(id){try{if(window.GTQuestHost)window.GTQuestHost.armed={id,t:Date.now()}}catch(e){}go("quest",id)}
function complete(){
  const q=Q.q,d=D(),t=today();
  const rec=d.done[q.id]||(d.done[q.id]={count:0,last:null});
  rec.count++;let earned=0;if(rec.last!==t){earned=3;d.stars+=3}rec.last=t;
  const dl=ensureDaily();let dailyMsg="";
  if(dl.ids.includes(q.id)&&!dl.got.includes(q.id)){dl.got.push(q.id);if(dl.got.length===3&&!dl.bonus){dl.bonus=true;d.stars+=3;dailyMsg="🌟 Today's Trail complete! +3 bonus stars"}}
  const reg=GT.REGIONS.find(r=>r.quests.includes(q.id));let regMsg="";
  if(reg&&reg.quests.every(x=>d.done[x])&&!d.regions.includes(reg.id)){d.regions.push(reg.id);regMsg=`${reg.emoji} You lit every lantern in ${reg.title}!`}
  save();
  if(window.GTLog)window.GTLog.add("quest_done",q.id,{stars:earned});if(window.GTRewards)window.GTRewards.sync();
  const fresh=checkTreasures();
  const nxId=dl.ids.find(id=>!dl.got.includes(id)),nq=nxId?QUEST(nxId):GT.QUESTS.find(x=>!d.done[x.id]);
  chime("done");confetti();clearTimers();
  $("#view").innerHTML=`<div class="center"><div style="display:flex;justify-content:center">${GLIM()}</div><h1>Lantern lit! 🏮</h1>
  ${earned?`<div class="stars" aria-label="3 stars">⭐⭐⭐</div>`:`<p class="muted">You already earned today's stars. Practice makes it easier!</p>`}
  ${dailyMsg?`<div class="nudge ok" style="margin:10px 0">${dailyMsg}</div>`:""}${regMsg?`<div class="nudge ok" style="margin:10px 0">${regMsg}</div>`:""}
  <div class="card" style="margin:14px 0;text-align:left"><b>${q.emoji} You practiced:</b><br>${esc(kidSkill(q))}</div>
  ${fresh.map(f=>`<div class="tre" style="margin-bottom:8px;text-align:left"><span>${f.e}</span><div><b>New treasure: ${f.t}</b><br><small class="muted">${f.d}</small></div></div>`).join("")}
  <button class="big" id="mapb">Back to the map</button>
  ${nq?`<button class="big teal" id="nxt">${nxId?"Today's trail":"Next"}: ${nq.emoji} ${nq.title}</button>`:""}
  <button class="ghost" id="again" style="margin-top:12px">Play this again</button></div>`;
  $("#mapb").onclick=()=>go("map");
  const n=$("#nxt");if(n)n.onclick=()=>playQuest(nq.id);
  $("#again").onclick=()=>playQuest(q.id);
  if(readOn()){const parts=["Lantern lit! You practiced "+kidSkill(q),dailyMsg,regMsg].concat(fresh.map(f=>"New treasure: "+f.t+"."));speak(parts.filter(Boolean).join(" "))}
}

/* ---------- play ---------- */
function gameRoom(){
  const L=window.GTGames||[];if(!L.length)return"";
  return `<h2 style="margin-top:22px">🎮 Game Room</h2><p class="muted">Short games that grow with you.</p><div class="tiles">${L.map(g=>`<button class="tile" data-s="g:${g.id}"><span>${g.emoji}</span>${esc(g.title)}<small class="muted">${esc(g.skill)}</small></button>`).join("")}</div>`;
}
function runGame(id){
  const g=(window.GTGames||[]).find(x=>x.id===id);if(!g)return go("play");
  const v=$("#view");
  v.innerHTML=`<div class="qbar"><button class="qbtn" id="pb" aria-label="Back">←</button><h2 style="margin:0;flex:1">${g.emoji} ${esc(g.title)}</h2></div><div id="gbox"></div>`;
  $("#pb").onclick=()=>go("play");
  g.run($("#gbox"),window.GT_API);
}
function viewPlay(sub){
  const v=$("#view");
  if(sub==="bubble"){
    v.innerHTML=`<div class="qbar"><button class="qbtn" id="pb" aria-label="Back">←</button><h2 style="margin:0;flex:1">Calm Bubble</h2></div>`+bubbleHTML;
    $("#pb").onclick=()=>go("play");
    runBubble({cycles:5,secs:band()==="s"?3:4,onDone:()=>{D().breaths+=5;save();toast("Nice calm breaths 🫧");go("play")}});return;
  }
  if(sub==="pattern"){
    const L=1+Math.floor(Math.random()*Math.max(1,lvl("tryagain")));const pz=genPuzzle(band(),L);
    v.innerHTML=`<div class="qbar"><button class="qbtn" id="pb" aria-label="Back">←</button><h2 style="margin:0;flex:1">Pattern Play</h2></div>`+puzzleHTML(pz);
    $("#pb").onclick=()=>go("play");
    puzzleBind(pz,()=>{$("#go").textContent="Another one!";$("#go").onclick=()=>go("play","pattern")});return;
  }
  if(sub&&sub.indexOf("g:")===0)return runGame(sub.slice(2));
  if(sub==="calm")return viewCalm();
  if(sub==="doodle")return viewDoodle();
  v.innerHTML=`<h1>Play 🎈</h1><p class="muted">Free play. No stars, no rush.</p><div class="tiles"><button class="tile" data-s="calm"><span>🧰</span>Calm Corner</button><button class="tile" data-s="bubble"><span>🫧</span>Calm Bubble</button><button class="tile" data-s="pattern"><span>🧩</span>Pattern Play</button><button class="tile" data-s="doodle"><span>🎨</span>Doodle Pad</button></div>${gameRoom()}`;
  $$(".tile").forEach(t=>t.onclick=()=>go("play",t.dataset.s));
}
function viewCalm(){
  const v=$("#view"),d=D(),mine=GT.TOOLBOX.filter(t=>d.toolbox.includes(t.k));
  v.innerHTML=`<div class="qbar"><button class="qbtn" id="pb" aria-label="Back">←</button><h2 style="margin:0;flex:1">Calm Corner 🧰</h2></div>
  ${mine.length?`<p class="muted">Your tools for big feelings. Pick one to try!</p><div class="grid">${mine.map(t=>`<button class="tile tool" data-k="${t.k}"><span>${t.e}</span>${t.t}</button>`).join("")}</div>`:`<div class="card center"><div style="font-size:3rem">🕵️</div><p>Your toolbox is empty. Visit <b>Feelings Detective</b> on the map to fill it!</p><button class="big" id="gd">Go to Feelings Detective</button></div>`}`;
  $("#pb").onclick=()=>go("play");
  const g=$("#gd");if(g)g.onclick=()=>playQuest("nameit");
  $$(".tool").forEach(b=>b.onclick=()=>{if(b.dataset.k==="breath")go("play","bubble");else toast(GT.TOOLBOX.find(t=>t.k===b.dataset.k).t+". Give it a try now! 💛")});
}
function viewDoodle(){
  const v=$("#view"),COLORS=["#3b2f55","#ef4444","#fb923c","#facc15","#22c55e","#3b82f6","#a855f7","#ec4899"];
  let color=COLORS[0],size=8,drawing=false,last=null;const undo=[];
  v.innerHTML=`<div class="qbar"><button class="qbtn" id="pb" aria-label="Back">←</button><h2 style="margin:0;flex:1">Doodle Pad</h2></div>
  <canvas class="pad" id="pad" width="420" height="420" aria-label="Drawing pad"></canvas>
  <div class="swatches" id="sws">${COLORS.map((c,i)=>`<button class="sw ${i?"":"on"}" data-c="${c}" style="background:${c}" aria-label="Color ${i+1}"></button>`).join("")}</div>
  <div class="row" style="justify-content:center"><button class="ghost" id="du">↩ Undo</button><button class="ghost" id="dc">🧽 Clear</button><button class="ghost" id="ds">✏️ Brush: Medium</button></div>
  <button class="big" id="dsave">Save my doodle</button>`;
  const cv=$("#pad"),cx=cv.getContext("2d",{willReadFrequently:true});cx.fillStyle="#fff";cx.fillRect(0,0,420,420);cx.lineCap="round";cx.lineJoin="round";
  const snap=()=>{undo.push(cx.getImageData(0,0,420,420));if(undo.length>8)undo.shift()};
  const pos=e=>{const r=cv.getBoundingClientRect();return [(e.clientX-r.left)*cv.width/r.width,(e.clientY-r.top)*cv.height/r.height]};
  cv.onpointerdown=e=>{e.preventDefault();cv.setPointerCapture(e.pointerId);snap();drawing=true;last=pos(e);cx.fillStyle=color;cx.beginPath();cx.arc(last[0],last[1],size/2,0,7);cx.fill()};
  cv.onpointermove=e=>{if(!drawing)return;const p=pos(e);cx.strokeStyle=color;cx.lineWidth=size;cx.beginPath();cx.moveTo(last[0],last[1]);cx.lineTo(p[0],p[1]);cx.stroke();last=p};
  cv.onpointerup=cv.onpointercancel=()=>{drawing=false};
  $$("#sws .sw").forEach(b=>b.onclick=()=>{$$("#sws .sw").forEach(x=>x.classList.remove("on"));b.classList.add("on");color=b.dataset.c});
  $("#du").onclick=()=>{const s=undo.pop();if(s)cx.putImageData(s,0,0)};
  $("#dc").onclick=()=>{snap();cx.fillStyle="#fff";cx.fillRect(0,0,420,420)};
  const sizes=[[4,"Thin"],[8,"Medium"],[16,"Thick"]];let si=1;
  $("#ds").onclick=()=>{si=(si+1)%3;size=sizes[si][0];$("#ds").textContent="✏️ Brush: "+sizes[si][1]};
  $("#dsave").onclick=()=>{const d=D();d.doodles.push({d:today(),img:cv.toDataURL("image/png")});if(d.doodles.length>12)d.doodles.shift();save();toast("Saved to your Journal 🎨")};
  $("#pb").onclick=()=>go("play");
}

/* ---------- journal ---------- */
function viewJournal(){
  const v=$("#view"),d=D(),tabs=[["wonders","💭 Wonders"],["feelings","😊 Feelings"],["thanks","🫙 Thanks"],["teach","🤝 Teaching"],["doodles","🎨 Doodles"]];
  let body="";
  if(tab==="wonders")body=d.wonders.length?d.wonders.slice().reverse().map(w=>`<div class="item"><b>💭 ${esc(w.q)}</b>${w.guess?`<br>My guess: ${esc(w.guess)}`:""}<small>${esc((w.how||[]).join(", "))} · ${w.d}</small></div>`).join(""):`<p class="muted">Your Wonder Jar is empty. Visit the Wonder island to fill it!</p>`;
  if(tab==="feelings"){
    const a=d.feelings.slice().reverse().map(f=>`<div class="item"><span style="font-size:1.8rem">${f.b} → ${f.a}</span><small>After breathing · ${f.d}</small></div>`);
    const c=d.bodyfeel.slice().reverse().map(f=>{const bf=GT.BODY_FEEL.find(x=>x.k===f.f)||{e:"🙂",t:f.f};return `<div class="item"><span style="font-size:1.6rem">${bf.e}</span> After stretching: ${esc(bf.t)}<small>${f.d}</small></div>`});
    body=[...a,...c].join("")||`<p class="muted">Breathe or stretch with Glim to start your feelings log.</p>`;
  }
  if(tab==="thanks")body=d.gratitude.length?d.gratitude.slice().reverse().map(g=>`<div class="item"><b>🫙 ${esc(g.p)}</b><br>${g.items.map(esc).join("<br>")}<small>${g.d}</small></div>`).join(""):`<p class="muted">Fill the Thank-You Jar to see your thanks here.</p>`;
  if(tab==="teach")body=d.teachings.length?d.teachings.slice().reverse().map(t=>`<div class="item"><b>🤝 ${esc(t.topic)}</b><br>${esc(t.text)}${t.answer?`<br><i>${esc(t.follow)}</i> ${esc(t.answer)}`:""}<small>${t.d}</small></div>`).join(""):`<p class="muted">Teach Glim something to see it here.</p>`;
  if(tab==="doodles")body=d.doodles.length?`<div class="doodles">${d.doodles.slice().reverse().map(x=>`<img src="${x.img}" alt="Doodle from ${x.d}">`).join("")}</div>`:`<p class="muted">Draw something in Play → Doodle Pad.</p>`;
  v.innerHTML=`<h1>My Journal 📖</h1><div class="tabs" role="tablist">${tabs.map(([k,l])=>`<button class="tab ${tab===k?"on":""}" data-t="${k}">${l}</button>`).join("")}</div>${body}`;
  $$(".tab").forEach(b=>b.onclick=()=>{tab=b.dataset.t;viewJournal()});
}


/* ---------- Story Nook ---------- */
const NOOKBOOKS=[
 {id:"n1",band:"s",emoji:"🌙",title:"The Sleepy Star",pages:["Little Star was sleepy.","\"Time to rest,\" said Moon.","Star blinked once.","Star blinked twice.","\"Goodnight, Moon,\" said Star.","Moon smiled.","The sky was quiet.","Little Star slept.","In the morning, Star woke up.","\"Hello, Sun!\" said Star."]},
 {id:"n2",band:"s",emoji:"🐸",title:"Frog Finds a Friend",pages:["Frog sat by the pond.","\"I am lonely,\" said Frog.","A ladybug landed nearby.","\"Hello!\" said Frog.","\"Hello!\" said Ladybug.","They played in the grass.","They watched the clouds.","\"Will you be my friend?\" asked Frog.","\"Yes!\" said Ladybug.","Frog smiled all day."]},
 {id:"n3",band:"p",emoji:"🧁",title:"The Missing Cupcake",pages:["Mia baked six cupcakes.","She put them on a plate.","Later, only five were left.","\"Where did it go?\" asked Mia.","Her dog wagged his tail.","Mia looked under the table.","She looked behind the sofa.","There was frosting on his nose!","\"You ate it!\" Mia laughed.","\"Sorry,\" said Dog.","Mia gave him a tiny piece.","They shared the last cupcake."]},
 {id:"n4",band:"p",emoji:"🌦️",title:"The Rainy Day Plan",pages:["It rained all morning.","Sam wanted to play outside.","\"We can make a plan,\" said Dad.","They built a blanket fort.","They made paper boats.","They floated them in a bowl.","Sam told a story about a brave boat.","The rain tapped on the window.","\"Rainy days can be fun,\" said Sam.","When the sun came out, they jumped in puddles."]},
 {id:"n5",band:"e",emoji:"🔭",title:"The Map to Nowhere",pages:["Leo found an old map in the attic.","It showed a path, a river, and a big X.","\"Let's follow it,\" said Leo.","His sister Ava grabbed a flashlight.","They walked past the garden gate.","The path led to the creek.","A wooden sign said, \"Turn where the willow bends.\"","They turned at the old willow tree.","There was no treasure chest.","There was a small box instead.","Inside were seeds and a note.","\"Plant these. The real treasure grows,\" it said.","Leo and Ava planted the seeds.","Weeks later, bright flowers opened.","\"The treasure was the garden,\" said Ava.","Leo smiled. \"And the adventure.\""]},
 {id:"n6",band:"e",emoji:"🐢",title:"The Slowest Racer",pages:["Everyone laughed when Tobi the turtle joined the race.","\"You are too slow!\" said Rabbit.","Tobi looked at the long hill.","He did not quit.","He took one steady step.","Then another.","Rabbit raced ahead, but stopped to rest.","Tobi kept going.","The sun climbed higher.","Tobi reached the top of the hill.","At the finish line, everyone cheered.","\"You finished!\" said Rabbit.","\"Slow can still finish,\" said Tobi.","From that day, Tobi was called The Steady Turtle."]}
];

/* ---------- Story Nook illustrations (emoji scenes) ---------- */
const SCENE_SIZE={s:"6rem",p:"4.5rem",e:"3.5rem"};
const NOOKART={
 n1:["🌟😴","🌙💬","🌟👀","🌟✨","🌙🌟💤","🌙😊","🌌🤫","🌟💤","🌅🌟","☀️👋"],
 n2:["🐸🌿","🐸😢","🐞🌼","🐸👋","🐞👋","🐸🐞🌱","🐸🐞☁️","🐸❓🐞","🐞💚","🐸😊"],
 n3:["👧🧁","🧁🧁🧁","🍽️🤔","❓🧁","🐶🐾","🔍🪑","🔍🛋️","🐶🍰","😂👉🐶","🐶🙏","🧁💛","🧁🤝🐶"],
 n4:["🌧️🏠","👦🪟","👨💡","🏰🛏️","📄⛵","🥣⛵","📖⛵","🌧️🪟","😊🌧️","☀️🌈💦"],
 n5:["🗺️🏚️","🗺️🛤️❌","🧭👦","👧🔦","🚪🌳","🌊🛤️","🪧🌳","🌳🔄","📦❓","📦","🌱📝","🌱📝","🧑‍🌾🌱","🌸🌼","🌻🌷","😊🗺️"],
 n6:["🐢🏁","😂🐰","🐢⛰️","💪🐢","🐢👣","🐢🐢","🐰💤","🐢🚶","☀️⬆️","🐢⛰️🎉","🎊🏁","🐰👏","🐢💛","🏅🐢"]
};
const SCENE_WORDS=[
 [/\b(star|stars|twinkl\w*)\b/i,"⭐"],[/\bmoon\b/i,"🌙"],[/\b(sun|sunny|sunrise)\b/i,"☀️"],[/\b(rain|rainy|puddles?)\b/i,"🌧️"],
 [/\b(cloud|clouds)\b/i,"☁️"],[/\brainbow\b/i,"🌈"],[/\bsnow\w*\b/i,"❄️"],[/\b(night|dark|bedtime)\b/i,"🌌"],[/\b(sleep\w*|dream\w*|yawn\w*)\b/i,"😴"],
 [/\b(light|lantern|glow\w*|shine|shin\w+|sparkl\w*)\b/i,"✨"],[/\b(tree|trees)\b/i,"🌳"],[/\b(forest|woods)\b/i,"🌲"],[/\b(flower|flowers|garden|petal\w*)\b/i,"🌸"],
 [/\b(seed|seeds|sprout\w*|plant\w*)\b/i,"🌱"],[/\b(mountain|hill|hills)\b/i,"⛰️"],[/\b(sea|ocean|wave|waves|river|creek|lake|pond|water)\b/i,"🌊"],
 [/\b(boat|boats|ship|sail\w*)\b/i,"⛵"],[/\b(house|home|door|window)\b/i,"🏠"],[/\b(book|books|story|read\w*)\b/i,"📖"],[/\b(music|song|sing\w*|dance\w*)\b/i,"🎵"],
 [/\b(cake|cupcake\w*|cookie\w*|bread)\b/i,"🧁"],[/\b(apple|apples|fruit)\b/i,"🍎"],[/\b(dog|puppy)\b/i,"🐶"],[/\b(cat|kitten)\b/i,"🐱"],
 [/\b(bird|birds|owl|duck)\b/i,"🐦"],[/\b(fish|fishes)\b/i,"🐟"],[/\b(frog|frogs)\b/i,"🐸"],[/\b(rabbit|bunny|hare)\b/i,"🐰"],[/\bbear\b/i,"🐻"],
 [/\b(turtle|tortoise)\b/i,"🐢"],[/\b(butterfl\w+|bee|bees|ladybug)\b/i,"🦋"],[/\b(fox)\b/i,"🦊"],[/\b(lion)\b/i,"🦁"],[/\b(elephant)\b/i,"🐘"],
 [/\b(friend|friends|together|share\w*|hug\w*)\b/i,"🤝"],[/\b(kind|kindness|love\w*|heart)\b/i,"💛"],[/\b(brave|courage|strong)\b/i,"🦁"],
 [/\b(happy|smile\w*|laugh\w*|giggl\w*|joy\w*)\b/i,"😊"],[/\b(sad|cry|cried|tears)\b/i,"😢"],[/\b(afraid|scared|worried|nervous)\b/i,"🫂"],
 [/\b(calm|quiet|peace\w*|breath\w*|gentle|gently)\b/i,"🌿"],[/\b(map|treasure|adventure|explor\w*)\b/i,"🗺️"],[/\b(race|win|won|finish\w*)\b/i,"🏁"],
 [/\b(morning|wake|woke)\b/i,"🌅"],[/\b(wind|breeze|kite)\b/i,"🪁"],[/\b(surprise|gift)\b/i,"🎁"]
];
const SCENE_BLOCK=/[\u00A9\u00AE\u2122💀☠🔪🗡🔫💣🩸👻🧟😈👹👺💩🍺🍷🍸🍹🍻🥃🚬💊🔞⚔🪓🧨]/gu;
function cleanScene(x){
  const m=String(x||"").replace(SCENE_BLOCK,"").match(/\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic}|\p{Emoji_Modifier})*/gu);
  return m?m.slice(0,3).join(""):"";
}
function sceneWords(t){
  const out=[];for(const [re,e] of SCENE_WORDS){if(re.test(t)&&!out.includes(e)){out.push(e);if(out.length===3)break}}
  return out.length?out.join(""):"✨";
}
function sceneFor(book,i){
  return (book.art&&book.art[i])||(NOOKART[book.id]&&NOOKART[book.id][i])||sceneWords(book.pages[i]||"");
}
let nookBook=null,nookSpeak=null;

/* ---------- kept stories (shared library, filtered by age band in viewNook) ---------- */
const MAX_KEPT=30;
function syncStories(){
  for(let i=NOOKBOOKS.length-1;i>=0;i--)if(NOOKBOOKS[i].made)NOOKBOOKS.splice(i,1);
  (Array.isArray(S.stories)?S.stories:[]).slice().reverse().forEach(b=>{if(b&&Array.isArray(b.pages)&&b.pages.length)NOOKBOOKS.unshift(Object.assign({},b,{made:true}))});
}
function keepStory(book){
  if(book.kept)return;
  const before=Array.isArray(S.stories)?S.stories.slice():[];
  const saved={id:book.id,band:book.band,emoji:book.emoji||"✨",title:book.title,pages:book.pages.slice(),art:(book.art||[]).slice(),made:true};
  S.stories=[saved].concat(before).slice(0,MAX_KEPT);
  try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){S.stories=before;toast("Storage is full. Ask a grown-up to export and reset.");return}
  book.kept=true;syncStories();if(window.GTLog)window.GTLog.add("story_kept",book.title);
  const k=$("#keep");if(k){k.textContent="Kept ✓";k.disabled=true}
  toast("Story kept in your library ⭐");
  try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()}catch(e){}
}
function leaveNook(){
  stopNook();
  if(nookBook&&nookBook.draft&&!nookBook.kept)confirmBox("Leave without keeping this story? It will be lost.",()=>go("nook"));
  else go("nook");
}
function storiesHTML(){
  const L=Array.isArray(S.stories)?S.stories:[];
  return `<h3>Kept stories</h3><div class="card">${L.length?L.map(b=>`<div class="item"><b>${esc(b.emoji||"✨")} ${esc(b.title)}</b> (${GT.BANDS[b.band||"p"].label}, ${b.pages.length} pages)<br><button class="ghost danger" data-ks="${esc(b.id)}" style="margin-top:6px">Remove</button></div>`).join(""):'<p class="muted">No kept stories yet. After Glim makes a story, tap "Keep this story" to save it here and in Story Nook.</p>'}</div>`;
}
function bindStories(){
  $$("[data-ks]").forEach(b=>b.onclick=()=>confirmBox("Remove this story from the library?",()=>{
    S.stories=(S.stories||[]).filter(x=>x.id!==b.dataset.ks);save();syncStories();viewGrown()}));
}
syncStories();
function viewNook(){
  const v=$("#view"),b=band();
  const books=NOOKBOOKS.filter(x=>x.band===b);
  v.innerHTML=`<h1>Story Nook 📚</h1><p class="muted">Short stories to read together. Tap a book to begin.</p>
  <div class="tiles">${books.map(x=>`<button class="tile" data-id="${x.id}"><span>${x.emoji}</span>${esc(x.title)}<small class="muted">${x.pages.length} pages${x.made?" · ✨ made by Glim":""}</small></button>`).join("")}</div>
  <div class="card center" style="margin-top:16px"><div style="font-size:3rem">✨</div><h2>Make a Story</h2><p class="muted">With a grown-up, make a brand-new story on this device.</p><button class="big" id="mk">Make a story</button></div>`;
  $$(".tile").forEach(t=>t.onclick=()=>openNookBook(NOOKBOOKS.find(x=>x.id===t.dataset.id)));
  $("#mk").onclick=()=>gate();
}
function openNookBook(book){
  nookBook=book;view="nookRead";chrome();
  const v=$("#view");
  v.innerHTML=`<div class="qbar"><button class="qbtn" id="pb" aria-label="Back">←</button><h2 style="margin:0;flex:1">${esc(book.title)}</h2></div>
  <div class="reader" id="reader"></div>
  <div class="row" style="justify-content:center;margin-top:12px"><button class="big teal" id="read">Read aloud</button><button class="ghost" id="stop">Stop</button><button class="ghost" id="next">Next page</button></div>
  <p class="center muted" style="margin-top:10px">Tap any word to hear it.</p>`;
  $("#pb").onclick=leaveNook;
  $("#read").onclick=()=>readNookPage();
  $("#stop").onclick=stopNook;
  $("#next").onclick=()=>{stopNook();nookPage=Math.min(nookPage+1,book.pages.length-1);showNookPage()};
  nookPage=0;showNookPage();
  if(book.draft){const kr=document.createElement("div");kr.className="row";kr.style.cssText="justify-content:center;margin-top:12px";kr.innerHTML='<button class="big" id="keep">Keep this story ⭐</button>';v.appendChild(kr);$("#keep").onclick=()=>keepStory(book)}
  if(readOn())later(readNookPage,400);
}
let nookPage=0;
function showNookPage(){
  const book=nookBook;if(!book)return;
  const text=book.pages[nookPage]||"";
  const words=text.split(/(\s+)/);
  $("#reader").innerHTML=`<div class="page"><div class="scene" aria-hidden="true" style="--sz:${SCENE_SIZE[band()]||"4.5rem"};--sc:hsl(${(nookPage*47)%360} 85% 92%)">${sceneFor(book,nookPage)}</div><p id="ptext">${words.map(w=>/^\s+$/.test(w)?w:`<span class="w" data-w="${esc(w)}">${esc(w)}</span>`).join("")}</p></div><small class="muted center" style="display:block;margin-top:8px">Page ${nookPage+1} of ${book.pages.length}</small>`;
  $$("#reader .w").forEach(s=>s.onclick=()=>{stopNook();speak(s.dataset.w)});
  $("#next").textContent=nookPage>=book.pages.length-1?"Back to books":"Next page";
  if(nookPage>=book.pages.length-1)$("#next").onclick=leaveNook;
}
function readNookPage(){
  const book=nookBook;if(!book)return;stopNook();
  const text=book.pages[nookPage]||"";
  if(!("speechSynthesis" in window)){toast("Read-aloud is not available on this device.");return}
  const spans=$$("#reader .w");let idx=0;
  const u=new SpeechSynthesisUtterance(text.replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/gu,""));
  u.rate=band()==="s"?.8:.9;u.pitch=1.1;
  u.onboundary=e=>{if(e.name==="word"||e.charIndex!==undefined){while(idx<spans.length-1&&text.indexOf(spans[idx].textContent,e.charIndex)>e.charIndex)idx++;spans.forEach(s=>s.classList.remove("now"));const s=spans[idx];if(s){s.classList.add("now");idx++}}};
  u.onend=()=>{spans.forEach(s=>s.classList.remove("now"));if(nookPage<book.pages.length-1){nookPage++;showNookPage();later(readNookPage,700)}};
  nookSpeak=u;speechSynthesis.speak(u);
}
function stopNook(){try{if("speechSynthesis" in window)speechSynthesis.cancel()}catch(e){}if(nookSpeak)nookSpeak=null}
/* AI story: grown-up starts it; child sees only the finished story */
function makeAIStory(topic){
  const p=prof();if(!p)return;
  const ai=S.settings.ai||{};
  if(!ai.model){toast("Ask a grown-up to connect Ollama in Grown-ups first.");return}
  if(window.GTStory&&window.GTStory.make)return window.GTStory.make(topic,{p,ai,fetch:ollamaFetch,open:openNookBook,clean:cleanScene,words:sceneWords,go,toast,view:$("#view")});
  const prompt=`Write a very short, gentle, original children's story for a child aged ${GT.BANDS[p.band].ages}. Topic: ${topic}. Use 6 very short pages, one simple sentence per page, and give each page a "scene" of 1 to 3 emoji that picture what happens on that page (animals, nature, objects, feelings only). Keep it kind, safe, hopeful, and free of violence, romance, scary events, brands, and adult themes. End with a calm, positive note. Return JSON only: {"title":"short title","pages":[{"text":"sentence","scene":"emoji"},{"text":"sentence","scene":"emoji"},{"text":"sentence","scene":"emoji"},{"text":"sentence","scene":"emoji"},{"text":"sentence","scene":"emoji"},{"text":"sentence","scene":"emoji"}]}`;
  const v=$("#view");v.innerHTML=`<div class="qbar"><button class="qbtn" id="pb" aria-label="Back">←</button><h2 style="margin:0;flex:1">Making a story…</h2></div><div class="card center"><div style="font-size:4rem">✨</div><p class="muted">Glim is writing a little story. This can take a minute.</p></div>`;
  $("#pb").onclick=()=>go("nook");
  ollamaFetch("/api/chat",{model:ai.model,stream:false,format:"json",messages:[{role:"user",content:prompt}],options:{temperature:.7}}).then(j=>{
    const raw=aiParse(j.message.content);const title=String(raw.title||"A New Story").slice(0,50);
    const items=(aiList(raw,["pages","story","sentences","scenes","paragraphs"])||[]).map(x=>(x&&typeof x==="object")?{t:String(x.text||x.sentence||"").trim(),a:cleanScene(x.scene)}:{t:String(x).trim(),a:""}).filter(x=>x.t&&x.t.length<220).slice(0,8);
    const pages=items.map(x=>x.t),art=items.map(x=>x.a||sceneWords(x.t));
    if(pages.length<3)throw new Error("The story was too short.");
    const book={id:"ai"+Date.now(),band:p.band,emoji:"✨",title,pages,art};
    book.draft=true;openNookBook(book);
  }).catch(e=>{toast("Could not make the story. "+e.message);go("nook")});
}

/* ---------- garden ---------- */
function viewPet(sub){const P=window.GTPet;if(!P){go("map");return}P.view($("#view"),window.GT_API,sub)}
function viewGarden(){
  const v=$("#view"),d=D();
  const reg=GT.REGIONS.map(r=>`<h2 style="margin-top:18px">${r.emoji} ${r.title}</h2><div class="garden">${r.quests.map(id=>{const q=QUEST(id),c=(d.done[id]||{}).count||0,g=c===0?"🟫":c===1?"🌱":c===2?"🌿":q.flower,sk=d.skill[id];return `<div class="plot"><div class="pl" aria-hidden="true">${g}</div><small>${q.title}${sk&&sk.plays&&ADAPT.includes(id)?` · Lv ${sk.lvl}`:""}</small></div>`}).join("")}</div>`).join("");
  v.innerHTML=`<div class="qbar"><button class="qbtn" onclick="GT_API.go('pet')" aria-label="Back to Pet House">←</button><h1 style="margin:0;flex:1">My Garden 🌻</h1></div><p class="muted">Each time you practice a skill, its plant grows.</p>${reg}
  <h2 style="margin-top:22px">My Treasures</h2><div class="grid">${TREAS.map(t=>{const on=d.treasures.includes(t.id);return `<div class="tre ${on?"":"off"}"><span>${t.e}</span><div><b>${t.t}</b><br><small class="muted">${t.d}</small></div></div>`}).join("")}</div>
  <h2 style="margin-top:22px">My Numbers</h2><div class="row"><span class="pill">⭐ ${d.stars} stars earned</span><span class="pill">🫧 ${d.breaths} breaths</span><span class="pill">💪 ${d.brave} brave tries</span><span class="pill">💭 ${d.wonders.length} wonders</span><span class="pill">💞 ${d.kind.count||0} kind acts</span></div>`;
}

/* ---------- grown-ups ---------- */
const BLOCK=/\b(kill|death|die|dead|blood|gun|weapon|sex|drug|alcohol|beer|wine|hate|stupid|dumb|suicide|knife|punch|hurt yourself|scary monster)\b/i;
const MOVE_BLOCK=/(flip|somersault|handstand|cartwheel|climb|dizzy|hold your breath|spin|run indoors|from a height|jump off|stairs|couch|furniture|bed)/i;
const clean=(s,max)=>String(s==null?"":s).replace(/<[^>]*>/g,"").replace(/\s+/g," ").trim().slice(0,max);
const FEEL_KEYS=GT.FEEL_WORDS.map(f=>f.k);
/* Tolerant reading of what a local model sends back: aijson.js does the work (any wrapper key, a single item, code fences). */
const aiParse=t=>window.GTAIJson?window.GTAIJson.parse(t):JSON.parse(t);
const AI_KEYS={chains:["title","steps"],scenarios:["t","ok"],wonders:["q"],moves:["name","how"]};
const aiList=(raw,hints,type)=>window.GTAIJson?window.GTAIJson.list(raw,hints,AI_KEYS[type]||[]):(Array.isArray(raw)?raw:(raw&&Array.isArray(raw.items)?raw.items:null));
const aiSeen=raw=>window.GTAIJson?" (it sent "+window.GTAIJson.seen(raw)+"). Try again, or pick a bigger model":"";
function aiChainSteps(it){
  const one=o=>{
    if(!o||typeof o!=="object")return null;
    const q0=o.q||o.question||o.why||o.ask;if(!q0)return null;
    let q=clean(q0,100);if(q&&!/\?$/.test(q))q=q.replace(/[.!]+$/,"")+"?";
    return {q,a:clean(o.a||o.answer||o.reply||o.because,260)};
  };
  const optsOf=s=>{
    if(Array.isArray(s))return s;
    if(s&&typeof s==="object"){const k=["opts","options","questions","choices"].find(x=>Array.isArray(s[x]));if(k)return s[k];if(s.q||s.question)return [s]}
    return [];
  };
  let raw=it.steps||it.levels||it.trail||[];if(!Array.isArray(raw))raw=[];
  let groups=raw.map(optsOf);
  if(groups.length>=6&&groups.every(g=>g.length===1))groups=[0,1,2].map(i=>[groups[i*2][0],groups[i*2+1][0]]);
  return groups.slice(0,3).map(g=>({opts:g.slice(0,2).map(one).filter(Boolean)}));
}
function validate(type,raw,bd){
  const arr=aiList(raw,["items","ideas","suggestions","trails","why_trails","chains","cards","questions","situations","activities","moves",type],type);
  if(!arr)throw new Error("The model did not return a list"+aiSeen(raw));
  const out=[],aiWhy=[];
  arr.forEach(it=>{
    try{
      if(type==="chains"){
        const steps=aiChainSteps(it).filter(s=>s.opts.length);
        const okOpt=o=>o.q.endsWith("?")&&o.q.length>=8&&o.a.length>=12;
        const st3=steps.slice(0,3).map(s=>({opts:s.opts.map(o=>okOpt(o)?o:null).filter(Boolean)}));
        const item={e:clean(it.emoji||it.e,4)||"💡",title:clean(it.title||it.name,40),start:clean(it.start||it.statement||it.fact,100),steps:st3};
        const need=bd==="s"?2:3;
        const bad=steps.length<need?"a trail had fewer than "+need+" steps":st3.some(s=>!s.opts.length)?"a step had no question ending with ? and a full answer":!item.title?"a trail had no title":!item.start?"a trail had no starting sentence":"";
        if(!bad)out.push(item);else aiWhy.push(bad);
      }else if(type==="scenarios"){
        const ok=(Array.isArray(it.ok)?it.ok:String(it.ok||it.feelings||"").split(/[\s,;]+/)).map(x=>clean(x,20).toLowerCase()).filter(x=>FEEL_KEYS.includes(x)).slice(0,3);
        const item={e:clean(it.e||it.emoji,4)||"💭",t:clean(it.t||it.text||it.situation,140),ok,lvl:1,bands:bd};
        if(item.t.length>=15&&ok.length)out.push(item);else aiWhy.push(item.t.length<15?"a situation was too short":"a situation had no feeling word from the list");
      }else if(type==="wonders"){
        const item={e:clean(it.e||it.emoji,4)||"💭",q:clean(it.q||it.question,100)};
        if(item.q.endsWith("?")&&item.q.length>=12)out.push(item);else aiWhy.push(!item.q.endsWith("?")?"a question did not end with ?":"a question was too short");
      }else if(type==="moves"){
        const item={e:clean(it.e,4)||"🏃",name:clean(it.name,30),how:clean(it.how,160),unit:clean(it.unit,12)||"reps"};
        if(item.name&&item.how.length>=15&&!MOVE_BLOCK.test(item.how+" "+item.name))out.push(item);else aiWhy.push(!item.name?"a move had no name":item.how.length<15?"a move had too little how-to":"a move was not safe indoors");
      }
    }catch(e){}
  });
  const safe=out.filter(x=>{const m=JSON.stringify(x).match(BLOCK);if(m)aiWhy.push("the word \""+m[0]+"\" is not allowed");return !m});
  if(!safe.length){
    const tally={};aiWhy.forEach(w=>{tally[w]=(tally[w]||0)+1});
    const why=Object.entries(tally).map(([w,n])=>w+(n>1?" ("+n+")":"")).join("; ");
    throw new Error("No usable items passed the safety and format checks. The model sent "+arr.length+" item"+(arr.length===1?"":"s")+(why?": "+why:"")+". Try again, or pick a bigger model.");
  }
  return safe.map(x=>Object.assign(x,{band:bd,ai:true}));
}
function summary(p){
  const d=S.data[p.id]||{},sk=d.skill||{},done=d.done||{};
  const lv=Object.entries(sk).filter(([k])=>QUEST(k)).map(([k,x])=>`${QUEST(k).title} level ${x.lvl} (${x.plays} plays)`).join("; ")||"just starting";
  const dom=GT.REGIONS.map(r=>`${r.title}: ${r.quests.filter(q=>done[q]).length}/${r.quests.length} lanterns lit`).join("; ");
  const wn=(d.wonders||[]).slice(-5).map(w=>w.q).join(" | ")||"none yet";
  return `Age group: ${GT.BANDS[p.band].label} (ages ${GT.BANDS[p.band].ages}). Progress: ${dom}. Game levels: ${lv}. Recent wonders: ${wn}. Brave tries: ${d.brave||0}. Kind acts: ${(d.kind&&d.kind.count)||0}.`;
}
const PACK_LABEL={chains:"Why trails",scenarios:"Feelings situations",wonders:"Wonder cards",moves:"Movement cards"};
function aiPrompt(type,p,hint){
  const ctx=summary(p),topic=hint?` Topic idea from the grown-up: "${hint}".`:"";
  const common=`You write short learning content for children. Reading level must suit the age group. Be warm, accurate, gentle, and never scary, violent, romantic, or adult. Use plain words. ${ctx}${topic} Prefer topics that stretch the areas with the least progress, and build gently on interests shown in the recent wonders. Respond with JSON only.`;
  if(type==="chains")return common+` Create 2 "why trails". Return one JSON object with one key, "items", whose value is an array of exactly 2 trails. Each trail has "title" (short), "emoji" (one emoji), "start" (one simple TRUE statement) and "steps": an array of exactly 3 steps. Each step is {"opts":[...]} with exactly 2 options, and each option is {"q":"a why or how question ending with ?","a":"an accurate, kid-friendly answer in 1 or 2 sentences"}. Example of the shape, with one step shown: {"items":[{"title":"Rain","emoji":"🌧️","start":"Rain falls from clouds.","steps":[{"opts":[{"q":"Why do clouds make rain?","a":"Tiny drops of water in a cloud join together until they are heavy and fall."},{"q":"How do clouds float?","a":"The tiny drops are so light that moving air keeps them up."}]}]}]}`;
  if(type==="scenarios")return common+` Create 5 everyday situations for practicing naming feelings. JSON: {"items":[{"e":"one emoji","t":"one or two simple sentences describing a situation","ok":["1 to 3 feeling keys that plausibly fit, chosen only from: happy, sad, angry, scared, surprised, proud, embarrassed, disappointed"]}]}`;
  if(type==="wonders")return common+` Create 6 curiosity questions a child might wonder about the world. JSON: {"items":[{"e":"one emoji","q":"a question ending with ?"}]}`;
  return common+` Create 4 safe movement activities for a small indoor space with no equipment. Avoid jumping from anything, flips, climbing, spinning until dizzy, or running indoors. JSON: {"items":[{"e":"one emoji","name":"short name","how":"one clear sentence of instructions","unit":"a word for the reps, like hops or steps"}]}`;
}
async function ollamaFetch(path,body){
  const base=S.settings.ai.url.replace(/\/+$/,"");
  const r=await fetch(base+path,body?{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)}:undefined);
  if(!r.ok)throw new Error("HTTP "+r.status);return r.json();
}

function bindWorkshop(){
  const mkg=$("#mkg");if(mkg)mkg.onclick=()=>{const t=($("#mktopic").value||"").trim();if(t.length<3){$("#mkmsg").textContent="Type a topic first.";return}$("#mkmsg").textContent="Making the story…";makeAIStory(t)};
  const ai=S.settings.ai;let found=null,lastRaw="";
  const status=m=>{$("#aist").textContent=m};
  $("#aiurl").value=ai.url;
  $("#aiurl").onchange=e=>{ai.url=e.target.value.trim()||"http://localhost:11434";save()};
  $("#aiconn").onclick=async()=>{
    status("Connecting…");
    try{const j=await ollamaFetch("/api/tags");const ms=(j.models||[]).map(m=>m.name);if(!ms.length){status("Connected, but no models installed. Try: ollama pull llama3.2");return}
      $("#aimodel").innerHTML=ms.map(m=>`<option>${esc(m)}</option>`).join("");if(ms.includes(ai.model))$("#aimodel").value=ai.model;else ai.model=ms[0];$("#aimodel").value=ai.model;save();status(`Connected · ${ms.length} model${ms.length>1?"s":""}`)}
    catch(e){status("Cannot reach Ollama. Is it running? If you opened this file directly, serve it with a local web server and allow its origin with OLLAMA_ORIGINS.")}
  };
  $("#aimodel").onchange=e=>{ai.model=e.target.value;save()};
  const kid=()=>S.profiles.find(p=>p.id===$("#aikid").value)||S.profiles[0];
  $("#aigen").onclick=async()=>{
    if(!ai.model)return status("Connect and choose a model first.");
    const type=$("#aitype").value,p=kid();if(!p)return status("Create an explorer first.");
    status("Thinking… this can take a minute on a small model.");$("#aigen").disabled=true;$("#aiprev").innerHTML="";lastRaw="";
    try{
      const j=await ollamaFetch("/api/chat",{model:ai.model,stream:false,format:"json",messages:[{role:"user",content:aiPrompt(type,p,clean($("#aihint").value,40))}],options:{temperature:.7,num_predict:2400}});
      lastRaw=String(j.message.content||"");
      found=validate(type,aiParse(j.message.content),p.band);
      $("#aiprev").innerHTML=`<p class="muted">Review each idea. Only items you tick will be added. Please check facts before sharing.</p>`+found.map((it,i)=>`<label class="item pv"><input type="checkbox" data-i="${i}"> <span>${previewText(type,it)}</span></label>`).join("")+`<button class="big" id="aiadd">Add selected to Glimmer Trail</button>`;
      $("#aiadd").onclick=()=>{const sel=$$("#aiprev input:checked").map(x=>found[+x.dataset.i]);if(!sel.length)return status("Tick at least one idea.");
        const list=S.packs[type];sel.forEach(x=>list.push(x));while(list.length>30)list.shift();save();status(`Added ${sel.length}. Children will see them in rotation.`);$("#aiprev").innerHTML="";viewGrown()};
      status(`Got ${found.length} idea${found.length>1?"s":""} that passed the checks.`);
    }catch(e){console.error(e);status("Could not use the response: "+e.message);
      if(lastRaw){$("#aiprev").innerHTML=`<details class="item"><summary>What the model sent</summary><pre style="white-space:pre-wrap;font-size:.8rem;max-height:220px;overflow:auto"></pre></details>`;const pre=$("#aiprev pre");if(pre)pre.textContent=lastRaw.slice(0,2500)}}
    finally{$("#aigen").disabled=false}
  };
  $("#aiweek").onclick=async()=>{
    if(!ai.model)return status("Connect and choose a model first.");
    const p=kid();if(!p)return;status("Writing a note…");
    try{const j=await ollamaFetch("/api/chat",{model:ai.model,stream:false,messages:[{role:"user",content:`You are a warm, practical early-learning coach writing a short note for a parent or teacher. ${summary(p)} In 120 words or fewer: celebrate one strength, name one area to nurture, and suggest two offline activities (one movement, one conversation) that fit this age. Plain text, no lists longer than two items.`}],options:{temperature:.6}});
      $("#aiprev").innerHTML=`<div class="item"></div>`;$("#aiprev .item").textContent=j.message.content;status("Done. This note is only shown here and is not saved.")}
    catch(e){status("Could not generate the note: "+e.message)}
  };
  $$("[data-pk]").forEach(b=>b.onclick=()=>{const [t,i]=b.dataset.pk.split(":");S.packs[t].splice(+i,1);save();viewGrown()});
}
  
function previewText(type,it){
  if(type==="chains")return `${esc(it.e)} <b>${esc(it.title)}</b><br><small>${esc(it.start)}</small><br>${it.steps.map((s,k)=>`<small class="muted">Step ${k+1}</small><br>`+s.opts.map(o=>`❓ ${esc(o.q)}<br><small>✨ ${esc(o.a)}</small>`).join("<br>")).join("<br>")}`;
  if(type==="scenarios")return `${esc(it.e)} ${esc(it.t)}<br><small>Fits: ${esc(it.ok.join(", "))}</small>`;
  if(type==="wonders")return `${esc(it.e)} ${esc(it.q)}`;
  return `${esc(it.e)} <b>${esc(it.name)}</b><br><small>${esc(it.how)}</small>`;
}
function packLabel(t,it){return t==="chains"?it.title:t==="scenarios"?it.t:t==="wonders"?it.q:it.name}
function viewGrown(){
  const v=$("#view"),st=S.settings;
  const readTxt=st.read===null?"Auto":st.read?"On":"Off";
  const packRows=Object.keys(PACK_LABEL).map(t=>S.packs[t].map((it,i)=>`<div class="item"><b>${PACK_LABEL[t]}</b> (${GT.BANDS[it.band||"p"].label})<br>${esc(it.e||"")} ${esc(packLabel(t,it))}<br><button class="ghost danger" data-pk="${t}:${i}" style="margin-top:6px">Remove</button></div>`).join("")).join("");
  v.innerHTML=`<div class="gu"><h1>Grown-ups 🔒</h1>
  <div class="card center" style="margin-bottom:16px"><div style="font-size:3rem">✨</div><h2>Make a Story</h2><p class="muted">Create a short story for Story Nook using your local Ollama model.</p><input id="mktopic" maxlength="40" placeholder="e.g. a brave little boat"><div class="row" style="justify-content:center"><button class="big" id="mkg">Make story</button></div><div id="mkmsg" class="muted" style="margin-top:8px"></div></div>
  <div class="card"><h2>About Glimmer Trail</h2><p>A free, private, gentle game that teaches children <b>how to learn</b> across three areas: <b>Heart</b> (feelings, kindness, gratitude, resilience), <b>Mind</b> (attention, curiosity, memory, thinking, explaining), and <b>Body</b> (stretching, animal moves, rhythm). Stars reward effort, not speed. There are no ads, no accounts, no open chat (Glim Chat is optional, off by default and local-only), and no links out. All progress stays on this device.</p><p class="muted">This is an educational game, not a clinical or therapeutic tool.</p></div>
  <h3>How Glimmer adapts</h3><div class="card"><p>Glimmer quietly adjusts difficulty on this device, with no AI needed. Games such as Memory Lanterns, Focus Finder, Sort It, patterns, and Tap the Beat move up a level after two strong sessions and ease back after two tough ones. Each day, <b>Today's Trail</b> suggests one activity for the heart, one for the mind, and one for the body, preferring ones that have not been played recently.</p></div>
  <h3>Progress</h3><div class="card" style="overflow-x:auto"><table><tr><th>Explorer</th><th>Group</th><th>⭐</th><th>💗</th><th>🧠</th><th>💪</th><th>Days</th></tr>${S.profiles.map(p=>{const d=S.data[p.id]||{stars:0,done:{},visits:[]};const c=r=>r.quests.filter(q=>(d.done||{})[q]).length+"/"+r.quests.length;return `<tr><td>${p.avatar} ${esc(p.name)}</td><td>${GT.BANDS[p.band].label}</td><td>${d.stars||0}</td><td>${c(GT.REGIONS[0])}</td><td>${c(GT.REGIONS[1])}</td><td>${c(GT.REGIONS[2])}</td><td>${(d.visits||[]).length}</td></tr>`}).join("")||"<tr><td colspan=7>No explorers yet</td></tr>"}</table></div>
  <h3>The skills (and a question to ask at home)</h3>${GT.REGIONS.map(r=>`<h4 class="gu-sub" style="margin:12px 0 4px">${r.emoji} ${r.title}</h4>`+r.quests.map(id=>{const q=QUEST(id);return `<div class="item"><b>${q.emoji} ${q.title}</b><br>${esc(q.skill)}<small>Ask: ${esc(q.home)}</small></div>`}).join("")).join("")}
  <h3>✨ Idea Workshop (optional local AI)</h3><div class="card"><p>If you run <b>Ollama</b> on this device, it can draft new activities tailored to a child's age and progress. The AI never talks to the child unless you switch on Glim Chat in Settings (off by default). You review every idea, and only the ones you approve are added. Text is checked for format and basic safety, but please verify facts.</p><p class="muted">Needs Ollama running locally. Serve this site with a local web server and set OLLAMA_ORIGINS if the browser blocks the request. Progress (not the nickname) is sent only to your own Ollama.</p>
   <label>Ollama address</label><input id="aiurl" type="text" spellcheck="false"><div class="row" style="margin:8px 0"><button class="ghost" id="aiconn">Connect</button></div>
   <label>Model</label><select id="aimodel"><option value="">Connect first</option></select>
   <label>For</label><select id="aikid">${S.profiles.map(p=>`<option value="${p.id}">${p.avatar} ${esc(p.name)} (${GT.BANDS[p.band].label})</option>`).join("")||"<option value=''>No explorers</option>"}</select>
   <label>What to make</label><select id="aitype">${Object.entries(PACK_LABEL).map(([k,l])=>`<option value="${k}">${l}</option>`).join("")}</select>
   <label>Topic idea (optional)</label><input id="aihint" type="text" maxlength="40" placeholder="e.g. oceans, friendship, bedtime">
   <div class="row"><button class="big" id="aigen" style="width:auto;flex:1">Generate ideas</button><button class="ghost" id="aiweek" style="flex:1">Weekly note for grown-ups</button></div>
   <div id="aist" class="muted" style="margin-top:8px"></div><div id="aiprev"></div>${packRows?`<h3>Approved ideas</h3>${packRows}`:""}</div>
  <h3>Settings</h3><div class="card">
   <div class="switch"><span>Read aloud (Seedlings default on)</span><button id="sread" class="${st.read?"on":""}">${readTxt}</button></div>
   <div class="switch"><span>Soft sounds (best for rhythm and lantern games)</span><button id="ssound" class="${st.sound?"on":""}">${st.sound?"On":"Off"}</button></div>
   <div class="switch"><span>Reduce motion</span><button id="sreduce" class="${st.reduce?"on":""}">${st.reduce?"On":"Off"}</button></div>
   <div class="switch"><span>Text size</span><span class="row"><button class="ghost" data-ts="1">A</button><button class="ghost" data-ts="1.15" style="font-size:1.1rem">A</button><button class="ghost" data-ts="1.3" style="font-size:1.3rem">A</button></span></div>
   <div class="switch"><span>Rest-your-eyes reminder</span><select id="sbreak" style="width:auto"><option value="0">Off</option><option value="10">Every 10 min</option><option value="20">Every 20 min</option><option value="30">Every 30 min</option></select></div></div>
  ${storiesHTML()}<h3>Your data</h3><div class="card"><p class="muted">Progress is saved only in this browser. Export a backup before clearing browser data or switching devices.</p>
   <div class="row"><button class="ghost" id="exp">⬇ Export backup</button><button class="ghost" id="imp">⬆ Import backup</button><input type="file" id="impf" accept="application/json" hidden></div>
   <div class="row" style="margin-top:12px">${S.profiles.map(p=>`<button class="ghost danger" data-del="${p.id}">Delete ${p.avatar} ${esc(p.name)}</button>`).join("")}<button class="ghost danger" id="reset">Reset everything</button></div><div id="gmsg2" class="muted" style="margin-top:8px"></div></div>
  <h3>Privacy</h3><div class="card"><p>Glimmer Trail collects nothing. It uses no cookies, trackers, or analytics, and has no user accounts. Nicknames are optional and never leave this device. The optional Idea Workshop talks only to an Ollama server you run yourself. Read-aloud uses your device's built-in voice.</p></div></div>`;
  $("#sread").onclick=()=>{st.read=st.read===null?true:st.read===true?false:null;save();viewGrown()};
  $("#ssound").onclick=()=>{st.sound=!st.sound;save();viewGrown()};
  $("#sreduce").onclick=()=>{st.reduce=!st.reduce;save();applySettings();viewGrown()};
  $$("[data-ts]").forEach(b=>b.onclick=()=>{st.text=+b.dataset.ts;save();applySettings()});
  $("#sbreak").value=String(st.breakMin);$("#sbreak").onchange=e=>{st.breakMin=+e.target.value;save()};
  $("#exp").onclick=()=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify({app:"glimmer-trail",exported:new Date().toISOString(),state:S},null,2)],{type:"application/json"}));a.download="glimmer-trail-backup-"+today()+".json";a.click();URL.revokeObjectURL(a.href)};
  $("#imp").onclick=()=>$("#impf").click();
  $("#impf").onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const j=JSON.parse(await f.text());if(j.app!=="glimmer-trail"||!j.state||!Array.isArray(j.state.profiles))throw new Error("not a Glimmer Trail backup");localStorage.setItem(KEY,JSON.stringify(j.state));S=load();save();syncStories();applySettings();toast("Backup restored");go(S.current&&prof()?"map":"who")}catch(err){$("#gmsg2").textContent="Import failed: "+err.message}};
  $$("[data-del]").forEach(b=>b.onclick=()=>confirmBox("Delete this explorer and all their progress?",()=>{const id=b.dataset.del;S.profiles=S.profiles.filter(p=>p.id!==id);delete S.data[id];if(S.current===id)S.current=null;save();go(S.current?"grown":"who")}));
  $("#reset").onclick=()=>confirmBox("Erase everything on this device?",()=>{localStorage.removeItem(KEY);S=blank();syncStories();applySettings();go("who")});
  bindStories();bindWorkshop();
}

/* ---------- gentle break reminder ---------- */
let activeSec=0;
setInterval(()=>{
  if(document.hidden||!prof()||view==="who"||view==="grown"||$("#overlay").firstChild)return;
  activeSec++;const m=S.settings.breakMin;
  if(m&&activeSec>=m*60){activeSec=0;let left=15;
    const md=modal(`<div class="em">👀</div><h2>Let's rest our eyes</h2><p>Look at something far away, like out a window. Take a slow breath.</p><button class="big" id="rest" disabled>Wait ${left}…</button>`,{sticky:true});md.dataset.sticky="1";
    const iv=setInterval(()=>{left--;const b=$("#rest");if(!b){clearInterval(iv);return}if(left<=0){clearInterval(iv);b.disabled=false;b.textContent="I'm ready!";b.onclick=closeModal}else b.textContent="Wait "+left+"…"},1000);}
},1000);

window.GT_API={S:()=>S,prof,esc,$,$$,shuf,pick,band,readOn,D,SK,save,toast,speak,tone,confetti,later,go,chrome};
/* ---------- start ---------- */
applySettings();
if(S.current&&prof()){recordVisit();go("map")}else go("who");
if("serviceWorker" in navigator&&/^https?:/.test(location.protocol))navigator.serviceWorker.register("sw.js").catch(()=>{});
})();
