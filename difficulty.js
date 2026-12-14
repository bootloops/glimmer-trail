/* Glimmer Trail: Difficulty. One shared place that says how much harder or easier a game is for each age group, so every game scales the same way.
   WHY: the games used to ignore the age group (Mirror Match dealt 3 cards and 8 rounds to a 3 year old and an 11 year old). A child's own level (1 to 5, which goes up and down as they play) is still the main dial.
   This adds a second dial, the age group, as plain multipliers on the numbers a game already picks for that level:
   - qty: how many things there are (cards, answer choices, how often a rule switches). Seedlings fewer, Explorers more.
   - range: how big the numbers or sets get (counting up to, sums up to). Seedlings smaller, Explorers bigger.
   - rounds: how many rounds a game has. Seedlings fewer, Explorers more.
   - time: how long a window is (reaction windows, pauses). Seedlings longer, Explorers shorter. No game is allowed to use this to rush a child. Use it for how long things stay on screen.
   HOW A GAME USES IT:   const x = GTDifficulty.n("qty", band, baseForThisLevel, {id:"mirror", min:3, max:8});
   - baseForThisLevel is the number the game already uses for the child's level. The result is that number times the multiplier for the age group, rounded, then kept between min and max.
   - {inverse:true} divides instead (for a number where smaller is harder, like how many rounds pass before a rule switches). {floor:true} or {ceil:true} change the rounding.
   - A game should keep working if this file is missing: GTDifficulty may be undefined, so wrap it (games2.js does: const DF=(k,b,base,o)=>window.GTDifficulty?GTDifficulty.n(k,b,base,o):base).
   TUNING: PROFILES (every game) and GAMES (one game, one age group). Live in the console, for example GTDifficulty.PROFILES.e.qty=1.6 or GTDifficulty.GAMES.mirror={e:{qty:1.8}}, then replay. Edit the numbers below to keep a change (also in DEV_GUIDE.md).
   BIAS: settings.diffBias (-1 easier, 0 normal, 1 harder) is read here and nudges every multiplier by 0.8 or 1.25. There is no Grown-ups control for it yet, so it stays 0.
   Nothing here is saved or sent anywhere. Loaded before games.js. */
(function(){
"use strict";
const PROFILES={
  s:{qty:.8,range:.7,rounds:.75,time:1.3},
  p:{qty:1,range:1,rounds:1,time:1},
  e:{qty:1.4,range:1.5,rounds:1.25,time:.8}
};
const GAMES={};
const BIAS={"-1":.8,"0":1,"1":1.25};
const KINDS=["qty","range","rounds","time"];
const band=b=>PROFILES[b]?b:"p";
function bias(){try{const v=window.GT_API.S().settings.diffBias;return v===-1||v===1?v:0}catch(e){return 0}}
function mult(kind,b,id){
  if(!KINDS.includes(kind))return 1;
  const k=band(b),g=id&&GAMES[id]&&GAMES[id][k],base=g&&typeof g[kind]==="number"?g[kind]:PROFILES[k][kind];
  const m=Number(base);if(!isFinite(m)||m<=0)return 1;
  const nudge=BIAS[String(bias())]||1;
  return kind==="time"?m/nudge:m*nudge;
}
function n(kind,b,base,o){
  o=o||{};const x=Number(base);if(!isFinite(x))return base;
  let m=mult(kind,b,o.id);if(o.inverse)m=1/m;
  let v=x*m;
  v=o.floor?Math.floor(v):o.ceil?Math.ceil(v):Math.round(v);
  if(typeof o.min==="number")v=Math.max(o.min,v);
  if(typeof o.max==="number")v=Math.min(o.max,v);
  return v;
}
function table(id){const r={};Object.keys(PROFILES).forEach(b=>{r[b]={};KINDS.forEach(k=>{r[b][k]=+mult(k,b,id).toFixed(3)})});return r}
window.GTDifficulty={PROFILES,GAMES,n,mult,bias,table,KINDS};
})();
