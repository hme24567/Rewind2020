// Offline shell + last-known game list. Images from Roblox's CDN are cached as they're seen.
const SHELL = 'rw-shell-v2', IMG = 'rw-img-v1', DATA = 'rw-data-v1';
const FILES = ['./', 'index.html', 'styles.css', 'app.js', 'boot.js', 'manifest.webmanifest', 'icons/mark.svg', 'icons/icon-192.png',
  'fonts/montserrat-latin-400-normal.woff2', 'fonts/montserrat-latin-500-normal.woff2', 'fonts/montserrat-latin-600-normal.woff2', 'fonts/montserrat-latin-700-normal.woff2', 'fonts/montserrat-latin-800-normal.woff2'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(SHELL).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => ![SHELL, IMG, DATA].includes(k)).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (url.hostname.endsWith('rbxcdn.com')) { // thumbnails: cache-first, capped
    e.respondWith(caches.open(IMG).then(async (c) => {
      const hit = await c.match(e.request); if (hit) return hit;
      const res = await fetch(e.request);
      c.put(e.request, res.clone()).then(() => c.keys()).then((ks) => { if (ks.length > 600) ks.slice(0, ks.length - 600).forEach((k) => c.delete(k)); });
      return res;
    }).catch(() => fetch(e.request)));
    return;
  }
  if (url.origin !== location.origin) return;
  if (url.pathname.endsWith('/api/catalog') || url.pathname.endsWith('/data/catalog.json')) { // network-first
    e.respondWith(fetch(e.request).then((res) => { if (res.ok) { const cl = res.clone(); caches.open(DATA).then((c) => c.put('catalog', cl)); } return res; })
      .catch(() => caches.open(DATA).then((c) => c.match('catalog')).then((r) => r || Response.error())));
    return;
  }
  if (url.pathname.includes('/api/')) return; // rooms etc: always live
  e.respondWith(fetch(e.request).then((res) => { if (res.ok) { const cl = res.clone(); caches.open(SHELL).then((c) => c.put(e.request, cl)); } return res; })
    .catch(() => caches.match(e.request).then((r) => r || caches.match('index.html'))));
});
