import catalogue from "../data/callsign-worldwide.json" with { type: "json" };
import examExamples from "../data/callsign-starter.json" with { type: "json" };
import { makeCallsignCatalogue } from "./callsign-catalogue.mjs";
import { makeCallsignReference } from "./callsign-practice.mjs";
import { PRACTICE_PAGE_METADATA } from "./navigation.mjs";

const { records, search } = makeCallsignReference(catalogue, examExamples.mappings);

export const topic = {
  id: "callsigns",
  ...PRACTICE_PAGE_METADATA.callsigns,
  records,
  search,
  catalogue: makeCallsignCatalogue(records, catalogue.territories),
  directions: [
    { id: "prefix-to-country", label: "Prepoznaj državu ili područje" },
    { id: "country-to-prefix", label: "Pronađi radioamaterski prefiks" },
  ],
  sources: {
    ...Object.fromEntries(catalogue.sources.map((source) => [source.id, source])),
    syllabus: { title: "Ispitni materijali HRS-a", url: examExamples.sources.syllabus },
  },
};
