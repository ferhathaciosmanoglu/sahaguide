// ENORPA Servis-Saha Kılavuzu – çevrimdışı önbellek
const VERSION = "v1.3.0";
const CACHE = "enorpa-servis-saha-" + VERSION;
const CORE = [
  "./", "index.html", "app.css", "app.js", "data.js", "manifest.webmanifest",
  "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png", "icons/apple-180.png",
  "vendor/jsQR.js", "vendor/qrcode.js", "vendor/pdf.min.js", "vendor/pdf.worker.min.js",
  "projects/aqua-6000/sistem.jpg", "projects/aqua-6000/pano-ic.jpg", "projects/aqua-6000/pano-kapak.jpg",
  "projects/aqua-6000/kondenser-ekipman.jpg", "projects/aqua-6000/baca-cizim.jpg",
  "projects/aqua-6000/proj-1.jpg", "projects/aqua-6000/proj-2.jpg", "projects/aqua-6000/proj-3.jpg",
  "projects/aqua-6000/proj-4.jpg", "projects/aqua-6000/proj-5.jpg"
];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request).then(res => {
      if (res.ok) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); }
      return res;
    }).catch(() => caches.match("index.html")))
  );
});
self.addEventListener("message", e => { if (e.data === "skip") self.skipWaiting(); });
