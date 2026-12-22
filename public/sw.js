const C='pategsales-v1';const A=['/','/index.html','/style.css','/app.js','/manifest.json','/icon.svg'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(A))));
self.addEventListener('fetch',e=>{ if(e.request.url.includes('/api/'))return; e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request))) });
