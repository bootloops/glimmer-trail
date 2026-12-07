/* Glimmer Trail: Seasonal Pet House. Dresses the Pet House for the season and the celebration of the day.
   - Winter (Dec to Feb, or the matching months in the south): snowy ground outside, a snowman, snowflakes to catch, a frozen pond.
   - Christmas (Dec 1 to Dec 28): a lit tree with a countdown label, string lights. On Christmas Day three presents appear under the tree.
     Tap one to open it and get a prize (a dress-up item, stars or a decoration). Any unopened presents are put in the closet on Dec 28.
   - Hanukkah: a menorah that knows which night it is. Kwanzaa: a kinara that knows the day's principle.
   - New Year (Dec 28 to Jan 7): fireworks and a party, and a "1% better" thought.
   Presents are kept in this profile's saved data (d.seasonal). It uses GTSeason for the date (try ?date=2026-12-25).
   pethouse.js calls areas(), built() and act() here. If anything fails the Pet House works as before. Loaded after season.js. */
(function(){
"use strict";
const A=()=>window.GT_API,G=()=>window.GTPet,S=()=>window.GTSeason;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const rnd=a=>a[Math.floor(Math.random()*a.length)];
const nm=()=>{try{return A().prof().name}catch(e){return "friend"}};

/* ---------- prizes (not for sale; they are only found in presents) ---------- */
const PRIZES=[
 {id:"w_santa",cat:"wear",slot:"head",e:"🎅",n:"Santa hat"},
 {id:"w_snowcrown",cat:"wear",slot:"head",e:"❄️",n:"Snowflake crown"},
 {id:"w_antlers",cat:"wear",slot:"head",e:"🦌",n:"Reindeer antlers"},
 {id:"w_scarf",cat:"wear",slot:"face",e:"🧣",n:"Cozy scarf"},
 {id:"d_snowman",cat:"home",slot:"left",e:"⛄",n:"Snowman"},
 {id:"d_stocking",cat:"home",slot:"right",e:"🧦",n:"Stocking"},
 {id:"d_bell",cat:"home",slot:"top",e:"🔔",n:"Jingle bell"}
].map(p=>Object.assign({p:0,prize:true},p));
const GEAR=[
 {id:"w_polar",cat:"wear",slot:"head",e:"🐻‍❄️",n:"Polar bear hat",p:12},
 {id:"w_icecrown",cat:"wear",slot:"head",e:"🧊",n:"Ice crown",p:15},
 {id:"w_goggles",cat:"wear",slot:"face",e:"🥽",n:"Snow goggles",p:10},
 {id:"d_sled",cat:"home",slot:"left",e:"🛷",n:"Sled",p:10},
 {id:"d_skates",cat:"home",slot:"left",e:"⛸️",n:"Ice skates",p:12},
 {id:"d_cocoa",cat:"home",slot:"right",e:"☕",n:"Hot cocoa",p:8},
 {id:"d_fire",cat:"home",slot:"right",e:"🔥",n:"Cozy fire",p:14},
 {id:"d_snowcloud",cat:"home",slot:"top",e:"🌨️",n:"Snow cloud",p:12}
];
const gearOpen=()=>{try{return S().season()==="winter"||S().info().list.some(i=>["christmas","hanukkah","kwanzaa","newyear"].includes(i.c.id))}catch(e){return false}};
/* Winter gear is for sale in the Store while it is winter (or a winter celebration is on). Owned gear stays in the Closet all year. */
function register(){
  try{
    const g=G();if(!g||!g.ITEMS)return;
    PRIZES.forEach(p=>{if(!g.BY[p.id]){g.ITEMS.push(p);g.BY[p.id]=p}});
    const open=gearOpen();
    GEAR.forEach(p=>{if(!g.BY[p.id]){g.ITEMS.push(p);g.BY[p.id]=p}g.BY[p.id].prize=!open});
  }catch(e){}
}
const WEAR=["w_santa","w_scarf","w_snowcrown","w_antlers"],HOME=["d_snowman","d_stocking","d_bell"];

/* ---------- what is on today ---------- */
const info=()=>{try{return S().info()}catch(e){return {list:[]}}};
const has=id=>info().list.find(i=>i.c.id===id);
const xm=()=>{try{return S().xmas()}catch(e){return {phase:"countdown",daysTo:99,year:new Date().getFullYear()}}};
const winterOut=()=>{try{return S().season()==="winter"}catch(e){return false}};
const state=y=>{const d=A().D();d.seasonal=d.seasonal||{};return d.seasonal["xmas"+y]||null};
function ensure(y){const d=A().D();d.seasonal=d.seasonal||{};if(!d.seasonal["xmas"+y]){d.seasonal["xmas"+y]={y,opened:{}};try{A().save()}catch(e){}}return d.seasonal["xmas"+y]}

/* ---------- gifts ---------- */
function pickUnowned(list,y,p){const n=list.length;for(let k=0;k<n;k++){const id=list[(k+y)%n];if(!p.owned[id])return id}return null}
function giftFor(i,y){
  let p={owned:{}};try{p=G().P()}catch(e){}
  if(i===0){const id=pickUnowned(WEAR,y,p);if(id)return {kind:"item",id}}
  if(i===2){const id=pickUnowned(HOME,y,p);if(id)return {kind:"item",id}}
  return {kind:"stars",n:i===1?5:3};
}
function give(g){
  const a=A();
  if(g.kind==="item"){const p=G().P(),it=G().BY[g.id];p.owned[g.id]=1;a.save();return {txt:`${it.e} ${it.n}`,msg:`${it.e} You got the ${it.n}! Find it in the Closet.`}}
  const d=a.D();d.stars=(d.stars||0)+g.n;a.save();try{a.chrome()}catch(e){}
  return {txt:`⭐ ${g.n} stars`,msg:`⭐ ${g.n} bonus stars!`};
}
function claimAll(){
  try{
    register();
    const d=A().D(),t=S().today(),got=[];
    Object.keys(d.seasonal||{}).forEach(k=>{
      const s=d.seasonal[k];if(!/^xmas/.test(k)||!s||s.claimed)return;
      const over=t>=new Date(s.y,11,28);
      if(!over)return;
      [0,1,2].forEach(i=>{if(!s.opened[i]){s.opened[i]=1;got.push(give(giftFor(i,s.y)).txt)}});
      s.claimed=1;
    });
    if(got.length){A().save();try{A().toast("Your Christmas presents were put in your pet's closet: "+got.join(", "))}catch(e){}}
  }catch(e){}
}

/* ---------- the places ---------- */
const clone=list=>list.map(d=>Object.assign({},d,{props:d.props.slice()}));
const swap=(d,act,np)=>{const i=d.props.findIndex(p=>p.act===act);if(i>=0)d.props[i]=np};
function areas(k,list){
  try{
    register();
    const out=clone(list);
    if(k==="out"){
      if(winterOut()){
        swap(out[0],"flowers",{e:"⛄",l:"Snowman",x:.46,b:18,act:"snowman"});
        swap(out[1],"fly",{e:"❄️",l:"Catch snow",x:.82,top:24,act:"snowcatch",cls:"float"});
        swap(out[2],"frog",{e:"🧊",l:"Ice",x:.66,b:20,act:"ice"});
      }
      return out;
    }
    const home=out[1];if(!home)return out;
    claimAll();
    const X=xm(),xmas=has("christmas");
    if(xmas){
      const st=ensure(X.year),open=X.phase==="day"||X.phase==="after";
      const n=X.daysTo,label=open?"Merry Christmas":(n>0?n+" sleep"+(n===1?"":"s"):"Christmas");
      const left=open&&[0,1,2].some(i=>!st.opened[i]);
      home.props.push({e:"🎄",l:label,x:.62,b:14,act:"tree",cls:"big"+(left?" hot":"")});
      if(open)[0,1,2].forEach(i=>{if(!st.opened[i])home.props.push({e:"🎁",l:"Present "+(i+1),x:[.53,.62,.71][i],b:[9,8,9][i],act:"present"+i,cls:"nolabel hot"})});
    }
    const hk=has("hanukkah");if(hk&&hk.on)home.props.push({e:"🕎",l:"Menorah",x:.88,top:30,act:"menorah",cls:"float"});
    const kw=has("kwanzaa");if(kw&&kw.on)home.props.push({e:"🕯️",l:"Kinara",x:.14,top:30,act:"kinara",cls:"float"});
    const ny=has("newyear");if(ny&&X.phase==="newyear"){
      home.props.push({e:"🎆",l:"Fireworks",x:.62,top:10,act:"fireworks",cls:"float"});
      home.props.push({e:"🎊",l:"Party",x:.5,b:14,act:"party"});
    }
    return out;
  }catch(e){return list}
}
function built(room){
  try{
    const list=info().list.filter(i=>["christmas","hanukkah","kwanzaa","newyear"].includes(i.c.id));
    room.classList.toggle("sn-snowy",winterOut());
    $$(".sn-garland",room).forEach(n=>n.remove());
    if(!list.length)return;
    const ny=has("newyear")&&xm().phase==="newyear";
    const cols=ny?["#ffd54a","#f9a8d4","#a78bfa","#5eead4","#fff"]:["#ef4444","#ffd54a","#4ade80","#60a5fa","#f9a8d4"];
    const g=`<div class="sn-garland" aria-hidden="true">${Array.from({length:16},(_,i)=>`<i style="--bc:${cols[i%cols.length]};--n:${i}"></i>`).join("")}</div>`;
    $$(".pm-world.in .pm-panel",room).forEach(p=>p.insertAdjacentHTML("afterbegin",g));
  }catch(e){}
}

/* ---------- what things do ---------- */
const KW=["Umoja (unity)","Kujichagulia (deciding for yourself)","Ujima (working together)","Ujamaa (sharing what we have)","Nia (purpose)","Kuumba (creativity)","Imani (faith)"];
function openPresent(i,c){
  const X=xm(),st=ensure(X.year);if(st.opened[i])return;
  register();
  const g=giftFor(i,X.year),r=give(g);st.opened[i]=1;
  if([0,1,2].every(k=>st.opened[k]))st.claimed=1;
  try{A().save()}catch(e){}
  const el=$('.pm-prop[aria-label="Present '+(i+1)+'"]',c.rm);if(el)el.remove();
  c.say(`Wow, a present! ${r.msg}`);c.fx(["🎁","✨","🎉","⭐"]);c.hop();
  try{A().confetti()}catch(e){}try{A().toast("You opened a present: "+r.txt)}catch(e){}
  if(st.claimed)setTimeout(()=>c.say(`That's all the presents, ${nm()}! Merry Christmas! 🎄`),2600);
}
function act(a,c){
  const X=xm();
  if(a==="tree"){
    if(X.phase==="countdown"){const n=X.daysTo;c.say(`Only ${n} more sleep${n===1?"":"s"} until Christmas, ${nm()}! 🎄`)}
    else{const st=ensure(X.year),left=[0,1,2].filter(i=>!st.opened[i]).length;c.say(left?`Merry Christmas! There ${left===1?"is 1 present":"are "+left+" presents"} waiting. Tap to open!`:"Merry Christmas! The tree looks so pretty. ✨")}
    c.fx(["🎄","✨","⭐"]);c.hop();c.tone(660);return true;
  }
  const m=/^present(\d)$/.exec(a);if(m){openPresent(+m[1],c);return true}
  if(a==="menorah"){const h=has("hanukkah");c.say(`Night ${h?h.dayNo:1} of Hanukkah! We light one more candle each night. 🕎`);c.fx(["🕯️","✨","🕎"]);c.hop();return true}
  if(a==="kinara"){const k=has("kwanzaa"),n=k?Math.max(1,Math.min(7,k.dayNo)):1;c.say(`Day ${n} of Kwanzaa: ${KW[n-1]}. 🕯️`);c.fx(["🕯️","✨"]);c.hop();return true}
  if(a==="fireworks"){c.say("Boom, sparkle! Happy New Year! Let's get 1% better each day. 🎆");c.fx(["🎆","✨","🎇","⭐"]);c.hop();return true}
  if(a==="party"){c.say("It's a New Year party! 🎉 What is one small thing you'd like to get better at?");c.fx(["🎊","🎉","✨"]);c.hop();return true}
  const line=(k,d)=>{try{return window.GTVoice?window.GTVoice.line(k,{},d):d}catch(e){return d}};
  if(a==="snowman"){c.say(rnd(["Let's build a snowman! Roll a big snowball, then a medium one, then a small one. ⛄","A snowman needs a carrot nose and two button eyes!","Snowmen melt when it gets warm, so say hello while he's here!","Want to build one? Open Play, then Snow Day! ⛄"]));c.fx(["⛄","❄️","✨"]);c.hop();return true}
  if(a==="snowcatch"){c.say(rnd(["I caught a snowflake on my nose! Every snowflake has six sides. ❄️","Snowflakes are tiny ice crystals. Look at them fall!","Catch one! They melt very fast."]));c.fx(["❄️","❄️","✨"]);c.hop();return true}
  if(a==="ice"){c.say("The pond is frozen! Brrr. Never walk on ice without a grown-up. 🧊");c.fx(["🧊","❄️"]);c.hop();return true}
  return false;
}
window.GTSeasonHouse={areas,built,act,claimAll,register};
register();
setTimeout(claimAll,1500);
})();
