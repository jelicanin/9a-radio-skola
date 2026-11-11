import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import assert from 'node:assert/strict';

test('exam questions do not include extra answer notices', async () => {
  const bank = JSON.parse(await readFile(new URL('../data/questions.json', import.meta.url), 'utf8'));
  for (const question of bank.questions) {
    assert.equal(question.safetyWarning, undefined, question.id);
    assert.equal(question.sourceWarning, undefined, question.id);
  }
});
