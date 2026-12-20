/* Glimmer Trail: Story Maker. Used by "Make a story" in Grown-ups (app.js hands the request to window.GTStory.make).
   - The grown-up can pick how many pages (Auto, 4 to 20), the reading level (the explorer's age group, or Seedlings, Sprouts, Explorers)
     and whether the sentences are shorter or longer than usual for that age. Choices are remembered in settings.story.
   - Sentences grow with age: Seedlings 1 short sentence a page, Sprouts 1 or 2, Explorers 2 or 3 with richer words.
   - Small local models do not count well, so the app checks the page count and the length of every page itself. If the story is
     off, it asks the model once more with specific feedback, then keeps the better of the two tries.
   - A story with an unsuitable word is thrown away. A good story still opens as a draft, so a grown-up reviews it before keeping it.
   - Big stories are written a few pages at a time (plan first, then batches), streamed, retried on a 500, and stopped if you leave.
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
/* ---------- writing the story: a little at a time ---------- */
/* One long request for a big story takes minutes on a local model (at about 6 tokens a second, a 20-page story is 4 to 6 minutes of silence),
   and anything on the way can give up before it ends. So now:
   - the story is planned first (title and one idea per page), then written a few pages at a time (small, quick requests);
   - answers are streamed, so a long wait is not a silent wait, and each request is capped in length;
   - a 500 (or a model that stopped) is tried again after a short rest, up to three times, and the real reason from Ollama is shown;
   - a page that is a little too long is trimmed instead of thrown away, and a try that was not usable is retried with a hint about what was wrong;
   - going Back, or starting another story, stops the request that is still running;
   - the screen shows what step it is on and about how long is left, and if something fails it STAYS on screen with the reason and the
     steps so far (the old pop-up message vanished in a couple of seconds), with Try again and Back buttons;
   - if the last pages cannot be written but most of the story is done, the finished pages are kept as a draft. */
