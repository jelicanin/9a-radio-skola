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

test("source order starts an untimed exam intro and pins the selected answer key", () => {
  const session = learning.startSession("exam", bank, { cls: "P", examOrder: "source" });
  assert.equal(session.page, "intro");
  assert.equal(session.section, null);
  assert.equal(session.ids.length, 60);
  assert.equal(session.ids[0], "hrs-p-t1");
  assert.equal(session.answerKey["hrs-p-t1"], "a");
  assert.equal(learning.sessionResults(session, questions), null);
});

test("study starts with the requested number of eligible questions and preserves the source order", () => {
  const selection = { cls: "P", category: "tech", focus: "mistakes", order: "source", count: "1" };
  const empty = learning.studyOptions(bank, selection, {});
  assert.equal(learning.startSession("study", bank, selection, empty), null);
  const prepared = learning.studyOptions(bank, selection, {
    "hrs-p-t2": { lastCorrect: false },
    "hrs-p-t1": { lastCorrect: false },
  });
  const study = learning.startSession("study", bank, selection, prepared);
  assert.deepEqual(study.ids, ["hrs-p-t1"]);
  assert.equal(study.page, "question");
  assert.equal(study.answerKey, undefined);
});

test("an answer can change until the deadline and counts only on submission", () => {
  const state = { session: oldExam, progress: {} };
  const wrong = question.answers.find((item) => item.id !== question.correct).id;
  const changed = learning.answerQuestion(state, question, wrong, 9999);
  assert.equal(changed.session.answers[question.id], wrong);
  assert.deepEqual(changed.progress, {});
  assert.strictEqual(learning.answerQuestion(changed, question, question.correct, 10000), changed);
  const done = learning.finalizeExamSection(changed, questions, 10000);
  assert.equal(done.progress[question.id].incorrect, 1);
  assert.strictEqual(learning.answerQuestion(done, question, question.correct, 10001), done);
});
