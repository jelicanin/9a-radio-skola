import assert from "node:assert/strict";
import test from "node:test";
import { createPracticeRound } from "../src/radio-practice.mjs";
import { topic } from "../src/spelling-topic.mjs";

test("spelling preserves the Croatian letter groups and the official ITU code words", () => {
  const [croatian, international] = topic.alphabets.map(({ records }) => new Map(records.map(({ id, label }) => [id, label])));
  assert.equal(croatian.size, 34);
  assert.deepEqual(["C", "Č", "Ć", "Dž", "Đ", "Lj", "Nj"].map((letter) => croatian.get(letter)),
    ["Cavtat", "Čakovec", "Ćilipi", "Džamija", "Đakovo", "Ljuta", "Njivice"]);
  assert.equal([...international.keys()].join(""), "ABCDEFGHIJKLMNOPQRSTUVWXYZ");
  assert.deepEqual(["A", "J", "S", "W", "X"].map((letter) => international.get(letter)),
    ["Alfa", "Juliett", "Sierra", "Whiskey", "X-ray"]);
  assert.deepEqual(topic.referenceRows.map(({ id }) => id), [...croatian.keys()]);
  assert.deepEqual(topic.referenceRows.filter(({ hrAlternatives }) => hrAlternatives).map(({ id, hrAlternatives }) => [id, hrAlternatives]), [
    ["A", "(ili Adria)"], ["E", "(ili Erdut)"], ["F", "(ili Fužine)"], ["Lj", "(ili Ljubovo)"],
    ["M", "(ili Mostar)"], ["N", "(ili Našice)"], ["Q", "(ili Kvorum)"], ["S", "(ili Split)"],
    ["Ž", "(ili Županja ili\u00a0Žrnovnica)"],
  ]);
  assert.ok(topic.alphabets[0].records.every(({ label }) => !label.includes("(")));
  for (const { id, hr, en } of topic.referenceRows) {
    assert.equal(hr, croatian.get(id));
    assert.equal(en, international.get(id));
  }
});

test("a spelling round alternates directions and keeps every choice in the selected alphabet", () => {
  for (const { records } of topic.alphabets) {
    for (const random of [() => 0, () => 0.9]) {
      const round = createPracticeRound({ ...topic, records }, "mixed-spelling", { random });
      assert.equal(round.length, 5);
      assert.equal(new Set(round.map(({ answerId }) => answerId)).size, 5);
      const asksForLetter = round.map(({ prompt }) => prompt.startsWith("Koje slovo"));
      assert.ok(asksForLetter.slice(1).every((direction, index) => direction !== asksForLetter[index]));
      for (const [index, item] of round.entries()) {
        assert.equal(new Set(item.choices.map(({ id }) => id)).size, 4);
        for (const { id, label } of item.choices) {
          const record = records.find((entry) => entry.id === id);
          assert.ok(record);
          assert.equal(label, asksForLetter[index] ? record.id : record.label);
        }
        const answer = records.find(({ id }) => id === item.answerId);
        assert.ok(item.choices.some(({ id }) => id === answer.id));
        assert.equal(item.explanation, `${answer.id} — ${answer.label}`);
        assert.ok(Object.hasOwn(topic.sources, item.sourceId));
      }
    }
  }
});
