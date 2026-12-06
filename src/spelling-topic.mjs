import { PRACTICE_PAGE_METADATA } from "./navigation.mjs";

const croatian = [
  ["A", "Alan"], ["B", "Biokovo"], ["C", "Cavtat"], ["Č", "Čakovec"], ["Ć", "Ćilipi"],
  ["D", "Dubrovnik"], ["Dž", "Džamija"], ["Đ", "Đakovo"], ["E", "Europa"], ["F", "Fažana"],
  ["G", "Gospić"], ["H", "Hrvatska"], ["I", "Istra"], ["J", "Jadran"], ["K", "Karlovac"],
  ["L", "Lika"], ["Lj", "Ljuta"], ["M", "Makarska"], ["N", "Novska"], ["Nj", "Njivice"],
  ["O", "Osijek"], ["P", "Pula"], ["Q", "Ku"], ["R", "Rijeka"], ["S", "Sisak"], ["Š", "Šibenik"],
  ["T", "Trogir"], ["U", "Učka"], ["V", "Vukovar"], ["W", "Duplo v"], ["X", "Iks"], ["Y", "Ipsilon"],
  ["Z", "Zagreb"], ["Ž", "Žabno"],
];

const croatianAlternatives = {
  A: ["Adria"],
  E: ["Erdut"],
  F: ["Fužine"],
  Lj: ["Ljubovo"],
  M: ["Mostar"],
  N: ["Našice"],
  Q: ["Kvorum"],
  S: ["Split"],
  Ž: ["Županja", "Žrnovnica"],
};

const international = [
  ["A", "Alfa", "Piše se Alfa, s f umjesto ph."],
  ["B", "Bravo"],
  ["C", "Charlie", "ITU navodi dva izgovora: CHAR LEE ili SHAR LEE."],
  ["D", "Delta"], ["E", "Echo"], ["F", "Foxtrot"], ["G", "Golf"], ["H", "Hotel"], ["I", "India"],
  ["J", "Juliett", "U međunarodnoj tablici piše Juliett, s dva t na kraju."],
  ["K", "Kilo"], ["L", "Lima"], ["M", "Mike"], ["N", "November"], ["O", "Oscar"], ["P", "Papa"],
  ["Q", "Quebec"], ["R", "Romeo"], ["S", "Sierra"], ["T", "Tango"],
  ["U", "Uniform", "ITU navodi dva izgovora: YOU NEE FORM ili OO NEE FORM."],
  ["V", "Victor"], ["W", "Whiskey"], ["X", "X-ray"], ["Y", "Yankee"], ["Z", "Zulu"],
];

const internationalByLetter = new Map(international.map(([id, label, details]) => [id, { label, details }]));

export const topic = {
  id: "spelling",
  ...PRACTICE_PAGE_METADATA.spelling,
  alphabets: [
    { id: "hr", label: "Hrvatsko", records: croatian.map(([id, label]) => ({ id, label, sourceId: "hrs" })) },
    { id: "international", label: "Međunarodno", records: international.map(([id, label, details]) => ({ id, label, details, sourceId: "itu" })) },
  ],
  referenceRows: croatian.map(([id, hr]) => {
    const entry = internationalByLetter.get(id);
    const alternatives = croatianAlternatives[id];
    return { id, hr, hrAlternatives: alternatives && `(ili ${alternatives.join(" ili\u00a0")})`, en: entry?.label, details: entry?.details };
  }),
  directions: [{ id: "mixed-spelling" }],
  sources: {
    hrs: {
      title: "HRS · Priručnik za polaganje radioamaterskog ispita P razreda",
      url: "https://www.hztk.hr/media/NMT2018/Radioamaterskiprirucnikzaucenike5-8razred_ZoranKrnjaic_HRS.pdf#page=26",
    },
    itu: {
      title: "ITU · Radio Regulations, Dodatak 14",
      url: "https://search.itu.int/history/HistoryDigitalCollectionDocLibrary/1.49.48.en.102.pdf#page=298",
    },
    samobor: {
      title: "Radioklub Samobor · Mala škola radioamaterizma",
      url: "https://web.hamradio.hr/9a1bij/mala_skola.php",
    },
  },
};
