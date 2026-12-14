import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createLearningStore } from "../src/learning-store.mjs";
import { LEARNING_STATE, PREVIOUS_LEARNING_STATE } from "../src/session-lock.mjs";
import { makeExam } from "../engine.mjs";
import { finalizeExamSection, recordSubmittedExam, validSavedSession } from "../src/learning-session.mjs";

const { questions } = JSON.parse(readFileSync(new URL("../data/questions.json", import.meta.url)));
const exam = makeExam(questions, "P", null);
const first = exam[0];
const active = {
  mode: "exam", page: "question", cls: "P", ids: exam.map(q => q.id), index: 0,
  answers: { [first.id]: first.correct }, section: { category: "tech", deadline: 10000 },
};
const submitted = {
  ...active, page: "section-result", section: null, nextIndex: 20, completedCategory: "tech",
};
const progress = { [first.id]: { correct: 2, incorrect: 1 } };

function fixture(values) {
  const entries = new Map(Object.entries(values).map(([k, v]) => [k, JSON.stringify(v)]));
  const events = new EventTarget();
  const locks = new Map();
  return Object.assign(events, {
    navigator: { locks: { request(name, callback) {
      const queued = (locks.get(name) ?? Promise.resolve()).then(callback);
      locks.set(name, queued);
      return queued;
    } } },
    localStorage: {
      getItem: key => entries.get(key) ?? null,
      setItem: (key, value) => entries.set(key, value),
    },
  });
}

test("a split legacy exam retains its deadline and is submitted once by two tabs", async () => {
  const browser = fixture({ "9a-progress-v1": progress, "9a-session-v2": active });
  const a = createLearningStore(browser);
  const b = createLearningStore(browser);
  const before = a.snapshot().state;
  assert.equal(before.session.section.deadline, 10000);
  assert.equal(validSavedSession(before.session, new Map(exam.map(q => [q.id, q]))), true);
  const submit = state => finalizeExamSection(state, exam, 10000);
  await Promise.all([a.update(before, submit), b.update(b.snapshot().state, submit)]);
  const saved = createLearningStore(browser).snapshot().state;
  assert.equal(saved.session.page, "section-result");
  assert.equal(saved.progress[first.id].correct, 3);
  assert.deepEqual(saved.session.recordedIds, [first.id]);
  assert.deepEqual(a.snapshot().state, saved);
  assert.deepEqual(b.snapshot().state, saved);
});

test("a combined v1 result keeps its revision and previously recorded attempts", async () => {
  const session = { ...submitted, recordedIds: [first.id] };
  const browser = fixture({ [PREVIOUS_LEARNING_STATE]: { revision: 7, session, progress } });
  const store = createLearningStore(browser);
  await store.update(store.snapshot().state, state => recordSubmittedExam(state, exam, 11000));
  assert.deepEqual(store.snapshot().state.progress, progress);
  await store.update(store.snapshot().state, state => ({ ...state, session: { ...state.session, page: "section-review" } }));
  const saved = createLearningStore(browser).snapshot().state;
  assert.equal(saved.revision, 8);
  assert.deepEqual(saved.progress, progress);
  assert.equal(saved.session.page, "section-review");
});

test("an interrupted migration keeps the legacy record and retries safely on reload", async () => {
  const browser = fixture({ "9a-session-v2": submitted, "9a-progress-v1": progress });
  const store = createLearningStore(browser);
  const save = browser.localStorage.setItem;
  browser.localStorage.setItem = () => { throw new Error("storage full"); };
  const recover = state => recordSubmittedExam(state, exam, 12000);
  await store.update(store.snapshot().state, recover);
  assert.equal(store.snapshot().storageError, true);
  assert.equal(store.snapshot().state.progress[first.id].correct, 3);
  assert.equal(browser.localStorage.getItem(LEARNING_STATE), null);
  browser.localStorage.setItem = save;
  const reload = createLearningStore(browser);
  await reload.update(reload.snapshot().state, recover);
  await reload.update(reload.snapshot().state, recover);
  assert.equal(createLearningStore(browser).snapshot().state.progress[first.id].correct, 3);
});

