import { expect, test as base } from "@playwright/test";
import { createHash } from "node:crypto";
import { cp, mkdtemp, readFile, rename, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { preview } from "vite";
import { createServiceWorker } from "../../scripts/service-worker.mjs";

// Use a separate origin per test so replacing a release cannot affect other browser tests.
const test = base.extend({
  site: async ({}, use) => {
    const root = await mkdtemp(join(tmpdir(), "radio-update-"));
    const dir = join(root, "app");
    let server;
    try {
      await cp("dist", dir, { recursive: true });
      server = await preview({
        configFile: false, appType: "mpa", build: { outDir: dir },
        preview: { host: "127.0.0.1", port: 0, strictPort: true, headers: { "Cache-Control": "no-cache" } },
      });
      await use({ url: "http://127.0.0.1:" + server.httpServer.address().port + "/", dir, root });
    } finally {
      await server?.close();
      await rm(root, { recursive: true, force: true });
    }
  },
});

// Change only the build identity and the advertised release, preserving asset verification.
async function offerUpdate(dir, loaded, release = "9.8.7-rc.1") {
  const script = await readFile(join(dir, "sw.js"), "utf8");
  const assets = JSON.parse(script.match(/^const ASSETS = (\[.*\]);$/m)[1]);
  const hashes = {};
  const next = "fedcba9876543210";
  for (const asset of assets) {
    if (asset === "./") continue;
    const file = join(dir, asset);
    if (asset.endsWith(".html")) {
      const html = await readFile(file, "utf8");
      await writeFile(file, html.replace(loaded, next));
    }
    hashes[asset] = createHash("sha256").update(await readFile(file)).digest("hex");
  }
  hashes["./"] = hashes["./index.html"];
  await writeFile(join(dir, "sw.js"), createServiceWorker(next, assets, hashes, release));
  return next;
}

const press = (page, name) => page.getByRole("button", { name, exact: true }).click();
const check = page => press(page, "Provjeri ažuriranje");
const ready = page => page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
const latest = "Učitana je najnovija verzija.";

test("a failed first registration can be retried without reloading and supports offline startup", async ({ page, context, site }) => {
  const worker = join(site.dir, "sw.js");
  const hidden = join(site.root, "missing");
  await rename(worker, hidden);
  await page.goto(site.url + "o-projektu.html");
  await press(page, "Izbornik");
  await check(page);
  await expect(page.getByText("Ažuriranje trenutačno nije moguće provjeriti.")).toBeVisible();
  await rename(hidden, worker);
  await check(page);
  await expect(page.getByText(latest)).toBeVisible();
  await ready(page);
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole("main").getByText("Verzija aplikacije", { exact: true })).toBeVisible();
});

async function pendingExam(page, site) {
  await page.goto(site.url + "?nacin=ispit");
  await ready(page);
  await press(page, "Pokreni probni ispit");
  await press(page, "Započni područje");
  await page.locator("button[data-variant=answer]").first().click();
  await press(page, "Izbornik");
  const build = await page.locator("meta[name=app-cache-version]").getAttribute("content");
  await offerUpdate(site.dir, build);
  await check(page);
  await expect(page.getByText(/Dostupna je verzija 9\.8\.7-rc\.1/)).toBeVisible();
  return build;
}

test("a deferred update survives offline checks and visibility changes", async ({ page, context, site }) => {
  await pendingExam(page, site);
  await context.setOffline(true);
  await check(page);
  await expect(page.getByText(/potrebna je internetska veza/)).toBeVisible();
  await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  await expect(page.getByText(/Dostupna je verzija 9\.8\.7-rc\.1\. Učitat će se čim to bude moguće bez prekida rada\./)).toBeVisible();
  await press(page, "Zatvori");
  await expect(page.locator("button[data-variant=answer][aria-pressed=true]")).toHaveCount(1);
});

test("checking again during an exam discards a withdrawn update", async ({ page, site }) => {
  const initial = await pendingExam(page, site);
  await cp("dist", site.dir, { recursive: true });
  await check(page);
  await expect(page.getByText(latest)).toBeVisible();
  await expect(page.getByText(/Dostupna je verzija/)).toHaveCount(0);
  await expect(page.locator("meta[name=app-cache-version]")).toHaveAttribute("content", initial);
  // Browsers may keep a replacement worker waiting even when it matches the page.
  const offered = await page.evaluate(async () => {
    const { waiting, active } = await navigator.serviceWorker.ready;
    const { port1, port2 } = new MessageChannel();
    const response = new Promise(resolve => { port1.onmessage = event => resolve(event.data); });
    (waiting ?? active).postMessage({ type: "CACHE_WORKER_VERSION" }, [port2]);
    return response;
  });
  expect(offered).toBe(initial);
  await press(page, "Zatvori");
  await expect(page.locator("button[data-variant=answer][aria-pressed=true]")).toHaveCount(1);
});

test("manual activation on About loads a different build even with the same public label", async ({ page, site }) => {
  await page.goto(site.url + "o-projektu.html");
  await ready(page);
  await press(page, "Izbornik");
  const id = page.locator("meta[name=app-cache-version]");
  const label = await page.evaluate(() => document.querySelector("meta[name=app-release-version], meta[name=app-candidate-version]")?.content ?? null);
  const next = await offerUpdate(site.dir, await id.getAttribute("content"), label);
  await check(page);
  await expect(id).toHaveAttribute("content", next);
  await press(page, "Izbornik");
  await expect(page.getByText(/Dostupna je verzija|Ažuriranje je spremno/)).toHaveCount(0);
});
