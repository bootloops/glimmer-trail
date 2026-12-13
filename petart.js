/* Glimmer Trail: Pet Art. Draws the pet as a little animated picture instead of an emoji (all twelve pets: Fox, Panda, Unicorn, Tiger, Owl, Frog, Octopus, Turtle, Penguin, Butterfly, Whale and Lion; any other pet keeps its emoji).
   - The picture sits exactly where the emoji was, at the same size, so hats, glasses, the map pet, the Pet House and the dollhouse all keep working.
   - It blinks, breathes and twitches its ears, glances around by itself and follows your finger or mouse with its eyes in the Pet House.
   - Faces change with what the pet is doing: smiling, eating, heart eyes when cuddled, eyes closed when sleeping or washing, sleepy or sad when a need is low.
   - Poses and props are drawn inside each pet and shown by what it is doing: paws resting when it sits, a bowl with the food it picked and a fork when it eats, a pillow, blanket and teddy when it naps, foam when it washes, arms up when it plays.
   - The pet takes the room's light (warm morning, orange evening, a little dimmer late, dark in the Starry night room) and stands on a soft shadow. Test the light: GTPetSVG.light("night"), then GTPetSVG.light(null).
   - Reduce Motion stops every animation. Grown-ups, Settings has a switch to go back to emoji (settings.petArt = false).
   - Drawn here as SVG (nothing to download). Nothing is saved except that one switch. Loaded after petbrain.js. */
