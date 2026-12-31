// Guarda una copia de la app para abrirla sin internet. No guarda tus registros.
const V = "conduccion-14";
const F = ["./","index.html","tema.js","styles.css","config.js","nube.js","app.js","lib/firebase-app-compat.js","lib/firebase-auth-compat.js","lib/firebase-firestore-compat.js","lib/inter.woff2","manifest.webmanifest","icon-180.png","icon-192.png","icon-512.png"];
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(V).then(c => c.addAll(F))); });
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("conduccion-") && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => { if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(V).then(x => x.put(e.request, c))); } return r; }).catch(() => caches.open(V).then(x => x.match(e.request, {ignoreSearch:true}).then(r => r || (e.request.mode === "navigate" ? x.match("./") : Response.error()))))); });
