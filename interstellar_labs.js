/* Glimmer Trail: Interstellar+ labs. Five hands-on experiments, drawn and calculated on this device (no network, no downloads, no AI):
   Wave Lab (a Chladni plate: sound drawn in sand), Resonance Lab (a driven swing and its response curve), Circuit Lab (Ohm's law, series and parallel),
   Light Spectrum Lab (the whole electromagnetic spectrum), and Body Signals Lab (a heartbeat trace, brain-wave bands and a nerve impulse).
   Each lab is {icon,title,blurb,mount(el,api)} and mount returns a function that stops it. The numbers are real physics; the body signals are
   simple models made for learning, not recordings of a person. */
(function(){
"use strict";
const $=(s,r)=>(r||document).querySelector(s);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const fmt=(x,d)=>{if(!isFinite(x))return "–";const a=Math.abs(x);if(a===0)return "0";if(a>=1000||a<.01)return x.toExponential(2).replace("e+","×10^").replace("e-","×10^-");return (+x.toFixed(d==null?2:d)).toString()};
const SI=(x,u)=>{const p=[[1e12,"T"],[1e9,"G"],[1e6,"M"],[1e3,"k"],[1,""],[1e-3,"m"],[1e-6,"µ"],[1e-9,"n"],[1e-12,"p"],[1e-15,"f"]];for(const [m,s] of p)if(Math.abs(x)>=m)return (+(x/m).toPrecision(3))+" "+s+u;return x.toExponential(2)+" "+u};
const raf=(fn)=>{let on=true,id=0;const f=t=>{if(!on)return;fn(t);id=requestAnimationFrame(f)};id=requestAnimationFrame(f);return ()=>{on=false;cancelAnimationFrame(id)}};
const cv=(el,id)=>{const c=$(id,el);return {c,g:c.getContext("2d"),w:c.width,h:c.height}};
const volMul=A=>{try{return [0,.55,1,1.5][A.S().settings.vol||2]||1}catch(e){return 1}};
function tone(api){
  let osc=null,gain=null,ctx=null;
  return {
    get on(){return !!osc},
    start(f){
      const au=window.GTAudio;if(!au||!au.ctx)return false;
      if(!au.isOn()){try{au.setOn(true)}catch(e){}}
      ctx=au.ctx();if(!ctx)return false;if(ctx.state==="suspended")ctx.resume();
      osc=ctx.createOscillator();gain=ctx.createGain();osc.type="sine";osc.frequency.value=f;
      gain.gain.setValueAtTime(.0001,ctx.currentTime);gain.gain.exponentialRampToValueAtTime(.035*volMul(api.A),ctx.currentTime+.12);
      osc.connect(gain);gain.connect(ctx.destination);osc.start();return true;
    },
    set(f){if(osc)osc.frequency.setTargetAtTime(f,ctx.currentTime,.03)},
    stop(){if(!osc)return;const o=osc,g=gain,c=ctx;osc=null;try{g.gain.cancelScheduledValues(c.currentTime);g.gain.setTargetAtTime(.0001,c.currentTime,.05);o.stop(c.currentTime+.3)}catch(e){}}
  };
}
const LAB={};
/* ---------------- Wave Lab ---------------- */
const MODES=[[1,2],[1,3],[2,3],[1,4],[2,4],[3,4],[1,5],[2,5],[3,5],[4,5],[1,6],[3,6],[5,6],[2,7],[4,7],[5,7]];
LAB.wave={icon:"🌊",title:"Wave Lab",blurb:"Slide the pitch and watch sound draw patterns in sand.",
 mount(el,api){
  el.innerHTML=`<canvas class="is-canvas" id="wl-plate" width="180" height="180" style="max-width:440px;margin:0 auto;aspect-ratio:1" aria-label="A vibrating plate with sand gathered along the still lines"></canvas>
  <canvas class="is-canvas" id="wl-wave" width="640" height="150" style="margin-top:10px" aria-label="The sound wave"></canvas>
  <div class="is-ctl"><label for="wl-f">Pitch</label><input type="range" id="wl-f" min="0" max="1000" value="330"><b id="wl-fv"></b></div>
  <div class="is-ctl"><button type="button" class="big teal" id="wl-snd" style="margin:0">🔊 Hear it</button><button type="button" class="ghost" id="wl-sw">〰️ Sweep</button><button type="button" class="ghost" id="wl-440">A 440 Hz</button></div>
  <div class="is-read" id="wl-r"></div><p class="is-note" id="wl-n"></p>
  <p class="muted is-note">Real physics: a vibrating plate has still lines (nodes). Sand bounces off the parts that shake and settles on the parts that do not. The sand pattern here is calculated with a Chladni plate formula; it is a model, not a camera.</p>`;
  const P=cv(el,"#wl-plate"),W=cv(el,"#wl-wave"),sl=$("#wl-f",el),T=tone(api);
  const img=P.g.createImageData(P.w,P.h);let sweep=0,t0=performance.now();
  const hz=()=>100*Math.pow(10,sl.value/1000);
  const mode=u=>{const i=Math.min(MODES.length-2,Math.floor(u)),f=u-i;return [MODES[i][0]+(MODES[i+1][0]-MODES[i][0])*f,MODES[i][1]+(MODES[i+1][1]-MODES[i][1])*f]};
  function plate(ph){
    const [n,m]=mode(sl.value/1000*(MODES.length-1)),N=P.w,d=img.data,PI=Math.PI;
    for(let y=0;y<N;y++){const Y=y/(N-1),cy=Math.cos(m*PI*Y),cy2=Math.cos(n*PI*Y);
      for(let x=0;x<N;x++){
        const X=x/(N-1),dx=X*2-1,dy=Y*2-1,r=Math.sqrt(dx*dx+dy*dy),o=(y*N+x)*4;
        if(r>1){d[o+3]=0;continue}
        const v=Math.cos(n*PI*X)*cy-Math.cos(m*PI*X)*cy2,amp=Math.min(1,Math.abs(v)/1.3),sand=Math.exp(-(v*v)/.011),sh=.82+.18*Math.sin(ph);
        let R=(26+70*amp*sh),G=(36+60*amp*sh),B=(88+110*amp*sh);
        R=R+(255-R)*sand;G=G+(214-G)*sand;B=B+(120-B)*sand;
        const e=r>.965?(1-(r-.965)/.035):1;
        d[o]=R*e+180*(1-e);d[o+1]=G*e+170*(1-e);d[o+2]=B*e+255*(1-e);d[o+3]=255;
      }}
    P.g.putImageData(img,0,0);
  }
  function wave(ph){
    const g=W.g,w=W.w,h=W.h,f=hz(),cyc=1.5+Math.log10(f/100)*5;
    g.clearRect(0,0,w,h);g.fillStyle="#04051a";g.fillRect(0,0,w,h);
    g.strokeStyle="rgba(165,155,255,.25)";g.beginPath();g.moveTo(0,h/2);g.lineTo(w,h/2);g.stroke();
    g.lineWidth=3;g.strokeStyle="#46e0d0";g.shadowColor="#46e0d0";g.shadowBlur=10;g.beginPath();
    for(let x=0;x<=w;x++){const y=h/2-Math.sin(x/w*cyc*2*Math.PI-ph*2)*h*.34;x?g.lineTo(x,y):g.moveTo(x,y)}
    g.stroke();g.shadowBlur=0;g.lineWidth=1;
    const lw=w/cyc;g.strokeStyle="#ffd27a";g.fillStyle="#ffd27a";g.font="13px system-ui";
    g.beginPath();g.moveTo(14,h-20);g.lineTo(14+lw,h-20);g.moveTo(14,h-26);g.lineTo(14,h-14);g.moveTo(14+lw,h-26);g.lineTo(14+lw,h-14);g.stroke();
    g.fillText("one wavelength",14+lw/2-40,h-28);
  }
  function read(){
    const f=hz(),t=sl.value/1000;
    $("#wl-fv",el).textContent=Math.round(f)+" Hz";
    $("#wl-r",el).innerHTML=`<span>Frequency <b>${Math.round(f)} Hz</b></span><span>Period <b>${fmt(1000/f,2)} ms</b></span><span>Wavelength in air <b>${fmt(343/f,2)} m</b></span>`;
    $("#wl-n",el).textContent=t<.25?"Low pitch: only a few big regions vibrate together, so the sand makes a few simple lines.":t<.6?"Middle pitch: the plate splits into more vibrating regions, and the sand lines weave into more complicated shapes.":"High pitch: many small regions vibrate, so the sand pattern gets fine and intricate. Higher frequency means a shorter wavelength.";
    T.set(f);
  }
  sl.oninput=()=>{read();if(api.reduced()){plate(0);wave(0)}};
  $("#wl-snd",el).onclick=e=>{if(T.on){T.stop();e.currentTarget.textContent="🔊 Hear it"}else if(T.start(hz())){e.currentTarget.textContent="⏹ Stop"}};
  $("#wl-sw",el).onclick=()=>{sweep=sweep?0:1;$("#wl-sw",el).classList.toggle("on",!!sweep)};
  $("#wl-440",el).onclick=()=>{sl.value=Math.round(Math.log10(440/100)*1000/1);read()};
  read();plate(0);wave(0);
  const stopLoop=raf(t=>{
    if(sweep){let v=+sl.value+3;if(v>1000)v=0;sl.value=v;read()}
    if(api.reduced()&&!sweep)return;
    const ph=(t-t0)/1000*6;plate(ph);wave(ph);
  });
  return ()=>{stopLoop();T.stop()};
 }};
/* ---------------- Resonance Lab ---------------- */
LAB.resonance={icon:"🎢",title:"Resonance Lab",blurb:"Push a swing at different rhythms and find the one that makes it soar.",
 mount(el,api){
  el.innerHTML=`<canvas class="is-canvas" id="rl-sim" width="640" height="240" aria-label="A swing being pushed"></canvas>
  <canvas class="is-canvas" id="rl-cur" width="640" height="170" style="margin-top:10px" aria-label="How much the swing is amplified at each pushing rhythm"></canvas>
  <div class="is-ctl"><label for="rl-f">Push rhythm</label><input type="range" id="rl-f" min="30" max="200" value="55"><b id="rl-fv"></b></div>
  <div class="is-ctl"><label>Friction</label><button type="button" class="chip" data-z="0.03">Low</button><button type="button" class="chip on" data-z="0.08">Medium</button><button type="button" class="chip" data-z="0.25">High</button><button type="button" class="ghost" id="rl-nat">Push at the natural rhythm</button><button type="button" class="ghost" id="rl-rs">Reset</button></div>
  <div class="is-read" id="rl-r"></div><p class="is-note" id="rl-n"></p>`;
  const S=cv(el,"#rl-sim"),C=cv(el,"#rl-cur"),sl=$("#rl-f",el),F0=1,w0=2*Math.PI*F0;
  let zeta=.08,x=0,v=0,t=0,last=0,peak=0,pk=[];
  const Fd=w0*w0*.05;
  const gain=f=>{const w=2*Math.PI*f,A=Fd/Math.sqrt(Math.pow(w0*w0-w*w,2)+Math.pow(2*zeta*w0*w,2));return A/(Fd/(w0*w0))};
  const freq=()=>sl.value/100;
  function msg(){
    const f=freq(),G=gain(f);
    $("#rl-fv",el).textContent=f.toFixed(2)+" Hz";
    $("#rl-r",el).innerHTML=`<span>Natural rhythm <b>${F0.toFixed(2)} Hz</b></span><span>Your pushes <b>${f.toFixed(2)} Hz</b></span><span>Swing size vs. one slow push <b>×${G<10?G.toFixed(1):Math.round(G)}</b></span>`;
    $("#rl-n",el).textContent=Math.abs(f-F0)<.07?"Resonance! Each push arrives just as the swing moves the right way, so the energy adds up every swing. Friction is what finally limits it.":f<F0?"Too slow: the swing finishes and waits before the next push, so the pushes never build up.":"Too fast: pushes arrive while the swing is still coming back, and they work against it.";
  }
  function draw(){
    let g=S.g;g.clearRect(0,0,S.w,S.h);g.fillStyle="#04051a";g.fillRect(0,0,S.w,S.h);
    const px=S.w/2,top=24,L=170,sc=S.w*.36;
    const ang=clamp(x*1.2,-1.35,1.35),bx=px+Math.sin(ang)*L,by=top+Math.cos(ang)*L;
    g.strokeStyle="#7f86c9";g.lineWidth=4;g.beginPath();g.moveTo(px-70,top);g.lineTo(px+70,top);g.stroke();
    g.lineWidth=3;g.strokeStyle="#cfd3ff";g.beginPath();g.moveTo(px,top);g.lineTo(bx,by);g.stroke();
    g.shadowColor="#8b7bff";g.shadowBlur=18;g.fillStyle="#8b7bff";g.beginPath();g.arc(bx,by,17,0,7);g.fill();g.shadowBlur=0;
    const f=freq(),ph=Math.sin(2*Math.PI*f*t);g.fillStyle="#ffd27a";g.font="14px system-ui";
    g.fillText("push",20,S.h-18);g.beginPath();g.arc(70,S.h-23,5+Math.abs(ph)*10,0,7);g.fillStyle=ph>0?"#46e0d0":"#ff8fd0";g.fill();
    g.fillStyle="#aab1da";g.fillText("swing size: "+Math.round(Math.min(1.35,peak)/1.35*100)+"%",S.w-150,S.h-18);
    g=C.g;g.clearRect(0,0,C.w,C.h);g.fillStyle="#04051a";g.fillRect(0,0,C.w,C.h);
    const gx=f2=>20+(f2-.3)/1.7*(C.w-40),gm=Math.max(2,gain(F0)),gy=v2=>C.h-24-v2/gm*(C.h-50);
    g.strokeStyle="#46e0d0";g.lineWidth=3;g.beginPath();for(let k=0;k<=200;k++){const f2=.3+k/200*1.7;k?g.lineTo(gx(f2),gy(gain(f2))):g.moveTo(gx(f2),gy(gain(f2)))}g.stroke();
    g.strokeStyle="rgba(255,210,122,.6)";g.setLineDash([5,5]);g.beginPath();g.moveTo(gx(F0),8);g.lineTo(gx(F0),C.h-24);g.stroke();g.setLineDash([]);
    g.fillStyle="#ffd27a";g.beginPath();g.arc(gx(f),gy(gain(f)),8,0,7);g.fill();
    g.fillStyle="#aab1da";g.font="12px system-ui";g.fillText("0.3 Hz",20,C.h-8);g.fillText("2.0 Hz",C.w-52,C.h-8);g.fillText("pushing rhythm →",C.w/2-40,C.h-8);g.fillText("bigger swing ↑",22,16);
  }
  el.querySelectorAll("[data-z]").forEach(b=>b.onclick=()=>{zeta=+b.dataset.z;el.querySelectorAll("[data-z]").forEach(o=>o.classList.toggle("on",o===b));msg()});
  sl.oninput=()=>{msg()};
  $("#rl-nat",el).onclick=()=>{sl.value=F0*100;msg()};
  $("#rl-rs",el).onclick=()=>{x=0;v=0;peak=0;pk=[]};
  msg();
  const stopLoop=raf(ts=>{
    const dtR=last?Math.min(.05,(ts-last)/1000):.016;last=ts;
    const n=Math.ceil(dtR/.004),dt=dtR/n,f=freq();
    for(let k=0;k<n;k++){const a=-w0*w0*x-2*zeta*w0*v+Fd*Math.sin(2*Math.PI*f*t);v+=a*dt;x+=v*dt;t+=dt;if(Math.abs(x)>peak)peak=Math.abs(x)}
    peak*=.9985;draw();
  });
  return stopLoop;
 }};
/* ---------------- Circuit Lab ---------------- */
LAB.circuit={icon:"🔌",title:"Circuit Lab",blurb:"Build series and parallel circuits and watch Ohm's law work.",
 mount(el,api){
  const RS=[10,22,47,100];let V=9,R1=22,R2=47,par=false;
  el.innerHTML=`<canvas class="is-canvas" id="cl-c" width="640" height="300" aria-label="A circuit with a battery and two bulbs"></canvas>
  <div class="is-ctl"><label for="cl-v">Battery</label><input type="range" id="cl-v" min="1" max="12" value="9"><b id="cl-vv"></b></div>
  <div class="is-ctl"><label>Wiring</label><button type="button" class="chip on" data-m="s">In a line (series)</button><button type="button" class="chip" data-m="p">Side by side (parallel)</button></div>
  <div class="is-ctl"><label>Bulb 1</label>${RS.map(r=>`<button type="button" class="chip ${r===22?"on":""}" data-r1="${r}">${r} Ω</button>`).join("")}</div>
  <div class="is-ctl"><label>Bulb 2</label>${RS.map(r=>`<button type="button" class="chip ${r===47?"on":""}" data-r2="${r}">${r} Ω</button>`).join("")}</div>
  <div class="is-read" id="cl-r"></div><p class="is-note" id="cl-n"></p>
  <p class="muted is-note">V = I × R (volts = amps × ohms) and P = V × I (watts). Bulb brightness shows each bulb's power. This is a simplified model: ideal battery, bulbs behave like fixed resistors.</p>`;
  const C=cv(el,"#cl-c");let dots=[];
  function calc(){
    if(!par){const Rt=R1+R2,I=V/Rt;return {Rt,I,I1:I,I2:I,V1:I*R1,V2:I*R2,P1:I*I*R1,P2:I*I*R2}}
    const I1=V/R1,I2=V/R2;return {Rt:1/(1/R1+1/R2),I:I1+I2,I1,I2,V1:V,V2:V,P1:V*I1,P2:V*I2};
  }
  function readout(){
    const c=calc();$("#cl-vv",el).textContent=V+" V";
    $("#cl-r",el).innerHTML=`<span>Total resistance <b>${fmt(c.Rt,1)} Ω</b></span><span>Battery current <b>${fmt(c.I*1000,0)} mA</b></span><span>Bulb 1 <b>${fmt(c.V1,2)} V · ${fmt(c.I1*1000,0)} mA · ${fmt(c.P1,2)} W</b></span><span>Bulb 2 <b>${fmt(c.V2,2)} V · ${fmt(c.I2*1000,0)} mA · ${fmt(c.P2,2)} W</b></span>`;
    const hot=Math.max(c.P1,c.P2)>5;
    $("#cl-n",el).textContent=(par?"Parallel: both bulbs get the full battery voltage, and the currents add up. If one bulb broke, the other would stay lit. The bulb with the smaller resistance carries more current.":"Series: the same current goes through both bulbs and the battery's voltage is shared between them (the two shares add up to "+V+" V). If one bulb broke, the loop would be cut and both would go out. The bigger resistance takes the bigger share of the voltage.")+(hot?" 🔥 Over 5 W in one bulb: a real one would get very hot.":"");
  }
  function build(){dots=[];for(let k=0;k<24;k++)dots.push(k/24)}
  function pos(pts,u){let tot=0;const seg=[];for(let i=1;i<pts.length;i++){const d=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);seg.push(d);tot+=d}let d=u*tot;for(let i=0;i<seg.length;i++){if(d<=seg[i]){const f=d/seg[i];return [pts[i][0]+(pts[i+1][0]-pts[i][0])*f,pts[i][1]+(pts[i+1][1]-pts[i][1])*f]}d-=seg[i]}return pts[0]}
  function bulb(g,x,y,P,label){
    const b=clamp(Math.sqrt(P/6),0,1);
    const gr=g.createRadialGradient(x,y,2,x,y,46);gr.addColorStop(0,`rgba(255,${200+40*b|0},120,${.15+.85*b})`);gr.addColorStop(1,"rgba(255,200,100,0)");
    g.fillStyle=gr;g.beginPath();g.arc(x,y,46,0,7);g.fill();
    g.fillStyle=`rgba(255,${210+30*b|0},140,${.25+.75*b})`;g.strokeStyle="#cfd3ff";g.lineWidth=3;g.beginPath();g.arc(x,y,17,0,7);g.fill();g.stroke();
    g.fillStyle="#cfd3ff";g.font="13px system-ui";g.fillText(label,x-24,y+40);
  }
  function draw(ts){
    const g=C.g,W=C.w,H=C.h,c=calc(),L=70,R=W-70,T=60,B=H-48,M=(T+B)/2+10;
    g.clearRect(0,0,W,H);g.fillStyle="#04051a";g.fillRect(0,0,W,H);
    g.strokeStyle="#7f86c9";g.lineWidth=4;g.lineJoin="round";
    g.beginPath();g.moveTo(L,B);g.lineTo(L,T);g.lineTo(R,T);g.lineTo(R,B);g.lineTo(L,B);g.stroke();
    if(par){g.beginPath();g.moveTo(L,M);g.lineTo(R,M);g.stroke();bulb(g,W/2,T,c.P1,"Bulb 1");bulb(g,W/2,M,c.P2,"Bulb 2")}
    else{bulb(g,W*.36,T,c.P1,"Bulb 1");bulb(g,W*.64,T,c.P2,"Bulb 2")}
    g.fillStyle="#0b0c2a";g.fillRect(W/2-34,B-14,68,28);g.fillStyle="#ffd27a";g.fillRect(W/2-18,B-12,6,24);g.fillRect(W/2-4,B-6,6,12);g.fillStyle="#cfd3ff";g.font="13px system-ui";g.fillText(V+" V",W/2+12,B+5);
    const s=(ts||0)/1000;g.fillStyle="#46e0d0";
    const run=(pts,I)=>{const sp=clamp(I*2.2,.04,2.4)*.12;for(const d of dots){const p=pos(pts,((d+s*sp)%1+1)%1);g.beginPath();g.arc(p[0],p[1],3.2,0,7);g.fill()}};
    run([[L,B],[L,T],[R,T],[R,B],[L,B]],c.I1);
    if(par)run([[L,B],[L,M],[R,M],[R,B],[L,B]],c.I2);
  }
  build();readout();
  $("#cl-v",el).oninput=e=>{V=+e.target.value;readout()};
  el.querySelectorAll("[data-m]").forEach(b=>b.onclick=()=>{par=b.dataset.m==="p";el.querySelectorAll("[data-m]").forEach(o=>o.classList.toggle("on",o===b));readout()});
  el.querySelectorAll("[data-r1]").forEach(b=>b.onclick=()=>{R1=+b.dataset.r1;el.querySelectorAll("[data-r1]").forEach(o=>o.classList.toggle("on",o===b));readout()});
  el.querySelectorAll("[data-r2]").forEach(b=>b.onclick=()=>{R2=+b.dataset.r2;el.querySelectorAll("[data-r2]").forEach(o=>o.classList.toggle("on",o===b));readout()});
  const stopLoop=raf(ts=>draw(api.reduced()?0:ts));
  return stopLoop;
 }};
/* ---------------- Light Spectrum Lab ---------------- */
const RG=[["Gamma rays",0,1e-11,"#d6b3ff","Made by radioactive atoms and by cosmic events. Very high energy; passes through most things."],["X-rays",1e-11,1e-8,"#9fd3ff","Pass through soft tissue but are stopped by bone, so they make shadow pictures of bones."],["Ultraviolet",1e-8,3.8e-7,"#a58bff","Just beyond violet. The Sun's UV tans and burns skin, and it is why we wear sunscreen."],["Visible light",3.8e-7,7.5e-7,"#ffffff","The tiny band your eyes can see. Each colour is a different wavelength."],["Infrared",7.5e-7,1e-3,"#ff8f7a","Felt as heat. Remote controls and night-vision cameras use it."],["Microwaves",1e-3,.3,"#ffc27a","Used by microwave ovens, radar and Wi-Fi (about 12 cm)."],["Radio waves",.3,1e4,"#7affc8","Used for radio, TV and phones. Wavelengths range from about a football pitch to many kilometres."]];
function rgb(nm){let r=0,g=0,b=0;if(nm>=380&&nm<440){r=-(nm-440)/60;b=1}else if(nm<490){g=(nm-440)/50;b=1}else if(nm<510){g=1;b=-(nm-510)/20}else if(nm<580){r=(nm-510)/70;g=1}else if(nm<645){r=1;g=-(nm-645)/65}else if(nm<=750){r=1}
  const f=nm<420?.3+.7*(nm-380)/40:nm>700?.3+.7*(750-nm)/50:1;return `rgb(${Math.round(255*Math.pow(r*f,.8))},${Math.round(255*Math.pow(g*f,.8))},${Math.round(255*Math.pow(b*f,.8))})`}
LAB.spectrum={icon:"🌈",title:"Light Spectrum Lab",blurb:"Slide through the whole electromagnetic spectrum, from radio to gamma rays.",
 mount(el,api){
  el.innerHTML=`<canvas class="is-canvas" id="sl-c" width="640" height="260" aria-label="The electromagnetic spectrum"></canvas>
  <div class="is-ctl"><label for="sl-x">Wavelength</label><input type="range" id="sl-x" min="-1300" max="400" value="-620"><b id="sl-w"></b></div>
  <div class="is-ctl"><button type="button" class="chip" data-nm="-6.4">🌈 Violet</button><button type="button" class="chip" data-nm="-6.15">🌈 Red</button><button type="button" class="chip" data-nm="-0.92">📶 Wi-Fi</button><button type="button" class="chip" data-nm="-10">🦴 X-ray</button></div>
  <div class="is-read" id="sl-r"></div><p class="is-note" id="sl-n"></p>
  <p class="muted is-note">All of these are the same kind of wave (an electromagnetic wave) travelling at the speed of light, 299,792,458 m/s in a vacuum. Frequency = speed ÷ wavelength, and a photon's energy = Planck's constant × frequency. The boundaries between regions are approximate.</p>`;
  const C=cv(el,"#sl-c"),sl=$("#sl-x",el),c=299792458,h=6.62607015e-34,eV=1.602176634e-19;
  const lam=()=>Math.pow(10,sl.value/100);
  function region(l){return RG.find(r=>l>=r[1]&&l<r[2])||RG[0]}
  function draw(ph){
    const g=C.g,W=C.w,H=C.h,l=lam(),r=region(l),x=Math.log10(l);
    g.clearRect(0,0,W,H);g.fillStyle="#04051a";g.fillRect(0,0,W,H);
    const X=lx=>20+(4-lx)/16*(W-40);
    RG.forEach(q=>{const a=Math.log10(Math.max(1e-13,q[1]||1e-13)),b=Math.log10(q[2]);const x0=X(b),x1=X(a);
      g.globalAlpha=q===r?1:.55;g.fillStyle=q[0]==="Visible light"?(()=>{const gg=g.createLinearGradient(X(Math.log10(7.5e-7)),0,X(Math.log10(3.8e-7)),0);[750,650,600,550,500,450,380].forEach((nm,i)=>gg.addColorStop(i/6,rgb(nm)));return gg})():q[3];
      g.fillRect(x0,30,Math.max(3,x1-x0),34);});
    g.globalAlpha=1;g.fillStyle="#aab1da";g.font="11px system-ui";
    [["gamma",-12],["X-ray",-9.5],["UV",-7.4],["IR",-4.5],["micro",-1.8],["radio",1.5]].forEach(([n,lx])=>g.fillText(n,X(lx)-12,22));
    const mx=X(x);g.strokeStyle="#ffd27a";g.lineWidth=3;g.beginPath();g.moveTo(mx,24);g.lineTo(mx,72);g.stroke();
    g.fillStyle="#ffd27a";g.beginPath();g.moveTo(mx-7,72);g.lineTo(mx+7,72);g.lineTo(mx,82);g.fill();
    const nm=l*1e9,vis=nm>=380&&nm<=750,col=vis?rgb(nm):"#46e0d0";
    g.strokeStyle=col;g.lineWidth=3;g.shadowColor=col;g.shadowBlur=vis?14:6;g.beginPath();
    const cyc=clamp(2+(3.5-x)*.9,1.2,16);
    for(let px=0;px<=W;px++){const y=170-Math.sin(px/W*cyc*2*Math.PI-ph)*52;px?g.lineTo(px,y):g.moveTo(px,y)}
    g.stroke();g.shadowBlur=0;g.fillStyle="#aab1da";g.font="12px system-ui";g.fillText("(the wave drawn here is for illustration; the number of ripples follows the wavelength)",20,H-8);
  }
  function read(){
    const l=lam(),f=c/l,E=h*f/eV,r=region(l);
    const wtxt=l<1e-6?SI(l,"m"):l<1?SI(l,"m"):fmt(l,2)+" m";
    $("#sl-w",el).textContent=wtxt;
    $("#sl-r",el).innerHTML=`<span><b>${r[0]}</b></span><span>Frequency <b>${SI(f,"Hz")}</b></span><span>Photon energy <b>${E>=1?SI(E,"eV"):SI(E,"eV")}</b></span>${l>=3.8e-7&&l<=7.5e-7?`<span style="background:${rgb(l*1e9)};color:#000 !important"><b style="color:#000 !important">a colour you can see</b></span>`:""}`;
    $("#sl-n",el).textContent=r[4]+(E>1e3?" Photons here carry a lot of energy each, which is why this radiation can ionise atoms.":E<1e-3?" Each photon carries a tiny amount of energy.":"");
  }
  sl.oninput=()=>{read();if(api.reduced())draw(0)};
  el.querySelectorAll("[data-nm]").forEach(b=>b.onclick=()=>{sl.value=Math.round(+b.dataset.nm*100);read()});
  read();draw(0);
  return raf(ts=>{if(!api.reduced())draw(ts/300)});
 }};
/* ---------------- Body Signals Lab ---------------- */
const G=(x,m,s,a)=>a*Math.exp(-Math.pow((x-m)/s,2));
const ecg=p=>G(p,.12,.03,.13)+G(p,.215,.009,-.12)+G(p,.245,.011,1)+G(p,.275,.011,-.22)+G(p,.45,.05,.3);
const BANDS=[["Delta","0.5 to 4 Hz",2,"Strongest in deep, dreamless sleep."],["Theta","4 to 8 Hz",6,"Drowsiness, daydreaming and light sleep."],["Alpha","8 to 13 Hz",10,"Relaxed and awake, often with eyes closed."],["Beta","13 to 30 Hz",20,"Alert, active thinking and concentration."],["Gamma","30 Hz and up",40,"Fast activity linked to complex processing."]];
LAB.body={icon:"💓",title:"Body Signals Lab",blurb:"See a heartbeat trace, brain-wave bands and a nerve impulse.",
 mount(el,api){
  let tab="heart",bpm=72,band=2,stim=70,fire=-1;
  el.innerHTML=`<div class="is-ctl"><button type="button" class="chip on" data-t="heart">💓 Heart</button><button type="button" class="chip" data-t="brain">🧠 Brain</button><button type="button" class="chip" data-t="nerve">⚡ Nerve</button></div>
  <canvas class="is-canvas" id="bl-c" width="640" height="240" aria-label="A body signal trace"></canvas><div id="bl-ctl"></div><div class="is-read" id="bl-r"></div><p class="is-note" id="bl-n"></p>
  <p class="muted is-note">These traces are simple models made for learning, not recordings of a real person. Real body signals are measured with sensitive instruments: an ECG for the heart, an EEG for the brain.</p>`;
  const C=cv(el,"#bl-c");let t0=performance.now();
  function ui(){
    const c=$("#bl-ctl",el),r=$("#bl-r",el),n=$("#bl-n",el);
    if(tab==="heart"){c.innerHTML=`<div class="is-ctl"><label for="bl-bpm">Heart rate</label><input type="range" id="bl-bpm" min="45" max="160" value="${bpm}"><b id="bl-bv">${bpm} beats a minute</b></div>`;
      $("#bl-bpm",el).oninput=e=>{bpm=+e.target.value;$("#bl-bv",el).textContent=bpm+" beats a minute";info()}}
    else if(tab==="brain"){c.innerHTML=`<div class="is-ctl">${BANDS.map((b,i)=>`<button type="button" class="chip ${i===band?"on":""}" data-b="${i}">${b[0]}</button>`).join("")}</div>`;
      c.querySelectorAll("[data-b]").forEach(b=>b.onclick=()=>{band=+b.dataset.b;ui()})}
    else{c.innerHTML=`<div class="is-ctl"><label for="bl-s">Stimulus</label><input type="range" id="bl-s" min="0" max="100" value="${stim}"><b id="bl-sv">${stim}</b><button type="button" class="big" id="bl-zap" style="margin:0;flex:0 0 auto">⚡ Zap the nerve</button></div>`;
      $("#bl-s",el).oninput=e=>{stim=+e.target.value;$("#bl-sv",el).textContent=stim};$("#bl-zap",el).onclick=()=>{fire=performance.now()}}
    info();
  }
  function info(){
    const r=$("#bl-r",el),n=$("#bl-n",el);
    if(tab==="heart"){r.innerHTML=`<span>Rate <b>${bpm} per minute</b></span><span>One beat every <b>${(60000/bpm).toFixed(0)} ms</b></span><span>Signal at the skin <b>about 1 mV</b></span>`;
      n.textContent="Each heartbeat starts with a tiny electrical signal from the heart's natural pacemaker. The small bump (P) is the upper chambers firing, the tall spike (QRS) is the big lower chambers firing, and the last bump (T) is them resetting.";}
    else if(tab==="brain"){const b=BANDS[band];r.innerHTML=`<span><b>${b[0]}</b> waves</span><span>${b[1]}</span><span>Signal at the scalp <b>about 10 to 100 µV</b></span>`;n.textContent=b[3]+" The brain always makes a mixture of bands; which one dominates changes with what you are doing.";}
    else{r.innerHTML=`<span>Resting <b>−70 mV</b></span><span>Threshold <b>about −55 mV</b></span><span>Peak <b>about +30 mV</b></span><span>Lasts about <b>1 ms</b></span>`;
      n.textContent="A nerve cell is all-or-nothing: a stimulus below the threshold fades away, and one above it triggers the same full-size spike every time. A stronger stimulus makes the nerve fire more often, not bigger.";}
  }
  function nerveV(ms,s){
    const thr=45;if(s<thr)return -70+s*.2*Math.exp(-ms/1.2)*(ms>0?1:0);
    if(ms<0)return -70;if(ms<.3)return -70+15*ms/.3*1;const u=ms-.3;
    if(u<.35)return -55+85*(u/.35);if(u<.9)return 30-(u-.35)/.55*115;if(u<1.9)return -85+15*((u-.9)/1)*1;return -70;
  }
  function draw(ts){
    const g=C.g,W=C.w,H=C.h,t=(ts-t0)/1000;
    g.clearRect(0,0,W,H);g.fillStyle="#04051a";g.fillRect(0,0,W,H);
    g.strokeStyle="rgba(165,155,255,.14)";g.lineWidth=1;for(let x=0;x<W;x+=40){g.beginPath();g.moveTo(x,0);g.lineTo(x,H);g.stroke()}for(let y=0;y<H;y+=40){g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke()}
    g.lineWidth=3;g.lineJoin="round";
    if(tab==="heart"){
      g.strokeStyle="#6dff9c";g.shadowColor="#6dff9c";g.shadowBlur=10;g.beginPath();const pps=140;
      for(let x=0;x<W;x++){const tt=t-(W-x)/pps,p=((tt*bpm/60)%1+1)%1,y=H*.62-ecg(p)*H*.5;x?g.lineTo(x,y):g.moveTo(x,y)}g.stroke();g.shadowBlur=0;
    }else if(tab==="brain"){
      const f=BANDS[band][2];g.strokeStyle="#9d8bff";g.shadowColor="#9d8bff";g.shadowBlur=10;g.beginPath();const win=3;
      for(let x=0;x<W;x++){const tt=t-(W-x)/W*win;let y=Math.sin(2*Math.PI*f*tt)*.55+Math.sin(2*Math.PI*f*1.7*tt+1)*.18+Math.sin(2*Math.PI*(f*.43)*tt+2)*.15+Math.sin(tt*9.1+x*.002)*.06;y=H/2-y*H*.36;x?g.lineTo(x,y):g.moveTo(x,y)}g.stroke();g.shadowBlur=0;
      g.fillStyle="#aab1da";g.font="12px system-ui";g.fillText("3 seconds",W-80,H-10);
    }else{
      const vy=v=>H-30-(v+90)/130*(H-60);g.strokeStyle="rgba(255,210,122,.5)";g.setLineDash([5,5]);g.beginPath();g.moveTo(0,vy(-55));g.lineTo(W,vy(-55));g.stroke();g.setLineDash([]);
      g.fillStyle="#aab1da";g.font="12px system-ui";g.fillText("threshold −55 mV",8,vy(-55)-6);g.fillText("resting −70 mV",8,vy(-70)-6);g.fillText("+30 mV",8,vy(30)-6);
      const prog=fire<0?-1:Math.min(1,(ts-fire)/2600),span=4.2;
      g.strokeStyle="#ffd27a";g.shadowColor="#ffd27a";g.shadowBlur=10;g.beginPath();
      for(let x=0;x<=W;x++){const ms=(x/W)*span-.5;let v=-70;if(prog>=0&&x/W<=.12+prog*.88)v=nerveV(ms,stim);x?g.lineTo(x,vy(v)):g.moveTo(x,vy(v))}g.stroke();g.shadowBlur=0;
      g.fillStyle="#aab1da";g.fillText(fire<0?"Press the Zap button":(stim<45?"Below threshold: it fades away":"Above threshold: a full spike"),W-210,H-10);
    }
  }
  el.querySelectorAll("[data-t]").forEach(b=>b.onclick=()=>{tab=b.dataset.t;el.querySelectorAll("[data-t]").forEach(o=>o.classList.toggle("on",o===b));ui()});
  ui();
  return raf(ts=>draw(ts));
 }};
window.GTCosmosLabs=LAB;
})();
