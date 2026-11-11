import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createAboutPage } from "../scripts/site-pages.mjs";

test("about page has its own searchable content and keeps the app entry", async () => {
  const home = await readFile(
    new URL("../index.html", import.meta.url),
    "utf8",
  );
  const about = createAboutPage(home);
  assert.match(about, /<title>O projektu/);
  assert.match(about, /<h1>O projektu<\/h1>/);
  assert.match(about, /hamradio\.hr\/kako-postati-radioamater/);
  assert.match(about, /src="\.\/src\/main\.jsx"/);
  assert.doesNotMatch(about, /<h1>Postani radioamater<\/h1>/);
});
