// Guarda la interfaz para que abra rápido. El audio y el buscador van siempre por red.
// Cada copia (la buena y la de pruebas) tiene su propia caché
const MIA = "radio|" + self.registration.scope + "|";
const V = MIA + "v13";
const F = ["./", "index.html", "estilo.css", "app.js", "config.js", "idiomas.js", "temas.js", "tema-tejado.js", "tema-joseon.js", "tema-ramen.js", "tema-muralla.js", "tema-nube.js", "tema-monaco.js", "tema-ecuador.js", "tema-murcia.js", "tema-pr.js", "tema-walkman.js", "splash.jpg", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(V).then(c => c.addAll(F)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => (n.startsWith(MIA) || n.startsWith("radio-v")) && n !== V).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if (new URL(e.request.url).origin !== location.origin || e.request.method !== "GET") return;
  // Primero la red (así ves los cambios); si no hay, la copia guardada
  e.respondWith(fetch(e.request, { cache: "no-cache" }).then(r => {
    if (r.ok) { const copia = r.clone(); caches.open(V).then(c => c.put(e.request, copia)); }
    return r;
  }).catch(() => caches.match(e.request)));
});
