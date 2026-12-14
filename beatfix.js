/* Glimmer Trail: Beat Feedback styles. The look of the new Tap the Beat feedback (app.js, RUN.beat):
   - a green dot lights for every tap that matches the beat, in the same place where the red demo dots showed what to do (an orange dot when a tap was off), so you know to keep going; when the whole rhythm is right, the green dots do a happy pop.
   - the Next button after a matched rhythm moves on by itself, with a thin line along the bottom that shows the time left. "Stay" holds it. It follows the "Move on by itself" setting in Settings (lessons and tracing).
   Only adds styles. Loaded after app.js. */
(function(){
"use strict";
if(document.getElementById("bt-css"))return;
const s=document.createElement("style");s.id="bt-css";
s.textContent=
"#view .beatdots i{transition:background .15s ease,transform .15s ease,box-shadow .15s ease}"+
"#view .beatdots i.ok{background:#22c55e;border-color:#16a34a;box-shadow:0 0 0 4px rgba(34,197,94,.3);transform:scale(1.2)}"+
"#view .beatdots i.miss{background:#fdba74;border-color:#f97316;box-shadow:0 0 0 4px rgba(249,115,22,.28);transform:scale(1.05)}"+
"#view .beatdots.win i.ok{animation:btPop .55s ease both}"+
"@keyframes btPop{0%{transform:scale(1.2)}40%{transform:scale(1.55)}100%{transform:scale(1.2)}}"+
"#view .big.bt-auto{position:relative;overflow:hidden}"+
"#view .big.bt-auto::after{content:\"\";position:absolute;left:0;right:0;bottom:0;height:6px;background:rgba(255,255,255,.9);transform-origin:left center;transform:scaleX(0);animation:btFill var(--auto,2800ms) linear forwards}"+
"@keyframes btFill{from{transform:scaleX(0)}to{transform:scaleX(1)}}"+
"body.reduce #view .beatdots.win i.ok{animation:none}";
document.head.appendChild(s);
})();
