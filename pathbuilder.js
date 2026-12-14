/* Glimmer Trail: Learning Path Workshop. Grown-ups build learning paths for the Lessons tab, with or without AI.
   - A path is an ordered list of lessons that already exist in the app (by id). Nothing else can go in it, so the AI never writes lesson content.
   - Three ways to start a draft: "Suggest with AI" (local Ollama, if connected), "Suggest without AI" (a built-in helper that matches your goal to lessons
     and balances heart, mind, body and skills), or "Start blank". Then you edit it: rename, reorder, remove, add lessons, pick who sees it.
   - Nothing reaches a child until a grown-up presses "Add to Lessons". AI is sent only the list of lesson names and your goal words: no names, no profile data, no stars.
   - Saved paths live in settings (S.lessonPaths), shared by every explorer, and show on the Lessons tab as "Made by a grown-up". Remove them any time.
   Shows up in Grown-ups, on the Create tab. Loaded after lessons.js. */
(function(){
"use strict";
const A=()=>window.GT_API,Ls=()=>window.GTLessons;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const BAD=/\b(kill|killer|gun|knife|sword|blood|dead|death|die|dying|beer|wine|vodka|whisky|whiskey|cigar|cigarette|smoke|smoking|drug|drugs|sex|sexy|nude|bomb|weapon|devil|demon|ghost|zombie|skull|poop|hate|stupid|ugly|nike|adidas|disney|pokemon|mario|marvel|lego|barbie|coca|cola|pepsi|mcdonalds|starbucks|nintendo|batman|spiderman)\b/i;
const EMBLOCK=/[💀☠🔪🗡🔫💣🩸👻🧟😈👹👺💩🍺🍷🍸🍹🍻🥃🚬💊🔞⚔🪓🧨🏹🪦⚰\u00A9\u00AE\u2122]/gu;
const EMO=/\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic}|\p{Emoji_Modifier})*/u;
const cleanEmoji=x=>{const m=String(x||"").replace(EMBLOCK,"").match(EMO);return m?m[0]:""};
const cleanText=(x,max)=>{const s=String(x||"").replace(/<[^>]*>/g,"").replace(/[^\p{L}\p{N} '&,.!?\-]/gu,"").replace(/\s+/g," ").trim().slice(0,max);return BAD.test(s)?"":s};
const MIN=3,MAX=10,MAXPATHS=12;
const COLORS={heart:"#f9a8d4",mind:"#c4b5fd",body:"#86efac",skills:"#fcd34d"};
const DOMS=[["heart","💗 Heart"],["mind","🧠 Mind"],["body","💪 Body"],["skills","✏️ Skills"]];
const EMOJIS=["🧭","🌟","🎯","🧩","⏰","💗","🧠","💪","✏️","🚀"];
const BANDS=()=>(window.GT&&window.GT.BANDS)||{};
const tierName=t=>{const b=BANDS()[t];return b?b.emoji+" "+b.label+" ("+b.ages+")":t};
const saved=()=>{const s=A().S();if(!Array.isArray(s.lessonPaths))s.lessonPaths=[];return s.lessonPaths};
const catalog=()=>{try{return Ls().steps()}catch(e){return []}};
const fits=(s,t)=>!s.tiers||s.tiers.includes(t);
const st={draft:null,tier:"p",goal:"",n:5,msg:"",busy:false};

/* ---------- checking a draft: only lessons that exist, no repeats, safe text ---------- */
function validate(raw,allowed){
  if(!raw||typeof raw!=="object")return null;
  const ids=[];(Array.isArray(raw.steps)?raw.steps:[]).forEach(x=>{const id=String(x==null?"":x).trim();if(allowed.has(id)&&!ids.includes(id))ids.push(id)});
  if(ids.length<MIN)return null;
  return {title:cleanText(raw.title,40)||"New path",e:cleanEmoji(raw.emoji)||"🧭",blurb:cleanText(raw.blurb,120),steps:ids.slice(0,MAX)};
}

/* models sometimes wrap the path, or name lessons as objects: make it {steps:[ids]} before checking */
function normPath(raw){
  if(Array.isArray(raw))raw={steps:raw};
  if(!raw||typeof raw!=="object")return raw;
  let o=raw;
  if(!Array.isArray(o.steps)&&!Array.isArray(o.lessons)&&!Array.isArray(o.lesson_ids)){const inner=Object.values(o).find(x=>x&&typeof x==="object"&&!Array.isArray(x)&&(Array.isArray(x.steps)||Array.isArray(x.lessons)||Array.isArray(x.lesson_ids)));if(inner)o=Object.assign({},o,inner)}
  const arr=Array.isArray(o.steps)?o.steps:Array.isArray(o.lessons)?o.lessons:Array.isArray(o.lesson_ids)?o.lesson_ids:[];
  return Object.assign({},o,{steps:arr.map(x=>x&&typeof x==="object"?(x.id||x.lesson_id||x.lesson||x.name||""):x)});
}
/* ---------- the helper that needs no AI ---------- */
const WORDS=[
  [/time|clock|hour|minute|o'?clock|watch/,["t_"]],
  [/kitchen|cook|food|meal|sandwich|table|snack|recipe/,["kh_"]],
  [/health|habit|teeth|tooth|brush|germ|water|hygiene|wash|sleep|bedtime/,["hh_","kh_wash"]],
  [/calm|breath|relax|settle|bedtime|sleep/,["q_breathe","q_stretch","q_thankjar","q_notice"]],
  [/feel|emotion|mood|kind|friend|empath|share|grateful|thank/,["q_nameit","q_kindheart","q_thankjar","q_tryagain","q_breathe"]],
  [/write|writing|letter|abc|alphabet|trace|handwrit|name/,["tr_"]],
  [/number|count|math|digit|shape|measure|addition/,["tr_num","tr_teen","nm_","t_"]],
  [/puzzle|logic|think|pattern|solve|brain|problem/,["lab_","cube_","q_sortit","q_focus","q_memory"]],
  [/curious|wonder|question|science|scientist|plant|animal|weather|space|nature|why|learn/,["q_wonder","sc_","q_askwhy","q_notice","q_teach"]],
  [/move|exercise|active|body|dance|rhythm|music|beat|animal/,["q_stretch","q_moves","q_beat"]],
  [/memory|remember|focus|attention|notice/,["q_memory","q_focus","q_notice"]]
];
function localSuggest(tier,goal,n){
  const all=catalog().filter(s=>fits(s,tier)),g=String(goal||"").toLowerCase();
  const order=new Map(all.map((s,i)=>[s.id,i]));
  const score=new Map();
  WORDS.forEach(([re,ids])=>{if(re.test(g))ids.forEach((p,k)=>all.forEach(s=>{if(s.id===p||(p.endsWith("_")&&s.id.startsWith(p)))score.set(s.id,(score.get(s.id)||0)+10-Math.min(k,5))}))});
  g.split(/[^a-z0-9']+/).filter(w=>w.length>2).forEach(w=>all.forEach(s=>{if((s.title+" "+s.dom).toLowerCase().includes(w))score.set(s.id,(score.get(s.id)||0)+3)}));
  let pick=all.filter(s=>score.get(s.id)>0).sort((a,b)=>score.get(b.id)-score.get(a.id)||order.get(a.id)-order.get(b.id)).slice(0,n);
  if(pick.length<MIN){
    const by={};all.forEach(s=>(by[s.dom]=by[s.dom]||[]).push(s));
    const bal=[];let k=0;
    while(bal.length<n&&k<10){DOMS.forEach(([d])=>{const s=(by[d]||[])[k];if(s&&!bal.includes(s)&&!pick.includes(s)&&bal.length+pick.length<n)bal.push(s)});k++}
    pick=pick.concat(bal);
  }
  pick.sort((a,b)=>order.get(a.id)-order.get(b.id));
  const dom=(pick[0]||{}).dom||"mind",t=cleanText(goal,30);
  return {title:t?t[0].toUpperCase()+t.slice(1):"A path for "+((BANDS()[tier]||{}).label||"me"),e:"🧭",blurb:"A path made by a grown-up.",steps:pick.map(s=>s.id).slice(0,MAX),color:COLORS[dom]};
}

/* ---------- the AI (optional, local, only picks lessons by id) ---------- */
async function suggestAI(tier,goal,n){
  const S=A().S(),ai=S.settings.ai||{};
  if(!ai.model)throw new Error("Connect Ollama and pick a model in the Local AI card above first.");
  const list=catalog().filter(s=>fits(s,tier)),allowed=new Set(list.map(s=>s.id));
  if(list.length<MIN)throw new Error("There are not enough lessons for that age yet.");
  const g=cleanText(goal,40),b=BANDS()[tier]||{label:tier,ages:""};
  const prompt=`You design a short learning path for a children's learning app. The learner is in the "${b.label}" group (ages ${b.ages}).${g?` The grown-up's goal: "${g}".`:" There is no special goal, so balance feelings, thinking, moving and skills."} Choose ${n} lessons, only from this list, in a sensible order from easiest to hardest. Do not invent lessons.\n${list.map(s=>`${s.id}: ${s.title} (${s.dom})`).join("\n")}\nReturn JSON only: {"title":"2 to 4 simple words","emoji":"one emoji","blurb":"one short kind sentence","steps":["lesson_id","lesson_id"]}`;
  const base=String(ai.url||"http://localhost:11434").replace(/\/+$/,"");
  const ctl=new AbortController(),to=setTimeout(()=>ctl.abort(),120000);
  let j;
  try{
    const r=await fetch(base+"/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},signal:ctl.signal,body:JSON.stringify({model:ai.model,stream:false,format:"json",messages:[{role:"user",content:prompt}],options:{temperature:.5}})});
    if(!r.ok)throw new Error("HTTP "+r.status);
    j=await r.json();
  }finally{clearTimeout(to)}
  let raw;try{raw=window.GTAIJson?window.GTAIJson.parse(j.message.content):JSON.parse(j.message.content)}catch(e){throw new Error("The AI did not answer in the right format.")}
  const v=validate(normPath(raw),allowed);
  if(!v)throw new Error("The AI did not pick enough real lessons.");
  v.steps=v.steps.slice(0,n);
  const dom=((list.find(s=>s.id===v.steps[0])||{}).dom)||"mind";v.color=COLORS[dom];
  return v;
}

/* ---------- the screen ---------- */
function section(){
  return `<h3>🧭 Learning Path Workshop</h3><div class="card" id="pb-sec"><p>Build a learning path for the Lessons tab. A path is an ordered list of lessons that are already in the app. You review and edit it first, and nothing shows to a child until you press <b>Add to Lessons</b>.</p>
  <div class="pb-grid"><div><label for="pb-tier">Age group</label><select id="pb-tier"></select></div><div><label for="pb-n">Lessons</label><select id="pb-n">${[3,4,5,6,8].map(n=>`<option value="${n}" ${n===5?"selected":""}>${n} lessons</option>`).join("")}</select></div></div>
  <label for="pb-goal">Goal (optional)</label><input id="pb-goal" type="text" maxlength="40" autocomplete="off" placeholder="like telling time, staying calm, writing letters">
  <div class="row" style="margin-top:10px"><button class="ghost" id="pb-ai" type="button">✨ Suggest with AI</button><button class="ghost" id="pb-local" type="button">🧮 Suggest without AI</button><button class="ghost" id="pb-blank" type="button">✏️ Start blank</button></div>
  <div id="pb-msg" class="muted" role="status" aria-live="polite" style="margin-top:8px"></div><div id="pb-draft"></div>
  <h4 style="margin:14px 0 6px">Paths you made</h4><div id="pb-mine"></div></div>`;
}
function stepRow(id,i,n){
  const s=catalog().find(x=>x.id===id)||{title:id,e:"❔"};
  return `<li class="pb-step"><span aria-hidden="true">${s.e}</span><b>${esc(s.title)}</b><span class="pb-btns"><button type="button" class="ghost" data-up="${i}" aria-label="Move ${esc(s.title)} up" ${i===0?"disabled":""}>↑</button><button type="button" class="ghost" data-down="${i}" aria-label="Move ${esc(s.title)} down" ${i===n-1?"disabled":""}>↓</button><button type="button" class="ghost danger" data-del="${i}" aria-label="Remove ${esc(s.title)}">✕</button></span></li>`;
}
function draw(){
  const sec=$("#pb-sec");if(!sec)return;
  const a=A(),ai=(a.S().settings||{}).ai||{};
  const sel=$("#pb-tier");
  if(sel&&!sel.options.length){sel.innerHTML=Object.keys(BANDS()).map(t=>`<option value="${esc(t)}" ${t===st.tier?"selected":""}>${esc(tierName(t))}</option>`).join("")}
  const aib=$("#pb-ai");aib.disabled=!ai.model||st.busy;aib.title=ai.model?"Ask the local AI to pick lessons":"Connect the local AI in the card at the top of this tab first";
  $("#pb-local").disabled=st.busy;$("#pb-blank").disabled=st.busy;
  $("#pb-msg").textContent=st.msg;
  const d=st.draft,box=$("#pb-draft");
  if(!d)box.innerHTML="";
  else{
    const cat=catalog(),have=new Set(d.steps);
    const opts=DOMS.map(([k,l])=>{const items=cat.filter(s=>s.dom===k&&!have.has(s.id));return items.length?`<optgroup label="${l}">${items.map(s=>`<option value="${esc(s.id)}">${s.e} ${esc(s.title)}${s.tiers?" ("+s.tiers.join("/")+")":""}</option>`).join("")}</optgroup>`:""}).join("");
    const ok=d.steps.length>=MIN&&d.title.trim().length>=2&&d.tiers.length>0;
    box.innerHTML=`<div class="pb-ed"><h4>Review your path ${d.ai?'<span class="pill">AI draft</span>':""}</h4>
    <label for="pb-title">Name</label><input id="pb-title" type="text" maxlength="40" value="${esc(d.title)}">
    <label for="pb-blurb">One sentence (optional)</label><input id="pb-blurb" type="text" maxlength="120" value="${esc(d.blurb||"")}">
    <label>Picture</label><div class="chips pb-em">${EMOJIS.map(e=>`<button type="button" class="chip ${e===d.e?"on":""}" data-e="${e}" aria-label="Picture ${e}">${e}</button>`).join("")}</div>
    <label>Who sees it first</label><div class="chips pb-tiers">${Object.keys(BANDS()).map(t=>`<button type="button" class="chip ${d.tiers.includes(t)?"on":""}" data-t="${esc(t)}">${esc(tierName(t))}</button>`).join("")}</div><small class="muted">Everyone can still open it from "More paths".</small>
    <label>Lessons, in order</label><ol class="pb-steps">${d.steps.map((id,i)=>stepRow(id,i,d.steps.length)).join("")||'<li class="muted">No lessons yet. Add some below.</li>'}</ol>
    ${d.steps.length<MAX&&opts?`<div class="row"><select id="pb-add" aria-label="Add a lesson"><option value="">Add a lesson…</option>${opts}</select><button class="ghost" id="pb-addbtn" type="button">+ Add</button></div>`:""}
    <div class="row" style="margin-top:12px"><button class="big" id="pb-save" type="button" ${ok?"":"disabled"}>Add to Lessons</button><button class="ghost" id="pb-drop" type="button">Discard</button></div>
    ${ok?"":`<small class="muted">Pick at least ${MIN} lessons and a name.</small>`}</div>`;
    $("#pb-title").oninput=e=>{d.title=cleanText(e.target.value,40)||e.target.value.slice(0,40);const sv=$("#pb-save");if(sv)sv.disabled=!(d.steps.length>=MIN&&e.target.value.trim().length>=2&&d.tiers.length>0)};
    $("#pb-blurb").oninput=e=>{d.blurb=e.target.value.slice(0,120)};
    $$(".pb-em .chip",box).forEach(b=>b.onclick=()=>{d.e=b.dataset.e;draw()});
    $$(".pb-tiers .chip",box).forEach(b=>b.onclick=()=>{const t=b.dataset.t;d.tiers=d.tiers.includes(t)?d.tiers.filter(x=>x!==t):d.tiers.concat(t);draw()});
    $$("[data-up]",box).forEach(b=>b.onclick=()=>{const i=+b.dataset.up;[d.steps[i-1],d.steps[i]]=[d.steps[i],d.steps[i-1]];draw()});
    $$("[data-down]",box).forEach(b=>b.onclick=()=>{const i=+b.dataset.down;[d.steps[i+1],d.steps[i]]=[d.steps[i],d.steps[i+1]];draw()});
    $$("[data-del]",box).forEach(b=>b.onclick=()=>{d.steps.splice(+b.dataset.del,1);draw()});
    const ab=$("#pb-addbtn");if(ab)ab.onclick=()=>{const v=$("#pb-add").value;if(v&&!d.steps.includes(v)&&d.steps.length<MAX){d.steps.push(v);draw()}};
    $("#pb-save").onclick=savePath;$("#pb-drop").onclick=()=>{st.draft=null;st.msg="";draw()};
  }
  const mine=$("#pb-mine"),L=saved();
  mine.innerHTML=L.length?L.map(p=>`<div class="item">${esc(p.e)} <b>${esc(p.title)}</b> <small class="muted">${p.steps.length} lessons · ${p.tiers.map(t=>esc((BANDS()[t]||{label:t}).label)).join(", ")}${p.ai?" · AI draft":""}</small><br><button class="ghost danger" data-rm="${esc(p.id)}" style="margin-top:6px">Remove</button></div>`).join(""):'<p class="muted">None yet.</p>';
  $$("[data-rm]",mine).forEach(b=>b.onclick=()=>removePath(b.dataset.rm));
}
function savePath(){
  const d=st.draft,a=A();if(!d)return;
  const title=cleanText(d.title,40);
  if(!title||d.steps.length<MIN||!d.tiers.length){st.msg="Add a name, at least "+MIN+" lessons and an age group.";draw();return}
  const L=saved();if(L.length>=MAXPATHS){st.msg="You have "+MAXPATHS+" paths already. Remove one first.";draw();return}
  const known=new Set(catalog().map(s=>s.id)),steps=d.steps.filter(id=>known.has(id));
  if(steps.length<MIN){st.msg="Some lessons are not available. Pick others.";draw();return}
  const first=catalog().find(s=>s.id===steps[0])||{};
  const p={id:"c_"+Date.now().toString(36)+Math.floor(Math.random()*1000),title,e:cleanEmoji(d.e)||"🧭",blurb:cleanText(d.blurb,120),tiers:d.tiers.slice(),steps,ai:!!d.ai,color:d.color||COLORS[first.dom]||"#c4b5fd"};
  L.push(p);a.save();
  Ls().addPath(Object.assign({},p,{custom:true}));
  try{if(window.GTLog)window.GTLog.add("path_added",p.id,{n:steps.length,ai:p.ai})}catch(e){}
  st.draft=null;st.msg=`Added "${title}" to the Lessons tab.`;draw();
}
function removePath(id){
  const a=A(),S=a.S();S.lessonPaths=saved().filter(p=>p.id!==id);a.save();
  try{Ls().removePath(id)}catch(e){}
  st.msg="Path removed.";draw();
}
function readForm(){
  st.tier=$("#pb-tier").value||st.tier;st.n=+$("#pb-n").value||5;st.goal=cleanText($("#pb-goal").value,40);
}
function bind(){
  const sec=$("#pb-sec");if(!sec)return;
  draw();
  $("#pb-local").onclick=()=>{
    readForm();const s=localSuggest(st.tier,st.goal,st.n);
    if(s.steps.length<MIN){st.msg="Not enough lessons for that age yet.";draw();return}
    st.draft=Object.assign({tiers:[st.tier],ai:false},s);st.msg="Here is a draft. Change anything you like, then add it.";draw();
  };
  $("#pb-blank").onclick=()=>{readForm();st.draft={title:"",e:"🧭",blurb:"",steps:[],tiers:[st.tier],ai:false};st.msg="";draw()};
  $("#pb-ai").onclick=async()=>{
    readForm();st.busy=true;st.msg="Glim is thinking… this can take a minute.";draw();
    try{const s=await suggestAI(st.tier,st.goal,st.n);st.draft=Object.assign({tiers:[st.tier],ai:true},s);st.msg="Here is a draft from the AI. Check it, change anything you like, then add it."}
    catch(e){const m=e&&e.name==="AbortError"?"The AI took too long.":(e instanceof TypeError||/fetch|network|net$/i.test(String(e&&e.message)))?"Cannot reach the local AI. Check the Local AI card at the top of this tab.":(e&&e.message)||"";st.msg="Could not make a path with the AI. "+m+" You can still use Suggest without AI."}
    st.busy=false;draw();
  };
}
function inject(){
  const v=$("#view"),gu=v&&v.querySelector(".gu");
  if(!gu||!A()||!A().S||gu.querySelector("#pb-sec")||!Ls())return;
  const hs=[...gu.querySelectorAll("h3")];
  const anchor=hs.find(h=>/Activity/.test(h.textContent))||hs.find(h=>/^Kept stories/.test(h.textContent))||hs.find(h=>/^Your data/.test(h.textContent));
  if(!anchor)return;
  anchor.insertAdjacentHTML("beforebegin",section());bind();
}
function registerSaved(){
  const L=Ls();if(!L||!A()||!A().S)return false;
  try{saved().forEach(p=>{if(p&&p.id&&Array.isArray(p.steps))L.addPath(Object.assign({},p,{custom:true}))})}catch(e){}
  return true;
}
function start(){
  const v=$("#view");if(v){new MutationObserver(inject).observe(v,{childList:true});inject()}
  let n=0;const iv=setInterval(()=>{if(registerSaved()||++n>50)clearInterval(iv)},100);registerSaved();
}
window.GTPathBuilder={validate,localSuggest,suggestAI,registerSaved};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
