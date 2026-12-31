// Network first so updates show up; the cache is only the offline fallback.
var CACHE = 'madrasah-ceria-v22';
var FILES = ['./', 'index.html', 'style.css', 'world.js', 'levels.js', 'themes.js', 'banks-more.js', 'muhammadiyah.js', 'data.js', 'game.js', 'vendor/three.min.js',
  'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }));
});

self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(function (res) {
    var copy = res.clone();
    caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
    return res;
  }).catch(function () { return caches.match(e.request); }));
});
