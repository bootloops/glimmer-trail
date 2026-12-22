/* Glimmer Trail: Glim's voice for Interstellar+ (a register layer). Loaded after interstellar_play.js. Offline, rule-based, no AI.
   For an explorer set to Interstellar+, Glim keeps the same facts and the same help but speaks like a calm, curious crew-mate instead of a cheerleader:
   fewer exclamation marks, no baby-talk or squeals, plainer praise ("Well done" rather than "Yay, great job!"), and at most one emoji.
   It works on what Glim says on screen (speech bubbles, the little message that pops up at the bottom, the guide's bubble and the quest result headings)
   and on what the device says aloud, and it changes the speaking voice a little (slightly lower and steadier). Every other age group is left exactly as it is.
   To change the voice, edit RULES below (each rule is: pattern, replacement), or add one while the app is running: GTGlimVoice.add(/pattern/i,"replacement"). */
(function(){
"use strict";
const C=window.GTCosmos;
const isI=()=>{try{return !!(C&&C.isI&&C.isI())}catch(e){return false}};
const EMO=/(?:[\u{1F300}-\u{1FAFF}\u2600-\u27BF][\uFE0F\u200D]*)+/gu;
const RULES=[
 /* squeals and baby-talk */
 [/^\s*(?:yay|yippee|woohoo|whee|hooray|hurray|yahoo)\b[\s!,.]*/i,"Nice. "],
 [/\b(?:yay|yippee|woohoo|whee|hooray|hurray|yahoo)\b[\s!,.]*/gi,""],
 [/\b(?:oopsie|oopsy|uh-?oh|oops)\b[\s!,.]*(?=not quite)/gi,""],
 [/\b(?:oopsie|oopsy|uh-?oh|oops)\b[\s!,.]*/gi,"Not quite. "],
 [/\bwhoa\b[\s!,.]*/gi,"Interesting. "],
 [/\bwow\b[\s!,.]*/gi,"Notable. "],
 [/\b(?:little|tiny) (explorer|star|adventurer)\b/gi,"$1"],
 [/\b(?:my friend|buddy|pal|sweetie)\b[\s,]*/gi,""],
 [/\bI(?:'| a)?m so proud of you\b/gi,"That was well earned"],
 [/\byou(?:'| a)re a star\b/gi,"strong work"],
 /* praise, in a plainer register */
 [/\bgreat job\b/gi,"Well done"],[/\bgood job\b/gi,"Nicely done"],[/\bnice job\b/gi,"Nicely done"],[/\bawesome\b/gi,"excellent"],
 [/\bamazing\b/gi,"impressive"],[/\bfantastic\b/gi,"excellent"],[/\bwonderful\b/gi,"very good"],[/\bsuper(?= (?:work|job|try|idea))/gi,"strong"],
 [/\byou did it\b/gi,"That did it"],[/\bhigh five\b/gi,"Well played"],
 /* Glim's own labels and headings */
 [/^\s*Glim picks this!?\s*$/i,"Suggested"],
 [/^\s*Lantern lit!?\s*/i,"Quest complete "],
 [/^\s*Hooray!?\s*$/i,"Well done."],
 [/\bHi ([A-Z][\w'-]*)!/g,"Hello, $1."],
 [/\bTry again!/g,"Try again."],
 [/\bLet's go!/g,"Let's go."]
];
let extra=[];
const ONE=/[\u{1F300}-\u{1FAFF}\u2600-\u27BF][\uFE0F\u200D]*/gu;
const keepEmoji=t=>{let n=0;return t.replace(ONE,m=>(++n===1?m:""))};
function rewrite(text){
  let t=String(text==null?"":text);if(!t.trim())return t;
  const short=t.trim().split(/\s+/).length<=3;
  RULES.concat(extra).forEach(r=>{t=t.replace(r[0],r[1])});
  if(!short)t=t.replace(/!{2,}/g,"!").replace(/!(\s|$)/g,".$1");
  t=keepEmoji(t).replace(/\s{2,}/g," ").replace(/\s+([.,])/g,"$1").replace(/\.\s*\./g,".").replace(/^[\s.,]+/,"").trim();
  t=t.replace(/([.!?]\s+)([a-z])/g,(m,a,b)=>a+b.toUpperCase());
  if(t&&/^[a-z]/.test(t))t=t[0].toUpperCase()+t.slice(1);
  return t;
}
const SEL=".bubble,#toast,#ph-say,.ph-say,.glimrow .bubble,[id^='gd-'],[class*='gd-'],[class*='guide'],[id*='guide'],#view .center>h1,#view .center>h2";
const done=new WeakMap();
function fixHost(host){
  /* only the text, never the buttons or inputs inside the bubble */
  const w=document.createTreeWalker(host,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement&&n.parentElement.closest("button,input,textarea,select,label,a")?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
  const nodes=[];while(w.nextNode())nodes.push(w.currentNode);
  nodes.forEach(n=>{const v=n.nodeValue;if(!v||!v.trim())return;if(done.get(n)===v)return;const r=rewrite(v);if(r!==v.trim()){n.nodeValue=(/^\s/.test(v)?" ":"")+r+(/\s$/.test(v)?" ":"")}done.set(n,n.nodeValue)});
}
function fix(node){
  if(!isI()||!node)return;
  const el=node.nodeType===3?node.parentElement:node;if(!el||!el.closest)return;
  const host=el.matches&&el.matches(SEL)?el:el.closest(SEL);
  if(host)fixHost(host);
  else if(el.querySelectorAll)el.querySelectorAll(SEL).forEach(fixHost);
}
function scan(){if(!isI())return;document.querySelectorAll(SEL).forEach(fixHost)}
/* what the device says aloud: same words in the same register, a little lower and steadier */
function hookSpeech(){
  try{
    const ss=window.speechSynthesis;if(!ss||(ss.speak&&ss.speak.__gv))return;
    const orig=ss.speak.bind(ss);
    const f=function(u){try{if(isI()&&u&&typeof u.text==="string"){u.text=rewrite(u.text);u.rate=1;u.pitch=.95}}catch(e){}return orig(u)};
    f.__gv=1;ss.speak=f;
  }catch(e){}
}
function css(){
  if(document.getElementById("gv-css"))return;
  const s=document.createElement("style");s.id="gv-css";
  s.textContent=`body.tier-i svg.glim{filter:hue-rotate(150deg) saturate(1.15) drop-shadow(0 0 8px rgba(80,210,255,.55))}
body.tier-i .bubble{border:1px solid rgba(165,155,255,.45) !important;background:rgba(18,22,64,.85) !important;color:#eceeff !important;border-radius:14px}
body.tier-i .bubble:before,body.tier-i .bubble:after{border-color:transparent rgba(18,22,64,.85) transparent transparent !important}`;
  document.head.appendChild(s);
}
function start(){
  css();hookSpeech();
  new MutationObserver(muts=>{if(!isI())return;for(const m of muts){if(m.type==="characterData")fix(m.target);else m.addedNodes.forEach(n=>fix(n));if(m.type==="childList"&&m.target)fix(m.target)}}).observe(document.body,{childList:true,subtree:true,characterData:true});
  scan();setInterval(()=>{hookSpeech();scan()},1500);
}
window.GTGlimVoice={rewrite,add(re,rep){extra.push([re,rep])},tier:()=>isI()?"i":"",_rules:RULES};
if(document.body)start();else document.addEventListener("DOMContentLoaded",start);
})();
