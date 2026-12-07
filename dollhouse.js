/* Glimmer Trail: Dollhouse. A drawn, animated cutaway of the whole Pet House. Tap a room and the pet hops over and walks there.
   - Open it with the "Rooms" button on the Pet House picture (or window.GTDollhouse.open()).
   - Everything is SVG drawn in this file: no pictures to download, sharp at any size, works offline.
   - Rooms: Playroom, Home and Kitchen inside; Yard, Park and Pond outside. It uses window.GTRooms (pethouse.js) to switch place and walk.
   - Small things in the sky are tappable too (sun or moon, clouds, bird, chimney, rooftop star). They only giggle and sparkle.
   - It follows the clock (night sky after 7 pm and before 6 am) and the season (snow, roof lights and a snowy roof in winter).
   - Keyboard: Tab to a room, Enter or Space to visit, Esc to close. Reduce motion turns the animation off. Nothing new is saved.
   Loaded after pethouse.js. */
(function(){
"use strict";
const A=()=>window.GT_API,R=()=>window.GTRooms;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduced=()=>document.body.classList.contains("reduce")||(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const tone=f=>{try{A().tone(f,.2,.07)}catch(e){}};
const say=t=>{try{if(A().readOn&&A().readOn())A().speak(String(t).replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/gu,""))}catch(e){}};

/* where things are, in a 640 x 600 picture */
const ROOMS=[
  {k:"play",place:"in",i:0,n:"Playroom",e:"🧸",x:76,y:216,w:488,h:118,pet:[400,332]},
  {k:"home",place:"in",i:1,n:"Home",e:"🏠",x:76,y:344,w:240,h:120,pet:[216,462]},
  {k:"kitchen",place:"in",i:2,n:"Kitchen",e:"🍎",x:324,y:344,w:240,h:120,pet:[430,462]},
  {k:"yard",place:"out",i:0,n:"Yard",e:"🌻",x:36,y:492,w:168,h:90,pet:[120,560]},
  {k:"park",place:"out",i:1,n:"Park",e:"🌳",x:236,y:492,w:168,h:90,pet:[320,560]},
  {k:"pond",place:"out",i:2,n:"Pond",e:"🦆",x:436,y:492,w:168,h:90,pet:[520,560]}
];
const POPS={
  sun:{say:"Hello, sunshine! ☀️",moon:"Goodnight, moon! 🌙",fx:["☀️","✨"],f:620,x:548,y:88,r:40},
  cloud1:{say:"Puff! A fluffy cloud. ☁️",fx:["☁️","💨"],f:440,x:112,y:96,r:42},
  cloud2:{say:"Whoosh! The cloud is floating by. ☁️",fx:["☁️","✨"],f:480,x:392,y:60,r:40},
  bird:{say:"Tweet, tweet! 🐦",fx:["🎵","🐦"],f:760,x:0,y:0,r:30},
  chimney:{say:"Puff, puff! Smoke from the chimney. 💨",fx:["💨","💨","✨"],f:360,x:482,y:112,r:34},
  star:{say:"A twinkly star on the roof! ⭐",fx:["⭐","✨","⭐"],f:880,x:320,y:50,r:30}
};
const c=(n,a)=>`<${n} ${a}/>`;
function pill(r){
  const w=Math.round((r.n.length+2)*14.5+26);
  return `<g class="dh-lab" transform="translate(12 10)"><rect width="${w}" height="38" rx="19" fill="#fff" fill-opacity=".94" stroke="#eadfc9" stroke-width="2"/><text x="${w/2}" y="27" text-anchor="middle" class="dh-t">${r.e} ${r.n}</text></g>`;
}
/* ---------- the rooms ---------- */
function playArt(night){
  const flags=["#f472b6","#fbbf24","#34d399","#60a5fa","#a78bfa","#fb923c","#f472b6","#fbbf24"].map((col,i)=>`<path class="dh-flag" style="animation-delay:${-i*.35}s" d="M${40+i*58} 6l22 0-11 30z" fill="${col}"/>`).join("");
  const arcs=[[66,"#ef4444"],[56,"#fb923c"],[46,"#facc15"],[36,"#4ade80"],[26,"#60a5fa"]].map(([r,col],i)=>`<path class="dh-rb" style="animation-delay:${-i*.4}s" d="M${244-r} 118A${r} ${r} 0 0 1 ${244+r} 118" fill="none" stroke="${col}" stroke-width="10"/>`).join("");
  return `<rect width="488" height="118" fill="#ffe3f1"/><rect y="80" width="488" height="38" fill="#fbcfe8"/><path d="M0 80H488" stroke="#fff" stroke-opacity=".6" stroke-width="3"/>
  <path d="M0 6H488" stroke="#fff" stroke-width="3"/>${flags}
  ${arcs}<g class="dh-puff"><ellipse cx="170" cy="114" rx="30" ry="12" fill="#fff"/><ellipse cx="190" cy="108" rx="20" ry="10" fill="#fff"/></g><g class="dh-puff b"><ellipse cx="318" cy="114" rx="30" ry="12" fill="#fff"/><ellipse cx="298" cy="108" rx="20" ry="10" fill="#fff"/></g>
  <ellipse cx="244" cy="112" rx="150" ry="7" fill="#a78bfa" opacity=".4"/>
  <g class="dh-ball"><circle cx="64" cy="98" r="15" fill="#ef4444"/><path d="M50 98h28" stroke="#fff" stroke-width="5"/><circle cx="59" cy="92" r="4" fill="#fff" opacity=".6"/></g>
  <g transform="translate(396 62)"><rect x="0" y="30" width="30" height="26" rx="4" fill="#60a5fa"/><rect x="32" y="30" width="30" height="26" rx="4" fill="#4ade80"/><rect x="14" y="2" width="30" height="26" rx="4" fill="#facc15"/><text x="29" y="23" text-anchor="middle" font-size="20" font-weight="900" fill="#fff">A</text><text x="15" y="50" text-anchor="middle" font-size="18" font-weight="900" fill="#fff">B</text><text x="47" y="50" text-anchor="middle" font-size="18" font-weight="900" fill="#fff">C</text></g>
  <g class="dh-spark"><text x="440" y="46" font-size="22">✨</text><text x="96" y="62" font-size="18" class="b">✨</text></g>`;
}
function homeArt(night){
  return `<rect width="240" height="120" fill="#d6ecff"/><rect y="90" width="240" height="30" fill="#c8956a"/><path d="M0 90H240" stroke="#fff" stroke-opacity=".6" stroke-width="3"/><path d="M0 104H240" stroke="#000" stroke-opacity=".1"/>
  <g transform="translate(14 22)"><rect width="64" height="58" rx="8" fill="#fff"/><rect x="5" y="5" width="54" height="48" rx="5" fill="${night?"#2b2559":"#9fdcff"}"/>${night?`<circle cx="42" cy="20" r="8" fill="#ffe27a"/><circle class="dh-tw" cx="18" cy="16" r="2" fill="#fff"/>`:`<circle cx="44" cy="20" r="8" fill="#ffe27a"/><ellipse cx="22" cy="34" rx="14" ry="6" fill="#fff"/>`}<path d="M32 5v48M5 29h54" stroke="#fff" stroke-width="3"/>
   <path class="dh-cur" d="M-4 -2h20v62h-8q-4-30-12-30z" fill="#f9a8d4"/><path class="dh-cur r" d="M68 -2H48v62h8q4-30 12-30z" fill="#f9a8d4"/></g>
  <g class="dh-lamp" transform="translate(98 40)"><circle class="dh-glow" cx="12" cy="14" r="28" fill="#ffe27a" opacity=".45"/><path d="M0 22L6 0H18L24 22Z" fill="#fde68a" stroke="#f59e0b" stroke-width="2"/><rect x="10" y="22" width="4" height="22" fill="#8b5a2b"/><rect x="2" y="44" width="20" height="5" rx="2" fill="#8b5a2b"/></g>
  <g transform="translate(170 20)"><rect width="56" height="80" rx="7" fill="#9a6a3c"/><rect y="0" width="56" height="9" rx="4" fill="#b8814a"/><rect class="dh-dl" x="4" y="12" width="23" height="64" rx="4" fill="#c8915c"/><rect class="dh-dr" x="29" y="12" width="23" height="64" rx="4" fill="#c8915c"/><circle cx="24" cy="46" r="3" fill="#ffd54a"/><circle cx="32" cy="46" r="3" fill="#ffd54a"/></g>
  <ellipse cx="120" cy="108" rx="84" ry="7" fill="#e8798a" opacity=".55"/><g transform="translate(84 18)"><rect width="24" height="20" rx="3" fill="#fff" stroke="#f59e0b" stroke-width="2"/><path class="dh-hrt" d="M12 15C4 9 5 4 9 4c2 0 3 1 3 3 0-2 1-3 3-3 4 0 5 5-3 11z" fill="#f43f5e"/></g>`;
}
function kitchenArt(night){
  const tiles=Array.from({length:9},(_,i)=>Array.from({length:2},(_,j)=>`<rect x="${6+i*26}" y="${46+j*18}" width="24" height="16" rx="3" fill="#fff" opacity=".55"/>`).join("")).join("");
  return `<rect width="240" height="120" fill="#fef3c7"/>${tiles}<rect y="94" width="240" height="26" fill="#d9b38c"/><path d="M0 94H240" stroke="#fff" stroke-opacity=".6" stroke-width="3"/>
  <g transform="translate(14 12)"><rect width="52" height="38" rx="6" fill="#fff"/><rect x="4" y="4" width="44" height="30" rx="4" fill="${night?"#2b2559":"#9fdcff"}"/><circle cx="36" cy="14" r="6" fill="${night?"#ffe27a":"#ffd54a"}"/><path d="M26 4v30" stroke="#fff" stroke-width="3"/></g>
  <g transform="translate(8 62)"><rect width="150" height="40" rx="6" fill="#5eead4"/><rect width="150" height="9" rx="4" fill="#99f6e4"/><path d="M50 9v31M100 9v31" stroke="#0d9488" stroke-opacity=".5" stroke-width="2"/><circle cx="44" cy="26" r="2.5" fill="#0f766e"/><circle cx="56" cy="26" r="2.5" fill="#0f766e"/></g>
  <g transform="translate(24 40)"><rect width="46" height="22" rx="6" fill="#94a3b8"/><rect x="-4" y="2" width="6" height="6" rx="3" fill="#64748b"/><rect x="48" y="2" width="6" height="6" rx="3" fill="#64748b"/><rect x="14" y="-4" width="18" height="6" rx="3" fill="#cbd5e1"/><path class="dh-steam" d="M14 -8q-6-10 0-18q6-8 0-18" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path class="dh-steam b" d="M30 -8q-6-10 0-18q6-8 0-18" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g>
  <g transform="translate(176 8)"><rect width="52" height="94" rx="8" fill="#e0f2fe"/><rect y="38" width="52" height="3" fill="#7dd3fc"/><rect x="8" y="14" width="4" height="16" rx="2" fill="#7dd3fc"/><rect x="8" y="52" width="4" height="26" rx="2" fill="#7dd3fc"/><text x="32" y="30" font-size="16">⭐</text><text x="30" y="64" font-size="14">🍓</text></g>
  <g class="dh-pans"><circle cx="96" cy="22" r="11" fill="#64748b"/><circle cx="96" cy="22" r="6" fill="#94a3b8"/><circle cx="126" cy="26" r="9" fill="#f87171"/><circle cx="126" cy="26" r="4.5" fill="#fecaca"/></g>`;
}
/* ---------- the places outside ---------- */
function yardArt(){
  return `<rect width="168" height="90" fill="#bfe6ff"/><path d="M0 40Q50 20 100 38T168 30V90H0Z" fill="#8bd88a"/><rect y="52" width="168" height="38" fill="#5eb85c"/>
  <g fill="#fff" stroke="#e5e7eb" stroke-width="1.5">${Array.from({length:8},(_,i)=>`<rect x="${6+i*21}" y="34" width="12" height="30" rx="4"/>`).join("")}<rect x="0" y="42" width="168" height="5"/><rect x="0" y="54" width="168" height="5"/></g>
  ${[[40,70,"#f472b6"],[88,74,"#fbbf24"],[132,70,"#a78bfa"]].map(([x,y,col],i)=>`<g class="dh-fl" style="animation-delay:${-i*.6}s;transform-origin:${x}px ${y+10}px"><path d="M${x} ${y+12}V${y}" stroke="#15803d" stroke-width="3"/>${[0,72,144,216,288].map(a=>`<ellipse cx="${x}" cy="${y-6}" rx="4.5" ry="7" fill="${col}" transform="rotate(${a} ${x} ${y})"/>`).join("")}<circle cx="${x}" cy="${y}" r="4" fill="#fde68a"/></g>`).join("")}
  <text x="146" y="30" font-size="22" class="dh-bag">🛍️</text>`;
}
function parkArt(){
  return `<rect width="168" height="90" fill="#bfe6ff"/><path d="M0 44Q40 24 90 40T168 34V90H0Z" fill="#9ae09a"/><rect y="56" width="168" height="34" fill="#5eb85c"/>
  <g class="dh-tree" style="transform-origin:46px 62px"><rect x="40" y="34" width="12" height="32" rx="5" fill="#8b5a2b"/><circle cx="46" cy="26" r="24" fill="#3fae5a"/><circle cx="28" cy="38" r="16" fill="#4ade80"/><circle cx="64" cy="38" r="16" fill="#4ade80"/></g>
  <g class="dh-ballp"><circle cx="110" cy="70" r="9" fill="#fff" stroke="#374151" stroke-width="2"/><path d="M104 66l6-3 6 3-2 7h-8z" fill="#374151"/></g><text class="dh-bfly" x="120" y="30" font-size="20">🦋</text>`;
}
function pondArt(){
  return `<rect width="168" height="90" fill="#bfe6ff"/><path d="M0 40Q50 20 100 38T168 30V90H0Z" fill="#8bd88a"/><rect y="56" width="168" height="34" fill="#5eb85c"/>
  <ellipse cx="84" cy="62" rx="68" ry="22" fill="#4fb6e8"/><ellipse cx="84" cy="62" rx="68" ry="22" fill="none" stroke="#fff" stroke-width="3" opacity=".7"/>
  <ellipse class="dh-rip" cx="60" cy="64" rx="12" ry="4" fill="none" stroke="#fff" stroke-width="2"/><ellipse class="dh-rip b" cx="112" cy="58" rx="12" ry="4" fill="none" stroke="#fff" stroke-width="2"/>
  <ellipse cx="38" cy="70" rx="10" ry="4" fill="#2f9e44"/><ellipse cx="126" cy="68" rx="9" ry="3.5" fill="#2f9e44"/><path d="M14 66V40M24 66V30M148 66V42" stroke="#2f9e44" stroke-width="3" stroke-linecap="round"/>
  <text class="dh-duck" x="84" y="64" font-size="26" text-anchor="middle">🦆</text><path d="M120 20q30-30 40 0" fill="none" stroke="#ef4444" stroke-width="3" opacity=".0"/>`;
}
const ART={play:playArt,home:homeArt,kitchen:kitchenArt,yard:yardArt,park:parkArt,pond:pondArt};

function svg(o){
  const night=!!o.night,winter=!!o.winter,pet=o.pet||"🐾",cur=o.cur||"home";
  const stars=night?Array.from({length:16},(_,i)=>`<circle class="dh-tw" style="animation-delay:${-i*.37}s" cx="${(i*89+30)%620+10}" cy="${(i*53)%150+16}" r="${i%3?1.6:2.4}" fill="#fff"/>`).join(""):"";
  const sun=night
    ?`<g class="dh-pop" data-pop="sun" transform="translate(-12 12)" tabindex="0" role="button" aria-label="The moon"><g class="dh-jg"><circle cx="560" cy="76" r="40" fill="transparent"/><circle cx="560" cy="76" r="26" fill="#fff7c2"/><circle cx="571" cy="68" r="22" fill="#2b2f6b"/></g></g>`
    :`<g class="dh-pop" data-pop="sun" transform="translate(-12 12)" tabindex="0" role="button" aria-label="The sun"><g class="dh-jg"><circle cx="560" cy="76" r="40" fill="transparent"/><g class="dh-rays" style="transform-origin:560px 76px">${Array.from({length:12},(_,i)=>`<path d="M560 36V24" stroke="#fbbf24" stroke-width="6" stroke-linecap="round" transform="rotate(${i*30} 560 76)"/>`).join("")}</g><circle cx="560" cy="76" r="26" fill="#ffe27a"/><circle cx="552" cy="72" r="3" fill="#92400e"/><circle cx="568" cy="72" r="3" fill="#92400e"/><path d="M551 83q9 8 18 0" stroke="#92400e" stroke-width="3" fill="none" stroke-linecap="round"/></g></g>`;
  const cloud=(k,x,y,s)=>`<g class="dh-pop" data-pop="${k}" tabindex="0" role="button" aria-label="A cloud" transform="translate(${x} ${y}) scale(${s})"><g class="dh-jg"><g class="dh-cloud ${k}"><circle cx="0" cy="0" r="48" fill="transparent"/><ellipse cx="0" cy="8" rx="40" ry="14" fill="${night?"#8b8fd6":"#fff"}"/><ellipse cx="-14" cy="-4" rx="20" ry="14" fill="${night?"#8b8fd6":"#fff"}"/><ellipse cx="14" cy="-8" rx="18" ry="16" fill="${night?"#8b8fd6":"#fff"}"/></g></g></g>`;
  const lights=winter?`<path d="M44 206Q320 244 596 206" fill="none" stroke="#166534" stroke-width="3"/>${Array.from({length:14},(_,i)=>{const x=60+i*38.5,y=206+Math.sin(i/13*Math.PI)*17;return `<circle class="dh-lt" style="animation-delay:${-(i%5)*.3}s" cx="${x}" cy="${y+4}" r="6" fill="${["#ef4444","#fbbf24","#34d399","#60a5fa","#f472b6"][i%5]}"/>`}).join("")}`:"";
  const snowcap=winter?`<path d="M52 188L320 62L588 188" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" stroke-dasharray="1 15" opacity=".95"/>`:"";
  const flakes=winter?Array.from({length:22},(_,i)=>`<circle class="dh-snow" style="left:0;animation-delay:${-(i*.73)%9}s;animation-duration:${7+(i%5)}s;--x:${(i*53)%620+10}px" cx="0" cy="0" r="${2+(i%3)}" fill="#fff"/>`).join(""):"";
  const lit=night?"#ffe27a":"#bfe6ff";
  const rooms=ROOMS.map(r=>{
    const outdoor=r.place==="out";
    return `<g class="dh-room ${r.k===cur?"here":""}" data-k="${r.k}" tabindex="0" role="button" aria-label="${r.n}${r.k===cur?", your pet is here":""}">
      <g class="dh-rin" transform="translate(${r.x} ${r.y})"><clipPath id="dhc-${r.k}"><rect width="${r.w}" height="${r.h}" rx="${outdoor?22:12}"/></clipPath><g clip-path="url(#dhc-${r.k})">${ART[r.k](night)}${winter&&outdoor?`<rect y="${r.h-34}" width="${r.w}" height="34" fill="#fff" opacity=".78"/>`:""}</g>
      ${pill(r)}<rect class="dh-hl" width="${r.w}" height="${r.h}" rx="${outdoor?22:12}" fill="none" stroke="#ffd54a" stroke-width="6"/></g></g>`;
  }).join("");
  const home=ROOMS.find(r=>r.k===cur)||ROOMS[1];
  return `<svg class="dh-svg" viewBox="0 0 640 600" xmlns="http://www.w3.org/2000/svg" role="group" aria-label="The dollhouse with six places to visit" focusable="false">
  <defs><linearGradient id="dhSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${night?"#1f2a5c":"#8fd3ff"}"/><stop offset="1" stop-color="${night?"#5b4aa0":"#eaf9ff"}"/></linearGradient>
  <linearGradient id="dhRoof" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c084fc"/><stop offset="1" stop-color="#7c3aed"/></linearGradient>
  <linearGradient id="dhGrass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${winter?"#f3f8ff":"#7ccf6a"}"/><stop offset="1" stop-color="${winter?"#dbe8f7":"#4faf55"}"/></linearGradient>
  <pattern id="dhTiles" width="26" height="18" patternUnits="userSpaceOnUse"><path d="M0 9Q6.5 18 13 9Q19.5 18 26 9" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2.5"/><path d="M-13 0Q-6.5 9 0 0Q6.5 9 13 0Q19.5 9 26 0" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="2.5"/></pattern>
  <filter id="dhShadow" x="-10%" y="-10%" width="120%" height="125%"><feDropShadow dx="0" dy="8" stdDeviation="7" flood-color="#3b2f55" flood-opacity=".3"/></filter></defs>
  <rect width="640" height="600" rx="28" fill="url(#dhSky)"/>${stars}
  ${sun}${cloud("cloud1",112,96,1)}${cloud("cloud2",392,58,.8)}
  <g class="dh-pop" data-pop="bird" tabindex="0" role="button" aria-label="A bird"><g class="dh-jg"><g class="dh-bird"><circle r="30" fill="transparent"/><path d="M-14 0q7-9 14 0q7-9 14 0" fill="none" stroke="${night?"#e0e7ff":"#475569"}" stroke-width="3.5" stroke-linecap="round"/></g></g></g>
  <path d="M0 440Q110 380 230 430T440 420T640 400V600H0Z" fill="${winter?"#e6f0fb":"#9ae09a"}"/><rect y="470" width="640" height="130" fill="url(#dhGrass)"/>
  <g filter="url(#dhShadow)">
   <g class="dh-pop" data-pop="chimney" tabindex="0" role="button" aria-label="The chimney"><g class="dh-jg"><circle cx="482" cy="112" r="34" fill="transparent"/><rect x="462" y="86" width="40" height="76" rx="4" fill="#c2410c"/><rect x="456" y="78" width="52" height="14" rx="5" fill="#9a3412"/><path d="M462 108h40M462 128h40" stroke="#fdba74" stroke-opacity=".5" stroke-width="2"/>${[0,1,2].map(i=>`<circle class="dh-smoke" style="animation-delay:${-i*1.1}s" cx="482" cy="74" r="9" fill="${night?"#c7d2fe":"#fff"}"/>`).join("")}</g></g>
   <polygon points="40,196 320,56 600,196" fill="url(#dhRoof)" stroke="#6d28d9" stroke-width="6" stroke-linejoin="round"/><polygon points="40,196 320,56 600,196" fill="url(#dhTiles)"/>${snowcap}
   <rect x="46" y="190" width="548" height="16" rx="8" fill="#fde68a" stroke="#f59e0b" stroke-width="3"/>
   <circle cx="320" cy="132" r="26" fill="#fff" stroke="#fde68a" stroke-width="6"/><circle cx="320" cy="132" r="19" fill="${lit}"/><path d="M320 113v38M301 132h38" stroke="#fff" stroke-width="3"/>${night?`<circle class="dh-glow" cx="320" cy="132" r="30" fill="#ffe27a" opacity=".35"/>`:""}
   <g class="dh-pop" data-pop="star" tabindex="0" role="button" aria-label="A star on the roof"><g class="dh-jg"><circle cx="320" cy="50" r="30" fill="transparent"/><text class="dh-startw" x="320" y="62" text-anchor="middle" font-size="34">⭐</text></g></g>
   <rect x="64" y="204" width="512" height="272" rx="18" fill="#fbbf8a" stroke="#e07a4f" stroke-width="5"/><rect x="76" y="334" width="488" height="10" fill="#e07a4f" opacity=".55"/><rect x="316" y="344" width="8" height="120" fill="#e07a4f" opacity=".55"/>
   <rect x="52" y="468" width="536" height="18" rx="9" fill="#a16207"/>
  </g>${lights}
  ${[[40,470],[600,472]].map(([x,y],i)=>`<g class="dh-bush" style="animation-delay:${-i*1.3}s;transform-origin:${x}px ${y}px"><circle cx="${x}" cy="${y}" r="18" fill="${winter?"#e6f0fb":"#3fae5a"}"/><circle cx="${x+(i?-16:16)}" cy="${y+4}" r="14" fill="${winter?"#f3f8ff":"#4ade80"}"/></g>`).join("")}
  ${rooms}
  <g id="dh-petg" class="dh-petg" style="transform:translate(${home.pet[0]}px,${home.pet[1]}px)"><ellipse cy="2" rx="22" ry="6" fill="#000" opacity=".2"/><g class="dh-petb"><text y="-6" text-anchor="middle" font-size="46" class="dh-petx">${pet}</text></g></g>
  <g id="dh-fxg" pointer-events="none"></g><g class="dh-snowg" pointer-events="none">${flakes}</g></svg>`;
}
/* ---------- the pet, the clock and the season ---------- */
function petEmoji(){
  const p=$("#ph-pet");if(!p)return "🐾";
  const cl=p.cloneNode(true);$$(".ph-hat",cl).forEach(x=>x.remove());
  const m=(cl.textContent||"").match(/\p{Extended_Pictographic}/u);return m?m[0]:"🐾";
}
function current(){
  try{const S=R().state,pf=S.pf[S.place];return {place:S.place,i:Math.max(0,Math.min(2,Math.floor(pf)))}}catch(e){return {place:"in",i:1}}
}
const night=()=>{const h=new Date().getHours();return h>=19||h<6};
const winter=()=>document.documentElement.dataset.theme==="winter";
const petName=()=>{try{return A().prof().name}catch(e){return "your pet"}};

/* ---------- opening, closing, visiting ---------- */
let lastFocus=null,busy=false,capT=0;
function cap(t,keep){
  const e=$("#dh-cap");if(!e)return;e.textContent=t;clearTimeout(capT);
  if(!keep)capT=setTimeout(()=>{const x=$("#dh-cap");if(x)x.textContent="Tap a room to visit it!"},3200);
}
function sparkle(list,x,y){
  const g=$("#dh-fxg");if(!g||reduced())return;
  list.forEach((e,i)=>{
    const t=document.createElementNS("http://www.w3.org/2000/svg","text");
    t.setAttribute("class","dh-fx");t.setAttribute("x",x+(i-list.length/2)*22+(Math.random()*10-5));t.setAttribute("y",y);t.setAttribute("font-size","26");t.setAttribute("text-anchor","middle");
    t.style.animationDelay=(i*.1)+"s";t.textContent=e;g.appendChild(t);setTimeout(()=>t.remove(),1700);
  });
}
function pop(el){
  const k=el.dataset.pop,d=POPS[k];if(!d)return;
  let x=d.x,y=d.y;
  if(k==="bird"){const b=$(".dh-bird",el).getBoundingClientRect(),s=$("#dh .dh-svg").getBoundingClientRect();x=(b.left+b.width/2-s.left)/s.width*640;y=(b.top+b.height/2-s.top)/s.height*600}
  el.classList.remove("jig");void el.getBoundingClientRect();el.classList.add("jig");
  setTimeout(()=>el.classList.remove("jig"),900);
  const msg=(k==="sun"&&night())?d.moon:d.say;
  cap(msg);say(msg);tone(d.f);sparkle(d.fx,x,Math.max(30,y-20));
}
function close(){
  const d=$("#dh");if(!d)return;
  d.classList.add("out");
  const done=()=>{d.remove();document.removeEventListener("keydown",onKey,true);busy=false;if(lastFocus&&lastFocus.focus)try{lastFocus.focus()}catch(e){}};
  if(reduced())done();else setTimeout(done,220);
}
function onKey(e){
  if(!$("#dh"))return;
  if(e.key==="Escape"){e.preventDefault();e.stopPropagation();close()}
}
function visit(r){
  if(busy)return;busy=true;
  const cur=current(),same=cur.place===r.place&&cur.i===r.i,g=$("#dh-petg");
  tone(520+r.i*90);
  const go=()=>{
    close();
    if(same)return;
    const G=R();if(!G)return;
    const run=()=>{try{G.walkTo(r.i+.5)}catch(e){}};
    if(G.state.place!==r.place){try{G.switchPlace(r.place)}catch(e){}setTimeout(run,reduced()?80:700)}else run();
  };
  if(same||!g||reduced()){cap(same?`${petName()} is already in the ${r.n}!`:`Off to the ${r.n}!`,true);setTimeout(go,same?650:60);return}
  cap(`Off to the ${r.n}! ${r.e}`,true);say(`Off to the ${r.n}!`);
  g.classList.add("hop");g.style.transform=`translate(${r.pet[0]}px,${r.pet[1]}px)`;
  setTimeout(go,820);
}
function open(){
  if($("#dh"))return;
  const cur=current(),here=ROOMS.find(r=>r.place===cur.place&&r.i===cur.i)||ROOMS[1];
  lastFocus=document.activeElement;busy=false;
  const d=document.createElement("div");d.id="dh";d.className="dh";d.setAttribute("role","dialog");d.setAttribute("aria-modal","true");d.setAttribute("aria-label","The dollhouse");
  d.innerHTML=`<div class="dh-card"><button class="dh-x" type="button" aria-label="Close the dollhouse">✕</button><div class="dh-pic">${svg({night:night(),winter:winter(),pet:petEmoji(),cur:here.k})}</div><p class="dh-cap" id="dh-cap" aria-live="polite">Tap a room to visit it!</p></div>`;
  document.body.appendChild(d);
  $(".dh-x",d).onclick=close;
  d.addEventListener("click",e=>{
    if(e.target===d){close();return}
    const rm=e.target.closest(".dh-room");if(rm){visit(ROOMS.find(r=>r.k===rm.dataset.k));return}
    const p=e.target.closest(".dh-pop");if(p)pop(p);
  });
  d.addEventListener("keydown",e=>{
    if(e.key!=="Enter"&&e.key!==" ")return;
    const t=e.target.closest&&e.target.closest(".dh-room,.dh-pop");if(!t)return;
    e.preventDefault();t.classList.contains("dh-room")?visit(ROOMS.find(r=>r.k===t.dataset.k)):pop(t);
  });
  document.addEventListener("keydown",onKey,true);
  const first=$(`.dh-room[data-k="${here.k}"]`,d);if(first)try{first.focus({preventScroll:true})}catch(e){}
  say(`${petName()} is in the ${here.n}. Tap a room to visit it.`);
}
/* ---------- the button on the Pet House picture ---------- */
function decorate(){
  const r=$("#ph-room");if(!r||!r.querySelector(".pm-world")||r.querySelector(".pm-dh"))return;
  const b=document.createElement("button");b.type="button";b.className="pm-dh";b.setAttribute("aria-label","Open the dollhouse and see every room");
  b.innerHTML='<span aria-hidden="true">🏠</span> Rooms';b.onclick=ev=>{ev.stopPropagation();open()};
  r.appendChild(b);
}
function start(){
  const v=document.getElementById("view");if(!v)return;
  new MutationObserver(decorate).observe(v,{childList:true,subtree:true});decorate();
}
window.GTDollhouse={open,close,svg,ROOMS};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
