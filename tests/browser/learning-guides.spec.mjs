import { expect, test } from "@playwright/test";

test.use({ viewport: { width: 320, height: 760 } });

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
