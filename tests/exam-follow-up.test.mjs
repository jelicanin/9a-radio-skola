import { test } from 'node:test';
import assert from 'node:assert/strict';
import { examFollowUp } from '../engine.mjs';

test('exam follow-up separates incorrect and unanswered questions in original order', () => {
  const questions = [{id:'a',correct:'b'},{id:'b',correct:'a'},{id:'c',correct:'d'},{id:'d',correct:'c'}];
  const answers = {a:'b',b:'c',d:'a'};
  assert.deepEqual(examFollowUp(questions, answers), {mistakes:['b','d'],unanswered:['c']});
});

test('exam follow-up handles a complete or entirely unanswered test', () => {
  const questions = [{id:'a',correct:'b'}];
  assert.deepEqual(examFollowUp(questions, {a:'b'}), {mistakes:[],unanswered:[]});
  assert.deepEqual(examFollowUp(questions, {}), {mistakes:[],unanswered:['a']});
});
