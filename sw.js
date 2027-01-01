const cache='lsklz-public-21'
self.addEventListener('install',e=>e.waitUntil(caches.open(cache).then(c=>c.addAll(['./','./index.html','./bank.js','./ux.js','./ux.css','./workshops.js','./levels.js','./coding.js','./incidents.js','./pilot.js','./tracks.js','./data-labs.js','./cases.js','./practice.py','./exercises.js','./engines/py.js','./engines/sql.js','./engines/sql-asm.js','./engines/skulpt.min.js','./engines/skulpt-stdlib.js','./skills.js','./interview.js','./small.png','./icon.png','./app.webmanifest'].map(path=>new Request(path,{cache:"reload"})))).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const old of await caches.keys())if(old!==cache&&/^lsklz-public-/.test(old))await caches.delete(old)
 await self.clients.claim()
})()))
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
