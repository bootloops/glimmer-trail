/* Glimmer Trail: Clocks. Shared drawing and wording for analog and digital time (used by the Kitchen recipes now, and by Time Match next).
   - GTClock.svg(h, m, opts)  an analog clock face as SVG text. The hour hand is short, thick and red; the minute hand is long, thin and blue.
   - GTClock.digital(h, m)    "3:05" style text (12-hour). GTClock.words(h, m) "five past three", "half past three", "quarter to four".
   - GTClock.rnd(level)       a random time for a level: 1 o'clock, 2 half past, 3 quarters, 4 five minutes, 5 any minute.
   Drawn here, nothing to download. Nothing is saved. */
(function(){
"use strict";
const N=["twelve","one","two","three","four","five","six","seven","eight","nine","ten","eleven"];
const M={1:"one",2:"two",3:"three",4:"four",5:"five",6:"six",7:"seven",8:"eight",9:"nine",10:"ten",11:"eleven",12:"twelve",13:"thirteen",14:"fourteen",15:"quarter",16:"sixteen",17:"seventeen",18:"eighteen",19:"nineteen",20:"twenty",25:"twenty-five",30:"half"};
const h12=h=>((h%12)+12)%12||12;
const pad=n=>String(n).padStart(2,"0");
function minWord(m){if(M[m])return M[m];if(m<30)return M[20]+"-"+M[m-20];return M[60-m]||String(60-m)}
function words(h,m){
  const H=N[h12(h)%12],Hn=N[h12(h+1)%12];
  if(m===0)return H+" o'clock";
  if(m===15)return "quarter past "+H;
  if(m===30)return "half past "+H;
  if(m===45)return "quarter to "+Hn;
  if(m<30)return (m%5===0?minWord(m):minWord(m)+" minute"+(m===1?"":"s"))+" past "+H;
  const r=60-m;return (r%5===0?minWord(r):minWord(r)+" minute"+(r===1?"":"s"))+" to "+Hn;
}
const digital=(h,m)=>h12(h)+":"+pad(m);
function svg(h,m,o){
  o=o||{};
  const size=o.size||200,hand=o.hands!==false,ha=(h12(h)%12)*30+m*.5,ma=m*6,id=o.id||"";
  let t="";
  for(let i=0;i<60;i++){const a=i*6*Math.PI/180,big=i%5===0,r1=big?84:90,r2=96;t+=`<line x1="${(100+Math.sin(a)*r1).toFixed(1)}" y1="${(100-Math.cos(a)*r1).toFixed(1)}" x2="${(100+Math.sin(a)*r2).toFixed(1)}" y2="${(100-Math.cos(a)*r2).toFixed(1)}" stroke="#3b2f55" stroke-width="${big?3:1.2}" stroke-linecap="round"/>`}
  for(let i=1;i<=12;i++){const a=i*30*Math.PI/180;t+=`<text x="${(100+Math.sin(a)*68).toFixed(1)}" y="${(100-Math.cos(a)*68+7).toFixed(1)}" text-anchor="middle" font-size="20" font-weight="900" fill="#3b2f55" font-family="ui-rounded,system-ui,sans-serif">${i}</text>`}
  const hands=hand?`<g class="gtc-h" transform="rotate(${ha} 100 100)"><line x1="100" y1="106" x2="100" y2="58" stroke="#ef4444" stroke-width="9" stroke-linecap="round"/></g><g class="gtc-m" transform="rotate(${ma} 100 100)"><line x1="100" y1="110" x2="100" y2="26" stroke="#2563eb" stroke-width="5" stroke-linecap="round"/></g><circle cx="100" cy="100" r="7" fill="#3b2f55"/>`:"";
  return `<svg class="gtc" ${id?`id="${id}"`:""} viewBox="0 0 200 200" width="${size}" height="${size}" role="img" aria-label="${o.label===undefined?"Clock showing "+words(h,m):o.label}" xmlns="http://www.w3.org/2000/svg"><circle cx="100" cy="100" r="97" fill="#fffdf6" stroke="#f59e0b" stroke-width="6"/>${t}${hands}</svg>`;
}
const pick=a=>a[Math.floor(Math.random()*a.length)];
function rnd(level){
  const h=1+Math.floor(Math.random()*12);
  if(level<=1)return {h,m:0};
  if(level===2)return {h,m:pick([0,30])};
  if(level===3)return {h,m:pick([0,15,30,45])};
  if(level===4)return {h,m:pick([0,5,10,15,20,25,30,35,40,45,50,55])};
  return {h,m:Math.floor(Math.random()*60)};
}
window.GTClock={svg,digital,words,rnd,h12};
})();
