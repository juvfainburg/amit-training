const V='amzin-v18';
const SHELL=['./','index.html','info.js','hype.js','manifest.webmanifest','poster.png','icons/icon-192.png','icons/icon-512.png','icons/apple-touch-icon.png'];
// info.js lists every exercise picture (ART), so the offline picture list never goes out of date
importScripts('info.js');
const PICS=[...ART.map(f=>'art/'+f+'.jpg'),...['flex','jump','kiss','wink','record','streak','level','badge'].map(f=>'celebrate/'+f+'.jpg')];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL).then(()=>
  // every exercise picture, one by one: a single failed picture never blocks the update
  Promise.all(PICS.map(p=>c.add(p).catch(()=>{})))
)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);
  if(u.origin===location.origin){
    // network first so plan updates arrive, cache when offline
    e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(V).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})));
  }else if(/fonts\.(googleapis|gstatic)\.com/.test(u.host)){
    e.respondWith(caches.match(e.request).then(m=>m||fetch(e.request).then(r=>{const c=r.clone();caches.open(V).then(x=>x.put(e.request,c));return r})));
  }
});
