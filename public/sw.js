// Service worker de SGF Gastos.
// Guarda una copia de las pantallas y archivos de la app para que abra al
// instante, aunque la conexión sea lenta. Los datos (Supabase) nunca se cachean.
const CACHE = "sgf-v1";
const SHELL = ["/", "/login", "/manifest.json", "/icon-512.png", "/apple-touch-icon.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

const putInCache = (request, response) => {
  if (response && response.ok && response.type === "basic") {
    const copy = response.clone();
    caches.open(CACHE).then((cache) => cache.put(request, copy));
  }
  return response;
};

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Archivos con hash de Next.js: nunca cambian, se sirven desde caché.
  if (url.pathname.startsWith("/_next/static/") || SHELL.includes(url.pathname) && request.mode !== "navigate") {
    event.respondWith(
      caches.match(request).then((cached) => cached || fetch(request).then((res) => putInCache(request, res)))
    );
    return;
  }

  // Pantallas: se muestra la copia guardada al instante y se actualiza en segundo plano.
  if (request.mode === "navigate") {
    const key = url.pathname;
    event.respondWith(
      caches.open(CACHE).then(async (cache) => {
        const cached = await cache.match(key, { ignoreSearch: true });
        const network = fetch(request)
          .then((res) => {
            if (res.ok && res.type === "basic") cache.put(key, res.clone());
            return res;
          })
          .catch(() => cached || caches.match("/"));
        if (cached) {
          event.waitUntil(network.catch(() => {}));
          return cached;
        }
        return network;
      })
    );
  }
});
