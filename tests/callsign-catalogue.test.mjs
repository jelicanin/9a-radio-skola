import assert from "node:assert/strict";
import test from "node:test";
import { topic } from "../src/callsign-topic.mjs";

const { rows, match } = topic.catalogue;
const lookup = (query) => match(topic.search(query), query);

test("the reference presents one row per territory and keeps the original practice records", () => {
  assert.deepEqual(new Set(rows.map(({ id }) => id)), new Set(topic.records.map(({ territoryId }) => territoryId)));
  assert.equal(rows.length, new Set(rows.map(({ id }) => id)).size);
  assert.equal(topic.search("Mađarska").length, 22);
  const [hungary] = lookup("Mađarska");
  assert.equal(lookup("Mađarska").length, 1);
  assert.equal(hungary.prefix, "HA, HG");
  assert.equal(hungary.rules.length, 1);
  assert.equal(hungary.rules[0].variants, "HA0–HA9, HG0–HG9");
  assert.match(hungary.rules[0].notes, /znamenka od 0 do 9/);
  assert.equal(lookup("HA7")[0].prefix, "HA7");
  assert.equal(lookup("HG4")[0].prefix, "HG4");
  assert.equal(lookup("9A9")[0].id, "HR");
});

test("an exact variant finds its rule without hiding exceptions or crossing territory boundaries", () => {
  const [andorra] = lookup("C30");
  assert.equal(andorra.prefix, "C30");
  assert.match(andorra.rules[0].notes, /repetitorima/);
  assert.ok(andorra.rules.some(({ variants }) => variants === "C31–C33"));
  const [netherlands] = lookup("PA6");
  assert.equal(netherlands.rules[0].status, "contextual");
  assert.ok(netherlands.rules.some(({ variants }) =>
    variants.includes("PA–PC, PE–PH + znamenka 0–5, 7–9")));
  assert.equal(lookup("/NLD")[0].rules[0].status, "historical");
  assert.equal(lookup("3Y").length, 3);
});
