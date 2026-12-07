/* Glimmer Trail: Pet voice. Gives the pet a bigger vocabulary and a feel for the day, the season and the celebration.
   - GTVoice.line(kind, ctx, fallback) picks a varied line for feeding, washing, napping, cuddles, playing, walking around and more.
     It never repeats the last few lines, mixes in lines for the current season and celebration, and falls back to the old line if anything is missing.
   - The pet also says a gentle thought now and then when you are quiet in the Pet House (text only, never read aloud on its own).
   Seasons follow GTSeason (so ?date=2026-12-25 works) and the southern-hemisphere setting. Loaded after season.js. */
(function(){
"use strict";
const A=()=>window.GT_API,G=()=>window.GTPet,S=()=>window.GTSeason;
const $=(s,r=document)=>r.querySelector(s);

const B={
 feed:{all:["Yum, yum! {e} Thank you, {n}!","Mmm, {it}! That is so tasty!","Nom nom nom! {e} My tummy is happy!","{e} Delicious! You take such good care of me, {n}.","Crunch, munch! Thanks for the snack, {n}!","That hit the spot! {e}","Ooh, {it}! What a treat!","Yummy! Now I have lots of energy!","Thank you for looking after me, {n}!"],
  winter:["{e} Warm and yummy! Winter snacks are the best.","Mmm, {it}! It helps me stay warm."],spring:["{e} Fresh and tasty, just like spring!"],summer:["{e} So refreshing on a sunny day!"],autumn:["{e} Yummy! Autumn is a cozy time for snacks."]},
 wash:{all:["All clean and sparkly!","Splish splash! I feel brand new!","Bubbles, bubbles everywhere! 🫧","Squeaky clean! Thank you, {n}.","Ahh, that was refreshing!","I smell like flowers now!"],
  winter:["Warm bubbles on a cold day. Lovely!"],summer:["A splashy bath on a hot day. So cool!"],spring:["Clean as a spring shower!"],autumn:["Clean and fluffy, ready for cozy autumn."]},
 nap:{all:["Zzz… sweet dreams.","Time for a cozy nap… zzz…","Night night… I'll dream of stars.","Yawn… a little rest helps me grow."],
  winter:["Zzz… cozy under a warm blanket…","Yawn… I could sleep like a bear in winter…"],summer:["Zzz… a nap in the warm shade…"],autumn:["Zzz… cozy as a squirrel in a nest…"],spring:["Zzz… dreaming of flowers…"]},
 wake:{all:["Ahh, that was a good nap!","I feel so rested!","Good rest! What shall we do now, {n}?","Stretch, stretch! I'm ready!"],winter:["Ahh, warm and rested. Ready for a winter day!"]},
 love:{all:["{n}, I love you! 💛","You're my favourite person, {n}!","Hugs! You make me feel safe and happy.","I'm so glad we're friends, {n}!","Thanks for the cuddle! 💛","You are kind, and I like being with you."],
  winter:["Your cuddles keep me warm!"],summer:["A cuddle is nice, even on a sunny day!"],spring:["You make me feel like spring flowers!"],autumn:["Cuddles are the best on a crisp autumn day!"]},
 hello:{all:["Hi {n}! I'm so happy you're here! 💛","Yay, it's you, {n}! What shall we do?","Hello, {n}! I was hoping you'd visit.","Happy {weekday}, {n}!"],
  morning:["Good morning, {n}! Ready for a bright new day?"],afternoon:["Good afternoon, {n}! What shall we do?"],evening:["Good evening, {n}! How was your day?"],night:["It's getting late, {n}. A little quiet time is nice."],
  winter:["Brr! It's chilly out. Let's stay cozy, {n}!"],spring:["Spring is here! Flowers are waking up, {n}!"],summer:["It's a sunny season, {n}! Let's play!"],autumn:["Crunchy leaves outside, {n}! Autumn is here."]},
 playing:{all:["Wheee!","Catch it!","Again, again!","So much fun!","Look at me go!","Boing, boing!","You're the best playmate!","Higher, higher!","Whoa, so fast!"],winter:["Let's go play in the snow later!"],summer:["Playing in the sunshine is the best!"]},
 playdone:{all:["That was so fun! Thank you for playing, {n}! 💛","Phew! Playing is the best. Thank you, {n}!","I loved that! Let's play again soon."]},
 out:{all:["Fresh air! Let's explore.","Time for an adventure!","Outside we go! What will we find?"],winter:["Brr! It's snowy out here! ❄️","Crunch, crunch! Snow under my feet!","Look, everything is white!"],summer:["Phew, it's sunny! Let's find some shade."],autumn:["Crunchy leaves! 🍂"],spring:["Spring! Everything is turning green."]},
 in:{all:["Home sweet home!","It's cozy being back home.","Ahh, warm and snug."],winter:["Warm at last! Hot cocoa weather."]},
 flowers:{all:["So pretty! These flowers smell lovely.","A flower for you! 🌼","Bees love flowers. They help them grow!"],spring:["Spring flowers are blooming!"],summer:["Flowers love the sunshine!"],autumn:["Some flowers get ready to rest for winter."]},
 shade:{all:["Ahh, the shade feels nice.","What a big, friendly tree!","Trees give us shade and homes for birds."],autumn:["The leaves are changing colour!"]},
 ball:{all:["Kick! Here comes the ball!","Goal! You are so good at this!","Run, run, run!"]},
 fly:{all:["Look at the butterflies!","Wheee! They are so fast!","Butterflies start out as caterpillars!"]},
 duck:{all:["Quack, quack! The ducks say hello.","Splash! Ducks love the pond.","Ducks have waterproof feathers. Splish splash!"]},
 frog:{all:["Ribbit! The frog hopped away.","Hop, hop, hop!","Frogs can jump really far!"]},
 rainbow:{all:["A rainbow! Red, orange, yellow, green, blue and purple.","Rainbows appear when sun shines through rain."]},
 read:{all:["Story time! Once upon a time, a little pet found a glowing lantern…","Let's read about stars and fireflies!","Reading is a super power!"]},
 idle:{all:["I wonder what we'll do today…","Did you know? Fireflies make their own light!","I like it when you visit, {n}.","Let's learn something new today. Even 1% better is great!","Deep breaths are calming. In… and out…","Stars are faraway suns!","Today is {weekday}, {month} {d}!"],
  winter:["Did you know? Every snowflake has six sides.","Winter days are short, so the nights are long and cozy.","Some animals, like bears, take long winter naps.","Birds fluff their feathers to stay warm in winter."],
  spring:["Spring rain helps flowers grow!","Baby birds hatch in spring.","The days are getting longer. More sunshine!","Bees visit flowers and help them grow."],
  summer:["Summer days are long and sunny!","Remember to drink water when it's hot!","Fireflies come out on warm summer nights."],
  autumn:["Leaves change colour in autumn!","Squirrels collect nuts for winter.","Many birds fly to warmer places in autumn.","The days are getting shorter."]}
};
const CELFACT={
 christmas:["Christmas is a time for being kind and sharing.","Christmas lights make the dark nights sparkle!"],
 hanukkah:["Hanukkah is the festival of lights. It lasts eight nights."],
 kwanzaa:["Kwanzaa celebrates family, community and growing together."],
 newyear:["A new year is a fresh start. Let's get 1% better each day!"],
 diwali:["Diwali is the festival of lights. Light wins over dark!"],
 halloween:["Halloween is coming! Do you have a costume idea?"],
 valentines:["Valentine's Day is for sharing kindness and love."]
};
const MONTHS=["January","February","March","April","May","June","July","August","September","October","November","December"];
const DAYS=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
const hist={};

function ctxVals(c){
  let t=new Date();try{t=S().today()}catch(e){}
  let n="friend";try{n=A().prof().name}catch(e){}
  return {n:c&&c.name!=null?c.name:n,e:c&&c.it?c.it.e:"",it:c&&c.it?String(c.it.n).toLowerCase():"that",weekday:DAYS[t.getDay()],month:MONTHS[t.getMonth()],d:t.getDate()};
}
const fill=(s,v)=>String(s).replace(/\{(\w+)\}/g,(m,k)=>v[k]!=null?v[k]:m);
function season(){try{return S().season()}catch(e){return null}}
function tod(){const h=new Date().getHours();return h<12?"morning":h<17?"afternoon":h<21?"evening":"night"}
function celLines(kind){
  const out=[];let list=[];try{list=S().info().list}catch(e){}
  list.forEach(i=>{
    const c=i.c;
    if(kind==="hello"||kind==="love"||kind==="idle"){
      if(i.daysTo>0&&c.id!=="newyear"||(i.daysTo>0&&c.id==="newyear"&&i.daysTo<=3))out.push(`Only ${i.daysTo} more sleep${i.daysTo===1?"":"s"} until ${c.name}, {n}! ${c.emoji}`);
      if(i.on)out.push(c.len>1?`${c.greet} ${c.emoji} It's day ${i.dayNo} of ${c.name}!`:`${c.greet} ${c.emoji}`);
    }
    if(kind==="idle"&&CELFACT[c.id])out.push(...CELFACT[c.id]);
    if(kind==="love"&&c.id==="christmas"&&i.daysTo<=0)out.push("Best present ever: you, {n}! 🎁");
  });
  return out;
}
function pick(kind,pool){
  const h=hist[kind]||(hist[kind]=[]);
  let fresh=pool.filter(s=>!h.includes(s));if(!fresh.length){h.length=0;fresh=pool}
  const s=fresh[Math.floor(Math.random()*fresh.length)];
  h.push(s);if(h.length>4)h.shift();return s;
}
function line(kind,ctx,fb){
  const b=B[kind];if(!b)return fb;
  ctx=ctx||{};
  const s=season(),pool=b.all.slice();
  const extra=(b[s]||[]).concat(kind==="hello"?(b[tod()]||[]):[],celLines(kind));
  extra.forEach(x=>{pool.push(x);pool.push(x)});
  if(fb&&["out","in","flowers","shade","ball","fly","duck","frog","rainbow","read"].includes(kind))pool.push(fb);
  const out=fill(pick(kind,pool),ctxVals(ctx));
  return out+(ctx.x||"");
}

/* ---------- thoughts when it is quiet ---------- */
let lastThought=0;
function think(){
  const say=$("#ph-say"),rooms=window.GTRooms;
  if(!say||!rooms||document.hidden||$("#overlay .modal,#overlay .ph-modal")||$("#ph-dock .ph-stop"))return;
  if(Date.now()-rooms.state.last<25000||Date.now()-lastThought<40000)return;
  try{const p=G().P();if(["tum","fun","cln","rst"].some(k=>G().level(p,k)<60))return}catch(e){return}
  lastThought=Date.now();say.textContent=line("idle",{},"");
}
setInterval(think,15000);
window.GTVoice={line,kinds:()=>Object.keys(B),think};
})();
