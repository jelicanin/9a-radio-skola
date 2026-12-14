import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { createHash, webcrypto } from "node:crypto";
import { createServiceWorker } from "../scripts/service-worker.mjs";
import { OPERATING_GUIDE_FILE, PRACTICE_PAGE_FILES } from "../src/navigation.mjs";

const standalonePages = ["o-projektu.html", OPERATING_GUIDE_FILE, ...Object.values(PRACTICE_PAGE_FILES)];
const scope = "https://example.test/app/";
const scopedKey = (version, url = scope) => `radio-skola-react-v3-${encodeURIComponent(url)}:${version}`;
const legacyKey = (version) => `radio-skola-react-v2-${version}`;

function worker({ release, clients = [], oldAsset = false, currentPage = false, installing = false, waiting = false, busyUpdateLock = false, locksAvailable = true, extraCaches = [], bankResponses = {} } = {}) {
  const handlers = {};
  const calls = [];
  const cacheNames = [scopedKey("old"), scopedKey("new"), "unrelated-cache", ...extraCaches];
  const oldResponse = { body: "old asset" };
  const oldApp = { body: "old app" };
  const caches = {
    async open(name) {
      return {
        async put(request) {
          assert.equal(request.cache, "reload");
          assert.ok(request.url.startsWith(scope));
          if (request.url === scope) calls.push("precache");
        },
        async match(request) {
          const bank = bankResponses[name]?.[request.url];
          if (bank) return bank;
          if (name === scopedKey("old") && request.url === scope + "assets/app.js") return oldApp;
          if (
            oldAsset &&
            name === (oldAsset === "legacy" ? legacyKey("old") : scopedKey("old")) &&
            request.url.endsWith("/assets/old.js")
          )
            return oldResponse;
          if (
            currentPage &&
            name === scopedKey("new") &&
            ["", ...standalonePages].some((file) => (request.url ?? request) === `https://example.test/app/${file}`)
          )
            return oldResponse;
          return undefined;
        },
      };
    },
    async match(request, { cacheName }) {
      return (await this.open(cacheName)).match(request);
    },
    async keys() {
      return cacheNames;
    },
    async delete(name) {
      calls.push(`delete:${name}`);
    },
  };
  const self = {
    registration: { scope, installing: installing ? {} : null, waiting: waiting ? {} : null },
    navigator: { locks: locksAvailable ? { request: async (_name, options, callback) =>
      callback ? callback(busyUpdateLock ? null : {}) : options()
    } : undefined },
    clients: {
      async matchAll() {
        return clients;
      },
      async claim() {
        calls.push("claim");
      },
    },
    async skipWaiting() {
      calls.push("skipWaiting");
    },
    addEventListener(type, handler) {
      handlers[type] = handler;
    },
  };
  vm.runInNewContext(createServiceWorker("new", ["./", ...standalonePages.map((page) => `./${page}`), "./assets/app.js"], {}, release), {
    self,
    caches,
    URL,
    Request,
    Set,
    Map,
    Promise,
    fetch: async () => new Response("network"),
  });
  return { handlers, calls, oldResponse, oldApp };
}

async function lifecycle(handler) {
  let promise;
  handler({
    waitUntil(value) {
      promise = value;
    },
  });
  await promise;
}

