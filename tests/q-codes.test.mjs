import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const { status, sources, codes } = JSON.parse(readFileSync(new URL("../data/q-codes.json", import.meta.url)));

test("Q-code drafts cover the CEPT starter list and QRL, with distinct practice scenarios", () => {
  assert.equal(status, "editorial-draft");
  const iaruCodes = ["QRG", "QRK", "QRL", "QRM", "QRN", "QRO", "QRP", "QRS", "QRT", "QRU", "QRV", "QRX", "QRZ", "QSB", "QSL", "QSO", "QSX", "QSY", "QTH", "QUF"];
  const ids = new Set(codes.map(({ id }) => id));
  assert.equal(ids.size, codes.length);
  assert.equal(ids.size, 43);
  assert.ok(iaruCodes.every((id) => ids.has(id)));
  const additionalInternational = ["QRW", "QSG", "QSM", "QSW", "QTB", "QTV", "QTX", "QUA"];
  assert.deepEqual(codes.filter(({ sourceId }) => sourceId === "arrl-international-q-signals").map(({ id }) => id).sort(),
    additionalInternational);
  assert.equal(new Set(codes.map(({ scenario }) => scenario)).size, codes.length);
  for (const { sourceId, question, statement, scenario } of codes) {
    assert.equal(new URL(sources[sourceId].url).protocol, "https:");
    assert.ok(sources[sourceId].reference.trim());
    assert.ok(question.includes("?") && statement.trim() && scenario.trim());
  }
});
