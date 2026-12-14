import { expect, test } from "@playwright/test";
import { PRACTICE_PAGE_FILES, PRACTICE_PAGE_METADATA } from "../../src/navigation.mjs";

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

test("home lists every reference without icons at phone width", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("./");
  const catalogue = page.getByRole("region", { name: "Priručnici i vježbe" });
  await expect(catalogue.getByRole("heading", { level: 3 })).toHaveText(
    Object.keys(PRACTICE_PAGE_FILES).map((id) => PRACTICE_PAGE_METADATA[id].title),
  );
  for (const name of ["Kako želiš učiti?", "Priručnici i vježbe"]) {
    await expect(page.getByRole("region", { name }).locator("svg, img")).toHaveCount(0);
  }
});
