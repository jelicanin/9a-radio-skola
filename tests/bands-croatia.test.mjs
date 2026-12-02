import assert from "node:assert/strict";
import test from "node:test";
import { bandOperatingConditions, bandRows, bandUsageExamples, recommendedBandUsage, searchBandRanges, searchBands, renderBandsReferenceContent } from "../src/bands-reference.mjs";
import bands from "../data/bands-croatia.json" with { type: "json" };

test("the Croatian band table retains 63 ordered intervals and distinct source notes", () => {
  assert.equal(bands.status, "regulatory-review-draft");
  assert.equal(new Set(bands.allocations.map(({ id }) => id)).size, 63);
  for (const [licenseClass, count] of [["A", 38], ["P", 25]]) {
    const rows = bands.allocations.filter((row) => row.licenseClass === licenseClass);
    assert.equal(rows.length, count);
    for (const [index, row] of rows.entries()) {
      assert.ok(Number.isSafeInteger(row.startHz) && Number.isSafeInteger(row.endHz));
      assert.ok(row.startHz < row.endHz);
      assert.ok(index === 0 || rows[index - 1].endHz <= row.startHz);
      assert.ok(["P", "Pex", "S"].includes(row.serviceStatus));
      assert.ok(row.tableMaxBandwidthHz.every((value) => Number.isSafeInteger(value) && value > 0));
      assert.ok(row.noteIds.every((id) => Object.hasOwn(bands.notes, id)));
      const notePower = row.noteIds.map((id) => bands.notes[id].powerLimit).find(Boolean);
      if (notePower) {
        assert.deepEqual(row.tablePowerLimit, notePower, row.id);
      } else if (row.tablePowerLimit) {
        assert.equal(row.tablePowerLimit.quantity, "PEP", row.id);
        assert.ok(Number.isSafeInteger(row.tablePowerLimit.watts) && row.tablePowerLimit.watts > 0, row.id);
      }
    }
  }
});

test("20 m class P gap, blank PEP cells, and independent power metrics survive transcription", () => {
  const row = (licenseClass, startHz) => bands.allocations.find(
    (entry) => entry.licenseClass === licenseClass && entry.startHz === startHz,
  );
  assert.equal(row("P", 14_040_000).endHz, 14_150_000);
  assert.equal(row("P", 14_280_000).endHz, 14_350_000);
  assert.ok(!bands.allocations.some((entry) =>
    entry.licenseClass === "P" && entry.startHz <= 14_200_000 && entry.endHz >= 14_200_000,
  ));
  assert.deepEqual(row("A", 248_000_000_000).tablePowerLimit, { quantity: "PEP", watts: 150 });
  assert.deepEqual(row("P", 24_050_000_000).tablePowerLimit, { quantity: "PEP", watts: 100 });
  assert.equal(row("P", 47_000_000_000).tablePowerLimit, null);
  assert.deepEqual(row("A", 5_351_500).tablePowerLimit, { quantity: "EIRP", watts: 15 });
  assert.deepEqual(row("A", 1_850_000).tablePowerLimit, { quantity: "mean-transmitter", watts: 1_000 });
  assert.deepEqual(bands.classPepCeilingsWatts, { A: 1_500, P: 100 });
  assert.deepEqual(bands.notes["7"].powerLimit, { quantity: "EIRP", watts: 15 });
  assert.deepEqual(bands.notes["6"].powerLimit, { quantity: "mean-transmitter", watts: 1_000 });
});

test("general and band-specific notes preserve source scope and quantities", () => {
  assert.match(bands.serviceStatuses.Pex, /Primarna služba.*najvećim dijelom/);
  assert.deepEqual(bands.notes["3"].emissions, ["A1A", "F1B"]);
  assert.match(bands.notes["3"].summary, /A1A je Morseova telegrafija/);
  assert.match(bands.notes["3"].summary, /F1B je telegrafija s izravnim ispisom uz frekvencijsku modulaciju/);
  const offlineReference = renderBandsReferenceContent();
  assert.match(offlineReference, /Primarna služba ima prednost/i);
  assert.match(offlineReference, /praznim poljem širine/);
  assert.match(offlineReference, /pod nadzorom odgovornog radioamatera/);
  for (const condition of bandOperatingConditions) assert.ok(offlineReference.includes(condition));
  assert.deepEqual(bands.notes["2"].interferenceAcceptance.ismAndRemoteControl[0], {
    startHz: 433_050_000, endHz: 434_790_000,
  });
  assert.deepEqual(bands.notes["2"].interferenceAcceptance.additional, [
    { startHz: 430_000_000, endHz: 432_000_000 },
    { startHz: 438_000_000, endHz: 440_000_000 },
  ]);
  assert.deepEqual(bands.notes["5"].channelWidthConditions.map(({ bandwidthHz }) => bandwidthHz), [
    [7_000_000], [18_000_000, 20_000_000],
  ]);
});

