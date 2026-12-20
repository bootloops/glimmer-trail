/* Glimmer Trail: Game Night 3. Card games to play with your pet buddy: Odd Card (like Old Maid), Go Fish and Snap.
   - Odd Card with Buddy: make pairs of animal cards and pass the lone sock 🧦 along. Whoever ends up holding the sock loses, gently. Buddy sometimes gives its sock away with a little wiggle at low levels, so noticing tells helps.
   - Go Fish with Buddy: ask for animals to make sets of four. Tap a card to ask. Buddy remembers some of what you asked for.
   - Snap with Buddy: cards turn over one at a time. When two in a row match, tap SNAP before Buddy does. Buddy's reaction time follows its level.
   - Buddy's level (1 to 5) follows how you do: two wins in a row make Buddy a little sharper, two losses a little gentler. Everything is played from simple rules on this device. No AI model.
   - Gentle by design: no scores that go down, and Buddy says good game. Each finished game gives +1 star.
   - Uses the shared Buddy kit from gamenight.js (so that file must be loaded first). Loaded after gamenight2.js. */
(function(){
"use strict";
const kit=window.GTNight&&window.GTNight.kit;
if(!kit)return;
const {$,$$,esc,rand,pick,shuf,reduced,later,stopAll,tone,who,petHTML,mood,say,finishGame,PERF,resultCard,introCard,LINES}=kit;
const lv=n=>Math.max(1,Math.min(5,(n|0)||1));
const ANIMALS=["🐶","🐱","🐰","🐻","🦊","🐼","🐸","🦁","🐯","🐵","🐷","🐮"];
Object.assign(LINES,{
 cardsStart:["Let's play cards! I love this game!","Cards time! Good luck, {n}!"],
 pairYou:["A pair! Nice one!","You made a pair!"],
 pairPet:["Yay, I made a pair!","Ooh, a pair for me!"],
 sockYou:["Ha ha, you got the lone sock! 🧦","The sock came to you! 🧦"],
 sockPet:["Oh no, I got the sock! 🧦 Ha ha!","The sock! 🧦 It's with me now."],
 fishGo:["Go fish!","Go fish! Let's see what you catch."],
 snapYou:["So quick, {n}! That pile is yours!","SNAP! You got it!"],
 snapPet:["Snap! I got that one!","Whoosh, my snap!"],
 snapEarly:["Not a match yet! Wait for two the same.","Hold on, those two are different!"],
 snapNone:["Nobody snapped! The pile keeps growing."],
 snapLate:["So close! Buddy was a little quicker."]
});

/* ---------- little card pieces ---------- */
const face=(e,cls)=>`<span class="cd-card ${cls||""}" aria-hidden="true"><b>${e}</b></span>`;
const stopT=t=>{try{clearTimeout(t)}catch(e){}};
const resultOf=(y,p)=>y>p?"win":y<p?"lose":"draw";
const TITLES={win:"You won!",lose:"Buddy won!",draw:"It's a tie!"};

/* ================= Odd Card (Old Maid) ================= */
const OMN={s:4,p:6,e:8},TELL=[.9,.6,.3,.1,0];
function dropPairs(h){
  const by={},rm=new Set(),pairs=[];
  h.forEach(c=>{if(c.sock)return;(by[c.e]=by[c.e]||[]).push(c)});
  for(const e in by){while(by[e].length>=2){const x=by[e].pop(),y=by[e].pop();rm.add(x.id);rm.add(y.id);pairs.push(e)}}
  return {rest:h.filter(c=>!rm.has(c.id)),pairs};
}
function oddcard(root,a){
  stopAll();
  const P=who(a),band=a.band(),L=lv(a.SK("oddcard").lvl),ID="oddcard";
  let tok=0;
  introCard(root,a,P,{emoji:"🧦",title:"Odd Card with Buddy",level:L,text:"Make pairs of animals and put them down. One card has no partner: the lone sock 🧦. Take turns picking a card from each other. Don't get stuck with the sock! (Also known as Old Maid.)",buttons:`<button class="big" id="om-go" type="button">Let's play!</button>`});
  $("#om-go").onclick=game;
  function game(){
    const my=++tok;stopAll();
    const alive=()=>tok===my&&root.isConnected;
    const n=OMN[band]||6;
    let hands,pairs={you:0,pet:0},turn="you",busy=true,over=false,petView=[],tell=false,picked=null,deckN=0;
    for(let tries=0;tries<50;tries++){
      const faces=shuf(ANIMALS).slice(0,n),deck=shuf([...faces.flatMap(e=>[{e},{e}]),{e:"🧦",sock:true}]).map((c,i)=>Object.assign(c,{id:i}));
      hands={you:[],pet:[]};deck.forEach((c,i)=>hands[i%2?"pet":"you"].push(c));
      deckN=deck.length;
      const d1=dropPairs(hands.you),d2=dropPairs(hands.pet);
      pairs={you:d1.pairs.length,pet:d2.pairs.length};hands={you:d1.rest,pet:d2.rest};
      if(hands.you.length>=2&&hands.pet.length>=2)break;
    }
    root.innerHTML=`<div class="gn-top">${petHTML(P)}<div class="gn-score" id="om-score" aria-live="polite"></div></div><p class="gn-turn center" id="om-turn" aria-live="polite"></p><p class="muted center cd-lab">Buddy's cards</p><div class="cd-hand" id="om-pet"></div><p class="muted center cd-lab">Your cards</p><div class="cd-hand" id="om-you"></div>`;
    function paint(){
      const sc=$("#om-score");if(sc)sc.innerHTML=`<span>Your pairs <b>${pairs.you}</b></span><span>Buddy's <b>${pairs.pet}</b></span>`;
      const t=$("#om-turn");if(t)t.innerHTML=over?"":turn==="you"?"⭐ <b>Your turn: tap one of Buddy's cards</b>":"🐾 <b>Buddy is picking…</b>";
      $("#om-pet").innerHTML=petView.map((c,i)=>`<button type="button" class="cd-card cd-back ${tell&&c.sock?"wiggle":""}" data-i="${i}" aria-label="Take card ${i+1} from Buddy" ${turn==="you"&&!busy&&!over?"":"disabled"}><b>✨</b></button>`).join("");
      $("#om-you").innerHTML=hands.you.map(c=>face(c.e,(c.sock?"sock ":"")+(picked===c.id?"picked":""))).join("");
      $$("#om-pet button").forEach(b=>b.onclick=()=>youTake(+b.dataset.i));
    }
    function startYourTurn(){
      petView=shuf(hands.pet);tell=hands.pet.some(c=>c.sock)&&Math.random()<TELL[L-1];
      turn="you";busy=false;picked=null;paint();
    }
    function take(taker,c,from){
      hands[from]=hands[from].filter(x=>x.id!==c.id);hands[taker].push(c);
      let pair=false;
      if(!c.sock){
        const m=hands[taker].find(x=>x.id!==c.id&&!x.sock&&x.e===c.e);
        if(m){hands[taker]=hands[taker].filter(x=>x.id!==c.id&&x.id!==m.id);pairs[taker]++;pair=true}
      }
      return pair;
    }
    function after(taker,c,pair){
      paint();
      if(pair){tone(a,660,.25,.09);mood("happy");say(a,P,taker==="you"?"pairYou":"pairPet")}
      else if(c.sock){tone(a,220,.35,.08);say(a,P,taker==="you"?"sockYou":"sockPet")}
      else tone(a,500,.12,.05);
      if(hands.you.length===0)return finish("you");
      if(hands.pet.length===0)return finish("pet");
      later(()=>{if(!alive())return;if(taker==="you")petTurn();else startYourTurn()},reduced()?500:1100);
    }
    function youTake(i){
      if(!alive()||busy||over||turn!=="you")return;
      const c=petView[i];if(!c)return;
      busy=true;const pair=take("you",c,"pet");after("you",c,pair);
    }
    function petTurn(){
      if(!alive()||over)return;
      turn="pet";busy=true;petView=shuf(hands.pet);mood("think");paint();
      later(()=>{
        if(!alive()||over)return;
        const c=pick(hands.you);picked=c.id;paint();
        later(()=>{if(!alive()||over)return;picked=null;mood("happy");const pair=take("pet",c,"you");after("pet",c,pair)},reduced()?400:900);
      },reduced()?500:1000+rand(500));
    }
    function finish(winner){
      over=true;busy=true;paint();
      const result=winner==="you"?"win":"lose";
      finishGame(a,{id:ID,result,perf:PERF[result]});
      say(a,P,winner==="you"?"sockPet":"sockYou");
      later(()=>{if(alive())resultCard(root,a,P,{result,title:result==="win"?"You won! Buddy has the sock! 🧦":"Buddy won! You have the sock! 🧦",detail:`Pairs: you ${pairs.you}, Buddy ${pairs.pet}.`,line:result,again:()=>oddcard(root,a)})},reduced()?700:1500);
    }
    mood("happy");say(a,P,"cardsStart");startYourTurn();
    window.GTNight3._om=()=>({hands,pairs,get turn(){return turn},get busy(){return busy},get over(){return over},deckN});
  }
}

/* ================= Go Fish ================= */
const GFN={s:5,p:7,e:9},GFM=[.2,.4,.6,.8,.95];
function gofish(root,a){
  stopAll();
  const P=who(a),band=a.band(),L=lv(a.SK("gofish").lvl),ID="gofish";
  let tok=0;
  introCard(root,a,P,{emoji:"🎣",title:"Go Fish with Buddy",level:L,text:"Ask Buddy for an animal you're holding. If Buddy has some, you get them all! If not, go fish. Collect all <b>4 of the same animal</b> to make a set. Most sets wins!",buttons:`<button class="big" id="gf-go" type="button">Let's play!</button>`});
  $("#gf-go").onclick=game;
  function game(){
    const my=++tok;stopAll();
    const alive=()=>tok===my&&root.isConnected;
    const n=GFN[band]||7,ranks=shuf(ANIMALS).slice(0,n),dealN=band==="s"?4:5;
    const stock=shuf(ranks.flatMap((e,r)=>[0,1,2,3].map(s=>({r,e,id:r*4+s}))));
    const hands={you:[],pet:[]},books={you:[],pet:[]},known=new Set();
    let turn="you",busy=true,over=false;
    for(let i=0;i<dealN;i++){hands.you.push(stock.pop());hands.pet.push(stock.pop())}
    const total=()=>books.you.length+books.pet.length;
    function checkBooks(w){
      const cnt={};hands[w].forEach(c=>cnt[c.r]=(cnt[c.r]||0)+1);
      const made=Object.keys(cnt).filter(r=>cnt[r]>=4).map(Number);
      made.forEach(r=>{hands[w]=hands[w].filter(c=>c.r!==r);books[w].push(r);known.delete(r)});
      return made;
    }
    ["you","pet"].forEach(checkBooks);
    root.innerHTML=`<div class="gn-top">${petHTML(P)}<div class="gn-score" id="gf-score" aria-live="polite"></div></div><p class="gn-turn center" id="gf-turn" aria-live="polite"></p><div class="gf-info center" id="gf-info"></div><div class="cd-hand" id="gf-pet" aria-hidden="true"></div><p class="muted center cd-lab" id="gf-lab">Tap an animal in your hand to ask Buddy for it</p><div class="cd-hand" id="gf-you"></div>`;
    const setsText=w=>books[w].length?books[w].map(r=>ranks[r]).join(" "):"none yet";
    function paint(){
      $("#gf-score").innerHTML=`<span>Your sets <b>${books.you.length}</b></span><span>Buddy's <b>${books.pet.length}</b></span>`;
      $("#gf-turn").innerHTML=over?"":turn==="you"?"⭐ <b>Your turn</b>":"🐾 <b>Buddy's turn</b>";
      $("#gf-info").innerHTML=`🎣 Pond: <b>${stock.length}</b> · Your sets: ${esc(setsText("you"))} · Buddy's sets: ${esc(setsText("pet"))}`;
      $("#gf-pet").innerHTML=hands.pet.map(()=>`<span class="cd-card cd-back cd-sm"><b>✨</b></span>`).join("");
      const by={};hands.you.forEach(c=>by[c.r]=(by[c.r]||0)+1);
      $("#gf-you").innerHTML=Object.keys(by).map(Number).sort((x,y)=>x-y).map(r=>`<button type="button" class="cd-tile" data-r="${r}" aria-label="Ask for ${ranks[r]}. You have ${by[r]}." ${turn==="you"&&!busy&&!over?"":"disabled"}>${face(ranks[r])}<i>×${by[r]}</i></button>`).join("")||`<p class="muted center">No cards in your hand</p>`;
      $$("#gf-you .cd-tile").forEach(b=>b.onclick=()=>youAsk(+b.dataset.r));
    }
    const talk=t=>say(a,P,t);
    const D=()=>reduced()?500:1100;
    function bookMsg(w,made){if(made.length){tone(a,784,.35,.1);talk(`${w==="you"?"You":"Buddy"} made a set of ${ranks[made[0]]}! ${w==="you"?"Great job!":"Yay!"}`)}}
    function refill(w){if(hands[w].length===0&&stock.length){for(let i=0;i<dealN&&stock.length;i++)hands[w].push(stock.pop());checkBooks(w)}}
    function next(p){
      if(!alive()||over)return;
      if(total()>=n)return end();
      refill(p);
      if(hands[p].length===0){
        const q=p==="you"?"pet":"you";refill(q);
        if(hands[q].length===0)return end();
        return next(q);
      }
      turn=p;busy=p==="pet";paint();
      if(p==="pet")petAsk();
    }
    function fish(w,r,then){
      if(!stock.length){talk("The pond is empty! Nothing to fish.");later(()=>then(false),D());return}
      const c=stock.pop();hands[w].push(c);const made=checkBooks(w);paint();tone(a,420,.15,.06);
      const lucky=c.r===r;
      if(w==="you")talk(`You fished a ${c.e}!${lucky?" That's what you asked for! Go again!":""}`);
      else talk(lucky?`I fished ${c.e}. That's what I wanted! Lucky me!`:"I went fishing.");
      later(()=>{bookMsg(w,made);later(()=>then(lucky),made.length?D():0)},D());
    }
    function youAsk(r){
      if(!alive()||busy||over||turn!=="you")return;
      busy=true;known.add(r);paint();
      talk(`Do you have any ${ranks[r]}?`);
      later(()=>{
        if(!alive())return;
        const got=hands.pet.filter(c=>c.r===r);
        if(got.length){
          hands.pet=hands.pet.filter(c=>c.r!==r);hands.you.push(...got);const made=checkBooks("you");paint();tone(a,660,.2,.08);
          talk(`Yes! Here ${got.length===1?"is 1":"are "+got.length}. Go again!`);
          later(()=>{bookMsg("you",made);later(()=>next("you"),made.length?D():0)},D());
        }else{
          talk(pick(["Go fish!","Go fish! Let's see what you catch."]));
          later(()=>fish("you",r,again=>next(again?"you":"pet")),D());
        }
      },D());
    }
    function petAsk(){
      mood("think");
      for(const k of [...known])if(Math.random()<.25)known.delete(k);
      later(()=>{
        if(!alive()||over)return;
        const mine=[...new Set(hands.pet.map(c=>c.r))],cand=mine.filter(r=>known.has(r));
        const r=(cand.length&&Math.random()<GFM[L-1])?pick(cand):pick(mine);
        mood("happy");talk(`Do you have any ${ranks[r]}?`);
        later(()=>{
          if(!alive())return;
          const got=hands.you.filter(c=>c.r===r);
          if(got.length){
            hands.you=hands.you.filter(c=>c.r!==r);hands.pet.push(...got);known.delete(r);const made=checkBooks("pet");paint();tone(a,500,.2,.07);
            talk(`Yes! You gave Buddy ${got.length} ${ranks[r]}. Buddy goes again.`);
            later(()=>{bookMsg("pet",made);later(()=>next("pet"),made.length?D():0)},D());
          }else{
            talk("No ones here. Go fish, Buddy!");
            later(()=>fish("pet",r,again=>next(again?"pet":"you")),D());
          }
        },D());
      },reduced()?400:900+rand(600));
    }
    function end(){
      if(over)return;over=true;busy=true;paint();
      const result=resultOf(books.you.length,books.pet.length);
      finishGame(a,{id:ID,result,perf:PERF[result]});
      later(()=>{if(alive())resultCard(root,a,P,{result,title:TITLES[result],detail:`Sets: you ${books.you.length}, Buddy ${books.pet.length}.`,line:result,again:()=>gofish(root,a)})},reduced()?600:1300);
    }
    paint();mood("happy");say(a,P,"cardsStart");
    later(()=>{if(alive())next("you")},600);
    window.GTNight3._gf=()=>({hands,books,stock,n,get turn(){return turn},get busy(){return busy},get over(){return over}});
  }
}

/* ================= Snap ================= */
const SNP={s:{flips:18,gap:2100},p:{flips:26,gap:1650},e:{flips:34,gap:1300}};
const SREACT=[[1.5,2.4],[1.2,1.9],[.9,1.5],[.7,1.1],[.5,.8]],SMISS=[.3,.2,.12,.06,.02];
function snap(root,a){
  stopAll();
  const P=who(a),band=a.band(),L=lv(a.SK("snap").lvl),ID="snap";
  let tok=0;
  introCard(root,a,P,{emoji:"⚡",title:"Snap with Buddy",level:L,text:"Cards turn over one at a time. When the <b>two newest cards match</b>, tap SNAP before Buddy does! Wait if they are different. Whoever snaps wins the pile.",buttons:`<button class="big" id="sn-go" type="button">Let's play!</button>`});
  $("#sn-go").onclick=game;
  function game(){
    const my=++tok;stopAll();
    const alive=()=>tok===my&&root.isConnected;
    const cfg=SNP[band]||SNP.p,faces=shuf(ANIMALS).slice(0,6),seq=[];
    for(let i=0;i<cfg.flips;i++){
      if(i>0&&Math.random()<.3)seq.push(seq[i-1]);
      else{let f;do{f=pick(faces)}while(i>0&&f===seq[i-1]);seq.push(f)}
    }
    const score={you:0,pet:0};
    let i=-1,pile=0,match=null,over=false,cool=false,resolved=0;
    root.innerHTML=`<div class="gn-top">${petHTML(P)}<div class="gn-score" id="sn-score" aria-live="polite"></div></div><p class="gn-turn center" id="sn-turn" aria-live="polite">Watch the cards…</p><div class="sn-table"><div class="sn-slot"><small>before</small><div id="sn-prev">${face("")}</div></div><div class="sn-slot"><small>newest</small><div id="sn-now">${face("")}</div></div></div><p class="muted center" id="sn-pile"></p><div class="center"><button type="button" class="big sn-btn" id="sn-btn">SNAP!</button></div><p class="muted center">You can also press the space bar.</p>`;
    const sc=()=>{$("#sn-score").innerHTML=`<span>You <b>${score.you}</b></span><span>Buddy <b>${score.pet}</b></span>`;$("#sn-pile").textContent=pile?`Pile: ${pile} card${pile===1?"":"s"}`:""};
    sc();
    const D=()=>reduced()?900:1500;
    function flip(){
      if(!alive()||over)return;
      i++;
      if(i>=seq.length)return end();
      pile++;
      $("#sn-prev").innerHTML=face(i>0?seq[i-1]:"");$("#sn-now").innerHTML=face(seq[i],"pop");sc();tone(a,380+rand(60),.08,.05);
      if(i>0&&seq[i]===seq[i-1]){
        const rt=SREACT[L-1],miss=Math.random()<SMISS[L-1],buddyAfter=(rt[0]+Math.random()*(rt[1]-rt[0]))*1000;
        match={id:i,done:false,petT:miss?null:later(()=>petSnap(i),buddyAfter),endT:later(()=>noOne(i),cfg.gap*1.15)};
        $("#sn-turn").innerHTML="👀 <b>Look!</b>";
      }else{
        $("#sn-turn").textContent="Watch the cards…";
        later(flip,cfg.gap);
      }
    }
    function resolve(w,id){
      if(!match||match.id!==id||match.done)return false;
      match.done=true;resolved=Date.now();stopT(match.petT);stopT(match.endT);
      score[w]+=pile;const got=pile;pile=0;sc();
      if(w==="you"){tone(a,784,.3,.1);mood("sad");say(a,P,"snapYou")}else{tone(a,330,.25,.08);mood("happy");say(a,P,"snapPet")}
      $("#sn-turn").innerHTML=w==="you"?`⭐ <b>You snapped ${got}!</b>`:`🐾 <b>Buddy snapped ${got}!</b>`;
      later(()=>{mood("happy");flip()},D());
      return true;
    }
    function petSnap(id){if(alive())resolve("pet",id)}
    function noOne(id){
      if(!alive()||!match||match.id!==id||match.done)return;
      match.done=true;stopT(match.petT);say(a,P,"snapNone");later(flip,D());
    }
    function press(){
      if(!alive()||over)return;
      if(match&&!match.done){resolve("you",match.id);return}
      if(match&&match.done&&Date.now()-resolved<1400){say(a,P,"snapLate");return}
      if(cool)return;
      cool=true;say(a,P,"snapEarly");later(()=>{cool=false},900);
    }
    function end(){
      if(over)return;over=true;
      const result=resultOf(score.you,score.pet);
      finishGame(a,{id:ID,result,perf:PERF[result]});
      later(()=>{if(alive())resultCard(root,a,P,{result,title:TITLES[result],detail:`Cards snapped: you ${score.you}, Buddy ${score.pet}.`,line:result,again:()=>snap(root,a)})},reduced()?600:1200);
    }
    $("#sn-btn").onpointerdown=e=>{e.preventDefault();press()};
    $("#sn-btn").onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();press()}};
    const onKey=e=>{if(!$("#sn-btn")||!$("#sn-btn").isConnected){document.removeEventListener("keydown",onKey);return}if(e.key===" "){e.preventDefault();press()}};
    document.addEventListener("keydown",onKey);
    mood("happy");say(a,P,"cardsStart");
    later(flip,1300);
    window.GTNight3._sn=()=>({seq,score,get match(){return match&&!match.done?match.id:null},get over(){return over},get i(){return i},cfg});
  }
}

