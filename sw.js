const CACHE='arc-vision-v3.2';
const ASSETS=['.','index.html','styles.css','app.js','manifest.webmanifest','logo.svg',
'apple-touch-icon.svg','icon-192.svg','icon-512.svg','landing.html'];
self.addEventListener('install',e=>{e.waitUntil(
  caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(
  caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k))))
  .then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(hit=>
    hit||fetch(e.request).then(r=>{const copy=r.clone();
      caches.open(CACHE).then(c=>c.put(e.request,copy));return r;})
    .catch(()=>caches.match('index.html'))));
});
