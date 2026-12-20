/* Glimmer Trail: Nature Explorers. Go Outside grows into a whole nature path with lessons, a notebook and a place on the map.
   - A new learning path in Lessons: "Nature Explorers" (tree icon). It mixes: staying-safe-outside rules first, then short mini-lessons
     (senses, living and not living, plant parts, leaf detectives, rock detectives, sky watchers, backyard animals, seasons, noticing like a
     scientist, caring for nature), the Go Outside idea of the day (go outside once, then on three different days), Little Pond, Little Garden
     and Little Forest, and the Nature Notebook. Finishing steps shows in the path, like every other path. Nothing is locked.
   - Nature Notebook (Game Room tile): the child picks what they found (leaf, rock, flower, tree, bug, bird, cloud, something else) and says
     its colours, what it is like, and where it was. They can name it. Glim adds one or two true, friendly facts that fit what they noticed.
     It never says what a plant, berry or mushroom "is", and never says whether anything is safe to eat or touch. First note of the day gives +1 star.
   - On the map: a small "Nature Trail" card under Today's Trail with Explore, Go outside and Notebook buttons.
   - Glim's "Show me how" list gets "Explore nature".
   - No camera, no photos, no location, no network and no AI. Everything stays on this device. The notebook keeps the last 80 notes (d.nature).
   - Safety: every outside activity says to stay where a grown-up can see you, to look with eyes and never taste wild plants, berries or mushrooms,
     and to wash hands afterwards.
   Loaded after reflect.js. Uses GTMini (minilessons.js), GTLessons (lessons.js), GTGames and GTGuide when present. */