test("updates reuse verified assets only from the same scope and reload changed or damaged files", async () => {
  const cached = new Map([
    ["assets/questions.json", "unchanged"], ["assets/app.js", "old code"], ["assets/data.js", "damaged"],
  ]);
  const expected = {
    "./assets/questions.json": "unchanged", "./assets/app.js": "new code",
    "./assets/data.js": "valid", "./assets/new.js": "new",
  };
  const hashes = Object.fromEntries(Object.entries(expected).map(([file, value]) =>
    [file, createHash("sha256").update(value).digest("hex")]));
  const stored = new Map(), fetched = [];
  const destination = {
    async put(request, response) { stored.set(request.url, await response.text()); },
  };
  const caches = {
    async keys() { return [scopedKey("old"), scopedKey("other", scope + "sibling/")]; },
    async open(name) { assert.equal(name, scopedKey("new")); return destination; },
    async match(request, { cacheName }) {
      assert.equal(cacheName, scopedKey("old"));
      const body = cached.get(request.url.slice(scope.length));
      return body && new Response(body);
    },
  };
  const handlers = {};
  const self = {
    registration: { scope }, navigator: {},
    addEventListener(type, handler) { handlers[type] = handler; },
  };
  vm.runInNewContext(createServiceWorker("new", ["./", ...Object.keys(hashes)], hashes), {
    self, caches, URL, Request, crypto: webcrypto,
    async fetch(request) {
      fetched.push(request.url);
      return new Response(expected[request.url.replace(scope, "./")] ?? "home");
    },
  });
  await lifecycle(handlers.install);
  assert.equal(stored.get(scope + "assets/questions.json"), "unchanged");
  assert.equal(stored.get(scope + "assets/app.js"), "new code");
  assert.deepEqual(fetched.sort(), [scope, scope + "assets/app.js", scope + "assets/data.js", scope + "assets/new.js"]);
});

test("a failed installation removes only the incomplete new cache", async () => {
  const handlers = {};
  const self = {
    registration: { scope }, navigator: {},
    addEventListener(type, handler) { handlers[type] = handler; },
  };
  const removed = [];
  const keys = [scopedKey("old")];
  const caches = {
    async keys() { return [...keys]; },
    async open() { return {}; },
    async delete(key) { removed.push(key); },
  };
  vm.runInNewContext(createServiceWorker("new", ["./"]), {
    self, caches, URL, Request, fetch: async () => { throw new Error("offline"); },
  });
  await assert.rejects(lifecycle(handlers.install), /offline/);
  assert.deepEqual(removed, [scopedKey("new")]);
  keys.push(scopedKey("new"));
  await assert.rejects(lifecycle(handlers.install), /offline/);
  assert.deepEqual(removed, [scopedKey("new")]);
});

test("updates wait for older clients after offline files are cached", async () => {
  const { handlers, calls } = worker();
  await lifecycle(handlers.install);
  assert.deepEqual(calls, ["precache"]);
});

async function clientVersion(handler, id, version) {
  let promise;
  handler({ data: { type: "CACHE_CLIENT_VERSION", version }, source: { id }, waitUntil(value) { promise = value; } });
  await promise;
}

function sendWorkerMessage(handler, type, url = scope) {
  let response;
  let work;
  handler({
    data: { type },
    source: { id: "current", url },
    ports: [{ postMessage(value) { response = value; } }],
    waitUntil(value) { work = value; },
  });
  return Promise.resolve(work).then(() => response);
}

test("without Web Locks an update waits for another app tab to close", async () => {
  const clients = [{ id: "study", url: scope + "?prikaz=sesija" }];
  const { handlers, calls } = worker({ clients, locksAvailable: false });
  assert.equal(await sendWorkerMessage(handlers.message, "ACTIVATE_UPDATE"), false);
  assert.deepEqual(calls, []);
  clients.pop();
  assert.equal(await sendWorkerMessage(handlers.message, "ACTIVATE_UPDATE"), true);
  assert.deepEqual(calls, ["skipWaiting"]);
});

test("the shared session lock prevents activation even after an in-app URL change", async () => {
  const clients = [{ id: "study", url: scope + "?nacin=ucenje" }];
  const { handlers, calls } = worker({ clients, busyUpdateLock: true });
  assert.equal(await sendWorkerMessage(handlers.message, "ACTIVATE_UPDATE"), false);
  assert.deepEqual(calls, []);
});

test("only in-scope clients can read the pending release without activating it", async () => {
  const { handlers, calls } = worker({ release: "0.3.0-rc.1" });
  assert.equal(await sendWorkerMessage(handlers.message, "CACHE_WORKER_RELEASE"), "0.3.0-rc.1");
  assert.equal(await sendWorkerMessage(handlers.message, "CACHE_WORKER_RELEASE", "https://example.test/other/"), undefined);
  assert.equal(await sendWorkerMessage(worker().handlers.message, "CACHE_WORKER_RELEASE"), null);
  assert.deepEqual(calls, []);
});

