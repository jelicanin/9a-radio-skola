import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import assert from 'node:assert/strict';

// In the P technical PDF, 84 and 85 label two lines of one question.
const groups = [
  { prefix: 'hrs-p-t', count: 214, category: 'tech', skip: new Set([84]) },
  { prefix: 'hrs-p-o', count: 63, category: 'operation', skip: new Set() },
  { prefix: 'hrs-p-z', count: 87, category: 'rules', skip: new Set() },
];

function missingOrUnavailable(questions) {
  const byId = new Map(questions.map(q => [q.id, q]));
  return groups.flatMap(({ prefix, count, category, skip }) =>
    Array.from({ length: count }, (_, index) => index + 1)
      .filter(number => !skip.has(number))
      .filter(number => {
        const q = byId.get(`${prefix}${number}`);
        return !q || q.class !== 'P' || q.category !== category || q.reviewStatus !== 'verified';
      })
      .map(number => `${prefix}${number}`)
  );
}

test('the P-class bank includes all source questions', async () => {
  const bank = JSON.parse(await readFile(new URL('../data/questions.json', import.meta.url), 'utf8'));
  assert.deepEqual(missingOrUnavailable(bank.questions), []);
});

test('coverage check detects a missing or unavailable P-class question', async () => {
  const bank = JSON.parse(await readFile(new URL('../data/questions.json', import.meta.url), 'utf8'));
  const questions = bank.questions.filter(q => q.id !== 'hrs-p-t85').map(q =>
    q.id === 'hrs-p-o44' ? { ...q, reviewStatus: 'unreviewed' } : q
  );
  assert.deepEqual(missingOrUnavailable(questions).sort(), ['hrs-p-o44', 'hrs-p-t85']);
});
