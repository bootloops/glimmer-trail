/* Glimmer Trail: Code Trail. A block-coding puzzle for Explorers (ages 9-11).
   Snap blocks together to guide your buddy around the grid and light every lantern. Ten levels teach sequences, loops,
   nested loops, "if" decisions and debugging. Stars reward fewer blocks, never speed. No typing, nothing leaves the device.
   Loaded after playlab.js. Uses window.GT_API; sounds come from window.GTAudio when present. */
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
const DIRS=[[0,-1],[1,0],[0,1],[-1,0]];
const KIDS=["body","then","else"];

/* start = [x, y, direction] where direction 0=up 1=right 2=down 3=left. sol/preset use: "F" "L" "R", ["rep",n,[...]], ["if","wall",[then],[else]] */
const LEVELS=[
 {t:"First steps",N:5,start:[0,2,1],lan:[[3,2]],rocks:[],tools:["F"],max:5,goal:"Guide your buddy to the lantern. Tap Move to add a step.",hint:"Tap Move three times, then press Run.",sol:["F","F","F"]},
 {t:"Turn the corner",N:5,start:[0,0,1],lan:[[3,0],[3,3]],rocks:[],tools:["F","L","R"],max:9,goal:"Light both lanterns. Turn blocks change which way you face.",hint:"Walk right, turn right to face down, then walk again.",sol:["F","F","F","R","F","F","F"]},
 {t:"Say it once",N:7,start:[0,3,1],lan:[[6,3]],rocks:[],tools:["F","rep"],max:3,goal:"That is a long walk! A Repeat block does its steps again and again.",hint:"Put one Move inside a Repeat, then set how many times.",sol:[["rep",6,["F"]]]},
 {t:"Stairs",N:6,start:[0,0,1],lan:[[1,1],[2,2],[3,3]],rocks:[],tools:["F","L","R","rep"],max:6,goal:"Climb down the stairs and light each lantern.",hint:"Find the little pattern that happens over and over: forward, turn right, forward, turn left.",sol:[["rep",3,["F","R","F","L"]]]},
 {t:"Around the square",N:7,start:[1,1,1],lan:[[4,1],[4,4],[1,4]],rocks:[[2,2],[3,2],[2,3],[3,3]],tools:["F","L","R","rep"],max:6,goal:"A Repeat can hold another Repeat. Walk around the rocks!",hint:"Three steps, then turn. Do that three times.",sol:[["rep",3,[["rep",3,["F"]],"R"]]]},
 {t:"Rocks in the way",N:6,start:[0,1,1],lan:[[5,1]],rocks:[[3,1],[3,2]],tools:["F","L","R","rep"],max:11,goal:"Rocks block the path. Go around them.",hint:"Go over the top of the rocks, then come back down.",sol:[["rep",2,["F"]],"L","F","R",["rep",3,["F"]],"R","F"]},
 {t:"If there is a wall",N:5,start:[0,0,1],lan:[[4,0],[4,4],[0,4]],rocks:[],tools:["F","R","rep","if"],max:5,goal:"Use an If block so your buddy decides for itself: if a wall is ahead, do one thing, otherwise do another.",hint:"Repeat many times: if wall ahead, turn right, otherwise move forward.",sol:[["rep",14,[["if","wall",["R"],["F"]]]]]},
 {t:"Mow the lawn",N:5,start:[0,0,1],lan:[[4,0],[0,1],[4,2],[0,3]],rocks:[],tools:["F","L","R","rep"],max:14,goal:"Zig-zag across the lawn and light the lanterns at the ends of the rows.",hint:"Two rows are the same pattern. Repeat the whole pattern twice!",sol:[["rep",2,[["rep",4,["F"]],"R","F","R",["rep",4,["F"]],"L","F","L"]]]},
 {t:"Bug hunt: stairs",bug:true,N:6,start:[0,3,1],lan:[[1,2],[2,1],[3,0]],rocks:[],tools:["F","L","R","rep"],max:8,goal:"This program has a bug. Run it, watch what happens, then fix it!",hint:"Your buddy climbs up but never turns back to the right. Which block is missing?",preset:[["rep",3,["F","L","F"]]],sol:[["rep",3,["F","L","F","R"]]]},
 {t:"Bug hunt: too short",bug:true,N:8,start:[0,4,1],lan:[[7,4]],rocks:[],tools:["F","rep"],max:4,goal:"Another bug! Something is not quite right. Can you find it?",hint:"Count the squares to the lantern. How many steps does the repeat need?",preset:[["rep",5,["F"]]],sol:[["rep",7,["F"]]]},
 {t:"Big square",N:6,start:[0,0,1],lan:[[5,0],[5,5],[0,5]],rocks:[],tools:["F","L","R","rep"],max:5,goal:"Walk around the edge of the big square and light all three lanterns.",hint:"Five steps, then turn right. Do that three times.",sol:[["rep",3,[["rep",5,["F"]],"R"]]]},
 {t:"Stairs going up",N:7,start:[0,6,1],lan:[[1,5],[2,4],[3,3],[4,2],[5,1]],rocks:[],tools:["F","L","R","rep"],max:6,goal:"These stairs go up! Light every lantern on the way.",hint:"Forward, turn left, forward, turn right. Which part repeats?",sol:[["rep",5,["F","L","F","R"]]]},
 {t:"Until the wall",N:6,start:[0,0,1],lan:[[5,0]],rocks:[],tools:["F","until"],max:3,goal:"A new block! Repeat until wall keeps going until your buddy meets a wall or a rock.",hint:"Put a Move inside the Repeat until wall block. No counting needed!",sol:[["until",["F"]]]},
 {t:"Corner to corner",N:5,start:[0,0,1],lan:[[4,0],[4,4],[0,4]],rocks:[],tools:["F","L","R","rep","until"],max:4,goal:"Go to each corner. Use Repeat until wall, and turn at every wall.",hint:"Walk until the wall, turn right. Do that three times.",sol:[["rep",3,[["until",["F"]],"R"]]]},
 {t:"Around the wall",N:6,start:[0,0,1],lan:[[5,0]],rocks:[[2,0],[2,1],[2,2],[2,3]],tools:["F","L","R","rep"],max:12,goal:"A wall of rocks is in the way. Go down, across and back up!",hint:"Down four, right five, up four. Turn between each part.",sol:["R",["rep",4,["F"]],"L",["rep",5,["F"]],"L",["rep",4,["F"]]]},
 {t:"Bug hunt: forgot to turn",bug:true,N:5,start:[0,0,1],lan:[[4,0],[4,4]],rocks:[],tools:["F","L","R","rep","until"],max:5,goal:"This program has a bug. Run it and watch closely!",hint:"After the first walk your buddy is at the wall. Which block turns it?",preset:[["until",["F"]],["until",["F"]]],sol:[["until",["F"]],"R",["until",["F"]]]},
 {t:"Dotted lines",N:7,start:[0,0,1],lan:[[2,0],[4,0],[6,0],[6,2],[4,2],[2,2]],rocks:[],tools:["F","L","R","rep"],max:9,goal:"Light every second square. Two rows, same pattern!",hint:"Two steps, three times. Then turn, two down, turn, and do the row again.",sol:[["rep",2,[["rep",3,["F","F"]],"R","F","F","R"]]]},
 {t:"Rock hopper",N:6,start:[0,3,1],lan:[[5,3]],rocks:[[2,3],[4,3]],tools:["F","L","R","rep","if"],max:13,goal:"Two rocks block the way. Use If to hop over each one!",hint:"Repeat: if a rock is ahead, hop over it (up, over two, down). Otherwise, move forward.",sol:[["rep",3,[["if","wall",["L","F","R","F","F","R","F","L"],["F"]]]]]},
 {t:"Bug hunt: spiral",bug:true,N:5,start:[0,0,1],lan:[[4,0],[4,4],[0,4],[0,2]],rocks:[[0,1]],tools:["F","L","R","rep","until"],max:6,goal:"A spiral with a bug! Run it and see where your buddy gets stuck.",hint:"The loop never turns. Add the block that turns your buddy at each wall.",preset:[["rep",4,[["until",["F"]]]]],sol:[["rep",4,[["until",["F"]],"R"]]]},
 {t:"Spiral in",N:5,start:[0,0,1],lan:[[4,0],[4,4],[0,4],[0,2]],rocks:[[0,1]],tools:["F","L","R","rep","until"],max:5,goal:"The big finish! Spiral around the edge and in to the last lantern.",hint:"Walk until you meet something, turn right. Do that four times.",sol:[["rep",4,[["until",["F"]],"R"]]]}
];
const count=l=>l.reduce((s,b)=>s+1+KIDS.reduce((t,k)=>t+(b[k]?count(b[k]):0),0),0);
let uid=1;
function mk(t){const b={id:uid++,t};if(t==="rep"){b.n=2;b.body=[]}if(t==="until"){b.body=[]}if(t==="if"){b.cond="wall";b.then=[];b.else=[]}return b}
function fromDSL(arr){return arr.map(x=>{
  if(typeof x==="string")return mk(x);
  if(x[0]==="rep"){const b=mk("rep");b.n=x[1];b.body=fromDSL(x[2]);return b}
  if(x[0]==="until"){const b=mk("until");b.body=fromDSL(x[1]);return b}
const b=mk("if");b.then=fromDSL(x[2]);b.else=fromDSL(x[3]);return b})}
function find(list,id){for(const b of list){if(b.id===id)return b;for(const k of KIDS){if(b[k]){const r=find(b[k],id);if(r)return r}}}return null}
function removeBlock(list,id){const i=list.findIndex(b=>b.id===id);if(i>=0){list.splice(i,1);return true}for(const b of list)for(const k of KIDS)if(b[k]&&removeBlock(b[k],id))return true;return false}

