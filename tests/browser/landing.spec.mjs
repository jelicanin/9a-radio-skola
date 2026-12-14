import { expect, test } from "@playwright/test";
import { PRACTICE_PAGE_FILES, PRACTICE_PAGE_METADATA } from "../../src/navigation.mjs";

const lesson = PRACTICE_PAGE_METADATA.propagation.title;

test("the static copy stays hidden while the application is loading", async ({ page }) => {
  const script = Promise.withResolvers();
  await page.route("**/assets/app.js", async (route) => {
    await script.promise;
    await route.continue();
  });
  try {
    await page.goto("./", { waitUntil: "commit" });
    const copy = page.locator("#app > main");
    await expect(copy).toBeAttached();
    await expect(copy).toBeHidden();
    await expect(page.locator("html")).toHaveCSS("color-scheme", "dark");
  } finally {
    script.resolve();
  }
  await expect(page.getByRole("button", { name: "Izbornik" })).toBeVisible();
});

test("a failed entry script leaves a readable home page", async ({ page }) => {
  await page.route("**/assets/app.js", (route) => route.abort());
  await page.goto("./");
  await expect(page.getByRole("link", { name: "Q-kodovi" })).toBeVisible();
});

test.describe("static navigation", () => {
  test.use({ javaScriptEnabled: false });
  test("the lesson is readable without scripts", async ({ page }) => {
    await page.goto("./");
    await page.getByRole("link", { name: lesson }).click();
    await expect(page.getByRole("table").getByRole("row")).toHaveCount(10);
    const sources = page.locator('a[href^="https://"]');
    expect(await sources.count()).toBeGreaterThan(0);
    for (const link of await sources.all()) {
      expect(await link.getAttribute("target")).toBe("_blank");
      expect(await link.getAttribute("rel")).toContain("noopener");
    }
    await expect(page.getByRole("link", { name: "Uvjeti rada u Hrvatskoj" })).not.toHaveAttribute("target", "_blank");
  });
});

test("home lists every reference and the lesson works offline at phone width", async ({ page, context }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("./");
  const catalogue = page.getByRole("region", { name: "Priručnici i vježbe" });
  await expect(catalogue.getByRole("heading", { level: 3 })).toHaveText(
    Object.keys(PRACTICE_PAGE_FILES).map((id) => PRACTICE_PAGE_METADATA[id].title),
  );
  for (const name of ["Kako želiš učiti?", "Priručnici i vježbe"]) {
    await expect(page.getByRole("region", { name }).locator("svg, img")).toHaveCount(0);
  }
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await context.setOffline(true);
  await catalogue.getByRole("heading", { name: lesson }).click();
  await expect(page.getByRole("table").getByRole("row")).toHaveCount(10);
  await page.reload();
  const overview = page.getByRole("tabpanel", { name: "Pregled pojaseva" });
  await expect(overview.getByRole("link", { name: /otvara se u novoj kartici/ })).toHaveCount(5);
  await page.getByRole("button", { name: "Isprobaj pojas 20 m", exact: true }).press("Enter");
  await expect(page.getByRole("tab", { name: "Isprobaj" })).toBeFocused();
  await expect(page.getByRole("button", { name: "20 m", exact: true, pressed: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("switching between band references keeps the current document alive", async ({ page }) => {
  await page.goto("./pojasevi-i-frekvencije.html");
  await page.getByRole("button", { name: "Izbornik" }).waitFor();
  const documents = [];
  page.on("request", (request) => {
    if (request.isNavigationRequest()) documents.push(request.url());
  });
  await page.getByRole("link", { name: lesson }).click();
  await page.getByRole("link", { name: "Uvjeti rada u Hrvatskoj" }).click();
  await expect(page.getByRole("heading", { name: "Pojasevi i frekvencije", level: 1 })).toBeVisible();
  expect(documents).toEqual([]);
});
