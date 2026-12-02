/* Glimmer Trail — content. Edit this file to change lessons, games, and prompts. */
const GT={};
GT.BANDS={s:{label:"Seedlings",ages:"3–5",emoji:"🌱"},p:{label:"Sprouts",ages:"6–8",emoji:"🌿"},e:{label:"Explorers",ages:"9–11",emoji:"🌳"}};
GT.AVATARS=["🦊","🐼","🐯","🦉","🐸","🐙","🦄","🐢","🐧","🦋","🐳","🦁"];
GT.FEELINGS=[{e:"😄",t:"Happy"},{e:"😊",t:"Calm"},{e:"😐",t:"Okay"},{e:"😟",t:"Worried"},{e:"😢",t:"Sad"}];

/* Regions: three kinds of growth. */
GT.REGIONS=[
 {id:"heart",title:"Heart Cove",emoji:"💗",color:"#f9a8d4",desc:"Feelings and kindness",quests:["breathe","nameit","kindheart","thankjar","tryagain"]},
 {id:"mind",title:"Mind Meadow",emoji:"🧠",color:"#c4b5fd",desc:"Thinking and curiosity",quests:["notice","wonder","askwhy","teach","memory","focus","sortit"]},
 {id:"body",title:"Body Hills",emoji:"💪",color:"#86efac",desc:"Moving and rhythm",quests:["stretch","moves","beat"]}
];

