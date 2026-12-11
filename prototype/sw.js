const nameSW='sherman-fashion-aw26-2';
const files=['./','./index.html','./fashion.js','./coast.js','./fashion.css','./manifest.webmanifest','./symbol.png','./icon192.png','./icon512.png',...Array.from({length:10},(_,i)=>'./winter-'+String(i+1).padStart(2,'0')+'.webp')];
self.addEventListener('install',e=>e.waitUntil(caches.open(nameSW).then(c=>c.addAll(files)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async () => {
 const keys = await caches.keys();
 await Promise.all(keys.filter(k => k.startsWith('sherman-fashion-') && k !== nameSW).map(k => caches.delete(k)));
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{if(e.request.method==='GET'&&e.request.url.startsWith(self.registration.scope))e.respondWith(caches.open(nameSW).then(async c=>(await c.match(e.request))||fetch(e.request)))});
