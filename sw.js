const V='qr-v41',SHELL=['./','index.html','style.css','app.js','data.js','adhkar.js','extra.js','share.js','reciter.js','more.js','more40.js','about.html','manifest.webmanifest','1-soft-192.png','2-soft-512.png','3-soft-maskable-512.png','4-soft-apple-touch.png','sharh-bukhari.js','sharh-muslim.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V&&x!=='qr-audio-v1').map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(u.hostname==='everyayah.com'&&r.method==='GET'){e.respondWith(caches.open('qr-audio-v1').then(c=>c.match(r.url)).then(m=>m||fetch(r)));return}if(r.method!=='GET'||r.headers.has('range'))return;
const own=u.origin===location.origin,api=u.hostname==='api.alquran.cloud';if(!own&&!api)return;
if(api){e.respondWith(caches.match(r).then(m=>m||fetch(r).then(x=>{if(x.ok){const y=x.clone();caches.open(V).then(c=>c.put(r,y))}return x})));return}
e.respondWith(fetch(r).then(x=>{if(x.ok){const y=x.clone();caches.open(V).then(c=>c.put(r,y))}return x}).catch(()=>caches.match(r).then(m=>m||caches.match('index.html'))))});
