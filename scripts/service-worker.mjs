export function createServiceWorker(version, assets, assetHashes = {}, release = null) {
  return `const CACHE_PREFIX = 'radio-skola-react-v3-' + encodeURIComponent(self.registration.scope) + ':';
const CACHE = CACHE_PREFIX + ${JSON.stringify(version)};
const LEGACY_CACHE_PREFIX = 'radio-skola-react-v2-';
const ASSETS = ${JSON.stringify(assets)};
const ASSET_HASHES = ${JSON.stringify(assets.map(path => assetHashes[path] ?? null))};
const PRECACHED = new Set(ASSETS.map(path => new URL(path, self.registration.scope).href));
const BUILD_VERSION = ${JSON.stringify(version)};
const ASSET_PREFIX = new URL('./assets/', self.registration.scope).href;
const LEGACY_BANK_URL = new URL('./data/questions.json', self.registration.scope).href;
const clientVersions = new Map();
const CACHE_LOCK = CACHE_PREFIX + 'cleanup';
const UPDATE_LOCK = 'radio-skola-update:' + self.registration.scope;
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
async function matchesBuild(response, expected) {
  if (!response?.ok) return false;
  const bytes = await response.clone().arrayBuffer();
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
  return Array.from(digest, byte => byte.toString(16).padStart(2, "0")).join("") === expected;
}
async function precache() {
  const keys = await caches.keys();
  const previous = keys.reverse().find(key => key.startsWith(CACHE_PREFIX) && key !== CACHE);
  const destination = await caches.open(CACHE);
  try {
    // Check the whole download before writing, including reinstalls of the same version.
    const entries = await Promise.all(ASSETS.map(async (path, index) => {
      const request = new Request(new URL(path, self.registration.scope), {cache: "reload"});
      const expected = ASSET_HASHES[index];
      if (previous && expected && path !== "./" && !path.endsWith(".html")) {
        try {
          const cached = await caches.match(request, {cacheName: previous, ignoreVary: true});
          if (await matchesBuild(cached, expected)) return [request, cached];
        } catch {
          // A damaged entry can still be recovered from the network.
        }
      }
      const response = await fetch(request);
      if (!response.ok || (expected && !await matchesBuild(response, expected)))
        throw new Error("Offline asset integrity check failed for " + path);
      return [request, response];
    }));
    await Promise.all(entries.map(([request, response]) => destination.put(request, response)));
  } catch (error) {
    if (!keys.includes(CACHE)) await caches.delete(CACHE);
    throw error;
  }
}
self.addEventListener('install', event => {
  event.waitUntil(self.navigator.locks ? self.navigator.locks.request(CACHE_LOCK, precache) : precache());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    await removeUnusedCaches();
    await self.clients.claim();
  })());
});
self.addEventListener('message', event => {
  const type = event.data?.type;
  const reply = event.ports?.[0];
  if (reply && event.source?.url?.startsWith(self.registration.scope)) {
    if (type === 'CACHE_WORKER_VERSION') {
      reply.postMessage(BUILD_VERSION);
      return;
    }
    if (type === 'CACHE_WORKER_RELEASE') {
      reply.postMessage(${JSON.stringify(release)});
      return;
    }
    if (type === 'ACTIVATE_UPDATE') {
      event.waitUntil((async () => {
        if (self.navigator.locks) {
          const allowed = await self.navigator.locks.request(UPDATE_LOCK, {ifAvailable: true}, async lock => {
            if (!lock) return false;
            await self.skipWaiting();
            return true;
          });
          reply.postMessage(allowed);
          return;
        }
        const clients = await self.clients.matchAll({type: 'window', includeUncontrolled: true});
        const anotherTab = clients.some(client => client.id !== event.source.id &&
          new URL('.', client.url).href === self.registration.scope);
        if (!anotherTab) await self.skipWaiting();
        reply.postMessage(!anotherTab);
      })());
      return;
    }
  }
  if (type !== 'CACHE_CLIENT_VERSION' || !event.source?.id || typeof event.data.version !== 'string') return;
  clientVersions.set(event.source.id, event.data.version);
  event.waitUntil(removeUnusedCaches());
});
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.mode === 'navigate') {
    url.search = '';
    url.hash = '';
  }
  const cacheKey = request.mode === 'navigate' && PRECACHED.has(url.href) ? url.href : request;
  const legacyBank = request.mode !== 'navigate' && url.href === LEGACY_BANK_URL;
  const buildAsset = request.url.startsWith(ASSET_PREFIX);
  if (request.method !== 'GET' || (!PRECACHED.has(url.href) && !buildAsset && !legacyBank)) return;
  event.respondWith((async () => {
    const clientVersion = clientVersions.get(event.clientId);
    if (request.mode !== 'navigate' && clientVersion && clientVersion !== BUILD_VERSION) {
      const previous = await caches.match(cacheKey, {cacheName: CACHE_PREFIX + clientVersion, ignoreVary: true});
      if (previous) return previous;
      if (legacyBank) {
        const unscoped = await caches.match(request, {cacheName: LEGACY_CACHE_PREFIX + clientVersion, ignoreVary: true});
        if (unscoped) return unscoped;
      }
    }
    const current = await caches.open(CACHE);
    const cached = await current.match(cacheKey, {ignoreVary: true});
    if (cached) return cached;
    if (buildAsset || legacyBank) {
      const keys = await caches.keys();
      if (legacyBank) keys.reverse();
      for (const key of keys) {
        if (key === CACHE || (!key.startsWith(CACHE_PREFIX) && !key.startsWith(LEGACY_CACHE_PREFIX))) continue;
        const previous = await caches.match(request, {cacheName: key, ignoreVary: true});
        if (previous) return previous;
      }
    }
    return fetch(request);
  })());
});
`;
}
