/* Glimmer Trail: Audio. Gentle, bell-like sounds built from the traditional solfeggio tones (396, 417, 528, 639, 741, 852 Hz).
   Every button gets its own short pattern, the pet has its own voices, and the Song Studio plays through the same engine.
   Follows the existing "Soft sounds" setting (off by default). Quiet by design: soft attacks, a low master level and a limiter. */
(function(){
"use strict";
const A=()=>window.GT_API;
const SOL=[396,417,528,639,741,852];
let ctx=null,master=null;
const cfg=()=>{try{return A().S().settings}catch(e){return {}}};
const isOn=()=>!!cfg().sound;
const mul=()=>[0,.55,1,1.5][cfg().vol||2]||1;
function ensure(){
  if(ctx)return ctx;
  try{
    const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;
    ctx=new C();
    const comp=ctx.createDynamicsCompressor();master=ctx.createGain();master.gain.value=.5;
    master.connect(comp);comp.connect(ctx.destination);
  }catch(e){ctx=null}
  return ctx;
}
function hash(s){let h=2166136261;s=String(s);for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function osc(type,f,t,a,d,peak,glide){
  const c=ctx,o=c.createOscillator(),g=c.createGain(),lp=c.createBiquadFilter();
  o.type=type;o.frequency.setValueAtTime(f,t);if(glide)o.frequency.exponentialRampToValueAtTime(glide,t+a+d*.8);
  lp.type="lowpass";lp.frequency.value=Math.min(6000,f*5);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,peak),t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);
  o.connect(lp);lp.connect(g);g.connect(master);o.start(t);o.stop(t+a+d+.05);
}
const INST={
  bell:(f,t,len,v)=>{osc("sine",f,t,.006,1.1+len,v);osc("sine",f*2.01,t,.004,.5+len*.5,v*.3);osc("sine",f*3.5,t,.003,.25,v*.1)},
  harp:(f,t,len,v)=>{osc("triangle",f,t,.005,.7+len*.5,v);osc("sine",f*2,t,.004,.3,v*.25)},
  pad:(f,t,len,v)=>{osc("sine",f*.998,t,.14,len+.7,v*.8);osc("sine",f*1.002,t,.14,len+.7,v*.8)},
  chirp:(f,t,len,v)=>{osc("sine",f,t,.01,.22,v,f*1.35)},
  bubble:(f,t,len,v)=>{osc("sine",f,t,.005,.12,v,f*1.5)}
};
function play(inst,f,t,len,v){
  if(!isOn())return;const c=ensure();if(!c)return;
  try{(INST[inst]||INST.bell)(f,t==null?c.currentTime+.01:t,len||.3,Math.min(.1,v==null?.07:v)*mul())}catch(e){}
}
function seq(notes,inst,gap,v){
  const c=ensure();if(!c||!isOn())return;
  if(c.state==="suspended")c.resume();
  const t0=c.currentTime+.01;notes.forEach((f,i)=>play(inst,f,t0+i*gap,gap*1.6,v));
}
const PAT=[[0,1,2],[2,1,0],[0,2,1],[0,2,0],[1,0,2],[0,1,0,2]];
function motif(key){
  const h=hash(key),i1=h%4,i2=Math.min(5,i1+1+((h>>>4)%2)),i3=Math.min(5,i2+1+((h>>>6)%2));
  const f=[SOL[i1],SOL[i2],SOL[i3]];
  return {notes:PAT[h%PAT.length].map(i=>f[i]),inst:(h>>>8)%2?"bell":"harp",gap:.075+((h>>>10)%3)*.025};
}
let lastCue=0;
function cue(kind,key){
  if(!isOn())return;
  const now=Date.now();if(now-lastCue<45)return;lastCue=now;
  const k=kind+":"+(key||"");
  switch(kind){
    case "love":seq([528,639],"harp",.11,.07);{const c=ensure();if(c)play("chirp",792+(hash(key)%5)*30,c.currentTime+.24,.2,.04)}return;
    case "eat":{const h=hash(key),f=SOL[h%3];seq([f,f*1.06,SOL[2+(h>>>3)%3]],"harp",.1,.07);return}
    case "toy":{const m=motif(k);seq(m.notes.concat(m.notes.slice().reverse().slice(1)),"harp",.07,.06);return}
    case "wash":{const c=ensure();if(!c)return;if(c.state==="suspended")c.resume();const t=c.currentTime+.01;for(let i=0;i<6;i++)play("bubble",740+Math.random()*320,t+i*.07+Math.random()*.05,.1,.05);return}
    case "sleep":seq([639,528,417,396],"pad",.5,.06);return;
    case "meter":{const M={tum:[396,528,639],fun:[528,741,852],cln:[639,852,741],rst:[396,417,528]}[key]||[528,639,741];seq(M.concat([852]),"bell",.09,.07);return}
    case "gold":seq([528,741,852,1056],"bell",.08,.07);return;
    case "chest":case "done":seq([396,528,639,852],"bell",.1,.08);return;
    case "buy":seq(motif(k).notes.concat([852]),"bell",.08,.07);return;
    case "quest":{const m=motif(k);seq(m.notes,"bell",m.gap+.02,.07);return}
    default:{const m=motif(k);seq(m.notes,m.inst,m.gap,.06)}
  }
}
/* which tap makes which sound: every control gets its own pattern from its name */
function describe(el){
  const q=s=>el.closest&&el.closest(s);let x;
  if((x=q("#ph-pet")))return ["love","pet"];
  if((x=q(".map-pet")))return ["love","map"];
  if((x=q(".ph-toy")))return ["toy",x.getAttribute("aria-label")||"toy"];
  if((x=q(".ph-it"))){const g=window.GTPet,it=g&&g.BY&&g.BY[x.dataset.id];return [it&&it.cat==="food"?"eat":"toy",x.dataset.id]}
  if((x=q(".ph-dock>button[data-act]"))){const a=x.dataset.act;return [a==="wash"?"wash":a==="nap"?"sleep":"tap","act"+a]}
  if((x=q(".island,.dslot")))return ["quest",x.dataset.q];
  if((x=q(".nbtn")))return ["tap","nav"+x.dataset.v];
  if((x=q(".w-nav button")))return ["tap","jump"+(x.dataset.first||x.dataset.go)];
  if((x=q(".ph-tabs2 button")))return ["tap","tab"+x.dataset.tab];
  if((x=q("[data-buy]")))return ["buy",x.dataset.buy];
  if((x=q("[data-use]")))return ["tap","use"+x.dataset.use];
  if((x=q("[data-cat]")))return ["tap","cat"+x.dataset.cat];
  if((x=q("#rw-open,#rw-go")))return ["chest","chest"];
  if((x=q(".tile")))return ["tap","tile"+(x.dataset.s||x.textContent.trim().slice(0,12))];
  if((x=q("#ph-menu,#whochip,.qbtn,.ph-x")))return ["tap",x.id||x.className];
  if((x=q(".avbtn,.pickav,.band,.tab")))return ["tap",(x.dataset.id||x.dataset.v||x.dataset.t||x.textContent).toString().slice(0,16)];
  if((x=q("button.big,button.ghost"))&&!x.closest(".game,.gm-opts"))return ["tap",x.id||x.textContent.trim().slice(0,20)];
  return null;
}
function unlock(){const c=ensure();if(c&&c.state==="suspended")c.resume()}
document.addEventListener("pointerdown",unlock,{capture:true,passive:true});
document.addEventListener("click",e=>{
  if(!isOn()||e.defaultPrevented&&false)return;
  const t=e.target;if(!t||!t.closest)return;
  const b=t.closest("button");if(b&&b.disabled)return;
  const d=describe(t);if(d)cue(d[0],d[1]);
},true);
function setOn(v){try{A().S().settings.sound=!!v;A().save()}catch(e){}}
function setVol(n){try{A().S().settings.vol=n;A().save()}catch(e){}}
function test(){seq([396,417,528,639,741,852,741,639,528],"bell",.16,.07)}

/* ----- Grown-ups card: volume and test ----- */
function injectGU(){
  const v=document.getElementById("view"),a=A();
  const gu=v&&v.querySelector(".gu");if(!gu||!a||!a.S||gu.querySelector("#au-sec"))return;
  const hs=[...gu.querySelectorAll("h3")];
  const anchor=hs.find(h=>/^Settings/.test(h.textContent));if(!anchor)return;
  const s=cfg(),vol=s.vol||2;
  anchor.insertAdjacentHTML("beforebegin",`<h3>🔊 Sound</h3><div class="card" id="au-sec"><div class="switch"><span>Gentle sounds and music</span><button id="au-on" class="${s.sound?"on":""}" type="button">${s.sound?"On":"Off"}</button></div><div class="chips" id="au-vol" style="margin:6px 0">${[[1,"Low"],[2,"Medium"],[3,"High"]].map(([n,l])=>`<button type="button" class="chip ${vol===n?"on":""}" data-vol="${n}">${l}</button>`).join("")}</div><button class="ghost" id="au-test" type="button">▶ Play a test melody</button><p class="muted" style="margin-top:8px">Sounds use the traditional solfeggio tones (396 to 852 Hz). They are soft and bell-like. People enjoy them, but there is no scientific proof that any one tone heals; we use them for how they sound. Keep volume low for little ears.</p></div>`);
  document.getElementById("au-on").onclick=e=>{setOn(!cfg().sound);const b=e.currentTarget;b.textContent=cfg().sound?"On":"Off";b.classList.toggle("on",!!cfg().sound);if(cfg().sound)test()};
  document.querySelectorAll("#au-vol .chip").forEach(b=>b.onclick=()=>{setVol(+b.dataset.vol);document.querySelectorAll("#au-vol .chip").forEach(x=>x.classList.toggle("on",x===b));if(isOn())test()});
  document.getElementById("au-test").onclick=()=>{if(!isOn()){a.toast("Turn sounds on first");return}test()};
}
/* ----- always-visible sound button in the top bar ----- */
function paintBtn(b){
  const on=isOn();
  b.textContent=on?"🔊":"🔇";
  b.setAttribute("aria-pressed",String(on));
  b.setAttribute("aria-label",on?"Sounds are on. Tap to turn off":"Sounds are off. Tap to turn on");
  b.title=on?"Sounds on":"Sounds off";
  b.classList.toggle("nudge-snd",!on&&!cfg().sndSeen);
}
function injectTop(){
  const top=document.getElementById("top"),a=A();
  if(!top||!a||!a.S)return;
  const host=top.querySelector(".pills");if(!host)return;
  let b=top.querySelector("#snd-btn");
  if(!b){
    b=document.createElement("button");b.type="button";b.id="snd-btn";b.className="pill snd";
    host.appendChild(b);
    b.onclick=()=>{
      const on=!isOn();setOn(on);cfg().sndSeen=true;a.save();paintBtn(b);
      if(on){test();a.toast("Sounds on 🔊")}else a.toast("Sounds off")
    };
  }
  paintBtn(b);
}
function start(){
  const v=document.getElementById("view");if(v){new MutationObserver(injectGU).observe(v,{childList:true});injectGU()}
  const t=document.getElementById("top");if(t){new MutationObserver(injectTop).observe(t,{childList:true});injectTop()}
  document.addEventListener("click",()=>{const b=document.getElementById("snd-btn");if(b)paintBtn(b)},true);
}
window.GTAudio={cue,play,seq,ctx:ensure,isOn,setOn,setVol,test,hash,motif,SOL};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
