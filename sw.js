
/* CHERNIKOVKA: LEGENDS 0.9.2
   Cache Update
   Obsidian Software Works */

const CACHE = 'osw-graphics-v1';

self.addEventListener('install', event => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();

    await Promise.all(
      keys.filter(key =>
        key.startsWith('osw-graphics-') &&
        key !== CACHE
      ).map(key => caches.delete(key))
    );

    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);

  if (request.method !== 'GET') return;
  if (url.origin !== self.location.origin) return;

  if (!url.href.startsWith(
    self.registration.scope
  )) return;

  if (!/\.(webp|png|jpg|jpeg|mp3)$/i.test(
    url.pathname
  )) return;

  if (request.headers.has('range')) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(request);

    if (cached) return cached;

    const response = await fetch(request);

    if (response.ok && response.status === 200) {
      try {
        await cache.put(
          request,
          response.clone()
        );
      } catch (e) {}
    }

    return response;
  })());
});
