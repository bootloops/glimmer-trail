/* Glimmer Trail: Music Studio. The song maker gets its own place to live, and grows up.
   - Open it from Play (Game Room tile "Music Studio"), from the Pet House music box ("Make a song"), or from the Music tab in the Pet House menu,
     which is now a small door to the studio instead of the whole song maker squeezed into a pop-up.
   - Four expandable bars, one for each part of the song: Melody, Harmony, Bass and Drums. Tap a bar to open it and see its note grid.
     Each bar has its own instrument, loudness, high or low, and how long notes ring. Mute a part from its header without opening it.
   - Songs can be 1 to 8 bars long (Seedlings 2, Sprouts 4, Explorers 8). Add a bar (empty or a copy of the last one) with the + buttons.
   - Tempo slider, six note sets (Easy 5, Happy, Rainbow, Sleepy, Solfeggio and Gentle), a bouncy feel and a dreamy echo.
   - Helpers for every age: Surprise me (a tune made from the notes of your set), Fill for me (chords, bass, beats), drum beats to pick from,
     Undo and Redo, a draft that is kept if you leave, and starting from the built-in tunes of the music box.
   - Sound: eight gentle instruments and four soft drums made with the same audio engine, a soft limiter, and the same "Soft sounds" and volume
     settings as the rest of the app. If sounds are off, it asks first.
   - Saving: songs go in d.songs like before (up to 12). The old songs still open and play. New songs also store a one-bar melody in the old
     format so Rhythm Dash can still use them. The music box plays the whole song.
   - Plays through GTAudio's audio context. No network, no tracking. Loaded after song.js and jukebox.js. */
