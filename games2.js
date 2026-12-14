/* Glimmer Trail: three more games.
   Rule Switch Sort: match the rule, which changes after a few rounds.
   Mirror Match: find the matching pair.
   Counting Trail: count the objects and tap the right number. */
(function(){
"use strict";
const A=()=>window.GT_API;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const shuf=a=>{const b=a.slice();for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b};
const pick=a=>a[Math.floor(Math.random()*a.length)];
const DF=(k,b,base,o)=>window.GTDifficulty?window.GTDifficulty.n(k,b,base,o):base;
const dots=(n,i,miss)=>`<div class="gm-dots" aria-hidden="true">${Array.from({length:n},(_,k)=>`<i class="${k<i?"on":""} ${k===i?"now":""} ${miss&&k===i?"miss":""}"></i>`).join("")}</div>`;
function intro(root,o){const a=A();root.innerHTML=`<div class="card center"><div style="font-size:4rem" aria-hidden="true">${o.emoji}</div><h2>${o.title}</h2><p>${o.text}</p><p class="muted">Level ${o.level}</p><button class="big" id="gm-start">Let's go!</button></div>`;a.$("#gm-start").onclick=o.start;if(a.readOn())a.speak(o.text)}
function finish(root,o){
  const a=A();const s=a.SK(o.id);s.plays++;if(o.perf>=.8){s.hi++;s.lo=0}else if(o.perf<.4){s.lo++;s.hi=0}else{s.hi=0;s.lo=0}
  let msg="";if(s.hi>=2&&s.lvl<5){s.lvl++;s.hi=0;msg="Level up! ⭐ "+o.title+" is now level "+s.lvl}else if(s.lo>=2&&s.lvl>1){s.lvl--;s.lo=0;msg="Glim made "+o.title+" a little easier"}
  a.save();if(msg)a.toast(msg);const d=a.D();d.stars=(d.stars||0)+1;a.save();if(a.chrome)a.chrome();a.confetti();
  if(window.GTLog)window.GTLog.add("game",o.id,{perf:Math.round(o.perf*100),lvl:a.SK(o.id).lvl});
  const pct=Math.round(o.perf*100);
  const quote=o.perf>=.9?"Amazing focus! You noticed every detail.":o.perf>=.7?"Great work! You kept trying and got most of them.":o.perf>=.5?"Good effort! Slow down, look carefully, and try again.":"Every try helps your brain grow. Let's look closely and try again.";
  root.innerHTML=`<div class="card center"><div style="font-size:4rem" aria-hidden="true">${o.emoji}</div><h2>${o.line}</h2><p class="muted">You got ${o.right} of ${o.total} right (${pct}%).</p><p class="muted">+1 ⭐ for trying so hard!</p><p class="muted">${quote}</p><button class="big" id="gm-again">Play again</button><button class="ghost" id="gm-back" style="margin-top:10px">Back to Play</button></div>`;
  a.$("#gm-again").onclick=o.again;a.$("#gm-back").onclick=()=>a.go("play");
  if(a.readOn())a.speak(o.line+". "+quote);
}
/* ---------- Rule Switch Sort ---------- */
const RULES=[
 {k:"color",n:"Colour",vals:["red","blue","yellow"],e:{red:"🔴",blue:"🔵",yellow:"🟡"},q:"Tap the one that is {v}"},
 {k:"shape",n:"Shape",vals:["circle","star","heart"],e:{circle:"⭕",star:"⭐",heart:"❤️"},q:"Tap the one that is a {v}"},
 {k:"animal",n:"Animal",vals:["cat","dog","frog"],e:{cat:"🐱",dog:"🐶",frog:"🐸"},q:"Tap the {v}"}
];
function ruleRound(){const r=pick(RULES),v=pick(r.vals),others=r.vals.filter(x=>x!==v);return {rule:r,v,others,items:shuf([r.e[v],r.e[others[0]],r.e[others[1]]])}}
function ruleSwitch(root,a){
  const ID="ruleswitch",TITLE="Rule Switch Sort",L=a.SK(ID).lvl,band=a.band();
  const total=DF("rounds",band,8,{id:ID,min:5,max:14}),perRound=[3,3,3,2,2][L-1]||3,every=DF("qty",band,3,{id:ID,min:2,max:4,inverse:true});
  function play(){
    let round=0,right=0,miss=0,rule=ruleRound(),left=perRound;
    function end(){const tries=right+miss,perf=tries?right/tries:0;finish(root,{id:ID,title:TITLE,emoji:"🔀",line:"You followed the rules and switched when needed!",right,total:tries,perf,again:()=>ruleSwitch(root,a)})}
    function draw(){
      root.innerHTML=dots(total,round,miss>0)+`<div class="card center"><div class="gm-call">Rule: <b>${rule.rule.n}</b> · ${rule.rule.q.replace("{v}",rule.v)}</div><div class="gm-opts">${rule.items.map(x=>`<button class="gm-opt" data-ok="${x===rule.rule.e[rule.v]}">${x}</button>`).join("")}</div><p class="muted" id="gm-msg">Look carefully. The rule changes!</p></div>`;
      a.$$(".gm-opt",root).forEach(b=>b.onclick=()=>{
        const ok=b.dataset.ok==="true";
        if(ok){right++;a.tone(660,.25,.08);a.$("#gm-msg").textContent="Yes! "+pick(["Nice!","Great!","You got it!"])}
        else{miss++;b.disabled=true;b.classList.add("shake");a.tone(180,.35,.09);a.$("#gm-msg").textContent="Not this one. Look at the rule and try again.";return}
        if(--left<=0){round++;if(round>=total)return end();rule=round%every===0?ruleRound():rule;left=perRound}
        draw();
      });
    }
    draw();
  }
  intro(root,{emoji:"🔀",title:TITLE,level:L,text:"Follow the rule. After a few rounds, the rule changes. Look carefully!",start:play});
}
/* ---------- Mirror Match ---------- */
function mirrorRound(n){
  const e=pick(["🍎","🍓","🦋","🐝","🌟","🌙","🎈","🚗","🧸","🐟"]);
  const rest=shuf(["🍎","🍓","🦋","🐝","🌟","🌙","🎈","🚗","🧸","🐟","🍇","🚀","🌸","🐢","☂️","🍪"].filter(x=>x!==e)).slice(0,Math.max(1,(n||3)-2));
  return shuf([e,e].concat(rest));
}
function mirror(root,a){
  const ID="mirror",TITLE="Mirror Match",L=a.SK(ID).lvl,band=a.band();
  const total=DF("rounds",band,8,{id:ID,min:5,max:14}),nCards=DF("qty",band,[3,3,4,4,5][L-1]||3,{id:ID,min:3,max:8});
  function play(){
    let round=0,right=0,miss=0;
    function end(){const tries=right+miss,perf=tries?right/tries:0;finish(root,{id:ID,title:TITLE,emoji:"🪞",line:"You found the matching pairs!",right,total:tries,perf,again:()=>mirror(root,a)})}
    function draw(){
      const cards=mirrorRound(nCards);
      root.innerHTML=dots(total,round,miss>0)+`<div class="card center"><p class="muted">Find the two that match.</p><div class="gm-opts">${cards.map((x,i)=>`<button class="gm-opt" data-i="${i}" data-e="${x}">${x}</button>`).join("")}</div><p class="muted" id="gm-msg">Tap one, then tap its match.</p></div>`;
      let first=null;
      a.$$(".gm-opt",root).forEach(b=>b.onclick=()=>{
        const e=b.dataset.e;
        if(!first){first=b;b.classList.add("on");return}
        if(b===first){b.classList.remove("on");first=null;return}
        const ok=e===first.dataset.e&&b!==first;
        if(ok){right++;a.tone(660,.25,.08);a.$("#gm-msg").textContent="A match! "+pick(["Nice!","Great!","You found it!"])}
        else{miss++;a.tone(180,.35,.09);a.$("#gm-msg").textContent="Not a match. Look again and try another pair.";first.classList.remove("on");b.classList.add("shake");first=null;return}
        first=null;round++;
        if(round>=total)return end();
        draw();
      });
    }
    draw();
  }
  intro(root,{emoji:"🪞",title:TITLE,level:L,text:"Find the two that match. Take your time.",start:play});
}
/* ---------- Counting Trail ---------- */
function countRound(maxN,nOpts,hard){
  const e=pick(["🍎","⭐","🦋","🎈","🐟"]),n=1+Math.floor(Math.random()*(maxN||6));
  const cand=[n-1,n+1,n-2,n+2,n-3,n+3,n-4,n+4].filter(x=>x>=1);
  const opts=shuf([n].concat((hard?cand:shuf(cand.slice(0,6))).slice(0,(nOpts||3)-1)));
  return {e,n,opts};
}
function counting(root,a){
  const ID="counting",TITLE="Counting Trail",L=a.SK(ID).lvl,band=a.band();
  const total=DF("rounds",band,8,{id:ID,min:5,max:14}),maxN=DF("range",band,[5,6,8,10,12][L-1]||6,{id:ID,min:3,max:15}),nOpts=DF("qty",band,3,{id:ID,min:3,max:5});
  function play(){
    let round=0,right=0,miss=0;
    function end(){const tries=right+miss,perf=tries?right/tries:0;finish(root,{id:ID,title:TITLE,emoji:"🔢",line:"You counted so carefully!",right,total:tries,perf,again:()=>counting(root,a)})}
    function draw(){
      const r=countRound(maxN,nOpts,band!=="s");
      root.innerHTML=dots(total,round,miss>0)+`<div class="card center"><p class="muted">How many do you see?</p><div class="gm-call" style="font-size:2.4rem">${r.e.repeat(r.n)}</div><div class="gm-opts">${r.opts.map(x=>`<button class="gm-opt" data-n="${x}">${x}</button>`).join("")}</div><p class="muted" id="gm-msg">Tap the answer.</p></div>`;
      a.$$(".gm-opt",root).forEach(b=>b.onclick=()=>{
        const ok=+b.dataset.n===r.n;
        if(ok){right++;a.tone(660,.25,.08);a.$("#gm-msg").textContent="Yes! "+r.n+" "+r.e}
        else{miss++;b.disabled=true;b.classList.add("shake");a.tone(180,.35,.09);a.$("#gm-msg").textContent="Not this one. Count again.";return}
        round++;
        if(round>=total)return end();
        draw();
      });
    }
    draw();
  }
  intro(root,{emoji:"🔢",title:TITLE,level:L,text:"Count the objects, then tap the right number.",start:play});
}
const GAMES=[
 {id:"ruleswitch",emoji:"🔀",title:"Rule Switch Sort",skill:"Flexibility & attention",run:ruleSwitch},
 {id:"mirror",emoji:"🪞",title:"Mirror Match",skill:"Matching & memory",run:mirror},
 {id:"counting",emoji:"🔢",title:"Counting Trail",skill:"Counting",run:counting}
];
window.GTGames=window.GTGames||[];
GAMES.forEach(g=>{const i=window.GTGames.findIndex(x=>x.id===g.id);if(i>=0)window.GTGames[i]=g;else window.GTGames.push(g)});
})();
