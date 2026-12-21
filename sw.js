// ENORPA Servis-Saha Kılavuzu – çevrimdışı önbellek
const VERSION = "v1.4.1";
const CACHE = "enorpa-servis-saha-" + VERSION;
const CORE = [
  "./", "index.html", "app.css", "app.js", "data.js", "manifest.webmanifest",
  "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png", "icons/apple-180.png",
  "vendor/jsQR.js", "vendor/qrcode.js", "vendor/pdf.min.js", "vendor/pdf.worker.min.js",
  "i18n/tr.json", "i18n/en.json", "i18n/ru.json",
  "projects/index.json"
];
// Yerleşik projeler: index.json'daki her projenin project.json dosyası ve içinde geçen tüm görseller.
// Yeni yerleşik proje eklemek için CORE'a dokunmak gerekmez.
const IMG_KEYS = ["img", "dsFile", "file"];
function projectFiles(id, p) {
  const out = new Set([`projects/${id}/project.json`]);
  const walk = v => {
    if (Array.isArray(v)) return v.forEach(walk);
    if (v && typeof v === "object") return Object.entries(v).forEach(([k, x]) => {
      if (IMG_KEYS.includes(k) && typeof x === "string" && x && !/^(idb:|https?:)/.test(x)) out.add(`projects/${id}/${x}`);
      else walk(x);
    });
  };
  walk(p);
  return [...out];
}
self.addEventListener("install", e => {
  // skipWaiting() burada çağrılmaz: yeni sürüm, kullanıcı "Yenile"ye basınca (postMessage("skip")) devreye girer.
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    // cache: 'reload' – tarayıcının HTTP önbelleğindeki eski kopyalar yeni sürüme girmesin
    const fresh = list => c.addAll(list.map(u => new Request(u, { cache: 'reload' })));
    await fresh(CORE);
    const idx = await (await c.match("projects/index.json")).json();
    for (const id of idx.projects || []) {
      const res = await fetch(`projects/${id}/project.json`, { cache: "reload" });
      if (!res.ok) throw new Error("project.json alınamadı: " + id);
      await fresh(projectFiles(id, await res.clone().json()));
    }
  })());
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
