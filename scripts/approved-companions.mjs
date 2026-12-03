import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const classes = ['A', 'P'];
const categories = ['tech', 'operation', 'rules'];
const lessonFields = ['summary', 'formula', 'steps', 'terms', 'detail', 'figureAlt', 'figureEquivalent', 'discrepancy', 'source'];

const approvalFields = ['id', 'recordSha256', 'reviewerRef', 'reviewedOn', 'sourceRevision', 'scope'];

function check(condition, label) {
  if (!condition) throw new Error(label);
}

function text(value, label) {
  check(typeof value === 'string' && value.trim() !== '', label);
  return value;
}

function publicUrl(value, label) {
  text(value, label);
  let url;
  try {
    url = new URL(value);
  } catch {
    throw new Error(label);
  }
  check(url.protocol === 'https:' && !url.username && !url.password, label);
  return value;
}

function sha256(value) {
  return createHash('sha256').update(value).digest('hex');
}

function canonical(value) {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.keys(value).sort().map(key => [key, canonical(value[key])]));
  }
  return value;
}

function lessonRecord(input, id) {
  check(Object.keys(input).every(field => lessonFields.includes(field)), `Unknown companion field for ${id}`);
  const { summary, formula, steps, terms, detail, figureAlt, figureEquivalent, discrepancy, source } = input;
  text(summary, `Missing summary for ${id}`);
  text(detail, `Missing detail for ${id}`);
  check(Array.isArray(terms) && terms.length > 0 && terms.every(pair =>
    Array.isArray(pair) && pair.length === 2 && pair.every(value => typeof value === 'string' && value.trim())
  ), `Invalid terms for ${id}`);
  if (steps !== undefined) {
    check(Array.isArray(steps) && steps.every(value => typeof value === 'string' && value.trim()), `Invalid steps for ${id}`);
  }
  for (const [field, value] of Object.entries({ formula, figureAlt, figureEquivalent, discrepancy })) {
    if (value !== undefined) text(value, `Invalid ${field} for ${id}`);
  }
  check(source && Object.keys(source).every(field => ['url', 'reference'].includes(field)), `Invalid source fields for ${id}`);
  return {
    summary, formula, steps, terms, detail, figureAlt, figureEquivalent, discrepancy,
    source: {
      url: publicUrl(source.url, `Invalid companion source URL for ${id}`),
      reference: text(source.reference, `Missing companion source locator for ${id}`),
    },
  };
}

function imageRecord(image, id) {
  return {
    alt: text(image.alt, `Missing image description for ${id}`),
    sha256: sha256(text(image.src, `Invalid image for ${id}`)),
  };
}

export function createCompanionReviewRecord(question, input) {
  const { id, category, subcategory, reviewStatus, correct } = question;
  check(input && typeof input === 'object' && !Array.isArray(input), `Missing or invalid companion ${id}`);
  check(classes.includes(question.class) && categories.includes(category), `Invalid review cohort for ${id}`);
  check(Array.isArray(question.answers) && question.answers.some(answer => answer.id === correct), `Invalid official key for ${id}`);
  const answers = question.answers.map(answer => {
    check(typeof answer.id === 'string' && typeof answer.text === 'string', `Invalid answer shape for ${id}`);
    return { id: answer.id, text: answer.text };
  });
  const source = question.provenance;
  check(Number.isInteger(source.page) && source.page >= 1, `Invalid HRS page for ${id}`);
  check(source.questionNumber === null || (Number.isInteger(source.questionNumber) && source.questionNumber >= 1), `Invalid HRS question number for ${id}`);
  const provenance = {
    questionSource: publicUrl(source.questionSource, `Invalid HRS source URL for ${id}`),
    questionNumber: source.questionNumber,
    page: source.page,
    verification: text(source.verification, `Missing HRS verification field for ${id}`),
    safetySource: source.safetySource === undefined ? undefined : publicUrl(source.safetySource, `Invalid HRS safety source URL for ${id}`),
  };
  const stemImage = question.image ? imageRecord(question.image, id) : undefined;
  const answerImages = question.answers.flatMap(answer => answer.image ? [{
    answerId: answer.id,
    ...imageRecord(answer.image, id),
  }] : []);
  let figureStatus = 'none';
  if (stemImage) figureStatus = answerImages.length ? 'stem-and-answers' : 'stem';
  else if (answerImages.length) figureStatus = 'answers';
  const companion = lessonRecord(input, id);
  const payload = {
    id,
    class: question.class,
    category,
    subcategory,
    question: text(question.question, `Missing HRS question text for ${id}`),
    answers,
    correct,
    provenance,
    figure: { status: figureStatus, hasTextEquivalent: Boolean(companion.figureEquivalent), stemImage, answerImages },
    companion,
  };
  return {
    ...payload,
    assessmentStatus: reviewStatus,
    recordSha256: sha256(JSON.stringify(canonical(payload))),
  };
}

function hasText(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function validReviewDate(date) {
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const parsed = new Date(date);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date;
}

export async function loadApprovedCompanions(directory = fileURLToPath(new URL('../data/', import.meta.url))) {
  const manifest = JSON.parse(await readFile(join(directory, 'learning-companion-approvals.json'), 'utf8'));
  check(manifest?.schemaVersion === 1 && Array.isArray(manifest.approvals) &&
    Object.keys(manifest).every(key => key === 'schemaVersion' || key === 'approvals'),
  'Invalid companion approval manifest');
  if (manifest.approvals.length === 0) return {};

  const ids = new Set();
  for (const approval of manifest.approvals) {
    check(approval && Object.keys(approval).length === approvalFields.length &&
      approvalFields.every(key => Object.hasOwn(approval, key)) &&
      typeof approval.id === 'string' && /^hrs-[ap]-[a-z][0-9]+[a-z]?$/.test(approval.id) &&
      typeof approval.recordSha256 === 'string' && /^[a-f0-9]{64}$/.test(approval.recordSha256) &&
      hasText(approval.reviewerRef) && validReviewDate(approval.reviewedOn) &&
      hasText(approval.sourceRevision) && approval.scope === 'full-companion',
    'Invalid companion approval record');
    check(!ids.has(approval.id), `Duplicate companion approval for ${approval.id}`);
    ids.add(approval.id);
  }

  const bank = JSON.parse(await readFile(join(directory, 'questions.json'), 'utf8'));
  const byId = new Map(bank.questions.map(question => [question.id, question]));
  check(byId.size === bank.questions.length, 'Duplicate ID in the HRS assessment bank');

  const content = JSON.parse(await readFile(join(directory, 'learning-companion-content.json'), 'utf8'));
  check(content?.schemaVersion === 1 &&
    Object.keys(content).every(key => key === 'schemaVersion' || key === 'lessons') &&
    content.lessons && typeof content.lessons === 'object' && !Array.isArray(content.lessons),
  'Invalid approved companion content');
  const selectedIds = Object.keys(content.lessons);
  check(selectedIds.length === ids.size && selectedIds.every(id => ids.has(id)),
    'Approved companion content and approval ID sets differ');

  const approved = {};
  for (const { id, recordSha256 } of manifest.approvals) {
    const question = byId.get(id);
    check(question?.reviewStatus === 'verified', `Companion approval needs a verified HRS question: ${id}`);
    const record = createCompanionReviewRecord(question, content.lessons[id]);
    check(record.recordSha256 === recordSha256, `Stale companion approval for ${id}`);
    approved[id] = record.companion;
  }
  return approved;
}
