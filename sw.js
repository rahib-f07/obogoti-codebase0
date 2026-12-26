// OBOGOTI Static Asset Cache Service Worker
// Security rule: Cache ONLY immutable/static public shell & visual assets.
// NEVER cache dynamic user/admin session data, storage payloads, or non-GET requests.
const CACHE_NAME = "obogoti-static-v10";
const STATIC_ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./geodata.js",
  "./pdfgen.js",
  "./supabase.js",
  "./workflow.js",
  "./charts.js",
  "./app.js",
  "./obogoti-logo.png",
  "./hero-embed-text.png",
  "./dhaka-skyline.png",
  "./btn-crime-report.png",
  "./btn-social-service.png",
  "./btn-utility-service.png",
  "./illus-police-station.png",
  "./illus-people-pointing.png",
  "./goals-infographic.png",
  "./tutorial-video-placeholder.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  // Only cache same-origin static assets; never cache query-parameterized or external sensitive requests
  if (url.origin !== self.location.origin || url.search) return;

  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) {
        // Stale-while-revalidate for fast startup without risking stale code
        fetch(req)
          .then((fresh) => {
            if (fresh && fresh.ok && fresh.type === "basic") {
              caches.open(CACHE_NAME).then((cache) => cache.put(req, fresh));
            }
          })
          .catch(() => {});
        return cached;
      }
      return fetch(req).then((res) => {
        if (res && res.ok && res.type === "basic") {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone));
        }
        return res;
      });
    })
  );
});
