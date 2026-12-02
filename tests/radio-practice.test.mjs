import assert from "node:assert/strict";
import test from "node:test";
import { createPracticeRound as createRound, searchPractice as searchTopic } from "../src/radio-practice.mjs";
import { topic as callsignTopic } from "../src/callsign-topic.mjs";
import { topic as qcodeTopic } from "../src/qcode-topic.mjs";
import { callsignChoices } from "../src/callsign-practice.mjs";

const practiceTopics = { callsigns: callsignTopic, qcodes: qcodeTopic };
const createPracticeRound = (id, ...args) => createRound(practiceTopics[id], ...args);
const searchPractice = (id, query) => searchTopic(practiceTopics[id], query);

test("practice search accepts Croatian spelling, aliases, codes, and case-insensitive prefixes", () => {
  for (const [query, prefix] of [
    ["9a", "9A"],
    ["njemacka", "DL"],
    ["madarska", "HA"],
    ["  Velika Britanija  ", "G"],
    ["japan", "JA"],
    ["island", "TF"],
    ["alzir", "7X"],
    ["samoa", "5W"],
    ["venezuela", "YV"],
  ]) {
    assert.ok(searchPractice("callsigns", query).some((record) => record.prefix === prefix), query);
  }
  for (const [query, expected] of [["qRl", "QRL"], ["atmosferski sum", "QRN"]]) {
    assert.ok(searchPractice("qcodes", query).some(({ id }) => id === expected), query);
  }
  assert.equal(searchPractice("callsigns", " ").length, practiceTopics.callsigns.records.length);
  assert.equal(new Set(practiceTopics.callsigns.records.flatMap(({ questionIds }) => questionIds ?? [])).size, 39);
  assert.equal(searchPractice("qcodes", "___").length, 0);
  assert.deepEqual(new Set(searchPractice("callsigns", "ja").map(({ prefix }) => prefix)), new Set(["JA"]));
  assert.ok(searchPractice("callsigns", "Japan").every(({ iso }) => iso === "JP"));
});

test("exact country searches include regional records in focused practice", () => {
  for (const query of ["Kajmanski otoci", "Cayman Islands"]) {
    const cayman = searchPractice("callsigns", query);
    assert.ok(cayman.every(({ iso }) => iso === "KY"));
    const targetIds = cayman.filter(({ trainable }) => trainable).map(({ id }) => id);
    assert.ok(targetIds.includes("ky-little-cayman-zf8"));
    const round = createPracticeRound("callsigns", "country-to-prefix", { targetIds, random: () => 0 });
    assert.equal(round.length, 4);
    assert.ok(round.some(({ answerId }) => answerId === "ky-little-cayman-zf8"));
  }
  assert.ok(searchPractice("callsigns", "Kanada").some(({ id }) => id === "ca-qc-va2"));
  assert.deepEqual(searchPractice("callsigns", "Veliki Kajman").map(({ id }) => id), ["ky-grand-cayman-zf1"]);
  assert.deepEqual(searchPractice("callsigns", "ZF8").map(({ id }) => id), ["ky-little-cayman-zf8"]);
});

test("Austrian searches distinguish assigned regions, club stations, and visitor notation", () => {
  const records = searchPractice("callsigns", "Austrija");
  assert.ok(records.every(({ iso }) => iso === "AT"));
  assert.equal(records.filter(({ assignmentArea }) => assignmentArea).length, 18);

  assert.deepEqual(searchPractice("callsigns", "Wien").map(({ prefix }) => prefix), ["OE1", "OE1X"]);
  const [target] = searchPractice("callsigns", "OE4");
  assert.equal(target.place, "Gradišće");
  const [prompt] = createPracticeRound("callsigns", "prefix-to-country", { targetIds: [target.id] });
  assert.equal(prompt.answerId, target.id);
  assert.match(prompt.prompt, /pri dodjeli/);
  assert.ok(prompt.choices.every(({ label }) => label !== "Austrija"));
  const [reverse] = createPracticeRound("callsigns", "country-to-prefix", { targetIds: [target.id] });
  assert.equal(reverse.answerId, target.id);
  assert.ok(reverse.choices.every(({ label }) => label !== "OE" && label !== "OE4X"));

  for (const [prefix, source] of [["/OE", "at-ris-amateur-assignments"], ["OE/", "at-ris-cept-visitors"]]) {
    const [record] = searchPractice("callsigns", prefix);
    assert.equal(record.prefix, prefix);
    assert.equal(record.trainable, false);
    assert.equal(record.sourceId, source);
  }
});

