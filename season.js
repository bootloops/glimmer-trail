/* Glimmer Trail: Seasons and looks. A celebration calendar, a countdown pill, themes, and falling snow or sparkles.
   - Works out which celebrations are near from today's date (local time). Test any day with ?date=2026-12-25 (add ?date=off to clear).
   - Themes are colour sets (Classic, Winter Holidays, Ocean, Forest, Candy, Spooky, Festival of Lights, High contrast).
     "Auto" uses the look of the current celebration and Classic the rest of the year.
   - A small pill in the top bar counts the days to the next celebration. Tap it to pick a look, turn snow off, or hide celebrations.
   Nothing leaves the device. Settings are saved with the other settings: theme, snow, cel. Loaded after grownups.js. */
(function(){
"use strict";
const A=()=>window.GT_API;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const DAY=864e5;
const day0=d=>new Date(d.getFullYear(),d.getMonth(),d.getDate());
const addDays=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);
const diff=(a,b)=>Math.round((day0(a)-day0(b))/DAY);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

/* ---------- today (with a test override) ---------- */
function today(){
  let o=null;
  try{
    const m=/[?&]date=([^&#]*)/.exec(location.search);
    if(m){if(m[1]==="off")sessionStorage.removeItem("gt.date");else sessionStorage.setItem("gt.date",m[1])}
    o=sessionStorage.getItem("gt.date");
  }catch(e){}
  const r=o&&/^(\d{4})-(\d{2})-(\d{2})$/.exec(o);
  if(r){const d=new Date(+r[1],+r[2]-1,+r[3]);if(!isNaN(d))return d}
  return day0(new Date());
}
const testing=()=>{try{return !!sessionStorage.getItem("gt.date")&&/^\d{4}-\d{2}-\d{2}$/.test(sessionStorage.getItem("gt.date"))}catch(e){return false}};

/* ---------- celebrations ----------
   day(y) gives the main day (or the first day) for a year, or null if we do not have that year yet.
   lead = days of build-up before the day, len = days it lasts, tail = days of afterglow.
   Dates that move each year (Hanukkah, Diwali) come from small tables: add the next years here. */
const TABLE={
  hanukkah:{2026:[11,4],2027:[11,24],2028:[11,12]},
  diwali:{2027:[9,29]}
};
const fromTable=id=>y=>{const t=TABLE[id][y];return t?new Date(y,t[0],t[1]):null};
const CEL=[
 {id:"christmas",name:"Christmas",emoji:"🎄",greet:"Merry Christmas!",theme:"winter",fx:"snow",day:y=>new Date(y,11,25),lead:24,len:1,tail:3},
 {id:"hanukkah",name:"Hanukkah",emoji:"🕎",greet:"Happy Hanukkah!",theme:"winter",fx:"snow",day:fromTable("hanukkah"),lead:7,len:8,tail:1},
 {id:"kwanzaa",name:"Kwanzaa",emoji:"🕯️",greet:"Happy Kwanzaa!",theme:"winter",fx:"snow",day:y=>new Date(y,11,26),lead:0,len:7,tail:0},
 {id:"newyear",name:"New Year",emoji:"🎆",greet:"Happy New Year!",theme:"winter",fx:"snow",day:y=>new Date(y,0,1),lead:7,len:1,tail:6},
 {id:"diwali",name:"Diwali",emoji:"🪔",greet:"Happy Diwali!",theme:"lights",fx:"lights",day:fromTable("diwali"),lead:7,len:5,tail:1},
 {id:"halloween",name:"Halloween",emoji:"🎃",greet:"Happy Halloween!",theme:"spooky",fx:"spooky",day:y=>new Date(y,9,31),lead:14,len:1,tail:1},
 {id:"valentines",name:"Valentine's Day",emoji:"💗",greet:"Happy Valentine's Day!",theme:"candy",fx:"hearts",day:y=>new Date(y,1,14),lead:7,len:1,tail:1}
];
const FX={snow:["\u2022","\u2744\uFE0E","\u2022","\u2745\uFE0E","\u2746\uFE0E","\u2728"],hearts:["💗","💕","✨"],spooky:["🎃","🦇","👻"],lights:["✨","🪔","🎇"]};
const THEMES=[
 {id:"classic",name:"Classic",emoji:"🌈"},
 {id:"winter",name:"Winter Holidays",emoji:"❄️"},
 {id:"ocean",name:"Ocean",emoji:"🌊"},
 {id:"forest",name:"Forest",emoji:"🌲"},
 {id:"candy",name:"Candy",emoji:"💗"},
 {id:"spooky",name:"Spooky",emoji:"🎃"},
 {id:"lights",name:"Festival of Lights",emoji:"🪔"},
 {id:"contrast",name:"High contrast",emoji:"◐"}
];

/* ---------- settings ---------- */
const st=()=>{try{return A().S().settings}catch(e){return {}}};
const getTheme=()=>st().theme||"auto";
const snowOn=()=>st().snow!==false;
const celOn=id=>!(st().cel&&st().cel[id]===false);
const put=(k,v)=>{try{const s=st();s[k]=v;A().save()}catch(e){}};

/* ---------- what is going on today ---------- */
function instances(t){
  const out=[];
  for(const y of [t.getFullYear()-1,t.getFullYear(),t.getFullYear()+1])for(const c of CEL){
    const d=c.day(y);if(!d)continue;
    out.push({c,day:d,start:addDays(d,-c.lead),end:addDays(d,c.len-1+c.tail)});
  }
  return out;
}
function info(){
  const t=today(),list=instances(t).filter(i=>celOn(i.c.id)&&diff(t,i.start)>=0&&diff(i.end,t)>=0);
  list.forEach(i=>{i.daysTo=diff(i.day,t);i.on=i.daysTo<=0&&diff(i.day,t)>-i.c.len;i.dayNo=i.on?1-i.daysTo:0;i.since=i.daysTo<=-i.c.len?-i.daysTo-i.c.len+1:0});
  list.sort((a,b)=>a.day-b.day);
  const upcoming=list.filter(i=>i.daysTo>=0).sort((a,b)=>a.daysTo-b.daysTo||a.day-b.day);
  const now=list.filter(i=>i.on);
  const main=now[0]||upcoming[0]||list[0]||null;
  return {today:t,list,next:upcoming[0]||null,on:now,main};
}
function season(){
  const m=today().getMonth(),south=!!st().south;
  let s=m===11||m<2?"winter":m<5?"spring":m<8?"summer":"autumn";
  if(south)s={winter:"summer",summer:"winter",spring:"autumn",autumn:"spring"}[s];
  return s;
}
function xmas(){
  const t=today(),y=t.getMonth()===11||t.getMonth()===0?(t.getMonth()===0?t.getFullYear()-1:t.getFullYear()):t.getFullYear();
  const d=new Date(y,11,25),n=diff(d,t);
  return {year:y,daysTo:n,phase:n>0?"countdown":n===0?"day":diff(t,new Date(y,11,28))<0?"after":"newyear",daysSince:n<0?-n:0};
}
const themeNow=()=>{const g=getTheme();if(g!=="auto")return g;const i=info().main;return i?i.c.theme:"classic"};
const fxNow=()=>{if(!snowOn())return null;const i=info().main;return i?FX[i.c.fx]:null};

/* ---------- apply the look ---------- */
function applyTheme(){
  const t=themeNow(),h=document.documentElement;
  if(t==="classic")h.removeAttribute("data-theme");else h.setAttribute("data-theme",t);
}
let fallKey="";
function applyFall(){
  const chars=fxNow(),key=chars?chars.join(""):"";
  if(key===fallKey&&(!chars||$("#sn-fall")))return;
  fallKey=key;
  let el=$("#sn-fall");if(el)el.remove();
  if(!chars)return;
  el=document.createElement("div");el.id="sn-fall";el.setAttribute("aria-hidden","true");
  const n=window.innerWidth<600?16:28;let h="";
  for(let i=0;i<n;i++){
    const ch=chars[i%chars.length],dot=ch==="\u2022",dur=9+Math.random()*9,sz=(dot?8:14)+Math.random()*(dot?10:16),sh=i%4===1;
    h+=`<i style="left:${(Math.random()*100).toFixed(1)}%;font-size:${sz.toFixed(0)}px;animation-duration:${dur.toFixed(1)}s;animation-delay:-${(Math.random()*dur).toFixed(1)}s;--dx:${Math.round((Math.random()-.5)*90)}px;opacity:${(.6+Math.random()*.4).toFixed(2)}"><b${sh?` class="sh" style="animation-delay:-${(Math.random()*2).toFixed(1)}s"`:""}>${ch}</b></i>`;
  }
  el.innerHTML=h;document.body.appendChild(el);
}

/* ---------- the pill in the top bar ---------- */
function pillInfo(){
  const i=info().next;
  if(!i)return {txt:"🎨",label:"Looks and celebrations"};
  const n=i.daysTo;
  if(n===0)return {txt:i.c.emoji+" Today!",label:i.c.greet};
  return {txt:i.c.emoji+" "+n,label:n+" day"+(n===1?"":"s")+" until "+i.c.name};
}
function paintPill(){
  const pills=$("#top .pills");if(!pills)return;
  let b=$("#sn-pill");const p=pillInfo();
  if(!b){b=document.createElement("button");b.type="button";b.id="sn-pill";b.className="pill sn-pill";b.onclick=openSeasons;pills.prepend(b)}
  else if(b.parentNode!==pills)pills.prepend(b);
  b.textContent=(testing()?"🧪 ":"")+p.txt;b.setAttribute("aria-label",p.label+". Tap for looks and celebrations.");b.title=p.label;
}

/* ---------- the looks and celebrations window ---------- */
function lines(){
  const I=info();if(!I.list.length)return ["No celebrations right now. Pick a look below!"];
  return I.list.map(i=>{
    if(i.daysTo>0)return `${i.c.emoji} ${i.c.name}: ${i.daysTo} day${i.daysTo===1?"":"s"} to go!`;
    if(i.on)return i.c.len>1?`${i.c.emoji} ${i.c.greet} Day ${i.dayNo} of ${i.c.len}`:`${i.c.emoji} ${i.c.greet}`;
    return `${i.c.emoji} ${i.c.name} was ${i.since} day${i.since===1?"":"s"} ago.`;
  });
}
function closeSeasons(){const o=$("#overlay");if(o){o.innerHTML="";o.onclick=null}}
function openSeasons(){
  const o=$("#overlay");if(!o)return;
  const g=getTheme();
  o.innerHTML=`<div class="modal sn-modal" role="dialog" aria-modal="true" aria-label="Looks and celebrations"><div class="em">${pillInfo().txt.split(" ")[0]}</div><h2>Looks &amp; celebrations</h2>
  ${testing()?`<p class="muted">Test date: ${esc(today().toDateString())}</p>`:""}
  <div class="sn-lines">${lines().map(l=>`<p>${esc(l)}</p>`).join("")}</div>
  <h3>Pick a look</h3>
  <div class="chips sn-chips" id="sn-themes"><button type="button" class="chip ${g==="auto"?"on":""}" data-th="auto">✨ Auto (follows the season)</button>${THEMES.map(t=>`<button type="button" class="chip ${g===t.id?"on":""}" data-th="${t.id}">${t.emoji} ${esc(t.name)}</button>`).join("")}</div>
  <div class="switch"><span>Falling snow and sparkles</span><button type="button" id="sn-snow" class="${snowOn()?"on":""}">${snowOn()?"On":"Off"}</button></div>
  <div class="switch"><span>I live in the southern hemisphere</span><button type="button" id="sn-south" class="${st().south?"on":""}">${st().south?"Yes":"No"}</button></div>
  <h3>Celebrations to show</h3>
  <div class="chips sn-chips" id="sn-cels">${CEL.map(c=>`<button type="button" class="chip ${celOn(c.id)?"on":""}" data-c="${c.id}">${c.emoji} ${esc(c.name)}</button>`).join("")}</div>
  <button type="button" class="big" id="sn-done">Done</button></div>`;
  o.onclick=e=>{if(e.target===o)closeSeasons()};
  $$("#sn-themes .chip").forEach(b=>b.onclick=()=>{put("theme",b.dataset.th);applyTheme();$$("#sn-themes .chip").forEach(x=>x.classList.toggle("on",x===b))});
  $("#sn-snow").onclick=e=>{const v=!snowOn();put("snow",v);e.target.classList.toggle("on",v);e.target.textContent=v?"On":"Off";applyFall()};
  $$("#sn-cels .chip").forEach(b=>b.onclick=()=>{const s=st();s.cel=s.cel||{};s.cel[b.dataset.c]=!celOn(b.dataset.c);try{A().save()}catch(e){}b.classList.toggle("on",celOn(b.dataset.c));refresh();$$(".sn-lines").forEach(l=>l.innerHTML=lines().map(x=>`<p>${esc(x)}</p>`).join(""))});
  $("#sn-south").onclick=e=>{const v=!st().south;put("south",v);e.target.classList.toggle("on",v);e.target.textContent=v?"Yes":"No";refresh()};
  $("#sn-done").onclick=closeSeasons;
}

/* ---------- keep everything fresh ---------- */
function refresh(){applyTheme();applyFall();paintPill()}
function start(){
  const top=$("#top");
  if(top)new MutationObserver(paintPill).observe(top,{childList:true});
  refresh();
  setInterval(refresh,5*60*1000);
  document.addEventListener("visibilitychange",()=>{if(!document.hidden)refresh()});
  window.addEventListener("resize",()=>{fallKey="";applyFall()});
}
window.GTSeason={season,today,info,xmas,celebrations:CEL,themes:THEMES,theme:themeNow,refresh,open:openSeasons,setDate:s=>{try{if(s)sessionStorage.setItem("gt.date",s);else sessionStorage.removeItem("gt.date")}catch(e){}refresh()}};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
