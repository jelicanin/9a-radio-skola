import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createAboutPage, staticPages } from "../scripts/site-pages.mjs";
import { topic as callsignTopic } from "../src/callsign-topic.mjs";
import { topic as qcodeTopic } from "../src/qcode-topic.mjs";

const practiceTopics = { callsigns: callsignTopic, qcodes: qcodeTopic };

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

test("the callsign and Q-code pages expose a reference without JavaScript", async () => {
  const home = await readFile(new URL("../index.html", import.meta.url), "utf8");
  for (const [file, count, example] of [
    ["pozivne-oznake.html", practiceTopics.callsigns.catalogue.rows.length, /<th scope="row">9A<\/th><td>Hrvatska/],
    ["q-kodovi.html", practiceTopics.qcodes.records.length, /<th scope="row">QRL<\/th>\s*<td>Zauzeto/],
  ]) {
    const page = staticPages[file](home);
    assert.match(page, example);
    assert.equal(page.match(/<th scope="row">/g)?.length, count);
    assert.match(page, /href="\.\/"[^>]*>Početna stranica/);
    assert.match(page, /src="\.\/src\/main\.jsx"/);
    assert.match(page, /<h2>Izvori<\/h2>/);
    if (file === "q-kodovi.html") {
      assert.match(page, /<summary><small aria-hidden="true">\?<\/small> Detalji za QRL<\/summary>/);
      assert.match(page, /QRK 4/);
      assert.match(page, /QTH Osijek/);
      for (const { url } of Object.values(practiceTopics.qcodes.sources)) {
        assert.ok(page.includes(`href="${url}"`));
      }
    }
  }
});
