const prefixOrder = (a, b) => a.localeCompare(b, "en");

function summarizeVariants(prefixes, standaloneDigits = false) {
  const sorted = [...new Set(prefixes)].sort(prefixOrder);
  const compressed = [];
  for (let start = 0; start < sorted.length;) {
    const first = sorted[start];
    const stem = first.slice(0, -1);
    const endings = /\d$/.test(first) ? "0123456789" : "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const initial = endings.indexOf(first.at(-1));
    let end = start + 1;
    if ((stem || standaloneDigits) && initial >= 0) {
      while (endings[initial + end - start] && sorted[end] === stem + endings[initial + end - start]) end++;
    }
    if (end - start >= 3) compressed.push(`${first}–${sorted[end - 1]}`);
    else compressed.push(...sorted.slice(start, end));
    start = end;
  }
  return compressed.join(", ");
}

function describeVariants(prefixes) {
  const remaining = new Set(prefixes);
  const digitsByStem = new Map();
  for (const prefix of remaining) {
    if (!/^.+[0-9]$/.test(prefix)) continue;
    const stem = prefix.slice(0, -1);
    if (!digitsByStem.has(stem)) digitsByStem.set(stem, []);
    digitsByStem.get(stem).push(prefix.at(-1));
  }
  const stemsByDigits = new Map();
  for (const [stem, digits] of digitsByStem) {
    if (digits.length < 3) continue;
    const key = digits.sort().join("");
    if (!stemsByDigits.has(key)) stemsByDigits.set(key, []);
    stemsByDigits.get(key).push(stem);
  }
  const formulas = [];
  for (const [digits, stems] of stemsByDigits) {
    if (stems.length < 3) continue;
    for (const stem of stems) {
      remaining.delete(stem);
      for (const digit of digits) remaining.delete(stem + digit);
    }
    formulas.push(`${summarizeVariants(stems)} + znamenka ${summarizeVariants([...digits], true)}`);
  }
  for (const [stem, digits] of digitsByStem) {
    if (digits.length === 10) remaining.delete(stem);
  }
  return [summarizeVariants(remaining), ...formulas].filter(Boolean).join(" · ");
}

function showPrefixes(group) {
  const regular = group.filter(({ status, operatingIndicator }) =>
    (status === "amateur" || status === "contextual") && !operatingIndicator);
  const prefixes = [...new Set((regular.length ? regular : group).map(({ prefix }) => prefix).filter(Boolean))]
    .sort((a, b) => a.length - b.length || prefixOrder(a, b));
  const families = [];
  for (const prefix of prefixes) {
    if (!families.some((family) => prefix.startsWith(family))) families.push(prefix);
  }
  return families.length > 3 ? `${families.slice(0, 3).join(", ")}…` : families.join(", ");
}

function makeRules(records, place) {
  const rules = new Map();
  for (const record of records) {
    const { status, notes, sourceId, kind, operatingIndicator, assignmentArea, documentedUse, trainable } = record;
    const area = record.place === place ? undefined : record.place;
    const key = JSON.stringify([status, notes, sourceId, kind, operatingIndicator, assignmentArea, documentedUse, trainable, area]);
    if (!rules.has(key)) rules.set(key, { status, notes, sourceId, area, prefixes: [], examPrefixes: [] });
    const rule = rules.get(key);
    if (record.prefix) rule.prefixes.push(record.prefix);
    if (record.questionIds) rule.examPrefixes.push(record.prefix);
  }
  return [...rules.values()].map(({ prefixes, examPrefixes, ...rule }) => {
    const listed = new Set(prefixes);
    return {
      ...rule,
      variants: describeVariants(listed),
      prefixes: listed,
      examPrefixes: summarizeVariants(examPrefixes),
    };
  });
}

export function makeCallsignCatalogue(records, territories) {
  const recordsByArea = new Map();
  for (const record of records) {
    const { territoryId } = record;
    if (!recordsByArea.has(territoryId)) recordsByArea.set(territoryId, []);
    recordsByArea.get(territoryId).push(record);
  }
  const territoryNames = new Map(territories.map(({ id, place }) => [id, place]));
  const rows = [...recordsByArea].map(([id, group]) => {
    const place = territoryNames.get(id);
    return { id, place, prefix: showPrefixes(group), rules: makeRules(group, place) };
  }).sort((a, b) => a.place.localeCompare(b.place, "hr"));
  const rowsById = new Map(rows.map((row) => [row.id, row]));
  return {
    rows,
    match(matches, query) {
      const term = query.trim().toUpperCase();
      if (!term) return rows;
      const matchingIds = new Set(matches.map(({ territoryId }) => territoryId));
      if (/^9A[0-9]$/.test(term)) matchingIds.add("HR");
      return [...matchingIds].map((id) => {
        const row = rowsById.get(id);
        const exactRules = row.rules.filter(({ prefixes }) => prefixes.has(term));
        if (exactRules.length) {
          const otherRules = row.rules.filter(({ prefixes }) => !prefixes.has(term));
          return { ...row, prefix: term, rules: [...exactRules, ...otherRules] };
        }
        if (id === "HR" && /^9A[0-9]$/.test(term)) return { ...row, prefix: term };
        return row;
      });
    },
  };
}
