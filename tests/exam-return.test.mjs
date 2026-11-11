import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startExamPractice, restoreExamResult } from '../src/exam-session.mjs';

test('practice retains the completed exam and restores its result after reload', () => {
  const exam = {page:'result', mode:'exam', cls:'A', ids:['one','two'], answers:{one:'a'}, index:1, recorded:true, recordedIds:['one']};
  const practice = startExamPractice(exam, ['two']);
  assert.deepEqual(practice.ids, ['two']);
  assert.equal(practice.mode, 'study');
  const reloaded = JSON.parse(JSON.stringify({...practice, page:'result', answers:{two:'b'}}));
  assert.deepEqual(restoreExamResult(reloaded), exam);
});

test('practice does not start with empty items or from a non-exam session', () => {
  assert.equal(startExamPractice({page:'result', mode:'exam'}, []), null);
  assert.equal(startExamPractice({page:'result', mode:'study'}, ['one']), null);
  assert.equal(restoreExamResult({page:'result', mode:'study'}), null);
});