let live=null;
function stopLive(){if(live){live.gone=true;try{live.ctl.abort()}catch(e){}live=null}}
const sleep=(ms,sig)=>new Promise((res,rej)=>{
  if(sig&&sig.aborted)return rej(new Error("stopped"));
  const t=setTimeout(res,ms);
  if(sig)sig.addEventListener("abort",()=>{clearTimeout(t);rej(new Error("stopped"))},{once:true});
});
const baseUrl=ctx=>String((ctx.ai&&ctx.ai.url)||"http://localhost:11434").replace(/\/+$/,"");
/* one streamed question to Ollama; returns the whole text. Throws an Error with .status and .reason on trouble */
async function chat(ctx,messages,limit,sig,tick){
  const ic=new AbortController(),onAbort=()=>ic.abort();
  if(sig){if(sig.aborted)throw new Error("stopped");sig.addEventListener("abort",onAbort,{once:true})}
  let idle=null,stalled=false;
  const arm=ms=>{clearTimeout(idle);idle=setTimeout(()=>{stalled=true;ic.abort()},ms)};
  try{
    arm(180000);
    let r;
    try{
      r=await fetch(baseUrl(ctx)+"/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},signal:ic.signal,
        body:JSON.stringify({model:ctx.ai.model,stream:true,format:"json",keep_alive:"15m",messages,options:{temperature:.7,num_predict:limit}})});
    }catch(e){
      if(stalled){const x=new Error("Ollama did not answer in time.");x.reason="timeout";throw x}
      if(sig&&sig.aborted)throw new Error("stopped");
      const x=new Error("Cannot reach Ollama. Is it running?");x.reason="network";throw x;
    }
    if(!r.ok){
      let msg="";try{const t=await r.text();try{msg=JSON.parse(t).error||t}catch(e){msg=t}}catch(e){}
      const x=new Error(String(msg||("HTTP "+r.status)).slice(0,300));x.status=r.status;throw x;
    }
    if(!r.body||!r.body.getReader){const j=await r.json();return String(j&&j.message&&j.message.content||"")}
    const rd=r.body.getReader(),dec=new TextDecoder();
    let buf="",out="",done=false;
    arm(60000);
    for(;;){
      let chunk;
      try{chunk=await rd.read()}catch(e){
        if(stalled){const x=new Error("Ollama stopped answering.");x.reason="timeout";throw x}
        if(sig&&sig.aborted)throw new Error("stopped");
        const x=new Error("The connection to Ollama was lost.");x.reason="network";throw x;
      }
      if(chunk.done)break;
      arm(60000);
      buf+=dec.decode(chunk.value,{stream:true});
      let i;
      while((i=buf.indexOf("\n"))>=0){
        const line=buf.slice(0,i).trim();buf=buf.slice(i+1);
        if(!line)continue;
        let o;try{o=JSON.parse(line)}catch(e){continue}
        if(o.error){const x=new Error(String(o.error).slice(0,300));x.status=500;throw x}
        if(o.message&&typeof o.message.content==="string")out+=o.message.content;
        if(o.done)done=true;
        if(tick)tick(out.length);
      }
    }
    if(buf.trim()){try{const o=JSON.parse(buf.trim());if(o.error){const x=new Error(String(o.error).slice(0,300));x.status=500;throw x}if(o.message&&typeof o.message.content==="string")out+=o.message.content;if(o.done)done=true}catch(e){if(e.status)throw e}}
    if(!done&&!out){const x=new Error("Ollama sent nothing back.");x.reason="incomplete";throw x}
    return out;
  }finally{clearTimeout(idle);if(sig)sig.removeEventListener("abort",onAbort)}
}
/* a clear sentence for a grown-up, and whether trying again could help */
function explain(e){
  const m=String(e&&e.message||""),st=e&&e.status;
  if(/more system memory|out of memory|oom|insufficient memory|not enough memory|cuda error|vram/i.test(m))return {text:"Ollama ran out of memory for this model. Use a smaller model, or ask for fewer pages.",retry:false};
  if(st===404||/not found/i.test(m))return {text:"Ollama could not find the model. Pick a model again in the Local AI card.",retry:false};
  if(st===400)return {text:"Ollama did not accept the request ("+m+").",retry:false};
  if(e&&e.reason==="network")return {text:m,retry:true,net:true};
  if(/terminated|unexpectedly stopped|runner|exit status|eof|connection reset|broken pipe|apply-template|chat prompt/i.test(m))return {text:"The model stopped for a moment (Ollama said: "+m.slice(0,120)+").",retry:true};
  if(e&&(e.reason==="timeout"||e.reason==="incomplete"))return {text:m,retry:true};
  if(st>=500)return {text:"Ollama had a problem (HTTP "+st+(m&&m!=="HTTP "+st?": "+m.slice(0,120):"")+").",retry:true};
  return {text:m||"Something went wrong.",retry:false};
}
/* ask, and on a retryable problem rest a little and ask again (three tries in all) */
async function askRetry(ctx,messages,limit,sig,prog,label,tick,note){
  let last;
  for(let i=0;i<3;i++){
    try{return await chat(ctx,messages,limit,sig,tick)}
    catch(e){
      if(sig&&sig.aborted)throw new Error("stopped");
      if(e&&e.message==="stopped")throw e;
      last=e;const ex=explain(e);e.friendly=ex.text;
      if(note)note(label+": try "+(i+1)+" failed. "+ex.text+(e.status?" [HTTP "+e.status+"]":""));
      if(!ex.retry||i===2)throw e;
      prog(label+": "+ex.text+" Trying again in a moment…");
      await sleep(i===0?2500:6000,sig);
      prog(label+"…");
    }
  }
  throw last;
}
/* pull pages out of what the model sent, even if the JSON was cut short */
function readPages(content,ctx){
  let raw=null;
  try{raw=parse(content)}catch(e){}
  let list=[];
  if(raw){
    if(Array.isArray(raw))raw={pages:raw};
    else if(!Array.isArray(raw.pages)&&window.GTAIJson){const l=window.GTAIJson.list(raw,["pages","story","items"],["text","sentence"]);if(l)raw={pages:l,title:raw.title}}
    list=items(raw,ctx);
  }
  if(!list.length){
    const re=/"(?:text|sentence)"\s*:\s*"((?:[^"\\]|\\.)*)"(?:\s*,\s*"scene"\s*:\s*"((?:[^"\\]|\\.)*)")?/g;let m;
    const pages=[];
    while((m=re.exec(String(content||"")))){
      let t="",s="";try{t=JSON.parse('"'+m[1]+'"')}catch(e){t=m[1]}try{s=m[2]?JSON.parse('"'+m[2]+'"'):""}catch(e){s=m[2]||""}
      pages.push({text:t,scene:s});
    }
    list=items({pages},ctx);
  }
  return {raw,list};
}
const cleanTitle=t=>String(t||"").replace(/<[^>]*>/g,"").replace(/\s+/g," ").trim().slice(0,50);
/* a page that is too long: keep whole sentences from the start until it is about the right size */
function fitPage(t,L){
  const maxW=Math.ceil(L.max*1.4);
  if(wc(t)<=maxW)return t;
  const parts=String(t).match(/[^.!?]+[.!?]*/g)||[];
  let out="";
  for(const s of parts){
    const next=(out+" "+s.trim()).trim();
    if(out&&wc(next)>L.max)break;
    out=next;
  }
  return wc(out)>=1&&wc(out)<=maxW?out:"";
}
const clock=()=>Date.now();
async function make(topic,ctx){
  stopLive();
  const o=opts(),pl=plan(ctx.p.band,o),ages=(typeof GT!=="undefined"&&GT.BANDS&&GT.BANDS[pl.band])?GT.BANDS[pl.band].ages:"6 to 8";
  const me={gone:false,ctl:new AbortController()};live=me;
  const sig=me.ctl.signal,{n,L}=pl;
  const v=ctx.view;
  const steps=[],t0=clock();
  const note=t=>{steps.push(Math.round((clock()-t0)/1000)+"s  "+t);const d=$("#st-log");if(d)d.textContent=steps.join("\n")};
  let eta="";
  const shell=body=>`<div class="qbar"><button class="qbtn" id="pb" aria-label="Back">←</button><h2 style="margin:0;flex:1">${body.h}</h2></div><div class="card center">${body.html}<details style="text-align:left;margin-top:10px"><summary class="muted">Details</summary><pre id="st-log" style="white-space:pre-wrap;font-size:.8rem;max-height:220px;overflow:auto;margin:6px 0 0">${esc2(steps.join("\n"))}</pre></details></div>`;
  const esc2=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;");
  const bind=()=>{const pb=$("#pb",v);if(pb)pb.onclick=()=>{if(live===me)stopLive();else me.gone=true;ctx.go("nook")}};
  v.innerHTML=shell({h:"Making a story…",html:`<div style="font-size:4rem">✨</div><p class="muted" id="st-prog" aria-live="polite">Glim is planning a ${n}-page story. This can take a few minutes on a small computer.</p>`});bind();
  const prog=t=>{if(!me.gone){const e=$("#st-prog");if(e)e.textContent=t+(eta?" "+eta:"")}};
  const maxWords=Math.ceil(L.max*1.4),perPage=Math.ceil(maxWords*1.7)+45;
  const batch=n>12?5:6;
  let title="",beats=[],pages=[],problem=null,secs=0,done=0;
  try{
    /* 1. plan: a title and one short idea per page */
    try{
      prog(`Glim is planning a ${n}-page story…`);
      const pp=`Plan a gentle, original children's story for a child aged ${ages}. Topic: ${topic}.
The story has ${n} pages with a beginning, a small problem, and a calm, warm ending. Kind, safe and hopeful. No violence, romance, brands or adult themes.
Return JSON only: {"title":"short title","beats":["what happens on page 1","what happens on page 2"]} with exactly ${n} short beats (each under 10 words).`;
      const ts=clock();
      const txt=await askRetry(ctx,[{role:"user",content:pp}],n*34+160,sig,prog,"Planning the story",null,note);
      note(`Plan done in ${Math.round((clock()-ts)/1000)}s, about ${Math.round(txt.length/3.5)} tokens`);
      let raw=null;try{raw=parse(txt)}catch(e){}
      if(raw){
        title=cleanTitle(raw.title);
        const b=Array.isArray(raw.beats)?raw.beats:(Array.isArray(raw.outline)?raw.outline:[]);
        beats=b.map(x=>typeof x==="string"?x:(x&&(x.text||x.beat||""))).map(x=>String(x||"").replace(/<[^>]*>/g,"").trim()).filter(Boolean);
        if(beats.length<Math.ceil(n*.7)||beats.some(x=>BAD.test(x)))beats=[];
        else if(beats.length>n)beats=beats.slice(0,n);
      }
      if(!beats.length)note("The plan was not usable, so the pages will be written without it.");
    }catch(e){
      if(me.gone||sig.aborted)return;
      const ex=explain(e);if(!ex.retry)throw e;   /* no plan is fine: we write straight through */
      note("Planning failed, writing without a plan.");
    }
    if(me.gone)return;
    /* 2. write a few pages at a time */
    let fails=0,calls=0,hint="";
    while(pages.length<n&&calls<Math.ceil(n/batch)+8){
      calls++;
      const a=pages.length+1,k=Math.min(batch,n-pages.length),b=a+k-1,last=b===n;
      const label=`Writing pages ${a} to ${b} of ${n}`;
      prog(label+"…");
      const ideas=beats.length?beats.slice(a-1,b).map((x,i)=>`Page ${a+i}: ${x}`).join("\n"):"";
      const before=pages.slice(-3).map((t,i,arr)=>`Page ${pages.length-arr.length+i+1}: ${t.t}`).join("\n");
      const pr=`Write pages ${a} to ${b} of a ${n}-page gentle, original children's story for a child aged ${ages}.${title?` Title: "${title}".`:""} Topic: ${topic}.
Every page is ${L.ask}. ${L.tone}${hint?" "+hint:""}
${ideas?`The plan for these pages:\n${ideas}\n`:"Continue the story in a natural way.\n"}${before?`The story so far (last pages):\n${before}\n`:"This is the beginning of the story.\n"}Give each page a "scene" of 1 to 3 emoji that picture what happens on that page (animals, nature, objects, feelings only).
Kind, safe and hopeful. No violence, romance, brands or adult themes. ${last?`Page ${n} is the last page: end with a calm, warm ending.`:"Do not end the story yet."}
Return JSON only: {"pages":[{"text":"page text","scene":"🌙"}]} with exactly ${k} items in "pages".`;
      let txt;const ts=clock();
      try{txt=await askRetry(ctx,[{role:"user",content:pr}],k*perPage+80,sig,prog,label,null,note)}
      catch(e){
        if(me.gone||sig.aborted)return;
        problem=e;break;
      }
      if(me.gone)return;
      const took=(clock()-ts)/1000,got=readPages(txt,ctx);
      if(!title&&got.raw)title=cleanTitle(got.raw.title);
      let tooLong=0,bad=0,empty=0;
      const good=[];
      for(const x of got.list){
        if(BAD.test(x.t)){bad++;continue}
        const t=fitPage(x.t,L);
        if(!t||t.length>=500){tooLong++;continue}
        if(t!==x.t)note(`Page ${a+good.length}: trimmed from ${wc(x.t)} to ${wc(t)} words`);
        good.push({t,a:x.a});
        if(good.length===k)break;
      }
      if(!got.list.length)empty=1;
      note(`Pages ${a}-${b}: asked ${k}, got ${got.list.length}, used ${good.length} (${Math.round(took)}s, about ${Math.round(txt.length/3.5/Math.max(1,took))} tokens/s)${empty?". Answer began: "+String(txt).replace(/\s+/g," ").slice(0,90):""}`);
      if(!good.length){
        fails++;
        if(fails>=3){problem=new Error("The model did not write usable pages "+a+" to "+b+(empty?" (its answer was not a list of pages)":bad?" (unsuitable words)":" (pages too long)")+".");break}
        hint=empty?`Reply with valid JSON only, exactly like the example, with ${k} pages.`:bad?"Use only gentle, kind words.":`Keep every page short: ${L.ask}.`;
        prog(label+": that try was not usable. Trying again…");
        continue;
      }
      fails=0;hint="";
      good.forEach(x=>pages.push(x));
      secs+=took;done+=good.length;
      const left=n-pages.length;
      eta=left>0&&done>0?`About ${Math.max(1,Math.round(left*secs/done/60))} min left.`:"";
    }
    if(me.gone)return;
    /* 3. keep what we have, if it is most of the story */
    if(BAD.test(title))title="";
    if(!title)title="A New Story";
    if(problem&&pages.length<Math.max(3,Math.ceil(n*.6)))throw problem;
    const used=finish(pages,pl);
    const texts=used.map(x=>x.t),art=used.map(x=>x.a||(ctx.words?ctx.words(x.t):""));
    const book={id:"ai"+Date.now(),band:pl.band,emoji:"✨",title,pages:texts,art};
    book.draft=true;
    if(live===me)live=null;
    ctx.open(book);
    if(texts.length!==n)ctx.toast(problem?`Made ${texts.length} of ${n} pages. ${problem.friendly||problem.message}`:`Made ${texts.length} pages (you asked for ${n}).`);
  }catch(e){
    if(me.gone||(e&&e.message==="stopped"))return;
    if(live===me)live=null;
    const ex=explain(e),why=e.friendly||ex.text||e.message;
    note("Stopped: "+why);
    v.innerHTML=shell({h:"The story stopped",html:`<div style="font-size:3.4rem">😕</div><p><b>${esc2(why)}</b></p><p class="muted">${pages.length?`${pages.length} of ${n} pages were written before it stopped.`:"No pages were written."}</p><button type="button" class="big" id="st-retry">Try again</button><button type="button" class="ghost" id="st-back" style="margin-top:8px">Back to Story Nook</button>`});
    bind();
    const rb=$("#st-retry",v),bb=$("#st-back",v);
    if(rb)rb.onclick=()=>make(topic,ctx);
    if(bb)bb.onclick=()=>ctx.go("nook");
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
window.GTStory={make,plan,check,feedback,finish,buildPrompt,LEVELS,opts,explain,readPages,fitPage,stop:stopLive};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
