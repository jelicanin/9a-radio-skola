import { test } from 'node:test';
import assert from 'node:assert/strict';
import { selectQuestions, score, recordAttempt } from '../engine.mjs';
const questions = [
  { id: 'p1', reviewStatus: 'verified', category: 'tech', correct: 'b' },
  { id: 'p2', reviewStatus: 'verified', category: 'rules', correct: 'a' },
  { id: 'p3', reviewStatus: 'verified', category: 'tech', correct: 'c' },
];
test('category practice only includes matching questions', () => {
  assert.deepEqual(selectQuestions(questions, 'tech').map(q => q.id), ['p1', 'p3']);
});
test('exam results count unanswered separately and do not claim a pass', () => {
  assert.deepEqual(score(questions, { p1: 'b', p2: 'b' }), { correct: 1, incorrect: 1, unanswered: 1, total: 3, percent: 33 });
});
test('attempt history tracks correct and wrong answers independently', () => {
  const first = recordAttempt({}, 'p1', false);
  const result = recordAttempt(first, 'p1', true).p1;
  assert.equal(result.correct, 1);
  assert.equal(result.incorrect, 1);
  assert.equal(result.lastCorrect, true);
});

test('passing requires the threshold in every section, not just overall', async () => {
  const { sectionResults } = await import('../engine.mjs');
  const qs = [{id:'a',category:'tech',correct:'a'}, {id:'b',category:'tech',correct:'a'}, {id:'c',category:'rules',correct:'a'}];
  const result = sectionResults(qs, {a:'a',b:'a',c:'b'}, ['tech','rules'], 60);
  assert.equal(result.passed, false);
  assert.equal(result.sections[0].percent, 100);
  assert.equal(result.sections[1].percent, 0);
});
test('a missing section cannot count as passed', async () => {
  const { sectionResults } = await import('../engine.mjs');
  assert.equal(sectionResults([{id:'a',category:'tech',correct:'a'}], {a:'a'}, ['tech','rules'], 60).passed, false);
});

test('mock exam uses the required number of questions in each section', async () => {
  const { makeExam } = await import('../engine.mjs');
  const pool = ['tech','rules','operation'].flatMap(category => Array.from({length: 45}, (_, i) => ({ id: `${category}-${i}`, class: 'A', category, reviewStatus: 'verified' })));
  const exam = makeExam(pool, 'A', () => 0.5);
  assert.equal(exam.length, 80);
  assert.deepEqual(['tech','rules','operation'].map(c => exam.filter(q => q.category === c).length), [40,20,20]);
  assert.equal(new Set(exam.map(q => q.id)).size, 80);
});
test('a full mock exam cannot start with insufficient questions', async () => {
  const { makeExam } = await import('../engine.mjs');
  assert.throws(() => makeExam([{id:'1',class:'P',category:'tech'}], 'P'), /insufficient/i);
});

test('question images accept embedded PNG data and require an accessible description', async () => {
  const { questionImage } = await import('../engine.mjs');
  assert.deepEqual(questionImage({ image: { src: 'data:image/png;base64,aGVsbG8=', alt: 'Shematski prikaz otpornika' } }), { src: 'data:image/png;base64,aGVsbG8=', alt: 'Shematski prikaz otpornika' });
  assert.equal(questionImage({ image: { src: 'data:image/svg+xml;base64,PHN2Zz4=', alt: 'Slika' } }), null);
  assert.equal(questionImage({ image: { src: 'data:image/png;base64,aGVsbG8=', alt: '' } }), null);
  assert.equal(questionImage({}), null);
});

test('answer images require an embedded image and a meaningful description', async () => {
  const { answerImage } = await import('../engine.mjs');
  assert.equal(typeof answerImage, 'function');
  const img = { src: 'data:image/png;base64,aGVsbG8=', alt: 'Signal s pozitivnim poluperiodama' };
  assert.deepEqual(answerImage({ id: 'a', text: '', image: img }), img);
  assert.equal(answerImage({ id: 'a', image: { ...img, alt: ' ' } }), null);
  assert.equal(answerImage({ id: 'a', image: { ...img, src: 'https://example.com/picture.png' } }), null);
  assert.equal(answerImage({ id: 'a', text: 'Odgovor' }), null);
});