test("a partially migrated record keeps the remaining split progress", async () => {
  const browser = fixture({
    [PREVIOUS_LEARNING_STATE]: { session: active },
    "9a-progress-v1": progress,
  });
  const store = createLearningStore(browser);
  await store.update(store.snapshot().state, state => finalizeExamSection(state, exam, 10000));
  assert.equal(createLearningStore(browser).snapshot().state.progress[first.id].correct, 3);
});

test("unreadable saved data is preserved while the learner continues in memory", async () => {
  const browser = fixture({});
  browser.localStorage.setItem(LEARNING_STATE, "{");
  const store = createLearningStore(browser);
  assert.equal(store.snapshot().storageError, true);
  await store.update(store.snapshot().state, state => ({ ...state, session: active }));
  assert.equal(store.snapshot().state.session.page, "question");
  assert.equal(browser.localStorage.getItem(LEARNING_STATE), "{");
});

test("restore replaces only progress and rejects a stale preview", async () => {
  const browser = fixture({ [LEARNING_STATE]: { revision: 3, progress, session: active } });
  const a = createLearningStore(browser);
  const b = createLearningStore(browser);
  const before = a.snapshot().state;
  const replacement = { [first.id]: { correct: 4, incorrect: 3 } };
  assert.equal(await a.restoreProgress(before, replacement), "saved");
  assert.deepEqual(a.snapshot().state, { ...before, revision: 4, progress: replacement });
  assert.equal(await b.restoreProgress(b.snapshot().state, progress), "changed");
  assert.deepEqual(createLearningStore(browser).snapshot().state, a.snapshot().state);
});

test("a failed restore never substitutes in-memory progress for the saved record", async () => {
  const browser = fixture({ [LEARNING_STATE]: { revision: 2, progress, session: active } });
  const store = createLearningStore(browser);
  const before = store.snapshot().state;
  browser.localStorage.setItem = () => { throw Error("quota"); };
  assert.equal(await store.restoreProgress(before, {}), "failed");
  assert.equal(store.snapshot().state, before);
  assert.deepEqual(createLearningStore(browser).snapshot().state, before);
});

test("partial v2 fills only missing fields from v1 and keeps an explicit reset", async () => {
  for (const [partial, expected] of [
    [{ session: active }, progress],
    [{ progress }, progress],
    [{ progress: {} }, {}],
  ]) {
    const browser = fixture({
      [LEARNING_STATE]: { revision: 8, ...partial },
      [PREVIOUS_LEARNING_STATE]: { revision: 7, session: active, progress },
    });
    const store = createLearningStore(browser);
    const before = store.snapshot().state;
    assert.deepEqual(before.progress, expected);
    assert.equal(before.session.section.deadline, 10000);
    await store.update(before, state => ({ ...state, session: submitted }));
    const saved = createLearningStore(browser).snapshot().state;
    assert.equal(saved.revision, 9);
    assert.deepEqual(saved.progress, expected);
  }
});

test("a damaged legacy field does not hide the readable field or permit overwrites", async () => {
  for (const damaged of ["9a-session-v2", "9a-progress-v1"]) {
    const browser = fixture({ "9a-session-v2": active, "9a-progress-v1": progress });
    browser.localStorage.setItem(damaged, "{");
    const store = createLearningStore(browser);
    const { state, storageError } = store.snapshot();
    assert.equal(storageError, true);
    if (damaged === "9a-session-v2") assert.deepEqual(state.progress, progress);
    else assert.equal(state.session.section.deadline, 10000);
    await store.update(state, saved => ({ ...saved, session: submitted }));
    assert.equal(browser.localStorage.getItem(damaged), "{");
    assert.equal(browser.localStorage.getItem(LEARNING_STATE), null);
  }
});
