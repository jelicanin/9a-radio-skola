import {
  EXAM_RULES, examFollowUp, examResult, examSectionRemaining, makeExam, practiceQuestions,
  recordAttempt, recordExamAttempts, score, sectionResults, shuffled,
} from "../engine.mjs";
import { submitExamSection } from "./exam-session.mjs";

const isRecord = (value) => value !== null && typeof value === "object" && !Array.isArray(value);

function sourceOrder(a, b) {
  const number = (item) => item.provenance?.questionNumber ?? Number(item.id.match(/\d+/)?.[0]);
  return number(a) - number(b) || a.id.localeCompare(b.id);
}

export function studyOptions(bank, selection, progress) {
  const { cls, category, focus, topic, count } = selection;
  const eligible = (bank?.questions ?? []).filter((item) =>
    item.class === cls && item.reviewStatus === "verified",
  );
  const available = practiceQuestions(eligible, category, focus, progress, topic);
  const limit = Number(count);
  const studyCount = Number.isSafeInteger(limit) && limit > 0
    ? Math.min(available.length, limit) : available.length;
  return { eligible, available, studyCount };
}

export function startSession(mode, bank, selection, preparedStudy) {
  const { cls } = selection;
  if (mode === "exam") {
    const source = [...bank.questions].sort(sourceOrder);
    const random = selection.examOrder === "random" ? Math.random : null;
    return freshSession(mode, cls, makeExam(source, cls, random));
  }
  const { available, studyCount } = preparedStudy;
  if (!studyCount) return null;
  const categories = bank.categories.map(({ id }) => id);
  const ordered = selection.order === "random" ? shuffled(available) : [...available].sort((a, b) =>
    categories.indexOf(a.category) - categories.indexOf(b.category) || sourceOrder(a, b),
  );
  return freshSession(mode, cls, ordered.slice(0, studyCount));
}

export function validSavedSession(session, byId) {
  if (!isRecord(session) || !Array.isArray(session.ids) || !isRecord(session.answers))
    return false;
  if (session.page === "home") return session.ids.length === 0;

  const rules = Object.hasOwn(EXAM_RULES, session.cls) ? EXAM_RULES[session.cls] : null;
  if (!rules || !["study", "exam"].includes(session.mode) ||
      !Number.isInteger(session.index) || session.index < 0 ||
      session.index >= session.ids.length || new Set(session.ids).size !== session.ids.length)
    return false;

  const questions = session.ids.map((id) => byId.get(id));
  if (questions.some((question) => question?.class !== session.cls)) return false;

  const hasOption = (id, option) =>
    session.ids.includes(id) && byId.get(id).answers.some((answer) => answer.id === option);
  if (Object.entries(session.answers).some(([id, option]) => !hasOption(id, option))) return false;
  if (session.mode === "study")
    return ["question", "result"].includes(session.page) &&
      (!session.previousExam || (session.previousExam.mode === "exam" &&
        session.previousExam.page === "result" && validSavedSession(session.previousExam, byId)));

  const expectedAreas = Object.entries(rules.counts).flatMap(
    ([area, count]) => Array(count).fill(area),
  );
  if (questions.length !== expectedAreas.length ||
      questions.some((question, index) => question.category !== expectedAreas[index]))
    return false;
  if (session.answerKey !== undefined &&
      (!isRecord(session.answerKey) || Object.keys(session.answerKey).length !== questions.length ||
       Object.entries(session.answerKey).some(([id, option]) => !hasOption(id, option))))
    return false;
  if (session.recordedIds !== undefined &&
      (!Array.isArray(session.recordedIds) ||
       session.recordedIds.some((id) => !Object.hasOwn(session.answers, id))))
    return false;

  switch (session.page) {
    case "question":
      return session.section?.category === questions[session.index].category &&
        Number.isFinite(session.section.deadline) && session.section.deadline > 0;
    case "section-result":
    case "section-review": {
      const completedArea = questions[session.index].category;
      return !session.section && session.completedCategory === completedArea &&
        session.nextIndex === expectedAreas.findIndex(
          (area, index) => index > session.index && area !== completedArea,
        );
    }
    case "intro":
      return !session.section && expectedAreas.indexOf(questions[session.index].category) === session.index;
    case "result":
    case "review":
      return !session.section;
    default:
      return false;
  }
}