test('the local question data has unique ids, valid answer keys and learning material', async () => {
  const { readFile } = await import('node:fs/promises');
  const bank = JSON.parse(await readFile(new URL('../data/questions.json', import.meta.url), 'utf8'));
  assert.equal(new Set(bank.questions.map(q => q.id)).size, bank.questions.length);
  for (const q of bank.questions) {
    assert.ok(['A', 'P'].includes(q.class), q.id);
    assert.ok(bank.categories.some(c => c.id === q.category), q.id);
    assert.ok(q.answers.some(a => a.id === q.correct), q.id);
    for (const answer of q.answers) {
      const { answerImage } = await import('../engine.mjs');
      if (answer.image) assert.ok(answerImage(answer), q.id);
      assert.ok(answer.text?.trim() || answerImage(answer), q.id);
    }
    assert.ok(q.lesson?.title && q.lesson?.paragraphs?.some(x => x.trim()), q.id);
    if (q.image) assert.ok((await import('../engine.mjs')).questionImage(q), q.id);
  }
});

test('complete mock exam applies the per-section threshold even when the total is high', async () => {
  const { examResult } = await import('../engine.mjs');
  const qs = ['tech', 'rules', 'operation'].flatMap(category => Array.from({length: 20}, (_, i) => ({ id: `${category}-${i}`, category, correct: 'a' })));
  const answers = Object.fromEntries(qs.map(q => [q.id, q.category === 'rules' && Number(q.id.split('-')[1]) >= 11 ? 'b' : 'a']));
  const result = examResult(qs, answers, 'P');
  assert.equal(result.score.correct, 51);
  assert.equal(result.sections.find(s => s.category === 'rules').correct, 11);
  assert.equal(result.passed, false);
});
test('a partial mock cannot be reported as an official-style pass', async () => {
  const { examResult } = await import('../engine.mjs');
  const qs = ['tech','rules','operation'].map(category => ({ id:category, category, correct:'a' }));
  assert.throws(() => examResult(qs, {tech:'a',rules:'a',operation:'a'}, 'P'), /composition/i);
});

test('unreviewed questions cannot silently enter a mock exam', async () => {
  const { makeExam } = await import('../engine.mjs');
  const pool = ['tech','rules','operation'].flatMap(category => Array.from({length: 20}, (_, i) => ({ id:`${category}-${i}`, class:'P', category, reviewStatus:'pending' })));
  assert.throws(() => makeExam(pool, 'P'), /insufficient/i);
});

test('review selection includes questions last answered incorrectly within the chosen category', async () => {
  const { practiceQuestions } = await import('../engine.mjs');
  const progress = { p1: { lastCorrect: false }, p2: { lastCorrect: false }, p3: { lastCorrect: true } };
  assert.deepEqual(practiceQuestions(questions, 'tech', 'mistakes', progress).map(q => q.id), ['p1']);
  assert.deepEqual(practiceQuestions(questions, 'tech', 'all', progress).map(q => q.id), ['p1','p3']);
});

test('practice can target one technical topic and respects the mistake filter', async () => {
  const { practiceQuestions } = await import('../engine.mjs');
  const qs = [
    {id:'one',reviewStatus:'verified',category:'tech',subcategory:'theory'},
    {id:'two',reviewStatus:'verified',category:'tech',subcategory:'components'},
    {id:'three',reviewStatus:'verified',category:'tech',subcategory:'theory'},
  ];
  const progress = {one:{lastCorrect:false},two:{lastCorrect:false},three:{lastCorrect:true}};
  assert.deepEqual(practiceQuestions(qs,'tech','mistakes',progress,'theory').map(q => q.id), ['one']);
});

