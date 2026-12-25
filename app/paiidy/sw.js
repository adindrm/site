// Ambil versi terbaru dari jaringan; pakai cache saat offline
const CACHE = 'paiidy-v15';
const ASET = ['./', 'index.html', 'manifest.webmanifest', 'appicons/icon-192.png', 'appicons/icon-512.png'];
self.addEventListener('install', (e) => {
  // add satu per satu: satu berkas hilang tidak menggagalkan pemasangan
  e.waitUntil(caches.open(CACHE).then((c) => Promise.allSettled(ASET.map((a) => c.add(a)))));
  self.skipWaiting();
});
self.addEventListener('activate', (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  ),
);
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
      .catch(() =>
        caches.match(r, { ignoreSearch: true }).then((m) => m || (r.mode === 'navigate' ? caches.match('index.html') : undefined)),
      ),
  );
});
