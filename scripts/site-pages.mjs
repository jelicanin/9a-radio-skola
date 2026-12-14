import { operatingGuide } from "../data/operating-guide.mjs";
import { OPERATING_GUIDE_FILE, PRACTICE_PAGE_FILES, PRACTICE_PAGE_METADATA } from "../src/navigation.mjs";
import { topic as callsignTopic } from "../src/callsign-topic.mjs";
import { topic as qcodeTopic } from "../src/qcode-topic.mjs";
import { topic as spellingTopic } from "../src/spelling-topic.mjs";
import { callsignStatus } from "../src/callsign-practice.mjs";
import { bandsReferenceTitle, bandsReferenceDescription, renderBandsReferenceContent } from "../src/bands-reference.mjs";
import { propagationBands, propagationSources } from "../src/band-propagation.mjs";

const practiceTopics = { callsigns: callsignTopic, qcodes: qcodeTopic };

const escapeHtml = (value) =>
  value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);

function createStaticPage(homeHtml, title, description, content) {
  return homeHtml
    .replace(/<title>[^<]*<\/title>/, () => `<title>${escapeHtml(title)} | 9A Radio škola</title>`)
    .replace(
      /(<meta\s+name="description"\s+content=")[^"]*(")/,
      (_, opening, closing) => opening + escapeHtml(description) + closing,
    )
    .replace(/<div id="app">[\s\S]*?<\/div>/, () => `<div id="app">\n      ${content}\n    </div>`);
}

export function createAboutPage(homeHtml) {
  const content = `<main>
        <h1>O projektu</h1>
        <p>9A Radio škola neovisna je učilica za pripremu radioamaterskog ispita A i P razreda.</p>
        <h2>Kako učiti?</h2>
        <p>U učenju i vježbanju nakon odgovora vidiš točan odgovor i dostupno objašnjenje. Pitanja možeš odabrati po području i ponavljati pogrešne odgovore.</p>
        <p>Probni ispit rješava se na vrijeme. Rezultat možeš pregledati nakon svakog područja i na kraju ispita.</p>
        <h2>Ispitni materijali</h2>
        <p>Pitanja, ponuđeni odgovori i oznake točnih odgovora potječu iz ispitnih materijala Hrvatskog radioamaterskog saveza. Objašnjenja upućuju na HRS-ove i druge stručne izvore.</p>
        <p><a href="https://www.hamradio.hr/kako-postati-radioamater/" target="_blank" rel="noopener noreferrer">Službene ispitne informacije i materijali HRS-a</a></p>
        <p>9A Radio škola entuzijastički je projekt za pomoć pri učenju. Nije službena aplikacija HRS-a i nije povezana s Hrvatskim radioamaterskim savezom.</p>
      </main>`;
  return createStaticPage(
    homeHtml,
    "O projektu",
    "Saznaj više o 9A Radio školi, izvorima ispitnih pitanja i pripremi za radioamaterski ispit.",
    content,
  );
}

function sourceList(sources) {
  return `<ul>${sources.map(([label, href]) => {
    const external = /^https?:/.test(href) ? ' target="_blank" rel="noopener noreferrer"' : "";
    return `<li><a${external} href="${escapeHtml(href)}">${escapeHtml(label)}</a></li>`;
  }).join("")}</ul>`;
}

function guidePractice({ question, choices, answer }) {
  return `<h3>Probaj samostalno</h3>
    <p>${escapeHtml(question)}</p>
    <ul>${choices.map(([label]) => `<li>${escapeHtml(label)}</li>`).join("")}</ul>
    <details><summary>Prikaži odgovor</summary><p>${escapeHtml(choices[answer][1])}</p></details>`;
}

function guideChapter({ id, title, lead, steps, example, terms, rule, practice }) {
  return `<section aria-labelledby="${id}">
    <h2 id="${id}" tabindex="-1">${escapeHtml(title)}</h2>
    <p>${escapeHtml(lead)}</p>
    <ol>${steps.map(([label, body]) =>
      `<li><strong>${escapeHtml(label)}</strong> ${escapeHtml(body)}</li>`,
    ).join("")}</ol>
    ${example ? `<h3>${escapeHtml(example.title)}</h3><p>${escapeHtml(example.note)}</p>
      <dl>${example.rows.map(([label, value]) =>
        `<dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value)}</dd>`,
      ).join("")}</dl>` : ""}
    ${terms ? `<h3>Pojmovi i kratice</h3><dl>${terms.map(([term, definition]) =>
      `<dt>${escapeHtml(term)}</dt><dd>${escapeHtml(definition)}</dd>`,
    ).join("")}</dl>` : ""}
    <h3>${escapeHtml(rule.title ?? "Propisi u Hrvatskoj")}</h3>
    <p>${escapeHtml(rule.text)}</p>
    ${sourceList(rule.links)}
    ${practice ? guidePractice(practice) : ""}
    <p><a href="#sadrzaj-vodica">Na sadržaj vodiča</a></p>
  </section>`;
}

export function createOperatingGuidePage(homeHtml) {
  const { title, description, chapters, sources } = operatingGuide;
  const content = `<main>
    <a href="./">Početna stranica</a>
    <h1>${escapeHtml(title)}</h1>
    <p>${escapeHtml(description)}</p>
    <nav id="sadrzaj-vodica" tabindex="-1" aria-label="Sadržaj vodiča"><ul>${chapters.map(({ id, title }) =>
      `<li><a href="#${id}">${escapeHtml(title)}</a></li>`,
    ).join("")}</ul></nav>
    ${chapters.map(guideChapter).join("\n")}
    <section><h2>Izvori i dalje čitanje</h2>${sourceList(sources)}</section>
  </main>`;
  return createStaticPage(homeHtml, title, description, content);
}

function renderSpellingReferenceContent({ title, description, referenceRows, sources }) {
  return `<main>
    <a href="./">Početna stranica</a>
    <h1>${escapeHtml(title)}</h1>
    <p>${escapeHtml(description)}</p>
    <p>Za interaktivnu vježbu uključi JavaScript.</p>
    <table aria-label="Hrvatsko i međunarodno slovkanje">
      <thead><tr><th scope="col">Slovo</th><th scope="col" aria-label="Hrvatsko slovkanje">HR</th><th scope="col" aria-label="Međunarodno slovkanje">EN</th></tr></thead>
      <tbody>${referenceRows.map(({ id, hr, hrAlternatives, en, details }) => `<tr>
        <th scope="row">${escapeHtml(id)}</th><td>${escapeHtml(hr)}${hrAlternatives ? ` ${escapeHtml(hrAlternatives)}` : ""}</td><td>${escapeHtml(en ?? "—")}${
          details ? `<details><summary>Detalji za ${escapeHtml(id)}</summary><p>${escapeHtml(details)}</p></details>` : ""
        }</td>
      </tr>`).join("")}</tbody>
    </table>
    <h2>Izvori</h2>
    ${sourceList(Object.values(sources).map(({ title: source, url }) => [source, url]))}
  </main>`;
}

function callsignReferenceRow({ prefix, place, rules }, sources) {
  const details = rules.map(({ variants, status, notes, area, examPrefixes, sourceId }) => {
    const source = sources[sourceId];
    return `<p>
      ${variants ? `<strong>${escapeHtml(variants)}</strong><br>` : ""}
      ${[area, callsignStatus[status], notes].filter(Boolean).map(escapeHtml).join(" · ")}
      ${examPrefixes ? `<br>Primjer iz ispita HRS-a · ${escapeHtml(examPrefixes)}` : ""}
      ${source ? `<br><a href="${escapeHtml(source.url)}">${escapeHtml(source.title || source.reference)}</a>` : ""}
    </p>`;
  }).join("");
  return `<tr><th scope="row">${escapeHtml(prefix || "—")}</th><td>${escapeHtml(place)}
    <details><summary><small aria-hidden="true">?</small> Detalji za ${escapeHtml(place)}</summary>
      ${details}
    </details></td></tr>`;
}

export function createPracticePage(homeHtml, topicId) {
  if (topicId === "propagation") {
    const { title, description } = PRACTICE_PAGE_METADATA.propagation;
    const content = `<main>
      <a href="./">Početna stranica</a>
      <h1>${escapeHtml(title)}</h1>
      <p>${escapeHtml(description)}</p>
      <h2>Pregled pojaseva</h2>
      <table aria-label="Pregled pojaseva">
        <thead><tr><th scope="col">Pojas</th><th scope="col">Raspon</th><th scope="col">Valna duljina</th><th scope="col">Kada i za što</th></tr></thead>
        <tbody>${propagationBands.map(({ label, frequency, wavelength, use }) => `<tr><th scope="row">${escapeHtml(label)}</th><td>${escapeHtml(frequency)}</td><td>${escapeHtml(wavelength)}</td><td>${escapeHtml(use)}</td></tr>`).join("")}</tbody>
      </table>
      <p>Za interaktivni prikaz uključi JavaScript.</p>
      ${sourceList([["Uvjeti rada u Hrvatskoj", `./${PRACTICE_PAGE_FILES.bands}`], ...Object.values(propagationSources).map(({ title, url }) => [title, url])])}
    </main>`;
    return createStaticPage(homeHtml, title, description, content);
  }
  if (topicId === "bands") {
    return createStaticPage(homeHtml, bandsReferenceTitle, bandsReferenceDescription, renderBandsReferenceContent());
  }
  if (topicId === "spelling") {
    return createStaticPage(homeHtml, spellingTopic.title, spellingTopic.description, renderSpellingReferenceContent(spellingTopic));
  }
  const { title, description, records, sources, catalogue } = practiceTopics[topicId];
  const practiceSources = Object.values(sources);
  const content = `<main>
    <a href="./">Početna stranica</a>
    <h1>${escapeHtml(title)}</h1>
    <p>${escapeHtml(description)}</p>
    <h2>Popis</h2>
    <p>Za interaktivnu vježbu uključi JavaScript.</p>
    ${topicId === "callsigns" ? `
      <table aria-label="Popis pozivnih oznaka">
        <thead><tr><th scope="col">Prefiks</th><th scope="col">Država ili područje</th></tr></thead>
        <tbody>${catalogue.rows.map((row) => callsignReferenceRow(row, sources)).join("")}</tbody>
      </table>` : `
      <table aria-label="Popis Q-kodova">
        <thead><tr><th scope="col">Q-kod</th><th scope="col">Značenje</th></tr></thead>
        <tbody>${records.map(({ id, label, question, statement, statementExample, scenario, usage }) => `
          <tr>
            <th scope="row">${escapeHtml(id)}</th>
            <td>${escapeHtml(label)}
              <details>
                <summary><small aria-hidden="true">?</small> Detalji za ${escapeHtml(id)}</summary>
                <p><strong>Pitanje</strong> · ${escapeHtml(question)}</p>
                <p><strong>Odgovor ili uputa</strong> · ${statementExample ? `„${escapeHtml(statementExample)}” · ` : ""}${escapeHtml(statement)}</p>
                <p><strong>U radiovezi</strong> · ${escapeHtml(scenario)}</p>
                ${usage ? `<p>${escapeHtml(usage)}</p>` : ""}
              </details>
            </td>
          </tr>`).join("")}</tbody>
      </table>`}
    ${practiceSources.length ? `<h2>Izvori</h2>${sourceList(practiceSources.map(({ title, reference, url }) => [title || reference, url]))}` : ""}
    ${practiceSources.filter(({ licenseNotice }) => licenseNotice).map(({ title, licenseNotice }) =>
      `<details><summary>${escapeHtml(title)} · Licenca</summary>${licenseNotice.trim().split(/\n\s*\n/).map((paragraph) =>
        `<p>${escapeHtml(paragraph)}</p>`,
      ).join("")}</details>`,
    ).join("")}
  </main>`;
  return createStaticPage(homeHtml, title, description, content);
}

export const staticPages = {
  "o-projektu.html": createAboutPage,
  [OPERATING_GUIDE_FILE]: createOperatingGuidePage,
  ...Object.fromEntries(Object.entries(PRACTICE_PAGE_FILES).map(([topicId, file]) => [
    file, (homeHtml) => createPracticePage(homeHtml, topicId),
  ])),
};
