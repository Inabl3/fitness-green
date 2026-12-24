/* Hors connexion : la page se met à jour dès qu'il y a du réseau, la police et le lecteur de code-barres restent en cache. */
const V='fg-2',BASE=['./','./index.html','./manifest.webmanifest','./vendor/geist.woff2','./vendor/scan.js','./vendor/zxing_reader.wasm','./icons/icon-192.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(BASE)).then(()=>skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('fg-')&&x!==V).map(x=>caches.delete(x)))).then(()=>clients.claim())));
const garde=(q,r)=>{if(r.ok&&r.status===200){const c=r.clone();caches.open(V).then(x=>x.put(q,c))}return r};
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET'||u.origin!==location.origin)return;
 if(/\/(vendor|icons)\//.test(u.pathname))e.respondWith(caches.match(q).then(r=>r||fetch(q).then(r=>garde(q,r))));
 else e.respondWith(fetch(q).then(r=>garde(q,r)).catch(()=>caches.match(q,{ignoreSearch:true}).then(r=>r||caches.match('./index.html'))))});
