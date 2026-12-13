/* Glimmer Trail: Pet Stories. Tap the Stories book in the Playroom and the pet walks over, then a little picture book opens right in the room.
   - Six short stories about kindness, courage, trying again, patience, bedtime and caring for plants. Each has four pages with a big picture, a few simple sentences, and a gentle question at the end.
   - It uses the child's name and the pet's own emoji. The pet cheers on some pages. If Read Aloud is on, every page is read out. The 🔊 button reads a page again any time.
   - Wrong answers never cost anything: "Good try!" and they can pick again. The first story finished each day gives +1 star (STORY_STARS below). More stories give hearts and sparkles.
   - Stories go in order, and the next one is always new until all six have been read, then it starts over. Saved in d.pstory = {date, n, seen}.
   - While a book is open the pet stays put (the free-pet brain and the wandering pause), and the need bubble hides.
   - Replaces the old Stories tap (a single line and a sparkle). Everything is drawn here; nothing is downloaded. Loaded after phscene.js. Close with the ✕ or Esc. */
(function(){
"use strict";
const A=()=>window.GT_API,R=()=>window.GTRooms;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduced=()=>document.body.classList.contains("reduce")||(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const STORY_STARS=1;
const STORIES=[
 {id:"lantern",e:"🏮",t:"The Little Lantern",pages:[
  {pic:"🌙🏮",tx:"One night, a little lantern felt scared of the dark. Its light was very, very small."},
  {pic:"🐞✨",tx:"A firefly floated by. “Your glow is small, but it is brave,” she said.",fx:["✨"]},
  {pic:"{pet}🏮",tx:"{name}'s pet whispered, “I will stay with you.” The lantern took a deep breath.",fx:["💛"],act:"ph-love"},
  {pic:"🏮🌟🌲",tx:"Glow! The little light showed the whole path home. Everyone cheered.",fx:["🌟","🎉"],act:"ph-play"}],
  q:{q:"What did the little lantern do?",o:[{e:"🏮",t:"Glowed bravely",ok:1},{e:"🏃",t:"Ran away"},{e:"😴",t:"Fell asleep"}]}},
 {id:"berries",e:"🫐",t:"Three Berries",pages:[
  {pic:"🌿🫐🫐🫐",tx:"One sunny morning, {name}'s pet found a bush with just three berries."},
  {pic:"🐦🫐",tx:"A hungry bird sat nearby. “Would you like a berry?” asked the pet.",fx:["🐦"]},
  {pic:"🐰🫐",tx:"Then a bunny came hopping by. The pet shared a berry with the bunny too.",fx:["🐰","💛"],act:"ph-play"},
  {pic:"{pet}🐦🐰",tx:"Three friends, three berries. Sharing made every tummy happy.",fx:["💛","✨"],act:"ph-love"}],
  q:{q:"How many berries were there?",o:[{e:"3️⃣",t:"Three",ok:1},{e:"5️⃣",t:"Five"},{e:"1️⃣",t:"One"}]}},
 {id:"turtle",e:"🐢",t:"Tiny Turtle's Hill",pages:[
  {pic:"🐢⛰️",tx:"Tiny Turtle wanted to climb to the top of a big green hill."},
  {pic:"🐢💦",tx:"Slip! Tiny Turtle slid right back down. “Oh no,” said Turtle.",fx:["💦"]},
  {pic:"{pet}🐢",tx:"{name}'s pet said, “Try again! Slow steps are still steps.”",fx:["💪"],act:"ph-play"},
  {pic:"🐢⛰️🌈",tx:"Step, step, step… Turtle made it to the top and saw a rainbow!",fx:["🌈","🎉"],act:"ph-love"}],
  q:{q:"What did Turtle do after sliding down?",o:[{e:"💪",t:"Tried again",ok:1},{e:"🙁",t:"Gave up"},{e:"🏠",t:"Went home"}]}},
 {id:"rainbow",e:"🌈",t:"The Rainy Day Rainbow",pages:[
  {pic:"🌧️☔",tx:"Drip, drop, drip! It was a rainy day, so the pet could not go outside."},
  {pic:"{pet}🪟",tx:"{name}'s pet watched the raindrops race down the window. Drip, drop, drip.",fx:["💧"]},
  {pic:"🌦️☀️",tx:"Soon the rain got soft, and the sun peeked out from behind a cloud.",fx:["☀️"]},
  {pic:"🌈✨",tx:"A rainbow! Red, orange, yellow, green, blue and purple. Waiting was worth it.",fx:["🌈","✨"],act:"ph-play"}],
  q:{q:"What showed up after the rain?",o:[{e:"🌈",t:"A rainbow",ok:1},{e:"❄️",t:"Snow"},{e:"🌙",t:"The moon"}]}},
 {id:"moon",e:"🌙",t:"Goodnight, Moon",pages:[
  {pic:"🌙⭐⭐",tx:"The moon rose high in the sky, and the stars began to twinkle."},
  {pic:"🛁🫧",tx:"The pet had a bubbly bath, squeaky clean from nose to toes.",fx:["🫧"],act:"ph-play"},
  {pic:"{pet}🧸",tx:"Then it snuggled up with a soft teddy bear and a great big yawn. Aaah!",fx:["💤"]},
  {pic:"😴💤🌙",tx:"One, two, three stars… zzz. Goodnight, {name}.",fx:["💤","⭐"],act:"ph-love"}],
  q:{q:"What did the pet do before going to sleep?",o:[{e:"🛁",t:"Had a bubbly bath",ok:1},{e:"🥁",t:"Played a drum"},{e:"🏃",t:"Ran a race"}]}},
 {id:"garden",e:"🌻",t:"The Color Garden",pages:[
  {pic:"🌱💧",tx:"{name}'s pet planted a tiny seed and gave it a drink of water.",fx:["💧"]},
  {pic:"☀️🌱",tx:"The sun shone and shone, and a little green sprout poked out of the dirt.",fx:["☀️"]},
  {pic:"🌻🐝",tx:"Soon a tall yellow sunflower grew. A bee buzzed by to say hello.",fx:["🐝"],act:"ph-play"},
  {pic:"🌸🌼🌻",tx:"Now the garden was full of colors! Caring for things helps them grow.",fx:["🌸","💛"],act:"ph-love"}],
  q:{q:"What did the pet give the seed to drink?",o:[{e:"💧",t:"Water",ok:1},{e:"🧃",t:"Juice"},{e:"🥛",t:"Milk"}]}}
];
const pad=n=>String(n).padStart(2,"0");
const today=()=>{const d=new Date();return d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate())};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const asleep=()=>{const p=$("#ph-pet");return !!(p&&p.classList.contains("ph-sleep"))};
const pname=()=>{try{return A().prof().name}catch(e){return "friend"}};
function petEmoji(){
  const p=$("#ph-pet");if(!p)return "🐾";
  const pick=n=>{const m=n&&(n.textContent||"").match(/\p{Extended_Pictographic}/u);return m?m[0]:null};
  const em=pick($(".pa-emo",p));if(em)return em;
  const cl=p.cloneNode(true);$$(".ph-hat,svg",cl).forEach(x=>x.remove());
  return pick(cl)||"🐾";
}
const fillTx=s=>esc(s).replace(/\{name\}/g,esc(pname()));
const fillPic=s=>s.replace(/\{pet\}/g,petEmoji());
const plain=s=>String(s).replace(/\{name\}/g,pname()).replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF\uFE0F]/gu,"").replace(/[“”]/g,"").trim();
function speak(t){try{const a=A();if(a&&a.speak)a.speak(plain(t))}catch(e){}}
function autoSpeak(t){try{const a=A();if(a&&a.readOn&&a.readOn())speak(t)}catch(e){}}
function fx(list){
  const r=$("#ph-room");if(!r||!list)return;
  list.forEach((e,i)=>{const s=document.createElement("span");s.className="ph-fx";s.textContent=e;s.style.left=(34+Math.random()*32)+"%";s.style.animationDelay=(i*.12)+"s";r.appendChild(s);setTimeout(()=>s.remove(),1800)});
}
function cls(c,ms){const el=$("#ph-pet");if(!el||!c)return;el.classList.add(c);setTimeout(()=>el.classList.remove(c),ms||1200)}
const tone=f=>{try{A().tone(f,.2,.07)}catch(e){}};

