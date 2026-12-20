/* Glimmer Trail: Game Night 5. Chess and Crazy Eights to play with your pet buddy.
   - Chess with Buddy: all the real rules (castling, en passant, check, checkmate, ties). You play the light pieces. Tap a piece, then a square (the squares it can reach light up).
     A pawn that reaches the far side becomes a queen. The ↩ button takes back your last move, as often as you like. A 💡 hint is always there. Buddy plays from a small look-ahead on this device, no AI model.
   - Crazy Eights with Buddy: play a card that matches the suit or the number of the top card. An 8 is wild: you pick the suit. Stuck? Draw up to 3 cards. First to play every card wins. The cards you can play glow.
   - Buddy's level (1 to 5) follows how you do: two wins in a row make Buddy a little sharper, two losses a little gentler. At low levels Buddy plays like a beginner (in Chess it often leaves pieces hanging).
   - Gentle by design: no clocks, nothing goes down, and Buddy says good game. Each finished game gives +1 star.
   - Uses the shared Buddy kit from gamenight.js (so that file must be loaded first). Loaded after gamenight4.js. */
(function(){
"use strict";
const kit=window.GTNight&&window.GTNight.kit;
if(!kit)return;
const {$,$$,esc,rand,pick,shuf,reduced,later,stopAll,tone,who,petHTML,mood,say,finishGame,PERF,resultCard,introCard,LINES}=kit;
const lv=n=>Math.max(1,Math.min(5,(n|0)||1));
const TITLES={win:"You won!",lose:"Buddy won!",draw:"It's a tie!"};
Object.assign(LINES,{
 chCheckPet:["Check! Your king needs to move or be protected.","Careful, your king is in check!"],
 chCheckYou:["Check! Nice move, {n}!","You put my king in check!"],
 chTakeYou:["Good capture!","You got one of my pieces!"],
 chTakePet:["I captured one!","Gotcha! That one's mine."],
 chQueen:["A pawn became a queen! 👑","Look, a new queen! 👑"],
 chBack:["No problem, take your time. Try again!","Taken back! Let's try another move."],
 c8Play:["Nice card!","Good one, {n}!"],
 c8Draw:["No card to play? Draw one!","Stuck? Tap the pile to draw."],
 c8Pass:["No luck this time. It's Buddy's turn.","Not playable. On to Buddy!"],
 c8PetDraw:["Hmm, I have to draw.","I'll draw a card."],
 c8Wild:["Eights are wild! Pick a suit.","Wild eight! Which suit do you want?"],
 c8Hint:["Maybe play this one?","This card would work!"]
});
if(!LINES.boardStart)LINES.boardStart=["Let's play! Good luck, {n}!","I love this game! You go first."];
if(!LINES.cardsStart)LINES.cardsStart=["Let's play cards! I love this game!","Cards time! Good luck, {n}!"];

/* ================= Chess: rules and a small engine ================= */
const KN=[[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]],KG=[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
const RD=[[0,1],[0,-1],[1,0],[-1,0]],BD=[[1,1],[1,-1],[-1,1],[-1,-1]];
function chInit(){
  const b=new Array(64).fill(0),back=[4,2,3,5,6,3,2,4];
  for(let f=0;f<8;f++){b[f]=-back[f];b[8+f]=-1;b[48+f]=1;b[56+f]=back[f]}
  return {b,side:1,castle:15,ep:-1,half:0,full:1};
}
function chFen(fen){
  const [pl,side,cas,ep,half,full]=fen.split(" "),b=new Array(64).fill(0),map={p:1,n:2,b:3,r:4,q:5,k:6};
  let i=0;
  for(const ch of pl){if(ch==="/")continue;if(/\d/.test(ch)){i+=+ch;continue}const l=ch.toLowerCase();b[i++]=(ch===l?-1:1)*map[l]}
  let c=0;if(cas.includes("K"))c|=1;if(cas.includes("Q"))c|=2;if(cas.includes("k"))c|=4;if(cas.includes("q"))c|=8;
  return {b,side:side==="w"?1:-1,castle:c,ep:ep==="-"?-1:(8-(+ep[1]))*8+(ep.charCodeAt(0)-97),half:+half||0,full:+full||1};
}
function attacked(b,sq,by){
  const r=sq>>3,f=sq&7,pr=r+(by===1?1:-1);
  if(pr>=0&&pr<8){if(f>0&&b[pr*8+f-1]===by)return true;if(f<7&&b[pr*8+f+1]===by)return true}
  for(const [dr,df] of KN){const rr=r+dr,ff=f+df;if(rr>=0&&rr<8&&ff>=0&&ff<8&&b[rr*8+ff]===by*2)return true}
  for(const [dr,df] of KG){const rr=r+dr,ff=f+df;if(rr>=0&&rr<8&&ff>=0&&ff<8&&b[rr*8+ff]===by*6)return true}
  for(const [dr,df] of RD){let rr=r+dr,ff=f+df;while(rr>=0&&rr<8&&ff>=0&&ff<8){const v=b[rr*8+ff];if(v){if(v===by*4||v===by*5)return true;break}rr+=dr;ff+=df}}
  for(const [dr,df] of BD){let rr=r+dr,ff=f+df;while(rr>=0&&rr<8&&ff>=0&&ff<8){const v=b[rr*8+ff];if(v){if(v===by*3||v===by*5)return true;break}rr+=dr;ff+=df}}
  return false;
}
const kingSq=(b,side)=>b.indexOf(side*6);
const inCheck=(st,side)=>attacked(st.b,kingSq(st.b,side),-side);
function pseudo(st){
  const {b,side}=st,out=[],add=(from,to,p,fl)=>out.push({from,to,p:p||0,fl:fl||0});
  for(let sq=0;sq<64;sq++){
    const v=b[sq];if(!v||(v>0)!==(side>0))continue;
    const t=Math.abs(v),r=sq>>3,f=sq&7;
    if(t===1){
      const dir=-side,sr=side===1?6:1,pr=side===1?0:7,r1=r+dir;
      if(r1>=0&&r1<8&&!b[r1*8+f]){
        if(r1===pr)for(const p of [5,4,3,2])add(sq,r1*8+f,p);else{add(sq,r1*8+f);if(r===sr&&!b[(r+2*dir)*8+f])add(sq,(r+2*dir)*8+f,0,1)}
      }
      for(const df of [-1,1]){
        const ff=f+df;if(ff<0||ff>7||r1<0||r1>7)continue;const to=r1*8+ff,tv=b[to];
        if(tv&&(tv>0)!==(side>0)){if(r1===pr)for(const p of [5,4,3,2])add(sq,to,p);else add(sq,to)}
        else if(to===st.ep&&!tv)add(sq,to,0,2);
      }
    }else if(t===2||t===6){
      for(const [dr,df] of (t===2?KN:KG)){const rr=r+dr,ff=f+df;if(rr<0||rr>7||ff<0||ff>7)continue;const tv=b[rr*8+ff];if(!tv||(tv>0)!==(side>0))add(sq,rr*8+ff)}
      if(t===6){
        const base=side===1?60:4;
        if(sq===base&&!attacked(b,base,-side)){
          const ks=side===1?1:4,qs=side===1?2:8;
          if((st.castle&ks)&&!b[base+1]&&!b[base+2]&&b[base+3]===side*4&&!attacked(b,base+1,-side)&&!attacked(b,base+2,-side))add(sq,base+2,0,3);
          if((st.castle&qs)&&!b[base-1]&&!b[base-2]&&!b[base-3]&&b[base-4]===side*4&&!attacked(b,base-1,-side)&&!attacked(b,base-2,-side))add(sq,base-2,0,3);
        }
      }
    }else{
      const dirs=t===4?RD:t===3?BD:RD.concat(BD);
      for(const [dr,df] of dirs){let rr=r+dr,ff=f+df;while(rr>=0&&rr<8&&ff>=0&&ff<8){const tv=b[rr*8+ff];if(!tv)add(sq,rr*8+ff);else{if((tv>0)!==(side>0))add(sq,rr*8+ff);break}rr+=dr;ff+=df}}
    }
  }
  return out;
}
function chMake(st,m){
  const b=st.b.slice(),v=b[m.from],side=st.side;let castle=st.castle,ep=-1;
  const cap=b[m.to];b[m.from]=0;
  if(m.fl===2){b[m.to+(side===1?8:-8)]=0}
  if(m.fl===3){if(m.to>m.from){b[m.to-1]=b[m.to+1];b[m.to+1]=0}else{b[m.to+1]=b[m.to-2];b[m.to-2]=0}}
  b[m.to]=m.p?side*m.p:v;
  if(m.fl===1)ep=(m.from+m.to)/2;
  for(const s of [m.from,m.to]){if(s===60)castle&=~3;else if(s===56)castle&=~2;else if(s===63)castle&=~1;else if(s===4)castle&=~12;else if(s===0)castle&=~8;else if(s===7)castle&=~4}
  return {b,side:-side,castle,ep,half:(Math.abs(v)===1||cap||m.fl===2)?0:st.half+1,full:st.full+(side===-1?1:0)};
}
function chLegal(st){
  const out=[];
  for(const m of pseudo(st)){const n=chMake(st,m);if(!attacked(n.b,kingSq(n.b,st.side),-st.side))out.push(m)}
  return out;
}
function perft(st,d){if(d===0)return 1;let n=0;for(const m of chLegal(st))n+=d===1?1:perft(chMake(st,m),d-1);return n}
function chInsufficient(b){
  const pcs=[];for(let i=0;i<64;i++){const t=Math.abs(b[i]);if(t&&t!==6)pcs.push(t)}
  if(!pcs.length)return true;
  if(pcs.length===1&&(pcs[0]===2||pcs[0]===3))return true;
  return false;
}
const chKey=st=>st.b.join(",")+"|"+st.side+"|"+st.castle+"|"+st.ep;
function chStatus(st,legal){
  legal=legal||chLegal(st);
  if(!legal.length)return inCheck(st,st.side)?"mate":"stalemate";
  if(chInsufficient(st.b))return "insufficient";
  if(st.half>=100)return "fifty";
  return "";
}
/* --- the engine Buddy plays with: a small alpha-beta look-ahead --- */
const VAL=[0,100,320,330,500,900,0];
const PST_P=[0,0,0,0,0,0,0,0, 50,50,50,50,50,50,50,50, 10,10,20,30,30,20,10,10, 5,5,10,25,25,10,5,5, 0,0,0,20,20,0,0,0, 5,-5,-10,0,0,-10,-5,5, 5,10,10,-20,-20,10,10,5, 0,0,0,0,0,0,0,0];
const PST_N=[-50,-40,-30,-30,-30,-30,-40,-50, -40,-20,0,0,0,0,-20,-40, -30,0,10,15,15,10,0,-30, -30,5,15,20,20,15,5,-30, -30,0,15,20,20,15,0,-30, -30,5,10,15,15,10,5,-30, -40,-20,0,5,5,0,-20,-40, -50,-40,-30,-30,-30,-30,-40,-50];
const PST_K=[-30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -20,-30,-30,-40,-40,-30,-30,-20, -10,-20,-20,-20,-20,-20,-20,-10, 20,20,0,0,0,0,20,20, 20,30,10,0,0,10,30,20];
function chEval(st){
  let s=0;
  for(let i=0;i<64;i++){
    const v=st.b[i];if(!v)continue;const t=Math.abs(v),w=v>0,idx=w?i:i^56;
    let x=VAL[t];
    if(t===1)x+=PST_P[idx];else if(t===2)x+=PST_N[idx];else if(t===6)x+=PST_K[idx];
    s+=w?x:-x;
  }
  return st.side*s;
}
function orderMoves(st,ms){
  return ms.map(m=>{const cap=Math.abs(st.b[m.to])||(m.fl===2?1:0);return {m,k:(cap?10*VAL[cap]-VAL[Math.abs(st.b[m.from])]/10:0)+(m.p?VAL[m.p]:0)}}).sort((x,y)=>y.k-x.k).map(x=>x.m);
}
function qsearch(st,al,be,d){
  const stand=chEval(st);if(d<=0)return stand;
  if(stand>=be)return stand;if(stand>al)al=stand;
  const caps=orderMoves(st,chLegal(st).filter(m=>st.b[m.to]||m.fl===2||m.p));
  for(const m of caps){const v=-qsearch(chMake(st,m),-be,-al,d-1);if(v>=be)return v;if(v>al)al=v}
  return al;
}
function negamax(st,d,al,be,ply,q){
  const ms=chLegal(st);
  if(!ms.length)return inCheck(st,st.side)?-100000+ply:0;
  if(st.half>=100||chInsufficient(st.b))return 0;
  if(d<=0)return q?qsearch(st,al,be,3):chEval(st);
  let best=-1e9;
  for(const m of orderMoves(st,ms)){const v=-negamax(chMake(st,m),d-1,-be,-al,ply+1,q);if(v>best)best=v;if(best>al)al=best;if(al>=be)break}
  return best;
}
const CHD=[1,2,2,3,3],CHQ=[false,false,true,false,true],CHE=[.6,.3,.12,.04,0],CHR=[0,2,1,0,0];
function chChoose(st,L,exact){
  const ms=chLegal(st);if(!ms.length)return null;
  if(ms.length===1)return ms[0];
  if(!exact&&Math.random()<CHE[L-1])return pick(ms);
  const d=exact?3:CHD[L-1],q=exact||CHQ[L-1];
  const sc=orderMoves(st,ms).map(m=>({m,v:-negamax(chMake(st,m),d-1,-1e9,1e9,1,q)}));
  sc.sort((x,y)=>y.v-x.v);
  if(!exact&&CHR[L-1]){const top=sc.filter((x,i)=>i<=CHR[L-1]&&x.v>=sc[0].v-60);return pick(top).m}
  const best=sc.filter(x=>x.v===sc[0].v);return pick(best).m;
}

function chess(root,a){
  stopAll();
  const P=who(a),L=lv(a.SK("chess").lvl),ID="chess";
  let tok=0;
  introCard(root,a,P,{emoji:"♟️",title:"Chess with Buddy",level:L,text:"You play the <b>light pieces</b> and move first. Tap a piece, then tap a square that glows. A pawn that reaches the far side becomes a queen. You can take back a move with ↩ as often as you like, and there's a 💡 hint.",buttons:`<button class="big" id="ch-go" type="button">Let's play!</button>`});
  $("#ch-go").onclick=game;
  const G=["","♟","♞","♝","♜","♛","♚"];
  const glyph=v=>G[Math.abs(v)]+"\uFE0E";
  function game(){
    const my=++tok;stopAll();
    const alive=()=>tok===my&&root.isConnected;
    let st=chInit(),hist=[],turn="you",busy=false,over=false,sel=-1,legal=[],last=[],hintMv=null,reps={},pending=null,note="";
    const sched=(f,ms)=>{const p={f,at:Date.now(),ms};pending=p;later(()=>{if(pending===p)pending=null;f()},ms)};
    const bump=()=>{const k=chKey(st);reps[k]=(reps[k]||0)+1;return reps[k]};
    bump();
    root.innerHTML=`<div class="gn-top">${petHTML(P)}<div class="gn-score" id="ch-score" aria-live="polite"></div></div><p class="gn-turn center" id="ch-turn" aria-live="polite"></p><div class="ch-board" id="ch-board"></div><div class="center ch-ctl"><button type="button" class="ghost" id="ch-hint">💡 Hint</button> <button type="button" class="ghost" id="ch-back">↩ Take back</button></div>`;
    const count=(side)=>{let n=0;st.b.forEach(v=>{if(v&&(v>0)===(side>0)&&Math.abs(v)!==6)n++});return n};
    function paint(){
      $("#ch-score").innerHTML=`<span>Your pieces <b>${count(1)+1}</b></span><span>Buddy's <b>${count(-1)+1}</b></span>`;
      const chk=!over&&inCheck(st,st.side),ksq=chk?kingSq(st.b,st.side):-1;
      $("#ch-turn").innerHTML=over?"":turn==="you"?(chk?"⭐ <b>Your turn: your king is in check!</b>":"⭐ <b>Your turn</b>"):"🐾 <b>Buddy is thinking…</b>";
      const dests=new Map();legal.filter(m=>m.from===sel).forEach(m=>dests.set(m.to,m));
      let h="";
      for(let i=0;i<64;i++){
        const r=i>>3,f=i&7,v=st.b[i],dark=(r+f)%2===1;
        const cls=["ch-sq",dark?"dk":"lt",i===sel?"sel":"",dests.has(i)?(v||dests.get(i).fl===2?"cap":"dest"):"",last.includes(i)?"last":"",i===ksq?"chk":"",hintMv&&(hintMv.from===i||hintMv.to===i)?"hint":""].filter(Boolean).join(" ");
        const pc=v?`<span class="ch-pc ${v>0?"you":"pet"}" aria-hidden="true">${glyph(v)}</span>`:"";
        const name=["","pawn","knight","bishop","rook","queen","king"][Math.abs(v)];
        const lab=`${"abcdefgh"[f]}${8-r}: ${v?(v>0?"your ":"Buddy's ")+name:"empty"}`;
        h+=`<button type="button" class="${cls}" data-i="${i}" aria-label="${lab}">${pc}</button>`;
      }
      $("#ch-board").innerHTML=h;
      $$("#ch-board .ch-sq").forEach(el=>el.onclick=()=>click(+el.dataset.i));
      $("#ch-back").disabled=!(turn==="you"&&!busy&&!over&&hist.length>0);
    }
    function setYou(){legal=chLegal(st);sel=-1;hintMv=null}
    function finishWith(result,detail){
      over=true;busy=true;legal=[];sel=-1;paint();
      finishGame(a,{id:ID,result,perf:PERF[result]});
      later(()=>{if(alive())resultCard(root,a,P,{result,title:result==="win"?"Checkmate! You won!":result==="lose"?"Checkmate! Buddy won!":"It's a tie!",detail,line:result,again:()=>chess(root,a)})},reduced()?700:1500);
    }
    function status(){
      const lg=chLegal(st),s=chStatus(st,lg);
      if(s==="mate")return {end:true,result:st.side===1?"lose":"win",detail:"Checkmate!"};
      if(s==="stalemate")return {end:true,result:"draw",detail:"Stalemate: no safe move, so it's a tie."};
      if(s==="insufficient")return {end:true,result:"draw",detail:"Not enough pieces left to win. It's a tie."};
      if(s==="fifty")return {end:true,result:"draw",detail:"Nobody made progress for a long time, so it's a tie."};
      if(bump()>=3)return {end:true,result:"draw",detail:"The same position came up three times, so it's a tie."};
      return {end:false,legal:lg};
    }
    function describe(by,m,before){
      const cap=before.b[m.to]||m.fl===2,promo=!!m.p,chk=inCheck(st,st.side);
      if(promo){tone(a,880,.3,.1);say(a,P,"chQueen")}
      else if(chk){tone(a,by==="you"?700:300,.3,.09);say(a,P,by==="you"?"chCheckYou":"chCheckPet")}
      else if(cap){tone(a,by==="you"?660:420,.2,.08);say(a,P,by==="you"?"chTakeYou":"chTakePet")}
      else tone(a,by==="you"?520:400,.1,.05);
    }
    function click(i){
      if(!alive()||busy||over||turn!=="you")return;
      const v=st.b[i];hintMv=null;
      const mv=sel>=0&&legal.filter(m=>m.from===sel&&m.to===i);
      if(mv&&mv.length){
        const m=mv.find(x=>x.p===5)||mv[0];
        busy=true;hist.push(st);const before=st;st=chMake(st,m);last=[m.from,m.to];
        const s=status();describe("you",m,before);
        if(s.end){paint();return finishWith(s.result,s.detail)}
        legal=[];sel=-1;paint();sched(()=>petTurn(),reduced()?300:800);return;
      }
      if(v>0){
        if(legal.some(m=>m.from===i)){sel=i;paint()}
        else{say(a,P,"That piece can't move right now. Try another one!");sel=-1;paint()}
        return;
      }
      sel=-1;paint();
    }
    function petTurn(){
      if(!alive()||over)return;
      turn="pet";busy=true;mood("think");paint();
      sched(()=>{
        if(!alive()||over)return;
        let m=null;
        try{m=chChoose(st,L)}catch(err){try{console.warn("Game Night: Buddy's chess move failed, picking any legal move",err)}catch(x){}}
        if(!m){const lg=chLegal(st);m=lg.length?pick(lg):null}
        if(!m){const s0=chStatus(st);return finishWith(s0==="mate"?"win":"draw","")}
        mood("happy");const before=st;st=chMake(st,m);last=[m.from,m.to];
        const s=status();describe("pet",m,before);
        if(s.end){paint();return finishWith(s.result,s.detail)}
        sched(()=>{turn="you";busy=false;setYou();paint()},reduced()?300:600);paint();
      },reduced()?400:800+rand(500));
    }
    const wd=setInterval(()=>{
      if(!alive()||over){clearInterval(wd);return}
      if(pending&&Date.now()-pending.at>pending.ms+4000){const f=pending.f;pending=null;f()}
    },1000);
    $("#ch-hint").onclick=()=>{
      if(!alive()||busy||over||turn!=="you")return;
      let m=null;try{m=chChoose(st,5,true)}catch(e){}
      if(!m)return;hintMv=m;sel=-1;say(a,P,"hint");paint();
    };
    $("#ch-back").onclick=()=>{
      if(!alive()||busy||over||turn!=="you"||!hist.length)return;
      st=hist.pop();reps={};bump();last=[];setYou();say(a,P,"chBack");paint();
    };
    mood("happy");say(a,P,"boardStart");setYou();paint();
    window.GTNight5._ch=()=>({get st(){return st},get turn(){return turn},get busy(){return busy},get over(){return over},get legal(){return legal}});
  }
}

/* ================= Crazy Eights ================= */
const SUITS=[{s:"♥",c:"red",n:"hearts"},{s:"♦",c:"red",n:"diamonds"},{s:"♣",c:"blk",n:"clubs"},{s:"♠",c:"blk",n:"spades"}];
const RANKS=["A","2","3","4","5","6","7","8","9","10","J","Q","K"];
const C8R={s:8,p:13,e:13};
function c8Deck(nr){const d=[];for(let s=0;s<4;s++)for(let r=0;r<nr;r++)d.push({s,r,id:s*13+r});return shuf(d)}
const c8Ok=(c,top,cur)=>c.r===7||c.s===cur||c.r===top.r;
function c8Pick(hand,top,cur,L){
  const ok=hand.filter(c=>c8Ok(c,top,cur));
  if(!ok.length)return null;
  if(L<=1)return pick(ok);
  const non8=ok.filter(c=>c.r!==7),pool=non8.length?non8:ok;
  if(L===2)return pick(pool);
  const score=c=>hand.filter(x=>x.id!==c.id&&(x.s===c.s||x.r===c.r)).length+(L>=4&&c.r>=9?.5:0);
  let best=-1,bp=[];pool.forEach(c=>{const v=score(c);if(v>best){best=v;bp=[c]}else if(v===best)bp.push(c)});
  return pick(bp);
}
function c8Suit(hand,L){
  const cnt=[0,0,0,0];hand.forEach(c=>{if(c.r!==7)cnt[c.s]++});
  if(L<=1||Math.max(...cnt)===0)return rand(4);
  const mx=Math.max(...cnt);return pick([0,1,2,3].filter(i=>cnt[i]===mx));
}
const cardHTML=(c,cls)=>`<span class="cd-card c8 ${SUITS[c.s].c} ${cls||""}" aria-hidden="true"><b>${RANKS[c.r]}</b><i>${SUITS[c.s].s}</i></span>`;
const cardName=c=>`${RANKS[c.r]} of ${SUITS[c.s].n}`;
function crazyeights(root,a){
  stopAll();
  const P=who(a),band=a.band(),L=lv(a.SK("crazy8").lvl),ID="crazy8",nr=C8R[band]||13;
  let tok=0;
  introCard(root,a,P,{emoji:"8️⃣",title:"Crazy Eights with Buddy",level:L,text:`Play a card that matches the <b>suit</b> or the <b>number</b> of the top card. An <b>8</b> is wild: you pick the suit! Stuck? Draw up to 3 cards. First to play every card wins. ${band==="s"?"You play with a smaller deck.":""}`,buttons:`<button class="big" id="c8-go" type="button">Let's play!</button>`});
  $("#c8-go").onclick=game;
  function game(){
    const my=++tok;stopAll();
    const alive=()=>tok===my&&root.isConnected;
    let stock=c8Deck(nr),disc=[],hands={you:[],pet:[]},turn="you",busy=false,over=false,cur=0,draws=0,picking=null,hintId=null,pending=null;
    const sched=(f,ms)=>{const p={f,at:Date.now(),ms};pending=p;later(()=>{if(pending===p)pending=null;f()},ms)};
    for(let i=0;i<5;i++){hands.you.push(stock.pop());hands.pet.push(stock.pop())}
    let first;do{first=stock.pop();if(first.r===7){stock.unshift(first);first=null}}while(!first);
    disc.push(first);cur=first.s;
    const top=()=>disc[disc.length-1];
    const total=nr*4;
    root.innerHTML=`<div class="gn-top">${petHTML(P)}<div class="gn-score" id="c8-score" aria-live="polite"></div></div><p class="gn-turn center" id="c8-turn" aria-live="polite"></p><p class="muted center cd-lab" id="c8-pcount"></p><div class="cd-hand" id="c8-pet" aria-hidden="true"></div><div class="c8-mid"><button type="button" class="c8-stock" id="c8-stock" aria-label="Draw a card"></button><div class="c8-top" id="c8-top"></div><div class="c8-suit" id="c8-suit" aria-live="polite"></div></div><div id="c8-pick"></div><p class="muted center cd-lab">Your cards</p><div class="cd-hand" id="c8-you"></div><div class="center" style="margin-top:6px"><button type="button" class="ghost" id="c8-hint">💡 Hint</button></div>`;
    function paint(){
      $("#c8-score").innerHTML=`<span>You <b>${hands.you.length}</b> cards</span><span>Buddy <b>${hands.pet.length}</b></span>`;
      const mine=turn==="you"&&!busy&&!over,playable=hands.you.filter(c=>c8Ok(c,top(),cur));
      $("#c8-turn").innerHTML=over?"":turn==="you"?(playable.length?"⭐ <b>Your turn: play a glowing card</b>":(draws<3?"⭐ <b>No card fits: tap the pile to draw</b>":"⭐ <b>Your turn</b>")):"🐾 <b>Buddy's turn</b>";
      $("#c8-pcount").textContent=`Buddy has ${hands.pet.length} card${hands.pet.length===1?"":"s"}`;
      $("#c8-pet").innerHTML=hands.pet.map(()=>`<span class="cd-card cd-back cd-sm"><b>✨</b></span>`).join("");
      $("#c8-top").innerHTML=cardHTML(top());
      $("#c8-suit").innerHTML=`Suit: <b class="${SUITS[cur].c}">${SUITS[cur].s}</b>`;
      const st=$("#c8-stock");st.innerHTML=`<span class="cd-card cd-back"><b>${stock.length+Math.max(0,disc.length-1)>0?"✨":"×"}</b></span><small>${stock.length} left</small>`;
      st.disabled=!(mine&&!playable.length&&draws<3);st.classList.toggle("glow",mine&&!playable.length&&draws<3);
      const sorted=hands.you.slice().sort((x,y)=>x.s-y.s||x.r-y.r);
      $("#c8-you").innerHTML=sorted.map(c=>`<button type="button" class="c8btn" data-id="${c.id}" aria-label="${cardName(c)}${c8Ok(c,top(),cur)?", can play":", can't play now"}" ${mine&&c8Ok(c,top(),cur)?"":"disabled"}>${cardHTML(c,(c8Ok(c,top(),cur)&&mine?"ok ":"dim ")+(hintId===c.id?"hint":""))}</button>`).join("");
      $$("#c8-you .c8btn").forEach(b=>b.onclick=()=>youPlay(+b.dataset.id));
      $("#c8-stock").onclick=youDraw;
    }
    const refill=()=>{if(!stock.length&&disc.length>1){const t=disc.pop();stock=shuf(disc);disc=[t]}};
    function drawOne(w){refill();if(!stock.length)return null;const c=stock.pop();hands[w].push(c);return c}
    function win(w){
      over=true;busy=true;paint();
      const result=w==="you"?"win":"lose";
      finishGame(a,{id:ID,result,perf:PERF[result]});
      later(()=>{if(alive())resultCard(root,a,P,{result,title:TITLES[result],detail:w==="you"?"You played all your cards!":"Buddy played all its cards.",line:result,again:()=>crazyeights(root,a)})},reduced()?600:1300);
    }
    function place(w,c,suit){
      hands[w]=hands[w].filter(x=>x.id!==c.id);disc.push(c);cur=c.r===7?suit:c.s;hintId=null;
      tone(a,w==="you"?520:400,.12,.06);
    }
    function youPlay(id){
      if(!alive()||busy||over||turn!=="you")return;
      const c=hands.you.find(x=>x.id===id);if(!c||!c8Ok(c,top(),cur))return;
      if(c.r===7){
        busy=true;hintId=null;say(a,P,"c8Wild");
        $("#c8-pick").innerHTML=`<div class="c8-picker" role="group" aria-label="Choose a suit">${SUITS.map((s,i)=>`<button type="button" class="c8-s ${s.c}" data-s="${i}" aria-label="${s.n}">${s.s}</button>`).join("")}</div>`;
        $$("#c8-pick .c8-s").forEach(bt=>bt.onclick=()=>{$("#c8-pick").innerHTML="";place("you",c,+bt.dataset.s);after("you")});
        paint();return;
      }
      busy=true;place("you",c);after("you");
    }
    function after(w){
      paint();
      if(hands[w].length===0)return win(w);
      if(w==="you"){say(a,P,"c8Play");draws=0;sched(()=>petTurn(),reduced()?300:900)}
      else{sched(()=>{turn="you";busy=false;draws=0;hintId=null;paint();const ok=hands.you.some(c=>c8Ok(c,top(),cur));if(!ok)say(a,P,"c8Draw")},reduced()?300:700)}
    }
    function youDraw(){
      if(!alive()||busy||over||turn!=="you"||draws>=3)return;
      if(hands.you.some(c=>c8Ok(c,top(),cur)))return;
      const c=drawOne("you");draws++;tone(a,420,.12,.06);
      if(!c){draws=3}
      paint();
      if(c&&c8Ok(c,top(),cur)){say(a,P,"c8Play");return}
      if(draws>=3||!c){busy=true;say(a,P,"c8Pass");sched(()=>petTurn(),reduced()?400:1100)}
    }
    function petTurn(){
      if(!alive()||over)return;
      turn="pet";busy=true;mood("think");draws=0;paint();
      sched(()=>petStep(0),reduced()?400:900+rand(500));
    }
    function petStep(n){
      if(!alive()||over)return;
      const c=c8Pick(hands.pet,top(),cur,L);
      if(c){
        mood("happy");
        place("pet",c,c.r===7?c8Suit(hands.pet.filter(x=>x.id!==c.id),L):undefined);
        if(c.r===7)say(a,P,`I played an 8! The suit is now ${SUITS[cur].s}`);
        return after("pet");
      }
      if(n>=3){say(a,P,"I'll pass this time.");return after("pet")}
      const d=drawOne("pet");
      if(n===0)say(a,P,"c8PetDraw");
      paint();
      if(!d){return after("pet")}
      sched(()=>petStep(n+1),reduced()?300:800);
    }
    $("#c8-hint").onclick=()=>{
      if(!alive()||busy||over||turn!=="you")return;
      const c=c8Pick(hands.you,top(),cur,5);
      if(!c){say(a,P,"c8Draw");return}
      hintId=c.id;say(a,P,"c8Hint");paint();
    };
    const wd=setInterval(()=>{
      if(!alive()||over){clearInterval(wd);return}
      if(pending&&Date.now()-pending.at>pending.ms+3500){const f=pending.f;pending=null;f()}
    },1000);
    mood("happy");say(a,P,"cardsStart");paint();
    window.GTNight5._c8=()=>({hands,get stock(){return stock},get disc(){return disc},get cur(){return cur},get turn(){return turn},get busy(){return busy},get over(){return over},total});
  }
}

/* ---------- styles and registration ---------- */
function css(){
  if($("#cg-css"))return;
  const st=document.createElement("style");st.id="cg-css";
  st.textContent=
".ch-board{display:grid;grid-template-columns:repeat(8,1fr);max-width:360px;margin:8px auto;border:4px solid #4c1d95;border-radius:10px;overflow:hidden;box-shadow:0 4px 0 rgba(0,0,0,.18)}"+
".ch-sq{aspect-ratio:1;border:0;padding:0;display:flex;align-items:center;justify-content:center;position:relative;font:inherit;cursor:pointer}"+
".ch-sq.lt{background:#f3e8ff}.ch-sq.dk{background:#a78bfa}.ch-sq:focus-visible{outline:3px solid #fde68a;outline-offset:-3px}"+
".ch-sq.sel{background:#fbbf24}.ch-sq.dest::after{content:\"\";position:absolute;width:30%;height:30%;border-radius:50%;background:rgba(250,204,21,.95);box-shadow:0 0 0 2px rgba(255,255,255,.7)}"+
".ch-sq.cap{box-shadow:inset 0 0 0 4px #f59e0b}.ch-sq.last{box-shadow:inset 0 0 0 3px rgba(34,197,94,.85)}.ch-sq.chk{background:#fca5a5}.ch-sq.hint{box-shadow:inset 0 0 0 4px #22c55e;animation:cgPulse 1s ease-in-out infinite}"+
"@keyframes cgPulse{0%,100%{filter:brightness(1)}50%{filter:brightness(1.25)}}"+
".ch-pc{font-size:clamp(1.5rem,9vw,2.4rem);line-height:1;font-family:\"Segoe UI Symbol\",\"Noto Sans Symbols 2\",\"Apple Symbols\",system-ui,sans-serif}.ch-pc.you{color:#fff7d6;text-shadow:0 0 2px #7c4a03,0 0 2px #7c4a03,0 1px 0 #7c4a03,0 -1px 0 #7c4a03,1px 0 0 #7c4a03,-1px 0 0 #7c4a03}.ch-pc.pet{color:#4c1d95;text-shadow:0 0 2px #fff,0 1px 0 rgba(255,255,255,.7)}"+
".ch-ctl button:disabled{opacity:.45}"+
".c8-mid{display:flex;align-items:center;justify-content:center;gap:18px;margin:10px 0}.c8-stock{background:none;border:0;padding:0;display:flex;flex-direction:column;align-items:center;gap:2px;cursor:pointer;border-radius:12px}.c8-stock:disabled{cursor:default;opacity:.8}.c8-stock.glow .cd-card{animation:cgPulse .9s ease-in-out infinite;box-shadow:0 0 0 4px #fde68a}.c8-stock small{font-size:.8rem;opacity:.8}"+
".c8-top .cd-card{width:68px;height:94px;font-size:1.9rem}.c8-suit{font-weight:800;font-size:1.1rem;min-width:70px}.c8-suit b{font-size:1.8rem}"+
".cd-card.c8{flex-direction:column;gap:0;line-height:1}.cd-card.c8 b{font-size:1.15rem;font-weight:800}.cd-card.c8 i{font-style:normal;font-size:1.5rem}.cd-card.c8.red{color:#dc2626}.cd-card.c8.blk{color:#111827}.cd-card.c8.dim{opacity:.55}.cd-card.c8.ok{border-color:#f59e0b;box-shadow:0 0 0 3px #fde68a}.cd-card.c8.hint{animation:cgPulse .8s ease-in-out infinite;border-color:#22c55e}"+
".c8btn{background:none;border:0;padding:0;cursor:pointer;border-radius:10px}.c8btn:disabled{cursor:default}.c8btn:focus-visible{outline:3px solid #fde68a}.c8btn:not(:disabled):hover .cd-card{transform:translateY(-5px)}"+
".c8-suit .red,.c8-s.red{color:#dc2626}.c8-suit .blk,.c8-s.blk{color:#111827}.c8-picker{display:flex;gap:10px;justify-content:center;margin:8px 0}.c8-s{width:58px;height:58px;font-size:2rem;border-radius:14px;border:3px solid #c4b5fd;background:#fff;cursor:pointer}.c8-s:focus-visible{outline:3px solid #fde68a}"+
"body.reduce .ch-sq,body.reduce .c8-stock .cd-card,body.reduce .cd-card{animation:none!important;transition:none!important}@media (prefers-reduced-motion:reduce){.ch-sq,.cd-card{animation:none!important;transition:none!important}}";
  document.head.appendChild(st);
}
const GAMES=[
 {id:"chess",emoji:"♟️",title:"Chess with Buddy",skill:"Planning & strategy",run:chess},
 {id:"crazy8",emoji:"8️⃣",title:"Crazy Eights with Buddy",skill:"Matching & planning",run:crazyeights}
];
window.GTGames=window.GTGames||[];
GAMES.forEach(g=>{const i=window.GTGames.findIndex(x=>x.id===g.id);if(i>=0)window.GTGames[i]=g;else window.GTGames.push(g)});
window.GTNight5={games:()=>GAMES.map(g=>g.id),_t:{chInit,chFen,chLegal,chMake,perft,chChoose,chStatus,inCheck,chKey,c8Deck,c8Ok,c8Pick,c8Suit}};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",css);else css();
})();
