/* Glimmer Trail: Game Room. Three skill games that grow with the child.
   Loaded before app.js; uses window.GT_API (set by app.js). No network, nothing stored except levels and stars. */
(function(){
"use strict";
const A=()=>window.GT_API;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));

function rec(id,title,perf){
  const a=A(),s=a.SK(id);s.plays++;
  if(perf>=.8){s.hi++;s.lo=0}else if(perf<.4){s.lo++;s.hi=0}else{s.hi=0;s.lo=0}
  let msg="";
  if(s.hi>=2&&s.lvl<5){s.lvl++;s.hi=0;msg="Level up! ⭐ "+title+" is now level "+s.lvl}
  else if(s.lo>=2&&s.lvl>1){s.lvl--;s.lo=0;msg="Glim made "+title+" a little easier"}
  a.save();if(msg)a.toast(msg);
}
function star(){const a=A(),d=a.D();d.stars=(d.stars||0)+1;a.save();a.chrome()}
function say(t){const a=A();if(a.readOn())a.speak(t)}

function intro(root,o){
  const a=A();
  root.innerHTML=`<div class="card center"><div style="font-size:4rem" aria-hidden="true">${o.emoji}</div><h2>${o.title}</h2><p>${o.text}</p><p class="muted">Level ${o.level}</p><button class="big" id="gm-start">Let's go!</button></div>`;
  a.$("#gm-start").onclick=o.start;
  say(o.text);
}
function finish(root,o){
  const a=A();
  rec(o.id,o.title,o.perf);star();a.confetti();
  if(window.GTLog)window.GTLog.add("game",o.id,{perf:Math.round(o.perf*100),lvl:a.SK(o.id).lvl});
  root.innerHTML=`<div class="card center"><div style="font-size:4rem" aria-hidden="true">${o.emoji}</div><h2>${o.line}</h2><p class="muted">+1 ⭐ for trying so hard!</p><button class="big" id="gm-again">Play again</button><button class="ghost" id="gm-back" style="margin-top:10px">Back to Play</button></div>`;
  a.$("#gm-again").onclick=o.again;a.$("#gm-back").onclick=()=>a.go("play");
  say(o.line);
}
const dotsHTML=(n,i)=>`<div class="gm-dots" aria-hidden="true">${Array.from({length:n},(_,k)=>`<i class="${k<i?"on":""} ${k===i?"now":""}"></i>`).join("")}</div>`;

