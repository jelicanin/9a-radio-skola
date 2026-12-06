import { callsignChoices, callsignPromptKind, sampleCallsignTargets } from "./callsign-practice.mjs";

const normalize = (text) => text.normalize("NFD")
  .toLocaleLowerCase("hr")
  .replace(/\p{M}/gu, "")
  .replaceAll("đ", "d")
  .trim();

export function searchPractice(topic, query) {
  if (!topic) return [];
  const { records, search } = topic;
  if (search) return search(query);
  const normalizedQuery = normalize(query);
  if (!normalizedQuery) return records;
  const terms = normalizedQuery.split(/\s+/);
  return records.filter((record) => {
    const searchText = normalize([record.id, record.label, record.question, record.statement, record.statementExample, record.usage].join(" "));
    return terms.every((term) => searchText.includes(term));
  });
}

function sample(values, count, random) {
  const items = [...values];
  const length = Math.min(items.length, count);
  for (let index = 0; index < length; index++) {
    const other = index + Math.floor(random() * (items.length - index));
    [items[index], items[other]] = [items[other], items[index]];
  }
  return items.slice(0, length);
}

const directionRules = {
  "letter-to-word": {
    label: ({ label }) => label,
    prompt: ({ id }) => `Kako slovkaš slovo ${id}?`,
    feedback: ({ id, label }) => `${id} — ${label}`,
  },
  "word-to-letter": {
    label: ({ id }) => id,
    prompt: ({ label }) => `Koje slovo označava „${label}”?`,
    feedback: ({ id, label }) => `${id} — ${label}`,
  },
  "prefix-to-country": {
    prompt: (record) => {
      const { prefix } = record;
      const kind = callsignPromptKind(record);
      if (kind === "indicator") return `Koje područje označava dodatak ${prefix} uz matičnu pozivnu oznaku?`;
      if (kind === "assignment") return `S kojim se područjem prefiks ${prefix} uobičajeno povezuje pri dodjeli?`;
      if (kind === "documented") return `Za koje je područje dokumentirana uporaba oblika ${prefix}?`;
      return `Kojem području može pripadati prefiks ${prefix}?`;
    },
  },
  "country-to-prefix": {
    prompt: ({ place, assignmentArea, operatingIndicator, documentedUse }) => {
      if (operatingIndicator) return `Koji se od navedenih dodataka pozivnoj oznaci koristi za područje „${place}”?`;
      if (assignmentArea) return `Koji se od navedenih prefiksa uobičajeno dodjeljuje za područje „${place}”?`;
      if (documentedUse) return `Koji je od navedenih oblika dokumentiran za područje „${place}”?`;
      return `Koji se od navedenih prefiksa koristi za „${place}”?`;
    },
  },
  "code-to-meaning": {
    prompt: (record, form) => {
      const context = record.interpretationContext ? `${record.interpretationContext} ` : "";
      return `${context}Kako tumačiš poruku „${qcodeMessage(record, form)}”?`;
    },
  },
  "meaning-to-code": {
    label: ({ id }) => id,
    prompt: ({ label }) => `Koji je Q-kod za značenje „${label}”?`,
  },
  "scenario-to-code": {
    label: ({ id }) => id,
    prompt: ({ scenario }) => `${scenario} Koji Q-kod odgovara toj situaciji?`,
  },
};

const qcodeForms = ["question", "statement"];
const spellingDirections = ["letter-to-word", "word-to-letter"];

function qcodeMessage({ id, statementExample }, form) {
  return form === "question" ? `${id}?` : statementExample ?? id;
}

function qcodeMeaningChoices(records, record, form, draw) {
  const otherForm = form === "question" ? "statement" : "question";
  return draw([
    { id: record.id, label: record[form] },
    { id: `${record.id}/${otherForm}`, label: record[otherForm] },
    ...draw(records.filter(({ id }) => id !== record.id), 2)
      .map((choice) => ({ id: choice.id, label: choice[form] })),
  ], 4);
}

function qcodeFeedback(record, form) {
  const { id, label, question, statement, usage } = record;
  const note = usage ? ` ${usage}` : "";
  if (!form) return `${id} označava „${label}”. U pitanju: ${question} Kao odgovor ili uputa: ${statement}${note}`;
  const message = qcodeMessage(record, form);
  return form === "question"
    ? `„${message}” je pitanje. ${question} Primjer odgovora „${qcodeMessage(record, "statement")}”. ${statement}${note}`
    : `„${message}” je odgovor ili uputa. ${statement} „${id}?” je pitanje. ${question}${note}`;
}

export function createPracticeRound(topic, direction, { count = 5, random = Math.random, targetIds } = {}) {
  if (!topic || !Number.isInteger(count) || count < 1) return [];
  const { id: topicId, records, directions } = topic;
  if (!directions.some(({ id }) => id === direction)) return [];
  const draw = (values, size) => sample(values, size, random);
  const include = targetIds && new Set(targetIds);
  const isCallsign = topicId === "callsigns";
  const prefixFirst = direction === "prefix-to-country";
  const candidates = records.filter((record) => (!isCallsign || record.trainable) && (!include || include.has(record.id)));
  const targets = isCallsign
    ? sampleCallsignTargets(candidates, count, draw, { prefixFirst, focused: Boolean(include) })
    : draw(candidates, count);
  const decodeQcode = direction === "code-to-meaning";
  const firstForm = decodeQcode && random() >= 0.5 ? 1 : 0;
  const mixedSpelling = direction === "mixed-spelling";
  const firstSpellingDirection = mixedSpelling && random() >= 0.5 ? 1 : 0;
  return targets.map((record, index) => {
    const itemDirection = mixedSpelling ? spellingDirections[(firstSpellingDirection + index) % 2] : direction;
    const { prompt, label, feedback } = directionRules[itemDirection];
    const form = decodeQcode ? qcodeForms[(firstForm + index) % qcodeForms.length] : undefined;
    const choices = isCallsign
      ? callsignChoices(records, record, prefixFirst, draw)
      : form
        ? qcodeMeaningChoices(records, record, form, draw)
        : draw([record, ...draw(records.filter(({ id }) => id !== record.id), 3)], 4)
          .map((choice) => ({ id: choice.id, label: label(choice) }));
    return {
      id: `${topicId}/${itemDirection}/${record.id}${form ? `/${form}` : ""}`,
      prompt: prompt(record, form),
      choices,
      answerId: record.id,
      sourceId: record.sourceId,
      explanation: isCallsign
        ? `U navedenom izvoru ${record.operatingIndicator ? "dodatak pozivnoj oznaci" : "prefiks"} ${record.prefix} povezan je s područjem „${record.place}”.${record.notes ? ` ${record.notes}` : ""}`
        : feedback?.(record) ?? qcodeFeedback(record, form),
    };
  });
}
