// Ambil versi terbaru dari jaringan; pakai cache saat offline
const CACHE = 'paiidy-v2';
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(['./', 'index.html', 'manifest.webmanifest', 'appicons/icon-192.png'])));
  self.skipWaiting();
});
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(
    fetch(r)
      .then((res) => {
        if (res.ok) {
          const salin = res.clone();
          caches.open(CACHE).then((c) => c.put(r, salin));
        }
        return res;
      })
      .catch(() => caches.match(r))
  );
});
