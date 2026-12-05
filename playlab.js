/* Glimmer Trail: Play Lab. Age-aware Play tab, the Glow Snake game (all ages) and Pattern Lab (Explorers).
   Explorers (ages 9-11) see harder games and the toddler-style ones are tucked away; Grown-ups can switch "Show all games" on.
   Loaded after app.js. Uses window.GT_API; sounds come from window.GTAudio when present. Nothing leaves the device. */
(function(){
"use strict";
const A=()=>window.GT_API;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const band=()=>{try{return A().band()}catch(e){return "p"}};
const D=()=>A().D(),save=()=>A().save(),esc=s=>A().esc(s);
const sfx=(k,...a)=>{try{if(window.GTAudio&&window.GTAudio[k])window.GTAudio[k](...a)}catch(e){}};
const SOL=[396,417,528,639,741,852];
const reduced=()=>document.body.classList.contains("reduce")||(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const showAll=()=>{try{return !!A().S().settings.showAllGames}catch(e){return false}};
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
let dbg={};

/* ---------- Play home: age-aware tiles ---------- */
function decoratePlay(){
  const v=$("#view");if(!v||!A()||!A().D)return;
  const tiles=v.querySelector(".tiles");
  if(!tiles||!tiles.querySelector('[data-s="calm"]')||tiles.querySelector('[data-s="snake"]'))return;
  const add=(s,e,l)=>{const b=document.createElement("button");b.className="tile";b.dataset.s=s;b.innerHTML=`<span>${e}</span>${l}`;b.onclick=()=>open(s);tiles.appendChild(b)};
  if(band()==="e"&&!showAll()){
    ["bubble","pattern"].forEach(k=>{const t=tiles.querySelector(`[data-s="${k}"]`);if(t)t.remove()});
    add("lab","🔬","Pattern Lab");
    const p=v.querySelector("p.muted");if(p)p.textContent="Challenges and free play. No timers, no rush.";
  }
  add("snake","🐍","Glow Snake");
}
function open(s){if(s==="snake")snakeView();else if(s==="lab")labView()}
function head(title){return `<div class="qbar"><button class="qbtn" id="pb" aria-label="Back">←</button><h2 style="margin:0;flex:1">${title}</h2></div>`}

/* ---------- Glow Snake ---------- */
function snakeView(){
  const v=$("#view"),d=D();d.snake=d.snake||{best:{}};d.snake.best=d.snake.best||{};
  const b=band();
  let mode=d.snake.mode||(b==="e"?"classic":"chill");
  const MODES={chill:["🌿 Chill","Wrap around the edges. Bumps just trim your tail."],classic:["🧱 Classic","Walls and bumps end the game."],challenge:["⚡ Challenge","Gets faster, with stones to dodge."]};
  v.innerHTML=head("Glow Snake 🐍")+`<div class="chips snk-modes">${Object.entries(MODES).map(([k,m])=>`<button type="button" class="chip ${k===mode?"on":""}" data-m="${k}">${m[0]}</button>`).join("")}</div>
  <div class="snk-hud"><span class="pill">✨ <b id="snk-score">0</b></span><span class="pill">🏆 Best <b id="snk-best">0</b></span><button class="pill snk-pause" id="snk-pause" type="button" aria-label="Pause">⏸</button></div>
  <div class="snk-wrap" id="snk"><canvas id="snk-cv" aria-label="Glow Snake game board"></canvas><div class="snk-ov" id="snk-ov"></div></div>
  <div class="snk-pad"><button class="u" type="button" aria-label="Up" data-d="0,-1">▲</button><button class="l" type="button" aria-label="Left" data-d="-1,0">◀</button><button class="d" type="button" aria-label="Down" data-d="0,1">▼</button><button class="r" type="button" aria-label="Right" data-d="1,0">▶</button></div>
  <p class="muted center" style="font-size:.85rem">Swipe or tap the board where you want to go, or use the arrows. Collect the fireflies!</p>`;
  const cv=$("#snk-cv"),ctx=cv.getContext("2d"),ov=$("#snk-ov"),scoreEl=$("#snk-score"),bestEl=$("#snk-best");
  const N=b==="s"?10:b==="p"?13:15;
  const BASE={s:300,p:230,e:175}[b]||230;
  let W=320,cell=W/N,g=null,raf=0,parts=[],lastTs=0;
  const fit=()=>{W=cv.clientWidth||320;cell=W/N;const dpr=Math.min(2,window.devicePixelRatio||1);cv.width=cv.height=Math.round(W*dpr);ctx.setTransform(dpr,0,0,dpr,0,0)};
  const best=()=>d.snake.best[mode]||0;
  const stepMs=()=>{let m=BASE*(mode==="chill"?1.18:mode==="challenge"?.88:1);if(mode==="challenge")m=Math.max(85,m-g.score*3);return m};
  function free(x,y){return !g.snake.some(s=>s.x===x&&s.y===y)&&!g.rocks.some(r=>r.x===x&&r.y===y)&&!(g.food&&g.food.x===x&&g.food.y===y)}
  function spot(minDist){
    for(let i=0;i<200;i++){const x=rnd(0,N-1),y=rnd(0,N-1);const h=g.snake[0];if(free(x,y)&&Math.abs(x-h.x)+Math.abs(y-h.y)>=minDist)return {x,y}}
    for(let x=0;x<N;x++)for(let y=0;y<N;y++)if(free(x,y))return {x,y};return null;
  }
  function placeFood(){const p=spot(2);g.food=p?Object.assign(p,{gold:g.score>=3&&Math.random()<.14}):null}
  function newGame(){
    const my=Math.floor(N/2),sx=Math.floor(N/3)+2;
    g={snake:[{x:sx,y:my},{x:sx-1,y:my},{x:sx-2,y:my}],prev:null,dir:{x:1,y:0},queue:[],food:null,rocks:[],score:0,grow:0,status:"ready",last:0,shake:0,t0:0};
    g.prev=g.snake.map(s=>({...s}));placeFood();scoreEl.textContent="0";bestEl.textContent=best();
    showOv("ready");dbg.g=()=>g;
  }
  function showOv(kind){
    if(kind==="run"){ov.hidden=true;return}
    ov.hidden=false;
    const m=MODES[mode];
    if(kind==="ready")ov.innerHTML=`<div><div style="font-size:3rem">🐍✨</div><h2 style="margin:4px 0">Glow Snake</h2><p>${m[1]}</p><p><b>Tap, swipe or press a key to start</b></p></div>`;
    else if(kind==="paused")ov.innerHTML=`<div><div style="font-size:3rem">⏸</div><p><b>Paused</b></p><p>Tap to keep going</p></div>`;
    else ov.innerHTML=`<div><div style="font-size:3rem">🌟</div><h2 style="margin:4px 0">Nice trail!</h2><p>You gathered <b>${g.score}</b> firefl${g.score===1?"y":"ies"}.${g.score&&g.score>=best()?" That is your best!":" Best: "+best()}</p><button class="big teal" id="snk-again" type="button">Play again</button></div>`;
    const again=$("#snk-again");if(again)again.onclick=e=>{e.stopPropagation();newGame()};
  }
  function begin(){if(g.status==="ready"||g.status==="paused"){g.status="run";g.last=performance.now();showOv("run")}}
  function pause(){if(g.status==="run"){g.status="paused";showOv("paused")}else if(g.status==="paused")begin()}
  function turn(dx,dy){
    if(g.status==="over")return;
    if(g.status!=="run"){begin()}
    const ref=g.queue.length?g.queue[g.queue.length-1]:g.dir;
    if((dx===ref.x&&dy===ref.y)||(dx===-ref.x&&dy===-ref.y))return;
    if(g.queue.length<2)g.queue.push({x:dx,y:dy});
  }
  function eatSound(gold){
    if(gold){sfx("cue","gold");return}
    const f=SOL[g.score%6]*(Math.floor(g.score/6)%2?2:1);sfx("play","harp",f,null,.25,.06);
  }
  function crash(){
    if(mode==="chill"){
      const keep=Math.max(3,Math.ceil(g.snake.length/2));g.snake.length=keep;g.prev=g.prev.slice(0,keep);g.shake=performance.now()+350;sfx("play","pad",264,null,.3,.05);return;
    }
    g.status="over";const bst=best();
    if(g.score>bst){d.snake.best[mode]=g.score;save()}
    bestEl.textContent=best();sfx("play","pad",220,null,.5,.06);
    if(window.GTLog)window.GTLog.add("snake",mode+" "+g.score);
    showOv("over");
  }
  function tick(){
    if(g.queue.length)g.dir=g.queue.shift();
    const h=g.snake[0];let nx=h.x+g.dir.x,ny=h.y+g.dir.y;
    if(mode==="chill"){nx=(nx+N)%N;ny=(ny+N)%N}
    else if(nx<0||ny<0||nx>=N||ny>=N)return crash();
    if(g.rocks.some(r=>r.x===nx&&r.y===ny))return crash();
    const body=g.grow>0?g.snake:g.snake.slice(0,-1);
    if(body.some(s=>s.x===nx&&s.y===ny))return crash();
    g.prev=g.snake.map(s=>({...s}));
    g.snake.unshift({x:nx,y:ny});
    if(g.food&&g.food.x===nx&&g.food.y===ny){
      const gold=g.food.gold,pts=gold?3:1;g.score+=pts;g.grow+=gold?2:0;
      scoreEl.textContent=g.score;if(mode==="chill"&&g.score>best()){d.snake.best[mode]=g.score;save();bestEl.textContent=g.score}
      eatSound(gold);
      if(!reduced())for(let i=0;i<10;i++)parts.push({x:nx+.5,y:ny+.5,vx:(Math.random()-.5)*3,vy:(Math.random()-.5)*3,life:1,gold});
      placeFood();
      if(mode==="challenge"&&g.score%3===0&&g.rocks.length<8){const p=spot(4);if(p)g.rocks.push(p)}
    }else if(g.grow>0){g.grow--}else g.snake.pop();
    while(g.prev.length<g.snake.length)g.prev.push({...g.prev[g.prev.length-1]});
    g.prev.length=g.snake.length;
  }
  const lerp=(a,c,t)=>a+(c-a)*t;
  function segPos(i,t){const c=g.snake[i],p=g.prev[i]||c;if(Math.abs(c.x-p.x)>1||Math.abs(c.y-p.y)>1)return [c.x+.5,c.y+.5];return [lerp(p.x,c.x,t)+.5,lerp(p.y,c.y,t)+.5]}
  function draw(ts){
    const t=g.status==="run"?Math.min(1,(ts-g.last)/stepMs()):1;
    ctx.save();
    if(g.shake>ts)ctx.translate(Math.sin(ts/20)*3,0);
    const bg=ctx.createLinearGradient(0,0,0,W);bg.addColorStop(0,"#2a2656");bg.addColorStop(1,"#1d1b3d");ctx.fillStyle=bg;ctx.fillRect(-6,-6,W+12,W+12);
    ctx.fillStyle="rgba(255,255,255,.06)";
    for(let x=0;x<N;x++)for(let y=0;y<N;y++){ctx.beginPath();ctx.arc((x+.5)*cell,(y+.5)*cell,cell*.06,0,7);ctx.fill()}
    if(mode!=="chill"){ctx.strokeStyle="rgba(255,255,255,.18)";ctx.lineWidth=3;ctx.strokeRect(1.5,1.5,W-3,W-3)}
    g.rocks.forEach(r=>{const cx=(r.x+.5)*cell,cy=(r.y+.5)*cell,gr=ctx.createRadialGradient(cx-cell*.1,cy-cell*.12,2,cx,cy,cell*.42);gr.addColorStop(0,"#b6b3c9");gr.addColorStop(1,"#6f6a8c");ctx.fillStyle=gr;ctx.beginPath();ctx.arc(cx,cy,cell*.4,0,7);ctx.fill()});
    if(g.food){
      const f=g.food,cx=(f.x+.5)*cell,cy=(f.y+.5)*cell,pul=1+Math.sin(ts/180)*.08,col=f.gold?"255,213,74":"255,240,150";
      const gl=ctx.createRadialGradient(cx,cy,0,cx,cy,cell*.75*pul);gl.addColorStop(0,`rgba(${col},.95)`);gl.addColorStop(.35,`rgba(${col},.4)`);gl.addColorStop(1,`rgba(${col},0)`);
      ctx.fillStyle=gl;ctx.beginPath();ctx.arc(cx,cy,cell*.75*pul,0,7);ctx.fill();
      const fl=Math.sin(ts/70)*.35;ctx.fillStyle="rgba(207,250,243,.75)";
      [-1,1].forEach(s=>{ctx.save();ctx.translate(cx,cy-cell*.08);ctx.rotate(s*(.6+fl));ctx.beginPath();ctx.ellipse(s*cell*.2,0,cell*.2,cell*.09,0,0,7);ctx.fill();ctx.restore()});
      ctx.fillStyle=f.gold?"#ffd54a":"#ffe27a";ctx.beginPath();ctx.arc(cx,cy,cell*.2,0,7);ctx.fill();
      ctx.fillStyle="#5b4a7a";ctx.beginPath();ctx.arc(cx,cy-cell*.18,cell*.1,0,7);ctx.fill();
      if(f.gold){ctx.strokeStyle="#fff3b0";ctx.lineWidth=2;ctx.beginPath();ctx.arc(cx,cy,cell*.34+Math.sin(ts/150)*2,0,7);ctx.stroke()}
    }
    const n=g.snake.length;
    for(let i=n-1;i>=0;i--){
      const [x,y]=segPos(i,t),k=n>1?i/(n-1):0,r=cell*(.46-.12*k);
      ctx.fillStyle=`hsl(${168+94*k},72%,${66-9*k}%)`;
      if(i<n-1){const [px,py]=segPos(i+1,t);for(let s=1;s<3;s++){const q=s/3;ctx.beginPath();ctx.arc(lerp(px,x,q)*cell,lerp(py,y,q)*cell,r*.96,0,7);ctx.fill()}}
      ctx.beginPath();ctx.arc(x*cell,y*cell,r,0,7);ctx.fill();
      ctx.fillStyle="rgba(255,255,255,.18)";ctx.beginPath();ctx.arc(x*cell-r*.25,y*cell-r*.3,r*.45,0,7);ctx.fill();
    }
    {
      const [x,y]=segPos(0,t),dx=g.dir.x,dy=g.dir.y,px=-dy,py=dx,hx=x*cell,hy=y*cell,u=cell;
      [-1,1].forEach(s=>{
        const ex=hx+dx*u*.12+px*s*u*.17,ey=hy+dy*u*.12+py*s*u*.17;
        ctx.fillStyle="#fff";ctx.beginPath();ctx.arc(ex,ey,u*.115,0,7);ctx.fill();
        ctx.fillStyle="#3b2f55";ctx.beginPath();ctx.arc(ex+dx*u*.04,ey+dy*u*.04,u*.06,0,7);ctx.fill();
        ctx.fillStyle="rgba(249,168,212,.65)";ctx.beginPath();ctx.arc(hx-dx*u*.02+px*s*u*.3,hy-dy*u*.02+py*s*u*.3,u*.07,0,7);ctx.fill();
      });
    }
    parts=parts.filter(p=>p.life>0);
    parts.forEach(p=>{p.x+=p.vx*.016;p.y+=p.vy*.016;p.life-=.035;ctx.fillStyle=p.gold?`rgba(255,213,74,${p.life})`:`rgba(255,240,150,${p.life})`;ctx.beginPath();ctx.arc(p.x*cell,p.y*cell,cell*.07*p.life+1,0,7);ctx.fill()});
    ctx.restore();
  }
  function frame(ts){
    if(!cv.isConnected){return}
    if(g.status==="run"){while(ts-g.last>=stepMs()&&g.status==="run"){g.last+=stepMs();tick()}if(ts-g.last>stepMs()*3)g.last=ts}
    draw(ts);raf=requestAnimationFrame(frame);
  }
  /* controls */
  const onKey=e=>{
    if(!cv.isConnected){document.removeEventListener("keydown",onKey);return}
    const m={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],w:[0,-1],s:[0,1],a:[-1,0],d:[1,0],W:[0,-1],S:[0,1],A:[-1,0],D:[1,0]}[e.key];
    if(m){e.preventDefault();turn(m[0],m[1])}else if(e.key===" "||e.key==="p"){e.preventDefault();pause()}
  };
  document.addEventListener("keydown",onKey);
  $$(".snk-pad button").forEach(bn=>bn.onclick=()=>{const [x,y]=bn.dataset.d.split(",").map(Number);turn(x,y)});
  let sx=0,sy=0,moved=false;
  cv.addEventListener("pointerdown",e=>{sx=e.clientX;sy=e.clientY;moved=false});
  cv.addEventListener("pointermove",e=>{
    if(!e.buttons&&e.pointerType==="mouse")return;
    const dx=e.clientX-sx,dy=e.clientY-sy;
    if(Math.abs(dx)>22||Math.abs(dy)>22){moved=true;if(Math.abs(dx)>Math.abs(dy))turn(dx>0?1:-1,0);else turn(0,dy>0?1:-1);sx=e.clientX;sy=e.clientY}
  });
  ov.addEventListener("click",()=>{if(g.status==="ready"||g.status==="paused")begin()});
  const sgn=n=>n>0?1:n<0?-1:0;
  function steerTo(dx,dy){
    const ref=g.queue.length?g.queue[g.queue.length-1]:g.dir;
    const horiz=Math.abs(dx)>=Math.abs(dy);
    const major=horiz?[sgn(dx),0]:[0,sgn(dy)],minor=horiz?[0,sgn(dy)]:[sgn(dx),0],minorMag=horiz?Math.abs(dy):Math.abs(dx);
    const same=a=>a[0]===ref.x&&a[1]===ref.y,back=a=>a[0]===-ref.x&&a[1]===-ref.y,zero=a=>!a[0]&&!a[1];
    if(zero(major))return;
    if(!same(major)&&!back(major))return turn(major[0],major[1]);
    if(same(major)){if(minorMag>.6&&!zero(minor))turn(minor[0],minor[1]);return}
    if(!zero(minor)&&!same(minor)&&!back(minor))return turn(minor[0],minor[1]);
    turn(-ref.y,ref.x);
  }
  cv.addEventListener("pointerup",e=>{
    if(moved)return;
    if(g.status==="ready"||g.status==="paused"){begin();return}
    if(g.status!=="run")return;
    const r=cv.getBoundingClientRect(),tx=(e.clientX-r.left)/r.width*N,ty=(e.clientY-r.top)/r.height*N;
    const [hx,hy]=segPos(0,Math.min(1,(performance.now()-g.last)/stepMs()));
    steerTo(tx-hx,ty-hy);
  });
  $("#snk-pause").onclick=pause;
  const vis=()=>{if(!cv.isConnected){document.removeEventListener("visibilitychange",vis);return}if(document.hidden&&g.status==="run")pause()};
  document.addEventListener("visibilitychange",vis);
  $$(".snk-modes .chip").forEach(c=>c.onclick=()=>{mode=c.dataset.m;d.snake.mode=mode;save();$$(".snk-modes .chip").forEach(x=>x.classList.toggle("on",x===c));newGame()});
  $("#pb").onclick=()=>A().go("play");
  fit();window.addEventListener("resize",()=>{if(cv.isConnected)fit()});
  newGame();raf=requestAnimationFrame(frame);
  dbg.tick=()=>tick();dbg.N=N;dbg.mode=()=>mode;
}

/* ---------- Pattern Lab (Explorers) ---------- */
function genPat(L){
  L=Math.max(1,Math.min(7,L));let seq=[],rule="",hint="",n=6;
  if(L===1){const a=rnd(2,15),k=rnd(3,9);seq=Array.from({length:n},(_,i)=>a+i*k);rule=`add ${k} each time`;hint="Look at the gap between neighbours."}
  else if(L===2){const a=rnd(1,4),m=rnd(2,3);seq=Array.from({length:n},(_,i)=>a*m**i);rule=`multiply by ${m} each time`;hint="Each number is a multiple of the one before."}
  else if(L===3){const a=rnd(1,10),x=rnd(2,5),y=rnd(6,9);seq=[a];for(let i=1;i<n+1;i++)seq.push(seq[i-1]+(i%2?x:y));rule=`add ${x}, then add ${y}, and repeat`;hint="The gaps take turns. Look at every other gap."}
  else if(L===4){const s=rnd(1,4),c=rnd(0,5);seq=Array.from({length:n},(_,i)=>(s+i)**2+c);rule=c?`square numbers, plus ${c}`:"square numbers (1×1, 2×2, 3×3…)";hint="The gaps themselves are growing by the same amount."}
  else if(L===5){seq=[rnd(1,4),rnd(2,6)];while(seq.length<n+1)seq.push(seq[seq.length-1]+seq[seq.length-2]);rule="each number is the sum of the two before it";hint="Try adding two neighbours together."}
  else if(L===6){const s=rnd(4,9),k=rnd(1,3);seq=[s];for(let i=1;i<n+1;i++)seq.push(i%2?seq[i-1]*2:seq[i-1]-k);rule=`double, then subtract ${k}, and repeat`;hint="Two different steps take turns."}
  else{const a=rnd(1,5),k=rnd(2,4),b=rnd(1,3),m=2;const A1=[a],B1=[b];for(let i=1;i<4;i++){A1.push(A1[i-1]+k);B1.push(B1[i-1]*m)}seq=[];for(let i=0;i<4;i++){seq.push(A1[i]);seq.push(B1[i])}rule=`two patterns take turns: one adds ${k}, the other doubles`;hint="Split it into two lists: the 1st, 3rd, 5th… and the 2nd, 4th, 6th…"}
  const ans=seq[seq.length-1],show=seq.slice(0,-1),gap=Math.abs(seq[seq.length-1]-seq[seq.length-2])||2;
  const pool=new Set([ans+1,ans-1,ans+gap,ans-gap,ans+2,ans*2,ans-2,ans+10].filter(x=>x!==ans&&x>0));
  for(let k=3;pool.size<3;k++){[ans+k,ans-k].forEach(x=>{if(x>0&&x!==ans)pool.add(x)})}
  const opts=shuf([ans,...shuf([...pool]).slice(0,3)]);
  return {seq,show,ans,opts,rule,hint,L};
}
function labView(){
  const v=$("#view"),d=D();d.lab=d.lab||{lvl:1,hi:0,lo:0,solved:0};const lab=d.lab;
  const draw=()=>{
    const pz=genPat(lab.lvl);let tries=0,done=false;dbg.pz=pz;
    v.innerHTML=head("Pattern Lab 🔬")+`<div class="center" style="margin-bottom:6px"><span class="pill">🎚️ Level ${lab.lvl}</span> <span class="pill">🧩 ${lab.solved} solved</span></div>
    <div class="q-card"><p class="center" style="font-weight:800;margin:0 0 4px">What comes next?</p><div class="pzseq">${pz.show.map(x=>`<b>${x}</b>`).join("")}<b class="q">?</b></div>
    <div class="chips" id="pc" style="justify-content:center">${pz.opts.map(o=>`<button class="chip lg" type="button" data-v="${o}">${o}</button>`).join("")}</div><div id="pn"></div>
    <button class="ghost" id="hint" type="button">💡 Hint</button><button class="big" id="go" hidden type="button">Next puzzle</button></div>`;
    $("#pb").onclick=()=>A().go("play");
    $("#hint").onclick=()=>{$("#pn").innerHTML=`<div class="nudge">${esc(pz.hint)}</div>`};
    $$("#pc .chip").forEach(c=>c.onclick=()=>{
      if(done)return;
      if(+c.dataset.v===pz.ans){
        done=true;$$("#pc .chip").forEach(x=>x.disabled=true);c.classList.add("on");
        $("#pn").innerHTML=`<div class="nudge ok">Yes! The rule: ${esc(pz.rule)}. 💡</div>`;sfx("cue","done");
        lab.solved++;
        if(!tries){lab.hi++;lab.lo=0}else{lab.hi=0}
        let msg="";if(lab.hi>=3&&lab.lvl<7){lab.lvl++;lab.hi=0;msg="Level up! ⭐ Pattern Lab is now level "+lab.lvl}
        save();if(msg)A().toast(msg);
        const go=$("#go");go.hidden=false;go.onclick=draw;
      }else{
        tries++;c.classList.add("shake");c.disabled=true;lab.hi=0;lab.lo++;
        if(lab.lo>=3&&lab.lvl>1){lab.lvl--;lab.lo=0;A().toast("Glim made it a little easier. Mistakes help brains grow!")}
        save();$("#pn").innerHTML=`<div class="nudge">Not yet! Check how the numbers change, or tap Hint. 💭</div>`;
      }
    });
  };
  draw();
}

/* ---------- Grown-ups: show all games ---------- */
function injectGU(){
  const v=$("#view"),a=A();
  const gu=v&&v.querySelector(".gu");if(!gu||!a||gu.querySelector("#pl-sec"))return;
  const anchor=$$("h3",gu).find(h=>/^Settings/.test(h.textContent));if(!anchor)return;
  const on=showAll();
  anchor.insertAdjacentHTML("beforebegin",`<h3>🎮 Games</h3><div class="card" id="pl-sec"><div class="switch"><span>Show all Play games to Explorers (ages 9–11)</span><button id="pl-all" class="${on?"on":""}" type="button">${on?"On":"Off"}</button></div><p class="muted" style="margin-top:6px">Explorers normally see harder games. Turn this on to bring back Calm Bubble and Pattern Play.</p></div>`);
  $("#pl-all").onclick=e=>{const s=a.S().settings;s.showAllGames=!s.showAllGames;a.save();e.currentTarget.textContent=s.showAllGames?"On":"Off";e.currentTarget.classList.toggle("on",!!s.showAllGames)};
}
function start(){
  const v=$("#view");if(!v)return;
  new MutationObserver(()=>{decoratePlay();injectGU()}).observe(v,{childList:true});
  decoratePlay();injectGU();
}
window.GTLab={open,genPat,_dbg:()=>dbg};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
