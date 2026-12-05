import { readFileSync } from "node:fs";
import { devices, expect, test } from "@playwright/test";
import { LEARNING_STATE } from "../../src/session-lock.mjs";

const explanations = JSON.parse(readFileSync(new URL("../../data/question-explanations.json", import.meta.url), "utf8"));
const explanationChunk = "**/assets/question-explanations-*.js";
const disclosure = (page) => page.getByRole("button", { name: "Saznaj više", exact: true });

async function openSavedStudy(page, cls, id) {
  await page.evaluate(({ key, cls, id }) => {
    localStorage.setItem(key, JSON.stringify({
      revision: 1,
      session: { page: "question", mode: "study", cls, ids: [id], index: 0, answers: {}, checked: false },
    }));
  }, { key: LEARNING_STATE, cls, id });
  await page.goto("./?prikaz=sesija");
  await page.locator("button[data-variant=answer]").first().click();
}

test.describe("study feedback", () => {
  const { viewport, deviceScaleFactor, isMobile, hasTouch, userAgent } = devices["iPhone 13"];
  test.use({ viewport, deviceScaleFactor, isMobile, hasTouch, userAgent });

  test("opens question-specific details first offline in class P and then online in class A", async ({ page, context }) => {
    await page.goto("./");
    await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));

    await context.setOffline(true);
    await openSavedStudy(page, "P", "hrs-p-t3");
    await disclosure(page).click();
    await expect(page.getByText(explanations["hrs-p-t3"].detail, { exact: true })).toBeVisible();

    await context.setOffline(false);
    await openSavedStudy(page, "A", "hrs-a-t3");
    await disclosure(page).click();
    await expect(page.getByText(explanations["hrs-a-t3"].detail, { exact: true })).toBeVisible();
    const collapse = page.getByRole("button", { name: "Sakrij detalje", exact: true });
    await expect(collapse).toHaveAttribute("aria-expanded", "true");
    await collapse.click();
    await expect(disclosure(page)).toHaveAttribute("aria-expanded", "false");
  });
});

test.describe("exam availability", () => {
  test.use({ serviceWorkers: "block" });

  test("starts without explanations and retries a failed load after submission", async ({ page }) => {
    await page.route(explanationChunk, (route) => route.abort("failed"));
    await page.goto("./?nacin=ispit");
    const start = page.getByRole("button", { name: "Pokreni probni ispit", exact: true });
    await expect(start).toBeVisible();
    await start.click();
    await page.getByRole("button", { name: "Započni područje", exact: true }).click();
    await page.locator("button[data-variant=answer]").first().click();
    await expect(disclosure(page)).toHaveCount(0);

    await page.getByRole("button", { name: /^Pregled pitanja/ }).click();
    await page.getByRole("button", { name: "Završi područje", exact: true }).click();
    await page.getByRole("button", { name: "Završi područje", exact: true }).click();
    await page.getByRole("button", { name: /^Pogledaj preskočena pitanja/ }).click();

    await expect(page.getByText(/^Odgovor prema ključu HRS-a:/)).toBeVisible();
    await expect(page.getByRole("status").filter({ hasText: "Objašnjenje nije dostupno." })).toBeVisible();
    await page.unroute(explanationChunk);
    const retry = page.getByRole("button", { name: "Pokušaj ponovno", exact: true });
    await retry.focus();
    await retry.press("Enter");
    await expect(page.getByRole("heading", { name: "Bez odgovora", exact: true })).toBeFocused();
    await disclosure(page).click();
    await expect(page.getByRole("heading", { name: "Pojmovi u ovom pitanju", exact: true })).toBeVisible();
  });
});
