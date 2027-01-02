const scope = new URL(self.registration.scope);
const shell = scope.href;
const prefix = 'project-arcade-home-shell-';
const cacheName = prefix + 'v11';
const assets = [
  './install.js', './manifest.webmanifest', './arcade.css', './spotlight.js',
  './icons/project-arcade-logo.svg', './icons/project-arcade-192.png', './icons/project-arcade-512.png',
  './icons/project-arcade-maskable-512.png', './icons/project-arcade-apple-180.png',
  './art/arcade-build-2027.webp', './art/arcade-slice-2027.webp', './art/arcade-towns-2027.webp',
  './art/arcade-tide-2027.webp', './art/arcade-mini-2027.webp', './art/arcade-step-demo-2027.webp',
  './art/arcade-space-2027.webp', './art/arcade-fireworks-2027.webp',
  './art/arcade-local-2027.webp', './art/arcade-vote-demo-2027.webp', './art/project-arcade-og-10-2027.jpg',
  './art/step-demo-teacher.webp',
  './art/step-demo-review.webp',
  './art/step-demo-student.webp',
  './art/vote-demo-teacher.webp',
  './art/vote-demo-student.webp',
  './art/vote-demo-present.webp',
].map(path => new URL(path, scope).href);

self.addEventListener('install', event => {
  const resources = [shell, ...assets].map(url => new Request(url, { cache: 'reload' }));
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(resources)).then(() => self.skipWaiting()));
});
async function pruneOldShells() {
  for (const name of await caches.keys()) {
    if (name.startsWith(prefix) && name !== cacheName) await caches.delete(name);
  }
}
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    await pruneOldShells();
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
    // An older worker may have finished an in-flight navigation just after
    // activation and recreated its old shell. Prune again on the new worker's
    // completed navigation, without touching any other app's caches or data.
    event.respondWith(networkFirst(request, shell).then(async response => {
      await pruneOldShells().catch(() => {});
      return response;
    }));
  } else if (assets.includes(url.href)) {
    event.respondWith(networkFirst(request, url.href));
  }
});
