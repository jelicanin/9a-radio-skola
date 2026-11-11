import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import assert from 'node:assert/strict';

// The source PDFs contain one additional unnumbered item after technical q186.
const groups = [
  { prefix: 'hrs-a-t', count: 281, category: 'tech' },
  { prefix: 'hrs-a-o', count: 79, category: 'operation' },
  { prefix: 'hrs-a-z', count: 95, category: 'rules' },
];

function missingOrUnavailable(questions) {
  const byId = new Map(questions.map(q => [q.id, q]));
  const expected = groups.flatMap(({ prefix, count, category }) =>
    Array.from({ length: count }, (_, index) => ({ id: `${prefix}${index + 1}`, category }))
  );
  expected.push({ id: 'hrs-a-t186b', category: 'tech' });
  return expected.filter(({ id, category }) => {
    const q = byId.get(id);
    return !q || q.class !== 'A' || q.category !== category || q.reviewStatus !== 'verified';
  }).map(({ id }) => id);
}

test('the A-class bank includes all numbered source questions and the unnumbered item', async () => {
  const bank = JSON.parse(await readFile(new URL('../data/questions.json', import.meta.url), 'utf8'));
  assert.deepEqual(missingOrUnavailable(bank.questions), []);
});

test('coverage check detects a missing or unavailable source question', async () => {
  const bank = JSON.parse(await readFile(new URL('../data/questions.json', import.meta.url), 'utf8'));
  const questions = bank.questions.filter(q => q.id !== 'hrs-a-t186b').map(q =>
    q.id === 'hrs-a-o44' ? { ...q, reviewStatus: 'unreviewed' } : q
  );
  assert.deepEqual(missingOrUnavailable(questions).sort(), ['hrs-a-o44', 'hrs-a-t186b']);
});
