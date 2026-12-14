import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { LEARNING_STATE } from "../../src/session-lock.mjs";
import { recordAttempt } from "../../engine.mjs";

const original = recordAttempt({}, "hrs-p-t1", true);
const other = recordAttempt({}, "hrs-p-t1", false);
const button = (page, name) => page.getByRole("button", { name, exact: true });
const stored = page => page.evaluate(key => JSON.parse(localStorage.getItem(key)), LEARNING_STATE);
async function openBackup(page) {
  await button(page, "Izbornik").click();
  await button(page, "Sigurnosna kopija").click();
  await expect(button(page, "Uvoz")).toBeEnabled();
}

test("a downloaded copy restores progress offline only after preview and confirmation", async ({ page, context }) => {
  await page.addInitScript(({ key, progress }) => {
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify({ revision: 1, progress }));
    Object.defineProperty(navigator, "canShare", { value: () => false });
  }, { key: LEARNING_STATE, progress: original });
  await page.goto("./");
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await context.setOffline(true);
  await openBackup(page);
  const download = page.waitForEvent("download");
  await button(page, "Izvezi kopiju").click();
  const file = await download;
  const buffer = await readFile(await file.path());
  expect(JSON.parse(buffer).progress).toEqual(original);
  const input = page.locator('input[type="file"]');
  const select = data => input.setInputFiles({ name: file.suggestedFilename(), mimeType: "application/json", buffer: data });
  await select(Buffer.from("invalid"));
  await expect(page.getByText(/Odaberi valjanu JSON/)).toBeVisible();
  expect((await stored(page)).revision).toBe(1);
  await select(buffer);
  await button(page, "Odustani").click();
  expect((await stored(page)).revision).toBe(1);
  await select(Buffer.from(JSON.stringify({ ...JSON.parse(buffer), progress: other })));
  await button(page, "Zamijeni napredak").click();
  await expect(page.getByText(/Napredak je uvezen/)).toBeVisible();
  expect((await stored(page)).progress).toEqual(other);
  await select(buffer);
  await button(page, "Zamijeni napredak").click();
  await expect(page.getByText(/Napredak je uvezen/)).toBeVisible();
  await page.reload();
  await openBackup(page);
  await expect(page.getByText("Pitanja 1 · Točno 1 · Netočno 0")).toBeVisible();
  expect((await stored(page)).progress).toEqual(original);
});

test("import to an empty device and cancellation of native sharing preserve the imported record", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "canShare", { value: () => true });
    Object.defineProperty(navigator, "share", { value: async ({ files }) => {
      window.sharedCopy = JSON.parse(await files[0].text());
      throw new DOMException("cancelled", "AbortError");
    } });
  });
  await page.goto("./");
  await openBackup(page);
  await expect(button(page, "Izvezi kopiju")).toBeDisabled();
  const data = { format: "9a-radio-skola-progress", version: 1, createdAt: new Date().toISOString(), progress: original };
  await page.locator('input[type="file"]').setInputFiles({
    name: "napredak.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(data)),
  });
  await button(page, "Uvezi napredak").click();
  await expect(page.getByText(/Napredak je uvezen/)).toBeVisible();
  const before = await stored(page);
  await button(page, "Izvezi kopiju").click();
  await page.waitForFunction(() => window.sharedCopy);
  expect(await page.evaluate(() => window.sharedCopy.progress)).toEqual(original);
  expect(await stored(page)).toEqual(before);
});

test("the pre-import export and one-step undo preserve the previous review schedule offline", async ({ page, context }) => {
  await page.addInitScript(({ key, progress }) => {
    localStorage.setItem(key, JSON.stringify({ revision: 3, progress }));
    Object.defineProperty(navigator, "canShare", { value: () => false });
  }, { key: LEARNING_STATE, progress: original });
  await page.goto("./");
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await context.setOffline(true);
  await openBackup(page);
  const data = { format: "9a-radio-skola-progress", version: 1, createdAt: new Date().toISOString(), progress: other };
  await page.locator('input[type="file"]').setInputFiles({
    name: "napredak.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(data)),
  });
  const download = page.waitForEvent("download");
  await button(page, "Izvezi postojeći napredak").click();
  expect(JSON.parse(await readFile(await (await download).path())).progress).toEqual(original);
  expect((await stored(page)).revision).toBe(3);
  await button(page, "Zamijeni napredak").click();
  await expect(button(page, "Poništi uvoz")).toBeVisible();
  const after = await stored(page);
  expect(after.progress).toEqual(other);
  await button(page, "Poništi uvoz").click();
  await expect(page.getByText("Vraćen je prethodni napredak.")).toBeVisible();
  expect(await stored(page)).toEqual({ ...after, revision: 5, progress: original });
  await expect(button(page, "Poništi uvoz")).toHaveCount(0);
});

test("a later save in another tab prevents undo from overwriting new results", async ({ page, context }) => {
  await page.goto("./");
  await openBackup(page);
  const data = { format: "9a-radio-skola-progress", version: 1, createdAt: new Date().toISOString(), progress: original };
  await page.locator('input[type="file"]').setInputFiles({
    name: "napredak.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(data)),
  });
  await button(page, "Uvezi napredak").click();
  await expect(button(page, "Poništi uvoz")).toBeVisible();
  const second = await context.newPage();
  await second.goto("./");
  await second.evaluate(({ key, progress }) => {
    const current = JSON.parse(localStorage.getItem(key));
    localStorage.setItem(key, JSON.stringify({ ...current, progress, revision: current.revision + 1 }));
  }, { key: LEARNING_STATE, progress: other });
  await expect(button(page, "Poništi uvoz")).toHaveCount(0);
  expect((await stored(page)).progress).toEqual(other);
});

test("damaged attempts leave the backup screen usable and the original record untouched", async ({ page }) => {
  const damaged = { revision: 3, progress: { ...original, "hrs-a-t1": null } };
  await page.addInitScript(({ key, data }) => {
    localStorage.setItem(key, JSON.stringify(data));
  }, { key: LEARNING_STATE, data: damaged });
  await page.goto("./");
  await button(page, "Izbornik").click();
  await button(page, "Sigurnosna kopija").click();
  await expect(page.getByText("Dio napretka nije moguće pročitati.")).toBeVisible();
  await expect(page.getByText("Pitanja 1 · Točno 1 · Netočno 0")).toBeVisible();
  await expect(button(page, "Uvoz")).toHaveCount(0);
  await button(page, "Natrag").click();
  await expect(button(page, "Sigurnosna kopija")).toBeVisible();
  expect(await stored(page)).toEqual(damaged);
});

test("an unsupported file type is announced in Croatian before import", async ({ page }) => {
  await page.goto("./");
  await openBackup(page);
  await page.locator('input[type="file"]').setInputFiles({
    name: "biljeske.txt", mimeType: "text/plain", buffer: Buffer.from("test"),
  });
  await expect(page.getByText(/Odaberi JSON datoteku umjesto/).first()).toBeAttached();
  await expect(button(page, "Uvezi napredak")).toHaveCount(0);
});
