// Primero intenta la red (para recibir siempre la última versión); sin internet usa la copia guardada.
// Solo hay UNA copia guardada (la de esta versión): al activarse se borran las de versiones anteriores,
// porque sin internet el navegador devolvería la copia más antigua que encuentre.
const C='peques-v159';
const FILES=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(FILES.map(f=>fetch(new Request(f,{cache:'reload'})).then(r=>{if(r.ok)return c.put(f,r)}).catch(()=>{})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const req=e.request;if(req.method!=='GET'||new URL(req.url).origin!==location.origin)return;
  const nav=req.mode==='navigate';
  e.respondWith(fetch(req).then(r=>{if(r.ok){const cp=r.clone(),cp2=nav?r.clone():null;caches.open(C).then(c=>{c.put(req,cp);if(cp2)c.put('./index.html',cp2)})}return r})
    .catch(()=>caches.open(C).then(c=>c.match(req,{ignoreSearch:true}).then(r=>r||(nav||/\/$|index\.html$/.test(new URL(req.url).pathname)?c.match('./index.html'):undefined)))
      .then(r=>r||caches.match(req,{ignoreSearch:true}))))});
