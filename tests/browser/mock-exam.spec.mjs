import { expect, test } from "@playwright/test";
import { LEARNING_STATE } from "../../src/session-lock.mjs";

const button = (page, name) => page.getByRole("button", { name, exact: true });
const answers = (page) => page.locator("button[data-variant=answer]");

async function startClassA(page) {
  await page.goto("./?nacin=ispit");
  await button(page, "Pokreni probni ispit").click();
  await button(page, "Započni područje").click();
}

async function confirmSubmission(page) {
  await page.getByRole("button", { name: /^Pregled pitanja/ }).click();
  await button(page, "Završi područje").click();
  await expect(page.getByText("Završiti područje?", { exact: true })).toBeVisible();
}

async function submitArea(page) {
  await confirmSubmission(page);
  await button(page, "Završi područje").click();
  await expect(page.getByText("REZULTAT PODRUČJA", { exact: true })).toBeVisible();
}

test("class P keeps the submitted result and records each attempt once across reload and follow-up", async ({ page }) => {
  await page.goto("./?nacin=ispit");
  await page.getByText("P razred", { exact: true }).click();
  await page.getByRole("tabpanel", { name: "Probni ispit" }).getByText("Po materijalima").click();
  await button(page, "Pokreni probni ispit").click();
  await button(page, "Započni područje").click();
  // HRS P technical question 1 has marked answer A.
  await expect(page.getByText("Najmanji dio materije se zove:", { exact: true })).toBeVisible();
  await answers(page).nth(1).click();
  await expect(answers(page).nth(1)).toHaveAttribute("aria-pressed", "true");
  await submitArea(page);
  await page.reload();
  await expect(page.getByText("Točno 0 / 20 · Netočno 1 · Bez odgovora 19")).toBeVisible();
  for (let area = 0; area < 2; area++) {
    await button(page, "Sljedeće područje").click();
    await button(page, "Započni područje").click();
    await submitArea(page);
  }

  await button(page, "Ukupni rezultat").click();
  const original = page.getByText("Točno 0 · Netočno 1 · Bez odgovora 59");
  await expect(original).toBeVisible();
  await expect(button(page, "Vježbaj neodgovorena (59)")).toBeVisible();
  await button(page, "Vježbaj pogreške (1)").click();
  await answers(page).first().click();
  await button(page, "Završi").click();
  await expect(page.getByText("Točno 1 · Netočno 0 · Bez odgovora 0")).toBeVisible();
  await page.reload();
  await button(page, "Povratak na rezultat ispita").click();
  await expect(original).toBeVisible();
  await page.reload();
  await expect(original).toBeVisible();
  await page.goto("./?nacin=ispit");
  await expect(page.getByRole("complementary", { name: "Napredak" })).toContainText("1 točnih · 1 netočnih");
  await page.goto("./?prikaz=sesija");
  await button(page, "Vježbaj neodgovorena (59)").click();
  await expect(page.getByText("1 / 59", { exact: true })).toBeVisible();
  await expect.poll(() => page.evaluate((key) =>
    JSON.parse(localStorage.getItem(key))?.session?.ids, LEARNING_STATE,
  )).toHaveLength(59);
  const ids = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)).session.ids, LEARNING_STATE);
  expect(ids).not.toContain("hrs-p-t1");
});

test("the class A deadline survives reload and expires during confirmation", async ({ page }) => {
  const start = Date.UTC(2026, 0, 1, 12);
  await page.clock.setFixedTime(start);
  await startClassA(page);
  await expect(page.getByRole("timer")).toHaveText("Preostalo 45:00");
  await answers(page).first().click();
  await expect(answers(page).first()).toHaveAttribute("aria-pressed", "true");
  await page.clock.setFixedTime(start + 45 * 60_000 - 1000);
  await page.reload();
  await expect(page.getByRole("timer")).toHaveText("Preostalo 0:01");
  await expect(answers(page).first()).toHaveAttribute("aria-pressed", "true");
  await confirmSubmission(page);
  await page.clock.setFixedTime(start + 45 * 60_000);
  await expect(page.getByText("REZULTAT PODRUČJA", { exact: true })).toBeVisible();
  await expect(page.getByText("Završiti područje?", { exact: true })).toHaveCount(0);
  await expect(button(page, "Pogledaj preskočena pitanja (39)")).toBeVisible();
  await button(page, "Sljedeće područje").click();
  await expect(button(page, "Započni područje")).toBeVisible();
  await page.clock.setFixedTime(start + 90 * 60_000);
  await button(page, "Započni područje").click();
  await expect(page.getByRole("timer")).toHaveText("Preostalo 30:00");
});

