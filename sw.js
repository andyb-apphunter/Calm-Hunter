/* Calm Hunter offline support: always try for the newest version, fall back to the saved copy offline. */
const CACHE="calm-hunter-0.14.0";
const FILES=["./","index.html","privacy.html","manifest.webmanifest","icons/icon-192.png","icons/icon-512.png","icons/apple-touch-icon.png",
 "fonts/nunito-400.woff2","fonts/nunito-600.woff2","fonts/nunito-700.woff2","fonts/nunito-800.woff2","fonts/nunito-900.woff2"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  const u=new URL(e.request.url);
  const shared=u.origin===location.origin&&u.pathname.startsWith("/hunter-core/");
  if(e.request.method!=="GET"||(u.origin!==location.origin&&!u.hostname.endsWith("gstatic.com")))return;
  e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok||r.type==="opaque"){const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy))}return r})
    .catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||(shared?undefined:caches.match("index.html")))));
});