GT.QUESTS=[
 {id:"breathe",domain:"heart",title:"Breathe",emoji:"🫧",color:"#5eead4",flower:"🪷",
  skill:"Calming the body so the mind can focus and learn.",
  home:"Show me how you made your bubble. When could you use it today?",
  intro:{s:"Let's blow a magic bubble with our breath!",p:"Let's calm our bodies with a breathing bubble.",e:"A calm body helps a focused mind. Let's practice a breathing rhythm."},
  learn:["I can calm my body.","Slow breaths help me feel steady.","I can start again if I lose count.","Calm helps me learn."]},
 {id:"nameit",domain:"heart",title:"Feelings Detective",emoji:"🕵️",color:"#fda4af",flower:"🌺",
  skill:"Naming feelings and choosing a helpful way to respond (emotional vocabulary and regulation).",
  home:"What feeling did you notice most today? Where did you feel it in your body?",
  intro:{s:"Let's be feelings detectives! How would someone feel?",p:"Feelings are clues. Let's figure out how people might feel, and what can help.",e:"Naming a feeling makes it easier to handle. Let's read some situations and build your toolbox."},
  learn:["All feelings are okay to have.","Naming a feeling helps me handle it.","My body gives me clues about feelings.","I have tools for big feelings."]},
 {id:"kindheart",domain:"heart",title:"Kind Heart",emoji:"💞",color:"#f9a8d4",flower:"🌸",
  skill:"Empathy and kindness: noticing how others feel and choosing to help.",
  home:"Who did you help or include this week? How did it feel?",
  intro:{s:"Let's practice being kind!",p:"Kindness is a superpower. Let's practice it!",e:"Empathy means imagining how someone else feels. Let's practice kind choices and plan a kind act."},
  learn:["Kindness makes me feel good too.","I can notice how others feel.","Small kind acts matter.","I can choose to include people."]},
 {id:"thankjar",domain:"heart",title:"Thank-You Jar",emoji:"🫙",color:"#fde68a",flower:"🌼",
  skill:"Gratitude: noticing good things, which supports mood and connection.",
  home:"What are three small good things from today?",
  intro:{s:"Let's fill the thank-you jar!",p:"Let's fill the jar with things we are thankful for.",e:"Noticing good things trains your attention toward what is working. Let's fill the jar."},
  learn:["There are good things around me.","Saying thank you feels good.","I can notice small happy things.","Gratitude helps me feel calm."]},
 {id:"tryagain",domain:"heart",title:"Try Again",emoji:"🌈",color:"#86efac",flower:"🌹",
  skill:"Staying curious after mistakes. Mistakes are information.",
  home:"Tell me about a mistake that taught you something this week.",
  intro:{s:"Puzzles are fun, and 'not yet' is okay!",p:"Mistakes help our brains grow. Let's try some puzzles!",e:"Struggle is where learning happens. Let's work some patterns and notice how we handle 'not yet'."},
  learn:["Mistakes help my brain grow.","'Not yet' is different from 'never'.","I can try a new strategy.","Asking for a hint is smart."]},

 {id:"notice",domain:"mind",title:"Notice",emoji:"👀",color:"#fcd34d",flower:"🌻",
  skill:"Paying attention on purpose, using the senses.",
  home:"What is one thing you noticed today that you usually miss?",
  intro:{s:"Let's be treasure hunters with our senses!",p:"Let's use our senses to notice the world around us.",e:"Noticing is the first step of learning anything. Let's tune in to your senses."},
  learn:["Noticing makes ordinary things interesting.","I can pay attention on purpose.","My senses are learning tools.","Small details can be big clues."]},
 {id:"wonder",domain:"mind",title:"Wonder",emoji:"💭",color:"#c4b5fd",flower:"🌷",
  skill:"Asking your own questions and guessing before you look.",
  home:"What are you wondering about right now? How could we find out together?",
  intro:{s:"Let's pick something to wonder about!",p:"Great learners ask great questions. Let's wonder!",e:"Curiosity drives learning. Let's write a real question and make a prediction."},
  learn:["Questions are powerful.","I can guess before I know.","Not knowing yet is exciting.","I can find answers in many ways."]},
 {id:"askwhy",domain:"mind",title:"Ask Why",emoji:"🔎",color:"#fdba74",flower:"🍀",
  skill:"Following a question deeper, one 'why' at a time.",
  home:"Pick something and ask 'why?' three times. Where does the chain end up?",
  intro:{s:"Let's follow a 'why' trail!",p:"Each answer can lead to a new why. Let's follow the trail.",e:"Every answer hides a deeper question. Let's follow a chain of why."},
  learn:["Every answer can lead to a new question.","I choose which question to follow.","Learning is like following a trail.","There is always more to discover."]},
 {id:"teach",domain:"mind",title:"Teach a Friend",emoji:"🤝",color:"#f9a8d4",flower:"🪻",
  skill:"Explaining in your own words (the best test of understanding).",
  home:"Can you teach me one thing you learned today, as if I were five?",
  intro:{s:"Let's help Glim learn something new!",p:"When we teach, we learn twice. Let's teach Glim!",e:"If you can explain it simply, you understand it. Let's teach Glim."},
  learn:["Teaching helps me understand.","I can explain things in my own words.","Steps help me remember.","Learning is better when we share it."]},
 {id:"memory",domain:"mind",title:"Memory Lanterns",emoji:"🏮",color:"#fb923c",flower:"🌟",
  skill:"Working memory: holding a short sequence in mind and repeating it.",
  home:"Let's play 'I packed my bag with…' and add one item each turn.",
  intro:{s:"Watch the lanterns glow, then copy them!",p:"Watch the lanterns glow in order. Then copy the pattern.",e:"Train your working memory: watch the sequence, hold it in your mind, and repeat it."},
  learn:["My memory gets stronger with practice.","Chunking and chanting help me remember.","It is okay to watch again.","Focus helps me remember."]},
 {id:"focus",domain:"mind",title:"Focus Finder",emoji:"🔍",color:"#7dd3fc",flower:"💠",
  skill:"Visual attention: spotting what is different, calmly and carefully.",
  home:"Play 'I spy' on a walk. Who can find the smallest detail?",
  intro:{s:"One picture is different. Can you find it?",p:"Find the one that does not match. Take your time!",e:"Scan carefully and spot the odd one out. Accuracy beats speed."},
  learn:["Slow looking finds more.","I can focus on one thing at a time.","Details matter.","Taking my time works well."]},
 {id:"sortit",domain:"mind",title:"Sort It",emoji:"🧺",color:"#a7f3d0",flower:"🌿",
  skill:"Categorizing: finding the rule that groups things together.",
  home:"Sort the laundry or toys in a new way. What rule did you use?",
  intro:{s:"Let's put things in the right basket!",p:"Every group has a rule. Let's sort things into baskets.",e:"Classification is a core thinking skill. Sort each item by its rule."},
  learn:["Groups have rules.","Sorting helps me think clearly.","I can check my thinking with a hint.","The same things can be sorted in different ways."]},

 {id:"stretch",domain:"body",title:"Stretch & Grow",emoji:"🧘",color:"#bbf7d0",flower:"🌾",
  skill:"Body awareness and gentle movement to release tension and energize.",
  home:"Do one stretch together. How does your body feel afterward?",
  intro:{s:"Let's stretch and grow like plants!",p:"Let's stretch our bodies slowly, like growing plants.",e:"Movement helps focus and mood. Let's do a gentle stretch sequence."},
  learn:["Moving helps me feel better.","I can listen to my body.","Slow movements are strong too.","Stretching wakes me up and calms me down."]},
 {id:"moves",domain:"body",title:"Animal Moves",emoji:"🦘",color:"#fde047",flower:"🌵",
  skill:"Gross-motor play: strength, balance and coordination through animal movement.",
  home:"Pick an animal and move like it across the room. Race a grown-up!",
  intro:{s:"Let's move like animals!",p:"Time to move like animals. Tap the button each time you do one!",e:"Move like an animal, count each rep with a tap, and keep a steady pace."},
  learn:["My body is strong.","Moving is fun.","Balance gets better with practice.","I can go at my own pace."]},
 {id:"beat",domain:"body",title:"Tap the Beat",emoji:"🥁",color:"#fca5a5",flower:"🎶",
  skill:"Rhythm and coordination: listening, remembering a pattern, and tapping it back.",
  home:"Clap a rhythm and have them clap it back. Then swap!",
  intro:{s:"Listen to the beat, then tap it back!",p:"Listen to the rhythm, then tap the same beat.",e:"Listen, remember, and reproduce the rhythm. Timing matters, tempo does not."},
  learn:["I can listen carefully.","Rhythm is a pattern I can remember.","Practice makes my timing better.","Music uses my brain and body together."]}
];

