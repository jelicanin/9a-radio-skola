const FORMAT = "9a-radio-skola-progress";
export const MAX_BACKUP_BYTES = 512 * 1024;
const fields = new Set(["correct", "incorrect", "lastCorrect", "streak", "dueAt"]);
const record = value => value !== null && typeof value === "object" && !Array.isArray(value);
const count = n => Number.isSafeInteger(n) && n >= 0 && n <= 1_000_000_000;

function validAttempt(item) {
  if (!record(item) || Object.keys(item).some(key => !fields.has(key))) return false;
  const { correct, incorrect, lastCorrect, streak, dueAt } = item;
  if (!count(correct) || !count(incorrect) || correct + incorrect === 0) return false;
  // Early records only stored counts, sometimes with the last result.
  if (lastCorrect !== undefined &&
      (typeof lastCorrect !== "boolean" || !(lastCorrect ? correct : incorrect))) return false;
  if (streak === undefined && dueAt === undefined) return true;
  return count(streak) && streak <= Math.min(correct, 5) && lastCorrect === (streak > 0) &&
    Number.isSafeInteger(dueAt) && dueAt >= 0 && dueAt <= 8.64e15;
}

function checkProgress(progress, questions) {
  if (!record(progress) || !Object.keys(progress).length ||
      Object.entries(progress).some(([id, item]) => !questions.has(id) || !validAttempt(item))) {
    throw new Error("Invalid progress");
  }
}

export function createBackup(progress, questions) {
  checkProgress(progress, questions);
  const createdAt = new Date().toISOString();
  const data = JSON.stringify({ format: FORMAT, version: 1, createdAt, progress });
  return new File([data], `9a-napredak-${createdAt.slice(0, 19).replaceAll(":", "-")}Z.json`,
    { type: "application/json" });
}

export async function readBackup(file, questions) {
  if (!file.size || file.size > MAX_BACKUP_BYTES) throw new Error("Invalid backup size");
  const data = JSON.parse(await file.text());
  if (!record(data) || data.format !== FORMAT || data.version !== 1 ||
      typeof data.createdAt !== "string" || new Date(data.createdAt).toISOString() !== data.createdAt) {
    throw new Error("Incompatible backup");
  }
  checkProgress(data.progress, questions);
  return { createdAt: data.createdAt, progress: data.progress };
}