/* ---------- Word Builder ---------- */
const WORDS={
 s:[["cat","🐱"],["dog","🐶"],["sun","☀️"],["bus","🚌"],["hat","🎩"],["pig","🐷"],["cup","🥤"],["bed","🛏️"],["fox","🦊"],["bee","🐝"],["map","🗺️"],["egg","🥚"],["ant","🐜"],["cow","🐮"],["key","🔑"],["net","🥅"]],
 p:[["frog","🐸"],["fish","🐟"],["star","⭐"],["moon","🌙"],["tree","🌳"],["bird","🐦"],["boat","⛵"],["cake","🎂"],["duck","🦆"],["bear","🐻"],["rain","🌧️"],["book","📖"],["lion","🦁"],["kite","🪁"],["drum","🥁"],["milk","🥛"]],
 e:[["apple","🍎"],["tiger","🐯"],["plant","🌱"],["cloud","☁️"],["horse","🐴"],["whale","🐋"],["pizza","🍕"],["robot","🤖"],["snake","🐍"],["flower","🌸"],["rabbit","🐰"],["turtle","🐢"],["rocket","🚀"],["planet","🪐"],["castle","🏰"],["guitar","🎸"]]
};
function wordBuilder(root,a){
  const ID="wordbuilder",TITLE="Word Builder";
  const L=a.SK(ID).lvl,band=a.band();
  const extraN=L>=5?2:L>=3?1:0,showPic=L<4;
  function play(){
    const pool=a.shuf(WORDS[band]||WORDS.p).slice(0,5);
    let idx=0,totalMist=0;
    function round(){
      if(idx>=pool.length){
        const perf=clamp(1-totalMist/(2*pool.length),0,1);
        return finish(root,{id:ID,title:TITLE,emoji:"🔤",line:"You built "+pool.length+" words!",perf,again:()=>wordBuilder(root,a)});
      }
      const [w,e]=pool[idx];let mist=0,pos=0;
      const extra=a.shuf("abcdefghijklmnopqrstuvwxyz".split("").filter(c=>!w.includes(c))).slice(0,extraN);
      const tiles=a.shuf(w.split("").concat(extra));
      root.innerHTML=dotsHTML(pool.length,idx)+`<div class="card center"><div class="gm-pic" aria-hidden="true">${showPic?e:"🎧"}</div><button class="ghost" id="gm-hear">🔊 Hear the word</button><div class="gm-slots" id="gm-slots" aria-label="Word slots">${w.split("").map(()=>'<span class="gm-slot"></span>').join("")}</div><div class="gm-tray" id="gm-tray">${tiles.map(c=>`<button class="gm-tile" data-c="${c}" aria-label="Letter ${c}">${c}</button>`).join("")}</div><p class="muted" id="gm-msg">Tap the letters in order.</p></div>`;
      const slots=a.$$(".gm-slot",root),msg=a.$("#gm-msg");
      a.$("#gm-hear").onclick=()=>a.speak(w);
      if(a.readOn()||!showPic)a.later(()=>a.speak(w),250);
      a.$$(".gm-tile",root).forEach(b=>b.onclick=()=>{
        if(b.disabled)return;
        if(b.dataset.c===w[pos]){
          slots[pos].textContent=b.dataset.c;slots[pos].classList.add("pop");
          b.disabled=true;b.classList.remove("hint");pos++;a.tone(440+pos*70,.4,.1);
          a.$$(".gm-tile",root).forEach(x=>x.classList.remove("hint"));
          if(pos===w.length){
            totalMist+=mist;msg.textContent="🎉 "+w+"!";a.speak(w);a.tone(784,.8,.1);idx++;a.later(round,1500);
          }
        }else{
          mist++;b.classList.add("shake");a.later(()=>b.classList.remove("shake"),400);
          msg.textContent="Almost! Try another letter.";
          if(mist>=2){const h=a.$$(".gm-tile",root).find(x=>!x.disabled&&x.dataset.c===w[pos]);if(h)h.classList.add("hint")}
        }
      });
    }
    round();
  }
  intro(root,{emoji:"🔤",title:TITLE,level:L,text:showPic?"Look at the picture, hear the word, then tap the letters in order to spell it.":"Listen to the word, then tap the letters in order to spell it. The picture is hiding!",start:play});
}

/* ---------- Freeze Fireflies ---------- */
function fireflies(root,a){
  const ID="fireflies",TITLE="Freeze Fireflies";
  const L=a.SK(ID).lvl,sb=a.band()==="s";
  const total=sb?10:14,dur=Math.round([2600,2300,2000,1700,1400][L-1]*(sb?1.3:1)),gap=[900,800,700,600,500][L-1],noGo=L===1?.25:.3;
  function play(){
    root.innerHTML=`<div class="card center gm-hud"><b id="gm-rule">Tap the glowing fireflies ✨. Let the sleepy butterflies 🦋 rest.</b></div><div class="gm-field" id="gm-field"></div>`;
    const field=a.$("#gm-field"),rule=a.$("#gm-rule");
    let n=0,hit=0,avoid=0,wrong=0,missed=0,flipped=false;
    function end(){
      const perf=clamp((hit+avoid)/total,0,1);
      finish(root,{id:ID,title:TITLE,emoji:"✨",line:perf>=.8?"Wow, great listening and waiting!":"You kept trying. That is how brains grow!",perf,again:()=>fireflies(root,a)});
    }
    function spawn(){
      if(n>=total)return end();
      if(L>=4&&!sb&&!flipped&&n===Math.floor(total/2)){
        flipped=true;rule.textContent="Switch! Now tap the butterflies 🦋 and let the fireflies ✨ rest.";a.speak("Switch! Now tap the butterflies and let the fireflies rest.");a.later(spawn,2600);return;
      }
      n++;
      const isFly=Math.random()>=noGo,shouldTap=flipped?!isFly:isFly;
      const el=document.createElement("button");
      el.className="gm-fly";el.textContent=isFly?"✨":"🦋";el.setAttribute("aria-label",isFly?"Firefly":"Sleepy butterfly");
      el.style.left=(6+Math.random()*78)+"%";el.style.top=(6+Math.random()*72)+"%";
      field.appendChild(el);
      let tapped=false,over=false;
      const finishItem=()=>{if(over)return;over=true;a.later(()=>el.remove(),300);a.later(spawn,gap)};
      el.onclick=()=>{
        if(tapped||over)return;tapped=true;
        if(shouldTap){hit++;el.classList.add("got");a.tone(660,.3,.1)}
        else{wrong++;el.classList.add("oops");a.tone(260,.3,.08);rule.textContent="Oops, that one needed to rest. You can do it!"}
        finishItem();
      };
      a.later(()=>{if(!tapped){if(shouldTap)missed++;else avoid++}finishItem()},dur);
    }
    a.later(spawn,600);
  }
  intro(root,{emoji:"✨",title:TITLE,level:L,text:"Tap the glowing fireflies. When a sleepy butterfly flies by, wait and let it rest. Waiting is a superpower!",start:play});
}

