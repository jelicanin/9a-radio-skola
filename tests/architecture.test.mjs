import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import test from "node:test";
import { parseSync } from "vite";

const root = new URL("../", import.meta.url);

function inspect(file) {
  const { program, module, errors } = parseSync(file, readFileSync(new URL(file, root), "utf8"));
  assert.deepEqual(errors, [], file);
  const names = new Set();
  function visit(node) {
    if (!node || typeof node !== "object") return;
    if (node.type === "Identifier") names.add(node.name);
    for (const child of Object.values(node)) visit(child);
  }
  visit(program);
  return { names, imports: module.staticImports };
}

test("scoring and session rules work independently of browser storage and React", () => {
  for (const file of ["engine.mjs", "src/exam-session.mjs", "src/learning-session.mjs"]) {
    const { names, imports } = inspect(file);
    for (const name of ["window", "document", "navigator", "localStorage", "sessionStorage"]) {
      assert.ok(!names.has(name), `${file} depends on ${name}`);
    }
    for (const { moduleRequest } of imports) {
      assert.doesNotMatch(moduleRequest.value, /^(react(-dom)?(\/|$))|\.jsx$|\/(learning-store|session-lock)\.mjs$/, file);
    }
  }
});

test("views delegate persistence and grading to the learning modules", () => {
  const displayAndTiming = new Set(["EXAM_RULES", "answerImage", "questionImage", "startExamSection", "examSectionRemaining"]);
  for (const path of readdirSync(new URL("src/", root), { recursive: true })) {
    if (!path.endsWith(".jsx")) continue;
    const file = "src/" + path;
    const { names, imports } = inspect(file);
    for (const key of ["localStorage", "sessionStorage", "updateSavedLearningState"]) {
      assert.ok(!names.has(key), `${file} must use the learning store for ${key}`);
    }
    for (const { moduleRequest, entries } of imports) {
      if (!moduleRequest.value.endsWith("/engine.mjs")) continue;
      for (const { importName } of entries) {
        assert.ok(displayAndTiming.has(importName.name), `${file} should delegate ${importName.name} to a session module`);
      }
    }
  }
});
