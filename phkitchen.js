/* Glimmer Trail: Kitchen and Washroom makeover. The Kitchen now looks like a real kitchen (fridge, counter, blender, stove, recipe board) and the Washroom like a real washroom (tub, sink, mirror, toothbrush shelf),
   and the things in them are real activities that teach how to make and do real things, with the pet cheering you on.
   KITCHEN: Snacks is now the fridge (it still opens the snack pop-up). The Mixing bowl makes Pancake batter. The Blender makes a Fruit smoothie. The Stove cooks Veggie soup. The Recipe board opens the Recipe Book, which also has a Sandwich to build.
   WASHROOM: the Bath is a tub (the bath trip works as before). The Sink teaches Washing hands (the right order, then scrub for 20 while you say the ABCs). The Shelf teaches Brushing teeth. The tall Mirror is still there.
   HOW IT PLAYS: a small picture card opens in the room above the pet, with one step at a time: pick the right ingredient, tap to stir, wait for it to cook, choose the safe thing to do. Wrong picks never cost anything: they say why, and you try again.
   Safety is part of the game: grown-ups do the stove and the sharp things, lids go on before the blender, pot handles point in, soup is blown on before it is tasted, hands are washed first.
   WHAT YOU GET: the pet eats what you made (its tummy fills, and it eats the real dish in the drawing), a sticker in the Recipe Book, and a Real Recipe that unlocks the first time you make something, written for a grown-up and child to try at home.
   No stars are paid: this is play and learning. It does add to the Pet Diary and friendship (petchar.js), and the Grown-ups log says "Cooked ...".
   Everything is drawn here (no downloads). Saved in d.kc = {done: {id: {n, last}}}. Loaded after petchar.js. The room's own props keep their names (Snacks, Mix, Soap, Bath, Mirror), so the pet's worries, likes and trips keep working.
   Close a card with the ✕ or Esc. To undo it, remove the script line in index.html. */
