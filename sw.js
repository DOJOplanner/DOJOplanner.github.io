/* DOJO Planner – werkt ook zonder internet */
const V = '3.11-202612161409';
const CACHE = 'dojo-' + V;
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'config.js?v=' + V, 'app/app.css?v=' + V, 'app/methode.js?v=' + V, 'app/logic.js?v=' + V, 'app/xlsx.js?v=' + V, 'app/sync.js?v=' + V, 'app/app.js?v=' + V,
  'app/dojo.png', 'app/icon-192.png', 'app/icon-512.png', 'app/icon-maskable-512.png',
  'app/fonts/inter-latin-400-normal.woff2', 'app/fonts/inter-latin-500-normal.woff2', 'app/fonts/inter-latin-600-normal.woff2', 'app/fonts/inter-latin-700-normal.woff2'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // GitHub altijd via internet
  if (e.request.mode === 'navigate') {
    // pagina: eerst internet (nieuwste versie), anders uit de cache
    e.respondWith(fetch(e.request.url, { cache: 'no-cache', credentials: 'same-origin' }).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put('index.html', c)); return r; }).catch(() => caches.match('index.html')));
    return;
  }
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
