/* Glimmer Trail: Kid Words. Says what each lesson practices in words a child can read, and keeps the grown-up wording for the grown-ups.
   - GT.KID has one short line per quest for each age band (Seedlings, Sprouts, Explorers). It finishes the sentence "You practiced ...".
     Seedling lines are a few short words. Sprout lines are about one short sentence. Explorer lines can be a little longer.
   - The quest results page ("You practiced ...", and the read-aloud of it) and the small line under each lesson on a path ("Practice ...") now use these lines.
     If a quest has no line, the old wording (q.skill in data.js) is used, so nothing goes blank.
   - The Grown-ups page gets a folded "Lesson skills and ideas for home" panel (Progress tab) with the full skill wording and the "try at home" idea for every lesson.
   Adds only GT.KID and one panel. Saves nothing. Loaded right after data.js. */
(function(){
"use strict";
const KID={
 breathe:{s:"slow breaths to feel calm.",p:"slow breathing to calm your body.",e:"slow, steady breathing to calm your body and focus your mind."},
 nameit:{s:"naming a feeling.",p:"naming feelings and finding ways to feel better.",e:"naming feelings and choosing tools that help you handle them."},
 kindheart:{s:"being kind to a friend.",p:"noticing how others feel and being kind.",e:"imagining how someone feels and choosing to help."},
 thankjar:{s:"saying thank you for good things.",p:"noticing good things in your day.",e:"noticing what is going well and saying why you are thankful."},
 tryagain:{s:"trying again when it is hard.",p:"not giving up when a puzzle is hard.",e:"staying curious and trying a new way after a mistake."},
 notice:{s:"using your eyes and ears.",p:"using your senses to see small things.",e:"paying attention on purpose with all your senses."},
 wonder:{s:"asking questions.",p:"asking good questions and making a guess.",e:"writing your own questions and making a prediction."},
 askwhy:{s:"asking why.",p:"asking why, and then asking why again.",e:"following a chain of why questions to go deeper."},
 teach:{s:"showing Glim what to do first and next.",p:"teaching Glim how to do something step by step.",e:"explaining an idea in your own words so anyone can follow it."},
 memory:{s:"remembering the lanterns.",p:"remembering the order of the lanterns.",e:"holding a sequence in your memory and repeating it."},
 focus:{s:"finding the odd one out.",p:"looking closely to find what does not match.",e:"scanning carefully to find the odd one out."},
 sortit:{s:"putting things in groups.",p:"sorting things into groups by a rule.",e:"finding the rule that groups things together."},
 stretch:{s:"stretching your body.",p:"stretching slowly and listening to your body.",e:"gentle stretches that help your body and mind feel good."},
 moves:{s:"moving like animals.",p:"moving like animals to get strong.",e:"animal moves that build strength, balance and a steady pace."},
 beat:{s:"tapping a beat.",p:"listening to a rhythm and tapping it back.",e:"remembering a rhythm and tapping it back in time."}
};
if(typeof GT!=="undefined")GT.KID=KID;
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function panel(){
  const v=$("#view"),gu=v&&v.querySelector(".gu");
  if(!gu||gu.querySelector("[data-kt]")||typeof GT==="undefined"||!GT.REGIONS)return;
  const q=id=>GT.QUESTS.find(x=>x.id===id);
  const body=GT.REGIONS.map(r=>`<h4 style="margin:12px 0 4px">${esc(r.emoji)} ${esc(r.title)}</h4>`+r.quests.map(id=>{
    const x=q(id);if(!x)return"";
    return `<p style="margin:6px 0"><b>${esc(x.emoji)} ${esc(x.title)}</b>: ${esc(x.skill)}<br><small class="muted">Try at home: ${esc(x.home||"")}</small></p>`;
  }).join("")).join("");
  const d=document.createElement("details");d.className="card";d.dataset.kt="1";
  d.innerHTML=`<summary><b>Lesson skills and ideas for home</b></summary><p class="muted" style="margin:8px 0 0">What each lesson builds, in grown-up words. Children see a shorter version written for their age.</p>${body}`;
  const h1=gu.querySelector("h1");
  if(h1)h1.after(d);else gu.prepend(d);
}
function start(){
  const v=$("#view");if(!v)return;
  /* the Grown-ups page already lists every lesson skill and "ask at home" idea under "The skills", so this extra panel is no longer added */
}
window.GTKid={KID,panel};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();