(function(){
"use strict";
const A=()=>window.GT_API;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const band=()=>{try{return A().band()}catch(e){return "p"}};
const D=()=>A().D(),save=()=>{try{A().save()}catch(e){}};
const say=t=>{try{if(A().readOn&&A().readOn())A().speak(String(t).replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/gu,""))}catch(e){}};
const pad2=n=>String(n).padStart(2,"0");
const dkey=(t)=>{const d=new Date(t==null?Date.now():t);return d.getFullYear()+"-"+pad2(d.getMonth()+1)+"-"+pad2(d.getDate())};
const MON=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const nice=k=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(k||"");return m?MON[+m[2]-1]+" "+(+m[3]):""};
/* ================= the lessons (cards for GTMini: pick, sort, order) ================= */
const P=(q,e,o,why,b)=>({t:"pick",q,e,o,why,b:b||"spe"});
const S=(q,bins,items,why,n,b)=>({t:"sort",q,bins,items,why,n:n||{s:4,p:6,e:8},b:b||"spe"});
const O=(q,steps,why,b)=>({t:"order",q,steps,why,b:b||"spe"});
const LESSONS=[
 {id:"nt_safe",title:"Safe explorer rules",e:"🦺",why:"How to explore outside and stay safe.",dom:"skills",cards:[
  S("Look with my eyes, or ask a grown-up first?",[["👀","Look and enjoy"],["🧑","Ask a grown-up first"]],[
   ["🦋","A butterfly flying by",0],["☁️","A fluffy cloud",0],["🌳","A tall tree",0],["🍂","A leaf on the ground",0],
   ["🍓","A berry on a bush",1,"Never taste wild berries. Some are not safe."],["🍄","A mushroom",1,"Never touch or taste mushrooms. Some can make people very sick."],
   ["🐝","A bees' nest",1,"Stay far away and tell a grown-up."],["🌊","A pond or a stream",1,"Water is only for exploring with a grown-up."]],
   "Looking is always okay. For anything else, ask a grown-up first.",{s:6,p:6,e:8}),
  P("You find a bright berry on a bush. What do you do?","🍓",["Look, don't taste, and tell a grown-up","Eat one to see","Give it to a friend"],"Wild berries are not safe to taste. Some can make people sick."),
  P("Where do you stay when you explore outside?","👀",["Where a grown-up can see me","Far away by myself","Anywhere I like"],"Staying close keeps you safe."),
  P("A bee lands near you. What do you do?","🐝",["Stay calm and move away slowly","Swat at it","Grab it"],"A bee leaves you alone if you stay calm."),
  P("What do we do after touching plants, rocks or soil?","🧼",["Wash our hands","Rub our eyes","Put our fingers in our mouth"],"Washing gets the dirt and germs off.","pe"),
  P("Why do we never taste plants or mushrooms we find outside?","🍄",["Some are poisonous and look like safe ones","They are always sour","Grown-ups said so for fun"],"Some poisonous plants look like safe ones, so only a trusted grown-up decides what is food.","e")
 ]},
 {id:"nt_senses",title:"Nature senses",e:"👂",why:"Use your eyes, ears, hands and nose outside.",dom:"mind",cards:[
  S("Which sense do I use?",[["👀","See"],["👂","Hear"]],[["🔵","The blue sky",0],["🦋","A butterfly's wings",0],["🌹","A red flower",0],["☁️","Clouds moving",0],["🐦","A bird singing",1],["🍃","Leaves rustling",1],["🌧️","Rain on the roof",1],["🦗","A cricket chirping",1]],"Our eyes see colors and shapes. Our ears hear the sounds.",{s:4,p:6,e:8}),
  S("Which sense do I use?",[["✋","Feel"],["👃","Smell"]],[["🪵","Rough bark",0],["🪨","A smooth pebble",0],["💧","Cool water",0],["🌿","Soft moss",0],["🌲","A pine tree",1],["🌸","A flower's scent",1],["🌧️","Rain on dry ground",1],["🌱","Fresh cut grass",1]],"Our hands feel and our nose smells.",{s:4,p:6,e:8}),
  P("Which sense do we NOT use on wild plants?","👅",["Taste","Sight","Hearing"],"We never taste wild plants. Eyes, ears, hands and nose can notice lots!"),
  P("Close your eyes outside for one minute. What might you notice?","🙈",["Sounds and smells I missed before","Nothing at all","Only colors"],"When we close our eyes, our ears and nose notice more.","pe")
 ]},
 {id:"nt_living",title:"Living or not living?",e:"🌱",why:"Which things grow, eat and breathe?",dom:"mind",cards:[
  S("Is it living or not living?",[["🌱","Living"],["🪨","Not living"]],[["🌳","A tree",0],["🐦","A bird",0],["🪱","A worm",0],["🌼","A flower",0],["🪨","A rock",1],["☁️","A cloud",1],["💧","A puddle",1],["🏖️","Sand",1]],"Living things grow and need food or sunlight, water and air.",{s:4,p:6,e:8}),
  P("What do living things need?","🌿",["Water, air and food or sunlight","Only toys","Only noise"],"Plants, animals and people all need water and air."),
  O("A seed grows. Put it in order.",[["🌰","A seed in the soil"],["🌱","A little sprout"],["🪴","A small plant"],["🌸","A flower"]],"With water, sunlight and time, a seed can grow into a flower.")
 ]},
 {id:"nt_plants",title:"Parts of a plant",e:"🌿",why:"Roots, stems, leaves and flowers.",dom:"mind",cards:[
  P("Which part holds a plant in the ground and drinks water?","🌱",["Roots","Flowers","Leaves"],"Roots hold the plant and drink water from the soil."),
  P("Which part makes food from sunlight?","☀️",["Leaves","Roots","Seeds"],"Leaves use sunlight, air and water to make food for the plant.","pe"),
  S("Is it above the ground or under the ground?",[["🌿","Above ground"],["🕳️","Under the ground"]],[["🍃","A leaf",0],["🌸","A flower",0],["🌳","A tree trunk",0],["🍎","An apple on a tree",0],["🌱","Roots",1],["🥕","A carrot",1],["🥔","A potato",1]],"Roots and some foods grow under the ground.",{s:4,p:6,e:7}),
  P("Why do leaves need sunlight?","🍃",["To make food for the plant","To keep warm like a coat","To change color for fun"],"Leaves use sunlight to make food for the whole plant.","e")
 ]},
 {id:"nt_leaves",title:"Leaf detectives",e:"🍃",why:"Notice leaf shapes, lines and colors.",dom:"mind",cards:[
  S("Flat leaf or needle leaf?",[["🍃","Flat leaf"],["🌲","Needle leaf"]],[["🍁","A maple leaf",0],["🌳","An oak leaf",0],["🍃","A birch leaf",0],["🌲","Pine needles",1],["🎄","Spruce needles",1],["🌲","Fir needles",1]],"Many trees have flat leaves. Pine, spruce and fir trees have needles.",{s:4,p:6,e:6}),
  P("What are the lines in a leaf called?","🍃",["Veins","Roads","Zippers"],"Veins carry water and food through the leaf, like tiny roads.","pe"),
  P("Why do many leaves change color in the fall?","🍂",["The green fades and other colors show","They get tired","Someone paints them"],"Shorter days make leaves stop making green, so yellow and orange show.","pe"),
  P("What do you notice about a leaf?","🔍",["Its color, shape and how it feels","How it tastes","Its favorite song"],"Detectives notice with their eyes and hands.","s")
 ]},
 {id:"nt_rocks",title:"Rock detectives",e:"🪨",why:"Notice how rocks look and feel.",dom:"mind",cards:[
  S("Rough or smooth?",[["✋","Rough"],["🫧","Smooth"]],[["🪨","Gravel",0],["🪨","A freshly broken rock",0],["🏖️","Sand",0],["🪨","A river pebble",1],["🪨","A beach stone",1],["🌊","A rock the sea rubbed",1]],"Water can rub rocks smooth over a very long time.",{s:4,p:6,e:6}),
  P("Why are river pebbles smooth?","🌊",["Water rubs them for a very long time","They are made of butter","They are brand new"],"The moving water and other stones rub the edges away."),
  P("Is a rock alive?","🪨",["No","Yes","Only at night"],"A rock does not eat, grow or breathe.","spe"),
  P("What is sand made of?","🏖️",["Tiny pieces of rock","Tiny pieces of sugar","Dried paint"],"Wind and water slowly break rock into tiny pieces.","pe"),
  O("How does a big rock become sand?",[["⛰️","A big rock sits on a mountain"],["🌧️","Rain, wind and ice slowly break off bits"],["🌊","Water carries the bits away"],["🏖️","The tiny bits pile up as sand"]],"It takes a very, very long time.","pe")
 ]},
 {id:"nt_weather",title:"Sky watchers",e:"☁️",why:"Clouds, wind, rain and sun.",dom:"mind",cards:[
  S("Sunny day or rainy day?",[["☀️","Sunny day"],["🌧️","Rainy day"]],[["😎","Sunglasses",0],["🌅","A long shadow",0],["🏖️","A dry sidewalk",0],["☂️","An umbrella",1],["🥾","Rain boots",1],["🌫️","Dark gray clouds",1]],"Different weather needs different things.",{s:4,p:6,e:6}),
  P("What is a cloud made of?","☁️",["Tiny drops of water","Cotton","Smoke"],"Clouds are made of tiny drops of water or ice.","pe"),
  P("Which one shows that it is windy?","🌬️",["Leaves and flags moving","A still pond","A sleeping cat"],"Wind moves light things like leaves and flags."),
  O("The water cycle. Put it in order.",[["☀️","The sun warms the water"],["☁️","The water goes up and makes clouds"],["🌧️","Rain falls from the clouds"],["🏞️","Water runs into rivers and the sea"]],"Then the sun warms the water again, and it goes around and around.","pe"),
  P("Dark, heavy clouds often mean…","🌧️",["Rain may be coming","It is always snowing","Nothing at all"],"Dark, heavy clouds are full of water.","e")
 ]},
 {id:"nt_animals",title:"Backyard animals",e:"🐞",why:"Bugs, birds and the little animals near you.",dom:"mind",cards:[
  S("Wings, or walks and crawls?",[["🪽","Has wings"],["🦵","Walks or crawls"]],[["🐦","A bird",0],["🦋","A butterfly",0],["🐝","A bee",0],["🐞","A ladybug",0],["🐜","An ant",1],["🐌","A snail",1],["🪱","A worm",1],["🕷️","A spider",1]],"Many animals fly. Many walk or crawl.",{s:4,p:6,e:8}),
  P("How many legs does an insect have?","🐞",["6","8","4"],"Insects have 6 legs. Spiders have 8, so spiders are not insects.","pe"),
  P("What do bees do for flowers?","🐝",["Carry pollen so seeds can grow","Eat the whole flower","Paint it"],"Bees carry pollen from flower to flower, and that helps new seeds grow."),
  O("A butterfly grows. Put it in order.",[["🥚","An egg on a leaf"],["🐛","A hungry caterpillar"],["🟢","A chrysalis, like a cozy room"],["🦋","A butterfly"]],"A caterpillar changes completely inside its chrysalis."),
  P("How do we treat bugs we find?","🔍",["Watch gently and leave them where they live","Keep them in my pocket","Squish them"],"Bugs have homes too. Look closely, and leave them be.")
 ]},
 {id:"nt_seasons",title:"The four seasons",e:"🍂",why:"How the year changes outside.",dom:"mind",cards:[
  S("Summer or winter?",[["☀️","Summer"],["❄️","Winter"]],[["🏊","Swimming outside",0],["🌞","Long, warm days",0],["🍦","A cool treat on a hot day",0],["⛄","Building a snowman",1],["🧥","A warm coat",1],["🧊","Ice on puddles",1]],"In many places, summer is warm and winter is cold.",{s:4,p:6,e:6}),
  S("Spring or fall?",[["🌸","Spring"],["🍂","Fall"]],[["🌱","Seeds sprout",0],["🌼","Flowers bloom",0],["🐣","Baby birds hatch",0],["🍁","Leaves fall down",1],["🎃","Pumpkins are ready",1],["🦆","Many birds fly to warmer places",1]],"In many places, spring is for new growth and fall is for changing leaves.",{s:4,p:6,e:6}),
  P("Which season comes after winter?","🌸",["Spring","Fall","Summer"],"After winter, spring comes, and things start to grow."),
  P("Why do we have seasons?","🌍",["Earth is tilted as it goes around the sun","The sun gets bigger and smaller","Clouds change the weather"],"Earth's tilt changes how much sunlight each place gets during the year.","e")
 ]},
 {id:"nt_notice",title:"Notice like a scientist",e:"🔍",why:"What I see, and what I think.",dom:"skills",cards:[
  S("Do I notice it, or do I think it?",[["👀","I notice (a fact)"],["💭","I think (an opinion)"]],[["🍃","The leaf is green",0],["🪨","The rock feels cold",0],["🐦","The bird has two wings",0],["🌸","This is the prettiest flower",1],["🐛","Bugs are yucky",1],["☁️","That cloud looks like a dragon",1]],"Scientists write down what they see, hear and feel.",{s:4,p:6,e:6}),
  P("What is a good thing to write in a nature notebook?","📒",["The leaf is red and has five points","It's a nice leaf","Leaves are boring"],"Good notes say what you really see.","pe"),
  O("Be a nature scientist. Put it in order.",[["👀","Look closely"],["🤔","Wonder what it is"],["📝","Write or draw what you notice"],["🔁","Look again another day"]],"Looking again shows how things change.","pe"),
  P("Look closely at something outside. What do you do?","🔍",["Look, and say what I notice","Pull it apart","Taste it"],"Looking closely teaches us a lot, and it is safe.","s")
 ]},
 {id:"nt_care",title:"Caring for nature",e:"🌍",why:"Small things that help plants, animals and places.",dom:"heart",cards:[
  S("Does it help nature or hurt nature?",[["💚","Helps nature"],["🚫","Hurts nature"]],[["💧","Watering a plant",0],["🌱","Planting a seed",0],["🗑️","Putting trash in a bin",0],["🪺","Leaving a nest alone",0],["🍬","Dropping litter",1],["🌼","Picking all the flowers",1],["🌿","Breaking branches",1],["🏃","Chasing animals",1]],"Little choices can help or hurt living things.",{s:4,p:6,e:8}),
  P("You see a bird's nest. What do you do?","🪺",["Watch from far away","Take the eggs","Shake the tree"],"Nests are homes. Watch from far away so the birds feel safe."),
  P("What helps bees and butterflies?","🌼",["Planting flowers","Cutting every flower","Making loud noise"],"Flowers give bees and butterflies food."),
  P("What does 'leave no trace' mean?","🌍",["Leave a place as clean as you found it","Take everything you find home","Hide your footprints"],"Take your trash with you and leave nature as it was.","pe")
 ]}
];
const WHICH=["nt_safe","nt_senses","nt_living","nt_plants","nt_leaves","nt_rocks","nt_weather","nt_animals","nt_seasons","nt_notice","nt_care"];
/* ================= the nature notebook ================= */
const TYPES=[
 {k:"leaf",e:"🍃",n:"Leaf",props:[["smooth","Smooth"],["bumpy","Bumpy"],["fuzzy","Fuzzy"],["needle","Like a needle"],["long","Long and thin"],["round","Round"],["pointy","Pointy"],["veins","Big lines (veins)"],["wavy","Wavy edges"]]},
 {k:"rock",e:"🪨",n:"Rock",props:[["smooth","Smooth"],["rough","Rough"],["sparkly","Sparkly bits"],["layers","Stripes or layers"],["heavy","Feels heavy"],["light","Feels light"],["round","Round"],["flat","Flat"]]},
 {k:"flower",e:"🌸",n:"Flower",props:[["softp","Soft petals"],["manyp","Lots of petals"],["fewp","Few petals"],["tiny","Tiny"],["big","Big"],["sweet","Smells sweet"]]},
 {k:"tree",e:"🌳",n:"Tree",props:[["tall","Very tall"],["roughb","Rough bark"],["smoothb","Smooth bark"],["needles","Has needles"],["broad","Has flat leaves"],["cones","Has cones"],["seeds","Has seeds or nuts"]]},
 {k:"bug",e:"🐞",n:"Bug",props:[["wings","Has wings"],["spots","Has spots"],["stripes","Has stripes"],["legs6","Six legs"],["legs8","Eight legs"],["fast","Moves fast"],["slow","Moves slowly"]]},
 {k:"bird",e:"🐦",n:"Bird",props:[["small","Small"],["big","Big"],["sings","Sings"],["flies","Flying"],["hops","Hopping"],["bright","Bright colors"],["water","Near water"]]},
 {k:"cloud",e:"☁️",n:"Cloud",props:[["fluffy","Fluffy"],["flat","Flat"],["thin","Thin streaks"],["gray","Gray"],["dark","Dark"],["white","Bright white"]]},
 {k:"other",e:"🔍",n:"Something else",props:[["small","Small"],["big","Big"],["soft","Soft"],["hard","Hard"],["wet","Wet"],["dry","Dry"],["smells","Has a smell"]]}
];
const COLORS=[["red","Red","#ef4444"],["orange","Orange","#fb923c"],["yellow","Yellow","#facc15"],["green","Green","#22c55e"],["blue","Blue","#3b82f6"],["purple","Purple","#a855f7"],["pink","Pink","#f472b6"],["brown","Brown","#92400e"],["gray","Gray","#9ca3af"],["black","Black","#1f2937"],["white","White","#f8fafc"]];
const WHERE=[["ground","On the ground"],["grass","In the grass"],["tree","On a tree"],["water","Near water"],["sky","In the sky"],["garden","In a garden"],["path","On a path"],["window","From a window"]];
/* true, friendly facts: shown only when what the child noticed fits. b = which age groups (s, p, e) */
const FACTS=[
 {t:"leaf",s:"Leaves are like tiny kitchens. They use sunlight, air and water to make food for the plant.",b:"spe"},
 {t:"leaf",p:["veins"],s:"The lines in a leaf are veins. They carry water and food, like tiny roads.",b:"spe"},
 {t:"leaf",p:["needle","long"],s:"Pine, spruce and fir trees have needles instead of flat leaves.",b:"spe"},
 {t:"leaf",c:["red","orange","yellow"],s:"In the fall, many leaves lose their green, and yellow, orange and red show.",b:"pe"},
 {t:"rock",s:"Rocks are made of tiny bits called minerals. Different rocks are made in different ways.",b:"pe"},
 {t:"rock",s:"A rock is not alive. It does not eat, grow or breathe.",b:"s"},
 {t:"rock",p:["smooth","round"],s:"Water can rub a rock smooth over a very long time.",b:"spe"},
 {t:"rock",p:["sparkly"],s:"The sparkle is tiny crystals inside the rock.",b:"spe"},
 {t:"rock",p:["layers"],s:"Layers can form when tiny bits settle in water and slowly get squeezed into rock.",b:"pe"},
 {t:"flower",s:"Bees and butterflies visit flowers for a sweet drink called nectar.",b:"spe"},
 {t:"flower",s:"When bees move from flower to flower, they carry pollen. That helps seeds grow.",b:"pe"},
 {t:"tree",s:"A tree drinks water with its roots and makes food in its leaves.",b:"spe"},
 {t:"tree",p:["roughb","smoothb"],s:"Bark is a tree's skin. It keeps the tree safe.",b:"spe"},
 {t:"tree",p:["cones","needles"],s:"Pine trees keep their seeds inside cones.",b:"pe"},
 {t:"bug",s:"Insects have six legs. Spiders have eight legs, so spiders are not insects.",b:"pe"},
 {t:"bug",p:["legs6"],s:"Six legs! That is a clue it is an insect.",b:"spe"},
 {t:"bug",p:["legs8"],s:"Eight legs is a clue it is a spider, not an insect.",b:"pe"},
 {t:"bug",p:["spots","stripes"],s:"Some bugs have bright spots or stripes to tell others to stay away.",b:"pe"},
 {t:"bug",s:"Bugs help nature. Some carry pollen, and some turn old leaves into soil.",b:"spe"},
 {t:"bird",s:"Birds have feathers, and every bird has a beak that fits the food it eats.",b:"pe"},
 {t:"bird",p:["sings"],s:"Birds sing to talk to each other and to say, this is my home.",b:"spe"},
 {t:"cloud",s:"Clouds are made of tiny drops of water or ice floating in the air.",b:"spe"},
 {t:"cloud",p:["dark","gray"],s:"Dark, heavy clouds are full of water, so rain may be coming.",b:"spe"},
 {t:"cloud",p:["fluffy"],s:"Fluffy clouds with flat bottoms are called cumulus clouds.",b:"e"},
 {t:"other",s:"Scientists start by noticing. What does it look like, feel like and sound like?",b:"spe"}
];
const SAFE_LINE="Look with your eyes. Never taste wild plants, berries or mushrooms. Wash your hands afterwards.";
const typeOf=k=>TYPES.find(t=>t.k===k)||TYPES[7];
const NB=()=>{const d=D();d.nature=d.nature||{notes:[],starDay:""};if(!Array.isArray(d.nature.notes))d.nature.notes=[];return d.nature};
const joinList=a=>a.length<=1?(a[0]||""):a.slice(0,-1).join(", ")+" and "+a[a.length-1];
function sentence(n){
  const t=typeOf(n.t),cols=(n.c||[]).map(k=>(COLORS.find(c=>c[0]===k)||[0,k])[1].toLowerCase());
  const pr=(n.p||[]).map(k=>{const x=t.props.find(p=>p[0]===k);return x?x[1].toLowerCase():k});
  const wh=(n.w||[]).map(k=>{const x=WHERE.find(w=>w[0]===k);return x?x[1].toLowerCase():k});
  const bits=[];
  if(cols.length||pr.length)bits.push("It is "+joinList(cols.concat(pr))+".");
  if(wh.length)bits.push("I found it "+joinList(wh)+".");
  return bits.join(" ")||"I looked at it closely.";
}
function hints(n){
  const b=band(),ok=f=>f.b.includes(b)&&f.t===n.t;
  const fits=FACTS.filter(f=>ok(f)&&((f.p&&f.p.some(x=>(n.p||[]).includes(x)))||(f.c&&f.c.some(x=>(n.c||[]).includes(x)))));
  const gen=FACTS.filter(f=>ok(f)&&!f.p&&!f.c);
  const out=[];
  const take=(a)=>{const c=a.filter(x=>!out.includes(x));if(c.length)out.push(c[Math.floor(Math.random()*c.length)])};
  take(fits);take(fits);
  if(!out.length)take(gen);
  return out.slice(0,band()==="s"?1:2).map(f=>f.s);
}
const ST=`display:block;position:relative;max-width:560px;margin:0 auto`;
const CH=`display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:10px 0`;
function run(root,a){
  const b=band(),seed=b==="s";
  let st=null;
  const frame=(h,inner)=>{root.innerHTML=`<div class="card center ntn-card" style="${ST}"><h2>${h}</h2>${inner}</div>`};
  const home=()=>{
    const n=NB().notes.length;
    frame("📒 Nature Notebook",`<p>Write down what you notice outside. Look closely, then tell what you see, feel and hear.</p><p class="muted">${esc(SAFE_LINE)}</p><button type="button" class="big" id="ntn-new">📝 New note</button><button type="button" class="big teal" id="ntn-book" style="margin-top:10px">📚 My notebook (${n})</button><button type="button" class="ghost" id="ntn-out" style="margin-top:10px">🌳 Today's outside idea</button><button type="button" class="ghost" id="ntn-back" style="margin-top:10px">Back to Play</button>`);
    $("#ntn-new").onclick=()=>{st={t:"",c:[],p:[],w:[],nm:""};stepType()};
    $("#ntn-book").onclick=()=>book(0);
    $("#ntn-out").onclick=()=>{try{A().go("play","g:outside")}catch(e){}};
    $("#ntn-back").onclick=()=>{try{A().go("play")}catch(e){}};
    say("What did you find outside?");
  };
  const nav=(back,next,nextLabel)=>`<div style="display:flex;gap:8px;margin-top:12px"><button type="button" class="ghost" id="ntn-prev" style="flex:1">← Back</button><button type="button" class="big" id="ntn-next" style="flex:2;margin-top:0">${nextLabel||"Next"}</button></div>`;
  const multi=(rootSel,max)=>{
    $$(rootSel).forEach(btn=>btn.onclick=()=>{
      const arr=btn.dataset.arr==="c"?st.c:btn.dataset.arr==="p"?st.p:st.w,v=btn.dataset.v,i=arr.indexOf(v);
      if(i>=0){arr.splice(i,1);btn.classList.remove("on");btn.setAttribute("aria-pressed","false")}
      else{if(arr.length>=max){const f=arr.shift();const o=$(`${rootSel}[data-v="${f}"]`);if(o){o.classList.remove("on");o.setAttribute("aria-pressed","false")}}arr.push(v);btn.classList.add("on");btn.setAttribute("aria-pressed","true")}
    });
  };
  function stepType(){
    frame("What did you find?",`<div style="display:grid;grid-template-columns:repeat(${seed?2:4},1fr);gap:8px;margin:10px 0">${TYPES.map(t=>`<button type="button" class="chip ntn-t" data-k="${t.k}" style="flex-direction:column;justify-content:center;min-height:84px;padding:8px 4px;gap:2px"><span style="font-size:2rem" aria-hidden="true">${t.e}</span><small>${esc(t.n)}</small></button>`).join("")}</div><button type="button" class="ghost" id="ntn-prev">← Back</button>`);
    say("What did you find?");
    $$(".ntn-t").forEach(x=>x.onclick=()=>{st.t=x.dataset.k;stepColor()});
    $("#ntn-prev").onclick=home;
  }
  function stepColor(){
    const mx=seed?2:3;
    frame(`${typeOf(st.t).e} What colors do you see?`,`<p class="muted">Pick up to ${mx}.</p><div style="${CH}">${COLORS.map(c=>`<button type="button" class="chip ntn-c ${st.c.includes(c[0])?"on":""}" data-arr="c" data-v="${c[0]}" aria-pressed="${st.c.includes(c[0])}"><span aria-hidden="true" style="display:inline-block;width:22px;height:22px;border-radius:50%;background:${c[2]};border:2px solid #cbd5e1"></span> ${c[1]}</button>`).join("")}</div>${nav()}`);
    say("What colors do you see?");
    multi(".ntn-c",mx);
    $("#ntn-prev").onclick=stepType;$("#ntn-next").onclick=stepProps;
  }
  function stepProps(){
    const t=typeOf(st.t),mx=seed?2:3,list=seed?t.props.slice(0,6):t.props;
    frame(`${t.e} What is it like?`,`<p class="muted">Pick up to ${mx}, or skip.</p><div style="${CH}">${list.map(p=>`<button type="button" class="chip ntn-p ${st.p.includes(p[0])?"on":""}" data-arr="p" data-v="${p[0]}" aria-pressed="${st.p.includes(p[0])}">${esc(p[1])}</button>`).join("")}</div>${nav(0,0,seed?"Save my note":"Next")}`);
    say("What is it like?");
    multi(".ntn-p",mx);
    $("#ntn-prev").onclick=stepColor;$("#ntn-next").onclick=seed?finish:stepWhere;
  }
  function stepWhere(){
    frame(`${typeOf(st.t).e} Where was it?`,`<p class="muted">Pick up to 2, or skip.</p><div style="${CH}">${WHERE.map(w=>`<button type="button" class="chip ntn-w ${st.w.includes(w[0])?"on":""}" data-arr="w" data-v="${w[0]}" aria-pressed="${st.w.includes(w[0])}">${esc(w[1])}</button>`).join("")}</div>${nav()}`);
    say("Where was it?");
    multi(".ntn-w",2);
    $("#ntn-prev").onclick=stepProps;$("#ntn-next").onclick=stepName;
  }
  function stepName(){
    const t=typeOf(st.t);
    frame(`${t.e} Give it a name`,`<p class="muted">Or leave it blank. A short name is best.</p><input id="ntn-nm" type="text" maxlength="20" autocomplete="off" placeholder="My ${esc(t.n.toLowerCase())}" value="${esc(st.nm)}" style="text-align:center;font-size:1.2rem">${nav(0,0,"Save my note")}`);
    $("#ntn-nm").oninput=e=>{st.nm=e.target.value};
    $("#ntn-prev").onclick=stepWhere;$("#ntn-next").onclick=finish;
  }
  function finish(){
    const t=typeOf(st.t),nb=NB(),today=dkey();
    const note={id:"n"+Date.now(),d:today,t:st.t,c:st.c.slice(),p:st.p.slice(),w:st.w.slice(),nm:String(st.nm||"").replace(/[<>]/g,"").trim().slice(0,20)||("My "+t.n.toLowerCase())};
    nb.notes.unshift(note);if(nb.notes.length>80)nb.notes.length=80;
    let star="";
    if(nb.starDay!==today){nb.starDay=today;try{const d=D();d.stars=(d.stars||0)+1}catch(e){}star="+1 ⭐ for your first note today!";try{A().chrome()}catch(e){}}
    save();
    try{if(window.GTLog)window.GTLog.add("nature_note",st.t,{name:note.nm})}catch(e){}
    try{A().confetti()}catch(e){}
    const hs=hints(note);
    frame(`${t.e} ${esc(note.nm)}`,`<div class="q-card" style="text-align:left"><p style="margin:0 0 6px"><b>${esc(note.nm)}</b></p><p style="margin:0">${esc(sentence(note))}</p></div>${hs.length?`<div class="nudge ok" style="text-align:left;margin-top:10px">${hs.map(h=>"💡 "+esc(h)).join("<br>")}</div>`:""}${star?`<p class="muted" style="margin-top:8px">${star}</p>`:""}<p class="muted" style="font-size:.85rem">${esc(SAFE_LINE)}</p><button type="button" class="big" id="ntn-more">📝 Another note</button><button type="button" class="big teal" id="ntn-book" style="margin-top:10px">📚 My notebook</button><button type="button" class="ghost" id="ntn-home" style="margin-top:10px">Done</button>`);
    say("Nice noticing! "+sentence(note)+" "+hs.join(" "));
    $("#ntn-more").onclick=()=>{st={t:"",c:[],p:[],w:[],nm:""};stepType()};
    $("#ntn-book").onclick=()=>book(0);
    $("#ntn-home").onclick=home;
    try{const L=window.GTLessons;if(L&&L.complete)L.complete("nb_1")}catch(e){}
  }
  function book(from){
    const nb=NB(),list=nb.notes,show=list.slice(0,from+20);
    frame("📚 My notebook",list.length?`<div style="text-align:left">${show.map(n=>{const t=typeOf(n.t);return `<div class="item" style="display:flex;gap:10px;align-items:flex-start"><span style="font-size:2rem" aria-hidden="true">${t.e}</span><div style="flex:1"><b>${esc(n.nm)}</b><br><small class="muted">${esc(nice(n.d))}</small><br>${esc(sentence(n))}</div><button type="button" class="ghost ntn-rm" data-id="${esc(n.id)}" aria-label="Remove ${esc(n.nm)}" style="min-height:40px;padding:4px 10px">🗑</button></div>`}).join("")}</div>${list.length>show.length?`<button type="button" class="ghost" id="ntn-more2">Show more</button>`:""}`:`<p class="muted">No notes yet. Go outside, look closely, and write your first one!</p>`+`<button type="button" class="big" id="ntn-new2" style="margin-top:8px">📝 New note</button>`+`<button type="button" class="ghost" id="ntn-home" style="margin-top:10px">Back</button>`);
    if(list.length){root.querySelector(".ntn-card").insertAdjacentHTML("beforeend",`<button type="button" class="big" id="ntn-new2" style="margin-top:12px">📝 New note</button><button type="button" class="ghost" id="ntn-home" style="margin-top:10px">Back</button>`)}
    const nn=$("#ntn-new2");if(nn)nn.onclick=()=>{st={t:"",c:[],p:[],w:[],nm:""};stepType()};
    const hm=$("#ntn-home");if(hm)hm.onclick=home;
    const mr=$("#ntn-more2");if(mr)mr.onclick=()=>book(from+20);
    $$(".ntn-rm").forEach(x=>x.onclick=()=>{
      if(x.dataset.sure!=="1"){x.dataset.sure="1";x.textContent="Remove?";setTimeout(()=>{if(x.isConnected){x.dataset.sure="";x.textContent="🗑"}},3000);return}
      const i=nb.notes.findIndex(n=>n.id===x.dataset.id);if(i>=0){nb.notes.splice(i,1);save()}
      book(from);
    });
  }
  home();
}
/* ================= the path, the steps, the map card, Glim ================= */
const notesN=()=>{try{return ((D().nature||{}).notes||[]).length}catch(e){return 0}};
const daysOut=()=>{try{return ((D().outside||{}).days||[]).length}catch(e){return 0}};
const plays=id=>{try{const s=(D().skill||{})[id];return s?s.plays||0:0}catch(e){return 0}};
const minisDone=id=>{try{return (((D().minis||{})[id])||{}).n>=1}catch(e){return false}};
const goGame=id=>()=>{try{A().go("play","g:"+id)}catch(e){}};
const PATH_IDS=["nt_safe","nt_senses","no_1","nt_living","ng_pond","nt_plants","nt_leaves","nb_1","ng_forest","nt_rocks","nt_weather","nt_animals","ng_garden","no_3","nt_seasons","nt_notice","nb_5","nt_care"];
function registerLessons(){
  const L=window.GTLessons;if(!L||!L.addStep||!L.addPath)return false;
  LESSONS.forEach(m=>L.addStep({id:m.id,title:m.title,e:m.e,why:m.why,dom:m.dom,done:()=>minisDone(m.id),go:()=>{if(window.GTMini)window.GTMini.open(m.id)},avail:()=>!!(window.GTMini&&window.GTMini.open)}));
  L.addStep({id:"no_1",title:"Go outside once",e:"🌳",why:"Try today's outside idea with a grown-up.",dom:"body",done:()=>daysOut()>=1,go:goGame("outside")});
  L.addStep({id:"no_3",title:"Go outside on 3 days",e:"🌦️",why:"Try an outside idea on three different days.",dom:"body",prog:()=>[Math.min(3,daysOut()),3],done:()=>daysOut()>=3,go:goGame("outside")});
  L.addStep({id:"nb_1",title:"Write a notebook note",e:"📒",why:"Write down what you notice.",dom:"skills",done:()=>notesN()>=1,go:goGame("naturenotebook")});
  L.addStep({id:"nb_5",title:"Write 5 notebook notes",e:"📚",why:"Keep noticing. Five notes make a field notebook.",dom:"skills",prog:()=>[Math.min(5,notesN()),5],done:()=>notesN()>=5,go:goGame("naturenotebook")});
  L.addStep({id:"ng_pond",title:"Little Pond",e:"🌊",why:"Help the pond stay in balance.",dom:"mind",done:()=>plays("ecopond")>=1,go:goGame("ecopond"),avail:()=>!!(window.GTGames||[]).find(g=>g.id==="ecopond")});
  L.addStep({id:"ng_garden",title:"Little Garden",e:"🌻",why:"Bees, flowers and water working together.",dom:"mind",done:()=>plays("ecogarden")>=1,go:goGame("ecogarden"),avail:()=>!!(window.GTGames||[]).find(g=>g.id==="ecogarden")});
  L.addStep({id:"ng_forest",title:"Little Forest",e:"🍂",why:"Leaves, helpers and rich soil.",dom:"mind",done:()=>plays("ecoforest")>=1,go:goGame("ecoforest"),avail:()=>!!(window.GTGames||[]).find(g=>g.id==="ecoforest")});
  L.addPath({id:"nature",title:"Nature Explorers",e:"🌳",color:"#86efac",blurb:"Go outside, notice, and learn about plants, rocks, weather and animals.",steps:PATH_IDS});
  return true;
}
function mapCard(){
  const v=$("#view");if(!v||!document.body.classList.contains("view-map")||$("#ntn-map",v))return;
  const dc=v.querySelector(".dailyc");if(!dc)return;
  let n=0,tot=0;
  try{const L=window.GTLessons,p=L&&L.paths().find(x=>x.id==="nature");if(p){const pr=L.progress(p);n=pr.n;tot=pr.total}}catch(e){}
  const el=document.createElement("div");el.id="ntn-map";el.className="card";
  el.setAttribute("style","display:block;position:relative;margin:10px 0;background:rgba(255,255,255,.94)");
  el.innerHTML=`<div style="display:flex;align-items:center;gap:10px"><span style="font-size:2rem" aria-hidden="true">🌳</span><div style="flex:1"><b>Nature Trail</b><br><small class="muted">${tot?`${n} of ${tot} steps done`:"Go outside and explore"}</small></div></div><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><button type="button" class="ghost" data-a="x" style="flex:1;min-width:110px">🌿 Explore</button><button type="button" class="ghost" data-a="o" style="flex:1;min-width:110px">🚪 Go outside</button><button type="button" class="ghost" data-a="n" style="flex:1;min-width:110px">📒 Notebook</button></div>`;
  dc.insertAdjacentElement("afterend",el);
  $('[data-a="x"]',el).onclick=()=>{try{A().go("lessons",{path:"nature"})}catch(e){}};
  $('[data-a="o"]',el).onclick=goGame("outside");
  $('[data-a="n"]',el).onclick=goGame("naturenotebook");
}
function guide(){
  const G=window.GTGuide;if(!G||!G.how||G.how.nature)return;
  G.how.nature={l:"🌳 Explore nature",re:/nature|notebook|leaf|leaves|rock|plant|bug|explore|explorer/i,steps:[{nav:"Lessons",t:"Tap Lessons."},{t:"Open Nature Explorers.",sel:()=>$('.ls-card[data-p="nature"]'),act:"click",wait:2000,pad:8}]};
}
function start(){
  const v=$("#view");if(v)new MutationObserver(()=>{mapCard()}).observe(v,{childList:true});
  mapCard();guide();
  let n=0;const iv=setInterval(()=>{guide();if(window.GTGuide||++n>40)clearInterval(iv)},250);
}
if(window.GTMini&&window.GTMini.add)LESSONS.forEach(m=>window.GTMini.add(m));
registerLessons();
window.GTGames=window.GTGames||[];
{const G={id:"naturenotebook",emoji:"📒",title:"Nature Notebook",skill:"Noticing nature",run};const i=window.GTGames.findIndex(x=>x.id===G.id);if(i>=0)window.GTGames[i]=G;else window.GTGames.push(G)}
window.GTNature={_t:{LESSONS,TYPES,COLORS,WHERE,FACTS,sentence,hints,PATH_IDS,registerLessons},open:run};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
