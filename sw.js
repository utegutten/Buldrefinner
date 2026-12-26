// Skallet hentes på nytt når versjonen endres. Kartet ligger i et eget lager som ikke slettes.
const SKALL="skall-4c38350a5c",KART="kart-1",FILER=["index.html", "leaflet.js", "leaflet.css", "felt.js", "manifest.webmanifest", "ikon-180.png", "ikon-192.png", "ikon-512.png"];
self.addEventListener("install",e=>e.waitUntil(caches.open(SKALL).then(c=>c.addAll(FILER.map(f=>new Request(f,{cache:"reload"})))).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith("skall-")&&n!==SKALL).map(n=>caches.delete(n)))).then(()=>caches.open(KART)).then(async c=>{for(const r of await c.keys())if(r.url.includes("/kart/laser_"))await c.delete(r)}).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!=="GET"||u.origin!==location.origin||!u.href.startsWith(self.registration.scope))return;
  if(e.request.mode==="navigate")return e.respondWith(caches.open(SKALL).then(c=>c.match("index.html")).then(s=>s||fetch(e.request)));
  if(u.pathname.includes("/kart/"))return e.respondWith(caches.open(KART).then(async c=>{const s=await c.match(u.href);if(s)return s;const n=await fetch(e.request);if(n.ok&&n.status===200)e.waitUntil(c.put(u.href,n.clone()));return n}));
  e.respondWith(caches.open(SKALL).then(c=>c.match(e.request,{ignoreSearch:true})).then(s=>s||fetch(e.request)))});
