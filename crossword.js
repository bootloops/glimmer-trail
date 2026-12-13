/* Glimmer Trail: Picture Crossword. A small crossword where the clues are pictures. Every age band gets a puzzle that fits.
   - Tap a picture clue (or a square), then tap letters to spell that word across or down. Squares where words cross help both words.
   - A right letter drops into place and turns green. A wrong letter wobbles out and nothing is lost; after two wrong tries the right key glows (Seedlings and Sprouts).
   - Each puzzle is made fresh from the picture words in wordbank.js, so no two are alike. Every picture in a puzzle is different.
   - Seedlings: 2 then 3 words (3 letters, then 3 or 4), a small tray of letters. Sprouts: 3 to 5 words (3 to 5 letters), A to Z keys.
     Explorers: 4 to 7 words (3 to 5 letters) in a bigger grid, QWERTY keys, no glowing key. Hints: 3, 3 and 2 (a hint fills the highlighted square).
   - +1 star per puzzle, the first 6 each day (CW table below). No timers. The next puzzle opens by itself after a pause (time bar, Stay, Next); Grown-ups, Settings, "Move on by itself" turns that off.
   - Levels move on their own like the other Game Room games (a.SK). In the Game Room and in the Word Games lessons path.
   Needs wordbank.js. Saves d.crossword = {solved, sd, sn, recent}. Loaded after rescue.js. */
