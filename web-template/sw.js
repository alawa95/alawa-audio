/* Alawa Audio — fonctionnement hors ligne. Changer VERSION à chaque mise à jour (v3 = moteur Rubber Band, v4 = playlist gardée sur téléphone, v5 = limite 1 heure, 1.1.2). */
var VERSION = 'alawa-audio-v5';
var FILES = ['./', 'index.html', 'manifest.webmanifest', 'vendor/Tone.js', 'vendor/rubberband/rb-bundle.js', 'fonts/fonts.css',
  'fonts/f0.woff2', 'fonts/f1.woff2', 'fonts/f2.woff2', 'fonts/f3.woff2', 'fonts/f4.woff2', 'fonts/f5.woff2',
  'fonts/f6.woff2', 'fonts/f7.woff2', 'fonts/f8.woff2', 'fonts/f9.woff2', 'fonts/f10.woff2', 'fonts/f11.woff2',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(function (r) { return r || fetch(e.request); }));
});
