import { expect, test } from "@playwright/test";

const button = (page, name) => page.getByRole("button", { name, exact: true });

test("About and the menu identify the loaded build offline without a copy action", async ({ page, context }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("./o-projektu.html");
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
  const meta = (name) => page.locator(`meta[name="${name}"]`).getAttribute("content");
  const build = await meta("app-cache-version");
  expect(build).toMatch(/^[a-f0-9]{16}$/);
  const value = async name => await page.locator(`meta[name="${name}"]`).count() ? meta(name) : null;
  const release = await value("app-release-version");
  const version = release ?? await value("app-candidate-version");
  const staging = await value("app-staging");
  const title = version ? `Verzija ${version}` : staging ? "Predizdanje" : `Testni build ${build}`;
  const about = page.getByRole("main");
  await context.setOffline(true);
  await page.reload();
  await expect(about.getByText(title, { exact: true })).toBeVisible();
  if (version || staging) await expect(about.getByText(`Build ${build.slice(0, 8)}`, { exact: true })).toBeVisible();
  const notes = about.getByRole("link", { name: /Što je novo/ });
  if (release && await value("app-release-notes") === "v" + release) await expect(notes).toHaveAttribute("href", `https://github.com/jelicanin/9a-radio-skola/releases/tag/v${release}`);
  else await expect(notes).toHaveCount(0);
  await expect(button(about, "Kopiraj podatke o verziji")).toHaveCount(0);
  await button(page, "Izbornik").click();
  const menu = page.getByRole("dialog");
  await expect(menu.getByText(title, { exact: true })).toBeVisible();
  await expect(button(menu, "Kopiraj podatke o verziji")).toHaveCount(0);
  if (version || staging) await expect(menu.getByText(`Build ${build.slice(0, 8)}`, { exact: true })).toBeVisible();
  await button(menu, "Provjeri ažuriranje").click();
  await expect(menu.getByText("Za provjeru ažuriranja potrebna je internetska veza.")).toBeVisible();
  await context.setOffline(false);
  await expect(menu.getByText("Učitana je najnovija verzija.")).toBeVisible();
});

test("first installation never offers the build already on the About page", async ({ page }) => {
  await page.goto("./o-projektu.html");
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
  await button(page, "Izbornik").click();
  const menu = page.getByRole("dialog");
  await expect(button(menu, "Provjeri ažuriranje")).toBeVisible();
  await expect(menu.getByText(/Dostupna je verzija|Ažuriranje je spremno/)).toHaveCount(0);
});
