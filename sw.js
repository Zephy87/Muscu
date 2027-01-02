// Mode hors ligne : garde une copie de l'app sur le téléphone
const CACHE = "muscu";
const FICHIERS = ["./", "index.html", "style.css?v=5", "app.js?v=5"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHIERS.map(f => new Request(f, {cache:"reload"})))));
  self.skipWaiting();
});
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));

// Réseau d'abord (pour recevoir les mises à jour), copie si le réseau manque ou traîne plus de 3 s
self.addEventListener("fetch", e => {
  const req = e.request;
  if(req.method !== "GET" || !req.url.startsWith("http")) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const reseau = fetch(req.url, {cache:"no-cache", mode:req.mode === "navigate" ? "same-origin" : req.mode}).then(rep => {
      if(rep.ok || rep.type === "opaque") cache.put(req, rep.clone());
      return rep;
    });
    const copie = await cache.match(req) || await cache.match(req, {ignoreSearch:req.url.startsWith(self.location.origin)});
    if(!copie) return reseau;
    const attente = new Promise(ok => setTimeout(() => ok(copie), 3000));
    return Promise.race([reseau.then(rep => rep.ok || rep.type === "opaque" ? rep : copie), attente]).catch(() => copie);
  })());
});
