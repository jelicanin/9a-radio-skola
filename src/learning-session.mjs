import { EXAM_RULES, recordExamAttempts } from "../engine.mjs";
import { submitExamSection } from "./exam-session.mjs";

const isRecord = (value) => value !== null && typeof value === "object" && !Array.isArray(value);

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
    mode: session.mode,
    cls: session.cls,
    page: isExam ? "intro" : "question",
    ids: selected.map((question) => question.id),
    index: 0,
    answers: {},
    checked: false,
    section: null,
    ...(isExam && {
      answerKey: Object.fromEntries(selected.map((question) => [question.id, question.correct])),
    }),
    ...(!isExam && session.previousExam && { previousExam: session.previousExam }),
    ...(!isExam && session.learningPilot && { learningPilot: true }),
  };
}
