// Drum Tuner · service worker v6
// Estrategia: red primero (así las actualizaciones llegan siempre) y copia en caché como respaldo offline.
const CACHE = 'drum-tuner-v6';
const CORE = [
  '/Drum-Tunner/',
  '/Drum-Tunner/index.html',
  '/Drum-Tunner/manifest.json',
  '/Drum-Tunner/icon-192.png',
  '/Drum-Tunner/icon-512.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
  );
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request)
      .then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
        return res;
      })
      .catch(() => caches.match(e.request))
  );
});
