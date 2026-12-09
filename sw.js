/* R.Brandt preview – offline cache. Network first for pages, cache first for assets. */
const CACHE='rb-flight-v1';
const PRE=['./','index.html','solutions.html','coachings.html','manifest.json','assets/game.js?v=rb-flight-v1','assets/three.module.min.js',
 'assets/Philosopher-Regular.ttf','assets/Philosopher-Bold.ttf','assets/icon-192.png','assets/icon-512.png','assets/icon-180.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(PRE)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const r=e.request; if(r.method!=='GET'||new URL(r.url).origin!==location.origin) return;
  if(r.mode==='navigate'||r.destination==='document'){
    e.respondWith(fetch(r).then(res=>{const c=res.clone();caches.open(CACHE).then(x=>x.put(r,c));return res;}).catch(()=>caches.match(r).then(m=>m||caches.match('index.html'))));
  } else {
    e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{const c=res.clone();caches.open(CACHE).then(x=>x.put(r,c));return res;})));
  }
});
