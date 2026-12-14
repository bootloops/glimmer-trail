/* Glimmer Trail: Story Maker. Used by "Make a story" in Grown-ups (app.js hands the request to window.GTStory.make).
   - The grown-up can pick how many pages (Auto, 4 to 20), the reading level (the explorer's age group, or Seedlings, Sprouts, Explorers)
     and whether the sentences are shorter or longer than usual for that age. Choices are remembered in settings.story.
   - Sentences grow with age: Seedlings 1 short sentence a page, Sprouts 1 or 2, Explorers 2 or 3 with richer words.
   - Small local models do not count well, so the app checks the page count and the length of every page itself. If the story is
     off, it asks the model once more with specific feedback, then keeps the better of the two tries.
   - A story with an unsuitable word is thrown away. A good story still opens as a draft, so a grown-up reviews it before keeping it.
   Loaded after cube.js. */
(function(){
"use strict";
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const A=()=>window.GT_API;
/* words per page the prompt asks for, and the looser limits a page must stay inside */
const LEVELS={
  s:{ask:"ONE short sentence of 4 to 7 words",min:2,max:12,pages:6,tone:"Use very simple, everyday words."},
  p:{ask:"1 or 2 simple sentences, about 8 to 14 words in all",min:5,max:24,pages:8,tone:"Use simple words and a little description."},
  e:{ask:"2 or 3 sentences, about 14 to 24 words in all",min:9,max:42,pages:10,tone:"Use richer words, feelings and a little description."}
};
const ORDER=["s","p","e"];
const PAGES=[4,6,8,10,12,16,20];
const BAD=/\b(kill|killed|killer|death|die|died|dying|dead|blood|bloody|gun|guns|weapon|sex|sexy|drug|drugs|alcohol|beer|wine|vodka|hate|stupid|dumb|suicide|knife|punch|ghost|zombie|devil|demon|nude|bomb|murder|murdered|stab|stabbed|cigarette|cigar|smoking|skull|poop|damn|crap|idiot|disney|pokemon|marvel|barbie|nintendo|batman|spiderman|pepsi|mcdonalds|starbucks)\b/i;
const wc=t=>String(t||"").trim().split(/\s+/).filter(Boolean).length;
const defaults=()=>({pages:"auto",level:"auto",len:"auto"});
function opts(){
  let s={};try{s=(A().S().settings.story)||{}}catch(e){}
  const o=Object.assign(defaults(),s);
  if(o.pages!=="auto"&&!PAGES.includes(+o.pages))o.pages="auto";
  if(!["auto","s","p","e"].includes(o.level))o.level="auto";
  if(!["auto","shorter","longer"].includes(o.len))o.len="auto";
  return o;
}
/* work out exactly what to ask for */
function plan(profBand,o){
  const band=o.level==="auto"?(LEVELS[profBand]?profBand:"p"):o.level;
  let i=ORDER.indexOf(band);
  if(o.len==="shorter")i=Math.max(0,i-1);
  if(o.len==="longer")i=Math.min(ORDER.length-1,i+1);
  const L=LEVELS[ORDER[i]];
  const n=o.pages==="auto"?LEVELS[band].pages:+o.pages;
  return {band,n,L,key:ORDER[i]};
}
function buildPrompt(topic,ages,pl){
  const {n,L}=pl;
  return `Write a gentle, original children's story for a child aged ${ages}. Topic: ${topic}.
The story has EXACTLY ${n} pages. Every page is ${L.ask}. ${L.tone}
Give each page a "scene" of 1 to 3 emoji that picture what happens on that page (animals, nature, objects, feelings only).
Keep it kind, safe and hopeful, with a beginning, a small problem, and a calm, warm ending on the last page. No violence, romance, brands or adult themes.
Return JSON only, in this shape, with ${n} items in "pages": {"title":"short title","pages":[{"text":"First page text.","scene":"🌙"},{"text":"Second page text.","scene":"⭐"}]}`;
}
function parse(content){
  let raw;
  try{raw=JSON.parse(content)}catch(e){
    const m=String(content||"").match(/\{[\s\S]*\}/);
    if(!m)throw new Error("The model did not return a story.");
    raw=JSON.parse(m[0]);
  }
  return raw;
}
function items(raw,ctx){
  return (Array.isArray(raw&&raw.pages)?raw.pages:[]).map(x=>(x&&typeof x==="object")
    ?{t:String(x.text||x.sentence||"").replace(/<[^>]*>/g,"").replace(/\s+/g," ").trim(),a:ctx.clean?ctx.clean(x.scene):""}
    :{t:String(x).replace(/<[^>]*>/g,"").replace(/\s+/g," ").trim(),a:""}).filter(x=>x.t);
}
/* what is wrong with this try? */
function check(list,pl){
  const {n,L}=pl,long=[],short=[];
  list.forEach((x,i)=>{const w=wc(x.t);if(w>L.max)long.push(i+1);else if(w<L.min)short.push(i+1)});
  const bad=list.some(x=>BAD.test(x.t));
  const off=Math.abs(list.length-n);
  return {count:list.length,long,short,bad,ok:!bad&&!long.length&&!short.length&&list.length===n,score:off+(long.length+short.length)*.5};
}
function feedback(c,pl){
  const {n,L}=pl,p=[];
  if(c.count!==n)p.push(`You wrote ${c.count} pages but I need exactly ${n}. ${c.count<n?"Add pages by telling the story in smaller steps":"Combine or remove pages"}, keeping the same story and the same calm ending.`);
  if(c.long.length)p.push(`Pages ${c.long.slice(0,8).join(", ")} are too long. Each page must be ${L.ask}.`);
  if(c.short.length)p.push(`Pages ${c.short.slice(0,8).join(", ")} are too short. Each page must be ${L.ask}.`);
  if(c.bad)p.push("Some words in your story are not suitable for young children. Rewrite it using only gentle, kind words.");
  return p.join(" ")+` Return the full corrected story as JSON only, with exactly ${n} items in "pages".`;
}
/* the final list: right size, ending kept */
function finish(list,pl){
  const {n,L}=pl;
  let out=list.filter(x=>wc(x.t)>=1&&wc(x.t)<=Math.ceil(L.max*1.4)&&x.t.length<500);
  if(out.some(x=>BAD.test(x.t)))throw new Error("The story had words that are not suitable. Please try again.");
  if(out.length>n)out=out.slice(0,n-1).concat(out[out.length-1]);
  if(out.length<Math.max(3,Math.ceil(n*.6)))throw new Error(`Only ${out.length} usable pages came back. Try again, or ask for fewer pages.`);
  return out;
}
async function make(topic,ctx){
  const o=opts(),pl=plan(ctx.p.band,o),ages=(typeof GT!=="undefined"&&GT.BANDS&&GT.BANDS[pl.band])?GT.BANDS[pl.band].ages:"6 to 8";
  let gone=false;
  const v=ctx.view;
  v.innerHTML=`<div class="qbar"><button class="qbtn" id="pb" aria-label="Back">←</button><h2 style="margin:0;flex:1">Making a story…</h2></div><div class="card center"><div style="font-size:4rem">✨</div><p class="muted" id="st-prog">Glim is writing a ${pl.n}-page story. This can take a minute.</p></div>`;
  const pb=$("#pb",v);if(pb)pb.onclick=()=>{gone=true;ctx.go("nook")};
  const prog=t=>{const e=$("#st-prog");if(e)e.textContent=t};
  const ask=async messages=>{
    const j=await ctx.fetch("/api/chat",{model:ctx.ai.model,stream:false,format:"json",messages,options:{temperature:.7}});
    const content=j.message.content,raw=parse(content);
    return {content,raw,list:items(raw,ctx)};
  };
  try{
    const prompt=buildPrompt(topic,ages,pl),msgs=[{role:"user",content:prompt}];
    const a=await ask(msgs),ca=check(a.list,pl);
    let best=a,cb=ca;
    if(!ca.ok&&(ca.bad||ca.count<pl.n||ca.long.length||ca.short.length)){
      prog(ca.bad?"Checking the words in the story. One more try…":`Checking the story: ${ca.count} pages, asking for ${pl.n}. One more try…`);
      try{
        const b=await ask(msgs.concat([{role:"assistant",content:a.content},{role:"user",content:feedback(ca,pl)}]));
        const cc=check(b.list,pl);
        if(cc.score<ca.score||ca.bad){best=b;cb=cc}
      }catch(e){}
    }
    if(gone)return;
    let title=(best.raw&&typeof best.raw.title==="string"?best.raw.title:"").replace(/<[^>]*>/g,"").replace(/\s+/g," ").trim().slice(0,50);
    if(!title||BAD.test(title))title="A New Story";
    const used=finish(best.list,pl);
    const pages=used.map(x=>x.t),art=used.map(x=>x.a||(ctx.words?ctx.words(x.t):""));
    const book={id:"ai"+Date.now(),band:pl.band,emoji:"✨",title,pages,art};
    book.draft=true;ctx.open(book);
    if(pages.length!==pl.n)ctx.toast(`Made ${pages.length} pages (you asked for ${pl.n}).`);
  }catch(e){
    if(gone)return;
    ctx.toast("Could not make the story. "+e.message);ctx.go("nook");
  }
}

/* ---------- the choices on the Make a Story card ---------- */
function chips(name,list,cur){return `<div class="chips st-row" role="group" aria-label="${name}">${list.map(([v,l])=>`<button type="button" class="chip ${String(v)===String(cur)?"on":""}" data-k="${name}" data-v="${v}">${l}</button>`).join("")}</div>`}
function decorate(){
  const v=$("#view"),topic=v&&$("#mktopic");
  if(!topic||$("#st-opts"))return;
  const o=opts(),pl=plan(((A()&&A().band)?A().band():"p"),o);
  const html=`<div id="st-opts" class="st-opts"><label>Pages</label>${chips("pages",[["auto","Auto"],...PAGES.map(n=>[n,String(n)])],o.pages)}
    <label>Reading level</label>${chips("level",[["auto","Explorer's age"],["s","Seedlings"],["p","Sprouts"],["e","Explorers"]],o.level)}
    <label>Sentences</label>${chips("len",[["auto","Normal for the age"],["shorter","Shorter"],["longer","Longer"]],o.len)}
    <p class="muted st-sum" id="st-sum"></p></div>`;
  topic.insertAdjacentHTML("afterend",html);
  const sum=()=>{const q=opts(),p=plan(((A()&&A().band)?A().band():"p"),q);const e=$("#st-sum");if(e)e.textContent=`Plan: ${p.n} pages, ${p.L.ask}.`};
  $$("#st-opts .chip").forEach(b=>b.onclick=()=>{
    const k=b.dataset.k,val=b.dataset.v;
    try{const S=A().S();S.settings.story=Object.assign(defaults(),S.settings.story||{});S.settings.story[k]=(k==="pages"&&val!=="auto")?+val:val;A().save()}catch(e){}
    $$(`#st-opts .chip[data-k="${k}"]`).forEach(x=>x.classList.toggle("on",x===b));
    sum();
  });
  sum();
}
function start(){const v=$("#view");if(!v)return;new MutationObserver(decorate).observe(v,{childList:true});decorate()}
window.GTStory={make,plan,check,feedback,finish,buildPrompt,LEVELS,opts};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