test("Russian geographic drills distinguish assignment, reserve and temporary forms", () => {
  for (const [prefix, place] of [["RA8F", "Permski kraj"], ["UA9X", "Republika Komi"], ["RA2", "Kalinjingradska oblast"]]) {
    const records = searchPractice("callsigns", prefix);
    const target = records.find((row) => row.assignmentArea && row.trainable);
    assert.equal(target?.place, place, prefix);
    const [question] = createPracticeRound("callsigns", "prefix-to-country", { targetIds: [target.id] });
    assert.match(question.prompt, /pri dodjeli/);
    assert.equal(question.answerId, target.id);
    assert.ok(question.choices.every(({ label }) => label !== "Rusija"));
  }
  for (const prefix of ["RF8F", "RE2K", "UE2", "U2F", "RI9X", "UH9"]) {
    assert.ok(searchPractice("callsigns", prefix).some((row) => !row.trainable && row.sourceId === "ru-amateur-order-4"), prefix);
  }
  assert.ok(searchPractice("callsigns", "RI1FJ").some((row) => row.trainable && /Viktorija/.test(row.notes)));
  for (const [prefix, place] of [["R8", "Rusija"], ["UA9", "Rusija"], ["R0", "Rusija (azijski dio)"]]) {
    const result = searchPractice("callsigns", prefix).find((row) => row.trainable);
    assert.equal(result?.place, place, prefix);
    const [question] = createPracticeRound("callsigns", "prefix-to-country", { targetIds: [result.id] });
    assert.equal(question.choices.find(({ id }) => id === question.answerId).label, place);
    assert.match(question.explanation, /područj/);
    assert.equal(question.sourceId, "ru-amateur-order-74");
  }
  const asianRussia = searchPractice("callsigns", "Rusija (azijski dio)");
  assert.ok(asianRussia.some(({ prefix }) => prefix === "R0"));
  assert.ok(!asianRussia.some(({ prefix }) => prefix === "R8" || prefix === "UA9"));
});

test("callsign search preserves exact prefixes and exact geographic aliases", () => {
  const uk = searchPractice("callsigns", " UK ");
  assert.equal(uk[0].id, "uz-uk");
  assert.ok(uk.length > 1);
  assert.ok(uk.slice(1).every(({ iso }) => iso === "GB"));

  const trindade = searchPractice("callsigns", "Ilha de Trindade");
  assert.ok(trindade.length > 0);
  assert.ok(trindade.every(({ territoryId }) => territoryId === "br-trindade"));
  assert.deepEqual(
    new Set(searchPractice("callsigns", "Trindade i Martim Vaz").map(({ territoryId }) => territoryId)),
    new Set(["br-trindade", "br-martim-vaz"]),
  );
});

test("a focused prefix round distinguishes an assignment from an operating indicator", () => {
  const targetIds = searchPractice("callsigns", "KH7").filter(({ trainable }) => trainable).map(({ id }) => id);
  const round = createPracticeRound("callsigns", "prefix-to-country", { targetIds, random: () => 0 });
  assert.equal(round.length, 2);
  assert.ok(round.some(({ prompt }) => /pri dodjeli/.test(prompt)));
  assert.ok(round.some(({ prompt }) => /uz matičnu pozivnu oznaku/.test(prompt)));
  assert.equal(new Set(round.map(({ prompt }) => prompt)).size, 2);

  const kureIds = searchPractice("callsigns", "Atol Kure").filter(({ trainable }) => trainable).map(({ id }) => id);
  const reverse = createPracticeRound("callsigns", "country-to-prefix", { targetIds: kureIds, random: () => 0 });
  assert.deepEqual(new Set(reverse.map(({ answerId }) => answerId)), new Set(["us-kure-kh7", "us-kure-kh7k"]));
  assert.equal(new Set(reverse.map(({ prompt }) => prompt)).size, 2);
});

