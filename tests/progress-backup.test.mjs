import test from "node:test";
import assert from "node:assert/strict";
import { recordAttempt } from "../engine.mjs";
import { createBackup, readBackup, MAX_BACKUP_BYTES } from "../src/progress-backup.mjs";

const ids = new Set(["hrs-a-t1", "hrs-p-t1"]);
const progress = recordAttempt(recordAttempt({}, "hrs-a-t1", false), "hrs-p-t1", true);
const file = data => new Blob([JSON.stringify(data)]);

test("a progress backup round-trips both classes, mistakes and review dates offline", async () => {
  const backup = createBackup(progress, ids);
  const copy = await readBackup(backup, ids);
  assert.deepEqual(copy.progress, progress);
  assert.equal(new Date(copy.createdAt).toISOString(), copy.createdAt);
  assert.deepEqual(Object.keys(JSON.parse(await backup.text())).sort(), ["createdAt", "format", "progress", "version"]);
});

test("incompatible and incomplete backups are rejected in full before restore", async () => {
  const valid = JSON.parse(await createBackup(progress, ids).text());
  const entry = progress["hrs-p-t1"];
  for (const patch of [
    { version: 2 }, { format: "other" }, { createdAt: "invalid" }, { progress: {} },
    { progress: { ...progress, other: entry } }, { progress: { ...progress, ["__proto__"]: entry } },
    ...[{ correct: -1 }, { incorrect: 0.1 }, { streak: 6 }, { lastCorrect: 1 }, { dueAt: null },
      { correct: 0 }, { correct: Number.MAX_SAFE_INTEGER }, { extra: {} }].map(fields =>
      ({ progress: { ...progress, "hrs-p-t1": { ...entry, ...fields } } })),
  ]) await assert.rejects(readBackup(file({ ...valid, ...patch }), ids));
  await assert.rejects(readBackup(new Blob(["{"]), ids));
  await assert.rejects(readBackup({ size: MAX_BACKUP_BYTES + 1, text: () => JSON.stringify(valid) }, ids));
});

test("older counts without a review schedule remain usable", async () => {
  const old = { "hrs-p-t1": { correct: 1, incorrect: 2 } };
  assert.deepEqual((await readBackup(createBackup(old, ids), ids)).progress, old);
});

test("a correct answer after importing from a clock ahead starts a new exportable streak", async () => {
  const id = "hrs-a-t1";
  const wrong = recordAttempt({}, id, false, 2000);
  const imported = await readBackup(createBackup(wrong, ids), ids);
  const updated = recordAttempt(imported.progress, id, true, 1000);
  const copy = await readBackup(createBackup(updated, ids), ids);
  assert.deepEqual(copy.progress[id], {
    correct: 1, incorrect: 1, lastCorrect: true, streak: 1, dueAt: 86401000,
  });
});