(function(){
"use strict";
const A=()=>window.GT_API;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduced=()=>document.body.classList.contains("reduce")||(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const enabled=()=>{try{return A().S().settings.petArt!==false}catch(e){return true}};
const INK="#2a1a1a";

/* ---------- parts shared by every pet ---------- */
const eye=(cx,cy,rx,ry,iris,lid,lash)=>`<g class="pa-eye"><g class="pa-ball"><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#fff"/><g class="pa-pup"><ellipse cx="${cx}" cy="${cy+.6}" rx="${(rx*.68).toFixed(1)}" ry="${(ry*.74).toFixed(1)}" fill="${iris}"/><ellipse cx="${cx}" cy="${cy+.8}" rx="${(rx*.4).toFixed(1)}" ry="${(ry*.5).toFixed(1)}" fill="#1b1220"/><circle cx="${(cx-rx*.25).toFixed(1)}" cy="${(cy-ry*.28).toFixed(1)}" r="${(rx*.2).toFixed(1)}" fill="#fff"/><circle cx="${(cx+rx*.22).toFixed(1)}" cy="${(cy+ry*.26).toFixed(1)}" r="${(rx*.1).toFixed(1)}" fill="#fff" opacity=".8"/></g><ellipse class="pa-lid" cx="${cx}" cy="${cy}" rx="${rx+.9}" ry="${ry+.9}" fill="${lid}"/>${lash||""}</g><path class="pa-closed" d="M${cx-rx} ${cy+1} Q${cx} ${cy+rx*.9} ${cx+rx} ${cy+1}" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/><path class="pa-heart" d="M${cx} ${cy+rx*.9} C${cx-rx*1.5} ${cy-rx*.1} ${cx-rx*.8} ${cy-rx*1.1} ${cx} ${cy-rx*.35} C${cx+rx*.8} ${cy-rx*1.1} ${cx+rx*1.5} ${cy-rx*.1} ${cx} ${cy+rx*.9}Z" fill="#ff4f7d"/></g>`;
const mouth=(x,y,ink)=>`<g class="pa-mouth"><g class="m-smile"><path d="M${x} ${y} V${y+4} M${x} ${y+4} Q${x-5} ${y+9} ${x-10} ${y+5} M${x} ${y+4} Q${x+5} ${y+9} ${x+10} ${y+5}" fill="none" stroke="${ink}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></g><g class="m-sad"><path d="M${x} ${y} V${y+3} M${x} ${y+3} Q${x-5} ${y+1} ${x-10} ${y+6} M${x} ${y+3} Q${x+5} ${y+1} ${x+10} ${y+6}" fill="none" stroke="${ink}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></g><g class="m-open"><path d="M${x-8} ${y+4} Q${x} ${y+19} ${x+8} ${y+4} Z" fill="#7a1f2b"/><path d="M${x-4} ${y+11} Q${x} ${y+15} ${x+4} ${y+11} Q${x} ${y+8} ${x-4} ${y+11}Z" fill="#ff7b8b"/></g></g>`;
const blush=(x1,x2,y,col)=>`<g class="pa-blush"><ellipse cx="${x1}" cy="${y}" rx="6.5" ry="4.2" fill="${col}" opacity=".45"/><ellipse cx="${x2}" cy="${y}" rx="6.5" ry="4.2" fill="${col}" opacity=".45"/></g>`;
/* ---------- poses and props (drawn inside each pet, shown in the Pet House by what the pet is doing) ---------- */
const PAW={fox:"#f28a2e",panda:"#1d1b24",unicorn:"#fff8fd",tiger:"#f59a23",owl:"#f2a516",frog:"#6cc24a",turtle:"#6ab75a",penguin:"#ffa726",lion:"#f6c46b"};
const ARM={owl:"#8a5a33",penguin:"#2b3a55"};
const FW={frog:5,butterfly:8};
const TOP={fox:30,panda:24,unicorn:26,tiger:26,owl:26,frog:30,octopus:14,turtle:16,penguin:24,butterfly:34,whale:26,lion:20};
const EDGE="rgba(40,25,50,.22)";
function propsBack(k){
  const c=PAW[k];
  const sit=c?`<g class="pp pp-sit"><ellipse cx="33" cy="96" rx="9.5" ry="6" fill="${c}" stroke="${EDGE}" stroke-width="1.2"/><ellipse cx="67" cy="96" rx="9.5" ry="6" fill="${c}" stroke="${EDGE}" stroke-width="1.2"/><path d="M29.5 98.5v3M33 99.2v3M36.5 98.5v3M63.5 98.5v3M67 99.2v3M70.5 98.5v3" fill="none" stroke="${EDGE}" stroke-width="1.1" stroke-linecap="round"/></g>`:"";
  const a=ARM[k]||c,arm=(d)=>`<path d="${d}" fill="none" stroke="${EDGE}" stroke-width="11" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${a}" stroke-width="8.6" stroke-linecap="round"/>`;
  const play=a?`<g class="pp pp-play">${arm("M20 88 Q2 84 4 62")}${arm("M80 88 Q98 84 96 62")}<circle cx="4" cy="60" r="6.5" fill="${a}" stroke="${EDGE}" stroke-width="1.2"/><circle cx="96" cy="60" r="6.5" fill="${a}" stroke="${EDGE}" stroke-width="1.2"/></g>`:"";
  return sit+play+`<g class="pp pp-sleep"><ellipse cx="50" cy="95" rx="46" ry="10" fill="#fff" stroke="#dfe3f2" stroke-width="1.6"/></g>`;
}
function propsFront(k){
  const c=PAW[k],a=ARM[k]||c,Y=TOP[k]||26,w=FW[k]||10;
  const paw=(x,y)=>a?`<circle cx="${x}" cy="${y}" r="7" fill="${a}" stroke="${EDGE}" stroke-width="1.2"/>`:"";
  const eat=`<g class="pp pp-eat"><text class="pp-food" x="50" y="92" font-size="22" text-anchor="middle">🍎</text><path d="M22 90 Q50 113 78 90Z" fill="#ffd9a8" stroke="#e0a868" stroke-width="1.6" stroke-linejoin="round"/><ellipse cx="50" cy="90" rx="28" ry="4" fill="#ffe9c9" stroke="#e0a868" stroke-width="1.4"/>${paw(24,93)}${paw(76,93)}<path d="M76 92 L66 80" fill="none" stroke="#b8c0cc" stroke-width="2.6" stroke-linecap="round"/><path d="M63 82.6 L69.1 77.4 M63 82.6 L58.5 77.2 M66 80 L61.5 74.6 M69.1 77.4 L64.6 72" fill="none" stroke="#b8c0cc" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  const sleep=`<g class="pp pp-sleep"><path d="M4 101 Q13 95 24 100 Q36 93 48 99 Q60 93 72 99 Q84 95 96 101 V112 H4Z" fill="#a8c8ff" stroke="#7ea6ee" stroke-width="1.6" stroke-linejoin="round"/><g fill="#fff" opacity=".85"><circle cx="20" cy="106" r="2.2"/><circle cx="40" cy="103" r="1.8"/><circle cx="60" cy="107" r="2.2"/><circle cx="76" cy="104" r="1.8"/></g><text class="pp-teddy" x="84" y="108" font-size="17" text-anchor="middle">🧸</text></g>`;
  const wash=`<g class="pp pp-wash"><g fill="#fff" stroke="#cfe9ff" stroke-width="1.4"><circle cx="${50-w}" cy="${Y+2}" r="7"/><circle cx="50" cy="${Y-3}" r="9"/><circle cx="${50+w}" cy="${Y+2}" r="7"/><circle cx="${50-w/2}" cy="${Y+4}" r="6"/><circle cx="${50+w/2}" cy="${Y+4}" r="6"/><circle cx="20" cy="95" r="7"/><circle cx="34" cy="100" r="8"/><circle cx="50" cy="98" r="7"/><circle cx="66" cy="100" r="8"/><circle cx="80" cy="95" r="7"/></g><g fill="none" stroke="#9fd4f5" stroke-width="1.4"><circle class="pa-bub" cx="12" cy="44" r="4"/><circle class="pa-bub b2" cx="90" cy="38" r="5"/><circle class="pa-bub b3" cx="87" cy="76" r="3.4"/></g></g>`;
  return eat+sleep+wash;
}
const wrap=(cls,body)=>{const k=cls.replace(/^pa-/,"");return `<svg class="pa ${cls}" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><g class="pa-head">${propsBack(k)}${body}${propsFront(k)}</g></svg>`};
const POSE_CSS=".pa .pp{display:none}"+
 ".ph-stage .ph-pet .pa .pp-sit{display:block}"+
 ".ph-stage .ph-pet.ph-eat .pa .pp-sit,.ph-stage .ph-pet.ph-sleep .pa .pp-sit,.ph-stage .ph-pet.ph-wash .pa .pp-sit,.ph-stage .ph-pet.ph-play .pa .pp-sit{display:none}"+
 ".ph-stage .ph-pet.ph-eat .pa .pp-eat,.ph-stage .ph-pet.ph-sleep .pa .pp-sleep,.ph-stage .ph-pet.ph-wash .pa .pp-wash,.ph-stage .ph-pet.ph-play .pa .pp-play{display:block}"+
 ".pa .pp-teddy{display:none}.pa[data-teddy=\"1\"] .pp-teddy{display:inline}"+
 ".pa-bub{animation:paBub 2.4s ease-in infinite}.pa-bub.b2{animation-delay:-.8s}.pa-bub.b3{animation-delay:-1.6s}"+
 "@keyframes paBub{0%{transform:translateY(0);opacity:.95}100%{transform:translateY(-12px);opacity:0}}"+
 ".ph-stage .pa-shadow{position:absolute;left:50%;bottom:-4px;width:60%;height:12px;margin-left:-30%;border-radius:50%;background:radial-gradient(ellipse at center,rgba(45,30,70,.34) 0,rgba(45,30,70,.18) 45%,rgba(45,30,70,0) 72%);pointer-events:none;z-index:0;animation:paShadow 2.6s ease-in-out infinite}"+
 ".ph-stage .ph-pet{z-index:1}.ph-stage.pm-onbed .pa-shadow{display:none}.ph-stage.pm-walk .pa-shadow{width:50%;margin-left:-25%}"+
 "@keyframes paShadow{0%,100%{transform:scaleX(1);opacity:1}50%{transform:scaleX(.9);opacity:.85}}"+
 ".ph-pet .pa[data-tod=\"morning\"]{filter:brightness(1.04) saturate(1.06) sepia(.06)}"+
 ".ph-pet .pa[data-tod=\"evening\"]{filter:sepia(.2) saturate(1.1) brightness(.96)}"+
 ".ph-pet .pa[data-tod=\"late\"]{filter:brightness(.9) saturate(.92)}"+
 ".ph-pet .pa[data-tod=\"night\"]{filter:brightness(.8) saturate(.88) hue-rotate(6deg)}"+
 "body.reduce .pa-shadow,body.reduce .pa-bub{animation:none!important}@media (prefers-reduced-motion:reduce){.pa-shadow,.pa-bub{animation:none!important}}";

/* ---------- the pets ---------- */
function fox(){
  const ear=(m)=>{const X=x=>m?100-x:x;return `<g class="pa-ear ${m?"r":"l"}"><path d="M${X(6)} 6 L${X(42)} 30 L${X(10)} 54Z" fill="#e8741f"/><path d="M${X(13)} 17 L${X(34)} 31 L${X(15)} 45Z" fill="#3a2323"/><path d="M${X(15)} 22 L${X(29)} 31 L${X(17)} 40Z" fill="#ffb199"/></g>`};
  return wrap("pa-fox",ear(0)+ear(1)+
   `<path d="M50 28 C72 28 90 34 93 54 C92 76 72 94 50 94 C28 94 8 76 7 54 C10 34 28 28 50 28Z" fill="#f28a2e"/>
    <ellipse cx="50" cy="45" rx="9" ry="14" fill="#f7a04a" opacity=".6"/>
    <path d="M10 56 C18 70 32 76 50 76 C68 76 82 70 90 56 C88 78 70 94 50 94 C30 94 12 78 10 56Z" fill="#fff3e2"/>
    ${blush(22,78,68,"#ff8f9d")}
    <path d="M27 47 Q34 44 40 47 M60 47 Q66 44 73 47" fill="none" stroke="#a24d12" stroke-width="2" stroke-linecap="round" opacity=".7"/>
    ${eye(34,57,7.2,8.2,"#8a4310","#f28a2e")}${eye(66,57,7.2,8.2,"#8a4310","#f28a2e")}
    <path d="M44 72 Q50 68 56 72 Q54 78 50 79 Q46 78 44 72Z" fill="${INK}"/><ellipse cx="48" cy="71.5" rx="2" ry="1" fill="#fff" opacity=".6"/>
    ${mouth(50,79,INK)}`);
}
function panda(){
  const ear=x=>`<g class="pa-ear ${x<50?"l":"r"}"><circle cx="${x}" cy="23" r="14" fill="#1d1b24"/><circle cx="${x}" cy="24" r="7" fill="#4a4655"/></g>`;
  return wrap("pa-panda",ear(20)+ear(80)+
   `<ellipse cx="50" cy="59" rx="43" ry="36" fill="#fff" stroke="#d9d6e6" stroke-width="2"/>
    <ellipse cx="50" cy="88" rx="24" ry="7" fill="#efedf6"/>
    <ellipse cx="32" cy="55" rx="10.5" ry="13.5" transform="rotate(-24 32 55)" fill="#1d1b24"/><ellipse cx="68" cy="55" rx="10.5" ry="13.5" transform="rotate(24 68 55)" fill="#1d1b24"/>
    <ellipse cx="50" cy="73" rx="14" ry="10.5" fill="#f1eff8"/>
    ${blush(21,79,76,"#ff9ab0")}
    ${eye(32,55,6.6,8,"#6b5545","#1d1b24")}${eye(68,55,6.6,8,"#6b5545","#1d1b24")}
    <path d="M43.5 66 Q50 61 56.5 66 Q54.5 72 50 73 Q45.5 72 43.5 66Z" fill="#1d1b24"/><ellipse cx="47.5" cy="65" rx="2.3" ry="1.1" fill="#fff" opacity=".55"/>
    ${mouth(50,73,"#1d1b24")}`);
}
function unicorn(){
  const mane=(m)=>{const X=x=>m?100-x:x;return `<path d="M${X(14)} 40 C${X(-4)} 50 ${X(-2)} 80 ${X(16)} 90 C${X(10)} 74 ${X(14)} 58 ${X(22)} 48Z" fill="#ff8fc7"/><path d="M${X(8)} 54 C${X(-6)} 68 ${X(0)} 90 ${X(20)} 95 C${X(12)} 80 ${X(14)} 66 ${X(20)} 58Z" fill="#b48cff"/><path d="M${X(10)} 70 C${X(2)} 80 ${X(8)} 96 ${X(22)} 98 C${X(16)} 88 ${X(16)} 80 ${X(20)} 74Z" fill="#7cc7ff"/>`};
  const ear=m=>{const X=x=>m?100-x:x;return `<g class="pa-ear ${m?"r":"l"}"><path d="M${X(18)} 34 L${X(20)} 8 L${X(40)} 26Z" fill="#fff8fd" stroke="#efd5e6" stroke-width="1.5" stroke-linejoin="round"/><path d="M${X(22)} 28 L${X(23)} 15 L${X(33)} 25Z" fill="#ffc0dc"/></g>`};
  return wrap("pa-unicorn",mane(0)+mane(1)+ear(0)+ear(1)+
   `<path d="M50 24 C74 24 90 40 90 60 C90 80 74 95 50 95 C26 95 10 80 10 60 C10 40 26 24 50 24Z" fill="#fff8fd" stroke="#efd5e6" stroke-width="1.5"/>
    <ellipse cx="50" cy="81" rx="23" ry="13" fill="#ffe4f1"/>
    <path d="M30 31 C34 47 48 47 52 30 C58 45 70 45 74 33 C66 26 56 24 50 24 C42 24 34 27 30 31Z" fill="#ff8fc7"/><path d="M26 35 C28 49 40 53 44 37 C38 33 32 33 26 35Z" fill="#b48cff"/>
    <g class="pa-horn"><path d="M50 -4 L41 28 L59 28Z" fill="#ffd75e" stroke="#f0b42c" stroke-width="1" stroke-linejoin="round"/><path d="M46 13 L54 11 M44 20 L56 18 M43 26 L57 24" stroke="#e0a21a" stroke-width="1.6" stroke-linecap="round"/></g>
    ${blush(22,78,74,"#ff9ac4")}
    ${eye(33,60,7.2,8.4,"#8a5cf0","#fff8fd",`<path d="M25 53 L21 50 M28.5 51 L26 47" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>`)}${eye(67,60,7.2,8.4,"#8a5cf0","#fff8fd",`<path d="M75 53 L79 50 M71.5 51 L74 47" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>`)}
    <ellipse cx="43" cy="80" rx="2.2" ry="2.8" fill="#e08fb5"/><ellipse cx="57" cy="80" rx="2.2" ry="2.8" fill="#e08fb5"/>
    ${mouth(50,84,"#b0527f")}`);
}
/* ---------- the other nine pets: tiger, owl, frog, octopus, turtle, penguin, butterfly, whale, lion ---------- */
const mouthU=(x,y,w,ink,h)=>{h=h||w*.5;return `<g class="pa-mouth"><g class="m-smile"><path d="M${x-w} ${y} Q${x} ${y+h*1.6} ${x+w} ${y}" fill="none" stroke="${ink}" stroke-width="1.9" stroke-linecap="round"/></g><g class="m-sad"><path d="M${x-w} ${y+h*.7} Q${x} ${y-h*.7} ${x+w} ${y+h*.7}" fill="none" stroke="${ink}" stroke-width="1.9" stroke-linecap="round"/></g><g class="m-open"><path d="M${x-w*.8} ${y} Q${x} ${y+h*2.8} ${x+w*.8} ${y}Z" fill="#7a1f2b"/><path d="M${x-w*.4} ${y+h*1.6} Q${x} ${y+h*2.2} ${x+w*.4} ${y+h*1.6} Q${x} ${y+h*.9} ${x-w*.4} ${y+h*1.6}Z" fill="#ff7b8b"/></g></g>`};
function tiger(){
  const ear=x=>`<g class="pa-ear ${x<50?"l":"r"}"><circle cx="${x}" cy="27" r="13" fill="#f59a23"/><circle cx="${x}" cy="28" r="7" fill="#fbd0b0"/></g>`;
  const stripes=m=>{const X=x=>m?100-x:x;return `<path d="M${X(8)} 55 Q${X(16)} 57 ${X(22)} 53 M${X(9)} 66 Q${X(16)} 67 ${X(21)} 63 M${X(40)} 29 L${X(42)} 39" fill="none" stroke="#2b1b12" stroke-width="3.2" stroke-linecap="round"/>`};
  return wrap("pa-tiger",ear(20)+ear(80)+
   `<ellipse cx="50" cy="60" rx="43" ry="36" fill="#f59a23"/>
    <ellipse cx="21" cy="73" rx="12" ry="9" fill="#fff4e0"/><ellipse cx="79" cy="73" rx="12" ry="9" fill="#fff4e0"/>
    <ellipse cx="50" cy="77" rx="25" ry="16" fill="#fff4e0"/>
    ${stripes(0)}${stripes(1)}<path d="M50 26 V40" stroke="#2b1b12" stroke-width="3.4" stroke-linecap="round"/>
    <ellipse cx="32" cy="46" rx="8" ry="3.4" fill="#fff4e0"/><ellipse cx="68" cy="46" rx="8" ry="3.4" fill="#fff4e0"/>
    ${blush(20,80,67,"#ff8f9d")}
    ${eye(32,57,7,8,"#a8680c","#f59a23")}${eye(68,57,7,8,"#a8680c","#f59a23")}
    <path d="M43 68 Q50 63 57 68 Q55 74 50 75 Q45 74 43 68Z" fill="#e86a7a"/><ellipse cx="47.5" cy="67.5" rx="2" ry="1" fill="#fff" opacity=".6"/>
    <circle cx="40" cy="76" r="1" fill="#6b4a3a"/><circle cx="60" cy="76" r="1" fill="#6b4a3a"/>
    ${mouth(50,75,"#2b1b12")}`);
}
function owl(){
  const tuft=m=>{const X=x=>m?100-x:x;return `<g class="pa-ear ${m?"r":"l"}"><path d="M${X(12)} 32 L${X(20)} 8 L${X(40)} 28Z" fill="#8a5a33"/><path d="M${X(20)} 28 L${X(22)} 16 L${X(30)} 26Z" fill="#c99565"/></g>`};
  const wing=m=>{const X=x=>m?100-x:x;return `<path d="M${X(10)} 62 C${X(2)} 74 ${X(6)} 90 ${X(20)} 95 C${X(15)} 84 ${X(16)} 74 ${X(19)} 66Z" fill="#8a5a33"/>`};
  const brow=m=>{const X=x=>m?100-x:x;return `<path d="M${X(17)} 45 Q${X(30)} 31 ${X(46)} 41 Q${X(34)} 38 ${X(17)} 45Z" fill="#6f4426"/>`};
  return wrap("pa-owl",tuft(0)+tuft(1)+wing(0)+wing(1)+
   `<path d="M50 24 C76 24 92 40 92 62 C92 82 74 96 50 96 C26 96 8 82 8 62 C8 40 24 24 50 24Z" fill="#a9703f"/>
    <ellipse cx="50" cy="86" rx="24" ry="10" fill="#f3dfc1"/>
    <path d="M42 84 Q46 88 50 84 Q54 88 58 84" fill="none" stroke="#c9a47a" stroke-width="1.6" stroke-linecap="round"/>
    <circle cx="32" cy="57" r="18" fill="#f7e7c9" stroke="#7a4a28" stroke-width="2"/><circle cx="68" cy="57" r="18" fill="#f7e7c9" stroke="#7a4a28" stroke-width="2"/>
    ${brow(0)}${brow(1)}${blush(18,82,72,"#ff9a8a")}
    ${eye(32,57,9,10.4,"#e8a317","#f7e7c9")}${eye(68,57,9,10.4,"#e8a317","#f7e7c9")}
    <path d="M44 66 Q50 63 56 66 L50 80Z" fill="#f2a516" stroke="#c97d0a" stroke-width="1" stroke-linejoin="round"/><path d="M47 68 L50 66.5" stroke="#fff" stroke-width="1.2" stroke-linecap="round" opacity=".6"/>
    ${mouthU(50,83,6,"#7a4a28",3)}`);
}
function frog(){
  const shapes=st=>`<ellipse cx="50" cy="65" rx="44" ry="30" fill="#6cc24a" ${st}/><circle cx="27" cy="33" r="17" fill="#6cc24a" ${st}/><circle cx="73" cy="33" r="17" fill="#6cc24a" ${st}/>`;
  return wrap("pa-frog",
   `${shapes('stroke="#46a02c" stroke-width="2.4"')}${shapes('')}
    <ellipse cx="50" cy="85" rx="29" ry="10" fill="#d9f2a8"/>
    <circle cx="50" cy="44" r="2.6" fill="#58a83a"/><circle cx="39" cy="50" r="2.2" fill="#58a83a"/><circle cx="61" cy="50" r="2.2" fill="#58a83a"/><circle cx="13" cy="62" r="2.4" fill="#58a83a"/><circle cx="87" cy="62" r="2.4" fill="#58a83a"/>
    ${blush(16,84,70,"#ff9e8a")}
    ${eye(27,33,10.5,11.5,"#2f6b1c","#6cc24a")}${eye(73,33,10.5,11.5,"#2f6b1c","#6cc24a")}
    <circle cx="45" cy="57" r="1.6" fill="#2f6b1c"/><circle cx="55" cy="57" r="1.6" fill="#2f6b1c"/>
    ${mouthU(50,69,27,"#235a14",8)}`);
}
function octopus(){
  const tent=m=>{const X=x=>m?100-x:x;return `<g class="pa-tent ${m?"r":"l"}"><path d="M${X(24)} 70 C${X(8)} 74 ${X(2)} 90 ${X(12)} 95 C${X(20)} 98 ${X(24)} 90 ${X(19)} 86 C${X(27)} 88 ${X(30)} 78 ${X(32)} 72Z" fill="#b25cc7"/><circle cx="${X(12)}" cy="89" r="2.2" fill="#e7b3f2"/></g>`};
  return wrap("pa-octopus",tent(0)+tent(1)+
   `<path d="M33 76 C34 90 40 96 46 94 C50 92 49 86 50 82 C51 86 50 92 54 94 C60 96 66 90 67 76Z" fill="#c26ad6"/>
    <circle cx="42" cy="88" r="2" fill="#e7b3f2"/><circle cx="58" cy="88" r="2" fill="#e7b3f2"/>
    <path d="M50 12 C78 12 91 32 91 54 C91 68 86 74 82 78 L18 78 C14 74 9 68 9 54 C9 32 22 12 50 12Z" fill="#c26ad6"/>
    <ellipse cx="36" cy="27" rx="11" ry="5" transform="rotate(-24 36 27)" fill="#fff" opacity=".3"/>
    <circle cx="66" cy="26" r="3" fill="#a954bd"/><circle cx="76" cy="38" r="2.2" fill="#a954bd"/><circle cx="24" cy="38" r="2.2" fill="#a954bd"/>
    ${blush(21,79,66,"#ff8fc7")}
    ${eye(34,53,8.2,9.4,"#5b2a86","#c26ad6")}${eye(66,53,8.2,9.4,"#5b2a86","#c26ad6")}
    ${mouthU(50,66,7,"#5b2a86",3.5)}`);
}
function turtle(){
  const fin=m=>{const X=x=>m?100-x:x;return `<g class="pa-fin ${m?"r":"l"}"><ellipse cx="${X(13)}" cy="82" rx="11" ry="7.5" transform="rotate(${m?-28:28} ${X(13)} 82)" fill="#6ab75a"/></g>`};
  return wrap("pa-turtle",fin(0)+fin(1)+
   `<defs><clipPath id="pa-tclip"><path d="M6 70 C4 -2 96 -2 94 70Z"/></clipPath></defs>
    <path d="M6 70 C4 -2 96 -2 94 70Z" fill="#9a7b3c" stroke="#6b5224" stroke-width="2.4" stroke-linejoin="round"/>
    <g clip-path="url(#pa-tclip)"><path d="M50 28 V6 M64 36 L92 20 M64 50 L96 62 M36 36 L8 20 M36 50 L4 62 M50 58 V72" stroke="#6b5224" stroke-width="2.2" fill="none"/><path d="M50 28 L64 36 L64 50 L50 58 L36 50 L36 36Z" fill="#b8955a" stroke="#6b5224" stroke-width="2.2" stroke-linejoin="round"/></g>
    <path d="M6 70 H94" stroke="#6b5224" stroke-width="5" stroke-linecap="round"/><path d="M11 75 H89" stroke="#d8c08a" stroke-width="3" stroke-linecap="round"/>
    <circle cx="50" cy="68" r="27" fill="#7cc66b" stroke="#58a047" stroke-width="2"/>
    <ellipse cx="50" cy="86" rx="15" ry="7" fill="#d8f0b8"/>
    ${blush(31,69,74,"#ff9a8a")}
    ${eye(39,65,6.4,7.4,"#2d5a1b","#7cc66b")}${eye(61,65,6.4,7.4,"#2d5a1b","#7cc66b")}
    <circle cx="47" cy="72" r="1.2" fill="#2d5a1b"/><circle cx="53" cy="72" r="1.2" fill="#2d5a1b"/>
    ${mouthU(50,78,10,"#2d5a1b",4)}`);
}
function penguin(){
  const flip=m=>{const X=x=>m?100-x:x;return `<g class="pa-fin ${m?"r":"l"}"><path d="M${X(11)} 54 C${X(2)} 68 ${X(6)} 84 ${X(16)} 89 C${X(14)} 76 ${X(14)} 66 ${X(19)} 57Z" fill="#2b3a55"/></g>`};
  return wrap("pa-penguin",flip(0)+flip(1)+
   `<ellipse cx="50" cy="58" rx="42" ry="36" fill="#2b3a55"/>
    <path d="M50 40 C44 30 22 34 22 56 C22 74 38 88 50 88 C62 88 78 74 78 56 C78 34 56 30 50 40Z" fill="#fff"/>
    <path d="M44 26 Q50 18 56 26" fill="none" stroke="#2b3a55" stroke-width="3" stroke-linecap="round"/>
    ${blush(28,72,68,"#ff9ab0")}
    ${eye(36,55,6.6,7.6,"#2b3a55","#fff")}${eye(64,55,6.6,7.6,"#2b3a55","#fff")}
    <path d="M42 65 Q50 59 58 65 Q56 74 50 76 Q44 74 42 65Z" fill="#ffa726"/><path d="M45 66 Q50 63 55 66" fill="none" stroke="#fff" stroke-width="1.2" stroke-linecap="round" opacity=".6"/>
    ${mouthU(50,78,6.5,"#b36a00",3)}`);
}
function butterfly(){
  const wing=m=>{const X=x=>m?100-x:x;return `<g class="pa-wing ${m?"r":"l"}"><path d="M${X(48)} 52 C${X(30)} 4 ${X(2)} 10 ${X(6)} 40 C${X(8)} 54 ${X(30)} 60 ${X(48)} 57Z" fill="#7cc7ff"/><path d="M${X(48)} 58 C${X(26)} 58 ${X(10)} 66 ${X(14)} 82 C${X(20)} 98 ${X(44)} 88 ${X(48)} 68Z" fill="#b48cff"/><circle cx="${X(24)}" cy="30" r="7" fill="#fff" opacity=".55"/><circle cx="${X(24)}" cy="30" r="3.4" fill="#ff8fc7"/><circle cx="${X(28)}" cy="78" r="5" fill="#ffc0dc" opacity=".8"/></g>`};
  const ant=m=>{const X=x=>m?100-x:x;return `<g class="pa-ear ${m?"r":"l"}"><path d="M${X(43)} 38 Q${X(37)} 20 ${X(29)} 13" fill="none" stroke="#5a3d7a" stroke-width="2.4" stroke-linecap="round"/><circle cx="${X(28)}" cy="12" r="3.4" fill="#ff8fc7"/></g>`};
  return wrap("pa-butterfly",wing(0)+wing(1)+
   `<ellipse cx="50" cy="86" rx="8" ry="12" fill="#5a3d7a"/><path d="M43 84 H57 M44 90 H56" stroke="#8a64b0" stroke-width="2" stroke-linecap="round"/>`+ant(0)+ant(1)+
   `<circle cx="50" cy="56" r="22" fill="#ffe3d0"/>
    ${blush(35,65,64,"#ff9ab0")}
    ${eye(41,55,6,7,"#5a3d7a","#ffe3d0")}${eye(59,55,6,7,"#5a3d7a","#ffe3d0")}
    ${mouthU(50,66,6.5,"#b0527f",3.2)}`);
}
function whale(){
  const flip=m=>{const X=x=>m?100-x:x;return `<g class="pa-fin ${m?"r":"l"}"><ellipse cx="${X(10)}" cy="72" rx="8" ry="4.5" transform="rotate(${m?-30:30} ${X(10)} 72)" fill="#3a86c4"/></g>`};
  return wrap("pa-whale",flip(0)+flip(1)+
   `<g class="pa-spout"><path d="M50 30 V13" fill="none" stroke="#8fd3ff" stroke-width="4.6" stroke-linecap="round"/><path d="M50 15 Q41 3 33 10 M50 15 Q59 3 67 10" fill="none" stroke="#8fd3ff" stroke-width="4" stroke-linecap="round"/><circle cx="30" cy="16" r="3" fill="#8fd3ff"/><circle cx="70" cy="16" r="3" fill="#8fd3ff"/></g>
    <path d="M50 26 C78 26 94 44 94 64 C94 82 76 94 50 94 C24 94 6 82 6 64 C6 44 22 26 50 26Z" fill="#4a9bd8" stroke="#2f78b5" stroke-width="2.2"/>
    <path d="M11 70 C19 88 35 94 50 94 C65 94 81 88 89 70 C81 80 65 85 50 85 C35 85 19 80 11 70Z" fill="#dff1ff"/>
    <path d="M40 90 Q50 92 60 90" fill="none" stroke="#b5d7ef" stroke-width="1.6" stroke-linecap="round"/>
    <ellipse cx="33" cy="39" rx="12" ry="5" transform="rotate(-24 33 39)" fill="#fff" opacity=".3"/>
    ${blush(20,80,69,"#ff9ab0")}
    ${eye(32,57,8.2,9.4,"#1d4f7a","#4a9bd8")}${eye(68,57,8.2,9.4,"#1d4f7a","#4a9bd8")}
    ${mouthU(50,72,15,"#1d4f7a",4.5)}`);
}
function lion(){
  let mane="";for(let i=0;i<12;i++){const a=i*Math.PI/6,x=(50+32*Math.cos(a)).toFixed(1),y=(54+32*Math.sin(a)).toFixed(1);mane+=`<circle cx="${x}" cy="${y}" r="12.5" fill="#c76a1a"/>`}
  const ear=x=>`<g class="pa-ear ${x<50?"l":"r"}"><circle cx="${x}" cy="24" r="10" fill="#e8a24a"/><circle cx="${x}" cy="25" r="5.2" fill="#f7c98a"/></g>`;
  return wrap("pa-lion",mane+`<circle cx="50" cy="54" r="36" fill="#d9822b"/>`+ear(25)+ear(75)+
   `<ellipse cx="50" cy="58" rx="28" ry="27" fill="#f6c46b"/>
    <ellipse cx="50" cy="71" rx="15" ry="11" fill="#fff1cf"/>
    <path d="M35 40 Q38 35 43 38 M65 40 Q62 35 57 38" fill="none" stroke="#a8641a" stroke-width="2" stroke-linecap="round" opacity=".7"/>
    ${blush(30,70,64,"#ff9a8a")}
    ${eye(38,52,6.2,7.2,"#6b3a12","#f6c46b")}${eye(62,52,6.2,7.2,"#6b3a12","#f6c46b")}
    <path d="M44 62 Q50 58 56 62 Q54 68 50 69 Q46 68 44 62Z" fill="#7a3b1d"/><ellipse cx="47.5" cy="61.5" rx="2" ry="1" fill="#fff" opacity=".5"/>
    <circle cx="42" cy="73" r="1" fill="#a8641a"/><circle cx="58" cy="73" r="1" fill="#a8641a"/>
    ${mouth(50,69,"#7a3b1d")}`);
}
const key=e=>String(e||"").replace(/\uFE0F/g,"").trim();
const ART={"🦊":fox,"🐼":panda,"🦄":unicorn,"🐯":tiger,"🦉":owl,"🐸":frog,"🐙":octopus,"🐢":turtle,"🐧":penguin,"🦋":butterfly,"🐋":whale,"🐳":whale,"🦁":lion};
const has=e=>!!ART[key(e)];
const svg=e=>{const f=ART[key(e)];return f?f():""};

/* ---------- movement for the new parts (wings, flippers, tentacles, the whale's spout) ---------- */
function injectCSS(){
  if($("#pa-more-css"))return;
  const st=document.createElement("style");st.id="pa-more-css";
  st.textContent=POSE_CSS+".pa [transform]{transform-box:view-box;transform-origin:0 0}"+
  ".pa .pa-wing{transform-box:fill-box;animation:paFlap 2.6s ease-in-out infinite}.pa .pa-wing.l{transform-origin:100% 50%}.pa .pa-wing.r{transform-origin:0% 50%;animation-delay:-.05s}"+
  "@keyframes paFlap{0%,68%,100%{transform:scaleX(1)}78%{transform:scaleX(.8)}88%{transform:scaleX(1)}}"+
  ".pa .pa-fin{transform-box:fill-box;transform-origin:50% 10%;animation:paFin 3.4s ease-in-out infinite}.pa .pa-fin.r{animation-delay:-.7s;animation-direction:reverse}"+
  "@keyframes paFin{0%,100%{transform:rotate(0)}50%{transform:rotate(7deg)}}"+
  ".pa .pa-tent{transform-box:fill-box;transform-origin:70% 0;animation:paTent 3.2s ease-in-out infinite}.pa .pa-tent.r{transform-origin:30% 0;animation-direction:reverse}"+
  "@keyframes paTent{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(5deg)}}"+
  ".pa .pa-spout{transform-box:fill-box;transform-origin:50% 100%;animation:paSpout 3.4s ease-in-out infinite}"+
  "@keyframes paSpout{0%,55%,100%{transform:scaleY(.72);opacity:.8}72%{transform:scaleY(1);opacity:1}}"+
  ".pa[data-mood=\"sad\"] .pa-spout,.pa[data-mood=\"sleepy\"] .pa-spout{animation:none;transform:scaleY(.4);opacity:.35}"+
  "body.reduce .pa *{animation:none!important}@media (prefers-reduced-motion:reduce){.pa *{animation:none!important}}";
  document.head.appendChild(st);
}

/* ---------- putting the picture where the emoji was ---------- */
function decorate(){
  if(!enabled())return;
  const v=$("#view");if(!v)return;
  $$(".ph-body",v).forEach(el=>{
    if(el.dataset.art)return;
    const t=(el.textContent||"").trim(),f=ART[key(t)];if(!f)return;
    el.dataset.art="1";
    el.innerHTML=f()+`<span class="pa-emo">${t}</span>`;
    const s=$(".pa",el);if(s)s.style.setProperty("--bd",(-Math.random()*5).toFixed(2)+"s"),s.style.setProperty("--ed",(-Math.random()*7).toFixed(2)+"s"),s.dataset.mood="happy";
  });
  syncMood();syncLight();shadows();watchPet();
}
let pend=0;
const later=()=>{if(pend)return;pend=setTimeout(()=>{pend=0;decorate()},30)};

/* ---------- light and shadow: the pet takes the room's light, and stands on a soft shadow ---------- */
function todNow(){
  if(window.__petTod)return window.__petTod;
  const r=$("#ph-room");if(r&&r.classList.contains("pw-night"))return "night";
  const h=new Date().getHours();
  return h>=20||h<6?"late":h>=17?"evening":h<9?"morning":"day";
}
function syncLight(){
  const t=todNow();let teddy="0";
  try{const g=window.GTPet;if(g&&g.P().owned&&g.P().owned.t_teddy)teddy="1"}catch(e){}
  $$("#view .pa").forEach(s=>{if(s.dataset.tod!==t)s.dataset.tod=t;if(s.dataset.teddy!==teddy)s.dataset.teddy=teddy});
}
function shadows(){
  if(!enabled())return;
  $$("#view .ph-stage").forEach(st=>{
    if(st.querySelector(":scope > .pa-shadow"))return;
    const s=document.createElement("span");s.className="pa-shadow";s.setAttribute("aria-hidden","true");st.appendChild(s);
  });
}
let watched=null;
function watchPet(){
  const p=$("#ph-pet");if(!p||p===watched)return;
  watched=p;let was=p.className;
  new MutationObserver(()=>{
    const c=p.className;
    if(/ph-eat/.test(c)&&!/ph-eat/.test(was)){
      let foods=[];try{foods=window.GTPet.ITEMS.filter(i=>i.cat==="food").map(i=>i.e)}catch(e){}
      const hit=$$("#ph-room .ph-fx").map(e=>e.textContent.trim()).find(t=>foods.includes(t));
      if(hit)$$("#view .pa .pp-food").forEach(el=>{el.textContent=hit});
    }
    if(/ph-sleep/.test(c)&&!/ph-sleep/.test(was))syncLight();
    was=c;
  }).observe(p,{attributes:true,attributeFilter:["class"]});
}

/* ---------- mood from the pet's needs ---------- */
function syncMood(){
  const g=window.GTPet;let low=100,rest=100;
  try{const p=g.P();["tum","fun","cln","rst"].forEach(k=>{const l=g.level(p,k);if(l<low)low=l;if(k==="rst")rest=l})}catch(e){return}
  const m=low<45?(rest===low?"sleepy":"sad"):"happy";
  $$("#view .pa").forEach(s=>{if(s.dataset.mood!==m)s.dataset.mood=m});
}

/* ---------- eyes that look around and follow a finger ---------- */
let px=null,py=null,pAt=0,raf=0,glance=[0,0],gAt=0;
function flipX(el){
  let s=1;
  for(let n=el;n&&n!==document.body;n=n.parentElement){
    const t=getComputedStyle(n).transform;
    if(t&&t!=="none"){const m=/matrix(?:3d)?\(([^)]+)\)/.exec(t);if(m&&parseFloat(m[1].split(",")[0])<0)s=-s}
  }
  return s;
}
function aim(){
  raf=0;
  const s=$("#ph-pet .pa");if(!s||reduced())return;
  const r=s.getBoundingClientRect();
  let ex=glance[0],ey=glance[1];
  if(px!==null&&Date.now()-pAt<4500){
    const dx=px-(r.left+r.width/2),dy=py-(r.top+r.height*.55),d=Math.hypot(dx,dy)||1,k=Math.min(1,d/160);
    ex=flipX(s)*dx/d*2.6*k;ey=dy/d*2.2*k;
  }
  s.style.setProperty("--ex",ex.toFixed(2));s.style.setProperty("--ey",ey.toFixed(2));
}
function ask(){if(!raf)raf=requestAnimationFrame(aim)}
function point(e){px=e.clientX;py=e.clientY;pAt=Date.now();ask()}
function wander(){
  if(reduced()||document.hidden)return;
  if(Date.now()-gAt>3200+Math.random()*3000){gAt=Date.now();glance=Math.random()<.35?[0,0]:[(Math.random()*2-1)*2.2,(Math.random()*2-1)*1.4];ask()}
}

/* ---------- Grown-ups, Settings: a switch back to emoji ---------- */
function injectSwitch(){
  const sec=$("#pl-sec");if(!sec||$("#pa-sw",sec)||!A()||!A().S)return;
  const on=enabled();
  sec.insertAdjacentHTML("beforeend",`<div class="switch" style="margin-top:8px"><span>Drawn pet pictures</span><button id="pa-sw" class="${on?"on":""}" type="button">${on?"On":"Off"}</button></div><p class="muted" style="margin-top:6px">Turn off to show the plain emoji pet. Takes effect the next time the Pet House opens.</p>`);
  $("#pa-sw").onclick=e=>{const s=A().S().settings;s.petArt=s.petArt===false;A().save();const b=e.currentTarget,on2=s.petArt!==false;b.textContent=on2?"On":"Off";b.classList.toggle("on",on2)};
}
function start(){
  injectCSS();
  const v=$("#view");if(!v)return;
  new MutationObserver(()=>{later();injectSwitch()}).observe(v,{childList:true,subtree:true});
  document.addEventListener("pointermove",point,{passive:true});
  document.addEventListener("pointerdown",point,{passive:true});
  setInterval(wander,1200);setInterval(syncMood,6000);setInterval(syncLight,6000);
  decorate();
}
window.GTPetSVG={has,svg,decorate,syncMood,all:()=>Object.keys(ART),light:t=>{window.__petTod=t||null;syncLight()}};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
