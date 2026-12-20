/* Glimmer Trail: Pet Cart Dodger. Your pet rides a little cart down a road in the sky-lands. Steer between three lanes to dodge rocks, logs and puddles and to scoop up coins and stars.
   - One player: tap the left or right half of the picture, swipe, press the big arrow buttons, or use the arrow keys (or A and D) to change lane. The road looks like it runs away from you (a light 3D look drawn on a canvas, no 3D library needed).
   - Gentle by design: a bump only wobbles the cart, slows it for a moment and drops up to two coins. There is no game over. A ride lasts about a minute (a little shorter for Seedlings), speeds up slowly, and always leaves a free lane you can reach one step at a time.
   - Two players on one screen: the picture splits into two roads, one on top and one below, each with its own tap halves (and keys: A and D for the top road, the left and right arrows for the bottom). Both roads have exactly the same obstacles, so it is fair. The result celebrates both riders.
   - Buddy's level (1 to 5) follows how you do and sets the speed and how busy the road is. Each ride gives +1 star and is logged. Sounds (if on): a chirp for coins, a soft thud for a bump, a chime at the finish. Reduce motion removes the cart wobble and the scenery sway.
   - Pauses by itself if the tab is hidden. Uses the shared Buddy kit from gamenight.js. Loaded after reflect.js. */