/* ---- Notice ---- */
GT.SENSES=[
 {k:"see",e:"👀",say:{s:"Look around. What do you see?",p:"Look around slowly. What do you notice with your eyes?",e:"Look around slowly. What is one small detail you notice with your eyes?"},opts:["🌈 a color","🪟 a window","🌳 a plant","🧸 a toy","🐾 an animal"]},
 {k:"hear",e:"👂",say:{s:"Be very still. What do you hear?",p:"Close your eyes for a moment. What do you hear?",e:"Close your eyes for ten seconds. What sounds can you pick out?"},opts:["🐦 birds","🚗 a car","🗣️ voices","🌬️ wind","🤫 quiet"]},
 {k:"feel",e:"✋",say:{s:"What can you feel?",p:"What do you feel on your skin or under your body?",e:"What physical sensations can you notice right now?"},opts:["🧦 my socks","🪑 the chair","🌬️ air on my skin","🤲 my hands","🦶 my feet on the floor"]},
 {k:"smell",e:"👃",say:{s:"What can you smell?",p:"Take a gentle sniff. What do you smell?",e:"Take a slow breath in through your nose. What do you smell, if anything?"},opts:["🍎 food","🌸 flowers","🧼 soap","🌧️ rain","🤔 nothing"]},
 {k:"mind",e:"🧠",say:{s:"What is in your mind?",p:"What is a thought in your mind?",e:"Notice your thoughts. What is one thought passing through right now?"},opts:["😊 something fun","📚 something I learned","🍽️ food","😴 being tired","🤔 a question"]}
];