test("a navigator open in another tab stays closed when the next area starts", async ({ page, context }) => {
  await startClassA(page);
  await expect(page.getByRole("timer")).toBeVisible();
  const other = await context.newPage();
  await other.goto("./?prikaz=sesija");
  await other.getByRole("button", { name: /^Pregled pitanja/ }).click();
  await expect(button(other, "Završi područje")).toBeVisible();
  await submitArea(page);
  await expect(button(other, "Sljedeće područje")).toBeVisible();
  await button(page, "Sljedeće područje").click();
  await button(page, "Započni područje").click();
  await other.bringToFront();
  await expect(button(other, "Pregled pitanja (0/20)")).toBeVisible();
  await expect(button(other, "Završi područje")).toBeHidden();
  await button(other, "Pregled pitanja (0/20)").click();
  await expect(button(other, "Završi područje")).toBeVisible();
});

test("an expired exam reopens offline on the submitted area at phone width", async ({ page, context }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const start = Date.UTC(2026, 0, 1, 12);
  await page.clock.setFixedTime(start);
  await page.goto("./?nacin=ispit");
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
  await button(page, "Pokreni probni ispit").click();
  await button(page, "Započni područje").click();
  await expect(page.getByRole("timer")).toHaveText("Preostalo 45:00");
  await context.setOffline(true);
  await page.clock.setFixedTime(start + 46 * 60_000);
  await page.reload();
  await expect(button(page, "Pogledaj preskočena pitanja (40)")).toBeVisible();
  await expect(page.getByRole("timer")).toHaveCount(0);
  await page.reload();
  await expect(page.getByText("Točno 0 / 40 · Netočno 0 · Bez odgovora 40")).toBeVisible();
});

test("failed browser storage warns the learner and still lets the area finish", async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => { throw new DOMException("Storage full", "QuotaExceededError"); };
  });
  await page.goto("./?nacin=ispit");
  await button(page, "Pokreni probni ispit").click();
  await expect(page.getByText("Napredak nije moguće spremiti na ovom uređaju.")).toBeVisible();
  await button(page, "Započni područje").click();
  await answers(page).first().click();
  await expect(answers(page).first()).toHaveAttribute("aria-pressed", "true");
  await submitArea(page);
  await expect(button(page, "Pogledaj preskočena pitanja (39)")).toBeVisible();
});

test("a split saved exam resumes and migrates without losing earlier progress", async ({ page }) => {
  await page.goto("./?nacin=ispit");
  await page.getByText("P razred", { exact: true }).click();
  await page.getByRole("tabpanel", { name: "Probni ispit" }).getByText("Po materijalima").click();
  await button(page, "Pokreni probni ispit").click();
  await button(page, "Započni područje").click();
  await answers(page).first().click();
  await expect(answers(page).first()).toHaveAttribute("aria-pressed", "true");
  await page.evaluate(key => {
    const { session } = JSON.parse(localStorage.getItem(key));
    delete session.answerKey;
    localStorage.setItem("9a-session-v2", JSON.stringify(session));
    localStorage.setItem("9a-progress-v1", JSON.stringify({
      "hrs-p-t1": { correct: 2, incorrect: 1 },
    }));
    localStorage.removeItem(key);
  }, LEARNING_STATE);
  await page.reload();
  await expect(answers(page).first()).toHaveAttribute("aria-pressed", "true");
  await submitArea(page);
  await page.reload();
  await expect(page.getByText("Točno 1 / 20 · Netočno 0 · Bez odgovora 19")).toBeVisible();
  await page.goto("./?nacin=ispit");
  await expect(page.getByRole("complementary", { name: "Napredak" })).toContainText("3 točnih · 1 netočnih");
});
