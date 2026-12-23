// Service worker de Rudimental + Warm-UP
// Cambiá la versión cada vez que subas cambios grandes, para forzar la limpieza del caché viejo.
const CACHE = 'rudimental-v4';

const ARCHIVOS = [
  './',
  './index.html',
  './warm-up.html',
  './manifest.json',
  './icon.png'
];

// Instalación: guardar los archivos base (si alguno falta, no rompe la instalación)
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c =>
      Promise.all(ARCHIVOS.map(url => c.add(url).catch(() => {})))
    )
  );
  self.skipWaiting();
});

// Activación: borrar cachés de versiones anteriores
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Páginas HTML: primero la red (para ver siempre la última versión), si no hay conexión, el caché
  if (req.mode === 'navigate' || url.pathname.endsWith('.html')) {
    e.respondWith(
      fetch(req).then(res => {
        const copia = res.clone();
        caches.open(CACHE).then(c => c.put(req, copia));
        return res;
      }).catch(() =>
        caches.match(req).then(r => r || caches.match('./index.html'))
      )
    );
    return;
  }

  // Resto (manifest, ícono, Google Fonts): primero el caché, y se actualiza en segundo plano
  e.respondWith(
    caches.match(req).then(cached => {
      const red = fetch(req).then(res => {
        if (res && (res.ok || res.type === 'opaque')) {
          const copia = res.clone();
          caches.open(CACHE).then(c => c.put(req, copia));
        }
        return res;
      }).catch(() => cached);
      return cached || red;
    })
  );
});
