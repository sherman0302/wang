const cacheName='sw-studio-coastal-v3';
const assets=['./','./index.html','./manifest.webmanifest','./lookbook.js','./sand.webp','./bordeaux.webp','./icon192.png','./icon512.png'];
self.addEventListener('install',event=>event.waitUntil(caches.open(cacheName).then(c=>c.addAll(assets)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{if(event.request.method==='GET'&&event.request.url.startsWith(self.registration.scope))event.respondWith(caches.open(cacheName).then(async c=>(await c.match(event.request))||fetch(event.request)))});
