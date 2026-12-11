/* Keeps a copy of the app on the phone so it opens instantly, even with no signal.
   It shows the saved copy right away and quietly downloads any update for next time. */
var CACHE = 'rte-clock-v65';
var FILES = ['./', './index.html', './manifest.webmanifest', './icon.svg', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES.map(function (f) { return new Request(f, { cache: 'reload' }); })); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;                                    // saves to the sheet always go straight through
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;                     // Google Maps, guides, the sheet connection
  e.respondWith(caches.open(CACHE).then(function (c) {
    var key = req.mode === 'navigate' ? './index.html' : req;
    return c.match(key).then(function (hit) {
      var fresh = fetch(req).then(function (res) {
        if (res && res.ok) c.put(key, res.clone());
        return res;
      }).catch(function () { return hit; });
      return hit || fresh;
    });
  }));
});