/* ---------- Glim's Trail ---------- */
const DIRS={U:[-1,0,"⬆️","Up"],D:[1,0,"⬇️","Down"],L:[0,-1,"⬅️","Left"],R:[0,1,"➡️","Right"]};
function trail(root,a){
  const ID="glimtrail",TITLE="Glim's Trail";
  const L=a.SK(ID).lvl,sb=a.band()==="s";
  const size=Math.min([3,3,4,4,5][L-1],sb?4:5),obstN=[0,1,2,3,4][L-1],minD=[2,3,4,5,6][L-1];
  function bfs(start,goal,rocks){
    const key=(r,c)=>r+","+c,seen=new Map([[key(...start),0]]),q=[start];
    while(q.length){
      const [r,c]=q.shift(),d=seen.get(key(r,c));
      if(r===goal[0]&&c===goal[1])return d;
      for(const k in DIRS){
        const nr=r+DIRS[k][0],nc=c+DIRS[k][1];
        if(nr<0||nc<0||nr>=size||nc>=size||rocks.has(key(nr,nc))||seen.has(key(nr,nc)))continue;
        seen.set(key(nr,nc),d+1);q.push([nr,nc]);
      }
    }
    return -1;
  }
  function gen(){
    for(let t=0;t<300;t++){
      const rnd=()=>[Math.floor(Math.random()*size),Math.floor(Math.random()*size)];
      const start=rnd(),goal=rnd();
      if(start[0]===goal[0]&&start[1]===goal[1])continue;
      const rocks=new Set();let guard=0;
      while(rocks.size<obstN&&guard++<60){const r=rnd();const k=r[0]+","+r[1];if(k!==start.join(",")&&k!==goal.join(","))rocks.add(k)}
      const best=bfs(start,goal,rocks);
      if(best>=minD)return {start,goal,rocks,best};
    }
    return {start:[0,0],goal:[size-1,size-1],rocks:new Set(),best:2*(size-1)};
  }
  const PUZZLES=3;
  function play(){
    const perfs=[];let n=0;
    function puzzle(){
      if(n>=PUZZLES){
        const perf=perfs.reduce((x,y)=>x+y,0)/perfs.length;
        return finish(root,{id:ID,title:TITLE,emoji:"🧭",line:"Glim reached every star!",perf,again:()=>trail(root,a)});
      }
      const P=gen(),maxLen=P.best+(L<=2?4:3);
      let prog=[],pos=P.start.slice(),attempts=0,running=false;
      root.innerHTML=dotsHTML(PUZZLES,n)+`<div class="card center"><p id="gm-msg">Plan the steps to help Glim reach the ⭐.</p><div class="gm-grid" id="gm-grid" style="grid-template-columns:repeat(${size},1fr)"></div><div class="gm-prog" id="gm-prog" aria-label="Your plan"></div><div class="gm-pad"><span></span><button data-k="U" aria-label="Up">⬆️</button><span></span><button data-k="L" aria-label="Left">⬅️</button><button data-k="D" aria-label="Down">⬇️</button><button data-k="R" aria-label="Right">➡️</button></div><div class="row" style="justify-content:center"><button class="ghost" id="gm-undo">↩ Undo</button><button class="ghost" id="gm-clear">🗑 Clear</button></div><button class="big teal" id="gm-go">▶ Go, Glim!</button></div>`;
      const grid=a.$("#gm-grid"),pe=a.$("#gm-prog"),msg=a.$("#gm-msg");
      const drawGrid=(bump)=>{
        let h="";
        for(let r=0;r<size;r++)for(let c=0;c<size;c++){
          const k=r+","+c;let ch="";
          if(P.rocks.has(k))ch="🪨";else if(r===P.goal[0]&&c===P.goal[1])ch="⭐";
          if(r===pos[0]&&c===pos[1])ch="🧚";
          h+=`<div class="gm-cell ${bump&&r===pos[0]&&c===pos[1]?"bump":""}" aria-hidden="true">${ch}</div>`;
        }
        grid.innerHTML=h;
      };
      const drawProg=()=>{pe.innerHTML=prog.length?prog.map(k=>`<span aria-label="${DIRS[k][3]}">${DIRS[k][2]}</span>`).join(""):'<small class="muted">Tap the arrows to add steps</small>'};
      drawGrid();drawProg();
      const lock=v=>{running=v;a.$$("button",root).forEach(b=>b.disabled=v)};
      a.$$(".gm-pad button",root).forEach(b=>b.onclick=()=>{
        if(running)return;
        if(prog.length>=maxLen){msg.textContent="That is enough steps. Try a shorter path!";return}
        prog.push(b.dataset.k);drawProg();a.tone(500,.2,.08);
      });
      a.$("#gm-undo").onclick=()=>{if(!running){prog.pop();drawProg()}};
      a.$("#gm-clear").onclick=()=>{if(!running){prog=[];drawProg()}};
      a.$("#gm-go").onclick=()=>{
        if(running)return;
        if(!prog.length){msg.textContent="Add some arrows first!";return}
        lock(true);pos=P.start.slice();drawGrid();msg.textContent="Glim is going…";
        let i=0;
        const step=()=>{
          if(i>=prog.length){
            lock(false);attempts++;pos=P.start.slice();drawGrid();
            msg.textContent="Glim stopped before the star. Add more steps, or change the plan!";return;
          }
          const d=DIRS[prog[i]],nr=pos[0]+d[0],nc=pos[1]+d[1];
          if(nr<0||nc<0||nr>=size||nc>=size||P.rocks.has(nr+","+nc)){
            drawGrid(true);a.tone(220,.3,.08);attempts++;lock(false);
            a.later(()=>{pos=P.start.slice();drawGrid();msg.textContent="Bump! Glim could not go that way. Look at the plan and fix it."},700);return;
          }
          pos=[nr,nc];drawGrid();a.tone(400+i*40,.2,.08);i++;
          if(pos[0]===P.goal[0]&&pos[1]===P.goal[1]){
            msg.textContent="⭐ Glim made it!";a.tone(784,.8,.1);
            perfs.push(attempts===0?1:attempts===1?.6:.3);n++;a.later(puzzle,1500);return;
          }
          a.later(step,520);
        };
        a.later(step,350);
      };
    }
    puzzle();
  }
  intro(root,{emoji:"🧭",title:TITLE,level:L,text:"Glim needs to get to the star. Tap arrows to make a plan, then press Go. If Glim bumps into something, fix the plan and try again!",start:play});
}


