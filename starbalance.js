/* Glimmer Trail: Star Balance. Keeps stars meaningful now that lanterns can be lit again every day, and adds a Star Meter and a Glow Jar.
   WHAT THE APP DOES TODAY (read from complete() in app.js): each lantern pays 3 stars the first time it is finished each day, and nothing for replays that same day.
   Since the daily lanterns came in, finishing all 15 every day could pay 45 stars a day on top of every bonus, and the whole shop costs about 450.
   WHAT THIS ADDS (nothing in app.js or the quest screens is edited; it wraps the activity log call that complete() already makes):
   - Lantern stars: the first QUEST_FULL (6) lanterns each day pay 3 stars as always. After that each new lantern pays QUEST_AFTER (1) star. Lanterns in Today's Trail always pay 3 and do not count toward the 6.
     The "Lantern lit!" page shows the real number of stars and a kind note ("Wow, 6 lanterns today! New ones earn 1 star now. Tomorrow's lanterns are worth 3 again.").
   - Star Meter: a small line on Today's Trail shows the stars earned today, from every source (lanterns, check-in, games, stories and bonuses).
   - Glow Jar: every star earned from any source also fills the jar. When it reaches JAR_CAP (60) it overflows into a free gift: a new pet item, or +JAR_FALLBACK (10) stars when there are none left. The leftover carries over.
     Spending stars never empties the jar. The jar is saved per explorer in d.sb = {last, date, today, full, jar, total, fills}.
   - The Grown-ups activity log says "Filled the Glow Jar".
   Loaded after checkin.js. Change the numbers in SB below (also in DEV_GUIDE.md). To go back to the old stars, remove the script line in index.html (the jar then stops too). */
