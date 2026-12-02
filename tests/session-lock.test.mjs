import test from "node:test";
import assert from "node:assert/strict";
import { needsStartConfirmation, updateSavedLearningState } from "../src/session-lock.mjs";

test("starting another session requires confirmation whenever a session exists", () => {
  assert.equal(needsStartConfirmation({ page: "home" }), false);
  for (const page of ["question", "intro", "result", "review"]) {
    assert.equal(needsStartConfirmation({ page }), true);
  }
});

function storageFixture(progress = {}) {
  let current = { revision: 0, progress, session: { answers: {} } };
  const tails = new Map();
  const locks = {
    request(name, callback) {
      const queued = (tails.get(name) ?? Promise.resolve()).then(callback);
      tails.set(name, queued);
      return queued;
    },
  };
  const read = () => structuredClone(current);
  const write = (value) => { current = value; return true; };
  return { locks, read, write };
}

test("tabs can save in turn and a stale action cannot overwrite a newer answer", async () => {
  const { locks, read, write } = storageFixture({ q0: { correct: 2 } });
  const initial = read();
  const submit = (state, answer) => ({
    ...state, session: { answers: { q1: answer } },
  });
  const applied = [];
  const apply = (next, saved) => applied.push([next, saved]);
  await Promise.all([
    updateSavedLearningState(locks, initial, read, write, (state) => submit(state, "a"), apply),
    updateSavedLearningState(locks, initial, read, write, (state) => submit(state, "b"), apply),
  ]);
  assert.deepEqual(read(), { revision: 1, progress: initial.progress, session: { answers: { q1: "a" } } });
  assert.deepEqual(applied, [[read(), true], [read(), true]]);
  await updateSavedLearningState(locks, read(), read, write, (state) => submit(state, "c"), apply);
  assert.equal(read().revision, 2);
  assert.equal(read().session.answers.q1, "c");
});

test("a legacy save made before the first new tab writes is not replaced by a stale action", async () => {
  const { locks, read, write } = storageFixture();
  const initial = read();
  const legacy = { ...initial, session: { answers: { q1: "d" } } };
  write(legacy);
  let applied;
  await updateSavedLearningState(locks, initial, read, write, () => assert.fail("stale action"), (state) => { applied = state; });
  assert.deepEqual(applied, legacy);
  assert.deepEqual(read(), legacy);
});

test("migration waits for an older tab and keeps its last answer", async () => {
  const legacyLock = "9a-radio-skola-session";
  let releaseLegacy;
  const legacyTab = new Promise((resolve) => { releaseLegacy = resolve; });
  let current = { revision: 0, progress: {}, session: { answers: {} } };
  const initial = current;
  const locks = {
    request: (name, callback) => name === legacyLock ? legacyTab.then(callback) : Promise.resolve().then(callback),
  };
  const read = () => current;
  const write = (value) => { current = value; return true; };
  const startNewSession = (state) => ({ ...state, session: { answers: { q2: "a" } } });
  let applied;
  const apply = (value) => { applied = value; };

  const pending = updateSavedLearningState(locks, initial, read, write, startNewSession, apply);
  await Promise.resolve();
  assert.strictEqual(current, initial, "migration must wait while the older tab owns its session");

  const oldTabSave = { ...initial, session: { answers: { q1: "d" } } };
  write(oldTabSave);
  releaseLegacy();
  await pending;
  assert.deepEqual(applied, oldTabSave);
  assert.deepEqual(read(), oldTabSave);

  await updateSavedLearningState(locks, read(), read, write,
    (state) => ({ ...state, session: { answers: { ...state.session.answers, q2: "b" } } }), apply);
  assert.deepEqual(read().session.answers, { q1: "d", q2: "b" });
  assert.equal(read().revision, 1);
});
