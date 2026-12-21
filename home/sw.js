// Service worker HOME: ambil dari jaringan dulu, pakai cache saat offline.
// Naikkan versi setiap kali ada file yang diubah.
const VERSION = 'home-v15';
const FILES = [
  './',
  'index.html',
  'manifest.webmanifest',
  'config.js',
  'icons/icon-192.png',
  'icons/icon-512.png',
];

// Pasang: simpan file inti ke cache.
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(VERSION)
      .then((cache) =>
        // ava.svg bersifat pilihan: bila tidak ada, pemasangan tetap berhasil.
        cache.addAll(FILES).then(() => cache.add('icons/ava.svg').catch(() => {})),
      )
      .then(() => self.skipWaiting()),
  );
});

// Aktifkan: hapus cache versi lama.
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== VERSION).map((key) => caches.delete(key))),
      )
      .then(() => self.clients.claim()),
  );
});

// Ambil: hanya permintaan GET dari domain sendiri.
self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;

  event.respondWith(
    fetch(request)
      .then((response) => {
        // hanya simpan jawaban yang berhasil, agar halaman error tidak menimpa cache
        if (response.ok) {
          const copy = response.clone();
          event.waitUntil(caches.open(VERSION).then((cache) => cache.put(request, copy)));
        }
        return response;
      })
      .catch(() => caches.match(request).then((cached) => cached || caches.match('index.html'))),
  );
});

// Notifikasi diketuk: fokuskan HOME yang sudah terbuka, atau buka baru.
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      const open = list.find((client) => client.url.startsWith(self.registration.scope));
      return open ? open.focus() : self.clients.openWindow(self.registration.scope);
    }),
  );
});
