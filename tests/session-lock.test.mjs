import test from "node:test";
import assert from "node:assert/strict";
import { acquireSessionLock, needsStartConfirmation } from "../src/session-lock.mjs";

test("starting another session requires confirmation whenever a session exists", () => {
  assert.equal(needsStartConfirmation({ page: "home" }), false);
  for (const page of ["question", "intro", "result", "review"]) {
    assert.equal(needsStartConfirmation({ page }), true);
  }
});

test("a second tab waits for the first tab and acquires the lock after release", async () => {
  let held = false;
  const queue = [];
  const locks = { request(_name, options, callback) {
    return new Promise((resolve, reject) => {
      const run = () => {
        held = true;
        Promise.resolve(callback({})).then(() => {
          held = false;
          queue.shift()?.();
          resolve();
        }, reject);
      };
      if (!held) run();
      else if (options.ifAvailable) Promise.resolve(callback(null)).then(resolve, reject);
      else queue.push(run);
    });
  } };
  const first = [], second = [];
  const releaseFirst = acquireSessionLock(locks, (state) => first.push(state));
  await new Promise(setImmediate);
  const releaseSecond = acquireSessionLock(locks, (state) => second.push(state));
  await new Promise(setImmediate);
  assert.deepEqual(first, ["active"]);
  assert.deepEqual(second, ["waiting"]);
  releaseFirst();
  await new Promise(setImmediate);
  assert.deepEqual(second, ["waiting", "active"]);
  releaseSecond();
});

test("unsupported locking never permits an unsafe session", () => {
  const states = [];
  acquireSessionLock(undefined, (state) => states.push(state));
  assert.deepEqual(states, ["unsupported"]);
});
