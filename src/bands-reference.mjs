import bandsReference from "../data/bands-croatia.json" with { type: "json" };
import iaruBandUsage from "../data/band-usage-iaru.json" with { type: "json" };
import { PRACTICE_PAGE_FILES, PRACTICE_PAGE_METADATA } from "./navigation.mjs";

export { bandsReference };

export const bandsReferenceTitle = "Pojasevi i frekvencije";
export const bandsReferenceDescription = "Frekvencijski rasponi i razredi dozvole u Hrvatskoj.";

export const bandServiceGuide = {
  P: {
    label: "Primarna služba",
    explanation: "Radioamateri imaju prednost pred sekundarnim službama koje dijele taj pojas.",
  },
  Pex: {
    label: "Primarna služba (Pex)",
    explanation: "Pojas se većinom upotrebljava za amatersku službu. Vrijede posebne napomene uz raspon.",
  },
  S: {
    label: "Sekundarna služba",
    explanation: "Radioamateri ne smiju uzrokovati štetne smetnje primarnim službama i ne mogu zahtijevati zaštitu od njihovih štetnih smetnji.",
  },
};

export const bandOperatingConditions = [
  `Primarna služba ima prednost kada službe dijele pojas. ${bandServiceGuide.S.explanation}`,
  "Za odašiljanje upotrijebi samo potrebnu širinu pojasa i poštuj tehničke norme. To vrijedi i za retke s praznim poljem širine (čl. 16. st. 2.).",
  "Radioamater razreda P smije raditi prema uvjetima razreda A na klupskoj postaji, pod nadzorom odgovornog radioamatera s važećom dozvolom razreda A (čl. 14. st. 4.).",
];

export const spectrumReferences = [
  { title: "Hrvatski pravilnik · NN 150/2022", url: bandsReference.source.url },
  { title: "ITU Radio Regulations · čl. 5, odredbe 5.28–5.31", url: "https://search.itu.int/history/HistoryDigitalCollectionDocLibrary/1.49.48.en.101.pdf" },
  { title: "Planovi pojaseva IARU Regije 1", url: bandsReference.recommendedUsage.url },
];

const units = [
  [1e9, "GHz"],
  [1e6, "MHz"],
  [1e3, "kHz"],
  [1, "Hz"],
];

const unitScale = Object.fromEntries(units.map(([scale, label]) => [label.toLowerCase(), scale]));
const number = new Intl.NumberFormat("hr-HR", { maximumFractionDigits: 9, useGrouping: false });

const bandStarts = {
  "2200 m": [135700],
  "630 m": [472000],
  "160 m": [1810000, 1850000],
  "80 m": [3500000],
  "60 m": [5351500],
  "40 m": [7000000, 7100000],
  "30 m": [10100000],
  "20 m": [14000000, 14040000, 14250000, 14280000],
  "17 m": [18068000],
  "15 m": [21000000],
  "12 m": [24890000],
  "10 m": [28000000],
  "6 m": [50000000, 50500000],
  "4 m": [70000000],
  "2 m": [144000000],
  "70 cm": [430000000],
  "23 cm": [1240000000],
  "13 cm": [2300000000, 2400000000],
  "9 cm": [3400000000],
  "6 cm": [5650000000],
  "3 cm": [10000000000, 10450000000],
  "1,2 cm": [24000000000, 24050000000],
  "6 mm": [47000000000],
  "4 mm": [76000000000, 77500000000, 78000000000],
  "2,5 mm": [122250000000],
  "2 mm": [134000000000, 136000000000],
  "1 mm": [241000000000, 248000000000],
};

const bandLabelByStart = new Map(Object.entries(bandStarts).flatMap(([label, starts]) =>
  starts.map((startHz) => [startHz, label]),
));

const powerQuantities = { PEP: "PEP", EIRP: "EIRP", "mean-transmitter": "srednje snage" };

export function formatBandFrequency(hertz) {
  const [scale, unit] = units.find(([minimum]) => hertz >= minimum) ?? units.at(-1);
  return `${number.format(hertz / scale)} ${unit}`;
}

export function formatBandRange(startHz, endHz) {
  const [scale, unit] = units.find(([minimum]) => startHz >= minimum) ?? units.at(-1);
  return `${number.format(startHz / scale)}–${number.format(endHz / scale)} ${unit}`;
}

export const bandUsageAnchor = (band) => `iaru-${band.replace(/[, ]/gu, "-")}`;

export const bandUsageExamples = iaruBandUsage.examples.map(({ band, sourceId, page, startHz, endHz, description }) => ({
  band,
  startHz,
  endHz,
  description,
  anchor: bandUsageAnchor(band),
  frequency: endHz ? formatBandRange(startHz, endHz) : formatBandFrequency(startHz),
  url: `${iaruBandUsage.sources[sourceId]}#page=${page}`,
}));

