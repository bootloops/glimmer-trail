/* Glimmer Trail: Pet Store Workshop. Grown-ups can ask the local AI (Ollama) for new pet store items.
   Every idea is checked for safety and format, shown to the grown-up, and only added when approved.
   Approved items are saved with the rest of the data, shared by every explorer, and usable with the pet. */
(function(){
"use strict";
const A=()=>window.GT_API,G=()=>window.GTPet;
const LIM={food:[3,10],toy:[5,12],wear:[8,20],home:[6,18]};
const CATS=[["food","🍎","Food"],["toy","🎾","Toys"],["wear","🎩","Dress-up"],["home","🏠","Room decor"]];
const BAD=/\b(kill|killer|gun|knife|sword|blood|dead|death|die|dying|beer|wine|vodka|whisky|whiskey|cigar|cigarette|smoke|smoking|drug|drugs|sex|sexy|nude|bomb|weapon|devil|demon|ghost|zombie|skull|poop|hate|stupid|ugly|nike|adidas|disney|pokemon|mario|marvel|lego|barbie|coca|cola|pepsi|mcdonalds|starbucks|nintendo|batman|spiderman)\b/i;
const EMBLOCK=/[💀☠🔪🗡🔫💣🩸👻🧟😈👹👺💩🍺🍷🍸🍹🍻🥃🚬💊🔞⚔🪓🧨🏹🪦⚰\u00A9\u00AE\u2122]/gu;
const EMO=/\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic}|\p{Emoji_Modifier})*/u;
const cleanEmoji=x=>{const m=String(x||"").replace(EMBLOCK,"").match(EMO);return m?m[0]:""};
const cleanName=x=>{const s=String(x||"").replace(/<[^>]*>/g,"").replace(/[^\p{L}\p{N} '\-]/gu,"").replace(/\s+/g," ").trim();return s.length>=2&&s.length<=20&&!BAD.test(s)?s:""};
const cleanTheme=x=>{const s=String(x||"").replace(/[^\p{L}\p{N} ]/gu,"").replace(/\s+/g," ").trim().slice(0,30);return BAD.test(s)?"":s};

function register(){
  const g=G(),a=A();if(!g||!g.ITEMS||!g.BY||!a||!a.S)return;
  const L=a.S().petItems;if(!Array.isArray(L))return;
  L.forEach(i=>{if(i&&i.id&&!g.BY[i.id]){g.ITEMS.push(i);g.BY[i.id]=i}});
}
function wrap(){
  const g=G();if(!g||g.__ai)return;
  ["view","mapPet","P"].forEach(k=>{const f=g[k];if(typeof f==="function")g[k]=function(){register();return f.apply(this,arguments)}});
  g.__ai=1;
}
wrap();

function validate(list,cat){
  const g=G(),out=[],mine=g.ITEMS.filter(i=>i.cat===cat);
  const seenN=new Set(mine.map(i=>i.n.toLowerCase())),seenE=new Set(mine.map(i=>i.e));
  (Array.isArray(list)?list:[]).forEach(x=>{
    if(!x||typeof x!=="object")return;
    let n=cleanName(x.name);const e=cleanEmoji(x.emoji);if(!n||!e)return;
    n=n[0].toUpperCase()+n.slice(1);
    if(seenN.has(n.toLowerCase())||seenE.has(e))return;
    const [lo,hi]=LIM[cat];let p=Math.round(Number(x.price));if(!isFinite(p))p=Math.round((lo+hi)/2);p=Math.max(lo,Math.min(hi,p));
    const it={id:"ai_"+Date.now().toString(36)+out.length+Math.floor(Math.random()*1000),cat,e,n,p,ai:true};
    if(cat==="food"||cat==="toy")it.b=p>=8?3:p>=5?2:1;
    if(cat==="wear")it.slot=/glass|face|eye/i.test(String(x.where||""))?"face":"head";
    if(cat==="home"){const w=String(x.where||"").toLowerCase();it.slot=w==="right"?"right":(w==="top"||/wall/.test(w))?"top":"left"}
    seenN.add(n.toLowerCase());seenE.add(e);out.push(it);
  });
  return out.slice(0,8);
}
async function generate(cat,theme,count){
  const S=A().S(),ai=S.settings.ai||{};
  if(!ai.model)throw new Error("Connect Ollama and pick a model in the Local AI card (Grown-ups, Create) first.");
  const [lo,hi]=LIM[cat],t=cleanTheme(theme);
  const spec={food:"healthy-looking foods or snacks a pet could eat",toy:"toys a pet could play with",wear:"things a pet could wear (hats, glasses, scarves, costume pieces)",home:"decorations for a pet's room"}[cat];
  const extra=cat==="wear"?' Add "where": "hat" or "glasses".':cat==="home"?' Add "where": "left", "right" or "top" (top means on the wall).':"";
  const prompt=`Invent ${count} different ${spec}${t?` with the theme "${t}"`:""}. Rules: kind, safe and fun for children ages 3 to 11; no brands, characters, weapons, scary or adult things. Name: 1 to 3 simple words. Emoji: exactly one emoji that matches the name.${extra} Price is a whole number from ${lo} to ${hi}. Return JSON only: {"items":[{"name":"...","emoji":"...","price":${Math.round((lo+hi)/2)}${cat==="wear"||cat==="home"?',"where":"..."':""}}]}`;
  const base=String(ai.url||"http://localhost:11434").replace(/\/+$/,"");
  const ctl=new AbortController(),to=setTimeout(()=>ctl.abort(),120000);let r;
  try{r=await fetch(base+"/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},signal:ctl.signal,body:JSON.stringify({model:ai.model,stream:false,format:"json",messages:[{role:"user",content:prompt}],options:{temperature:.8}})})}finally{clearTimeout(to)}
  if(!r.ok)throw new Error("HTTP "+r.status);
  const j=await r.json(),J=window.GTAIJson;
  const raw=J?J.parse(j.message.content):JSON.parse(j.message.content);
  const list=J?J.list(raw,["items","ideas","suggestions",cat+"s",cat],["name","emoji"]):raw.items;
  if(!list)throw new Error("The model did not return a list"+(J?" (it sent "+J.seen(raw)+")":"")+". Try again.");
  return validate(list,cat);
}

const st={cat:"food",cands:[],msg:""};
const WHERE={head:"Hat",face:"Glasses",left:"Left corner",right:"Right corner",top:"On the wall"};
function section(){
  const a=A();
  return `<h3>✨ Pet Store Workshop</h3><div class="card" id="ai-sec"><p>Ask the local AI for new pet store items. You review every idea, and only the ones you tick are added. Added items are saved on this device and appear in the Pet Store for every explorer.</p><div class="row ai-cats" id="ai-cats"></div><label for="ai-theme">Theme (optional)</label><input id="ai-theme" type="text" maxlength="30" placeholder="like ocean, bakery, space" autocomplete="off"><div class="row" style="margin-top:10px"><button class="ghost" id="ai-gen">✨ Make ideas</button></div><div id="ai-msg" class="muted" style="margin-top:8px"></div><div id="ai-cands"></div><h4 style="margin:14px 0 6px">Items made with AI</h4><div id="ai-mine"></div></div>`;
}
function draw(){
  const a=A(),S=a.S();
  const cats=document.getElementById("ai-cats");if(!cats)return;
  cats.innerHTML=CATS.map(([k,e,l])=>`<button class="chip ${k===st.cat?"on":""}" data-aicat="${k}">${e} ${l}</button>`).join("");
  cats.querySelectorAll("[data-aicat]").forEach(b=>b.onclick=()=>{st.cat=b.dataset.aicat;st.cands=[];st.msg="";draw()});
  document.getElementById("ai-msg").textContent=st.msg;
  const c=document.getElementById("ai-cands");
  c.innerHTML=st.cands.length?`<div class="ph-shop" style="margin-top:10px">${st.cands.map((i,k)=>`<label class="ph-item"><div class="ph-ie" aria-hidden="true">${i.e}</div><b>${a.esc(i.n)}</b><small class="muted">${i.slot?WHERE[i.slot]+" · ":""}⭐ ${i.p}</small><input type="checkbox" data-k="${k}" checked> Add</label>`).join("")}</div><button class="big" id="ai-add" style="margin-top:10px">Add selected to the store</button>`:"";
  const add=document.getElementById("ai-add");
  if(add)add.onclick=()=>{
    const pick=[...c.querySelectorAll("input[data-k]:checked")].map(x=>st.cands[+x.dataset.k]);
    if(!pick.length){st.msg="Tick at least one item first.";draw();return}
    S.petItems=Array.isArray(S.petItems)?S.petItems:[];
    if(S.petItems.length+pick.length>40){st.msg="The store can hold 40 AI items. Remove some first.";draw();return}
    pick.forEach(i=>S.petItems.push(i));a.save();register();
    if(window.GTLog)window.GTLog.add("ai_items","",{n:pick.length});
    st.msg="Added "+pick.length+" item"+(pick.length===1?"":"s")+" to the Pet Store.";st.cands=[];draw();
  };
  const mine=document.getElementById("ai-mine"),L=Array.isArray(S.petItems)?S.petItems:[];
  mine.innerHTML=L.length?L.map(i=>`<div class="item">${i.e} <b>${a.esc(i.n)}</b> <small class="muted">${(CATS.find(x=>x[0]===i.cat)||[0,0,i.cat])[2]} · ⭐ ${i.p}</small><br><button class="ghost danger" data-aidel="${a.esc(i.id)}" style="margin-top:6px">Remove</button></div>`).join(""):'<p class="muted">None yet.</p>';
  mine.querySelectorAll("[data-aidel]").forEach(b=>b.onclick=()=>{
    const id=b.dataset.aidel;const own=(S.profiles||[]).filter(p=>{try{return S.data[p.id].pet.owned[id]}catch(e){return false}}).length;
    if(own&&!window.confirm(own+(own===1?" explorer already owns":" explorers already own")+" this item. Remove it anyway? They will not get their stars back."))return;
    S.petItems=S.petItems.filter(x=>x.id!==id);a.save();
    const g=G();if(g){const k=g.ITEMS.findIndex(x=>x.id===id);if(k>=0)g.ITEMS.splice(k,1);delete g.BY[id]}
    draw();
  });
}
function bind(){
  const gen=document.getElementById("ai-gen");if(!gen)return;
  gen.onclick=async()=>{
    const msg=document.getElementById("ai-msg");
    gen.disabled=true;msg.textContent="Glim is thinking… this can take a minute.";
    try{
      register();
      const list=await generate(st.cat,document.getElementById("ai-theme").value,6);
      st.cands=list;st.msg=list.length?"Here are some ideas. Untick any you don't want.":"No usable ideas this time (they must be new, safe and have one emoji). Try again or change the theme.";
    }catch(e){st.cands=[];const m=e&&e.name==="AbortError"?"The AI took too long.":(e instanceof TypeError||/fetch|network/i.test(String(e&&e.message)))?"Cannot reach the local AI. Check the Local AI card at the top of this tab.":(e&&e.message)||"";st.msg="Could not make ideas. "+m}
    gen.disabled=false;draw();
  };
  draw();
}
function inject(){
  const v=document.getElementById("view"),a=A();
  const gu=v&&v.querySelector(".gu");if(!gu||!a||!a.S||gu.querySelector("#ai-sec"))return;
  const hs=[...gu.querySelectorAll("h3")];
  const anchor=hs.find(h=>/Activity/.test(h.textContent))||hs.find(h=>/^Kept stories/.test(h.textContent))||hs.find(h=>/^Your data/.test(h.textContent));
  if(!anchor)return;
  anchor.insertAdjacentHTML("beforebegin",section());bind();
}
function start(){const v=document.getElementById("view");if(v){new MutationObserver(inject).observe(v,{childList:true});inject()}}
window.GTAIItems={register,validate};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
