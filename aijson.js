/* Glimmer Trail: AI JSON helper. Reads what a local model (Ollama) sends back without being fussy about its shape.
   Small local models often wrap the answer in a different key ("why_trails", "trails", "data"), send one item instead of a list, put it inside a code fence,
   or add a sentence before the JSON. The Idea Workshop used to accept only {"items":[...]} and showed "The model did not return a list".
   - GTAIJson.parse(text): reads JSON from the text, even inside ``` fences or after a sentence.
   - GTAIJson.list(raw, hints, itemKeys): finds the list of items. Tries a key from hints, then a single item that has one of itemKeys, then the best list of objects,
     then objects stored under their own names, then one level down inside a wrapper.
   Nothing is sent anywhere and nothing is saved. The safety and format checks in each workshop still run on every item afterwards. Loaded before app.js. */
(function(){
"use strict";
if(window.GTAIJson)return;
const isObj=x=>x&&typeof x==="object"&&!Array.isArray(x);
function parse(text){
  let s=String(text==null?"":text).replace(/^\uFEFF/,"").trim();
  const fence=s.match(/```(?:json|JSON)?\s*([\s\S]*?)```/);
  if(fence)s=fence[1].trim();
  try{return JSON.parse(s)}catch(e){}
  const a=s.search(/[\[{]/);
  if(a>=0){
    const open=s[a],close=open==="{"?"}":"]",b=s.lastIndexOf(close);
    if(b>a){try{return JSON.parse(s.slice(a,b+1))}catch(e){}}
  }
  throw new Error("The model's answer was not valid JSON. Try again, or pick a different model.");
}
const low=k=>String(k).toLowerCase().replace(/[^a-z]/g,"");
function list(raw,hints,itemKeys,depth){
  depth=depth||0;
  if(Array.isArray(raw))return raw;
  if(!isObj(raw)||depth>2)return null;
  const keys=Object.keys(raw);
  for(const h of (hints||[])){const k=keys.find(x=>low(x)===low(h));if(k&&Array.isArray(raw[k]))return raw[k]}
  if((itemKeys||[]).some(k=>k in raw))return [raw];
  const arrs=keys.filter(k=>Array.isArray(raw[k])&&raw[k].length&&raw[k].every(x=>isObj(x)||typeof x==="string"));
  if(arrs.length){
    const objs=arrs.filter(k=>raw[k].every(isObj));
    const pool=objs.length?objs:arrs;
    return raw[pool.sort((x,y)=>raw[y].length-raw[x].length)[0]];
  }
  const objKeys=keys.filter(k=>isObj(raw[k]));
  if(objKeys.length>=2&&objKeys.length===keys.length)return objKeys.map(k=>raw[k]);
  if(objKeys.length===1)return list(raw[objKeys[0]],hints,itemKeys,depth+1);
  return null;
}
function seen(raw){
  if(Array.isArray(raw))return "a list";
  if(isObj(raw)){const k=Object.keys(raw).slice(0,6).join(", ");return k?"an object with: "+k:"an empty object"}
  return typeof raw;
}
window.GTAIJson={parse,list,seen};
})();
