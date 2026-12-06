const CACHE = 'pcg-v22-game-design-polish';
const ASSETS = [
  './',
  './index.html',
  './lobby.css',
  './icon.svg',
  './manifest.json',
  './shared/utils.js',
  './shared/shell.js',
  './shared/shell.css',
  './shared/init.js',
  './shared/variables.css',
  './english-game/index.html',
  './english-game/styles.css',
  './english-game/data.js',
  './english-game/model.js',
  './english-game/speech.js',
  './english-game/game.js',
  './kitchen-game/index.html',
  './kitchen-game/kitchen.html',
  './kitchen-game/ride.html',
  './kitchen-game/shared.js',
  './kitchen-game/shared.css',
  './kitchen-game/shop.css',
  './kitchen-game/shop.js',
  './kitchen-game/cook.css',
  './kitchen-game/cook.js',
  './kitchen-game/ride.css',
  './kitchen-game/ride.js',
  './bear-supermarket/index.html',
  './bear-supermarket/styles.css',
  './bear-supermarket/data.js',
  './bear-supermarket/renderer.js',
  './bear-supermarket/game.js',
  './coloring-game/index.html',
  './coloring-game/styles.css',
  './coloring-game/model.js',
  './coloring-game/game.js',
  './princess-dressup/index.html',
  './princess-dressup/font.css',
  './princess-dressup/assets/zcool-kuaile-subset.woff2',
  './princess-dressup/styles.css',
  './princess-dressup/data.js',
  './princess-dressup/renderer.js',
  './princess-dressup/game.js',
  './number-game/index.html',
  './number-game/styles.css',
  './number-game/model.js',
  './number-game/game.js',
  './offline.html',
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches
      .open(CACHE)
      .then((c) => c.addAll(ASSETS))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

// Stale-while-revalidate: serve cached immediately, fetch fresh in background
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;

  e.respondWith(
    caches.open(CACHE).then((cache) =>
      cache.match(e.request).then((cached) => {
        const fetchPromise = fetch(e.request)
          .then((response) => {
            if (response.ok) {
              cache.put(e.request, response.clone());
            }
            return response;
          })
          .catch(() => cached);

        // For navigation requests, show offline page if both cache and network fail
        if (e.request.mode === 'navigate') {
          return cached || fetchPromise.catch(() => cache.match('./offline.html'));
        }

        return cached || fetchPromise;
      }),
    ),
  );
});
