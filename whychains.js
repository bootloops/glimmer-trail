/* Glimmer Trail: Why Trails. More things to ask "why" about, and each answer reads on its own.
   - Ask Why used to have only three trails (the sky, plants, sleep), and a child saw the same ones again and again. There are now 13, each with three steps and two questions at every step.
   - Questions at each step are written to follow naturally from either answer before it, and every answer makes sense by itself, so a trail never asks about something that was not explained.
   - Each trail has "bands" (which of Seedlings s, Sprouts p and Explorers e it suits). Seedlings (who do two steps) get short, simple answers about rain, day and night, seeds, sleep, washing hands, brushing teeth, bees and their heart.
     Sprouts and Explorers also get the sky, plants, magnets, the Moon and ice. The Ask Why quest picks three suitable trails at random each time.
   - This file replaces the list GT.CHAINS made in data.js with the improved three and ten new ones, in the same shape, so grown-up-approved AI trails (which only add to the list) still work. Loaded right after data.js. */
(function(){
"use strict";
if(typeof GT==="undefined")return;
const CHAINS=[
 {id:"sky",e:"🌤️",title:"The sky is blue",bands:"pe",start:"The sky is blue.",steps:[
  {opts:[{q:"Why is the sky blue?",a:"Sunlight looks white, but it is really all the colors mixed together. The air bounces blue light around the sky more than the other colors, so the sky looks blue."},{q:"Where does the light come from?",a:"From the Sun! Sunlight takes about eight minutes to travel through space and reach us."}]},
  {opts:[{q:"Is the sky blue at night?",a:"No. At night our side of Earth faces away from the Sun, so there is no sunlight to bounce around and the sky looks dark."},{q:"Why is the sky blue and not purple?",a:"Violet light does bounce even more, but the Sun gives out less of it and our eyes see it poorly. So blue wins."}]},
  {opts:[{q:"Why is the sunset orange?",a:"At sunset, sunlight takes a longer path through the air. Most of the blue bounces away before it reaches you, so orange and red are left."},{q:"Do other planets have blue skies?",a:"Not always! Mars has a dusty daytime sky that looks butterscotch. Its sunsets can look blue."}]}
 ]},
 {id:"rain",e:"🌧️",title:"Rain",bands:"spe",start:"It is raining.",steps:[
  {opts:[{q:"Where does rain come from?",a:"Rain falls from clouds. Clouds are made of tiny drops of water."},{q:"How does water get up into the sky?",a:"The Sun warms puddles, rivers and the sea. Some water floats up into the air as a gas you cannot see."}]},
  {opts:[{q:"How do the drops get big enough to fall?",a:"Tiny drops bump into each other and join up. When they get heavy, they fall as rain."},{q:"Where does the rain go?",a:"It soaks into the ground, fills up rivers, and runs back to the sea."}]},
  {opts:[{q:"Does the water ever run out?",a:"No! The water goes around and around. We call it the water cycle."},{q:"Why is rain good for plants?",a:"Plants drink water through their roots. They need it to grow."}]}
 ]},
 {id:"daynight",e:"🌙",title:"Day and night",bands:"spe",start:"It gets dark at night.",steps:[
  {opts:[{q:"Why does it get dark at night?",a:"The Earth spins slowly. When our side turns away from the Sun, it is night."},{q:"Where does the Sun go at night?",a:"The Sun stays where it is. Our side of the Earth turns away from it."}]},
  {opts:[{q:"How long does one spin take?",a:"One spin takes a whole day and night, which is 24 hours."},{q:"Why can we see the Moon at night?",a:"The Moon does not make its own light. It bounces sunlight, and we see it best when the sky is dark."}]},
  {opts:[{q:"Why do we sleep at night?",a:"When it is dark, our bodies feel sleepy. Sleep gives us time to rest."},{q:"Is it night everywhere at once?",a:"No. When it is night here, the Sun is shining on people on the other side of the Earth."}]}
 ]},
 {id:"seed",e:"🌱",title:"Seeds grow",bands:"sp",start:"Seeds grow into plants.",steps:[
  {opts:[{q:"What does a seed need to grow?",a:"A seed needs water, warm soil and air."},{q:"Why is a seed so small?",a:"Inside is a tiny baby plant and a little bit of food to help it start."}]},
  {opts:[{q:"What do roots do?",a:"Roots hold the plant in place and drink water from the soil."},{q:"Why does the plant grow up?",a:"The leaves reach up to find sunlight. Sunlight helps the plant make food."}]},
  {opts:[{q:"Why do flowers have bright colors?",a:"Bright petals invite bees and butterflies to visit."},{q:"Where do new seeds come from?",a:"New seeds grow inside flowers. Many are inside fruit."}]}
 ]},
 {id:"plants",e:"🌿",title:"Plants grow toward light",bands:"pe",start:"Plants grow toward the light.",steps:[
  {opts:[{q:"Why do plants need light?",a:"Plants use light to make their own food. This is called photosynthesis (say: foe-toh-SIN-thuh-sis)."},{q:"How do plants know where the light is?",a:"Special plant chemicals gather on the shady side and make it grow faster. That bends the plant toward the light."}]},
  {opts:[{q:"How do plants make food from light?",a:"Leaves catch sunlight and mix it with air and water to make sugar. The sugar gives the plant energy."},{q:"What do plants give back?",a:"Plants release oxygen. That is the part of the air that people and animals breathe."}]},
  {opts:[{q:"Where does the water come from?",a:"Roots soak up water from the soil and carry it up to the leaves, a bit like tiny drinking straws."},{q:"What if a plant has no light?",a:"It becomes pale and weak because it cannot make enough food. That is why seeds love a sunny windowsill."}]}
 ]},
 {id:"sleep",e:"😴",title:"We need sleep",bands:"spe",start:"People need sleep every night.",steps:[
  {opts:[{q:"Why do we need sleep?",a:"Sleep gives your body time to rest and grow, and your brain time to sort what you learned during the day."},{q:"How much sleep do kids need?",a:"Most school-age kids do best with about nine to twelve hours. Younger children need even more."}]},
  {opts:[{q:"What does the brain do while we sleep?",a:"It tidies up. It strengthens memories, clears out waste, and gets ready for tomorrow."},{q:"Why do we dream?",a:"Scientists are still studying this! Dreams seem to happen when the brain is busy sorting memories and feelings."}]},
  {opts:[{q:"Why does a dark room help us sleep?",a:"Darkness tells your body it is nighttime, so it makes a sleepy chemical called melatonin."},{q:"What happens if we do not sleep enough?",a:"We feel grumpy, find it hard to focus, and learn less. A good night's sleep helps a lot."}]}
 ]},
 {id:"hands",e:"🧼",title:"Washing hands",bands:"spe",start:"Washing hands keeps us healthy.",steps:[
  {opts:[{q:"Why do we use soap?",a:"Soap pulls dirt and germs off your skin so the water can wash them away."},{q:"What are germs?",a:"Germs are living things too tiny to see. Some can make us sick."}]},
  {opts:[{q:"Why do we scrub for 20 seconds?",a:"It takes that long for soap to lift the germs off, even from between your fingers."},{q:"Why do we wash before we eat?",a:"Germs on our hands can get into our mouths with our food."}]},
  {opts:[{q:"How do germs travel?",a:"Germs can hop from your hands onto things you touch, like door handles, and onto other people."},{q:"Are all germs bad?",a:"No! Many germs are helpful. Some live in your tummy and help you break down your food."}]}
 ]},
 {id:"teeth",e:"🪥",title:"Brushing teeth",bands:"spe",start:"We brush our teeth every day.",steps:[
  {opts:[{q:"Why do we brush our teeth?",a:"Tiny germs on our teeth love sugar. They make acid that can make holes called cavities. Brushing washes them away."},{q:"What are teeth for?",a:"Teeth bite and chew our food. They also help us say words."}]},
  {opts:[{q:"Why do we brush for two minutes?",a:"Two minutes is about how long it takes to clean every tooth, front and back."},{q:"Why do baby teeth fall out?",a:"Grown-up teeth are growing under them. They push the baby teeth out."}]},
  {opts:[{q:"Why must grown-up teeth last?",a:"You only get one set of grown-up teeth, so we take good care of them."},{q:"Why do we eat fewer sweets?",a:"Sweet food feeds the germs on our teeth. Water and crunchy fruits and veggies are better for them."}]}
 ]},
 {id:"bees",e:"🐝",title:"Bees and flowers",bands:"spe",start:"Bees visit flowers.",steps:[
  {opts:[{q:"Why do bees visit flowers?",a:"Flowers have a sweet drink called nectar. Bees drink it to get energy."},{q:"Why are bees fuzzy?",a:"Their fuzzy hairs catch yellow pollen dust as they fly from flower to flower."}]},
  {opts:[{q:"What do bees do with the nectar?",a:"Honeybees carry nectar home and turn it into honey."},{q:"Why does pollen matter?",a:"When pollen moves to another flower, that flower can make seeds and fruit."}]},
  {opts:[{q:"Do bees sting?",a:"Bees sting only to protect themselves. If you stay calm and walk away, they usually leave you alone."},{q:"Why are bees important?",a:"Many of the fruits and vegetables we eat grow because bees carry pollen around."}]}
 ]},
 {id:"magnets",e:"🧲",title:"Magnets",bands:"pe",start:"Magnets stick to the fridge.",steps:[
  {opts:[{q:"Why do magnets stick?",a:"Magnets pull on some metals, like iron. This pull is called magnetic force."},{q:"Why do magnets not stick to everything?",a:"Only some metals, like iron and steel, are pulled by magnets. Wood, plastic and paper are not."}]},
  {opts:[{q:"Why do two magnets sometimes push apart?",a:"Every magnet has a north end and a south end. Matching ends push apart. Different ends pull together."},{q:"How does a compass work?",a:"Earth is like a giant magnet. A compass needle lines up with it and points north."}]},
  {opts:[{q:"Why is Earth like a magnet?",a:"Deep inside Earth is hot, melted metal that keeps moving. It makes a magnetic field all around our planet."},{q:"Can a magnet lose its power?",a:"Yes. Heat, hard knocks and a very long time can weaken a magnet."}]}
 ]},
 {id:"moon",e:"🌕",title:"The Moon changes shape",bands:"pe",start:"The Moon seems to change shape.",steps:[
  {opts:[{q:"Why does the Moon seem to change shape?",a:"The Moon does not really change. As it circles Earth, we see different amounts of its sunny side."},{q:"Does the Moon make its own light?",a:"No. It bounces light from the Sun, a bit like a giant mirror."}]},
  {opts:[{q:"How long does the Moon take to go around Earth?",a:"About one month. That is how long it takes to make one whole trip around us."},{q:"Why do we always see the same face of the Moon?",a:"The Moon spins once each time it goes around Earth, so the same side always faces us."}]},
  {opts:[{q:"What are the dark patches on the Moon?",a:"They are huge flat plains of old, cooled lava. People long ago thought they were seas."},{q:"Why does the Moon have craters?",a:"Space rocks crashed into it long ago. The Moon has almost no air, wind or rain to wear them away."}]}
 ]},
 {id:"ice",e:"🧊",title:"Ice and water",bands:"pe",start:"Ice melts in the sun.",steps:[
  {opts:[{q:"Why does ice melt?",a:"Warmth gives the tiny pieces of ice more energy. They loosen up and flow as water."},{q:"Why does ice float?",a:"When water freezes it spreads out a little, so ice is lighter than water."}]},
  {opts:[{q:"Why do lakes freeze from the top?",a:"Ice floats, so it makes a lid on top. The water underneath stays liquid, which helps fish survive the winter."},{q:"What happens when water gets very hot?",a:"It turns into a gas called water vapor. The steam you can see is tiny drops of water."}]},
  {opts:[{q:"Why do people put salt on icy roads?",a:"Salt mixes with the water and makes it harder to freeze, so the ice melts even when it is cold."},{q:"Is snow the same as ice?",a:"Snow is made of tiny ice crystals that grow high in clouds. Each crystal has six sides."}]}
 ]},
 {id:"heart",e:"❤️",title:"Your heart",bands:"spe",start:"Your heart goes thump, thump.",steps:[
  {opts:[{q:"What does your heart do?",a:"It pumps blood all around your body, like a little pump that never stops."},{q:"Why does my heart beat faster when I run?",a:"Your muscles need more oxygen, so your heart pumps faster to send it to them."}]},
  {opts:[{q:"What is blood for?",a:"Blood carries oxygen and food to every part of your body."},{q:"How big is my heart?",a:"It is about the size of your fist."}]},
  {opts:[{q:"How can I keep my heart healthy?",a:"Move your body, eat good food, and get lots of sleep."},{q:"Does my heart ever rest?",a:"It rests for a tiny moment between beats, but it never stops."}]}
 ]}
];
GT.CHAINS.length=0;
CHAINS.forEach(c=>GT.CHAINS.push(c));
window.GTWhy={count:CHAINS.length};
})();
