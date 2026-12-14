/* Glimmer Trail: More Senses and Ideas. More variety for Notice and the Explorers' Wonder.
   - Notice: a new sense (taste), more things to pick for every sense (the quest shows five at random each time), and the senses now come in a different mix and order each time.
     Seedlings notice three of the body senses, Sprouts three plus "what is in your mind", Explorers four plus "what is in your mind".
   - Wonder (Explorers): a short "Need an idea?" list of four questions to start from, picked from 24 at random.
   Only adds to the lists made in data.js (GT.SENSES) and adds GT.WONDER_IDEAS. app.js shows them. Loaded after morecontent.js. */
(function(){
"use strict";
if(typeof GT==="undefined"||GT.__senses)return;GT.__senses=1;
if(Array.isArray(GT.SENSES)){
  const more={"see": ["☁️ the sky", "📚 a book", "💡 a light"], "hear": ["🎵 music", "🐕 a pet", "🚿 water", "⏰ a clock", "🍃 leaves"], "feel": ["🛋️ the couch", "🧣 my clothes", "🌡️ warm or cool air"], "smell": ["🍞 bread", "🍪 cooking", "🌲 trees", "🍋 lemon"], "mind": ["😌 feeling calm", "🎈 something I look forward to", "👋 a friend"]};
  GT.SENSES.forEach(s=>{if(more[s.k]&&Array.isArray(s.opts))more[s.k].forEach(o=>{if(!s.opts.includes(o))s.opts.push(o)})});
  if(!GT.SENSES.some(s=>s.k==="taste"))GT.SENSES.splice(Math.max(0,GT.SENSES.findIndex(s=>s.k==="mind")),0,{"k": "taste", "e": "👅", "say": {"s": "What can you taste in your mouth?", "p": "What taste is in your mouth right now?", "e": "Notice any taste in your mouth right now. Is it sweet, salty, minty, or nothing?"}, "opts": ["🍎 something sweet", "🧂 something salty", "🍋 something sour", "🌿 something minty", "🤔 no taste"]});
}
GT.WONDER_IDEAS=["Why do we dream when we sleep?", "How do airplanes stay up in the sky?", "Why can we not see the wind?", "How does a seed know which way is up?", "Why do we yawn when we are tired?", "How do fish stay warm in cold water?", "Why does the Moon have phases?", "How do birds know where to migrate?", "Why do onions make us cry?", "What makes a rainbow appear in the sky?", "How do magnets pull on some metals?", "Why do we have fingerprints?", "How does a plant drink water?", "What would happen if there were no Moon?", "Why is the ocean salty?", "How do bees find their way home?", "Why do we get goosebumps?", "How do volcanoes form and erupt?", "How is glass made from sand?", "Why do cats purr when they are happy?", "How does the Sun make light?", "What is inside a black hole?", "Why do leaves change color in fall?", "How do our eyes see colors?"];
window.GTSenses={ideas:GT.WONDER_IDEAS.length};
})();