(function(){
"use strict";
const A=()=>window.GT_API;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const band=()=>{try{return A().band()}catch(e){return "p"}};
const D=()=>A().D(),save=()=>{try{A().save()}catch(e){}};
const say=t=>{try{if(A().readOn&&A().readOn())A().speak(String(t).replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/gu,""))}catch(e){}};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const MAXSONGS=12,STEPS_BAR=8;
/* ================= the notes ================= */
/* f lists the notes from the top row (highest) to the bottom row (lowest) */
const SCALES={
 easy:{n:"Easy 5",e:"🌈",f:[880,783.99,659.25,587.33,523.25],nm:["A","G","E","D","C"]},
 happy:{n:"Happy",e:"☀️",f:[659.25,587.33,523.25,440,392,329.63,293.66,261.63],nm:["E","D","C","A","G","E","D","C"]},
 rainbow:{n:"Rainbow",e:"🌈",f:[1046.5,987.77,880,783.99,698.46,659.25,587.33,523.25],nm:["C","B","A","G","F","E","D","C"]},
 sleepy:{n:"Sleepy",e:"🌙",f:[587.33,523.25,440,392,329.63,293.66,261.63,220],nm:["D","C","A","G","E","D","C","A"]},
 sol:{n:"Solfeggio",e:"✨",f:[852,741,639,528,417,396],nm:["852","741","639","528","417","396"]},
 gen:{n:"Gentle",e:"🍃",f:[1056,880,792,660,594,528],nm:["1056","880","792","660","594","528"]}
};
const SCALE_ORDER={s:["easy","sol"],p:["easy","happy","sol","gen"],e:["easy","happy","rainbow","sleepy","sol","gen"]};
const ROWC=["#f87171","#fb923c","#facc15","#4ade80","#38bdf8","#818cf8","#c084fc","#f472b6"];
const INST={bell:["🔔","Bell"],harp:["🎼","Harp"],pad:["🌙","Pad"],marimba:["🪵","Marimba"],musicbox:["🎁","Music box"],flute:["🌬️","Flute"],keys:["🎹","Keys"],bass:["🐻","Bass"]};
const TRACKS=[
 {k:"mel",n:"Melody",e:"🎵",insts:["bell","harp","marimba","musicbox","flute","keys"],inst:"bell",hold:1.8,vol:.8,oct:0,note:true},
 {k:"har",n:"Harmony",e:"🌙",insts:["pad","harp","keys","flute","bell"],inst:"pad",hold:3.5,vol:.6,oct:0,note:true},
 {k:"bas",n:"Bass",e:"🐻",insts:["bass","pad","marimba"],inst:"bass",hold:1.8,vol:.8,oct:0,rows:4},
 {k:"drm",n:"Drums",e:"🥁",rows:4,drum:true,vol:.8}
];
const TK=k=>TRACKS.find(t=>t.k===k);
const DRUMS=[["Boom","💥"],["Clap","👏"],["Tick","✨"],["Shake","🥁"]];
const HOLDS=[["Short",.9],["Medium",1.8],["Long",3.5]];
const OCTS=[["Low",-1],["Middle",0],["High",1]];
const nRows=(sc,k)=>{const t=TK(k);return t.rows||SCALES[sc].f.length};
function rowFreq(song,k,r){
  const sc=SCALES[song.scale]||SCALES.easy,tr=song.tr[k];
  if(k==="bas"){const low=sc.f.slice(-4);return (low[r]||low[low.length-1])/2}
  return sc.f[r]*Math.pow(2,tr.oct||0);
}
/* ================= songs ================= */
const grid=(rows,steps)=>Array.from({length:rows},()=>Array(steps).fill(0));
function newSong(sc,bars){
  const s={id:null,name:"",v:2,bpm:100,bars:bars||2,scale:sc||"easy",swing:0,echo:0,tr:{}};
  TRACKS.forEach(t=>{s.tr[t.k]=t.drum?{vol:t.vol,mute:false,g:grid(4,s.bars*STEPS_BAR)}:{inst:t.inst,vol:t.vol,oct:t.oct||0,hold:t.hold,mute:false,g:grid(nRows(s.scale,t.k),s.bars*STEPS_BAR)}});
  return s;
}
const clone=o=>JSON.parse(JSON.stringify(o));
function normalize(s){
  s=s||{};
  const sc=SCALES[s.scale]?s.scale:"easy",bars=clamp(Math.round(s.bars)||2,1,8),n=bars*STEPS_BAR;
  const out=newSong(sc,bars);
  out.id=s.id||null;out.name=String(s.name||"").slice(0,16);out.bpm=clamp(Math.round(s.bpm)||100,50,180);out.swing=s.swing?1:0;out.echo=s.echo?1:0;
  TRACKS.forEach(t=>{
    const src=s.tr&&s.tr[t.k],dst=out.tr[t.k];if(!src)return;
    dst.vol=clamp(+src.vol||t.vol,.2,1);dst.mute=!!src.mute;
    if(!t.drum){dst.inst=INST[src.inst]?src.inst:t.inst;dst.oct=clamp(Math.round(src.oct)||0,-1,1);dst.hold=clamp(+src.hold||t.hold,.5,6)}
    const rows=nRows(sc,t.k);
    for(let r=0;r<rows;r++)for(let c=0;c<n;c++)dst.g[r][c]=src.g&&src.g[r]&&src.g[r][c]?1:0;
  });
  return out;
}
/* a song from the old Song Studio (6 notes, 8 steps) or from the music box */
function fromLegacy(o){
  const s=newSong(o.mode==="gen"?"gen":"sol",1);
  s.id=o.id&&String(o.id).replace(/^u/,"")||null;s.name=String(o.name||"").slice(0,16);
  s.bpm={slow:70,med:100,fast:140}[o.tempo]||100;
  s.tr.mel.inst=INST[o.inst]?o.inst:"bell";
  for(let r=0;r<6;r++)for(let c=0;c<8;c++)s.tr.mel.g[r][c]=o.grid&&o.grid[r]&&o.grid[r][c]?1:0;
  return s;
}
const toStudio=o=>o&&o.v===2?normalize(o):fromLegacy(o||{});
/* what gets stored: the whole song, plus a one-bar melody in the old format for Rhythm Dash and older code */
function toSaved(s){
  const o=clone(s),rows=s.tr.mel.g.length,leg=grid(6,8);
  for(let r=0;r<rows;r++){const lr=rows===6?r:Math.min(5,Math.floor(r*6/rows));for(let c=0;c<8;c++)if(s.tr.mel.g[r][c])leg[lr][c]=1}
  o.grid=leg;o.inst=s.tr.mel.inst;o.tempo=s.bpm<=85?"slow":s.bpm<=120?"med":"fast";o.mode=s.scale==="gen"?"gen":"sol";
  return o;
}
/* ================= the sound ================= */
function noiseBuf(ctx){const n=ctx.sampleRate*1,b=ctx.createBuffer(1,n,ctx.sampleRate),d=b.getChannelData(0);let x=12345;for(let i=0;i<n;i++){x=(x*1664525+1013904223)>>>0;d[i]=(x/4294967296)*2-1}return b}
function chainFor(ctx,song){
  const comp=ctx.createDynamicsCompressor(),master=ctx.createGain();
  master.gain.value=.55;master.connect(comp);comp.connect(ctx.destination);
  const ch={ctx,master,comp,noise:noiseBuf(ctx),out:{}};
  let echoIn=null;
  if(song.echo){
    echoIn=ctx.createGain();echoIn.gain.value=.5;
    const dl=ctx.createDelay(1.5),fb=ctx.createGain(),lp=ctx.createBiquadFilter();
    dl.delayTime.value=Math.min(1.2,60/song.bpm*.75);fb.gain.value=.34;lp.type="lowpass";lp.frequency.value=2000;
    echoIn.connect(dl);dl.connect(lp);lp.connect(fb);fb.connect(dl);lp.connect(master);
  }
  TRACKS.forEach(t=>{
    const g=ctx.createGain();g.gain.value=1;g.connect(master);
    if(echoIn){const s=ctx.createGain();s.gain.value=t.k==="drm"?.12:.5;g.connect(s);s.connect(echoIn)}
    ch.out[t.k]=g;
  });
  return ch;
}
function env(ctx,g,t,a,len,peak){g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,peak),t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+len)}
function osc(ctx,out,type,f,t,a,len,peak,o){
  o=o||{};
  const os=ctx.createOscillator(),g=ctx.createGain(),lp=ctx.createBiquadFilter();
  os.type=type;os.frequency.setValueAtTime(f,t);
  if(o.glide)os.frequency.exponentialRampToValueAtTime(o.glide,t+a+len*.8);
  lp.type="lowpass";lp.frequency.value=o.cut||Math.min(6000,f*5);
  env(ctx,g,t,a,len,peak);
  if(o.vib){const l=ctx.createOscillator(),lg=ctx.createGain();l.frequency.value=5.2;lg.gain.value=f*.012;l.connect(lg);lg.connect(os.frequency);l.start(t);l.stop(t+a+len+.05)}
  os.connect(lp);lp.connect(g);g.connect(out);os.start(t);os.stop(t+a+len+.05);
}
const VOICE={
 bell:(c,o,f,t,L,v)=>{osc(c,o,"sine",f,t,.006,.9+L,v);osc(c,o,"sine",f*2.01,t,.004,.45+L*.5,v*.3);osc(c,o,"sine",f*3.5,t,.003,.22,v*.1)},
 harp:(c,o,f,t,L,v)=>{osc(c,o,"triangle",f,t,.005,.6+L*.5,v);osc(c,o,"sine",f*2,t,.004,.28,v*.25)},
 pad:(c,o,f,t,L,v)=>{osc(c,o,"sine",f*.998,t,.14,L+.6,v*.8);osc(c,o,"sine",f*1.002,t,.14,L+.6,v*.8)},
 marimba:(c,o,f,t,L,v)=>{osc(c,o,"sine",f,t,.004,.28+L*.2,v*1.1);osc(c,o,"sine",f*4,t,.003,.1,v*.25)},
 musicbox:(c,o,f,t,L,v)=>{osc(c,o,"sine",f*2,t,.003,.5+L*.2,v*.8,{cut:7000});osc(c,o,"sine",f*5.4,t,.002,.15,v*.12,{cut:9000})},
 flute:(c,o,f,t,L,v)=>{osc(c,o,"sine",f,t,.07,L+.15,v*.9,{vib:1});osc(c,o,"sine",f*2,t,.09,L*.8,v*.12)},
 keys:(c,o,f,t,L,v)=>{osc(c,o,"triangle",f,t,.008,.45+L*.4,v,{cut:2200});osc(c,o,"sine",f*2,t,.006,.2,v*.2)},
 bass:(c,o,f,t,L,v)=>{osc(c,o,"sine",f,t,.01,.4+L*.4,v*1.3,{cut:500});osc(c,o,"sine",f*2,t,.01,.2,v*.2,{cut:700})}
};
function drum(ctx,out,noise,k,t,v){
  if(k===0){osc(ctx,out,"sine",120,t,.004,.22,v*1.5,{glide:42,cut:600});return}
  const src=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();
  src.buffer=noise;
  if(k===1){f.type="bandpass";f.frequency.value=1500;f.Q.value=.8;env(ctx,g,t,.003,.13,v*1.4)}
  else if(k===2){f.type="highpass";f.frequency.value=7000;env(ctx,g,t,.002,.05,v*1.3)}
  else{f.type="bandpass";f.frequency.value=5200;f.Q.value=1.1;env(ctx,g,t,.01,.12,v*1.3)}
  src.connect(f);f.connect(g);g.connect(out);src.start(t,Math.random()*.5);src.stop(t+.3);
}
function stepEvents(song,s){
  const ev=[];
  TRACKS.forEach(t=>{
    const tr=song.tr[t.k];if(!tr||tr.mute)return;
    tr.g.forEach((row,r)=>{if(row[s])ev.push({k:t.k,r})});
  });
  return ev;
}
/* put one step of the song on the audio timeline */
function scheduleStep(ch,song,s,t){
  const ctx=ch.ctx,dur=60/song.bpm/2,ev=stepEvents(song,s),mx=ev.length>5?5/ev.length:1;
  ev.forEach(e=>{
    const tr=song.tr[e.k],base=.07*clamp(tr.vol,.2,1)*mx;
    if(e.k==="drm")drum(ctx,ch.out.drm,ch.noise,e.r,t,Math.min(.18,base*2.2));
    else{const f=rowFreq(song,e.k,e.r),L=dur*(tr.hold||1.8);(VOICE[tr.inst]||VOICE.bell)(ctx,ch.out[e.k],f,t,L,Math.min(.1,base))}
  });
  return ev.length;
}
const volMul=()=>{try{return [0,.55,1,1.5][A().S().settings.vol||2]||1}catch(e){return 1}};
/* play a song (the studio, the music box and the Pet House door all use this). Returns {stop}. */
function play(song,opts){
  opts=opts||{};song=song.v===2?song:toStudio(song);
  const au=window.GTAudio,on=!!(au&&au.isOn&&au.isOn()),ctx=on&&au.ctx?au.ctx():null;
  let ch=null,step=0,next=0,timer=0,alive=true,ending=false,t0=performance.now()+60,loops=0;
  if(ctx){try{if(ctx.state==="suspended")ctx.resume();ch=chainFor(ctx,song);ch.master.gain.value=.55*volMul();next=ctx.currentTime+.06}catch(e){ch=null}}
  const fire=(i,any,n,ms)=>setTimeout(()=>{if(alive&&opts.onStep)opts.onStep(i,any,n)},Math.max(0,ms));
  const tick=()=>{
    if(!alive||ending)return;
    const dur=60/song.bpm/2,n=song.bars*STEPS_BAR;
    while(ch?next<ctx.currentTime+.16:performance.now()+160>t0){
      const i=step%n,sw=(i%2&&song.swing)?dur*.3:0;
      let any=0;
      if(ch)any=scheduleStep(ch,song,i,next+sw);else any=stepEvents(song,i).length;
      fire(i,any,n,ch?(next+sw-ctx.currentTime)*1000:t0+sw*1000-performance.now());
      if(ch)next+=dur;else t0+=dur*1000;
      step++;
      if(step%n===0){loops++;if(opts.onLoop)opts.onLoop(loops);if(!opts.loop){ending=true;clearInterval(timer);const wait=(ch?(next-ctx.currentTime):(t0-performance.now())/1000)*1000+500;setTimeout(()=>{if(!alive)return;alive=false;if(opts.onEnd)opts.onEnd();dispose()},Math.max(0,wait));return}}
    }
  };
  const dispose=()=>{if(ch){const m=ch;ch=null;setTimeout(()=>{try{m.master.disconnect()}catch(e){}},1800)}};
  timer=setInterval(tick,28);tick();
  return {stop(){if(!alive&&!ch)return;alive=false;ending=true;clearInterval(timer);if(ch){try{ch.master.gain.setTargetAtTime(.0001,ctx.currentTime,.05)}catch(e){}}dispose()},song,get running(){return alive}};
}
/* render a song off-line (used for checking the sound) */
function render(song,steps,sr){
  const OC=window.OfflineAudioContext||window.webkitOfflineAudioContext;sr=sr||22050;
  const dur=60/song.bpm/2,secs=steps*dur+2,ctx=new OC(1,Math.ceil(secs*sr),sr);
  const ch=chainFor(ctx,song);
  for(let i=0;i<steps;i++)scheduleStep(ch,song,i%(song.bars*STEPS_BAR),.05+i*dur+((i%2&&song.swing)?dur*.3:0));
  return ctx.startRendering();
}
/* ================= helpers that write notes ================= */
const rootRow=sc=>SCALES[sc].f.length-1;
function surprise(song){
  const tr=song.tr.mel,rows=tr.g.length,n=song.bars*STEPS_BAR;
  tr.g=grid(rows,n);
  let idx=rootRow(song.scale)-Math.floor(Math.random()*Math.min(3,rows));
  const bar=[];
  for(let b=0;b<song.bars;b++){
    const mirror=b>=2&&b%2===0?b-2:-1;
    for(let c=0;c<STEPS_BAR;c++){
      const col=b*STEPS_BAR+c;
      if(mirror>=0){for(let r=0;r<rows;r++)tr.g[r][col]=tr.g[r][col-2*STEPS_BAR]}
      else{
        const strong=c%2===0,p=strong?.8:.3;
        if(Math.random()<p){idx=clamp(idx+[-2,-1,-1,0,1,1,2][Math.floor(Math.random()*7)],0,rows-1);tr.g[idx][col]=1}
      }
    }
  }
  const last=song.bars*STEPS_BAR-STEPS_BAR;
  for(let r=0;r<rows;r++)tr.g[r][last+STEPS_BAR-2]=0;tr.g[rootRow(song.scale)][last+STEPS_BAR-2]=1;
}
function fillHarmony(song){
  const tr=song.tr.har,rows=tr.g.length;tr.g=grid(rows,song.bars*STEPS_BAR);
  const root=rows-1,third=Math.max(0,rows-3),fifth=Math.max(0,rows-(rows>5?4:3));
  for(let b=0;b<song.bars;b++){const c=b*STEPS_BAR;tr.g[root][c]=1;tr.g[third][c]=1;if(b%2===1)tr.g[fifth][c+4]=1}
}
function fillBass(song){
  const tr=song.tr.bas;tr.g=grid(4,song.bars*STEPS_BAR);
  for(let b=0;b<song.bars;b++){const c=b*STEPS_BAR;tr.g[3][c]=1;tr.g[b%2?1:2][c+4]=1}
}
const BEATS={
 heart:["Heartbeat",[[0,4],[],[],[]]],
 march:["Marching",[[0,4],[2,6],[],[]]],
 dance:["Dance",[[0,3,4,7],[2,6],[1,3,5,7],[]]],
 rain:["Rain",[[0],[],[],[1,2,3,5,6,7]]],
 bounce:["Bounce",[[0,2,4,6],[],[],[1,3,5,7]]]
};
function fillBeat(song,key){
  const tr=song.tr.drm,pat=BEATS[key][1];tr.g=grid(4,song.bars*STEPS_BAR);
  pat.forEach((cols,r)=>{for(let b=0;b<song.bars;b++)cols.forEach(c=>{tr.g[r][b*STEPS_BAR+c]=1})});
}
function resize(song,bars,copy){
  const n=bars*STEPS_BAR,old=song.bars*STEPS_BAR;
  TRACKS.forEach(t=>{
    const tr=song.tr[t.k];
    tr.g=tr.g.map(row=>{const r=row.slice(0,n);while(r.length<n)r.push(copy&&bars>song.bars?row[r.length-STEPS_BAR]||0:0);return r});
  });
  song.bars=bars;
}
function setScale(song,sc){
  const from=SCALES[song.scale].f.length,to=SCALES[sc].f.length;
  TRACKS.filter(t=>t.note).forEach(t=>{
    const tr=song.tr[t.k],n=song.bars*STEPS_BAR,ng=grid(to,n);
    tr.g.forEach((row,r)=>{const nr=from===to?r:Math.round(r*(to-1)/Math.max(1,from-1));row.forEach((v,c)=>{if(v)ng[nr][c]=1})});
    tr.g=ng;
  });
  song.scale=sc;
}
const countNotes=tr=>tr.g.reduce((a,r)=>a+r.reduce((x,y)=>x+(y?1:0),0),0);
const maxBars=()=>({s:2,p:4,e:8}[band()]||4);
/* ================= the screen ================= */
function css(){
  if($("#ms-css"))return;
  const s=document.createElement("style");s.id="ms-css";
  s.textContent=`
.ms{max-width:760px;margin:0 auto;position:relative;--cw:34px;width:100%}
.ms *,.ms *::before,.ms *::after{box-sizing:border-box}
.ms-s{--cw:44px}
.ms .card{margin:10px 0}
.ms-top{display:flex;flex-direction:column;gap:10px;width:100%;overflow:hidden}
.ms-pr{display:flex;align-items:center;gap:10px}
.ms-pet{font-size:2.2rem;line-height:1;background:#f3e8ff;border:0;border-radius:50%;width:56px;height:56px;display:flex;align-items:center;justify-content:center;flex:0 0 auto}
.ms-pet.hop{animation:msHop .24s ease-out}
@keyframes msHop{0%{transform:translateY(0)}50%{transform:translateY(-8px) scale(1.06)}100%{transform:translateY(0)}}
.ms-tr{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.ms-tr .big{flex:1 1 130px;margin:0;min-height:52px}
.ms-tr .ghost{min-height:48px;padding:6px 12px}
.ms-tr .ghost.on{background:#ede9fe;border-color:#7c3aed}
.ms-barsel{display:inline-flex;align-items:center;gap:6px;font-weight:800}
.ms-nm{display:flex;flex-wrap:wrap;gap:8px;align-items:stretch;width:100%}
.ms .ms-nm input{flex:1 1 160px;min-width:0;width:auto;max-width:100%;height:52px;margin:0;padding:0 14px;font-size:1.1rem;border:2px solid #a78bfa;border-radius:14px;background:#fff;color:inherit;display:block}
.ms .ms-nm .big{flex:0 0 auto;width:auto;min-width:120px;max-width:100%;height:52px;margin:0;padding:0 18px;display:flex;align-items:center;justify-content:center}
.ms-offer{text-align:left}
.ms-bar{background:#fff;border:2px solid #e5e7eb;border-radius:16px;margin:10px 0;overflow:hidden}
.ms-bar.open{border-color:#a78bfa}
.ms-hd{display:flex;align-items:center;gap:6px}
.ms-tg{flex:1;min-width:0;display:flex;align-items:center;gap:10px;background:none;border:0;padding:12px;text-align:left;font:inherit;color:inherit;cursor:pointer;min-height:60px}
.ms-ico{font-size:1.7rem;flex:0 0 auto}
.ms-tt{flex:1;min-width:0;display:flex;flex-direction:column}.ms-tt b{font-size:1.05rem}.ms-tt small{opacity:.7;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ms-car{font-size:1.2rem;transition:transform .2s}.ms-bar.open .ms-car{transform:rotate(180deg)}
.ms-mute{background:none;border:2px solid #e5e7eb;border-radius:12px;min-width:48px;min-height:48px;font-size:1.3rem;margin-right:8px;cursor:pointer}
.ms-mute.on{background:#fee2e2;border-color:#f87171}
.ms-mini{display:flex;align-items:flex-end;gap:1px;height:14px;margin-top:3px}.ms-mini i{display:block;width:3px;background:#a78bfa;border-radius:1px;min-height:2px}
.ms-body{padding:4px 12px 14px;border-top:1px solid #eee}
.ms-body[hidden]{display:none}
.ms-row{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:8px 0}
.ms-row>label,.ms-lab{font-weight:800;font-size:.9rem;min-width:70px}
.ms-row .chip{min-height:44px;padding:6px 12px}
.ms-sl{flex:1 1 140px;min-width:120px;accent-color:#7c3aed;height:34px}
.ms-roll{overflow-x:auto;overflow-y:hidden;-webkit-overflow-scrolling:touch;border:1px solid #e5e7eb;border-radius:12px;padding:6px 0;background:#fafafa;margin-top:8px}
.ms-rw{display:flex;align-items:center;width:max-content}
.ms-lbl{position:sticky;left:0;z-index:2;width:50px;flex:0 0 50px;font-size:.78rem;font-weight:800;text-align:center;background:#fafafa;padding:0 2px}
.ms-c{flex:0 0 auto;width:var(--cw);height:var(--cw);margin:2px 1px;border-radius:9px;border:2px solid #e5e7eb;background:#fff;padding:0;cursor:pointer}
.ms-c.b0{margin-left:8px}
.ms-c.hb{border-color:#d4d4d8}
.ms-c.on{background:var(--rc,#818cf8);border-color:var(--rc,#818cf8);box-shadow:inset 0 -3px 0 rgba(0,0,0,.18)}
.ms-c.now{outline:3px solid #7c3aed;outline-offset:-1px}
.ms-c.now:not(.on){background:#ede9fe}
.ms-hdr{display:flex;width:max-content;font-size:.7rem;opacity:.7}.ms-hdr span{flex:0 0 calc(var(--cw) + 2px);text-align:center;white-space:nowrap;overflow:visible}.ms-hdr .ms-lbl{background:transparent}
.ms-sub{font-size:.85rem;opacity:.75;margin:4px 0}
.ms-song{display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding:8px 0;border-bottom:1px solid #eee}
.ms-song b{flex:1 1 120px}
.ms-song .ghost{min-height:44px;padding:4px 10px}
.ms-msg{min-height:1.4em;font-weight:700}
.ms-nudge{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
@media (prefers-reduced-motion:reduce){.ms-pet.hop{animation:none}.ms-car{transition:none}}
body.reduce .ms-pet.hop{animation:none}
/* Interstellar+: a dark studio that matches the rest of the theme, with readable text */
body.tier-i .ms{color:#eceeff}
body.tier-i .ms .muted,body.tier-i .ms small{color:#b9c0f0;opacity:1}
body.tier-i .ms .card{background:rgba(16,20,58,.94);border:1px solid rgba(139,123,255,.4);color:#eceeff}
body.tier-i .ms-pet{background:rgba(255,255,255,.12)}
body.tier-i .ms .ms-nm input{background:#0b0f33;color:#eceeff;border-color:#8b7bff}
body.tier-i .ms .ms-nm input::placeholder{color:#8f98d8}
body.tier-i .ms-bar{background:rgba(16,20,58,.94);border-color:rgba(139,123,255,.4)}
body.tier-i .ms-bar.open{border-color:#8b7bff;box-shadow:0 0 0 1px rgba(139,123,255,.35),0 6px 22px rgba(60,40,200,.25)}
body.tier-i .ms-body{border-top-color:rgba(139,123,255,.3)}
body.tier-i .ms-tt small,body.tier-i .ms-sub,body.tier-i .ms-hdr{opacity:1;color:#b9c0f0}
body.tier-i .ms-mute{border-color:rgba(139,123,255,.5);color:#eceeff}
body.tier-i .ms-mute.on{background:rgba(248,113,113,.25);border-color:#f87171}
body.tier-i .ms-mini i{background:#8b7bff}
body.tier-i .ms-roll{background:rgba(6,8,30,.9);border-color:rgba(139,123,255,.4)}
body.tier-i .ms-lbl{background:#0b0f33;color:#d8dcff}
body.tier-i .ms-c{background:rgba(255,255,255,.07);border-color:rgba(165,155,255,.4)}
body.tier-i .ms-c.hb{border-color:rgba(165,155,255,.7)}
body.tier-i .ms-c.on{background:var(--rc,#818cf8);border-color:#fff;box-shadow:0 0 8px var(--rc,#818cf8)}
body.tier-i .ms-c.now{outline-color:#37e0ff}
body.tier-i .ms-c.now:not(.on){background:rgba(55,224,255,.22)}
body.tier-i .ms .chip{background:rgba(255,255,255,.08);color:#eceeff;border:2px solid rgba(139,123,255,.45)}
body.tier-i .ms .chip.on{background:#4b3fd8;border-color:#a79bff;color:#fff}
body.tier-i .ms .ghost{background:rgba(255,255,255,.08);color:#eceeff;border:2px solid rgba(139,123,255,.5)}
body.tier-i .ms .ghost.on{background:#4b3fd8;border-color:#a79bff}
body.tier-i .ms .ghost:disabled{opacity:.4}
body.tier-i .ms-song{border-bottom-color:rgba(139,123,255,.3)}
body.tier-i .ms .nudge{background:rgba(255,255,255,.08);color:#eceeff;border:1px solid rgba(139,123,255,.4)}
body.tier-i .ms-sl{accent-color:#8b7bff}
`;
  document.head.appendChild(s);
}
let PENDING=null,FROM="play";
function run(root,a){
  css();
  const b=band(),seed=b==="s",from=FROM;FROM="play";
  const U=()=>{const d=D();d.studio=d.studio||{};return d.studio};
  let S={song:null,player:null,step:-1,open:{mel:true},undo:[],redo:[],loop:true,msg:"",sure:"",lastSaved:""};
  const prof=()=>{try{return a.prof()}catch(e){return {name:"friend",avatar:"🦉"}}};
  const songs=()=>{const d=D();if(!Array.isArray(d.songs))d.songs=[];return d.songs};
  /* start from: a chosen song, a draft, or a fresh one */
  if(PENDING){S.song=toStudio(PENDING);PENDING=null}
  else if(U().draft){try{S.song=normalize(U().draft)}catch(e){}}
  if(!S.song)S.song=newSong(seed?"easy":"happy",seed?1:2);
  if(seed){S.open={mel:true}}
  const seenMap=()=>{const d=D();d.guideSeen=d.guideSeen||{};return d.guideSeen};
  const guideOn=()=>{try{const g=(A().S().settings.glim||{}).guide||{};return g.auto!==false&&(A().S().settings.glim||{}).mode!=="off"}catch(e){return true}};
  if(window.GTGuide&&window.GTGuide.startTour&&guideOn()){const g=seenMap();if(!g.studio&&(g.studio_o||0)<2){S.offer=true}}
  /* the app's own game screen draws the Back button and the title; Back goes where the studio was opened from */
  const pbo=document.getElementById("pb");
  if(pbo){pbo.onclick=()=>{stopP();try{a.go(from==="pet"?"pet":"play")}catch(e){}};pbo.setAttribute("aria-label",from==="pet"?"Back to your pet":"Back to Play")}
  const snap=()=>{S.undo.push(JSON.stringify(S.song));if(S.undo.length>40)S.undo.shift();S.redo=[]};
  let dt=0;const draft=()=>{clearTimeout(dt);dt=setTimeout(()=>{try{U().draft=clone(S.song);save()}catch(e){}},500)};
  const stopP=()=>{if(S.player){S.player.stop();S.player=null}S.step=-1;$$(".ms-c.now",root).forEach(x=>x.classList.remove("now"));const pb=$("#ms-play",root);if(pb)pb.textContent="▶ Play"};
  const msg=t=>{S.msg=t;const m=$("#ms-msg",root);if(m)m.textContent=t};
  const hop=()=>{const p=$("#ms-pet",root);if(!p)return;p.classList.remove("hop");void p.offsetWidth;p.classList.add("hop")};
  const tracks=()=>TRACKS.filter(t=>!(seed&&(t.k==="har"||t.k==="bas")));
  const rowLabel=(k,r)=>{const sc=SCALES[S.song.scale];if(k==="drm")return DRUMS[r][1]+" "+DRUMS[r][0];if(k==="bas"){const low=sc.nm.slice(-4);return low[r]}return sc.nm[r]};
  const rowColor=(k,r)=>{const rows=S.song.tr[k].g.length;return ROWC[Math.min(7,k==="drm"?r*2:Math.round(r*7/Math.max(1,rows-1)))]};
  function mini(tr){
    const n=tr.g[0].length,step=Math.max(1,Math.ceil(n/32)),out=[];
    for(let c=0;c<n;c+=step){let h=0;for(let r=0;r<tr.g.length;r++)for(let k=0;k<step;k++)if(tr.g[r][c+k])h++;out.push(`<i style="height:${Math.min(14,2+h*4)}px;opacity:${h?1:.25}"></i>`)}
    return `<span class="ms-mini" aria-hidden="true">${out.join("")}</span>`;
  }
  function rollHTML(t){
    const song=S.song,tr=song.tr[t.k],n=song.bars*STEPS_BAR;
    const head=`<div class="ms-hdr"><span class="ms-lbl" style="flex-basis:50px"></span>${Array.from({length:n},(_,c)=>`<span style="${c%STEPS_BAR===0?"margin-left:8px;":""}">${c%STEPS_BAR===0?"Bar "+(c/STEPS_BAR+1):(c%2===0?c%STEPS_BAR/2+1:"·")}</span>`).join("")}</div>`;
    const rows=tr.g.map((row,r)=>`<div class="ms-rw"><span class="ms-lbl">${esc(rowLabel(t.k,r))}</span>${row.map((v,c)=>`<button type="button" class="ms-c ${c%STEPS_BAR===0?"b0":""} ${c%2===0?"hb":""} ${v?"on":""}" style="--rc:${rowColor(t.k,r)}" data-t="${t.k}" data-r="${r}" data-c="${c}" aria-pressed="${!!v}" aria-label="${esc(t.n+" "+rowLabel(t.k,r)+", bar "+(Math.floor(c/STEPS_BAR)+1)+", step "+(c%STEPS_BAR+1))}"></button>`).join("")}</div>`).join("");
    return `<div class="ms-roll" data-roll="${t.k}"><div class="ms-sub" style="padding-left:56px">${t.drum?"Tap squares to place a beat.":"Tap squares to place notes. Higher rows sound higher."}</div>${head}${rows}</div>`;
  }
  function bodyHTML(t){
    const tr=S.song.tr[t.k];let h="";
    if(!t.drum){
      h+=`<div class="ms-row"><span class="ms-lab">Sound</span>${t.insts.map(i=>`<button type="button" class="chip ${tr.inst===i?"on":""}" data-act="inst" data-t="${t.k}" data-v="${i}">${INST[i][0]} ${INST[i][1]}</button>`).join("")}</div>`;
    }
    h+=`<div class="ms-row"><span class="ms-lab">Loudness</span><span aria-hidden="true">🔈</span><input class="ms-sl" type="range" min="1" max="5" step="1" value="${Math.round(tr.vol*5)}" data-act="vol" data-t="${t.k}" aria-label="${esc(t.n)} loudness"><span aria-hidden="true">🔊</span></div>`;
    if(t.note&&!seed){
      h+=`<div class="ms-row"><span class="ms-lab">Pitch</span>${OCTS.map(([l,v])=>`<button type="button" class="chip ${tr.oct===v?"on":""}" data-act="oct" data-t="${t.k}" data-v="${v}">${l}</button>`).join("")}</div>`;
    }
    if(!t.drum&&!seed){
      h+=`<div class="ms-row"><span class="ms-lab">Notes ring</span>${HOLDS.map(([l,v])=>`<button type="button" class="chip ${Math.abs(tr.hold-v)<.01?"on":""}" data-act="hold" data-t="${t.k}" data-v="${v}">${l}</button>`).join("")}</div>`;
    }
    const help=[];
    if(t.k==="mel")help.push(["surprise","✨ Surprise me"]);
    if(t.k==="har")help.push(["fillhar","✨ Fill for me"]);
    if(t.k==="bas")help.push(["fillbas","✨ Fill for me"]);
    if(t.k==="drm")Object.keys(BEATS).forEach(k=>help.push(["beat:"+k,"🥁 "+BEATS[k][0]]));
    help.push(["clear","🧹 Clear"]);
    h+=`<div class="ms-row"><span class="ms-lab">Helpers</span>${help.map(([k,l])=>`<button type="button" class="chip" data-act="${k}" data-t="${t.k}">${l}</button>`).join("")}</div>`;
    return h+rollHTML(t);
  }
  function barHTML(t){
    const tr=S.song.tr[t.k],open=!!S.open[t.k],cnt=countNotes(tr);
    const sub=(t.drum?"Beats":INST[tr.inst][1])+" · "+(cnt?cnt+(cnt===1?" note":" notes"):"empty")+(tr.mute?" · muted":"");
    return `<section class="ms-bar ${open?"open":""}" data-bar="${t.k}"><div class="ms-hd"><button type="button" class="ms-tg" data-act="toggle" data-t="${t.k}" aria-expanded="${open}" aria-controls="ms-b-${t.k}"><span class="ms-ico" aria-hidden="true">${t.e}</span><span class="ms-tt"><b>${t.n}</b><small>${esc(sub)}</small>${mini(tr)}</span><span class="ms-car" aria-hidden="true">▾</span></button><button type="button" class="ms-mute ${tr.mute?"on":""}" data-act="mute" data-t="${t.k}" aria-pressed="${!!tr.mute}" aria-label="${tr.mute?"Unmute":"Mute"} ${esc(t.n)}">${tr.mute?"🔇":"🔈"}</button></div><div class="ms-body" id="ms-b-${t.k}" ${open?"":"hidden"}>${open?bodyHTML(t):""}</div></section>`;
  }
  function settingsHTML(){
    const s=S.song,open=!!S.open.set,chip=(on,attr,l)=>`<button type="button" class="chip ${on?"on":""}" ${attr}>${l}</button>`;
    return `<section class="ms-bar ${open?"open":""}" data-bar="set"><div class="ms-hd"><button type="button" class="ms-tg" data-act="toggle" data-t="set" aria-expanded="${open}" aria-controls="ms-b-set"><span class="ms-ico" aria-hidden="true">⚙️</span><span class="ms-tt"><b>Song settings</b><small>${s.bpm} beats a minute · ${SCALES[s.scale].n} · ${s.bars} ${s.bars===1?"bar":"bars"}</small></span><span class="ms-car" aria-hidden="true">▾</span></button></div><div class="ms-body" id="ms-b-set" ${open?"":"hidden"}>${open?`
      <div class="ms-row"><span class="ms-lab">Speed</span><span aria-hidden="true">🐢</span><input class="ms-sl" id="ms-bpm" type="range" min="60" max="160" step="5" value="${s.bpm}" aria-label="Speed"><span aria-hidden="true">🐇</span><b id="ms-bpmv">${s.bpm}</b></div>
      <div class="ms-row"><span class="ms-lab">Notes</span>${SCALE_ORDER[b].map(k=>chip(s.scale===k,`data-act="scale" data-v="${k}"`,SCALES[k].e+" "+SCALES[k].n)).join("")}</div>
      <div class="ms-row"><span class="ms-lab">Feel</span>${chip(!s.swing,'data-act="swing" data-v="0"',"Steady")}${chip(!!s.swing,'data-act="swing" data-v="1"',"Bouncy")}${chip(!!s.echo,'data-act="echo"',"✨ Dreamy echo")}</div>`:""}</div></section>`;
  }
  function songsHTML(){
    const open=!!S.open.songs,mine=songs(),J=(window.GTJuke&&window.GTJuke.BUILTIN)||[];
    const row=(id,name,kind,extra)=>`<div class="ms-song"><b>${esc(name)}</b><button type="button" class="ghost" data-act="splay" data-id="${esc(id)}" data-k="${kind}" aria-label="Play ${esc(name)}">▶</button><button type="button" class="ghost" data-act="sedit" data-id="${esc(id)}" data-k="${kind}" aria-label="${kind==="b"?"Remix":"Edit"} ${esc(name)}">${kind==="b"?"🎛 Remix":"✏️ Edit"}</button>${kind==="u"?`<button type="button" class="ghost" data-act="sdel" data-id="${esc(id)}" aria-label="Delete ${esc(name)}">${S.sure===id?"Delete?":"🗑"}</button>`:""}</div>`;
    return `<section class="ms-bar ${open?"open":""}" data-bar="songs"><div class="ms-hd"><button type="button" class="ms-tg" data-act="toggle" data-t="songs" aria-expanded="${open}" aria-controls="ms-b-songs"><span class="ms-ico" aria-hidden="true">📂</span><span class="ms-tt"><b>My songs</b><small>${mine.length} saved${J.length?" · "+J.length+" tunes to remix":""}</small></span><span class="ms-car" aria-hidden="true">▾</span></button></div><div class="ms-body" id="ms-b-songs" ${open?"":"hidden"}>${open?`${mine.length?mine.map(s=>row(s.id,s.name,"u")).join(""):'<p class="muted">No songs yet. Make one and tap Save!</p>'}${J.length?`<div class="ms-sub" style="margin-top:10px">Start from a tune</div>${J.map(s=>row(s.id,s.name,"b")).join("")}`:""}`:""}</div></section>`;
  }
  function html(){
    const p=prof(),s=S.song,au=window.GTAudio,off=!(au&&au.isOn&&au.isOn()),maxB=maxBars();
    return `<div class="ms ${seed?"ms-s":""}" id="ms-root">
    <div class="card ms-top">${S.offer?`<div class="nudge ms-offer" role="dialog" aria-label="Glim offers a tour"><b>👋 Want a quick tour of the Music Studio?</b><div class="ms-row" style="margin:6px 0 0"><button type="button" class="big" id="ms-tour-yes" style="margin:0;flex:1 1 140px">Show me! ✨</button><button type="button" class="ghost" id="ms-tour-no">Not now</button></div></div>`:""}${off?`<div class="nudge ms-nudge">🔇 Sounds are off. <button type="button" class="ghost" id="ms-snd">Turn sounds on</button></div>`:""}
    <div class="ms-pr"><button type="button" class="ms-pet" id="ms-pet" aria-label="Tap ${esc(p.name)}">${p.avatar}</button><div><b>Make a song for ${esc(p.name)}</b><br><small class="muted ms-msg" id="ms-msg" role="status" aria-live="polite">${esc(S.msg||"Open a bar and tap squares to make music.")}</small></div></div>
    <div class="ms-tr"><button type="button" class="big teal" id="ms-play">${S.player?"⏹ Stop":"▶ Play"}</button><button type="button" class="ghost ${S.loop?"on":""}" id="ms-loop" aria-pressed="${S.loop}" aria-label="Repeat">🔁 Repeat</button><button type="button" class="ghost" id="ms-undo" aria-label="Undo" ${S.undo.length?"":"disabled"}>↶</button><button type="button" class="ghost" id="ms-redo" aria-label="Redo" ${S.redo.length?"":"disabled"}>↷</button></div>
    <div class="ms-tr"><span class="ms-barsel">Bars <button type="button" class="ghost" id="ms-less" aria-label="One bar shorter" ${s.bars<=1?"disabled":""}>−</button><b id="ms-bn">${s.bars}</b><button type="button" class="ghost" id="ms-more" aria-label="Add an empty bar" ${s.bars>=maxB?"disabled":""}>＋</button><button type="button" class="ghost" id="ms-copy" aria-label="Add a copy of the last bar" ${s.bars>=maxB?"disabled":""}>＋ Copy</button></span><button type="button" class="ghost" id="ms-new">🆕 New</button><button type="button" class="ghost" id="ms-mysongs">📂 My songs (${songs().length})</button><button type="button" class="ghost" id="ms-tour" aria-label="Show me how to use the Music Studio">❓ Show me how</button></div>
    <div class="ms-nm"><input id="ms-name" type="text" maxlength="16" placeholder="Name your song" value="${esc(s.name)}" autocomplete="off"><button type="button" class="big" id="ms-save" style="margin:0;flex:0 0 auto;min-width:110px">💾 Save</button>${s.id?'<button type="button" class="ghost" id="ms-savenew" style="min-height:52px">➕ Save as new</button>':""}</div></div>
    ${songsHTML()}${tracks().map(barHTML).join("")}${settingsHTML()}
    <p class="muted" style="font-size:.8rem">The notes are gentle and bell-like. The Solfeggio set uses the traditional tone frequencies; we use them for how they sound, and there is no scientific proof that any one tone heals.</p></div>`;
  }
  function draw(){const y=window.scrollY;root.innerHTML=html();bind();window.scrollTo(0,y)}
  /* ---- changing the song ---- */
  const edit=fn=>{snap();fn();draft();};
  function cellSet(el,on){
    const t=el.dataset.t,r=+el.dataset.r,c=+el.dataset.c,tr=S.song.tr[t];
    tr.g[r][c]=on?1:0;el.classList.toggle("on",!!on);el.setAttribute("aria-pressed",String(!!on));
  }
  function preview(t,r){
    const au=window.GTAudio;if(!au||!au.isOn())return;
    try{
      const ctx=au.ctx();if(!ctx)return;if(ctx.state==="suspended")ctx.resume();
      const song=S.song,ch=chainFor(ctx,Object.assign({},song,{echo:0}));ch.master.gain.value=.55*volMul();
      const tr=song.tr[t],now=ctx.currentTime+.01;
      if(t==="drm")drum(ctx,ch.out.drm,ch.noise,r,now,.08*tr.vol);else(VOICE[tr.inst]||VOICE.bell)(ctx,ch.out[t],rowFreq(song,t,r),now,60/song.bpm/2*(tr.hold||1.8),.07*tr.vol);
      setTimeout(()=>{try{ch.master.disconnect()}catch(e){}},3500);
    }catch(e){}
  }
  function startPlay(){
    const au=window.GTAudio;
    if(!au||!au.isOn||!au.isOn()){msg("Sounds are off. Tap “Turn sounds on” first.");return}
    if(!tracks().some(t=>countNotes(S.song.tr[t.k])&&!S.song.tr[t.k].mute)){msg("Tap some squares first!");return}
    stopP();
    let rewarded=false;
    S.player=play(S.song,{loop:S.loop,
      onStep:(i,any)=>{
        S.step=i;
        $$(".ms-c.now",root).forEach(x=>x.classList.remove("now"));
        $$('.ms-c[data-c="'+i+'"]',root).forEach(x=>x.classList.add("now"));
        $$(".ms-roll",root).forEach(rl=>{const c=rl.querySelector('.ms-c[data-c="'+i+'"]');if(c){const L=c.offsetLeft,w=rl.clientWidth;if(L<rl.scrollLeft+54||L>rl.scrollLeft+w-60)rl.scrollLeft=Math.max(0,L-70)}});
        if(any)hop();
      },
      onLoop:()=>{if(!rewarded){rewarded=true;try{const P=window.GTPet&&window.GTPet.P&&window.GTPet.P();if(P){P.t.fun=Date.now();P.bond=(P.bond||0)+1;save()}}catch(e){}msg(prof().name+" loved your song! 💛");try{if(window.GTLog)window.GTLog.add("song_play",S.song.name||"a new song")}catch(e){}}},
      onEnd:()=>{S.player=null;S.step=-1;$$(".ms-c.now",root).forEach(x=>x.classList.remove("now"));const pb=$("#ms-play",root);if(pb)pb.textContent="▶ Play"}});
    const pb=$("#ms-play",root);if(pb)pb.textContent="⏹ Stop";
  }
  function saveSong(asNew){
    const name=(($("#ms-name",root)||{}).value||S.song.name||"").trim().slice(0,16);
    if(!tracks().some(t=>countNotes(S.song.tr[t.k]))){msg("Make a song first!");return}
    if(!name){msg("Give your song a name.");const n=$("#ms-name",root);if(n)n.focus();return}
    S.song.name=name;
    const list=songs();let i=S.song.id?list.findIndex(x=>x.id===S.song.id):-1;
    /* a new name (or Save as new) makes a new song and keeps the old one; only the same name updates the song you opened */
    if(i>=0&&(asNew===true||String(list[i].name||"").trim().toLowerCase()!==name.toLowerCase())){i=-1;S.song.id=null}
    let nm=name;
    if(i<0){const taken=n=>list.some(x=>String(x.name||"").trim().toLowerCase()===n.toLowerCase());let k=2;while(taken(nm)&&k<30){const suf=" "+k;nm=name.slice(0,16-suf.length)+suf;k++}}
    S.song.name=nm;const saved=toSaved(S.song);
    {const ni=$("#ms-name",root);if(ni)ni.value=nm}
    if(i>=0){saved.id=S.song.id;list[i]=saved}
    else{
      if(list.length>=MAXSONGS){msg("You have "+MAXSONGS+" songs. Delete one to save another.");return}
      S.song.id="s"+Date.now().toString(36)+Math.floor(Math.random()*1296).toString(36);saved.id=S.song.id;list.push(saved);
    }
    try{delete U().draft}catch(e){}
    save();try{if(window.GTLog)window.GTLog.add("song_save",name,{v:2})}catch(e){}
    try{a.toast("Saved \""+name+"\" 🎵")}catch(e){}
    S.lastSaved=nm;
    msg((i>=0?"Updated \"":"Saved a new song: \"")+nm+"\". Tap New to start another; your songs stack up in My songs.");
    draw();
  }
  function openSong(o){stopP();S.song=toStudio(o);S.undo=[];S.redo=[];S.open={mel:true};try{delete U().draft}catch(e){}draw();msg("Opened \""+(S.song.name||"a tune")+"\".")}
  /* ---- wiring ---- */
  function bind(){
    const q=s=>$(s,root);
    const tb=q("#ms-tour");if(tb)tb.onclick=()=>tour();
    const ty=q("#ms-tour-yes");if(ty)ty.onclick=()=>{S.offer=false;tour()};
    const tn=q("#ms-tour-no");if(tn)tn.onclick=()=>{S.offer=false;draw()};
    const sn=q("#ms-snd");if(sn)sn.onclick=()=>{try{window.GTAudio.setOn(true);window.GTAudio.test()}catch(e){}draw()};
    q("#ms-pet").onclick=()=>{hop();try{window.GTAudio.cue("love","pet")}catch(e){}};
    q("#ms-play").onclick=()=>{if(S.player){stopP();msg("Stopped.")}else startPlay()};
    q("#ms-loop").onclick=e=>{S.loop=!S.loop;e.currentTarget.classList.toggle("on",S.loop);e.currentTarget.setAttribute("aria-pressed",String(S.loop));if(S.player){const was=S.player;stopP();startPlay()}};
    q("#ms-undo").onclick=()=>{if(!S.undo.length)return;S.redo.push(JSON.stringify(S.song));S.song=normalize(JSON.parse(S.undo.pop()));draft();const pl=!!S.player;stopP();draw();if(pl)startPlay()};
    q("#ms-redo").onclick=()=>{if(!S.redo.length)return;S.undo.push(JSON.stringify(S.song));S.song=normalize(JSON.parse(S.redo.pop()));draft();const pl=!!S.player;stopP();draw();if(pl)startPlay()};
    q("#ms-less").onclick=()=>{if(S.song.bars<=1)return;edit(()=>resize(S.song,S.song.bars-1));draw()};
    q("#ms-more").onclick=()=>{if(S.song.bars>=maxBars())return;edit(()=>resize(S.song,S.song.bars+1,false));draw();msg("Added a bar.")};
    q("#ms-copy").onclick=()=>{if(S.song.bars>=maxBars())return;edit(()=>resize(S.song,S.song.bars+1,true));draw();msg("Added a copy of the last bar.")};
    q("#ms-new").onclick=()=>{
      if(S.song.name&&S.song.id==null&&S.lastSaved!==S.song.name&&tracks().some(t=>countNotes(S.song.tr[t.k]))&&S.sure!=="new"){S.sure="new";msg("Tap New again to start over. Your draft will be lost.");setTimeout(()=>{if(S.sure==="new")S.sure=""},3500);return}
      stopP();S.sure="";S.song=newSong(S.song.scale,seed?1:2);S.undo=[];S.redo=[];S.open={mel:true};try{delete U().draft;save()}catch(e){}draw();msg("A fresh page. Open a bar and tap squares!");
    };
    q("#ms-name").oninput=e=>{S.song.name=e.target.value.slice(0,16);draft()};
    q("#ms-save").onclick=()=>saveSong(false);
    const sn2=q("#ms-savenew");if(sn2)sn2.onclick=()=>saveSong(true);
    const ms2=q("#ms-mysongs");if(ms2)ms2.onclick=()=>{S.open.songs=true;draw();const el2=$('[data-bar="songs"]',root);if(el2)el2.scrollIntoView({block:"start",behavior:"smooth"})};
    const bpm=q("#ms-bpm");if(bpm)bpm.oninput=e=>{S.song.bpm=+e.target.value;const v=q("#ms-bpmv");if(v)v.textContent=S.song.bpm;draft()};
    if(bpm)bpm.onchange=()=>{snap()};
  }
  /* one handler for everything inside the bars */
  root.addEventListener("click",ev=>{
    const cell=ev.target.closest&&ev.target.closest(".ms-c");
    if(cell&&root.contains(cell)){
      const on=!(+S.song.tr[cell.dataset.t].g[+cell.dataset.r][+cell.dataset.c]);
      snap();cellSet(cell,on);draft();if(on)preview(cell.dataset.t,+cell.dataset.r);
      const u=$("#ms-undo",root);if(u)u.disabled=false;const rd=$("#ms-redo",root);if(rd)rd.disabled=true;
      const hd=$(`[data-bar="${cell.dataset.t}"] .ms-tt small`,root);if(hd){const t=TK(cell.dataset.t),tr=S.song.tr[t.k],cnt=countNotes(tr);hd.textContent=(t.drum?"Beats":INST[tr.inst][1])+" · "+(cnt?cnt+(cnt===1?" note":" notes"):"empty")+(tr.mute?" · muted":"")}
      const mn=$(`[data-bar="${cell.dataset.t}"] .ms-mini`,root);if(mn)mn.outerHTML=mini(S.song.tr[cell.dataset.t]);
      return;
    }
    const el=ev.target.closest&&ev.target.closest("[data-act]");if(!el||!root.contains(el))return;
    const act=el.dataset.act,k=el.dataset.t,song=S.song,tr=k&&song.tr[k],redrawKeep=()=>{const pl=!!S.player;draw();};
    if(act==="toggle"){S.open[k]=!S.open[k];draw();return}
    if(act==="mute"){edit(()=>{tr.mute=!tr.mute});draw();return}
    if(act==="inst"){edit(()=>{tr.inst=el.dataset.v});draw();preview(k,Math.floor(tr.g.length/2));return}
    if(act==="oct"){edit(()=>{tr.oct=+el.dataset.v});draw();return}
    if(act==="hold"){edit(()=>{tr.hold=+el.dataset.v});draw();return}
    if(act==="clear"){edit(()=>{tr.g=grid(tr.g.length,song.bars*STEPS_BAR)});draw();msg(TK(k).n+" cleared.");return}
    if(act==="surprise"){edit(()=>surprise(song));draw();msg("A surprise tune! Press Play.");return}
    if(act==="fillhar"){edit(()=>fillHarmony(song));draw();msg("Soft chords added.");return}
    if(act==="fillbas"){edit(()=>fillBass(song));draw();msg("A bass line added.");return}
    if(act&&act.indexOf("beat:")===0){const key=act.slice(5);edit(()=>fillBeat(song,key));draw();msg(BEATS[key][0]+" beat added.");return}
    if(act==="scale"){edit(()=>setScale(song,el.dataset.v));draw();return}
    if(act==="swing"){edit(()=>{song.swing=+el.dataset.v});draw();return}
    if(act==="echo"){edit(()=>{song.echo=song.echo?0:1});draw();return}
    if(act==="splay"){
      const o=el.dataset.k==="b"?((window.GTJuke&&window.GTJuke.BUILTIN)||[]).find(x=>x.id===el.dataset.id):songs().find(x=>x.id===el.dataset.id);
      if(o){const au=window.GTAudio;if(!au||!au.isOn()){msg("Sounds are off. Tap “Turn sounds on” first.");return}stopP();S.player=play(toStudio(o),{loop:false,onStep:(i,any)=>{if(any)hop()},onEnd:()=>{S.player=null}});msg("Playing \""+o.name+"\"")}
      return;
    }
    if(act==="sedit"){const o=el.dataset.k==="b"?((window.GTJuke&&window.GTJuke.BUILTIN)||[]).find(x=>x.id===el.dataset.id):songs().find(x=>x.id===el.dataset.id);if(o){const s2=toStudio(o);if(el.dataset.k==="b"){s2.id=null;s2.name=(o.name||"").slice(0,16)}openSong(s2)}return}
    if(act==="sdel"){
      if(S.sure!==el.dataset.id){S.sure=el.dataset.id;draw();setTimeout(()=>{if(S.sure===el.dataset.id){S.sure="";if(root.isConnected)draw()}},3000);return}
      const d=D();d.songs=songs().filter(x=>x.id!==el.dataset.id);S.sure="";save();draw();msg("Song deleted.");return;
    }
  });
  /* drawing across squares with a mouse */
  let paint=null;
  root.addEventListener("pointerdown",ev=>{const c=ev.target.closest&&ev.target.closest(".ms-c");if(c&&ev.pointerType==="mouse"&&ev.button===0)paint={t:c.dataset.t,on:null,start:c}});
  root.addEventListener("pointerover",ev=>{
    if(!paint||!(ev.buttons&1))return;const c=ev.target.closest&&ev.target.closest(".ms-c");if(!c||c===paint.start||c.dataset.t!==paint.t)return;
    if(paint.on==null){paint.on=!(+S.song.tr[paint.t].g[+paint.start.dataset.r][+paint.start.dataset.c])}
    cellSet(c,paint.on);draft();
  });
  document.addEventListener("pointerup",()=>{paint=null},{once:false});
  const keyH=e=>{
    if(!root.isConnected){document.removeEventListener("keydown",keyH);return}
    if(e.code==="Space"&&!/INPUT|TEXTAREA|SELECT|BUTTON/.test((e.target||{}).tagName||"")){e.preventDefault();if(S.player)stopP();else startPlay()}
  };
  document.addEventListener("keydown",keyH);
  const watch=setInterval(()=>{if(!root.isConnected){clearInterval(watch);stopP()}},800);
  function tour(){
    const G=window.GTGuide;if(!G||!G.startTour){msg("Glim's guide is not ready yet.");return}
    S.open.mel=true;draw();window.scrollTo(0,0);
    G.startTour(studioSteps(),{page:"game",key:"studio"});
  }
  if(S.offer){try{const g=seenMap();g.studio_o=(g.studio_o||0)+1;save()}catch(e){}}
  window.__msTour=tour;
  draw();
}
/* Glim's walk-through: each step points at the real thing; tapping steps ask the child to really tap */
function studioSteps(){
  const seed=band()==="s",$q=s=>()=>$(s);
  /* a tall thing (the note grid) is scrolled to near the top of the screen so Glim's card has room below it */
  const topAt=(sel,gap)=>()=>{const el=$(sel);if(el){try{const r=el.getBoundingClientRect();window.scrollTo({top:Math.max(0,window.scrollY+r.top-gap),behavior:(document.body.classList.contains("reduce")?"auto":"smooth")})}catch(e){}}return el};
  const S=[
   {t:seed?"This is the Music Studio! You can make songs for your pet. I will show you how.":"Welcome to the Music Studio! Here you can make your own songs, and your pet will love them. I will show you around."},
   {t:"This is the Melody bar. The melody is the tune you could hum. It is open, so you can see its squares.",sel:$q('[data-bar="mel"] .ms-hd'),pad:6,opt:1},
   {t:"Tap a square to add a note. Squares higher up sound higher. Try tapping a few squares!",sel:topAt('[data-roll="mel"]',72),manual:1,act:"click",pad:4,wait:2500,opt:1},
   {t:"Now tap Play and listen to your song!",sel:$q("#ms-play"),act:"click",pad:8,opt:1}
  ];
  if(!seed)S.push({t:"Tap this button to hear it again and again, or turn Repeat off to play it just once.",sel:$q("#ms-loop"),pad:6,opt:1});
  S.push({t:"This button switches a part off or on without opening it.",sel:$q('[data-bar="mel"] .ms-mute'),pad:6,opt:1});
  if(!seed)S.push({t:"Every part of a song has its own bar: Melody, Harmony for soft chords, Bass for deep notes, and Drums for the beat. Tap a bar to open it.",sel:$q('[data-bar="har"] .ms-hd'),pad:6,opt:1});
  else S.push({t:"Drums make the beat. Tap the Drums bar to open it and try a beat.",sel:$q('[data-bar="drm"] .ms-hd'),pad:6,opt:1});
  S.push({t:"Not sure what to make? Tap Surprise me and I will make a tune for you.",sel:$q('[data-act="surprise"]'),pad:6,opt:1});
  S.push({t:"Tap plus to make your song longer. Plus Copy adds a copy of the last bar.",sel:$q("#ms-more"),pad:8,opt:1});
  if(!seed)S.push({t:"Open Song settings to change how fast it plays, which notes you can use, a bouncy feel, and a dreamy echo.",sel:$q('[data-bar="set"] .ms-hd'),pad:6,opt:1});
  S.push({t:"Made a mistake? Undo takes it back, and Redo brings it back again.",sel:$q("#ms-undo"),pad:8,opt:1});
  S.push({t:"Give your song a name, then tap Save. Your pet can play it from the music box!",sel:$q(".ms-nm"),pad:6,opt:1});
  S.push({t:"Your saved songs live here. You can play them, change them, or remix a tune from the music box.",sel:$q('[data-bar="songs"] .ms-hd'),pad:6,opt:1});
  S.push({t:"You are ready to make music! Tap the question mark button any time to see this again."});
  /* Glim scrolls the page to each thing it points at */
  return S.map(s=>s.sel&&!s.manual?Object.assign({scroll:1},s):s);
}
/* ================= the doors into the studio ================= */
function openStudio(song,from){PENDING=song||null;FROM=from||"play";try{A().go("play","g:musicstudio")}catch(e){}}
function closeMenu(){
  const x=$("#overlay .ph-x")||$("#overlay [data-close]");
  if(x){x.click();return}
  try{document.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape"}))}catch(e){}
  const ov=document.getElementById("overlay");if(ov&&ov.firstChild){ov.innerHTML="";ov.onclick=null}
}
let preview=null;
const launcherSongs=()=>{try{return (A().D().songs||[]).filter(s=>s&&s.grid)}catch(e){return[]}};
function launchHTML(){
  const a=A(),p=a.prof(),list=launcherSongs();
  return `<div class="sg ms-launch"><div class="sg-stage"><button type="button" class="sg-pet" id="ml-pet" aria-label="Tap ${a.esc(p.name)}">${p.avatar}</button><div><b>Music Studio</b><br><small class="muted" id="ml-msg">Make songs with a melody, harmony, bass and drums.</small></div></div><button type="button" class="big teal" id="ml-open" style="margin-top:10px">🎹 Open the Music Studio</button><h4 style="margin:14px 0 6px">My songs</h4>${list.length?list.map(s=>`<div class="sg-song"><b>${a.esc(s.name)}</b><span class="row"><button type="button" class="ghost" data-lp="${a.esc(s.id)}" aria-label="Play ${a.esc(s.name)}">▶ Play</button><button type="button" class="ghost" data-le="${a.esc(s.id)}" aria-label="Edit ${a.esc(s.name)}">✏️ Edit</button></span></div>`).join(""):'<p class="muted">No songs yet. Open the studio and make one!</p>'}</div>`;
}
function launchBind(root,a){
  if(!root)return;
  const q=s=>root.querySelector(s);
  const o=q("#ml-open");if(o)o.onclick=()=>{stopPreview();closeMenu();openStudio(null,"pet")};
  root.querySelectorAll("[data-le]").forEach(b=>b.onclick=()=>{const s=launcherSongs().find(x=>x.id===b.dataset.le);stopPreview();closeMenu();openStudio(s||null,"pet")});
  root.querySelectorAll("[data-lp]").forEach(b=>b.onclick=()=>{
    const s=launcherSongs().find(x=>x.id===b.dataset.lp);if(!s)return;
    const au=window.GTAudio;const m=q("#ml-msg");
    if(!au||!au.isOn()){if(m)m.textContent="Sounds are off. Tap the speaker at the top.";return}
    stopPreview();preview=play(toStudio(s),{loop:false,onEnd:()=>{preview=null}});if(m)m.textContent="Playing \""+s.name+"\"";
  });
  const pet=q("#ml-pet");if(pet)pet.onclick=()=>{try{window.GTAudio.cue("love","pet")}catch(e){}};
}
function stopPreview(){if(preview){preview.stop();preview=null}}
/* the old Music tab calls GTSong.html and GTSong.bind: they now show the door to the studio */
function takeOverTab(){
  const S=window.GTSong;
  if(S&&!S.__ms){
    S.legacy={html:S.html,bind:S.bind,stop:S.stop};
    S.html=launchHTML;S.bind=launchBind;
    const st0=S.stop;S.stop=function(){stopPreview();try{if(st0)st0()}catch(e){}};
    S.__ms=1;
  }
}
/* a safety net in case the Music tab was drawn some other way */
function netTab(){
  const body=$("#overlay #sg-grid");if(!body)return;
  const host=body.closest(".sg");if(!host||host.classList.contains("ms-launch"))return;
  const par=host.parentElement;if(!par)return;
  par.innerHTML=launchHTML();launchBind(par,A());
}
/* the Music tab in the Pet House menu and the Shop is gone: the music box and the Music Studio (in Play) are where music lives now */
function dropMusicTab(){
  const ov=document.getElementById("overlay");if(!ov)return;
  const tabs=$$("[data-tab]",ov).filter(b=>b.dataset.tab==="music"||(/^\W*(🎵\s*)?music\s*$/i.test((b.textContent||"").trim())&&b.closest(".ph-tabs2,.ph-modal,.modal")));
  tabs.forEach(m=>{
    const wasOn=m.classList.contains("on");
    const other=$$("[data-tab]",ov).find(b=>b!==m&&b.dataset.tab!=="music"&&!tabs.includes(b));
    m.remove();
    if(wasOn&&other)other.click();
  });
}
/* the music box gets a "Make a song" button */
function juke(){
  const items=$("#ph-dock.juke .ph-items")||$("#ph-dock .ph-items");
  if(!items||$("[data-mk]",items)||!$("[data-song]",items))return;
  const b=document.createElement("button");b.type="button";b.className="ph-it";b.dataset.mk="1";
  b.innerHTML='<span aria-hidden="true">🎹</span><small>Make a song</small>';
  b.setAttribute("aria-label","Make a song in the Music Studio");
  const pin=$("[data-pin]",items);if(pin)items.insertBefore(b,pin);else items.appendChild(b);
  b.onclick=()=>{try{if(window.GTJuke)window.GTJuke.stop()}catch(e){}openStudio(null,"pet")};
}
function guide(){
  const G=window.GTGuide;
  try{if(G&&G.tours&&G.tours.pet){const st=G.tours.pet.find(s=>/Closet and Music/.test(s.t||""));if(st)st.t=st.t.replace("Closet and Music","Closet and Garden")}}catch(e){}
  if(!G||!G.how||G.how.music)return;
  G.how.music={l:"🎹 Make music",re:/music|song|studio|melody|beat|drum|jukebox|juke/i};
  Object.defineProperty(G.how.music,"steps",{enumerable:true,get:()=>($("#ms-root")?[]:[{nav:"Play",need:"play",t:"First, tap Play."},{t:"Open the Music Studio.",sel:()=>$('.tiles .tile[data-s="g:musicstudio"]'),act:"click",wait:2500,pad:8}]).concat(studioSteps())});
}
function start(){
  takeOverTab();
  const v=$("#view"),ov=$("#overlay");
  if(v)new MutationObserver(()=>{juke()}).observe(v,{childList:true,subtree:true});
  if(ov)new MutationObserver(()=>{takeOverTab();netTab();dropMusicTab()}).observe(ov,{childList:true,subtree:true});
  juke();guide();
  let n=0;const iv=setInterval(()=>{guide();takeOverTab();if(window.GTGuide||++n>40)clearInterval(iv)},250);
}
window.GTGames=window.GTGames||[];
{const G={id:"musicstudio",emoji:"🎹",title:"Music Studio",skill:"Making music",run};const i=window.GTGames.findIndex(x=>x.id===G.id);if(i>=0)window.GTGames[i]=G;else window.GTGames.push(G)}
window.GTStudio={play,open:openStudio,studioSteps,toStudio,toSaved,newSong,normalize,SCALES,_t:{render,scheduleStep,stepEvents,surprise,fillBeat,fillHarmony,fillBass,resize,setScale,fromLegacy,chainFor,rowFreq,TRACKS,VOICE,BEATS,launchHTML,launchBind,takeOverTab,netTab,juke}};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
