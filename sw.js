const cache='lsklz-public-10'
self.addEventListener('install',e=>e.waitUntil(caches.open(cache).then(c=>c.addAll(['./','./index.html','./bank.js','./coding.js','./incidents.js','./pilot.js','./tracks.js','./data-labs.js','./cases.js','./practice.py','./exercises.js','./engines/py.js','./engines/sql.js','./engines/sql-asm.js','./engines/skulpt.min.js','./engines/skulpt-stdlib.js','./skills.js','./interview.js','./small.png','./icon.png','./app.webmanifest'])).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(Promise.all([self.clients.claim(),caches.delete('lsklz-public-1'),caches.delete('lsklz-public-2'),caches.delete('lsklz-public-3'),caches.delete('lsklz-public-4'),caches.delete('lsklz-public-5'),caches.delete('lsklz-public-6'),caches.delete('lsklz-public-7'),caches.delete('lsklz-public-8'),caches.delete('lsklz-public-9')])))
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
