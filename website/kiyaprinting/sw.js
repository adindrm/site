const V = 'kiya-v4',
  SHELL = [
    './',
    'index.html',
    'produk.html',
    'manifest.webmanifest',
    'manifest-produk.webmanifest',
    'icons/icon-192.png',
    'icons/icon-512.png',
    'icons/apple-touch-icon.png'
  ];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(V)
      .then(c => c.addAll(SHELL).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const r = e.request,
    u = new URL(r.url);

  // API Google Script tidak pernah di-cache
  if (r.method !== 'GET' || u.origin !== location.origin) return;

  e.respondWith(
    fetch(r)
      .then(res => {
        if (res.ok) {
          const cp = res.clone();
          caches.open(V).then(c => c.put(r, cp));
        }
        return res;
      })
      .catch(() =>
        caches.match(r).then(m => m || caches.match('index.html'))
      )
  );
});
