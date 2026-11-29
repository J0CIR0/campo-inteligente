/**
 * Service Worker de CampoInteligente — Network-First con respaldo offline garantizado.
 */
const CACHE_NAME = 'campo-inteligente-v2';
const STATIC_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './assets/styles.css',
  './assets/vendor/leaflet/leaflet.css',
  './assets/vendor/leaflet/leaflet.js',
  './assets/bolivia-crop-faostat.js',
  './assets/crop-training.js',
  './assets/i18n.js',
  './assets/scz-data.js',
  './assets/scz-engines.js',
  './assets/charts.js',
  './assets/map-engine.js',
  './assets/offline-store.js',
  './assets/app.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(STATIC_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req).then((cached) => cached || caches.match('./index.html')))
  );
});
