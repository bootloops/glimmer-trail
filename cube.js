/* Glimmer Trail: Puzzle Cube. A 3D cube puzzle you can turn, scramble and solve. Not tied to any brand: it is just a colourful cube.
   - Drag the background to look around the cube. Tap the arrows to turn a side (the arrow points the way it turns when you look right at that side).
   - 2x2 (Top, Front, Right turns) for Sprouts, 3x3 (all six sides) for Explorers. Both are in the Game Room on the Play tab.
   - Scramble Easy, Medium or Hard, then solve it. Undo and Hint are always there; "Solve for me" shows the way back (no star for that one).
   - Solving a scrambled cube yourself earns stars: Easy 1, Medium 2, Hard 3, once a day for each size and level. No timers.
   Only counts are saved in d.cube (solves, fewest moves, last star day). Loaded after trace.js. */
(function(){
"use strict";
const A=()=>window.GT_API;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const band=()=>{try{return A().band()}catch(e){return "p"}};
const D=()=>A().D(),save=()=>{try{A().save()}catch(e){}};
const reduced=()=>document.body.classList.contains("reduce")||(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const sfx=(k,...a)=>{try{if(window.GTAudio&&window.GTAudio[k])window.GTAudio[k](...a)}catch(e){}};
const tick=f=>{try{A().tone(f,.08,.05)}catch(e){}};
const realDay=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const say=t=>{try{if(A().readOn&&A().readOn())A().speak(String(t).replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/gu,""))}catch(e){}};

/* ---------- the cube model: stickers with a position, a direction they face and a colour ---------- */
const FACES={U:[0,1,0],D:[0,-1,0],F:[0,0,1],B:[0,0,-1],R:[1,0,0],L:[-1,0,0]};
const COL={U:"#ffffff",D:"#ffd500",F:"#00a651",B:"#0057b8",R:"#d62839",L:"#ff7a00"};
const NAME={U:"Top",D:"Bottom",F:"Front",B:"Back",R:"Right",L:"Left"};
const LEVELS={2:{easy:2,medium:5,hard:10},3:{easy:3,medium:8,hard:20}};
const STARS={easy:1,medium:2,hard:3};
const half=v=>Math.round(v*2)/2;
function make(n){
  const c=(n-1)/2,co=Array.from({length:n},(_,i)=>i-c),st=[];
  for(const x of co)for(const y of co)for(const z of co)for(const f in FACES){
    const m=FACES[f];
    if(x*m[0]+y*m[1]+z*m[2]===c)st.push({p:[x+m[0]/2,y+m[1]/2,z+m[2]/2],m:m.slice(),f,col:COL[f]});
  }
  return st;
}
function rot(v,k,th){
  const c=Math.cos(th),s=Math.sin(th),d=k[0]*v[0]+k[1]*v[1]+k[2]*v[2];
  const cr=[k[1]*v[2]-k[2]*v[1],k[2]*v[0]-k[0]*v[2],k[0]*v[1]-k[1]*v[0]];
  return [0,1,2].map(i=>v[i]*c+cr[i]*s+k[i]*d*(1-c));
}
const layer=(cube,f,n)=>{const k=FACES[f],c=(n-1)/2;return cube.filter(s=>(s.p[0]-s.m[0]/2)*k[0]+(s.p[1]-s.m[1]/2)*k[1]+(s.p[2]-s.m[2]/2)*k[2]===c)};
/* A move is a face letter, with a ' after it for the other way round. Clockwise (looking at that face) is a quarter turn of -90 degrees about its outward direction. */
const parse=m=>({f:m[0],dir:m.length>1?-1:1});
const inv=m=>m.length>1?m[0]:m+"'";
function apply(cube,m,n){
  const {f,dir}=parse(m),k=FACES[f],th=-dir*Math.PI/2;
  layer(cube,f,n).forEach(s=>{s.p=rot(s.p,k,th).map(half);s.m=rot(s.m,k,th).map(Math.round)});
}
function solved(cube){
  const by={};
  for(const s of cube){const key=s.m.join();if(by[key]&&by[key]!==s.col)return false;by[key]=s.col}
  return true;
}
function push(stack,m){
  stack.push(m);
  const L=stack.length;
  if(L>=2&&stack[L-2]===inv(stack[L-1])){stack.length=L-2;return}
  if(L>=3&&stack[L-1]===stack[L-2]&&stack[L-2]===stack[L-3]){const x=stack[L-1];stack.length=L-3;stack.push(inv(x))}
}

/* ---------- the screen ---------- */
let size=null,level="easy",rx=-25,ry=-35,raf=0;
const head=t=>`<div class="qbar"><button class="qbtn" id="pb" type="button" aria-label="Back">←</button><h2 style="margin:0;flex:1">${t}</h2></div>`;
function open(){
  cancelAnimationFrame(raf);
  const b=band();if(!size)size=b==="e"?3:2;
  const v=$("#view");if(!v)return;
  const n=size,faces=n===2?["U","F","R"]:["U","D","F","B","L","R"];
  const cube=make(n),stack=[],sess={scrambled:false,assisted:false,moves:0,depth:0,busy:false,won:false};
  v.innerHTML=head("Puzzle Cube 🧊")+`<div class="rc-top"><div class="tabs"><button type="button" class="tab ${n===2?"on":""}" data-n="2">2×2</button><button type="button" class="tab ${n===3?"on":""}" data-n="3">3×3</button></div>
  <div class="chips rc-levels" role="group" aria-label="Scramble level">${["easy","medium","hard"].map(l=>`<button type="button" class="chip ${l===level?"on":""}" data-l="${l}">${l==="easy"?"Easy":l==="medium"?"Medium":"Hard"}</button>`).join("")}</div></div>
  <div class="rc-scene" id="rc-scene" aria-label="The puzzle cube. Drag to look around."><div class="rc-cube" id="rc-cube"></div></div>
  <p class="center rc-msg" id="rc-msg" aria-live="polite">Press Scramble, then solve it!</p>
  <div class="row rc-acts"><button class="big teal" id="rc-scr" type="button">🔀 Scramble</button><button class="ghost" id="rc-undo" type="button" aria-label="Undo" title="Undo">↩</button><button class="ghost" id="rc-hint" type="button" aria-label="Hint" title="Hint">💡</button><button class="ghost" id="rc-solve" type="button" aria-label="Solve for me" title="Solve for me">🪄</button><button class="ghost" id="rc-reset" type="button" aria-label="Start again with a solved cube" title="Start again">↺</button></div>
  <div class="rc-pad n${n}">${faces.map(f=>`<div class="rc-f"><b>${NAME[f]}</b><button type="button" data-m="${f}'" aria-label="Turn the ${NAME[f].toLowerCase()} side to the left">⟲</button><button type="button" data-m="${f}" aria-label="Turn the ${NAME[f].toLowerCase()} side to the right">⟳</button></div>`).join("")}</div>
  <p class="muted center rc-tip">Turn a side the way the arrow points, as if you were looking right at it. Drag the background to look around.</p>`;
  $("#pb").onclick=()=>A().go("play");
  $$(".tabs .tab",v).forEach(t=>t.onclick=()=>{size=+t.dataset.n;open()});
  $$(".rc-levels .chip",v).forEach(c=>c.onclick=()=>{level=c.dataset.l;$$(".rc-levels .chip",v).forEach(x=>x.classList.toggle("on",x===c))});
  const scene=$("#rc-scene"),box=$("#rc-cube");
  let U=60;
  const fit=()=>{const w=scene.clientWidth||300,h=scene.clientHeight||300;U=Math.max(30,Math.min(w,h*1.15)/(n*2.05));box.style.setProperty("--u",U+"px");paint()};
  /* the cube and a dark core so the gaps are filled while a side turns */
  const els=cube.map(s=>{const e=document.createElement("i");e.className="rc-s";e.style.background=s.col;box.appendChild(e);return e});
  const core=["translateZ(","rotateY(180deg) translateZ(","rotateY(90deg) translateZ(","rotateY(-90deg) translateZ(","rotateX(90deg) translateZ(","rotateX(-90deg) translateZ("].map(t=>{const e=document.createElement("i");e.className="rc-core";e.dataset.t=t;box.appendChild(e);return e});
  function paint(turn){
    const hh=n*U/2-U*.12,cs=n*U-U*.24;
    core.forEach(e=>{e.style.width=e.style.height=cs+"px";e.style.marginLeft=e.style.marginTop=(-cs/2)+"px";e.style.transform=e.dataset.t+hh+"px)"});
    const sel=turn?new Set(layer(cube,turn.f,n)):null,k=turn?FACES[turn.f]:null;
    cube.forEach((s,i)=>{
      let p=s.p,m=s.m;
      if(sel&&sel.has(s)){p=rot(p,k,turn.th);m=rot(m,k,turn.th)}
      const zc=[m[0],-m[1],m[2]];
      /* a sticker's own x direction: any direction at right angles to where it faces */
      let xv=Math.abs(zc[2])>.9?[1,0,0]:[0,0,1];
      const dot=xv[0]*zc[0]+xv[1]*zc[1]+xv[2]*zc[2];xv=[xv[0]-dot*zc[0],xv[1]-dot*zc[1],xv[2]-dot*zc[2]];
      const nl=Math.hypot(...xv)||1;xv=xv.map(q=>q/nl);
      const yv=[zc[1]*xv[2]-zc[2]*xv[1],zc[2]*xv[0]-zc[0]*xv[2],zc[0]*xv[1]-zc[1]*xv[0]];
      const t=[p[0]*U,-p[1]*U,p[2]*U];
      els[i].style.transform=`matrix3d(${xv[0]},${xv[1]},${xv[2]},0,${yv[0]},${yv[1]},${yv[2]},0,${zc[0]},${zc[1]},${zc[2]},0,${t[0]},${t[1]},${t[2]},1)`;
    });
    box.style.transform=`rotateX(${rx}deg) rotateY(${ry}deg)`;
  }
  function msg(t,speak){const e=$("#rc-msg");if(e)e.textContent=t;if(speak)say(t)}
  function status(){msg(sess.scrambled?`Moves: ${sess.moves}`:"Press Scramble, then solve it!")}
  function hintBtn(){$$(".rc-pad button",v).forEach(b=>b.classList.remove("hint"));if(stack.length&&sess.scrambled){const h=inv(stack[stack.length-1]),b=$(`.rc-pad [data-m="${h}"]`);if(b)b.classList.add("hint")}}
  function lock(on){sess.busy=on;$$(".rc-pad button,.rc-acts button",v).forEach(b=>b.disabled=on)}
  /* turning a side, with a short animation */
  function turn(m,after,quick){
    const {f,dir}=parse(m),total=-dir*Math.PI/2,dur=reduced()?0:quick?110:230;
    sfx("tone",300+Math.random()*120,.06,.05);
    if(!dur){apply(cube,m,n);paint();if(after)after();return}
    const t0=performance.now();
    const step=now=>{
      if(!box.isConnected)return;
      const t=Math.min(1,(now-t0)/dur),e=t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
      paint({f,th:total*e});
      if(t<1)raf=requestAnimationFrame(step);else{apply(cube,m,n);paint();if(after)after()}
    };
    raf=requestAnimationFrame(step);
  }
  function userMove(m){
    if(sess.busy)return;
    lock(true);
    turn(m,()=>{
      push(stack,m);sess.moves++;
      lock(false);status();hintBtn();
      if(sess.scrambled&&!sess.won&&solved(cube))win();
    });
  }
  function win(){
    sess.won=true;
    const key=n+"-"+level,d=D();d.cube=d.cube||{solved:{},best:{},day:{}};
    d.cube.solved[key]=(d.cube.solved[key]||0)+1;
    if(!d.cube.best[key]||sess.moves<d.cube.best[key])d.cube.best[key]=sess.moves;
    let text;
    if(sess.assisted){text=`Solved with help! Try again on your own for a star. ✨`}
    else{
      const t=realDay();d.cube.day=d.cube.day||{};
      if(d.cube.day[key]!==t){d.cube.day[key]=t;const s=STARS[level];d.stars=(d.stars||0)+s;try{A().chrome()}catch(e){}text=`You solved it in ${sess.moves} moves! +${s} ⭐`}
      else text=`Solved again in ${sess.moves} moves! 🎉 (Today's ${level} star is already collected.)`;
    }
    save();try{if(window.GTLog)window.GTLog.add("cube",key,{moves:sess.moves,assisted:sess.assisted})}catch(e){}
    if(!sess.assisted){sfx("cue","done");try{A().confetti()}catch(e){}}
    msg(text,true);
  }
  function scramble(){
    if(sess.busy)return;
    cube.splice(0,cube.length,...make(n));stack.length=0;paint();
    sess.scrambled=true;sess.assisted=false;sess.moves=0;sess.won=false;
    const moves=[],pool=n===2?["U","R","F"]:["U","D","F","B","L","R"],cnt=LEVELS[n][level];
    let last="";
    while(moves.length<cnt){
      const f=pool[Math.floor(Math.random()*pool.length)];
      if(f===last)continue;
      last=f;moves.push(Math.random()<.5?f:f+"'");
    }
    lock(true);msg("Scrambling…");
    let i=0;
    const go=()=>{
      if(!box.isConnected)return;
      if(i>=moves.length){lock(false);sess.depth=stack.length;status();hintBtn();if(solved(cube))scramble();return}
      const m=moves[i++];turn(m,()=>{push(stack,m);go()},true);
    };
    go();
  }
  function reset(){
    if(sess.busy)return;
    cube.splice(0,cube.length,...make(n));stack.length=0;paint();
    sess.scrambled=false;sess.moves=0;sess.won=false;sess.assisted=false;status();hintBtn();
  }
  function undo(){
    if(sess.busy||!stack.length)return;
    const m=inv(stack[stack.length-1]);
    if(stack.length<=sess.depth)sess.assisted=true;
    lock(true);turn(m,()=>{stack.pop();lock(false);status();hintBtn();if(sess.scrambled&&!sess.won&&solved(cube))win()},true);
  }
  function solveForMe(){
    if(sess.busy||!stack.length)return;
    sess.assisted=true;lock(true);msg("Watch the way back…");
    const go=()=>{
      if(!box.isConnected)return;
      if(!stack.length){lock(false);status();hintBtn();if(sess.scrambled&&!sess.won&&solved(cube))win();return}
      const m=inv(stack[stack.length-1]);turn(m,()=>{stack.pop();go()},true);
    };
    go();
  }
  $$(".rc-pad [data-m]",v).forEach(b=>b.onclick=()=>userMove(b.dataset.m));
  $("#rc-scr").onclick=scramble;$("#rc-undo").onclick=undo;$("#rc-solve").onclick=solveForMe;$("#rc-reset").onclick=reset;
  $("#rc-hint").onclick=()=>{
    if(!sess.scrambled||!stack.length){msg("Press Scramble first, then I can give you hints.");return}
    const h=inv(stack[stack.length-1]),f=h[0];
    msg(`Try turning the ${NAME[f].toLowerCase()} side ${h.length>1?"to the left ⟲":"to the right ⟳"}.`,true);hintBtn();
  };
  /* drag the background to look around; the arrow keys and U D L R F B work too */
  let drag=null;
  scene.addEventListener("pointerdown",e=>{drag={x:e.clientX,y:e.clientY};try{scene.setPointerCapture(e.pointerId)}catch(_){}});
  scene.addEventListener("pointermove",e=>{if(!drag)return;ry+=(e.clientX-drag.x)*.6;rx=Math.max(-85,Math.min(85,rx-(e.clientY-drag.y)*.6));drag={x:e.clientX,y:e.clientY};paint()});
  const end=()=>{drag=null};scene.addEventListener("pointerup",end);scene.addEventListener("pointercancel",end);
  const key=e=>{
    if(!box.isConnected){document.removeEventListener("keydown",key);return}
    if(/INPUT|TEXTAREA|SELECT/.test((e.target||{}).tagName||"")||e.ctrlKey||e.metaKey||e.altKey)return;
    const f=e.key.toUpperCase();if(!faces.includes(f)||e.key.length!==1)return;
    e.preventDefault();userMove(e.shiftKey?f+"'":f);
  };
  document.addEventListener("keydown",key);
  if(window.ResizeObserver)new ResizeObserver(fit).observe(scene);
  fit();hintBtn();
  window.__cube={n,cube,stack,sess,make,apply,solved,get U(){return U},paint,userMove,scramble,undo,solveForMe,reset,win};
}

/* ---------- the tile in the Game Room ---------- */
function decoratePlay(){
  const v=$("#view");if(!v||!A()||!A().D)return;
  const h=$$("h2",v).find(x=>/Game Room/.test(x.textContent));if(!h)return;
  let tiles=h.nextElementSibling;while(tiles&&!(tiles.classList&&tiles.classList.contains("tiles")))tiles=tiles.nextElementSibling;
  if(!tiles||tiles.querySelector('[data-s="cube"]'))return;
  let all=false;try{all=!!A().S().settings.showAllGames}catch(e){}
  if(band()==="s"&&!all)return;
  const b=document.createElement("button");b.className="tile";b.dataset.s="cube";b.innerHTML="<span>🧊</span>Puzzle Cube<small>Logic &amp; planning</small>";b.onclick=()=>{size=null;open()};tiles.appendChild(b);
}
function start(){
  const v=$("#view");if(!v)return;
  new MutationObserver(decoratePlay).observe(v,{childList:true});
  decoratePlay();
}
window.GTCube={open,make,apply,solved};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
