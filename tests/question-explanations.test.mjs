import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("every HRS question has a cited explanation and expandable details", async () => {
  const [bank, explanations] = await Promise.all(
    ["questions.json", "question-explanations.json"].map(async (file) =>
      JSON.parse(await readFile(new URL(`../data/${file}`, import.meta.url), "utf8")),
    ),
  );
  assert.deepEqual(Object.keys(explanations).sort(), bank.questions.map(({ id }) => id).sort());

  for (const question of bank.questions) {
    const { id } = question;
    const { summary, detail, terms, source, figureEquivalent } = explanations[id];
    assert.ok(summary?.trim(), `${id} needs a summary`);
    assert.ok(detail?.trim(), `${id} needs expandable detail`);
    assert.ok(terms?.length && terms.every(([term, definition]) => term.trim() && definition.trim()),
      `${id} needs defined terms`);
    const url = new URL(source.url);
    assert.ok(url.protocol === "https:" && !url.username && !url.password && source.reference.trim(),
      `${id} needs a public HTTPS source and a reference`);
    if (question.image || question.answers.some((answer) => answer.image)) {
      assert.ok(figureEquivalent?.trim(), `${id} needs a text equivalent for its figure`);
    }
  }
});