export const bandRows = bandsReference.allocations.map((row) => ({
  ...row,
  bandLabel: bandLabelByStart.get(row.startHz) ?? "",
  rangeLabel: formatBandRange(row.startHz, row.endHz),
  powerLabel: row.tablePowerLimit
    ? `${number.format(row.tablePowerLimit.watts)} W ${powerQuantities[row.tablePowerLimit.quantity]}`
    : "—",
  bandwidthLabel: row.tableMaxBandwidthHz.map(formatBandFrequency).join(" / ") || "—",
  statusLabel: bandsReference.serviceStatuses[row.serviceStatus],
}));

function splitBandRanges(rows) {
  // Split only at endpoints from the source. An entry applies to the entire displayed segment.
  const edges = [...new Set(rows.flatMap(({ startHz, endHz }) => [startHz, endHz]))].sort((a, b) => a - b);
  const ranges = [];
  for (let i = 1; i < edges.length; i++) {
    const startHz = edges[i - 1];
    const endHz = edges[i];
    const entries = rows.filter((row) => row.startHz <= startHz && row.endHz >= endHz);
    if (!entries.length) continue;
    ranges.push({
      id: `${startHz}-${endHz}`,
      startHz,
      endHz,
      bandLabel: entries[0].bandLabel,
      rangeLabel: formatBandRange(startHz, endHz),
      classes: entries.length === 1 ? `Razred ${entries[0].licenseClass}` : "Razredi A i P",
      entries,
    });
  }
  return ranges;
}

const bandRanges = splitBandRanges(bandRows);

export function recommendedBandUsage(row) {
  return bandUsageExamples.find(({ band, startHz, endHz }) =>
    band === row.bandLabel && startHz >= row.startHz && (endHz ?? startHz) <= row.endHz);
}

function frequencyFromSearch(term) {
  const match = /^(\d+(?:[.,]\d+)?)([gmk]?hz)?$/.exec(term);
  if (!match) return null;

  const value = Number(match[1].replace(",", "."));
  const scale = match[2] ? unitScale[match[2]] : unitScale.mhz;
  const hertz = value * scale;
  // Snap away floating-point error at integer-Hz boundaries.
  const nearestHz = Math.round(hertz);
  return Math.abs(hertz - nearestHz) <= Number.EPSILON * hertz ? nearestHz : hertz;
}

function normalizeSearch(value) {
  return value.toLowerCase().replace(/\s+/gu, "").replace(".", ",");
}

function bandMatcher(query) {
  const term = normalizeSearch(query);
  const frequency = frequencyFromSearch(term);
  if (!term) return () => true;
  if (frequency !== null) return ({ startHz, endHz }) => startHz <= frequency && frequency <= endHz;
  return ({ bandLabel }) => normalizeSearch(bandLabel) === term;
}

export function searchBands(query = "", licenseClass = "all") {
  const matches = bandMatcher(query);
  const selected = licenseClass.toUpperCase();
  return bandRows.filter((row) => matches(row) &&
    (!["A", "P"].includes(selected) || row.licenseClass === selected));
}

export function searchBandRanges(query = "", licenseClass = "all") {
  const matches = bandMatcher(query);
  const selected = licenseClass.toUpperCase();
  return bandRanges.filter((range) => matches(range) &&
    (!["A", "P"].includes(selected) || range.entries.some((row) => row.licenseClass === selected)));
}

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
})[character]);

const noteAnchor = (id) => `napomena-${id.replace("*", "-zvjezdica")}`;

function renderRows() {
  return `<section aria-labelledby="frekvencijski-rasponi">
    <h2 id="frekvencijski-rasponi">Frekvencijski rasponi</h2>
    <table aria-label="Frekvencijski rasponi">
      <thead><tr><th scope="col">Frekvencijski raspon</th><th scope="col">Pojas</th><th scope="col">Razred dozvole</th><th scope="col">Detalji</th></tr></thead>
      <tbody>${bandRanges.map(({ rangeLabel, classes, bandLabel, entries }) => `<tr>
        <th scope="row">${escapeHtml(rangeLabel)}</th>
        <td>${bandLabel ? `<a href="#${bandUsageAnchor(bandLabel)}">${escapeHtml(bandLabel)}</a>` : "—"}</td>
        <td>${escapeHtml(classes)}</td>
        <td><details><summary><small aria-hidden="true">?</small> Detalji · ${escapeHtml(rangeLabel)}</summary>
          ${entries.map((row) => `<p><strong>Razred ${escapeHtml(row.licenseClass)}</strong> · ${escapeHtml(bandServiceGuide[row.serviceStatus].label)}<br>
            Snaga ${escapeHtml(row.powerLabel)} · Najveća širina pojasa ${escapeHtml(row.bandwidthLabel)}
            ${row.noteIds.map((id) => `<br><a href="#${noteAnchor(id)}">Napomena ${escapeHtml(id)}</a>`).join("")}
          </p>`).join("")}
        </details></td>
      </tr>`).join("")}</tbody>
    </table>
  </section>`;
}