/* run the program on the level and record what happens, step by step */
function simulate(L,prog){
  const N=L.N,rocks=new Set(L.rocks.map(r=>r.join())),lan=new Set(L.lan.map(r=>r.join()));
  let [x,y,d]=L.start;const ev=[];let steps=0,fail=null;
  const blocked=(a,b)=>a<0||b<0||a>=N||b>=N||rocks.has(a+","+b);
  const won=()=>lan.size===0;
  function run(list){
    for(const b of list){
      if(fail||won())return;
      if(b.t==="F"||b.t==="L"||b.t==="R"){
        if(++steps>400){fail="steps";return}
        if(b.t==="L")d=(d+3)%4;else if(b.t==="R")d=(d+1)%4;
        else{const nx=x+DIRS[d][0],ny=y+DIRS[d][1];if(blocked(nx,ny)){ev.push({id:b.id,x,y,d,bump:true});fail="bump";return}x=nx;y=ny}
        const got=lan.delete(x+","+y)?[x,y]:null;
        ev.push({id:b.id,x,y,d,got});
      }else if(b.t==="rep"){
        for(let i=0;i<b.n&&!fail&&!won();i++){ev.push({id:b.id,x,y,d,mark:true});run(b.body)}
      }else if(b.t==="if"){
        const c=blocked(x+DIRS[d][0],y+DIRS[d][1]);ev.push({id:b.id,x,y,d,mark:true});run(c?b.then:b.else);
      }else if(b.t==="until"){
        let g=0;
        while(!fail&&!won()&&!blocked(x+DIRS[d][0],y+DIRS[d][1])){if(++g>80){fail="steps";return}ev.push({id:b.id,x,y,d,mark:true});run(b.body)}
      }
    }
  }
  run(prog);
  return {ev,win:won(),fail:won()?null:fail,steps};
}

