const scope = new URL(self.registration.scope);
const shell = scope.href;
const prefix = 'project-arcade-home-shell-';
const cacheName = prefix + 'v5';
const assets = [
  './install.js', './manifest.webmanifest',
  './icons/project-arcade-logo.svg', './icons/project-arcade-192.png', './icons/project-arcade-512.png',
  './icons/project-arcade-maskable-512.png', './icons/project-arcade-apple-180.png',
  './art/gameon-town-play.webp', './art/steplocal-workspace.webp',
  './art/tide-chime-play.webp', './art/ministep-foxwood.webp',
  './art/step-workspace.webp', './art/numvote-response-field.webp', './art/hero-slice-city-play.webp',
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
