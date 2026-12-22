/* Glimmer Trail: Interstellar+ Story Studio. Loaded after interstellar_read.js. Offline, no AI, no network, no grown-up gate.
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
const grown=()=>{try{const S=A().S();return (Array.isArray(S.stories)?S.stories:[]).filter(b=>b&&Array.isArray(b.pages)&&b.pages.length&&b.band==="e")}catch(e){return[]}};
const gen=k=>GENRES.find(g=>g.k===k)||GENRES[4];
function reroll(row){const g=SP[ST.genre];if(g)ST.spark[row]=pick(g[row])}
function sparkAll(){ST.spark={};ROWS.forEach(r=>reroll(r[0]))}
function back(to){return `<div class="is-lh"><button type="button" class="ghost is-back" id="sb-b" aria-label="Back">←</button><div class="t"><small>Story Studio</small><b>${esc(to)}</b></div><span class="ic2" aria-hidden="true">✍️</span></div>`}
function go(v,o){Object.assign(ST,{v},o||{});studio()}
function studio(p){
  if(p&&p.v){ST.v=p.v;if(p.id)ST.id=p.id}
  ({list,setup,write,review,read,gread}[ST.v]||list)();
}
/* ---------- the list ---------- */
function list(){
  const mine=store().slice().sort((a,b)=>(b.upd||0)-(a.upd||0)),gk=grown();
  const r=H.shell("stories",`<div class="is-lh"><button type="button" class="ghost is-back" id="sb-b" aria-label="Back to the Reading Room">←</button><div class="t"><small>Reading Room</small><b>Story Studio</b></div><span class="ic2" aria-hidden="true">✍️</span></div>
  <p class="is-note" style="margin:2px 2px 10px">Write your own stories. Pick a kind of story, roll some sparks if you want ideas, then write it page by page. Your stories stay on this device.</p>
  <button type="button" class="big" id="sb-new" style="margin:0 0 12px">✍️ Start a new story</button>
  ${mine.length?`<h3 style="margin:8px 0 6px">Your stories</h3><div class="ir-list">${mine.map(s=>`<div class="sb-card" data-id="${s.id}"><div class="sb-top"><span class="ic" aria-hidden="true">${gen(s.genre).e}</span><span class="t"><b>${esc(s.title||"Untitled")}</b><small>${total(s)} words · ${s.pages.length} pages · ${s.kept?"kept":"in progress"}</small></span></div>
   ${ST.confirm===s.id?`<div class="sb-row"><span>Delete this story for good?</span><button type="button" class="ghost danger" data-do="yes">Yes, delete</button><button type="button" class="ghost" data-do="no">Keep it</button></div>`:`<div class="sb-row"><button type="button" class="ghost" data-do="read">Read</button><button type="button" class="ghost" data-do="edit">Edit</button><button type="button" class="ghost" data-do="del" aria-label="Delete">🗑️</button></div>`}</div>`).join("")}</div>`:`<p class="muted" style="padding:6px 2px">No stories yet. Your first one is a few pages away.</p>`}
  ${gk.length?`<h3 style="margin:14px 0 6px">Made with a grown-up</h3><div class="ir-list">${gk.map((b,i)=>`<button type="button" class="ir-card" data-g="${i}"><span class="ic" aria-hidden="true">${esc(b.emoji||"✨")}</span><span class="t"><b>${esc(b.title)}</b><small>${b.pages.length} pages · made with Glim</small></span><span aria-hidden="true">›</span></button>`).join("")}</div>`:""}`);
  $("#sb-b",r).onclick=()=>H.go("stories");
  $("#sb-new",r).onclick=()=>{ST.genre="scifi";ST.title="";sparkAll();go("setup")};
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
  <section class="card"><label for="sb-t" style="display:block;font-weight:800;margin-bottom:4px">Title (you can change it later)</label><input id="sb-t" type="text" maxlength="60" placeholder="Untitled" value="${esc(ST.title)}" autocomplete="off" style="width:100%;min-height:46px;font-size:1rem"></section>
  <div class="is-nav"><button type="button" class="big" id="sb-go">Begin writing</button></div>`);
  $("#sb-b",r).onclick=()=>go("list");
  $$(".sb-g",r).forEach(b=>b.onclick=()=>{ST.title=$("#sb-t").value;ST.genre=b.dataset.k;sparkAll();setup()});
  const all=$("#sb-all",r);if(all)all.onclick=()=>{ST.title=$("#sb-t").value;sparkAll();setup()};
  $$(".sb-d",r).forEach(b=>b.onclick=()=>{reroll(b.dataset.r);$("#sp-"+b.dataset.r).textContent=ST.spark[b.dataset.r]});
  $("#sb-go",r).onclick=()=>{
    const s={id:uid(),title:$("#sb-t").value.trim(),genre:g,notes:hasSp?Object.assign({},ST.spark):{},pages:STAGES.map(()=>""),kept:false,check:[],at:Date.now(),upd:Date.now()};
    store().push(s);save();go("write",{id:s.id,page:0});
  };
}
/* ---------- writing, a page at a time ---------- */
let timer=null;
function write(){
  const s=get(ST.id);if(!s)return list();
  const i=Math.max(0,Math.min(ST.page,s.pages.length-1)),st=stageOf(i),n=s.notes||{};
  const hasN=ROWS.some(([k])=>n[k]);
  const r=H.shell("stories",`${back(s.title||"Untitled")}
  <div class="is-dots" aria-hidden="true">${s.pages.map((_,k)=>`<i class="${k<i?"on":k===i?"cur":""}"></i>`).join("")}</div>
  ${hasN?`<details class="sb-notes"><summary>Your sparks</summary>${ROWS.filter(([k])=>n[k]).map(([k,l,e])=>`<p><b>${e} ${l}:</b> ${esc(n[k])}</p>`).join("")}</details>`:""}
  <section class="card" style="position:relative"><button type="button" class="is-spk" id="sb-spk" aria-label="Read this page aloud" title="Read aloud">🔊</button>
   <small class="muted">Page ${i+1} of ${s.pages.length}</small><h3 style="margin:.1em 0 .2em;padding-right:46px">${esc(st.n)}</h3><p class="is-note" style="margin:0 0 8px">${esc(st.h)}</p>
   <textarea id="sb-ta" class="sw-ta" aria-label="Page ${i+1} text" placeholder="Write here">${esc(s.pages[i])}</textarea>
   <div class="sb-meta"><span id="sb-wc">${words(s.pages[i])} words</span><span>${total(s)} in the whole story</span></div>
   <div class="is-nav">${i?'<button type="button" class="ghost" id="sb-prev">← Back</button>':""}${i<s.pages.length-1?'<button type="button" class="big" id="sb-next">Next page</button>':'<button type="button" class="big" id="sb-fin">Finish and review</button>'}</div>
   <div class="sb-tools">${s.pages.length<MAXP?'<button type="button" class="ghost" id="sb-add">+ Add a page</button>':""}${s.pages.length>3&&!words(s.pages[s.pages.length-1])&&i<s.pages.length-1?'<button type="button" class="ghost" id="sb-rm">Remove empty last page</button>':""}<button type="button" class="ghost" id="sb-rv">Review now</button></div></section>`);
  const ta=$("#sb-ta",r),commit=()=>{s.pages[i]=ta.value;s.upd=Date.now();s.kept=s.kept;save();$("#sb-wc").textContent=words(ta.value)+" words"};
  ta.oninput=()=>{s.pages[i]=ta.value;s.upd=Date.now();$("#sb-wc").textContent=words(ta.value)+" words";clearTimeout(timer);timer=setTimeout(()=>save(),500)};
  const flush=()=>{clearTimeout(timer);s.pages[i]=ta.value;s.upd=Date.now();save()};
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
  <div class="is-nav"><button type="button" class="ghost" id="sb-copy">📋 Copy text</button><button type="button" class="ghost" id="sb-dl">⬇️ Download</button></div>`);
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
@media (max-width:520px){.sb-genres{grid-template-columns:repeat(2,minmax(0,1fr))}.sb-spark .l{flex-basis:64px}}
`;document.head.appendChild(s)}
})();
