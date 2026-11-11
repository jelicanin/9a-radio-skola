import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fingerprint } from '../scripts/content-fingerprint.mjs';

// This snapshot is not an independent PDF transcription or accuracy check.
function changedIds(questions, expected) {
  const actual = new Map(questions.map(question => [question.id, fingerprint(question)]));
  return Object.entries(expected).filter(([id, hash]) => actual.get(id) !== hash)
    .map(([id]) => id).sort();
}

test('source question text, choices and images match the recorded bank snapshot', async () => {
  const [bank, baseline] = await Promise.all([
    readFile(new URL('../data/questions.json', import.meta.url), 'utf8').then(JSON.parse),
    readFile(new URL('./fixtures/question-content-baseline.json', import.meta.url), 'utf8').then(JSON.parse),
  ]);
  assert.equal(Object.keys(baseline.hashes).length, 819);
  assert.deepEqual(changedIds(bank.questions, baseline.hashes), []);
});

test('source content comparison detects changed text and image data under existing IDs', () => {
  const first = { id: 'text', question: 'Question?', answers: [{ id: 'a', text: 'Answer' }] };
  const second = { id: 'image', question: 'Diagram?', image: { src: 'original' }, answers: [{ id: 'a', text: '' }] };
  const baseline = { text: fingerprint(first), image: fingerprint(second) };
  const changed = [
    { ...first, answers: [{ id: 'a', text: 'Different answer' }] },
    { ...second, image: { src: 'different' } },
  ];
  assert.deepEqual(changedIds(changed, baseline), ['image', 'text']);
});