function renderNotes() {
  const { notes } = bandsReference;
  const ranges = (items) => items.map(({ startHz, endHz }) => formatBandRange(startHz, endHz)).join(", ");

  return Object.entries(notes).map(([id, note]) => `<dt id="${noteAnchor(id)}">Napomena ${escapeHtml(id)}</dt><dd>
    <p>${escapeHtml(note.summary)}</p>
    ${note.satelliteDirections ? `<ul>${note.satelliteDirections.map(({ startHz, endHz, direction }) => `<li>${escapeHtml(formatBandRange(startHz, endHz))} · ${direction === "earth-to-space" ? "Zemlja – svemir" : "svemir – Zemlja"}</li>`).join("")}</ul>` : ""}
    ${note.interferenceAcceptance ? `<ul>
      <li>ISM i oprema za daljinsko upravljanje · ${escapeHtml(ranges(note.interferenceAcceptance.ismAndRemoteControl))}</li>
      <li>Dodatni podpojasevi · ${escapeHtml(ranges(note.interferenceAcceptance.additional))}</li>
    </ul>` : ""}
    ${note.channelWidthConditions ? `<ul>${note.channelWidthConditions.map(({ bandwidthHz, use }) => `<li>${escapeHtml(bandwidthHz.map(formatBandFrequency).join(" i "))} · ${escapeHtml(use)}</li>`).join("")}</ul>` : ""}
  </dd>`).join("");
}

export function renderBandsReferenceContent() {
  const { source, classPepCeilingsWatts } = bandsReference;
  const published = new Intl.DateTimeFormat("hr-HR", { dateStyle: "long", timeZone: "UTC" }).format(new Date(source.publishedOn));

  return `<main>
    <a href="./">Početna stranica</a>
    <h1>${bandsReferenceTitle}</h1>
    <p>${bandsReferenceDescription}</p>
    <p><a href="./${PRACTICE_PAGE_FILES.propagation}">${PRACTICE_PAGE_METADATA.propagation.title}</a></p>
    <p><a href="${escapeHtml(source.url)}">${escapeHtml(source.title)}</a> · ${escapeHtml(source.reference)} · objavljeno ${escapeHtml(published)}</p>
    <nav aria-label="Sadržaj pregleda"><ul>
      <li><a href="#frekvencijski-rasponi">Popis</a></li>
      <li><a href="#napomene">Napomene</a></li><li><a href="#iaru-preporuke">IARU preporuke</a></li>
    </ul></nav>
    <p>Uz svaki raspon provjeri uvjete svoje dozvole. Crtica znači da u retku Tablice 1 nema vrijednosti.</p>
    ${renderRows()}
    <section aria-labelledby="napomene">
      <h2 id="napomene">Napomene i pojmovi</h2>
      <p>Opće granice vršne snage ovojnice (PEP) iz odjeljka 2.2.1 iznose ${classPepCeilingsWatts.A} W za razred A i ${classPepCeilingsWatts.P} W za razred P. EIRP je ekvivalentna izotropno izračena snaga.</p>
      ${bandOperatingConditions.map((condition) => `<p>${escapeHtml(condition)}</p>`).join("")}
      <dl>${Object.entries(bandServiceGuide).map(([code, { label, explanation }]) => `<dt>${escapeHtml(code === "Pex" ? label : `${label} (${code})`)}</dt><dd>${escapeHtml(explanation)}</dd>`).join("")}${renderNotes()}</dl>
    </section>
    <section aria-labelledby="iaru-preporuke">
      <h2 id="iaru-preporuke">IARU preporuke za rad</h2>
      <p>IARU Regija 1 preporučuje raspored vrsta rada, pozivne frekvencije i druga pravila suradnje na opsegu. Uvjete rada u Hrvatskoj određuju hrvatski propisi i dozvola postaje.</p>
      <dl>${bandUsageExamples.map(({ anchor, band, frequency, description, url }) =>
        `<dt id="${anchor}">${escapeHtml(band)}</dt><dd><p>${escapeHtml(frequency)} · ${escapeHtml(description)}</p><p><a href="${escapeHtml(url)}">IARU plan za ${escapeHtml(band)}</a></p></dd>`
      ).join("")}</dl>
      <p>${spectrumReferences.map(({ title, url }) => `<a href="${escapeHtml(url)}">${escapeHtml(title)}</a>`).join(" · ")}</p>
    </section>
  </main>`;
}