test("activation and build identification are scoped to the app", async () => {
  const clients = [{ id: "preview", url: scope + "nested/?prikaz=sesija" }];
  const { handlers, calls } = worker({ clients });
  assert.equal(await sendWorkerMessage(handlers.message, "CACHE_WORKER_VERSION"), "new");
  assert.equal(await sendWorkerMessage(handlers.message, "ACTIVATE_UPDATE", "https://example.test/other/"), undefined);
  assert.equal(await sendWorkerMessage(handlers.message, "ACTIVATE_UPDATE"), true);
  assert.deepEqual(calls, ["skipWaiting"]);
});

test("an older open page reads the app script from its own cache", async () => {
  const { handlers, oldApp } = worker({ clients: [{ id: "old", url: scope }] });
  await clientVersion(handlers.message, "old", "old");
  let response;
  handlers.fetch({
    clientId: "old",
    request: { method: "GET", url: scope + "assets/app.js" },
    respondWith(value) { response = value; },
  });
  assert.equal(await response, oldApp);
});

test("a restarted worker serves the exact old bank named by the page without a client announcement", async () => {
  const url = scope + "assets/questions-old.json";
  const oldBank = { body: "old question bank" };
  const { handlers } = worker({ bankResponses: {
    [scopedKey("old")]: { [url]: oldBank },
    [scopedKey("new")]: { [scope + "assets/questions-new.json"]: { body: "new question bank" } },
  } });
  let response;
  handlers.fetch({
    clientId: "old",
    request: { method: "GET", url },
    respondWith(value) { response = value; },
  });
  assert.equal(await response, oldBank);
});

test("an older unversioned build can still fetch its cached bank during the upgrade", async () => {
  const url = scope + "data/questions.json";
  const oldBank = { body: "legacy question bank" };
  const { handlers } = worker({
    extraCaches: [legacyKey("first-release")],
    bankResponses: { [legacyKey("first-release")]: { [url]: oldBank } },
  });
  let response;
  handlers.fetch({
    clientId: "old",
    request: { method: "GET", url },
    respondWith(value) { response = value; },
  });
  assert.equal(await response, oldBank);
});

test("a current page can trigger safe cleanup once old pages are gone", async () => {
  const { handlers, calls } = worker({ clients: [{ id: "current", url: "https://example.test/app/" }] });
  await clientVersion(handlers.message, "current", "new");
  assert.deepEqual(calls, [`delete:${scopedKey("old")}`]);
});

test("a page that cannot identify its version prevents cleanup", async () => {
  const { handlers, calls } = worker({ clients: [{ id: "current", url: "https://example.test/app/" }, { id: "legacy", url: "https://example.test/app/" }] });
  await clientVersion(handlers.message, "current", "new");
  assert.deepEqual(calls, []);
});

test("cleanup does not delete caches while an update is installing", async () => {
  const { handlers, calls } = worker({ clients: [{ id: "current", url: "https://example.test/app/" }], installing: true });
  await clientVersion(handlers.message, "current", "new");
  assert.deepEqual(calls, []);
});

test("cleanup keeps the cache required by an older page until it closes", async () => {
  const clients = [{ id: "current", url: "https://example.test/app/" }, { id: "old", url: "https://example.test/app/" }];
  const { handlers, calls } = worker({ clients });
  await clientVersion(handlers.message, "old", "old");
  await clientVersion(handlers.message, "current", "new");
  assert.deepEqual(calls, []);
  clients.pop();
  await clientVersion(handlers.message, "current", "new");
  assert.deepEqual(calls, [`delete:${scopedKey("old")}`]);
});

test("a waiting update also prevents cleanup", async () => {
  const { handlers, calls } = worker({ clients: [{ id: "current", url: "https://example.test/app/" }], waiting: true });
  await clientVersion(handlers.message, "current", "new");
  assert.deepEqual(calls, []);
});

test("old cached assets remain available while another page is open", async () => {
  const { handlers, calls, oldResponse } = worker({
    clients: [{ id: "legacy", url: "https://example.test/app/" }],
    oldAsset: true,
  });
  await lifecycle(handlers.activate);
  assert.deepEqual(calls, ["claim"]);
  let response;
  handlers.fetch({
    request: { method: "GET", url: "https://example.test/app/assets/old.js" },
    respondWith(value) {
      response = value;
    },
  });
  assert.equal(await response, oldResponse);
});

