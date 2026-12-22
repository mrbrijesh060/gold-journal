// Offline cache. App update karne ke baad VERSION badhaiye (v2, v3...) taaki phone naya code le.
const VERSION = 'gold-journal-v15';
const FILES = ['./', 'index.html', 'style.css', 'app.js', 'i18n.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'logo-96.png'];
// cache: 'reload' / 'no-cache' = browser ki purani (HTTP cache) copy nahi, server se taaza file lo.
// Warna GitHub ki 10 minute wali caching ki wajah se update ke baad purani-nayi files mix ho sakti hain.
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'}))))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const own = new URL(e.request.url).origin === self.location.origin;
  // Network pehle (naya update mile), na mile to cache (offline)
  e.respondWith((own ? fetch(e.request.url, {cache: 'no-cache'}) : fetch(e.request))
    .then(r => { if (r.ok) { const copy = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); } return r; })
    .catch(() => caches.match(e.request, {ignoreSearch: true}).then(m => m || caches.match('./'))));
});