test('spaced review advances only when the scheduled review is due and resets on an error', () => {
  const day = 86400000, start = 1700000000000;
  let p = recordAttempt({}, 'p1', true, start);
  assert.equal(p.p1.streak, 1);
  assert.equal(p.p1.dueAt, start + day);
  p = recordAttempt(p, 'p1', true, start + 1000);
  assert.equal(p.p1.streak, 1);
  assert.equal(p.p1.dueAt, start + day);
  p = recordAttempt(p, 'p1', true, start + day);
  assert.equal(p.p1.streak, 2);
  assert.equal(p.p1.dueAt, start + day + 3 * day);
  p = recordAttempt(p, 'p1', false, start + day + 1000);
  assert.equal(p.p1.streak, 0);
  assert.equal(p.p1.dueAt, start + day + 1000);
});
test('due review excludes unseen questions and accepts older saved progress', async () => {
  const { practiceQuestions } = await import('../engine.mjs');
  const progress = { p1:{lastCorrect:true,dueAt:101}, p2:{lastCorrect:true}, p3:{lastCorrect:false,dueAt:99} };
  assert.deepEqual(practiceQuestions(questions,'all','due',progress,'all',100).map(q=>q.id), ['p2','p3']);
});

test('exam section deadline uses elapsed wall time and expires at the boundary', async () => {
  const { startExamSection, examSectionRemaining } = await import('../engine.mjs');
  const section = startExamSection('A', 'tech', 1000);
  assert.equal(examSectionRemaining(section, 1000), 45 * 60 * 1000);
  assert.equal(examSectionRemaining(section, 1000 + 45 * 60 * 1000 - 1), 1);
  assert.equal(examSectionRemaining(section, 1000 + 45 * 60 * 1000), 0);
  assert.equal(examSectionRemaining(section, 1000 + 90 * 60 * 1000), 0);
  assert.throws(() => startExamSection('A', 'unknown', 1000));
});

test('every technical question is selectable through a valid technical topic', async () => {
  const { readFile } = await import('node:fs/promises');
  const bank = JSON.parse(await readFile(new URL('../data/questions.json', import.meta.url), 'utf8'));
  const topics = new Set(bank.subcategories.filter(s => s.category === 'tech').map(s => s.id));
  const missing = bank.questions.filter(q => q.category === 'tech' && !topics.has(q.subcategory)).map(q => q.id);
  assert.deepEqual(missing, []);
});


test('practice excludes demonstration and unreviewed questions', async () => {
  const { practiceQuestions } = await import('../engine.mjs');
  const pool = [
    { id:'verified', category:'operation', reviewStatus:'verified' },
    { id:'demo', category:'operation', reviewStatus:'demonstration' },
    { id:'pending', category:'operation', reviewStatus:'pending' },
    { id:'missing', category:'operation' },
  ];
  assert.deepEqual(practiceQuestions(pool, 'operation', 'all', {}).map(q => q.id), ['verified']);
});

test('live learning accuracy counts only answered questions', async () => {
  const { learningProgress } = await import('../engine.mjs');
  assert.deepEqual(learningProgress(questions, {}), { correct: 0, incorrect: 0, answered: 0, percent: 0 });
  assert.deepEqual(learningProgress(questions, { p1: 'b', p2: 'a' }), { correct: 2, incorrect: 0, answered: 2, percent: 100 });
  assert.deepEqual(learningProgress(questions, { p1: 'a', p2: 'a' }), { correct: 1, incorrect: 1, answered: 2, percent: 50 });
});

test('source answer labels e to h are retained for A operation questions 44 and 47', async () => {
  const { readFile } = await import('node:fs/promises');
  const bank = JSON.parse(await readFile(new URL('../data/questions.json', import.meta.url), 'utf8'));
  for (const id of ['hrs-a-o44', 'hrs-a-o47']) {
    const q = bank.questions.find(item => item.id === id);
    assert.deepEqual(q.answers.map(answer => answer.id), ['e','f','g','h']);
    assert.equal(q.correct, 'e');
  }
});

