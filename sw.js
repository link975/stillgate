const root = self.registration.scope;
const prefix = 'stillgate:' + root + ':';
const cacheName = prefix + '3.10.0-1';
const home = new URL('index.html', root).href;
const assets = [home, new URL('manifest.webmanifest', root).href, new URL('icon.png', root).href];
self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(cacheName);
  await cache.addAll(assets.map(url => new Request(url, {cache:'reload'})));
  await self.skipWaiting();
})()));
self.addEventListener('activate', event => event.waitUntil((async () => {
  for (const key of await caches.keys()) {
    if (key.startsWith(prefix) && key !== cacheName) await caches.delete(key);
  }
  await self.clients.claim();
})()));
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  url.search = ''; url.hash = '';
  const key = url.href === root ? home : url.href;
  if (!assets.includes(key)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    const saved = await cache.match(key);
    if (saved) return saved;
    const res = await fetch(req);
    if (res.ok) await cache.put(key, res.clone());
    return res;
  })());
});
