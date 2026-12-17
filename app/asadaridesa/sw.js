/* Service worker: Asa dari Desa
   Naikkan nomor V setiap kali ada file baru yang ingin dipaksa diperbarui di HP. */
const V = 'asa-v2';
const SHELL = [
  './',
  'index.html',
  'manifest.webmanifest',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'icons/apple-touch-icon.png'
];

/* Pasang: simpan file inti. Satu file gagal tidak membatalkan yang lain. */
self.addEventListener('install', (e) => {
  e.waitUntil(
    caches
      .open(V)
      .then((c) => Promise.all(SHELL.map((u) => c.add(u).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

/* Aktif: hapus cache versi lama. */
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== V).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const r = e.request;
  const u = new URL(r.url);

  /* Google Script / API / permintaan non-GET: langsung ke jaringan, jangan di-cache. */
  if (r.method !== 'GET' || u.origin !== location.origin) return;

  /* Buka halaman: jaringan dulu (selalu versi terbaru), cache sebagai cadangan offline. */
  if (r.mode === 'navigate') {
    e.respondWith(
      fetch(r)
        .then((res) => {
          const salinan = res.clone();
          caches.open(V).then((c) => c.put('index.html', salinan));
          return res;
        })
        .catch(() => caches.match('index.html'))
    );
    return;
  }

  /* File lain (ikon, manifest): jaringan dulu, cache sebagai cadangan. */
  e.respondWith(
    fetch(r)
      .then((res) => {
        if (res.ok) {
          const salinan = res.clone();
          caches.open(V).then((c) => c.put(r, salinan));
        }
        return res;
      })
      .catch(() => caches.match(r, { ignoreSearch: true }))
  );
});
