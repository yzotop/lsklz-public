const cache='lsklz-public-3'
self.addEventListener('install',e=>e.waitUntil(caches.open(cache).then(c=>c.addAll(['./','./index.html','./bank.js','./skills.js','./small.png','./icon.png','./app.webmanifest'])).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(Promise.all([self.clients.claim(),caches.delete('lsklz-public-1'),caches.delete('lsklz-public-2')])))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return
 e.respondWith((async()=>{
 const c=await caches.open(cache)
 try{
 const r=await fetch(e.request)
 if(r.ok)await c.put(e.request,r.clone())
 return r
 }catch{return (await c.match(e.request,{ignoreSearch:true}))||Response.error()}
 })())
})
