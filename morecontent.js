/* Glimmer Trail: More Lesson Content. More things to play in the thin quests, and a few fixes to the words the lessons use.
   - Kind Heart: 13 new "what is the kindest thing to do?" situations (18 in all), 7 more kindness missions.
   - Teach a Friend (Seedlings): 8 new "what comes first, next, last?" sequences (brushing teeth, getting dressed, crossing the road safely, making a bed, packing a bag, setting the table, asking for help, feeding a pet), and washing hands now has its scrub step.
   - Feelings Detective: new feeling words (excited, tired, lonely, nervous for the older ages; jealous, frustrated, grateful for Explorers) and 14 new situations that use them, so it no longer repeats after a few plays. "Proud" gets a medal instead of a hug.
   - Thank-You Jar: 6 more questions and 4 more picture choices, and "my family" uses a house instead of one kind of family.
   - Wonder: 10 more picture cards for Seedlings and 5 more topics (plants, Earth, machines, the sea, music) for Sprouts.
   Only adds to the lists made in data.js (and fixes three entries), in the same shape, so nothing about how the quests work changes. Loaded after whychains.js. */
(function(){
"use strict";
if(typeof GT==="undefined"||GT.__more)return;GT.__more=1;
const add=(arr,list)=>{if(Array.isArray(arr))list.forEach(x=>arr.push(x))};
add(GT.KIND_SCEN,[
 {e:"🎒",t:"A classmate forgot their snack.",opts:[{t:"Share some of yours",k:2},{t:"Tell them to ask the teacher",k:1},{t:"Eat yours in front of them",k:0}]},
 {e:"🌧️",t:"It is raining. A friend has no umbrella.",opts:[{t:"Share your umbrella",k:2},{t:"Say 'sorry, you will get wet'",k:1},{t:"Run ahead under yours",k:0}]},
 {e:"🧱",t:"Your sister's tower falls down and she is sad.",opts:[{t:"Help her build it again",k:2},{t:"Say 'it is only blocks'",k:1},{t:"Laugh",k:0}]},
 {e:"🛍️",t:"A neighbor is carrying heavy bags.",opts:[{t:"Ask if you can help, with your grown-up",k:2},{t:"Smile and keep walking",k:1},{t:"Pretend not to see",k:0}]},
 {e:"🌍",t:"A new friend speaks a different language.",opts:[{t:"Smile, wave and show them the game",k:2},{t:"Say hi once and leave",k:1},{t:"Say they talk funny",k:0}]},
 {e:"🎨",t:"A friend thinks their drawing is not good.",opts:[{t:"Say what you like about it",k:2},{t:"Say 'it is okay'",k:1},{t:"Say 'mine is better'",k:0}]},
 {e:"🏃",t:"You are racing. A friend trips.",opts:[{t:"Stop and check on them",k:2},{t:"Shout 'get up!'",k:1},{t:"Keep running to win",k:0}]},
 {e:"🪑",t:"Someone sits alone at recess looking sad.",opts:[{t:"Sit with them and ask them to play",k:2},{t:"Wave from far away",k:1},{t:"Whisper about them",k:0}]},
 {e:"🍪",t:"One cookie is left and two of you want it.",opts:[{t:"Break it in half",k:2},{t:"Flip a coin for it",k:1},{t:"Grab it fast",k:0}]},
 {e:"🐕",t:"Your friend is scared of a dog.",opts:[{t:"Stay close and walk away calmly together",k:2},{t:"Say 'it is friendly'",k:1},{t:"Say 'do not be silly'",k:0}]},
 {e:"🗯️",t:"Someone is being teased.",opts:[{t:"Stand by them and get a grown-up",k:2},{t:"Feel bad but stay quiet",k:1},{t:"Join in the teasing",k:0}]},
 {e:"💌",t:"A friend is moving far away.",opts:[{t:"Make them a card",k:2},{t:"Just say bye",k:1},{t:"Say you do not care",k:0}]},
 {e:"🧹",t:"Your family is cleaning up after dinner.",opts:[{t:"Help without being asked",k:2},{t:"Help when asked",k:1},{t:"Go and play",k:0}]}
]);
add(GT.MISSIONS,["Help set or clear the table", "Give someone a big smile", "Tell someone what you like about them", "Pick up litter with a grown-up", "Tidy your space", "Write or call someone far away", "Let someone else go first"]);
add(GT.TEACH_SEQ,[
 {title:"How to brush your teeth",steps:[["🪥","Wet your toothbrush"],["🦷","Add a pea-sized dab of toothpaste"],["😁","Brush all your teeth for two minutes"],["🚰","Spit and rinse"]]},
 {title:"How to get dressed",steps:[["👕","Pick your clothes"],["👖","Put on your pants"],["👚","Put on your shirt"],["🧦","Put on socks and shoes"]]},
 {title:"How to cross the road safely",steps:[["🛑","Stop at the edge"],["👀","Look left, right, then left again"],["👂","Listen for cars"],["🚶","Walk across with a grown-up's hand"]]},
 {title:"How to make your bed",steps:[["🛏️","Pull the sheet up"],["🧣","Pull the blanket up"],["🛌","Put the pillow at the top"],["🧸","Sit your teddy on top"]]},
 {title:"How to pack your bag",steps:[["🎒","Open your bag"],["📚","Put in your books"],["🍎","Add a snack and water"],["🔒","Close the zip"]]},
 {title:"How to set the table",steps:[["🍽️","Put a plate at each seat"],["🍴","Put a fork on the left"],["🥄","Put a spoon on the right"],["🥤","Add a cup"]]},
 {title:"How to ask for help",steps:[["✋","Stop and take a breath"],["🔍","Find a safe grown-up"],["🗣️","Say what is wrong"],["👂","Listen to their help"]]},
 {title:"How to feed a pet",steps:[["🥣","Fill a bowl with food"],["💧","Fill another bowl with fresh water"],["🐾","Call your pet"],["🧼","Wash your hands afterwards"]]}
]);
if(Array.isArray(GT.TEACH_SEQ)){const w=GT.TEACH_SEQ.find(s=>s.title==="How to wash your hands");if(w)w.steps=[["💦","Wet your hands"],["🧼","Add soap"],["🙌","Rub and scrub for 20 seconds"],["🚿","Rinse off the soap"],["🧻","Dry your hands"]];}
add(GT.FEEL_WORDS,[
 {k:"excited",e:"🤩",t:"Excited",bands:"pe"},
 {k:"tired",e:"😴",t:"Tired",bands:"spe"},
 {k:"lonely",e:"🥺",t:"Lonely",bands:"pe"},
 {k:"nervous",e:"😬",t:"Nervous",bands:"pe"},
 {k:"jealous",e:"😒",t:"Jealous",bands:"e"},
 {k:"frustrated",e:"😤",t:"Frustrated",bands:"e"},
 {k:"grateful",e:"💛",t:"Grateful",bands:"e"}
]);
if(Array.isArray(GT.FEEL_WORDS)){const p=GT.FEEL_WORDS.find(f=>f.k==="proud");if(p)p.e="🏅";}
add(GT.SCENARIOS,[
 {e:"🌳",s:"You played at the park all day.",t:"You played at the park all day.",ok:["tired", "happy"],lvl:1,bands:"spe"},
 {e:"🍦",s:"You get your favorite ice cream.",t:"You get your favorite ice cream.",ok:["happy", "excited"],lvl:1,bands:"spe"},
 {e:"🐶",s:"A big dog runs up to you.",t:"A big dog runs up to you and barks.",ok:["scared", "surprised"],lvl:1,bands:"spe"},
 {e:"🧩",s:"You finish a hard puzzle.",t:"You finally finish a very hard puzzle.",ok:["proud", "happy"],lvl:1,bands:"spe"},
 {e:"🌙",s:"Your grown-up is away. You miss them.",t:"Your grown-up is away for the night and you miss them.",ok:["sad", "lonely"],lvl:1,bands:"spe"},
 {e:"📨",t:"Your friend invites everyone but you to a party.",ok:["sad", "lonely", "disappointed"],lvl:2,bands:"pe"},
 {e:"🎢",t:"You are about to ride a very big roller coaster.",ok:["nervous", "excited", "scared"],lvl:2,bands:"pe"},
 {e:"🚲",t:"Your sister gets a new bike and you do not.",ok:["jealous", "sad", "angry"],lvl:2,bands:"pe"},
 {e:"📝",t:"You have a spelling test tomorrow.",ok:["nervous", "scared"],lvl:2,bands:"pe"},
 {e:"🏠",t:"You move to a new town and do not know anyone.",ok:["lonely", "nervous", "sad"],lvl:3,bands:"pe"},
 {e:"🎁",t:"A friend gives you a present they made.",ok:["happy", "grateful", "surprised"],lvl:2,bands:"pe"},
 {e:"🔧",t:"You build a model for an hour and it keeps falling apart.",ok:["frustrated", "angry", "disappointed"],lvl:3,bands:"e"},
 {e:"⚽",t:"Your teammate scores the winning goal. You wanted to.",ok:["jealous", "happy", "disappointed"],lvl:3,bands:"e"},
 {e:"🤝",t:"A friend stays up late to help you finish your project.",ok:["grateful", "happy"],lvl:2,bands:"e"}
]);
add(GT.THANK_PROMPTS,["Something that tasted yummy", "A kind thing someone said", "Something in nature you love", "A game or toy you enjoy", "Someone who makes you laugh", "Something that keeps you safe"]);
if(Array.isArray(GT.THANK_CHIPS)){const i=GT.THANK_CHIPS.findIndex(c=>/my family/.test(c));if(i>=0)GT.THANK_CHIPS[i]="🏡 my family";add(GT.THANK_CHIPS,["🌈 colors", "🎶 music", "🛏️ my bed", "💧 clean water"]);}
add(GT.WONDER_CARDS,[{e:"🐝",q:"How do bees make honey?"},{e:"🍂",q:"Why do leaves change color?"},{e:"🌊",q:"Why is the sea salty?"},{e:"🌋",q:"What is inside a volcano?"},{e:"🦴",q:"Why do we have bones?"},{e:"🚀",q:"How does a rocket go up?"},{e:"🐦",q:"How do birds fly?"},{e:"🧊",q:"Why does ice float?"},{e:"🔊",q:"How do we hear sounds?"},{e:"🐘",q:"How do elephants use their trunks?"}]);
add(GT.WONDER_TOPICS,[{e:"🌱",t:"Plants",qs:["How do trees drink water?", "Why do leaves turn red in autumn?", "How does a seed know to grow?"]},
{e:"🌍",t:"Earth",qs:["What is inside the Earth?", "Why do we have seasons?", "How are mountains made?"]},
{e:"⚙️",t:"Machines",qs:["How do airplanes stay up?", "How does a bike work?", "How does a microwave heat food?"]},
{e:"🌊",t:"The sea",qs:["Why is the sea salty?", "How deep is the ocean?", "How do whales sing?"]},
{e:"🎵",t:"Music",qs:["Why do drums go boom?", "How does a guitar make sound?", "Why does music change how we feel?"]}
]);
window.GTMore={added:true};
})();
