/* Glimmer Trail: Reflection 2 (Phase 2). A small "think about it" moment after games with your pet buddy.
   - When any game ends, the result card gets one optional button, "Think about it". It never delays the result and nothing is lost if it is skipped.
   - Sprouts and Explorers get one fixed question that fits how the game went (what helped you win, what you would try differently, what the best part was, what helped the team), with built-in answers to tap.
     Buddy replies to each answer, and then asks how Buddy was: a bit easy, just right, or a bit hard.
   - Seedlings get one easy question: "How was that game?" with three big answers.
   - The how-it-felt answer is the child's say in the game: "a bit easy" lifts Buddy's level for that game by one, "a bit hard" lowers it by one, "just right" leaves it. Buddy says so in its own words.
   - Answers are saved on the device only (a short recent list and counts), ready for the parent view later. No AI model, no network.
   - Uses the shared Buddy kit from gamenight.js. Loaded after kindness.js. */
(function(){
"use strict";
const kit=window.GTNight&&window.GTNight.kit;
if(!kit)return;
const {$,$$,esc,later,tone,who,say}=kit;
let lastA=null,lastGame=null;
/* ---------- what the child can think about ---------- */
const SETS={
 win:{q:"What helped you win?",o:[["plan","I made a plan","A plan is like a superpower!"],["focus","I paid close attention","Careful eyes! That really works."],["new","I tried something new","Trying new things is brave!"],["calm","I stayed calm","Staying calm helps your brain think. Nice!"],["luck","I got a bit lucky","Luck is fun too, and you played well."]]},
 lose:{q:"What would you try differently?",o:[["slow","Go a little slower","Slow and steady can be a great idea."],["watch","Watch Buddy's moves","Good idea! Buddy's moves give clues."],["new","Try a new idea","Ooh, I can't wait to see it!"],["hint","Use the hint button","Hints are there to help. Great thinking!"],["fun","Nothing, I had fun!","Me too! Having fun is the best part."]]},
 draw:{q:"What was the best part?",o:[["close","How close it was","So close! I loved that too."],["together","Playing together","Playing with you is my favourite."],["smart","A smart move","Smart moves everywhere!"],["try","Trying hard","Trying hard always counts."]]},
 team:{q:"What helped us work together?",o:[["turns","We took turns","Taking turns works great!"],["watch","We watched closely","Careful watching! Great team."],["calm","We stayed calm","Calm teams do well!"],["fun","We had fun","Fun is the best team power!"]]}
};
const FEELS=[["easy","A bit easy","😴"],["right","Just right","😄"],["hard","A bit hard","🤔"]];
const store=a=>{let d={};try{d=a.D()}catch(e){}if(!d.reflect||typeof d.reflect!=="object")d.reflect={};const r=d.reflect;r.n=r.n|0;if(!r.ans)r.ans={};if(!r.feel)r.feel={};if(!Array.isArray(r.recent))r.recent=[];return r};
const save=a=>{try{a.save()}catch(e){}};
const log=(id,d,rec)=>{
  try{
    /* one record per card: replace the earlier entry for this card instead of adding a second */
    if(rec&&rec.logT&&lastA){const L=lastA.D().log;if(Array.isArray(L)){const i=L.findIndex(x=>x&&x.k==="reflect"&&x.t===rec.logT);if(i>=0)L.splice(i,1)}}
    if(window.GTLog){
      window.GTLog.add("reflect",id||"game",d);
      if(rec&&lastA){const L=lastA.D().log,last=Array.isArray(L)&&L[L.length-1];if(last&&last.k==="reflect")rec.logT=last.t}
    }
  }catch(e){}
};
function adjust(kind){
  if(!lastA||!lastGame||!lastGame.id)return null;
  let s;try{s=lastA.SK(lastGame.id)}catch(e){return null}
  if(!s||typeof s.lvl!=="number")return null;
  const before=s.lvl;
  if(kind==="easy")s.lvl=Math.min(5,s.lvl+1);else if(kind==="hard")s.lvl=Math.max(1,s.lvl-1);
  if(kind!=="right"){s.hi=0;s.lo=0}
  save(lastA);return {before,after:s.lvl};
}
const feelReply=(kind,ch)=>{
  if(kind==="right")return "Just right! I love that.";
  if(kind==="easy")return ch&&ch.after>ch.before?"Okay! I'll play a little harder next time. 💪":"I'm already playing my hardest. Thanks for telling me!";
  return ch&&ch.after<ch.before?"Okay! I'll play a little gentler next time.":"I'm already as gentle as I can be, and the hint button is always there!";
};
function decorate(){
  const el=document.querySelector(".gn-res:not([data-refl])");if(!el)return;
  el.dataset.refl="1";
  const again=el.querySelector("#gn-again");if(!again)return;
  const known=lastGame&&Date.now()-lastGame.at<30000;
  const emoji=(el.firstElementChild&&el.firstElementChild.textContent)||"";
  const result=known&&SETS[lastGame.result]?lastGame.result:(emoji.includes("🏆")?"win":emoji.includes("🤝")?"draw":"lose");
  const seed=(()=>{try{return lastA&&lastA.band()==="s"}catch(e){return false}})();
  const P=lastA?who(lastA):{name:"friend",av:"🐾"};
  const box=document.createElement("div");box.className="rf-box";
  box.innerHTML=`<button type="button" class="ghost" id="rf-open" aria-expanded="false">${seed?"😊 How was it?":"💭 Think about it"}</button><div id="rf-body" aria-live="polite"></div>`;
  const gg=el.querySelector(".kd-gg");
  if(gg)gg.after(box);else el.insertBefore(box,again);
  const body=box.querySelector("#rf-body");let rec=null,opened=false;
  const talk=t=>{try{say(lastA||{},P,t)}catch(e){}};
  const keep=(patch)=>{
    if(!lastA)return;
    const r=store(lastA);
    if(!rec){rec={id:(known&&lastGame.id)||"game",result,t:Date.now()};r.n++;r.recent.unshift(rec);if(r.recent.length>30)r.recent.length=30}
    Object.assign(rec,patch);
    if(patch.ans)r.ans[patch.ans]=(r.ans[patch.ans]|0)+1;
    if(patch.feel)r.feel[patch.feel]=(r.feel[patch.feel]|0)+1;
    save(lastA);log(rec.id,{result,ans:rec.ans,feel:rec.feel},rec);
  };
  const showFeel=(intro)=>{
    body.innerHTML=`<p class="muted rf-q">${esc(intro)}</p><div class="rf-row">${FEELS.map(f=>`<button type="button" class="ghost rf-chip" data-k="${f[0]}"><span aria-hidden="true">${f[2]}</span> ${f[1]}</button>`).join("")}</div>`;
    $$(".rf-chip",body).forEach(b=>b.onclick=()=>{
      const k=b.dataset.k,ch=adjust(k);keep({feel:k});tone(lastA||{},600,.2,.06);
      talk(feelReply(k,ch));
      body.innerHTML=`<p class="rf-thanks">💛 Thanks for telling me!</p>`;
    });
  };
  box.querySelector("#rf-open").onclick=()=>{
    if(opened)return;opened=true;
    const btn=box.querySelector("#rf-open");btn.setAttribute("aria-expanded","true");btn.hidden=true;
    if(seed){showFeel("How was that game?");return}
    const set=SETS[result]||SETS.lose;
    body.innerHTML=`<p class="rf-q">${esc(set.q)}</p><div class="rf-opts">${set.o.map((o,i)=>`<button type="button" class="ghost rf-opt" data-i="${i}">${esc(o[1])}</button>`).join("")}</div>`;
    $$(".rf-opt",body).forEach(b=>b.onclick=()=>{
      const o=set.o[+b.dataset.i];keep({ans:o[0]});tone(lastA||{},700,.2,.06);talk(o[2]);
      showFeel("And how was Buddy this time?");
    });
  };
}
let obs=null;
function watch(){
  if(obs||!window.MutationObserver||!document.body)return;
  let pend=false;
  obs=new MutationObserver(()=>{if(pend)return;pend=true;setTimeout(()=>{pend=false;try{decorate()}catch(e){}},0)});
  obs.observe(document.body,{childList:true,subtree:true});
}
function hookLog(){
  const L=window.GTLog;
  if(!L||typeof L.add!=="function")return false;
  if(L.__rf)return true;
  const o=L.add;
  L.add=function(k,id,d){try{if(k==="game")lastGame={id,result:d&&d.result,at:Date.now()}}catch(e){}return o.apply(this,arguments)};
  L.__rf=1;return true;
}
function css(){
  if($("#rf-css"))return;
  const st=document.createElement("style");st.id="rf-css";
  st.textContent=".rf-box{margin:10px 0}.rf-q{font-weight:800;margin:8px 0 4px}.rf-opts,.rf-row{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:6px 0}.rf-thanks{font-weight:800;margin:8px 0}.rf-opt:focus-visible,.rf-chip:focus-visible,#rf-open:focus-visible{outline:3px solid #fde68a}";
  document.head.appendChild(st);
}
window.GTGames=window.GTGames||[];
window.GTGames.forEach(g=>{if(g&&typeof g.run==="function"&&!g.__rf){const o=g.run;g.run=function(root,a){lastA=a;return o.apply(this,arguments)};g.__rf=1}});
window.GTReflect={_t:{SETS,decorate}};
const boot=()=>{css();watch();if(!hookLog()){let n=0;const iv=setInterval(()=>{if(hookLog()||++n>30)clearInterval(iv)},1000)}};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();
})();
