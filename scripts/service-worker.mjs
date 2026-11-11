export function createServiceWorker(version, assets) {
  return `const CACHE = 'radio-skola-react-v2-${version}';
const CACHE_PREFIX = 'radio-skola-react-v2-';
const ASSETS = ${JSON.stringify(assets)};
const PRECACHED = new Set(ASSETS.map(path => new URL(path, self.registration.scope).href));
const ASSET_PREFIX = new URL('./assets/', self.registration.scope).href;
const clientVersions = new Map();
const CACHE_LOCK = '9a-radio-skola-cache';
async function removeUnusedCaches() {
  if (!self.navigator.locks) return;
  return self.navigator.locks.request(CACHE_LOCK, async () => {
    if (self.registration.installing || self.registration.waiting) return;
    const clients = (await self.clients.matchAll({type: 'window', includeUncontrolled: true}))
      .filter(client => client.url.startsWith(self.registration.scope));
    const keys = await caches.keys();
    const required = new Set([CACHE]);
    for (const client of clients) {
      const version = clientVersions.get(client.id);
      if (!version || !keys.includes(CACHE_PREFIX + version)) return;
      required.add(CACHE_PREFIX + version);
    }
    await Promise.all(keys.filter(key => key.startsWith(CACHE_PREFIX) && !required.has(key)).map(key => caches.delete(key)));
  });
}
self.addEventListener('install', event => {
  const precache = () => caches.open(CACHE).then(cache => cache.addAll(ASSETS));
  event.waitUntil(self.navigator.locks ? self.navigator.locks.request(CACHE_LOCK, precache) : precache());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    await removeUnusedCaches();
    await self.clients.claim();
  })());
});
self.addEventListener('message', event => {
  if (event.data?.type !== 'CACHE_CLIENT_VERSION' || !event.source?.id || typeof event.data.version !== 'string') return;
  clientVersions.set(event.source.id, event.data.version);
  event.waitUntil(removeUnusedCaches());
});
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.mode === 'navigate') url.search = '';
  const cacheKey = request.mode === 'navigate' && PRECACHED.has(url.href) ? url.href : request;
  if (request.method !== 'GET' || (!PRECACHED.has(url.href) && !request.url.startsWith(ASSET_PREFIX))) return;
  event.respondWith((async () => {
    const current = await caches.open(CACHE);
    const cached = await current.match(cacheKey, {ignoreVary: true});
    if (cached) return cached;
    if (request.url.startsWith(ASSET_PREFIX)) {
      const keys = await caches.keys();
      for (const key of keys.filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE)) {
        const old = await caches.open(key);
        const previous = await old.match(request, {ignoreVary: true});
        if (previous) return previous;
      }
    }
    return fetch(request);
  })());
});
`;
}