/* ---- Wonder ---- */
GT.WONDER_CARDS=[
 {e:"🌙",q:"Why does the moon follow us?"},{e:"🐛",q:"How does a caterpillar become a butterfly?"},
 {e:"🌧️",q:"Where does rain come from?"},{e:"🐟",q:"How do fish breathe in water?"},
 {e:"⭐",q:"Why do stars twinkle?"},{e:"🌱",q:"How does a seed grow?"}
];
GT.WONDER_TOPICS=[
 {e:"🐾",t:"Animals",qs:["Why do cats purr?","How do birds know where to fly?","Why do zebras have stripes?"]},
 {e:"🚀",t:"Space",qs:["Why does the moon change shape?","What is a star made of?","How big is the Sun?"]},
 {e:"🧍",t:"My body",qs:["Why do we need sleep?","Why does my heart beat?","Why do we get hiccups?"]},
 {e:"🌦️",t:"Weather",qs:["What makes thunder?","How are rainbows made?","Why does snow fall?"]},
 {e:"🍎",t:"Food",qs:["Where does bread come from?","Why are lemons sour?","How does popcorn pop?"]}
];
GT.WONDER_STEMS=["I wonder why…","I wonder how…","What would happen if…","What if…"];
GT.FIND_OUT=[{e:"🧑",t:"Ask someone"},{e:"📚",t:"Read a book"},{e:"💻",t:"Search with a grown-up"},{e:"🔬",t:"Try an experiment"},{e:"🔍",t:"Look closely"}];

/* ---- Ask Why ---- */
GT.CHAINS=[
 {id:"sky",e:"🌤️",title:"The sky is blue",start:"The sky is blue.",steps:[
  {opts:[{q:"Why is the sky blue?",a:"Sunlight looks white, but it is really all the colors mixed together. When it zooms through the air, the blue light gets bounced around the most."},
         {q:"Where does the light come from?",a:"From the Sun! Sunlight takes about eight minutes to travel through space and reach us."}]},
  {opts:[{q:"Why does blue bounce the most?",a:"Light travels in waves. Blue waves are short, so tiny bits of air bump them all around the sky."},
         {q:"Is the sky blue at night?",a:"No. At night our side of Earth faces away from the Sun, so there is no sunlight to bounce around and the sky looks dark."}]},
  {opts:[{q:"Why is the sunset orange?",a:"At sunset, sunlight takes a longer path through the air. Most of the blue bounces away before it reaches you, so orange and red are left."},
         {q:"Do other planets have blue skies?",a:"Not always! Mars has a dusty daytime sky that looks butterscotch. Its sunsets can look blue."}]}
 ]},
 {id:"plants",e:"🌿",title:"Plants grow toward light",start:"Plants grow toward the light.",steps:[
  {opts:[{q:"Why do plants need light?",a:"Plants use light to make their own food. This is called photosynthesis (say: foe-toh-SIN-thuh-sis)."},
         {q:"How do plants know where the light is?",a:"Special plant chemicals gather on the shady side and make it grow faster. That bends the plant toward the light."}]},
  {opts:[{q:"How do plants make food from light?",a:"Leaves catch sunlight and mix it with air and water to make sugar. The sugar gives the plant energy."},
         {q:"What do plants give back?",a:"Plants release oxygen. That is the part of the air that people and animals breathe."}]},
  {opts:[{q:"Where does the water come from?",a:"Roots soak up water from the soil and carry it up to the leaves, a bit like tiny drinking straws."},
         {q:"What if a plant has no light?",a:"It becomes pale and weak because it cannot make enough food. That is why seeds love a sunny windowsill."}]}
 ]},
 {id:"sleep",e:"😴",title:"We need sleep",start:"People need sleep every night.",steps:[
  {opts:[{q:"Why do we need sleep?",a:"Sleep gives your body time to rest and grow, and your brain time to sort what you learned during the day."},
         {q:"How much sleep do kids need?",a:"Most school-age kids do best with about nine to eleven hours. Younger children need even more."}]},
  {opts:[{q:"What does the brain do while we sleep?",a:"It tidies up. It strengthens memories, clears out waste, and gets ready for tomorrow."},
         {q:"Why do we dream?",a:"Scientists are still studying this! Dreams seem to happen when the brain is busy sorting memories and feelings."}]},
  {opts:[{q:"Why does a dark room help?",a:"Darkness tells your body it is nighttime, so it makes a sleepy chemical called melatonin."},
         {q:"What happens if we do not sleep enough?",a:"We feel grumpy, find it hard to focus, and learn less. A good night's sleep helps a lot."}]}
 ]}
];
GT.WHERE_MORE=[{e:"🧑",t:"Ask a grown-up"},{e:"📚",t:"Find a book"},{e:"🔬",t:"Try an experiment"},{e:"🎨",t:"Draw what I learned"}];

