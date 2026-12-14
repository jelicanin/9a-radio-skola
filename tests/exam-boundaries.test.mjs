import { test } from 'node:test';
import assert from 'node:assert/strict';
import { examResult, EXAM_RULES } from '../engine.mjs';
import { sessionResults } from '../src/learning-session.mjs';

// HRS decision dated 18 December 2014, sections 5–9.
const cases = [
  { cls: 'A', threshold: 70, counts: { tech: 40, rules: 20, operation: 20 }, minutes: { tech: 45, rules: 30, operation: 30 }, minimum: { tech: 28, rules: 14, operation: 14 } },
  { cls: 'P', threshold: 60, counts: { tech: 20, rules: 20, operation: 20 }, minutes: { tech: 30, rules: 30, operation: 30 }, minimum: { tech: 12, rules: 12, operation: 12 } },
];

for (const { cls, threshold, counts, minutes, minimum } of cases) {
  test(`${cls}: each exam area passes at its threshold and fails one answer below`, () => {
    assert.deepEqual(EXAM_RULES[cls], { threshold, counts, minutes });
    const questions = Object.entries(counts).flatMap(([category, count]) =>
      Array.from({ length: count }, (_, index) => ({ id: `${category}-${index}`, category, correct: 'a' }))
    );
    const answers = Object.fromEntries(questions.map(q => {
      const index = Number(q.id.split('-')[1]);
      return [q.id, index < minimum[q.category] ? 'a' : 'b'];
    }));
    assert.equal(examResult(questions, answers, cls).passed, true);
    for (const category of Object.keys(counts)) {
      const submitted = { mode: 'exam', page: 'section-result', cls, completedCategory: category, answers };
      const area = sessionResults(submitted, questions).area;
      assert.equal(area.correct, minimum[category]);
      assert.equal(area.passed, true);
      const below = { ...answers, [`${category}-${minimum[category] - 1}`]: 'b' };
      const result = examResult(questions, below, cls);
      assert.equal(result.passed, false, category);
      assert.equal(result.sections.find(section => section.category === category).passed, false, category);
      assert.equal(sessionResults({ ...submitted, answers: below }, questions).area.passed, false);
    }
  });
}