/* ---------- Letter Blast ---------- */
function letterBlast(root,a){
  const ID="letterblast",TITLE="Letter Blast";
  const L=a.SK(ID).lvl,band=a.band();
  const viewMs=Math.round([3500,3000,2500,2000,1500][L-1]*(band==="s"?1.2:1)),ghost=L<=2,showPic=L<=3;
  function play(){
    const pool=a.shuf(WORDS[band]||WORDS.p).slice(0,4);
    let idx=0,totalMist=0;
    function round(){
      if(idx>=pool.length){
        const perf=clamp(1-totalMist/(2*pool.length),0,1);
        return finish(root,{id:ID,title:TITLE,emoji:"💥",line:"You caught every letter!",perf,again:()=>letterBlast(root,a)});
      }
      const [w,e]=pool[idx],n=w.length;
      let mist=0,peeks=0,placed=0,selected=null,busy=true,drag=null;
      root.innerHTML=dotsHTML(pool.length,idx)+`<div class="lb-top"><span class="lb-pic" aria-hidden="true">${showPic?e:"❓"}</span><button class="ghost" id="lb-hear">🔊</button><button class="ghost" id="lb-peek" disabled>👀 Peek</button></div><div class="lb-field" id="lb-field"><div class="lb-slots" id="lb-slots">${w.split("").map(c=>`<button class="lb-slot hide" data-c="${c}" aria-label="Empty spot"></button>`).join("")}</div></div><p class="muted center" id="gm-msg">Look at the word and remember it!</p>`;
      const field=a.$("#lb-field"),msg=a.$("#gm-msg"),slots=a.$$(".lb-slot",root);
      const fr=field.getBoundingClientRect(),ox=field.clientLeft,oy=field.clientTop;
      const lw=Math.max(34,Math.min(52,Math.floor((fr.width-24-8*(n-1))/n)));
      field.style.setProperty("--lw",lw+"px");
      a.$("#lb-hear").onclick=()=>a.speak(w);
      const setPos=(el,x,y)=>{el.style.left=x+"px";el.style.top=y+"px"};
      const slotPos=s=>{const r=s.getBoundingClientRect(),f=field.getBoundingClientRect();return {x:r.left-f.left-ox,y:r.top-f.top-oy}};
      const pieces=w.split("").map((c,i)=>{
        const el=document.createElement("button");el.className="lb-piece";el.textContent=c;el.setAttribute("aria-label","Letter "+c);
        const p=slotPos(slots[i]);setPos(el,p.x,p.y);field.appendChild(el);
        return {c,el,home:p,placed:false};
      });
      function tryPlace(pc,slot){
        if(pc.placed||slot.dataset.filled)return;
        if(slot.dataset.c===pc.c){
          slot.dataset.filled="1";slot.classList.add("filled");slot.classList.remove("hint","ghost");
          const p=slotPos(slot);pc.el.classList.add("fly","placed");pc.el.classList.remove("sel","drag");setPos(pc.el,p.x,p.y);pc.placed=true;
          if(selected===pc)selected=null;
          a.tone(440+placed*70,.4,.1);placed++;
          if(placed===n){
            busy=true;totalMist+=mist+peeks*.5;msg.textContent="🎉 "+w+"!";a.speak(w);a.tone(784,.8,.1);idx++;a.later(round,1700);
          }
        }else{
          mist++;pc.el.classList.add("shake","fly");setPos(pc.el,pc.home.x,pc.home.y);
          pc.el.classList.remove("sel");if(selected===pc)selected=null;
          a.later(()=>pc.el.classList.remove("shake"),400);
          msg.textContent="Not that spot. Try another!";
          if(mist>=2){const h=slots.find(s=>!s.dataset.filled&&s.dataset.c===pc.c);if(h){h.classList.add("hint");a.later(()=>h.classList.remove("hint"),1800)}}
        }
      }
      slots.forEach(s=>s.onclick=()=>{if(!busy&&selected)tryPlace(selected,s)});
      pieces.forEach(pc=>{
        const el=pc.el;let sx=0,sy=0,dx=0,dy=0,moved=false;
        el.addEventListener("pointerdown",ev=>{
          if(busy||pc.placed)return;ev.preventDefault();
          try{el.setPointerCapture(ev.pointerId)}catch(err){}
          const r=el.getBoundingClientRect();dx=ev.clientX-r.left;dy=ev.clientY-r.top;sx=ev.clientX;sy=ev.clientY;moved=false;
          el.classList.remove("fly");el.classList.add("drag");drag=pc;
        });
        el.addEventListener("pointermove",ev=>{
          if(drag!==pc)return;
          if(Math.hypot(ev.clientX-sx,ev.clientY-sy)>6)moved=true;
          if(moved){const f=field.getBoundingClientRect();setPos(el,ev.clientX-f.left-ox-dx,ev.clientY-f.top-oy-dy)}
        });
        const up=ev=>{
          if(drag!==pc)return;drag=null;el.classList.remove("drag");el.classList.add("fly");
          if(!moved){if(selected&&selected!==pc)selected.el.classList.remove("sel");selected=selected===pc?null:pc;el.classList.toggle("sel",selected===pc);return}
          el.style.pointerEvents="none";const t=document.elementFromPoint(ev.clientX,ev.clientY);el.style.pointerEvents="";
          const slot=t&&t.closest?t.closest(".lb-slot"):null;
          if(slot)tryPlace(pc,slot);
          else{pc.home={x:parseFloat(el.style.left)||0,y:parseFloat(el.style.top)||0}}
        };
        el.addEventListener("pointerup",up);el.addEventListener("pointercancel",up);
      });
      a.$("#lb-peek").onclick=()=>{
        if(busy)return;peeks++;const keep=msg.textContent;msg.textContent="👀 "+w;a.speak(w);a.later(()=>{if(placed<n)msg.textContent=keep},2000);
      };
      a.later(()=>{
        const f=field.getBoundingClientRect(),sy=slotPos(slots[0]).y,maxY=Math.max(20,sy-62-16);
        const cols=a.shuf(pieces.map((_,i)=>i)),span=Math.max(0,f.width-ox*2-lw-12);
        slots.forEach(s=>{s.classList.remove("hide");if(ghost)s.classList.add("ghost")});
        pieces.forEach((pc,i)=>{
          const x=6+(n>1?cols[i]*span/(n-1):span/2),y=6+Math.random()*(maxY-6);
          pc.home={x,y};pc.el.classList.add("fly");setPos(pc.el,x,y);
        });
        msg.textContent="💥 Catch each letter and drop it in its spot!";a.tone(300,.5,.1);
        a.later(()=>{busy=false;a.$("#lb-peek").disabled=false},800);
      },viewMs);
      if(a.readOn())a.later(()=>a.speak(w),300);
    }
    round();
  }
  intro(root,{emoji:"💥",title:TITLE,level:L,text:"Look at the word and remember it. Then the letters will blast apart! Drag each letter back to its spot, or tap a letter and then tap its spot.",start:play});
}