test("every eligible global prefix can be selected in both drill directions", () => {
  const { records, directions } = practiceTopics.callsigns;
  const eligible = records.filter(({ trainable }) => trainable);
  assert.ok(eligible.length > 250);
  for (const { id: direction } of directions) {
    for (const record of eligible) {
      const [question] = createPracticeRound("callsigns", direction, { targetIds: [record.id], random: () => 0 });
      assert.equal(question.answerId, record.id);
      assert.equal(new Set(question.choices.map(({ label }) => label)).size, 4);
    }
    const global = createPracticeRound("callsigns", direction, { random: () => 0 });
    const byId = new Map(eligible.map((record) => [record.id, record]));
    assert.equal(new Set(global.map(({ answerId }) => byId.get(answerId).territoryId)).size, 5);
    const targetIds = searchPractice("callsigns", "Japan").filter(({ trainable }) => trainable).map(({ id }) => id);
    assert.ok(targetIds.length > 0);
    const focused = createPracticeRound("callsigns", direction, { targetIds });
    assert.ok(focused.length > 0 && focused.every(({ answerId }) => targetIds.includes(answerId)));
    if (direction === "country-to-prefix") {
      assert.equal(new Set(focused.map(({ prompt }) => prompt)).size, focused.length);
    }
  }
});

test("official Caribbean Netherlands mappings identify each island in both directions", () => {
  for (const [prefix, id, place] of [
    ["PJ4", "bq-bonaire-pj4", "Bonaire"],
    ["PJ5", "bq-sint-eustatius-pj5", "Sveti Eustazije"],
    ["PJ6", "bq-saba-pj6", "Saba"],
  ]) {
    const matches = searchPractice("callsigns", prefix);
    const eligible = matches.filter(({ trainable }) => trainable);
    assert.deepEqual(eligible.map((record) => [record.id, record.place]), [[id, place]]);
    for (const direction of ["prefix-to-country", "country-to-prefix"]) {
      const [question] = createPracticeRound("callsigns", direction, { targetIds: matches.map(({ id }) => id), random: () => 0 });
      assert.equal(question.answerId, id);
      assert.equal(question.sourceId, "bq-rdi-amateur");
      assert.equal(question.choices.filter(({ label }) => label === (direction === "prefix-to-country" ? place : prefix)).length, 1);
    }
  }
});

test("other valid labels for a shared prefix or area are never used as wrong choices", () => {
  const pairs = [
    ["X1", "Alpha"], ["X1", "Beta"], ["X1A", "Territory"], ["X", "Administration"], ["X2", "Alpha"],
    ["Y", "Gamma"], ["Z", "Delta"], ["W", "Epsilon"],
  ];
  const records = pairs.map(([prefix, place], index) => ({ prefix, place, id: String(index), trainable: true }));
  const sample = (values, count) => values.slice(0, count);
  assert.deepEqual(callsignChoices(records, records[0], true, sample).map(({ label }) => label), ["Alpha", "Gamma", "Delta", "Epsilon"]);
  assert.deepEqual(callsignChoices(records, records[0], false, sample).map(({ label }) => label), ["X1", "Y", "Z", "W"]);
});

test("broader country and territory labels are not distractors for valid regional answers", () => {
  for (const [id, umbrella, random] of [
    ["aq-brazil-py0a", "Antarktika", 0.04278606965174129],
    ["pt-azores-cu", "Portugal", 0.7300248138957816],
    ["gb-eng-2e", "Ujedinjeno Kraljevstvo", 0.9384615384615385],
  ]) {
    const [question] = createPracticeRound("callsigns", "prefix-to-country", { targetIds: [id], random: () => random });
    assert.equal(question.answerId, id);
    assert.ok(question.choices.every(({ label }) => label !== umbrella), id);
  }
});

test("the same 8J1 prefix cannot make Japan or Antarctica an incorrect alternative", () => {
  const records = searchPractice("callsigns", "8J1");
  assert.deepEqual(records.map(({ id }) => id).sort(), ["aq-8j1", "jp-8j1"]);
  for (const record of records) {
    const other = records.find(({ id }) => id !== record.id);
    const [question] = createPracticeRound("callsigns", "prefix-to-country", {
      targetIds: [record.id],
      random: () => 0,
    });
    assert.equal(question.answerId, record.id);
    assert.ok(!question.choices.some(({ label }) => label === other.place));
  }
});

