const scope = new URL(self.registration.scope);
const shell = scope.href;
const prefix = 'project-arcade-home-shell-';
const cacheName = prefix + 'v7';
const assets = [
  './install.js', './manifest.webmanifest', './arcade.css', './spotlight.js',
  './icons/project-arcade-logo.svg', './icons/project-arcade-192.png', './icons/project-arcade-512.png',
  './icons/project-arcade-maskable-512.png', './icons/project-arcade-apple-180.png',
  './art/arcade-build-2027.webp', './art/arcade-slice-2027.webp', './art/arcade-towns-2027.webp',
  './art/arcade-tide-2027.webp', './art/arcade-mini-2027.webp', './art/arcade-step-2027.webp',
  './art/arcade-utarsim-2027.webp', './art/arcade-space-2027.webp', './art/arcade-fireworks-2027.webp',
  './art/arcade-local-2027.webp', './art/arcade-vote-2027.webp', './art/project-arcade-og-2027.jpg',
].map(path => new URL(path, scope).href);

self.addEventListener('install', event => {
  const resources = [shell, ...assets].map(url => new Request(url, { cache: 'reload' }));
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(resources)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith(prefix) && name !== cacheName) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});
async function networkFirst(request, key) {
  try {
    const response = await fetch(request);
    if (response.ok && !response.redirected) {
      const copy = response.clone();
      try {
        await (await caches.open(cacheName)).put(key, copy);
      } catch { /* Storage limits must not prevent online use. */ }
    }
    return response;
  } catch {
    return (await (await caches.open(cacheName)).match(key)) || Response.error();
  }
}
self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (request.mode === 'navigate' && url.origin === scope.origin &&
      (url.pathname === scope.pathname || url.pathname === scope.pathname + 'index.html')) {
    event.respondWith(networkFirst(request, shell));
  } else if (assets.includes(url.href)) {
    event.respondWith(networkFirst(request, url.href));
  }
});
