export function selectQuestions(questions, category = "all") {
  return category === "all"
    ? [...questions]
    : questions.filter((q) => q.category === category);
}
export function score(questions, answers) {
  let correct = 0,
    incorrect = 0,
    unanswered = 0;
  for (const q of questions) {
    if (!Object.hasOwn(answers, q.id)) unanswered++;
    else if (answers[q.id] === q.correct) correct++;
    else incorrect++;
  }
  return {
    correct,
    incorrect,
    unanswered,
    total: questions.length,
    percent: questions.length
      ? Math.round((correct / questions.length) * 100)
      : 0,
  };
}
export function recordAttempt(progress, id, isCorrect, now = Date.now()) {
  const prev = progress[id] || { correct: 0, incorrect: 0 };
  const oldStreak =
    Number.isInteger(prev.streak) && prev.streak > 0 ? prev.streak : 0;
  // A mistake is due immediately, even after moving to a device with an earlier clock.
  const wasDue = oldStreak === 0 || !Number.isFinite(prev.dueAt) || now >= prev.dueAt;
  let streak = isCorrect ? oldStreak : 0;
  let dueAt = isCorrect && !wasDue ? prev.dueAt : now;
  if (isCorrect && wasDue) {
    streak = Math.min(oldStreak + 1, 5);
    dueAt = now + [1, 3, 7, 14, 30][streak - 1] * 86400000;
  }
  return {
    ...progress,
    [id]: {
      correct: prev.correct + Number(isCorrect),
      incorrect: prev.incorrect + Number(!isCorrect),
      lastCorrect: isCorrect,
      streak,
      dueAt,
    },
  };
}

export function examFollowUp(questions, answers) {
  const mistakes = [],
    unanswered = [];
  for (const question of questions) {
    if (!Object.hasOwn(answers, question.id)) unanswered.push(question.id);
    else if (answers[question.id] !== question.correct)
      mistakes.push(question.id);
  }
  return { mistakes, unanswered };
}

export function recordExamAttempts(
  progress,
  questions,
  answers,
  recordedIds = [],
  now = Date.now(),
) {
  const recorded = new Set(recordedIds);
  let updated = progress;
  for (const question of questions) {
    if (!Object.hasOwn(answers, question.id) || recorded.has(question.id))
      continue;
    updated = recordAttempt(
      updated,
      question.id,
      answers[question.id] === question.correct,
      now,
    );
    recorded.add(question.id);
  }
  return { progress: updated, recordedIds: [...recorded] };
}

export function sectionResults(questions, answers, categories, threshold) {
  const sections = categories.map((category) => {
    const result = score(
      questions.filter((q) => q.category === category),
      answers,
    );
    return {
      category,
      ...result,
      passed:
        result.total > 0 && result.correct * 100 >= threshold * result.total,
    };
  });
  return {
    sections,
    passed: sections.length > 0 && sections.every((s) => s.passed),
  };
}
export const EXAM_RULES = {
  A: {
    threshold: 70,
    counts: { tech: 40, rules: 20, operation: 20 },
    minutes: { tech: 45, rules: 30, operation: 30 },
  },
  P: {
    threshold: 60,
    counts: { tech: 20, rules: 20, operation: 20 },
    minutes: { tech: 30, rules: 30, operation: 30 },
  },
};
export function shuffled(items, random = Math.random) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function makeExam(questions, examClass, random = Math.random) {
  const rules = EXAM_RULES[examClass];
  if (!rules) throw new Error("Unknown exam class");
  const selected = [];
  for (const [category, count] of Object.entries(rules.counts)) {
    const eligible = questions.filter(
      (q) =>
        q.class === examClass &&
        q.category === category &&
        q.reviewStatus === "verified",
    );
    if (
      eligible.length < count ||
      new Set(eligible.map((q) => q.id)).size !== eligible.length
    )
      throw new Error(`Insufficient or duplicate questions in ${category}`);
    const ordered = random === null ? eligible : shuffled(eligible, random);
    selected.push(...ordered.slice(0, count));
  }
  return selected;
}
export function questionImage(question) {
  const image = question?.image;
  if (
    !image ||
    typeof image.src !== "string" ||
    typeof image.alt !== "string" ||
    !image.alt.trim()
  )
    return null;
  if (
    !/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(
      image.src,
    )
  )
    return null;
  return { src: image.src, alt: image.alt.trim() };
}
export function answerImage(answer) {
  return questionImage(answer);
}
export function examResult(questions, answers, examClass) {
  const rules = EXAM_RULES[examClass];
  if (
    !rules ||
    new Set(questions.map((q) => q.id)).size !== questions.length ||
    Object.entries(rules.counts).some(
      ([category, count]) =>
        questions.filter((q) => q.category === category).length !== count,
    ) ||
    questions.length !== Object.values(rules.counts).reduce((a, b) => a + b, 0)
  ) {
    throw new Error("Invalid exam composition");
  }
  const result = sectionResults(
    questions,
    answers,
    Object.keys(rules.counts),
    rules.threshold,
  );
  return {
    ...result,
    score: score(questions, answers),
    threshold: rules.threshold,
  };
}
export function practiceQuestions(
  questions,
  category,
  focus,
  progress,
  subcategory = "all",
  now = Date.now(),
) {
  const selection = selectQuestions(questions, category).filter(
    (q) =>
      q.reviewStatus === "verified" &&
      (subcategory === "all" || q.subcategory === subcategory),
  );
  if (focus === "mistakes")
    return selection.filter((q) => progress[q.id]?.lastCorrect === false);
  if (focus === "due")
    return selection.filter(
      (q) =>
        progress[q.id] &&
        (!Number.isFinite(progress[q.id].dueAt) || progress[q.id].dueAt <= now),
    );
  return selection;
}

export function startExamSection(examClass, category, now = Date.now()) {
  const minutes = EXAM_RULES[examClass]?.minutes[category];
  if (!minutes || !Number.isFinite(now))
    throw new Error("Invalid exam section");
  return { category, deadline: now + minutes * 60_000 };
}
export function examSectionRemaining(section, now = Date.now()) {
  return Math.max(0, section.deadline - now);
}

export function learningProgress(questions, answers) {
  const { correct, incorrect } = score(questions, answers);
  const answered = correct + incorrect;
  return {
    correct,
    incorrect,
    answered,
    percent: answered ? Math.round((correct * 100) / answered) : 0,
  };
}

export function reviewedLesson(question) {
  return ["supplied-source-reviewed", "reliable-source-reviewed"].includes(question?.lesson?.reviewStatus)
    ? question.lesson
    : null;
}