test("offshore operating indicators are practised as additions to a call sign", () => {
  const targetIds = ["um-baker-howland-kh1"];
  const [forward] = createPracticeRound("callsigns", "prefix-to-country", { targetIds, random: () => 0 });
  assert.equal(forward.prompt, "Koje područje označava dodatak KH1 uz matičnu pozivnu oznaku?");
  assert.equal(forward.answerId, targetIds[0]);
  assert.match(forward.explanation, /dodatak pozivnoj oznaci KH1/);
  const [reverse] = createPracticeRound("callsigns", "country-to-prefix", { targetIds, random: () => 0 });
  assert.match(reverse.prompt, /dodataka pozivnoj oznaci/);
  assert.equal(reverse.answerId, targetIds[0]);

  const [assignment] = createPracticeRound("callsigns", "prefix-to-country", {
    targetIds: ["gu-kh2"],
    random: () => 0,
  });
  assert.match(assignment.prompt, /pri dodjeli/);
  assert.equal(assignment.answerId, "gu-kh2");
});

test("Australian state questions ask about assignment rather than the station's location", () => {
  for (const direction of ["prefix-to-country", "country-to-prefix"]) {
    const [question] = createPracticeRound("callsigns", direction, {
      targetIds: ["au-nsw-vk2"],
      random: () => 0,
    });
    assert.match(question.prompt, /uobičajeno.*dodjel/);
    assert.match(question.explanation, /boravišta.*preseljenja/);
  }
});

test("French southern and Antarctic drills distinguish documented uses from unresolved records", () => {
  assert.deepEqual(searchPractice("callsigns", "FT").map(({ territoryId }) => territoryId).sort(), ["TF", "aq-terre-adelie"]);
  for (const [prefix, area, year] of [
    ["FT4J", "tf-juan-de-nova", "2016"],
    ["FT5Z", "tf-amsterdam", "2014"],
    ["FT5Y", "aq-terre-adelie", "2011"],
    ["FT8W", "tf-crozet", "2022"],
  ]) {
    const [record] = searchPractice("callsigns", prefix);
    assert.equal(record.territoryId, area, prefix);
    assert.equal(record.documentedUse, true, prefix);
    for (const direction of ["prefix-to-country", "country-to-prefix"]) {
      const [prompt] = createPracticeRound("callsigns", direction, { targetIds: [record.id] });
      assert.match(prompt.prompt, /dokumentiran/);
      assert.match(prompt.explanation, new RegExp(year));
      assert.equal(prompt.sourceId, record.sourceId);
      assert.equal(prompt.answerId, record.id);
    }
  }
  for (const prefix of ["FT1G", "FT4E", "FT8Y"]) {
    const [record] = searchPractice("callsigns", prefix);
    assert.equal(record.prefix, prefix);
    assert.equal(record.trainable, false);
    assert.equal(record.status, "unverified");
  }
});

test("Brazilian domestic forms use Anatel state ranges and preserve special-use scope", () => {
  for (const [prefix, area] of [
    ["PT8", "Acre"], ["PU8J", "Acre"], ["PU8W", "Pará"],
    ["PP2", "Goiás"], ["PR2", "São Paulo"], ["PV2K", "São Paulo"], ["PU7P", "Ceará"],
  ]) {
    const [target] = searchPractice("callsigns", prefix);
    assert.equal(target.place, area, prefix);
    assert.equal(target.sourceId, "anatel-3448");
    assert.ok(target.assignmentArea && target.trainable);
    const [question] = createPracticeRound("callsigns", "prefix-to-country", { targetIds: [target.id] });
    assert.match(question.prompt, /pri dodjeli/);
    assert.ok(question.choices.every(({ label }) => label !== "Brazil"));
  }
  for (const prefix of [..."123456789"].map((digit) => "PU" + digit + "Q").concat("PV2Q")) {
    assert.ok(!searchPractice("callsigns", prefix).some((row) => row.prefix === prefix && row.trainable), prefix);
  }
  for (const [prefix, notes] of [["PX8", /razreda A/], ["ZV2W", /razreda C/], ["PU8", /provjeri prvo slovo/]]) {
    const [target] = searchPractice("callsigns", prefix);
    assert.equal(target.territoryId, "BR");
    assert.match(target.notes, notes);
  }
  assert.equal(searchPractice("callsigns", "PY")[0].questionIds?.[0], "hrs-a-o72");
});

