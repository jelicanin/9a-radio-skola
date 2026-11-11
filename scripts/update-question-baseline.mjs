import { readFile, writeFile, rename } from 'node:fs/promises';
import { fingerprint } from './content-fingerprint.mjs';

const id = process.argv[2];
if (process.argv.length !== 3 || !/^hrs-[ap]-[toz]\d+b?$/.test(id ?? '')) {
  throw new Error('Provide one existing question ID, for example hrs-a-t21.');
}

const bankUrl = new URL('../data/questions.json', import.meta.url);
const baselineUrl = new URL('../tests/fixtures/question-content-baseline.json', import.meta.url);
const [bank, baseline] = await Promise.all([
  readFile(bankUrl, 'utf8').then(JSON.parse),
  readFile(baselineUrl, 'utf8').then(JSON.parse),
]);
const matches = bank.questions.filter(question => question.id === id);
if (matches.length !== 1 || !Object.hasOwn(baseline.hashes, id)) {
  throw new Error('Question must exist exactly once in the bank and the recorded baseline.');
}

baseline.hashes[id] = fingerprint(matches[0]);
const temporaryUrl = new URL(`./question-content-baseline.${process.pid}.tmp`, baselineUrl);
await writeFile(temporaryUrl, JSON.stringify(baseline, null, 2) + '\n', { flag: 'wx' });
await rename(temporaryUrl, baselineUrl);
console.log(`Updated ${id}; source comparison remains a manual responsibility.`);
