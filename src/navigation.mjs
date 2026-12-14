export const HOME_HREF = "./";
export const OPERATING_GUIDE_FILE = "operatorska-praksa.html";
export const PRACTICE_PAGE_FILES = {
  callsigns: "pozivne-oznake.html",
  qcodes: "q-kodovi.html",
  spelling: "slovkanje.html",
  bands: "pojasevi-i-frekvencije.html",
  propagation: "kako-rade-radiopojasevi.html",
};
export const PRACTICE_PAGE_METADATA = {
  callsigns: {
    title: "Pozivne oznake država",
    description: "Pronađi radioamaterske prefikse po državi, području ili početku pozivne oznake.",
  },
  qcodes: {
    title: "Q-kodovi",
    description: "Značenja Q-kodova i primjeri kada ih čuješ ili koristiš u radiovezi.",
  },
  bands: {
    title: "Pojasevi i frekvencije",
    description: "Hrvatski amaterski pojasevi i uvjeti uporabe za razrede A i P.",
  },
  spelling: {
    title: "Slovkanje u radiovezi",
    description: "Kodnim riječima jasnije prenosiš slova pozivne oznake.",
  },
  propagation: {
    title: "Kako rade radiopojasevi",
    description: "Usporedi pojaseve i isprobaj kako se radijski signal širi danju, noću i preko repetitora.",
  },
};
const sessionHref = "./?prikaz=sesija";

const setupParameters = {
  study: "ucenje",
  exam: "ispit",
};

export function setupHref(entry) {
  return Object.hasOwn(setupParameters, entry) ? `./?nacin=${setupParameters[entry]}` : "./";
}

export function readRoute(pathname, search) {
  if (pathname.endsWith(`/${OPERATING_GUIDE_FILE}`)) return { view: "guide" };
  if (pathname.endsWith("/o-projektu.html")) return { view: "about" };
  for (const [view, file] of Object.entries(PRACTICE_PAGE_FILES)) {
    if (pathname.endsWith(`/${file}`)) return { view };
  }

  const params = new URLSearchParams(search);
  const page = params.get("prikaz");
  if (page === "pocetna") return { view: "landing" };
  if (page === "sesija") return { view: "app" };

  const mode = params.get("nacin");
  const entry = mode === "pokusna-vjezba"
    ? "study"
    : Object.keys(setupParameters).find((key) => setupParameters[key] === mode);
  return entry ? { view: "config", entry } : { view: "landing" };
}

export function pathForView(currentUrl, view, entry) {
  const root = new URL(".", currentUrl);
  const page = view === "config"
    ? setupHref(entry ?? "study")
    : { about: "o-projektu.html", guide: OPERATING_GUIDE_FILE, app: sessionHref, ...PRACTICE_PAGE_FILES }[view] ?? HOME_HREF;
  const url = new URL(page, root);
  return url.pathname + url.search;
}