(function(){
"use strict";
const kit=window.GTNight&&window.GTNight.kit;
if(!kit)return;
const {$,$$,esc,pick,reduced,later,stopAll,tone,who,petHTML,mood,say,finishGame,resultCard}=kit;
const lv=n=>Math.max(1,Math.min(5,(n|0)||1));
const rngMake=seed=>{let s=seed>>>0;return()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}};
const OBS=["rock","log","puddle","rock","log"];
/* ---------- the road: rows of things, the same for every rider ---------- */
function genRows(seed,len,gap,density){
  const rnd=rngMake(seed),rows=[];let path=1,z=70,coins=0;
  while(z<len){
    const mv=rnd();path=Math.max(0,Math.min(2,path+(mv<.3?-1:mv>.7?1:0)));
    const items=[],others=[0,1,2].filter(l=>l!==path);
    for(let i=others.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[others[i],others[j]]=[others[j],others[i]]}
    const nb=rnd()<density?(rnd()<.4?2:1):0;
    for(let i=0;i<nb;i++)items.push({lane:others[i],type:OBS[Math.floor(rnd()*OBS.length)]});
    if(rnd()<.85){const star=rnd()<.08;items.push({lane:path,type:star?"star":"coin"});coins+=star?3:1}
    if(nb<2&&rnd()<.2){items.push({lane:others[others.length-1],type:"coin"});coins+=1}
    rows.push({z,items,path});
    z+=gap*(.9+rnd()*.35);
  }
  return {rows,coins};
}
const PARAMS={s:{base:22,gap:38,dens:.45,T:55},p:{base:28,gap:31,dens:.6,T:70},e:{base:32,gap:28,dens:.75,T:80}};
/* ---------- one rider on one road ---------- */
function makeRun(cv,o){
  const cx=cv.getContext("2d"),W=o.W,H=o.H,hz=H*.3,gY=H*.84,roadHalf=W*.44;
  const st={t:0,dist:0,lane:1,curL:1,coins:0,bumps:0,slow:0,wob:0,got:{},done:false,fx:[]};
  const rows=o.rows;
  const sp=t=>o.base*(1+.5*Math.min(1,t/o.T));
  const proj=z=>1/(1+z/38);
  const X=(lane,s)=>W/2+(lane-1)*(roadHalf*2/3)*s;
  const Y=s=>hz+(gY-hz)*s;
  function move(d){if(!st.done)st.lane=Math.max(0,Math.min(2,st.lane+d))}
  function step(dt){
    if(st.done)return;
    dt=Math.min(dt,.05);st.t+=dt;
    const v=sp(st.t)*(st.slow>0?.6:1);st.slow=Math.max(0,st.slow-dt);st.wob=Math.max(0,st.wob-dt);
    st.dist+=v*dt;
    st.curL+=(st.lane-st.curL)*Math.min(1,dt*11);
    for(let i=0;i<rows.length;i++){
      const r=rows[i],rel=r.z-st.dist;
      if(rel>3)break;
      if(rel<-3||st.got[i])continue;
      if(Math.abs(rel)<1.6){
        st.got[i]=true;
        r.items.forEach(it=>{
          if(Math.abs(st.curL-it.lane)>.55)return;
          if(it.type==="coin"||it.type==="star"){const val=it.type==="star"?3:1;st.coins+=val;st.fx.push({t:st.t,lane:it.lane,k:"coin",v:val});o.on("coin",st)}
          else{st.bumps++;st.slow=1;st.wob=.7;if(it.type!=="puddle")st.coins=Math.max(0,st.coins-2);st.fx.push({t:st.t,lane:it.lane,k:"bump"});o.on("bump",st)}
        });
      }
    }
    if(st.t>=o.T){st.done=true;o.on("finish",st)}
  }
  const tri=(x,y,w,h,col)=>{cx.fillStyle=col;cx.beginPath();cx.moveTo(x,y-h);cx.lineTo(x-w,y);cx.lineTo(x+w,y);cx.closePath();cx.fill()};
  function draw(){
    const g=cx.createLinearGradient(0,0,0,hz+10);g.addColorStop(0,"#7dd3fc");g.addColorStop(1,"#fef3c7");cx.fillStyle=g;cx.fillRect(0,0,W,hz+10);
    cx.fillStyle="#fde68a";cx.beginPath();cx.arc(W*.78,hz*.55,W*.05,0,6.3);cx.fill();
    cx.fillStyle="#86efac";cx.fillRect(0,hz,W,H-hz);
    cx.fillStyle="#a7f3d0";cx.beginPath();cx.moveTo(0,hz);for(let i=0;i<=8;i++)cx.lineTo(W*i/8,hz-(i%2?12:4));cx.lineTo(W,hz);cx.closePath();cx.fill();
    /* road */
    cx.fillStyle="#6b7280";cx.beginPath();cx.moveTo(W/2-roadHalf*.02,hz);cx.lineTo(W/2+roadHalf*.02,hz);cx.lineTo(W/2+roadHalf,gY+H*.16);cx.lineTo(W/2-roadHalf,gY+H*.16);cx.closePath();cx.fill();
    cx.strokeStyle="#fde68a";cx.lineWidth=3;cx.beginPath();cx.moveTo(W/2-roadHalf*.02,hz);cx.lineTo(W/2-roadHalf,gY+H*.16);cx.moveTo(W/2+roadHalf*.02,hz);cx.lineTo(W/2+roadHalf,gY+H*.16);cx.stroke();
    const space=14,off=st.dist%space;
    cx.strokeStyle="rgba(255,255,255,.8)";
    for(let k=0;k<14;k++){const z0=k*space-off,z1=z0+space*.45;if(z1<=0)continue;const s0=proj(Math.max(0,z0)),s1=proj(z1);for(const ln of [.5,1.5]){cx.lineWidth=Math.max(1,3*s0);cx.beginPath();cx.moveTo(X(ln,s0)-(ln-1)*0,Y(s0));cx.lineTo(X(ln,s1),Y(s1));cx.stroke()}}
    /* roadside trees */
    for(let k=0;k<7;k++){const z=k*space*1.3-(st.dist%(space*1.3))+4;if(z<=0)continue;const s=proj(z),y=Y(s);const sway=o.rm?0:Math.sin(st.t*2+k)*1.2*s;cx.font=Math.round(46*s)+"px serif";cx.textAlign="center";cx.textBaseline="bottom";cx.fillText("🌲",W/2-roadHalf*s*1.18+sway,y);cx.fillText(k%2?"🌳":"🌲",W/2+roadHalf*s*1.18-sway,y)}
    /* things, far to near */
    const vis=[];
    for(let i=0;i<rows.length;i++){const r=rows[i],rel=r.z-st.dist;if(rel>150)break;if(rel<-2)continue;r.items.forEach(it=>{if(st.got[i]&&(it.type==="coin"||it.type==="star")&&Math.abs(st.curL-it.lane)<=.55)return;vis.push({rel,it})})}
    vis.sort((a,b)=>b.rel-a.rel);
    vis.forEach(({rel,it})=>{
      const s=proj(Math.max(0,rel)),x=X(it.lane,s),y=Y(s),u=W*.06*s*2.2;
      if(it.type==="rock"){cx.fillStyle="#78716c";cx.beginPath();cx.ellipse(x,y-u*.35,u*.62,u*.42,0,0,6.3);cx.fill();cx.fillStyle="#a8a29e";cx.beginPath();cx.ellipse(x-u*.15,y-u*.5,u*.25,u*.15,0,0,6.3);cx.fill()}
      else if(it.type==="log"){cx.fillStyle="#92400e";cx.beginPath();cx.roundRect?cx.roundRect(x-u*.8,y-u*.5,u*1.6,u*.5,u*.2):cx.rect(x-u*.8,y-u*.5,u*1.6,u*.5);cx.fill();cx.fillStyle="#d6a05a";cx.beginPath();cx.ellipse(x+u*.8,y-u*.25,u*.12,u*.25,0,0,6.3);cx.fill()}
      else if(it.type==="puddle"){cx.fillStyle="#38bdf8";cx.beginPath();cx.ellipse(x,y-u*.1,u*.8,u*.25,0,0,6.3);cx.fill();cx.fillStyle="rgba(255,255,255,.5)";cx.beginPath();cx.ellipse(x-u*.2,y-u*.15,u*.25,u*.07,0,0,6.3);cx.fill()}
      else{const bob=o.rm?0:Math.sin(st.t*5+rel*.2)*u*.08;cx.font=Math.round(u*1.1)+"px serif";cx.textAlign="center";cx.textBaseline="bottom";cx.fillText(it.type==="star"?"⭐":"🪙",x,y-u*.15+bob)}
    });
    /* the cart */
    const s=1,x=X(st.curL,s),y=gY+H*.1,u=W*.14,tilt=(st.lane-st.curL)*.12+(o.rm?0:Math.sin(st.t*40)*(st.wob>0?.12*st.wob:0));
    cx.save();cx.translate(x,y);cx.rotate(tilt);
    cx.fillStyle="rgba(0,0,0,.2)";cx.beginPath();cx.ellipse(0,0,u*.62,u*.12,0,0,6.3);cx.fill();
    cx.fillStyle="#ef4444";cx.beginPath();cx.roundRect?cx.roundRect(-u*.5,-u*.52,u,u*.4,u*.1):cx.rect(-u*.5,-u*.52,u,u*.4);cx.fill();
    cx.fillStyle="#fca5a5";cx.fillRect(-u*.42,-u*.46,u*.84,u*.06);
    cx.fillStyle="#1f2937";[-.3,.3].forEach(wx=>{cx.beginPath();cx.arc(wx*u,-u*.1,u*.14,0,6.3);cx.fill();cx.fillStyle="#9ca3af";cx.beginPath();cx.arc(wx*u,-u*.1,u*.06,0,6.3);cx.fill();cx.fillStyle="#1f2937"});
    cx.font=Math.round(u*.8)+"px serif";cx.textAlign="center";cx.textBaseline="bottom";cx.fillText(o.av,0,-u*.38);
    cx.restore();
    /* little bursts */
    st.fx=st.fx.filter(f=>st.t-f.t<.6);
    st.fx.forEach(f=>{const k=(st.t-f.t)/.6,fx=X(f.lane,1);cx.globalAlpha=1-k;cx.font="bold "+Math.round(W*.04)+"px system-ui";cx.textAlign="center";cx.fillStyle=f.k==="coin"?"#fde047":"#fecaca";cx.fillText(f.k==="coin"?"+"+f.v:"Boing!",fx,gY-k*40);cx.globalAlpha=1});
    /* finish */
    if(st.t>o.T-3){cx.fillStyle="rgba(255,255,255,.85)";cx.font="bold "+Math.round(W*.07)+"px system-ui";cx.textAlign="center";cx.fillText(st.done?"Finish! 🏁":"Almost there!",W/2,hz+H*.12)}
  }
  return {st,step,draw,move};
}
/* ---------- the game ---------- */
function game(root,a,two){
  stopAll();
  const P=who(a),band=a.band(),L=lv(a.SK("cartdodger").lvl),pr=PARAMS[band]||PARAMS.p;
  const rm=(()=>{try{return reduced()}catch(e){return false}})();
  const au=window.GTAudio;
  const sfx=(k,st)=>{try{if(!au||!au.isOn||!au.isOn())return;if(k==="coin")au.play("chirp",528+((st.coins||0)%5)*74,null,.2,.05);else if(k==="bump")au.play("pad",198,null,.35,.06);else if(k==="finish")au.seq([396,528,639,852],"bell",.1,.07)}catch(e){}};
  const base=pr.base+(band==="s"?0:(L-1)*2.2),T=pr.T,gap=pr.gap-(L-1)*.8;
  const seed=(Date.now()^0x5bd1e995)>>>0;
  const track=genRows(seed,base*1.5*T+200,gap,pr.dens+(L-1)*.02);
  let av2="🐼";try{const S=a.S&&a.S();const o=S&&S.profiles&&S.profiles.find(p=>p.id!==S.current&&p.avatar);if(o)av2=o.avatar}catch(e){}
  const avatars=two?[P.av,av2]:[P.av];
  root.innerHTML=`<div class="card center gtcd-card" style="display:block;position:relative;overflow:hidden;max-width:560px;margin:0 auto"><div class="gtcd-top" style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;position:static"><b>🛒 Pet Cart Dodger</b><span id="gtcd-score" class="pill"></span><button type="button" class="ghost" id="gtcd-pause" aria-label="Pause">⏸</button></div><div id="gtcd-roads" style="display:block;position:relative;width:100%;text-align:center"></div>${two?`<p class="muted gtcd-hint" style="display:block;margin:8px 0 0">Top road: A and D keys. Bottom road: arrow keys. Tap the left or right half of your road.</p>`:`<div class="gtcd-btns" style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:8px;position:static"><button type="button" class="big" id="gtcd-l" aria-label="Move left" style="margin-top:0;position:static">⬅</button><button type="button" class="big" id="gtcd-r" aria-label="Move right" style="margin-top:0;position:static">➡</button></div><p class="muted gtcd-hint" style="display:block;margin:8px 0 0">Tap left or right, swipe, or use the arrow keys.</p>`}</div>`;
  const ratio=two?.5:.62,vh=window.innerHeight||800,card=$(".gtcd-card"),avail=Math.max(200,(card&&card.clientWidth||root.clientWidth||360)-34);
  let W=Math.min(520,Math.max(240,avail)),H=Math.round(W*ratio);
  const maxH=two?Math.max(110,Math.floor((vh-300)/2)):Math.max(150,vh-340);
  if(H>maxH){H=maxH;W=Math.round(H/ratio)}
  const dpr=window.devicePixelRatio||1;
  const runs=avatars.map((av,i)=>{
    const cv=document.createElement("canvas");cv.className="gtcd-cv";cv.style.cssText="display:block;position:static;margin:6px auto;border-radius:16px;touch-action:none;background:#7dd3fc;max-width:100%;width:"+W+"px;height:"+H+"px";cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);cv.setAttribute("role","img");cv.setAttribute("aria-label",two?(i?"Bottom road":"Top road"):"Pet Cart Dodger road");
    $("#gtcd-roads").appendChild(cv);cv.getContext("2d").setTransform(dpr,0,0,dpr,0,0);
    const run=makeRun(cv,{W,H,rows:track.rows,base,T,av,rm,on:sfx});
    let sx=null,handled=false;
    cv.onpointerdown=e=>{e.preventDefault();sx=e.clientX;handled=false};
    cv.onpointermove=e=>{if(sx==null||handled)return;const dx=e.clientX-sx;if(Math.abs(dx)>36){run.move(dx>0?1:-1);handled=true}};
    cv.onpointerup=e=>{if(sx!=null&&!handled){const r=cv.getBoundingClientRect();run.move(e.clientX<r.left+r.width/2?-1:1)}sx=null};
    cv.onpointercancel=()=>{sx=null};
    return run;
  });
  if(!two){$("#gtcd-l").onpointerdown=e=>{e.preventDefault();runs[0].move(-1)};$("#gtcd-r").onpointerdown=e=>{e.preventDefault();runs[0].move(1)}}
  const onKey=e=>{
    if(!$("#gtcd-roads")){document.removeEventListener("keydown",onKey);return}
    const k=e.key;
    if(!two){if(k==="ArrowLeft"||k==="a"||k==="A"){e.preventDefault();runs[0].move(-1)}else if(k==="ArrowRight"||k==="d"||k==="D"){e.preventDefault();runs[0].move(1)}}
    else{if(k==="a"||k==="A"){runs[0].move(-1)}else if(k==="d"||k==="D"){runs[0].move(1)}else if(k==="ArrowLeft"){e.preventDefault();runs[1].move(-1)}else if(k==="ArrowRight"){e.preventDefault();runs[1].move(1)}}
  };
  document.addEventListener("keydown",onKey);
  let paused=false,over=false,last=performance.now(),raf=0;
  const onVis=()=>{if(document.hidden&&!paused&&!over)setPause(true)};
  document.addEventListener("visibilitychange",onVis);
  function setPause(p){if(over)return;paused=p;const b=$("#gtcd-pause");if(b){b.textContent=p?"▶":"⏸";b.setAttribute("aria-label",p?"Resume":"Pause")}if(!p){last=performance.now();raf=requestAnimationFrame(loop)}}
  $("#gtcd-pause").onclick=()=>setPause(!paused);
  function stop(){over=true;cancelAnimationFrame(raf);document.removeEventListener("keydown",onKey);document.removeEventListener("visibilitychange",onVis)}
  function loop(){
    if(over||paused)return;
    if(!$("#gtcd-roads")){stop();return}
    const now=performance.now(),dt=(now-last)/1000;last=now;
    runs.forEach(r=>{r.step(dt);r.draw()});
    $("#gtcd-score").textContent=runs.map((r,i)=>(two?(i?"🔻":"🔺"):"")+"🪙 "+r.st.coins).join("  ");
    if(runs.every(r=>r.st.done)){finish();return}
    raf=requestAnimationFrame(loop);
  }
  function finish(){
    stop();sfx("finish",{});
    const s0=runs[0].st,tot=track.coins||1;
    if(!two){
      const ratio=Math.min(1,s0.coins/Math.max(1,tot*.6)),result=ratio>=.7?"win":"draw";
      finishGame(a,{id:"cartdodger",result,perf:ratio});
      resultCard(root,a,P,{result,title:s0.bumps===0?"A smooth ride!":ratio>=.7?"What a ride!":"Nice driving!",detail:`Coins collected: ${s0.coins}. Bumps: ${s0.bumps}.`,line:`Great driving, ${esc(P.name)}! ${s0.bumps===0?"Not one bump!":"Every ride gets smoother."}`,again:()=>game(root,a,false)});
    }else{
      const [c1,c2]=[runs[0].st.coins,runs[1].st.coins];
      finishGame(a,{id:"cartdodger",result:"win",perf:.6});
      resultCard(root,a,P,{result:"win",title:c1===c2?"A tie! You both rock!":(c1>c2?"Top road wins!":"Bottom road wins!"),detail:`${avatars[0]} ${c1} coins · ${avatars[1]} ${c2} coins. Same road, same bumps. Great racing, both of you!`,line:"What a fun race! Great driving, both of you!",again:()=>game(root,a,true)});
    }
  }
  mood("happy");
  raf=requestAnimationFrame(loop);
  window.GTCart._run=()=>({runs,track,get over(){return over},get paused(){return paused},T,base});
}
function menu(root,a){
  stopAll();
  const P=who(a),L=lv(a.SK("cartdodger").lvl);
  root.innerHTML=`<div class="card center"><h2>🛒 Pet Cart Dodger</h2>${petHTML(P)}<p>Steer your pet's cart between three lanes. Dodge the rocks, logs and puddles. Scoop up coins and stars!</p><p class="muted">Buddy is on level ${L}</p><button type="button" class="big" id="gtcd-one">Play</button><button type="button" class="big teal" id="gtcd-two" style="margin-top:8px">🤝 Race with a friend (2 players)</button><button type="button" class="ghost" id="gtcd-back" style="margin-top:8px">Back to Play</button></div>`;
  mood("happy");say(a,P,"Ready to ride? Pick left or right to dodge!");
  $("#gtcd-one").onclick=()=>game(root,a,false);$("#gtcd-two").onclick=()=>game(root,a,true);$("#gtcd-back").onclick=()=>{stopAll();a.go("play")};
}
function css(){
  if($("#gtcd-css"))return;
  const s=document.createElement("style");s.id="gtcd-css";
  s.textContent=".gtcd-top{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px}.gtcd-cv{display:block;position:static;margin:6px auto;border-radius:16px;touch-action:none;background:#7dd3fc;max-width:100%}.gtcd-btns{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:6px}.gtcd-btns .big{padding:16px;font-size:1.5rem}.gtcd-hint{margin:6px 0 0}.gtcd-btns .big:focus-visible{outline:3px solid #fde68a}";
  document.head.appendChild(s);
}
const GAME={id:"cartdodger",emoji:"🛒",title:"Pet Cart Dodger",skill:"Steering and reflexes",run:menu};
window.GTGames=window.GTGames||[];
{const i=window.GTGames.findIndex(x=>x.id===GAME.id);if(i>=0)window.GTGames[i]=GAME;else window.GTGames.push(GAME)}
window.GTCart={_t:{genRows,PARAMS,makeRun},open:menu};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",css);else css();
})();
