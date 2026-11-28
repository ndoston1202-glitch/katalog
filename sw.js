// Service worker: ilova qobig'ini va rasmlarni keshlaydi, internet bo'lmasa ham ochiladi.
const VERSION = "katalog-v1";
const SHELL = [
  "./", "index.html", "style.css", "config.js", "demo.js", "i18n.js", "icons.js", "api.js", "app.js", "admin.js",
  "manifest.webmanifest", "icons/icon-192.png",
  "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION && k !== "katalog-media").map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // Mahsulot rasmlari (Supabase Storage): avval keshdan, bo'lmasa internetdan
  if (url.pathname.includes("/storage/v1/object/public/")) {
    e.respondWith(
      caches.open("katalog-media").then(async (c) => {
        const hit = await c.match(req);
        if (hit) return hit;
        const res = await fetch(req);
        if (res.ok && !url.pathname.endsWith(".glb")) c.put(req, res.clone());
        return res;
      })
    );
    return;
  }

  // Ilova fayllari: keshdan tez ochiladi, orqa fonda yangilanadi
  const isShell = url.origin === location.origin || url.hostname === "cdn.jsdelivr.net";
  if (!isShell) return; // Supabase API so'rovlari — keshlanmaydi
  e.respondWith(
    caches.open(VERSION).then(async (c) => {
      const hit = await c.match(req, { ignoreSearch: true });
      const net = fetch(req).then((res) => {
        if (res.ok) c.put(req, res.clone());
        return res;
      }).catch(() => hit);
      return hit || net;
    })
  );
});