let B=null;
function chooseStory(){
  const d=A().D(),ps=d.pstory||(d.pstory={date:"",n:0,seen:[]});
  ps.seen=ps.seen||[];
  let left=STORIES.filter(s=>!ps.seen.includes(s.id));
  if(!left.length){ps.seen=[];left=STORIES.slice()}
  return left[0];
}
function layout(){
  if(!B||!B.el.isConnected)return;
  const room=$("#ph-room"),pet=$("#ph-pet");if(!room)return;
  const rr=room.getBoundingClientRect(),pr=(pet||room).getBoundingClientRect();
  const rw=rr.width,rh=rr.height,w=Math.min(rw*.94,440),left=(rw-w)/2,petTop=pr.top-rr.top;
  let maxH=Math.min(rh*.74,420),bottom=rh-(petTop-16);
  const avail=petTop-16-8;
  if(avail>=170){maxH=Math.min(maxH,avail)}else{maxH=Math.min(rh*.8,420);bottom=rh-(8+maxH)}
  const s=B.el.style;s.left=left+"px";s.width=w+"px";s.bottom=Math.max(6,bottom)+"px";s.maxHeight=maxH+"px";
}
function dots(){const n=B.story.pages.length+1;return Array.from({length:n},(_,i)=>`<i class="${i===Math.min(B.page,n-1)?"on":""}"></i>`).join("")}
function render(){
  const st=B.story,n=st.pages.length,el=B.el;
  const head=`<div class="pb-head"><span class="pb-title">${st.e} ${esc(st.t)}</span><button class="pb-x" type="button" aria-label="Close the book">✕</button></div>`;
  let body="",foot="";
  if(B.page<n){
    const p=st.pages[B.page];
    body=`<div class="pb-pic" aria-hidden="true">${esc(fillPic(p.pic))}</div><p class="pb-text">${fillTx(p.tx)}</p>`;
    foot=`<button class="pb-btn pb-prev" type="button" aria-label="Back one page" style="visibility:${B.page?"visible":"hidden"}">◀</button><span class="pb-dots" aria-hidden="true">${dots()}</span><button class="pb-btn pb-snd" type="button" aria-label="Read this page to me">🔊</button><button class="pb-btn go pb-next" type="button" aria-label="Next page">▶</button>`;
    autoSpeak(p.tx);fx(p.fx);cls(p.act,1300);tone(520+B.page*70);
  }else if(B.page===n){
    const q=st.q;
    body=`<div class="pb-pic" aria-hidden="true">❓</div><p class="pb-text">${esc(q.q)}</p><div class="pb-opts">${q.o.map((o,i)=>`<button class="pb-opt" type="button" data-i="${i}"><span aria-hidden="true">${o.e}</span><small>${esc(o.t)}</small></button>`).join("")}</div>`;
    foot=`<button class="pb-btn pb-prev" type="button" aria-label="Back to the story">◀</button><span class="pb-dots" aria-hidden="true">${dots()}</span><button class="pb-btn pb-snd" type="button" aria-label="Read the question to me">🔊</button><span style="width:48px"></span>`;
    autoSpeak(q.q);
  }else{
    const r=B.award||{stars:0};
    body=`<div class="pb-pic" aria-hidden="true">🌟📖🌟</div><p class="pb-text">The End! Great reading, ${esc(pname())}!</p>${r.stars?`<p class="pb-bonus">+${r.stars} ⭐ story time bonus</p>`:`<p class="pb-bonus">Your pet loved that story. 💛</p>`}`;
    foot=`<button class="pb-btn go pb-more" type="button" style="flex:1">📖 Another story</button><button class="pb-btn pb-done" type="button" style="flex:1">Done</button>`;
    autoSpeak("The End! Great reading, "+pname()+"!");
  }
  el.innerHTML=head+`<div class="pb-body" id="pb-body">${body}</div><div class="pb-foot">${foot}</div>`;
  const body_=$("#pb-body",el);if(body_&&!reduced()){body_.classList.remove("flip");void body_.offsetWidth;body_.classList.add("flip")}
  bind();layout();
}
function bind(){
  const el=B.el,n=B.story.pages.length;
  $(".pb-x",el).onclick=close;
  const nx=$(".pb-next",el),pv=$(".pb-prev",el),sn=$(".pb-snd",el);
  if(nx)nx.onclick=()=>{B.page++;render()};
  if(pv)pv.onclick=()=>{B.page=Math.max(0,B.page-1);render()};
  if(sn)sn.onclick=()=>{const st=B.story;speak(B.page<n?st.pages[B.page].tx:st.q.q)};
  $$(".pb-opt",el).forEach(b=>b.onclick=()=>{
    const o=B.story.q.o[+b.dataset.i];
    if(o.ok){
      b.classList.add("ok");$$(".pb-opt",el).forEach(x=>x.disabled=true);
      fx(["✨","🎉"]);cls("ph-play",1100);tone(784);autoSpeak("Yes! "+o.t+"!");
      const t=$(".pb-text",el);if(t)t.textContent="Yes! "+o.t+"!";
      setTimeout(()=>{if(!B)return;B.award=finish();B.page=n+1;render();fx(["💛","📖","✨"]);cls("ph-love",1600);try{A().confetti()}catch(e){}tone(880)},reduced()?300:1000);
    }else{
      b.classList.add("no");b.disabled=true;tone(300);
      const t=$(".pb-text",el);if(t)t.textContent="Good try! Pick again.";
      autoSpeak("Good try! Pick again.");
    }
  });
  const more=$(".pb-more",el),done=$(".pb-done",el);
  if(done)done.onclick=close;
  if(more)more.onclick=()=>{B.story=chooseStory();B.page=0;B.award=null;render()};
  const f=nx||$(".pb-opt",el)||more;if(f&&f.focus)try{f.focus({preventScroll:true})}catch(e){}
}
function finish(){
  const a=A(),d=a.D(),ps=d.pstory||(d.pstory={date:"",n:0,seen:[]}),t=today();
  let stars=0;
  if(ps.date!==t){ps.date=t;stars=STORY_STARS;d.stars=(d.stars||0)+stars}
  ps.n=(ps.n||0)+1;ps.seen=ps.seen||[];if(!ps.seen.includes(B.story.id))ps.seen.push(B.story.id);
  a.save();try{a.chrome()}catch(e){}
  if(window.GTLog)window.GTLog.add("pet_story",B.story.t,{stars});
  return {stars};
}
function keep(){
  if(!B)return;
  if(!B.el.isConnected){cleanup();return}
  try{R().state.last=Date.now()}catch(e){}
  try{window.GTPetBrain.state.lastTouch=Date.now()}catch(e){}
}
function cleanup(){if(!B)return;clearInterval(B.iv);window.removeEventListener("resize",layout);document.removeEventListener("keydown",onKey,true);if(B.el.isConnected)B.el.remove();B=null}
function close(){if(!B)return;const el=B.el;if(reduced()){cleanup();return}el.classList.add("out");setTimeout(cleanup,160)}
function onKey(e){if(B&&e.key==="Escape"){e.preventDefault();e.stopPropagation();close()}}
function openBook(){
  const room=$("#ph-room");if(!room||B)return;
  const el=document.createElement("div");el.className="pb-book";el.setAttribute("role","dialog");el.setAttribute("aria-label","Story book");
  room.appendChild(el);
  B={el,story:chooseStory(),page:0,iv:setInterval(keep,2500),award:null};
  window.addEventListener("resize",layout);document.addEventListener("keydown",onKey,true);
  render();
}
function onClick(ev){
  const b=ev.target&&ev.target.closest&&ev.target.closest(".pm-prop");
  if(!b||b.getAttribute("aria-label")!=="Stories"||!b.closest(".pm-play"))return;
  if(asleep())return;
  ev.stopPropagation();ev.preventDefault();
  if(B)return;
  const r=R();
  if(r&&r.walkTo&&r.state){
    const tx=(+b.dataset.i||0)+(parseFloat(b.style.left)||50)/100,side=r.state.pf[r.state.place]<=tx?-1:1;
    r.state.last=Date.now();
    r.walkTo(tx+side*.11,openBook);
  }else openBook();
}
function css(){
  if(document.getElementById("pb-css"))return;
  const s=document.createElement("style");s.id="pb-css";const INK="#3b2f55";
  s.textContent=
  ".pb-book{position:absolute;z-index:36;display:flex;flex-direction:column;background:#fffaf0;border:4px solid "+INK+";border-radius:22px;box-shadow:0 7px 0 rgba(59,47,85,.28),0 18px 30px rgba(59,47,85,.25);overflow:hidden;animation:pbPop .28s cubic-bezier(.2,1.4,.4,1) both;transform-origin:50% 100%}"+
  ".pb-book.out{animation:pbOut .16s ease-in both}"+
  ".pb-head{flex:0 0 auto;display:flex;align-items:center;gap:8px;padding:6px 8px 6px 14px;background:linear-gradient(180deg,#b794f6,#8b5cf6);color:#fff;font-weight:900;font-size:1.02rem}"+
  ".pb-title{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-shadow:0 2px 0 rgba(0,0,0,.2)}"+
  ".pb-x{flex:0 0 auto;width:34px;height:34px;min-height:0;padding:0;border-radius:50%;border:3px solid "+INK+";background:#fff;color:"+INK+";font-weight:900;font-size:1rem;line-height:1}"+
  ".pb-body{flex:1 1 auto;min-height:0;overflow-y:auto;padding:8px 14px;text-align:center}"+
  ".pb-body.flip{animation:pbFlip .26s ease-out both}"+
  ".pb-pic{font-size:3rem;line-height:1.15;margin:2px 0 6px;animation:pbBob 2.6s ease-in-out infinite;word-break:keep-all}"+
  ".pb-text{margin:0;font-size:1.08rem;font-weight:800;line-height:1.35;color:"+INK+"}"+
  ".pb-bonus{margin:8px 0 0;font-weight:900;color:#b45309}"+
  ".pb-foot{flex:0 0 auto;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 10px 10px}"+
  ".pb-btn{min-width:48px;min-height:48px;padding:0 12px;border:3px solid "+INK+";border-radius:16px;background:#fff;box-shadow:0 4px 0 "+INK+";font-size:1.15rem;font-weight:900;color:"+INK+"}"+
  ".pb-btn.go{background:#ffd54a}.pb-btn:active{transform:translateY(3px);box-shadow:0 1px 0 "+INK+"}"+
  ".pb-dots{display:flex;gap:6px}.pb-dots i{width:10px;height:10px;border-radius:50%;background:#d9d1ee}.pb-dots i.on{background:#8b5cf6}"+
  ".pb-opts{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:10px}"+
  ".pb-opt{min-height:78px;padding:6px 2px;border:3px solid "+INK+";border-radius:16px;background:#fff;box-shadow:0 4px 0 "+INK+";display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;font-weight:900;color:"+INK+"}"+
  ".pb-opt span{font-size:2rem;line-height:1.1}.pb-opt small{font-size:.74rem;font-weight:900;line-height:1.1}"+
  ".pb-opt:active{transform:translateY(3px);box-shadow:0 1px 0 "+INK+"}.pb-opt.ok{background:#bbf7d0}.pb-opt.no{background:#fee2e2;opacity:.6}"+
  "@keyframes pbPop{0%{opacity:0;transform:scale(.6)}100%{opacity:1;transform:scale(1)}}@keyframes pbOut{to{opacity:0;transform:scale(.7)}}"+
  "@keyframes pbFlip{0%{opacity:0;transform:translateX(18px)}100%{opacity:1;transform:none}}@keyframes pbBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}"+
  "body.reduce .pb-book,body.reduce .pb-pic,body.reduce .pb-body{animation:none}@media (prefers-reduced-motion:reduce){.pb-book,.pb-pic,.pb-body{animation:none}}"+
  "@media (max-width:420px){.pb-pic{font-size:2.5rem}.pb-text{font-size:1rem}.pb-opt{min-height:70px}.pb-opt span{font-size:1.7rem}}";
  document.head.appendChild(s);
}
function start(){css();document.addEventListener("click",onClick,true)}
window.GTPetStories={open:openBook,STORIES,close,state:()=>B};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
