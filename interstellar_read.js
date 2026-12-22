/* Glimmer Trail: Interstellar+ Library, Reading Room and Pet House look. Loaded after interstellar.js. Rule-based, written ahead of time, offline: no AI, no network.
   - Lessons tab (for Interstellar+ explorers): a library of every lesson, grouped by galaxy, with search and filters, plus the Cosmic Challenge, the Lab and the Reading Room.
     The classic skills path is still one tap away ("Classic skills path").
   - Reading Room: seven short stories. Six are true stories of science and the people behind it, one is imagined. Each has a few short pages, words to know,
     read aloud and two questions. The old Story Nook (make your own story) is one tap away.
   - Pet House: a night-station look for Interstellar+ (a deep blue wash with a few stars, dark glass for the speech bubble, dock and menus). Nothing about how the pet works changes. */
(function(){
"use strict";
const C=window.GTCosmos;if(!C||!C.H)return;
const H=C.H,A=()=>window.GT_API,esc=H.esc;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const Q=(q,o,a,why)=>({q,o,a,why});
const STORIES=[
{id:"s1",icon:"📡",title:"The Girl Who Heard the Stars",tag:"True story",mins:4,words:[["pulsar","a fast-spinning dead star that sweeps a beam of radio waves across space like a lighthouse"],["radio telescope","a huge antenna that collects radio waves from space"],["signal","a pattern that carries information"]],pages:[
 "In 1967 Jocelyn Bell was a young graduate student at Cambridge. She had helped build a huge field of wires and posts, a radio telescope, to listen for radio waves from the sky. The telescope produced about thirty metres of paper chart every day, and checking every inch of it was her job.",
 "One day she spotted a tiny squiggle that she called a bit of scruff. It was easy to miss. Most people would have ignored it as interference from a truck or a radio. But she looked again, and the scruff came back, at the same point in the sky, again and again.",
 "She measured it. The pulses came every 1.3 seconds, as steady as a clock. Nothing known could do that. For a short time the team jokingly nicknamed it LGM-1, short for Little Green Men, because a signal that regular might even be a message. Then more signals turned up in other parts of the sky, and the joke faded.",
 "These were pulsars: neutron stars, the collapsed cores of dead stars, spinning many times a second and sweeping beams of radio waves around like a lighthouse. A Nobel Prize for the discovery went to her supervisor in 1974, not to her. Jocelyn Bell Burnell kept working, became a famous astronomer, and in 2018 gave a prize of about £2.3 million to help students who are under-represented in physics. The lesson of the story: notice the odd little thing, and check it again."],
 quiz:[Q("How often did the mysterious signal repeat?",["About every 1.3 seconds","Once a day","Every hour","Randomly"],0,"The pulses were very regular, about 1.3 seconds apart. That regularity was the puzzle."),Q("What did the team find the signals really came from?",["Aliens","A faulty cable","Fast-spinning neutron stars (pulsars)","Passing cars"],2,"They were pulsars, the spinning cores of dead stars that sweep a beam of radio waves across space.")]},
{id:"s2",icon:"📏",title:"Measuring the Earth with a Stick",tag:"True story",mins:4,words:[["circumference","the distance around a circle or a sphere"],["angle","the amount of turn between two lines, measured in degrees"],["stadion","an ancient Greek unit of distance"]],pages:[
 "About 2,200 years ago a Greek scholar named Eratosthenes ran the great library in Alexandria, in Egypt. He read that in the southern city of Syene, at noon on the longest day of summer, the Sun shone straight down a deep well and lit the water at the bottom. The Sun was exactly overhead.",
 "Eratosthenes had a clever thought. On the same day at noon in Alexandria, a vertical stick still cast a shadow. If the Earth were flat, the sticks in both cities would give the same shadow. They did not. So the ground must curve.",
 "He measured the shadow's angle in Alexandria: about 7.2 degrees, which is one fiftieth of a full circle. The two cities were about 5,000 stadia apart. If that distance is one fiftieth of the way round, then the whole way round is 50 times 5,000, or 250,000 stadia.",
 "Nobody is certain exactly how long his stadion was, but his answer was within a few percent to about fifteen percent of the real figure of about 40,000 kilometres. He had weighed the whole planet with a stick, a shadow and some arithmetic. Careful measurement plus good reasoning can reach very far."],
 quiz:[Q("What did the different shadows in the two cities show?",["The ground is curved","The Sun is cold","The sticks were different sizes","Egypt is small"],0,"If the Earth were flat, the shadows would match. Because they differ, the surface must curve."),Q("The angle was one fiftieth of a circle. How does that give the whole distance round?",["Multiply the distance between the cities by 50","Add 50","Divide by 50","Use the shadow's length"],0,"If the gap between the cities is 1/50 of the circle, the circle is 50 times that gap.")]},
{id:"s3",icon:"🎻",title:"Sand That Draws Sound",tag:"True story",mins:4,words:[["vibration","a rapid back-and-forth movement"],["node","a place on a vibrating surface that stays almost still"],["prize","an award for solving a problem"]],pages:[
 "In 1787 a German physicist named Ernst Chladni did something strange. He sprinkled fine sand on a thin metal plate, then drew a violin bow across its edge. The plate sang, and the sand jumped and slid into beautiful lines and star shapes.",
 "Each note made a different pattern. The sand was bounced off the parts of the plate that shook most and collected along the lines that stayed almost still, the nodes. Higher notes made finer, more complicated designs. For the first time, people could see what a sound looked like.",
 "Chladni travelled across Europe showing the patterns. In 1808 he demonstrated them in Paris, and the French emperor Napoleon was so impressed that the next year the Academy of Sciences set a prize for anyone who could explain the patterns with mathematics. For years only one person dared to enter.",
 "She was Sophie Germain, who had taught herself mathematics at home, and she had to work under a man's name in her early years. She entered three times and won the prize in 1816. The patterns are now called Chladni figures, and they are what you see in the Wave Lab."],
 quiz:[Q("Where does the sand collect on a vibrating plate?",["Along the nodes, where it barely moves","Where it shakes most","Only at the edge","At random"],0,"The moving parts throw the sand off, so it ends up along the still lines."),Q("Who finally explained the patterns with mathematics and won the prize?",["Sophie Germain","Napoleon","Jocelyn Bell","Eratosthenes"],0,"Sophie Germain, a self-taught mathematician, won the prize in 1816 after three tries.")]},
{id:"s4",icon:"🛰️",title:"A Message in a Golden Record",tag:"True story",mins:4,words:[["probe","a spacecraft sent to study places far away"],["interstellar","between the stars"],["heliosphere","the huge bubble around the Sun filled with its wind"]],pages:[
 "In 1977 NASA launched two small spacecraft, Voyager 1 and Voyager 2, to fly past the giant planets. They were meant to last about five years. They are still going decades later.",
 "On each one, bolted to the side, is a gold-plated copper disc: a record. A team led by the astronomer Carl Sagan chose what to put on it, as a message for anyone who might one day find it. There are greetings in 55 languages, the sounds of Earth such as thunder, birds and a whale song, music from many cultures, and 116 pictures.",
 "The chance anyone finds it is tiny, because space is almost unbelievably empty. Voyager 1 left the Sun's bubble and entered interstellar space in 2012. Its radio signals, travelling at the speed of light, take more than 22 hours to reach Earth.",
 "Why do it? Scientists said the record is partly for aliens and partly for us: a snapshot of what people on Earth in 1977 thought was worth saying. If you could add one sound or one picture to it today, what would you choose?"],
 quiz:[Q("What is on each Golden Record?",["Greetings in many languages, sounds of Earth, music and pictures","Only maths","Only photos of the Sun","A recipe book"],0,"There are greetings in 55 languages, natural sounds, music from many cultures and 116 images."),Q("About how long does a signal from Voyager 1 take to reach Earth?",["More than 22 hours","2 seconds","1 minute","3 days"],0,"It is so far away that even radio waves, travelling at the speed of light, take more than 22 hours.")]},
{id:"s5",icon:"🌟",title:"Henrietta and the Pulsing Stars",tag:"True story",mins:4,words:[["variable star","a star whose brightness changes in a regular cycle"],["period","the time one full cycle takes"],["luminosity","how much light a star really gives out"]],pages:[
 "Around 1900, a group of women worked at the Harvard College Observatory studying photographs of the night sky. They were paid very little and were called human computers. One of them was Henrietta Swan Leavitt, who was partly deaf and spent her days comparing stars on glass photographic plates.",
 "She studied stars that get brighter and dimmer in a steady rhythm. By comparing many of them in a small cloud of stars, she noticed a rule: the longer a star took to pulse, the brighter it really was. The slow ones were the brightest.",
 "That sounds small, but it was a measuring stick for the universe. If you know how bright a pulsing star really is, and you see how bright it looks, you can work out how far away it is. Dim means far, bright means near, if you know the true brightness.",
 "In the 1920s Edwin Hubble used her rule to measure the distance to the Andromeda nebula and showed it was another galaxy, far outside our own. Leavitt died in 1921 and never knew. The universe suddenly got a great deal bigger, because of one careful person's pattern."],
 quiz:[Q("What rule did Leavitt find?",["Stars that pulse more slowly are really brighter","All stars are the same brightness","Bigger stars are redder","Stars pulse faster when far away"],0,"The longer the period of the pulse, the brighter the star truly is."),Q("Why is that rule useful?",["It lets astronomers work out how far away a pulsing star is","It tells you the colour of the star","It shows the star's age","It predicts the weather"],0,"If you know a star's true brightness and see how bright it looks, you can calculate its distance.")]},
{id:"s6",icon:"🕯️",title:"Faraday and the Candle",tag:"True story",mins:4,words:[["induction","making a voltage with a changing magnetic field"],["apprentice","someone learning a trade by working for an expert"],["lecture","a talk that teaches"]],pages:[
 "Michael Faraday was born in 1791 into a poor family in London. At fourteen he became an apprentice to a bookbinder. He did not just bind books, he read them. A book about electricity changed his life.",
 "A kind customer gave him tickets to lectures by the famous chemist Humphry Davy. Faraday took careful notes, bound them into a book, and sent it to Davy with a request for a job. Davy hired him as an assistant, and Faraday became one of the greatest experimenters ever.",
 "In 1831 he moved a magnet in and out of a coil of wire and watched a needle twitch: the first electricity made by a changing magnetic field. This is induction, and it is how the generators in power stations still work today.",
 "Faraday also loved sharing science. At the Royal Institution he gave Christmas Lectures for young people, a tradition he began in 1825, and his talk about the chemistry of a burning candle became famous. He believed anyone curious enough could learn how the world works."],
 quiz:[Q("What did Faraday discover in 1831?",["A changing magnetic field can make electricity in a wire","Gravity","The atom","Radio waves"],0,"Moving a magnet near a coil makes a voltage. That is electromagnetic induction."),Q("What job did Faraday start with?",["Bookbinder's apprentice","King's doctor","Sailor","Teacher"],0,"He began as an apprentice to a bookbinder and taught himself by reading.")]},
{id:"s7",icon:"🛸",title:"The Signal at the Edge of the Map",tag:"Imagined",mins:5,words:[["frequency","how many times a wave repeats each second"],["noise","random interference that hides a signal"],["decode","to work out what a message means"]],pages:[
 "Navigator Imani Okafor was bored. The survey ship Lantern had spent nine days sweeping the dark edge of the map, and so far the sensors had found dust and silence. Then, at 03:12 ship time, the receiver showed a faint spike. She leaned closer.",
 "It was a tone at exactly 1,420 million hertz. Imani knew that number: it is the frequency of radiation given off by hydrogen, the most common atom in the universe. A natural source could make it. But the tone arrived in pulses, three short, then five, then seven. Natural clouds do not count.",
 "She did not shout. She did what scientists do. She checked the antenna for faults. She checked the clock. She recorded the pulses for an hour and ran them through a filter to remove noise. Three, five, seven again. The captain woke up to a calm report: repeating signal, prime numbers, source unknown, equipment checked.",
 "The sequence kept going: 11, 13, 17, 19. Prime numbers, the kind of thing you would send if you wanted to say we are here and we can count. Imani smiled and wrote the first line of the reply. She would keep it simple. She would begin with the same numbers, and then add one more."],
 quiz:[Q("Why did Imani check the antenna and the clock first?",["To rule out a fault before believing the signal","Because she was bored","To save energy","To wake the captain"],0,"Good scientists first make sure a surprising result is not caused by their own equipment."),Q("Why did the prime numbers suggest the signal was not natural?",["Natural clouds do not usually count in primes","Primes are loud","Primes are rare words","The ship made them"],0,"A natural source seldom makes a neat pattern of increasing primes, which makes it look like a deliberate message.")]}
];
const sd=()=>{const c=H.st();c.stories=c.stories||{};return c.stories};
/* ---------- the Lessons library ---------- */
let FIL={f:"all",q:""};
function library(p){
  p=p||{};
  const D=H.DATA(),all=H.lessons(),c=H.st().done,done=all.filter(l=>c[l.id]).length;
  const f=FIL.f,q=FIL.q.trim().toLowerCase();
  const keep=l=>(f==="all"||(f==="todo"&&!c[l.id])||(f==="done"&&c[l.id])||(f==="deep"&&l.deep))&&(!q||(l.title+" "+(l.sub||"")+" "+l.unit.title).toLowerCase().indexOf(q)>=0);
  const groups=D.units.map(u=>{const ls=u.lessons.filter(l=>keep(Object.assign({},l,{unit:u})));if(!ls.length)return "";
    const k=H.unitDone(u),t=u.lessons.length;
    return `<section class="il-g"><div class="il-gh">${H.planet(u)}<div class="t"><b>${esc(u.title)}</b><small>${k} of ${t} lessons</small></div><span class="is-bar"><i style="width:${Math.round(k/t*100)}%"></i></span></div>${ls.map(l=>`<button type="button" class="is-les ${c[l.id]?"done":""}" data-l="${l.id}"><span class="n">${c[l.id]?"✓":l.deep?"★":"•"}</span><span class="t"><b>${esc(l.title)}</b><small>${esc(l.sub||"")}${c[l.id]?` · quiz ${c[l.id].score}/${c[l.id].of}`:""}</small></span><span aria-hidden="true">›</span></button>`).join("")}</section>`}).join("");
  const chip=(k,l)=>`<button type="button" class="chip ${f===k?"on":""}" data-f="${k}">${l}</button>`;
  const r=H.shell("lessons",`<div class="is-ch"><h2>Lessons</h2><div class="chips"><span>📘 ${done}/${all.length}</span></div></div>
  <div class="il-bar"><input type="search" id="il-q" placeholder="Search lessons" value="${esc(FIL.q)}" aria-label="Search lessons" autocomplete="off"></div>
  <div class="il-chips">${chip("all","All")}${chip("todo","To do")}${chip("done","Done")}${chip("deep","★ Deep dives")}</div>
  ${groups||'<p class="muted" style="padding:16px 4px">No lessons match. Try clearing the search or the filter.</p>'}
  <h3 style="margin:14px 0 6px">Practise and explore</h3>
  <div class="il-prac"><button type="button" class="is-labtile" id="il-ch"><span>🧠</span><b>Cosmic Challenge</b><small>5 mixed questions</small></button><button type="button" class="is-labtile" id="il-lab"><span>🔬</span><b>The Lab</b><small>5 experiments</small></button><button type="button" class="is-labtile" id="il-rr"><span>📖</span><b>Reading Room</b><small>true stories of science</small></button></div>
  <div class="is-nav"><button type="button" class="ghost" id="il-classic">Classic skills path</button></div>`);
  $$("[data-l]",r).forEach(b=>b.onclick=()=>H.go("lesson",{l:b.dataset.l,fresh:1}));
  $$("[data-f]",r).forEach(b=>b.onclick=()=>{FIL.f=b.dataset.f;library()});
  const qi=$("#il-q",r);qi.oninput=()=>{FIL.q=qi.value;const pos=qi.selectionStart;library();const n=$("#il-q");if(n){n.focus();try{n.setSelectionRange(pos,pos)}catch(e){}}};
  $("#il-ch",r).onclick=()=>H.go("challenge",{fresh:1});$("#il-lab",r).onclick=()=>H.go("lab");$("#il-rr",r).onclick=()=>H.go("stories");
  $("#il-classic",r).onclick=()=>A().go("lessons",{classic:1});
}
/* ---------- the Reading Room ---------- */
let RS=null;
function rooms(){
  const d=sd(),n=STORIES.filter(s=>d[s.id]).length;
  const r=H.shell("stories",`<div class="is-ch"><h2>Reading Room</h2><div class="chips"><span>📖 ${n}/${STORIES.length}</span></div></div>
  <p class="is-note" style="margin:2px 2px 8px">Short true stories of science and the people behind it, and one from the future. Finish a story and answer two questions to earn stars.</p>
  <button type="button" class="ir-card ir-studio" id="ir-studio"><span class="ic" aria-hidden="true">✍️</span><span class="t"><b>Story Studio</b><small>Write your own stories${(H.st().myStories||[]).length?" · "+(H.st().myStories||[]).length+" saved":""}</small></span><span aria-hidden="true">›</span></button>
  <div class="ir-list">${STORIES.map(s=>`<button type="button" class="ir-card ${d[s.id]?"done":""}" data-s="${s.id}"><span class="ic" aria-hidden="true">${s.icon}</span><span class="t"><b>${esc(s.title)}</b><small>${esc(s.tag)} · ${s.mins} min read${d[s.id]?` · ${d[s.id].score}/${d[s.id].of} ✓`:""}</small></span><span aria-hidden="true">›</span></button>`).join("")}</div>`);
  $$("[data-s]",r).forEach(b=>b.onclick=()=>H.go("story",{s:b.dataset.s,fresh:1}));
  $("#ir-studio",r).onclick=()=>H.go("studio");
}
function story(p){
  const s=STORIES.find(x=>x.id===((p&&p.s)||(RS&&RS.id)));if(!s)return rooms();
  if(!RS||RS.id!==s.id||(p&&p.fresh))RS={id:s.id,i:0,phase:"read",q:0,score:0,picked:null,ords:{}};
  const n=s.pages.length,tot=n+s.quiz.length;
  const pos=RS.phase==="read"?RS.i:RS.phase==="quiz"?n+RS.q:tot;
  const r=H.shell("stories",`<div class="is-lh"><button type="button" class="ghost is-back" id="is-b" aria-label="Back to the Reading Room">←</button><div class="t"><small>${esc(s.tag)}</small><b>${esc(s.title)}</b></div><span class="ic2" aria-hidden="true">${s.icon}</span></div><div class="is-dots" aria-hidden="true">${Array.from({length:tot},(_,k)=>`<i class="${k<pos?"on":k===pos?"cur":""}"></i>`).join("")}</div><section class="card" id="is-body" style="position:relative"></section>`);
  $("#is-b",r).onclick=()=>H.go("stories");
  const body=$("#is-body",r);
  if(RS.phase==="read"){
    const last=RS.i===n-1,txt=s.pages[RS.i];
    body.innerHTML=`${H.spkBtn()}<div class="is-slide ir-page"><small>Page ${RS.i+1} of ${n}</small><p>${esc(txt)}</p></div>${last?`<div class="is-key"><b>Words to know</b><br>${s.words.map(w=>`<span class="ir-w"><b>${esc(w[0])}</b>: ${esc(w[1])}</span>`).join("<br>")}</div>`:""}<div class="is-nav">${RS.i?'<button type="button" class="ghost" id="is-prev">← Back</button>':""}<button type="button" class="big" id="is-next">${last?"Answer two questions":"Next page"}</button></div>`;
    $("#is-spk",body).onclick=()=>H.speakText(txt+(last?" Words to know. "+s.words.map(w=>w[0]+": "+w[1]).join(". "):""));
    const pv=$("#is-prev",body);if(pv)pv.onclick=()=>{RS.i--;story()};
    $("#is-next",body).onclick=()=>{if(last){RS.phase="quiz";RS.q=0;RS.score=0;RS.picked=null}else RS.i++;story()};
    if(H.autoRead())H.speakText(txt);
  }else if(RS.phase==="quiz"){
    const q=s.quiz[RS.q],ord=RS.ords[RS.q]||(RS.ords[RS.q]=H.shuf(q.o.length));
    body.innerHTML=`${H.spkBtn()}<div class="is-q"><small>Question ${RS.q+1} of ${s.quiz.length}</small><h3>${esc(q.q)}</h3>${H.optsHTML(q,ord,RS.picked)}${RS.picked!=null?`<div class="is-why" role="status"><b>${ord[RS.picked]===q.a?"Yes! ":"Not quite. "}</b>${esc(q.why)}</div><div class="is-nav"><button type="button" class="big" id="is-qn">${RS.q===s.quiz.length-1?"Finish the story":"Next question"}</button></div>`:""}</div>`;
    $("#is-spk",body).onclick=()=>H.speakText(RS.picked!=null?q.why:H.qSpeech(q,ord));
    $$(".is-opt",body).forEach(b=>b.onclick=()=>{RS.picked=+b.dataset.k;if(ord[RS.picked]===q.a)RS.score++;story()});
    const qn=$("#is-qn",body);if(qn)qn.onclick=()=>{RS.picked=null;if(RS.q===s.quiz.length-1){
      const d=sd(),prev=d[s.id],earned=prev?0:1+(RS.score===s.quiz.length?1:0);
      d[s.id]={score:Math.max(prev?prev.score:0,RS.score),of:s.quiz.length,at:Date.now()};RS.phase="done";RS.earned=earned;H.award(earned);try{A().save()}catch(e){}H.log("cosmos_story",s.title,{score:RS.score});story()}else{RS.q++;story()}};
  }else{
    const nx=STORIES.find(x=>!sd()[x.id]&&x.id!==s.id);
    body.innerHTML=`${H.spkBtn()}<div class="is-slide center"><h3>${RS.score===s.quiz.length?"🌟 Story complete":"📖 Story complete"}</h3><p>You answered ${RS.score} of ${s.quiz.length} right.</p>${RS.earned?`<p>⭐ +${RS.earned} stars</p>`:""}</div><div class="is-nav"><button type="button" class="ghost" id="is-again">↻ Read it again</button>${nx?`<button type="button" class="big" id="is-nl">Next: ${esc(nx.title)}</button>`:`<button type="button" class="big" id="is-home">Back to the Reading Room</button>`}</div>`;
    $("#is-spk",body).onclick=()=>H.speakText("Story complete. You answered "+RS.score+" of "+s.quiz.length+" right.");
    $("#is-again",body).onclick=()=>H.go("story",{s:s.id,fresh:1});
    const nl=$("#is-nl",body);if(nl)nl.onclick=()=>H.go("story",{s:nx.id,fresh:1});
    const hm=$("#is-home",body);if(hm)hm.onclick=()=>H.go("stories");
  }
}
window.GTCosmosX={library,stories:rooms,story};
window.GTCosmosRead={STORIES};
/* ---------- looks: Library, Reading Room and Pet House ---------- */
function css(){
  if($("#ir-css"))return;
  const s=document.createElement("style");s.id="ir-css";
  s.textContent=`
.il-bar{margin:2px 0 6px}.il-bar input{width:100%;min-height:46px;padding:0 14px;font-size:1rem}
.il-chips{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0 8px}.il-chips .chip{min-height:40px;padding:4px 14px}
.il-g{margin:10px 0}.il-gh{display:flex;align-items:center;gap:10px;margin:0 0 2px}.il-gh img{width:44px;height:44px;object-fit:contain;filter:drop-shadow(0 0 8px rgba(139,123,255,.6))}
.il-gh .t{flex:1;min-width:0;display:flex;flex-direction:column}.il-gh .t small{opacity:.8}.il-gh .is-bar{width:64px;flex:0 0 64px}
.il-prac{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.il-prac .is-labtile{min-height:104px;padding:10px 4px}.il-prac .is-labtile span{font-size:1.6rem}.il-prac .is-labtile b{font-size:.9rem}.il-prac .is-labtile small{font-size:.72rem}
.ir-list{display:flex;flex-direction:column;gap:8px}
.ir-card{display:flex;align-items:center;gap:12px;width:100%;text-align:left;padding:12px;border-radius:16px;border:1px solid rgba(165,155,255,.3);background:rgba(22,24,58,.62);color:inherit;font:inherit;cursor:pointer;min-height:68px}
.ir-card:hover,.ir-card:focus-visible{border-color:#8b7bff;box-shadow:0 0 18px rgba(139,123,255,.4)}
.ir-card .ic{font-size:1.9rem;width:44px;text-align:center}.ir-card .t{flex:1;min-width:0;display:flex;flex-direction:column}.ir-card .t small{opacity:.8}.ir-card.done{border-color:#46e0d0}.ir-studio{margin-bottom:10px;border-color:#ffd27a}
.ir-page p{font-size:1.04rem;line-height:1.6}.ir-w{display:block;margin:.3em 0;font-size:.95rem}
.ic2{font-size:2rem}
@media (max-width:520px){.ir-page p{font-size:1rem;line-height:1.55}}
/* Pet House: a night-station look for Interstellar+ */
body.tier-i #ph-room{position:relative;box-shadow:0 0 0 1px rgba(165,155,255,.4),0 0 36px rgba(111,92,255,.35) !important}
body.tier-i #ph-room:after{content:"";position:absolute;inset:0;pointer-events:none;z-index:1;border-radius:inherit;background:radial-gradient(1.5px 1.5px at 12% 14%,#fff,transparent),radial-gradient(1px 1px at 30% 26%,#cfe,transparent),radial-gradient(1.5px 1.5px at 58% 10%,#fff,transparent),radial-gradient(1px 1px at 76% 22%,#fff,transparent),radial-gradient(1.2px 1.2px at 90% 12%,#cdf,transparent),radial-gradient(1px 1px at 44% 38%,#fff,transparent),linear-gradient(180deg,rgba(10,12,50,.42),rgba(20,18,70,.18) 55%,rgba(8,10,40,.5))}
body.tier-i #ph-say{background:rgba(14,16,48,.92) !important;color:#eceeff !important;border:1px solid rgba(165,155,255,.4) !important}
body.tier-i .ph-dock,body.tier-i .ph-items{background:transparent !important}
body.tier-i .ph-it,body.tier-i .ph-dock>button{background:rgba(22,24,58,.82) !important;color:#eceeff !important;border:1px solid rgba(165,155,255,.4) !important}
body.tier-i .ph-it small,body.tier-i .ph-dock>button small{color:#cfd4ff !important}
body.tier-i .ph-meters>*,body.tier-i #ph-meters>*{background:rgba(22,24,58,.8) !important;border:1px solid rgba(165,155,255,.35) !important}
body.tier-i .pm-pl{background:rgba(14,16,48,.88) !important;color:#eceeff !important;border:1px solid rgba(165,155,255,.35) !important}
body.tier-i .pm-shop,body.tier-i .pm-area,body.tier-i .pm-arrow{background:rgba(14,16,48,.88) !important;color:#eceeff !important;border:1px solid rgba(165,155,255,.4) !important}
`;
  document.head.appendChild(s);
}
css();
})();
