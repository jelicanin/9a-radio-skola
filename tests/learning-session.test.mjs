import test from "node:test";
import assert from "node:assert/strict";
import * as learning from "../src/learning-session.mjs";
import { makeExam } from "../engine.mjs";
import { readFileSync } from "node:fs";

const bank = JSON.parse(readFileSync(new URL("../data/questions.json", import.meta.url)));
const questions = makeExam(bank.questions, "P", () => 0.999999);
const question = questions[0];
const other = bank.questions.find(
  (item) => item.class === "P" && item.category !== question.category,
);
const oldExam = {
  mode: "exam", cls: "P", page: "question", index: 0, checked: false,
  ids: questions.map((item) => item.id),
  answers: { [question.id]: question.correct },
  section: { category: question.category, deadline: 10_000 },
};
const byId = new Map(questions.map((item) => [item.id, item]));

test("bad saved session data cannot enter the question or exam screens", () => {
  assert.equal(learning.validSavedSession(oldExam, byId), true);
  assert.equal(learning.validSavedSession({ ...oldExam, ids: null }, byId), false);
  assert.equal(learning.validSavedSession({ ...oldExam, index: -1 }, byId), false);
  assert.equal(learning.validSavedSession({ ...oldExam, section: null }, byId), false);
  assert.equal(learning.validSavedSession({ ...oldExam, answers: { [question.id]: "missing" } }, byId), false);
  assert.equal(learning.validSavedSession({ ...oldExam, ids: [...oldExam.ids, question.id] }, byId), false);
});

test("submitting an exam section records exactly once before opening the result", () => {
  const withAnswers = { session: oldExam, progress: {} };
  const submitted = learning.finalizeExamSection(withAnswers, questions, 7500);
  assert.equal(submitted.session.page, "section-result");
  assert.equal(submitted.progress[question.id].correct, 1);
  assert.deepEqual(submitted.session.recordedIds, [question.id]);
  assert.strictEqual(learning.finalizeExamSection(submitted, questions, 8000), submitted);
});

test("migrating an older submitted exam records only previously unrecorded answers", () => {
  const legacy = learning.finalizeExamSection({ session: oldExam, progress: {} }, questions, 7500);
  const alreadyRecorded = learning.recordSubmittedExam(legacy, questions, 8000);
  assert.strictEqual(alreadyRecorded, legacy);
  const pending = { session: { ...legacy.session, recordedIds: [] }, progress: {} };
  assert.equal(learning.recordSubmittedExam(pending, questions, 8000).progress[question.id].correct, 1);
  const legacyRecorded = { ...legacy, session: { ...legacy.session, recorded: true, recordedIds: undefined } };
  assert.strictEqual(learning.recordSubmittedExam(legacyRecorded, questions, 8000), legacyRecorded);
});

test("area practice keeps only that area and an exam retake clears every answer", () => {
  const mixed = {
    mode: "study", index: 0, ids: [question.id, other.id],
    answers: { [question.id]: question.correct, [other.id]: other.correct },
  };
  const study = learning.restartSession(mixed, [question, other], true);
  assert.deepEqual(study.ids, [question.id]);
  assert.deepEqual(study.answers, {});
  const exam = learning.restartSession(oldExam, questions, false);
  assert.equal(exam.page, "intro");
  assert.deepEqual(exam.answers, {});
  assert.equal(exam.index, 0);
  assert.equal(exam.answerKey[question.id], question.correct);
});

test("a saved exam uses its assessment answer key after the source key changes", () => {
  const started = learning.restartSession(oldExam, questions, false);
  const revised = questions.map((item) => item === question
    ? { ...item, correct: item.answers.find((option) => option.id !== item.correct).id }
    : item);
  const pinned = learning.pinExamKeys(revised, started);
  assert.equal(pinned[0].correct, question.correct);
  assert.equal(pinned[1], revised[1]);
});
