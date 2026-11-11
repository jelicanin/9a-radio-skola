import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { createServiceWorker } from "../scripts/service-worker.mjs";

function worker({ clients = [], oldAsset = false, currentPage = false, installing = false, waiting = false } = {}) {
  const handlers = {};
  const calls = [];
  const cacheNames = ["radio-skola-react-v2-old", "radio-skola-react-v2-new", "unrelated-cache"];
  const oldResponse = { body: "old asset" };
  const caches = {
    async open(name) {
      return {
        async addAll() {
          calls.push("precache");
        },
        async match(request) {
          if (
            oldAsset &&
            name.endsWith("-old") &&
            request.url.endsWith("/assets/old.js")
          )
            return oldResponse;
          if (
            currentPage &&
            name.endsWith("-new") &&
            ["https://example.test/app/", "https://example.test/app/o-projektu.html"].includes(request.url ?? request)
          )
            return oldResponse;
          return undefined;
        },
      };
    },
    async keys() {
      return cacheNames;
    },
    async delete(name) {
      calls.push(`delete:${name}`);
    },
  };
  const self = {
    registration: { scope: "https://example.test/app/", installing: installing ? {} : null, waiting: waiting ? {} : null },
    navigator: { locks: { request: async (_name, callback) => callback() } },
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
  vm.runInNewContext(createServiceWorker("new", ["./", "./o-projektu.html", "./assets/app.js"]), {
    self,
    caches,
    URL,
    Set,
    Map,
    Promise,
    fetch: async () => ({ body: "network" }),
  });
  return { handlers, calls, oldResponse };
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

test("a current page can trigger safe cleanup once old pages are gone", async () => {
  const { handlers, calls } = worker({ clients: [{ id: "current", url: "https://example.test/app/" }] });
  await clientVersion(handlers.message, "current", "new");
  assert.deepEqual(calls, ["delete:radio-skola-react-v2-old"]);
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
  assert.deepEqual(calls, ["delete:radio-skola-react-v2-old"]);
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
  assert.deepEqual(calls, ["delete:radio-skola-react-v2-old", "claim"]);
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
    request: { method: "GET", mode: "navigate", url: "https://example.test/app/?utm_source=chatgpt.com" },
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

test("the about page opens from cache with a query", async () => {
  const { handlers, oldResponse } = worker({ currentPage: true });
  let response;
  handlers.fetch({
    request: { method: "GET", mode: "navigate", url: "https://example.test/app/o-projektu.html?x=1" },
    respondWith(value) { response = value; },
  });
  assert.equal(await response, oldResponse);
});
