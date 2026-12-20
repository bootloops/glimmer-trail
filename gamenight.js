/* Glimmer Trail: Game Night. Friendly games to play against your pet buddy (or, in Memory Match, on the same team).
   - Connect 4 with Buddy: drop discs, get 4 in a row (Seedlings play Connect 3 on a smaller board). First to 2 wins, so one loss is never the end. A hint button is always there.
   - Memory Match with Buddy: flip two cards to find pairs. Play against Buddy, or team up and find them all together. Buddy only remembers some of the cards.
   - Buddy plays at a level (1 to 5) that follows how you do: two strong results in a row make Buddy a little harder, two tough ones make Buddy a little gentler. Buddy wins some games.
   - Gentle by design: no clocks, no lives, nothing goes down. Buddy cheers, says good game after a loss, and asks for a rematch. Every finished game earns +1 star.
   - Buddy's moves come from simple rules on this device. No AI model, nothing is typed or said by anyone but the built-in lines, and nothing is sent anywhere.
   - Your pet's drawn picture is used when petart.js is loaded (the .ph-body markup is picked up by it); otherwise it is the emoji.
   - Games are added to the Game Room list (window.GTGames). Saves only the usual per-game level (SK) and stars. Loaded after arena.js. */
(function(){
"use strict";
const API=()=>window.GT_API||window.GTAPI;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const rand=n=>Math.floor(Math.random()*n);
const pick=a=>a[rand(a.length)];
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const reduced=()=>document.body.classList.contains("reduce")||(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const CFG={think:[800,1400],flipHold:1000,flipHoldS:1500,matchHold:650,seriesWins:2,maxGames:5};
let tms=[];
const later=(f,ms)=>{const t=setTimeout(()=>{tms=tms.filter(x=>x!==t);f()},ms);tms.push(t);return t};
const stopAll=()=>{tms.forEach(clearTimeout);tms=[]};
const tone=(a,f,d,v)=>{try{a.tone(f,d||.2,v||.07)}catch(e){}};

/* ---------- Buddy: lines, mood, and the drawn pet ---------- */
const LINES={
 start:["Let's play! I'm so excited!","Yay, game time with you!","I love playing with you!"],
 yours:["Your turn!","Go ahead, you've got this!","Your move, {n}!"],
 think:["Hmm, let me think…","Thinking… thinking…","Ooh, where should I go?"],
 petGood:["Ooh, I got one!","Ha ha, look at that!","Yay, a match!"],
 petOops:["Oops! Not that one.","Hmm, not quite.","Aw, almost!"],
 youGood:["Great move, {n}!","Wow, nice one!","You're so clever!"],
 youOops:["Oh, close! Remember where those are.","Not that time. Good try!","Good try, {n}!"],
 win:["Hooray, you won! Great game, {n}!","You did it! I'm so proud of you!","You beat me! Good game, friend!"],
 lose:["Ooh, I won this time! Good game, {n}! Want a rematch?","That was fun! You played so well. Let's play again!","I was lucky! You were great, {n}!"],
 draw:["A tie! We're both great!","Nobody lost! Let's go again!"],
 team:["We did it together!","Best team ever, {n}!"],
 roundWin:["You got that one! Great job!","Nice! That one is yours!"],
 roundLose:["I got that one! Ready for the next?","My turn to win that one! Next one's yours?"],
 roundDraw:["That one's a tie! Let's go again."],
 hint:["Maybe try here?","How about this one?","I'd think about this spot!"]
};
const line=(k,n)=>pick(LINES[k]).replace(/\{n\}/g,n);
const who=a=>{let p={};try{p=a.prof()||{}}catch(e){}return {name:p.name||"friend",av:p.avatar||"🐾"}};
const petHTML=P=>`<div class="gn-pw"><div class="gn-pet" id="gn-pet" data-m="happy"><span class="ph-body" aria-hidden="true">${esc(P.av)}</span></div><div class="gn-say" id="gn-say" role="status" aria-live="polite"></div></div>`;
function mood(m){const el=$("#gn-pet");if(!el)return;el.dataset.m=m;const s=$(".pa",el);if(s)s.dataset.mood=m==="sad"?"sad":"happy"}
function say(a,P,k,speak){
  const t=typeof k==="string"&&LINES[k]?line(k,esc(P.name)):String(k);
  const el=$("#gn-say");if(el)el.innerHTML=t;
  try{if(speak!==false&&a.readOn&&a.readOn())a.speak(t.replace(/<[^>]*>/g,"").replace(/&[a-z#0-9]+;/g,"").replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/gu,""))}catch(e){}
  return t;
}

/* ---------- finishing a game: Buddy's level, stars, log ---------- */
function finishGame(a,o){
  let s;try{s=a.SK(o.id)}catch(e){s={lvl:1,plays:0,hi:0,lo:0}}
  s.plays++;
  const perf=o.perf;
  if(perf>=.8){s.hi++;s.lo=0}else if(perf<.4){s.lo++;s.hi=0}else{s.hi=0;s.lo=0}
  let msg="";
  if(s.hi>=2&&s.lvl<5){s.lvl++;s.hi=0;msg="Level up! ⭐ Buddy plays a little harder now"}
  else if(s.lo>=2&&s.lvl>1){s.lvl--;s.lo=0;msg="Buddy will play a little gentler now"}
  try{a.save()}catch(e){}
  if(msg){try{a.toast(msg)}catch(e){}}
  try{const d=a.D();d.stars=(d.stars||0)+1;a.save();if(a.chrome)a.chrome()}catch(e){}
  if(o.result!=="lose"){try{a.confetti()}catch(e){}}
  try{if(window.GTLog)window.GTLog.add("game",o.id,{result:o.result,lvl:s.lvl})}catch(e){}
  return s.lvl;
}
const PERF={win:.9,team:.9,draw:.6,lose:.3};
function resultCard(root,a,P,o){
  const emoji=o.result==="lose"?"🤗":o.result==="draw"?"🤝":"🏆";
  root.innerHTML=`<div class="card center gn-res"><div style="font-size:3.6rem" aria-hidden="true">${emoji}</div>${petHTML(P)}<h2>${o.title}</h2><p class="muted">${o.detail}</p><p class="muted">+1 ⭐ for playing!</p><button class="big" id="gn-again" type="button">Play again</button><button class="ghost" id="gn-back" type="button" style="margin-top:10px">Back to Play</button></div>`;
  mood(o.result==="lose"?"happy":"happy");
  say(a,P,o.line);
  $("#gn-again").onclick=o.again;$("#gn-back").onclick=()=>{stopAll();a.go("play")};
}
function introCard(root,a,P,o){
  root.innerHTML=`<div class="card center gn-intro"><div style="font-size:3.4rem" aria-hidden="true">${o.emoji}</div><h2>${o.title}</h2>${petHTML(P)}<p>${o.text}</p><p class="muted">Buddy is on level ${o.level}</p>${o.buttons}</div>`;
  say(a,P,"start");
}

/* ---------- Connect 4 ---------- */
const c4Setup=band=>band==="s"?{cols:5,rows:4,need:3}:{cols:7,rows:6,need:4};
const newBoard=(C,R)=>Array.from({length:C},()=>Array(R).fill(0));
const dropRow=(b,c)=>{const col=b[c];for(let r=0;r<col.length;r++)if(!col[r])return r;return -1};
const DIRS=[[1,0],[0,1],[1,1],[1,-1]];
function winAt(b,need,c,r){
  const pl=b[c][r];if(!pl)return false;
  const C=b.length,R=b[0].length;
  for(const [dc,dr] of DIRS){
    let n=1;
    for(let k=1;k<need;k++){const cc=c+dc*k,rr=r+dr*k;if(cc<0||cc>=C||rr<0||rr>=R||b[cc][rr]!==pl)break;n++}
    for(let k=1;k<need;k++){const cc=c-dc*k,rr=r-dr*k;if(cc<0||cc>=C||rr<0||rr>=R||b[cc][rr]!==pl)break;n++}
    if(n>=need)return true;
  }
  return false;
}
function lineAt(b,need,pl){
  const C=b.length,R=b[0].length;
  for(let c=0;c<C;c++)for(let r=0;r<R;r++){
    if(b[c][r]!==pl)continue;
    for(const [dc,dr] of DIRS){
      const cells=[[c,r]];let k=1;
      for(;k<need;k++){const cc=c+dc*k,rr=r+dr*k;if(cc<0||cc>=C||rr<0||rr>=R||b[cc][rr]!==pl)break;cells.push([cc,rr])}
      if(k===need)return cells;
    }
  }
  return null;
}
const wouldWin=(b,need,c,pl)=>{const r=dropRow(b,c);if(r<0)return false;b[c][r]=pl;const w=winAt(b,need,c,r);b[c][r]=0;return w};
const validCols=b=>b.map((_,c)=>c).filter(c=>dropRow(b,c)>=0);
const centerOut=C=>{const m=(C-1)/2;return Array.from({length:C},(_,i)=>i).sort((x,y)=>Math.abs(x-m)-Math.abs(y-m))};
function evalB(b,need,me,op){
  const C=b.length,R=b[0].length;let s=0;
  for(let c=0;c<C;c++)for(let r=0;r<R;r++)for(const [dc,dr] of DIRS){
    const ec=c+dc*(need-1),er=r+dr*(need-1);
    if(ec<0||ec>=C||er<0||er>=R)continue;
    let m=0,o=0;
    for(let k=0;k<need;k++){const v=b[c+dc*k][r+dr*k];if(v===me)m++;else if(v===op)o++}
    if(m&&o)continue;
    if(m)s+=m*m*(m===need-1?4:1);else if(o)s-=o*o*(o===need-1?4:1);
  }
  const mid=Math.floor(C/2);for(let r=0;r<R;r++){if(b[mid][r]===me)s+=2;else if(b[mid][r]===op)s-=2}
  return s;
}
function search(b,need,depth,al,be,maxing,me,op,order){
  const moves=order.filter(c=>dropRow(b,c)>=0);
  if(!moves.length)return 0;
  if(depth===0)return evalB(b,need,me,op);
  if(maxing){
    let best=-1e9;
    for(const c of moves){const r=dropRow(b,c);b[c][r]=me;const v=winAt(b,need,c,r)?100000+depth:search(b,need,depth-1,al,be,false,me,op,order);b[c][r]=0;if(v>best)best=v;if(best>al)al=best;if(al>=be)break}
    return best;
  }
  let best=1e9;
  for(const c of moves){const r=dropRow(b,c);b[c][r]=op;const v=winAt(b,need,c,r)?-100000-depth:search(b,need,depth-1,al,be,true,me,op,order);b[c][r]=0;if(v<best)best=v;if(best<be)be=best;if(al>=be)break}
  return best;
}
function bestCol(b,need,depth,me,op){
  const order=centerOut(b.length),moves=order.filter(c=>dropRow(b,c)>=0);
  let best=-1e9,pool=[];
  for(const c of moves){
    const r=dropRow(b,c);b[c][r]=me;
    const v=winAt(b,need,c,r)?100000+depth:search(b,need,depth-1,-1e9,1e9,false,me,op,order);
    b[c][r]=0;
    if(v>best){best=v;pool=[c]}else if(v===best)pool.push(c);
  }
  return pool.length?pick(pool):moves[0];
}
const AIP=[{w:.5,b:.25,d:0,m:.5,safe:0},{w:.85,b:.55,d:0,m:.3,safe:0},{w:1,b:.9,d:0,m:.1,safe:.7},{w:1,b:1,d:3,m:.08,safe:1},{w:1,b:1,d:5,m:0,safe:1}];
function c4Choose(b,need,L,me,op){
  const P=AIP[Math.max(0,Math.min(4,L-1))],cols=validCols(b);
  const win=cols.find(c=>wouldWin(b,need,c,me)),blk=cols.find(c=>wouldWin(b,need,c,op));
  if(win!=null&&Math.random()<P.w)return win;
  if(blk!=null&&Math.random()<P.b)return blk;
  if(P.d&&Math.random()>=P.m)return bestCol(b,need,P.d,me,op);
  let pool=cols;
  if(Math.random()<P.safe){
    const safe=cols.filter(c=>{const r=dropRow(b,c);if(r<0)return false;b[c][r]=me;let bad=false;if(r+1<b[c].length&&wouldWin(b,need,c,op))bad=true;b[c][r]=0;return !bad});
    if(safe.length)pool=safe;
  }
  const mid=(b.length-1)/2,w=pool.flatMap(c=>Array(1+Math.max(0,Math.round(3-Math.abs(c-mid)))).fill(c));
  return pick(w);
}
function connect4(root,a){
  stopAll();
  const P=who(a),band=a.band(),L=a.SK("connect4").lvl,cfg=c4Setup(band);
  const ID="connect4",TITLE="Connect "+cfg.need+" with Buddy";
  let tok=0;
  introCard(root,a,P,{emoji:"🔴",title:TITLE,level:L,text:`Take turns dropping discs. Get <b>${cfg.need} in a row</b> to win a round. First to ${CFG.seriesWins} rounds wins, so one loss is never the end!`,buttons:`<button class="big" id="gn-go" type="button">Let's play!</button>`});
  $("#gn-go").onclick=()=>series();
  function series(){
    const my=++tok;stopAll();
    let wins={you:0,pet:0},gameNo=0,b,turn,busy,over,starter,hintCol=-1;
    const alive=()=>tok===my&&root.isConnected;
    function dots(w){return Array.from({length:CFG.seriesWins},(_,i)=>i<w?"●":"○").join(" ")}
    function frame(){
      root.innerHTML=`<div class="gn-top">${petHTML(P)}<div class="gn-score" aria-live="polite"><span>You <b id="c4-y">${dots(wins.you)}</b></span><span>Buddy <b id="c4-p">${dots(wins.pet)}</b></span></div></div><p class="gn-turn center" id="c4-turn" aria-live="polite"></p><div class="c4-board" id="c4-board" style="--cols:${cfg.cols};--rows:${cfg.rows}">${b.map((col,c)=>`<button type="button" class="c4-col" data-c="${c}" aria-label="Drop a disc in column ${c+1}">${Array.from({length:cfg.rows},(_,i)=>`<span class="c4-cell" data-r="${cfg.rows-1-i}"></span>`).join("")}</button>`).join("")}</div><div class="center" style="margin-top:8px"><button type="button" class="ghost" id="c4-hint">💡 Hint</button></div><div id="c4-msg" class="gn-msg"></div>`;
      $$(".c4-col",root).forEach(btn=>btn.onclick=()=>youMove(+btn.dataset.c));
      $("#c4-hint").onclick=hint;
    }
    function turnText(){const t=$("#c4-turn");if(t)t.innerHTML=over?"":turn==="you"?"⭐ <b>Your turn</b>":"🐾 <b>Buddy's turn</b>"}
    function put(pl,c,r){
      b[c][r]=pl;
      const col=$$(".c4-col",root)[c],cell=col&&$('.c4-cell[data-r="'+r+'"]',col);
      if(cell){cell.innerHTML=`<i class="c4-d p${pl}" style="--fall:${cfg.rows-r}" aria-hidden="true">${pl===1?"★":"●"}</i>`;cell.setAttribute("aria-label",pl===1?"Your disc":"Buddy's disc")}
      tone(a,pl===1?520:400,.18);
      $$(".c4-col",root).forEach(x=>x.classList.remove("hint"));hintCol=-1;
    }
    function startGame(){
      if(!alive())return;
      gameNo++;b=newBoard(cfg.cols,cfg.rows);over=false;busy=false;starter=gameNo%2?"you":"pet";turn=starter;
      frame();mood("happy");turnText();
      if(turn==="pet")petTurn();else say(a,P,gameNo===1?"start":"yours");
    }
    function endCheck(pl,c,r){
      if(winAt(b,cfg.need,c,r)){
        over=true;busy=true;
        (lineAt(b,cfg.need,pl)||[]).forEach(([cc,rr])=>{const cell=$('.c4-col[data-c="'+cc+'"] .c4-cell[data-r="'+rr+'"] .c4-d',root);if(cell)cell.classList.add("win")});
        if(pl===1)wins.you++;else wins.pet++;
        mood(pl===1?"sad":"happy");turnText();
        if(pl===1)tone(a,784,.5,.1);
        later(()=>roundEnd(pl===1?"you":"pet"),reduced()?700:1300);
        return true;
      }
      if(validCols(b).length===0){over=true;busy=true;turnText();later(()=>roundEnd("draw"),900);return true}
      return false;
    }
    function roundEnd(res){
      if(!alive())return;
      const done=wins.you>=CFG.seriesWins||wins.pet>=CFG.seriesWins||gameNo>=CFG.maxGames;
      const yEl=$("#c4-y"),pEl=$("#c4-p");if(yEl)yEl.textContent=dots(wins.you);if(pEl)pEl.textContent=dots(wins.pet);
      if(done)return seriesEnd();
      const k=res==="you"?"roundWin":res==="pet"?"roundLose":"roundDraw";
      say(a,P,k);
      $("#c4-msg").innerHTML=`<button type="button" class="big" id="c4-next">Next round ▶</button>`;
      $("#c4-next").onclick=startGame;try{$("#c4-next").focus({preventScroll:true})}catch(e){}
    }
    function seriesEnd(){
      const result=wins.you>wins.pet?"win":wins.you<wins.pet?"lose":"draw";
      finishGame(a,{id:ID,result,perf:PERF[result]});
      resultCard(root,a,P,{result,title:result==="win"?"You won the match!":result==="lose"?"Buddy won the match!":"It's a tie!",detail:`Rounds: you ${wins.you}, Buddy ${wins.pet}.`,line:result==="win"?"win":result==="lose"?"lose":"draw",again:()=>connect4(root,a)});
    }
    function youMove(c){
      if(!alive()||busy||over||turn!=="you")return;
      const r=dropRow(b,c);
      if(r<0){const col=$$(".c4-col",root)[c];if(col){col.classList.remove("shake");void col.offsetWidth;col.classList.add("shake")}say(a,P,"That column is full. Try another one!");return}
      busy=true;put(1,c,r);
      if(endCheck(1,c,r))return;
      turn="pet";turnText();later(()=>{busy=false;petTurn()},reduced()?150:450);
    }
    function petTurn(){
      if(!alive()||over)return;
      busy=true;turn="pet";turnText();mood("think");say(a,P,"think",false);
      const d=reduced()?400:CFG.think[0]+rand(CFG.think[1]-CFG.think[0]);
      later(()=>{
        if(!alive()||over)return;
        const c=c4Choose(b,cfg.need,L,2,1),r=dropRow(b,c);
        put(2,c,r);mood("happy");
        if(endCheck(2,c,r))return;
        turn="you";busy=false;turnText();say(a,P,"yours");
      },d);
    }
    function hint(){
      if(!alive()||busy||over||turn!=="you")return;
      const c=bestCol(b,cfg.need,4,1,2);
      $$(".c4-col",root).forEach((x,i)=>x.classList.toggle("hint",i===c));hintCol=c;
      say(a,P,"hint");
    }
    startGame();
    window.GTNight._c4=()=>({b,turn,wins,get over(){return over},get busy(){return busy},cfg});
  }
}

/* ---------- Memory Match ---------- */
/* how well Buddy notices a card when it is flipped, and how much Buddy forgets before each of its turns (level 1 to 5) */
const SEE=[.6,.7,.8,.9,.97],FORGET=[.5,.38,.25,.12,.04];
const FACES=["🍎","🍓","🦋","🐝","🌟","🌙","🎈","🚗","🧸","🐟","🍇","🚀","🌸","🐢","☂️","🍪","🐱","🎵"];
function memSize(band,L){
  const base=band==="s"?4:band==="p"?6:8,n=base+(L>=4?1:0);
  const cols=n*2===8?4:n*2===10?5:n*2===12?4:n*2===16?4:n*2===18?6:4;
  return {pairs:n,cols};
}
function memory(root,a){
  stopAll();
  const P=who(a),band=a.band(),L=a.SK("memorypet").lvl,ID="memorypet",TITLE="Memory Match with Buddy";
  let tok=0;
  introCard(root,a,P,{emoji:"🃏",title:TITLE,level:L,text:"Flip two cards to find a pair. Find a match and you go again! Play against Buddy, or team up and find them all together.",buttons:`<button class="big" id="mm-vs" type="button">Play against Buddy</button><button class="ghost" id="mm-team" type="button" style="margin-top:10px">Team up with Buddy</button>`});
  $("#mm-vs").onclick=()=>game("vs");$("#mm-team").onclick=()=>game("team");
  function game(mode){
    const my=++tok;stopAll();
    const sz=memSize(band,L),alive=()=>tok===my&&root.isConnected,memP=SEE[Math.max(0,Math.min(4,L-1))],forgetP=FORGET[Math.max(0,Math.min(4,L-1))];
    const faces=shuf(FACES).slice(0,sz.pairs),cards=shuf(faces.flatMap(e=>[e,e])).map(e=>({e,up:false,matched:false}));
    const mem=new Set(),score={you:0,pet:0};
    let first=null,busy=false,turn=Math.random()<.5?"you":"pet",mism=0,over=false;
    root.innerHTML=`<div class="gn-top">${petHTML(P)}<div class="gn-score" id="mm-score" aria-live="polite"></div></div><p class="gn-turn center" id="mm-turn" aria-live="polite"></p><div class="mm-grid" id="mm-grid" style="--cols:${sz.cols}">${cards.map((c,i)=>`<button type="button" class="mm-card" data-i="${i}"><span class="mm-b" aria-hidden="true">✨</span><span class="mm-f" aria-hidden="true"></span></button>`).join("")}</div>`;
    $$(".mm-card",root).forEach(btn=>btn.onclick=()=>youFlip(+btn.dataset.i));
    const found=()=>cards.filter(c=>c.matched).length/2;
    function paint(){
      $$(".mm-card",root).forEach((btn,i)=>{
        const c=cards[i];btn.classList.toggle("up",c.up);btn.classList.toggle("matched",c.matched);
        $(".mm-f",btn).textContent=(c.up||c.matched)?c.e:"";
        btn.setAttribute("aria-label",c.matched?"Matched "+c.e:c.up?"Showing "+c.e:"Card "+(i+1)+", face down");
        btn.disabled=c.matched;
      });
      const sc=$("#mm-score");
      if(sc)sc.innerHTML=mode==="team"?`Pairs <b>${found()}</b> of ${sz.pairs}`:`<span>You <b>${score.you}</b></span><span>Buddy <b>${score.pet}</b></span>`;
      const t=$("#mm-turn");
      if(t)t.innerHTML=over?"":mode==="team"?(turn==="you"?"⭐ <b>Your turn</b>":"🐾 <b>Buddy's turn</b>"):(turn==="you"?"⭐ <b>Your turn</b>":"🐾 <b>Buddy's turn</b>");
    }
    function see(i){if(Math.random()<memP)mem.add(i)}
    function flip(i){cards[i].up=true;see(i);paint();tone(a,500+rand(120),.12,.05)}
    function resolve(i,j,by){
      busy=true;
      const ok=cards[i].e===cards[j].e;
      later(()=>{
        if(!alive())return;
        if(ok){
          cards[i].matched=cards[j].matched=true;cards[i].up=cards[j].up=false;mem.delete(i);mem.delete(j);
          score[by]++;paint();tone(a,660,.25,.09);mood("happy");
          if(found()===sz.pairs)return end();
          say(a,P,by==="you"?"youGood":"petGood");
          first=null;busy=false;next(by);
        }else{
          cards[i].up=cards[j].up=false;paint();
          if(by==="you")mism++;
          say(a,P,by==="you"?"youOops":"petOops");
          first=null;busy=false;next(by==="you"?"pet":"you");
        }
      },ok?CFG.matchHold:(band==="s"?CFG.flipHoldS:CFG.flipHold));
    }
    function next(p){
      if(!alive()||over)return;
      turn=p;paint();
      if(p==="pet")petPlay();
    }
    function youFlip(i){
      if(!alive()||busy||over||turn!=="you"||cards[i].up||cards[i].matched)return;
      flip(i);
      if(first==null){first=i;return}
      const j=first;first=null;resolve(j,i,"you");
    }
    function pool(excl){return cards.map((c,i)=>i).filter(i=>!cards[i].matched&&!cards[i].up&&!(excl||[]).includes(i))}
    function petPlay(){
      busy=true;mood("think");say(a,P,"think",false);
      for(const k of [...mem])if(Math.random()<forgetP)mem.delete(k);
      const d=()=>reduced()?350:CFG.think[0]+rand(CFG.think[1]-CFG.think[0]);
      later(()=>{
        if(!alive()||over)return;
        let i=null;
        const known=[...mem].filter(k=>!cards[k].matched&&!cards[k].up);
        for(const k of known){const m=known.find(x=>x!==k&&cards[x].e===cards[k].e);if(m!=null){i=k;break}}
        if(i==null){const p=pool().filter(k=>!mem.has(k));const q=p.length?p:pool();i=pick(q)}
        flip(i);
        later(()=>{
          if(!alive()||over)return;
          let j=[...mem].find(x=>x!==i&&!cards[x].matched&&!cards[x].up&&cards[x].e===cards[i].e);
          if(j==null){const p=pool([i]).filter(k=>!mem.has(k));const q=p.length?p:pool([i]);j=pick(q)}
          flip(j);mood("happy");resolve(i,j,"pet");
        },d());
      },d());
    }
    function end(){
      over=true;busy=true;paint();
      let result,title,detail,ln;
      if(mode==="team"){
        result="team";title="We found them all together!";ln="team";
        detail=`All ${sz.pairs} pairs found${mism?", with "+mism+" oops"+(mism===1?"":"es")+" from you":" with no oopses from you"}.`;
        const tries=sz.pairs+mism,perf=sz.pairs/tries;
        finishGame(a,{id:ID,result,perf:perf>=.6?.9:perf>=.45?.6:.3});
      }else{
        result=score.you>score.pet?"win":score.you<score.pet?"lose":"draw";
        title=result==="win"?"You won!":result==="lose"?"Buddy won!":"It's a tie!";ln=result;
        detail=`Pairs: you ${score.you}, Buddy ${score.pet}.`;
        finishGame(a,{id:ID,result,perf:PERF[result]});
      }
      later(()=>{if(alive())resultCard(root,a,P,{result,title,detail,line:ln,again:()=>memory(root,a)})},reduced()?600:1200);
    }
    paint();mood("happy");
    if(turn==="pet")petPlay();else say(a,P,"start");
    window.GTNight._mm=()=>({cards,mem,score,get turn(){return turn},get over(){return over},mode});
  }
}

/* ---------- styles ---------- */
function css(){
  if($("#gn-css"))return;
  const s=document.createElement("style");s.id="gn-css";
  s.textContent=
".gn-pw{display:flex;align-items:center;gap:10px;justify-content:center;margin:6px 0}"+
".gn-pet{width:64px;height:64px;flex:none;transition:transform .2s}.gn-pet .ph-body{display:block;width:64px;height:64px;font-size:46px;line-height:64px;text-align:center}.gn-pet .pa{width:100%;height:100%}"+
".gn-pet[data-m=happy]{animation:gnBob 2.4s ease-in-out infinite}.gn-pet[data-m=think]{animation:gnThink 1.2s ease-in-out infinite}.gn-pet[data-m=sad]{transform:rotate(-6deg) translateY(3px)}"+
"@keyframes gnBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}@keyframes gnThink{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(4deg)}}"+
".gn-say{background:#fff;border-radius:16px;padding:8px 12px;font-weight:700;max-width:260px;min-height:2.2em;box-shadow:0 2px 0 rgba(0,0,0,.08)}"+
".gn-top{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}.gn-top .gn-pw{margin:0}"+
".gn-score{display:flex;gap:14px;font-weight:800}.gn-score b{letter-spacing:2px}.gn-turn{margin:4px 0;font-size:1.05rem}.gn-msg{text-align:center;margin-top:10px;min-height:3rem}"+
".c4-board{display:grid;grid-template-columns:repeat(var(--cols),1fr);gap:6px;background:#3b4cca;padding:8px;border-radius:16px;max-width:420px;margin:8px auto}"+
".c4-col{display:flex;flex-direction:column;gap:6px;background:none;border:0;padding:0;cursor:pointer;border-radius:12px}.c4-col:focus-visible{outline:3px solid #fde68a}.c4-col:hover{background:rgba(255,255,255,.12)}"+
".c4-col.hint{background:rgba(253,230,138,.45);animation:gnBob 1s ease-in-out infinite}.c4-col.shake{animation:gnShake .4s}"+
"@keyframes gnShake{0%,100%{transform:translateX(0)}25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}"+
".c4-cell{aspect-ratio:1;border-radius:50%;background:#e8ecff;position:relative;overflow:hidden;box-shadow:inset 0 3px 6px rgba(0,0,0,.25)}"+
".c4-d{position:absolute;inset:0;border-radius:50%;display:flex;align-items:center;justify-content:center;font-style:normal;font-weight:900;font-size:1.3rem;animation:c4drop .35s ease-in}"+
".c4-d.p1{background:#fbbf24;color:#92400e}.c4-d.p2{background:#8b5cf6;color:#fff}.c4-d.win{animation:gnWin .7s ease-in-out infinite;box-shadow:0 0 0 3px #fff}"+
"@keyframes c4drop{from{transform:translateY(calc(var(--fall,3) * -110%))}to{transform:translateY(0)}}@keyframes gnWin{0%,100%{transform:scale(1)}50%{transform:scale(1.12)}}"+
".mm-grid{display:grid;grid-template-columns:repeat(var(--cols),1fr);gap:8px;max-width:440px;margin:8px auto}"+
".mm-card{aspect-ratio:1/1.1;border-radius:14px;border:3px solid #a78bfa;background:linear-gradient(135deg,#c4b5fd,#a78bfa);font-size:1.8rem;display:flex;align-items:center;justify-content:center;padding:0;cursor:pointer;transition:transform .15s}"+
".mm-card:focus-visible{outline:3px solid #fde68a}.mm-card .mm-f{display:none;font-size:2.2rem}.mm-card.up,.mm-card.matched{background:#fff;border-color:#c4b5fd}.mm-card.up .mm-b,.mm-card.matched .mm-b{display:none}.mm-card.up .mm-f,.mm-card.matched .mm-f{display:inline}"+
".mm-card.up{transform:scale(1.05)}.mm-card.matched{background:#dcfce7;border-color:#22c55e;opacity:.85}"+
"body.reduce .gn-pet,body.reduce .c4-d,body.reduce .c4-col,body.reduce .mm-card{animation:none!important;transition:none!important}"+
"@media (prefers-reduced-motion:reduce){.gn-pet,.c4-d,.c4-col,.mm-card{animation:none!important;transition:none!important}}";
  document.head.appendChild(s);
}

/* ---------- plugging into the Game Room ---------- */
const GAMES=[
 {id:"connect4",emoji:"🔴",title:"Connect 4 with Buddy",skill:"Planning & turn-taking",run:connect4},
 {id:"memorypet",emoji:"🃏",title:"Memory Match with Buddy",skill:"Memory & turn-taking",run:memory}
];
window.GTGames=window.GTGames||[];
GAMES.forEach(g=>{const i=window.GTGames.findIndex(x=>x.id===g.id);if(i>=0)window.GTGames[i]=g;else window.GTGames.push(g)});
window.GTNight={kit:{$,$$,esc,rand,pick,shuf,reduced,later,stopAll,tone,who,petHTML,mood,say,finishGame,PERF,resultCard,introCard,LINES},cfg:CFG,games:()=>GAMES.map(g=>g.id),_t:{winAt,lineAt,newBoard,dropRow,c4Choose,bestCol,wouldWin,memSize,c4Setup,validCols}};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",css);else css();
})();