/* ---------- Story Order ---------- */
const SEQS=[
 {t:"Plant a seed",steps:[["🕳️","Dig a little hole."],["🌰","Drop in a seed."],["💧","Give it water."],["🌱","A sprout pops up!"],["🌻","It grows into a flower."]]},
 {t:"Bedtime",steps:[["🛁","Take a warm bath."],["🪥","Brush your teeth."],["📖","Read a story."],["😴","Fall asleep."]]},
 {t:"A sandwich",steps:[["🍞","Get two slices of bread."],["🧈","Spread on the butter."],["🥪","Add the filling."],["😋","Eat it up!"]]},
 {t:"Rainy day",steps:[["☁️","Clouds gather."],["🌧️","Rain falls."],["🌈","A rainbow appears."],["☀️","The sun comes out."]]},
 {t:"Butterfly",steps:[["🥚","A tiny egg."],["🐛","A hungry caterpillar."],["🧶","It rests in a cocoon."],["🦋","A butterfly flies out!"]]},
 {t:"Baking a cake",steps:[["🥣","Mix the batter."],["♨️","Bake it in the oven."],["🍰","Add the frosting."],["🎉","Share it with friends."]]},
 {t:"School day",steps:[["🛏️","Wake up."],["🎒","Pack your bag."],["🚌","Ride the bus."],["🏫","Arrive at school."]]},
 {t:"A kind friend",steps:[["😢","A friend feels sad."],["👋","You say hello."],["🧸","You share a toy."],["😊","Your friend smiles."]]},
 {t:"One day",steps:[["🌅","The sun rises."],["☀️","The sun is high."],["🌇","The sun sets."],["🌙","The moon comes out."]]},
 {t:"Wash your hands",steps:[["🚰","Turn on the water."],["🧼","Add some soap."],["👏","Scrub, scrub, scrub."],["💦","Rinse it all off."],["🧻","Dry your hands."]]},
 {t:"A snowman",steps:[["❄️","Roll a big snowball."],["⚪","Stack a smaller ball on top."],["🥕","Add a carrot nose."],["🎩","Put on a hat."],["☃️","Say hello to your snowman!"]]},
 {t:"Morning time",steps:[["🛏️","Wake up."],["🪥","Brush your teeth."],["👕","Get dressed."],["🥣","Eat breakfast."],["🎒","Head out the door."]]}
];
function storyOrder(root,a){
  const ID="storyorder",TITLE="Story Order";
  const L=a.SK(ID).lvl,sb=a.band()==="s";
  const n=Math.min([3,3,4,4,5][L-1],sb?4:5),hideCaps=L>=4;
  function play(){
    const pool=a.shuf(SEQS).filter(x=>x.steps.length>=n).slice(0,3);
    let idx=0;const perfs=[];
    function round(){
      if(idx>=pool.length){
        const perf=perfs.reduce((x,y)=>x+y,0)/perfs.length;
        return finish(root,{id:ID,title:TITLE,emoji:"📖",line:"You put the stories in order!",perf,again:()=>storyOrder(root,a)});
      }
      const seq=pool[idx],steps=seq.steps.slice(0,n);
      let cards,tries=0;
      do{cards=a.shuf(steps.map((s,i)=>({i,e:s[0],t:s[1]})))}while(tries++<20&&cards.every((c,k)=>c.i===k));
      let pos=0,mist=0;
      root.innerHTML=dotsHTML(pool.length,idx)+`<div class="card center"><h3 style="margin-top:0">${a.esc?a.esc(seq.t):seq.t}</h3><div class="gm-strip sq-strip">${steps.map((_,i)=>`<div class="sq-slot" data-i="${i}"><b>${i+1}</b></div>`).join("")}</div><div class="sq-tray">${cards.map(c=>`<button class="sq-card" data-i="${c.i}" aria-label="${c.t}"><span aria-hidden="true">${c.e}</span>${hideCaps?"":`<small>${c.t}</small>`}</button>`).join("")}</div><p class="muted" id="gm-msg">What happened first?</p></div>`;
      const msg=a.$("#gm-msg"),slotEls=a.$$(".sq-slot",root);
      a.$$(".sq-card",root).forEach(b=>b.onclick=()=>{
        if(b.classList.contains("used"))return;
        const i=+b.dataset.i;
        if(i===pos){
          const st=steps[i];b.classList.add("used");
          slotEls[i].classList.add("on");slotEls[i].innerHTML=`<span aria-hidden="true">${st[0]}</span><small>${st[1]}</small>`;
          a.tone(440+i*90,.35,.1);if(a.readOn())a.speak(st[1]);pos++;
          if(pos===steps.length){
            perfs.push(clamp(1-mist/(2*steps.length),0,1));msg.textContent="🎉 That's the whole story!";a.tone(784,.8,.1);
            a.speak(steps.map(x=>x[1]).join(" "));idx++;a.later(round,steps.length*1300+900);
          }else msg.textContent="What happened next?";
        }else{
          mist++;b.classList.add("shake");a.later(()=>b.classList.remove("shake"),400);msg.textContent="Hmm, think about what came first. Try another!";
          if(mist>=2){const h=a.$$(".sq-card",root).find(x=>+x.dataset.i===pos);if(h)h.classList.add("hint")}
        }
      });
    }
    round();
  }
  intro(root,{emoji:"📖",title:TITLE,level:L,text:"Look at the picture cards. Tap them in the order things happened, from first to last.",start:play});
}

