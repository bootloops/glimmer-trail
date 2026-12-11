/* Glimmer Trail: Pet House rooms. The Pet House becomes a little world you can walk through.
   - An in-scene Closet (wardrobe) opens the dress-up items as big, easy picture tiles.
   - The room is wider than the screen: a Playroom on the left, Home in the middle, a Kitchen on the right.
     Tap an arrow, swipe, tap the floor, or tap a thing and the pet walks there while the view follows.
   - The Kitchen door leads outside: Yard, Park and Pond, with a door back home.
   Everything is drawn here (no images to download) and it only clicks the existing Pet House buttons, so feeding, playing,
   washing, napping and the store keep working as before. Nothing new is saved. Loaded after pet.js. */
(function(){
"use strict";
const A=()=>window.GT_API,G=()=>window.GTPet;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const rnd=a=>a[Math.floor(Math.random()*a.length)];
const reduced=()=>document.body.classList.contains("reduce")||(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const WALLC={wall_sky:"#bfe6ff",wall_sun:"#ffe9a8",wall_pink:"#ffd1e6",wall_meadow:"#c9efc0",wall_night:"#2b2559"};
const FLOORC={floor_wood:"#c8956a",floor_grass:"#7ccf6a",floor_rug:"#e8798a",floor_cloud:"#f4f8ff"};
const NIN=4,NOUT=3;const nA=()=>S.place==="in"?NIN:NOUT;
const V=(k,d,c)=>{try{return window.GTVoice?window.GTVoice.line(k,c||{},d):d}catch(e){return d}};
const SH=()=>window.GTSeasonHouse;
const deco=(k,l)=>{try{return SH()&&SH().areas?SH().areas(k,l):l}catch(e){return l}};

/* ---------- backdrops (400 x 300, drawn here) ---------- */
const grad=(id,a,b)=>`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const room=(w,f,extra)=>`<rect width="400" height="300" fill="${w}"/><rect y="148" width="400" height="10" fill="#fff" opacity=".35"/><rect y="204" width="400" height="96" fill="${f}"/><path d="M0 236H400M0 268H400" stroke="#000" stroke-opacity=".12" stroke-width="2" fill="none"/><rect y="200" width="400" height="6" fill="#000" opacity=".15"/>${extra}`;
const SVGS={
 play:(w,f)=>room(w,f,`<g>${[20,90,160,230,300,365].map((x,i)=>`<path d="M${x} 0L${x+30} 0L${x+15} 26Z" fill="${["#f9a8d4","#ffd54a","#5eead4","#a78bfa","#fb923c","#4ade80"][i]}"/>`).join("")}<path d="M0 0H400" stroke="#fff" stroke-width="3"/></g><g transform="translate(150 54)"><path d="M0 90A60 60 0 0 1 120 90" fill="none" stroke="#ef4444" stroke-width="10"/><path d="M12 90A48 48 0 0 1 108 90" fill="none" stroke="#fb923c" stroke-width="10"/><path d="M24 90A36 36 0 0 1 96 90" fill="none" stroke="#facc15" stroke-width="10"/><path d="M36 90A24 24 0 0 1 84 90" fill="none" stroke="#4ade80" stroke-width="10"/></g><ellipse cx="200" cy="262" rx="120" ry="22" fill="#a78bfa" opacity=".55"/><ellipse cx="200" cy="262" rx="84" ry="14" fill="#f9a8d4" opacity=".6"/>`),
 kitchen:(w,f)=>room(w,f,`<defs>${grad("kS","#9fdcff","#e8f8ff")}</defs><rect y="150" width="400" height="52" fill="#fff" opacity=".55"/><path d="M0 176H400M0 202H400M40 150V202M120 150V202M200 150V202M280 150V202M360 150V202" stroke="#000" stroke-opacity=".08" fill="none"/><g transform="translate(150 28)"><rect width="100" height="84" rx="10" fill="#9a7550"/><rect x="7" y="7" width="86" height="70" rx="6" fill="url(#kS)"/><circle cx="66" cy="26" r="10" fill="#ffe27a"/><ellipse cx="34" cy="44" rx="18" ry="8" fill="#fff"/><rect x="48" y="7" width="4" height="70" fill="#9a7550"/></g><g transform="translate(20 70)"><rect width="84" height="7" rx="3" fill="#9a7550"/><rect x="8" y="-24" width="18" height="24" rx="4" fill="#ef4444"/><rect x="30" y="-28" width="16" height="28" rx="4" fill="#facc15"/><rect x="50" y="-22" width="20" height="22" rx="4" fill="#4ade80"/></g><path d="M0 204H400" stroke="#fff" stroke-opacity=".5" stroke-width="2"/>${Array.from({length:10},(_,i)=>`<rect x="${i*40}" y="${i%2?252:228}" width="40" height="24" fill="#fff" opacity=".18"/>`).join("")}`),
 yard:()=>`<defs>${grad("yS","#8fd3ff","#eaf9ff")}</defs><rect width="400" height="300" fill="url(#yS)"/><circle cx="62" cy="52" r="26" fill="#ffe27a"/><ellipse cx="250" cy="60" rx="38" ry="13" fill="#fff"/><ellipse cx="278" cy="52" rx="26" ry="12" fill="#fff"/><path d="M0 170Q90 120 200 165T400 150V215H0Z" fill="#8bd88a"/><rect y="206" width="400" height="94" fill="#5eb85c"/><path d="M0 184H400M0 198H400" stroke="#c89b5f" stroke-width="4"/><path d="M30 176V208M90 176V208M150 176V208M210 176V208M270 176V208M330 176V208M390 176V208" stroke="#c89b5f" stroke-width="7" stroke-linecap="round"/><path d="M120 300Q160 250 230 236T400 240V260Q300 258 240 270T190 300Z" fill="#e7cfa0"/><g fill="#f9a8d4">${[[40,250],[90,280],[330,262],[372,286],[20,290]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="6"/>`).join("")}</g>`,
 park:()=>`<defs>${grad("pS","#8fd3ff","#eaf9ff")}</defs><rect width="400" height="300" fill="url(#pS)"/><ellipse cx="330" cy="58" rx="40" ry="13" fill="#fff"/><path d="M0 160Q100 100 210 150T400 130V220H0Z" fill="#9ae09a"/><path d="M0 190Q120 150 260 190T400 180V240H0Z" fill="#6cc46a"/><rect y="212" width="400" height="88" fill="#5eb85c"/><rect x="58" y="120" width="22" height="96" rx="8" fill="#8b5a2b"/><circle cx="68" cy="100" r="52" fill="#3fae5a"/><circle cx="38" cy="124" r="34" fill="#4ade80"/><circle cx="100" cy="122" r="34" fill="#4ade80"/><path d="M200 300Q230 250 300 236T400 240V262Q330 262 290 272T260 300Z" fill="#e7cfa0"/><g fill="#ffd54a">${[[170,262],[220,284],[352,276],[130,288]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="5"/>`).join("")}</g>`,
 pond:()=>`<defs>${grad("dS","#8fd3ff","#eaf9ff")}</defs><rect width="400" height="300" fill="url(#dS)"/><circle cx="330" cy="54" r="24" fill="#ffe27a"/><path d="M0 170Q100 120 220 165T400 150V230H0Z" fill="#8bd88a"/><rect y="222" width="400" height="78" fill="#5eb85c"/><ellipse cx="200" cy="232" rx="176" ry="46" fill="#4fb6e8"/><ellipse cx="200" cy="232" rx="176" ry="46" fill="none" stroke="#fff" stroke-width="4" opacity=".7"/><path d="M110 226Q140 218 170 226M220 244Q256 234 290 244" stroke="#fff" stroke-width="3" fill="none" opacity=".7"/><g fill="#2f9e44"><ellipse cx="100" cy="246" rx="20" ry="7"/><ellipse cx="300" cy="224" rx="18" ry="6"/></g><path d="M20 232V176M32 232V160M368 232V170M380 232V150" stroke="#2f9e44" stroke-width="5" stroke-linecap="round"/><ellipse cx="40" cy="288" rx="22" ry="9" fill="#9ca3af"/><ellipse cx="350" cy="280" rx="18" ry="7" fill="#9ca3af"/>`
};
SVGS.wash=(w,f)=>room(w,f,`<rect y="150" width="400" height="52" fill="#fff" opacity=".55"/><path d="M0 176H400M0 202H400M50 150V202M130 150V202M210 150V202M290 150V202M370 150V202" stroke="#000" stroke-opacity=".08" fill="none"/><g transform="translate(262 22)"><circle cx="48" cy="48" r="46" fill="#cbd5e1"/><circle cx="48" cy="48" r="38" fill="#e0f7ff"/><path d="M26 66Q40 30 70 28" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".8"/></g><g transform="translate(24 46)"><rect width="104" height="6" rx="3" fill="#94a3b8"/><rect x="10" y="6" width="34" height="46" rx="5" fill="#f9a8d4"/><rect x="56" y="6" width="34" height="40" rx="5" fill="#5eead4"/></g><g fill="#fff" opacity=".75">${[[60,118,9],[92,100,6],[336,128,7],[366,108,5],[214,64,6],[180,92,4]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" stroke="#bfe6ff" stroke-width="2"/>`).join("")}</g>${Array.from({length:10},(_,i)=>`<rect x="${i*40}" y="${i%2?252:228}" width="40" height="24" fill="#fff" opacity=".22"/>`).join("")}`);
const WARDROBE='<svg class="pm-wd" viewBox="0 0 84 118" aria-hidden="true"><rect x="2" y="6" width="80" height="108" rx="8" fill="#9a6a3c"/><rect x="2" y="0" width="80" height="12" rx="6" fill="#b8814a"/><g class="pm-dl"><rect x="7" y="16" width="35" height="92" rx="5" fill="#c8915c"/><rect x="12" y="22" width="25" height="36" rx="4" fill="#d9a673"/><rect x="12" y="64" width="25" height="38" rx="4" fill="#d9a673"/><circle cx="36" cy="64" r="3.4" fill="#ffd54a"/></g><g class="pm-dr"><rect x="42" y="16" width="35" height="92" rx="5" fill="#c8915c"/><rect x="47" y="22" width="25" height="36" rx="4" fill="#d9a673"/><rect x="47" y="64" width="25" height="38" rx="4" fill="#d9a673"/><circle cx="48" cy="64" r="3.4" fill="#ffd54a"/></g><rect x="6" y="110" width="12" height="8" rx="2" fill="#6b4423"/><rect x="66" y="110" width="12" height="8" rx="2" fill="#6b4423"/></svg>';

/* ---------- the places ---------- */
const AREAS={
 in:[
  {k:"play",n:"🧸 Playroom",svg:SVGS.play,props:[{e:"🧸",l:"Toys",x:.2,b:18,act:"play"},{e:"📚",l:"Stories",x:.5,b:18,act:"read"},{e:"🛏️",l:"Nap",x:.8,b:17,act:"nap"}]},
  {k:"home",n:"🏠 Home",svg:null,props:[{html:WARDROBE,l:"Closet",x:.3,b:15,act:"closet",cls:"pm-closet hot"}]},
  {k:"kitchen",n:"🍎 Kitchen",svg:SVGS.kitchen,props:[{e:"🍎",l:"Snacks",x:.2,b:18,act:"feed"},{e:"🥣",l:"Mix",x:.5,b:17,act:"mix"},{e:"🚪",l:"Outside",x:.83,b:16,act:"out",cls:"hot door"}]},
 {k:"wash",n:"🛁 Washroom",svg:SVGS.wash,props:[{e:"🛁",l:"Bath",x:.3,b:17,act:"wash"},{e:"🧼",l:"Soap",x:.58,b:18,act:"soap"},{e:"🪞",l:"Mirror",x:.84,b:18,act:"mirror"}]}
 ],
 out:[
  {k:"yard",n:"🌻 Yard",svg:SVGS.yard,props:[{e:"🚪",l:"Home",x:.13,b:20,act:"in",cls:"hot door"},{e:"📬",l:"Mailbox",x:.3,b:18,act:"mail",cls:"pm-mail"},{e:"🌻",l:"Flowers",x:.46,b:18,act:"flowers"},{e:"🛍️",l:"Shop",x:.8,b:18,act:"store"}]},
  {k:"park",n:"🌳 Park",svg:SVGS.park,props:[{e:"🌳",l:"Shade",x:.2,b:22,act:"shade",cls:"big"},{e:"⚽",l:"Kick",x:.55,b:15,act:"ball"},{e:"🦋",l:"Chase",x:.82,top:24,act:"fly",cls:"float"}]},
  {k:"pond",n:"🦆 Pond",svg:SVGS.pond,props:[{e:"🦆",l:"Ducks",x:.32,b:26,act:"duck"},{e:"🐸",l:"Frog",x:.66,b:20,act:"frog"},{e:"🌈",l:"Rainbow",x:.5,top:6,act:"rainbow",cls:"float"}]}
 ]
};
const LINES={
 soap:["Bubbles! So many bubbles!","Scrub, scrub, scrub! Squeaky clean!"],
 mirror:["Look at you! You look wonderful.","Hello, mirror! Who is that cute face?"],
 mix:["Stir, stir, stir! Yum!","Mixing a tasty snack."],
 read:["Story time! Once upon a time, a little pet found a glowing lantern…","Let's read about stars and fireflies!"],
 flowers:["So pretty! These flowers smell lovely.","A flower for you! 🌼"],
 shade:["Ahh, the shade feels nice.","What a big, friendly tree!"],
 ball:["Kick! Here comes the ball!","Goal! You are so good at this!"],
 fly:["Look at the butterflies!","Wheee! They are so fast!"],
 duck:["Quack, quack! The ducks say hello.","Splash! Ducks love the pond."],
 frog:["Ribbit! The frog hopped away.","Hop, hop, hop!"],
 rainbow:["A rainbow! Red, orange, yellow, green, blue and purple."],
 out:["Fresh air! Let's explore.","Time for an adventure!"],
 in:["Home sweet home!","It's cozy being back home."]
};
const FX={soap:["🫧","🫧","✨"],mirror:["✨","💖"],mix:["🥣","✨"],read:["📖","✨"],flowers:["🌼","💛","🌸"],shade:["🍃","🍃"],ball:["⚽","💨","⭐"],fly:["🦋","🦋","✨"],duck:["💦","🦆","💦"],frog:["🐸","💦"],rainbow:["🌈","✨"]};

/* ---------- state ---------- */
const S={place:"in",pf:{in:1.5,out:.32},cam:{in:null,out:null},tok:0,last:Date.now()};
let rm=null,stage=null,ro=null,swipe=null,DA=null;
const W=()=>rm?rm.clientWidth:0;
const camFor=pf=>Math.max(0,Math.min((nA()-1)*W(),pf*W()-W()/2));
const area=()=>{const w=W()||1;return Math.max(0,Math.min(nA()-1,Math.round((S.cam[S.place]==null?camFor(S.pf[S.place]):S.cam[S.place])/w)))};
const name=()=>{try{return A().prof().name}catch(e){return"friend"}};
function say(t){const e=$("#ph-say");if(e)e.textContent=t;try{if(A().readOn&&A().readOn())A().speak(String(t).replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/gu,""))}catch(e2){}}
function fx(list){
  if(!rm)return;const w=W()||1,x=(S.pf[S.place]*w-S.cam[S.place])/w*100;
  list.forEach((e,i)=>{const s=document.createElement("span");s.className="ph-fx";s.textContent=e;s.style.left=Math.max(8,Math.min(88,x-6+Math.random()*12))+"%";s.style.animationDelay=(i*.12)+"s";rm.appendChild(s);setTimeout(()=>s.remove(),1800)});
}
function hop(){const p=$("#ph-pet");if(!p)return;p.classList.add("ph-play");setTimeout(()=>p.classList.remove("ph-play"),1100)}
function tone(f){try{A().tone(f,.25,.08)}catch(e){}}

/* ---------- placing things ---------- */
function place(){
  if(!rm||!stage||!rm.isConnected)return;
  const w=W();if(!w)return;const k=S.place;
  if(S.cam[k]==null)S.cam[k]=camFor(S.pf[k]);
  const world=$(".pm-world."+k,rm);if(world)world.style.transform="translateX("+(-S.cam[k])+"px)";
  stage.style.left=(S.pf[k]*w-S.cam[k])+"px";
  const i=area(),def=AREAS[k],L=$(".pm-arrow.l",rm),R=$(".pm-arrow.r",rm),lab=$(".pm-area",rm);
  if(lab&&lab.dataset.i!==k+i){lab.dataset.i=k+i;lab.textContent=def[i].n}
  if(L){L.hidden=i<=0;if(i>0)$(".pm-ae",L).textContent=def[i-1].n.split(" ")[0];L.setAttribute("aria-label","Go to the "+(i>0?def[i-1].n.replace(/^\S+\s/,""):""))}
  if(R){R.hidden=i>=nA()-1;if(i<nA()-1)$(".pm-ae",R).textContent=def[i+1].n.split(" ")[0];R.setAttribute("aria-label","Go to the "+(i<nA()-1?def[i+1].n.replace(/^\S+\s/,""):""))}
}
function walkTo(pfT,cb){
  if(!rm||!stage)return;
  const k=S.place,tok=++S.tok;S.last=Date.now();
  pfT=Math.max(.07,Math.min(nA()-.07,pfT));
  const d0=pfT-S.pf[k];if(Math.abs(d0)>.01)stage.classList.toggle("pm-flip",d0<0);
  if(reduced()){S.pf[k]=pfT;S.cam[k]=camFor(pfT);place();if(cb)cb();return}
  stage.classList.add("pm-walk");let t0=null;
  const step=ts=>{
    if(tok!==S.tok||!rm||!rm.isConnected){if(stage)stage.classList.remove("pm-walk");return}
    if(t0===null)t0=ts;const dt=Math.min(.05,(ts-t0)/1000);t0=ts;
    const d=pfT-S.pf[k],mv=Math.sign(d)*Math.min(Math.abs(d),.6*dt);S.pf[k]+=mv;
    S.cam[k]+=(camFor(S.pf[k])-S.cam[k])*Math.min(1,dt*7);place();
    if(Math.abs(pfT-S.pf[k])<.004){
      S.pf[k]=pfT;stage.classList.remove("pm-walk");
      const settle=()=>{if(tok!==S.tok||!rm.isConnected)return;const ct=camFor(S.pf[k]);if(Math.abs(ct-S.cam[k])>.6){S.cam[k]+=(ct-S.cam[k])*.25;place();requestAnimationFrame(settle)}else{S.cam[k]=ct;place()}};
      settle();if(cb)cb();return;
    }
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
function step(dir){const i=area()+dir;if(i<0||i>=nA())return;walkTo(i+.5)}

/* ---------- what things do ---------- */
function dockAct(a){
  const back=$("#ph-dock .ph-back");if(back)back.click();
  if($("#ph-dock .ph-stop")){say("Let's finish playing first. Tap Stop playing.");return}
  const b=$('#ph-dock [data-act="'+a+'"]');if(b&&!b.disabled)b.click();
}
function openMenu(tab){
  const m=$("#ph-menu");if(!m)return;m.click();
  const t=$('#overlay [data-tab="'+tab+'"]');if(t)t.click();
  kidCloset();
}
function switchPlace(to){
  const f=$(".pm-fade",rm);if(f)f.classList.add("on");
  setTimeout(()=>{
    if(!rm||!rm.isConnected)return;
    S.place=to;rm.classList.toggle("pm-outside",to==="out");
    S.pf[to]=to==="out"?.36:2.6;S.cam[to]=camFor(S.pf[to]);
    stage.classList.toggle("pm-flip",to==="in");place();say(V(to,rnd(LINES[to])));tone(660);
    setTimeout(()=>{const f2=$(".pm-fade",rm);if(f2)f2.classList.remove("on")},120);
  },reduced()?0:420);
}
function act(p){
  const a=p.act;
  try{if(SH()&&SH().act&&SH().act(a,{say,fx,hop,tone,rm,p}))return}catch(e){}
  try{if(window.GTRoomAct&&window.GTRoomAct(a,{say,fx,hop,tone,rm,p}))return}catch(e){}
  if(a==="closet"){const c=$(".pm-closet",rm);if(c)c.classList.add("open");setTimeout(()=>{openMenu("closet");if(c)setTimeout(()=>c.classList.remove("open"),400)},reduced()?0:380);return}
  if(a==="store")return openMenu("store");
  if(a==="out"||a==="in")return switchPlace(a);
  if(a==="feed"||a==="play"||a==="wash"||a==="nap")return dockAct(a);
  if(LINES[a]){say(V(a,rnd(LINES[a])));fx(FX[a]||["✨"]);hop();tone(520+Math.random()*180)}
}
function onProp(btn){
  const i=+btn.dataset.i,p=(DA||AREAS)[S.place][i].props[+btn.dataset.j];if(!p)return;
  const tx=i+p.x,side=S.pf[S.place]<=tx?-1:1;walkTo(tx+side*(/door/.test(p.cls||"")?.2:.11),()=>act(p));
}

/* ---------- building ---------- */
function propHTML(p,i,j){
  const pos=p.top!=null?"top:"+p.top+"%":"bottom:"+p.b+"%";
  return `<button type="button" class="pm-prop ${p.cls||""}" data-i="${i}" data-j="${j}" style="left:${p.x*100}%;${pos}" aria-label="${p.l}"><span class="pm-pe">${p.html||p.e}</span><span class="pm-pl">${p.l}</span></button>`;
}
function worldHTML(list,w,f){
  return list.map((d,i)=>`<div class="pm-panel pm-${d.k}" data-k="${d.k}">${d.svg?`<span class="pm-bg" aria-hidden="true"><svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" focusable="false">${d.svg(w,f)}</svg></span>`:""}${d.props.map((p,j)=>propHTML(p,i,j)).join("")}</div>`).join("");
}
function enhance(){
  const r=$("#ph-room");if(!r||r.querySelector(".pm-world"))return;
  const st=$(".ph-stage",r);if(!st)return;
  if(ro)ro.disconnect();
  rm=r;stage=st;
  const h=(G()&&G().P&&G().P().home)||{},w=WALLC[h.wall]||"#bfe6ff",f=FLOORC[h.floor]||"#c8956a";
  const mk=(cls,list)=>{const d=document.createElement("div");d.className="pm-world "+cls;d.innerHTML=worldHTML(list,w,f);return d};
  DA={in:deco("in",AREAS.in),out:deco("out",AREAS.out)};
  const inW=mk("in",DA.in),outW=mk("out",DA.out);
  const home=$(".pm-home",inW),props=$(".pm-prop",home);
  $$(":scope > .ph-bgwrap,:scope > .ph-top,:scope > .ph-left,:scope > .ph-right,:scope > .ph-juke",r).forEach(n=>home.insertBefore(n,props));
  r.prepend(inW,outW);
  [[inW,NIN],[outW,NOUT]].forEach(([wd,n])=>{wd.style.width=n*100+"%";$$(":scope > .pm-panel",wd).forEach(p=>{p.style.flex="0 0 "+100/n+"%";p.style.width=100/n+"%";p.style.minWidth="0"})});
  const ui=document.createElement("div");
  ui.innerHTML='<button type="button" class="pm-arrow l" hidden><span class="pm-ae"></span><span aria-hidden="true">◀</span></button><button type="button" class="pm-arrow r" hidden><span class="pm-ae"></span><span aria-hidden="true">▶</span></button><button type="button" class="pm-shop" aria-label="Open the store">🛍️ Shop</button><div class="pm-area" aria-live="polite"></div><div class="pm-fade"></div>';
  while(ui.firstChild)r.appendChild(ui.firstChild);
  const shop=$(".pm-shop",r);if(shop)shop.onclick=()=>openMenu("store");
  r.classList.add("pm-on");r.classList.toggle("pm-outside",S.place==="out");stage.classList.add("pm-on");
  try{if(SH()&&SH().built)SH().built(r)}catch(e){}
  r.addEventListener("click",ev=>{
    const p=ev.target.closest(".pm-prop");if(p){S.last=Date.now();onProp(p);return}
    const a=ev.target.closest(".pm-arrow");if(a){S.last=Date.now();step(a.classList.contains("l")?-1:1);return}
    if(ev.target.closest("button,.ph-fx,.ph-toy"))return;
    const rect=r.getBoundingClientRect(),x=ev.clientX-rect.left+S.cam[S.place];
    S.last=Date.now();walkTo(x/W());
  });
  r.addEventListener("pointerdown",ev=>{if(ev.target.closest("button"))return;swipe={x:ev.clientX,y:ev.clientY}});
  r.addEventListener("pointerup",ev=>{
    if(!swipe)return;const dx=ev.clientX-swipe.x,dy=ev.clientY-swipe.y;swipe=null;
    if(Math.abs(dx)>55&&Math.abs(dy)<45){S.last=Date.now();step(dx<0?1:-1);ev.stopPropagation()}
  },true);
  ro=new ResizeObserver(()=>{S.cam.in=S.cam.in==null?null:Math.min(S.cam.in,(NIN-1)*W());S.cam.out=S.cam.out==null?null:Math.min(S.cam.out,(NOUT-1)*W());place()});
  ro.observe(r);
  place();
}
function wander(){
  if(!rm||!rm.isConnected||!stage||reduced()||document.hidden)return;
  if($("#overlay .modal,#overlay .ph-modal")||stage.classList.contains("pm-walk")||$("#ph-dock .ph-stop"))return;
  if(Date.now()-S.last<9000)return;
  const k=S.place,i=area(),t=Math.max(i+.2,Math.min(i+.8,S.pf[k]+(Math.random()<.5?-1:1)*(.15+Math.random()*.2)));
  walkTo(t);
}

/* ---------- kid-friendly closet ---------- */
const EMO=/^(\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic}|\p{Emoji_Modifier})*)\s*(.*)$/u;
function kidCloset(){
  const m=$("#overlay .ph-modal");if(!m)return;
  const on=$('[data-tab="closet"].on',m);m.classList.toggle("pm-kid",!!on);
  if(!on)return;
  const body=$("#ph-mbody",m);
  if(body&&!$(".pm-hint",body))body.insertAdjacentHTML("afterbegin",'<p class="pm-hint">Tap something to put it on your pet. Tap it again to take it off!</p>');
  $$("[data-use]",m).forEach(b=>{
    if(b.dataset.pm)return;b.dataset.pm="1";
    const t=b.textContent.trim(),mt=EMO.exec(t);
    b.innerHTML='<span class="pm-e" aria-hidden="true">'+(mt?mt[1]:"🚫")+'</span><span class="pm-n">'+(mt?mt[2]:t).replace(/[&<>]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;"}[c]))+"</span>";
    b.setAttribute("aria-label",mt?mt[2]||t:t);
  });
}

function start(){
  const v=document.getElementById("view");if(!v)return;
  new MutationObserver(()=>{if($("#ph-room")&&!$("#ph-room .pm-world"))enhance()}).observe(v,{childList:true,subtree:true});
  const ov=document.getElementById("overlay");if(ov)new MutationObserver(kidCloset).observe(ov,{childList:true,subtree:true});
  document.addEventListener("keydown",e=>{
    if(!rm||!rm.isConnected||$("#overlay .modal,#overlay .ph-modal")||/INPUT|TEXTAREA|SELECT/.test((e.target||{}).tagName||""))return;
    if(e.key==="ArrowLeft"){step(-1)}else if(e.key==="ArrowRight"){step(1)}
  });
  setInterval(wander,3000);
  enhance();
}
window.GTRooms={walkTo,step,state:S,act,switchPlace,enhance};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
