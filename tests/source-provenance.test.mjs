import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import assert from 'node:assert/strict';

// Metadata consistency does not prove that the cited page contains the question.
const docs = {
  A: {
    operation: ['RA_ispiti_7_A_razred_Pravila_i_postupci.pdf', 9, 'o'],
    rules: ['RA_ispiti_8_A_razred_HR_i_medjunarodni_propisi.pdf', 13, 'z'],
    tech: ['RA_ispiti_9_A_razred_Tehnicki_dio.pdf', 40, 't'],
  },
  P: {
    operation: ['RA_ispiti_10_P_razred_Pravila_i_postupci.pdf', 8, 'o'],
    rules: ['RA_ispiti_11_P_razred_HR_i_medjunarodni_propisi.pdf', 12, 'z'],
    tech: ['RA_ispiti_12_P_razred_Tehnicki_dio.pdf', 29, 't'],
  },
};
const base = 'https://www.hamradio.hr/download/';

function provenanceIssues(questions) {
  return questions.flatMap(q => {
    const doc = docs[q.class]?.[q.category];
    if (!doc) return [q.id];
    const [name, pageCount, prefix] = doc;
    const match = q.id.match(new RegExp(`^hrs-${q.class.toLowerCase()}-${prefix}(\\d+)$`));
    const unnumbered = q.id === 'hrs-a-t186b';
    const numberMatches = unnumbered ? q.provenance?.questionNumber === null
      : match && q.provenance?.questionNumber === Number(match[1]);
    return q.provenance?.questionSource === base + name && numberMatches &&
      Number.isInteger(q.provenance?.page) && q.provenance.page >= 1 && q.provenance.page <= pageCount
      ? [] : [q.id];
  }).sort();
}

test('question provenance identifies the corresponding source document and a valid page', async () => {
  const { questions } = JSON.parse(await readFile(new URL('../data/questions.json', import.meta.url), 'utf8'));
  assert.deepEqual(provenanceIssues(questions), []);
});

test('provenance validation catches a wrong document, number or page', () => {
  const q = { id: 'hrs-a-t1', class: 'A', category: 'tech', provenance: {
    questionSource: base + docs.A.tech[0], questionNumber: 1, page: 1,
  } };
  assert.deepEqual(provenanceIssues([q]), []);
  for (const provenance of [
    { ...q.provenance, questionSource: base + docs.P.tech[0] },
    { ...q.provenance, questionNumber: 2 },
    { ...q.provenance, page: 41 },
  ]) assert.deepEqual(provenanceIssues([{ ...q, provenance }]), ['hrs-a-t1']);
});