export function pinExamKeys(questions, session) {
  if (session.mode !== "exam" || !session.answerKey) return questions;
  return questions.map((question) => {
    const correct = session.answerKey[question.id];
    return correct === undefined || correct === question.correct ? question : { ...question, correct };
  });
}

export function answerQuestion(state, question, option, now = Date.now()) {
  const { session, progress } = state;
  if (session.page !== "question" || session.checked || session.ids[session.index] !== question.id)
    return state;
  if (session.mode === "exam" && examSectionRemaining(session.section, now) === 0)
    return state;
  const studying = session.mode === "study";
  return {
    session: {
      ...session, answers: { ...session.answers, [question.id]: option }, checked: studying,
    },
    progress: studying
      ? recordAttempt(progress, question.id, option === question.correct, now)
      : progress,
  };
}

export function sessionResults(session, questions, categories) {
  if (session.page === "section-result") {
    const { sections } = sectionResults(
      questions, session.answers, [session.completedCategory], EXAM_RULES[session.cls].threshold,
    );
    return { area: sections[0] };
  }
  if (session.page !== "result") return null;
  if (session.mode === "exam") {
    return {
      ...examResult(questions, session.answers, session.cls),
      followUp: examFollowUp(questions, session.answers),
    };
  }
  return {
    score: score(questions, session.answers),
    sections: sectionResults(
      questions, session.answers, categories.map(({ id }) => id), EXAM_RULES[session.cls].threshold,
    ).sections,
  };
}

export function recordSubmittedExam(state, questions, now = Date.now()) {
  const { session } = state;
  if (session.mode !== "exam" || session.recorded) return state;

  let end;
  switch (session.page) {
    case "result":
    case "review":
      end = questions.length;
      break;
    case "section-result":
    case "section-review":
      end = session.nextIndex === -1 ? questions.length : session.nextIndex;
      break;
    default:
      end = questions.findIndex((question) => question.category === questions[session.index]?.category);
  }
  if (end <= 0) return state;

  const recordedIds = session.recordedIds ?? [];
  const recorded = recordExamAttempts(
    state.progress, questions.slice(0, end), session.answers, recordedIds, now,
  );
  if (recorded.recordedIds.length === recordedIds.length) return state;

  return {
    progress: recorded.progress,
    session: { ...session, recordedIds: recorded.recordedIds },
  };
}

export function finalizeExamSection(state, questions, now) {
  if (state.session.mode !== "exam" || state.session.page !== "question" || !state.session.section)
    return state;
  return recordSubmittedExam(
    { ...state, session: submitExamSection(state.session, questions) },
    questions,
    now,
  );
}

export function restartSession(session, questions, areaOnly) {
  const isExam = session.mode === "exam";
  const area = questions[session.index]?.category;
  const selected = areaOnly && !isExam
    ? questions.filter((question) => question.category === area)
    : questions;
  return {
    ...freshSession(session.mode, session.cls, selected),
    ...(!isExam && session.previousExam && { previousExam: session.previousExam }),
    ...(!isExam && session.learningPilot && { learningPilot: true }),
  };
}

function freshSession(mode, cls, selected) {
  const isExam = mode === "exam";
  return {
    mode,
    cls,
    page: isExam ? "intro" : "question",
    ids: selected.map((question) => question.id),
    index: 0,
    answers: {},
    checked: false,
    section: null,
    ...(isExam && {
      answerKey: Object.fromEntries(selected.map((question) => [question.id, question.correct])),
    }),
  };
}