/* ---------- styles and registration ---------- */
function css(){
  if($("#cd-css"))return;
  const st=document.createElement("style");st.id="cd-css";
  st.textContent=
".cd-hand{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:6px 0;min-height:76px}.cd-lab{margin:6px 0 0;font-size:.9rem}"+
".cd-card{width:54px;height:74px;border-radius:10px;background:#fff;border:3px solid #c4b5fd;display:inline-flex;align-items:center;justify-content:center;font-size:1.9rem;padding:0;box-shadow:0 2px 0 rgba(0,0,0,.12)}"+
".cd-card b{font-weight:400}.cd-sm{width:34px;height:48px;font-size:1.1rem}"+
".cd-back{background:linear-gradient(135deg,#a78bfa,#7c3aed);border-color:#6d28d9;color:#fff;cursor:pointer}.cd-back:disabled{cursor:default;opacity:.9}.cd-back:not(:disabled):hover{transform:translateY(-3px)}"+
".cd-back:focus-visible,.cd-tile:focus-visible{outline:3px solid #fde68a}"+
".cd-card.sock{border-color:#f59e0b;background:#fffbeb}.cd-card.picked{transform:translateY(-10px) scale(1.06);border-color:#7c3aed;box-shadow:0 6px 0 rgba(124,58,237,.35)}"+
".cd-card.wiggle{animation:cdWig .5s ease-in-out infinite}@keyframes cdWig{0%,100%{transform:rotate(0)}25%{transform:rotate(-7deg)}75%{transform:rotate(7deg)}}"+
".cd-tile{position:relative;background:none;border:0;padding:0;cursor:pointer;border-radius:12px}.cd-tile:not(:disabled):hover .cd-card{transform:translateY(-4px)}.cd-tile i{position:absolute;right:-4px;bottom:-4px;background:#7c3aed;color:#fff;border-radius:999px;font-style:normal;font-weight:800;font-size:.8rem;padding:1px 7px}"+
".gf-info{font-size:.95rem;margin:4px 0}"+
".sn-table{display:flex;gap:18px;justify-content:center;margin:10px 0}.sn-slot{text-align:center}.sn-slot small{display:block;opacity:.7;margin-bottom:4px}.sn-slot .cd-card{width:84px;height:116px;font-size:3rem}.cd-card.pop{animation:cdPop .25s ease-out}@keyframes cdPop{from{transform:scale(.7) rotate(-6deg)}to{transform:none}}"+
".sn-btn{min-width:200px;font-size:1.6rem;padding:16px 28px;background:#ef4444;box-shadow:0 6px 0 #b91c1c}"+
"body.reduce .cd-card{animation:none!important;transition:none!important}@media (prefers-reduced-motion:reduce){.cd-card{animation:none!important;transition:none!important}}";
  document.head.appendChild(st);
}
const GAMES=[
 {id:"oddcard",emoji:"🧦",title:"Odd Card with Buddy",skill:"Matching & noticing",run:oddcard},
 {id:"gofish",emoji:"🎣",title:"Go Fish with Buddy",skill:"Memory & asking",run:gofish},
 {id:"snap",emoji:"⚡",title:"Snap with Buddy",skill:"Reaction & matching",run:snap}
];
window.GTGames=window.GTGames||[];
GAMES.forEach(g=>{const i=window.GTGames.findIndex(x=>x.id===g.id);if(i>=0)window.GTGames[i]=g;else window.GTGames.push(g)});
window.GTNight3={games:()=>GAMES.map(g=>g.id),_t:{dropPairs,SNP,SREACT}};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",css);else css();
})();
