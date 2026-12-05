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

window.GTGames=[
  {id:"wordbuilder",emoji:"🔤",title:"Word Builder",skill:"Words & spelling",run:wordBuilder},
  {id:"fireflies",emoji:"✨",title:"Freeze Fireflies",skill:"Self-control",run:fireflies},
  {id:"glimtrail",emoji:"🧭",title:"Glim's Trail",skill:"Planning & steps",run:trail}
];
})();
