import { expect, test } from "@playwright/test";
import { LEARNING_STATE } from "../../src/session-lock.mjs";

test("study starts with the displayed review list if another question becomes due", async ({ page }) => {
  const now = Date.UTC(2026, 0, 1, 12);
  await page.clock.setFixedTime(now);
  await page.addInitScript(({ key, now }) => {
    const attempt = { correct: 1, incorrect: 0, lastCorrect: true, streak: 1 };
    localStorage.setItem("9a-selection-v1", JSON.stringify({
      cls: "P", category: "tech", focus: "due", count: "10", order: "source",
    }));
    localStorage.setItem(key, JSON.stringify({
      revision: 2,
      progress: {
        "hrs-p-t1": { ...attempt, dueAt: now - 60_000 },
        "hrs-p-t2": { ...attempt, dueAt: now + 60_000 },
      },
    }));
  }, { key: LEARNING_STATE, now });

  await page.goto("./?nacin=ucenje");
  const count = page.getByText("1 pitanje u vježbi", { exact: true });
  await expect(count).toBeVisible();
  await page.clock.setFixedTime(now + 61_000);
  await page.getByRole("button", { name: "Izbornik", exact: true }).click();
  await page.getByRole("button", { name: "Zatvori", exact: true }).click();
  await expect(count).toBeVisible();
  await page.getByRole("button", { name: "Uči i vježbaj", exact: true }).click();
  await expect(page.getByText("1 / 1", { exact: true })).toBeVisible();
  await expect(page.getByText("Najmanji dio materije se zove:", { exact: true })).toBeVisible();
});
