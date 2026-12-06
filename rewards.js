/* Glimmer Trail: Daily prize chest and sparkle streak.
   Finish Today's Trail (3 lanterns) to open a prize chest for your pet. Gentle by design: a missed day only
   pauses the streak, and nothing is ever taken away. Prizes are cosmetic and food/toy items for the pet. */
(function(){
"use strict";
const A=()=>window.GT_API,G=()=>window.GTPet;
const ymd=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const today=()=>ymd(new Date());
const shift=(s,n)=>{const [y,m,d]=s.split("-").map(Number);return ymd(new Date(y,m-1,d+n))};
const mk=(list,extra)=>list.map(i=>Object.assign({p:0,b:2,prize:true},extra||{},i));
const POOL=mk([
 {id:"pz_sunhat",cat:"wear",slot:"head",e:"👒",n:"Sun hat"},{id:"pz_rosette",cat:"wear",slot:"head",e:"🏵️",n:"Rosette"},{id:"pz_lotus",cat:"wear",slot:"head",e:"🪷",n:"Lotus"},{id:"pz_phones",cat:"wear",slot:"head",e:"🎧",n:"Headphones"},{id:"pz_goggles",cat:"wear",slot:"face",e:"🥽",n:"Goggles"},
 {id:"pz_yoyo",cat:"toy",e:"🪀",n:"Yo-yo"},{id:"pz_skates",cat:"toy",e:"🛼",n:"Roller skates"},{id:"pz_horse",cat:"toy",e:"🎠",n:"Carousel horse"},{id:"pz_train",cat:"toy",e:"🚂",n:"Toy train"},{id:"pz_pinata",cat:"toy",e:"🪅",n:"Piñata"},{id:"pz_slide",cat:"toy",e:"🛝",n:"Slide"},
 {id:"pz_melon",cat:"food",e:"🍉",n:"Watermelon"},{id:"pz_cupcake",cat:"food",e:"🧁",n:"Cupcake"},{id:"pz_pancake",cat:"food",e:"🥞",n:"Pancakes"},{id:"pz_pizza",cat:"food",e:"🍕",n:"Pizza slice"},{id:"pz_mango",cat:"food",e:"🥭",n:"Mango"},{id:"pz_donut",cat:"food",e:"🍩",n:"Donut"},{id:"pz_popcorn",cat:"food",e:"🍿",n:"Popcorn"},
 {id:"pz_vase",cat:"home",slot:"left",e:"🏺",n:"Vase"},{id:"pz_tent",cat:"home",slot:"left",e:"🎪",n:"Play tent"},{id:"pz_fountain",cat:"home",slot:"right",e:"⛲",n:"Fountain"},{id:"pz_scope",cat:"home",slot:"right",e:"🔭",n:"Telescope"},{id:"pz_carp",cat:"home",slot:"top",e:"🎏",n:"Streamer"},{id:"pz_chime",cat:"home",slot:"top",e:"🎐",n:"Wind chime"},{id:"pz_disco",cat:"home",slot:"top",e:"🪩",n:"Disco ball"}
]);
const RARE=mk([
 {id:"pr_trophy",cat:"home",slot:"right",e:"🏆",n:"Golden trophy"},{id:"pr_crystal",cat:"home",slot:"left",e:"🔮",n:"Crystal ball"},{id:"pr_unicorn",cat:"home",slot:"top",e:"🦄",n:"Unicorn friend"},{id:"pr_medal",cat:"wear",slot:"head",e:"🎖️",n:"Star medal"}
],{rare:true});
const MILESTONES=[3,7,14,30];
function register(){const g=G();if(!g||!g.ITEMS||!g.BY)return;POOL.concat(RARE).forEach(i=>{if(!g.BY[i.id]){g.ITEMS.push(i);g.BY[i.id]=i}})}
register();
const rw=d=>d.rw||(d.rw={days:[],streak:0,best:0,last:null,claimed:[]});
function sync(){
  const a=A();if(!a||!a.D)return;
  const d=a.D(),t=today(),dl=d.daily;
  if(dl&&dl.date===t&&dl.bonus){
    const r=rw(d);
    if(!r.days.includes(t)){r.streak=r.last===shift(t,-1)?r.streak+1:1;r.best=Math.max(r.best||0,r.streak);r.last=t;r.days.push(t);a.save()}
  }
}
function cur(r){const t=today();return r.last===t||r.last===shift(t,-1)?r.streak:0}
const claimedToday=r=>r.claimed.some(c=>c.date===today());
function state(d){
  const r=rw(d),dl=d.daily&&d.daily.date===today()?d.daily:{got:[],bonus:false};
  if(claimedToday(r))return "done";
  return r.days.includes(today())?"ready":"locked";
}
function cardHTML(){
  const a=A(),d=a.D(),r=rw(d),st=state(d),t=today(),dl=d.daily&&d.daily.date===t?d.daily:{got:[]};
  const letters=["M","T","W","T","F","S","S"],now=new Date(),dow=(now.getDay()+6)%7,mon=shift(t,-dow);
  const week=letters.map((l,i)=>{const k=shift(mon,i);return `<span class="rw-day ${r.days.includes(k)?"on":""} ${k===t?"today":""}">${l}<i>${r.days.includes(k)?"✓":""}</i></span>`}).join("");
  const c=cur(r),next=MILESTONES.find(m=>m>c);
  const todayClaim=r.claimed.find(x=>x.date===t),it=todayClaim&&G()&&G().BY?G().BY[todayClaim.item]:null;
  const btn=st==="ready"?`<button class="big rw-btn ready" id="rw-open">🎁 Open your prize chest!</button>`:st==="done"?`<button class="big rw-btn done" id="rw-open">✅ Prize collected: ${it?a.esc(it.e+" "+it.n):"bonus stars"}</button>`:`<button class="big rw-btn locked" id="rw-open">🔒 Prize chest · finish today's trail (${Math.min(3,dl.got.length)}/3)</button>`;
  const streak=c>=2?`✨ ${c} days in a row! Best: ${r.best}.`:c===1?"✨ Great start! Come back tomorrow for another chest.":r.best?`Welcome back! Let's start a new sparkle streak. Best so far: ${r.best}.`:"Finish today's trail to start a sparkle streak.";
  return `<div class="rw-card"><div class="rw-week" aria-label="This week">${week}</div>${btn}<small class="muted">${streak}${next?` A special chest waits at ${next} days.`:""}</small></div>`;
}
function modal(html){const o=document.getElementById("overlay");if(!o)return null;o.innerHTML=`<div class="modal">${html}</div>`;o.onclick=e=>{if(e.target===o){o.innerHTML="";o.onclick=null}};return o}
function close(){const o=document.getElementById("overlay");if(o){o.innerHTML="";o.onclick=null}}
function claim(){
  const a=A(),g=G();if(!g||!g.P)return;
  sync();const d=a.D(),r=rw(d),t=today();
  if(!r.days.includes(t)||claimedToday(r))return;
  register();
  const p=g.P(),c=cur(r);
  const special=MILESTONES.includes(c)&&!r.claimed.some(x=>x.rare&&x.streak===c);
  const left=l=>l.filter(i=>!p.owned[i.id]);
  let pool=special&&left(RARE).length?left(RARE):left(POOL);
  if(!pool.length)pool=left(RARE);
  const prize=pool.length?pool[Math.floor(Math.random()*pool.length)]:null;
  if(prize){p.owned[prize.id]=1;if(prize.cat==="wear")p.worn[prize.slot]=prize.id;else if(prize.cat==="home")p.home[prize.slot]=prize.id}
  else d.stars=(d.stars||0)+5;
  r.claimed.push({date:t,item:prize?prize.id:"stars",rare:!!(prize&&prize.rare),streak:c,t:Date.now()});
  a.save();a.chrome();
  if(window.GTLog)window.GTLog.add("chest",prize?prize.id:"stars",{rare:!!(prize&&prize.rare),streak:c});
  return prize;
}
function openFlow(){
  const a=A(),d=a.D(),st=state(d),name=a.esc(a.prof().name);
  if(st==="locked"){const dl=d.daily&&d.daily.date===today()?d.daily:{got:[]};a.toast("Finish all 3 lanterns to open your chest! ("+Math.min(3,dl.got.length)+"/3) 💛");return}
  if(st==="done"){a.toast("You already collected today's prize. See you tomorrow! 🌟");return}
  modal(`<div class="em rw-shake" aria-hidden="true">🎁</div><h2>A prize for ${name}!</h2><p class="muted">You finished today's trail. Great job!</p><button class="big" id="rw-go">Open it!</button>`);
  document.getElementById("rw-go").onclick=()=>{
    const prize=claim();a.confetti();a.tone(784,.8,.1);
    const mid=prize?`<div class="em" aria-hidden="true">${prize.e}</div><h2>${a.esc(prize.n)}${prize.rare?" ✨ special!":""}</h2><p>${prize.cat==="wear"||prize.cat==="home"?`${name} is already using it! Change it any time in the Pet House closet.`:`Now ${name} can enjoy it in the Pet House.`}</p>`:`<div class="em" aria-hidden="true">⭐</div><h2>+5 bonus stars!</h2><p class="muted">You have collected every prize. Amazing!</p>`;
    modal(`${mid}<button class="big teal" id="rw-pet">Visit ${name} 🐾</button><button class="ghost" id="rw-x" style="margin-top:10px">Close</button>`);
    document.getElementById("rw-pet").onclick=()=>{close();a.go("pet")};
    document.getElementById("rw-x").onclick=()=>{close();inject(true)};
  };
}
function inject(force){
  const a=A(),v=document.getElementById("view");if(!a||!a.D||!v)return;
  const host=v.querySelector(".dailyc");if(!host)return;
  const old=host.querySelector(".rw-card");
  if(old&&!force)return;
  if(old)old.remove();
  sync();
  host.insertAdjacentHTML("beforeend",cardHTML());
  const b=host.querySelector("#rw-open");if(b)b.onclick=openFlow;
  if(state(a.D())==="ready")setTimeout(celebrate,1200);
}
function celebrate(again){
  const a=A();if(!a||!a.D)return;
  sync();const d=a.D(),r=rw(d),t=today();
  if(state(d)!=="ready"||r.cele===t)return;
  if(document.querySelector("#overlay .modal")){if(!again)setTimeout(()=>celebrate(true),2500);return}
  r.cele=t;a.save();
  const name=a.esc(a.prof().name);
  try{a.confetti();a.tone(659,.5,.1)}catch(e){}
  modal(`<div class="em rw-shake" aria-hidden="true">🎁</div><h2>Today's Trail complete!</h2><p>Amazing work, ${name}! All three lanterns are lit, and a prize is waiting just for you.</p><button class="big" id="rw-cel-open" type="button">Open my prize! ✨</button><button class="ghost" id="rw-cel-later" type="button" style="margin-top:10px;width:100%">Maybe later</button>`);
  const go=document.getElementById("rw-cel-open"),lt=document.getElementById("rw-cel-later");
  if(go)go.onclick=()=>{close();openFlow()};
  if(lt)lt.onclick=close;
}
function start(){
  const v=document.getElementById("view");if(v){new MutationObserver(()=>inject(false)).observe(v,{childList:true});inject(false)}
  if(window.GTLog&&!window.GTLog.__rwc){
    const add=window.GTLog.add;
    window.GTLog.add=function(k){const out=add.apply(this,arguments);if(k==="quest_done")setTimeout(celebrate,900);return out};
    window.GTLog.__rwc=1;
  }
}
window.GTRewards={sync,claim,register,POOL,RARE};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
