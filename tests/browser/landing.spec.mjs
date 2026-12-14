import { expect, test } from "@playwright/test";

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
