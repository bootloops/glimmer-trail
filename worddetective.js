/* Glimmer Trail: Word Detective. A Wordle-style word game for every age.
   Guess the secret word. Green ✓ = right letter, right place. Yellow ● = right letter, wrong place. Grey ✕ = not in the word (marks as well as colours, so it works for everyone).
   - Seedlings: 3 then 4 letter picture words. The picture is shown and the word can be heard. Plenty of tries and 3 hints.
   - Sprouts: 4 then 5 letter school sight words and everyday words. Pictures and Hear at the first two levels. 2 hints.
   - Explorers: 5 then 6 letter words, no pictures, no Hear until you have found it. 1 hint.
   - Any letters are accepted as a guess (no dictionary needed), tries are generous, and running out only reveals the word. There are no timers.
   - Word of the Day: the same word all day, +2 stars once a day. Practice: +1 star per word, the first 6 each day. Stars are in the WD table below.
   - The next practice word opens by itself after a short pause (time bar on the button, Stay holds it, Next goes now). Grown-ups, Settings, "Move on by itself" switches it off.
   - Levels move on their own like the other Game Room games (a.SK). It is listed in the Game Room and has a Word Detective path in Lessons.
   The board shows only the last two guesses and the one you are typing, so the page stays short; the keyboard colours remember the rest.
   Needs wordbank.js (loaded before this file). Saves d.wd = {solved, dayDone, sd, sn, recent}. Loaded after timematch.js. */
