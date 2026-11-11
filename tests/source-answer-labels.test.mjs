import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const readJson = async path => JSON.parse(await readFile(new URL(path, import.meta.url), 'utf8'));
function differences(questions, labels) {
  const byId = new Map(questions.map(q => [q.id, q]));
  const changedOrMissing = Object.entries(labels)
    .filter(([id, label]) => byId.get(id)?.correct !== label)
    .map(([id]) => id);
  const unexpected = questions.filter(q => !Object.hasOwn(labels, q.id)).map(q => q.id);
  return [...changedOrMissing, ...unexpected].sort();
}

test('answer labels match the recorded HRS PDF markings', async () => {
  const [bank, fixture] = await Promise.all([readJson('../data/questions.json'), readJson('./fixtures/hrs-answer-labels.json')]);
  assert.equal(Object.keys(fixture.labels).length, 819);
  assert.deepEqual(differences(bank.questions, fixture.labels), []);
});

test('answer-label comparison detects altered, missing, and unexpected questions', async () => {
  const [bank, fixture] = await Promise.all([readJson('../data/questions.json'), readJson('./fixtures/hrs-answer-labels.json')]);
  const changed = bank.questions.filter(q => q.id !== 'hrs-a-t186b').map(q =>
    q.id === 'hrs-a-o44' ? { ...q, correct: 'f' } : q
  );
  changed.push({ id: 'not-in-source', correct: 'a' });
  assert.deepEqual(differences(changed, fixture.labels), ['hrs-a-o44', 'hrs-a-t186b', 'not-in-source']);
});
