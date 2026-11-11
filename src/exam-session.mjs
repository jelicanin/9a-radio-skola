export function sectionQuestions(session, questions) {
  return questions.flatMap((question, index) =>
    question.category === session.section?.category
      ? [{ index, answered: Object.hasOwn(session.answers, question.id) }]
      : [],
  );
}

export function submitExamSection(session, questions) {
  const category = session.section.category;
  let lastIndex = -1;
  questions.forEach((item, index) => {
    if (item.category === category) lastIndex = index;
  });
  const nextIndex = questions.findIndex((_, index) => index > lastIndex);
  return { ...session, page: "section-result", completedCategory: category, nextIndex, section: null, checked: false };
}

export function sectionMistakeIndexes(session, questions) {
  return questions.flatMap((question, index) =>
    question.category === session.completedCategory &&
    Object.hasOwn(session.answers, question.id) &&
    session.answers[question.id] !== question.correct
      ? [index]
      : [],
  );
}

export function sectionUnansweredIndexes(session, questions) {
  return questions.flatMap((question, index) =>
    question.category === session.completedCategory &&
    !Object.hasOwn(session.answers, question.id)
      ? [index]
      : [],
  );
}

export function continueExam(session) {
  return session.nextIndex < 0
    ? { ...session, page: "result" }
    : { ...session, page: "intro", index: session.nextIndex };
}

export function startExamPractice(exam, ids) {
  if (exam?.mode !== "exam" || exam.page !== "result" || !ids.length)
    return null;
  return {
    page: "question",
    mode: "study",
    cls: exam.cls,
    ids: [...ids],
    index: 0,
    answers: {},
    checked: false,
    section: null,
    recorded: false,
    previousExam: { ...exam },
  };
}

export function restoreExamResult(session) {
  return session?.previousExam?.mode === "exam" &&
    session.previousExam.page === "result"
    ? session.previousExam
    : null;
}
