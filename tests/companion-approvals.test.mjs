import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import assert from "node:assert/strict";
import test from "node:test";
import { createCompanionReviewRecord, loadApprovedCompanions } from "../scripts/approved-companions.mjs";

async function reviewFixture(t) {
  const directory = await mkdtemp(join(tmpdir(), "companion-review-test-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const write = (file, value) => writeFile(join(directory, file), JSON.stringify(value));
  const writeApprovals = (approvals) => write("learning-companion-approvals.json", { schemaVersion: 1, approvals });
  const question = {
    id: "hrs-a-t1", class: "A", category: "tech", subcategory: "theory",
    reviewStatus: "verified", correct: "a", question: "Question text",
    answers: [{ id: "a", text: "Choice A" }, { id: "b", text: "Choice B" }],
    provenance: { questionSource: "https://example.invalid/exam.pdf", page: 1, questionNumber: 1, verification: "source-image-reviewed" },
  };
  const lesson = {
    summary: "Original explanation", detail: "Extended explanation",
    terms: [["Term", "Definition"]], source: { url: "https://example.invalid/reference", reference: "Example, § 1" },
  };
  const otherQuestion = { ...question, id: "hrs-p-t1", class: "P" };
  const otherLesson = { ...lesson, summary: "Unreviewed explanation" };
  const writeQuestions = (entry = question) => write("questions.json", { version: "test", questions: [entry, otherQuestion] });
  const writeContent = (lessons = { [question.id]: lesson }) => write("learning-companion-content.json", {
    schemaVersion: 1, lessons,
  });
  await writeQuestions();
  const record = createCompanionReviewRecord(question, lesson);
  const approval = {
    id: record.id, recordSha256: record.recordSha256, reviewerRef: "local-review-001",
    reviewedOn: "2026-11-26", sourceRevision: "Example edition 1", scope: "full-companion",
  };
  return { directory, question, lesson, otherLesson, approval, record, writeApprovals, writeQuestions, writeContent };
}

test("the approval manifest selects exact lessons and keeps review metadata on the build side", async (t) => {
  const { directory, approval, record, writeApprovals, writeContent } = await reviewFixture(t);
  await writeApprovals([]);
  assert.deepEqual(await loadApprovedCompanions(directory), {});
  await writeContent();
  assert.deepEqual(await loadApprovedCompanions(directory), {});
  await writeApprovals([approval]);
  await writeContent();
  assert.deepEqual(await loadApprovedCompanions(directory), { [record.id]: record.companion });
});

test("changing the lesson or the official answer invalidates a recorded approval", async (t) => {
  const { directory, approval, question, lesson, writeApprovals, writeQuestions, writeContent } = await reviewFixture(t);
  await writeApprovals([approval]);
  await writeContent({ [question.id]: { ...lesson, summary: "Changed explanation" } });
  await assert.rejects(loadApprovedCompanions(directory), /Stale companion approval/);
  await writeContent();
  await writeQuestions({ ...question, correct: "b" });
  await assert.rejects(loadApprovedCompanions(directory), /Stale companion approval/);
  await writeQuestions({ ...question, reviewStatus: "pending" });
  await assert.rejects(loadApprovedCompanions(directory), /needs a verified HRS question/);
});

test("unknown, duplicate and incomplete approvals stop the build-side loader", async (t) => {
  const { directory, approval, writeApprovals, writeContent, lesson, otherLesson } = await reviewFixture(t);
  await writeContent({ "hrs-a-t9": lesson });
  await writeApprovals([{ ...approval, id: "hrs-a-t9" }]);
  await assert.rejects(loadApprovedCompanions(directory), /needs a verified HRS question/);
  await writeContent();
  for (const [records, problem] of [
    [[approval, approval], /Duplicate companion approval/],
    [[{ ...approval, reviewedOn: "2026-02-30" }], /Invalid companion approval record/],
    [[{ ...approval, scope: "copy-only" }], /Invalid companion approval record/],
  ]) {
    await writeApprovals(records);
    await assert.rejects(loadApprovedCompanions(directory), problem);
  }
  await writeApprovals([approval]);
  await writeContent({ [approval.id]: lesson, "hrs-p-t1": otherLesson });
  await assert.rejects(loadApprovedCompanions(directory), /content and approval ID sets differ/);
  await writeContent({});
  await assert.rejects(loadApprovedCompanions(directory), /content and approval ID sets differ/);
});
