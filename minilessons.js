/* Glimmer Trail: Mini Lessons. Short, gentle lessons that sit inside learning paths, and two new paths made from them.
   - Kitchen Helper: wash up, kitchen safety, fridge or cupboard, set the table, make a sandwich, kitchen maths.
   - Healthy Habits: every day foods, water, brushing teeth, stopping germs, bedtime, moving (plus the Stretch quest).
   - Each lesson is a few cards. A card is one of three kinds: pick the right answer, sort things into two groups, or tap steps in order.
     Cards are written for the age band (Seedlings get fewer, shorter ones; Explorers get a few extra). Choices and items are shuffled every time.
   - Gentle by design: no timers, no lives, no score that goes down. A wrong tap shakes and says to try again; a right one says why. Everything can be read aloud.
   - After a right answer the Next button moves on by itself, with a thin line showing the time left (Stay holds it). It follows the "Move on by itself" setting.
   - Finishing a lesson once marks it done in the path (the Lesson complete popup then offers the next one). The first time gives +1 star. Replays are always open and
     tell you when you did better than last time ("1% better"). Saved in d.minis (how many times, and the fewest slips).
   - Health and safety lines follow public guidance (handwashing, two minutes of brushing twice a day, covering coughs and sneezes). They are for children, not medical advice.
   - More lessons can be added with GTMini.add({id,title,e,why,dom,cards}) and a path can use their ids. Loaded after timematch.js. */