(function(){
"use strict";
const A=()=>window.GT_API;
const ID="worddetective",TITLE="Word Detective";
const WD={daily:2,perSolve:1,perDay:6};
const LEN={s:[3,3,3,4,4],p:[4,4,4,5,5],e:[5,5,5,5,6]};
const TRIES={s:[7,7,6,6,6],p:[6,6,6,6,6],e:[6,6,6,6,6]};
const HINTS={s:3,p:2,e:1};
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const dayKey=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const autoOn=()=>{try{return A().S().settings.autoNext!==false}catch(e){return true}};
const speaking=()=>{try{return !!(window.speechSynthesis&&window.speechSynthesis.speaking)}catch(e){return false}};
const say=t=>{try{if(A().readOn())A().speak(t)}catch(e){}};
const speak=t=>{try{A().speak(t)}catch(e){}};
const data=()=>{const d=A().D();d.wd=d.wd||{solved:0,dayDone:"",sd:"",sn:0,recent:[]};d.wd.recent=d.wd.recent||[];return d.wd};

/* ---------- words ---------- */
function pool(band,len,L){
  const W=window.GTWords;if(!W)return [];
  let l;
  if(band==="s")l=W.list("s"+len);
  else if(band==="p")l=len===4?W.list("s4").concat(W.list("p4")):W.list("p"+len);
  else l=len===5?(L<=3?W.list("e5").concat(W.list("p5")):W.list("e5")):W.list("e"+len);
  const seen=new Set();
  return l.filter(x=>x.w.length===len&&!seen.has(x.w)&&seen.add(x.w));
}
const dailyEntry=band=>{const W=window.GTWords;return W?(band==="s"?W.daily("s3"):band==="p"?W.daily("p4"):W.daily("e5")):null};
function score(g,t){
  const r=Array(g.length).fill("no"),left={};
  for(let i=0;i<t.length;i++){if(g[i]===t[i])r[i]="ok";else left[t[i]]=(left[t[i]]||0)+1}
  for(let i=0;i<g.length;i++){if(r[i]==="ok")continue;if(left[g[i]]>0){r[i]="near";left[g[i]]--}}
  return r;
}
const MARK={ok:"✓",near:"●",no:"✕"},WORDS={ok:"right place",near:"wrong place",no:"not in the word"};

/* ---------- levels (same rules as the other Game Room games) ---------- */
function rec(a,perf){
  const s=a.SK(ID);s.plays=(s.plays||0)+1;
  if(perf>=.8){s.hi=(s.hi||0)+1;s.lo=0}else if(perf<.4){s.lo=(s.lo||0)+1;s.hi=0}else{s.hi=0;s.lo=0}
  let msg="";
  if(s.hi>=2&&s.lvl<5){s.lvl++;s.hi=0;msg="Level up! ⭐ "+TITLE+" is now level "+s.lvl}
  else if(s.lo>=2&&s.lvl>1){s.lvl--;s.lo=0;msg="Glim made "+TITLE+" a little easier"}
  a.save();if(msg)a.toast(msg);
  if(window.GTLog)window.GTLog.add("game",ID,{perf:Math.round(perf*100),lvl:a.SK(ID).lvl});
}

/* ---------- the game ---------- */
let offKey=null,autoT=0;
function schedule(go,stay,ms,next){
  if(!autoOn())return;
  go.classList.add("wd-auto");go.style.setProperty("--auto",ms+"ms");
  const stop=()=>{clearTimeout(autoT);go.classList.remove("wd-auto");if(stay)stay.hidden=true};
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
function wordDetective(root,a){
  const band=a.band(),w0=data(),today=dayKey();
  const lvl=()=>a.SK(ID).lvl;
  const TEXT={s:"Find the secret word! Look at the picture, tap letters, then press Enter. Green ✓ means the right letter in the right place.",p:"Find the secret word! Green ✓ is the right letter in the right place. Yellow ● is in the word but in a different place. Grey ✕ is not in the word.",e:"Find the secret word. Green ✓ is right, yellow ● is in the wrong place, grey ✕ is not in the word. Use what you learn from each guess."}[band]||"";
  root.innerHTML=`<div class="card center"><div style="font-size:4rem" aria-hidden="true">🔎</div><h2>${TITLE}</h2><p>${TEXT}</p><p class="muted">Level ${lvl()}</p><button class="big" id="wd-daily" type="button">🌟 Word of the Day${w0.dayDone===today?" ✓":""}</button><button class="big teal" id="wd-prac" type="button">🎮 Practice words</button></div>`;
  $("#wd-daily").onclick=()=>play("daily");
  $("#wd-prac").onclick=()=>play("practice");
  say(TEXT);

  function play(mode){
    clearTimeout(autoT);if(offKey){offKey();offKey=null}
    const L=lvl(),w=data(),band2=band;
    const tries=TRIES[band2][L-1],hintMax=HINTS[band2];
    let entry;
    if(mode==="daily")entry=dailyEntry(band2);
    else{
      const P=pool(band2,LEN[band2][L-1],L),fresh=P.filter(x=>!w.recent.includes(x.w));
      entry=a.pick(fresh.length?fresh:P);
    }
    if(!entry){root.innerHTML='<div class="card center"><p>The word list is not ready yet.</p></div>';return}
    const word=entry.w,N=word.length;
    const showPic=!!entry.e&&(band2==="s"||(band2==="p"&&L<=2)),canHear=band2==="s"||(band2==="p"&&L<=2);
    const rows=[],kstate={},hints=[];let cur="",done=false;
    const layout=band2==="e"?["QWERTYUIOP","ASDFGHJKL","ZXCVBNM"]:["ABCDEFG","HIJKLMN","OPQRSTU","VWXYZ"];
    const key=k=>`<button type="button" class="wd-k" data-k="${k}" aria-label="${k}">${k}</button>`;
    root.innerHTML=`<div class="card center wd-card"><p class="muted wd-mode"><span>${mode==="daily"?"🌟 Word of the Day":"🎮 Practice"} · ${N} letters</span><span class="wd-tries" id="wd-tr" aria-live="polite"></span></p>${showPic?`<div class="wd-pic" aria-hidden="true">${entry.e}</div>`:""}<div class="wd-tools"><button class="ghost" id="wd-hear" type="button" ${canHear?"":"disabled"}>🔊 Hear</button><button class="ghost" id="wd-hint" type="button">💡 Hint</button></div><div class="wd-hintline" id="wd-hl" aria-live="polite"></div><p class="wd-earlier muted" id="wd-early" hidden></p><div class="wd-board" id="wd-board" style="--n:${N}"></div><p class="muted" id="wd-msg" aria-live="polite">Type or tap letters, then press Enter.</p><div class="wd-kb" id="wd-kb">${layout.map((r,i)=>`<div class="wd-kr">${i===layout.length-1?'<button type="button" class="wd-k wide" data-k="BACK" aria-label="Delete a letter">⌫</button>':""}${[...r].map(key).join("")}${i===layout.length-1?'<button type="button" class="wd-k wide enter" data-k="ENTER" aria-label="Enter your guess">Enter</button>':""}</div>`).join("")}</div><div id="wd-end"></div></div>`;
    const board=$("#wd-board"),msg=$("#wd-msg"),endBox=$("#wd-end");
    const setMsg=t=>{msg.textContent=t};
    function paint(fresh,fin){
      const SHOW=2,shown=rows.slice(-SHOW),start=rows.length-shown.length;
      let h="";
      shown.forEach((rw,k)=>{
        const isNew=fresh&&start+k===rows.length-1;
        h+=`<div class="wd-row">${[...rw.g].map((ch,c)=>`<div class="wd-t" data-s="${rw.sc[c]}" ${isNew?"data-new":""} style="--i:${c}" aria-label="${ch.toUpperCase()}, ${WORDS[rw.sc[c]]}">${ch}</div>`).join("")}</div>`;
      });
      if(!done&&!fin&&rows.length<tries)h+=`<div class="wd-row">${Array.from({length:N},(_,c)=>`<div class="wd-t ${cur[c]?"fill":""}">${cur[c]||""}</div>`).join("")}</div>`;
      board.innerHTML=h;
      const early=$("#wd-early");
      if(start>0){early.hidden=false;early.textContent=start+" earlier guess"+(start>1?"es":"")+". The keyboard colours remember them."}else early.hidden=true;
      const used=rows.length,tr=$("#wd-tr");
      tr.textContent="Guess "+Math.min(used+(done||fin?0:1),tries)+" of "+tries+" "+"●".repeat(used)+"○".repeat(Math.max(0,tries-used));
      $$(".wd-k",root).forEach(b=>{const k=b.dataset.k.toLowerCase();if(kstate[k])b.dataset.s=kstate[k]});
    }
    function press(k){
      if(done)return;
      if(k==="ENTER")return submit();
      if(k==="BACK")cur=cur.slice(0,-1);
      else if(cur.length<N&&/^[A-Z]$/.test(k))cur+=k.toLowerCase();
      paint();
    }
    function submit(){
      if(cur.length<N){const row=board.lastElementChild;if(row){row.classList.add("shake");setTimeout(()=>row.classList.remove("shake"),400)}setMsg("This word has "+N+" letters.");return}
      const g=cur,sc=score(g,word);cur="";rows.push({g,sc});
      const rank={no:1,near:2,ok:3};
      [...g].forEach((ch,i)=>{if(!kstate[ch]||rank[sc[i]]>rank[kstate[ch]])kstate[ch]=sc[i]});
      const won=g===word,over=!won&&rows.length>=tries;
      paint(true,won||over);
      if(won)return win();
      if(over)return lose();
      const ok=sc.filter(x=>x==="ok").length,near=sc.filter(x=>x==="near").length;
      setMsg(ok||near?(ok?ok+" in the right place ✓":"")+(ok&&near?" and ":"")+(near?near+" in the word, wrong place ●":"")+". Try again!":"None of those letters are in the word. Try different ones!");
      try{a.tone(300+ok*90,.2,.06)}catch(e){}
    }
    function endCard(html,next){
      done=true;$$(".wd-k,#wd-hint",root).forEach(b=>b.disabled=true);$("#wd-kb").hidden=true;$("#wd-hear").disabled=false;
      endBox.innerHTML=`<div class="wd-end">${html}<div class="wd-endbtns">${next?'<button class="big" id="wd-next" type="button">Next word</button><button class="ghost" id="wd-stay" type="button" hidden>⏸ Stay</button>':'<button class="big teal" id="wd-prac2" type="button">🎮 Practice words</button>'}<button class="ghost" id="wd-back" type="button">Back to Play</button></div></div>`;
      $("#wd-back").onclick=()=>a.go("play");
      const p2=$("#wd-prac2");if(p2)p2.onclick=()=>play("practice");
      return next;
    }
    function win(){
      done=true;
      const L2=lvl();let earn=0;const why=[];
      if(mode==="daily"){if(w.dayDone!==today){w.dayDone=today;earn+=WD.daily;why.push("Word of the Day")}}
      else{if(w.sd!==today){w.sd=today;w.sn=0}if((w.sn||0)<WD.perDay){w.sn=(w.sn||0)+1;earn+=WD.perSolve;why.push("new word")}}
      w.solved=(w.solved||0)+1;w.recent=[word].concat(w.recent).filter((x,i,arr)=>arr.indexOf(x)===i).slice(0,24);
      if(earn){const d=a.D();d.stars=(d.stars||0)+earn;try{a.chrome()}catch(e){}}
      const perf=Math.max(.3,Math.min(1,1-(rows.length-1)/tries*.9-hints.length*.1));
      a.save();rec(a,perf);try{a.confetti()}catch(e){}
      const star=earn?` +${earn} ⭐`:(mode==="practice"&&(w.sn||0)>=WD.perDay?" (that is all the stars for today, but keep playing for fun!)":"");
      const stars2=rows.length===1?"First try! ":"";
      const next=endCard(`<h3>🎉 ${stars2}You found it!</h3><p class="wd-word">${esc(word)}</p><p class="muted">${showPic?esc(entry.e)+" ":""}${star}</p>${mode==="daily"?'<p class="muted">Come back tomorrow for a new Word of the Day.</p>':""}`,mode==="practice");
      setMsg("");speak(word);
      if(next){const go=$("#wd-next"),stay=$("#wd-stay");go.onclick=()=>{clearTimeout(autoT);play("practice")};schedule(go,stay,3400+(earn?400:0),()=>play("practice"))}
    }
    function lose(){
      done=true;a.save();rec(a,.2);
      endCard(`<h3>Good try! 💛</h3><p>The word was</p><p class="wd-word">${esc(word)}</p><p class="muted">${showPic?esc(entry.e)+" ":""}Every guess helps your brain grow.</p>`,true);
      w.recent=[word].concat(w.recent).filter((x,i,arr)=>arr.indexOf(x)===i).slice(0,24);a.save();
      setMsg("");speak("The word was "+word);
      const go=$("#wd-next"),stay=$("#wd-stay");go.onclick=()=>{clearTimeout(autoT);play(mode==="daily"?"practice":"practice")};schedule(go,stay,5200,()=>play("practice"));
    }
    $$(".wd-k",root).forEach(b=>b.onclick=()=>press(b.dataset.k));
    $("#wd-hear").onclick=()=>speak(word);
    $("#wd-hint").onclick=()=>{
      if(done)return;
      if(hints.length>=hintMax){setMsg("That is all the hints for this word. You can do it!");return}
      const known=new Set();rows.forEach(r=>r.sc.forEach((s,i)=>{if(s==="ok")known.add(i)}));
      const pos=[...Array(N).keys()].find(i=>!known.has(i)&&!hints.includes(i));
      if(pos==null){setMsg("You already have every letter in the right place!");return}
      hints.push(pos);
      $("#wd-hl").innerHTML=[...word].map((ch,i)=>`<span class="${hints.includes(i)?"on":""}">${hints.includes(i)?esc(ch):"·"}</span>`).join("");
      setMsg("Hint: letter "+(pos+1)+" is "+word[pos].toUpperCase()+".");
    };
    const onKey=e=>{
      if(!root.isConnected){document.removeEventListener("keydown",onKey);return}
      if(e.ctrlKey||e.metaKey||e.altKey||/INPUT|TEXTAREA|SELECT/.test((e.target||{}).tagName||""))return;
      if(e.key==="Enter"){e.preventDefault();press("ENTER")}
      else if(e.key==="Backspace"){e.preventDefault();press("BACK")}
      else if(/^[a-zA-Z]$/.test(e.key))press(e.key.toUpperCase());
    };
    document.addEventListener("keydown",onKey);offKey=()=>document.removeEventListener("keydown",onKey);
    if(showPic||canHear)say(showPic?"Find the word. "+word:"Find the word.");
    paint(false,false);
  }
}

/* ---------- own screen (for lessons) and the Game Room entry ---------- */
function open(mode){
  const v=$("#view"),a=A();if(!v||!a)return;
  v.innerHTML=`<div class="qbar"><button class="qbtn" id="pb" type="button" aria-label="Back">←</button><h2 style="margin:0;flex:1">${TITLE} 🔎</h2></div><div id="wd-root"></div>`;
  $("#pb").onclick=()=>a.go("play");
  const root=$("#wd-root");wordDetective(root,a);
  if(mode==="practice")$("#wd-prac").click();else if(mode==="daily")$("#wd-daily").click();
}
const solved=()=>{try{return +((A().D().wd||{}).solved)||0}catch(e){return 0}};
let reg=false;
function regLessons(){
  const Ls=window.GTLessons;if(reg||!Ls||!Ls.addStep)return reg;
  const st=(id,title,n,why)=>Ls.addStep({id,title,e:"🔎",why,dom:"skills",prog:()=>[Math.min(n,solved()),n],done:()=>solved()>=n,go:()=>open("practice"),avail:()=>!!window.GTWords});
  st("wd_3","Word Detective: find 3 words",3,"Guess the secret word. Green letters are in the right place.");
  st("wd_10","Word Detective: find 10 words",10,"Use what each guess tells you to find the word.");
  Ls.addPath({id:"words",title:"Word Detective",e:"🔎",color:"#a7f3d0",blurb:"Guess the secret word, one clue at a time.",steps:["wd_3","wd_10"]});
  reg=true;return true;
}
function start(){let n=0;const iv=setInterval(()=>{if(regLessons()||++n>50)clearInterval(iv)},100);regLessons()}
window.GTGames=window.GTGames||[];
{const g={id:ID,emoji:"🔎",title:TITLE,skill:"Words & spelling",run:wordDetective},i=window.GTGames.findIndex(x=>x.id===ID);if(i>=0)window.GTGames[i]=g;else window.GTGames.push(g)}
window.GTWordDetective={open,score,pool};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
