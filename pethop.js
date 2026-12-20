/* Glimmer Trail: Pet Hop Journey. A calm "cross the lanes" game: your pet hops forward, one square at a time, over pond water on logs and turtles, across country roads, busy highways, sky ways (hopping on clouds, dodging planes and birds) and space lanes (hopping on space rocks, dodging comets and flying saucers).
   - Five zones in a journey (three for Seedlings): Pond Hop, Country Road, Busy Highway, Sky Way, Space Lane. You can also practise any one zone. Each zone is one crossing with a safe resting row (or two) in the middle and a goal at the top. Stars sit on the resting rows.
   - Hop forward, back, left or right: tap the picture to hop forward, swipe to hop in a direction, press the four arrow buttons, or use the arrow keys (or WASD). Logs, turtles, clouds and space rocks carry you along; stay on them. On a road, wait for a gap.
   - Gentle by design: if you splash into the water, float down from a cloud, or get bumped by a car or comet, your pet just goes back to the last safe resting row with a kind word from Buddy. No lives, no game over, no timer. The "Slow lanes" switch slows everything down; Seedlings get fewer lanes, slower traffic and bigger gaps.
   - Every lane always has gaps you can use: platform lanes are mostly covered, traffic lanes are mostly empty.
   - Finishing a journey gives +1 star and is logged. Buddy's level (1 to 5) makes things a little quicker. Sounds (if on): a soft hop tick, a gentle bump or splash, and a chime at each goal. Reduce motion removes the hop arc and the lane sway. Pauses by itself if the tab is hidden.
   - Uses the shared Buddy kit from gamenight.js. Loaded after reflect.js. */