(function(){
"use strict";
const A=()=>window.GT_API;
const ID="crossword",TITLE="Picture Crossword";
const CW={perSolve:1,perDay:6};
const COUNT={s:[2,2,3,3,3],p:[3,3,4,4,5],e:[4,5,5,6,7]};
const SIZE={s:[5,5,6,6,6],p:[6,6,7,7,7],e:[7,8,8,9,9]};
const HINTS={s:3,p:3,e:2};
const EXTRA=3;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const dayKey=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const autoOn=()=>{try{return A().S().settings.autoNext!==false}catch(e){return true}};
const speaking=()=>{try{return !!(window.speechSynthesis&&window.speechSynthesis.speaking)}catch(e){return false}};
const say=t=>{try{if(A().readOn())A().speak(t)}catch(e){}};
const speak=t=>{try{A().speak(t)}catch(e){}};
const data=()=>{const d=A().D();d.crossword=d.crossword||{solved:0,sd:"",sn:0,recent:[]};d.crossword.recent=d.crossword.recent||[];return d.crossword};
const K=(x,y)=>x+","+y;

/* ---------- words and puzzle maker ---------- */
function pictureWords(band,L){
  const W=window.GTWords;if(!W)return [];
  let l=W.list("s3").concat(W.list("s4"));
  if(band==="s")l=L<=3?W.list("s3"):W.list("s3").concat(W.list("s4"));
  else if(band==="p"&&L>=3)l=l.concat(W.list("p5").filter(x=>x.e));
  else if(band==="e")l=l.concat(W.list("p5").filter(x=>x.e));
  const seen=new Set();
  return l.filter(x=>x.e&&x.w.length<=5&&!seen.has(x.w)&&seen.add(x.w));
}
function make(entries,count,maxW,maxH,a,avoid){
  let best=null;
  for(let attempt=0;attempt<80;attempt++){
    const fresh=entries.filter(x=>!avoid.includes(x.w));
    const pool=a.shuf(fresh.length>=count*2?fresh:entries),grid=new Map(),placed=[],emo=new Set();
    const bbox=(x,y,w,dir)=>{
      const xs=[x,x+(dir?0:w.length-1)],ys=[y,y+(dir?w.length-1:0)];
      let x0=xs[0],x1=xs[1],y0=ys[0],y1=ys[1];
      placed.forEach(p=>{x0=Math.min(x0,p.x);y0=Math.min(y0,p.y);x1=Math.max(x1,p.x+(p.dir?0:p.w.length-1));y1=Math.max(y1,p.y+(p.dir?p.w.length-1:0))});
      return x1-x0+1<=maxW&&y1-y0+1<=maxH;
    };
    const can=(w,x,y,dir)=>{
      const dx=dir?0:1,dy=dir?1:0;
      if(grid.has(K(x-dx,y-dy))||grid.has(K(x+dx*w.length,y+dy*w.length)))return false;
      let cross=0;
      for(let i=0;i<w.length;i++){
        const cx=x+dx*i,cy=y+dy*i,g=grid.get(K(cx,cy));
        if(g){if(g.ch!==w[i]||g.dirs.has(dir))return false;cross++}
        else if(grid.has(K(cx+dy,cy+dx))||grid.has(K(cx-dy,cy-dx)))return false;
      }
      return placed.length===0?true:cross>0;
    };
    const put=(en,x,y,dir)=>{
      const dx=dir?0:1,dy=dir?1:0;
      for(let i=0;i<en.w.length;i++){const k=K(x+dx*i,y+dy*i),g=grid.get(k);if(g)g.dirs.add(dir);else grid.set(k,{ch:en.w[i],dirs:new Set([dir])})}
      placed.push({w:en.w,e:en.e,x,y,dir});emo.add(en.e);
    };
    for(const en of pool){
      if(placed.length>=count)break;
      if(emo.has(en.e))continue;
      if(!placed.length){put(en,0,0,0);continue}
      const cands=[];
      placed.forEach(p=>{
        const pdx=p.dir?0:1,pdy=p.dir?1:0,dir=p.dir?0:1;
        for(let j=0;j<p.w.length;j++){
          const cx=p.x+pdx*j,cy=p.y+pdy*j,g=grid.get(K(cx,cy));
          if(!g||g.dirs.size>1)continue;
          for(let i=0;i<en.w.length;i++){
            if(en.w[i]!==p.w[j])continue;
            const x=dir?cx:cx-i,y=dir?cy-i:cy;
            if(can(en.w,x,y,dir)&&bbox(x,y,en.w,dir))cands.push([x,y,dir]);
          }
        }
      });
      if(cands.length){const c=a.pick(cands);put(en,c[0],c[1],c[2])}
    }
    if(!best||placed.length>best.length)best=placed.slice();
    if(placed.length>=count)break;
  }
  if(!best||best.length<2)return null;
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  best.forEach(p=>{x0=Math.min(x0,p.x);y0=Math.min(y0,p.y);x1=Math.max(x1,p.x+(p.dir?0:p.w.length-1));y1=Math.max(y1,p.y+(p.dir?p.w.length-1:0))});
  const words=best.map(p=>({w:p.w,e:p.e,x:p.x-x0,y:p.y-y0,dir:p.dir}));
  words.sort((u,v)=>u.y-v.y||u.x-v.x);
  const nums=new Map();let n=0;
  words.forEach(p=>{const k=K(p.x,p.y);if(!nums.has(k))nums.set(k,++n);p.n=nums.get(k)});
  return {words,W:x1-x0+1,H:y1-y0+1,nums};
}
const cellsOf=p=>Array.from({length:p.w.length},(_,i)=>({x:p.x+(p.dir?0:i),y:p.y+(p.dir?i:0),i}));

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
  go.classList.add("cw-auto");go.style.setProperty("--auto",ms+"ms");
  const stop=()=>{clearTimeout(autoT);go.classList.remove("cw-auto");if(stay)stay.hidden=true};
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

/* ---------- the game ---------- */
function crossword(root,a){
  const band=a.band(),lvl=()=>a.SK(ID).lvl;
  const TEXT={s:"Each picture is a word. Tap a picture, then tap the letters to spell it. Some words cross and share a letter!",p:"Each picture is a word that goes across ➡️ or down ⬇️. Tap a picture or a square, then tap letters to spell it. Crossing words share a letter.",e:"Spell each picture's word across ➡️ or down ⬇️. Where words cross they share a letter, so use it to help you."}[band]||"";
  root.innerHTML=`<div class="card center"><div style="font-size:4rem" aria-hidden="true">🧩</div><h2>${TITLE}</h2><p>${TEXT}</p><p class="muted">Level ${lvl()}</p><button class="big teal" id="cw-start" type="button">🧩 Start the puzzle!</button></div>`;
  $("#cw-start").onclick=play;say(TEXT);

  function play(){
    clearTimeout(autoT);if(offKey){offKey();offKey=null}
    const L=lvl(),w0=data(),today=dayKey(),hintMax=HINTS[band];
    const pz=make(pictureWords(band,L),COUNT[band][L-1],SIZE[band][L-1],SIZE[band][L-1],a,w0.recent);
    if(!pz){root.innerHTML='<div class="card center"><p>The picture words are not ready yet.</p></div>';return}
    const grid=new Map();
    pz.words.forEach((p,wi)=>cellsOf(p).forEach(c=>{const k=K(c.x,c.y),g=grid.get(k)||{ch:p.w[c.i],fill:"",words:[],x:c.x,y:c.y};g.words.push(wi);grid.set(k,g)}));
    const total=grid.size,doneW=new Set();
    let sel=-1,cur="",mist=0,cellMist=0,hints=0,over=false;
    let letters;
    if(band==="s"){const need=[...new Set(pz.words.map(p=>p.w).join("").split(""))],more=a.shuf("abcdefghijklmnopqrstuvwxyz".split("").filter(c=>!need.includes(c))).slice(0,EXTRA);letters=a.shuf(need.concat(more)).map(c=>c.toUpperCase())}
    else letters=band==="e"?[..."QWERTYUIOPASDFGHJKLZXCVBNM"]:[..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"];
    const rowsOf=band==="e"?[10,9,7]:band==="p"?[9,9,8]:[5,5,5,5];
    const kb=(()=>{let i=0,h="";rowsOf.forEach(n=>{const part=letters.slice(i,i+n);i+=n;if(part.length)h+=`<div class="cw-kr">${part.map(c=>`<button type="button" class="cw-k" data-k="${c}" aria-label="${c}">${c}</button>`).join("")}</div>`});if(i<letters.length)h+=`<div class="cw-kr">${letters.slice(i).map(c=>`<button type="button" class="cw-k" data-k="${c}" aria-label="${c}">${c}</button>`).join("")}</div>`;return h})();
    let cells="";
    for(let y=0;y<pz.H;y++)for(let x=0;x<pz.W;x++){
      const k=K(x,y);
      if(grid.has(k)){const nm=pz.nums.get(k);cells+=`<button type="button" class="cw-c" data-x="${x}" data-y="${y}" aria-label="Square, row ${y+1}, column ${x+1}">${nm?`<i>${nm}</i>`:""}<b></b></button>`}
      else cells+='<span class="cw-x" aria-hidden="true"></span>';
    }
    const clues=pz.words.map((p,i)=>`<button type="button" class="cw-clue" data-w="${i}" aria-label="Clue ${p.n}, ${p.dir?"down":"across"}, ${p.w.length} letters"><i>${p.n}</i><span aria-hidden="true">${p.e}</span><small aria-hidden="true">${p.dir?"⬇️":"➡️"}</small></button>`).join("");
    root.innerHTML=`<div class="card center cw-card"><p class="muted cw-top"><span>🧩 ${pz.words.length} words</span><span id="cw-prog" aria-live="polite"></span></p><div class="cw-grid" id="cw-grid" style="--cols:${pz.W}">${cells}</div><div class="cw-clues" id="cw-clues">${clues}</div><div class="cw-tools"><button class="ghost" id="cw-hear" type="button">🔊 Hear</button><button class="ghost" id="cw-hint" type="button">💡 Hint</button></div><p class="muted" id="cw-msg" aria-live="polite">Tap a picture to start.</p><div class="cw-kb" id="cw-kb">${kb}</div><div id="cw-end"></div></div>`;
    const msg=$("#cw-msg"),setMsg=t=>{msg.textContent=t};
    const cellEl=k=>{const g=grid.get(k);return g&&$(`.cw-c[data-x="${g.x}"][data-y="${g.y}"]`,root)};
    const wordCells=wi=>cellsOf(pz.words[wi]).map(c=>K(c.x,c.y));
    const firstEmpty=wi=>wordCells(wi).find(k=>!grid.get(k).fill)||null;
    function paint(){
      $$(".cw-c",root).forEach(el=>{
        const k=K(+el.dataset.x,+el.dataset.y),g=grid.get(k);
        el.querySelector("b").textContent=g.fill;
        el.classList.toggle("on",!!g.fill);
        el.classList.toggle("sel",sel>=0&&g.words.includes(sel));
        el.classList.toggle("cur",k===cur);
      });
      $$(".cw-clue",root).forEach(el=>{const i=+el.dataset.w;el.classList.toggle("sel",i===sel);el.classList.toggle("done",doneW.has(i))});
      const filled=[...grid.values()].filter(g=>g.fill).length;
      $("#cw-prog").textContent="Found "+doneW.size+" of "+pz.words.length+" · "+filled+"/"+total+" squares";
    }
    function selectWord(wi,at){
      sel=wi;cur=at||firstEmpty(wi)||wordCells(wi)[0];cellMist=0;
      $$(".cw-k",root).forEach(b=>b.classList.remove("hint"));
      const p=pz.words[wi];setMsg("Word "+p.n+" "+(p.dir?"⬇️ down":"➡️ across")+": "+p.w.length+" letters. Tap the letters.");
      if(a.readOn())speak(p.w);
      paint();
    }
    function nextOpen(){const i=pz.words.findIndex((_,wi)=>!doneW.has(wi));return i}
    function put(c,viaHint){
      if(over)return;
      if(sel<0){const wi=nextOpen();if(wi<0)return;selectWord(wi)}
      if(!cur||grid.get(cur).fill){const k=firstEmpty(sel);if(!k){const wi=nextOpen();if(wi<0)return;selectWord(wi)}else cur=k}
      const g=grid.get(cur),el=cellEl(cur);
      if(c.toLowerCase()!==g.ch){
        mist++;cellMist++;el.classList.add("shake");setTimeout(()=>el.classList.remove("shake"),400);
        try{a.tone(220,.2,.07)}catch(e){}
        setMsg("Not that letter. Look at the picture and try again!");
        if(cellMist>=2&&band!=="e"){const kb2=$$(".cw-k",root).find(b=>b.dataset.k===g.ch.toUpperCase());if(kb2)kb2.classList.add("hint")}
        return;
      }
      g.fill=g.ch;cellMist=0;$$(".cw-k",root).forEach(b=>b.classList.remove("hint"));
      try{a.tone(440+Object.values([...grid.values()]).filter(x=>x.fill).length*30,.2,.08)}catch(e){}
      g.words.forEach(wi=>{
        if(doneW.has(wi))return;
        if(wordCells(wi).every(k=>grid.get(k).fill)){doneW.add(wi);wordCells(wi).forEach(k=>{const e2=cellEl(k);e2.classList.add("ok");e2.classList.add("pop");setTimeout(()=>e2.classList.remove("pop"),400)});try{a.tone(660,.4,.1)}catch(e){};say(pz.words[wi].w)}
      });
      if(doneW.size===pz.words.length){paint();return win()}
      if(doneW.has(sel)){const wi=nextOpen();selectWord(wi);setMsg("🎉 You spelled it! Now try word "+pz.words[wi].n+".");return}
      const nk=firstEmpty(sel);cur=nk||cur;paint();
      if(!viaHint)setMsg("Yes! Keep going.");
    }
    function endCard(html){
      over=true;$("#cw-kb").hidden=true;$$("#cw-hint",root).forEach(b=>b.disabled=true);
      $("#cw-end").innerHTML=`<div class="cw-end">${html}<div class="cw-endbtns"><button class="big" id="cw-next" type="button">Next puzzle</button><button class="ghost" id="cw-stay" type="button" hidden>⏸ Stay</button><button class="ghost" id="cw-back" type="button">Back to Play</button></div></div>`;
      $("#cw-back").onclick=()=>a.go("play");
    }
    function win(){
      const w=data();let earn=0;
      if(w.sd!==today){w.sd=today;w.sn=0}
      if((w.sn||0)<CW.perDay){w.sn=(w.sn||0)+1;earn=CW.perSolve}
      w.solved=(w.solved||0)+1;w.recent=pz.words.map(p=>p.w).concat(w.recent).filter((x,i,arr)=>arr.indexOf(x)===i).slice(0,30);
      if(earn){const d=a.D();d.stars=(d.stars||0)+earn;try{a.chrome()}catch(e){}}
      const perf=Math.max(.3,Math.min(1,1-mist/(total*1.2)-hints*.08));
      a.save();rec(a,perf);try{a.confetti()}catch(e){}
      const star=earn?` +${earn} ⭐`:(w.sn>=CW.perDay?" (that is all the stars for today, but keep playing for fun!)":"");
      endCard(`<h3>🎉 Puzzle complete!</h3><p class="cw-list">${pz.words.map(p=>p.e+" "+esc(p.w)).join(" · ")}</p><p class="muted">${star}</p>`);
      setMsg("");speak(pz.words.map(p=>p.w).join(", "));
      const go=$("#cw-next"),stay=$("#cw-stay");go.onclick=()=>{clearTimeout(autoT);play()};schedule(go,stay,4200+(earn?400:0),play);
    }
    $$(".cw-c",root).forEach(el=>el.onclick=()=>{
      if(over)return;
      const k=K(+el.dataset.x,+el.dataset.y),ws=grid.get(k).words.filter(i=>!doneW.has(i)||true);
      let wi;
      if(ws.includes(sel))wi=(cur===k&&ws.length>1)?ws.find(i=>i!==sel):sel;else wi=ws[0];
      selectWord(wi,grid.get(k).fill?null:k);
    });
    $$(".cw-clue",root).forEach(el=>el.onclick=()=>{if(!over)selectWord(+el.dataset.w)});
    $$(".cw-k",root).forEach(b=>b.onclick=()=>put(b.dataset.k));
    $("#cw-hear").onclick=()=>{if(sel>=0)speak(pz.words[sel].w);else setMsg("Tap a picture first, then I can say its word.")};
    $("#cw-hint").onclick=()=>{
      if(over)return;
      if(hints>=hintMax){setMsg("That is all the hints for this puzzle. You can do it!");return}
      if(sel<0){const wi=nextOpen();if(wi<0)return;selectWord(wi)}
      const k=(cur&&!grid.get(cur).fill)?cur:firstEmpty(sel);if(!k){setMsg("That word is done. Pick another picture!");return}
      cur=k;hints++;put(grid.get(k).ch,true);if(!over)setMsg("Hint: that square is "+grid.get(k).ch.toUpperCase()+".");
    };
    const onKey=e=>{
      if(!root.isConnected){document.removeEventListener("keydown",onKey);return}
      if(e.ctrlKey||e.metaKey||e.altKey||/INPUT|TEXTAREA|SELECT/.test((e.target||{}).tagName||""))return;
      if(/^[a-zA-Z]$/.test(e.key)){const b=$$(".cw-k",root).find(x=>x.dataset.k===e.key.toUpperCase());if(b)put(e.key)}
    };
    document.addEventListener("keydown",onKey);offKey=()=>document.removeEventListener("keydown",onKey);
    selectWord(0);setMsg("Tap the letters to spell word 1. Or tap another picture!");
  }
}

function open(){
  const v=$("#view"),a=A();if(!v||!a)return;
  v.innerHTML=`<div class="qbar"><button class="qbtn" id="pb" type="button" aria-label="Back">←</button><h2 style="margin:0;flex:1">${TITLE} 🧩</h2></div><div id="cw-root"></div>`;
  $("#pb").onclick=()=>a.go("play");
  crossword($("#cw-root"),a);$("#cw-start").click();
}
const solved=()=>{try{return +((A().D().crossword||{}).solved)||0}catch(e){return 0}};
let reg=false;
function regLessons(){
  const Ls=window.GTLessons;if(reg||!Ls||!Ls.addStep)return reg;
  const st=(id,title,n,why)=>Ls.addStep({id,title,e:"🧩",why,dom:"skills",prog:()=>[Math.min(n,solved()),n],done:()=>solved()>=n,go:()=>open(),avail:()=>!!window.GTWords});
  st("cw_3","Picture Crossword: finish 3 puzzles",3,"Spell each picture's word. Crossing words share a letter.");
  st("cw_8","Picture Crossword: finish 8 puzzles",8,"Use the letters you already have to help the crossing words.");
  const base=(Ls.paths&&Ls.paths().find(p=>p.id==="words"))||null;
  const steps=((base&&base.steps)||[]).filter(x=>x!=="cw_3"&&x!=="cw_8").concat(["cw_3","cw_8"]);
  Ls.addPath({id:"words",title:base?base.title:"Word Games",e:base?base.e:"🔤",color:"#a7f3d0",blurb:"Guess secret words, rescue friends and solve picture puzzles.",steps});
  reg=true;return true;
}
function start(){let n=0;const iv=setInterval(()=>{if(regLessons()||++n>50)clearInterval(iv)},100);regLessons()}
window.GTGames=window.GTGames||[];
{const g={id:ID,emoji:"🧩",title:TITLE,skill:"Spelling & vocabulary",run:crossword},i=window.GTGames.findIndex(x=>x.id===ID);if(i>=0)window.GTGames[i]=g;else window.GTGames.push(g)}
window.GTCrossword={open,make};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
