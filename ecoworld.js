/* Glimmer Trail: Little World (Phase 6). Three tiny worlds where your choices ripple, with your pet buddy explaining what happens.
   - Little Pond: fish, water plants and clean water. Little Garden: flowers, bees and water. Little Forest: fallen leaves, soil helpers and rich soil.
   - Each world is a few days (four for Seedlings, six for others). Every day you choose ONE thing to do (plant, add, move, water, build, rake, or just wait and watch). Then the day happens by simple rules, and Buddy says what happened in built-in words ("Lots of fish ate lots of the plants", "Bees carried pollen from flower to flower").
   - Each world teaches one idea: balance (pond), helpers and connections (garden), nothing is wasted (forest). A friendly face and a "needs more / just right / too much" word show how each part is doing.
   - Gentle by design: nothing ever dies or disappears for good (the smallest amount is always one), there are no timers, and if the world is still not healthier than when you started, nature heals a little by itself and Buddy says so. A world always ends healthier than it began.
   - Pure rules on this device: no network, no AI model. Each finished world gives +1 star and is logged ("Played Little Pond").
   - Uses the shared Buddy kit from gamenight.js. Loaded after reflect.js. */
(function(){
"use strict";
const kit=window.GTNight&&window.GTNight.kit;
if(!kit)return;
const {$,$$,esc,reduced,later,stopAll,tone,who,petHTML,mood,say,finishGame,resultCard}=kit;
const clampV=v=>Math.max(1,Math.min(10,v));
const WORLDS={
 pond:{id:"pond",e:"🌊",title:"Little Pond",
  idea:"Too many of one thing can use up what the others need. Balance keeps everyone happy.",
  vars:[{k:"P",e:"🌿",n:"Water plants",lo:4,hi:8,start:3},{k:"F",e:"🐟",n:"Fish",lo:3,hi:7,start:8},{k:"W",e:"💧",n:"Clean water",lo:4,hi:9,start:4}],
  acts:[{e:"🌱",t:"Plant new water plants",fx:{P:2},say:"You planted new water plants. 🌱"},{e:"🐟",t:"Add more fish",fx:{F:2},say:"You added more fish. 🐟"},{e:"🚚",t:"Move some fish to a new pond",fx:{F:-2},say:"Some fish moved to a new pond, where they will be happy."},{e:"😌",t:"Wait and watch",fx:{},say:"You waited and watched quietly. 👀"}],
  day(s,ev){
    const eat=s.F>=7?2:s.F>=4?1:0;
    if(eat){s.P-=eat;ev.push(eat>1?"Lots of fish ate lots of the plants. 🐟🌿":"The fish nibbled some plants. 🐟🌿")}
    if(s.W>=4&&s.P>=1){s.P+=1;ev.push("Clean water and sunshine helped a new plant grow. 🌞")}
    if(s.P>=4){s.W+=1;ev.push("The plants cleaned the water. 💧")}
    if(s.F>=7){s.W-=1;ev.push("So many fish made the water muddy. 😕")}
    if(s.P<=2&&s.F>=4){s.F-=1;ev.push("The fish were hungry, so one swam off to find food. 🍽️")}
    if(s.P>=5&&s.W>=5&&s.F<=5){s.F+=1;ev.push("There was plenty of food, so a new fish arrived. 🐠")}
  }},
 garden:{id:"garden",e:"🌻",title:"Little Garden",
  idea:"Helpers like bees and water help flowers grow. Everything in a garden is connected.",
  vars:[{k:"Fl",e:"🌻",n:"Flowers",lo:4,hi:8,start:3},{k:"B",e:"🐝",n:"Bees",lo:3,hi:6,start:1},{k:"Wa",e:"💧",n:"Water in the soil",lo:2,hi:8,start:3}],
  acts:[{e:"💧",t:"Water the garden",fx:{Wa:3},say:"You watered the garden. 💧"},{e:"🌼",t:"Plant more flowers",fx:{Fl:2,Wa:-1},say:"You planted more flowers. They are a little thirsty. 🌼"},{e:"🏠",t:"Build a bee house",fx:{B:2},say:"You built a cosy bee house. 🏠"},{e:"😌",t:"Wait and watch",fx:{},say:"You waited and watched quietly. 👀"}],
  day(s,ev){
    s.Wa-=1;ev.push("The sun dried the soil a little. ☀️");
    if(s.Wa<=1){s.Fl-=1;ev.push("Thirsty flowers drooped a little. 🥀")}
    const pol=s.B>=5?2:s.B>=3?1:0;
    if(pol&&s.Wa>=2&&s.Fl>=2){s.Fl+=pol;ev.push("Bees carried pollen from flower to flower, so new flowers grew! 🐝🌻")}
    else if(s.B>=1&&s.B<3&&s.Fl>=2)ev.push("A few bees visited. More bee helpers would grow more flowers. 🐝");
    if(s.Fl>=4){s.B+=1;ev.push("Bees love a garden full of flowers, so another bee moved in. 🐝")}
    else if(s.Fl<=1&&s.B>1){s.B-=1;ev.push("With so few flowers, a bee flew off to find food. 🍯")}
  }},
 forest:{id:"forest",e:"🍂",title:"Little Forest",
  idea:"Nothing is wasted in nature. Fallen leaves feed helpers, and the helpers make rich soil for the trees.",
  vars:[{k:"L",e:"🍂",n:"Fallen leaves",lo:2,hi:5,start:8},{k:"H",e:"🍄",n:"Soil helpers",lo:3,hi:6,start:1},{k:"S",e:"🌳",n:"Rich soil",lo:4,hi:8,start:2}],
  acts:[{e:"🍄",t:"Make a cosy home for helpers",fx:{H:2},say:"You made a damp, cosy spot for the soil helpers. 🍄"},{e:"🧹",t:"Rake some leaves aside",fx:{L:-2},say:"You raked some leaves into a pile. 🧹"},{e:"🍂",t:"Let more leaves fall",fx:{L:1},say:"More leaves floated down. 🍂"},{e:"😌",t:"Wait and watch",fx:{},say:"You waited and watched quietly. 👀"}],
  day(s,ev){
    s.L+=1;
    const eat=s.H>=5?3:s.H>=3?2:s.H>=1?1:0;
    if(eat&&s.L>=1){s.L-=eat;ev.push(eat>=2?"Lots of helpers munched the leaves. 🍄🍂":"A few helpers munched some leaves. 🍄")}
    if(eat>=2){s.S+=1;ev.push("The helpers turned leaves into rich soil! 🌱")}
    if(s.L>=4&&s.S>=3&&s.H<=7){s.H+=1;ev.push("There was plenty of food and good soil, so a new helper arrived. 🐛")}
    else if(s.L<=1&&s.H>1){s.H-=1;ev.push("Not many leaves were left, so one helper went to find food. 🍽️")}
  }}
};
const inRange=(v,x)=>x>=v.lo&&x<=v.hi;
const healthOf=(w,s)=>w.vars.filter(v=>inRange(v,s[v.k])).length;
const startState=w=>{const s={};w.vars.forEach(v=>s[v.k]=v.start);return s};
function applyAct(w,s,ai){const a=w.acts[ai];Object.keys(a.fx).forEach(k=>s[k]=clampV(s[k]+a.fx[k]))}
function runDay(w,s){const ev=[];w.day(s,ev);Object.keys(s).forEach(k=>s[k]=clampV(s[k]));return ev}
function heal(w,s,target){let steps=0;while(healthOf(w,s)<target&&steps<6){w.vars.forEach(v=>{if(s[v.k]<v.lo)s[v.k]++;else if(s[v.k]>v.hi)s[v.k]--});steps++}return steps}
const heartsOf=(n,max)=>Array.from({length:max},(_,i)=>i<n?"❤️":"🤍").join("");
const word=(v,x)=>x<v.lo?["😕","needs more"]:x>v.hi?["😟","too much"]:["🙂","just right"];
function world(root,a,w){
  stopAll();
  const P=who(a),seed=a.band()==="s",N=seed?4:6;
  const frame=inner=>{root.innerHTML=`<div class="card center ew-card"><h2>${w.e} ${esc(w.title)}</h2>${petHTML(P)}${inner}</div>`};
  frame(`<p>${esc(seed?"Look after the little world. Each day, pick one thing to do.":"Look after the little world. Each day you pick one thing to do, then watch what happens.")}</p><p class="muted"><b>Idea:</b> ${esc(w.idea)}</p><button type="button" class="big" id="ew-go">Let's begin!</button><button type="button" class="ghost" id="ew-back" style="margin-top:10px">Back to Play</button>`);
  mood("happy");say(a,P,"Let's take care of the "+w.title.replace("Little ","").toLowerCase()+" together!");
  $("#ew-back").onclick=()=>{stopAll();a.go("play")};
  $("#ew-go").onclick=begin;
  function begin(){
    const s=startState(w),h0=healthOf(w,s);let day=0,prev=Object.assign({},s);
    const rows=(cur,old)=>w.vars.map(v=>{
      const x=cur[v.k],[face,wd]=word(v,x),ch=old&&old[v.k]!==x?(x>old[v.k]?" ▲":" ▼"):"";
      return `<div class="ew-row"><span class="ew-n">${v.e} ${esc(v.n)}</span><span class="ew-e" aria-hidden="true">${v.e.repeat(x)}</span><span class="ew-f">${face} <small>${wd}${ch}</small></span></div>`;
    }).join("");
    const heartBar=cur=>`<div class="ew-hearts" aria-label="${healthOf(w,cur)} of ${w.vars.length} things are happy">${heartsOf(healthOf(w,cur),w.vars.length)}</div>`;
    function choose(){
      frame(`<div class="ew-top"><span class="pill">Day ${day+1} of ${N}</span>${heartBar(s)}</div><div class="ew-world" id="ew-world">${rows(s,null)}</div><p class="og-q ew-q">What will you do today?</p><div class="ew-acts">${w.acts.map((x,i)=>`<button type="button" class="big ew-act" data-i="${i}"><span aria-hidden="true">${x.e}</span> ${esc(x.t)}</button>`).join("")}</div>`);
      mood("think");say(a,P,day===0?"Look at the "+w.title.replace("Little ","").toLowerCase()+". What does it need most?":"What will we do today?");
      $$(".ew-act").forEach(b=>b.onclick=()=>doAct(+b.dataset.i));
    }
    function doAct(i){
      const before=Object.assign({},s);
      applyAct(w,s,i);const mid=Object.assign({},s);
      const ev=runDay(w,s);
      tone(a,520+i*60,.2,.07);
      const lines=[w.acts[i].say].concat(ev.slice(0,3));
      day++;
      const last=day>=N;
      frame(`<div class="ew-top"><span class="pill">Day ${day} of ${N}</span>${heartBar(s)}</div><div class="ew-world">${rows(s,before)}</div><div class="ew-note" aria-live="polite">${lines.map(l=>`<p>${esc(l)}</p>`).join("")}</div><button type="button" class="big" id="ew-next">${last?"See the "+esc(w.title.replace("Little ","").toLowerCase()):"Next day"}</button>`);
      mood("happy");say(a,P,lines.join(" "));
      $("#ew-next").onclick=last?finish:choose;
    }
    function finish(){
      const target=Math.min(w.vars.length,h0+1),hBefore=healthOf(w,s),steps=heal(w,s,target),h1=healthOf(w,s);
      const perfect=h1===w.vars.length;
      finishGame(a,{id:"eco"+w.id,result:"win",perf:.9});
      const msg=perfect?"Everyone in the "+w.title.replace("Little ","").toLowerCase()+" is happy and balanced!":"The "+w.title.replace("Little ","").toLowerCase()+" is healthier than when we started!";
      resultCard(root,a,P,{result:"win",title:perfect?"A perfect balance!":"A healthier "+w.title.replace("Little ","").toLowerCase()+"!",detail:`Happy things: ${heartsOf(h0,w.vars.length)} at the start, ${heartsOf(h1,w.vars.length)} now. ${steps?"Nature healed a little by itself, too. ":""}Idea: ${w.idea}`,line:msg,again:()=>world(root,a,w)});
    }
    choose();
  }
}
function css(){
  if($("#ew-css"))return;
  const s=document.createElement("style");s.id="ew-css";
  s.textContent=".ew-top{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:6px 0}.ew-hearts{font-size:1.4rem;letter-spacing:2px}.ew-world{background:#f0f9ff;border-radius:16px;padding:8px 10px;margin:6px 0;text-align:left}"+
  ".ew-row{display:grid;grid-template-columns:1fr auto;gap:2px 8px;align-items:center;padding:6px 0;border-bottom:1px dashed #bae6fd}.ew-row:last-child{border-bottom:0}.ew-n{font-weight:800;font-size:.95rem}.ew-e{grid-column:1/3;font-size:1.15rem;line-height:1.25;word-break:break-all;min-height:1.4em}.ew-f{grid-row:1;grid-column:2;font-weight:800}.ew-f small{font-weight:600;opacity:.85}"+
  ".ew-acts{display:grid;grid-template-columns:1fr 1fr;gap:8px}.ew-act{text-align:center;font-size:.95rem;padding:10px 6px}.ew-act span{display:block;font-size:1.6rem}.ew-note{text-align:left;background:#f5f3ff;border-radius:14px;padding:6px 12px;margin:8px 0}.ew-note p{margin:6px 0}.ew-act:focus-visible{outline:3px solid #fde68a}"+
  "@media (max-width:380px){.ew-acts{grid-template-columns:1fr}}";
  document.head.appendChild(s);
}
const GAMES=[
 {id:"ecopond",emoji:"🌊",title:"Little Pond",skill:"Balance in nature",run:(r,a)=>world(r,a,WORLDS.pond)},
 {id:"ecogarden",emoji:"🌻",title:"Little Garden",skill:"Helpers in nature",run:(r,a)=>world(r,a,WORLDS.garden)},
 {id:"ecoforest",emoji:"🍂",title:"Little Forest",skill:"Nothing is wasted",run:(r,a)=>world(r,a,WORLDS.forest)}
];
window.GTGames=window.GTGames||[];
GAMES.forEach(g=>{const i=window.GTGames.findIndex(x=>x.id===g.id);if(i>=0)window.GTGames[i]=g;else window.GTGames.push(g)});
window.GTEco={_t:{WORLDS,startState,applyAct,runDay,healthOf,heal},games:()=>GAMES.map(g=>g.id)};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",css);else css();
})();
