/* Glimmer Trail: Activity log. Records what happens on this device, per explorer, for grown-ups to review.
   Stored locally with the rest of the saved data (and included in backups). Nothing is sent anywhere. */
(function(){
"use strict";
const A=()=>window.GT_API;
const pad=n=>String(n).padStart(2,"0");
const dkey=ms=>{const d=new Date(ms);return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate())};
const hhmm=ms=>{const d=new Date(ms);return pad(d.getHours())+":"+pad(d.getMinutes())};
const dayLabel=k=>{const [y,m,d]=k.split("-").map(Number);return new Date(y,m-1,d).toLocaleDateString(undefined,{weekday:"short",month:"short",day:"numeric"})};
const quest=id=>((typeof GT!=="undefined"&&GT.QUESTS)||[]).find(q=>q.id===id);
const game=id=>(window.GTGames||[]).find(g=>g.id===id);
const itemName=id=>{const g=window.GTPet;return g&&g.BY&&g.BY[id]?g.BY[id].n:id};
const MAXLOG=1500;

function add(k,a,x){
  try{
    const api=A();if(!api||!api.D)return;
    const d=api.D();d.log=d.log||[];
    const now=Date.now(),last=d.log[d.log.length-1];
    if(k==="open"&&last&&last.k==="open"&&now-last.t<60000)return;
    d.log.push(Object.assign({t:now,k,a:String(a||"")},x||{}));
    if(d.log.length>MAXLOG)d.log.splice(0,d.log.length-MAXLOG);
    api.save();
  }catch(e){}
}
const lessonTitle=id=>{try{const s=window.GTLessons.steps().find(x=>x.id===id);return s?s.title:id}catch(e){return id}};
const pathTitle=id=>{try{const p=window.GTLessons.paths().find(x=>x.id===id);return p?p.title:id}catch(e){return id}};
const nice=k=>{const s=String(k).replace(/_/g," ");return s.charAt(0).toUpperCase()+s.slice(1)};
function describe(e){
  switch(e.k){
    case "open":return "Opened the app";
    case "quest_start":return "Started "+((quest(e.a)||{}).title||e.a);
    case "quest_done":return "Finished "+((quest(e.a)||{}).title||e.a)+(e.stars?" (+"+e.stars+" stars)":"");
    case "game":return "Played "+((game(e.a)||{}).title||e.a)+" · level "+(e.lvl||1)+" · "+(e.perf==null?({win:"won",lose:"Buddy won",draw:"tied",team:"teamwork"}[e.result]||""):e.perf+"%");
    case "pet_care":return "Cared for their pet";
    case "pet_play":return "Played with their pet using "+itemName(e.a)+(e.secs?" for "+e.secs+" seconds":"");
    case "buy":return "Bought "+(e.name||itemName(e.a))+" for "+(e.price||0)+" stars";
    case "chest":return e.a==="stars"?"Opened the prize chest (bonus stars)":"Opened the prize chest: "+itemName(e.a)+(e.rare?" (special!)":"");
    case "checkin":return "Checked in for Glim's gift: "+(e.a==="stars"?"+"+(e.n||"")+" stars":itemName(e.a));
    case "glow_jar":return "Filled the Glow Jar: "+e.a+" (jar "+(e.n||"")+")";
    case "grand_glow":return "Lit every lantern today: Grand Glow day "+(e.n||e.a);
    case "checkin_week":return "Opened the Weekly Treasure: "+(e.a==="stars"?"bonus stars":itemName(e.a));
    case "pet_story":return "Read a Pet House story: "+e.a;
    case "pet_brave":return "Pet is brave now, no longer worried about the "+e.a;
    case "pet_level":return "Pet friendship level: "+e.a;
    case "pet_cook":return "Cooked in the Pet House kitchen: "+e.a;
    case "pet_clean":return "Practiced in the Pet House washroom: "+e.a;
    case "story_kept":return "Kept a story: "+e.a;
    case "ai_items":return "Added "+(e.n||"")+" new store items";
    case "mini":return "Finished the mini lesson: "+lessonTitle(e.a);
    case "lesson":return "Opened the lesson: "+lessonTitle(e.a);
    case "lesson_path":return "Finished the path: "+pathTitle(e.a);
    case "path_added":return "A grown-up added a learning path";
    case "trace":return "Traced "+e.a;
    case "time_match":return "Played Time Match";
    case "outside":return "Went outside: "+(((window.GTOutside&&window.GTOutside._t&&window.GTOutside._t.PROMPTS)||[]).find(x=>x.id===e.a)||{text:e.a}).text+(e.noticed?" (noticed: "+e.noticed+")":"");
    case "kind":return kindLine(e);
    case "reflect":return reflectLine(e);
    default:return nice(e.k)+(e.a?": "+e.a:"");
  }
}
const kindLine=e=>{
  const a=String(e.a||"");
  if(a.indexOf("story:")===0){const id=a.slice(6),L=(window.GTKind&&window.GTKind._t&&window.GTKind._t.STORIES)||[],s=L.find(x=>x.id===id);return "Helped Buddy in the story “"+(s?s.title:id)+"”"+(e.max?" ("+(e.hearts||0)+" of "+e.max+" hearts)":"")}
  if(a==="calm")return "Took a calm breathing moment"+(e.felt?" (felt "+({better:"better",same:"the same",unsure:"not sure"}[e.felt]||e.felt)+")":"");
  if(a==="goodgame")return "Said something kind after a game";
  return "Kindness: "+a;
};
const reflectLine=e=>{
  const S=(window.GTReflect&&window.GTReflect._t&&window.GTReflect._t.SETS)||{},set=S[e.result],o=set&&e.ans?set.o.find(x=>x[0]===e.ans):null;
  return "Thought about "+((game(e.a)||{}).title||e.a)+(o?": “"+o[1]+"”":"")+(e.feel?" · Buddy felt "+({easy:"a bit easy",right:"just right",hard:"a bit hard"}[e.feel]||e.feel):"");
};
function entries(pid,range){
  const S=A().S(),d=S.data[pid]||{},now=Date.now();
  const start=new Date();start.setHours(0,0,0,0);
  const cut=range==="today"?start.getTime():range==="7"?now-7*864e5:range==="30"?now-30*864e5:0;
  return (d.log||[]).filter(e=>e.t>=cut);
}
function minutes(list){
  let ms=0;
  for(let i=1;i<list.length;i++){const gap=list[i].t-list[i-1].t;if(gap<=5*60000&&dkey(list[i].t)===dkey(list[i-1].t))ms+=gap}
  return Math.max(list.length?1:0,Math.round(ms/60000));
}
function csv(pid,range){
  const S=A().S(),p=S.profiles.find(x=>x.id===pid),q=v=>{let s=String(v==null?"":v);if(/^[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'};
  const rows=[["explorer","date","time","type","what","stars","level","score_percent"]];
  entries(pid,range).forEach(e=>rows.push([p?p.name:pid,dkey(e.t),hhmm(e.t),e.k,describe(e),e.stars||"",e.lvl||"",e.perf==null?"":e.perf]));
  return rows.map(r=>r.map(q).join(",")).join("\n");
}
const sel={who:null,range:"7"};
function body(){
  const a=A(),S=a.S(),esc=a.esc;
  const pid=sel.who&&S.profiles.find(p=>p.id===sel.who)?sel.who:(S.current||(S.profiles[0]||{}).id);
  const d=S.data[pid]||{},list=entries(pid,sel.range);
  const done=list.filter(e=>e.k==="quest_done").length,games=list.filter(e=>e.k==="game").length,care=list.filter(e=>e.k==="pet_care").length;
  const stars=list.reduce((s,e)=>s+(e.stars||0),0),buys=list.filter(e=>e.k==="buy").length,lessons=list.filter(e=>e.k==="mini"||e.k==="trace"||e.k==="time_match").length;
  const days={};list.forEach(e=>{(days[dkey(e.t)]=days[dkey(e.t)]||[]).push(e)});
  const keys=Object.keys(days).sort().reverse(),todayK=dkey(Date.now());
  const pills=`<div class="row act-pills"><span class="pill">🏮 ${done} quests</span><span class="pill">🎮 ${games} games</span><span class="pill">⭐ ${stars} earned</span><span class="pill">🐾 ${care} pet care</span><span class="pill">📚 ${lessons} lessons</span><span class="pill">🛍️ ${buys} bought</span><span class="pill">⏱️ ≈ ${minutes(list)} min</span></div>`;
  const dayHTML=keys.length?keys.map(k=>{
    const L=days[k];
    return `<details class="act-day" ${k===todayK?"open":""}><summary><b>${dayLabel(k)}</b> · ${L.filter(e=>e.k==="quest_done").length} quests · ${L.filter(e=>e.k==="game").length} games · ≈ ${minutes(L)} min</summary><ul>${L.slice().reverse().map(e=>`<li><span class="act-t">${hhmm(e.t)}</span> ${esc(describe(e))}</li>`).join("")}</ul></details>`}).join(""):'<p class="muted">Nothing recorded in this time range yet.</p>';
  const sk=Object.keys(d.skill||{}).filter(id=>d.skill[id].plays>0).map(id=>({n:(quest(id)||game(id)||{title:id}).title,s:d.skill[id]})).sort((x,y)=>y.s.plays-x.s.plays);
  const skHTML=sk.length?`<table><tr><th>Skill or game</th><th>Level</th><th>Plays</th></tr>${sk.map(x=>`<tr><td>${esc(x.n)}</td><td>${x.s.lvl}</td><td>${x.s.plays}</td></tr>`).join("")}</table>`:'<p class="muted">Levels appear after the first plays.</p>';
  const rw=d.rw||{};
  const tot=`<p class="muted">Stars earned: ${d.stars||0} · spent: ${d.spent||0} · glow days: ${(d.visits||[]).length} · full trails: ${(rw.days||[]).length} · best streak: ${rw.best||0}</p>`;
  return pills+dayHTML+'<h4 style="margin:14px 0 6px">Skills and levels</h4><div style="overflow-x:auto">'+skHTML+'</div>'+tot;
}
const SECTION=()=>{
  const a=A(),S=a.S(),pid=sel.who||S.current||(S.profiles[0]||{}).id;
  return `<h3>📋 Activity &amp; progress</h3><div class="card" id="act-sec"><p class="muted">What each explorer did and when. Stays on this device.</p><div class="row" style="gap:8px;margin-bottom:10px"><select id="act-who" aria-label="Explorer">${S.profiles.map(p=>`<option value="${a.esc(p.id)}" ${p.id===pid?"selected":""}>${a.esc(p.avatar)} ${a.esc(p.name)}</option>`).join("")}</select><select id="act-range" aria-label="Time range"><option value="today">Today</option><option value="7" selected>Last 7 days</option><option value="30">Last 30 days</option><option value="all">Everything</option></select><button class="ghost" id="act-csv">⬇ Export CSV</button></div><div id="act-body"></div></div>`;
};
function bind(){
  const a=A(),b=document.getElementById("act-body"),w=document.getElementById("act-who"),r=document.getElementById("act-range");
  if(!b||!w||!r)return;
  sel.who=w.value;r.value=sel.range;
  const draw=()=>{b.innerHTML=body()};
  w.onchange=()=>{sel.who=w.value;draw()};
  r.onchange=()=>{sel.range=r.value;draw()};
  document.getElementById("act-csv").onclick=()=>{
    const blob=new Blob([csv(w.value,r.value)],{type:"text/csv"}),l=document.createElement("a");
    l.href=URL.createObjectURL(blob);l.download="glimmer-trail-activity-"+dkey(Date.now())+".csv";l.click();URL.revokeObjectURL(l.href);
  };
  draw();
}
function inject(){
  const v=document.getElementById("view"),api=A();
  const gu=v&&v.querySelector(".gu");if(!gu||!api||!api.S||gu.querySelector("#act-sec"))return;
  const hs=[...gu.querySelectorAll("h3")];
  const anchor=hs.find(h=>/^Kept stories/.test(h.textContent))||hs.find(h=>/^Your data/.test(h.textContent));
  if(!anchor)return;
  anchor.insertAdjacentHTML("beforebegin",SECTION());bind();
}
function start(){const v=document.getElementById("view");if(v){new MutationObserver(inject).observe(v,{childList:true});inject()}}
window.GTLog={add,entries,csv,describe};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