/* ---------- Play tab tile ---------- */
function decorate(){
  const v=$("#view");if(!v||!A()||!A().D)return;
  const tiles=v.querySelector(".tiles");
  if(!tiles||!tiles.querySelector('[data-s="calm"]')||tiles.querySelector('[data-s="code"]'))return;
  if(band()!=="e"&&!showAll())return;
  const b=document.createElement("button");b.className="tile";b.dataset.s="code";b.innerHTML="<span>🤖</span>Code Trail";b.onclick=()=>codeView();
  const snake=tiles.querySelector('[data-s="lab"]');snake?snake.after(b):tiles.appendChild(b);
}

/* ---------- the game ---------- */
function codeView(startLevel){
  const v=$("#view"),d=D();d.code=d.code||{stars:{}};d.code.stars=d.code.stars||{};
  const av=(A().prof()||{}).avatar||"🤖";
  let li=startLevel!=null?startLevel:Math.max(0,LEVELS.findIndex((_,i)=>!d.code.stars[i]));if(li<0)li=LEVELS.length-1;
  let prog=[],active="root",running=0,token=0;
  document.body.classList.add("no-top");
  const unlocked=i=>i===0||!!d.code.stars[i-1];
  const L=()=>li<0?lab():LEVELS[li];
  const cont=key=>{if(key==="root")return prog;const [id,part]=key.split(":"),b=find(prog,+id);return b&&b[part]};
  const setup=()=>{
    uid=1;token++;running=0;
    const fo=document.getElementById("ct-finale");if(fo)fo.remove();
    prog=li<0?fromDSL((labData().prog)||[]):L().preset?fromDSL(L().preset):[];active="root";
    draw();msg((L().bug?"🐞 ":"🎯 ")+esc(L().goal));
  };
  function blockHTML(b){
    const cur=k=>active===b.id+":"+k;
    const box=(k,label)=>`<div class="ct-c ${cur(k)?"act":""}" data-c="${b.id}:${k}">${label?`<small class="ct-lab">${label}</small>`:""}${listHTML(b[k])}<button class="ct-add" type="button" data-c="${b.id}:${k}" aria-label="Add a block here">＋</button></div>`;
    const x=`<button class="ct-x" type="button" data-x="${b.id}" aria-label="Remove this block">✖</button>`;
    if(b.t==="rep")return `<div class="ct-b ct-rep" data-id="${b.id}"><div class="ct-h">🔁 <button type="button" class="ct-n" data-dec="${b.id}" aria-label="Fewer times">−</button><b>${b.n}</b><button type="button" class="ct-n" data-inc="${b.id}" aria-label="More times">＋</button><span>times</span>${x}</div>${box("body")}</div>`;
    if(b.t==="if")return `<div class="ct-b ct-if" data-id="${b.id}"><div class="ct-h">❓ If a wall is ahead${x}</div>${box("then","then")}${box("else","otherwise")}</div>`;
    if(b.t==="until")return `<div class="ct-b ct-rep ct-until" data-id="${b.id}"><div class="ct-h">⏩ Repeat until a wall${x}</div>${box("body")}</div>`;
    const lab={F:["⬆️","Move","Move forward"],L:["↶","Left","Turn left"],R:["↷","Right","Turn right"]}[b.t];
    return `<button type="button" class="ct-b ct-${b.t}" data-id="${b.id}" data-x="${b.id}" aria-label="${lab[2]}. Tap to remove."><span class="ct-ico">${lab[0]}</span><small>${lab[1]}</small></button>`;
  }
  const listHTML=list=>list.map(blockHTML).join("");

  /* ---------- Code Lab (free play) and the unlock prize ---------- */
  const labData=()=>{const c=d.code;c.labd=c.labd||{N:6,start:[0,0,1],lan:[],rocks:[],prog:[]};return c.labd};
  const lab=()=>{const z=labData();return {t:"Code Lab",N:z.N,start:z.start,lan:z.lan,rocks:z.rocks,tools:["F","L","R","rep","if","until"],max:40,goal:"Free play! Build a board with the buttons above the board, then write a program to light every lantern.",hint:"Pick a tool, then tap squares to place things. Then add blocks and press Run. Try 🎲 Surprise me!",sol:[]}};
  let labTool="lantern";
  const labTab=()=>d.code.lab?`<button type="button" class="ct-lv ct-labtab ${li<0?"on":""}" data-lab="1" aria-label="Code Lab, free play">🧪</button>`:`<button type="button" class="ct-lv ct-labtab" disabled aria-label="Code Lab. Finish level 10 to unlock">🔒</button>`;
  const titleHTML=(lv,star)=>li<0?`<b>🧪 Code Lab</b> <span class="muted">free play</span>`:`<b>Level ${li+1}: ${esc(lv.t)}</b> ${d.code.stars[li]?`<span class="muted">${star(d.code.stars[li])}</span>`:""}`;
  function labToolsHTML(){
    if(li>=0)return "";
    const z=labData(),T=[["lantern","🏮 Lantern"],["rock","🪨 Rock"],["start","🤖 Start here"],["erase","🧹 Erase"]];
    return `<div class="ct-labtools" id="ct-labtools"><div class="row" role="group" aria-label="Board tools">${T.map(([k,l])=>`<button type="button" class="chip ct-lt ${labTool===k?"on":""}" data-lt="${k}">${l}</button>`).join("")}<button type="button" class="chip" data-lact="turn" aria-label="Turn your buddy">↻ Turn</button></div><div class="row" role="group" aria-label="Board size">${[5,6,7,8].map(n=>`<button type="button" class="chip ct-lt ${z.N===n?"on":""}" data-lsize="${n}" aria-label="Board ${n} by ${n}">${n}×${n}</button>`).join("")}<button type="button" class="chip" data-lact="surprise">🎲 Surprise me</button><button type="button" class="chip" data-lact="wipe">🗑️ Clear board</button></div></div>`;
  }
  function toDSL(list){return list.map(b=>b.t==="rep"?["rep",b.n,toDSL(b.body)]:b.t==="until"?["until",toDSL(b.body)]:b.t==="if"?["if","wall",toDSL(b.then),toDSL(b.else)]:b.t)}
  function saveLab(){try{labData().prog=toDSL(prog);save()}catch(e){}}
  function labReset(){token++;running=0;prog=[];active="root";labData().prog=[];save();redraw()}
  function surprise(){
    const z=labData(),N=5+Math.floor(Math.random()*3),all=[];
    for(let y=0;y<N;y++)for(let x=0;x<N;x++)all.push([x,y]);
    all.sort(()=>Math.random()-.5);
    const start=all.pop(),rocks=all.splice(0,Math.floor(N*.8)),free=new Set(all.concat([start]).map(r=>r.join()));
    const seen=new Set([start.join()]),q=[start];
    while(q.length){const [x,y]=q.shift();for(const [dx,dy] of DIRS){const k=(x+dx)+","+(y+dy);if(free.has(k)&&!seen.has(k)){seen.add(k);q.push([x+dx,y+dy])}}}
    const reach=all.filter(r=>seen.has(r.join())&&r.join()!==start.join());
    if(reach.length<3)return surprise();
    z.N=N;z.start=[start[0],start[1],1];z.rocks=rocks;z.lan=reach.slice(0,3);
    labReset();msg("🎲 A new board! Write a program to light every lantern.");
  }
  function bindLab(){
    if(li>=0)return;
    const z=labData(),bd=$("#ct-board");if(!bd)return;
    $$("[data-lt]").forEach(b=>b.onclick=()=>{labTool=b.dataset.lt;$$("[data-lt]").forEach(x=>x.classList.toggle("on",x.dataset.lt===labTool))});
    $$("[data-lsize]").forEach(b=>b.onclick=()=>{
      if(running)return;const n=+b.dataset.lsize;z.N=n;
      z.lan=z.lan.filter(r=>r[0]<n&&r[1]<n);z.rocks=z.rocks.filter(r=>r[0]<n&&r[1]<n);
      if(z.start[0]>=n||z.start[1]>=n)z.start=[0,0,z.start[2]];
      saveLab();redraw();
    });
    $$("[data-lact]").forEach(b=>b.onclick=()=>{
      if(running)return;const a=b.dataset.lact;
      if(a==="turn"){z.start[2]=(z.start[2]+1)%4;saveLab();resetBoard();return}
      if(a==="wipe"){z.lan=[];z.rocks=[];labReset();msg("Board cleared. Place some lanterns! 🏮");return}
      if(a==="surprise")surprise();
    });
    bd.classList.add("edit");
    bd.onclick=e=>{
      if(running)return;
      const c=e.target.closest(".ct-cell");if(!c)return;
      const x=+c.dataset.x,y=+c.dataset.y,same=r=>r[0]===x&&r[1]===y,isStart=z.start[0]===x&&z.start[1]===y;
      const hasL=z.lan.some(same),hasR=z.rocks.some(same);
      if(labTool==="erase"){z.lan=z.lan.filter(r=>!same(r));z.rocks=z.rocks.filter(r=>!same(r))}
      else if(labTool==="start"){if(hasR||hasL){msg("Pick an empty square for your buddy.");return}z.start=[x,y,z.start[2]]}
      else if(labTool==="lantern"){if(isStart||hasR){msg("Pick an empty square for a lantern.");return}z.lan=hasL?z.lan.filter(r=>!same(r)):z.lan.concat([[x,y]])}
      else if(labTool==="rock"){if(isStart||hasL){msg("Pick an empty square for a rock.");return}z.rocks=hasR?z.rocks.filter(r=>!same(r)):z.rocks.concat([[x,y]])}
      sfx("play","pad",330,null,.1,.03);saveLab();paintBoard();const l=$("#ct-left");if(l)l.textContent=z.lan.length;
    };
  }
  function labFinish(res){
    $("#ct-run").disabled=false;
    if(res.win){
      sfx("cue","done");try{A().confetti()}catch(e){}
      msg(`<span>🎉 <b>All lanterns lit!</b> ${count(prog)} block${count(prog)===1?"":"s"}. Try fewer blocks, or 🎲 Surprise me!</span>`,"ok");
    }else if(res.fail==="bump")msg("Oops, bumped into something! Check the glowing block. 🐞");
    else if(res.fail==="steps")msg("That program never stopped! Check your Repeat numbers. 🔁");
    else msg(`Not yet: ${$("#ct-left")?$("#ct-left").textContent:"some"} lantern${lab().lan.length===1?"":"s"} still dark. Change a block and try again. 💭`);
  }
  function checkUnlock(){
    if(d.code.lab||document.getElementById("ct-finale"))return;
    if(!LEVELS.slice(0,10).every((_,i)=>d.code.stars[i]))return;
    d.code.lab=1;d.stars=(d.stars||0)+5;
    let cap=false;try{const p=window.GTPet&&window.GTPet.P&&window.GTPet.P();if(p&&p.owned&&!p.owned.w_grad){p.owned.w_grad=1;cap=true}}catch(e){}
    save();try{A().chrome()}catch(e){}document.body.classList.add("no-top");
    if(window.GTLog)window.GTLog.add("code_lab","unlocked");
    const o=document.createElement("div");o.className="overlay";o.id="ct-finale";o.setAttribute("role","dialog");o.setAttribute("aria-label","Code Lab unlocked");
    o.innerHTML=`<div class="modal"><div class="em">🧪</div><h2>Code Lab unlocked!</h2><p>You finished the first 10 puzzles. Now you can play with code any way you like in the Code Lab, and there are 10 new levels too!</p><p><b>+5 ⭐ prize</b>${cap?"<br>🎓 A Graduation Cap is waiting in your pet's Closet!":""}</p><button class="big" id="ct-u-lab" type="button">🧪 Open the Code Lab</button><button class="ghost" id="ct-u-next" type="button" style="width:100%;margin-top:10px">Go to level 11 →</button><button class="ghost" id="ct-u-close" type="button" style="width:100%;margin-top:10px">Stay here</button></div>`;
    document.body.appendChild(o);
    const close=()=>{const e=document.getElementById("ct-finale");if(e)e.remove()};
    $("#ct-u-lab").onclick=()=>{close();li=-1;setup()};
    $("#ct-u-next").onclick=()=>{close();li=10;setup()};
    $("#ct-u-close").onclick=()=>{close();redraw()};
    try{A().confetti()}catch(e){}
    sfx("cue","done");$("#ct-u-lab").focus({preventScroll:true});
  }
function draw(){
    const lv=L(),N=lv.N,used=count(prog);
    const star=n=>"⭐".repeat(n)+"☆".repeat(3-n);
    v.innerHTML=`<div class="ct-game" id="ct-game"><div class="ct-head"><div class="qbar"><button class="qbtn" id="pb" aria-label="Back">←</button><h2 style="margin:0;flex:1">Code Trail 🤖</h2></div>
    <div class="ct-levels" role="tablist">${LEVELS.map((_,i)=>`<button type="button" class="ct-lv ${i===li?"on":""} ${d.code.stars[i]?"done":""}" data-l="${i}" ${unlocked(i)?"":"disabled"} aria-label="Level ${i+1}${d.code.stars[i]?", "+d.code.stars[i]+" stars":""}">${i+1}</button>`).join("")}${labTab()}</div>
    <div class="ct-brk"></div><div class="ct-title">${titleHTML(lv,star)}</div><div class="ct-bar"><span class="pill" aria-label="Blocks used">🧱 <b id="ct-used">${used}</b>/${lv.max}</span><span class="pill" aria-label="Lanterns left">🏮 <b id="ct-left">${lv.lan.length}</b></span></div>
    
    ${labToolsHTML()}</div><div class="ct-boardwrap"><div class="ct-board" id="ct-board" style="--n:${N}" aria-label="Game board"></div>
    
    <div id="ct-msg" aria-live="polite"></div></div><div class="ct-prog card" id="ct-prog"><b>Your program</b> <span class="muted ct-sub">${prog.length?"tap to remove, drag to move":"tap or drag a block to add it"}</span><div class="ct-c ${active==="root"?"act":""}" data-c="root">${listHTML(prog)}${active==="root"?"":'<button class="ct-add" type="button" data-c="root" aria-label="Add a block here">＋</button>'}</div></div>
    <div class="ct-ctl"><div class="ct-pal" id="ct-pal">${lv.tools.map(t=>({F:["F","⬆️","Move"],L:["L","↶","Left"],R:["R","↷","Right"],rep:["rep","🔁","Repeat"],if:["if","❓","If wall"],until:["until","⏩","Until wall"]}[t])).map(([k,e,l])=>`<button type="button" class="ct-p" data-add="${k}"><span>${e}</span>${l}</button>`).join("")}</div>
    <div class="row" style="justify-content:center"><button class="big teal ct-run" id="ct-run" type="button">▶ Run</button><button class="ghost" id="ct-reset" type="button">↺ Reset</button><button class="ghost" id="ct-clear" type="button">🧹 Clear</button><button class="ghost" id="ct-hint" type="button">💡 Hint</button></div>
    </div></div>`;
    fit();paintBoard();bind();
  }
  function fit(){
    const g=$("#ct-game"),b=$("#ct-board");if(!g||!b)return;
    const vw=document.getElementById("view"),pb=parseFloat(getComputedStyle(vw).paddingBottom)||0;
    const top=g.getBoundingClientRect().top+window.scrollY;
    const wide=getComputedStyle(g).display==="grid",head=$(".ct-head",g).offsetHeight;
    let size,H;
    if(wide){
      H=Math.max(Math.floor(window.innerHeight-top-pb),head+380);
      size=Math.floor(Math.max(240,Math.min(H-head-14,Math.floor(g.clientWidth*.52),640)));
      g.style.setProperty("--ct-bs",size+"px");
    }else{
      const wrap=$(".ct-boardwrap",g),extra=wrap.offsetHeight-b.offsetHeight;
      const fixed=head+extra+$(".ct-ctl",g).offsetHeight+24;
      H=Math.max(Math.floor(window.innerHeight-top-pb),fixed+150+150);
      size=Math.floor(Math.max(150,Math.min(g.clientWidth,440,H-fixed-150)));
      g.style.removeProperty("--ct-bs");
    }
    g.style.height=H+"px";
    b.style.width=b.style.height=size+"px";
    b.style.fontSize=Math.max(14,size/L().N*.5)+"px";
  }
  function paintBoard(){
    const lv=L(),N=lv.N,b=$("#ct-board");
    let h="";
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){
      const rock=lv.rocks.some(r=>r[0]===x&&r[1]===y),lan=lv.lan.some(r=>r[0]===x&&r[1]===y);
      h+=`<div class="ct-cell ${(x+y)%2?"alt":""}" data-x="${x}" data-y="${y}">${rock?"🪨":lan?'<span class="ct-lan">🏮</span>':""}</div>`;
    }
    h+=`<div class="ct-bot" id="ct-bot"><span class="ct-face">${av}</span><i class="ct-arr" id="ct-arr">▲</i></div>`;
    b.innerHTML=h;
    const fs=Math.max(14,(b.clientWidth||320)/N*.5);b.style.fontSize=fs+"px";
    placeBot(lv.start[0],lv.start[1],lv.start[2],true);
  }
  function placeBot(x,y,dir,instant){
    const b=$("#ct-board"),bot=$("#ct-bot");if(!bot)return;
    const N=L().N;bot.style.width=bot.style.height=100/N+"%";bot.style.left=x*100/N+"%";bot.style.top=y*100/N+"%";
    const arr=$("#ct-arr");if(arr){const prev=+(arr.dataset.a||dir*90);let a=dir*90;while(a-prev>180)a-=360;while(prev-a>180)a+=360;arr.dataset.a=a;arr.style.transform=`rotate(${a}deg)`}
    if(instant){bot.style.transition="none";void bot.offsetWidth;bot.style.transition=""}
  }
  let msgT=0,msgT2=0;
  function msg(html,cls){
    clearTimeout(msgT);clearTimeout(msgT2);
    const m=$("#ct-msg");if(!m)return;
    if(!html){m.innerHTML="";return}
    m.innerHTML=`<div class="nudge ct-toast ${cls||""}">${html}</div>`;
    if(cls!=="ok")msgT=setTimeout(()=>{const n=$("#ct-msg .ct-toast");if(!n)return;n.classList.add("bye");msgT2=setTimeout(()=>{const k=$("#ct-msg");if(k&&k.firstElementChild===n)k.innerHTML=""},1200)},20000);
  }
  function counters(){const u=$("#ct-used");if(u)u.textContent=count(prog);}
  function bind(){
    $("#pb").onclick=()=>A().go("play");
    $$(".ct-lv").forEach(b=>b.onclick=()=>{li=b.dataset.lab?-1:+b.dataset.l;setup()});
    $$("[data-add]").forEach(b=>b.onclick=()=>{
      if(running)return;
      if(count(prog)>=L().max){msg("That is all the blocks for this level. Try a Repeat! 🔁");return}
      const nb=mk(b.dataset.add),c=cont(active)||prog;c.push(nb);
      if(nb.t==="rep"||nb.t==="until")active=nb.id+":body";else if(nb.t==="if")active=nb.id+":then";
      msg("");sfx("play","harp",SOL[(count(prog)+1)%6],null,.2,.05);redraw();
    });
    $("#ct-prog").onclick=e=>{
      if(running)return;
      const x=e.target.closest("[data-x]");if(x){removeBlock(prog,+x.dataset.x);if(!cont(active))active="root";msg("");redraw();return}
      const inc=e.target.closest("[data-inc]");if(inc){const b=find(prog,+inc.dataset.inc);b.n=Math.min(24,b.n+1);redraw();return}
      const dec=e.target.closest("[data-dec]");if(dec){const b=find(prog,+dec.dataset.dec);b.n=Math.max(1,b.n-1);redraw();return}
      const add=e.target.closest("[data-c]");if(add){active=add.dataset.c;redraw()}
    };
    $("#ct-run").onclick=run;dnd();bindLab();
    $("#ct-reset").onclick=()=>{token++;running=0;resetBoard();msg("")};
    $("#ct-clear").onclick=()=>{if(running)return;prog=L().preset?fromDSL(L().preset):[];active="root";msg("");redraw()};
    $("#ct-hint").onclick=()=>msg("🎯 "+esc(L().goal)+"<br>💡 "+esc(L().hint));
  }
  /* drag and drop: palette -> program, reorder, into Repeat/If, drag onto the palette to delete. Taps still work. */
  function dnd(){
    v.onpointerdown=e=>{
      if(running||(e.button&&e.button>0))return;
      if(e.target.closest(".ct-n,.ct-x,.ct-lv,.ct-add"))return;
      const pal=e.target.closest("#ct-pal .ct-p"),blk=e.target.closest("#ct-prog .ct-b");
      const src=pal?{kind:"new",t:pal.dataset.add,el:pal}:blk?{kind:"move",id:+blk.dataset.id,el:blk}:null;
      if(src)track(e,src);
    };
  }
  function track(e0,src){
    const touch=e0.pointerType==="touch",pid=e0.pointerId,x0=e0.clientX,y0=e0.clientY,hold=touch&&src.kind==="move";
    let on=false,ghost=null,bar=null,tgt=null,timer=0,scroller=0,last=e0;
    const tm=ev=>{if(on)ev.preventDefault()};
    const stop=()=>{
      clearTimeout(timer);clearInterval(scroller);
      document.removeEventListener("pointermove",mv);document.removeEventListener("pointerup",up);
      document.removeEventListener("pointercancel",cancel);document.removeEventListener("touchmove",tm);
      if(ghost)ghost.remove();if(bar)bar.remove();ghost=bar=null;
      document.body.classList.remove("ct-dragging");src.el.classList.remove("ct-lift");
      const p=$("#ct-pal");if(p)p.classList.remove("del");
    };
    const begin=()=>{
      on=true;ghost=src.el.cloneNode(true);ghost.classList.add("ct-ghost");ghost.classList.remove("run","ct-lift");ghost.removeAttribute("id");
      ghost.style.width=Math.min(src.el.offsetWidth,300)+"px";document.body.appendChild(ghost);
      bar=document.createElement("div");bar.className="ct-ins";bar.hidden=true;document.body.appendChild(bar);
      src.el.classList.add("ct-lift");document.body.classList.add("ct-dragging");
      try{if(navigator.vibrate)navigator.vibrate(12)}catch(_){}
      scroller=setInterval(()=>{
        const pr=$("#ct-prog");if(!pr||!on)return;
        const r=pr.getBoundingClientRect(),y=last.clientY;let dy=0;
        if(y>=r.top&&y<r.top+34)dy=-10;else if(y<=r.bottom&&y>r.bottom-34)dy=10;
        if(dy&&pr.scrollHeight>pr.clientHeight){pr.scrollTop+=dy;tgt=hit(last.clientX,last.clientY,src);showBar(tgt)}
      },30);
    };
    const showBar=t=>{
      const pal=$("#ct-pal");if(pal)pal.classList.toggle("del",!!(t&&t.del));
      if(!t||t.del){bar.hidden=true;return}
      const c=t.c,kids=t.kids,idx=t.idx;let x,y,w=4,h;
      const full=r=>r.width>c.clientWidth*.7;
      if(kids.length){
        if(idx<kids.length){const r=kids[idx].getBoundingClientRect();if(full(r)){x=r.left;y=r.top-5;w=r.width;h=4}else{x=r.left-5;y=r.top;h=r.height}}
        else{const r=kids[kids.length-1].getBoundingClientRect();if(full(r)){x=r.left;y=r.bottom+1;w=r.width;h=4}else{x=r.right+2;y=r.top;h=r.height}}
      }else{const r=c.getBoundingClientRect();x=r.left+8;y=r.top+6;h=Math.max(30,r.height-12)}
      bar.hidden=false;bar.style.left=x+"px";bar.style.top=y+"px";bar.style.width=w+"px";bar.style.height=h+"px";
    };
    const update=ev=>{
      ghost.style.left=(ev.clientX-ghost.offsetWidth/2)+"px";ghost.style.top=(ev.clientY-ghost.offsetHeight/2)+"px";
      tgt=hit(ev.clientX,ev.clientY,src);showBar(tgt);
    };
    function mv(ev){
      if(ev.pointerId!==pid)return;last=ev;
      if(!on){
        const dist=Math.hypot(ev.clientX-x0,ev.clientY-y0);
        if(hold){if(dist>10)stop();return}
        if(dist<7)return;
        begin();
      }
      ev.preventDefault();update(ev);
    }
    function up(ev){
      if(ev.pointerId!==pid)return;
      const was=on,t=tgt;stop();
      if(was){swallowClick=true;setTimeout(()=>{swallowClick=false},60);drop(src,t)}
    }
    function cancel(ev){if(ev.pointerId===pid)stop()}
    document.addEventListener("pointermove",mv);document.addEventListener("pointerup",up);document.addEventListener("pointercancel",cancel);
    if(hold){document.addEventListener("touchmove",tm,{passive:false});timer=setTimeout(()=>{begin();update(last)},380)}
  }
  function hit(x,y,src){
    const els=document.elementsFromPoint(x,y);
    if(src.kind==="move"&&els.some(n=>n.id==="ct-pal"||(n.closest&&n.closest("#ct-pal"))))return {del:true};
    let c=null;
    for(const n of els){const k=n.closest&&n.closest("#ct-prog .ct-c[data-c]");if(k){c=k;break}}
    if(!c&&els.some(n=>n.id==="ct-prog"))c=$('#ct-prog > .ct-c[data-c="root"]');
    if(!c)return null;
    const key=c.dataset.c;
    if(src.kind==="move"&&key!=="root"){const mine=find(prog,src.id);if(mine&&find([mine],+key.split(":")[0]))return null}
    const kids=[...c.children].filter(n=>n.classList.contains("ct-b")&&!(src.kind==="move"&&+n.dataset.id===src.id));
    let idx=kids.length;
    for(let i=0;i<kids.length;i++){const r=kids[i].getBoundingClientRect();if(y<r.top||(y<=r.bottom&&x<r.left+r.width/2)){idx=i;break}}
    return {key,idx,c,kids};
  }
  function drop(src,t){
    if(!t||running)return;
    if(t.del){removeBlock(prog,src.id);if(!cont(active))active="root";msg("");sfx("play","pad",330,null,.15,.04);redraw();return}
    const list=cont(t.key);if(!list)return;
    let blk;
    if(src.kind==="new"){
      if(count(prog)>=L().max){msg("That is all the blocks for this level. Try a Repeat! 🔁");return}
      blk=mk(src.t);
    }else{blk=find(prog,src.id);if(!blk)return;removeBlock(prog,src.id)}
    list.splice(Math.min(t.idx,list.length),0,blk);
    if(src.kind==="new")active=(blk.t==="rep"||blk.t==="until")?blk.id+":body":blk.t==="if"?blk.id+":then":t.key;
    if(!cont(active))active="root";
    msg("");sfx("play","harp",SOL[(count(prog)+1)%6],null,.2,.05);redraw();
  }
  function redraw(){const keepMsg=$("#ct-msg")?$("#ct-msg").innerHTML:"";draw();const m=$("#ct-msg");if(m)m.innerHTML=keepMsg}
  function resetBoard(){
    $$(".ct-b.run").forEach(x=>x.classList.remove("run"));
    const lv=L();$$(".ct-cell").forEach(c=>{const x=+c.dataset.x,y=+c.dataset.y;if(lv.lan.some(r=>r[0]===x&&r[1]===y)&&!c.querySelector(".ct-lan"))c.innerHTML='<span class="ct-lan">🏮</span>'});
    placeBot(lv.start[0],lv.start[1],lv.start[2],true);const l=$("#ct-left");if(l)l.textContent=lv.lan.length;
    const r=$("#ct-run");if(r)r.disabled=false;
  }
  function run(){
    if(running)return;
    if(!prog.length){msg("Add some blocks first. Tap one below! 👇");return}
    if(li<0&&!lab().lan.length){msg("Put a lantern on the board first. Tap 🏮 Lantern, then tap a square. 🏮");return}
    if(li<0)saveLab();
    resetBoard();
    const lv=L(),res=simulate(lv,prog),tok=++token;running=1;$("#ct-run").disabled=true;
    const fast=reduced();let i=0,left=lv.lan.length;
    const step=()=>{
      if(tok!==token||!$("#ct-board"))return;
      if(i>=res.ev.length){running=0;finish(res);return}
      const e=res.ev[i++];
      $$(".ct-b.run").forEach(x=>x.classList.remove("run"));const el=$(`.ct-b[data-id="${e.id}"]`);if(el){el.classList.add("run");try{el.scrollIntoView({block:"nearest"})}catch(x){}}
      if(!e.mark){
        placeBot(e.x,e.y,e.d);
        if(e.bump){const bot=$("#ct-bot");bot.classList.add("bump");setTimeout(()=>bot.classList.remove("bump"),400);sfx("play","pad",220,null,.3,.05)}
        else sfx("play","harp",SOL[i%6],null,.15,.04);
        if(e.got){left--;const c=$(`.ct-cell[data-x="${e.got[0]}"][data-y="${e.got[1]}"] .ct-lan`);if(c){c.classList.add("lit");setTimeout(()=>{if(c.isConnected)c.remove()},600)}const l=$("#ct-left");if(l)l.textContent=left;sfx("play","bell",SOL[(5-left)%6]*2,null,.3,.06)}
      }
      setTimeout(step,e.mark?(fast?0:140):(fast?60:380));
    };
    step();
  }
  /* finish line: shown when the last level is solved */
  function finale(){
    if(!$("#ct-board")||document.getElementById("ct-finale"))return;
    const total=LEVELS.reduce((s,_,i)=>s+(d.code.stars[i]||0),0),max=LEVELS.length*3;
    let bonus=0;
    if(!d.code.finale){d.code.finale=1;bonus=3;d.stars+=bonus;save();try{A().chrome()}catch(e){}document.body.classList.add("no-top");if(window.GTLog)window.GTLog.add("code_complete",total+" stars")}
    const o=document.createElement("div");o.className="overlay";o.id="ct-finale";o.setAttribute("role","dialog");o.setAttribute("aria-label","Code Trail complete");
    o.innerHTML=`<div class="modal"><div class="em">🏆</div><h2>Code Trail complete!</h2><p>You solved all ${LEVELS.length} puzzles. You used sequences, loops, if decisions and debugging!</p><p><b>${total} of ${max} stars</b>${total<max?". Replay a level to collect the rest!":". A perfect trail!"}${bonus?` <b>+${bonus} ⭐ bonus</b>`:""}</p><button class="big" id="ct-f-back" type="button">Back to Play 🎈</button><button class="ghost" id="ct-f-again" type="button" style="width:100%;margin-top:10px">Play again from level 1</button><button class="ghost" id="ct-f-close" type="button" style="width:100%;margin-top:10px">Stay on this level</button></div>`;
    document.body.appendChild(o);
    const close=()=>{const e=document.getElementById("ct-finale");if(e)e.remove()};
    $("#ct-f-back").onclick=()=>{close();A().go("play")};
    $("#ct-f-again").onclick=()=>{close();li=0;setup()};
    $("#ct-f-close").onclick=close;
    try{A().confetti()}catch(e){}
    sfx("cue","done");
    $("#ct-f-back").focus({preventScroll:true});
  }
  function finish(res){
    if(li<0){labFinish(res);return}
    const lv=L(),blocks=count(prog),par=count(fromDSL(lv.sol));
    $("#ct-run").disabled=false;
    if(res.win){
      const stars=blocks<=par?3:blocks<=par+2?2:1,old=d.code.stars[li]||0;
      d.code.stars[li]=Math.max(old,stars);
      let bonus=0;if(!old)bonus+=1;if(stars===3&&old<3)bonus+=1;
      if(bonus){d.stars+=bonus;try{A().chrome()}catch(e){}document.body.classList.add("no-top");requestAnimationFrame(fit)}
      save();if(window.GTLog)window.GTLog.add("code_level",(li+1)+" "+stars+"stars");
      sfx("cue","done");
      const next=li<LEVELS.length-1;
      msg(`<span>🎉 <b>Lantern${lv.lan.length===1?"":"s"} lit!</b> ${"⭐".repeat(stars)} ${blocks} block${blocks===1?"":"s"}${stars<3?` (can you do ${par}?)`:" (as few as it gets!)"}${bonus?` <b>+${bonus} ⭐</b>`:""}</span>${next?'<button class="ghost ct-nextb" id="ct-next" type="button">Next →</button>':""}`,"ok");
      const n=$("#ct-next");if(n)n.onclick=()=>{li++;setup()};
      if(!next)setTimeout(finale,reduced()?0:900);else setTimeout(checkUnlock,reduced()?0:900);
      const lvb=$(`.ct-lv[data-l="${li}"]`);if(lvb)lvb.classList.add("done");const nb=$(`.ct-lv[data-l="${li+1}"]`);if(nb)nb.disabled=false;
    }else if(res.fail==="bump"){
      msg("Oops, bumped into something! Check the glowing block. 🐞");
    }else if(res.fail==="steps"){
      msg("That program never stopped! Check your Repeat numbers. 🔁");
    }else{
      msg(`Not yet: ${$("#ct-left")?$("#ct-left").textContent:"some"} lantern${lv.lan.length===1?"":"s"} still dark. Change a block and try again. 💭`);
    }
  }
  setup();
  setTimeout(checkUnlock,reduced()?0:700);
  window.addEventListener("resize",()=>{if($("#ct-game"))fit()});
  dbg.setLevel=n=>{li=n;setup()};dbg.prog=()=>prog;dbg.level=()=>li;
}
const dbg={};
let swallowClick=false;
document.addEventListener("click",e=>{if(swallowClick){swallowClick=false;e.stopPropagation();e.preventDefault()}},true);
function start(){
  const v=$("#view");if(!v)return;
  new MutationObserver(decorate).observe(v,{childList:true});decorate();
}
window.GTCode={LEVELS,simulate,fromDSL,count,open:codeView,_dbg:dbg};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