/* ---- Teach ---- */
GT.TEACH_SEQ=[
 {title:"How to plant a seed",steps:[["⛏️","Dig a little hole"],["🌰","Put the seed in"],["🟤","Cover it with soil"],["💧","Give it water"]]},
 {title:"How to wash your hands",steps:[["💦","Wet your hands"],["🧼","Add soap"],["🙌","Rub and scrub"],["🚿","Rinse and dry"]]},
 {title:"How to make a sandwich",steps:[["🍞","Put out two slices of bread"],["🧈","Spread something yummy"],["🥬","Add your fillings"],["🥪","Put the slices together"]]},
 {title:"How to get ready for bed",steps:[["🪥","Brush your teeth"],["👕","Put on pajamas"],["📖","Read a story"],["💤","Close your eyes"]]}
];
GT.TEACH_TOPICS=["Why the sky is blue","How plants make food","Why slow breathing helps","Something I am good at","Something I learned today"];
GT.TEACH_FOLLOW=["Can you give me an example?","What is the hardest part to understand?","How would you check that you did it right?","What would you say to someone who feels stuck?","Is there a simpler way to say that?"];

GT.STRATEGIES=["🔍 I looked for a pattern","🔢 I counted","🙋 I used a hint","🌬️ I took a breath","🔁 I tried again"];

/* ---- Feelings Detective ---- */
GT.FEEL_WORDS=[
 {k:"happy",e:"😄",t:"Happy",bands:"spe"},{k:"sad",e:"😢",t:"Sad",bands:"spe"},{k:"angry",e:"😠",t:"Angry",bands:"spe"},{k:"scared",e:"😨",t:"Scared",bands:"spe"},
 {k:"surprised",e:"😲",t:"Surprised",bands:"pe"},{k:"proud",e:"🤗",t:"Proud",bands:"pe"},
 {k:"embarrassed",e:"😳",t:"Embarrassed",bands:"e"},{k:"disappointed",e:"😞",t:"Disappointed",bands:"e"}
];
GT.SCENARIOS=[
 {e:"🎂",s:"It is your birthday and everyone sings.",t:"Your whole family sings to you on your birthday.",ok:["happy","proud","surprised"],lvl:1,bands:"spe"},
 {e:"🧸",s:"Your toy broke.",t:"Your favorite toy breaks.",ok:["sad","angry","disappointed"],lvl:1,bands:"spe"},
 {e:"⛈️",s:"A loud storm at night.",t:"There is loud thunder while you are trying to sleep.",ok:["scared","surprised"],lvl:1,bands:"spe"},
 {e:"🎠",s:"Someone took your turn on the swing.",t:"Someone cuts in front of you for your turn on the swing.",ok:["angry","sad"],lvl:1,bands:"spe"},
 {e:"👟",s:"You tied your shoes by yourself!",t:"You finally learn to tie your shoes by yourself.",ok:["proud","happy"],lvl:1,bands:"spe"},
 {e:"🎁",s:"A surprise gift is on your bed.",t:"You find a surprise gift on your bed.",ok:["surprised","happy"],lvl:1,bands:"spe"},
 {e:"🤝",s:"You helped a friend and they smiled.",t:"You help a friend with a problem and they smile at you.",ok:["proud","happy"],lvl:1,bands:"spe"},
 {e:"🎤",t:"You forget your words when everyone is listening.",ok:["embarrassed","scared"],lvl:2,bands:"e"},
 {e:"⚽",t:"Your team loses the game you practiced for all week.",ok:["disappointed","sad","angry"],lvl:2,bands:"pe"},
 {e:"🏫",t:"It is your first day at a new school.",ok:["scared","surprised","happy"],lvl:3,bands:"pe"},
 {e:"🏆",t:"Your friend wins a prize and you did not win one.",ok:["happy","disappointed","sad"],lvl:3,bands:"e"},
 {e:"🎈",t:"Your little brother pops your balloon on purpose.",ok:["angry","sad"],lvl:2,bands:"pe"}
];
GT.BODY_SPOTS=["Tummy","Chest","Hands","Face","Shoulders","Throat"];
GT.TOOLBOX=[
 {k:"breath",e:"🌬️",t:"Take 3 slow breaths"},{k:"hug",e:"🤗",t:"Ask for a hug"},{k:"squeeze",e:"🧸",t:"Squeeze something soft"},
 {k:"count",e:"🔢",t:"Count to 10"},{k:"draw",e:"🎨",t:"Draw how I feel"},{k:"tell",e:"🗣️",t:"Tell someone I trust"},
 {k:"move",e:"🚶",t:"Take a walk or stretch"},{k:"water",e:"💧",t:"Drink some water"}
];

