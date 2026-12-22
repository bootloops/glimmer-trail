/* Glimmer Trail: Interstellar+ Story Studio. Loaded after interstellar_read.js. No grown-up gate. The optional writing helper uses Ollama on this device only (nothing goes to the internet).
   A guided place for an Interstellar+ explorer to write their own stories: pick a kind of story, roll story sparks (a character, a place, a problem and a twist),
   write page by page with a short craft hint for each page, read it back aloud, check it against a short list, then keep, copy or download it.
   Stories are kept on this device only, in the explorer's own profile. Stories a grown-up made with Glim for this age group are listed too, to read. */
(function(){
"use strict";
const C=window.GTCosmos;if(!C||!C.H||!window.GTCosmosX)return;
const H=C.H,A=()=>window.GT_API,esc=H.esc;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const GENRES=[
 {k:"scifi",e:"🚀",t:"Science fiction",d:"Ships, signals and strange worlds"},
 {k:"mystery",e:"🔍",t:"Mystery",d:"Clues, puzzles and surprises"},
 {k:"adventure",e:"🧭",t:"Adventure",d:"Journeys, risks and discoveries"},
 {k:"science",e:"🔬",t:"Science story",d:"A discovery, a problem to solve, a what-if"},
 {k:"free",e:"✨",t:"Anything else",d:"Start from a blank page"}];
const SP={
 scifi:{who:["a deep-space cartographer who hates maps","a ship's engineer who talks to the machines","a twelve-year-old navigator on her first long voyage","the last radio operator on a silent moon base","a botanist tending the only garden on a freight ship","a repair drone that has started to wonder"],
  where:["a research station at the edge of the Kuiper belt","a generation ship halfway between two stars","a mining colony under the ice of Europa","an orbital library where every book is a recording","a tidally locked planet with one bright side and one dark side","a ring habitat that spins a little too slowly"],
  trouble:["a signal that repeats but cannot be traced","the air on board is slowly getting stale and nobody will say why","a map that shows a planet that is not there","power fades every night at exactly the same minute","a message arrives from the future with the wrong date","every clock aboard disagrees by a different amount"],
  twist:["the problem was caused by someone trying to help","the signal is the ship's own echo from long ago","the fix is simple but needs everyone to agree","the missing piece was in the first scene all along","the 'enemy' needs help too","the hero was never the one asking the questions"]},
 mystery:{who:["a school archivist with a perfect memory","a retired clock repairer","a quiet student who notices everything","a night-shift guard at a science museum","a journalist for a tiny town paper","a lighthouse keeper's grandchild"],
  where:["a science museum after closing time","a seaside town in the off-season","a train that stops at stations that are not on the map","an old observatory on a hill","a school with a locked room nobody remembers","a market that only appears when it rains"],
  trouble:["an exhibit has moved by exactly one metre","a notebook with half its pages written in code","a clock that runs backward for one minute a day","lights that flicker in a pattern","a library book returned after sixty years","a footprint that stops in the middle of a field"],
  twist:["the clue everyone ignored was the most obvious one","two mysteries were really one","the culprit left the trail on purpose","the detective was part of the puzzle","nothing was stolen; something was returned","the code was simple, used the wrong way round"]},
 adventure:{who:["a young mountain guide","a sailor who has never seen the sea","a courier carrying one sealed message","twin cousins on a long railway journey","an apprentice cartographer","the pilot of a small, stubborn plane"],
  where:["a glacier that is changing the map","a desert crossing with only a compass","a rainforest river with no name","a floating market in a flooded city","a mountain pass in winter","an island that appears only at low tide"],
  trouble:["a bridge is gone and the group must cross by dusk","the map was drawn by someone who never went there","supplies are running out sooner than planned","a storm closes the only way back","someone in the group is hiding an injury","the guide has disappeared"],
  twist:["the shortcut is the real danger","the wrong turn leads to the discovery","the thing they carry is not what they thought","help arrives from the least expected person","the way back is the way forward","the goal changes halfway"]},
 science:{who:["a young researcher in her first lab","an engineer who builds measuring instruments","a student who found a result that does not fit","a field scientist counting animals in a remote place","a teacher running an experiment with a class","an astronomer on the night shift"],
  where:["a lab where a machine hums at exactly one note","a tide pool at dawn","a rooftop telescope","a river that changes colour each spring","a school science fair","a weather station on a mountain"],
  trouble:["the experiment gives a different answer every time","the data shows a pattern nobody expected","a measurement is off by a tiny, stubborn amount","two instruments disagree","a result is too good to be true","a mistake is found after a big announcement"],
  twist:["the error was the discovery","the control group taught more than the test","the question turns into a better question","someone repeats the test and gets the same result","the explanation is simple and surprising","the answer needed a new tool"]}};
const ROWS=[["who","Who","🧑‍🚀"],["where","Where","🌌"],["trouble","Trouble","⚡"],["twist","Twist","🌀"]];
const STAGES=[
 {n:"Opening",h:"Introduce someone we will care about and show their world in a few sharp details. End with something that tugs the story forward."},
 {n:"Trouble",h:"Something goes wrong, changes or is discovered. What does your character want, and what is in the way?"},
 {n:"Struggle",h:"They try something. It does not fully work. Show what it costs them, or what they learn."},
 {n:"Turning point",h:"A choice, a clue or a surprise changes everything. This is the moment readers will remember."},
 {n:"Ending",h:"Show how things are different now. You do not have to tie up everything."}];
const EXTRA={n:"Another page",h:"Add a scene, a twist, or a closer look at someone's thoughts."};
const CHECK=["There is someone the reader cares about","There is a problem or a question","A choice or a change moves the story","The ending fits what came before","I read it aloud once"];
const MAXP=10;
const store=()=>{const c=H.st();c.myStories=c.myStories||[];return c.myStories};
const save=()=>{try{A().save()}catch(e){}};
const uid=()=>"my"+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
const words=t=>(String(t||"").trim().match(/\S+/g)||[]).length;
const total=s=>s.pages.reduce((a,p)=>a+words(p),0);
const pick=a=>a[Math.floor(Math.random()*a.length)];
const get=id=>store().find(s=>s.id===id);
const toast=m=>{try{A().toast(m)}catch(e){}};
let ST={v:"list",id:null,page:0,genre:"scifi",spark:{},title:"",confirm:null};
const stageOf=i=>STAGES[i]||EXTRA;
const grown=()=>{try{const S=A().S();return (Array.isArray(S.stories)?S.stories:[]).filter(b=>b&&Array.isArray(b.pages)&&b.pages.length&&b.band==="e"&&String(b.id).indexOf("nk")!==0)}catch(e){return[]}};
const gen=k=>GENRES.find(g=>g.k===k)||GENRES[4];
function reroll(row){const g=SP[ST.genre];if(g)ST.spark[row]=pick(g[row])}
function sparkAll(){ST.spark={};ROWS.forEach(r=>reroll(r[0]))}
function back(to){return `<div class="is-lh"><button type="button" class="ghost is-back" id="sb-b" aria-label="Back">←</button><div class="t"><small>Story Studio</small><b>${esc(to)}</b></div><span class="ic2" aria-hidden="true">✍️</span></div>`}
function go(v,o){Object.assign(ST,{v},o||{});studio()}
function studio(p){
  abortLive();
  if(p&&p.v){ST.v=p.v;if(p.id)ST.id=p.id}
  ({list,setup,write,review,read,gread,book:bookForm}[ST.v]||list)();
}
/* ---------- the list ---------- */
function list(){
  const mine=store().slice().sort((a,b)=>(b.upd||0)-(a.upd||0)),gk=grown();
  const r=H.shell("stories",`<div class="is-lh"><button type="button" class="ghost is-back" id="sb-b" aria-label="Back to the Reading Room">←</button><div class="t"><small>Reading Room</small><b>Story Studio</b></div><span class="ic2" aria-hidden="true">✍️</span></div>
  <p class="is-note" style="margin:2px 2px 10px">Write your own stories. Pick a kind of story, roll some sparks if you want ideas, then write it page by page. Your stories stay on this device.</p>
  <button type="button" class="big" id="sb-new" style="margin:0 0 8px">✍️ Start a new story</button>
  <button type="button" class="ghost" id="sb-book" style="width:100%;margin:0 0 12px;min-height:50px">🤖 Write a whole book with AI</button>
  ${mine.length?`<h3 style="margin:8px 0 6px">Your stories</h3><div class="ir-list">${mine.map(s=>`<div class="sb-card" data-id="${s.id}"><div class="sb-top"><span class="ic" aria-hidden="true">${gen(s.genre).e}</span><span class="t"><b>${esc(s.title||"Untitled")}</b><small>${total(s)} words · ${s.pages.length} pages · ${s.kept?"kept":"in progress"}</small></span></div>
   ${ST.confirm===s.id?`<div class="sb-row"><span>Delete this story for good?</span><button type="button" class="ghost danger" data-do="yes">Yes, delete</button><button type="button" class="ghost" data-do="no">Keep it</button></div>`:`<div class="sb-row"><button type="button" class="ghost" data-do="read">Read</button><button type="button" class="ghost" data-do="edit">Edit</button><button type="button" class="ghost" data-do="del" aria-label="Delete">🗑️</button></div>`}</div>`).join("")}</div>`:`<p class="muted" style="padding:6px 2px">No stories yet. Your first one is a few pages away.</p>`}
  ${gk.length?`<h3 style="margin:14px 0 6px">Made with a grown-up</h3><div class="ir-list">${gk.map((b,i)=>`<button type="button" class="ir-card" data-g="${i}"><span class="ic" aria-hidden="true">${esc(b.emoji||"✨")}</span><span class="t"><b>${esc(b.title)}</b><small>${b.pages.length} pages · made with Glim</small></span><span aria-hidden="true">›</span></button>`).join("")}</div>`:""}`);
  $("#sb-b",r).onclick=()=>H.go("stories");
  $("#sb-new",r).onclick=()=>{ST.genre="scifi";ST.title="";ST.idea="";sparkAll();go("setup")};
  $("#sb-book",r).onclick=()=>go("book");
  $$(".sb-card",r).forEach(c=>{const id=c.dataset.id;$$("[data-do]",c).forEach(b=>b.onclick=()=>{const d=b.dataset.do;
    if(d==="read")go("read",{id,page:0});else if(d==="edit")go("write",{id,page:0});
    else if(d==="del"){ST.confirm=id;list()}else if(d==="no"){ST.confirm=null;list()}
    else if(d==="yes"){const a=store();const i=a.findIndex(x=>x.id===id);if(i>=0)a.splice(i,1);ST.confirm=null;save();toast("Story deleted");list()}})});
  $$("[data-g]",r).forEach(b=>b.onclick=()=>go("gread",{id:+b.dataset.g,page:0}));
}
/* ---------- choosing a kind of story and rolling sparks ---------- */
function setup(){
  const g=ST.genre,hasSp=!!SP[g];
  const r=H.shell("stories",`${back("A new story")}
  <section class="card"><h3 style="margin:0 0 6px">What kind of story?</h3><div class="sb-genres">${GENRES.map(x=>`<button type="button" class="sb-g ${x.k===g?"on":""}" data-k="${x.k}"><span aria-hidden="true">${x.e}</span><b>${x.t}</b><small>${x.d}</small></button>`).join("")}</div></section>
  ${hasSp?`<section class="card"><div class="sb-sh"><h3 style="margin:0">Story sparks</h3><button type="button" class="ghost" id="sb-all">🎲 Roll all</button></div><p class="muted" style="margin:.2em 0 .6em">Ideas to start from. Keep them, change them, or ignore them.</p>
  ${ROWS.map(([k,l,e])=>`<div class="sb-spark"><span class="l">${e} ${l}</span><span class="v" id="sp-${k}">${esc(ST.spark[k]||"")}</span><button type="button" class="ghost sb-d" data-r="${k}" aria-label="Roll ${l} again">🎲</button></div>`).join("")}</section>`:""}
  ${helperCard()}
  <section class="card"><label for="sb-t" style="display:block;font-weight:800;margin-bottom:4px">Title (you can change it later)</label><input id="sb-t" type="text" maxlength="60" placeholder="Untitled" value="${esc(ST.title)}" autocomplete="off" style="width:100%;min-height:46px;font-size:1rem"></section>
  <div class="is-nav"><button type="button" class="big" id="sb-go">Begin writing</button></div>`);
  $("#sb-b",r).onclick=()=>go("list");
  bindSetup(r);
  $$(".sb-g",r).forEach(b=>b.onclick=()=>{ST.title=$("#sb-t").value;ST.genre=b.dataset.k;sparkAll();setup()});
  const all=$("#sb-all",r);if(all)all.onclick=()=>{ST.title=$("#sb-t").value;sparkAll();setup()};
  $$(".sb-d",r).forEach(b=>b.onclick=()=>{reroll(b.dataset.r);$("#sp-"+b.dataset.r).textContent=ST.spark[b.dataset.r]});
  $("#sb-go",r).onclick=()=>{
    const s={id:uid(),title:$("#sb-t").value.trim(),genre:g,notes:Object.assign({},hasSp?ST.spark:{},ST.idea?{idea:ST.idea}:{}),pages:STAGES.map(()=>""),kept:false,check:[],at:Date.now(),upd:Date.now()};
    store().push(s);save();go("write",{id:s.id,page:0});
  };
}
/* ---------- writing, a page at a time ---------- */
let timer=null;
function write(){
  const s=get(ST.id);if(!s)return list();
  const i=Math.max(0,Math.min(ST.page,s.pages.length-1)),st=s.book?stageFor(i,s.pages.length):stageOf(i),n=s.notes||{};
  const hasN=ROWS.some(([k])=>n[k])||n.idea;
  const r=H.shell("stories",`${back(s.title||"Untitled")}
  <div class="is-dots" aria-hidden="true">${s.pages.map((_,k)=>`<i class="${k<i?"on":k===i?"cur":""}"></i>`).join("")}</div>
  ${hasN?`<details class="sb-notes"><summary>Your sparks</summary>${ROWS.filter(([k])=>n[k]).map(([k,l,e])=>`<p><b>${e} ${l}:</b> ${esc(n[k])}</p>`).join("")}${n.idea?`<p><b>💡 Idea:</b> ${esc(n.idea)}</p>`:""}</details>`:""}
  <section class="card" style="position:relative"><button type="button" class="is-spk" id="sb-spk" aria-label="Read this page aloud" title="Read aloud">🔊</button>
   <small class="muted">Page ${i+1} of ${s.pages.length}</small><h3 style="margin:.1em 0 .2em;padding-right:46px">${esc(st.n)}</h3><p class="is-note" style="margin:0 0 8px">${esc(st.h)}</p>
   <textarea id="sb-ta" class="sw-ta" aria-label="Page ${i+1} text" placeholder="Write here">${esc(s.pages[i])}</textarea>
   ${aiRow()}
   <div class="sb-meta"><span id="sb-wc">${words(s.pages[i])} words</span><span>${total(s)} in the whole story</span></div>
   <div class="is-nav">${i?'<button type="button" class="ghost" id="sb-prev">← Back</button>':""}${i<s.pages.length-1?'<button type="button" class="big" id="sb-next">Next page</button>':'<button type="button" class="big" id="sb-fin">Finish and review</button>'}</div>
   <div class="sb-tools">${s.pages.length<MAXP?'<button type="button" class="ghost" id="sb-add">+ Add a page</button>':""}${s.pages.length>3&&!words(s.pages[s.pages.length-1])&&i<s.pages.length-1?'<button type="button" class="ghost" id="sb-rm">Remove empty last page</button>':""}<button type="button" class="ghost" id="sb-rv">Review now</button></div></section>`);
  const ta=$("#sb-ta",r),commit=()=>{s.pages[i]=ta.value;s.upd=Date.now();s.kept=s.kept;save();$("#sb-wc").textContent=words(ta.value)+" words"};
  ta.oninput=()=>{s.pages[i]=ta.value;s.upd=Date.now();$("#sb-wc").textContent=words(ta.value)+" words";clearTimeout(timer);timer=setTimeout(()=>save(),500)};
  const flush=()=>{clearTimeout(timer);s.pages[i]=ta.value;s.upd=Date.now();save()};
  bindWrite(r,s,i,ta,flush);
  $("#sb-b",r).onclick=()=>{flush();go("list")};
  $("#sb-spk",r).onclick=()=>H.speakText(ta.value.trim()||(st.n+". "+st.h));
  const pv=$("#sb-prev",r);if(pv)pv.onclick=()=>{flush();go("write",{page:i-1})};
  const nx=$("#sb-next",r);if(nx)nx.onclick=()=>{flush();go("write",{page:i+1})};
  const fin=$("#sb-fin",r);if(fin)fin.onclick=()=>{flush();go("review")};
  $("#sb-rv",r).onclick=()=>{flush();go("review")};
  const ad=$("#sb-add",r);if(ad)ad.onclick=()=>{flush();s.pages.push("");save();go("write",{page:s.pages.length-1})};
  const rm=$("#sb-rm",r);if(rm)rm.onclick=()=>{flush();s.pages.pop();save();go("write",{page:Math.min(i,s.pages.length-1)})};
}
/* ---------- review, keep, copy, download ---------- */
const fullText=s=>(s.title||"Untitled")+"\n\n"+s.pages.filter(p=>p.trim()).map(p=>p.trim()).join("\n\n")+"\n";
function review(){
  const s=get(ST.id);if(!s)return list();
  const w=total(s),done=s.check||[];
  const r=H.shell("stories",`${back("Review")}
  <section class="card" style="position:relative"><button type="button" class="is-spk" id="sb-spk" aria-label="Read the whole story aloud" title="Read aloud">🔊</button>
   <label for="sb-t2" class="muted">Title</label><input id="sb-t2" type="text" maxlength="60" value="${esc(s.title)}" placeholder="Untitled" style="width:100%;min-height:46px;font-size:1.05rem;margin:2px 0 8px">
   <small class="muted">${w} words · ${s.pages.length} pages</small>
   ${s.pages.map((p,k)=>p.trim()?`<p class="sb-p">${esc(p.trim())}</p>`:`<p class="sb-p muted"><i>Page ${k+1} is empty. <button type="button" class="ghost sb-jump" data-p="${k}">Write it</button></i></p>`).join("")}</section>
  <section class="card"><h3 style="margin:0 0 6px">Check your story</h3>${CHECK.map((c,k)=>`<label class="sb-ck"><input type="checkbox" data-k="${k}" ${done.includes(k)?"checked":""}> <span>${esc(c)}</span></label>`).join("")}</section>
  <div class="is-nav"><button type="button" class="ghost" id="sb-edit">✏️ Keep writing</button><button type="button" class="big" id="sb-keep">${s.kept?"Saved ✓":"Keep this story"}</button></div>
  <div class="is-nav"><button type="button" class="ghost" id="sb-copy">📋 Copy text</button><button type="button" class="ghost" id="sb-dl">⬇️ Download</button></div>
  <div class="is-nav"><button type="button" class="ghost" id="sb-nook">📚 ${s.nook?"Update in":"Add to"} the Story Nook</button></div>`);
  $("#sb-b",r).onclick=()=>go("list");
  $("#sb-spk",r).onclick=()=>H.speakText(fullText(s));
  $("#sb-t2",r).oninput=e=>{s.title=e.target.value;s.upd=Date.now();save()};
  $$(".sb-jump",r).forEach(b=>b.onclick=()=>go("write",{page:+b.dataset.p}));
  $$(".sb-ck input",r).forEach(c=>c.onchange=()=>{s.check=$$(".sb-ck input",r).filter(x=>x.checked).map(x=>+x.dataset.k);save()});
  $("#sb-edit",r).onclick=()=>go("write",{page:0});
  $("#sb-keep",r).onclick=()=>{
    const first=!s.kept&&!s.paid;s.kept=true;s.upd=Date.now();
    if(first&&w>=80){s.paid=true;H.award(2);try{A().confetti()}catch(e){}toast("Story kept: +2 stars ✨");H.log("cosmos_story_written",s.title||"Untitled",{words:w})}else toast("Story kept");
    save();review();
  };
  $("#sb-nook",r).onclick=()=>{if(toNook(s))review()};
  $("#sb-copy",r).onclick=()=>{
    const t=fullText(s);
    const ok=()=>toast("Copied to your clipboard"),fb=()=>{const ta=document.createElement("textarea");ta.value=t;ta.style.cssText="position:fixed;opacity:0";document.body.appendChild(ta);ta.select();try{document.execCommand("copy");ok()}catch(e){toast("Could not copy on this device")}ta.remove()};
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(ok,fb);else fb();
  };
  $("#sb-dl",r).onclick=()=>{
    try{const b=new Blob([fullText(s)],{type:"text/plain"}),u=URL.createObjectURL(b),a=document.createElement("a");a.href=u;a.download=((s.title||"story").replace(/[^\w\- ]+/g,"").trim().replace(/\s+/g,"-")||"story")+".txt";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000);toast("Saved to your downloads")}catch(e){toast("Could not download on this device")}
  };
}
/* ---------- reading (my stories and grown-up ones) ---------- */
function reader(title,pages,emoji,onBack,extra){
  const i=Math.max(0,Math.min(ST.page,pages.length-1)),txt=pages[i]||"";
  const r=H.shell("stories",`<div class="is-lh"><button type="button" class="ghost is-back" id="sb-b" aria-label="Back">←</button><div class="t"><small>${extra||"Story"}</small><b>${esc(title||"Untitled")}</b></div><span class="ic2" aria-hidden="true">${esc(emoji)}</span></div>
  <div class="is-dots" aria-hidden="true">${pages.map((_,k)=>`<i class="${k<i?"on":k===i?"cur":""}"></i>`).join("")}</div>
  <section class="card" style="position:relative"><button type="button" class="is-spk" id="sb-spk" aria-label="Read this page aloud" title="Read aloud">🔊</button><div class="is-slide ir-page"><small>Page ${i+1} of ${pages.length}</small><p>${esc(txt)||"<i class='muted'>(empty page)</i>"}</p></div>
  <div class="is-nav">${i?'<button type="button" class="ghost" id="sb-prev">← Back</button>':""}${i<pages.length-1?'<button type="button" class="big" id="sb-next">Next page</button>':'<button type="button" class="big" id="sb-end">The end</button>'}</div></section>`);
  $("#sb-b",r).onclick=onBack;$("#sb-spk",r).onclick=()=>H.speakText(txt);
  const pv=$("#sb-prev",r);if(pv)pv.onclick=()=>{ST.page=i-1;reader(title,pages,emoji,onBack,extra)};
  const nx=$("#sb-next",r);if(nx)nx.onclick=()=>{ST.page=i+1;reader(title,pages,emoji,onBack,extra)};
  const en=$("#sb-end",r);if(en)en.onclick=onBack;
  if(H.autoRead())H.speakText(txt);
}
function read(){const s=get(ST.id);if(!s)return list();reader(s.title,s.pages.map(p=>p||""),gen(s.genre).e,()=>go("list"),"Your story")}
function gread(){const b=grown()[ST.id];if(!b)return list();reader(b.title,b.pages,b.emoji||"✨",()=>go("list"),"Made with a grown-up")}
const X=window.GTCosmosX;X.studio=p=>{ST.v=(p&&p.v)||"list";if(p&&p.id)ST.id=p.id;studio()};

/* ---------- the writing helper (optional, local Ollama on this device, nothing leaves it) ---------- */
let live=null;
const abortLive=()=>{if(live){try{live.abort()}catch(e){}live=null}};
const aiCfg=()=>{try{const S=A().S();S.settings=S.settings||{};S.settings.ai=S.settings.ai||{url:"http://localhost:11434",model:""};return S.settings.ai}catch(e){return{url:"http://localhost:11434",model:""}}};
const aiOn=()=>!!aiCfg().model;
const baseUrl=()=>String(aiCfg().url||"http://localhost:11434").replace(/\/+$/,"");
const BAD=/\b(sex|sexual|naked|nude|porn|rape|gore|gory|torture|suicide|slur|n-word|fuck|shit|bitch|cunt|nigg\w*|fag\w*)\b/i;
const clean=t=>String(t||"").replace(/^\s*(page\s*\d+\s*[:.\-]\s*)/i,"").replace(/^\s*["“]|["”]\s*$/g,"").replace(/\*\*/g,"").trim();
async function chat(messages,limit,onText,tries){
  tries=tries||2;
  for(let a=1;;a++){
    const ctl=new AbortController();live=ctl;let idle=null,stalled=false;const arm=ms=>{clearTimeout(idle);idle=setTimeout(()=>{stalled=true;ctl.abort()},ms)};
    try{
      arm(150000);
      let r;
      try{r=await fetch(baseUrl()+"/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},signal:ctl.signal,body:JSON.stringify({model:aiCfg().model,stream:true,keep_alive:"15m",messages,options:{temperature:.8,num_predict:limit}})})}
      catch(e){if(stalled){const x=new Error("The helper took too long to answer.");x.reason="timeout";throw x}if(ctl.signal.aborted){const x=new Error("stopped");x.reason="stopped";throw x}const x=new Error("Cannot reach the helper. Is Ollama running?");x.reason="network";throw x}
      if(!r.ok){let m="";try{const t=await r.text();try{m=JSON.parse(t).error||t}catch(e){m=t}}catch(e){}const x=new Error("The helper had a problem (HTTP "+r.status+(m?": "+String(m).slice(0,100):"")+").");x.reason=r.status>=500?"server":"http";throw x}
      const rd=r.body.getReader(),dec=new TextDecoder();let buf="",out="";arm(60000);
      for(;;){
        let ch;try{ch=await rd.read()}catch(e){if(stalled){const x=new Error("The helper stopped answering.");x.reason="timeout";throw x}if(ctl.signal.aborted){const x=new Error("stopped");x.reason="stopped";throw x}const x=new Error("The connection to the helper was lost.");x.reason="network";throw x}
        if(ch.done)break;arm(60000);buf+=dec.decode(ch.value,{stream:true});let i;
        while((i=buf.indexOf("\n"))>=0){const line=buf.slice(0,i).trim();buf=buf.slice(i+1);if(!line)continue;let j;try{j=JSON.parse(line)}catch(e){continue}
          if(j.error){const x=new Error("The helper said: "+String(j.error).slice(0,100));x.reason="server";throw x}
          if(j.message&&j.message.content){out+=j.message.content;if(onText)onText(out)}}
      }
      clearTimeout(idle);return out;
    }catch(e){
      clearTimeout(idle);
      if(e.reason==="server"&&a<tries){await new Promise(r=>setTimeout(r,3000));continue}
      throw e;
    }finally{clearTimeout(idle)}
  }
}
const SYS="You are a friendly writing helper for a young writer aged 11 to 14. Everything you write is original, age-appropriate fiction or kind coaching: no graphic violence, no romance, no real people, no swearing, nothing frightening beyond mild suspense. Use clear, vivid language. Answer with only what was asked for, with no preface and no notes.";
const ctxOf=s=>{const n=s.notes||{};return "Kind of story: "+gen(s.genre).t+". "+(s.title?"Title: "+s.title+". ":"")+ROWS.filter(([k])=>n[k]).map(([k,l])=>l+": "+n[k]+".").join(" ")+(n.idea?" Idea: "+n.idea+".":"")};
const stageFor=(i,n)=>{const p=n<2?0:i/(n-1);return p<.15?STAGES[0]:p<.45?STAGES[1]:p<.7?STAGES[2]:p<.9?STAGES[3]:STAGES[4]};
const errText=e=>(e&&e.message)||"Something went wrong with the helper.";
function sheet(html){
  const old=$("#sb-sheet");if(old)old.remove();
  const el=document.createElement("div");el.id="sb-sheet";el.className="is-sheet";el.setAttribute("role","dialog");el.setAttribute("aria-modal","true");
  el.innerHTML=`<div class="is-panel"><button type="button" class="ghost is-x" id="sb-x" aria-label="Close">✕</button>${html}</div>`;
  ($("#is-root")||document.body).appendChild(el);
  const close=()=>{el.remove();document.removeEventListener("keydown",kd)},kd=e=>{if(e.key==="Escape")close()};
  document.addEventListener("keydown",kd);$("#sb-x",el).onclick=close;el.addEventListener("click",e=>{if(e.target===el)close()});
  return {el,close};
}
function connect(done){
  const ai=aiCfg();
  const S=sheet(`<h3 style="margin:0 0 4px">🤖 Connect the writing helper</h3><p class="is-note" style="margin:0 0 8px">The helper is Ollama, running on this device. Nothing is sent to the internet. If Ollama is not installed yet, a grown-up can set it up first.</p>
  <label for="ai-url" style="font-weight:800">Ollama address</label><input id="ai-url" type="text" inputmode="url" autocomplete="off" value="${esc(ai.url||"http://localhost:11434")}" style="width:100%;min-height:46px;font-size:1rem;margin:2px 0 8px">
  <button type="button" class="ghost" id="ai-find" style="width:100%;min-height:46px">🔎 Find models</button>
  <div id="ai-models" style="margin:8px 0"></div><p id="ai-st" class="muted" role="status" style="min-height:1.4em"></p>`);
  const st=m=>{$("#ai-st",S.el).textContent=m};
  $("#ai-find",S.el).onclick=async()=>{
    const u=$("#ai-url",S.el).value.trim().replace(/\/+$/,"");st("Looking…");
    try{const r=await fetch(u+"/api/tags");if(!r.ok)throw new Error("HTTP "+r.status);const j=await r.json(),ms=(j.models||[]).map(m=>m.name);
      if(!ms.length){st("Connected, but there are no models yet. A grown-up can install one, for example: ollama pull llama3.2");return}
      ai.url=u;st("Pick a model:");
      $("#ai-models",S.el).innerHTML=ms.map(m=>`<button type="button" class="chip" data-m="${esc(m)}" style="margin:3px 6px 3px 0;min-height:44px">${esc(m)}</button>`).join("");
      $$("[data-m]",S.el).forEach(b=>b.onclick=()=>{ai.model=b.dataset.m;save();S.close();toast("Writing helper connected");if(done)done()});
    }catch(e){st("Could not reach Ollama at that address. Is it running?")}
  };
}
function helperCard(){
  const on=aiOn();
  return `<section class="card" id="sb-helper"><div class="sb-sh"><h3 style="margin:0">🤖 Writing helper</h3><button type="button" class="ghost" id="ai-conn" style="min-height:44px;margin:0">${on?"Change":"Connect"}</button></div>
  <p class="muted" style="margin:.2em 0 .6em">${on?"Connected: <b>"+esc(aiCfg().model)+"</b>. It runs on this device. You stay the author: you choose what to keep.":"Optional. Connect Ollama on this device and the helper can suggest ideas, draft a story for you to rework, and coach you page by page."}</p>
  <div class="sb-tools"><button type="button" class="ghost" id="ai-ideas">💡 Story ideas</button><button type="button" class="ghost" id="ai-draft">✨ Draft it for me</button></div>
  <div id="ai-ideas-out" class="sb-aiout" hidden></div></section>`;
}
function bindSetup(r){
  const keep=()=>{const t=$("#sb-t");if(t)ST.title=t.value};
  const need=fn=>()=>{keep();if(!aiOn())return connect(()=>setup());fn()};
  $("#ai-conn",r).onclick=()=>{keep();connect(()=>setup())};
  $("#ai-ideas",r).onclick=need(async()=>{
    const out=$("#ai-ideas-out",r);out.hidden=false;out.innerHTML='<p class="muted">Thinking… the first answer can take a minute.</p><button type="button" class="ghost" id="ai-stop">Stop</button>';$("#ai-stop",r).onclick=abortLive;
    const g=gen(ST.genre),sp=ROWS.filter(([k])=>ST.spark[k]).map(([k,l])=>l+": "+ST.spark[k]).join("; ");
    try{
      const txt=await chat([{role:"system",content:SYS},{role:"user",content:"Give exactly 3 different story ideas for a "+g.t+" story."+(sp?" You may build on these sparks: "+sp+".":"")+" Format each on its own line as: 1. Title: one sentence that sets up the story."}],220);
      const ideas=txt.split(/\n+/).map(l=>l.replace(/^\s*\d+[.)]\s*/,"").trim()).filter(l=>l.length>8).slice(0,3).filter(l=>!BAD.test(l));
      if(!ideas.length)throw new Error("The helper did not give ideas this time. Try again.");
      out.innerHTML=ideas.map((l,i)=>`<button type="button" class="sb-idea" data-i="${i}">${esc(l)}</button>`).join("")+'<small class="muted">Tap an idea to use it.</small>';
      $$(".sb-idea",out).forEach(b=>b.onclick=()=>{const l=ideas[+b.dataset.i],c=l.indexOf(":");const ti=c>0?clean(l.slice(0,c)).replace(/^title\s*/i,""):"";ST.idea=c>0?l.slice(c+1).trim():l;if(ti)$("#sb-t").value=ti.replace(/^"|"$/g,"");toast("Idea added to your story notes");b.classList.add("on")});
    }catch(e){out.innerHTML=`<p role="alert">${esc(e.reason==="stopped"?"Stopped.":errText(e))}</p>`}
  });
  $("#ai-draft",r).onclick=need(()=>{
    const ti=$("#sb-t").value.trim();ST.title=ti;
    const S=sheet(`<h3 style="margin:0 0 4px">✨ Draft it for me</h3><p class="is-note" style="margin:0 0 8px">The helper writes a first draft, one page at a time, from your kind of story and sparks. It is only a starting point: you read it, rewrite it and make it yours.</p>
     <label for="ai-n" style="font-weight:800">How many pages?</label><select id="ai-n" style="width:100%;min-height:46px;font-size:1rem;margin:2px 0 10px"><option>4</option><option selected>5</option><option>6</option><option>8</option></select>
     <p class="muted" style="margin:0 0 8px">With a small model each page takes about half a minute. You can stop at any time and keep what is written.</p><button type="button" class="big" id="ai-go">Start drafting</button>`);
    $("#ai-go",S.el).onclick=()=>{const n=+$("#ai-n",S.el).value;S.close();draft(n)};
  });
}
async function draft(n){
  const g=ST.genre,hasSp=!!SP[g];
  const s={id:uid(),title:ST.title||"",genre:g,notes:Object.assign({},hasSp?ST.spark:{},ST.idea?{idea:ST.idea}:{}),pages:Array.from({length:n},()=>""),kept:false,check:[],ai:true,at:Date.now(),upd:Date.now()};
  store().push(s);save();ST.id=s.id;
  const r=H.shell("stories",`${back("Drafting")}<section class="card"><h3 id="dr-h" style="margin:0 0 6px">Writing page 1 of ${n}…</h3><div class="is-dots" id="dr-d">${s.pages.map((_,k)=>`<i class="${k?"":"cur"}"></i>`).join("")}</div><div id="dr-t" class="sb-aiout" style="min-height:120px;white-space:pre-wrap"></div><p class="muted" id="dr-m" role="status" style="min-height:1.4em"></p><div class="is-nav"><button type="button" class="ghost" id="dr-stop">Stop and keep what is written</button></div></section>`);
  let stopped=false;$("#sb-b",r).onclick=()=>{stopped=true;abortLive();save();go("list")};$("#dr-stop",r).onclick=()=>{stopped=true;abortLive()};
  const dots=k=>$$("#dr-d i",r).forEach((d,j)=>{d.className=j<k?"on":j===k?"cur":""});
  let failed=null;
  for(let i=0;i<n&&!stopped;i++){
    $("#dr-h",r).textContent="Writing page "+(i+1)+" of "+n+"…";dots(i);$("#dr-t",r).textContent="";
    const st=stageFor(i,n),prev=s.pages.slice(0,i).filter(Boolean).join("\n\n").slice(-900);
    const prompt=ctxOf(s)+"\n"+(prev?"The story so far:\n"+prev+"\n\n":"")+"Now write page "+(i+1)+" of "+n+" of this story. This page is the "+st.n+": "+st.h+" Write 70 to 110 words in clear, vivid past-tense prose. Output only the text of this page.";
    let txt="";
    for(let t=0;t<2;t++){
      try{txt=clean(await chat([{role:"system",content:SYS},{role:"user",content:prompt}],230,x=>{$("#dr-t",r).textContent=clean(x)}));if(BAD.test(txt)){txt="";continue}break}
      catch(e){if(e.reason==="stopped"){stopped=true}else failed=e;break}
    }
    if(stopped||failed)break;
    if(!txt){failed=new Error("The helper wrote something that did not suit this app, so it was skipped.");break}
    s.pages[i]=txt;s.upd=Date.now();save();
  }
  const got=s.pages.filter(Boolean).length;
  if(!got){store().splice(store().indexOf(s),1);save()}
  if(failed||!got){
    const x=$("#dr-m",r);if(x)x.textContent=(failed?errText(failed):"Stopped before anything was written.");
    const nv=$(".is-nav",r);if(nv)nv.innerHTML=`${got?'<button type="button" class="big" id="dr-open">Keep what is written and edit</button>':'<button type="button" class="big" id="dr-back">Back</button>'}<button type="button" class="ghost" id="dr-conn">Connection settings</button>`;
    const o=$("#dr-open",r);if(o)o.onclick=()=>go("write",{id:s.id,page:0});const bk=$("#dr-back",r);if(bk)bk.onclick=()=>go("setup");const cn=$("#dr-conn",r);if(cn)cn.onclick=()=>connect();
    return;
  }
  if(!s.title){s.title="Untitled draft";save()}
  toast("Draft ready. Make it yours!");go("write",{id:s.id,page:0});
}
function aiRow(){
  return `<div class="sb-ai"><div class="sb-aihead"><b>🤖 Helper</b>${aiOn()?"":' <button type="button" class="ghost" id="ai-conn2" style="min-height:40px;margin:0">Connect</button>'}</div>
  <div class="sb-tools"><button type="button" class="ghost" id="ai-next">💡 What next?</button><button type="button" class="ghost" id="ai-cont">➕ Continue</button><button type="button" class="ghost" id="ai-pol">🪄 Polish</button><button type="button" class="ghost" id="ai-fb">🧐 Feedback</button></div>
  <div id="ai-out" class="sb-aiout" hidden></div></div>`;
}
function bindWrite(r,s,i,ta,flush){
  const out=$("#ai-out",r),cn=$("#ai-conn2",r);if(cn)cn.onclick=()=>{flush();connect(()=>write())};
  const run=(kind)=>async()=>{
    if(!aiOn())return connect(()=>{flush();write()});
    const page=ta.value.trim(),st=s.book?stageFor(i,s.pages.length):stageOf(i),before=s.pages.slice(0,i).filter(Boolean).join("\n\n").slice(-900);
    if(kind!=="next"&&kind!=="cont"&&!page){toast("Write a little first, then ask the helper");return}
    out.hidden=false;out.innerHTML='<p class="muted">Thinking… the first answer can take a minute.</p><button type="button" class="ghost" id="ai-stop">Stop</button>';$("#ai-stop",out).onclick=abortLive;
    let q,lim;
    const ctx=ctxOf(s)+(before?"\nEarlier pages:\n"+before:"")+(page?"\nThe writer's current page ("+st.n+"):\n"+page:"\nThe writer is starting the "+st.n+" page.");
    if(kind==="next"){q="Give exactly 3 different ideas for what could happen next in this story, as 3 short numbered lines. Do not write the story for them.";lim=150}
    else if(kind==="cont"){q="Continue the writer's current page from exactly where it stops, in the same voice. Write 50 to 90 more words. Output only the new text, not the text that is already there.";lim=190}
    else if(kind==="pol"){q="Rewrite the writer's current page to be clearer and more vivid. Keep the same events, voice and about the same length, and add no new events. Output only the rewritten page.";lim=Math.min(420,Math.max(160,Math.ceil(words(page)*2.2)))}
    else {q="Act as a kind writing coach. Give exactly 3 short pieces of feedback on the writer's current page as 3 numbered lines: one thing that works well, one thing to make clearer or stronger, and one specific idea to try. Do not rewrite the page.";lim=170}
    try{
      let txt=await chat([{role:"system",content:SYS},{role:"user",content:ctx+"\n\n"+q}],lim,x=>{const c=$("#ai-live",out);if(c)c.textContent=clean(x)});
      txt=clean(txt);if(BAD.test(txt))throw new Error("The helper wrote something that did not suit this app. Try again.");
      if(!txt)throw new Error("The helper had nothing to say this time. Try again.");
      const use=kind==="cont"?"Add to my page":kind==="pol"?"Use this version":"";
      out.innerHTML=`<div class="sb-ans" style="white-space:pre-wrap">${esc(txt)}</div><div class="sb-tools">${use?`<button type="button" class="big" id="ai-use" style="margin:0">${use}</button>`:""}<button type="button" class="ghost" id="ai-no">Dismiss</button></div>`;
      const u=$("#ai-use",out);if(u)u.onclick=()=>{ta.value=kind==="cont"?(ta.value.replace(/\s+$/,"")+" "+txt).trim():txt;ta.dispatchEvent(new Event("input"));out.hidden=true;toast(kind==="cont"?"Added. Now make it yours.":"Updated. Read it and tweak it.")};
      $("#ai-no",out).onclick=()=>{out.hidden=true};
    }catch(e){out.innerHTML=`<p role="alert">${esc(e.reason==="stopped"?"Stopped.":errText(e))}</p><div class="sb-tools"><button type="button" class="ghost" id="ai-no">Close</button></div>`;$("#ai-no",out).onclick=()=>{out.hidden=true}}
  };
  [["ai-next","next"],["ai-cont","cont"],["ai-pol","pol"],["ai-fb","fb"]].forEach(([id,k])=>{const b=$("#"+id,r);if(b)b.onclick=()=>{abortLive();run(k)()}});
}

/* ---------- write a whole book from a prompt ---------- */
const TONES=["Hopeful","Mysterious","Funny","Thoughtful","Exciting"];
const LENS={short:{t:"Short (fits the Story Nook)",ask:"30 to 50 words (2 to 4 sentences)",lim:120,secs:25},medium:{t:"Medium",ask:"70 to 110 words",lim:230,secs:45},long:{t:"Long",ask:"120 to 170 words",lim:350,secs:70}};
const EXAMPLES=["A navigator finds a map that redraws itself every night","Two cousins repair an old radio and hear a voice from far away","A science fair project gives an answer nobody expected"];
function bookForm(){
  const b=ST.bk=Object.assign({p:"",genre:"auto",tone:"Hopeful",n:8,len:"medium"},ST.bk||{});
  const on=aiOn();
  const r=H.shell("stories",`${back("A whole book")}
  <section class="card"><p class="is-note" style="margin:0 0 8px">Tell the helper what your book is about and it writes every page. It is a first draft: you can read, rewrite and keep it, and add it to the Story Nook.</p>
  <label for="bk-p" style="display:block;font-weight:800;margin-bottom:4px">What is your book about?</label>
  <textarea id="bk-p" class="sw-ta" maxlength="600" style="min-height:110px" placeholder="For example: A twelve-year-old pilot finds that the stars on her chart are slowly moving">${esc(b.p)}</textarea>
  <div class="sb-tools" style="margin-top:6px">${EXAMPLES.map((x,i)=>`<button type="button" class="ghost sb-ex" data-i="${i}" style="flex:1 1 100%;text-align:left;min-height:44px">💡 ${esc(x)}</button>`).join("")}</div></section>
  <section class="card"><div class="sb-opts"><label>Kind of story<select id="bk-g"><option value="auto">Let the helper choose</option>${GENRES.filter(g=>g.k!=="free").map(g=>`<option value="${g.k}" ${b.genre===g.k?"selected":""}>${g.t}</option>`).join("")}</select></label>
  <label>Tone<select id="bk-t">${TONES.map(t=>`<option ${b.tone===t?"selected":""}>${t}</option>`).join("")}</select></label>
  <label>Pages<select id="bk-n">${[6,8,10,12,16,20].map(n=>`<option ${b.n===n?"selected":""}>${n}</option>`).join("")}</select></label>
  <label>Length of each page<select id="bk-l">${Object.keys(LENS).map(k=>`<option value="${k}" ${b.len===k?"selected":""}>${LENS[k].t}</option>`).join("")}</select></label></div>
  <p class="muted" id="bk-est" style="margin:.6em 0 0"></p></section>
  ${on?"":`<p class="is-note" style="margin:0 2px 8px">The writing helper is not connected yet. Tap Write the book to connect it.</p>`}
  <div class="is-nav"><button type="button" class="big" id="bk-go">✨ Write the book</button></div>`);
  const upd=()=>{b.p=$("#bk-p",r).value;b.genre=$("#bk-g",r).value;b.tone=$("#bk-t",r).value;b.n=+$("#bk-n",r).value;b.len=$("#bk-l",r).value;
    const m=Math.max(1,Math.round(b.n*LENS[b.len].secs/60));$("#bk-est",r).textContent="On a small model this takes about "+m+" minute"+(m>1?"s":"")+" ("+b.n+" pages). You can stop at any time and keep what is written."};
  ["bk-p","bk-g","bk-t","bk-n","bk-l"].forEach(id=>{$("#"+id,r).oninput=upd;$("#"+id,r).onchange=upd});upd();
  $$(".sb-ex",r).forEach(x=>x.onclick=()=>{$("#bk-p",r).value=EXAMPLES[+x.dataset.i];upd()});
  $("#sb-b",r).onclick=()=>{upd();go("list")};
  $("#bk-go",r).onclick=()=>{upd();if(b.p.trim().length<8){toast("Tell the helper a little more about your book");$("#bk-p",r).focus();return}
    if(!aiOn())return connect(()=>bookForm());makeBook({p:b.p.trim(),genre:b.genre,tone:b.tone,n:b.n,len:b.len})};
}
async function makeBook(o){
  const gk=o.genre==="auto"?"free":o.genre,L=LENS[o.len]||LENS.medium,n=o.n;
  const s={id:uid(),title:"",genre:gk,notes:{idea:o.p},pages:Array.from({length:n},()=>""),kept:false,check:[],ai:true,book:true,at:Date.now(),upd:Date.now()};
  store().push(s);save();ST.id=s.id;
  const r=H.shell("stories",`${back("Writing your book")}<section class="card"><h3 id="dr-h" style="margin:0 0 6px">Planning the story…</h3><div class="is-dots" id="dr-d">${s.pages.map((_,k)=>`<i class="${k?"":"cur"}"></i>`).join("")}</div><div id="dr-t" class="sb-aiout" style="min-height:120px;white-space:pre-wrap"></div><p class="muted" id="dr-m" role="status" style="min-height:1.4em"></p><div class="is-nav"><button type="button" class="ghost" id="dr-stop">Stop and keep what is written</button></div></section>`);
  let stopped=false,failed=null;$("#sb-b",r).onclick=()=>{stopped=true;abortLive();save();go("list")};$("#dr-stop",r).onclick=()=>{stopped=true;abortLive()};
  const dots=k=>$$("#dr-d i",r).forEach((d,j)=>{d.className=j<k?"on":j===k?"cur":""});
  /* 1. a plan: a title and one line for every page */
  let plan=[];
  const kindTxt=o.genre==="auto"?"any kind of story that suits the idea":gen(o.genre).t;
  try{
    const txt=await chat([{role:"system",content:SYS},{role:"user",content:'Plan a story for a young writer aged 11 to 14 from this idea: "'+o.p+'". Kind of story: '+kindTxt+". Tone: "+o.tone+'. Write the plan in exactly this format: the first line is "Title: " and a good title, then exactly '+n+" numbered lines, one for each page, each a short sentence saying what happens on that page. The plan needs a beginning, a problem, a turning point and an ending."}],70+n*45,x=>{$("#dr-t",r).textContent=clean(x)});
    const lines=txt.split(/\n+/).map(l=>l.trim()).filter(Boolean);
    const tl=lines.find(l=>/^title\s*:/i.test(l));if(tl)s.title=clean(tl.replace(/^title\s*:/i,"")).replace(/^["“]|["”]$/g,"").slice(0,60);
    plan=lines.filter(l=>/^\d+[.)]/.test(l)).map(l=>clean(l.replace(/^\d+[.)]\s*/,""))).filter(l=>l&&!BAD.test(l));
  }catch(e){if(e.reason==="stopped")stopped=true;else failed=e}
  if(!stopped&&!failed){
    if(plan.length<n){const st=i=>stageFor(i,n);while(plan.length<n)plan.push(st(plan.length).n+": "+st(plan.length).h)}
    plan=plan.slice(0,n);s.notes.plan=plan;s.upd=Date.now();save();
    /* 2. every page, one at a time, with the plan and the page before it */
    for(let i=0;i<n&&!stopped;i++){
      $("#dr-h",r).textContent="Writing page "+(i+1)+" of "+n+"…";dots(i);$("#dr-t",r).textContent="";
      const prev=s.pages.slice(Math.max(0,i-2),i).filter(Boolean).join("\n\n").slice(-700),last=i===n-1;
      const prompt='Story idea: "'+o.p+'". Title: '+(s.title||"untitled")+". Tone: "+o.tone+". Kind: "+kindTxt+".\nThe plan, page by page:\n"+plan.map((l,k)=>(k+1)+". "+l).join("\n")+"\n\n"+(prev?"The story so far (the last pages):\n"+prev+"\n\n":"")+"Now write page "+(i+1)+" of "+n+", which is: "+plan[i]+"\nWrite "+L.ask+" in clear, vivid past-tense prose. Do not repeat earlier events. "+(last?"This is the final page, so bring the story to a satisfying end.":"Do not end the story on this page.")+" Output only the text of this page.";
      let txt="";
      for(let t=0;t<2;t++){
        try{txt=clean(await chat([{role:"system",content:SYS},{role:"user",content:prompt}],L.lim,x=>{$("#dr-t",r).textContent=clean(x)}));if(BAD.test(txt)){txt="";continue}break}
        catch(e){if(e.reason==="stopped")stopped=true;else failed=e;break}
      }
      if(stopped||failed)break;
      if(!txt){failed=new Error("The helper wrote something that did not suit this app, so it was skipped.");break}
      s.pages[i]=txt;s.upd=Date.now();save();
    }
  }
  const got=s.pages.filter(Boolean).length;
  if(!got){const ix=store().indexOf(s);if(ix>=0)store().splice(ix,1);save()}
  if(failed||!got){
    const x=$("#dr-m",r);if(x)x.textContent=failed?errText(failed):"Stopped before anything was written.";
    const nv=$(".is-nav",r);if(nv)nv.innerHTML=`${got?'<button type="button" class="big" id="dr-open">Keep what is written and edit</button>':'<button type="button" class="big" id="dr-back">Back</button>'}<button type="button" class="ghost" id="dr-conn">Connection settings</button>`;
    const op=$("#dr-open",r);if(op)op.onclick=()=>go("write",{id:s.id,page:0});const bk=$("#dr-back",r);if(bk)bk.onclick=()=>go("book");const cn=$("#dr-conn",r);if(cn)cn.onclick=()=>connect();
    return;
  }
  if(!s.title)s.title="Untitled book";save();
  toast(stopped?"Stopped. Here is what was written.":"Your book is ready. Read it and make it yours!");go(stopped?"write":"review",{id:s.id,page:0});
}
function toNook(s){
  const pages=s.pages.map(p=>p.trim()).filter(Boolean);if(!pages.length){toast("Write something first");return false}
  let S;try{S=A().S()}catch(e){return false}
  const before=Array.isArray(S.stories)?S.stories.slice():[],saved={id:"nk"+s.id,band:"e",emoji:gen(s.genre).e,title:s.title||"Untitled",pages,art:[],made:true};
  S.stories=[saved].concat(before.filter(x=>x.id!==saved.id)).slice(0,30);
  try{A().save()}catch(e){S.stories=before;toast("Storage is full. Ask a grown-up to export and reset.");return false}
  s.nook=true;s.nookAt=Date.now();save();
  toast("Added to the Story Nook. It shows there the next time the app opens.");return true;
}
/* ---------- looks ---------- */
if(!$("#sb-css")){const s=document.createElement("style");s.id="sb-css";s.textContent=`
.sb-card{padding:10px 12px;border-radius:16px;border:1px solid rgba(165,155,255,.3);background:rgba(22,24,58,.62);color:inherit}
.sb-top{display:flex;align-items:center;gap:12px;min-height:48px}.sb-top .ic{font-size:1.7rem;width:40px;text-align:center}.sb-top .t{flex:1;min-width:0;display:flex;flex-direction:column}.sb-top .t small{opacity:.8}
.sb-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:8px}.sb-row .ghost{flex:1 1 0;min-height:44px;margin:0}.sb-row span{flex:1 1 100%}
.sb-genres{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.sb-g{display:flex;flex-direction:column;align-items:flex-start;gap:2px;text-align:left;padding:10px;border-radius:14px;border:1px solid rgba(165,155,255,.3);background:rgba(22,24,58,.55);color:inherit;font:inherit;cursor:pointer;min-height:84px}
.sb-g span{font-size:1.4rem}.sb-g small{opacity:.8;font-size:.74rem;line-height:1.2}.sb-g.on{border-color:#ffd27a;box-shadow:0 0 14px rgba(255,210,122,.4)}
.sb-sh{display:flex;align-items:center;justify-content:space-between;gap:8px}.sb-sh .ghost{min-height:44px;margin:0}
.sb-spark{display:flex;align-items:center;gap:8px;padding:8px 0;border-top:1px solid rgba(165,155,255,.18)}.sb-spark .l{flex:0 0 76px;font-weight:800;font-size:.85rem}.sb-spark .v{flex:1;min-width:0;line-height:1.3}.sb-d{flex:0 0 44px;min-height:44px;padding:0 !important;margin:0}
.sw-ta{width:100%;min-height:220px;font:inherit;font-size:1.02rem;line-height:1.55;padding:12px;border-radius:14px;background:rgba(10,12,40,.7);color:inherit;border:1px solid rgba(165,155,255,.4);resize:vertical;box-sizing:border-box}
.sb-meta{display:flex;justify-content:space-between;gap:8px;font-size:.82rem;opacity:.85;margin:4px 2px 0}
.sb-tools{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}.sb-tools .ghost{flex:1 1 0;min-height:44px;margin:0;white-space:nowrap}
.sb-notes{margin:2px 0 8px;padding:8px 12px;border-radius:14px;border:1px solid rgba(165,155,255,.3);background:rgba(22,24,58,.55)}.sb-notes summary{cursor:pointer;font-weight:800;min-height:34px;display:flex;align-items:center}.sb-notes p{margin:.3em 0;font-size:.92rem}
.sb-p{line-height:1.6;margin:.7em 0}.sb-ck{display:flex;align-items:center;gap:10px;min-height:44px}.sb-ck input{width:22px;height:22px;flex:0 0 22px}
.sb-jump{min-height:36px;padding:2px 12px}
.sb-ai{margin:10px 0 2px;padding:8px 10px;border-radius:14px;border:1px dashed rgba(165,155,255,.45)}.sb-aihead{display:flex;align-items:center;gap:8px;min-height:36px}
.sb-aiout{margin-top:8px;padding:10px 12px;border-radius:12px;background:rgba(10,12,40,.7);border:1px solid rgba(165,155,255,.3);line-height:1.5}.sb-aiout[hidden]{display:none}
.sb-idea{display:block;width:100%;text-align:left;margin:6px 0;padding:10px 12px;min-height:48px;border-radius:12px;border:1px solid rgba(165,155,255,.4);background:rgba(22,24,58,.7);color:inherit;font:inherit;line-height:1.35;cursor:pointer}.sb-idea.on{border-color:#ffd27a}
.sb-ans{line-height:1.55;margin:.2em 0 .6em}
.sb-tools .sb-ex{white-space:normal !important;text-align:left;line-height:1.3;padding:8px 12px}
.sb-opts{display:grid;grid-template-columns:1fr;gap:10px}.sb-opts label{display:flex;flex-direction:column;gap:4px;font-weight:800;font-size:.9rem}.sb-opts select{min-height:46px;font-size:1rem;font-weight:400;width:100%}
@media (max-width:520px){.sb-genres{grid-template-columns:repeat(2,minmax(0,1fr))}.sb-spark .l{flex-basis:64px}}
`;document.head.appendChild(s)}
})();
