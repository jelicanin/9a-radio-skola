import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { reviewedLesson } from '../engine.mjs';

test('the eleven previously hidden lessons are visible and add context', async () => {
  const bank = JSON.parse(await readFile(new URL('../data/questions.json', import.meta.url), 'utf8'));
  const ids = ['hrs-a-t274', 'hrs-a-t281', 'hrs-a-t192', 'hrs-a-z87', 'hrs-a-z92',
    'hrs-p-z79', 'hrs-p-z84', 'hrs-p-t157', 'hrs-p-t207', 'hrs-p-t213', 'hrs-p-t214'];
  for (const id of ids) {
    const question = bank.questions.find(item => item.id === id);
    const lesson = reviewedLesson(question);
    assert.ok(lesson, `${id} must be visible`);
    assert.ok(lesson.source && lesson.sourceReference, `${id} must identify its source`);
    assert.notEqual(lesson.paragraphs.join(' ').trim(),
      question.answers.find(answer => answer.id === question.correct).text.trim());
  }
});