test("Portuguese practice distinguishes individual Azorean islands, old assignments and visitor forms", () => {
  const islands = ["Santa Maria", "São Miguel", "Terceira", "Graciosa", "São Jorge", "Pico", "Faial", "Flores", "Corvo"];
  for (const [index, name] of islands.entries()) {
    const prefix = "CU" + (index + 1);
    const [record] = searchPractice("callsigns", prefix);
    assert.equal(record.place, "Otok " + name);
    assert.equal(record.parentTerritoryId, "pt-azores");
    assert.ok(searchPractice("callsigns", name).some(({ id }) => id === record.id));
    assert.ok(searchPractice("callsigns", "Azori").some(({ id }) => id === record.id));
    for (const direction of ["prefix-to-country", "country-to-prefix"]) {
      const [question] = createPracticeRound("callsigns", direction, { targetIds: [record.id], random: () => 0 });
      assert.equal(question.answerId, record.id);
      assert.match(question.prompt, /dodjel/);
      assert.ok(question.choices.every(({ label }) => !["Azori", "Portugal", "CT8", "CS8", "CR8"].includes(label)));
    }
  }
  assert.match(searchPractice("callsigns", "CT8")[0].notes, /stariji oblik/);
  assert.match(searchPractice("callsigns", "CS9")[0].notes, /kategorije 2 na Madeiri/);
  assert.deepEqual(searchPractice("callsigns", "CR0").map(({ territoryId }) => territoryId).sort(), ["PT", "pt-azores", "pt-madeira"]);
  for (const [prefix, area] of [["CT7/", "PT"], ["CS8/", "pt-azores"], ["CT9/", "pt-madeira"]]) {
    const [record] = searchPractice("callsigns", prefix);
    assert.equal(record.territoryId, area);
    assert.ok(record.operatingIndicator && !record.trainable);
  }
});

test("French overseas event families remain searchable and yield one distinct prompt per prefix", () => {
  const toAreas = searchPractice("callsigns", "TO");
  const txAreas = searchPractice("callsigns", "TX");
  assert.deepEqual(toAreas.map(({ territoryId }) => territoryId).sort(), ["BL", "GF", "GP", "MF", "MQ", "PM", "RE", "YT"]);
  assert.deepEqual(txAreas.map(({ territoryId }) => territoryId).sort(), ["NC", "PF", "TF", "WF", "cp-clipperton"]);
  const matches = [...toAreas, ...txAreas];
  const round = createPracticeRound("callsigns", "prefix-to-country", {
    targetIds: matches.map(({ id }) => id),
    random: () => 0,
  });
  assert.equal(round.length, 2);
  assert.equal(new Set(round.map(({ prompt }) => prompt)).size, 2);
  for (const question of round) {
    const siblings = toAreas.some(({ id }) => id === question.answerId) ? toAreas : txAreas;
    const validLabels = new Set(siblings.map(({ place }) => place));
    assert.deepEqual(question.choices.filter(({ label }) => validLabels.has(label)).map(({ id }) => id), [question.answerId]);
  }
});

test("reverse questions exclude regional prefixes for an umbrella country", () => {
  const { records } = practiceTopics.callsigns;
  const target = records.find(({ prefix, territoryId }) => prefix === "G" && territoryId === "GB");
  assert.ok(target);
  const samples = [];
  const observe = (values, count) => {
    samples.push(values);
    return values.slice(0, count);
  };
  callsignChoices(records, target, false, observe);
  assert.ok(records.some(({ prefix }) => prefix === "GM"));
  assert.ok(records.some(({ prefix }) => prefix === "2M"));
  assert.ok(!samples[0].some(({ prefix }) => ["GM", "GW", "2M"].includes(prefix)));
});

