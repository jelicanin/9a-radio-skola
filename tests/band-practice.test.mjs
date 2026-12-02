import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import { bandRows, bandsReference } from "../src/bands-reference.mjs";

const practiceFile = new URL("../data/band-practice.json", import.meta.url);

function loadPractice() {
  assert.ok(existsSync(practiceFile), "The standard checkout must contain the band practice scenarios");
  return JSON.parse(readFileSync(practiceFile, "utf8"));
}

test("band practice has five eligible questions for either class and unambiguous answer choices", () => {
  const { items } = loadPractice();
  assert.equal(new Set(items.map(item => item.id)).size, items.length);
  for (const licenseClass of ["A", "P"]) {
    assert.ok(items.filter(item => item.classes.includes(licenseClass)).length >= 5);
  }
  for (const { id, choices, correct, prompt, feedback } of items) {
    assert.equal(new Set(choices.map(choice => choice.id)).size, 3, id);
    assert.equal(new Set(choices.map(choice => choice.label)).size, 3, id);
    assert.ok(choices.some(choice => choice.id === correct), id);
    assert.ok(prompt.trim() && feedback.trim(), id);
  }
});

test("each band practice reference resolves to the corresponding class, note and cited source", () => {
  const { items, sources } = loadPractice();
  const byId = new Map(bandRows.map(row => [row.id, row]));
  for (const { id, allocationIds, classes, noteId, sourceIds } of items) {
    const rows = allocationIds.map(rowId => byId.get(rowId));
    assert.ok(rows.length && rows.every(Boolean), id);
    assert.deepEqual(new Set(rows.map(row => row.licenseClass)), new Set(classes), id);
    if (noteId) {
      assert.ok(bandsReference.notes[noteId], id);
      assert.ok(rows.every(row => row.noteIds.includes(noteId)), id);
    }
    assert.ok(sourceIds.length, id);
    for (const sourceId of sourceIds) {
      assert.ok(sources[sourceId]?.title.trim(), id);
      const url = new URL(sources[sourceId].url);
      assert.equal(url.protocol, "https:", id);
      assert.equal(url.username + url.password, "", id);
    }
  }
});

test("band practice preserves the Class P 20 m gap and the modeled USB band edge", () => {
  const { items } = loadPractice();
  const gap = items.find(item => item.id === "p-20m-gap");
  const sideband = items.find(item => item.id === "p-upper-sideband-edge");
  const matchingRows = bandRows.filter(row => row.startHz <= gap.frequencyHz && row.endHz >= gap.frequencyHz);
  assert.deepEqual(matchingRows.map(row => row.licenseClass), ["A"]);
  assert.equal(gap.correct, "gap");
  assert.equal(sideband.frequencyHz + sideband.offsetHz, 14_351_700);
  assert.equal(bandRows.find(row => row.id === sideband.allocationIds[0]).endHz, 14_350_000);
  assert.equal(sideband.correct, "outside");
  assert.ok(sideband.sourceIds.includes("table-upper") && sideband.sourceIds.includes("hf-notes"));
});
