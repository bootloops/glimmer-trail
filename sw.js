const CACHE="glimmer-trail-v3.171";

const CORE=["./","./index.html","./styles.css","./data.js","./kidtext.js","./whychains.js","./morecontent.js","./moresenses.js","./aijson.js","./app.js","./beatfix.js","./difficulty.js","./games.js","./games2.js","./pet.js","./petworld.js","./petbuddy.js","./pethouse.js","./phkeys.js","./dollhouse.js","./activity.js","./rewards.js","./checkin.js","./starbalance.js","./milestones.js","./aiitems.js","./mapdata.js","./worldmap.js","./lanterns.js","./mapfit.js","./grownups.js","./aihub.js","./season.js","./seasonhouse.js","./petvoice.js","./petbrain.js","./petart.js","./phscene.js","./phstory.js","./petchar.js","./phkitchen.js","./phlayout.js","./phcompact.js","./propaim.js","./naptrip.js","./washtrip.js","./bathtime.js","./bathbed.js","./gufix.js","./gupolish.js","./pillsheets.js","./platformer.js","./petwalk.js","./snowday.js","./trace.js","./cube.js","./storymaker.js","./lessons.js","./clocks.js","./timematch.js","./minilessons.js","./minipaths2.js","./innergarden.js","./wordbank.js","./worddetective.js","./rescue.js","./crossword.js","./pathbuilder.js","./glim.js","./glimguide.js","./arena.js","./gamenight.js","./gamenight2.js","./gamenight3.js","./gamenight4.js","./gamenight5.js","./kindness.js","./reflect.js","./nature.js","./pethop.js","./cartdodger.js","./rhythmdash.js","./ecoworld.js","./outside.js","./weekview.js","./jukebox.js","./codetrail.js","./playlab.js","./readchoices.js","./audio.js","./song.js","./musicstudio.js","./rocketball.js","./interstellar_data.js","./interstellar_labs.js","./interstellar_more.js","./interstellar.js","./assets/interstellar/is_map_bg.webp","./assets/interstellar/is_planet1.webp","./assets/interstellar/is_planet2.webp","./assets/interstellar/is_planet3.webp","./assets/interstellar/is_planet4.webp","./assets/interstellar/is_planet5.webp","./assets/interstellar/is_planet6.webp","./assets/interstellar/is_bg.webp","./assets/interstellar/is_hero.webp","./assets/interstellar/is_p1.webp","./assets/interstellar/is_p2.webp","./assets/interstellar/is_p3.webp","./assets/interstellar/is_p4.webp","./assets/interstellar/is_p5.webp","./assets/interstellar/is_p6.webp","./icon.svg","./icon-192.png","./icon-512.png","./apple-touch-icon.png","./manifest.json"];



self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(async c=>{await Promise.all(CORE.map(u=>c.add(new Request(u,{cache:"reload"})).catch(()=>null)));try{await c.add("./map_bg.png")}catch(err){}}));self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))));self.clients.claim()});
/* Same-site files: ask the network first so a new version always wins, keep a copy, and use the copy when offline.
   Anything from another site (like your Ollama address) is left alone so the browser can ask permission and connect directly. */
self.addEventListener("fetch",e=>{
  const r=e.request;
  if(r.method!=="GET")return;
  let u;try{u=new URL(r.url)}catch(err){return}
  if(u.origin!==self.location.origin)return;
  e.respondWith(fetch(r).then(res=>{if(res&&res.ok&&res.type==="basic"){const copy=res.clone();caches.open(CACHE).then(c=>c.put(r,copy)).catch(()=>{})}return res}).catch(()=>caches.match(r,{ignoreSearch:true}).then(hit=>hit||(r.mode==="navigate"?caches.match("./index.html"):Response.error()))));
});