test("each direction has five distinct prompts with one valid answer and sourced explanation", () => {
  for (const [topicId, topic] of Object.entries(practiceTopics)) {
    for (const { id: direction } of topic.directions) {
      const round = createPracticeRound(topicId, direction, { random: () => 0.35 });
      assert.equal(round.length, 5);
      assert.equal(new Set(round.map(({ id }) => id)).size, 5);
      for (const item of round) {
        assert.ok(item.prompt.trim());
        assert.ok(item.explanation.trim());
        const source = topic.sources[item.sourceId];
        assert.ok((source?.title || source?.reference)?.trim());
        assert.equal(new Set(item.choices.map(({ label }) => label)).size, 4);
        assert.equal(item.choices.filter(({ id }) => id === item.answerId).length, 1);
        assert.ok(topic.records.some(({ id }) => id === item.answerId));
      }
    }
  }
});

test("Q-code interpretation distinguishes both forms of the same code", () => {
  for (const [id, example] of [["QSL", "QSL"], ["QRK", "QRK 4"], ["QRP", "QRP"], ["QTH", "QTH Osijek"]]) {
    const record = practiceTopics.qcodes.records.find((entry) => entry.id === id);
    for (const [random, form, other, message] of [
      [() => 0, "question", "statement", `${id}?`],
      [() => 0.75, "statement", "question", example],
    ]) {
      const [item] = createPracticeRound("qcodes", "code-to-meaning", { targetIds: [id], random });
      assert.equal(item.id, `qcodes/code-to-meaning/${id}/${form}`);
      assert.ok(item.prompt.includes(`„${message}”`));
      assert.ok(item.explanation.indexOf(record[form]) < item.explanation.indexOf(record[other]));
      assert.equal(item.explanation.includes(record[form]), true);
      assert.equal(item.answerId, id);
      assert.equal(item.sourceId, record.sourceId);
      assert.deepEqual(item.choices.find((choice) => choice.id === id), { id, label: record[form] });
      assert.deepEqual(item.choices.find((choice) => choice.id === `${id}/${other}`), { id: `${id}/${other}`, label: record[other] });
      assert.equal(new Set(item.choices.map((choice) => choice.label)).size, 4);
    }
  }
  for (const option of [
    { id: "QRL", form: "question", random: () => 0, example: "QRL?" },
    { id: "QRL", form: "statement", random: () => 0.75, example: "QRL" },
    { id: "QRX", form: "statement", random: () => 0.75, example: "QRX 1830 UTC" },
  ]) {
    const [item] = createPracticeRound("qcodes", "code-to-meaning", { targetIds: [option.id], random: option.random });
    assert.equal(item.id, `qcodes/code-to-meaning/${option.id}/${option.form}`);
    assert.ok(item.prompt.includes(`„${option.example}”`));
    if (option.id === "QRL") {
      assert.match(item.prompt, /U telegrafiji, neposredno prije općeg poziva/);
      assert.ok(item.explanation.includes("HRS-a QRL? znači „Jesi li zauzet?”"));
    } else {
      assert.match(item.explanation, /18:30 po UTC-u/);
      assert.match(item.explanation, /QRX 3 obično „pričekaj tri minute”/);
    }
  }
  assert.deepEqual(searchPractice("qcodes", "QRX 1830").map(({ id }) => id), ["QRX"]);
  const round = createPracticeRound("qcodes", "code-to-meaning", { count: 15, random: () => 0 });
  assert.equal(round.length, 15);
  assert.equal(round.filter((item) => item.id.endsWith("/question")).length, 8);
  assert.equal(round.filter((item) => item.id.endsWith("/statement")).length, 7);
  assert.equal(searchPractice("qcodes", "izvrsna")[0].id, "QRK");
});

test("the round generator rejects an unavailable mode and bounds a larger round to available entries", () => {
  assert.deepEqual(createPracticeRound("callsigns", "scenario-to-code"), []);
  assert.deepEqual(createPracticeRound("qcodes", "meaning-to-code", { count: 0 }), []);
  assert.equal(createPracticeRound("qcodes", "scenario-to-code", { count: 99 }).length, qcodeTopic.records.length);
});
