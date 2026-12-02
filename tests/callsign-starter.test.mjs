import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const { mappings } = JSON.parse(readFileSync(new URL("../data/callsign-starter.json", import.meta.url)));
const { questions } = JSON.parse(readFileSync(new URL("../data/questions.json", import.meta.url)));

test("24 starter mappings cover all 39 HRS country-prefix questions", () => {
  const records = new Map(questions.map((question) => [question.id, question]));
  const sourceIds = ["hrs-a-o38", "hrs-p-o31"];
  for (let number = 58; number <= 79; number++) sourceIds.push(`hrs-a-o${number}`);
  for (let number = 49; number <= 63; number++) sourceIds.push(`hrs-p-o${number}`);

  assert.equal(mappings.length, 24);
  assert.equal(new Set(mappings.map(({ id }) => id)).size, 24);
  assert.equal(new Set(mappings.map(({ prefix }) => prefix)).size, 24);
  const linkedIds = mappings.flatMap(({ questionIds }) => questionIds);
  assert.deepEqual(linkedIds.toSorted(), sourceIds.toSorted());
  for (const { prefix, place, questionIds } of mappings) {
    assert.match(prefix, /^[A-Z0-9]{1,2}$/);
    assert.ok(place.length);
    for (const id of questionIds) {
      const question = records.get(id);
      assert.equal(question?.category, "operation", id);
      assert.equal(question?.reviewStatus, "verified", id);
      const answer = question.answers.find(({ id }) => id === question.correct);
      const appearsInStemOrKey = new RegExp(`\\b${prefix}(?:[0-9]|\\b)`, "u")
        .test(`${question.question} ${answer.text}`);
      assert.ok(appearsInStemOrKey, `${id} should supply ${prefix}`);
    }
  }
});
