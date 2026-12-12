const CACHE = 'pcg-v27-playhouse';
const ASSETS = [
  './',
  './index.html',
  './lobby.css',
  './shared/art/book.webp',
  './shared/art/cup.webp',
  './shared/art/house.webp',
  './shared/art/meadow.webp',
  './shared/art/sun.webp',
  './shared/art/titles.woff2',
  './shared/covers/bear.webp',
  './shared/covers/coloring.webp',
  './shared/covers/english.webp',
  './shared/covers/kitchen.webp',
  './shared/covers/number.webp',
  './shared/covers/princess.webp',
  './icon.svg',
  './manifest.json',
  './shared/utils.js',
  './shared/shell.js',
  './shared/shell.css',
  './shared/init.js',
  './shared/variables.css',
  './shared/titles.css',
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
  './kitchen-game/food.webp',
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
  './princess-dressup/assets/room.webp',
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

// Stale-while-revalidate for same-origin GET requests, with reliable offline navigation fallback
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const reqUrl = new URL(e.request.url);
  if (reqUrl.origin !== self.location.origin) return;

  e.respondWith(
    caches.open(CACHE).then((cache) =>
      cache.match(e.request).then((cached) => {
        const networkFetch = fetch(e.request).then((response) => {
          if (response && response.ok && response.type === 'basic') {
            cache.put(e.request, response.clone());
          }
          return response;
        });

        if (cached) {
          // Revalidate in background without causing unhandled rejection when offline
          networkFetch.catch(() => {});
          return cached;
        }

        if (e.request.mode === 'navigate') {
          return networkFetch.catch(() => cache.match('./offline.html'));
        }

        return networkFetch;
      }),
    ),
  );
});
