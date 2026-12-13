/* Glimmer Trail: Check-in and Weekly Treasure. A calm "I'm here today" button inside Today's Trail.
   - Tap "Check in" once a day for Glim's gift: +2 stars on Monday, Wednesday; a pet treat (strawberry, carrot, honey) on Tuesday, Thursday and Saturday the first time, +3 stars on Friday and Sunday.
     If the treat is already owned the gift is stars instead. Nothing is ever taken away and missing a day costs nothing.
   - The week (Monday to Sunday) shows a sun for each check-in. Check in on 6 of the 7 days (one rest day is built in) and a Weekly Treasure opens:
     +10 stars, a week badge, and a pick of 1 of 3 new pet items (or a stars choice if there are fewer than 3 left). Last week's treasure can still be opened this week.
   - It is separate from finishing Today's Trail (the sparkle streak and prize chest in rewards.js). Check-in is for showing up; the trail is for doing.
   - Everything is drawn here (the card sits just above the three lanterns), nothing is sent anywhere, and it is saved in d.ci = {days, gifts, claimed, badges}.
   - Numbers you can change are in CI and GIFTS below. To test another day in the Console: GTCheckin.at("2026-12-14"), then GTCheckin.at(null) to go back to today. Loaded after rewards.js. */
(function(){
"use strict";
const A=()=>window.GT_API,G=()=>window.GTPet;
const CI={need:6,treasureStars:10,choices:3,fallbackStars:15};
const GIFTS=[{k:"stars",n:2},{k:"item",id:"f_straw",n:2},{k:"stars",n:2},{k:"item",id:"f_carrot",n:2},{k:"stars",n:3},{k:"item",id:"f_honey",n:3},{k:"stars",n:3}];
const SAY=["A fresh week! Glim is so glad you're here.","Tuesday sparkle! Thanks for coming back.","Halfway through the week, nice!","You keep showing up. That is brave.","Friday glow! You're doing great.","Weekend adventure time!","A cozy Sunday. See you next week!"];
const pad=n=>String(n).padStart(2,"0");
const ymd=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
let forced=null;
const today=()=>forced||ymd(new Date());
const parse=s=>{const [y,m,d]=s.split("-").map(Number);return new Date(y,m-1,d)};
const shift=(s,n)=>{const d=parse(s);d.setDate(d.getDate()+n);return ymd(d)};
const dow=s=>(parse(s).getDay()+6)%7;
const monday=s=>shift(s,-dow(s));
const ci=d=>{const r=d.ci||(d.ci={});r.days=r.days||[];r.gifts=r.gifts||[];r.claimed=r.claimed||{};r.badges=r.badges||[];return r};
const weekCount=(r,mon)=>r.days.filter(x=>x>=mon&&x<=shift(mon,6)).length;
const esc=s=>{const a=A();return a&&a.esc?a.esc(s):String(s)};
const item=id=>{const g=G();return g&&g.BY?g.BY[id]:null};
function pending(r,t){
  const weeks=[monday(shift(t,-7)),monday(t)];
  return weeks.find(w=>weekCount(r,w)>=CI.need&&!r.claimed[w])||null;
}
function cardHTML(){
  const a=A(),d=a.D(),r=ci(d),t=today(),mon=monday(t),has=r.days.includes(t),n=weekCount(r,mon),pw=pending(r,t);
  const L=["M","T","W","T","F","S","S"];
  const week=L.map((l,i)=>{const k=shift(mon,i),on=r.days.includes(k);return `<span class="ci-day ${on?"on":""} ${k===t?"today":""}">${l}<i>${on?"🌞":""}</i></span>`}).join("");
  const gift=r.gifts.find(x=>x.date===t);
  const gtxt=gift?(gift.k==="item"&&item(gift.id)?item(gift.id).e+" "+item(gift.id).n:"+"+gift.n+" ⭐"):"";
  const btn=has?`<button class="big ci-btn done" id="ci-go" type="button">✅ Checked in today${gtxt?" · "+esc(gtxt):""}</button>`:`<button class="big ci-btn" id="ci-go" type="button">🌞 Check in for Glim's gift</button>`;
  const tr=pw?`<button class="big teal ci-tr" id="ci-tr" type="button">🏆 Your Weekly Treasure is ready!</button>`:`<small class="muted ci-note">🏆 Weekly Treasure: ${n} of ${CI.need} check-ins this week${r.claimed[mon]?" · collected ✓":n>=CI.need?"":". One rest day is built in."}</small>`;
  return `<div class="ci-card"><b>🌞 Check in</b>${btn}<div class="ci-row" aria-label="Check-ins this week">${week}</div>${tr}</div>`;
}
function modal(html){const o=document.getElementById("overlay");if(!o)return null;o.innerHTML=`<div class="modal">${html}</div>`;o.onclick=e=>{if(e.target===o){o.innerHTML="";o.onclick=null}};return o}
function close(){const o=document.getElementById("overlay");if(o){o.innerHTML="";o.onclick=null}}
function checkin(){
  const a=A(),d=a.D(),r=ci(d),t=today();
  if(r.days.includes(t))return null;
  const g=GIFTS[dow(t)],pet=G()&&G().P?G().P():null;let got;
  r.days.push(t);
  if(g.k==="item"&&pet&&item(g.id)&&!pet.owned[g.id]){pet.owned[g.id]=1;got={date:t,k:"item",id:g.id,n:g.n}}
  else{d.stars=(d.stars||0)+g.n;got={date:t,k:"stars",n:g.n}}
  r.gifts.push(got);r.days.sort();
  a.save();try{a.chrome()}catch(e){}
  if(window.GTLog)window.GTLog.add("checkin",got.k==="item"?got.id:"stars",{n:got.n});
  return got;
}
function afterCheckin(got){
  const a=A(),d=a.D(),r=ci(d),t=today(),name=esc(a.prof().name),n=weekCount(r,monday(t));
  const it=got.k==="item"?item(got.id):null;
  const big=it?`<div class="em" aria-hidden="true">${it.e}</div><h2>${esc(it.n)}!</h2><p>A treat for ${name}'s pet. Find it in the Pet House.</p>`:`<div class="em" aria-hidden="true">⭐</div><h2>+${got.n} stars!</h2>`;
  const ready=n>=CI.need&&pending(r,t);
  const prog=ready?`<p><b>🏆 Your Weekly Treasure is ready!</b></p>`:`<p class="muted">${n} of ${CI.need} check-ins this week. ${n>=CI.need?"":"One rest day is built in."}</p>`;
  try{a.confetti();a.tone(659,.5,.1)}catch(e){}
  modal(`${big}<p>${esc(SAY[dow(t)])}</p>${prog}<button class="big" id="ci-ok" type="button">${ready?"Open my treasure!":"Thanks, Glim!"}</button>${ready?'<button class="ghost" id="ci-later" type="button" style="margin-top:10px;width:100%">Later</button>':""}`);
  const ok=document.getElementById("ci-ok"),lt=document.getElementById("ci-later");
  if(ok)ok.onclick=()=>{close();inject(true);if(ready)treasure()};
  if(lt)lt.onclick=()=>{close();inject(true)};
}
function options(pet){
  const R=window.GTRewards;try{if(R&&R.register)R.register()}catch(e){}
  const rare=(R?R.RARE:[]).filter(i=>!pet.owned[i.id]),pool=(R?R.POOL:[]).filter(i=>!pet.owned[i.id]);
  const shuf=l=>l.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(x=>x[1]);
  const out=[];
  shuf(rare).slice(0,1).forEach(i=>out.push(i));
  shuf(pool).forEach(i=>{if(out.length<CI.choices)out.push(i)});
  shuf(rare).slice(1).forEach(i=>{if(out.length<CI.choices)out.push(i)});
  const opts=out.map(i=>({k:"item",it:i}));
  if(opts.length<CI.choices)opts.push({k:"stars",n:CI.fallbackStars});
  return opts.slice(0,CI.choices);
}
function treasure(){
  const a=A(),d=a.D(),r=ci(d),t=today(),wk=pending(r,t),pet=G()&&G().P?G().P():null;
  if(!wk||!pet)return;
  const opts=options(pet),name=esc(a.prof().name);
  modal(`<div class="em" aria-hidden="true">🏆</div><h2>Weekly Treasure!</h2><p>You checked in ${weekCount(r,wk)} days. Pick one:</p><div class="ci-pick">${opts.map((o,i)=>`<button class="ci-opt" type="button" data-i="${i}"><span aria-hidden="true">${o.k==="item"?o.it.e:"⭐"}</span>${o.k==="item"?esc(o.it.n):"+"+o.n+" stars"}</button>`).join("")}</div><p class="muted">Plus ${CI.treasureStars} bonus stars and a week badge!</p>`);
  Array.from(document.querySelectorAll("#overlay .ci-opt")).forEach(b=>b.onclick=()=>{
    const o=opts[+b.dataset.i];
    if(r.claimed[wk])return;
    r.claimed[wk]={k:o.k,id:o.k==="item"?o.it.id:"stars",t:Date.now()};
    d.stars=(d.stars||0)+CI.treasureStars+(o.k==="stars"?o.n:0);
    if(o.k==="item")pet.owned[o.it.id]=1;
    r.badges.push({week:wk,t:Date.now()});
    a.save();try{a.chrome();a.confetti();a.tone(784,.8,.1)}catch(e){}
    if(window.GTLog)window.GTLog.add("checkin_week",o.k==="item"?o.it.id:"stars",{n:CI.treasureStars});
    const e=o.k==="item"?`<div class="em" aria-hidden="true">${o.it.e}</div><h2>${esc(o.it.n)}</h2><p>It is in ${name}'s Closet and Pet House, and you got +${CI.treasureStars} ⭐ and a badge!</p>`:`<div class="em" aria-hidden="true">⭐</div><h2>+${CI.treasureStars+o.n} stars!</h2><p>And a badge for the week!</p>`;
    modal(`${e}<button class="big" id="ci-fin" type="button">Hooray!</button>`);
    document.getElementById("ci-fin").onclick=()=>{close();inject(true)};
  });
}
function inject(force){
  const a=A(),v=document.getElementById("view");if(!a||!a.D||!v)return;
  const host=v.querySelector(".dailyc");if(!host)return;
  const old=host.querySelector(".ci-card");
  if(old&&!force)return;
  if(old)old.remove();
  const slots=host.querySelector(".dslots");if(!slots)return;
  slots.insertAdjacentHTML("beforebegin",cardHTML());
  const go=host.querySelector("#ci-go"),tr=host.querySelector("#ci-tr");
  if(go)go.onclick=()=>{const got=checkin();if(got){inject(true);afterCheckin(got)}else a.toast("You already checked in today. See you tomorrow! 🌞")};
  if(tr)tr.onclick=treasure;
}
function css(){
  if(document.getElementById("ci-css"))return;
  const s=document.createElement("style");s.id="ci-css";
  s.textContent=".ci-card{margin:8px 0;padding:10px;border:3px dashed #ffd58a;border-radius:18px;background:#fff9e8;text-align:center}.ci-card .ci-btn{margin-top:6px}.ci-btn.done{background:linear-gradient(180deg,#6ee7a0,#22c55e);box-shadow:0 6px 0 #15803d;color:#053d1c}.ci-row{display:flex;gap:6px;justify-content:center;margin:8px 0 4px}.ci-day{width:38px;font-weight:900;font-size:.8rem;color:var(--muted)}.ci-day i{display:block;font-style:normal;height:30px;line-height:26px;border-radius:50%;border:2px solid var(--line);background:#fff;font-size:1.1rem}.ci-day.on i{background:#fff0b3;border-color:#ffd54a}.ci-day.today i{box-shadow:0 0 0 3px rgba(139,92,246,.35)}.ci-note{display:block}.ci-pick{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:12px 0}.ci-opt{min-height:96px;border:3px solid var(--line);border-radius:16px;background:#fff;font-weight:800;padding:6px;font-size:.9rem}.ci-opt span{display:block;font-size:2.2rem;line-height:1.2}.ci-opt:hover{border-color:var(--purple)}";
  document.head.appendChild(s);
}
function start(){
  css();
  const v=document.getElementById("view");
  if(v){new MutationObserver(()=>inject(false)).observe(v,{childList:true});inject(false)}
}
window.GTCheckin={inject,checkin,treasure,at:d=>{forced=d||null;inject(true)},CI,GIFTS};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