test('source wording for selected A technical answers remains unchanged', async () => {
  const { readFile } = await import('node:fs/promises');
  const bank = JSON.parse(await readFile(new URL('../data/questions.json', import.meta.url), 'utf8'));
  const answer = (question, label) => bank.questions.find(q => q.id === question).answers.find(a => a.id === label).text;
  assert.equal(answer('hrs-a-t19', 'c'), 'Dzulov zakon,');
  assert.equal(answer('hrs-a-t64', 'a'), 'Operaciono pojačalo,');
  assert.equal(answer('hrs-a-t70', 'b'), 'niskopropusni filtar Pi,');
  assert.equal(answer('hrs-a-t71', 'b'), 'niskropusni filtar Pi,');
});

test('only source-reviewed learning content is displayed', async () => {
  const engine = await import('../engine.mjs');
  assert.equal(typeof engine.reviewedLesson, 'function');
  const pending = { lesson: { title: 'Pending', paragraphs: ['Unreviewed'] } };
  const reviewed = { lesson: { title: 'Reviewed', paragraphs: ['Source checked'], reviewStatus: 'supplied-source-reviewed' } };
  assert.equal(engine.reviewedLesson(pending), null);
  assert.deepEqual(engine.reviewedLesson(reviewed), reviewed.lesson);
  assert.equal(engine.reviewedLesson({}), null);
});

test('A operation question 25 retains the source spelling', async () => {
  const { readFile } = await import('node:fs/promises');
  const bank = JSON.parse(await readFile(new URL('../data/questions.json', import.meta.url), 'utf8'));
  const question = bank.questions.find(q => q.id === 'hrs-a-o25');
  assert.equal(question.answers.find(a => a.id === 'd').text, 'samo ako tu radi korespodent.');
});

test('A regulations questions 56 to 59 retain the source spelling', async () => {
  const { readFile } = await import('node:fs/promises');
  const bank = JSON.parse(await readFile(new URL('../data/questions.json', import.meta.url), 'utf8'));
  for (const n of [56, 57, 58, 59]) {
    const question = bank.questions.find(q => q.id === `hrs-a-z${n}`);
    assert.match(question.question, /ne smije priječi vrijednost/);
  }
});

test('A technical questions retain source spellings for named circuits', async () => {
  const { readFile } = await import('node:fs/promises');
  const bank = JSON.parse(await readFile(new URL('../data/questions.json', import.meta.url), 'utf8'));
  const q = n => bank.questions.find(item => item.id === `hrs-a-t${n}`);
  assert.equal(q(77).answers.find(a => a.id === 'b').text, 'viskopropusni,');
  assert.match(q(89).question, /Greatzov/);
  for (const answer of q(89).answers) assert.match(answer.text, /Greatzov/);
  for (const n of [92, 94]) assert.match(q(n).answers.find(a => a.id === 'c').text, /Greatzov/);
  assert.match(q(133).answers.find(a => a.id === 'd').text, /sintezator/);
  for (const n of [135, 136]) assert.match(q(n).question, /sintezatora/);
  for (const label of ['a', 'd']) assert.match(q(137).answers.find(a => a.id === label).text, /sintezator/);
  assert.match(q(223).question, /susrećemo se pojavom/);
});

test('repeated exam recording counts only answers that have not already been recorded', async () => {
  const {recordExamAttempts} = await import('../engine.mjs');
  const questions = [{id:'tech-1',correct:'a'}, {id:'rules-1',correct:'b'}];
  const first = recordExamAttempts({}, questions, {'tech-1':'a','rules-1':'a'}, []);
  assert.equal(first.progress['tech-1'].correct, 1);
  assert.equal(first.progress['rules-1'].incorrect, 1);
  const retake = recordExamAttempts(first.progress, questions, {'tech-1':'b','rules-1':'a'}, ['rules-1']);
  assert.equal(retake.progress['tech-1'].incorrect, 1);
  assert.equal(retake.progress['rules-1'].incorrect, 1);
  assert.deepEqual(new Set(retake.recordedIds), new Set(['tech-1','rules-1']));
});
