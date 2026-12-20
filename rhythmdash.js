/* Glimmer Trail: Rhythm Dash. A side-scrolling dash where every jump plays a note of a tune, with your pet in the lead.
   - Rocks and stars come along on the beat of a tune. Jump (tap the screen, press the big Jump button, or press the space bar) so your pet is high in the air when each one reaches it. A good jump plays that note, always exactly on the beat, so a perfect run plays the whole tune and "flows" with no misses.
   - A miss is just a quiet gap in the tune: the pet wobbles, the run goes on. There is no game over, no timer, and the timing window is generous (wider for Seedlings).
   - Four built-in tunes (original, gentle), plus YOUR OWN Song Studio songs: each note in your song becomes a rock (low notes) or a star (high notes). If a song is too quick to jump along to, Buddy slows it down and says so.
   - "Buddy helps": the pet jumps by itself in time with the tune, so even the youngest child can hear the tune flow and learn the rhythm. It is on by default for Seedlings and can be turned off.
   - Sound sync: the beat is kept on the audio clock, so the picture and the notes stay together. A 10-second "tap when you hear the beep" check measures how late your speakers are and adjusts for it (saved on this device). If sounds are off, the game still works by watching the beat, and a button turns sounds on.
   - Gentle visuals: soft pulses only (none with Reduce motion), no flashing. Pauses by itself if the tab is hidden.
   - Each finished run gives +1 star and is logged. Uses the shared Buddy kit from gamenight.js and the sound engine in audio.js. Loaded after reflect.js. */
