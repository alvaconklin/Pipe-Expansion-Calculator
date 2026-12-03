const CACHE = 'pipe-expansion-v1.0.2-20261203';
const FILES = ['./','./index.html','./manifest.webmanifest?v=1.0.2','./icon-180.png','./icon-192.png','./icon-512.png'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('pipe-expansion-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET' || new URL(event.request.url).origin!==self.location.origin) return;
  event.respondWith(caches.match(event.request).then(cached=>cached || fetch(event.request).catch(error=>{
    if(event.request.mode==='navigate') return caches.match('./index.html');
    throw error;
  })));
});
