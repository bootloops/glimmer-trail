/* Glimmer Trail: Word Rescue. A friendly take on hangman: no hanging, just a rescue.
   Your pet is stuck on a rock and the tide is coming in. Guess the secret word letter by letter:
   - A right letter brings the rescue helicopter 🚁 closer (and fills in the word).
   - A wrong letter lets the water rise a little 🌊.
   - Find the whole word and the helicopter lifts your pet to safety. If the water gets high, the rescue boat 🚤 comes instead and the word is revealed. Nobody is ever hurt, and nothing is lost.
   Tuned to each age band (words come from wordbank.js):
   - Seedlings: 3 then 4 letter picture words, a small tray of letters (the word's letters plus a few extras), the picture and Hear, plenty of room for mistakes (they cannot lose).
   - Sprouts: 4 then 5 letter words, all 26 letters in A to Z order, picture and Hear at the first two levels, 2 hints.
   - Explorers: 5 then 6 letter words, QWERTY keys, no picture, 1 hint.
   - Stars: +1 for each rescue, the first 6 each day (RS table below). No timers. The next word opens by itself after a pause (time bar, Stay, Next); Grown-ups, Settings, "Move on by itself" switches that off.
   - Levels move on their own like the other Game Room games (a.SK). Listed in the Game Room, with Word Rescue lessons in the Word Games path.
   Needs wordbank.js. Saves d.rescue = {solved, sd, sn, recent}. Loaded after worddetective.js. */
