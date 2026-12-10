// ToDo留箔 PWA: works offline. The page (index.html) is fetched from the network first, so a new
// version shows on the next start; the built files (hashed names) come from the cache once seen.
// Requests to other sites (Dropbox) are not touched.
const CACHE = "todoryuhaku-pwa-v1";

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  const isPage = req.mode === "navigate";
  e.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      if (isPage) {
        try {
          const res = await fetch(req);
          if (res.ok) await cache.put("./", res.clone());
          return res;
        } catch {
          return (await cache.match("./")) || Response.error();
        }
      }
      const hit = await cache.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok && url.pathname.includes("/assets/")) await cache.put(req, res.clone());
      else if (res.ok) void cache.put(req, res.clone());
      return res;
    })(),
  );
});
