// One-release retirement of the old MPA app-shell worker. Keep IndexedDB and messaging caches.
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",event=>event.waitUntil((async()=>{try{const keys=await caches.keys();await Promise.allSettled(keys.filter(k=>/^mpa-v[0-9]+-/.test(k)).map(k=>caches.delete(k)));await self.clients.claim();const windows=await self.clients.matchAll({type:"window"});await Promise.allSettled(windows.map(c=>c.navigate(c.url)));}finally{await self.registration.unregister();}})()));