(function(){
"use strict";
const A=()=>window.GT_API;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const band=()=>{try{return A().band()}catch(e){return "p"}};
const D=()=>A().D(),save=()=>{try{A().save()}catch(e){}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const reduced=()=>document.body.classList.contains("reduce")||(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const say=t=>{try{if(A().readOn&&A().readOn())A().speak(String(t).replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/gu,""))}catch(e){}};
const tone=f=>{try{A().tone(f,.12,.06)}catch(e){}};
const sfx=(k,...a)=>{try{if(window.GTAudio&&window.GTAudio[k])window.GTAudio[k](...a)}catch(e){}};
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const autoOn=()=>{try{return A().S().settings.autoNext!==false}catch(e){return true}};
const speaking=()=>{try{return !!(window.speechSynthesis&&window.speechSynthesis.speaking)}catch(e){return false}};
const CFG={autoS:3600,autoO:2800,longExtra:1200,sortGap:700};
const MINIS={};let CUR=null,tms=[];
const later=(f,ms)=>{const t=setTimeout(f,ms);tms.push(t);return t};
const stopAll=()=>{tms.forEach(clearTimeout);tms=[]};
const M=()=>{const d=D();d.minis=d.minis||{};return d.minis};
const recOf=id=>M()[id]||null;
const LESSONS=[{"id": "kh_wash", "title": "Wash up first", "e": "🧼", "why": "Wash your hands the right way before you cook.", "dom": "skills", "cards": [{"t": "pick", "q": "When do we wash our hands for cooking?", "e": "🧼", "o": ["Before we start", "Only if they look dirty", "After we eat"], "why": "Wash first, so no germs get in the food.", "b": "spe"}, {"t": "order", "q": "Put the hand-washing steps in order.", "steps": [["💦", "Wet your hands"], ["🧼", "Add soap"], ["🙌", "Scrub for 20 seconds"], ["🚿", "Rinse off the soap"], ["🧻", "Dry your hands"]], "why": "Scrub for as long as it takes to sing Happy Birthday twice.", "b": "spe"}, {"t": "sort", "q": "Do we wash our hands after…?", "bins": [["🧼", "Yes, wash"], ["🙂", "No need"]], "items": [["🥚", "Cracking an egg", 0, "Raw egg can have germs."], ["🐕", "Petting the dog", 0, "Pets carry germs on their fur."], ["🤧", "Blowing my nose", 0, "Germs go on our hands."], ["📖", "Reading a book", 1], ["☁️", "Looking at the sky", 1], ["🎵", "Listening to music", 1]], "why": "Wash after raw food, pets and your nose.", "n": {"s": 4, "p": 5, "e": 6}, "b": "spe"}, {"t": "pick", "q": "How long should we scrub?", "e": "⏱️", "o": ["About 20 seconds", "1 second", "10 minutes"], "why": "20 seconds is long enough to wash the germs away.", "b": "pe"}]}, {"id": "kh_safe", "title": "Kitchen safety", "e": "🔥", "why": "Know what a grown-up does, and what you can help with.", "dom": "skills", "cards": [{"t": "sort", "q": "Ask a grown-up, or can I help?", "bins": [["🧑‍🍳", "Ask a grown-up"], ["🙋", "I can help"]], "items": [["🔥", "The stove", 0, "The stove gets very hot."], ["🔪", "A sharp knife", 0, "Knives can cut you."], ["♨️", "The hot oven", 0, "Ovens stay hot for a long time."], ["🫖", "A hot kettle", 0, "Hot water can burn."], ["🥬", "Tearing lettuce", 1], ["🍌", "Peeling a banana", 1], ["🥣", "Stirring cold yogurt", 1], ["🍽️", "Carrying a plastic plate", 1]], "why": "Hot things and sharp things need a grown-up.", "n": {"s": 6, "p": 6, "e": 8}, "b": "spe"}, {"t": "pick", "q": "A pot handle sticks out over the edge. What do we do?", "e": "🍳", "o": ["Tell a grown-up", "Grab it", "Bump it with my hand"], "why": "A grown-up can turn it safely so nothing spills.", "b": "spe"}, {"t": "pick", "q": "You smell smoke or see a fire. What do you do?", "e": "🚒", "o": ["Tell a grown-up and go to a safe place", "Hide in my room", "Try to fix it myself"], "why": "Tell a grown-up and get to safety. Never try to fix a fire yourself.", "b": "spe"}]}, {"id": "kh_fridge", "title": "Fridge or cupboard?", "e": "🧊", "why": "Sort food into the fridge or the cupboard.", "dom": "skills", "cards": [{"t": "sort", "q": "Where does it go?", "bins": [["🧊", "Fridge"], ["🗄️", "Cupboard"]], "items": [["🥛", "Milk", 0], ["🧀", "Cheese", 0], ["🥬", "Lettuce", 0], ["🧈", "Butter", 0], ["🥣", "Cereal", 1], ["🍝", "Pasta", 1], ["🍚", "Rice", 1], ["🥫", "Canned beans", 1]], "why": "Foods that spoil easily stay cold in the fridge.", "n": {"s": 6, "p": 6, "e": 8}, "b": "spe"}, {"t": "pick", "q": "Why do some foods go in the fridge?", "e": "🧊", "o": ["The cold keeps them fresh longer", "So they look pretty", "So they can hide"], "why": "Cold slows down the germs that make food go bad.", "b": "pe"}]}, {"id": "kh_table", "title": "Set the table", "e": "🍽️", "why": "Plates, forks, spoons and counting.", "dom": "skills", "cards": [{"t": "order", "q": "Set the table in order.", "steps": [["🍽️", "Put a plate at each seat"], ["🍴", "Put a fork on the left"], ["🥄", "Put a spoon on the right"], ["🥤", "Add a cup"]], "why": "Now everyone is ready to eat!", "b": "spe"}, {"t": "pick", "q": "There are 3 of us. How many plates?", "e": "🍽️", "o": ["3", "2", "5"], "why": "One plate for each of us: 1, 2, 3.", "b": "s"}, {"t": "pick", "q": "There are 4 of us. How many plates and forks in all?", "e": "🍴", "o": ["8", "4", "6"], "why": "4 plates and 4 forks make 8.", "b": "p"}, {"t": "pick", "q": "There are 6 of us. How many plates, forks and cups in all?", "e": "🥤", "o": ["18", "12", "16"], "why": "6 + 6 + 6 = 18.", "b": "e"}]}, {"id": "kh_sandwich", "title": "Make a sandwich", "e": "🥪", "why": "Put the steps in order and make lunch with care.", "dom": "skills", "cards": [{"t": "order", "q": "Make a sandwich. What comes first, next, last?", "steps": [["🧼", "Wash your hands"], ["🍞", "Put a slice of bread on a plate"], ["🧀", "Add your filling"], ["🍞", "Put the top slice on"], ["🔪", "Ask a grown-up to cut it"]], "why": "A grown-up does the cutting. Enjoy!", "b": "spe"}, {"t": "pick", "q": "Your friend has a nut allergy. What do you do?", "e": "🥜", "o": ["Make something without nuts", "Give just a tiny bit", "Say it is fine"], "why": "Allergies can be serious. Always ask what is safe to eat.", "b": "pe"}]}, {"id": "kh_math", "title": "Kitchen maths", "e": "🥄", "why": "Count, double and share in the kitchen.", "dom": "mind", "cards": [{"t": "pick", "q": "How many strawberries?", "e": "🍓🍓🍓🍓", "o": ["4", "3", "5"], "why": "1, 2, 3, 4. Four strawberries!", "b": "s"}, {"t": "pick", "q": "Count the spoons.", "e": "🥄🥄🥄", "o": ["3", "2", "4"], "why": "1, 2, 3. Three spoons!", "b": "s"}, {"t": "pick", "q": "A recipe needs 2 eggs. You make it twice. How many eggs?", "e": "🥚", "o": ["4", "2", "3"], "why": "2 and 2 more make 4.", "b": "p"}, {"t": "pick", "q": "4 pancakes need 1 cup of flour. How many cups for 12 pancakes?", "e": "🥞", "o": ["3", "2", "4"], "why": "12 is 3 groups of 4, so 3 cups.", "b": "e"}, {"t": "pick", "q": "A pizza is cut in half. Then each half is cut in half. How many pieces?", "e": "🍕", "o": ["4", "3", "2"], "why": "2 halves, each cut in 2, make 4 pieces.", "b": "pe"}]}, {"id": "hh_plate", "title": "Every day foods", "e": "🍎", "why": "Sort foods for every day and for sometimes.", "dom": "body", "cards": [{"t": "sort", "q": "Every day food, or sometimes food?", "bins": [["🍎", "Every day"], ["🍰", "Sometimes"]], "items": [["🍎", "Apple", 0], ["🥕", "Carrot", 0], ["🥦", "Broccoli", 0], ["🍌", "Banana", 0], ["🍰", "Cake", 1], ["🍬", "Candy", 1], ["🍩", "Donut", 1], ["🍟", "Fries", 1]], "why": "Fruits and veggies help us grow. Treats are fine sometimes!", "n": {"s": 4, "p": 6, "e": 8}, "b": "spe"}, {"t": "pick", "q": "Why do we eat fruits and veggies of many colors?", "e": "🌈", "o": ["Different colors help our bodies in different ways", "They only look pretty", "They do not matter"], "why": "A rainbow of foods gives us lots of good things.", "b": "pe"}]}, {"id": "hh_water", "title": "Water power", "e": "💧", "why": "Why water is the best drink.", "dom": "body", "cards": [{"t": "pick", "q": "What is the best drink for every day?", "e": "💧", "o": ["Water", "A fizzy drink", "Sweet juice"], "why": "Water is the best drink for our bodies.", "b": "spe"}, {"t": "sort", "q": "Every day drink, or sometimes drink?", "bins": [["💧", "Every day"], ["🥤", "Sometimes"]], "items": [["💧", "Water", 0], ["🥛", "Milk", 0], ["🥤", "Fizzy drink", 1], ["🧃", "Sweet juice", 1]], "why": "Water is the best every day. Milk is good too.", "n": {"s": 4, "p": 4, "e": 4}, "b": "spe"}, {"t": "pick", "q": "When should we drink water?", "e": "🏃", "o": ["When we are thirsty and when we play", "Only at bedtime", "Never"], "why": "Our bodies need water all day, most when we run and play.", "b": "pe"}]}, {"id": "hh_teeth", "title": "Brush your teeth", "e": "🪥", "why": "Brush the right way, for long enough.", "dom": "body", "cards": [{"t": "order", "q": "Brush your teeth in order.", "steps": [["🪥", "Wet your toothbrush"], ["🦷", "Add a pea-sized dab of toothpaste"], ["😁", "Brush all your teeth"], ["🚰", "Spit and rinse"]], "why": "Spit it out. Do not swallow the toothpaste!", "b": "spe"}, {"t": "pick", "q": "How long do we brush?", "e": "⏱️", "o": ["2 minutes", "2 seconds", "20 minutes"], "why": "Two minutes gets teeth really clean.", "b": "spe"}, {"t": "pick", "q": "How often do we brush our teeth?", "e": "🌙", "o": ["Morning and night", "Once a week", "Only when they hurt"], "why": "Brushing twice a day keeps teeth strong.", "b": "pe"}]}, {"id": "hh_germs", "title": "Stop the germs", "e": "🤧", "why": "Sneeze and cough in a way that keeps friends well.", "dom": "body", "cards": [{"t": "pick", "q": "You need to sneeze! What do you do?", "e": "🤧", "o": ["Sneeze into my elbow or a tissue", "Sneeze into my hand", "Sneeze at my friend"], "why": "Elbows and tissues catch the germs.", "b": "spe"}, {"t": "order", "q": "Use a tissue in order.", "steps": [["🤧", "Get a tissue"], ["🙈", "Cover your nose and mouth"], ["🗑️", "Put the tissue in the bin"], ["🧼", "Wash your hands"]], "why": "Washing last gets any germs off your hands.", "b": "spe"}, {"t": "sort", "q": "Does it spread germs or stop germs?", "bins": [["🦠", "Spreads germs"], ["🛡️", "Stops germs"]], "items": [["🤧", "Sneezing into my hand", 0], ["🥤", "Sharing a cup", 0], ["😖", "Touching my face with dirty hands", 0], ["🧼", "Washing my hands", 1], ["🤧", "Using a tissue", 1], ["💪", "Coughing into my elbow", 1]], "why": "Little habits keep everyone healthy.", "n": {"s": 6, "p": 6, "e": 6}, "b": "pe"}]}, {"id": "hh_sleep", "title": "Bedtime routine", "e": "😴", "why": "Get ready for a good night of sleep.", "dom": "body", "cards": [{"t": "order", "q": "Get ready for bed in order.", "steps": [["👚", "Put on pajamas"], ["🪥", "Brush your teeth"], ["📖", "Read a story"], ["💤", "Lights out and sleep"]], "why": "A calm routine tells your body it is time to sleep.", "b": "spe"}, {"t": "pick", "q": "Why do we sleep?", "e": "😴", "o": ["Sleep helps our bodies and brains grow and rest", "To waste time", "Only because it is dark"], "why": "While we sleep, our bodies and brains rest and grow.", "b": "spe"}, {"t": "pick", "q": "What helps us fall asleep?", "e": "🌙", "o": ["A calm, dim, quiet room", "Bright screens", "Loud games"], "why": "Calm and dim tells your brain it is bedtime.", "b": "pe"}]}, {"id": "hh_move", "title": "Move every day", "e": "🏃", "why": "Which things get your body moving?", "dom": "body", "cards": [{"t": "sort", "q": "Moving or resting?", "bins": [["🏃", "Moving"], ["🛋️", "Resting"]], "items": [["🏃", "Running", 0], ["🦘", "Jumping", 0], ["💃", "Dancing", 0], ["🏊", "Swimming", 0], ["😴", "Sleeping", 1], ["📖", "Reading a book", 1], ["🧘", "Sitting quietly", 1], ["📺", "Watching a show", 1]], "why": "Moving is great, and resting is good too!", "n": {"s": 4, "p": 6, "e": 8}, "b": "spe"}, {"t": "pick", "q": "What makes our heart beat faster?", "e": "❤️", "o": ["Running and jumping", "Sitting still", "Sleeping"], "why": "A strong heart is a healthy heart.", "b": "spe"}, {"t": "pick", "q": "Why is moving every day good for us?", "e": "💪", "o": ["It makes our heart, bones and muscles strong", "It only makes us tired", "It is not good for us"], "why": "Moving every day helps our whole body.", "b": "pe"}]}];
const PATHS=[{"id": "kitchen", "title": "Kitchen Helper", "e": "🧑‍🍳", "color": "#fdba74", "blurb": "Wash up, stay safe, set the table and help cook with a grown-up.", "steps": ["kh_wash", "kh_safe", "kh_fridge", "kh_table", "kh_sandwich", "kh_math"]}, {"id": "habits", "title": "Healthy Habits", "e": "🌱", "color": "#86efac", "blurb": "Food, water, teeth, germs, sleep and moving. One small habit at a time.", "steps": ["hh_plate", "hh_water", "hh_teeth", "hh_germs", "hh_sleep", "hh_move", "q_stretch"]}];

function add(def){
  if(!def||typeof def.id!=="string"||!Array.isArray(def.cards)||!def.cards.length)return false;
  MINIS[def.id]=Object.assign({e:"⭐",dom:"skills",title:def.id,why:""},def);return true;
}

/* ---------- getting a card ready (shuffled, and right for this age) ---------- */
function prep(c){
  const b=band();
  if(c.t==="pick")return Object.assign({},c,{opts:shuf(c.o.map((t,i)=>({t,ok:i===0})))});
  if(c.t==="sort"){
    const n=Math.min(c.items.length,(c.n&&(c.n[b]||c.n.p))||6),by=[0,1].map(k=>shuf(c.items.filter(x=>x[2]===k)));
    const take=[];let i=0;
    while(take.length<n&&(by[0].length||by[1].length)){const k=i++%2;if(by[k].length)take.push(by[k].shift())}
    return Object.assign({},c,{list:shuf(take),k:0});
  }
  let tiles=c.steps.map((s,i)=>({s,i})),tries=0;
  do{tiles=shuf(tiles)}while(tiles.every((x,k)=>x.i===k)&&++tries<6);
  return Object.assign({},c,{tiles,at:0});
}
function open(id,step){
  const def=MINIS[id];if(!def||!$("#view"))return;
  stopAll();
  const b=band(),cards=def.cards.filter(c=>(c.b||"spe").includes(b)).map(prep);
  if(!cards.length)return;
  CUR={def,cards,i:0,slips:0,locked:false,step:step||id};
  screen();
}

/* ---------- the screen ---------- */
const head=t=>`<div class="qbar"><button class="qbtn" id="ml-back" type="button" aria-label="Back">←</button><h2 style="margin:0;flex:1">${t}</h2></div>`;
const txt=x=>typeof x==="string"?x:(x&&(x[band()]||x.p||x.s||x.e))||"";
function screen(){
  const S=CUR,v=$("#view");if(!S||!v)return;
  v.innerHTML=head(esc(S.def.e+" "+S.def.title))+`<div class="ml-dots" id="ml-dots" aria-hidden="true">${S.cards.map((c,k)=>`<i class="${k<S.i?"on":k===S.i?"now":""}"></i>`).join("")}</div>
  <div class="ml-card" id="ml-card"></div><p class="center ml-msg" id="ml-msg" role="status" aria-live="polite"></p><div class="ml-nx" id="ml-nx"></div>`;
  $("#ml-back").onclick=()=>{stopAll();try{A().go("play")}catch(e){}};
  card();
}
const msg=t=>{const e=$("#ml-msg");if(e)e.textContent=t};
function shake(el){if(!el)return;el.classList.remove("shake");void el.offsetWidth;el.classList.add("shake");later(()=>el.classList.remove("shake"),450)}
function card(){
  const S=CUR,c=S.cards[S.i],box=$("#ml-card");if(!c||!box)return;
  S.locked=false;msg("");$("#ml-nx").innerHTML="";
  $$("#ml-dots i").forEach((d,k)=>{d.className=k<S.i?"on":k===S.i?"now":""});
  if(c.t==="pick")pickCard(c,box);else if(c.t==="sort")sortCard(c,box);else orderCard(c,box);
}
function pickCard(c,box){
  box.innerHTML=`<div class="q-card ml-q"><span class="ml-big" aria-hidden="true">${esc(c.e||"")}</span><b>${esc(txt(c.q))}</b></div><div class="ml-opts" id="ml-opts">${c.opts.map((o,i)=>`<button type="button" class="chip ml-opt" data-i="${i}">${esc(o.t)}</button>`).join("")}</div>`;
  say(txt(c.q));
  $$(".ml-opt",box).forEach(b=>b.onclick=()=>{
    if(CUR.locked)return;
    const o=c.opts[+b.dataset.i];
    if(o.ok){b.classList.add("ml-right");$$(".ml-opt",box).forEach(x=>x.disabled=true);tone(660);cardDone(c.why)}
    else{CUR.slips++;b.classList.add("ml-no");b.disabled=true;shake(b);tone(220);msg("Not that one. Try another! 💪")}
  });
}
function sortCard(c,box){
  const it=c.list[c.k];
  box.innerHTML=`<div class="q-card ml-q"><b>${esc(txt(c.q))}</b><small class="ml-prog">${c.k+1} of ${c.list.length}</small><span class="ml-big" aria-hidden="true">${esc(it[0])}</span><b class="ml-item">${esc(it[1])}</b></div><div class="ml-bins">${c.bins.map((b,i)=>`<button type="button" class="chip ml-bin" data-i="${i}"><span aria-hidden="true">${esc(b[0])}</span> ${esc(b[1])}</button>`).join("")}</div>`;
  say((c.k===0?txt(c.q)+" ":"")+it[1]);
  $$(".ml-bin",box).forEach(b=>b.onclick=()=>{
    if(CUR.locked)return;
    if(+b.dataset.i===it[2]){
      CUR.locked=true;b.classList.add("ml-right");tone(660);
      msg("Yes! "+(it[3]||it[1]+" goes with "+c.bins[it[2]][1]+"."));say(it[3]||"");
      later(()=>{c.k++;if(c.k<c.list.length){CUR.locked=false;sortCard(c,box);msg("")}else{CUR.locked=true;cardDone(c.why)}},reduced()?500:CFG.sortGap+(it[3]?900:0));
    }else{CUR.slips++;shake(b);tone(220);msg("Hmm, think again. Which one fits? 🤔")}
  });
}
function orderCard(c,box){
  const placed=()=>c.steps.slice(0,c.at);
  const paint=()=>{
    box.innerHTML=`<div class="q-card ml-q"><b>${esc(txt(c.q))}</b></div><ol class="ml-placed">${placed().map((s,k)=>`<li><span aria-hidden="true">${esc(s[0])}</span> ${k+1}. ${esc(s[1])}</li>`).join("")}</ol><div class="ml-steps" id="ml-steps">${c.tiles.filter(t=>t.i>=c.at).map(t=>`<button type="button" class="chip ml-step" data-i="${t.i}"><span aria-hidden="true">${esc(t.s[0])}</span> ${esc(t.s[1])}</button>`).join("")}</div>`;
    $$(".ml-step",box).forEach(b=>b.onclick=()=>{
      if(CUR.locked)return;
      if(+b.dataset.i===c.at){c.at++;tone(520+c.at*40);say(c.steps[c.at-1][1]);if(c.at>=c.steps.length){CUR.locked=true;paint();cardDone(c.why)}else{paint();msg("Good! What comes next?")}}
      else{CUR.slips++;shake(b);tone(220);msg(c.at===0?"Not the first one. What do we do first? 🤔":"Not yet. What comes next? 🤔")}
    });
  };
  paint();say(txt(c.q));
}

/* ---------- after a card ---------- */
function cardDone(why){
  const S=CUR;S.locked=true;
  const last=S.i>=S.cards.length-1;
  msg("✨ "+why);say(why);sfx("cue","done");
  $("#ml-nx").innerHTML=`<button class="big" id="ml-go" type="button">${last?"Finish ⭐":"Next ▶"}</button><div class="center"><button class="ghost" id="ml-stay" type="button" hidden>⏸ Stay</button></div>`;
  const go=$("#ml-go"),stay=$("#ml-stay");
  const adv=()=>{stopAll();if(last)finish();else{S.i++;card()}};
  go.onclick=adv;
  try{go.focus({preventScroll:true})}catch(e){}
  if(!autoOn())return;
  const ms=(band()==="s"?CFG.autoS:CFG.autoO)+(why.length>70?CFG.longExtra:0);let t=0,waited=0;
  go.classList.add("ml-auto");go.style.setProperty("--auto",ms+"ms");stay.hidden=false;
  stay.onclick=()=>{clearTimeout(t);go.classList.remove("ml-auto");stay.hidden=true;msg("Take your time. Tap the button when you are ready.")};
  const fire=()=>{
    if(CUR!==S||!go.isConnected)return;
    if(speaking()&&waited<6000){waited+=300;t=later(fire,300);return}
    adv();
  };
  t=later(fire,ms);
}
function finish(){
  const S=CUR,id=S.def.id,d=D(),m=M(),r=m[id]=m[id]||{n:0,best:null};
  const first=r.n===0,prev=r.best;
  r.n++;if(r.best==null||S.slips<r.best)r.best=S.slips;
  let extra="";
  if(first){d.stars=(d.stars||0)+1;extra=" +1 ⭐";try{A().chrome()}catch(e){}}
  save();try{if(window.GTLog)window.GTLog.add("mini",id,{slips:S.slips,first})}catch(e){}
  try{A().confetti()}catch(e){}
  const better=!first&&prev!=null&&S.slips<prev;
  const line=first?"You finished "+S.def.title+"!"+extra:better?"Even better than last time! 🌱":S.slips===0?"No slips at all! ⭐":"Nice practice! Every try helps you grow. 🌱";
  const v=$("#view");
  v.innerHTML=head(esc(S.def.e+" "+S.def.title))+`<div class="q-card ml-q ml-end"><span class="ml-big" aria-hidden="true">🎉</span><b>${esc(line)}</b></div><div class="ml-nx"><button class="big" id="ml-again" type="button">Play again ↻</button><div class="center"><button class="ghost" id="ml-home" type="button">Back</button></div></div>`;
  $("#ml-back").onclick=$("#ml-home").onclick=()=>{stopAll();try{A().go("play")}catch(e){}};
  $("#ml-again").onclick=()=>open(id,S.step);
  say(line);
  try{const L=window.GTLessons;if(L&&L.complete)L.complete(id)}catch(e){}
}

/* ---------- styles ---------- */
function css(){
  if($("#ml-css"))return;
  const s=document.createElement("style");s.id="ml-css";
  s.textContent=
".ml-dots{display:flex;gap:8px;justify-content:center;margin:8px 0}"+
".ml-dots i{width:12px;height:12px;border-radius:50%;background:#cbd5e1;transition:background .2s,transform .2s}"+
".ml-dots i.on{background:#22c55e}.ml-dots i.now{background:#6d3fe0;transform:scale(1.3)}"+
".ml-q{text-align:center}.ml-q>b{display:block;font-size:1.15rem;margin:4px 0}.ml-big{display:block;font-size:3.2rem;line-height:1.15}"+
".ml-item{font-size:1.4rem!important}.ml-prog{display:block;opacity:.7}"+
".ml-opts,.ml-steps{display:flex;flex-direction:column;gap:10px;margin:12px 0}"+
".ml-opt,.ml-step{text-align:left;font-size:1.08rem;padding:14px 16px;min-height:54px}"+
".ml-opt.ml-right,.ml-bin.ml-right{background:#bbf7d0;border-color:#22c55e}.ml-opt.ml-no{opacity:.45}"+
".ml-bins{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}.ml-bin{min-height:68px;font-size:1.05rem;justify-content:center}"+
".ml-placed{list-style:none;margin:8px 0;padding:0;display:flex;flex-direction:column;gap:6px}"+
".ml-placed li{background:#dcfce7;border-radius:12px;padding:8px 12px;font-weight:700}"+
".ml-msg{min-height:2.2em;font-weight:700;margin:6px 0}.ml-nx{margin-top:8px}"+
".ml-nx .big.ml-auto{position:relative;overflow:hidden}"+
".ml-nx .big.ml-auto::after{content:\"\";position:absolute;left:0;right:0;bottom:0;height:6px;background:rgba(255,255,255,.9);transform-origin:left center;transform:scaleX(0);animation:mlFill var(--auto,2800ms) linear forwards}"+
"@keyframes mlFill{from{transform:scaleX(0)}to{transform:scaleX(1)}}";
  document.head.appendChild(s);
}

/* ---------- plugging into Lessons ---------- */
let reg=false;
function regLessons(){
  const Ls=window.GTLessons;if(reg||!Ls||!Ls.addStep||!Ls.addPath)return reg;
  Object.values(MINIS).forEach(m=>Ls.addStep({id:m.id,title:m.title,e:m.e,why:m.why,dom:m.dom,tiers:m.tiers,done:()=>((recOf(m.id)||{}).n||0)>=1,go:()=>open(m.id)}));
  PATHS.forEach(p=>Ls.addPath(p));
  reg=true;return true;
}
function start(){
  css();
  let n=0;const iv=setInterval(()=>{if(regLessons()||++n>50)clearInterval(iv)},100);regLessons();
}
LESSONS.forEach(add);
window.GTMini={open,add,lessons:()=>Object.keys(MINIS),cfg:CFG,paths:()=>PATHS.map(p=>p.id)};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
