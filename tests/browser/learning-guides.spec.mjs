import { expect, test } from "@playwright/test";
import { operatingGuide } from "../../data/operating-guide.mjs";

test.use({ viewport: { width: 320, height: 760 } });

test("the guide keeps long choices readable and returns to the chapter list", async ({ page }) => {
  await page.goto("./operatorska-praksa.html#smetnje-i-hitnost");
  const chapter = operatingGuide.chapters.find(({ id }) => id === "smetnje-i-hitnost");
  const section = page.getByRole("region", { name: chapter.title, exact: true });
  const [answer, feedback] = chapter.practice.choices[chapter.practice.answer];
  const option = section.getByRole("radio", { name: answer, exact: true });
  await expect(option).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  const label = section.getByText(answer, { exact: true });
  expect(await label.evaluate((node) => node.scrollWidth <= node.clientWidth + 1)).toBe(true);
  await option.click();
  await expect(section.getByText(feedback, { exact: true })).toBeVisible();
  await section.getByRole("link", { name: "Na sadržaj vodiča" }).click();
  const contents = page.getByRole("navigation", { name: "Sadržaj vodiča" });
  await expect(contents).toBeFocused();
  await expect(contents.getByRole("link")).toHaveCount(operatingGuide.chapters.length);
});

test("on 20 m the angle changes the MUF outcome without changing frequency", async ({ page }) => {
  await page.goto("./kako-rade-radiopojasevi.html?pokus=muf");
  const panel = page.getByRole("tabpanel", { name: "Isprobaj" });
  const result = panel.getByRole("status").filter({ hasText: "14,320 MHz" });
  await expect(result).toContainText("Signal prolazi kroz sloj F2.");
  await expect(result).toContainText("11,3 MHz");
  await panel.getByRole("radiogroup", { name: "Kut upada" }).getByText("60°").click();
  await expect(result).toContainText("Signal se može vratiti prema tlu.");
  await expect(result).toContainText("16,0 MHz");
  await panel.getByRole("button", { name: "Kako računamo MUF?" }).click();
  await expect(panel.getByText(/cos\(60°\)/)).toBeVisible();
});

test("guide details retain their labels and support touch and keyboard at phone width", async ({ page }) => {
  await page.goto("./operatorska-praksa.html#prva-veza");
  const section = page.getByRole("region", { name: "Prva radijska veza", exact: true });
  for (const name of ["Pojmovi i kratice", "Izvori za ovo poglavlje"]) {
    const trigger = section.getByRole("button", { name, exact: true });
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect((await trigger.boundingBox()).height).toBeGreaterThanOrEqual(44);
    await trigger.press("Enter");
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await expect(name === "Pojmovi i kratice"
      ? section.getByText("QSO", { exact: true })
      : section.getByRole("link", { name: /Pravilnik/ })).toBeVisible();
    await trigger.press("Space");
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
  }
});