(function(){
"use strict";
const A=()=>window.GT_API,G=()=>window.GTPet;
const $=(s,r=document)=>r.querySelector(s);
const SB={QUEST_FULL:6,QUEST_STARS:3,QUEST_AFTER:1,BASE:2,MS:[{at:1,b:2,n:"First light",k:"first"},{at:3,b:1,n:"Three lanterns glowing",k:"three"},{at:6,b:2,n:"Six lanterns glowing",k:"six"},{at:10,b:3,n:"Ten lanterns glowing",k:"ten"},{at:15,b:3,n:"Firefly Festival",k:"festival"}],JAR_CAP:60,JAR_FALLBACK:10};
const pad=n=>String(n).padStart(2,"0");
const today=()=>{const d=new Date();return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate())};
const esc=s=>{const a=A();return a&&a.esc?a.esc(s):String(s)};
const sbs=d=>{const s=d.sb||(d.sb={});["today","full","jar","total","fills"].forEach(k=>{if(typeof s[k]!=="number")s[k]=0});if(typeof s.last!=="number")s.last=null;if(typeof s.date!=="string")s.date="";if(!Array.isArray(s.ids))s.ids=[];if(!Array.isArray(s.ms))s.ms=[];return s};
const roll=s=>{const t=today();if(s.date!==t){s.date=t;s.today=0;s.full=0;s.ids=[];s.ms=[]}};
let note=null;

/* ----- every star earned fills the meter and the jar (spending never takes anything out) ----- */
function syncTo(d,now){
  const s=sbs(d);roll(s);
  if(s.last==null){s.last=now;return s}
  const dl=now-s.last;
  if(dl>0){s.today+=dl;s.jar+=dl;s.total+=dl}
  s.last=now;return s;
}
function sync(){
  const a=A();if(!a||!a.D)return;
  let d;try{d=a.D()}catch(e){return}
  if(d)syncTo(d,d.stars||0);
}
/* ----- fewer stars for extra lanterns ----- */
function onQuest(id,x){
  const a=A();let d;try{d=a.D()}catch(e){return}
  const earned=x&&x.stars>0?x.stars:0;
  /* complete() has already added this lantern's stars, so count everything that came before it first */
  const s=syncTo(d,(d.stars||0)-earned);
  if(!earned)return;
  let pay=earned;
  const dl=d.daily,trail=dl&&Array.isArray(dl.ids)&&dl.ids.includes(id);
  if(!trail)pay=Math.min(earned,SB.BASE);if(!s.ids.includes(id))s.ids.push(id);
  const cut=earned-pay;
  if(cut>0){
    d.stars=Math.max(0,(d.stars||0)-cut);x.stars=pay;
    note={pay,at:Date.now()};
    try{a.save();a.chrome()}catch(e){}
  }
  s.today+=pay;s.jar+=pay;s.total+=pay;s.last=d.stars||0;
  award(d,s,pay);
}
function fixResultOld(){
  if(!note)return;
  if(Date.now()-note.at>4000){note=null;return}
  const v=$("#view"),st=v&&v.querySelector('.stars[aria-label="3 stars"]');if(!st)return;
  const n=note.pay;note=null;
  st.textContent=n>0?"⭐".repeat(n):"";st.setAttribute("aria-label",n+(n===1?" star":" stars"));
  st.insertAdjacentHTML("afterend",'<p class="muted sb-note">Wow, '+SB.QUEST_FULL+" lanterns today! New ones earn "+SB.QUEST_AFTER+" ⭐ now. Tomorrow's lanterns are worth "+SB.QUEST_STARS+" again. 🌱</p>");
}
/* ----- milestones: every lantern pays the same, and bonuses come as the day's count grows (replaces the old "fewer stars after 6 lanterns") ----- */
const festivalDone=()=>{try{return !!A().D().festival}catch(e){return false}};
const lastMS=()=>SB.MS[SB.MS.length-1];
const bonusFor=m=>m.at===lastMS().at&&festivalDone()?0:m.b;
function milestones(){
  const a=A();let d;try{d=a.D()}catch(e){return null}
  const s=sbs(d);roll(s);
  const n=s.ids.length,nx=SB.MS.find(m=>n<m.at)||null;
  const left=nx?nx.at-n:0;
  const line=n+(n===1?" lantern":" lanterns")+" lit today. "+(nx?left+(left===1?" more lantern":" more lanterns")+(bonusFor(nx)>0?" for +"+bonusFor(nx)+" ⭐!":" for the Grand Glow!"):"All of today's bonuses are lit!");
  return {n,next:nx?{at:nx.at,left,bonus:bonusFor(nx),name:nx.n}:null,line,list:SB.MS.map(m=>({at:m.at,bonus:bonusFor(m),done:s.ms.includes(m.at)}))};
}
function award(d,s,pay){
  const a=A(),n=s.ids.length;let got=null;
  SB.MS.forEach(m=>{
    if(n>=m.at&&!s.ms.includes(m.at)){
      s.ms.push(m.at);
      const b=bonusFor(m),final=m.at===lastMS().at,after=final&&festivalDone();
      if(b>0){d.stars=(d.stars||0)+b;s.today+=b;s.jar+=b;s.total+=b}
      got={at:m.at,bonus:b,name:after?"All "+m.at+" lit today":m.n,kind:after?"grand":m.k};
      try{window.dispatchEvent(new CustomEvent("gt-milestone",{detail:got}))}catch(e){}
    }
  });
  s.last=d.stars||0;
  note={pay,at:Date.now(),got};
  try{a.save();a.chrome()}catch(e){}
}
function fixResult(){
  if(!note)return;
  if(Date.now()-note.at>4000){note=null;return}
  const v=$("#view"),st=v&&v.querySelector('.stars[aria-label="3 stars"]');if(!st)return;
  const nt=note;note=null;const n=nt.pay,g=nt.got,m=milestones();
  if(n!==3){st.textContent=n>0?"⭐".repeat(n):"";st.setAttribute("aria-label",n+(n===1?" star":" stars"))}
  const html=(g?'<p class="sb-note sb-got">🎉 '+esc(g.name)+(g.bonus>0?" · +"+g.bonus+" ⭐ bonus":"")+"</p>":"")+(m?'<p class="muted sb-note">'+esc(m.line)+" 🌱</p>":"");
  st.insertAdjacentHTML("afterend",html);
}
function msRow(){
  const m=milestones();if(!m)return"";
  return '<div class="sb-ms" aria-label="Lantern bonuses today">'+m.list.map(x=>'<span class="sb-m'+(x.done?" on":"")+(m.next&&m.next.at===x.at?" next":"")+'"><b>'+x.at+"</b><i>"+(x.done?"✓":x.bonus>0?"+"+x.bonus+"⭐":"🎆")+"</i></span>").join("")+'</div><small class="muted">'+esc(m.line)+"</small>";
}
const MSCSS=".sb-ms{display:flex;gap:6px;margin:6px 0 2px}.sb-m{flex:1;display:flex;flex-direction:column;align-items:center;padding:3px 2px;border-radius:12px;background:#f3f0fa;font-size:.8rem;line-height:1.15}.sb-m b{font-size:.95rem}.sb-m i{font-style:normal;font-size:.7rem;color:#b45309;font-weight:800}.sb-m.on{background:#bbf7d0}.sb-m.on i{color:#15803d}.sb-m.next{outline:2px solid #6d3fe0}.sb-got{font-weight:900;color:#b45309;margin:6px 0}";
/* ----- the jar ----- */
function gift(d){
  const R=window.GTRewards,g=G();let p;try{p=g&&g.P&&g.P()}catch(e){p=null}
  if(p&&R){
    try{if(R.register)R.register()}catch(e){}
    const pool=(R.POOL||[]).concat(R.RARE||[]).filter(i=>!p.owned[i.id]);
    if(pool.length){const it=pool[Math.floor(Math.random()*pool.length)];p.owned[it.id]=1;return {item:it}}
  }
  d.stars=(d.stars||0)+SB.JAR_FALLBACK;
  return {stars:SB.JAR_FALLBACK};
}
function modal(html){const o=document.getElementById("overlay");if(!o)return null;o.innerHTML='<div class="modal">'+html+"</div>";o.onclick=e=>{if(e.target===o){o.innerHTML="";o.onclick=null}};return o}
function closeModal(){const o=document.getElementById("overlay");if(o){o.innerHTML="";o.onclick=null}}
function maybeFill(again){
  const a=A();let d;try{d=a.D()}catch(e){return}
  const s=sbs(d);if(s.jar<SB.JAR_CAP)return;
  if(document.querySelector("#overlay .modal,#overlay .ph-modal")){if(!again)setTimeout(()=>maybeFill(true),2500);return}
  s.jar-=SB.JAR_CAP;s.fills++;
  const g=gift(d);
  s.last=d.stars||0;
  a.save();try{a.chrome();a.confetti();a.tone(880,.6,.1)}catch(e){}
  if(window.GTLog)window.GTLog.add("glow_jar",g.item?g.item.n:"stars",{n:s.fills});
  const name=esc(a.prof().name);
  modal('<div class="em" aria-hidden="true">🫙✨</div><h2>Your Glow Jar is full!</h2><p>All the stars ' + name + ' collected made it glow.</p>'+(g.item?'<div class="em" aria-hidden="true">'+g.item.e+'</div><p><b>'+esc(g.item.n)+"</b> is now in the Pet House!</p>":'<p><b>+'+g.stars+" ⭐</b> bonus stars!</p>")+'<p class="muted">Jars filled: '+s.fills+'</p><button class="big" id="sb-ok" type="button">Hooray!</button>');
  const ok=document.getElementById("sb-ok");if(ok)ok.onclick=()=>{closeModal();paint(true)};
}
function jarSVG(p){
  const h=Math.round(Math.max(0,Math.min(1,p))*34),y=44-h;
  return '<svg class="sb-jar" viewBox="0 0 40 52" width="40" height="52" aria-hidden="true" focusable="false"><defs><clipPath id="sbJc"><path d="M9 14h22v4c4 3 5 7 5 12v12q0 6-6 6H10q-6 0-6-6V30c0-5 1-9 5-12z"/></clipPath></defs><g clip-path="url(#sbJc)"><rect x="0" y="0" width="40" height="52" fill="#fff"/><rect x="0" y="'+y+'" width="40" height="'+(52-y)+'" fill="#ffd54a"/><path d="M0 '+y+'q5-4 10 0t10 0t10 0t10 0V'+(y+6)+'H0z" fill="#ffe27a"/></g><path d="M9 14h22v4c4 3 5 7 5 12v12q0 6-6 6H10q-6 0-6-6V30c0-5 1-9 5-12z" fill="none" stroke="#3b2f55" stroke-width="3" stroke-linejoin="round"/><rect x="8" y="6" width="24" height="8" rx="3" fill="#b794f6" stroke="#3b2f55" stroke-width="3"/></svg>';
}
function cardHTML(){
  const a=A(),d=a.D(),s=sbs(d);roll(s);
  const p=s.jar/SB.JAR_CAP,left=Math.max(0,SB.JAR_CAP-s.jar);
  return '<div class="sb-card" data-v="'+s.jar+"|"+s.today+"|"+s.ids.length+"|"+s.ms.length+'">'+jarSVG(p)+'<div class="sb-main"><div class="sb-row"><b>Glow Jar</b><span class="sb-today">Today ⭐ '+s.today+'</span></div><div class="sb-bar" role="img" aria-label="'+s.jar+" of "+SB.JAR_CAP+' stars in the jar"><i style="width:'+Math.min(100,Math.round(p*100))+'%"></i></div><small class="muted">'+s.jar+" / "+SB.JAR_CAP+" ⭐ · "+left+" more for a free gift!</small>"+msRow()+"</div></div>";
}
function paint(force){
  const a=A(),v=$("#view");if(!a||!a.D||!v)return;
  const host=v.querySelector(".dailyc");if(!host)return;
  sync();
  const old=host.querySelector(".sb-card");
  const d=a.D(),s=sbs(d);
  if(old&&!force&&old.dataset.v===s.jar+"|"+s.today+"|"+s.ids.length+"|"+s.ms.length)return;
  if(old)old.remove();
  const ci=host.querySelector(".ci-card"),slots=host.querySelector(".dslots");
  const html=cardHTML();
  if(ci)ci.insertAdjacentHTML("afterend",html);else if(slots)slots.insertAdjacentHTML("beforebegin",html);else return;
  maybeFill();
}
function css(){
  if(document.getElementById("sb-css"))return;
  const st=document.createElement("style");st.id="sb-css";
  st.textContent=".sb-card{display:flex;align-items:center;gap:10px;margin:8px 0;padding:8px 12px;border:3px dashed #d9c9ff;border-radius:18px;background:#faf6ff;text-align:left}.sb-jar{flex:0 0 auto}.sb-main{flex:1;min-width:0}.sb-row{display:flex;justify-content:space-between;align-items:baseline;gap:8px}.sb-today{font-weight:900;font-size:.85rem;color:#b45309}.sb-bar{height:12px;margin:4px 0;border-radius:99px;background:#e9e1fb;overflow:hidden}.sb-bar i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#ffd54a,#fb923c);transition:width .4s}body.reduce .sb-bar i{transition:none}"+MSCSS;
  document.head.appendChild(st);
}
function start(){
  css();
  if(window.GTLog&&!window.GTLog.__sb){
    const add=window.GTLog.add;
    window.GTLog.add=function(k,id,x){
      if(k==="quest_done"){try{onQuest(id,x)}catch(e){}}
      const out=add.apply(this,arguments);
      return out;
    };
    window.GTLog.__sb=1;
  }
  const v=$("#view");
  if(v){new MutationObserver(()=>{fixResult();paint(false)}).observe(v,{childList:true});paint(false)}
  setInterval(()=>{sync();paint(false)},2000);
}
window.GTStarBalance={SB,milestones,sync,paint,state:()=>{const d=A().D();return JSON.parse(JSON.stringify(sbs(d)))}};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
