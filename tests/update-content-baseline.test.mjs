import { execFile } from 'node:child_process';
import { mkdtemp, mkdir, readFile, writeFile, copyFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const run = promisify(execFile);

test('baseline update affects only one existing question and rejects unknown IDs', async () => {
  const root = await mkdtemp(join(tmpdir(), 'radio-baseline-'));
  try {
    await mkdir(join(root, 'scripts'));
    await mkdir(join(root, 'data'));
    await mkdir(join(root, 'tests', 'fixtures'), { recursive: true });
    for (const name of ['content-fingerprint.mjs', 'update-question-baseline.mjs']) {
      await copyFile(new URL(`../scripts/${name}`, import.meta.url), join(root, 'scripts', name));
    }
    const question = { id: 'hrs-a-t1', question: 'New wording', answers: [{ id: 'a', text: 'Answer' }] };
    await writeFile(join(root, 'data', 'questions.json'), JSON.stringify({ questions: [question] }));
    const baselinePath = join(root, 'tests', 'fixtures', 'question-content-baseline.json');
    await writeFile(baselinePath, JSON.stringify({ hashes: { 'hrs-a-t1': 'old', 'hrs-a-t2': 'keep' } }));
    const script = join(root, 'scripts', 'update-question-baseline.mjs');
    await run(process.execPath, [script, 'hrs-a-t1']);
    const updated = JSON.parse(await readFile(baselinePath, 'utf8'));
    assert.match(updated.hashes['hrs-a-t1'], /^[a-f0-9]{64}$/);
    assert.equal(updated.hashes['hrs-a-t2'], 'keep');
    await assert.rejects(run(process.execPath, [script, 'hrs-a-t9999']));
    assert.deepEqual(JSON.parse(await readFile(baselinePath, 'utf8')), updated);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
