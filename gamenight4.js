/* Glimmer Trail: Game Night 4. Board games to play with your pet buddy: Checkers and Dots & Boxes.
   - Checkers with Buddy: Seedlings play mini checkers on a 6 by 6 board, Sprouts and Explorers play on 8 by 8. Tap a piece, then tap where it goes (the squares it can reach light up).
     You must jump when you can (the pieces that can jump glow), and a jump can chain. Reach the far side to get a crown. A 💡 hint is always there. A long game with no jumps or crowns ends in a tie.
   - Dots & Boxes with Buddy: take turns drawing a line between two dots. Close the fourth side of a box to keep it and go again. Most boxes wins.
   - Buddy's level (1 to 5) follows how you do: two wins in a row make Buddy a little sharper, two losses a little gentler. At low levels Buddy makes beginner choices and sometimes lets you win a box or a jump.
   - Everything is played from simple rules on this device (a small look-ahead, no AI model). Gentle by design: no clocks, Buddy says good game. Each finished game gives +1 star.
   - Uses the shared Buddy kit from gamenight.js (so that file must be loaded first). Loaded after gamenight3.js. */
(function(){
"use strict";
const kit=window.GTNight&&window.GTNight.kit;
if(!kit)return;
const {$,$$,esc,rand,pick,shuf,reduced,later,stopAll,tone,who,petHTML,mood,say,finishGame,PERF,resultCard,introCard,LINES}=kit;
const lv=n=>Math.max(1,Math.min(5,(n|0)||1));
const TITLES={win:"You won!",lose:"Buddy won!",draw:"It's a tie!"};
Object.assign(LINES,{
 boardStart:["Let's play! Good luck, {n}!","I love this game! You go first."],
 ckJump:["You can jump! Look at the glowing piece.","A jump is waiting for you! You have to take it."],
 ckKingYou:["A crown for you! 👑","You made a king! 👑"],
 ckKingPet:["I got a crown! 👑","Look, a king! 👑"],
 ckTakeYou:["Great jump!","You captured one!"],
 ckTakePet:["I jumped one! Ha ha!","Hop! I got that one."],
 dbBoxYou:["You got a box! Go again!","A box for you! Go again!"],
 dbBoxPet:["I got a box! I go again.","A box for me! My turn again."],
 dbHint:["How about this line?","Try this line!"]
});
const resultOf=(y,p)=>y>p?"win":y<p?"lose":"draw";

/* ================= Checkers: rules ================= */
const CK={s:{n:6,rows:2},p:{n:8,rows:3},e:{n:8,rows:3}};
const isYou=v=>v===1||v===2,isPet=v=>v===3||v===4,isKing=v=>v===2||v===4;
const ownerOf=v=>isYou(v)?"you":isPet(v)?"pet":null;
const dirsFor=v=>isKing(v)?[[-1,-1],[-1,1],[1,-1],[1,1]]:isYou(v)?[[-1,-1],[-1,1]]:[[1,-1],[1,1]];
function ckInit(n,rows){
  const b=Array.from({length:n},()=>Array(n).fill(0));
  for(let r=0;r<n;r++)for(let c=0;c<n;c++){if((r+c)%2!==1)continue;if(r<rows)b[r][c]=3;else if(r>=n-rows)b[r][c]=1}
  return b;
}
function jumpsFrom(b,n,r,c,v,caps,path,out,from){
  for(const [dr,dc] of dirsFor(v)){
    const mr=r+dr,mc=c+dc,lr=r+2*dr,lc=c+2*dc;
    if(lr<0||lr>=n||lc<0||lc>=n)continue;
    const mid=b[mr][mc];
    if(!mid||ownerOf(mid)===ownerOf(v)||b[lr][lc]!==0)continue;
    if(caps.some(x=>x[0]===mr&&x[1]===mc))continue;
    const caps2=caps.concat([[mr,mc]]),path2=path.concat([[lr,lc]]);
    const promo=!isKing(v)&&((isYou(v)&&lr===0)||(isPet(v)&&lr===n-1));
    if(promo){out.push({from,path:path2,caps:caps2});continue}
    const before=out.length;
    jumpsFrom(b,n,lr,lc,v,caps2,path2,out,from);
    if(out.length===before)out.push({from,path:path2,caps:caps2});
  }
}
function genMoves(b,n,side){
  const jumps=[],steps=[];
  for(let r=0;r<n;r++)for(let c=0;c<n;c++){
    const v=b[r][c];if(!v||ownerOf(v)!==side)continue;
    b[r][c]=0;jumpsFrom(b,n,r,c,v,[],[],jumps,[r,c]);b[r][c]=v;
    if(jumps.length)continue;
    for(const [dr,dc] of dirsFor(v)){
      const nr=r+dr,nc=c+dc;
      if(nr>=0&&nr<n&&nc>=0&&nc<n&&b[nr][nc]===0)steps.push({from:[r,c],path:[[nr,nc]],caps:[]});
    }
  }
  return jumps.length?jumps:steps;
}
function applyMove(b,n,m){
  const nb=b.map(row=>row.slice()),[fr,fc]=m.from;let v=nb[fr][fc];nb[fr][fc]=0;
  m.caps.forEach(([r,c])=>nb[r][c]=0);
  const [lr,lc]=m.path[m.path.length-1];
  if(!isKing(v)&&((isYou(v)&&lr===0)||(isPet(v)&&lr===n-1)))v=isYou(v)?2:4;
  nb[lr][lc]=v;return nb;
}
function ckEval(b,n,me){
  let s=0;
  for(let r=0;r<n;r++)for(let c=0;c<n;c++){
    const v=b[r][c];if(!v)continue;
    const mine=ownerOf(v)===me,adv=isYou(v)?(n-1-r):r;
    let x=isKing(v)?170:100+adv*4;
    const cen=Math.abs(c-(n-1)/2)<=1.5&&r>0&&r<n-1?6:0;
    x+=cen;
    s+=mine?x:-x;
  }
  return s;
}
function ckSearch(b,n,d,al,be,side,me){
  const moves=genMoves(b,n,side),other=side==="you"?"pet":"you";
  if(!moves.length)return side===me?-1e5-d:1e5+d;
  if(d===0)return ckEval(b,n,me);
  if(side===me){
    let best=-1e9;
    for(const m of moves){const v=ckSearch(applyMove(b,n,m),n,d-1,al,be,other,me);if(v>best)best=v;if(best>al)al=best;if(al>=be)break}
    return best;
  }
  let best=1e9;
  for(const m of moves){const v=ckSearch(applyMove(b,n,m),n,d-1,al,be,other,me);if(v<best)best=v;if(best<be)be=best;if(al>=be)break}
  return best;
}
const CKD=[1,1,2,4,5],CKE=[.55,.3,.1,.03,0];
function ckChoose(b,n,L,side,exact){
  const moves=genMoves(b,n,side);
  if(moves.length<=1)return moves[0]||null;
  if(!exact&&Math.random()<CKE[L-1])return pick(moves);
  const d=exact?4:CKD[L-1],other=side==="you"?"pet":"you";
  let best=-1e9,pool=[];
  for(const m of moves){
    const v=ckSearch(applyMove(b,n,m),n,d-1,-1e9,1e9,other,side);
    if(v>best){best=v;pool=[m]}else if(v===best)pool.push(m);
  }
  return pick(pool);
}
const countPieces=(b,o)=>{let k=0;b.forEach(row=>row.forEach(v=>{if(ownerOf(v)===o)k++}));return k};

function checkers(root,a){
  stopAll();
  const P=who(a),band=a.band(),L=lv(a.SK("checkers").lvl),ID="checkers",cfg=CK[band]||CK.p,n=cfg.n;
  let tok=0;
  introCard(root,a,P,{emoji:"🔴",title:"Checkers with Buddy",level:L,text:`Move your pieces diagonally forward and jump over Buddy's pieces to capture them. ${band==="s"?"You play on a small board.":""} Reach the far side to get a crown 👑. If you can jump, you must!`,buttons:`<button class="big" id="ck-go" type="button">Let's play!</button>`});
  $("#ck-go").onclick=game;
  function game(){
    const my=++tok;stopAll();
    const alive=()=>tok===my&&root.isConnected;
    let b=ckInit(n,cfg.rows),turn="you",busy=false,over=false,sel=null,prefix=[],legal=[],last=[],hintMv=null,quiet=0,kings={you:0,pet:0},pending=null;
    const sched=(f,ms)=>{const p={f,at:Date.now(),ms};pending=p;later(()=>{if(pending===p)pending=null;f()},ms)};
    root.innerHTML=`<div class="gn-top">${petHTML(P)}<div class="gn-score" id="ck-score" aria-live="polite"></div></div><p class="gn-turn center" id="ck-turn" aria-live="polite"></p><div class="ck-board" id="ck-board" style="--n:${n}"></div><div class="center" style="margin-top:8px"><button type="button" class="ghost" id="ck-hint">💡 Hint</button></div>`;
    const key=(r,c)=>r+","+c;
    function destSet(){
      const s=new Set();if(!sel)return s;
      legal.filter(m=>m.from[0]===sel[0]&&m.from[1]===sel[1]&&prefix.every((p,i)=>m.path[i]&&m.path[i][0]===p[0]&&m.path[i][1]===p[1])&&m.path.length>prefix.length).forEach(m=>s.add(key(...m.path[prefix.length])));
      return s;
    }
    function paint(){
      $("#ck-score").innerHTML=`<span>You <b>${countPieces(b,"you")}</b></span><span>Buddy <b>${countPieces(b,"pet")}</b></span>`;
      $("#ck-turn").innerHTML=over?"":turn==="you"?(legal.some(m=>m.caps.length)?"⭐ <b>Your turn: you must jump!</b>":"⭐ <b>Your turn</b>"):"🐾 <b>Buddy is thinking…</b>";
      const dests=destSet(),movers=new Set(legal.map(m=>key(...m.from))),jumpers=new Set(legal.filter(m=>m.caps.length).map(m=>key(...m.from)));
      const hf=hintMv&&key(...hintMv.from),ht=hintMv&&key(...hintMv.path[0]);
      let h="";
      for(let r=0;r<n;r++)for(let c=0;c<n;c++){
        const v=b[r][c],dark=(r+c)%2===1,k=key(r,c);
        const cls=["ck-sq",dark?"dk":"lt",sel&&sel[0]===r&&sel[1]===c?"sel":"",dests.has(k)?"dest":"",prefix.some(p=>p[0]===r&&p[1]===c)?"step":"",last.some(p=>p[0]===r&&p[1]===c)?"last":"",turn==="you"&&!over&&!sel&&jumpers.has(k)?"glow":"",hf===k||ht===k?"hint":""].filter(Boolean).join(" ");
        const pc=v?`<span class="ck-pc ${isYou(v)?"you":"pet"} ${isKing(v)?"king":""}" aria-hidden="true">${isYou(v)?"⭐":esc(P.av)}${isKing(v)?"<i>👑</i>":""}</span>`:"";
        const lab=v?`${isYou(v)?"Your":"Buddy's"} ${isKing(v)?"king":"piece"} at row ${r+1}, column ${c+1}`:`Empty square at row ${r+1}, column ${c+1}`;
        h+=`<button type="button" class="${cls}" data-r="${r}" data-c="${c}" aria-label="${lab}" ${dark?"":"tabindex=\"-1\" disabled"}>${pc}</button>`;
      }
      $("#ck-board").innerHTML=h;
      $$("#ck-board .ck-sq").forEach(el=>el.onclick=()=>click(+el.dataset.r,+el.dataset.c));
    }
    function setLegal(){legal=genMoves(b,n,"you");sel=null;prefix=[];hintMv=null}
    function afterMove(by,m){
      const was=b;b=applyMove(b,n,m);
      const [lr,lc]=m.path[m.path.length-1],promo=!isKing(was[m.from[0]][m.from[1]])&&isKing(b[lr][lc]);
      last=[m.from,[lr,lc]];
      quiet=(m.caps.length||promo)?0:quiet+1;
      if(m.caps.length){tone(a,by==="you"?660:420,.25,.09);say(a,P,by==="you"?"ckTakeYou":"ckTakePet")}else tone(a,by==="you"?520:400,.12,.06);
      if(promo){kings[by]++;tone(a,880,.3,.1);say(a,P,by==="you"?"ckKingYou":"ckKingPet")}
      return promo;
    }
    function endGame(result){
      over=true;busy=true;legal=[];sel=null;paint();
      finishGame(a,{id:ID,result,perf:PERF[result]});
      later(()=>{if(alive())resultCard(root,a,P,{result,title:TITLES[result],detail:result==="draw"?"Nobody could finish it. Good game!":`Pieces left: you ${countPieces(b,"you")}, Buddy ${countPieces(b,"pet")}.`,line:result,again:()=>checkers(root,a)})},reduced()?700:1400);
    }
    function startYou(){
      if(!alive()||over)return;
      turn="you";busy=false;setLegal();
      if(!legal.length)return endGame("lose");
      if(quiet>=60)return endGame("draw");
      if(legal.some(m=>m.caps.length)&&Math.random()<.7)say(a,P,"ckJump");
      paint();
    }
    function click(r,c){
      if(!alive()||busy||over||turn!=="you")return;
      const v=b[r][c],k=key(r,c);
      hintMv=null;
      if(v&&isYou(v)&&!prefix.length){
        if(legal.some(m=>m.from[0]===r&&m.from[1]===c)){sel=[r,c];prefix=[];paint();return}
        if(legal.some(m=>m.caps.length))say(a,P,"ckJump");else say(a,P,"That piece can't move right now. Try another one!");
        return;
      }
      if(sel&&destSet().has(k)){
        prefix.push([r,c]);
        const done=legal.find(m=>m.from[0]===sel[0]&&m.from[1]===sel[1]&&m.path.length===prefix.length&&prefix.every((p,i)=>m.path[i][0]===p[0]&&m.path[i][1]===p[1]));
        if(done){busy=true;const promo=afterMove("you",done);paint();sched(()=>petTurn(),reduced()?300:promo?1100:800);return}
        say(a,P,"Keep jumping! Tap the next square.");paint();return;
      }
      if(!prefix.length){sel=null;paint()}
    }
    function petTurn(){
      if(!alive()||over)return;
      turn="pet";busy=true;legal=[];sel=null;prefix=[];mood("think");paint();
      const moves=genMoves(b,n,"pet");
      if(!moves.length)return endGame("win");
      if(quiet>=60)return endGame("draw");
      sched(()=>{
        if(!alive()||over)return;
        let m=null;
        try{m=ckChoose(b,n,L,"pet")}catch(err){try{console.warn("Game Night: Buddy's move choice failed, picking any move",err)}catch(x){}}
        if(!m)m=pick(genMoves(b,n,"pet"));
        mood("happy");afterMove("pet",m);paint();
        sched(()=>startYou(),reduced()?400:900);
      },reduced()?400:900+rand(500));
    }
    const wd=setInterval(()=>{
      if(!alive()||over){clearInterval(wd);return}
      if(pending&&Date.now()-pending.at>pending.ms+3500){const f=pending.f;pending=null;f()}
    },1000);

    $("#ck-hint").onclick=()=>{
      if(!alive()||busy||over||turn!=="you")return;
      const m=ckChoose(b,n,5,"you",true);if(!m)return;
      hintMv=m;sel=null;prefix=[];say(a,P,"dbHint");paint();
    };
    mood("happy");say(a,P,"boardStart");
    startYou();
    window.GTNight4._ck=()=>({b,n,get turn(){return turn},get busy(){return busy},get over(){return over},get legal(){return legal}});
  }
}

/* ================= Dots & Boxes: rules ================= */
const DB={s:{R:3,C:3},p:{R:4,C:5},e:{R:5,C:6}};
function dbNew(R,C){return {R,C,h:Array.from({length:R},()=>Array(C-1).fill(0)),v:Array.from({length:R-1},()=>Array(C).fill(0)),box:Array.from({length:R-1},()=>Array(C-1).fill(0))}}
const dbEdges=g=>{const e=[];for(let r=0;r<g.R;r++)for(let c=0;c<g.C-1;c++)e.push({t:"h",r,c});for(let r=0;r<g.R-1;r++)for(let c=0;c<g.C;c++)e.push({t:"v",r,c});return e};
const dbFree=g=>dbEdges(g).filter(e=>!g[e.t][e.r][e.c]);
function dbAdj(g,e){
  const o=[];
  if(e.t==="h"){if(e.r>0)o.push([e.r-1,e.c]);if(e.r<g.R-1)o.push([e.r,e.c])}
  else{if(e.c>0)o.push([e.r,e.c-1]);if(e.c<g.C-1)o.push([e.r,e.c])}
  return o;
}
const dbSides=(g,r,c)=>(g.h[r][c]?1:0)+(g.h[r+1][c]?1:0)+(g.v[r][c]?1:0)+(g.v[r][c+1]?1:0);
function dbPlay(g,e,w){
  g[e.t][e.r][e.c]=w;let got=0;
  for(const [r,c] of dbAdj(g,e))if(!g.box[r][c]&&dbSides(g,r,c)===4){g.box[r][c]=w;got++}
  return got;
}
const dbCopy=g=>({R:g.R,C:g.C,h:g.h.map(x=>x.slice()),v:g.v.map(x=>x.slice()),box:g.box.map(x=>x.slice())});
const dbCaptures=g=>dbFree(g).filter(e=>dbAdj(g,e).some(([r,c])=>dbSides(g,r,c)===3));
const dbSafe=g=>dbFree(g).filter(e=>dbAdj(g,e).every(([r,c])=>dbSides(g,r,c)<=1));
function dbGive(g,e,w){
  const t=dbCopy(g);dbPlay(t,e,w);let gain=0;
  for(let k=0;k<200;k++){const c=dbCaptures(t);if(!c.length)break;gain+=dbPlay(t,c[0],3-w)}
  return gain;
}
function dbSolve(g){
  const F=dbFree(g),k=F.length,memo=new Map(),fills=new Array(k).fill(false);
  const sides=g.box.map((row,r)=>row.map((_,c)=>dbSides(g,r,c))),owned=g.box.map(r=>r.map(x=>x?1:0));
  const adj=F.map(e=>dbAdj(g,e));
  function f(mask){
    if(mask===(1<<k)-1)return 0;
    if(memo.has(mask))return memo.get(mask);
    let best=-1e9;
    for(let i=0;i<k;i++){
      if(mask&(1<<i))continue;
      let got=0;const touched=adj[i];
      touched.forEach(([r,c])=>{if(!owned[r][c]){sides[r][c]++;if(sides[r][c]===4)got++}});
      const v=got>0?got+f(mask|(1<<i)):-f(mask|(1<<i));
      touched.forEach(([r,c])=>{if(!owned[r][c])sides[r][c]--});
      if(v>best)best=v;
    }
    memo.set(mask,best);return best;
  }
  let best=-1e9,pool=[];
  for(let i=0;i<k;i++){
    let got=0;const touched=adj[i];
    touched.forEach(([r,c])=>{if(!owned[r][c]){sides[r][c]++;if(sides[r][c]===4)got++}});
    const v=got>0?got+f(1<<i):-f(1<<i);
    touched.forEach(([r,c])=>{if(!owned[r][c])sides[r][c]--});
    if(v>best){best=v;pool=[F[i]]}else if(v===best)pool.push(F[i]);
  }
  return pool.length?pick(pool):null;
}
function dbChoose(g,L){
  const F=dbFree(g);if(!F.length)return null;
  const cap=dbCaptures(g),safe=dbSafe(g);
  const capP=[.5,.85,1,1,1][L-1];
  if(L>=4&&F.length<=(L===5?14:10)){const s=dbSolve(g);if(s)return s}
  if(cap.length&&Math.random()<capP)return pick(cap);
  if(L<=1)return pick(F);
  if(L===2)return pick(F);
  if(safe.length&&(L>=3))return pick(safe);
  if(L>=4){
    let best=1e9,pool=[];
    for(const e of F){const gv=dbGive(g,e,2);if(gv<best){best=gv;pool=[e]}else if(gv===best)pool.push(e)}
    return pick(pool);
  }
  return pick(F);
}
function dotsboxes(root,a){
  stopAll();
  const P=who(a),band=a.band(),L=lv(a.SK("dotsboxes").lvl),ID="dotsboxes",cfg=DB[band]||DB.p;
  let tok=0;
  introCard(root,a,P,{emoji:"🔲",title:"Dots & Boxes with Buddy",level:L,text:"Take turns drawing a line between two dots. Close the <b>fourth side of a box</b> to keep it, and go again! Whoever keeps the most boxes wins.",buttons:`<button class="big" id="db-go" type="button">Let's play!</button>`});
  $("#db-go").onclick=game;
  function game(){
    const my=++tok;stopAll();
    const alive=()=>tok===my&&root.isConnected;
    const g=dbNew(cfg.R,cfg.C),total=(cfg.R-1)*(cfg.C-1);
    let turn="you",busy=false,over=false,lastE=null,hintE=null,pending=null;const score={you:0,pet:0};
    /* every step that continues the game is scheduled here, so a lost timer can be picked up again by the watchdog below */
    const sched=(f,ms)=>{const p={f,at:Date.now(),ms};pending=p;later(()=>{if(pending===p)pending=null;f()},ms)};
    const CELL=56,PAD=22,Wd=(cfg.C-1)*CELL+2*PAD,Ht=(cfg.R-1)*CELL+2*PAD;
    root.innerHTML=`<div class="gn-top">${petHTML(P)}<div class="gn-score" id="db-score" aria-live="polite"></div></div><p class="gn-turn center" id="db-turn" aria-live="polite"></p><div class="db-wrap"><svg id="db-svg" class="db-svg" viewBox="0 0 ${Wd} ${Ht}" role="group" aria-label="Dots and boxes board"></svg></div><div class="center" style="margin-top:8px"><button type="button" class="ghost" id="db-hint">💡 Hint</button></div>`;
    const X=c=>PAD+c*CELL,Y=r=>PAD+r*CELL;
    function paint(){
      $("#db-score").innerHTML=`<span>You <b>${score.you}</b></span><span>Buddy <b>${score.pet}</b></span>`;
      $("#db-turn").innerHTML=over?"":turn==="you"?"⭐ <b>Your turn: tap a line</b>":"🐾 <b>Buddy is thinking…</b>";
      let s="";
      for(let r=0;r<cfg.R-1;r++)for(let c=0;c<cfg.C-1;c++){
        const o=g.box[r][c];
        if(o)s+=`<rect x="${X(c)+3}" y="${Y(r)+3}" width="${CELL-6}" height="${CELL-6}" rx="8" class="db-box o${o}"/><text x="${X(c)+CELL/2}" y="${Y(r)+CELL/2+8}" text-anchor="middle" class="db-em">${o===1?"⭐":esc(P.av)}</text>`;
      }
      const same=(e,t)=>t&&e.t===t.t&&e.r===t.r&&e.c===t.c;
      for(const e of dbEdges(g)){
        const o=g[e.t][e.r][e.c],x1=X(e.c),y1=Y(e.r),x2=e.t==="h"?X(e.c+1):x1,y2=e.t==="h"?y1:Y(e.r+1);
        const lab=`${e.t==="h"?"Horizontal":"Vertical"} line, row ${e.r+1}, column ${e.c+1}${o?", taken":""}`;
        s+=`<g class="db-e ${o?"o"+o:"free"} ${same(e,lastE)?"last":""} ${same(e,hintE)?"hint":""}" data-t="${e.t}" data-r="${e.r}" data-c="${e.c}" ${o?"":`tabindex="0" role="button"`} aria-label="${lab}"><line class="db-hit" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/><line class="db-ln" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/></g>`;
      }
      for(let r=0;r<cfg.R;r++)for(let c=0;c<cfg.C;c++)s+=`<circle cx="${X(c)}" cy="${Y(r)}" r="6" class="db-dot"/>`;
      $("#db-svg").innerHTML=s;
      $$("#db-svg .db-e.free").forEach(el=>{
        const go=()=>youPlay({t:el.dataset.t,r:+el.dataset.r,c:+el.dataset.c});
        el.onclick=go;el.onkeydown=ev=>{if(ev.key==="Enter"||ev.key===" "){ev.preventDefault();go()}};
      });
    }
    function end(){
      if(over)return;over=true;busy=true;paint();
      const result=resultOf(score.you,score.pet);
      finishGame(a,{id:ID,result,perf:PERF[result]});
      later(()=>{if(alive())resultCard(root,a,P,{result,title:TITLES[result],detail:`Boxes: you ${score.you}, Buddy ${score.pet}.`,line:result,again:()=>dotsboxes(root,a)})},reduced()?700:1300);
    }
    function youPlay(e){
      if(!alive()||busy||over||turn!=="you"||g[e.t][e.r][e.c])return;
      busy=true;hintE=null;lastE=e;
      const got=dbPlay(g,e,1);score.you+=got;tone(a,got?660:480,.15,.07);paint();
      if(score.you+score.pet>=total)return end();
      if(got){say(a,P,"dbBoxYou");mood("sad");sched(()=>{busy=false;paint()},reduced()?200:500);return}
      sched(()=>{if(alive())petMove()},reduced()?300:700);
    }
    function petMove(){
      if(!alive()||over)return;
      turn="pet";busy=true;mood("think");paint();
      sched(()=>{
        if(!alive()||over)return;
        let e=null;
        try{e=dbChoose(g,L)}catch(err){try{console.warn("Game Night: Buddy's line choice failed, picking any free line",err)}catch(x){}}
        if(!e||g[e.t][e.r][e.c]){const F=dbFree(g);e=F.length?pick(F):null}
        if(!e)return end();
        lastE=e;const got=dbPlay(g,e,2);score.pet+=got;mood("happy");tone(a,got?440:360,.15,.07);paint();
        if(score.you+score.pet>=total)return end();
        if(got){say(a,P,"dbBoxPet");sched(()=>petMove(),reduced()?400:900);return}
        sched(()=>{turn="you";busy=false;paint()},reduced()?300:600);
      },reduced()?400:800+rand(500));
    }
    const wd=setInterval(()=>{
      if(!alive()||over){clearInterval(wd);return}
      if(pending&&Date.now()-pending.at>pending.ms+3500){const f=pending.f;pending=null;f()}
    },1000);
    $("#db-hint").onclick=()=>{
      if(!alive()||busy||over||turn!=="you")return;
      const F=dbFree(g),cap=dbCaptures(g),safe=dbSafe(g);
      let e;
      if(cap.length)e=pick(cap);else if(F.length<=12)e=dbSolve(g);else if(safe.length)e=pick(safe);else{let best=1e9,pool=[];for(const x of F){const gv=dbGive(g,x,1);if(gv<best){best=gv;pool=[x]}else if(gv===best)pool.push(x)}e=pick(pool)}
      hintE=e;say(a,P,"dbHint");paint();
    };
    mood("happy");say(a,P,"boardStart");paint();
    window.GTNight4._db=()=>({g,score,total,get turn(){return turn},get busy(){return busy},get over(){return over}});
  }
}

/* ---------- styles and registration ---------- */
function css(){
  if($("#bd-css"))return;
  const st=document.createElement("style");st.id="bd-css";
  st.textContent=
".ck-board{display:grid;grid-template-columns:repeat(var(--n),1fr);max-width:360px;margin:8px auto;border:4px solid #7c2d12;border-radius:10px;overflow:hidden;box-shadow:0 4px 0 rgba(0,0,0,.18)}"+
".ck-sq{aspect-ratio:1;border:0;padding:0;display:flex;align-items:center;justify-content:center;position:relative;font:inherit}"+
".ck-sq.lt{background:#fde9c8}.ck-sq.dk{background:#a16207;cursor:pointer}.ck-sq.dk:focus-visible{outline:3px solid #fde68a;outline-offset:-3px}"+
".ck-sq.sel{background:#f59e0b}.ck-sq.dest::after{content:\"\";position:absolute;width:34%;height:34%;border-radius:50%;background:rgba(253,230,138,.95);box-shadow:0 0 0 3px rgba(255,255,255,.7)}"+
".ck-sq.step{box-shadow:inset 0 0 0 3px #fde68a}.ck-sq.last{box-shadow:inset 0 0 0 3px rgba(139,92,246,.8)}.ck-sq.hint{box-shadow:inset 0 0 0 4px #22c55e;animation:bdPulse 1s ease-in-out infinite}"+
".ck-sq.glow .ck-pc{animation:bdPulse .9s ease-in-out infinite;box-shadow:0 0 0 4px #fde68a}"+
"@keyframes bdPulse{0%,100%{filter:brightness(1)}50%{filter:brightness(1.3)}}"+
".ck-pc{width:78%;height:78%;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:clamp(.9rem,5vw,1.5rem);position:relative;box-shadow:0 3px 0 rgba(0,0,0,.28)}"+
".ck-pc.you{background:#fbbf24;border:3px solid #b45309}.ck-pc.pet{background:#c4b5fd;border:3px solid #6d28d9}.ck-pc i{position:absolute;top:-30%;font-size:.7em;font-style:normal}.ck-pc.king{box-shadow:0 0 0 3px #fff,0 3px 0 rgba(0,0,0,.28)}"+
".db-wrap{display:flex;justify-content:center;margin:8px 0}.db-svg{width:100%;max-width:360px;height:auto}"+
".db-dot{fill:#1f2937}.db-ln{stroke:#cbd5e1;stroke-width:4;stroke-linecap:round;stroke-dasharray:1 9}.db-hit{stroke:transparent;stroke-width:30;stroke-linecap:round;cursor:pointer}"+
".db-e.free:hover .db-ln,.db-e.free:focus-visible .db-ln{stroke:#94a3b8;stroke-dasharray:none}.db-e:focus-visible{outline:none}.db-e.o1 .db-ln{stroke:#f59e0b;stroke-dasharray:none;stroke-width:7}.db-e.o2 .db-ln{stroke:#7c3aed;stroke-dasharray:none;stroke-width:7}"+
".db-e.o1 .db-hit,.db-e.o2 .db-hit{cursor:default;pointer-events:none}.db-e.last .db-ln{stroke-width:9}.db-e.hint .db-ln{stroke:#22c55e;stroke-dasharray:none;stroke-width:8;animation:bdPulse 1s ease-in-out infinite}"+
".db-box.o1{fill:rgba(251,191,36,.35)}.db-box.o2{fill:rgba(167,139,250,.38)}.db-em{font-size:24px}"+
"body.reduce .ck-sq,body.reduce .ck-pc,body.reduce .db-ln{animation:none!important}@media (prefers-reduced-motion:reduce){.ck-sq,.ck-pc,.db-ln{animation:none!important}}";
  document.head.appendChild(st);
}
const GAMES=[
 {id:"checkers",emoji:"🔴",title:"Checkers with Buddy",skill:"Planning & turn-taking",run:checkers},
 {id:"dotsboxes",emoji:"🔲",title:"Dots & Boxes with Buddy",skill:"Planning & spatial thinking",run:dotsboxes}
];
window.GTGames=window.GTGames||[];
GAMES.forEach(g=>{const i=window.GTGames.findIndex(x=>x.id===g.id);if(i>=0)window.GTGames[i]=g;else window.GTGames.push(g)});
window.GTNight4={games:()=>GAMES.map(g=>g.id),_t:{ckInit,genMoves,applyMove,ckChoose,ckSearch,countPieces,dbNew,dbEdges,dbFree,dbPlay,dbChoose,dbSolve,dbCaptures,dbSafe,dbGive,dbCopy}};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",css);else css();
})();