/* ---------- Garden Math ---------- */
const FRUITS=["🍎","🍓","🍊","🍌","🍇","🥕","🌼","🐞"];
function gardenMath(root,a){
  const ID="gardenmath",TITLE="Garden Math";
  const L=a.SK(ID).lvl,band=a.band();
  const ri=(lo,hi)=>lo+Math.floor(Math.random()*(hi-lo+1));
  function makeQ(){
    const f=a.pick(FRUITS);let x,y,z;
    if(band==="s"){
      if(L<=3){const k=ri(1,L===1?4:L===2?5:8);return {text:"How many?",say:"How many?",vis:f.repeat(k),ans:k}}
      const top=L===4?5:8;x=ri(1,top-1);y=ri(1,top-x);
      return {text:x+" + "+y,say:x+" plus "+y,vis:f.repeat(x)+" ➕ "+f.repeat(y),ans:x+y};
    }
    if(band==="p"){
      if(L===1){x=ri(1,4);y=ri(1,5-x);return {text:x+" + "+y,say:x+" plus "+y,vis:f.repeat(x)+" ➕ "+f.repeat(y),ans:x+y}}
      if(L===2){x=ri(1,8);y=ri(1,10-x);return {text:x+" + "+y,say:x+" plus "+y,vis:x+y<=10?f.repeat(x)+" ➕ "+f.repeat(y):"",ans:x+y}}
      if(L===3){x=ri(2,10);y=ri(1,x-1);return {text:x+" − "+y,say:x+" minus "+y,vis:"",ans:x-y}}
      if(L===4){if(Math.random()<.5){x=ri(3,12);y=ri(2,20-x);return {text:x+" + "+y,say:x+" plus "+y,vis:"",ans:x+y}}x=ri(8,20);y=ri(2,x-1);return {text:x+" − "+y,say:x+" minus "+y,vis:"",ans:x-y}}
      z=ri(6,20);x=ri(1,z-1);return {text:x+" + ? = "+z,say:x+" plus what number makes "+z+"?",vis:"",ans:z-x};
    }
    if(L===1){if(Math.random()<.5){x=ri(5,12);y=ri(3,20-x);return {text:x+" + "+y,say:x+" plus "+y,vis:"",ans:x+y}}x=ri(10,20);y=ri(2,x-1);return {text:x+" − "+y,say:x+" minus "+y,vis:"",ans:x-y}}
    if(L===2){if(Math.random()<.5){x=ri(11,45);y=ri(3,9);return {text:x+" + "+y,say:x+" plus "+y,vis:"",ans:x+y}}x=ri(20,50);y=ri(3,9);return {text:x+" − "+y,say:x+" minus "+y,vis:"",ans:x-y}}
    if(L===3){x=a.pick([2,5,10]);y=ri(1,10);return {text:x+" × "+y,say:x+" times "+y,vis:"",ans:x*y}}
    if(L===4){if(Math.random()<.65){x=ri(2,6);y=ri(2,9);return {text:x+" × "+y,say:x+" times "+y,vis:"",ans:x*y}}x=ri(2,6);y=ri(2,9);return {text:(x*y)+" ÷ "+x,say:(x*y)+" divided by "+x,vis:"",ans:y}}
    const k=ri(0,2);
    if(k===0){x=ri(3,10);y=ri(3,10);return {text:x+" × "+y,say:x+" times "+y,vis:"",ans:x*y}}
    if(k===1){x=ri(2,9);y=ri(2,9);return {text:x+" × ? = "+(x*y),say:x+" times what number makes "+(x*y)+"?",vis:"",ans:y}}
    x=ri(25,60);y=ri(15,39);return {text:x+" + "+y,say:x+" plus "+y,vis:"",ans:x+y};
  }
  function choices(ans){
    const set=new Set([ans]),big=ans>20;
    const offs=a.shuf(big?[1,2,10,-1,-2,-10,5,-5]:[1,2,3,-1,-2,-3]);
    for(const o of offs){if(set.size>=4)break;const v=ans+o;if(v>=0)set.add(v)}
    let k=1;while(set.size<4){set.add(ans+k);k++}
    return a.shuf([...set]);
  }
  const TOTAL=6;
  function play(){
    let q=0,totalMist=0;const plots=Array(TOTAL).fill("🟫");
    function next(){
      if(q>=TOTAL){
        const perf=clamp(1-totalMist/(2*TOTAL),0,1);
        return finish(root,{id:ID,title:TITLE,emoji:"🌻",line:"Your math garden is blooming!",perf,again:()=>gardenMath(root,a)});
      }
      const Q=makeQ(),ch=choices(Q.ans);let mist=0;
      root.innerHTML=`<div class="gmath-plots" aria-hidden="true">${plots.join(" ")}</div><div class="card center">${Q.vis?`<div class="gmath-vis" aria-hidden="true">${Q.vis}</div>`:""}<div class="gmath-q">${Q.text}</div><button class="ghost" id="gm-hear">🔊 Hear it</button><div class="gmath-choices">${ch.map(v=>`<button data-v="${v}">${v}</button>`).join("")}</div><p class="muted" id="gm-msg">Tap the answer.</p></div>`;
      const msg=a.$("#gm-msg");
      a.$("#gm-hear").onclick=()=>a.speak(Q.say);
      if(a.readOn())a.later(()=>a.speak(Q.say),250);
      a.$$(".gmath-choices button",root).forEach(b=>b.onclick=()=>{
        if(b.disabled)return;
        if(+b.dataset.v===Q.ans){
          plots[q]=mist===0?"🌻":"🌼";totalMist+=mist;q++;msg.textContent="🎉 Yes! "+Q.ans;a.tone(660,.4,.1);
          a.$$(".gmath-choices button",root).forEach(x=>x.disabled=true);a.later(next,1100);
        }else{
          mist++;b.classList.add("shake");b.disabled=true;a.tone(260,.25,.08);msg.textContent="Not quite. Try again!";
          if(mist>=2){const h=a.$$(".gmath-choices button",root).find(x=>+x.dataset.v===Q.ans);if(h)h.classList.add("hint")}
        }
      });
    }
    next();
  }
  intro(root,{emoji:"🌻",title:TITLE,level:L,text:"Solve each number puzzle to grow a flower. Take your time. Mistakes help your brain grow!",start:play});
}

window.GTGames=[
  {id:"wordbuilder",emoji:"🔤",title:"Word Builder",skill:"Words & spelling",run:wordBuilder},
  {id:"fireflies",emoji:"✨",title:"Freeze Fireflies",skill:"Self-control",run:fireflies},
  {id:"glimtrail",emoji:"🧭",title:"Glim's Trail",skill:"Planning & steps",run:trail},
  {id:"letterblast",emoji:"💥",title:"Letter Blast",skill:"Memory & spelling",run:letterBlast},
  {id:"storyorder",emoji:"📖",title:"Story Order",skill:"Order & memory",run:storyOrder},
  {id:"gardenmath",emoji:"🌻",title:"Garden Math",skill:"Numbers & math",run:gardenMath}
];
})();