(function(){
"use strict";
const kit=window.GTNight&&window.GTNight.kit;
if(!kit)return;
const {$,$$,esc,rand,pick,reduced,later,stopAll,tone,who,petHTML,mood,say,finishGame,resultCard}=kit;
const lv=n=>Math.max(1,Math.min(5,(n|0)||1));
const SOLP=[396,417,528,639,741,852];            /* pitch index 0 (low) to 5 (high) */
const SONGSOL=[852,741,639,528,417,396],SONGGEN=[1056,880,792,660,594,528];
const FACTOR=[.86,.93,1,1.06,1.12];
/* ---------- the tunes: [step (eighth notes), pitch index] ---------- */
const mk=(steps,rows)=>steps.map((s,i)=>[s,rows[i]]);
const gaps=(start,pat,n)=>{const o=[start];for(let i=0;i<n-1;i++)o.push(o[i]+pat[i%pat.length]);return o};
const TUNES=[
 {id:"firefly",e:"✨",title:"Firefly Lullaby",bpm:72,inst:"harp",notes:mk(gaps(4,[3,3,2],24),[2,4,3,2,3,5,4,3,2,1,2,4,3,2,1,0,1,3,2,4,3,2,1,0])},
 {id:"rain",e:"🌧️",title:"Rainy Day Hop",bpm:84,inst:"bell",notes:mk(gaps(4,[2],24),[0,2,1,3,2,4,3,5,4,2,3,1,2,0,1,3,2,4,5,3,4,2,3,0])},
 {id:"bunny",e:"🐰",title:"Bunny Parade",bpm:92,inst:"harp",notes:mk(gaps(4,[2,2,1,3],26),[1,3,3,4,2,4,4,5,3,4,2,3,3,4,5,4,3,2,1,2,2,3,4,3,2,0])},
 {id:"star",e:"🌟",title:"Starlight Run",bpm:100,inst:"bell",notes:mk(gaps(4,[2,2,2,3],28),[0,1,2,3,4,5,4,3,2,3,4,5,5,4,3,2,1,2,3,4,3,2,1,0,2,4,5,5])}
];
/* ---------- turning a Song Studio song into a tune ---------- */
function songToTune(s,band){
  const fr=s.mode==="gen"?SONGGEN:SONGSOL,base={slow:70,med:100,fast:140}[s.tempo]||100;
  const minStep=band==="s"?.5:.34;let bpm=base;
  if(60/bpm/2<minStep)bpm=Math.max(40,Math.floor(60/(2*minStep)));
  const ev=[];
  for(let loop=0;loop<4;loop++)for(let c=0;c<8;c++){
    const rows=[];for(let r=0;r<6;r++)if(s.grid&&s.grid[r]&&s.grid[r][c])rows.push(r);
    if(rows.length)ev.push({step:4+loop*8+c,f:rows.map(r=>fr[r]),idx:5-Math.min(...rows)});
  }
  return {id:"song:"+s.id,e:"🎵",title:s.name,bpm,inst:s.inst||"bell",events:ev,slowed:bpm<base,song:true};
}
function builtToTune(t,band,L){
  let bpm=Math.round(t.bpm*FACTOR[L-1]*(band==="s"?.88:1));
  return {id:t.id,e:t.e,title:t.title,bpm,inst:t.inst,events:t.notes.map(([s,p])=>({step:s,f:[SOLP[p]],idx:p})),slowed:false};
}
/* ---------- the dash ---------- */
const PETX=90,GROUND=52,HMAX=92;
function dash(root,a,tune,opts){
  stopAll();
  const P=who(a),band=a.band(),seed=band==="s",rm=(()=>{try{return reduced()}catch(e){return false}})();
  const au=window.GTAudio,audioOn=!!(au&&au.isOn&&au.isOn()&&au.ctx&&au.ctx());
  const ctxA=audioOn?au.ctx():null;
  const clock=()=>ctxA?ctxA.currentTime:performance.now()/1000;
  const beat=60/tune.bpm,stepD=beat/2,pxBeat=108,speed=pxBeat/beat;
  const dur=seed?.8:.62,need=seed?.36:.5,perfectNeed=.74;
  const evs=tune.events.map(e=>({bt:e.step*stepD,f:e.f,idx:e.idx,done:false,hit:false,perfect:false,fx:0,missFx:0}));
  const total=evs.length,lastT=evs[evs.length-1].bt+beat*2;
  const offset=(()=>{try{const r=a.D().rhythm;return r&&typeof r.offset==="number"?r.offset:0}catch(e){return 0}})();
  let assist=!!opts.assist,start=clock()+beat*3,paused=false,pausedAt=0,over=false,raf=0,hits=0,perfects=0,combo=0,best=0,misses=0,beatIdx=0,wob=0,landFx=0,pops=[];
  root.innerHTML=`<div class="card center rd-card"><div class="rd-top"><b>${tune.e} ${esc(tune.title)}</b><button type="button" class="ghost" id="rd-pause" aria-label="Pause">⏸</button></div><canvas id="rd-cv" class="rd-cv" aria-label="Rhythm Dash play area" role="img"></canvas><div class="rd-hud" aria-live="polite"><span id="rd-n">🎵 0 / ${total}</span><span id="rd-c">✨ 0</span></div><button type="button" class="big rd-jump" id="rd-jump">⬆ Jump</button><p class="muted rd-hint" id="rd-hint">${assist?"Buddy helps: watch the pet jump on the beat!":"Jump so the pet is up high when each one reaches the ring."}</p></div>`;
  const cv=$("#rd-cv"),cx=cv.getContext("2d");
  const W=Math.min(520,Math.max(260,(root.clientWidth||360)-24)),H=Math.round(W*.5);
  const dpr=window.devicePixelRatio||1;cv.style.width=W+"px";cv.style.height=H+"px";cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);cx.setTransform(dpr,0,0,dpr,0,0);
  const gy=H-GROUND;
  const songT=()=>clock()-start;
  /* jumps are arcs; the pet is as high as the highest arc at that moment, so quick follow-up jumps blend smoothly */
  let arcsJ=[],arcsV=[];
  const yArc=(t,s)=>{const u=(t-s)/dur;return u>=0&&u<=1?4*u*(1-u):0};
  const yJ=t=>{let m=0;for(const s of arcsJ)m=Math.max(m,yArc(t,s));return m};
  const yAt=t=>{let m=0;for(const s of arcsV)m=Math.max(m,yArc(t,s));return m*HMAX};
  const lastJ=()=>arcsJ.length?arcsJ[arcsJ.length-1]:-9;
  const jumpAt=(t,vis)=>{ /* a jump starting at song time t: work out which notes it reaches */
    arcsJ.push(t);arcsV.push(vis==null?t:vis);if(arcsJ.length>3){arcsJ.shift();arcsV.shift()}
    const now=songT();
    evs.forEach(e=>{
      if(e.done||e.sched||e.bt<t-.0001)return;
      const y=yJ(e.bt);
      e.hit=y>=need;e.perfect=y>=perfectNeed;
      if(e.hit&&e.bt-now<=.15)lock(e);
    });
  };
  function lock(e){ /* the note is certain now: ring it exactly on its beat */
    if(e.sched)return;e.sched=true;
    if(!audioOn)return;
    const t=start+e.bt;
    e.f.forEach(f=>{try{au.play(tune.inst,f,Math.max(t,ctxA.currentTime+.005),.5,.075)}catch(x){}});
  }
  /* Buddy helps: plan one jump per little group of notes, centred so every note in the group is reached */
  const plan=(()=>{const out=[],hw=dur*(.5-(1-Math.sqrt(1-need))/2)*.9;let i=0;
    while(i<evs.length){let j=i;while(j+1<evs.length&&evs[j+1].bt-evs[i].bt<=hw*2)j++;out.push((evs[i].bt+evs[j].bt)/2-dur/2);i=j+1}
    return out})();
  let planI=0;
  const canJump=t=>t>=lastJ()+dur*.4;
  function press(){
    if(over||paused)return;
    const t=songT()-offset;
    if(t<-beat*3)return;
    if(assist)return;
    if(canJump(t))jumpAt(t,songT());
  }
  /* beats on the audio clock: a soft tick and, every bar, a low pad */
  const sched=()=>{
    if(!audioOn||over||paused)return;
    const lim=ctxA.currentTime+.25;
    for(;;){const tb=start+(beatIdx-3)*beat;if(tb>lim)break;if(tb>=ctxA.currentTime-.02){try{au.play("bubble",528,tb,.04,.012);if(((beatIdx-3)%4+4)%4===0)au.play("pad",264,tb,beat*3.4,.02)}catch(x){}}beatIdx++}
  };
  const iv=setInterval(()=>{if(!root.isConnected){stop();return}sched()},60);
  function stop(){over=true;cancelAnimationFrame(raf);clearInterval(iv);document.removeEventListener("keydown",onKey);document.removeEventListener("visibilitychange",onVis)}
  const onKey=e=>{if(!$("#rd-cv")){stop();return}if(e.key===" "||e.key==="ArrowUp"||e.key==="w"){e.preventDefault();press()}};
  const onVis=()=>{if(document.hidden&&!paused&&!over)setPause(true)};
  document.addEventListener("keydown",onKey);document.addEventListener("visibilitychange",onVis);
  cv.onpointerdown=e=>{e.preventDefault();press()};
  $("#rd-jump").onpointerdown=e=>{e.preventDefault();press()};
  function setPause(p){
    if(over)return;
    if(p&&!paused){paused=true;pausedAt=clock();$("#rd-pause").textContent="▶";$("#rd-pause").setAttribute("aria-label","Resume");$("#rd-hint").textContent="Paused. Tap ▶ to carry on."}
    else if(!p&&paused){start+=clock()-pausedAt;paused=false;$("#rd-pause").textContent="⏸";$("#rd-pause").setAttribute("aria-label","Pause");$("#rd-hint").textContent=assist?"Buddy helps: watch the pet jump on the beat!":"Jump so the pet is up high when each one reaches the ring.";raf=requestAnimationFrame(frame)}
  }
  $("#rd-pause").onclick=()=>setPause(!paused);
  const star=(x,y,r)=>{cx.fillStyle="#fde68a";cx.beginPath();for(let i=0;i<10;i++){const rr=i%2?r*.45:r,an=-Math.PI/2+i*Math.PI/5;cx.lineTo(x+Math.cos(an)*rr,y+Math.sin(an)*rr)}cx.closePath();cx.fill()};
  function frame(){
    if(over||paused)return;
    const t=songT()-0; /* picture follows the audio clock; taps are corrected by the calibration */
    /* auto jumps */
    if(assist)while(planI<plan.length&&t>=plan[planI]){jumpAt(plan[planI]);planI++}
    evs.forEach(e=>{if(e.hit&&!e.sched&&!e.done&&t>=e.bt-.15)lock(e)});
    /* notes reaching the ring */
    evs.forEach(e=>{
      if(e.done||t<e.bt)return;
      e.done=true;
      if(e.hit){hits++;if(e.perfect)perfects++;combo++;best=Math.max(best,combo);e.fx=t;pops.push({x:PETX,y:gy-(e.idx>=3?70:12),t,perfect:e.perfect})}
      else{misses++;combo=0;e.missFx=t;wob=t}
      $("#rd-n").textContent="🎵 "+hits+" / "+total;$("#rd-c").textContent="✨ "+combo;
    });
    /* draw */
    const hue=250+(evs.filter(e=>e.done&&e.hit).length%6)*6;
    const g=cx.createLinearGradient(0,0,0,H);g.addColorStop(0,"hsl("+hue+",55%,18%)");g.addColorStop(1,"hsl("+(hue+20)+",50%,34%)");cx.fillStyle=g;cx.fillRect(0,0,W,H);
    cx.fillStyle="rgba(255,255,255,.55)";
    for(let i=0;i<18;i++){const sx=((i*97-(rm?0:t*speed*.12))%W+W)%W,sy=(i*53)%(gy-30)+8;cx.fillRect(sx,sy,2,2)}
    if(!rm){const pulse=Math.max(0,1-((t%beat)/beat)*3);if(pulse>0){cx.fillStyle="rgba(255,255,255,"+(.05*pulse)+")";cx.fillRect(0,0,W,H)}}
    cx.fillStyle="#312e81";cx.fillRect(0,gy,W,GROUND);cx.fillStyle="#a78bfa";cx.fillRect(0,gy,W,3);
    cx.strokeStyle="rgba(253,230,138,.9)";cx.lineWidth=3;cx.beginPath();cx.ellipse(PETX,gy-6,24,10,0,0,Math.PI*2);cx.stroke();
    evs.forEach(e=>{
      const x=PETX+(e.bt-t)*speed;if(x<-40||x>W+40)return;
      const air=e.idx>=3,ey=air?gy-70:gy-14,dim=e.done&&!e.hit;
      if(e.done&&e.hit)return;
      cx.globalAlpha=dim?.35:1;
      if(air)star(x,ey,17);else{cx.fillStyle="#4c1d95";cx.beginPath();cx.roundRect?cx.roundRect(x-16,gy-30,32,30,6):cx.rect(x-16,gy-30,32,30);cx.fill();cx.fillStyle="#c4b5fd";cx.fillRect(x-10,gy-26,12,4)}
      cx.globalAlpha=1;
    });
    pops=pops.filter(p=>t-p.t<.6);
    pops.forEach(p=>{const k=(t-p.t)/.6;cx.globalAlpha=1-k;cx.fillStyle=p.perfect?"#fde68a":"#bbf7d0";if(!rm){for(let i=0;i<6;i++){const an=i*Math.PI/3;cx.beginPath();cx.arc(p.x+Math.cos(an)*k*34,p.y+Math.sin(an)*k*34,3,0,6.3);cx.fill()}}cx.font="bold 14px system-ui";cx.textAlign="center";cx.fillText(p.perfect?"Perfect!":"Good!",p.x,p.y-24-k*14);cx.globalAlpha=1});
    const y=yAt(t),wk=t-wob<.45?Math.sin((t-wob)*40)*.18*(1-(t-wob)/.45):0;
    cx.save();cx.translate(PETX,gy-y);cx.rotate(wk);cx.font=(seed?46:40)+"px serif";cx.textAlign="center";cx.textBaseline="bottom";cx.fillText(P.av,0,0);cx.restore();
    if(t<0){cx.fillStyle="#fff";cx.font="bold 40px system-ui";cx.textAlign="center";cx.fillText(String(Math.ceil(-t/beat)),W/2,H/2)}
    if(t>=lastT){finish();return}
    raf=requestAnimationFrame(frame);
  }
  function finish(){
    stop();
    const acc=total?hits/total:0,perfect=misses===0&&!assist&&perfects>=total*.6;
    const result=acc>=.8?"win":"draw";
    finishGame(a,{id:"rhythmdash",result,perf:assist?.6:acc});
    try{const d=a.D();d.rhythm=d.rhythm||{};d.rhythm.best=d.rhythm.best||{};d.rhythm.best[tune.id]=Math.max(d.rhythm.best[tune.id]||0,Math.round(acc*100));a.save()}catch(e){}
    resultCard(root,a,P,{result,title:perfect?"Perfect flow!":assist?"What a lovely tune!":misses===0?"Every note played!":acc>=.8?"Great rhythm!":"Nice dashing!",detail:`Notes played: ${hits} of ${total}. Right on the beat: ${perfects}. Longest streak: ${best}.${assist?" Buddy helped with the jumping.":""}${tune.slowed?" Your song was slowed down so you can jump along.":""}`,line:perfect?`Perfect flow, ${esc(P.name)}! Every note rang out.`:`Great dashing, ${esc(P.name)}! Every try makes the tune flow more.`,again:()=>dash(root,a,tune,opts)});
  }
  mood("happy");
  raf=requestAnimationFrame(frame);
  window.GTRhythm._run=()=>({evs,arcs:()=>arcsJ.slice(),get hits(){return hits},get misses(){return misses},get over(){return over},get paused(){return paused},total,start,dur,beat,songT,jumpAt:t=>jumpAt(t),press});
}
/* ---------- tune menu, calibration ---------- */
function menu(root,a){
  stopAll();
  const P=who(a),band=a.band(),L=lv(a.SK("rhythmdash").lvl),seed=band==="s";
  let songs=[];try{songs=(a.D().songs||[]).filter(s=>s&&s.grid)}catch(e){}
  let r={};try{const d=a.D();d.rhythm=d.rhythm||{};r=d.rhythm}catch(e){}
  const assist=r.assist==null?seed:!!r.assist;
  const au=window.GTAudio,on=!!(au&&au.isOn&&au.isOn());
  const best=id=>r.best&&r.best[id]!=null?` <small>· best ${r.best[id]}%</small>`:"";
  root.innerHTML=`<div class="card center rd-menu"><h2>🎵 Rhythm Dash</h2>${petHTML(P)}<p>Jump on the beat and every jump plays a note of the tune!</p>${on?"":`<div class="nudge">🔇 Sounds are off, so you will only see the beat. <button type="button" class="ghost" id="rd-snd">Turn sounds on</button></div>`}<div class="rd-tunes">${TUNES.map(t=>`<button type="button" class="big rd-tune" data-t="${t.id}"><span aria-hidden="true">${t.e}</span> ${esc(t.title)}${best(t.id)}</button>`).join("")}</div>${songs.length?`<h4 style="margin:12px 0 6px">My songs</h4><div class="rd-tunes">${songs.map(s=>`<button type="button" class="big rd-tune" data-s="${esc(s.id)}"><span aria-hidden="true">🎵</span> ${esc(s.name)}${best("song:"+s.id)}</button>`).join("")}</div>`:`<p class="muted">Make a song in the Pet House Music tab, and it will show up here as a level.</p>`}<div class="switch" style="margin-top:12px"><span>Buddy helps with the jumping</span><button type="button" id="rd-assist" class="${assist?"on":""}" aria-pressed="${assist}">${assist?"On":"Off"}</button></div><button type="button" class="ghost" id="rd-cal" style="margin-top:8px">🎧 Check my sound delay</button><button type="button" class="ghost" id="rd-back" style="margin-top:8px">Back to Play</button></div>`;
  mood("happy");say(a,P,"Pick a tune and let's dash!");
  let as=assist;
  $("#rd-assist").onclick=e=>{as=!as;try{a.D().rhythm.assist=as;a.save()}catch(x){}e.currentTarget.textContent=as?"On":"Off";e.currentTarget.classList.toggle("on",as);e.currentTarget.setAttribute("aria-pressed",String(as))};
  $$(".rd-tune").forEach(b=>b.onclick=()=>{
    let tune;
    if(b.dataset.t)tune=builtToTune(TUNES.find(t=>t.id===b.dataset.t),band,L);
    else{const s=songs.find(x=>x.id===b.dataset.s);if(!s)return;tune=songToTune(s,band);if(!tune.events.length){say(a,P,"That song has no notes yet. Add some in the Music tab!");return}}
    dash(root,a,tune,{assist:as});
  });
  const sb=$("#rd-snd");if(sb)sb.onclick=()=>{try{au.setOn(true);au.test()}catch(e){}menu(root,a)};
  $("#rd-cal").onclick=()=>calibrate(root,a);
  $("#rd-back").onclick=()=>{stopAll();a.go("play")};
}
function calibrate(root,a){
  const P=who(a),au=window.GTAudio;
  const ready=!!(au&&au.isOn&&au.isOn()&&au.ctx&&au.ctx());
  if(!ready){root.innerHTML=`<div class="card center"><h2>🎧 Sound delay check</h2>${petHTML(P)}<p>Sounds are off. Turn them on to check how late your speakers are.</p><button type="button" class="big" id="cl-on">Turn sounds on</button><button type="button" class="ghost" id="cl-back" style="margin-top:8px">Back</button></div>`;
    $("#cl-on").onclick=()=>{try{au.setOn(true);au.test()}catch(e){}calibrate(root,a)};$("#cl-back").onclick=()=>menu(root,a);return}
  root.innerHTML=`<div class="card center"><h2>🎧 Sound delay check</h2>${petHTML(P)}<p>You will hear six beeps. Tap the big button right when you hear each one.</p><button type="button" class="big" id="cl-go">Start</button><button type="button" class="ghost" id="cl-back" style="margin-top:8px">Back</button></div>`;
  mood("happy");$("#cl-back").onclick=()=>menu(root,a);
  $("#cl-go").onclick=()=>{
    const c=au.ctx();if(c.state==="suspended")c.resume();
    const t0=c.currentTime+1.2,times=[0,1,2,3,4,5].map(i=>t0+i*.9),taps=[];
    root.innerHTML=`<div class="card center"><h2>🎧 Listen…</h2>${petHTML(P)}<button type="button" class="big rd-jump" id="cl-tap">Tap!</button><p class="muted" id="cl-msg">Tap when you hear each beep.</p></div>`;
    times.forEach(t=>{try{au.play("bell",880,t,.25,.08)}catch(e){}});
    $("#cl-tap").onpointerdown=e=>{e.preventDefault();taps.push(c.currentTime)};
    later(()=>{
      const diffs=[];taps.forEach(tp=>{let bd=9;times.forEach(t=>{if(Math.abs(tp-t)<Math.abs(bd))bd=tp-t});if(Math.abs(bd)<.5)diffs.push(bd)});
      diffs.sort((x,y)=>x-y);
      if(diffs.length<3){root.innerHTML=`<div class="card center"><h2>🎧 Let's try again</h2>${petHTML(P)}<p>I didn't catch enough taps. That's okay!</p><button type="button" class="big" id="cl-re">Try again</button><button type="button" class="ghost" id="cl-back" style="margin-top:8px">Back</button></div>`;$("#cl-re").onclick=()=>calibrate(root,a);$("#cl-back").onclick=()=>menu(root,a);return}
      const med=diffs[Math.floor(diffs.length/2)],off=Math.max(-.25,Math.min(.35,med));
      try{const d=a.D();d.rhythm=d.rhythm||{};d.rhythm.offset=off;a.save()}catch(e){}
      root.innerHTML=`<div class="card center"><h2>🎧 All set!</h2>${petHTML(P)}<p>Your taps are about ${Math.round(Math.abs(med)*1000)} milliseconds ${med>=0?"after":"before"} the beeps. Rhythm Dash will take that into account.</p><button type="button" class="big" id="cl-ok">Back to tunes</button></div>`;
      mood("happy");say(a,P,"All set! Now your jumps will line up with the music.");$("#cl-ok").onclick=()=>menu(root,a);
    },times[5]-c.currentTime+.9>0?(times[5]-c.currentTime+.9)*1000:1000);
  };
}
function css(){
  if($("#rd-css"))return;
  const s=document.createElement("style");s.id="rd-css";
  s.textContent=".rd-top{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px}.rd-cv{display:block;margin:0 auto;border-radius:16px;touch-action:none;background:#1e1b4b;max-width:100%}.rd-hud{display:flex;justify-content:space-between;font-weight:800;margin:6px 4px}.rd-jump{width:100%;margin-top:6px;padding:16px;font-size:1.4rem}.rd-hint{margin:6px 0 0}.rd-tunes{display:flex;flex-direction:column;gap:8px}.rd-tune{text-align:left}.rd-tune small{font-weight:600;opacity:.8}.rd-tune:focus-visible,.rd-jump:focus-visible{outline:3px solid #fde68a}";
  document.head.appendChild(s);
}
const GAME={id:"rhythmdash",emoji:"🎵",title:"Rhythm Dash",skill:"Rhythm and timing",run:menu};
window.GTGames=window.GTGames||[];
{const i=window.GTGames.findIndex(x=>x.id===GAME.id);if(i>=0)window.GTGames[i]=GAME;else window.GTGames.push(GAME)}
window.GTRhythm={_t:{TUNES,songToTune,builtToTune},open:menu};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",css);else css();
})();
