const CACHE="glimmer-trail-v3.53";
const CORE=["./","./index.html","./styles.css","./data.js","./app.js","./games.js","./games2.js","./pet.js","./petworld.js","./petbuddy.js","./pethouse.js","./clocks.js","./kitchen.js","./dollhouse.js","./activity.js","./rewards.js","./aiitems.js","./mapdata.js","./worldmap.js","./mapfit.js","./grownups.js","./aihub.js","./season.js","./seasonhouse.js","./petvoice.js","./petbrain.js","./snowday.js","./trace.js","./cube.js","./storymaker.js","./glim.js","./glimguide.js","./arena.js","./jukebox.js","./codetrail.js","./playlab.js","./readchoices.js","./audio.js","./song.js","./icon.svg","./icon-192.png","./icon-512.png","./apple-touch-icon.png","./manifest.json"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(async c=>{await c.addAll(CORE);try{await c.add("./map_bg.png")}catch(err){}}));self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))));self.clients.claim()});
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET")return;
  e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request).catch(()=>caches.match("./index.html"))));
});