/* ---- Kind Heart ---- */
GT.KIND_SCEN=[
 {e:"🍽️",t:"A new kid is sitting alone at lunch.",opts:[{t:"Invite them to sit with you",k:2},{t:"Smile and say hi, then walk past",k:1},{t:"Pretend you did not see",k:0}]},
 {e:"🍦",t:"Your friend drops their ice cream and looks sad.",opts:[{t:"Offer a bite of yours",k:2},{t:"Say 'oh well'",k:1},{t:"Laugh",k:0}]},
 {e:"🧩",t:"A classmate is stuck on a puzzle and getting upset.",opts:[{t:"Ask if they want help, and let them try first",k:2},{t:"Do it for them quickly",k:1},{t:"Tell them it is easy",k:0}]},
 {e:"🤕",t:"Someone falls and scrapes their knee.",opts:[{t:"Check on them and get a grown-up",k:2},{t:"Say 'are you okay?' and keep playing",k:1},{t:"Keep running",k:0}]},
 {e:"🎲",t:"A game is starting and one kid is not picked.",opts:[{t:"Ask them to join your team",k:2},{t:"Say 'maybe next time'",k:1},{t:"Say nothing",k:0}]}
];
GT.MISSIONS=["Draw a picture for someone","Say a real thank-you to someone","Help with a chore without being asked","Share something you like","Give someone a kind compliment","Invite someone to play","Write a kind note"];

/* ---- Thank-You Jar ---- */
GT.THANK_PROMPTS=["Something that made you smile today","A person who helped you","A small thing you almost missed","Something your body can do","A place that feels safe","Something you learned recently"];
GT.THANK_CHIPS=["👨‍👩‍👧 my family","🐶 my pet","🍎 yummy food","🧸 my toys","🏠 my home","☀️ the sunshine","🤗 my friends","📚 stories"];

/* ---- Memory Lanterns ---- */
GT.LANTERN_COLORS=["#ef4444","#3b82f6","#22c55e","#facc15","#a855f7","#fb923c"];
GT.LANTERN_TONES=[262,330,392,440,494,523];

