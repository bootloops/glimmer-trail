/* Glimmer Trail: Word Bank. The words the word games draw from, tuned to each age band. No network, nothing saved.
   - Lists are named by band and length: s3 and s4 (Seedlings, picture words), p4 and p5 (Sprouts, school sight words and everyday words), e5 and e6 (Explorers).
   - An entry is "word" or "word|emoji". Words with a picture can show it as a clue.
   - Many Sprout words come from the Dolch and Fry school sight-word lists; the rest are everyday words. The lists are plain text so they are easy to edit.
   - GTWords.list(key), GTWords.daily(key) (the same word all day), GTWords.add(key, ["word|emoji", ...]) for adding words (for example a grown-up's spelling list later). */
(function(){
"use strict";
const RAW={
 s3:"cat|🐱 dog|🐶 sun|☀️ bus|🚌 hat|🎩 pig|🐷 cup|🥤 bed|🛏️ fox|🦊 bee|🐝 map|🗺️ egg|🥚 ant|🐜 cow|🐮 key|🔑 net|🥅 hen|🐔 jet|✈️ pen|🖊️ pan|🍳 van|🚐 web|🕸️ bat|🦇 bug|🐛 car|🚗 nut|🥜 owl|🦉 pie|🥧 rat|🐀 toy|🧸 tub|🛁 box|📦 ice|🧊 leg|🦵 ear|👂 eye|👁️ sea|🌊 cap|🧢 gem|💎 can|🥫 yam|🍠 ram|🐏 tea|🍵",
 s4:"frog|🐸 fish|🐟 star|⭐ moon|🌙 tree|🌳 bird|🐦 boat|⛵ cake|🎂 duck|🦆 bear|🐻 rain|🌧️ book|📖 lion|🦁 kite|🪁 drum|🥁 milk|🥛 ring|💍 bell|🔔 corn|🌽 crab|🦀 gift|🎁 hand|✋ sock|🧦 shoe|👟 snow|❄️ rose|🌹 sled|🛷 bone|🦴 coat|🧥 fork|🍴 bulb|💡 pear|🍐 kiwi|🥝 nose|👃 foot|🦶 wolf|🐺 swan|🦢 goat|🐐 deer|🦌 drop|💧 fire|🔥 leaf|🍃 wave|🌊 wind|💨",
 p4:"that with they have said were what when your from come look make good here into like many some then them this time very want well went will work play ride soon take tell jump help five four must over pull read stop best both call came does done down each eyes fall find give gone hold home keep kind know last left live long made more much name need next once only open part same show side tall than",
 p5:"about after again black brown could clean first found green great large light never other right small sound still thing think three where which white would write young their there these those today under world bread|🍞 chair clock|🕰️ earth|🌍 fruit grape|🍇 heart|❤️ lemon|🍋 mouse|🐭 music|🎵 ocean|🌊 paint party piano|🎹 plane|✈️ river shirt|👕 smile|😊 spoon|🥄 stone sugar table teeth|🦷 tiger|🐯 train|🚆 truck|🚚 zebra|🦓 candy|🍬 bunny|🐰 honey|🍯 cloud|☁️ horse|🐴 whale|🐋 pizza|🍕 robot|🤖 snake|🐍 plant|🌱 sheep|🐑 queen|👑 house|🏠 apple|🍎 water",
 e5:"brave climb drive flame glide jewel knife lunar magic nurse orbit quilt ranch solar tower unity vivid wheat yacht cabin charm cliff craft crisp dream eagle fairy feast frost giant globe grace guide happy ivory laser maple medal noble olive panda pearl pilot plaza prize pulse quest radio raven scout shine skate slope spark spice storm swing trail trust vapor vault voice waltz yield youth atoms biome comet delta cycle force fable bloom coral dance flute",
 e6:"planet rocket garden castle forest bridge dragon island jungle kitten magnet orange pencil rabbit silver spider turtle window winter yellow flower friend summer animal bottle cheese circle dinner family finger guitar jacket ladder monkey number pirate school shadow tunnel wonder button cactus candle carpet coffee anchor basket copper desert engine fabric galaxy hammer insect keeper"
};
const parse=t=>{const i=t.indexOf("|");return i<0?{w:t,e:""}:{w:t.slice(0,i),e:t.slice(i+1)}};
const lists={};
Object.keys(RAW).forEach(k=>{lists[k]=RAW[k].split(/\s+/).filter(Boolean).map(parse)});
const dayNum=()=>{const d=new Date();return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)};
window.GTWords={
  list:k=>(lists[k]||[]).slice(),
  add(k,entries){lists[k]=lists[k]||[];(entries||[]).forEach(t=>{const p=parse(String(t).toLowerCase().trim());if(/^[a-z]+$/.test(p.w)&&!lists[k].some(x=>x.w===p.w))lists[k].push(p)})},
  daily(k,n){const L=lists[k]||[];if(!L.length)return null;return L[(((n==null?dayNum():n)*37+11)%L.length+L.length)%L.length]},
  keys:()=>Object.keys(lists)
};
})();
