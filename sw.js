/* ARC VISION CONSTRUCTION v3.7 — offline cache.
   Core assets precached; calculator pictures (imgs/*.webp) precached one by one
   (a missing picture never breaks install) and runtime cache-first after that. */
const CACHE='arc-vision-v3.7';
const ASSETS=['.','index.html','styles.css','app.js','manifest.webmanifest','logo.svg',
'apple-touch-icon.png','icon-192.png','icon-512.png','icon-maskable-512.png','landing.html'];
const IMGS=['brick-wall','slab','column','beam','lintel','tile',
'plaster','paint','block','excavation','anti-termite','bricks-foundation',
'staircase','room','roof-gable','roof-hip','roof-pyramid','roof-shed',
'rcc-tank','material-weight','floor-brick','floor-concrete','rbc-slab','pillar-spacing',
'marla','concrete-mix','coordinate-area','benchmark','dumpy-level','slope-distance',
'pile-steel','steel-rebar','girder','i-beam','channel-bar','t-bar',
'angle-bar','hollow-section','road-asphalt','road-base','curve-asphalt','prime-coat',
'road-gradient','road-material','super-elevation','solar','bricks-volume','circular-brick-wall',
'pcc-mix','ceiling','dpc','slope-grade','angle-calc','electrical-work',
'ac-load','plumbing','sewerage','sand-pile','brick-quality','cement-quality',
'sand-quality','light-calculator',
'design-kitchen-modern','design-kitchen-classic','design-kitchen-minimal','design-bathroom-modern','design-bathroom-classic','design-bathroom-minimal','design-bedroom-modern','design-bedroom-classic','design-bedroom-minimal','design-living-tv-lounge-modern','design-living-tv-lounge-classic','design-living-tv-lounge-minimal','design-dining-modern','design-dining-classic','design-dining-minimal','design-drawing-room-modern','design-drawing-room-classic','design-drawing-room-minimal','design-porch-modern','design-porch-classic','design-porch-minimal','design-terrace-modern','design-terrace-classic','design-terrace-minimal'].map(id=>'imgs/'+id+'.webp');
self.addEventListener('install',e=>{e.waitUntil(
  caches.open(CACHE).then(async c=>{
    await c.addAll(ASSETS);
    await Promise.all(IMGS.map(u=>c.add(u).catch(()=>{})));
  }).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(
  caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k))))
  .then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(hit=>
    hit||fetch(e.request).then(r=>{const copy=r.clone();
      if(r.ok)caches.open(CACHE).then(c=>c.put(e.request,copy));return r;})
    .catch(()=>caches.match('index.html'))));
});
