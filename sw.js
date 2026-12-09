/* R.Brandt preview - offline cache (rb-flight-v3). Network-first (bypassing the HTTP cache) for pages/scripts, cache-first for heavy static assets. */
const CACHE='rb-flight-v3';
const PRE=['./','index.html','solutions.html','coachings.html','manifest.json','assets/game.js','assets/heroes.js','assets/analyse.js','assets/three.module.min.js',
 'assets/Philosopher-Regular.ttf','assets/Philosopher-Bold.ttf','assets/icon-192.png','assets/icon-512.png','assets/icon-180.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.all(PRE.map(u=>fetch(u,{cache:'reload'}).then(r=>r.ok?c.put(u,r):null).catch(()=>null)))).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const r=e.request; const u=new URL(r.url); if(r.method!=='GET'||u.origin!==location.origin) return;
  const heavy=/\.(ttf|png|jpg|svg)$/.test(u.pathname)||u.pathname.endsWith('three.module.min.js');
  if(heavy){
    e.respondWith(caches.match(r,{ignoreSearch:true}).then(m=>m||fetch(r).then(res=>{const c=res.clone();caches.open(CACHE).then(x=>x.put(r,c));return res;})));
  } else {
    e.respondWith(fetch(r,{cache:'no-cache'}).then(res=>{ if(res.ok){const c=res.clone();caches.open(CACHE).then(x=>x.put(r,c));} return res;}).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||(r.mode==='navigate'?caches.match('index.html'):Response.error()))));
  }
});
