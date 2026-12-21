/* Glimmer Trail: Music box jukebox. The music box in the Pet House plays your saved songs (and a few built-in tunes)
   and your pet dances to the beat. It can sit in the room so a tap opens the song list.
   Uses window.GTAudio for sound and the saved songs from the Song Studio (profile data d.songs). Called by pet.js. */
(function(){
"use strict";
const A=()=>window.GT_API;
const SOL=[852,741,639,528,417,396],GENTLE=[1056,880,792,660,594,528];
const TEMPO={slow:70,med:100,fast:140};
const mkgrid=cells=>{const g=Array.from({length:6},()=>Array(8).fill(0));cells.forEach(([c,r])=>{g[r][c]=1});return g};
const BUILTIN=[
 {id:"b1",name:"Glim's lullaby",icon:"🌙",inst:"bell",tempo:"slow",mode:"sol",grid:mkgrid([[0,3],[2,2],[4,1],[6,2],[0,5],[4,4]])},
 {id:"b2",name:"Firefly waltz",icon:"✨",inst:"harp",tempo:"med",mode:"sol",grid:mkgrid([[0,3],[1,2],[2,1],[3,2],[4,3],[5,0],[6,1],[7,2],[0,5],[4,5]])},
 {id:"b3",name:"Rainbow march",icon:"🌈",inst:"bell",tempo:"fast",mode:"gen",grid:mkgrid([[0,5],[1,4],[2,3],[3,2],[4,1],[5,0],[6,2],[7,3],[0,3],[4,3]])}
];
let cur=null;
const room=()=>document.getElementById("ph-room");
const jukeEl=()=>document.getElementById("ph-juke")||document.getElementById("ph-juke-tmp");
function userSongs(){
  try{return (A().D().songs||[]).filter(s=>s&&Array.isArray(s.grid)).map(s=>({id:"u"+s.id,name:s.name,icon:"🎵",inst:s.inst||"bell",tempo:s.tempo||"med",mode:s.mode||"sol",grid:s.grid,studio:s.v===2?s:null}))}catch(e){return []}
}
function mountTmp(){
  const r=room();if(!r||document.getElementById("ph-juke")||document.getElementById("ph-juke-tmp"))return;
  const b=document.createElement("button");b.id="ph-juke-tmp";b.type="button";b.className="ph-juke";b.setAttribute("aria-label","Music box");b.textContent="🎵";r.appendChild(b);
}
function applyDance(){
  const pet=document.getElementById("ph-pet"),j=jukeEl();
  if(!cur){
    if(pet){pet.classList.remove("ph-dance","ph-hop");pet.style.removeProperty("--bt")}
    if(j)j.classList.remove("on");return;
  }
  if(pet){pet.classList.add("ph-dance");pet.style.setProperty("--bt",(cur.dur*2/1000)+"s")}
  if(j)j.classList.add("on");
}
function hop(){
  const pet=document.getElementById("ph-pet");if(!pet)return;
  pet.classList.remove("ph-hop");void pet.offsetWidth;pet.classList.add("ph-hop");setTimeout(()=>pet.classList.remove("ph-hop"),240);
}
function afterRoomChange(){if(cur){mountTmp();applyDance()}}
function render(c){
  const a=c.a,dock=c.dock();if(!dock)return;
  const songs=[].concat(BUILTIN,userSongs()),placed=!!c.p.home.juke;
  dock.className="ph-dock tray juke";
  dock.innerHTML=`<button class="ph-back" data-act="back" type="button"><span>←</span>Back</button><div class="ph-items">${songs.map(s=>`<button class="ph-it ${cur&&cur.s.id===s.id?"on":""}" data-song="${a.esc(s.id)}" type="button"><span>${s.icon}</span><small>${a.esc(s.name)}</small></button>`).join("")}<button class="ph-it" data-pin="1" type="button"><span>📌</span><small>${placed?"Take away":"Keep in room"}</small></button></div>`;
  dock.querySelector(".ph-back").onclick=()=>{stop();c.showDock()};
  dock.querySelectorAll("[data-song]").forEach(b=>b.onclick=()=>{
    const s=songs.find(x=>x.id===b.dataset.song);if(!s)return;
    if(cur&&cur.s.id===s.id){stop();render(c);c.say("The music box is resting. Pick another song!");return}
    start(c,s);
  });
  dock.querySelector("[data-pin]").onclick=()=>{
    c.p.home.juke=c.p.home.juke?null:"t_music";a.save();c.refreshRoom();afterRoomChange();render(c);
    c.say(c.p.home.juke?"The music box has a spot in the room now! Tap it any time. 🎵":"The music box is tucked away.");
  };
}
function start(c,s){
  stop(true);
  const a=c.a,dur=60/TEMPO[s.tempo]/2*1000;
  cur={s,c,i:0,loops:0,t0:Date.now(),dur,next:performance.now()+80,tid:0};
  mountTmp();applyDance();render(c);
  c.p.t.fun=Date.now();const x=c.cared(c.item.b);
  c.say(`Listen, ${a.prof().name}! ♪${x}`);
  if(window.GTAudio&&!window.GTAudio.isOn())a.toast("Sounds are off. Tap the speaker at the top to hear the music!");
  if(s.studio&&window.GTStudio&&window.GTStudio.play)runStudio();else loop();
}
/* songs made in the Music Studio play whole: all the parts, the speed, the echo */
function runStudio(){
  const me=cur;if(!me)return;
  me.dur=60/((me.s.studio&&me.s.studio.bpm)||100)/2*1000;applyDance();
  me.ctl=window.GTStudio.play(window.GTStudio.toStudio(me.s.studio),{loop:true,onStep:(i,any,n)=>{
    if(cur!==me)return;
    const r=room();if(!r||!r.isConnected){stop(true);return}
    if(any){hop();if(i%2===0)me.c.fx(["🎵"])}
    if(i===n-1){me.loops++;me.c.p.t.fun=Date.now();if(me.loops%2===0){me.c.refreshMeters();me.c.a.save()}}
  }});
}
function loop(){
  const me=cur;if(!me)return;
  const r=room();if(!r||!r.isConnected){stop(true);return}
  const s=me.s,col=me.i%8,fr=s.mode==="gen"?GENTLE:SOL;let any=false;
  for(let k=0;k<6;k++)if(s.grid[k]&&s.grid[k][col]){any=true;if(window.GTAudio)window.GTAudio.play(s.inst,fr[k],null,me.dur*1.8/1000,.07)}
  if(any){hop();if(col%2===0)me.c.fx(["🎵"])}
  me.i++;
  if(me.i%8===0){me.loops++;me.c.p.t.fun=Date.now();if(me.loops%2===0){me.c.refreshMeters();me.c.a.save()}}
  me.next+=me.dur;
  me.tid=setTimeout(loop,Math.max(0,me.next-performance.now()));
}
function stop(silent){
  const me=cur;if(!me)return;
  cur=null;clearTimeout(me.tid);if(me.ctl){try{me.ctl.stop()}catch(e){}}
  const secs=Math.round((Date.now()-me.t0)/1000),c=me.c;
  const t=document.getElementById("ph-juke-tmp");if(t)t.remove();
  applyDance();
  if(secs>=30)c.p.bond+=1;
  c.p.t.fun=Date.now();c.a.save();
  try{c.refreshMeters()}catch(e){}
  if(window.GTLog)window.GTLog.add("pet_juke",me.s.name,{secs});
}
function open(c){
  stop(true);
  render(c);
  c.say(`Music box time! Pick a song, ${c.a.prof().name}. 🎵`);
}
window.GTJuke={open,stop,_state:()=>cur,BUILTIN};
})();
