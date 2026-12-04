const V = 'kiya-v21';
const SHELL = [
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
      .then(c => Promise.allSettled(SHELL.map(f => c.add(f))))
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
        if (res.status === 200) {
          const cp = res.clone();
          e.waitUntil(caches.open(V).then(c => c.put(r, cp)).catch(() => {}));
        }
        return res;
      })
      .catch(async () => {
        const hit = await caches.match(r, { ignoreSearch: true });
        if (hit) return hit;
        if (r.mode === 'navigate') {
          const page = await caches.match(u.pathname.includes('produk') ? 'produk.html' : 'index.html');
          if (page) return page;
        }
        return Response.error();
      })
  );
});