/* ---- Focus Finder ---- */
GT.FOCUS_TIERS=[
 [["🍎","🍌"],["🐶","🐱"],["⭐","🌙"],["🚗","🌳"]],
 [["🐶","🐺"],["🍎","🍅"],["😀","😐"],["🔴","🟠"],["🐱","🐯"]],
 [["🙂","🙃"],["🔵","🟣"],["⬅️","➡️"],["🕐","🕑"],["🍊","🏀"],["6","9"],["b","d"],["🟩","🟢"]]
];

/* ---- Sort It ---- */
GT.SORT_RULES={
 s:[
  {lvl:1,hint:"Animals are alive. Food is for eating!",bins:["Animals 🐾","Food 🍽️"],items:[["🐶","dog",0],["🐱","cat",0],["🐰","rabbit",0],["🐘","elephant",0],["🍎","apple",1],["🍌","banana",1],["🍕","pizza",1],["🥕","carrot",1]]},
  {lvl:1,hint:"Think: is it very big or very small?",bins:["Big 🐘","Small 🐜"],items:[["🐘","elephant",0],["🐋","whale",0],["🚌","bus",0],["🏔️","mountain",0],["🐜","ant",1],["🍬","candy",1],["🪙","coin",1],["🐞","ladybug",1]]},
  {lvl:1,hint:"Hot things can warm you. Cold things are chilly!",bins:["Hot 🔥","Cold ❄️"],items:[["🔥","fire",0],["☀️","sun",0],["☕","hot cocoa",0],["🍲","soup",0],["❄️","snow",1],["🧊","ice",1],["⛄","snowman",1],["🍦","ice cream",1]]}
 ],
 p:[
  {lvl:1,hint:"Living things grow and need food or water.",bins:["Living 🌱","Not living 🪨"],items:[["🐕","dog",0],["🌳","tree",0],["🐟","fish",0],["🌻","sunflower",0],["🪨","rock",1],["🚗","car",1],["⚽","ball",1],["🧱","brick",1]]},
  {lvl:1,hint:"Even numbers can be split into two equal groups.",bins:["Even 2️⃣","Odd 1️⃣"],items:[["2","two",0],["4","four",0],["10","ten",0],["16","sixteen",0],["3","three",1],["7","seven",1],["9","nine",1],["13","thirteen",1]]},
  {lvl:2,hint:"Where does the animal live: on land or in water?",bins:["Land 🌍","Water 🌊"],items:[["🐘","elephant",0],["🐒","monkey",0],["🦒","giraffe",0],["🐄","cow",0],["🐟","fish",1],["🐙","octopus",1],["🐳","whale",1],["🦈","shark",1]]},
  {lvl:2,hint:"Fruits have seeds inside. Vegetables are other plant parts, like roots and leaves.",bins:["Fruit 🍎","Vegetable 🥦"],items:[["🍎","apple",0],["🍌","banana",0],["🍇","grapes",0],["🍓","strawberry",0],["🥕","carrot",1],["🥦","broccoli",1],["🥬","lettuce",1],["🥔","potato",1]]}
 ],
 e:[
  {lvl:1,hint:"Mammals have fur or hair and feed their babies milk.",bins:["Mammal 🐾","Not a mammal"],items:[["🐕","dog",0],["🐘","elephant",0],["🐬","dolphin",0],["🦇","bat",0],["🐟","fish",1],["🦅","eagle",1],["🐍","snake",1],["🐢","turtle",1]]},
  {lvl:2,hint:"Renewable energy comes back naturally and does not run out.",bins:["Renewable ♻️","Not renewable ⛽"],items:[["☀️","sunlight",0],["💨","wind",0],["🌊","waves",0],["💧","flowing water",0],["🛢️","oil",1],["🪨","coal",1],["🔥","natural gas",1],["⛽","gasoline",1]]},
  {lvl:2,hint:"Solids keep their shape. Liquids pour. Gases spread out in the air.",bins:["Solid 🧊","Liquid 💧","Gas 💨"],items:[["🧊","ice",0],["🪨","rock",0],["🧱","brick",0],["🪵","wood",0],["💧","water",1],["🥛","milk",1],["🍯","honey",1],["🛢️","oil",1],["💨","air",2],["🎈","helium",2],["♨️","water vapor",2],["🌬️","oxygen",2]]},
  {lvl:3,hint:"A prime number can only be divided evenly by 1 and itself.",bins:["Prime","Not prime"],items:[["2","two",0],["3","three",0],["5","five",0],["7","seven",0],["11","eleven",0],["13","thirteen",0],["4","four",1],["6","six",1],["9","nine",1],["10","ten",1],["12","twelve",1],["15","fifteen",1]]}
 ]
};

