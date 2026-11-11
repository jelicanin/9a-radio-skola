import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import assert from 'node:assert/strict';

// A permitted URL does not prove that every claim in a lesson is supported.
const permittedSources = new Set([
  'https://www.itu.int/rec/dologin_pub.asp?id=T-REC-G.100.1-201506-I%21%21PDF-E&lang=e&type=items',
  'https://narodne-novine.nn.hr/clanci/sluzbeni/2022_12_150_2313.html',
  'https://www.hamradio.hr/download/Pasaric_Radioamaterizam_za_mlade.pdf',
  'https://www.hamradio.hr/download/RA_ispiti_1_Odluka_o_provodjenju_ispita.pdf',
  'https://www.hamradio.hr/download/RA_ispiti_7_A_razred_Pravila_i_postupci.pdf',
  'https://www.hamradio.hr/download/RA_ispiti_8_A_razred_HR_i_medjunarodni_propisi.pdf',
  'https://www.hamradio.hr/download/RA_ispiti_9_A_razred_Tehnicki_dio.pdf',
  'https://www.hamradio.hr/download/RA_ispiti_10_P_razred_Pravila_i_postupci.pdf',
  'https://www.hamradio.hr/download/RA_ispiti_11_P_razred_HR_i_medjunarodni_propisi.pdf',
  'https://www.hamradio.hr/download/RA_ispiti_12_P_razred_Tehnicki_dio.pdf',
  'https://www.hamradio.hr/download/CEPT_preporuka_TR61_01.pdf',
  'https://www.who.int/news-room/questions-and-answers/item/radiation-electromagnetic-fields',
  'https://www.icnirp.org/cms/upload/publications/ICNIRPrfgdl2020.pdf',
  'https://app.hakom.hr/default.aspx?id=348',
  'https://narodne-novine.nn.hr/clanci/sluzbeni/2022_07_76_1116.html',
]);

function invalidDisplayedSources(questions) {
  return questions.filter(q => ['supplied-source-reviewed', 'reliable-source-reviewed'].includes(q.lesson?.reviewStatus) &&
    (!permittedSources.has(q.lesson.source) || !q.lesson.sourceReference?.trim()))
    .map(q => q.id).sort();
}

test('reviewed lessons cite a permitted source and reference', async () => {
  const { questions } = JSON.parse(await readFile(new URL('../data/questions.json', import.meta.url), 'utf8'));
  assert.deepEqual(invalidDisplayedSources(questions), []);
});

test('unrecorded or incomplete sources are rejected for reviewed lessons', () => {
  const base = { id: 'one', lesson: { reviewStatus: 'supplied-source-reviewed',
    source: 'https://example.com/source.pdf', sourceReference: 'Page 1' } };
  assert.deepEqual(invalidDisplayedSources([base]), ['one']);
  assert.deepEqual(invalidDisplayedSources([{ ...base, lesson: { ...base.lesson,
    source: [...permittedSources][0], sourceReference: ' ' } }]), ['one']);
  assert.deepEqual(invalidDisplayedSources([{ ...base, lesson: { ...base.lesson,
    reviewStatus: 'pending' } }]), []);
  assert.deepEqual(invalidDisplayedSources([{ ...base, lesson: { ...base.lesson,
    reviewStatus: 'reliable-source-reviewed' } }]), ['one']);
});
