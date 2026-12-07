/* Glimmer Trail: Pet House. The child's buddy becomes a pet they care for, dress up and decorate for.
   Gentle by design: the pet never gets sick or dies, and being away only makes it a little sleepy or hungry.
   Loaded after app.js's helpers via window.GT_API. Data lives in this profile's saved data (d.pet, d.spent). */
(function(){
"use strict";
const A=()=>window.GT_API;
const now=()=>Date.now();
const V=(k,d,c)=>{try{return window.GTVoice?window.GTVoice.line(k,c||{},d):d}catch(e){return d}};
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
 {id:"t_music",cat:"toy",slot:"juke",e:"🎵",n:"Music box",p:12,b:3},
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
  return lows.length?lows[0][1]:V("hello",`Hi ${name}! I'm so happy you're here! 💛`,{name});
}

function view(root,a,sub){
  const prof=a.prof(),name=a.esc(prof.name),avatar=prof.avatar;
  const p=P();
  let busy=false,lastLove=0,play=null;
  const away=now()-p.seen>6*3.6e6;
  p.seen=now();a.save();
  const worn=k=>p.worn[k]&&BY[p.worn[k]]?BY[p.worn[k]].e:"";
  const dec=k=>p.home[k]&&BY[p.home[k]]?BY[p.home[k]].e:"";
  function petHTML(){
    const st=stage(p);
    return `<div class="ph-room ${p.home.wall.replace("wall_","pw-")} ${p.home.floor.replace("floor_","pf-")}" id="ph-room"><span class="ph-bgwrap" aria-hidden="true">${window.GTPetArt?window.GTPetArt.scene(p.home.scene||"scene_cozy",p.home.wall,p.home.floor):""}</span><div class="ph-top" aria-hidden="true">${dec("top")}</div><div class="ph-left" aria-hidden="true">${dec("left")}</div><div class="ph-right" aria-hidden="true">${dec("right")}</div>${p.home.juke?'<button class="ph-juke" id="ph-juke" type="button" aria-label="Music box. Tap to choose a song">🎵</button>':""}<div class="ph-stage" style="--ps:${st.s}"><button class="ph-pet" id="ph-pet" aria-label="Pet ${name}. Tap to cuddle"><span class="ph-body">${avatar}</span><span class="ph-hat">${worn("head")}</span><span class="ph-face">${worn("face")}</span></button></div></div>`;
  }
  const METERS=[["tum","🍎","Tummy"],["fun","🎾","Fun"],["cln","🫧","Clean"],["rst","🌙","Rest"]];
  const goldOn=k=>!!(p.gold&&p.gold[k]>now());
  const meterRow=()=>METERS.map(([k,e,l])=>{const v=level(p,k),g=goldOn(k);return `<span class="ph-mini ${g?"gold":""}" data-m="${k}" title="${l}" aria-label="${l} ${v} percent${g?", full and glowing":""}"><em aria-hidden="true">${e}</em><i class="mbar" aria-hidden="true"><b style="width:${v}%"></b></i></span>`}).join("");
  const seen={};METERS.forEach(([k])=>{seen[k]={v:level(p,k),t:p.t[k],f:0}});
  const DOCK=`<button data-act="feed"><span>🍎</span>Feed</button><button data-act="play"><span>🎾</span>Play</button><button data-act="wash"><span>🫧</span>Wash</button><button data-act="nap"><span>🌙</span>Nap</button>`;

  root.innerHTML=`<div class="ph-wrap" id="ph-wrap"><div class="ph-bar"><div class="ph-who">${name} <small>· ${stage(p).n}</small></div><button class="chip" id="ph-menu">☰ Menu</button></div><div class="ph-meters-row" id="ph-meters">${meterRow()}</div><div class="ph-roombox" id="ph-roombox">${petHTML()}</div><div class="ph-bubble" id="ph-say" aria-live="polite">${away?`I missed you, ${name}! 💛`:needMsg(p,name)}</div><div class="ph-dock" id="ph-dock">${DOCK}</div></div>`;

  function fit(){
    const wrap=a.$("#ph-wrap"),room=a.$("#ph-room"),box=a.$("#ph-roombox");if(!wrap||!room||!box)return;
    const nav=document.getElementById("nav"),navH=nav&&getComputedStyle(nav).display!=="none"?nav.offsetHeight:0;
    const top=wrap.getBoundingClientRect().top+window.scrollY;
    const H=Math.max(430,window.innerHeight-top-navH-26);
    wrap.style.height=H+"px";
    const used=[".ph-bar",".ph-meters-row",".ph-bubble",".ph-dock"].reduce((s,q)=>{const e=a.$(q,wrap);return s+(e?e.offsetHeight:0)},0)+4*8;
    const w=Math.max(220,box.clientWidth),h=Math.max(260,H-used);
    room.style.width=w+"px";room.style.height=h+"px";room.style.setProperty("--u",String(Math.min(1.8,w/368)));
  }
  window.__phFit=fit;
  if(!window.__phFitBound){window.__phFitBound=1;window.addEventListener("resize",()=>{if(window.__phFit)window.__phFit()})}

  const say=t=>{const el=a.$("#ph-say");if(el)el.textContent=t;if(a.readOn())a.speak(String(t).replace(/[💛]/g,""))};
  function fx(list){
    const room=a.$("#ph-room");if(!room)return;
    list.forEach((e,i)=>{const s=document.createElement("span");s.className="ph-fx";s.textContent=e;s.style.left=(34+Math.random()*32)+"%";s.style.animationDelay=(i*.12)+"s";room.appendChild(s);a.later(()=>s.remove(),1800)});
  }
  function anim(cls,ms){const el=a.$("#ph-pet");if(!el)return;el.classList.add(cls);a.later(()=>el.classList.remove(cls),ms||1600)}
  const refreshMeters=()=>{
    const m=a.$("#ph-meters");if(!m)return;
    METERS.forEach(([k])=>{
      const el=m.querySelector('[data-m="'+k+'"]');if(!el)return;
      const v=level(p,k),was=seen[k].v;
      if(p.t[k]!==seen[k].t){
        if(!p.gold)p.gold={};
        p.gold[k]=now()+18000;
        el.classList.add("gold","boost");setTimeout(()=>el.classList.remove("boost"),1100);
        if(now()-seen[k].f>3500){
          seen[k].f=now();const gain=Math.round(v-was);
          const s=document.createElement("s");s.className="mplus";s.textContent=gain>0?"+"+gain:"★ MAX";el.appendChild(s);setTimeout(()=>s.remove(),1500);
          if(window.GTAudio)window.GTAudio.cue(gain>0?"meter":"gold",k);
        }
        setTimeout(()=>{if(!goldOn(k))el.classList.remove("gold")},18200);
        a.save();
      }
      const bar=el.querySelector(".mbar b");if(bar)bar.style.width=v+"%";
      seen[k].v=v;seen[k].t=p.t[k];
    });
  };
  METERS.forEach(([k])=>{if(goldOn(k))setTimeout(()=>{const el=a.$('[data-m="'+k+'"]');if(el&&!goldOn(k))el.classList.remove("gold")},p.gold[k]-now()+200)});
  function cared(bond){
    p.bond+=bond;const t=todayStr();if(window.GTLog)window.GTLog.add("pet_care","",{bond});
    if(!p.days.includes(t))p.days.push(t);
    let extra="";
    if(p.lastStar!==t){p.lastStar=t;const d=a.D();d.stars=(d.stars||0)+1;extra=" +1 ⭐ for caring today!";a.chrome()}
    a.save();refreshMeters();return extra;
  }
  function refreshRoom(){const b=a.$("#ph-roombox");if(!b)return;b.innerHTML=petHTML();bindPet();fit();if(play)mountToy()}
  const jctx=()=>({a,p,say,fx,cared,refreshMeters,refreshRoom,showDock,dock,item:BY.t_music});
  function bindPet(){
    const el=a.$("#ph-pet");if(!el)return;
    const jb=a.$("#ph-juke");if(jb)jb.onclick=()=>{if(busy||play)return;if(window.GTJuke)window.GTJuke.open(jctx())};
    el.onclick=()=>{
      if(busy)return;anim("ph-love");fx(["💛","💗","💛"]);
      if(!lastLove||now()-lastLove>8000){lastLove=now();const x=cared(1);say(V("love",`${a.prof().name}, I love you! 💛${x}`,{x}))}
      a.tone(520,.25,.08);
    };
  }

  /* ----- action dock ----- */
  const dock=()=>a.$("#ph-dock");
  function showDock(){const d=dock();if(!d)return;d.className="ph-dock";d.innerHTML=DOCK;bindDock(busy)}
  function bindDock(off){
    a.$$("#ph-dock button").forEach(b=>{b.disabled=!!off;b.onclick=()=>act(b.dataset.act)});
  }
  function tray(kind){
    const list=ITEMS.filter(i=>i.cat===kind&&p.owned[i.id]),d=dock();
    d.className="ph-dock tray";
    d.innerHTML=`<button class="ph-back" data-act="back"><span>←</span>Back</button><div class="ph-items">${list.map(i=>`<button class="ph-it" data-id="${i.id}"><span>${i.e}</span><small>${i.n}</small></button>`).join("")}</div>`;
    a.$(".ph-back",d).onclick=showDock;
    a.$$(".ph-it",d).forEach(b=>b.onclick=()=>{
      if(busy)return;const it=BY[b.dataset.id];
      if(kind==="food"){p.t.tum=now();anim("ph-eat");fx([it.e,it.e,"💛"]);const x=cared(it.b);say(V("feed",`Yum, yum! ${it.e} Thank you, ${a.prof().name}!${x}`,{it,x}))}
      else if(it.id==="t_music"&&window.GTJuke){window.GTJuke.open(jctx());return}
      else{startPlay(it);return}
      a.save();refreshMeters();a.tone(600,.3,.08);showDock();
    });
  }
  function startPlay(it){
    if(play)stopPlay(true);
    const tok=String(now())+Math.random();
    play={it,tok,t0:now(),mode:TOYMODE[it.id]||"bounce",n:0};
    p.t.fun=now();
    const x=cared(it.b);
    say(`Let's play with the ${it.n.toLowerCase()}! Tap it to move it.${x}`);a.tone(600,.3,.08);
    mountToy();
    const d=dock();d.className="ph-dock playing";
    d.innerHTML=`<button class="ph-stop" data-act="stop"><span>⏹️</span>Stop playing</button>`;
    a.$(".ph-stop",d).onclick=()=>stopPlay();
    const iv=setInterval(()=>{
      const t=a.$("#ph-toy");
      if(!play||play.tok!==tok||!t||t.dataset.tok!==tok){clearInterval(iv);return}
      play.n++;p.t.fun=now();moveToy(false);
      if(play.n%3===0){fx([it.e,"✨"]);say(V("playing",a.pick(PLAYSAY)));refreshMeters();a.save()}
    },2200);
    play.iv=iv;
  }
  function stopPlay(silent){
    if(!play)return;
    clearInterval(play.iv);
    const secs=Math.round((now()-play.t0)/1000),it=play.it;
    play=null;
    const t=a.$("#ph-toy");if(t)t.remove();
    const st=a.$(".ph-stage");if(st)st.style.marginLeft="";
    if(secs>=30)p.bond+=1;
    p.t.fun=now();a.save();refreshMeters();
    if(window.GTLog)window.GTLog.add("pet_play",it.id,{secs});
    if(silent)return;
    showDock();say(V("playdone",`That was so fun! Thank you for playing, ${a.prof().name}! 💛`));
  }
  const TOYMODE={t_balloon:"float",t_kite:"float",t_teddy:"sit",t_puzzle:"sit",t_paint:"sit",t_music:"sit"};
  const PLAYSAY=["Wheee!","Catch it!","Again, again!","So much fun!","Look at me go!"];
  function mountToy(){
    const room=a.$("#ph-room");if(!room||!play)return;
    const old=a.$("#ph-toy");if(old)old.remove();
    const b=document.createElement("button");
    b.id="ph-toy";b.type="button";b.className="ph-toy ph-toy-"+play.mode;b.dataset.tok=play.tok;
    b.setAttribute("aria-label","Move the "+play.it.n.toLowerCase());b.textContent=play.it.e;
    b.onclick=()=>moveToy(true);
    room.appendChild(b);moveToy(false);
  }
  function moveToy(tap){
    const t=a.$("#ph-toy"),room=a.$("#ph-room");if(!t||!room||!play)return;
    const st=a.$(".ph-stage",room),m=play.mode;let left,bottom;
    if(m==="float"){left=15+Math.random()*65;bottom=48+Math.random()*28}
    else if(m==="sit"){left=Math.random()<.5?24:72;bottom=14}
    else{left=12+Math.random()*72;bottom=10+Math.random()*10}
    t.style.left=left+"%";t.style.bottom=bottom+"%";
    if(st)st.style.marginLeft=Math.round((left-50)/100*room.clientWidth*.55)+"px";
    anim("ph-play",1100);
    if(tap){fx([play.it.e,"✨"]);say(V("playing",a.pick(PLAYSAY)));a.tone(520+Math.random()*200,.2,.07)}
  }
  function act(k){
    if(busy||play)return;
    if(k==="feed")return tray("food");
    if(k==="play")return tray("toy");
    if(k==="wash"){p.t.cln=now();anim("ph-wash");fx(["🫧","🫧","✨","🫧"]);const x=cared(1);say(V("wash","All clean and sparkly!"+x,{x}));a.tone(700,.3,.08)}
    if(k==="nap"){
      busy=true;bindDock(true);p.t.rst=now();anim("ph-sleep",3600);fx(["💤","💤","💤"]);const x=cared(1);say(V("nap","Zzz… sweet dreams."+x,{x}));
      a.later(()=>{busy=false;showDock();say(V("wake","Ahh, that was a good nap!"))},3600);
    }
  }

  /* ----- menu modal (Pet, Store, Closet, Garden) ----- */
  const CLOSET=[["head","Hats","wear"],["face","Glasses","wear"],["scene","Backdrop","home"],["wall","Wall","home"],["floor","Floor","home"],["left","Left corner","home"],["right","Right corner","home"],["top","On the wall","home"],["juke","Music box","toy"]];
  const REMOVABLE=["head","face","left","right","top","juke"];
  function openMenu(start){
    const o=document.getElementById("overlay");if(!o)return;
    let tab=start||"pet",cat="food",armed=null;
    const close=()=>{if(window.GTSong)window.GTSong.stop();o.innerHTML="";o.onclick=null;refreshMeters();window.__phFit&&window.__phFit()};
    const TABS=[["pet","🐾","Pet"],["store","🛍️","Store"],["closet","👕","Closet"],["music","🎵","Music"],["garden","🌻","Garden"]];
    const wornOrUsed=it=>it.cat==="wear"?p.worn[it.slot]===it.id:p.home[it.slot]===it.id;
    function body(){
      if(window.GTSong&&tab!=="music")window.GTSong.stop();
      if(tab==="music")return window.GTSong?"":"<p class=\"muted\">Music is not available.</p>";
      if(tab==="pet"){
        const st=stage(p);
        return `<div class="card center"><div style="font-size:3.4rem" aria-hidden="true">${avatar}</div><h2 style="margin:0">${name}</h2><p class="muted" style="margin:4px 0 0">${st.n} · ${p.days.length} day${p.days.length===1?"":"s"} of care · ❤️ ${p.bond}</p></div><div class="card" style="margin-top:10px">${METERS.map(([k,e,l])=>`<div class="ph-bar2"><span>${e} ${l}</span><i class="${p.gold&&p.gold[k]>now()?"gold":""}" style="--v:${level(p,k)}%"></i></div>`).join("")}</div><p class="muted center">Feed, play, wash and nap with the big buttons. Taking care of ${name} each day makes your pet grow!</p>`;
      }
      if(tab==="store"){
        const list=ITEMS.filter(i=>i.cat===cat&&!i.prize);
        return `<div class="row" style="justify-content:space-between;align-items:center"><div class="row ph-cats">${CATS.map(([k,e,l])=>`<button class="chip ${k===cat?"on":""}" data-cat="${k}">${e} ${l}</button>`).join("")}</div><span class="pill" title="Stars to spend">⭐ ${spendable()}</span></div><div class="ph-shop" style="margin-top:10px">${list.map(i=>{
          const own=!!p.owned[i.id];
          return `<div class="ph-item ${own?"own":""}"><div class="ph-ie" aria-hidden="true">${i.e}</div><b>${i.n}</b>${own?`<span class="ph-owned">Owned ✓</span>`:`<button class="big ph-buy" data-buy="${i.id}" ${spendable()<i.p?"disabled":""}>⭐ ${i.p}</button>`}</div>`}).join("")}</div>`;
      }
      if(tab==="closet"){
        return CLOSET.map(([slot,label,cat2])=>{
          const mine=ITEMS.filter(i=>i.cat===cat2&&i.slot===slot&&p.owned[i.id]);
          if(!mine.length&&!REMOVABLE.includes(slot))return "";
          const cur=cat2==="wear"?p.worn[slot]:p.home[slot];
          return `<h3 style="margin:10px 0 6px">${label}</h3><div class="row">${REMOVABLE.includes(slot)?`<button class="chip ${!cur?"on":""}" data-use="none:${slot}:${cat2}">None</button>`:""}${mine.length?mine.map(i=>`<button class="chip ${cur===i.id?"on":""}" data-use="${i.id}">${i.e} ${i.n}</button>`).join(""):'<span class="muted">Nothing yet. Visit the Store!</span>'}</div>`}).join("");
      }
      return `<div class="card center"><div style="font-size:3rem" aria-hidden="true">🌻</div><p>Your garden grows each time you practice a skill. Treasures are collected as you light lanterns.</p><button class="big" id="ph-opengarden">Open My Garden &amp; Treasures</button></div>`;
    }
    function render(){
      o.innerHTML=`<div class="modal ph-modal" role="dialog" aria-modal="true" aria-label="Pet menu"><div class="ph-mhead"><div class="ph-tabs2" role="tablist">${TABS.map(([k,e,l])=>`<button role="tab" aria-selected="${k===tab}" class="${k===tab?"on":""}" data-tab="${k}">${e} ${l}</button>`).join("")}</div><button class="ph-x" id="ph-close" aria-label="Close">✕</button></div><div class="ph-mbody" id="ph-mbody">${body()}</div></div>`;
      o.onclick=e=>{if(e.target===o)close()};
      a.$("#ph-close").onclick=close;
      a.$$("[data-tab]",o).forEach(b=>b.onclick=()=>{tab=b.dataset.tab;armed=null;render()});
      a.$$("[data-cat]",o).forEach(b=>b.onclick=()=>{cat=b.dataset.cat;armed=null;render()});
      const og=a.$("#ph-opengarden");if(og)og.onclick=()=>{close();a.go("garden")};
      if(tab==="music"&&window.GTSong)window.GTSong.bind(a.$("#ph-mbody"),a);
      a.$$("[data-buy]",o).forEach(b=>b.onclick=()=>{
        const it=BY[b.dataset.buy];
        if(armed!==it.id){armed=it.id;b.textContent="Tap again to buy";a.later(()=>{if(armed===it.id&&b.isConnected){armed=null;b.textContent="⭐ "+it.p}},3000);return}
        armed=null;if(spendable()<it.p){a.toast("Not enough stars yet. Keep exploring!");return}
        const d=a.D();d.spent=(d.spent||0)+it.p;p.owned[it.id]=1;if(window.GTLog)window.GTLog.add("buy",it.id,{name:it.n,price:it.p});
        if(it.cat==="wear")p.worn[it.slot]=it.id;if(it.cat==="home"&&it.slot)p.home[it.slot]=it.id;
        a.save();a.chrome();a.confetti();a.tone(784,.6,.1);a.toast("You got "+it.n+"! "+it.e);
        if(it.cat==="wear"||it.cat==="home")refreshRoom();
        render();
      });
      a.$$("[data-use]",o).forEach(b=>b.onclick=()=>{
        const v=b.dataset.use;
        if(v.startsWith("none:")){const [,slot,c]=v.split(":");(c==="wear"?p.worn:p.home)[slot]=null}
        else{const it=BY[v],cur=it.cat==="wear"?p.worn:p.home;cur[it.slot]=cur[it.slot]===it.id&&REMOVABLE.includes(it.slot)?null:it.id}
        a.save();refreshRoom();render();
      });
    }
    render();
  }
  a.$("#ph-menu").onclick=()=>openMenu("pet");
  bindPet();bindDock(false);
  fit();requestAnimationFrame(fit);
  if(away)say(`I missed you, ${a.prof().name}! 💛`);
  if(sub==="store")openMenu("store");
}
window.GTPet={view,ITEMS,P,BY,level,needMsg,stage};
})();
