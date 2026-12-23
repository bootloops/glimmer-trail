/* Glimmer Trail: Rhythm Dash, the Geometry Dash style version.
   You are a little cube-pet dashing along a neon track. Every note of the tune is an obstacle that reaches you exactly on its beat:
   low notes are small spikes, middle notes are blocks with a spike on top, high notes are tall towers, so the higher the note, the more precisely you must time the jump.
   Tap (or Space / Up) to jump. Each jump is a front flip and plays the note when you clear its obstacle, so a good run plays the whole tune.
   Where the jump should start is shown on the track (the glowing take-off chevron). Land on the beat for a synced landing.
   Background: a music visualiser made from the notes you actually play (an equaliser skyline and wave ribbons), and parallax layers that scroll with you.
   Calm and private: no deaths and no timers. A missed obstacle is a bump that breaks the streak and silences that note. Everything is drawn on the device (no image files, no network).
   Respects Reduce motion (no shake, flashes, trails or particles) and the Soft sounds setting.
   Songs from the Music Studio become levels with every part in them: the melody and bass notes you must jump (each shown with its instrument), the harmony chords and the drum hits
   that play on their own and appear on the track as floating chord glows and drum pads. The level is as long as the song (a song under four bars is repeated up to four bars). */
(function(){
"use strict";
const kit=window.GTNight&&window.GTNight.kit;
if(!kit)return;
const {$,$$,esc,rand,pick,reduced,later,stopAll,tone,who,petHTML,mood,say,finishGame,resultCard}=kit;
const lv=n=>Math.max(1,Math.min(5,(n|0)||1));
const SOLP=[396,417,528,639,741,852];
const SONGSOL=[852,741,639,528,417,396],SONGGEN=[1056,880,792,660,594,528];
const FACTOR=[.86,.93,1,1.06,1.12];
const mk=(steps,rows)=>steps.map((s,i)=>[s,rows[i]]);
const gaps=(start,pat,n)=>{const o=[start];for(let i=0;i<n-1;i++)o.push(o[i]+pat[i%pat.length]);return o};
const TUNES=[
 {id:"firefly",e:"✨",title:"Firefly Lullaby",bpm:72,inst:"harp",theme:"meadow",notes:mk(gaps(4,[3,3,2],24),[2,4,3,2,3,5,4,3,2,1,2,4,3,2,1,0,1,3,2,4,3,2,1,0])},
 {id:"rain",e:"🌧️",title:"Rainy Day Hop",bpm:84,inst:"bell",theme:"rain",notes:mk(gaps(4,[2],24),[0,2,1,3,2,4,3,5,4,2,3,1,2,0,1,3,2,4,5,3,4,2,3,0])},
 {id:"bunny",e:"🐰",title:"Bunny Parade",bpm:92,inst:"harp",theme:"candy",notes:mk(gaps(4,[2,2,1,3],26),[1,3,3,4,2,4,4,5,3,4,2,3,3,4,5,4,3,2,1,2,2,3,4,3,2,0])},
 {id:"star",e:"🌟",title:"Starlight Run",bpm:100,inst:"bell",theme:"space",notes:mk(gaps(4,[2,2,2,3],28),[0,1,2,3,4,5,4,3,2,3,4,5,5,4,3,2,1,2,3,4,3,2,1,0,2,4,5,5])}
];
const THEMES={
 meadow:{sky:["#0b1030","#2a1a5e","#7a4fb8"],hue:268,acc:"#c4b5fd",deco:["🌲","🍄","✨","🌳"],sun:"#fde68a"},
 rain:{sky:["#06122a","#0f3057","#2a7fb8"],hue:205,acc:"#7dd3fc",deco:["🏙️","🏢","⚡","☔"],sun:"#bae6fd"},
 candy:{sky:["#2b0f3a","#8a2f86","#f472b6"],hue:322,acc:"#f9a8d4",deco:["🌷","🥕","🌈","🍭"],sun:"#fde68a"},
 space:{sky:["#03030f","#15104d","#5b21b6"],hue:258,acc:"#a5b4fc",deco:["🪐","⭐","🚀","🌙"],sun:"#e0e7ff"},
 song:{sky:["#0a0a2a","#2b1470","#7c3aed"],hue:262,acc:"#c4b5fd",deco:["🎵","🎶","✨","🎧"],sun:"#fde68a"}
};
const LANES=[{n:"lo",need:.34,seed:.28,col:"#38bdf8"},{n:"mid",need:.5,seed:.36,col:"#f472b6"},{n:"hi",need:.66,seed:.44,col:"#fbbf24"}];
const laneOf=i=>i<=1?0:i<=3?1:2;
const INSTE={bell:"🔔",harp:"🎼",pad:"🌙",marimba:"🪵",musicbox:"🎁",flute:"🌬️",keys:"🎹",bass:"🐻"};
const DCOL=["#fb7185","#fbbf24","#a5b4fc","#5eead4"],DEMO=["💥","👏","✨","🥁"],DEQ=[0,2,5,4];
function legacyToTune(s,band,target){
  const fr=s.mode==="gen"?SONGGEN:SONGSOL,base={slow:70,med:100,fast:140}[s.tempo]||100;
  const minStep=band==="s"?.5:.34;let bpm=base;
  if(60/bpm/2<minStep)bpm=Math.max(40,Math.floor(60/(2*minStep)));
  const ev=[],loops=Math.max(4,Math.min(60,target?Math.ceil(target/(8*60/bpm/2)):4));
  for(let loop=0;loop<loops;loop++)for(let c=0;c<8;c++){
    const rows=[];for(let r=0;r<6;r++)if(s.grid&&s.grid[r]&&s.grid[r][c])rows.push(r);
    if(rows.length)ev.push({step:4+loop*8+c,f:rows.map(r=>fr[r]),idx:5-Math.min(...rows)});
  }
  return {id:"song:"+s.id,e:"🎵",title:s.name,bpm,inst:s.inst||"bell",theme:"song",events:ev,slowed:bpm<base,song:true,period:8,laps:loops,offset:4,lastStep:4+loops*8};
}
/* a song from the Music Studio: every part becomes part of the level. Melody and bass notes are the obstacles (thinned so they can always be jumped);
   harmony, drums and any note that had to be thinned play on their own as the backing band. The level is as long as the song. */
function songToTune(s,band,target){
  const GS=window.GTStudio,T=GS&&GS._t;
  let song=null;try{song=GS&&GS.toStudio?GS.toStudio(s):null}catch(e){song=null}
  if(!song||!T||!T.rowFreq||!T.scheduleStep||!T.chainFor||!T.VOICE)return legacyToTune(s,band,target);
  const seed=band==="s";
  song=JSON.parse(JSON.stringify(song));song.swing=0;
  const bpm0=song.bpm;let bpm=bpm0;if(seed&&bpm>90)bpm=90;song.bpm=bpm;
  const stepD=60/bpm/2,n=song.bars*8,OFF=4;
  /* the level is the song played through again and again until it is about the chosen length (and at least four bars) */
  const reps=Math.max(1,Math.min(Math.floor(960/n),Math.max(song.bars>=4?1:Math.ceil(4/song.bars),target?Math.ceil(target/(n*stepD)):1)));
  const gapMin=seed?.8:Math.max(stepD*2,.45);
  const raw=[];
  for(let rp=0;rp<reps;rp++)for(let c=0;c<n;c++){
    const step=OFF+rp*n+c;
    ["mel","bas","har","drm"].forEach(k=>{
      const tr=song.tr[k];if(!tr||tr.mute)return;
      const rows=[];tr.g.forEach((row,r)=>{if(row[c])rows.push(r)});
      if(!rows.length)return;
      if(k==="drm")rows.forEach(r=>raw.push({step,c,k,row:r,inst:"drum",idx:DEQ[r]||0,f:[]}));
      else{
        const nr=tr.g.length,top=Math.min(...rows);
        raw.push({step,c,k,rows,inst:tr.inst,idx:k==="bas"?0:Math.round((nr-1-top)*5/Math.max(1,nr-1)),f:rows.map(r=>T.rowFreq(song,k,r))});
      }
    });
  }
  const prio=e=>e.k==="mel"?0:1;
  const cands=raw.filter(e=>e.k==="mel"||e.k==="bas").sort((x,y)=>x.step-y.step||prio(x)-prio(y));
  const req=new Set();let lastT=-9;
  cands.forEach(e=>{const t=e.step*stepD;if(t-lastT>=gapMin-1e-6){req.add(e);lastT=t}});
  const events=req.size?raw.map(e=>Object.assign({},e,{req:req.has(e)})).sort((a,b)=>a.step-b.step):[];
  const backSong=JSON.parse(JSON.stringify(song));backSong.tr.mel.mute=true;backSong.tr.bas.mute=true;
  const seen={},backSteps=[];
  events.forEach(e=>{if((e.k==="har"||e.k==="drm")&&!seen[e.step]){seen[e.step]=1;backSteps.push({step:e.step,i:e.c})}});
  const themes=["meadow","rain","candy","space","song"];
  return {id:"song:"+s.id,e:"🎵",title:s.name,bpm,inst:song.tr.mel.inst,theme:themes[hash(String(s.id||s.name))%themes.length],events,studio:song,backSong,backSteps,hasDrums:raw.some(e=>e.k==="drm"),
    slowed:bpm<bpm0,song:true,lastStep:OFF+reps*n,period:n,laps:reps,offset:OFF};
}
function builtToTune(t,band,L,target){
  let bpm=Math.round(t.bpm*FACTOR[L-1]*(band==="s"?.88:1));
  const base=t.notes.map(([s,p])=>({step:s,f:[SOLP[p]],idx:p})),last=base[base.length-1].step,period=last+4,stepD=60/bpm/2;
  const laps=Math.max(1,Math.min(8,target?Math.ceil(target/(period*stepD)):1));
  const events=[];for(let k=0;k<laps;k++)base.forEach(e=>events.push({step:e.step+k*period,f:e.f,idx:e.idx}));
  return {id:t.id,e:t.e,title:t.title,bpm,inst:t.inst,theme:t.theme||"song",events,slowed:false,period,laps,offset:0,lastStep:laps*period};
}
const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0};
const prng=seed=>{let s=seed>>>0||1;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s>>>=0;s^=s<<5;s>>>=0;return s/4294967296}};
const mkLayer=(W,H,dpr,draw)=>{const c=document.createElement("canvas");c.width=Math.round(W*dpr);c.height=Math.round(H*dpr);const g=c.getContext("2d");g.setTransform(dpr,0,0,dpr,0,0);draw(g);return c};
const TAU=Math.PI*2;
function dash(root,a,tune,opts){
  stopAll();
  const P=who(a),band=a.band(),seed=band==="s",rm=(()=>{try{return reduced()}catch(e){return false}})();
  const au=window.GTAudio,audioOn=!!(au&&au.isOn&&au.isOn()&&au.ctx&&au.ctx());
  const ctxA=audioOn?au.ctx():null;
  const clock=()=>ctxA?ctxA.currentTime:performance.now()/1000;
  const beat=60/tune.bpm,stepD=beat/2,pxBeat=118,speed=pxBeat/beat;
  /* a jump lasts a whole number of eighth-note steps, so a jump centred on a note starts and lands on the grid */
  const dur=stepD*Math.max(1,Math.min(4,Math.round((seed?.8:.62)/stepD)));
  const th=THEMES[tune.theme]||THEMES.song;
  const evs=tune.events.filter(e=>e.req!==false).map(e=>{const ln=e.k==="bas"?0:laneOf(e.idx),L=LANES[ln];return {bt:e.step*stepD,f:e.f,idx:e.idx,lane:ln,k:e.k||"mel",inst:e.inst||tune.inst,need:seed?L.seed:L.need,done:false,hit:false,perfect:false,fx:0,missFx:0}});
  const back=tune.events.filter(e=>e.req===false).map(e=>({bt:e.step*stepD,k:e.k,inst:e.inst,row:e.row,idx:e.idx,f:e.f,done:false}));
  const total=evs.length,lastT=Math.max(evs.length?evs[evs.length-1].bt:0,back.length?back[back.length-1].bt:0)+beat*2;
  const offset=(()=>{try{const r=a.D().rhythm;return r&&typeof r.offset==="number"?r.offset:0}catch(e){return 0}})();
  const cues=(()=>{try{const r=a.D().rhythm;return r&&r.cues!=null?!!r.cues:true}catch(e){return true}})();
  const perfY=seed?.8:.88;
  let lastLap=1,assist=!!opts.assist,start=clock()+beat*3,paused=false,pausedAt=0,over=false,raf=0,hits=0,perfects=0,combo=0,best=0,misses=0,beatIdx=0,syncs=0,pops=[],parts=[],rings=[],ripples=[],shake=0,flash=0,bump=-9,lastBeatNo=-9,fr=0;
  root.innerHTML=`<div class="card center rd-card"><div class="rd-top"><b>${tune.e} ${esc(tune.title)}</b><button type="button" class="ghost" id="rd-pause" aria-label="Pause">⏸</button></div><canvas id="rd-cv" class="rd-cv" aria-label="Rhythm Dash play area: obstacles arrive on the beat, jump over them" role="img"></canvas><div class="rd-hud" aria-live="polite"><span id="rd-n">🎵 0 / ${total}</span><span id="rd-c">✨ 0</span><span id="rd-s">🎯 0</span></div><button type="button" class="big rd-jump" id="rd-jump">⬆ Jump</button><p class="muted rd-hint" id="rd-hint">${assist?"Buddy helps: watch the pet jump on the beat!":"Tap to jump when the glowing arrow reaches you. Higher notes make taller obstacles."}</p></div>`;
  const cv=$("#rd-cv"),cx=cv.getContext("2d");
  const W=Math.min(640,Math.max(280,(root.clientWidth||360)-24)),H=Math.round(W*((window.innerHeight>window.innerWidth*1.1)?.68:.5));
  const dpr=Math.min(2,window.devicePixelRatio||1);cv.style.width=W+"px";cv.style.height=H+"px";cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);cx.setTransform(dpr,0,0,dpr,0,0);
  const GROUND=Math.round(H*.17),gy=H-GROUND,PETX=Math.round(W*.2),HMAX=Math.round(H*.34),CUBE=Math.round(H*(seed?.13:.115));
  const songT=()=>clock()-start;
  let arcsJ=[],arcsV=[];
  const yArc=(t,s)=>{const u=(t-s)/dur;return u>=0&&u<=1?4*u*(1-u):0};
  const yJ=t=>{let m=0;for(const s of arcsJ)m=Math.max(m,yArc(t,s));return m};
  const yAt=t=>{let m=0;for(const s of arcsV)m=Math.max(m,yArc(t,s));return m*HMAX};
  const lastJ=()=>arcsJ.length?arcsJ[arcsJ.length-1]:-9;
  const jumpAt=(t,vis)=>{
    arcsJ.push(t);arcsV.push(vis==null?t:vis);if(arcsJ.length>3){arcsJ.shift();arcsV.shift()}
    const now=songT();
    evs.forEach(e=>{
      if(e.done||e.sched||e.bt<t-.0001)return;
      const y=yJ(e.bt);
      e.hit=y>=e.need;e.perfect=y>=perfY;
      if(e.hit&&e.bt-now<=.15)lock(e);
    });
  };
  /* songs from the Music Studio are played with the studio's own instruments (bell, harp, keys, bass, drums and the rest) */
  const SGt=(tune.studio&&window.GTStudio&&window.GTStudio._t&&window.GTStudio._t.chainFor)?window.GTStudio._t:null;
  let chain=null;
  if(SGt&&audioOn){try{chain=SGt.chainFor(ctxA,tune.studio);let vm=1;try{vm=[0,.55,1,1.5][a.S().settings.vol||2]||1}catch(e){}chain.master.gain.value=.55*vm}catch(x){chain=null}}
  const voiceNote=(k,inst,f,t)=>{const tr=tune.studio.tr[k]||{},V=SGt.VOICE[inst]||SGt.VOICE.bell,Lh=stepD*(tr.hold||1.8),vol=.07*Math.max(.2,Math.min(1,tr.vol||.8));try{V(ctxA,chain.out[k],f,Math.max(t,ctxA.currentTime+.005),Lh,Math.min(.1,vol))}catch(x){}};
  const autoNotes=back.filter(b=>b.k==="mel"||b.k==="bas");let ani=0,bsi=0;
  function lock(e){
    if(e.sched)return;e.sched=true;
    if(!audioOn)return;
    const t=start+e.bt;
    if(chain){e.f.forEach(f=>voiceNote(e.k,e.inst,f,t));return}
    e.f.forEach(f=>{try{au.play(tune.inst,f,Math.max(t,ctxA.currentTime+.005),.5,.075)}catch(x){}});
  }
  const halfWin=h=>dur*Math.sqrt(Math.max(0,1-h))/2;
  const plan=(()=>{const out=[];let i=0;
    while(i<evs.length){let j=i,mn=halfWin(evs[i].need);
      while(j+1<evs.length){const m2=Math.min(mn,halfWin(evs[j+1].need));if(evs[j+1].bt-evs[i].bt<=m2*2*.9){mn=m2;j++}else break}
      out.push((evs[i].bt+evs[j].bt)/2-dur/2);i=j+1}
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
  const sched=()=>{
    if(!audioOn||over||paused)return;
    const lim=ctxA.currentTime+.25;
    if(chain){
      const bs=tune.backSteps||[];
      while(bsi<bs.length){const tt=start+bs[bsi].step*stepD;if(tt>lim)break;if(tt>=ctxA.currentTime-.02){try{SGt.scheduleStep(chain,tune.backSong,bs[bsi].i,tt)}catch(x){}}bsi++}
      while(ani<autoNotes.length){const b=autoNotes[ani],tt=start+b.bt;if(tt>lim)break;if(tt>=ctxA.currentTime-.02)b.f.forEach(f=>voiceNote(b.k,b.inst,f,tt));ani++}
    }
    if(chain&&tune.hasDrums)return;
    for(;;){const tb=start+(beatIdx-3)*beat;if(tb>lim)break;if(tb>=ctxA.currentTime-.02){try{au.play("bubble",528,tb,.04,.012);if(((beatIdx-3)%4+4)%4===0)au.play("pad",264,tb,beat*3.4,.02)}catch(x){}}beatIdx++}
  };
  const iv=setInterval(()=>{if(!root.isConnected){stop();return}sched()},60);
  function stop(){over=true;cancelAnimationFrame(raf);clearInterval(iv);
    if(chain){const m=chain;chain=null;try{m.master.gain.setTargetAtTime(.0001,ctxA.currentTime+.4,.15)}catch(x){}setTimeout(()=>{try{m.master.disconnect()}catch(x){}},2500)}document.removeEventListener("keydown",onKey);document.removeEventListener("visibilitychange",onVis)}
  const onKey=e=>{if(!$("#rd-cv")){stop();return}if(e.key===" "||e.key==="ArrowUp"||e.key==="w"){e.preventDefault();press()}};
  const onVis=()=>{if(document.hidden&&!paused&&!over)setPause(true)};
  document.addEventListener("keydown",onKey);document.addEventListener("visibilitychange",onVis);
  cv.onpointerdown=e=>{e.preventDefault();press()};
  $("#rd-jump").onpointerdown=e=>{e.preventDefault();press()};
  let rot=0,lastC=clock(),wasAir=false;
  function setPause(p){
    if(over)return;
    if(p&&!paused){paused=true;pausedAt=clock();$("#rd-pause").textContent="▶";$("#rd-pause").setAttribute("aria-label","Resume");$("#rd-hint").textContent="Paused. Tap ▶ to carry on."}
    else if(!p&&paused){start+=clock()-pausedAt;lastC=clock();paused=false;$("#rd-pause").textContent="⏸";$("#rd-pause").setAttribute("aria-label","Pause");$("#rd-hint").textContent=assist?"Buddy helps: watch the pet jump on the beat!":"Tap to jump when the glowing arrow reaches you. Higher notes make taller obstacles.";raf=requestAnimationFrame(frame)}
  }
  $("#rd-pause").onclick=()=>setPause(!paused);
  /* ----- the art: parallax layers drawn once, then scrolled ----- */
  const rnd=prng(hash(tune.id)),hue=th.hue;
  const hsl=(h,s,l,al)=>"hsla("+h+","+s+"%,"+l+"%,"+(al==null?1:al)+")";
  const sky=mkLayer(W,H,dpr,g=>{
    const gr=g.createLinearGradient(0,0,0,gy);gr.addColorStop(0,th.sky[0]);gr.addColorStop(.6,th.sky[1]);gr.addColorStop(1,th.sky[2]);g.fillStyle=gr;g.fillRect(0,0,W,H);
    for(let i=0;i<46;i++){g.globalAlpha=.25+rnd()*.6;g.fillStyle="#fff";const r=rnd()*1.6+.4;g.fillRect(rnd()*W,rnd()*gy*.7,r,r)}g.globalAlpha=1;
    const sx=W*.74,sy=gy*.5,sr=H*.2;
    const sg=g.createRadialGradient(sx,sy,sr*.4,sx,sy,sr*2.2);sg.addColorStop(0,"rgba(255,255,255,.35)");sg.addColorStop(1,"rgba(255,255,255,0)");g.fillStyle=sg;g.fillRect(sx-sr*2.2,sy-sr*2.2,sr*4.4,sr*4.4);
    g.save();g.beginPath();g.arc(sx,sy,sr,0,TAU);g.clip();const sg2=g.createLinearGradient(0,sy-sr,0,sy+sr);sg2.addColorStop(0,th.sun);sg2.addColorStop(1,th.acc);g.fillStyle=sg2;g.fillRect(sx-sr,sy-sr,sr*2,sr*2);
    g.fillStyle=th.sky[1];for(let k=0;k<5;k++){const yy=sy+sr*(.1+k*.17);g.fillRect(sx-sr,yy,sr*2,2+k*1.6)}g.restore();
  });
  const neb=mkLayer(W,H,dpr,g=>{
    for(let i=0;i<7;i++){const x=rnd()*W,y=rnd()*gy*.6+10,r=H*(.25+rnd()*.3);for(const o of [-W,0,W]){const rg=g.createRadialGradient(x+o,y,0,x+o,y,r);rg.addColorStop(0,hsl(hue+rnd()*50-25,70,55,.22));rg.addColorStop(1,hsl(hue,70,55,0));g.fillStyle=rg;g.fillRect(x+o-r,y-r,r*2,r*2)}}
  });
  const periodic=(k1,k2,k3,p1,p2,p3)=>x=>Math.sin(TAU*k1*x/W+p1)*.5+Math.sin(TAU*k2*x/W+p2)*.3+Math.sin(TAU*k3*x/W+p3)*.2;
  const mount=mkLayer(W,H,dpr,g=>{
    const f=periodic(2,5,9,rnd()*6,rnd()*6,rnd()*6),base=gy-H*.2,amp=H*.16;
    g.beginPath();g.moveTo(0,gy);for(let x=0;x<=W;x+=4)g.lineTo(x,base-f(x)*amp);g.lineTo(W,gy);g.closePath();
    const gr=g.createLinearGradient(0,base-amp,0,gy);gr.addColorStop(0,hsl(hue,45,26,.95));gr.addColorStop(1,hsl(hue,50,14,.95));g.fillStyle=gr;g.fill();
    g.strokeStyle=hsl(hue,80,70,.55);g.lineWidth=1.5;g.beginPath();for(let x=0;x<=W;x+=4){const y=base-f(x)*amp;x?g.lineTo(x,y):g.moveTo(x,y)}g.stroke();
  });
  const city=mkLayer(W,H,dpr,g=>{
    let x=4;const rows=[];
    while(x<W-30){const bw=18+rnd()*26,bh=H*(.1+rnd()*.2);rows.push([x,bw,bh]);x+=bw+4+rnd()*14}
    rows.forEach(([bx,bw,bh])=>{
      const gr=g.createLinearGradient(0,gy-bh,0,gy);gr.addColorStop(0,hsl(hue,40,20,1));gr.addColorStop(1,hsl(hue,45,11,1));g.fillStyle=gr;g.fillRect(bx,gy-bh,bw,bh);
      g.fillStyle=hsl(hue+30,90,75,.75);for(let wy=gy-bh+5;wy<gy-8;wy+=9)for(let wx=bx+4;wx<bx+bw-5;wx+=7)if(rnd()<.33)g.fillRect(wx,wy,3,4);
      g.fillStyle=hsl(hue,90,70,.6);g.fillRect(bx,gy-bh,bw,1.5);
    });
    g.textAlign="center";g.textBaseline="bottom";g.font=Math.round(H*.1)+"px serif";
    th.deco.forEach((d,i)=>{const dx=(i+.5)*W/th.deco.length+rnd()*10-5;g.globalAlpha=.9;g.fillText(d,dx,gy-2-rnd()*H*.03)});g.globalAlpha=1;
  });
  const near=mkLayer(W,H,dpr,g=>{
    const n=4;for(let i=0;i<n;i++){const x=(i+.5)*W/n+rnd()*30-15,h=H*(.22+rnd()*.2),w=6+rnd()*6;
      const gr=g.createLinearGradient(0,gy-h,0,gy);gr.addColorStop(0,hsl(hue,50,16,0));gr.addColorStop(.3,hsl(hue,50,12,.92));gr.addColorStop(1,hsl(hue,50,8,1));g.fillStyle=gr;
      g.beginPath();g.moveTo(x-w,gy);g.lineTo(x-w*.4,gy-h);g.lineTo(x+w*.4,gy-h);g.lineTo(x+w,gy);g.closePath();g.fill();
      g.fillStyle=hsl(hue+20,95,72,.8);g.beginPath();g.arc(x,gy-h,2.2,0,TAU);g.fill()}
  });
  /* ----- the visualiser, driven by the notes that really play ----- */
  const NB=26,eq=new Array(NB).fill(0);
  const addE=(idx,amt)=>{const c=Math.round((idx/5)*(NB-5))+2;for(let k=-3;k<=3;k++){const b=c+k;if(b>=0&&b<NB)eq[b]=Math.min(1.15,eq[b]+amt*Math.exp(-k*k/3.2))}};
  const wave=(x,t)=>{let y=0;for(const r of ripples){const age=t-r.t0;if(age<0||age>1.8)continue;y+=r.amp*Math.exp(-age*2.4)*Math.sin(x*r.k-age*9)}return y};
  const spike=(x,w,h,col)=>{cx.beginPath();cx.moveTo(x-w/2,gy);cx.lineTo(x,gy-h);cx.lineTo(x+w/2,gy);cx.closePath();cx.fillStyle=col+"33";cx.fill();cx.lineWidth=2.4;cx.strokeStyle=col;cx.stroke()};
  function obstacle(x,e){
    const L=LANES[e.lane],h=Math.max(16,e.need*HMAX-7),col=e.done&&!e.hit?"#f87171":(e.k==="bas"?"#d946ef":L.col);
    cx.save();cx.shadowColor=col;cx.shadowBlur=rm?0:12;
    if(e.k==="bas"){const bw=CUBE*1.5;cx.fillStyle=col+"33";cx.fillRect(x-bw/2,gy-h,bw,h);cx.lineWidth=2.4;cx.strokeStyle=col;cx.strokeRect(x-bw/2,gy-h,bw,h);cx.shadowBlur=0;cx.beginPath();cx.arc(x,gy-h*.5,Math.min(h,bw)*.3,0,TAU);cx.stroke();cx.beginPath();cx.arc(x,gy-h*.5,Math.min(h,bw)*.1,0,TAU);cx.fillStyle=col;cx.fill()}
    else if(e.lane===0){spike(x,CUBE*.7,h,col)}
    else if(e.lane===1){const bw=CUBE*.9,bh=h*.62;cx.fillStyle=col+"33";cx.fillRect(x-bw/2,gy-bh,bw,bh);cx.lineWidth=2.4;cx.strokeStyle=col;cx.strokeRect(x-bw/2,gy-bh,bw,bh);
      cx.save();cx.translate(0,-bh);spike(x,bw*.8,h-bh,col);cx.restore()}
    else{const bw=CUBE*.78;cx.fillStyle=col+"2a";cx.fillRect(x-bw/2,gy-h,bw,h);cx.lineWidth=2.4;cx.strokeStyle=col;cx.strokeRect(x-bw/2,gy-h,bw,h);
      cx.lineWidth=1.4;for(let k=1;k<4;k++){const yy=gy-h*k/4;cx.beginPath();cx.moveTo(x-bw/2,yy);cx.lineTo(x,yy-5);cx.lineTo(x+bw/2,yy);cx.stroke()}
      cx.fillStyle=col;cx.beginPath();cx.moveTo(x-bw/2,gy-h);cx.lineTo(x,gy-h-12);cx.lineTo(x+bw/2,gy-h);cx.closePath();cx.fill()}
    cx.shadowBlur=0;cx.font=Math.round(H*.05)+"px serif";cx.textAlign="center";cx.textBaseline="bottom";cx.fillStyle="#000";cx.fillText(INSTE[e.inst]||"",x,gy-h-(e.lane===2&&e.k!=="bas"?14:4));
    cx.restore();
  }
  const chevron=(x,col,al)=>{cx.save();cx.globalAlpha=al;cx.strokeStyle=col;cx.lineWidth=3;cx.lineCap="round";cx.lineJoin="round";for(let k=0;k<2;k++){const yy=gy-8-k*8;cx.beginPath();cx.moveTo(x-9,yy+5);cx.lineTo(x,yy-3);cx.lineTo(x+9,yy+5);cx.stroke()}cx.restore()};
  const star=(x,y,r,col)=>{cx.fillStyle=col;cx.beginPath();for(let i=0;i<10;i++){const rr=i%2?r*.45:r,an=-Math.PI/2+i*Math.PI/5;cx.lineTo(x+Math.cos(an)*rr,y+Math.sin(an)*rr)}cx.closePath();cx.fill()};
  function frame(){
    if(over||paused)return;
    const nowC=clock(),dt=Math.min(.05,Math.max(0,nowC-lastC));lastC=nowC;
    const t=songT();
    if(assist)while(planI<plan.length&&t>=plan[planI]){jumpAt(plan[planI]);planI++}
    evs.forEach(e=>{if(e.hit&&!e.sched&&!e.done&&t>=e.bt-.15)lock(e)});
    evs.forEach(e=>{
      if(e.done||t<e.bt)return;
      e.done=true;
      if(e.hit){hits++;if(e.perfect)perfects++;combo++;best=Math.max(best,combo);e.fx=t;addE(e.idx,e.perfect?1:.8);ripples.push({t0:t,amp:H*(e.perfect?.07:.05),k:.03+e.idx*.012});if(ripples.length>6)ripples.shift();
        pops.push({x:PETX,y:gy-HMAX*e.need-CUBE*.4,t,perfect:e.perfect,col:LANES[e.lane].col});
        if(!rm){flash=e.perfect?.35:.15;for(let i=0;i<(e.perfect?10:5);i++)parts.push({x:PETX+rand(-6,6),y:gy-yAt(t)-CUBE/2,vx:rand(-60,120),vy:rand(-150,-30),l:.7,m:.7,c:LANES[e.lane].col,s:rand(2,4)})}}
      else{misses++;combo=0;e.missFx=t;bump=t;if(!rm){shake=.5;for(let i=0;i<8;i++)parts.push({x:PETX,y:gy-8,vx:rand(-130,40),vy:rand(-160,-20),l:.6,m:.6,c:"#f87171",s:rand(2,4)})}}
      $("#rd-n").textContent="🎵 "+hits+" / "+total;$("#rd-c").textContent="✨ "+combo;
    });
    back.forEach(b=>{
      if(b.done||t<b.bt)return;
      b.done=true;
      addE(b.k==="drm"?(DEQ[b.row]||0):b.k==="har"?2:(b.idx||0),b.k==="drm"?.55:.4);
      if(b.k==="har")ripples.push({t0:t,amp:H*.03,k:.02});
      if(b.k==="drm"&&!rm){if(rings.length<6)rings.push({t0:t});if(b.row===0)shake=Math.max(shake,.18)}
    });
    const laps=tune.laps||1,lapLen=(tune.period||1e9)*stepD,lap=laps>1?Math.max(1,Math.min(laps,1+Math.floor((t-(tune.offset||0)*stepD)/lapLen))):1;
    if(lap!==lastLap){lastLap=lap;pops.push({x:W/2,y:H*.3,t,perfect:true,txt:lap===laps?"Final lap!":"Lap "+lap});if(!rm){flash=Math.max(flash,.25);rings.push({t0:t,sync:true})}}
    const bn=Math.floor(t/beat);
    if(bn!==lastBeatNo){lastBeatNo=bn;if(t>=-beat*3){for(let b=0;b<5;b++)eq[b]=Math.min(1.1,eq[b]+.5-b*.07);if(!rm)rings.push({t0:t})}}
    for(let i=0;i<NB;i++)eq[i]=Math.max(0,eq[i]-dt*1.9);
    const y=yAt(t),air=y>1.2;
    if(air)rot+=(TAU/dur)*dt;else{const tg=Math.round(rot/TAU)*TAU;rot+=(tg-rot)*Math.min(1,dt*16)}
    if(wasAir&&!air){const r=t/(stepD/2),d=Math.abs(r-Math.round(r))*(stepD/2);if(d<=.065&&t>0){syncs++;$("#rd-s").textContent="🎯 "+syncs;rings.push({t0:t,sync:true});if(!rm)for(let i=0;i<8;i++)parts.push({x:PETX,y:gy-3,vx:rand(-120,120),vy:rand(-90,-10),l:.5,m:.5,c:"#fde68a",s:rand(2,3.5)})}
      else if(!rm)for(let i=0;i<3;i++)parts.push({x:PETX,y:gy-3,vx:rand(-70,70),vy:rand(-50,-5),l:.35,m:.35,c:"#ffffff88",s:2})}
    wasAir=air;
    if(!rm&&t>0&&(fr++%2===0))parts.push({x:PETX-CUBE*.4,y:gy-y-CUBE/2+rand(-4,4),vx:-speed*.5,vy:rand(-12,12),l:.45,m:.45,c:air?"#fff":th.acc,s:CUBE*.18,sq:true});
    parts.forEach(p=>{p.l-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=(p.sq?0:420)*dt});parts=parts.filter(p=>p.l>0);if(parts.length>120)parts.splice(0,parts.length-120);
    rings=rings.filter(r=>t-r.t0<.8);pops=pops.filter(p=>t-p.t<.6);
    shake=Math.max(0,shake-dt*2.2);flash=Math.max(0,flash-dt*1.8);
    /* ---------- draw ---------- */
    cx.save();
    if(shake>0)cx.translate((Math.random()-.5)*7*shake,(Math.random()-.5)*7*shake);
    cx.drawImage(sky,0,0,W,H);
    const sc=Math.max(0,t)*speed;
    const drawLayer=(img,f)=>{const off=rm?0:(sc*f)%W;cx.drawImage(img,-off,0,W,H);cx.drawImage(img,W-off,0,W,H)};
    drawLayer(neb,.03);
    const bw=W/NB;
    for(let i=0;i<NB;i++){const h=Math.max(2,eq[i]*H*.5+(rm?0:Math.sin(t*2+i)*1.5)),x=i*bw;const g=cx.createLinearGradient(0,gy-h,0,gy);g.addColorStop(0,hsl(hue+i*4,90,70,.55));g.addColorStop(1,hsl(hue+i*4,90,55,.08));cx.fillStyle=g;cx.fillRect(x+1.5,gy-h,bw-3,h)}
    cx.save();cx.lineWidth=2.4;cx.shadowColor=th.acc;cx.shadowBlur=rm?0:10;
    for(let w=0;w<2;w++){cx.strokeStyle=w?hsl(hue+60,90,72,.55):hsl(hue,95,78,.8);cx.beginPath();for(let x=0;x<=W;x+=5){const base=gy*(.42+w*.1)+Math.sin(x*.012+t*(1.2+w*.5)+w)*H*.012;const yy=base+wave(x,t)*(w?-.7:1);x?cx.lineTo(x,yy):cx.moveTo(x,yy)}cx.stroke()}
    cx.restore();
    drawLayer(mount,.1);drawLayer(city,.22);drawLayer(near,.55);
    rings.forEach(r=>{const k=(t-r.t0)/.8;cx.globalAlpha=(1-k)*(r.sync?.9:.35);cx.strokeStyle=r.sync?"#fde68a":th.acc;cx.lineWidth=r.sync?3:2;cx.beginPath();cx.ellipse(r.sync?PETX:W*.5,gy,(r.sync?20:W*.12)+k*(r.sync?60:W*.45),(r.sync?5:8)+k*(r.sync?10:26),0,0,TAU);cx.stroke()});cx.globalAlpha=1;
    const gg=cx.createLinearGradient(0,gy,0,H);gg.addColorStop(0,hsl(hue,50,20,1));gg.addColorStop(1,hsl(hue,55,9,1));cx.fillStyle=gg;cx.fillRect(0,gy,W,GROUND);
    const pulse=Math.max(0,1-((((t%beat)+beat)%beat)/beat)*3);
    cx.fillStyle=hsl(hue+10,95,72,.75+.25*pulse);cx.fillRect(0,gy,W,3);
    cx.strokeStyle=hsl(hue,80,60,.35);cx.lineWidth=1;
    const bx0=(((-sc)%pxBeat)+pxBeat)%pxBeat;for(let x=bx0;x<W;x+=pxBeat){cx.beginPath();cx.moveTo(x,gy);cx.lineTo(x-GROUND*.5,H);cx.stroke()}
    cx.beginPath();cx.moveTo(0,gy+GROUND*.5);cx.lineTo(W,gy+GROUND*.5);cx.stroke();
    back.forEach(b=>{
      const x=PETX+(b.bt-t)*speed;if(x<-30||x>W+30)return;
      const gl=b.done?.3:1;cx.save();cx.globalAlpha=gl;cx.textAlign="center";cx.textBaseline="middle";
      if(b.k==="drm"){const col=DCOL[b.row]||"#a5b4fc";cx.fillStyle=col;cx.shadowColor=col;cx.shadowBlur=rm?0:8;cx.fillRect(x-CUBE*.42,gy-4,CUBE*.84,4);cx.shadowBlur=0;cx.font=Math.round(H*.05)+"px serif";cx.fillText(DEMO[b.row]||"🥁",x,gy-H*.045)}
      else if(b.k==="har"){const y=gy-HMAX*1.2-CUBE*.2,rg=cx.createRadialGradient(x,y,2,x,y,CUBE*.75);rg.addColorStop(0,"rgba(255,255,255,.95)");rg.addColorStop(1,hsl(hue+40,90,70,0));cx.fillStyle=rg;cx.beginPath();cx.arc(x,y,CUBE*.75,0,TAU);cx.fill();cx.font=Math.round(H*.05)+"px serif";cx.fillText(INSTE[b.inst]||"🌙",x,y+1)}
      else{const y=gy-CUBE*.8,col=b.k==="bas"?"#d946ef":LANES[laneOf(b.idx||0)].col,r=CUBE*.26;cx.globalAlpha=gl*.6;cx.strokeStyle=col;cx.lineWidth=2;cx.beginPath();cx.moveTo(x,y-r);cx.lineTo(x+r,y);cx.lineTo(x,y+r);cx.lineTo(x-r,y);cx.closePath();cx.stroke();cx.font=Math.round(H*.04)+"px serif";cx.fillText(INSTE[b.inst]||"🎵",x,y+1)}
      cx.restore();
    });
    evs.forEach(e=>{
      const x=PETX+(e.bt-t)*speed;
      if(cues&&!e.done&&!assist){const cxp=PETX+(e.bt-dur/2-t)*speed;if(cxp>PETX-4&&cxp<W+10){const nr=Math.max(0,1-Math.abs(e.bt-dur/2-t)/.5);chevron(cxp,LANES[e.lane].col,.25+.6*nr)}}
      if(x<-50||x>W+50)return;
      obstacle(x,e);
      if(e.done&&e.hit){const k=t-e.fx;if(k<.5){cx.globalAlpha=1-k/.5;star(x,gy-HMAX*e.need-14-k*30,10,"#fde68a");cx.globalAlpha=1}}
    });
    parts.forEach(p=>{cx.globalAlpha=Math.max(0,p.l/p.m);cx.fillStyle=p.c;if(p.sq)cx.fillRect(p.x-p.s/2,p.y-p.s/2,p.s,p.s);else{cx.beginPath();cx.arc(p.x,p.y,p.s,0,TAU);cx.fill()}});cx.globalAlpha=1;
    const kb=t-bump<.35?-12*(1-(t-bump)/.35):0;
    cx.save();cx.translate(PETX+kb,gy-y-CUBE/2);cx.rotate(rot);
    cx.shadowColor=th.acc;cx.shadowBlur=rm?0:14;
    const cg=cx.createLinearGradient(-CUBE/2,-CUBE/2,CUBE/2,CUBE/2);cg.addColorStop(0,"#ede9fe");cg.addColorStop(1,th.acc);
    cx.fillStyle=cg;cx.beginPath();cx.roundRect?cx.roundRect(-CUBE/2,-CUBE/2,CUBE,CUBE,CUBE*.2):cx.rect(-CUBE/2,-CUBE/2,CUBE,CUBE);cx.fill();
    cx.shadowBlur=0;cx.lineWidth=2.4;cx.strokeStyle="#fff";cx.stroke();
    cx.font=Math.round(CUBE*.68)+"px serif";cx.textAlign="center";cx.textBaseline="middle";cx.fillStyle="#000";cx.fillText(P.av,0,CUBE*.04);
    cx.restore();
    pops.forEach(p=>{const k=(t-p.t)/.6;cx.globalAlpha=1-k;cx.fillStyle=p.perfect?"#fde68a":"#bbf7d0";cx.font="bold "+Math.round(H*.05)+"px system-ui";cx.textAlign="center";cx.fillText(p.txt||(p.perfect?"Perfect!":"Good!"),p.txt?p.x:PETX+30,p.y-k*16);cx.globalAlpha=1});
    if(flash>0){cx.fillStyle="rgba(255,255,255,"+flash*.25+")";cx.fillRect(0,0,W,H)}
    cx.restore();
    const pr=Math.max(0,Math.min(1,t/lastT));
    cx.fillStyle="rgba(255,255,255,.18)";cx.fillRect(W*.1,6,W*.8,5);cx.fillStyle=th.acc;cx.fillRect(W*.1,6,W*.8*pr,5);
    evs.forEach(e=>{const nx=W*.1+W*.8*(e.bt/lastT);cx.fillStyle=e.done?(e.hit?"#fde68a":"#f87171"):"rgba(255,255,255,.5)";cx.fillRect(nx-1,4,2,9)});
    if(laps>1){cx.fillStyle="rgba(255,255,255,.8)";cx.font="bold "+Math.round(H*.05)+"px system-ui";cx.textAlign="right";cx.fillText("Lap "+lap+" / "+laps,W-8,H*.12)}
    if(t<0){cx.fillStyle="#fff";cx.font="bold "+Math.round(H*.16)+"px system-ui";cx.textAlign="center";cx.fillText(String(Math.ceil(-t/beat)),W/2,H*.42)}
    if(t>=lastT){finish();return}
    raf=requestAnimationFrame(frame);
  }
  function finish(){
    stop();
    const acc=total?hits/total:0,perfect=misses===0&&!assist&&perfects>=total*.6;
    const stars=acc>=.95&&perfects>=total*.5?3:acc>=.8?2:acc>=.5?1:0,starTxt="★".repeat(stars)+"☆".repeat(3-stars);
    const result=acc>=.8?"win":"draw";
    finishGame(a,{id:"rhythmdash",result,perf:assist?.6:acc});
    try{const d=a.D();d.rhythm=d.rhythm||{};d.rhythm.best=d.rhythm.best||{};d.rhythm.best[tune.id]=Math.max(d.rhythm.best[tune.id]||0,Math.round(acc*100));d.rhythm.stars=d.rhythm.stars||{};d.rhythm.stars[tune.id]=Math.max(d.rhythm.stars[tune.id]||0,assist?Math.min(stars,2):stars);a.save()}catch(e){}
    resultCard(root,a,P,{result,title:perfect?"Perfect flow!":assist?"What a lovely tune!":misses===0?"Level clear, every note played!":acc>=.8?"Level clear!":"Nice dashing!",detail:`${starTxt}  Notes played: ${hits} of ${total}. Right on the beat: ${perfects}. Synced landings: ${syncs}. Longest streak: ${best}.${assist?" Buddy helped with the jumping.":""}${tune.slowed?" Your song was slowed down so you can jump along.":""}`,line:perfect?`Perfect flow, ${esc(P.name)}! Every note rang out.`:`Great dashing, ${esc(P.name)}! Every try makes the tune flow more.`,again:()=>dash(root,a,tune,opts)});
  }
  mood("happy");
  raf=requestAnimationFrame(frame);
  window.GTRhythm._run=()=>({evs,arcs:()=>arcsJ.slice(),get hits(){return hits},get misses(){return misses},get over(){return over},get paused(){return paused},get syncs(){return syncs},get rot(){return rot},eq:()=>eq.slice(),total,start,dur,beat,stepD,songT,jumpAt:t=>jumpAt(t),press,W,H});
}
function menu(root,a){
  stopAll();
  const P=who(a),band=a.band(),L=lv(a.SK("rhythmdash").lvl),seed=band==="s";
  let songs=[];try{songs=(a.D().songs||[]).filter(s=>s&&s.grid)}catch(e){}
  let r={};try{const d=a.D();d.rhythm=d.rhythm||{};r=d.rhythm}catch(e){}
  const assist=r.assist==null?seed:!!r.assist,cues=r.cues==null?true:!!r.cues,lenV=[1,2,3].includes(r.len)?r.len:2,tgt={1:0,2:45,3:90}[lenV];
  const au=window.GTAudio,on=!!(au&&au.isOn&&au.isOn());
  const best=id=>{const st=r.stars&&r.stars[id]||0;return r.best&&r.best[id]!=null?` <small>· ${"★".repeat(st)}${"☆".repeat(3-st)} best ${r.best[id]}%</small>`:""};
  const TRE={mel:"🎵",har:"🌙",bas:"🐻",drm:"🥁"};
  const songBtn=s=>{
    let info="";
    try{const tn=songToTune(s,band,tgt),G=window.GTStudio,ns=G&&G.toStudio?G.toStudio(s):null;
      const secs=Math.round(((tn.lastStep||36)+2)*60/tn.bpm/2),icons=ns?["mel","har","bas","drm"].filter(k=>ns.tr[k]&&!ns.tr[k].mute&&ns.tr[k].g.some(r=>r.some(v=>v))).map(k=>k==="mel"?(INSTE[ns.tr.mel.inst]||"🎵"):TRE[k]).join(" "):"";
      info=` <small>· ${ns?ns.bars+(ns.bars===1?" bar":" bars"):"1 bar"} · about ${secs}s${icons?" · "+icons:""}</small>`}catch(e){}
    return `<button type="button" class="big rd-tune" data-s="${esc(s.id)}"><span aria-hidden="true">🎵</span> ${esc(s.name)}${info}${best("song:"+s.id)}</button>`;
  };
  root.innerHTML=`<div class="card center rd-menu"><h2>🎵 Rhythm Dash</h2>${petHTML(P)}<p>Dash along the neon track! Every note is an obstacle: jump on the beat to clear it and play the tune.</p>${on?"":`<div class="nudge">🔇 Sounds are off, so you will only see the beat. <button type="button" class="ghost" id="rd-snd">Turn sounds on</button></div>`}<h4 style="margin:12px 0 6px">My songs from the Music Studio</h4>${songs.length?`<div class="rd-tunes">${songs.map(songBtn).join("")}</div><p class="muted" style="margin:6px 0 0;font-size:.85rem">Every part of your song is in the level: melody and bass notes are the obstacles, and the harmony and drums play along. A longer song is a longer level.</p>`:`<p class="muted">Make a song in the Music Studio and it will show up here as a level.</p>`}<button type="button" class="ghost" id="rd-mk" style="margin-top:8px">🎹 ${songs.length?"Make another song":"Open the Music Studio"}</button><h4 style="margin:14px 0 6px">Tunes</h4><div class="rd-tunes">${TUNES.map(t=>`<button type="button" class="big rd-tune" data-t="${t.id}"><span aria-hidden="true">${t.e}</span> ${esc(t.title)}${best(t.id)}</button>`).join("")}</div><div style="margin-top:12px"><b>How long is the level?</b><div class="rd-len" role="group" aria-label="Level length">${[[1,"Once through"],[2,"Medium (about 45 s)"],[3,"Long (about 90 s)"]].map(([v,l])=>`<button type="button" class="chip rd-lenb ${lenV===v?"on":""}" data-len="${v}" aria-pressed="${lenV===v}">${l}</button>`).join("")}</div></div><div class="switch" style="margin-top:12px"><span>Buddy helps with the jumping</span><button type="button" id="rd-assist" class="${assist?"on":""}" aria-pressed="${assist}">${assist?"On":"Off"}</button></div><div class="switch" style="margin-top:8px"><span>Show where to jump</span><button type="button" id="rd-cues" class="${cues?"on":""}" aria-pressed="${cues}">${cues?"On":"Off"}</button></div><button type="button" class="ghost" id="rd-cal" style="margin-top:8px">🎧 Check my sound delay</button><button type="button" class="ghost" id="rd-back" style="margin-top:8px">Back to Play</button></div>`;
  mood("happy");say(a,P,"Pick a tune and let's dash!");
  let as=assist;
  $("#rd-assist").onclick=e=>{as=!as;try{a.D().rhythm.assist=as;a.save()}catch(x){}e.currentTarget.textContent=as?"On":"Off";e.currentTarget.classList.toggle("on",as);e.currentTarget.setAttribute("aria-pressed",String(as))};
  $("#rd-cues").onclick=e=>{const v=!(r.cues==null?true:r.cues);try{a.D().rhythm.cues=v;r.cues=v;a.save()}catch(x){}e.currentTarget.textContent=v?"On":"Off";e.currentTarget.classList.toggle("on",v);e.currentTarget.setAttribute("aria-pressed",String(v))};
  $$(".rd-tune").forEach(b=>b.onclick=()=>{
    let tune;
    if(b.dataset.t)tune=builtToTune(TUNES.find(t=>t.id===b.dataset.t),band,L,tgt);
    else{const s=songs.find(x=>x.id===b.dataset.s);if(!s)return;tune=songToTune(s,band,tgt);if(!tune.events.length){say(a,P,"That song has no melody or bass notes yet. Add some in the Music Studio!");return}}
    dash(root,a,tune,{assist:as});
  });
  const sb=$("#rd-snd");if(sb)sb.onclick=()=>{try{au.setOn(true);au.test()}catch(e){}menu(root,a)};
  $$(".rd-lenb").forEach(b=>b.onclick=()=>{try{a.D().rhythm.len=+b.dataset.len;a.save()}catch(x){}menu(root,a)});
  $("#rd-cal").onclick=()=>calibrate(root,a);
  $("#rd-mk").onclick=()=>{stopAll();try{if(window.GTStudio&&window.GTStudio.open)window.GTStudio.open(null,"play");else a.go("play")}catch(e){a.go("play")}};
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
  s.textContent=".rd-top{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px}.rd-cv{display:block;margin:0 auto;border-radius:16px;touch-action:none;background:#1e1b4b;max-width:100%;box-shadow:0 6px 22px rgba(60,40,160,.35)}.rd-hud{display:flex;justify-content:space-between;font-weight:800;margin:6px 4px}.rd-jump{width:100%;margin-top:6px;padding:16px;font-size:1.4rem;touch-action:manipulation}.rd-hint{margin:6px 0 0}.rd-len{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}.rd-lenb{min-height:44px}.rd-tunes{display:flex;flex-direction:column;gap:8px}.rd-tune{text-align:left}.rd-tune small{font-weight:600;opacity:.8}.rd-tune:focus-visible,.rd-jump:focus-visible{outline:3px solid #fde68a}";
  document.head.appendChild(s);
}
const GAME={id:"rhythmdash",emoji:"🎵",title:"Rhythm Dash",skill:"Rhythm and timing",run:menu};
window.GTGames=window.GTGames||[];
{const i=window.GTGames.findIndex(x=>x.id===GAME.id);if(i>=0)window.GTGames[i]=GAME;else window.GTGames.push(GAME)}
window.GTRhythm={_t:{TUNES,THEMES,LANES,laneOf,songToTune,legacyToTune,builtToTune},open:menu};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",css);else css();
})();