test("band reference distinguishes licence classes, ranges, and a shared boundary", () => {
  assert.equal(searchBands("", "A").length, 38);
  assert.equal(searchBands("", "P").length, 25);
  assert.equal(searchBands("14,200 MHz", "P").length, 0);
  assert.equal(searchBands("14 200 kHz", "A").length, 1);
  assert.equal(searchBands("50,500 MHz", "A").length, 2);
  assert.ok(searchBands("70 cm").every((row) => row.startHz === 430_000_000));
  assert.match(renderBandsReferenceContent(), /<th scope="col">Pojas<\/th>/u);
});

test("every Croatian band label links to an IARU example inside one listed interval", () => {
  const labels = new Set(bandRows.map(({ bandLabel }) => bandLabel));
  const page = renderBandsReferenceContent();
  assert.equal(labels.size, 27);
  assert.equal(bandUsageExamples.length, 27);
  assert.deepEqual(new Set(bandUsageExamples.map(({ band }) => band)), labels);
  for (const { band, anchor, startHz, endHz, url } of bandUsageExamples) {
    assert.match(url, /^https:\/\/www\.iaru-r1\.org\/.*#page=\d+$/u, band);
    assert.ok(bandRows.some((row) =>
      row.bandLabel === band && row.startHz <= startHz && (endHz ?? startHz) <= row.endHz), band);
    assert.ok(page.includes(`href="#${anchor}"`) && page.includes(`id="${anchor}"`), band);
  }
});

test("the comparison splits at source boundaries and retains every class allocation", () => {
  const ranges = searchBandRanges();
  assert.equal(ranges.length, 41);
  for (const row of bandRows) {
    const segments = ranges.filter(({ entries }) => entries.includes(row));
    assert.equal(segments.reduce((hz, segment) => hz + segment.endHz - segment.startHz, 0), row.endHz - row.startHz, row.id);
    assert.ok(segments.every(({ startHz, endHz }) => startHz >= row.startHz && endHz <= row.endHz), row.id);
  }
  assert.deepEqual(searchBandRanges("20 m").map(({ rangeLabel, classes }) => [rangeLabel, classes]), [
    ["14–14,04 MHz", "Razred A"],
    ["14,04–14,15 MHz", "Razredi A i P"],
    ["14,15–14,25 MHz", "Razred A"],
    ["14,25–14,28 MHz", "Razred A"],
    ["14,28–14,35 MHz", "Razredi A i P"],
  ]);
  assert.equal(searchBandRanges("14,100 MHz", "P")[0].classes, "Razredi A i P");
  assert.equal(searchBandRanges("14,200 MHz", "P").length, 0);
  assert.equal(searchBandRanges("14,150 MHz").length, 2);
  assert.deepEqual(searchBandRanges("40 m").map(({ classes }) => classes), ["Razredi A i P", "Razredi A i P"]);
  const [lower, upper] = searchBandRanges("20 m", "P");
  assert.equal(recommendedBandUsage(lower), undefined);
  assert.equal(recommendedBandUsage(upper).frequency, "14,285 MHz");
});

test("the comparison preserves the band designation rather than deriving a length", () => {
  for (const [frequency, bandLabel] of [["135,8 kHz", "2200 m"], ["145 MHz", "2 m"], ["245 GHz", "1 mm"]]) {
    const [range] = searchBandRanges(frequency);
    assert.equal(range.bandLabel, bandLabel);
  }
  assert.match(renderBandsReferenceContent(), /<td><a href="#iaru-2200-m">2200 m<\/a><\/td>/u);
});
