/* Glimmer Trail: Parent window (Phase 3). Two sections in the Grown-ups Progress tab, right after "Activity & progress":
   - "This week's progress": minutes played on each of the last 7 days, and the games played with how they went.
   - "Kindness & thinking progress": the kindness stories finished (with hearts), calm moments and how the child felt after, kind moments after games, what the child said helped (or what they would try differently),
     how Buddy felt (a bit easy, just right, a bit hard), and a few conversation starters to try at home. A button clears only the kindness and thinking records for the chosen explorer.
   Everything is read from what is already saved on this device (the activity log and the explorer's saved data). Nothing new is collected and nothing is sent anywhere.
   The Activity list and the CSV export now describe these records in plain words (see activity.js). Loaded after reflect.js and before grownups.js. */
(function(){
"use strict";
const A=()=>window.GT_API;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const pad=n=>String(n).padStart(2,"0");
const dkey=ms=>{const d=new Date(ms);return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate())};
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[m]));
const DAYN=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
const RES={win:"won",lose:"Buddy won",draw:"tied",team:"teamwork"};
const FEELW={easy:"a bit easy",right:"just right",hard:"a bit hard"};
const CALMW={better:"better",same:"the same",unsure:"not sure"};
const gameTitle=id=>{const g=(window.GTGames||[]).find(x=>x.id===id);return g?g.title:id};
const STORIES=()=>(window.GTKind&&window.GTKind._t&&window.GTKind._t.STORIES)||[];
const storyTitle=id=>{const s=STORIES().find(x=>x.id===id);return s?s.title:id};
const SETS=()=>(window.GTReflect&&window.GTReflect._t&&window.GTReflect._t.SETS)||{};
function ansLabel(key){
  const [res,ans]=key.split(":"),set=SETS()[res],o=set&&set.o.find(x=>x[0]===ans);
  return o?o[1]:ans;
}
/* what a grown-up could ask at home */
const ANS_Q={
  plan:"What was your plan? How did you know it was a good one?",focus:"What did you notice that helped you?",new:"What new thing did you try? Would you try it again?",
  calm:"What helps you stay calm when a game gets tricky?",luck:"Which parts of the game are luck, and which parts are skill?",slow:"What happens when you slow down and look carefully?",
  watch:"What did you notice about how Buddy plays?",hint:"When is a hint helpful, and when is it good to try first?",fun:"What was the most fun part? Who would you like to play it with?",
  close:"What made the game so close?",together:"What do you like about playing together?",smart:"Can you show me a smart move you made?",try:"What was hard that you kept trying anyway?",
  turns:"How do you and a friend decide whose turn it is?"
};
const STORY_Q={
  tower:"What helps when something you built falls down?",leftout:"What could you do if you saw someone left out?",toy:"What do you do after an accident? What helps make it right?",
  thunder:"What helps when you feel scared? Who helps you?",lostgame:"How can we be kind when we lose, and when someone else does?",home:"Who do you miss? What would you tell them?"
};
function minutes(list){
  let ms=0;
  for(let i=1;i<list.length;i++){const gap=list[i].t-list[i-1].t;if(gap<=5*60000&&dkey(list[i].t)===dkey(list[i-1].t))ms+=gap}
  return Math.max(list.length?1:0,Math.round(ms/60000));
}
function summarize(log,now){
  const days=[];for(let i=6;i>=0;i--){const t=now-i*864e5;days.push({k:dkey(t),t,list:[]})}
  const idx={};days.forEach((d,i)=>idx[d.k]=i);
  const all=[];
  (log||[]).slice().sort((a,b)=>a.t-b.t).forEach(e=>{if(!e||typeof e.t!=="number")return;const i=idx[dkey(e.t)];if(i!=null){days[i].list.push(e);all.push(e)}});
  const games={},stories=[],calm={n:0,felt:{}},refl=[];let good=0;
  all.forEach(e=>{
    if(e.k==="game"){
      const g=games[e.a]||(games[e.a]={id:e.a,n:0,win:0,lose:0,draw:0,team:0});g.n++;
      const r=e.result||(e.perf!=null&&e.perf>=70?"win":"");if(r&&g[r]!=null)g[r]++;
    }else if(e.k==="kind"){
      if(/^story:/.test(e.a))stories.push({id:e.a.slice(6),hearts:e.hearts|0,max:e.max|0,t:e.t});
      else if(e.a==="calm"){calm.n++;if(e.felt)calm.felt[e.felt]=(calm.felt[e.felt]|0)+1}
      else if(e.a==="goodgame")good++;
    }else if(e.k==="reflect"){
      const last=refl[refl.length-1];
      if(last&&last.a===e.a&&e.t-last.t<6e5)Object.assign(last,e);else refl.push(Object.assign({},e));
    }
  });
  const ans={},feel={easy:0,right:0,hard:0};
  refl.forEach(r=>{if(r.ans){const k=(r.result||"")+":"+r.ans;ans[k]=(ans[k]|0)+1}if(r.feel&&feel[r.feel]!=null)feel[r.feel]++});
  const gl=Object.keys(games).map(k=>games[k]).sort((a,b)=>b.n-a.n);
  return {days:days.map(d=>({k:d.k,t:d.t,min:minutes(d.list),n:d.list.length})),games:gl,gameCount:gl.reduce((s,g)=>s+g.n,0),stories,calm,good,reflN:refl.length,ans,feel,total:minutes(all),daysPlayed:days.filter(d=>d.list.length).length};
}
function starters(sum){
  const out=[];
  Object.keys(sum.ans).sort((a,b)=>sum.ans[b]-sum.ans[a]).forEach(k=>{const q=ANS_Q[k.split(":")[1]];if(q&&!out.includes(q)&&out.length<2)out.push(q)});
  const last=sum.stories.slice().sort((a,b)=>b.t-a.t)[0];
  if(last&&STORY_Q[last.id])out.push(STORY_Q[last.id]);
  if(!out.length)out.push("Which game did you enjoy most this week? What made it fun?");
  return out.slice(0,3);
}
const sel={who:null};
const pidNow=()=>{const S=A().S();return sel.who&&S.profiles.find(p=>p.id===sel.who)?sel.who:(S.current||(S.profiles[0]||{}).id)};
const dataOf=pid=>{const S=A().S();return S.data[pid]||{}};
function weekHTML(){
  const a=A(),S=a.S(),pid=pidNow(),sum=summarize(dataOf(pid).log,Date.now());
  const max=Math.max(1,...sum.days.map(d=>d.min));
  const bars=sum.days.map(d=>{const h=d.min?Math.max(6,Math.round(d.min/max*64)):2;const w=DAYN[new Date(d.t).getDay()];return `<div class="wk-col"><span class="wk-n">${d.min?d.min:""}</span><div class="wk-bar${d.k===dkey(Date.now())?" today":""}" style="height:${h}px"></div><small>${w}</small></div>`}).join("");
  const alt="Minutes played each day: "+sum.days.map(d=>DAYN[new Date(d.t).getDay()]+" "+d.min).join(", ");
  const gl=sum.games.length?`<ul class="wk-list">${sum.games.slice(0,6).map(g=>`<li><b>${esc(gameTitle(g.id))}</b> · ${g.n} played${["win","lose","draw","team"].filter(r=>g[r]).map(r=>` · ${g[r]} ${RES[r]}`).join("")}</li>`).join("")}</ul>`:'<p class="muted">No games played in the last 7 days.</p>';
  return `<h3>📅 This week's progress</h3><div class="card" id="wk-sec"><p class="muted">The last 7 days, for one explorer. Stays on this device.</p><div class="row" style="margin-bottom:8px"><select id="wk-who" aria-label="Explorer">${S.profiles.map(p=>`<option value="${esc(p.id)}" ${p.id===pid?"selected":""}>${esc(p.avatar)} ${esc(p.name)}</option>`).join("")}</select></div><div class="row act-pills"><span class="pill">⏱️ ≈ ${sum.total} min</span><span class="pill">📆 ${sum.daysPlayed} of 7 days</span><span class="pill">🎮 ${sum.gameCount} games</span></div><div class="wk-bars" role="img" aria-label="${esc(alt)}">${bars}</div><h4 style="margin:12px 0 6px">Games played</h4>${gl}</div>`;
}
function kindHTML(){
  const a=A(),S=a.S(),pid=pidNow(),p=S.profiles.find(x=>x.id===pid)||{},sum=summarize(dataOf(pid).log,Date.now());
  const fl=Object.keys(sum.calm.felt).map(k=>`${sum.calm.felt[k]} felt ${CALMW[k]||esc(k)}`).join(", ");
  const st=sum.stories.length?`<ul class="wk-list">${sum.stories.slice().sort((x,y)=>y.t-x.t).slice(0,6).map(s=>`<li><b>${esc(storyTitle(s.id))}</b>${s.max?` · ${s.hearts} of ${s.max} hearts`:""}</li>`).join("")}</ul>`:'<p class="muted">No Buddy\'s Hard Day stories finished this week.</p>';
  const ak=Object.keys(sum.ans).sort((x,y)=>sum.ans[y]-sum.ans[x]).slice(0,4);
  const an=ak.length?`<ul class="wk-list">${ak.map(k=>`<li>“${esc(ansLabel(k))}” · ${sum.ans[k]}×</li>`).join("")}</ul>`:'<p class="muted">No "think about it" answers this week.</p>';
  const f=sum.feel,ft=f.easy+f.right+f.hard;
  const fh=ft?`<p>How Buddy felt to them: ${f.easy} a bit easy · ${f.right} just right · ${f.hard} a bit hard.</p>`+(f.easy>=3&&f.easy>f.hard?'<p class="muted">They often say Buddy is a bit easy. Buddy gets sharper each time they say so.</p>':(f.hard>=3&&f.hard>f.easy?'<p class="muted">They often say Buddy is a bit hard. Buddy plays gentler each time they say so, and hints are always there.</p>':"")):"";
  const sq=starters(sum).map(q=>`<li>${esc(q)}</li>`).join("");
  return `<h3>💛 Kindness &amp; thinking progress</h3><div class="card" id="wk-kind"><p class="muted">Showing ${esc(p.avatar||"")} <b>${esc(p.name||"")}</b> for the last 7 days. These come from Buddy's Hard Day, Calm Corner, and the "think about it" after games.</p><div class="row act-pills"><span class="pill">💛 ${sum.stories.length} ${sum.stories.length===1?"story":"stories"}</span><span class="pill">🌬️ ${sum.calm.n} calm ${sum.calm.n===1?"moment":"moments"}</span><span class="pill">🙌 ${sum.good} kind ${sum.good===1?"moment":"moments"}</span><span class="pill">💭 ${sum.reflN} ${sum.reflN===1?"reflection":"reflections"}</span></div><h4 style="margin:12px 0 6px">Stories finished</h4>${st}<h4 style="margin:12px 0 6px">Calm Corner</h4><p>${sum.calm.n?`${sum.calm.n} time${sum.calm.n===1?"":"s"}${fl?": "+fl:""}.`:'<span class="muted">None this week.</span>'}</p><h4 style="margin:12px 0 6px">What they said</h4>${an}${fh}<h4 style="margin:12px 0 6px">Things to talk about</h4><ul class="wk-list">${sq}</ul><p class="muted" style="margin-top:12px">Saved only on this device. It is part of Export backup and the Activity CSV. <button type="button" class="ghost danger" id="wk-clear">Clear kindness &amp; thinking records</button></p></div>`;
}
function draw(){
  const w=$("#wk-sec"),k=$("#wk-kind");
  if(w){const h=document.createElement("div");h.innerHTML=weekHTML();const c=h.querySelector("#wk-sec");w.innerHTML=c.innerHTML}
  if(k){const h=document.createElement("div");h.innerHTML=kindHTML();const c=h.querySelector("#wk-kind");k.innerHTML=c.innerHTML}
  bind();
}
function bind(){
  const w=$("#wk-who");if(w)w.onchange=()=>{sel.who=w.value;draw()};
  const c=$("#wk-clear");
  if(c)c.onclick=()=>{
    const pid=pidNow(),S=A().S(),p=S.profiles.find(x=>x.id===pid)||{};
    if(!window.confirm("Clear the kindness and thinking records for "+(p.name||"this explorer")+"? Their stars and levels stay. This cannot be undone."))return;
    const d=dataOf(pid);
    delete d.reflect;
    if(d.kind&&typeof d.kind==="object"){d.kind.stories={};d.kind.goodGames=0;d.kind.calm=0}
    if(Array.isArray(d.log))d.log=d.log.filter(e=>!(e&&(e.k==="kind"||e.k==="reflect")));
    try{A().save()}catch(e){}
    const aw=$("#act-who");if(aw&&aw.onchange)aw.onchange();
    draw();
  };
}
function inject(){
  const v=$("#view"),api=A();
  const gu=v&&v.querySelector(".gu");if(!gu||!api||!api.S||gu.querySelector("#wk-sec"))return;
  const hs=$$("h3",gu);
  const anchor=hs.find(h=>/^Kept stories/.test(h.textContent))||hs.find(h=>/^Your data/.test(h.textContent));
  if(!anchor)return;
  const aw=$("#act-who");if(aw)sel.who=aw.value;
  anchor.insertAdjacentHTML("beforebegin",weekHTML()+kindHTML());
  bind();
}
/* after the tabs exist: sit right below Activity & progress */
let t=0;
function place(){
  const p=$('#view .gu-panel[data-p="progress"]');if(!p)return;
  const secs=$$(":scope>details.gu-sec",p),title=d=>(($("summary",d)||{}).textContent||"").trim();
  const act=secs.find(d=>/Activity/.test(title(d))),a=secs.find(d=>/This week's progress/.test(title(d))),b=secs.find(d=>/Kindness & thinking progress/.test(title(d)));
  if(!act||!a||!b||a.dataset.wk)return;
  a.dataset.wk="1";act.after(a);a.after(b);
}
document.addEventListener("change",e=>{const x=e.target;if(x&&x.id==="act-who"){sel.who=x.value;if($("#wk-sec"))draw()}},true);
function css(){
  if($("#wk-css"))return;
  const s=document.createElement("style");s.id="wk-css";
  s.textContent=".wk-bars{display:flex;gap:6px;align-items:flex-end;justify-content:space-between;height:104px;margin:10px 0 4px;padding:0 4px}.wk-col{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:2px;min-width:0}.wk-bar{width:100%;max-width:34px;border-radius:8px 8px 3px 3px;background:#c4b5fd}.wk-bar.today{background:#8b5cf6}.wk-n{font-size:.78rem;font-weight:800;min-height:1em}.wk-col small{font-size:.75rem;opacity:.8}.wk-list{margin:4px 0;padding-left:20px}.wk-list li{margin:3px 0}";
  document.head.appendChild(s);
}
function start(){
  css();
  const v=$("#view");if(!v)return;
  new MutationObserver(()=>{inject();clearTimeout(t);t=setTimeout(place,1100)}).observe(v,{childList:true,subtree:true});
  inject();setTimeout(place,1100);
}
window.GTWeek={draw,_t:{summarize,starters,ansLabel}};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