(function(){
"use strict";
const A=()=>window.GT_API,G=()=>window.GTPet,R=()=>window.GTRooms;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduced=()=>document.body.classList.contains("reduce")||(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const cname=()=>{try{return A().prof().name}catch(e){return "friend"}};
const plain=s=>String(s).replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF\uFE0F]/gu,"").trim();
const tone=(f,d)=>{try{A().tone(f,d||.18,.07)}catch(e){}};
const WALLC={wall_sky:"#bfe6ff",wall_sun:"#ffe9a8",wall_pink:"#ffd1e6",wall_meadow:"#c9efc0",wall_night:"#2b2559"};
const FLOORC={floor_wood:"#c8956a",floor_grass:"#7ccf6a",floor_rug:"#e8798a",floor_cloud:"#f4f8ff"};
const KITCHEN_AREA=2,WASH_AREA=3;

/* ---------------------------------- the drawings ---------------------------------- */
const INKC="#3b2f55";
const cabinet=(w,wood)=>`<rect x="2" y="38" width="${w-4}" height="36" rx="3" fill="${wood||"#c98f5a"}" stroke="#8a5a30" stroke-width="1.6"/><path d="M${w/2} 40v32" stroke="#8a5a30" stroke-width="1.4"/><circle cx="${w/2-5}" cy="54" r="1.8" fill="#ffd54a"/><circle cx="${w/2+5}" cy="54" r="1.8" fill="#ffd54a"/><rect x="4" y="72" width="${w-8}" height="2.4" fill="#6b4423"/><rect x="0" y="32" width="${w}" height="8" rx="2.5" fill="#f4ede2" stroke="#cdbfae" stroke-width="1.4"/>`;
const ART={
 fridge:{w:56,h:112,svg:`<svg viewBox="0 0 56 112" aria-hidden="true" focusable="false"><rect x="3" y="2" width="50" height="106" rx="6" fill="#eef2f7" stroke="#9aa7b8" stroke-width="1.8"/><path d="M3 38H53" stroke="#9aa7b8" stroke-width="1.8"/><rect x="9" y="16" width="3.6" height="15" rx="1.8" fill="#9aa7b8"/><rect x="9" y="46" width="3.6" height="24" rx="1.8" fill="#9aa7b8"/><rect x="26" y="52" width="11" height="13" rx="1" fill="#fde68a" stroke="#e0b94d" stroke-width=".8"/><circle cx="43" cy="60" r="3.6" fill="#f87171"/><path d="M25 78h16M25 83h11" stroke="#cbd5e1" stroke-width="2" stroke-linecap="round"/><rect x="9" y="108" width="6" height="3" rx="1.5" fill="#6b7280"/><rect x="41" y="108" width="6" height="3" rx="1.5" fill="#6b7280"/><circle cx="31" cy="26" r="2.6" fill="#60a5fa"/></svg>`},
 bowl:{w:56,h:74,svg:`<svg viewBox="0 0 56 74" aria-hidden="true" focusable="false">${cabinet(56)}<g class="kc-bowl"><path d="M9 20Q9 36 28 36Q47 36 47 20Z" fill="#6ec1e4" stroke="#2d86ad" stroke-width="1.8" stroke-linejoin="round"/><ellipse cx="28" cy="20" rx="19" ry="4.6" fill="#bfe6f7" stroke="#2d86ad" stroke-width="1.6"/><ellipse cx="28" cy="20.6" rx="15" ry="3.1" fill="#fff3c9"/><path d="M40 18L53 4" stroke="#b8860b" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="54" cy="3.4" rx="3.4" ry="2.1" transform="rotate(-48 54 3.4)" fill="#d9a441"/><circle cx="14" cy="31" r="1.2" fill="#fff" opacity=".8"/><circle cx="19" cy="34" r="1" fill="#fff" opacity=".8"/></g></svg>`},
 blender:{w:56,h:74,svg:`<svg viewBox="0 0 56 74" aria-hidden="true" focusable="false">${cabinet(56)}<g class="kc-blend"><rect x="15" y="22" width="26" height="12" rx="3" fill="#475569" stroke="#334155" stroke-width="1.2"/><circle cx="23" cy="28" r="2.2" fill="#ef4444"/><circle cx="31" cy="28" r="2.2" fill="#fbbf24"/><path d="M17 22L19 4H37L39 22Z" fill="#cdeffd" fill-opacity=".85" stroke="#6aa6c4" stroke-width="1.6" stroke-linejoin="round"/><circle cx="26" cy="15" r="3" fill="#f43f5e"/><circle cx="31.5" cy="17" r="2.6" fill="#a78bfa"/><circle cx="28" cy="10.5" r="2.4" fill="#fbbf24"/><rect x="17" y="0.5" width="22" height="5" rx="2" fill="#ef4444"/></g></svg>`},
 stove:{w:58,h:80,svg:`<svg viewBox="0 0 58 80" aria-hidden="true" focusable="false"><rect x="2" y="26" width="54" height="52" rx="3" fill="#e5e7eb" stroke="#9ca3af" stroke-width="1.6"/><rect x="0" y="22" width="58" height="8" rx="2" fill="#374151"/><ellipse cx="15" cy="26" rx="9" ry="2.4" fill="#111827" stroke="#ef4444" stroke-width="1"/><rect x="30" y="9" width="22" height="15" rx="3" fill="#cbd5e1" stroke="#64748b" stroke-width="1.5"/><rect x="28" y="6.5" width="26" height="4" rx="2" fill="#94a3b8"/><path d="M52 14h5" stroke="#64748b" stroke-width="2.6" stroke-linecap="round"/><path class="kc-steam" d="M37 5q-3-4 0-7M44 5q-3-4 0-7" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".9"/><circle cx="12" cy="37" r="2.6" fill="#374151"/><circle cx="22" cy="37" r="2.6" fill="#374151"/><circle cx="34" cy="37" r="2.6" fill="#374151"/><circle cx="44" cy="37" r="2.6" fill="#374151"/><rect x="8" y="45" width="42" height="26" rx="3" fill="#f8fafc" stroke="#9ca3af"/><rect x="12" y="50" width="34" height="15" rx="2" fill="#1f2937"/><rect x="12" y="46.4" width="34" height="2.4" rx="1.2" fill="#9ca3af"/></svg>`},
 board:{w:46,h:40,svg:`<svg viewBox="0 0 46 40" aria-hidden="true" focusable="false"><rect x="1" y="1" width="44" height="38" rx="4" fill="#9a6a3c"/><rect x="4" y="4" width="38" height="32" rx="2" fill="#1f4d3a"/><text x="23" y="17" text-anchor="middle" font-size="9" font-weight="800" fill="#fff" font-family="system-ui,sans-serif">MENU</text><path d="M9 22h28M9 28h20" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".75"/><text x="35" y="31" font-size="8">🥞</text></svg>`},
 tub:{w:96,h:68,svg:`<svg viewBox="0 0 96 68" aria-hidden="true" focusable="false"><path d="M6 26H90V42Q90 56 76 56H20Q6 56 6 42Z" fill="#fff" stroke="#9cc4e0" stroke-width="2.4"/><rect x="2" y="22" width="92" height="8" rx="4" fill="#fff" stroke="#9cc4e0" stroke-width="2.4"/><rect x="10" y="32" width="76" height="8" rx="3" fill="#bfe6ff" opacity=".75"/><circle cx="30" cy="16" r="6" fill="#fff" stroke="#bfe6ff" stroke-width="1.6"/><circle cx="42" cy="12" r="4.4" fill="#fff" stroke="#bfe6ff" stroke-width="1.6"/><circle cx="52" cy="17" r="5.4" fill="#fff" stroke="#bfe6ff" stroke-width="1.6"/><path d="M16 56q-3 8 3 10M80 56q3 8-3 10" stroke="#d4a017" stroke-width="3.4" stroke-linecap="round" fill="none"/><path d="M10 22V10q0-6 6-6h7" fill="none" stroke="#9aa7b8" stroke-width="3.4" stroke-linecap="round"/><circle cx="11" cy="7" r="3" fill="#ef4444"/><text x="64" y="23" font-size="15">🦆</text></svg>`},
 vanity:{w:60,h:80,svg:`<svg viewBox="0 0 60 80" aria-hidden="true" focusable="false"><rect x="4" y="38" width="52" height="40" rx="3" fill="#8ec5c0" stroke="#4e8f89" stroke-width="1.6"/><path d="M30 40v36" stroke="#4e8f89" stroke-width="1.4"/><circle cx="26" cy="56" r="1.8" fill="#ffd54a"/><circle cx="34" cy="56" r="1.8" fill="#ffd54a"/><rect x="0" y="32" width="60" height="8" rx="2.5" fill="#f4f4f5" stroke="#cbd5e1" stroke-width="1.4"/><ellipse cx="26" cy="33" rx="16" ry="3.4" fill="#e0f2fe" stroke="#94a3b8" stroke-width="1.2"/><path d="M26 31V17q0-5 6-5h4" fill="none" stroke="#9aa7b8" stroke-width="3.2" stroke-linecap="round"/><circle cx="20" cy="28" r="2" fill="#60a5fa"/><circle cx="32" cy="28" r="2" fill="#ef4444"/><rect x="46" y="18" width="8" height="14" rx="2.4" fill="#f9a8d4" stroke="#db6aa0" stroke-width="1.2"/><rect x="48.4" y="12" width="3.2" height="7" fill="#db6aa0"/><path d="M48 12h7" stroke="#db6aa0" stroke-width="2.2" stroke-linecap="round"/></svg>`},
 mirror:{w:40,h:100,svg:`<svg viewBox="0 0 40 100" aria-hidden="true" focusable="false"><rect x="4" y="2" width="32" height="82" rx="16" fill="#c08a52" stroke="#8a5a30" stroke-width="2"/><rect x="8" y="6" width="24" height="74" rx="12" fill="#dff4ff"/><path d="M12 24L20 12M12 38L27 19" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".85"/><path d="M14 84L8 98M26 84L32 98" stroke="#8a5a30" stroke-width="3.4" stroke-linecap="round"/></svg>`},
 shelf:{w:58,h:44,svg:`<svg viewBox="0 0 58 44" aria-hidden="true" focusable="false"><rect x="1" y="32" width="56" height="5" rx="2" fill="#9a7550"/><path d="M8 37v5M50 37v5" stroke="#6b4423" stroke-width="2.4" stroke-linecap="round"/><path d="M9 14h14l-2 18H11z" fill="#bfe6ff" stroke="#6aa6c4" stroke-width="1.4" stroke-linejoin="round"/><path d="M14 14L12 3" stroke="#3b82f6" stroke-width="2.8" stroke-linecap="round"/><path d="M19 14L21 4" stroke="#f472b6" stroke-width="2.8" stroke-linecap="round"/><rect x="30" y="24" width="18" height="8" rx="2.4" fill="#fff" stroke="#94a3b8" stroke-width="1.2"/><rect x="45" y="25.4" width="6" height="5.2" rx="1" fill="#22c55e"/><rect x="31" y="17" width="16" height="7" rx="1.5" fill="#5eead4" stroke="#2dd4bf" stroke-width="1"/></svg>`}
};
const artHTML=k=>{const a=ART[k];return a?`<span class="kc-art kc-${k}" style="--w:${a.w}">${a.svg}</span>`:""};
function kitchenBG(wall,floor){
  let cab="";for(let i=0;i<5;i++){if(i===2)continue;const x=i*80+2;cab+=`<rect x="${x}" y="14" width="76" height="62" rx="4" fill="#d9a066" stroke="#9a6a3c" stroke-width="2"/><path d="M${x+38} 16V74" stroke="#9a6a3c" stroke-width="1.6"/><circle cx="${x+32}" cy="62" r="2.4" fill="#ffd54a"/><circle cx="${x+44}" cy="62" r="2.4" fill="#ffd54a"/>`}
  let til="";for(let r=0;r<7;r++){til+=`<path d="M0 ${112+r*13.2}H400" stroke="#000" stroke-opacity=".09"/>`;for(let c=0;c<16;c++)til+=`<path d="M${c*25+(r%2?12:0)} ${112+r*13.2}v13.2" stroke="#000" stroke-opacity=".09"/>`}
  let ck="";for(let r=0;r<3;r++)for(let c=0;c<10;c++)if((r+c)%2)ck+=`<rect x="${c*40}" y="${206+r*32}" width="40" height="32" fill="#fff" opacity=".28"/>`;
  return `<rect width="400" height="300" fill="${wall}"/>${cab}<g transform="translate(150 22)"><rect width="100" height="86" rx="8" fill="#9a7550"/><rect x="7" y="7" width="86" height="72" rx="5" fill="#9fdcff"/><circle cx="66" cy="28" r="10" fill="#ffe27a"/><ellipse cx="32" cy="48" rx="18" ry="8" fill="#fff"/><path d="M50 7V79M7 43H93" stroke="#9a7550" stroke-width="4"/><path d="M-6 -2h22v92h-8q-4-40-14-40z" fill="#fca5a5"/><path d="M106 -2H84v92h8q4-40 14-40z" fill="#fca5a5"/></g><rect y="110" width="400" height="92" fill="#fff" opacity=".72"/>${til}<rect y="200" width="400" height="6" fill="#000" opacity=".15"/><rect y="206" width="400" height="94" fill="${floor}"/>${ck}<path d="M0 238H400M0 270H400" stroke="#000" stroke-opacity=".1" stroke-width="2"/>`;
}
function washBG(wall,floor){
  let til="";for(let r=0;r<8;r++){til+=`<path d="M0 ${114+r*11}H400" stroke="#6aa6c4" stroke-opacity=".2"/>`;for(let c=0;c<17;c++)til+=`<path d="M${c*25+(r%2?12:0)} ${114+r*11}v11" stroke="#6aa6c4" stroke-opacity=".2"/>`}
  let ck="";for(let r=0;r<3;r++)for(let c=0;c<10;c++)if((r+c)%2)ck+=`<rect x="${c*40}" y="${206+r*32}" width="40" height="32" fill="#7dd3fc" opacity=".35"/>`;
  return `<rect width="400" height="300" fill="${wall}"/><rect y="112" width="400" height="92" fill="#fff" opacity=".85"/>${til}<rect y="106" width="400" height="8" fill="#7dd3fc"/><g transform="translate(150 18)"><rect width="100" height="70" rx="8" fill="#fff" stroke="#bae6fd" stroke-width="4"/><rect x="7" y="7" width="86" height="56" rx="4" fill="#dff4ff"/><path d="M50 7V63M7 35H93" stroke="#fff" stroke-width="4"/><path d="M14 54Q34 22 70 16" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".8"/></g><g transform="translate(10 40)"><rect width="76" height="5" rx="2.5" fill="#94a3b8"/><rect x="8" y="5" width="26" height="34" rx="4" fill="#f9a8d4"/><rect x="42" y="5" width="26" height="30" rx="4" fill="#5eead4"/></g><rect y="200" width="400" height="6" fill="#000" opacity=".12"/><rect y="206" width="400" height="94" fill="#f1f9ff"/>${ck}<path d="M0 238H400M0 270H400" stroke="#000" stroke-opacity=".08" stroke-width="2"/>`;
}

/* ---------------------------------- the recipes ---------------------------------- */
const FRUIT={"🍌":"yellow","🍓":"red","🫐":"purple","🥭":"orange","🍎":"green"};
const P=(a)=>a.map(x=>({e:x[0],t:x[1],ok:!!x[2],why:x[3]||""}));
const RECIPES={
 pancakes:{e:"🥞",t:"Pancake Batter",at:"Mix",dish:"🥞",dishName:"pancakes",steps:[
  {k:"say",tx:"Chefs always wash their hands first. Then we mix the batter!",pic:()=>"🧼🙌",btn:"My hands are clean!"},
  {k:"pick",tx:"Crack an egg into the bowl.",pic:()=>"🥣",o:P([["🥚","Egg",1],["🥔","Potato",0,"Potatoes are for fries! We need an egg."],["🧅","Onion",0,"Onions are not for pancakes!"]])},
  {k:"pick",tx:"Now the flour.",pic:K=>"🥣"+K.added.join(""),o:P([["🌾","Flour",1],["🧂","Salt",0,"Too salty! We need flour."],["🍚","Rice",0,"Rice is not the right powder. Pancakes need flour."]])},
  {k:"pick",tx:"Pour in some milk.",pic:K=>"🥣"+K.added.join(""),o:P([["🥛","Milk",1],["🥤","Soda",0,"Fizzy soda is not for batter!"],["🍵","Tea",0,"Pancakes need milk."]])},
  {k:"tap",tx:"Stir, stir, stir!",e:"🥄",n:8,pic:K=>"🥣🌀",word:"Stir"},
  {k:"say",tx:"The pan on the stove is very hot. A grown-up pours the batter. Little chefs stay back and watch!",pic:()=>"🍳🔥",btn:"I will ask a grown-up"},
  {k:"wait",tx:"Sizzle… wait for the bubbles.",ms:3200,pic:()=>"🍳♨️"}],
  real:"Makes about 4. Mix 1 cup flour, 1 spoon sugar and a pinch of salt. Whisk in 1 egg and 1 cup milk. A grown-up heats a pan on medium, pours a spoonful of batter, and flips it when bubbles pop. Little chefs stir, and wait for the grown-up to cook."},
 smoothie:{e:"🥤",t:"Fruit Smoothie",at:"Blender",dish:"🥤",dishName:"a fruit smoothie",steps:[
  {k:"pick",tx:"Pick 3 fruits for the blender.",need:3,pic:K=>"🥤"+K.added.join(""),o:P([["🍌","Banana",1],["🍓","Strawberry",1],["🫐","Blueberry",1],["🥭","Mango",1],["🍎","Apple",1],["🥦","Broccoli",0,"Yummy in soup, but not in a fruit smoothie today!"]])},
  {k:"pick",tx:"Add something creamy.",pic:K=>"🥤"+K.added.join(""),o:P([["🥛","Milk",1],["🥣","Yogurt",1],["🧂","Salt",0,"Salt would taste yucky in a smoothie!"]])},
  {k:"pick",tx:"Safety first! What goes on before we blend?",pic:()=>"🥤❓",o:P([["🔒","Put the lid on",1],["▶️","Press blend",0,"Oops! Without the lid it would splash everywhere. Lid on first!"]])},
  {k:"tap",tx:"Hold on tight… press the button!",e:"🌀",n:6,pic:()=>"🥤💨",word:"Blend"},
  {k:"say",tx:"Switch it off and wait until the blades stop. Grown-ups pour it, so nobody touches the sharp blades.",pic:()=>"🥤✨",btn:"Pour it out!"}],
  real:"1 banana, a handful of berries or mango and 1 cup milk or yogurt. A grown-up blends it with the lid on tight, and everybody waits for the blades to stop before opening. Pour into a glass and sip."},
 soup:{e:"🍲",t:"Veggie Soup",at:"Stove",dish:"🍲",dishName:"veggie soup",steps:[
  {k:"say",tx:"The stove is HOT! In real life a grown-up does the stove. Little chefs pick the veggies and stir with help.",pic:()=>"🔥🍲",btn:"I will ask a grown-up"},
  {k:"pick",tx:"Pick 3 veggies for the pot.",need:3,pic:K=>"🍲"+K.added.join(""),o:P([["🥕","Carrot",1],["🥔","Potato",1],["🌽","Corn",1],["🍅","Tomato",1],["🍬","Candy",0,"Candy soup? No, no! Veggies make soup healthy."],["🍫","Chocolate",0,"Chocolate is not for soup!"]])},
  {k:"pick",tx:"Add water to cover the veggies.",pic:K=>"🍲"+K.added.join(""),o:P([["💧","Water",1],["🧃","Juice",0,"Juice would make it sweet and odd. Use water."],["🥤","Soda",0,"No soda in soup!"]])},
  {k:"pick",tx:"Turn the knob. How hot should it be?",pic:()=>"🍲🔥",o:P([["🔥","Medium",1],["🔥🔥🔥","High",0,"Too hot! It could boil over. Medium is just right."],["🕯️","Low",0,"Too slow! It would take forever. Try medium."]])},
  {k:"pick",tx:"Which way should the pot handle point?",pic:()=>"🍲↔️",o:P([["🔄","Inward, over the stove",1],["🚶","Out into the room",0,"Someone could bump it! Turn the handle in."]])},
  {k:"wait",tx:"Simmer, simmer… bloop, bloop.",ms:3600,pic:()=>"🍲♨️"},
  {k:"tap",tx:"Stir slowly.",e:"🥄",n:5,pic:()=>"🍲🌀",word:"Stir"},
  {k:"pick",tx:"The soup is steamy. What do we do before tasting?",pic:()=>"🍲🥄",o:P([["💨","Blow on it and wait",1],["😋","Eat it right away",0,"Ouch, too hot! We blow on it and wait."]])}],
  real:"Ask a grown-up to chop 1 carrot, 1 potato and a handful of corn. Simmer them in 4 cups water or broth on medium-low for 20 minutes, until the veggies are soft. Turn the pot handle inward, stir slowly, and blow on every spoonful before you taste it."},
 sandwich:{e:"🥪",t:"Build a Sandwich",at:"Recipes",dish:"🥪",dishName:"a sandwich",steps:[
  {k:"say",tx:"Wash your hands first. A grown-up slices the tomato. We build from the bottom up!",pic:()=>"🧼🍞",btn:"Let's build!"},
  {k:"seq",tx:"Tap the layers in order: bread, cheese, lettuce, tomato, then bread on top.",pic:K=>"🥪"+K.added.join(""),opts:[["b1","🍞","Bread"],["c","🧀","Cheese"],["l","🥬","Lettuce"],["t","🍅","Tomato"],["b2","🍞","Top bread"]],order:["b1","c","l","t","b2"],hint:["Bread goes on the bottom first.","Next, cheese goes on the bread.","Now the lettuce.","Then the tomato.","Last, the top slice of bread!"]}],
  real:"Wash hands. Lay one slice of bread, then cheese, lettuce and tomato slices (a grown-up cuts the tomato), then the top slice. Press gently, ask a grown-up to cut it in half, and eat it sitting down."},
 handwash:{e:"🧼",t:"Wash Your Hands",at:"Soap",dish:"",dishName:"",clean:1,steps:[
  {k:"seq",tx:"Tap the steps in the right order.",pic:K=>"🙌"+K.added.join(""),opts:[["w","💦","Wet"],["s","🧼","Soap"],["c","👏","Scrub"],["r","🚿","Rinse"],["d","🧻","Dry"]],order:["w","s","c","r","d"],hint:["First, wet your hands.","Next, add soap.","Now scrub!","Then rinse the soap off.","Last, dry your hands."]},
  {k:"tap",tx:"Scrub for 20! Tap once for each letter of the ABCs.",e:"👏",n:20,pic:K=>"🫧🙌🫧",word:"Scrub",abc:1}],
  real:"Wet your hands, add soap, scrub the fronts, backs, between the fingers and under the nails for 20 seconds (sing the ABCs), rinse well and dry with a clean towel. Do it before eating, after the bathroom and after playing outside."},
 teeth:{e:"🪥",t:"Brush Your Teeth",at:"Teeth",dish:"",dishName:"",clean:1,steps:[
  {k:"say",tx:"A dab of toothpaste the size of a pea is all you need!",pic:()=>"🪥🦷",btn:"Ready to brush!"},
  {k:"tap",tx:"Brush the top front teeth.",e:"🪥",n:5,pic:()=>"😁⬆️",word:"Brush"},
  {k:"tap",tx:"Brush the top back teeth.",e:"🪥",n:5,pic:()=>"😁⬆️",word:"Brush"},
  {k:"tap",tx:"Brush the bottom front teeth.",e:"🪥",n:5,pic:()=>"😁⬇️",word:"Brush"},
  {k:"tap",tx:"Brush the bottom back teeth.",e:"🪥",n:5,pic:()=>"😁⬇️",word:"Brush"},
  {k:"pick",tx:"All done! What do we do with the toothpaste foam?",pic:()=>"🦷🫧",o:P([["🚰","Spit it out and rinse",1],["😋","Swallow it",0,"No, no! Spit it out. Toothpaste is not for eating."]])}],
  real:"Brush for 2 minutes, in the morning and before bed: top front, top back, bottom front, bottom back and your tongue. Spit out the foam, rinse, and replace your toothbrush every 3 months."}
};
const ORDER=["pancakes","smoothie","soup","sandwich","handwash","teeth"];
const ABC="ABCDEFGHIJKLMNOPQRST";

/* ---------------------------------- state ---------------------------------- */
const data=()=>{const d=A().D();const k=d.kc||(d.kc={});k.done=k.done||{};return k};
const isDone=id=>{const k=data();return !!(k.done[id]&&k.done[id].n)};
function say(t){const e=$("#ph-say");if(e)e.textContent=t;try{const a=A();if(a&&a.readOn&&a.readOn()&&a.speak&&!(window.speechSynthesis&&window.speechSynthesis.speaking))a.speak(plain(t))}catch(err){}}
function speak(t){try{const a=A();if(a&&a.speak)a.speak(plain(t))}catch(e){}}
function autoSpeak(t){try{const a=A();if(a&&a.readOn&&a.readOn())speak(t)}catch(e){}}
function fx(list){const r=$("#ph-room");if(!r||!list)return;list.forEach((e,i)=>{const s=document.createElement("span");s.className="ph-fx";s.textContent=e;s.style.left=(34+Math.random()*32)+"%";s.style.animationDelay=(i*.12)+"s";r.appendChild(s);setTimeout(()=>s.remove(),1800)})}
function cls(c,ms){const el=$("#ph-pet");if(!el)return;el.classList.add(c);setTimeout(()=>el.classList.remove(c),ms||1200)}
const asleep=()=>{const p=$("#ph-pet");return !!(p&&p.classList.contains("ph-sleep"))};

/* ---------------------------------- decorating the rooms ---------------------------------- */
function colors(){
  let h={};try{h=(G().P().home)||{}}catch(e){}
  return {wall:WALLC[h.wall]||"#bfe6ff",floor:FLOORC[h.floor]||"#c8956a"};
}
const propEl=(panel,label)=>$$(".pm-prop",panel).find(b=>b.getAttribute("aria-label")===label);
function skin(el,art,left,bottom,top){
  if(!el||el.dataset.kc)return;el.dataset.kc="1";
  const pe=$(".pm-pe",el);if(pe)pe.innerHTML=artHTML(art);
  if(left!=null)el.style.left=left+"%";
  if(top!=null){el.style.top=top+"%";el.style.bottom=""}else if(bottom!=null){el.style.bottom=bottom+"%";el.style.top=""}
  el.classList.add("kc-prop");
}
function addProp(panel,i,j,label,art,left,bottom,top){
  if(propEl(panel,label))return;
  const b=document.createElement("button");b.type="button";b.className="pm-prop kc-prop";b.dataset.i=String(i);b.dataset.j=String(j);b.dataset.kc="1";
  b.style.left=left+"%";if(top!=null)b.style.top=top+"%";else b.style.bottom=bottom+"%";
  b.setAttribute("aria-label",label);
  b.innerHTML=`<span class="pm-pe">${artHTML(art)}</span><span class="pm-pl">${esc(label)}</span>`;
  panel.appendChild(b);
}
function decorate(){
  const room=$("#ph-room");if(!room||!room.querySelector(".pm-world"))return;
  room.style.setProperty("--kcu",(room.clientWidth/400||.9)+"px");
  const {wall,floor}=colors(),w=$(".pm-world.in",room);if(!w)return;
  const kit=$(".pm-kitchen",w),was=$(".pm-wash",w);
  if(kit&&!kit.dataset.kcbg){
    kit.dataset.kcbg="1";const s=$(".pm-bg svg",kit);if(s)s.innerHTML=kitchenBG(wall,floor);
    skin(propEl(kit,"Snacks"),"fridge",12,17);
    skin(propEl(kit,"Mix"),"bowl",31,17);
    addProp(kit,KITCHEN_AREA,90,"Blender","blender",49,17);
    addProp(kit,KITCHEN_AREA,91,"Stove","stove",67,17);
    addProp(kit,KITCHEN_AREA,92,"Recipes","board",40,null,26);
  }
  if(was&&!was.dataset.kcbg){
    was.dataset.kcbg="1";const s=$(".pm-bg svg",was);if(s)s.innerHTML=washBG(wall,floor);
    skin(propEl(was,"Bath"),"tub",30,17);
    skin(propEl(was,"Soap"),"vanity",60,17);
    skin(propEl(was,"Mirror"),"mirror",84,17);
    addProp(was,WASH_AREA,90,"Teeth","shelf",46,null,34);
  }
}
/* ---------------------------------- the card ---------------------------------- */
let K=null;
function layout(){
  if(!K||!K.el.isConnected)return;
  const room=$("#ph-room"),pet=$("#ph-pet");if(!room)return;
  const rr=room.getBoundingClientRect(),pr=(pet||room).getBoundingClientRect();
  const rw=rr.width,rh=rr.height,w=Math.min(rw*.94,440),left=(rw-w)/2,petTop=pr.top-rr.top;
  let maxH=Math.min(rh*.78,440),bottom=rh-(petTop-16);
  const avail=petTop-16-8;
  if(K.el.classList.contains("kc-xl"))maxH=Math.min(rh*.94,520);
  else if(avail>=170)maxH=Math.min(maxH,avail);else{maxH=Math.min(rh*.84,440);bottom=rh-(8+maxH)}
  const s=K.el.style;s.left=left+"px";s.width=w+"px";if(K.el.classList.contains("kc-xl")){s.top="6px";s.bottom="auto"}else{s.top="";s.bottom=Math.max(6,bottom)+"px"}s.maxHeight=maxH+"px";
}
function cleanup(){
  if(!K)return;clearInterval(K.iv);clearTimeout(K.tm);cancelAnimationFrame(K.raf);
  window.removeEventListener("resize",layout);document.removeEventListener("keydown",onKey,true);
  if(K.el.isConnected)K.el.remove();K=null;
}
function close(){if(!K)return;const el=K.el;if(reduced()){cleanup();return}el.classList.add("out");setTimeout(cleanup,160)}
function onKey(e){if(K&&e.key==="Escape"){e.preventDefault();e.stopPropagation();close()}}
function keep(){
  if(!K)return;if(!K.el.isConnected){cleanup();return}
  try{R().state.last=Date.now()}catch(e){}
  try{window.GTPetBrain.state.lastTouch=Date.now()}catch(e){}
}
function openCard(kind,extra){
  const room=$("#ph-room");if(!room||K)return null;
  const el=document.createElement("div");el.className="kc-card";el.setAttribute("role","dialog");el.setAttribute("aria-label","Kitchen activity");
  room.appendChild(el);
  K=Object.assign({el,kind,i:0,added:[],sel:[],cnt:0,seq:0,busy:false,iv:setInterval(keep,2500),tm:0,raf:0},extra||{});
  window.addEventListener("resize",layout);document.addEventListener("keydown",onKey,true);
  return K;
}
function head(title){return `<div class="kc-head"><span class="kc-title">${title}</span><button class="kc-x" type="button" aria-label="Close">✕</button></div>`}
function hookClose(){const x=$(".kc-x",K.el);if(x)x.onclick=close}
function startRecipe(id){
  const r=RECIPES[id];if(!r)return;
  if(K){cleanup()}
  if(!openCard("recipe",{id,r}))return;
  if(r.clean)K.el.classList.add("kc-xl");
  step();
}
function dotsHTML(){const n=K.r.steps.length;return Array.from({length:n},(_,i)=>`<i class="${i<K.i?"done":i===K.i?"on":""}"></i>`).join("")}
function frame(body,foot){
  K.el.innerHTML=head(`${K.r.e} ${esc(K.r.t)}`)+`<div class="kc-body">${body}</div><div class="kc-foot">${foot||""}</div>`;
  hookClose();layout();
}
function next(delay){
  if(!K)return;K.busy=true;
  K.tm=setTimeout(()=>{if(!K)return;K.i++;K.added=K.added;K.sel=[];K.cnt=0;K.seq=0;K.busy=false;step()},delay==null?(reduced()?200:650):delay);
}
function step(){
  if(!K)return;
  const r=K.r;
  if(K.i>=r.steps.length){finish();return}
  const s=r.steps[K.i],pic=typeof s.pic==="function"?s.pic(K):(s.pic||"");
  const prog=`<div class="kc-dots" aria-hidden="true">${dotsHTML()}</div>`;
  autoSpeak(s.tx);
  if(s.k==="say"){
    frame(`<div class="kc-pic" aria-hidden="true">${esc(pic)}</div><p class="kc-text">${esc(s.tx)}</p>`,`${prog}<button class="kc-btn snd" type="button" aria-label="Read to me">🔊</button><button class="kc-btn go" id="kc-go" type="button">${esc(s.btn||"OK")}</button>`);
    $("#kc-go",K.el).onclick=()=>{tone(620);next(60)};
  }else if(s.k==="pick"){
    const need=s.need||1;
    frame(`<div class="kc-pic" aria-hidden="true">${esc(pic)}</div><p class="kc-text" id="kc-tx">${esc(s.tx)}${need>1?` <b>(${K.sel.length} of ${need})</b>`:""}</p><div class="kc-opts n${Math.min(6,s.o.length)}">${s.o.map((o,i)=>`<button class="kc-opt" type="button" data-i="${i}"><span aria-hidden="true">${o.e}</span><small>${esc(o.t)}</small></button>`).join("")}</div>`,`${prog}<button class="kc-btn snd" type="button" aria-label="Read to me">🔊</button>`);
    $$(".kc-opt",K.el).forEach(b=>b.onclick=()=>{
      if(K.busy||b.disabled)return;
      const o=s.o[+b.dataset.i],t=$("#kc-tx",K.el);
      if(o.ok){
        b.classList.add("ok");b.disabled=true;K.sel.push(+b.dataset.i);K.added.push(o.e);tone(520+K.sel.length*90);fx(["✨"]);
        if(K.sel.length>=need){$$(".kc-opt",K.el).forEach(x=>x.disabled=true);if(t)t.textContent="Yes! "+(need>1?"Great picks!":o.t+"!");autoSpeak("Yes!");cls("ph-play",900);next()}
        else{const pc=$(".kc-pic",K.el);if(pc)pc.textContent=(typeof s.pic==="function"?s.pic(K):s.pic);if(t)t.innerHTML=esc(s.tx)+" <b>("+K.sel.length+" of "+need+")</b>"}
      }else{
        b.classList.add("no");b.disabled=true;tone(280);
        if(t)t.textContent=o.why||"Not this one. Try another!";autoSpeak(o.why||"Try another!");
      }
    });
  }else if(s.k==="tap"){
    frame(`<div class="kc-pic" aria-hidden="true">${esc(pic)}</div><p class="kc-text">${esc(s.tx)}</p>${s.abc?`<div class="kc-abc" id="kc-abc" aria-hidden="true">${ABC.split("").map(c=>`<i>${c}</i>`).join("")}</div>`:""}<button class="kc-big" id="kc-tap" type="button"><span aria-hidden="true">${s.e}</span><b id="kc-cnt">0 / ${s.n}</b></button>`,`${prog}<button class="kc-btn snd" type="button" aria-label="Read to me">🔊</button>`);
    $("#kc-tap",K.el).onclick=()=>{
      if(K.busy)return;K.cnt++;
      const c=$("#kc-cnt",K.el);if(c)c.textContent=K.cnt+" / "+s.n;
      if(s.abc){const L=$$("#kc-abc i",K.el);if(L[K.cnt-1])L[K.cnt-1].classList.add("on")}
      tone(380+K.cnt*28,.1);if(K.cnt%3===0)fx([s.e]);
      const b=$("#kc-tap",K.el);b.classList.remove("hit");void b.offsetWidth;b.classList.add("hit");
      if(K.cnt>=s.n){K.busy=true;const t=$(".kc-text",K.el);if(t)t.textContent="Done! "+(s.word||"Nice")+" complete!";cls("ph-play",900);fx(["🎉"]);next()}
    };
  }else if(s.k==="seq"){
    const opts=s.opts.map((o,i)=>({o,i})).sort((a,b)=>((a.i*7+3)%s.opts.length)-((b.i*7+3)%s.opts.length));
    frame(`<div class="kc-pic" aria-hidden="true" id="kc-pic">${esc(pic)}</div><p class="kc-text" id="kc-tx">${esc(s.tx)}</p><div class="kc-opts n${Math.min(6,s.opts.length)}">${opts.map(({o})=>`<button class="kc-opt" type="button" data-id="${o[0]}"><span aria-hidden="true">${o[1]}</span><small>${esc(o[2])}</small></button>`).join("")}</div>`,`${prog}<button class="kc-btn snd" type="button" aria-label="Read to me">🔊</button>`);
    $$(".kc-opt",K.el).forEach(b=>b.onclick=()=>{
      if(K.busy||b.disabled)return;
      const t=$("#kc-tx",K.el);
      if(b.dataset.id===s.order[K.seq]){
        b.classList.add("ok");b.disabled=true;
        const o=s.opts.find(x=>x[0]===b.dataset.id);K.added.push(o[1]);K.seq++;tone(500+K.seq*80);fx(["✨"]);
        const pc=$("#kc-pic",K.el);if(pc)pc.textContent=typeof s.pic==="function"?s.pic(K):s.pic;
        if(K.seq>=s.order.length){K.busy=true;if(t)t.textContent="Perfect order!";autoSpeak("Perfect order!");cls("ph-play",900);next()}
        else if(t)t.textContent=s.tx
      }else{
        tone(280);if(t)t.textContent=s.hint[K.seq];autoSpeak(s.hint[K.seq]);b.classList.add("shake");setTimeout(()=>b.classList.remove("shake"),400);
      }
    });
  }else if(s.k==="wait"){
    frame(`<div class="kc-pic wob" aria-hidden="true">${esc(pic)}</div><p class="kc-text">${esc(s.tx)}</p><div class="kc-prog"><i id="kc-pg"></i></div>`,`${prog}<button class="kc-btn snd" type="button" aria-label="Read to me">🔊</button>`);
    K.busy=true;const t0=performance.now(),ms=reduced()?600:s.ms;
    const tick=()=>{if(!K)return;const f=Math.min(1,(performance.now()-t0)/ms),b=$("#kc-pg",K.el);if(b)b.style.width=Math.round(f*100)+"%";if(f<1)K.raf=requestAnimationFrame(tick);else{K.busy=false;K.i++;K.sel=[];K.cnt=0;step()}};
    K.raf=requestAnimationFrame(tick);
  }
  const sn=$(".snd",K.el);if(sn)sn.onclick=()=>speak(s.tx);
}
/* ---------- eating, finishing and remembering ---------- */
function fillTummy(){
  try{const p=G().P();if(p&&p.t&&typeof p.t.tum==="number"){p.t.tum=Date.now()}}catch(e){}
}
function petEats(dish){
  const pet=$("#ph-pet");if(!pet)return;
  const food=$(".pp-food",pet);if(food)food.textContent=dish;
  pet.classList.add("ph-eat");setTimeout(()=>pet.classList.remove("ph-eat"),2600);
}
function finish(){
  const r=K.r,id=K.id,d=A().D(),k=data(),rec=k.done[id]||(k.done[id]={n:0,last:""}),first=!rec.n;
  rec.n++;rec.last=new Date().toISOString().slice(0,10);
  try{A().save()}catch(e){}
  if(window.GTLog)window.GTLog.add(r.clean?"pet_clean":"pet_cook",r.t,{id});
  try{A().confetti();A().tone(784,.5,.1)}catch(e){}
  let line;
  if(r.dish){
    let extra="";
    if(id==="smoothie"){const cs=K.added.filter(e=>FRUIT[e]).map(e=>FRUIT[e]);if(cs.length)extra=" It is "+cs.slice(0,3).join(", ")+"!"}
    line="You made "+r.dishName+"!"+extra;
    petEats(r.dish);fillTummy();
    setTimeout(()=>{say("Yum! "+r.dishName.replace(/^./,m=>m.toUpperCase())+" is so good, "+cname()+"!");fx(["😋","💛","✨"])},500);
  }else{
    line=id==="handwash"?"Squeaky clean hands!":"Sparkly clean teeth!";
    cls("ph-love",1500);fx(["✨","🫧","💛"]);
    setTimeout(()=>say(line+" Thank you for showing me, "+cname()+"!"),500);
  }
  frame(`<div class="kc-pic big" aria-hidden="true">${r.dish||r.e}${r.dish?"✨":"✨"}</div><p class="kc-text"><b>${esc(line)}</b></p>${first?`<div class="kc-sticker">🏅 New sticker in the Recipe Book!</div>`:""}<div class="kc-real"><b>📖 Try it for real</b><p>${esc(r.real)}</p></div>`,`<button class="kc-btn" id="kc-again" type="button">↻ Again</button><button class="kc-btn go" id="kc-done" type="button">Done</button>`);
  autoSpeak(line);
  $("#kc-done",K.el).onclick=close;
  $("#kc-again",K.el).onclick=()=>startRecipe(id);
}
/* ---------- the recipe book ---------- */
function openBook(){
  if(K)return;
  if(!openCard("book",{}))return;
  const k=data();
  K.el.innerHTML=head("📖 Recipe Book")+`<div class="kc-body"><p class="kc-text small">Make it here, then try it for real with a grown-up!</p>`+ORDER.map(id=>{
    const r=RECIPES[id],rec=k.done[id],did=rec&&rec.n;
    return `<div class="kc-rec"><div class="kc-rhead"><span aria-hidden="true">${r.e}</span><b>${esc(r.t)}</b>${did?`<span class="kc-badge">🏅 ${rec.n}×</span>`:""}<button class="kc-btn go sm" type="button" data-r="${id}">Play</button></div><p class="kc-rtip">${did?"📖 "+esc(r.real):"Make it once to unlock the real recipe."}</p></div>`}).join("")+`</div><div class="kc-foot"><button class="kc-btn" id="kc-done" type="button">Close</button></div>`;
  hookClose();$("#kc-done",K.el).onclick=close;
  $$("[data-r]",K.el).forEach(b=>b.onclick=()=>startRecipe(b.dataset.r));
  layout();
}
/* ---------------------------------- tapping things ---------------------------------- */
const HANDLED={Mix:"pancakes",Blender:"smoothie",Stove:"soup",Soap:"handwash",Teeth:"teeth",Recipes:"book",Snacks:"feed"};
function onClick(ev){
  const b=ev.target&&ev.target.closest&&ev.target.closest(".pm-prop");
  if(!b)return;
  const label=b.getAttribute("aria-label")||"",what=HANDLED[label];if(!what)return;
  const panel=b.closest(".pm-panel");
  if(!panel||!(panel.classList.contains("pm-kitchen")||panel.classList.contains("pm-wash")))return;
  if(asleep())return;
  if(!b.dataset.kc)return;
  ev.stopPropagation();ev.preventDefault();
  if(K)return;
  const r=R(),tx=(+b.dataset.i||0)+(parseFloat(b.style.left)||50)/100;
  const go=()=>{
    if(what==="feed"){try{r.act({act:"feed"})}catch(e){}return}
    if(what==="book")openBook();else startRecipe(what);
  };
  if(r&&r.walkTo&&r.state){
    const side=r.state.pf[r.state.place]<=tx?-1:1;r.state.last=Date.now();
    r.walkTo(tx+side*.1,go);
  }else go();
}
function css(){
  if(document.getElementById("kc-css"))return;
  const s=document.createElement("style");s.id="kc-css";
  s.textContent=
  ".kc-art{display:block;width:calc(var(--kcu,.9px)*var(--w));pointer-events:none;filter:drop-shadow(0 3px 2px rgba(0,0,0,.18))}.kc-art svg{display:block;width:100%;height:auto;overflow:visible}"+
  ".kc-prop:active .kc-art{transform:scale(1.05)}.kc-steam{animation:kcSteam 2.4s ease-in-out infinite}@keyframes kcSteam{0%,100%{opacity:.2;transform:translateY(2px)}50%{opacity:.95;transform:translateY(-2px)}}"+
  ".kc-card{position:absolute;z-index:36;display:flex;flex-direction:column;background:#fffaf0;border:4px solid "+INKC+";border-radius:22px;box-shadow:0 7px 0 rgba(59,47,85,.28),0 18px 30px rgba(59,47,85,.25);overflow:hidden;animation:kcPop .28s cubic-bezier(.2,1.4,.4,1) both;transform-origin:50% 100%;text-align:center}.kc-card.out{animation:kcOut .16s ease-in both}"+
  ".kc-head{flex:0 0 auto;display:flex;align-items:center;gap:8px;padding:6px 8px 6px 14px;background:linear-gradient(180deg,#ffb454,#fb923c);color:#fff;font-weight:900;font-size:1.02rem}.kc-title{flex:1;min-width:0;text-align:left;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-shadow:0 2px 0 rgba(0,0,0,.2)}"+
  ".kc-x{flex:0 0 auto;width:34px;height:34px;min-height:0;padding:0;border-radius:50%;border:3px solid "+INKC+";background:#fff;color:"+INKC+";font-weight:900;font-size:1rem;line-height:1}"+
  ".kc-body{flex:1 1 auto;min-height:0;overflow-y:auto;padding:8px 14px}.kc-pic{font-size:2.8rem;line-height:1.15;margin:2px 0 6px;word-break:keep-all}.kc-pic.big{font-size:3.4rem}.kc-pic.wob{animation:kcWob 1s ease-in-out infinite}"+
  ".kc-text{margin:0 0 8px;font-size:1.05rem;font-weight:800;line-height:1.35;color:"+INKC+"}.kc-text.small{font-size:.9rem;font-weight:700}"+
  ".kc-foot{flex:0 0 auto;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 10px 10px}.kc-dots{display:flex;gap:5px;flex:1;justify-content:flex-start}.kc-dots i{width:9px;height:9px;border-radius:50%;background:#d9d1ee}.kc-dots i.on{background:#fb923c}.kc-dots i.done{background:#8b5cf6}"+
  ".kc-btn{min-width:48px;min-height:46px;padding:0 14px;border:3px solid "+INKC+";border-radius:16px;background:#fff;box-shadow:0 4px 0 "+INKC+";font-size:1rem;font-weight:900;color:"+INKC+"}.kc-btn.go{background:#ffd54a}.kc-btn.sm{min-height:36px;padding:0 10px;font-size:.85rem;box-shadow:0 3px 0 "+INKC+"}.kc-btn:active,.kc-opt:active,.kc-big:active{transform:translateY(3px);box-shadow:0 1px 0 "+INKC+"}"+
  ".kc-opts{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:8px}.kc-opts.n2{grid-template-columns:repeat(2,1fr)}.kc-opts.n5{grid-template-columns:repeat(3,1fr)}"+
  ".kc-opt{min-height:72px;padding:6px 2px;border:3px solid "+INKC+";border-radius:16px;background:#fff;box-shadow:0 4px 0 "+INKC+";display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;font-weight:900;color:"+INKC+"}.kc-opt span{font-size:1.9rem;line-height:1.1}.kc-opt small{font-size:.74rem;font-weight:900;line-height:1.1}.kc-opt.ok{background:#bbf7d0}.kc-opt.no{background:#fee2e2;opacity:.55}.kc-opt.shake{animation:kcShake .35s}"+
  ".kc-big{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;width:132px;height:132px;margin:6px auto;border-radius:50%;border:4px solid "+INKC+";background:#ffd54a;box-shadow:0 6px 0 "+INKC+";font-weight:900;color:"+INKC+"}.kc-big span{font-size:3rem;line-height:1}.kc-big.hit{animation:kcHit .18s}"+
  ".kc-abc{display:flex;flex-wrap:wrap;gap:3px;justify-content:center;margin:2px 0 4px}.kc-abc i{font-style:normal;font-weight:900;font-size:.8rem;width:18px;height:20px;border-radius:5px;background:#e9e1fb;color:#7a6e94}.kc-abc i.on{background:#fb923c;color:#fff}"+
  ".kc-prog{height:16px;margin:8px 8px 4px;border-radius:99px;background:#e9e1fb;overflow:hidden;border:2px solid "+INKC+"}.kc-prog i{display:block;height:100%;width:0;background:linear-gradient(90deg,#ffd54a,#fb923c)}"+
  ".kc-sticker{display:inline-block;margin:4px 0;padding:6px 14px;border-radius:99px;background:#fef3c7;border:2px solid #f59e0b;font-weight:900;color:#b45309}.kc-real{margin-top:8px;padding:8px 12px;border-radius:14px;background:#f0fdf4;border:2px dashed #86efac;text-align:left}.kc-real p{margin:4px 0 0;font-size:.88rem;font-weight:700;line-height:1.35}"+
  ".kc-rec{margin:8px 0;padding:8px 10px;border-radius:14px;background:#fff;border:2px solid #eadfc9;text-align:left}.kc-rhead{display:flex;align-items:center;gap:8px}.kc-rhead span:first-child{font-size:1.6rem}.kc-rhead b{flex:1}.kc-badge{font-weight:900;color:#b45309;font-size:.85rem}.kc-rtip{margin:6px 0 0;font-size:.82rem;font-weight:700;color:#5b5075;line-height:1.35}"+
  "@keyframes kcPop{0%{opacity:0;transform:scale(.6)}100%{opacity:1;transform:scale(1)}}@keyframes kcOut{to{opacity:0;transform:scale(.7)}}@keyframes kcWob{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(3deg)}}@keyframes kcShake{0%,100%{transform:none}25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}@keyframes kcHit{0%{transform:scale(1)}50%{transform:scale(.92)}100%{transform:scale(1)}}"+
  "body.reduce .kc-card,body.reduce .kc-steam,body.reduce .kc-pic{animation:none}@media (prefers-reduced-motion:reduce){.kc-card,.kc-steam,.kc-pic{animation:none}}"+
  "@media (max-width:420px){.kc-pic{font-size:2.3rem}.kc-text{font-size:.98rem}.kc-opt{min-height:64px}.kc-opt span{font-size:1.6rem}.kc-big{width:112px;height:112px}}";
  document.head.appendChild(s);
}
let tm=0,ro=null;
function sweep(){
  decorate();
  const room=$("#ph-room");
  if(room&&ro&&ro.__room!==room){ro.disconnect();ro.observe(room);ro.__room=room}
}
function start(){
  css();
  try{const T=window.GTPetBrain&&window.GTPetBrain.world&&window.GTPetBrain.world.tags;if(T){T.Blender=["food","fun"];T.Stove=["food","learn"];T.Recipes=["learn","food"];T.Teeth=["clean","look"];T.Snacks=T.Snacks||["food"]}}catch(e){}
  document.addEventListener("click",onClick,true);
  if(window.ResizeObserver){ro=new ResizeObserver(()=>{const r=$("#ph-room");if(r)r.style.setProperty("--kcu",(r.clientWidth/400||.9)+"px");layout()})}
  const v=document.getElementById("view");
  if(v)new MutationObserver(()=>{clearTimeout(tm);tm=setTimeout(sweep,100)}).observe(v,{childList:true,subtree:true});
  sweep();
}
window.GTKitchen={start:startRecipe,book:openBook,close,RECIPES,ART,kitchenBG,washBG,decorate,state:()=>K};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