(function(){
"use strict";
const A=()=>window.GT_API;
const ID="rescue",TITLE="Word Rescue";
const RS={perSolve:1,perDay:6};
const LEN={s:[3,3,3,4,4],p:[4,4,4,5,5],e:[5,5,5,6,6]};
const MAXW={s:[9,9,8,8,7],p:[8,8,7,7,6],e:[7,7,6,6,6]};
const EXTRA={s:[4,4,3,3,2]};
const HINTS={s:3,p:2,e:1};
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const dayKey=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const autoOn=()=>{try{return A().S().settings.autoNext!==false}catch(e){return true}};
const speaking=()=>{try{return !!(window.speechSynthesis&&window.speechSynthesis.speaking)}catch(e){return false}};
const say=t=>{try{if(A().readOn())A().speak(t)}catch(e){}};
const speak=t=>{try{A().speak(t)}catch(e){}};
const data=()=>{const d=A().D();d.rescue=d.rescue||{solved:0,sd:"",sn:0,recent:[]};d.rescue.recent=d.rescue.recent||[];return d.rescue};

function pool(band,len,L){
  const W=window.GTWords;if(!W)return [];
  let l;
  if(band==="s")l=W.list("s"+len);
  else if(band==="p")l=len===4?W.list("s4").concat(W.list("p4")):W.list("p"+len);
  else l=len===5?(L<=3?W.list("e5").concat(W.list("p5")):W.list("e5")):W.list("e"+len);
  const seen=new Set();
  return l.filter(x=>x.w.length===len&&!seen.has(x.w)&&seen.add(x.w));
}
function rec(a,perf){
  const s=a.SK(ID);s.plays=(s.plays||0)+1;
  if(perf>=.8){s.hi=(s.hi||0)+1;s.lo=0}else if(perf<.4){s.lo=(s.lo||0)+1;s.hi=0}else{s.hi=0;s.lo=0}
  let msg="";
  if(s.hi>=2&&s.lvl<5){s.lvl++;s.hi=0;msg="Level up! ⭐ "+TITLE+" is now level "+s.lvl}
  else if(s.lo>=2&&s.lvl>1){s.lvl--;s.lo=0;msg="Glim made "+TITLE+" a little easier"}
  a.save();if(msg)a.toast(msg);
  if(window.GTLog)window.GTLog.add("game",ID,{perf:Math.round(perf*100),lvl:a.SK(ID).lvl});
}
let offKey=null,autoT=0;
function schedule(go,stay,ms,next){
  if(!autoOn())return;
  go.classList.add("rs-auto");go.style.setProperty("--auto",ms+"ms");
  const stop=()=>{clearTimeout(autoT);go.classList.remove("rs-auto");if(stay)stay.hidden=true};
  if(stay){stay.hidden=false;stay.onclick=stop}
  let waited=0;
  const tryGo=()=>{
    if(!go.isConnected)return;
    if($("#ls-done")){stop();return}
    if(speaking()&&waited<6000){waited+=300;autoT=setTimeout(tryGo,300);return}
    next();
  };
  autoT=setTimeout(tryGo,ms);
}

function rescue(root,a){
  const band=a.band();
  const lvl=()=>a.SK(ID).lvl;
  const TEXT={s:"Your friend is stuck on the rock! Tap the letters of the secret word to bring the helicopter closer.",p:"Your friend is stuck on the rock and the water is rising. Find the letters of the secret word to bring the helicopter. A wrong letter lets the water rise a little.",e:"Your friend is stranded and the tide is coming in. Work out the secret word letter by letter. Right letters bring the helicopter, wrong ones raise the water."}[band]||"";
  root.innerHTML=`<div class="card center"><div style="font-size:4rem" aria-hidden="true">🚁</div><h2>${TITLE}</h2><p>${TEXT}</p><p class="muted">Level ${lvl()}</p><button class="big teal" id="rs-start" type="button">🚁 Start the rescue!</button></div>`;
  $("#rs-start").onclick=play;
  say(TEXT);

  function play(){
    clearTimeout(autoT);if(offKey){offKey();offKey=null}
    const L=lvl(),w=data(),today=dayKey();
    const len=LEN[band][L-1],maxW=MAXW[band][L-1],hintMax=HINTS[band];
    const P=pool(band,len,L),fresh=P.filter(x=>!w.recent.includes(x.w));
    const entry=a.pick(fresh.length?fresh:P);
    if(!entry){root.innerHTML='<div class="card center"><p>The word list is not ready yet.</p></div>';return}
    const word=entry.w,N=word.length;
    const showPic=!!entry.e&&(band==="s"||(band==="p"&&L<=2)),canHear=band==="s"||(band==="p"&&L<=2);
    let friend="🐾",pname="your friend";
    try{const pr=a.prof();if(pr&&pr.avatar)friend=pr.avatar;if(pr&&pr.name)pname=pr.name}catch(e){}
    const revealed=new Set(),tried=new Set();let wrong=0,done=false,hints=0;
    let letters;
    if(band==="s"){
      const need=[...new Set(word)],pickFrom="abcdefghijklmnopqrstuvwxyz".split("").filter(c=>!need.includes(c));
      const extras=a.shuf(pickFrom).slice(0,EXTRA.s[L-1]);
      letters=a.shuf(need.concat(extras)).map(c=>c.toUpperCase());
    }else if(band==="e")letters=[..."QWERTYUIOPASDFGHJKLZXCVBNM"];
    else letters=[..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"];
    const rowsOf=band==="e"?[10,9,7]:band==="p"?[7,7,7,5]:[5,5,5];
    const kb=(()=>{let i=0,h="";rowsOf.forEach(n=>{const part=letters.slice(i,i+n);i+=n;if(part.length)h+=`<div class="rs-kr">${part.map(c=>`<button type="button" class="rs-k" data-k="${c}" aria-label="${c}">${c}</button>`).join("")}</div>`});if(i<letters.length)h+=`<div class="rs-kr">${letters.slice(i).map(c=>`<button type="button" class="rs-k" data-k="${c}" aria-label="${c}">${c}</button>`).join("")}</div>`;return h})();
    root.innerHTML=`<div class="card center rs-card"><p class="muted rs-top"><span>🚁 Rescue · ${N} letters</span><span class="rs-tide" id="rs-tide" aria-live="polite"></span></p><div class="rs-scene" id="rs-scene" aria-hidden="true" style="--p:0;--w:0"><div class="rs-heli" id="rs-heli">🚁</div><div class="rs-rock"><span class="rs-friend" id="rs-friend">${esc(friend)}</span></div><div class="rs-water"></div><div class="rs-boat" id="rs-boat">🚤</div></div>${showPic?`<div class="rs-pic" aria-hidden="true">${entry.e}</div>`:""}<div class="rs-tools"><button class="ghost" id="rs-hear" type="button" ${canHear?"":"disabled"}>🔊 Hear</button><button class="ghost" id="rs-hint" type="button">💡 Hint</button></div><div class="rs-word" id="rs-word" role="img" aria-label="Secret word, ${N} letters"></div><p class="muted" id="rs-msg" aria-live="polite">Tap a letter. Is it in the word?</p><div class="rs-kb" id="rs-kb">${kb}</div><div id="rs-end"></div></div>`;
    const scene=$("#rs-scene"),msg=$("#rs-msg"),endBox=$("#rs-end");
    const setMsg=t=>{msg.textContent=t};
    function paint(){
      $("#rs-word").innerHTML=[...word].map(ch=>`<span class="rs-l ${revealed.has(ch)?"on":""}">${revealed.has(ch)?esc(ch):""}</span>`).join("");
      const got=[...word].filter(ch=>revealed.has(ch)).length;
      scene.style.setProperty("--p",(got/N).toFixed(3));
      scene.style.setProperty("--w",Math.min(1,wrong/maxW).toFixed(3));
      $("#rs-tide").textContent="Water "+"🌊".repeat(Math.min(wrong,maxW))+"▫".repeat(Math.max(0,maxW-wrong));
    }
    function press(k){
      if(done)return;
      const c=k.toLowerCase(),btn=$$(".rs-k",root).find(b=>b.dataset.k===k);
      if(!btn||tried.has(c))return;
      tried.add(c);btn.disabled=true;
      if(word.includes(c)){
        btn.dataset.s="ok";revealed.add(c);paint();
        const n=[...word].filter(x=>x===c).length;
        try{a.tone(440+revealed.size*60,.25,.08)}catch(e){}
        if([...word].every(x=>revealed.has(x)))return win();
        setMsg(n>1?"Yes! "+c.toUpperCase()+" is in the word "+n+" times. The helicopter is closer! 🚁":"Yes! "+c.toUpperCase()+" is in the word. The helicopter is closer! 🚁");
      }else{
        btn.dataset.s="no";wrong++;paint();
        try{a.tone(220,.25,.07)}catch(e){}
        if(wrong>=maxW)return lose();
        const left=maxW-wrong;
        setMsg("No "+c.toUpperCase()+" this time. The water rose a little 🌊 "+(left<=2?"Think carefully, you can do it!":"Try another letter!"));
      }
    }
    function endCard(html,next){
      done=true;$("#rs-kb").hidden=true;$$("#rs-hint",root).forEach(b=>b.disabled=true);$("#rs-hear").disabled=false;
      endBox.innerHTML=`<div class="rs-end">${html}<div class="rs-endbtns">${next?'<button class="big" id="rs-next" type="button">Next rescue</button><button class="ghost" id="rs-stay" type="button" hidden>⏸ Stay</button>':""}<button class="ghost" id="rs-back" type="button">Back to Play</button></div></div>`;
      $("#rs-back").onclick=()=>a.go("play");
    }
    function win(){
      done=true;scene.classList.add("win");
      let earn=0;
      if(w.sd!==today){w.sd=today;w.sn=0}
      if((w.sn||0)<RS.perDay){w.sn=(w.sn||0)+1;earn=RS.perSolve}
      w.solved=(w.solved||0)+1;w.recent=[word].concat(w.recent).filter((x,i,arr)=>arr.indexOf(x)===i).slice(0,24);
      if(earn){const d=a.D();d.stars=(d.stars||0)+earn;try{a.chrome()}catch(e){}}
      const perf=Math.max(.3,Math.min(1,1-(wrong/maxW)*.8-hints*.1));
      a.save();rec(a,perf);try{a.confetti()}catch(e){}
      const star=earn?` +${earn} ⭐`:(w.sn>=RS.perDay?" (that is all the stars for today, but keep playing for fun!)":"");
      endCard(`<h3>🎉 Rescued!</h3><p>${esc(pname)} is safe in the helicopter. The word was</p><p class="rs-bigword">${esc(word)}</p><p class="muted">${showPic?esc(entry.e)+" ":""}${star}</p>`,true);
      setMsg("");speak(word);
      const go=$("#rs-next"),stay=$("#rs-stay");go.onclick=()=>{clearTimeout(autoT);play()};
      schedule(go,stay,3600+(earn?400:0),play);
    }
    function lose(){
      done=true;scene.classList.add("lose");
      w.recent=[word].concat(w.recent).filter((x,i,arr)=>arr.indexOf(x)===i).slice(0,24);
      a.save();rec(a,.2);
      endCard(`<h3>The rescue boat came! 🚤</h3><p>${esc(pname)} is safe. The word was</p><p class="rs-bigword">${esc(word)}</p><p class="muted">${showPic?esc(entry.e)+" ":""}Every try helps your brain grow. Let's rescue the next one!</p>`,true);
      setMsg("");speak("The word was "+word);
      const go=$("#rs-next"),stay=$("#rs-stay");go.onclick=()=>{clearTimeout(autoT);play()};schedule(go,stay,5200,play);
    }
    $$(".rs-k",root).forEach(b=>b.onclick=()=>press(b.dataset.k));
    $("#rs-hear").onclick=()=>speak(word);
    $("#rs-hint").onclick=()=>{
      if(done)return;
      if(hints>=hintMax){setMsg("That is all the hints for this word. You can do it!");return}
      const hid=[...new Set(word)].filter(c=>!revealed.has(c));
      if(!hid.length)return;
      hints++;const c=a.pick(hid);
      const btn=$$(".rs-k",root).find(b=>b.dataset.k===c.toUpperCase());
      tried.add(c);if(btn){btn.disabled=true;btn.dataset.s="ok"}
      revealed.add(c);paint();
      setMsg("Hint: the word has the letter "+c.toUpperCase()+".");
      if([...word].every(x=>revealed.has(x)))win();
    };
    const onKey=e=>{
      if(!root.isConnected){document.removeEventListener("keydown",onKey);return}
      if(e.ctrlKey||e.metaKey||e.altKey||/INPUT|TEXTAREA|SELECT/.test((e.target||{}).tagName||""))return;
      if(/^[a-zA-Z]$/.test(e.key))press(e.key.toUpperCase());
    };
    document.addEventListener("keydown",onKey);offKey=()=>document.removeEventListener("keydown",onKey);
    paint();
    if(showPic||canHear)say(showPic?"Rescue time. The word is "+word:"Rescue time.");
  }
}

function open(){
  const v=$("#view"),a=A();if(!v||!a)return;
  v.innerHTML=`<div class="qbar"><button class="qbtn" id="pb" type="button" aria-label="Back">←</button><h2 style="margin:0;flex:1">${TITLE} 🚁</h2></div><div id="rs-root"></div>`;
  $("#pb").onclick=()=>a.go("play");
  rescue($("#rs-root"),a);$("#rs-start").click();
}
const solved=()=>{try{return +((A().D().rescue||{}).solved)||0}catch(e){return 0}};
let reg=false;
function regLessons(){
  const Ls=window.GTLessons;if(reg||!Ls||!Ls.addStep)return reg;
  const st=(id,title,n,why)=>Ls.addStep({id,title,e:"🚁",why,dom:"skills",prog:()=>[Math.min(n,solved()),n],done:()=>solved()>=n,go:()=>open(),avail:()=>!!window.GTWords});
  st("rs_3","Word Rescue: rescue 3 friends",3,"Find the letters of the secret word to bring the helicopter.");
  st("rs_8","Word Rescue: rescue 8 friends",8,"Think about which letters could be in the word.");
  const base=(Ls.paths&&Ls.paths().find(p=>p.id==="words"))||null;
  const steps=((base&&base.steps)||[]).filter(x=>x!=="rs_3"&&x!=="rs_8").concat(["rs_3","rs_8"]);
  Ls.addPath({id:"words",title:base?"Word Games":"Word Rescue",e:base?"🔤":"🚁",color:"#a7f3d0",blurb:"Guess secret words and rescue your friends.",steps});
  reg=true;return true;
}
function start(){let n=0;const iv=setInterval(()=>{if(regLessons()||++n>50)clearInterval(iv)},100);regLessons()}
window.GTGames=window.GTGames||[];
{const g={id:ID,emoji:"🚁",title:TITLE,skill:"Spelling & thinking",run:rescue},i=window.GTGames.findIndex(x=>x.id===ID);if(i>=0)window.GTGames[i]=g;else window.GTGames.push(g)}
window.GTRescue={open};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
