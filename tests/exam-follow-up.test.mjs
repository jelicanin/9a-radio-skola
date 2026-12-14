import { test } from 'node:test';
import assert from 'node:assert/strict';
import { examFollowUp, score } from '../engine.mjs';

test('scoring and follow-up both treat an inherited answer as unanswered', () => {
  const questions = [
    { id: 'first', correct: 'a' },
    { id: 'second', correct: 'b' },
    { id: 'third', correct: 'c' },
  ];
  const answers = Object.create({ third: 'a' });
  answers.first = 'a';
  answers.second = 'a';

  assert.deepEqual(examFollowUp(questions, answers), {
    mistakes: ['second'], unanswered: ['third'],
  });
  assert.deepEqual(score(questions, answers), {
    correct: 1, incorrect: 1, unanswered: 1, total: 3, percent: 33,
  });
});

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
