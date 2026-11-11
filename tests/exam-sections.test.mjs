import test from "node:test";
import assert from "node:assert/strict";
import * as exam from "../src/exam-session.mjs";
const { sectionQuestions, submitExamSection, continueExam, sectionMistakeIndexes, sectionUnansweredIndexes } = exam;

const questions = [
  { id: "a", category: "tech", correct: "a" },
  { id: "b", category: "tech", correct: "b" },
  { id: "c", category: "tech", correct: "c" },
  { id: "d", category: "rules", correct: "a" },
];
const active = { mode: "exam", page: "question", index: 0, section: { category: "tech", deadline: 100 }, answers: { a: "a", b: "a" } };

test("section navigator marks answered questions without revealing correctness", () => {
  assert.equal(typeof sectionQuestions, "function");
  assert.deepEqual(sectionQuestions(active, questions), [
    { index: 0, answered: true },
    { index: 1, answered: true },
    { index: 2, answered: false },
  ]);
});

test("submitting from any question locks the area and finds the next area", () => {
  const done = submitExamSection(active, questions);
  assert.equal(done.page, "section-result");
  assert.equal(done.completedCategory, "tech");
  assert.equal(done.nextIndex, 3);
  assert.equal(done.section, null);
  assert.deepEqual(done.answers, active.answers);
  assert.equal(typeof sectionMistakeIndexes, "function");
  assert.equal(typeof sectionUnansweredIndexes, "function");
  assert.deepEqual(sectionMistakeIndexes(done, questions), [1]);
  assert.deepEqual(sectionUnansweredIndexes(done, questions), [2]);
  assert.deepEqual(continueExam(done), { ...done, page: "intro", index: 3 });
});

test("the final submitted area continues to the overall exam result", () => {
  const last = { ...active, index: 3, section: { category: "rules", deadline: 200 } };
  const done = submitExamSection(last, questions);
  assert.equal(done.nextIndex, -1);
  assert.equal(continueExam(done).page, "result");
});
