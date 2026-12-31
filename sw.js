// keeps a copy of the app so it opens without internet; songs are stored separately by the app
const CACHE="chromewave-v1";
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>Promise.all(["./","apple-touch-icon.png"].map(u=>c.add(u).catch(()=>{})))))});
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("fetch",e=>{
  const u=new URL(e.request.url);
  if(e.request.method!="GET"||u.origin!=location.origin)return;
  const key=e.request.mode=="navigate"?"./":e.request;
  e.respondWith((async()=>{
    const cache=await caches.open(CACHE),saved=await cache.match(key);
    // newest version when online; the saved copy if offline or the network is very slow
    const net=fetch(e.request,{cache:"no-cache"}).then(r=>{if(r.ok)cache.put(key,r.clone());return r});
    if(!saved)return net;
    e.waitUntil(net.catch(()=>{}));
    return Promise.race([net.then(r=>r.ok?r:saved),new Promise(ok=>setTimeout(()=>ok(saved),4000))]).catch(()=>saved);
  })());
});