/* ---- Stretch & Grow ---- */
GT.POSES=[
 {e:"🌻",t:"Sunflower reach",how:"Stand tall. Reach both arms up high like a sunflower and breathe in."},
 {e:"🦶",t:"Gentle toe touch",how:"Bend your knees a little and slowly reach toward your toes. Let your head hang heavy."},
 {e:"🌳",t:"Tree pose",how:"Stand on one foot, with the other foot resting on your ankle. Hold your arms up like branches. Hold on to a wall if you wobble."},
 {e:"🦋",t:"Butterfly",how:"Sit down and put the soles of your feet together. Let your knees flop open like wings."},
 {e:"🐱",t:"Cat and cow",how:"On hands and knees, round your back up like a cat, then let your belly sink down."},
 {e:"🌀",t:"Gentle twist",how:"Sit tall and slowly turn your shoulders to one side. Then switch to the other side."},
 {e:"🐢",t:"Shoulder rolls",how:"Roll your shoulders slowly backward in big circles, like a turtle waking up."},
 {e:"🏔️",t:"Mountain",how:"Stand with feet together, shoulders relaxed, and breathe like a strong, quiet mountain."},
 {e:"🙌",t:"Side bend",how:"Reach one arm up and over, leaning gently to the side. Then switch arms."},
 {e:"🧎",t:"Child's pose",how:"Kneel and sit back on your heels. Fold forward and rest your arms in front of you."}
];
GT.BODY_FEEL=[{k:"energized",e:"⚡",t:"Energized"},{k:"relaxed",e:"😌",t:"Relaxed"},{k:"sleepy",e:"😴",t:"Sleepy"},{k:"same",e:"🙂",t:"About the same"}];

/* ---- Animal Moves ---- */
GT.MOVES=[
 {e:"🐸",name:"Frog hops",how:"Crouch down and do small, safe hops in place.",unit:"hops"},
 {e:"🐻",name:"Bear steps",how:"Walk on hands and feet, slow and strong. Count each step with a tap.",unit:"steps"},
 {e:"🦀",name:"Crab walk",how:"Sit, lift your hips, and scuttle sideways. Tap each step.",unit:"steps"},
 {e:"🐘",name:"Elephant stomps",how:"Stomp heavy feet and swing your trunk arm.",unit:"stomps"},
 {e:"🦘",name:"Kangaroo hops",how:"Little bouncy hops with your hands tucked like paws.",unit:"hops"},
 {e:"🦆",name:"Duck waddles",how:"Waddle with knees bent and tail wiggling.",unit:"waddles"},
 {e:"🐍",name:"Snake sways",how:"Stand and sway your body side to side like a snake.",unit:"sways"},
 {e:"🦩",name:"Flamingo balance",how:"Stand on one leg. Hold on to something if you need it. Switch legs when the timer ends.",timed:true,secs:10}
];

/* ---- Tap the Beat: gaps between taps in beats; first tap starts the pattern. ---- */
GT.BEATS=[
 [[1,1],[1,1,1]],
 [[1,1,2],[2,1,1],[1,2,1]],
 [[1,1,2,1],[2,1,1,2],[1,2,1,2]],
 [[1,2,1,2,1],[2,1,1,1,2],[1,1,2,1,1]],
 [[1,0.5,0.5,1,2],[0.5,0.5,1,0.5,0.5,2],[1,1,0.5,0.5,2]]
];
