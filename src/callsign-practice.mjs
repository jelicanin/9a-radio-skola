const normalizeSearch = (value) => value.normalize("NFD")
  .toLocaleLowerCase("hr")
  .replace(/\p{M}/gu, "")
  .replaceAll("đ", "d")
  .trim();

export const callsignStatus = {
  contextual: "Posebna uporaba",
  allocation: "Međunarodna dodjela",
  historical: "Povijesna oznaka",
  regional: "Skupina područja",
  unverified: "Amaterski prefiks nije potvrđen",
};

export const callsignReferenceNote = "Otvori detalje za raspone i posebne slučajeve.";

export function makeCallsignReference(catalogue, examExamples) {
  const territoryIdsWithRows = new Set(catalogue.rows.map(({ territoryId }) => territoryId));
  const examIds = new Map(examExamples.map(({ prefix, place, questionIds }) => [`${prefix}/${place}`, questionIds]));
  const records = [
    ...catalogue.rows.map((record) => {
      const questionIds = examIds.get(`${record.prefix}/${record.place}`);
      return questionIds ? { ...record, questionIds } : record;
    }),
    ...catalogue.territories
      .filter(({ id }) => !territoryIdsWithRows.has(id))
      .map((territory) => ({
        ...territory,
        id: `coverage/${territory.id}`,
        territoryId: territory.id,
        status: territory.status === "contextual" ? "regional" : territory.status,
        notes: territory.notes ?? "Pozivne oznake katalog vodi pod pojedinim područjima ove skupine.",
        trainable: false,
      })),
  ].sort((a, b) => a.place.localeCompare(b.place, "hr") || (a.prefix ?? "").localeCompare(b.prefix ?? ""));

  const searchIndex = records.map((record) => ({
    record,
    text: normalizeSearch([record.prefix, record.place, ...(record.aliases ?? [])].filter(Boolean).join(" ")),
  }));
  const recordsByPrefix = new Map();
  const recordsByArea = new Map();
  const recordsByCountry = new Map();
  const exactNames = new Map();

  function indexRecord(index, key, record) {
    if (!index.has(key)) index.set(key, []);
    index.get(key).push(record);
  }

  function indexName(name, recordsForName) {
    const key = normalizeSearch(name);
    if (!exactNames.has(key)) exactNames.set(key, new Set());
    for (const record of recordsForName) exactNames.get(key).add(record);
  }

  for (const record of records) {
    indexName(record.place, [record]);
    indexRecord(recordsByArea, record.territoryId, record);
    if (record.parentTerritoryId) indexRecord(recordsByArea, record.parentTerritoryId, record);
    if (record.iso) indexRecord(recordsByCountry, record.iso, record);
    if (record.prefix) indexRecord(recordsByPrefix, record.prefix.toLowerCase(), record);
  }

  for (const territory of catalogue.territories) {
    const matches = (territory.id === territory.iso ? recordsByCountry : recordsByArea).get(territory.id) ?? [];
    for (const name of [territory.place, ...(territory.aliases ?? [])]) indexName(name, matches);
  }

  function search(query) {
    const phrase = normalizeSearch(query);
    if (!phrase) return records;
    const exactPrefixes = recordsByPrefix.get(phrase) ?? [];
    const exactPlaces = exactNames.get(phrase);
    if (exactPrefixes.length || exactPlaces?.size) {
      const prefixMatches = new Set(exactPrefixes);
      return exactPlaces
        ? [...exactPrefixes, ...records.filter((record) => exactPlaces.has(record) && !prefixMatches.has(record))]
        : exactPrefixes;
    }
    const terms = phrase.split(/\s+/);
    return searchIndex.filter(({ text }) => terms.every((term) => text.includes(term))).map(({ record }) => record);
  }

  return { records, search };
}

export function callsignPromptKind({ operatingIndicator, assignmentArea, documentedUse }) {
  if (operatingIndicator) return "indicator";
  if (assignmentArea) return "assignment";
  return documentedUse ? "documented" : "prefix";
}

const prefixPromptKey = (record) => `${record.prefix}/${callsignPromptKind(record)}`;

export function sampleCallsignTargets(candidates, count, sample, { prefixFirst, focused }) {
  const groups = new Map();
  for (const record of candidates) {
    const focusedKey = prefixFirst ? prefixPromptKey(record) : `${record.place}/${callsignPromptKind(record)}`;
    const key = focused ? focusedKey : record.territoryId;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(record);
  }

  const selected = [];
  const usedPrompts = new Set();
  for (const records of sample([...groups.values()], groups.size)) {
    const available = prefixFirst ? records.filter((record) => !usedPrompts.has(prefixPromptKey(record))) : records;
    const [record] = sample(available, 1);
    if (!record) continue;
    selected.push(record);
    usedPrompts.add(prefixPromptKey(record));
    if (selected.length === count) break;
  }
  return selected;
}

const overlappingPrefixes = (a, b) => Boolean(a && b && (a.startsWith(b) || b.startsWith(a)));

export function callsignChoices(records, target, prefixFirst, sample) {
  const label = prefixFirst ? "place" : "prefix";
  const sameQuestion = records.filter(({ prefix, place, iso, territoryId, parentTerritoryId }) =>
    (prefixFirst && overlappingPrefixes(prefix, target.prefix)) ||
    place === target.place ||
    (target.parentTerritoryId && target.parentTerritoryId === territoryId) ||
    (parentTerritoryId && parentTerritoryId === target.territoryId) ||
    (target.iso && iso === target.iso && (target.territoryId === iso || territoryId === iso)),
  );
  const validLabels = new Set(sameQuestion.map((record) => record[label]));
  const seen = new Set(validLabels);
  const distractors = records.filter((record) => {
    if (!record.trainable || seen.has(record[label])) return false;
    if (!prefixFirst && sameQuestion.some(({ prefix }) => overlappingPrefixes(prefix, record.prefix))) return false;
    seen.add(record[label]);
    return true;
  });
  return sample([target, ...sample(distractors, 3)], 4).map((record) => ({ id: record.id, label: record[label] }));
}
