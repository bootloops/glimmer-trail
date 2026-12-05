/* Glimmer Trail: Pet House. The child's buddy becomes a pet they care for, dress up and decorate for.
   Gentle by design: the pet never gets sick or dies, and being away only makes it a little sleepy or hungry.
   Loaded after app.js's helpers via window.GT_API. Data lives in this profile's saved data (d.pet, d.spent). */
(function(){
"use strict";
const A=()=>window.GT_API;
const now=()=>Date.now();
const todayStr=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};

const ITEMS=[
 {id:"f_berry",cat:"food",e:"🫐",n:"Berries",p:0,b:1},
 {id:"f_straw",cat:"food",e:"🍓",n:"Strawberry",p:3,b:2},
 {id:"f_carrot",cat:"food",e:"🥕",n:"Carrot",p:3,b:2},
 {id:"f_honey",cat:"food",e:"🍯",n:"Honey",p:6,b:2},
 {id:"f_cookie",cat:"food",e:"🍪",n:"Cookie",p:5,b:2},
 {id:"f_cake",cat:"food",e:"🍰",n:"Cake",p:8,b:3},
 {id:"f_ice",cat:"food",e:"🍦",n:"Ice cream",p:10,b:3},
 {id:"t_ball",cat:"toy",e:"⚽",n:"Ball",p:0,b:1},
 {id:"t_balloon",cat:"toy",e:"🎈",n:"Balloon",p:5,b:2},
 {id:"t_teddy",cat:"toy",e:"🧸",n:"Teddy bear",p:8,b:2},
 {id:"t_puzzle",cat:"toy",e:"🧩",n:"Puzzle",p:9,b:2},
 {id:"t_kite",cat:"toy",e:"🪁",n:"Kite",p:10,b:3},
 {id:"t_paint",cat:"toy",e:"🎨",n:"Paint set",p:12,b:3},
 {id:"t_music",cat:"toy",e:"🎵",n:"Music box",p:12,b:3},
 {id:"w_bow",cat:"wear",slot:"head",e:"🎀",n:"Bow",p:8},
 {id:"w_cap",cat:"wear",slot:"head",e:"🧢",n:"Cap",p:10},
 {id:"w_flower",cat:"wear",slot:"head",e:"🌸",n:"Flower",p:12},
 {id:"w_top",cat:"wear",slot:"head",e:"🎩",n:"Top hat",p:12},
 {id:"w_grad",cat:"wear",slot:"head",e:"🎓",n:"Graduation cap",p:15},
 {id:"w_crown",cat:"wear",slot:"head",e:"👑",n:"Crown",p:25},
 {id:"w_glasses",cat:"wear",slot:"face",e:"👓",n:"Round glasses",p:8},
 {id:"w_shades",cat:"wear",slot:"face",e:"🕶️",n:"Sunglasses",p:10},
 {id:"wall_sky",cat:"home",slot:"wall",e:"🟦",n:"Sky wall",p:0},
 {id:"wall_sun",cat:"home",slot:"wall",e:"🟨",n:"Sunny wall",p:8},
 {id:"wall_pink",cat:"home",slot:"wall",e:"🟪",n:"Pink wall",p:8},
 {id:"wall_meadow",cat:"home",slot:"wall",e:"🟩",n:"Meadow wall",p:10},
 {id:"wall_night",cat:"home",slot:"wall",e:"🌃",n:"Starry night",p:15},
 {id:"floor_wood",cat:"home",slot:"floor",e:"🟫",n:"Wood floor",p:0},
 {id:"floor_grass",cat:"home",slot:"floor",e:"🌿",n:"Grass floor",p:8},
 {id:"floor_rug",cat:"home",slot:"floor",e:"🟥",n:"Cozy rug",p:8},
 {id:"floor_cloud",cat:"home",slot:"floor",e:"☁️",n:"Cloud floor",p:12},
 {id:"scene_cozy",cat:"home",slot:"scene",e:"🏠",n:"Cozy room",p:0},
 {id:"scene_meadow",cat:"home",slot:"scene",e:"🌼",n:"Meadow",p:12},
 {id:"scene_beach",cat:"home",slot:"scene",e:"🏖️",n:"Beach",p:14},
 {id:"scene_sea",cat:"home",slot:"scene",e:"🐠",n:"Underwater",p:14},
 {id:"scene_treehouse",cat:"home",slot:"scene",e:"🌳",n:"Treehouse",p:15},
 {id:"scene_space",cat:"home",slot:"scene",e:"🚀",n:"Space",p:16},
 {id:"d_plant",cat:"home",slot:"left",e:"🪴",n:"Plant",p:6},
 {id:"d_bed",cat:"home",slot:"left",e:"🛏️",n:"Pet bed",p:12},
 {id:"d_sofa",cat:"home",slot:"left",e:"🛋️",n:"Sofa",p:15},
 {id:"d_lantern",cat:"home",slot:"right",e:"🏮",n:"Lantern",p:10},
 {id:"d_piano",cat:"home",slot:"right",e:"🎹",n:"Piano",p:18},
 {id:"d_tree",cat:"home",slot:"right",e:"🎄",n:"Little tree",p:12},
 {id:"d_clock",cat:"home",slot:"top",e:"🕰️",n:"Clock",p:8},
 {id:"d_picture",cat:"home",slot:"top",e:"🖼️",n:"Picture",p:8},
 {id:"d_window",cat:"home",slot:"top",e:"🪟",n:"Window",p:10},
 {id:"d_rainbow",cat:"home",slot:"top",e:"🌈",n:"Rainbow",p:20}
];
const BY=Object.fromEntries(ITEMS.map(i=>[i.id,i]));
const CATS=[["food","🍎","Food"],["toy","🎾","Toys"],["wear","🎩","Dress-up"],["home","🏠","Home"]];
const RATE={tum:6,fun:5,cln:3,rst:4},FLOOR=35;

function P(){
  const a=A(),d=a.D();
  if(!d.pet){const t=now();d.pet={t:{tum:t,fun:t,cln:t,rst:t},bond:0,days:[],owned:{},worn:{head:null,face:null},home:{},seen:t,lastStar:null};}
  const p=d.pet;
  p.t=p.t||{};["tum","fun","cln","rst"].forEach(k=>{if(!p.t[k])p.t[k]=now()});
  p.owned=p.owned||{};["f_berry","t_ball","wall_sky","floor_wood","scene_cozy"].forEach(k=>p.owned[k]=1);
  p.worn=p.worn||{head:null,face:null};p.home=p.home||{};
  if(!p.home.wall)p.home.wall="wall_sky";if(!p.home.floor)p.home.floor="floor_wood";if(!p.home.scene)p.home.scene="scene_cozy";
  p.days=p.days||[];p.bond=p.bond||0;if(!p.seen)p.seen=now();
  return p;
}
const spendable=()=>{const d=A().D();return Math.max(0,(d.stars||0)-(d.spent||0))};
const level=(p,k)=>Math.max(FLOOR,Math.round(100-((now()-p.t[k])/3.6e6)*RATE[k]));
const stage=p=>p.days.length<3?{n:"Baby",s:.8}:p.days.length<10?{n:"Young",s:1}:{n:"Grown",s:1.15};
const pips=v=>"●".repeat(Math.round(v/20))+"○".repeat(5-Math.round(v/20));
function needMsg(p,name){
  const lows=[["tum",`My tummy is a little rumbly. Snack time, ${name}?`],["fun",`Want to play with me, ${name}?`],["cln",`A bubble bath would feel so nice!`],["rst",`I'm a little sleepy. Maybe a nap?`]].filter(x=>level(p,x[0])<60).sort((x,y)=>level(p,x[0])-level(p,y[0]));
  return lows.length?lows[0][1]:`Hi ${name}! I'm so happy you're here! 💛`;
}

function view(root,a,sub){
  const prof=a.prof(),name=a.esc(prof.name),avatar=prof.avatar;
  const p=P();
  let cat="food",armed=null,busy=false,lastLove=0;
  const away=now()-p.seen>6*3.6e6;
  p.seen=now();a.save();
  const tab=sub==="store"?"store":"home";
  function shell(inner){
    root.innerHTML=`<div class="ph-head2"><h1 style="margin:0;flex:1">${tab==="store"?"Pet Store 🛍️":"Pet House 🐾"}</h1><span class="pill" title="Stars to spend">⭐ ${spendable()}</span></div><div class="row ph-tabs"><button class="chip ${tab==="home"?"on":""}" id="ph-t-home">🏠 Home</button><button class="chip ${tab==="store"?"on":""}" id="ph-t-store">🛍️ Store</button></div>${inner}`;
    a.$("#ph-t-home").onclick=()=>a.go("pet");a.$("#ph-t-store").onclick=()=>a.go("pet","store");
  }
  const worn=k=>p.worn[k]&&BY[p.worn[k]]?BY[p.worn[k]].e:"";
  const dec=k=>p.home[k]&&BY[p.home[k]]?BY[p.home[k]].e:"";
  function petHTML(){
    const st=stage(p);
    return `<div class="ph-room ${p.home.wall.replace("wall_","pw-")} ${p.home.floor.replace("floor_","pf-")}" id="ph-room"><span class="ph-bgwrap" aria-hidden="true">${window.GTPetArt?window.GTPetArt.scene(p.home.scene||"scene_cozy",p.home.wall,p.home.floor):""}</span><div class="ph-top" aria-hidden="true">${dec("top")}</div><div class="ph-left" aria-hidden="true">${dec("left")}</div><div class="ph-right" aria-hidden="true">${dec("right")}</div><div class="ph-stage" style="--ps:${st.s}"><button class="ph-pet" id="ph-pet" aria-label="Pet ${name}. Tap to cuddle"><span class="ph-body">${avatar}</span><span class="ph-hat">${worn("head")}</span><span class="ph-face">${worn("face")}</span></button></div><div class="ph-name">${name} <small>· ${st.n}</small></div></div>`;
  }
  function meters(){
    return [["tum","🍎","Tummy"],["fun","🎾","Fun"],["cln","🫧","Clean"],["rst","🌙","Rest"]].map(([k,e,l])=>`<div class="ph-m"><span>${e} ${l}</span><b aria-label="${Math.round(level(p,k)/20)} of 5">${pips(level(p,k))}</b></div>`).join("");
  }
  function say(t){const el=a.$("#ph-say");if(el)el.textContent=t;if(a.readOn())a.speak(t.replace(/[💛]/g,""))}
  function fx(list){
    const room=a.$("#ph-room");if(!room)return;
    list.forEach((e,i)=>{const s=document.createElement("span");s.className="ph-fx";s.textContent=e;s.style.left=(34+Math.random()*32)+"%";s.style.animationDelay=(i*.12)+"s";room.appendChild(s);a.later(()=>s.remove(),1800)});
  }
  function anim(cls,ms){const el=a.$("#ph-pet");if(!el)return;el.classList.add(cls);a.later(()=>el.classList.remove(cls),ms||1600)}
  function refresh(){const m=a.$("#ph-meters");if(m)m.innerHTML=meters();const pl=a.$(".ph-head2 .pill");if(pl)pl.textContent="⭐ "+spendable()}
  function cared(bond){
    p.bond+=bond;const t=todayStr();
    if(!p.days.includes(t))p.days.push(t);
    let extra="";
    if(p.lastStar!==t){p.lastStar=t;const d=a.D();d.stars=(d.stars||0)+1;extra=" +1 ⭐ for caring today!";a.chrome()}
    a.save();refresh();return extra;
  }
  function tray(kind){
    const list=ITEMS.filter(i=>i.cat===kind&&p.owned[i.id]);
    const tr=a.$("#ph-tray");
    tr.innerHTML=`<p class="muted" style="margin:0 0 6px">${kind==="food"?"What shall we eat?":"What shall we play with?"}</p><div class="ph-items">${list.map(i=>`<button class="ph-it" data-id="${i.id}"><span>${i.e}</span><small>${i.n}</small></button>`).join("")}</div>`;
    a.$$(".ph-it",tr).forEach(b=>b.onclick=()=>{
      if(busy)return;const it=BY[b.dataset.id];tr.innerHTML="";
      if(kind==="food"){p.t.tum=now();anim("ph-eat");fx([it.e,it.e,"💛"]);const x=cared(it.b);say(`Yum, yum! ${it.e} Thank you, ${a.prof().name}!${x}`)}
      else{p.t.fun=now();anim("ph-play");fx([it.e,"✨","🎶"]);const x=cared(it.b);say(`Wheee! Playing with the ${it.n.toLowerCase()} is fun!${x}`)}
      a.save();refresh();a.tone(600,.3,.08);
    });
  }
  function home(){
    shell(`${petHTML()}<div class="ph-bubble" id="ph-say" aria-live="polite">${away?`I missed you, ${name}! 💛`:needMsg(p,name)}</div><div class="card"><div class="ph-meters" id="ph-meters">${meters()}</div></div><div class="ph-actions"><button class="big" id="ph-feed">🍎 Feed</button><button class="big" id="ph-play">🎾 Play</button><button class="big" id="ph-wash">🫧 Wash</button><button class="big" id="ph-nap">🌙 Nap</button></div><div id="ph-tray"></div><div class="row" style="margin-top:14px"><button class="ghost" id="ph-garden">🌻 My Garden &amp; Treasures</button><button class="ghost" id="ph-trail">🗺️ Back to the trail</button></div>`);
    if(away)say(`I missed you, ${a.prof().name}! 💛`);
    a.$("#ph-feed").onclick=()=>tray("food");a.$("#ph-play").onclick=()=>tray("toy");
    a.$("#ph-wash").onclick=()=>{if(busy)return;a.$("#ph-tray").innerHTML="";p.t.cln=now();anim("ph-wash");fx(["🫧","🫧","✨","🫧"]);const x=cared(1);say("All clean and sparkly!"+x);a.tone(700,.3,.08)};
    a.$("#ph-nap").onclick=()=>{
      if(busy)return;busy=true;a.$("#ph-tray").innerHTML="";const btns=a.$$(".ph-actions button");btns.forEach(b=>b.disabled=true);
      p.t.rst=now();anim("ph-sleep",3600);fx(["💤","💤","💤"]);const x=cared(1);say("Zzz… sweet dreams."+x);
      a.later(()=>{busy=false;btns.forEach(b=>b.disabled=false);say("Ahh, that was a good nap!")},3600);
    };
    a.$("#ph-pet").onclick=()=>{
      if(busy)return;anim("ph-love");fx(["💛","💗","💛"]);
      if(!lastLove||now()-lastLove>8000){lastLove=now();const x=cared(1);say(`${a.prof().name}, I love you! 💛${x}`)}
      a.tone(520,.25,.08);
    };
    a.$("#ph-garden").onclick=()=>a.go("garden");a.$("#ph-trail").onclick=()=>a.go("map");
  }
  function store(){
    const list=ITEMS.filter(i=>i.cat===cat);
    const usedBy=i=>i.cat==="wear"?p.worn[i.slot]===i.id:i.cat==="home"?p.home[i.slot]===i.id:false;
    shell(`<div class="row ph-cats">${CATS.map(([k,e,l])=>`<button class="chip ${k===cat?"on":""}" data-cat="${k}">${e} ${l}</button>`).join("")}</div><p class="muted">Stars you earn on the trail can be spent here. Everything is just for fun!</p>${cat==="home"?'<p class="muted">Wall and floor colors show in the Cozy room backdrop.</p>':""}<div class="ph-shop">${list.map(i=>{
      const own=!!p.owned[i.id],use=usedBy(i);
      return `<div class="ph-item ${own?"own":""}"><div class="ph-ie" aria-hidden="true">${i.e}</div><b>${i.n}</b>${i.slot&&i.cat==="home"?`<small class="muted">${({wall:"Wall",floor:"Floor",left:"Left corner",right:"Right corner",top:"On the wall",scene:"Backdrop"})[i.slot]}</small>`:""}${own?(i.cat==="wear"||i.cat==="home"?`<button class="ghost" data-use="${i.id}">${use?"Using ✓ (tap to remove)":"Use"}</button>`:`<span class="ph-owned">Owned ✓</span>`):`<button class="big ph-buy" data-buy="${i.id}" ${spendable()<i.p?"disabled":""}>⭐ ${i.p}</button>`}</div>`}).join("")}</div>`);
    a.$$("[data-cat]").forEach(b=>b.onclick=()=>{cat=b.dataset.cat;store()});
    a.$$("[data-buy]").forEach(b=>b.onclick=()=>{
      const it=BY[b.dataset.buy];
      if(armed!==it.id){armed=it.id;b.textContent="Tap again to buy";a.later(()=>{if(armed===it.id){armed=null;b.textContent="⭐ "+it.p}},3000);return}
      armed=null;if(spendable()<it.p){a.toast("Not enough stars yet. Keep exploring!");return}
      const d=a.D();d.spent=(d.spent||0)+it.p;p.owned[it.id]=1;
      if(it.cat==="wear")p.worn[it.slot]=it.id;if(it.cat==="home")p.home[it.slot]=it.id;
      a.save();a.chrome();a.confetti();a.tone(784,.6,.1);a.toast("You got "+it.n+"! "+it.e);store();
    });
    a.$$("[data-use]").forEach(b=>b.onclick=()=>{
      const it=BY[b.dataset.use],cur=it.cat==="wear"?p.worn:p.home;
      if(cur[it.slot]===it.id&&(it.cat==="wear"||it.slot==="left"||it.slot==="right"||it.slot==="top"))cur[it.slot]=null;else cur[it.slot]=it.id;
      a.save();store();
    });
  }
  if(tab==="store")store();else home();
}
window.GTPet={view,ITEMS,P,BY,level,needMsg,stage};
})();
