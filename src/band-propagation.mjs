import { bandRows, bandsReference, formatBandRange } from "./bands-reference.mjs";

const lessons = [
  ["160 m", 1850000, "night", "Daleke veze češće noću"],
  ["80 m", 3600000, "night", "Daleke veze češće noću"],
  ["40 m", 7100000, "both", "Dan i noć", true],
  ["20 m", 14320000, "day", "Duge veze danju", true],
  ["15 m", 21200000, "skywave", "Duge veze danju", true],
  ["10 m", 28400000, "day", "Duge veze pri jačoj Sunčevoj aktivnosti", true],
  ["6 m", 50200000, "sporadic", "Lokalno i sporadični E"],
  ["2 m", 145000000, "direct", "Lokalne veze"],
  ["70 cm", 433500000, "repeater", "Lokalne veze"],
];

function classIntervals(rows, licenseClass) {
  const intervals = [];
  for (const { startHz, endHz } of rows.filter((row) => row.licenseClass === licenseClass)) {
    const last = intervals.at(-1);
    if (last && startHz <= last[1]) last[1] = Math.max(last[1], endHz);
    else intervals.push([startHz, endHz]);
  }
  return intervals;
}

const speedOfLight = 299792458;
const decimal = (value, digits) => new Intl.NumberFormat("hr-HR", {
  minimumFractionDigits: digits, maximumFractionDigits: digits, useGrouping: false,
}).format(value);

export function wavelengthRange(startHz, endHz) {
  const shortest = speedOfLight / endHz;
  const longest = speedOfLight / startHz;
  if (shortest < 1) return `${decimal(shortest * 100, 0)}–${decimal(longest * 100, 0)} cm`;
  const digits = shortest < 3 ? 2 : shortest < 30 ? 1 : 0;
  return `${decimal(shortest, digits)}–${decimal(longest, digits)} m`;
}

export const propagationBands = lessons.map(([label, sampleHz, scene, use, hasMuf = false]) => {
  const rows = bandRows.filter((row) => row.bandLabel === label).sort((a, b) => a.startHz - b.startHz);
  const startHz = rows[0].startHz;
  const endHz = Math.max(...rows.map((row) => row.endHz));
  const classPRanges = classIntervals(rows, "P");
  const fullClassP = classPRanges.length === 1 && classPRanges[0][0] === startHz && classPRanges[0][1] === endHz;
  return {
    label, sampleHz, scene, use, hasMuf,
    startHz, endHz, classPRanges, partialP: !fullClassP && classPRanges.length > 0,
    frequency: formatBandRange(startHz, endHz),
    wavelength: wavelengthRange(startHz, endHz),
    sampleMHz: decimal(sampleHz / 1e6, 3),
    sampleMetres: decimal(speedOfLight / sampleHz, 2),
    licence: fullClassP ? "Razredi A i P" : "Razred A",
  };
});

export const propagationSources = {
  hf: { title: "RSGB · širenje signala od 160 do 10 m", url: "https://rsgb.org/main/files/2012/10/Understanding_LF_and_HF_propagation.pdf" },
  vhf: { title: "RSGB · VHF, UHF i sporadični E", url: "https://rsgb.org/main/get-started-in-amateur-radio/operating-your-new-station/vhfuhf-propagation/" },
  regulation: { title: "Narodne novine · Dodatak 1, Tablica 1", url: bandsReference.source.url },
  hakom: { title: "HAKOM · amaterske radijske postaje", url: "https://www.hakom.hr/hr/amaterske-radijske-postaje/3363" },
  hrs: { title: "HRS · ionosfera i širenje radiovalova", url: "https://www.hamradio.hr/download/casopis/HRS_broj_6_2006_web.pdf#page=16" },
  ionosphere: { title: "PITHIA-NRF · slojevi ionosfere", url: "https://www.pithia-nrf.eu/activities-results/outreach/space-weather-research-in-europe/the-ionosphere" },
  local: { title: "HRS · propagacija i repetitori", url: "https://www.hamradio.hr/pojmovi-i-znacenja/" },
  muf: { title: "ESA i AMSAT Italia · MUF", url: "https://swe.ssa.esa.int/TECEES/sda/ionosfera/index.html" },
  secant: { title: "Annales Geophysicae · zakon sekansa", url: "https://angeo.copernicus.org/articles/22/829/2004/angeo-22-829-2004.pdf#page=7" },
};
export const criticalFrequencyMHz = 8;

export function mufExample(frequencyHz, incidenceAngle) {
  const limitMHz = criticalFrequencyMHz / Math.cos(incidenceAngle * Math.PI / 180);
  return { limitMHz: Math.round(limitMHz * 10) / 10, returns: frequencyHz / 1e6 <= limitMHz };
}
