/* Glimmer Trail: Song Studio. A tiny step sequencer for making songs to play with your pet.
   Six rows of tones, eight steps, three instruments, three speeds. Songs are saved on this device with the explorer's data.
   Shown as the "Music" tab in the Pet House menu. Uses window.GTAudio for sound. */
(function(){
"use strict";
const A=()=>window.GT_API;
const ROWS=6,COLS=8,MAXSONGS=8;
const SOL=[852,741,639,528,417,396];
const GENTLE=[1056,880,792,660,594,528];
const TEMPO={slow:70,med:100,fast:140};
const INSTS=[["bell","🔔","Bell"],["harp","🎼","Harp"],["pad","🌙","Pad"]];
const blank=()=>Array.from({length:ROWS},()=>Array(COLS).fill(0));
const st={grid:blank(),inst:"bell",tempo:"med",mode:"sol",name:"",run:null};
const freqs=()=>st.mode==="sol"?SOL:GENTLE;
const esc=s=>A().esc(s);
const songs=()=>{const d=A().D();return d.songs||(d.songs=[])};

function html(){
  const a=A(),p=a.prof(),fr=freqs(),au=window.GTAudio;
  const cells=st.grid.map((row,r)=>`<div class="sg-row"><span class="sg-hz">${fr[r]}</span>${row.map((on,c)=>`<button type="button" class="sg-c r${r} ${on?"on":""}" data-r="${r}" data-c="${c}" aria-pressed="${!!on}" aria-label="${fr[r]} hertz, step ${c+1}"></button>`).join("")}</div>`).join("");
  const chip=(on,attr,label)=>`<button type="button" class="chip ${on?"on":""}" ${attr}>${label}</button>`;
  const list=songs();
  const mine=list.length?list.map(s=>`<div class="sg-song"><b>${esc(s.name)}</b><span class="row"><button type="button" class="ghost" data-sp="${s.id}">▶ Play</button><button type="button" class="ghost danger" data-sd="${s.id}" aria-label="Delete ${esc(s.name)}">🗑</button></span></div>`).join(""):'<p class="muted">No songs yet. Make one and tap Save!</p>';
  return `<div class="sg"><div class="sg-stage"><button type="button" class="sg-pet" id="sg-pet" aria-label="Tap ${esc(p.name)}">${p.avatar}</button><div><b>Song Studio</b><br><small class="muted" id="sg-msg">Tap the squares to make a song for ${esc(p.name)}.</small></div></div>${au&&au.isOn()?"":`<div class="nudge">🔇 Sounds are off. <button type="button" class="ghost" id="sg-on">Turn sounds on</button></div>`}<div class="sg-grid" id="sg-grid">${cells}</div><div class="row sg-ctl"><button class="big teal sg-play" id="sg-play" type="button">${st.run?"⏹ Stop":"▶ Play"}</button><button class="ghost" id="sg-clear" type="button">Clear</button></div><div class="chips sg-chips">${INSTS.map(([k,e,l])=>chip(st.inst===k,`data-si="${k}"`,e+" "+l)).join("")}</div><div class="chips sg-chips">${[["slow","🐢 Slow"],["med","🚶 Medium"],["fast","🐇 Fast"]].map(([k,l])=>chip(st.tempo===k,`data-st="${k}"`,l)).join("")}</div><div class="chips sg-chips">${chip(st.mode==="sol",'data-sm="sol"',"✨ Solfeggio")}${chip(st.mode==="gen",'data-sm="gen"',"🌈 Gentle scale")}</div><div class="row"><input id="sg-name" type="text" maxlength="16" placeholder="Name your song" value="${esc(st.name)}" autocomplete="off"><button class="ghost" id="sg-save" type="button">💾 Save</button></div><h4 style="margin:12px 0 6px">My songs</h4><div id="sg-list">${mine}</div><p class="muted" style="font-size:.8rem">Tones use the traditional solfeggio frequencies. They sound soft and bell-like. There is no scientific proof that any one tone heals; we use them for how they sound.</p></div>`;
}
function stop(){
  if(st.run){clearInterval(st.run.iv);st.run=null}
  const b=document.getElementById("sg-play");if(b)b.textContent="▶ Play";
  document.querySelectorAll(".sg-c.now").forEach(x=>x.classList.remove("now"));
}
function msg(t){const m=document.getElementById("sg-msg");if(m)m.textContent=t}
function hop(){const el=document.getElementById("sg-pet");if(!el)return;el.classList.remove("hop");void el.offsetWidth;el.classList.add("hop")}
function reward(a){
  const p=window.GTPet&&window.GTPet.P&&window.GTPet.P();
  if(p){p.t.fun=Date.now();p.bond=(p.bond||0)+1;a.save()}
  msg(a.prof().name+" loved your song! 💛");
  if(window.GTLog)window.GTLog.add("song_play",st.name||"a new song");
}
function start(a){
  stop();
  if(!st.grid.some(r=>r.some(Boolean))){msg("Tap some squares first!");return}
  const au=window.GTAudio,c=au&&au.ctx&&au.ctx();
  const dur=60/TEMPO[st.tempo]/2;
  let step=0,next=c?c.currentTime+.08:0,loops=0,t0=performance.now()+80;
  const fr=freqs(),inst=st.inst;
  const show=s=>{
    document.querySelectorAll(".sg-c.now").forEach(x=>x.classList.remove("now"));
    document.querySelectorAll('.sg-c[data-c="'+s+'"]').forEach(x=>x.classList.add("now"));
    if(st.grid.some(r=>r[s]))hop();
  };
  const tick=()=>{
    if(c&&c.state==="suspended")c.resume();
    const ahead=c?c.currentTime+.15:0;
    while(c?next<ahead:performance.now()+150>t0){
      const s=step%COLS;
      if(c)st.grid.forEach((row,r)=>{if(row[s])au.play(inst,fr[r],next,dur*1.8,.07)});
      const delay=c?Math.max(0,(next-c.currentTime)*1000):Math.max(0,t0-performance.now());
      setTimeout(()=>{if(st.run)show(s)},delay);
      if(c)next+=dur;else t0+=dur*1000;
      step++;if(step%COLS===0){loops++;if(loops===1)reward(a)}
    }
  };
  st.run={iv:setInterval(tick,40)};tick();
  const b=document.getElementById("sg-play");if(b)b.textContent="⏹ Stop";
  if(window.GTLog&&false)window.GTLog.add("song_play","");
}
function bind(root,a){
  if(!root)return;
  const redraw=()=>{const wasRun=!!st.run;const keep=st.name;root.innerHTML=html();bind(root,a);if(wasRun){/* keep playing across control changes */}};
  root.innerHTML=html();
  const q=s=>root.querySelector(s);
  q("#sg-grid").onclick=e=>{
    const b=e.target.closest(".sg-c");if(!b)return;
    const r=+b.dataset.r,c=+b.dataset.c;st.grid[r][c]=st.grid[r][c]?0:1;
    b.classList.toggle("on",!!st.grid[r][c]);b.setAttribute("aria-pressed",String(!!st.grid[r][c]));
    if(st.grid[r][c]&&window.GTAudio)window.GTAudio.play(st.inst,freqs()[r],null,.3,.07);
  };
  q("#sg-play").onclick=()=>{if(st.run)stop();else start(a)};
  q("#sg-clear").onclick=()=>{stop();st.grid=blank();redraw()};
  root.querySelectorAll("[data-si]").forEach(b=>b.onclick=()=>{st.inst=b.dataset.si;root.querySelectorAll("[data-si]").forEach(x=>x.classList.toggle("on",x===b))});
  root.querySelectorAll("[data-st]").forEach(b=>b.onclick=()=>{const was=!!st.run;stop();st.tempo=b.dataset.st;root.querySelectorAll("[data-st]").forEach(x=>x.classList.toggle("on",x===b));if(was)start(a)});
  root.querySelectorAll("[data-sm]").forEach(b=>b.onclick=()=>{const was=!!st.run;stop();st.mode=b.dataset.sm;redraw();if(was)start(a)});
  q("#sg-name").oninput=e=>{st.name=e.target.value};
  q("#sg-save").onclick=()=>{
    const name=(st.name||"").trim().slice(0,16);
    if(!st.grid.some(r=>r.some(Boolean))){msg("Make a song first!");return}
    if(name.length<1){msg("Give your song a name.");return}
    const list=songs();
    if(list.length>=MAXSONGS){msg("You have "+MAXSONGS+" songs. Delete one to save another.");return}
    list.push({id:"s"+Date.now(),name,grid:st.grid.map(r=>r.slice()),inst:st.inst,tempo:st.tempo,mode:st.mode});
    a.save();if(window.GTLog)window.GTLog.add("song_save",name);
    st.name="";a.toast("Saved \""+name+"\" 🎵");redraw();
  };
  root.querySelectorAll("[data-sp]").forEach(b=>b.onclick=()=>{
    const s=songs().find(x=>x.id===b.dataset.sp);if(!s)return;
    stop();st.grid=s.grid.map(r=>r.slice());st.inst=s.inst;st.tempo=s.tempo;st.mode=s.mode;st.name="";
    redraw();start(a);msg("Playing \""+s.name+"\"");
  });
  root.querySelectorAll("[data-sd]").forEach(b=>b.onclick=()=>{
    const d=A().D();d.songs=songs().filter(x=>x.id!==b.dataset.sd);a.save();redraw();
  });
  const pet=q("#sg-pet");if(pet)pet.onclick=()=>{hop();if(window.GTAudio)window.GTAudio.cue("love","pet")};
  const on=q("#sg-on");if(on)on.onclick=()=>{window.GTAudio.setOn(true);window.GTAudio.test();redraw()};
}
window.GTSong={html,bind,stop};
})();
