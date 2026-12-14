import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createAboutPage, createOperatingGuidePage, staticPages } from "../scripts/site-pages.mjs";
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

test("all seven guide chapters and their practice answers work without JavaScript", async () => {
  const home = await readFile(new URL("../index.html", import.meta.url), "utf8");
  const guide = createOperatingGuidePage(home);
  assert.match(guide, /<title>Operatorska praksa/);
  assert.match(guide, /<h1>Operatorska praksa<\/h1>/);
  for (const id of [
    "prije-odasiljanja", "prva-veza", "repetitori", "dnevnik-i-oznake",
    "smetnje-i-hitnost", "dx-split-i-pileup", "rad-u-inozemstvu",
  ]) {
    assert.ok(guide.includes(`href="#${id}"`));
    assert.ok(guide.includes(`id="${id}"`));
  }
  assert.equal(guide.match(/<summary>Prikaži odgovor<\/summary>/g)?.length, 6);
  assert.match(guide, /Primjer zapisa u dnevniku/);
  assert.match(guide, /2 m · F3E \(analogni FM govor\) · 5 W/u);
  assert.match(guide, /#page=45">IARU · provjera frekvencije/u);
  assert.match(guide, /#page=52">IARU · odgovor na opći poziv/u);
  assert.match(guide, /docdb\.cept\.org\/document\/925/);
  assert.match(guide, /docdb\.cept\.org\/document\/1024/);
  assert.match(guide, /narodne-novine\.nn\.hr/);
  assert.match(guide, /2026_04_45_523\.html/);
  assert.match(guide, /civilna-zastita\.gov\.hr\/broj-112\/81/);
  assert.match(guide, /9A2JK/);
  assert.match(guide, /<details>/);
  assert.match(guide, /src="\.\/src\/main\.jsx"/);
  assert.doesNotMatch(guide, /<h1>Postani radioamater<\/h1>/);
});

test("Home and the topic pages expose a reference without JavaScript", async () => {
  const home = await readFile(new URL("../index.html", import.meta.url), "utf8");
  const bandsFile = "pojasevi-i-frekvencije.html";
  assert.ok(home.includes(`href="./${bandsFile}"`));
  const bands = staticPages[bandsFile](home);
  assert.match(bands, /<h1>Pojasevi i frekvencije<\/h1>/);
  assert.equal(bands.match(/<th scope="row">/g)?.length, 41);
  assert.match(bands, /<th scope="row">14,04–14,15 MHz<\/th>\s*<td><a href="#iaru-20-m">20 m<\/a><\/td>\s*<td>Razredi A i P<\/td>/u);
  assert.match(bands, /href="#napomena-5"/);
  assert.match(bands, /narodne-novine\.nn\.hr/);
  for (const [file, count, example] of [
    ["pozivne-oznake.html", practiceTopics.callsigns.catalogue.rows.length, /<th scope="row">9A<\/th><td>Hrvatska/],
    ["q-kodovi.html", practiceTopics.qcodes.records.length, /<th scope="row">QRL<\/th>\s*<td>Zauzeto/],
    ["slovkanje.html", 34, /<th scope="row">J<\/th><td>Jadran<\/td><td>Juliett/],
  ]) {
    assert.ok(home.includes(`href="./${file}"`));
    const page = staticPages[file](home);
    assert.match(page, example);
    assert.equal(page.match(/<th scope="row">/g)?.length, count);
    assert.match(page, /href="\.\/"[^>]*>Početna stranica/);
    assert.match(page, /src="\.\/src\/main\.jsx"/);
    assert.match(page, /<h2>Izvori<\/h2>/);
    if (file === "slovkanje.html") {
      assert.match(page, /<th scope="row">E<\/th><td>Europa \(ili Erdut\)<\/td><td>Echo<\/td>/u);
    }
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

test("the static guide description belongs to its heading before the reference list", async () => {
  const home = await readFile(new URL("../index.html", import.meta.url), "utf8");
  assert.match(home, /Operatorska praksa<\/a><\/h3>\s*<p>Uvježbaj prvu radiovezu[^<]+<\/p>\s*<h2>Priručnici i vježbe/);
});
