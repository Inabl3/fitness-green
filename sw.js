/* Hors connexion : la page se met à jour dès qu'il y a du réseau, les fichiers 3D restent en cache. */
const V='fg-1',BASE=['./','./index.html','./corps.js','./human.js','./manifest.webmanifest','./vendor/three.module.min.js','./vendor/three.core.min.js','./vendor/RoomEnvironment.js','./vendor/archivo.woff2','./h/manifest.json','./h/body.glb','./h/shapes.bin','./h/tenue.json','./icons/icon-192.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(BASE)).then(()=>skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('fg-')&&x!==V).map(x=>caches.delete(x)))).then(()=>clients.claim())));
const garde=(q,r)=>{if(r.ok&&r.status===200){const c=r.clone();caches.open(V).then(x=>x.put(q,c))}return r};
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET'||u.origin!==location.origin)return;
 if(/\/(h|vendor|icons)\//.test(u.pathname))e.respondWith(caches.match(q).then(r=>r||fetch(q).then(r=>garde(q,r))));
 else e.respondWith(fetch(q).then(r=>garde(q,r)).catch(()=>caches.match(q,{ignoreSearch:true}).then(r=>r||caches.match('./index.html'))))});