(function(){
"use strict";
const kit=window.GTNight&&window.GTNight.kit;
if(!kit)return;
const {$,$$,esc,reduced,later,stopAll,tone,who,petHTML,mood,say,finishGame,resultCard}=kit;
const lv=n=>Math.max(1,Math.min(5,(n|0)||1));
const rngMake=seed=>{let s=seed>>>0;return()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}};
const COLS=9,PER=13,HOP=.14;
/* ---------- the zones ---------- */
const ZONES=[
 {id:"pond",e:"🪵",title:"Pond Hop",goal:"🏡",kind:"plat",base:.8,safe:"#86efac",safe2:"#4ade80",bg:"#38bdf8",bg2:"#0ea5e9",
  plats:[{fill:"#92400e",edge:"#6b2f0a",emo:""},{fill:"#16a34a",edge:"#15803d",emo:"🐢"}],
  fall:["Splash! Back to dry land.","A little swim! Let's hop again."],intro:"Hop across the pond on logs and turtles."},
 {id:"road",e:"🚗",title:"Country Road",goal:"🏫",kind:"haz",base:1,safe:"#86efac",safe2:"#4ade80",bg:"#4b5563",bg2:"#374151",line:"#fde68a",
  haz:[{emo:"🚗",len:1},{emo:"🚕",len:1},{emo:"🚙",len:1},{emo:"🚌",len:2}],
  fall:["Beep beep! Back to the sidewalk.","Whoa, a car! Wait for a gap."],intro:"Wait for a gap, then hop across the road."},
 {id:"highway",e:"🚚",title:"Busy Highway",goal:"🏙️",kind:"haz",base:1.5,safe:"#cbd5e1",safe2:"#94a3b8",bg:"#1f2937",bg2:"#111827",line:"#fbbf24",
  haz:[{emo:"🚗",len:1},{emo:"🚙",len:1},{emo:"🚚",len:2},{emo:"🚛",len:2}],
  fall:["Zoom! Back to the safe strip.","That was a fast one! Try again."],intro:"The cars go faster here. Look for big gaps."},
 {id:"sky",e:"☁️",title:"Sky Way",goal:"🌈",kind:"mix",base:1,safe:"#f8fafc",safe2:"#e2e8f0",bg:"#7dd3fc",bg2:"#38bdf8",
  plats:[{fill:"#ffffff",edge:"#e0f2fe",emo:"☁️"}],haz:[{emo:"✈️",len:2},{emo:"🐦",len:1},{emo:"🛩️",len:2}],
  fall:["Whee! You floated down to the last cloud.","Bump! Back to the cloud we were on."],intro:"Hop on the clouds. Watch out for planes and birds."},
 {id:"space",e:"🚀",title:"Space Lane",goal:"🪐",kind:"mix",base:1.2,safe:"#64748b",safe2:"#475569",bg:"#0f172a",bg2:"#1e1b4b",
  plats:[{fill:"#78716c",edge:"#a8a29e",emo:"🪨"},{fill:"#475569",edge:"#94a3b8",emo:"🛰️"}],haz:[{emo:"☄️",len:2},{emo:"🛸",len:1}],
  fall:["Floaty! Buddy's bubble brought you back.","Whoosh! Back to the space station."],intro:"Hop between space rocks. Dodge the comets and saucers."}
];
const PLATPAT=[[3,1,2,2,3,2],[2,1,3,2,3,2],[3,2,2,1,3,2]];
const HAZPAT={s:[[1,5,1,6],[2,4,1,6]],p:[[1,5,1,6],[2,4,1,6],[1,3,2,3,1,3]],e:[[2,4,1,6],[1,3,2,3,1,3],[1,3,1,3,1,4]]};
const BANDF={s:.7,p:1,e:1.15};
/* rows from the bottom: safe start, groups of lanes with resting rows between, goal on top */
function plan(zone,band){
  const alt=(n,first)=>Array.from({length:n},(_,i)=>(i%2===0?first:(first==="plat"?"haz":"plat")));
  const X=(n,g)=>zone.kind==="plat"?Array(n).fill("plat"):zone.kind==="haz"?Array(n).fill("haz"):alt(n,g?"haz":"plat");
  if(band==="s")return ["safe",...X(2,0),"safe",...X(2,1),"goal"];
  if(band==="e")return ["safe",...X(3,0),"safe",...X(4,1),"goal"];
  return ["safe",...X(3,0),"safe",...X(3,1),"goal"];
}
function build(zone,band,L,slow,seed){
  const rnd=rngMake(seed),types=plan(zone,band),f=BANDF[band]*(1+.04*(L-1))*(slow?.7:1);
  let dir=rnd()<.5?1:-1;
  const rows=types.map((t,i)=>{
    if(t==="safe"||t==="goal")return {t};
    dir=-dir;const v=zone.base*f*(.8+rnd()*.45);let pat,styles;
    if(t==="plat"){pat=PLATPAT[Math.floor(rnd()*PLATPAT.length)];styles=zone.plats}
    else{const P=HAZPAT[band]||HAZPAT.p;pat=P[Math.floor(rnd()*P.length)];styles=zone.haz}
    const off=rnd()*PER,segs=[];let x=0;
    pat.forEach((n,k)=>{if(k%2===0){let st;if(t==="plat")st=styles[i%styles.length];else{const fit=styles.filter(q=>q.len===n);st=fit.length?fit[Math.floor(rnd()*fit.length)]:styles[Math.floor(rnd()*styles.length)]}segs.push({x0:x,len:n,st});}x+=n});
    const row={t,dir,v,off,segs};
    return row;
  });
  /* resting-row stars */
  const stars=[];rows.forEach((r,i)=>{if(r.t==="safe"&&i>0){stars.push({row:i,col:1+Math.floor(rnd()*(COLS-2)),got:false})}});
  return {rows,stars};
}
const segX=(row,s,t)=>{const p=((s.x0+row.off+row.dir*row.v*t)%PER+PER)%PER;return p-3};
/* is a square at column x (left edge) on this row safe at time t? */
function landOk(row,x,t,margin){
  const m=margin==null?.2:margin;
  if(row.t==="safe"||row.t==="goal")return true;
  const l=x+m,r=x+1-m;
  if(row.t==="plat"){
    const c=x+.5;
    return row.segs.some(s=>{const sx=segX(row,s,t);return c>=sx+m&&c<=sx+s.len-m})
  }
  return !row.segs.some(s=>{const sx=segX(row,s,t);return r>sx+.1&&l<sx+s.len-.1});
}
/* ---------- the game ---------- */
function journey(root,a,zoneIds,label){
  stopAll();
  const P=who(a),band=a.band(),L=lv(a.SK("pethop").lvl);
  const rm=(()=>{try{return reduced()}catch(e){return false}})(),au=window.GTAudio;
  const sfx=k=>{try{if(!au||!au.isOn||!au.isOn())return;if(k==="hop")au.play("bubble",440+Math.random()*60,null,.08,.03);else if(k==="bump")au.play("pad",220,null,.3,.05);else if(k==="goal")au.seq([396,528,639,852],"bell",.1,.07);else if(k==="star")au.play("chirp",741,null,.15,.05)}catch(e){}};
  let slow=false;try{const d=a.D();slow=d.hop&&d.hop.slow!=null?!!d.hop.slow:band==="s"}catch(e){}
  const stat={zones:0,stars:0,oops:0,total:zoneIds.length};
  let zi=0;
  function zoneScreen(){
    const zone=ZONES.find(z=>z.id===zoneIds[zi]);
    play(zone);
  }
  function play(zone){
    const G=build(zone,band,L,slow,(Date.now()^0x2545F491)>>>0),rows=G.rows,NR=rows.length;
    const ptype=r=>rows[r].t;
    root.innerHTML=`<div class="card center gthop-card" style="display:block;position:relative;overflow:hidden;max-width:600px;margin:0 auto"><div class="gthop-top" style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;position:static"><b>${zone.e} ${esc(zone.title)}</b><span id="gthop-score" class="pill"></span><button type="button" class="ghost" id="gthop-pause" aria-label="Pause">⏸</button></div><div id="gthop-board" style="display:block;position:relative;width:100%;text-align:center"></div><p class="muted gthop-msg" id="gthop-msg" aria-live="polite" style="display:block;margin:6px 0 0;min-height:1.5em">${esc(zone.intro)}</p><div class="gthop-pad" style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;max-width:300px;margin:8px auto 0;position:static"><span></span><button type="button" class="big" data-d="u" aria-label="Hop forward" style="margin-top:0;min-height:54px;position:static">⬆</button><span></span><button type="button" class="big" data-d="l" aria-label="Hop left" style="margin-top:0;min-height:54px;position:static">⬅</button><button type="button" class="big" data-d="d" aria-label="Hop back" style="margin-top:0;min-height:54px;position:static">⬇</button><button type="button" class="big" data-d="r" aria-label="Hop right" style="margin-top:0;min-height:54px;position:static">➡</button></div><div class="switch" style="margin-top:8px"><span>Slow lanes</span><button type="button" id="gthop-slow" class="${slow?"on":""}" aria-pressed="${slow}">${slow?"On":"Off"}</button></div><button type="button" class="ghost" id="gthop-quit" style="margin-top:8px">Stop here</button></div>`;
    const vh=window.innerHeight||800,card=$(".gthop-card"),availW=Math.max(220,(card&&card.clientWidth||root.clientWidth||360)-34);
    const cs=Math.max(24,Math.floor(Math.min(availW/COLS,Math.max(220,vh-430)/NR,64)));
    const W=cs*COLS,H=cs*NR,dpr=window.devicePixelRatio||1;
    const cv=document.createElement("canvas");cv.className="gthop-cv";cv.style.cssText="display:block;position:static;margin:4px auto;border-radius:14px;touch-action:none;max-width:100%;width:"+W+"px;height:"+H+"px";cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);cv.setAttribute("role","img");cv.setAttribute("aria-label",zone.title+" board");
    $("#gthop-board").appendChild(cv);const cx=cv.getContext("2d");cx.setTransform(dpr,0,0,dpr,0,0);
    const S={t:0,row:0,x:Math.floor(COLS/2),hop:null,q:null,inv:0,last:0,done:false,paused:false,stars:0,oops:0,fx:[]};
    const msg=t=>{const m=$("#gthop-msg");if(m)m.textContent=t};
    const score=()=>{const s=$("#gthop-score");if(s)s.textContent="⭐ "+(stat.stars+S.stars)+"  ·  "+(S.row)+"/"+(NR-1)};
    function reset(kind){
      S.oops++;stat.oops++;sfx("bump");
      const line=pick(zone.fall);
      S.hop=null;S.q=null;S.row=S.last;S.x=Math.max(0,Math.min(COLS-1,Math.round(S.x)));S.inv=.9;
      S.fx.push({t:S.t,x:S.x,row:S.row,k:kind});
      msg(line);say(a,P,line);
    }
    function pick(arr){return arr[Math.floor(Math.random()*arr.length)]}
    function land(){
      const r=ptype(S.row);
      if(r==="safe"||r==="goal"){
        S.x=Math.max(0,Math.min(COLS-1,Math.round(S.x)));S.last=S.row;
        G.stars.forEach(st=>{if(!st.got&&st.row===S.row&&Math.abs(st.col-S.x)<.6){st.got=true;S.stars++;sfx("star");S.fx.push({t:S.t,x:st.col,row:st.row,k:"star"})}});
        if(r==="goal"){complete();return}
      }else if(r==="plat"){
        if(!landOk(rows[S.row],S.x,S.t,.12)){reset("fall");return}
      }
      score();
    }
    function tryHop(d){
      if(S.done||S.paused)return;
      if(S.hop){S.q=d;return}
      let dr=0,dx=0;
      if(d==="u")dr=1;else if(d==="d")dr=-1;else if(d==="l")dx=-1;else dx=1;
      const nr=S.row+dr,nx=S.x+dx;
      if(nr<0||nr>=NR||nx<-.01||nx>COLS-1+.01)return;
      S.hop={t:0,fr:S.row,fx:S.x,tr:nr,tx:nx};S.row=nr;S.x=nx;sfx("hop");
    }
    function complete(){
      cleanup();stat.zones++;stat.stars+=S.stars;sfx("goal");
      try{a.confetti()}catch(e){}
      const more=zi<zoneIds.length-1;
      root.innerHTML=`<div class="card center"><h2>${zone.goal} ${esc(zone.title)} done!</h2>${petHTML(P)}<p>${S.stars?"You collected ⭐ "+S.stars+" here.":"You made it across!"}</p>${more?`<p class="muted">Next stop: ${ZONES.find(z=>z.id===zoneIds[zi+1]).e} ${esc(ZONES.find(z=>z.id===zoneIds[zi+1]).title)}</p><button type="button" class="big" id="gthop-next">Keep hopping!</button><button type="button" class="ghost" id="gthop-end" style="margin-top:8px">Stop here</button>`:`<button type="button" class="big" id="gthop-fin">See my journey</button>`}</div>`;
      mood("happy");say(a,P,"You did it, "+P.name+"! "+(more?"Ready for the next place?":"What a journey!"));
      if(more){$("#gthop-next").onclick=()=>{zi++;zoneScreen()};$("#gthop-end").onclick=finishJourney}else $("#gthop-fin").onclick=finishJourney;
    }
    /* input */
    $$(".gthop-pad button").forEach(b=>b.onpointerdown=e=>{e.preventDefault();tryHop(b.dataset.d)});
    let sx=null,sy=null,handled=false;
    cv.onpointerdown=e=>{e.preventDefault();sx=e.clientX;sy=e.clientY;handled=false};
    cv.onpointermove=e=>{if(sx==null||handled)return;const dx=e.clientX-sx,dy=e.clientY-sy;if(Math.max(Math.abs(dx),Math.abs(dy))>cs*.6){handled=true;if(Math.abs(dx)>Math.abs(dy))tryHop(dx>0?"r":"l");else tryHop(dy<0?"u":"d")}};
    cv.onpointerup=e=>{if(sx!=null&&!handled)tryHop("u");sx=null};
    cv.onpointercancel=()=>{sx=null};
    const onKey=e=>{
      if(!$("#gthop-board")){document.removeEventListener("keydown",onKey);return}
      const m={ArrowUp:"u",w:"u",W:"u",ArrowDown:"d",s:"d",S:"d",ArrowLeft:"l",a:"l",A:"l",ArrowRight:"r",d:"r",D:"r"}[e.key];
      if(m){e.preventDefault();tryHop(m)}
    };
    document.addEventListener("keydown",onKey);
    let raf=0,last=performance.now();
    const onVis=()=>{if(document.hidden&&!S.paused&&!S.done)setPause(true)};
    document.addEventListener("visibilitychange",onVis);
    function setPause(p){if(S.done)return;S.paused=p;const b=$("#gthop-pause");if(b){b.textContent=p?"▶":"⏸";b.setAttribute("aria-label",p?"Resume":"Pause")}if(!p){last=performance.now();raf=requestAnimationFrame(loop)}}
    $("#gthop-pause").onclick=()=>setPause(!S.paused);
    $("#gthop-slow").onclick=e=>{slow=!slow;try{const d=a.D();d.hop=d.hop||{};d.hop.slow=slow;a.save()}catch(x){}const b=e.currentTarget;b.textContent=slow?"On":"Off";b.classList.toggle("on",slow);b.setAttribute("aria-pressed",String(slow));msg(slow?"Slow lanes are on. It will be slower next crossing.":"Slow lanes are off. They will be normal next crossing.")};
    $("#gthop-quit").onclick=()=>{cleanup();finishJourney()};
    function cleanup(){S.done=true;cancelAnimationFrame(raf);document.removeEventListener("keydown",onKey);document.removeEventListener("visibilitychange",onVis)}
    function draw(){
      const t=S.t;
      for(let r=0;r<NR;r++){
        const row=rows[r],y=(NR-1-r)*cs;
        let c1=row.t==="safe"?zone.safe:row.t==="goal"?"#fde68a":zone.bg,c2=row.t==="safe"?zone.safe2:row.t==="goal"?"#fbbf24":zone.bg2;
        cx.fillStyle=(r%2===0)?c1:c2;cx.fillRect(0,y,W,cs);
        if(row.t==="haz"&&zone.line){cx.fillStyle=zone.line;for(let k=0;k<COLS*2;k++)cx.fillRect(k*cs*.5+cs*.1,y+cs*.48,cs*.28,3)}
        if(row.t==="goal"){cx.font=Math.round(cs*.8)+"px serif";cx.textAlign="center";cx.textBaseline="middle";for(let k=0;k<3;k++)cx.fillText(zone.goal,(k*3+1.5)*cs,y+cs*.55)}
        if(zone.id==="space"&&row.t!=="safe"&&row.t!=="goal"){cx.fillStyle="rgba(255,255,255,.6)";for(let k=0;k<10;k++)cx.fillRect(((k*97+r*31)%(W)),y+((k*37)%cs),2,2)}
      }
      /* stars */
      cx.font=Math.round(cs*.7)+"px serif";cx.textAlign="center";cx.textBaseline="middle";
      G.stars.forEach(st=>{if(!st.got)cx.fillText("⭐",(st.col+.5)*cs,(NR-1-st.row)*cs+cs*.55)});
      /* lane things */
      rows.forEach((row,r)=>{
        if(!row.segs)return;
        const y=(NR-1-r)*cs;
        row.segs.forEach(s=>{
          const sx=segX(row,s,t)*cs;if(sx>W||sx+s.len*cs<0)return;
          if(row.t==="plat"){
            cx.fillStyle=s.st.fill;cx.strokeStyle=s.st.edge;cx.lineWidth=2;cx.beginPath();
            const rx=sx+2,ry=y+cs*.14,rw=s.len*cs-4,rh=cs*.72;
            if(cx.roundRect)cx.roundRect(rx,ry,rw,rh,cs*.3);else cx.rect(rx,ry,rw,rh);cx.fill();cx.stroke();
            if(!s.st.emo){cx.strokeStyle="rgba(0,0,0,.18)";for(let k=1;k<s.len;k++){cx.beginPath();cx.moveTo(sx+k*cs,ry+3);cx.lineTo(sx+k*cs,ry+rh-3);cx.stroke()}}
            else{cx.font=Math.round(cs*.62)+"px serif";cx.textAlign="center";cx.textBaseline="middle";for(let k=0;k<s.len;k++)cx.fillText(s.st.emo,sx+(k+.5)*cs,y+cs*.52)}
          }else{
            cx.save();cx.translate(sx+s.len*cs/2,y+cs*.52);if(row.dir>0)cx.scale(-1,1);
            cx.font=Math.round(cs*(s.len>1?1.1:.8))+"px serif";cx.textAlign="center";cx.textBaseline="middle";cx.fillText(s.st.emo,0,0);cx.restore();
          }
        });
      });
      /* effects */
      S.fx=S.fx.filter(f=>t-f.t<.7);
      S.fx.forEach(f=>{const k=(t-f.t)/.7;cx.globalAlpha=1-k;cx.font="bold "+Math.round(cs*.5)+"px system-ui";cx.textAlign="center";cx.fillStyle="#fff";cx.strokeStyle="rgba(0,0,0,.4)";cx.lineWidth=3;const tx=(f.x+.5)*cs,ty=(NR-1-f.row)*cs+cs*.3-k*cs*.6,txt=f.k==="star"?"+1 ⭐":(zone.kind==="plat"||f.k==="fall"&&zone.id!=="road"?"💦":"💥");cx.strokeText(txt,tx,ty);cx.fillText(txt,tx,ty);cx.globalAlpha=1});
      /* the pet */
      let px=S.x,pr=S.row,arc=0;
      if(S.hop){const k=Math.min(1,S.hop.t/HOP);px=S.hop.fx+(S.hop.tx-S.hop.fx)*k;pr=S.hop.fr+(S.hop.tr-S.hop.fr)*k;arc=rm?0:Math.sin(k*Math.PI)*cs*.3}
      if(!(S.inv>0&&Math.floor(S.t*10)%2===0)){cx.font=Math.round(cs*.82)+"px serif";cx.textAlign="center";cx.textBaseline="middle";cx.fillText(P.av,(px+.5)*cs,(NR-1-pr)*cs+cs*.52-arc)}
    }
    function loop(){
      if(S.done||S.paused)return;
      if(!$("#gthop-board")){cleanup();return}
      const now=performance.now(),dt=Math.min(.05,(now-last)/1000);last=now;
      S.t+=dt;S.inv=Math.max(0,S.inv-dt);
      if(S.hop){S.hop.t+=dt;if(S.hop.t>=HOP){S.hop=null;land();if(!S.done&&S.q){const q=S.q;S.q=null;tryHop(q)}}}
      if(!S.done&&!S.hop){
        const row=rows[S.row];
        if(row.t==="plat"){S.x+=row.dir*row.v*dt;if(S.x<-.45||S.x>COLS-.55)reset("fall");else if(!landOk(row,S.x,S.t,.02)&&S.inv<=0)reset("fall")}
        else if(row.t==="haz"&&S.inv<=0&&!landOk(row,S.x,S.t,.15))reset("bump");
      }
      if(!S.done){draw();raf=requestAnimationFrame(loop)}
    }
    mood("happy");say(a,P,zone.intro);score();
    raf=requestAnimationFrame(loop);
    window.GTHop._run=()=>({S,rows,G,NR,cs,tryHop,landOk,stat,get done(){return S.done},zone});
  }
  function finishJourney(){
    stopAll();
    const all=stat.zones>=stat.total,res=all?"win":"draw",perf=Math.max(.3,Math.min(1,1-stat.oops/(Math.max(1,stat.zones)*10)));
    finishGame(a,{id:"pethop",result:res,perf});
    resultCard(root,a,P,{result:res,title:all?"Journey complete!":stat.zones?"Nice hopping!":"Good try!",detail:`Zones crossed: ${stat.zones} of ${stat.total}. Stars: ${stat.stars}. Little bumps and splashes: ${stat.oops}.`,line:all?`What a journey, ${esc(P.name)}! Across the pond, the roads, the sky and space!`:`Great hopping, ${esc(P.name)}! Every crossing gets easier.`,again:()=>menu(root,a)});
  }
  zoneScreen();
}
function menu(root,a){
  stopAll();
  const P=who(a),band=a.band(),seed=band==="s";
  const journeyIds=seed?["pond","road","sky"]:ZONES.map(z=>z.id);
  root.innerHTML=`<div class="card center"><h2>🐾 Pet Hop Journey</h2>${petHTML(P)}<p>Hop your pet across ponds, roads, highways, the sky and even space!</p><button type="button" class="big" id="gthop-j">Start the journey ${seed?"(3 places)":"(5 places)"}</button><h4 style="margin:14px 0 6px">Or practise one place</h4><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">${ZONES.map(z=>`<button type="button" class="ghost" data-z="${z.id}" style="min-height:56px">${z.e} ${esc(z.title)}</button>`).join("")}</div><button type="button" class="ghost" id="gthop-back" style="margin-top:12px">Back to Play</button></div>`;
  mood("happy");say(a,P,"Ready to hop? Pick a place!");
  $("#gthop-j").onclick=()=>journey(root,a,journeyIds);
  $$("[data-z]").forEach(b=>b.onclick=()=>journey(root,a,[b.dataset.z]));
  $("#gthop-back").onclick=()=>{stopAll();a.go("play")};
}
const GAME={id:"pethop",emoji:"🐾",title:"Pet Hop Journey",skill:"Timing and planning",run:menu};
window.GTGames=window.GTGames||[];
{const i=window.GTGames.findIndex(x=>x.id===GAME.id);if(i>=0)window.GTGames[i]=GAME;else window.GTGames.push(GAME)}
window.GTHop={_t:{ZONES,plan,build,landOk,segX,COLS,PER,HOP},open:menu};
})();