test("old application caches are removed when no pages remain", async () => {
  const { handlers, calls } = worker();
  await lifecycle(handlers.activate);
  assert.deepEqual(calls, [`delete:${scopedKey("old")}`, "claim"]);
});

test("activation removes older caches only in its own registration scope", async () => {
  const siblingScope = "https://example.test/pregled/previous/";
  const siblingCaches = [scopedKey("new", siblingScope), scopedKey("new", scope + "nested/")];
  const { handlers, calls } = worker({
    extraCaches: [...siblingCaches, legacyKey("old")],
    clients: [{ id: "sibling", url: siblingScope }],
  });
  await lifecycle(handlers.activate);
  assert.deepEqual(calls, [`delete:${scopedKey("old")}`, "claim"]);
});

test("updated workers can read exact hashed assets from legacy caches", async () => {
  const { handlers, oldResponse } = worker({ oldAsset: "legacy", extraCaches: [legacyKey("old")] });
  let response;
  handlers.fetch({
    request: { method: "GET", url: scope + "assets/old.js" },
    respondWith(value) { response = value; },
  });
  assert.equal(await response, oldResponse);
});

test("a previously cached page is available without a network request", async () => {
  const { handlers, oldResponse } = worker({ currentPage: true });
  let response;
  handlers.fetch({
    request: { method: "GET", url: "https://example.test/app/" },
    respondWith(value) {
      response = value;
    },
  });
  assert.equal(await response, oldResponse);
});

test("a cached page opens offline with a tracking query", async () => {
  const { handlers, oldResponse } = worker({ currentPage: true });
  let response;
  handlers.fetch({
    request: { method: "GET", mode: "navigate", url: "https://example.test/app/?utm_source=reference" },
    respondWith(value) { response = value; },
  });
  assert.ok(response);
  assert.equal(await response, oldResponse);
});

test("a query on an unlisted navigation is not intercepted", () => {
  const { handlers } = worker({ currentPage: true });
  let response;
  handlers.fetch({
    request: { method: "GET", mode: "navigate", url: "https://example.test/other/?x=1" },
    respondWith(value) { response = value; },
  });
  assert.equal(response, undefined);
});

for (const page of standalonePages) {
  test(`${page} opens from cache with a query`, async () => {
    const { handlers, oldResponse } = worker({ currentPage: true });
    let response;
    handlers.fetch({
      request: { method: "GET", mode: "navigate", url: `https://example.test/app/${page}?x=1` },
      respondWith(value) { response = value; },
    });
    assert.equal(await response, oldResponse);
  });
}

test("a chapter link with a query resolves to the cached guide", async () => {
  const { handlers, oldResponse } = worker({ currentPage: true });
  let response;
  handlers.fetch({
    request: { method: "GET", mode: "navigate", url: `https://example.test/app/${OPERATING_GUIDE_FILE}?x=1#prva-veza` },
    respondWith(value) { response = value; },
  });
  assert.equal(await response, oldResponse);
});

test("a successful HTTP response with the wrong script cannot replace the working build", async () => {
  const handlers = {};
  const self = {
    registration: { scope }, navigator: {},
    addEventListener(type, handler) { handlers[type] = handler; },
  };
  const path = "./assets/app.js";
  const hash = createHash("sha256").update("new code").digest("hex");
  const removed = [];
  const caches = {
    async keys() { return [scopedKey("old")]; },
    async match() { return new Response("old code"); },
    async open() { return { async put() {} }; },
    async delete(key) { removed.push(key); },
  };
  let body = "<html>Unavailable</html>";
  vm.runInNewContext(createServiceWorker("new", [path], { [path]: hash }), {
    self, caches, URL, Request, crypto: webcrypto, fetch: async () => new Response(body),
  });
  await assert.rejects(lifecycle(handlers.install), /integrity/i);
  body = "old code";
  await assert.rejects(lifecycle(handlers.install), /integrity/i);
  body = "new code";
  await lifecycle(handlers.install);
  assert.deepEqual(removed, [scopedKey("new"), scopedKey("new")]);
});
