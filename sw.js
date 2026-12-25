// Troque VERSION a cada publicação. A atualização é AUTOMÁTICA: a nova versão assume sozinha e vale na próxima vez que o site for aberto.
const VERSION='3.9.5',C='bc-'+VERSION,F=['./','logo.png','icon-192.png','assets/arte-r2/bg-arena-sm.webp'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F)))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('message',e=>{if(e.data==='SKIP')self.skipWaiting()});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
const img=/\.(webp|png|jpg|jpeg|svg|gif|woff2?)$/i.test(u.pathname);
if(img){e.respondWith(caches.match(e.request).then(hit=>{const net=fetch(e.request).then(r=>{const c=r.clone();caches.open(C).then(x=>x.put(e.request,c));return r}).catch(()=>hit);return hit||net}));return}
e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(C).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request)))});
