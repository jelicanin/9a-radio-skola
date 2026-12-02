import assert from "node:assert/strict";
import test from "node:test";
import catalog from "../data/callsign-worldwide.json" with { type: "json" };
import { normalizeFamilies, parseCountryFiles } from "../scripts/import-callsign-worldwide.mjs";

const territoryCodes = `
AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ
CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO
FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE
JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO
MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW
PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM
TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW
`.trim().split(/\s+/);

test("worldwide catalog accounts for each ISO territory and sources every record", () => {
  const territories = new Map(catalog.territories.map((entry) => [entry.id, entry]));
  const sources = new Map(catalog.sources.map((entry) => [entry.id, entry]));
  const labels = new Set(["amateur", "contextual", "allocation", "historical", "unverified"]);

  assert.equal(territories.size, catalog.territories.length);
  assert.equal(sources.size, catalog.sources.length);
  assert.deepEqual(
    catalog.territories.filter(({ m49 }) => m49).map(({ iso }) => iso).sort(),
    territoryCodes,
  );
  assert.ok(territories.has("XK"));
  const inventoryWithAmateurEvidence = new Set(catalog.rows
    .filter(({ trainable, sourceId }) => trainable && !["country-files", "itu-appendix-42", "un-m49"].includes(sourceId))
    .map(({ iso }) => iso));
  assert.deepEqual(territoryCodes.filter((iso) => !inventoryWithAmateurEvidence.has(iso)), []);
  assert.equal(new Set(catalog.rows.map(({ id }) => id)).size, catalog.rows.length);
  assert.ok(catalog.rows.filter(({ trainable }) => trainable).length > 1600);
  assert.deepEqual(catalog.rows.filter(({ trainable, sourceId }) => trainable && sourceId === "country-files").map(({id}) => id), []);

  for (const territory of territories.values()) {
    assert.ok(sources.has(territory.sourceId), territory.id);
    assert.ok(labels.has(territory.status), territory.id);
    if (territory.status === "unverified") assert.ok(territory.notes, territory.id);
  }
  for (const row of catalog.rows) {
    assert.ok(territories.has(row.territoryId), row.id);
    assert.ok(sources.has(row.sourceId), row.id);
    assert.ok(labels.has(row.status), row.id);
    assert.match(row.prefix, row.trainable ? /^[A-Z0-9]+$/ : /^[A-Z0-9/]+$/);
    assert.doesNotMatch(row.prefix, /^=/);
    if (row.kind || row.status === "historical") {
      assert.equal(row.trainable, false, row.id);
      assert.ok(row.notes, row.id);
    }
  }

  const cty = sources.get("country-files");
  assert.equal(cty.version, "2026-11-14");
  assert.match(cty.sha256, /^[a-f0-9]{64}$/);
  assert.match(cty.licenseNotice, /Copyright © 1994-/);
  assert.match(cty.licenseNotice, /permission notice shall be included/);
  assert.ok(sources.get("unicode").licenseNotice);
});

test("catalog distinguishes shared, exception-only, historical and allocation-only records", () => {
  const rows = new Map(catalog.rows.map((record) => [record.id, record]));
  const shared = catalog.rows.filter(({ prefix }) => prefix === "3Y" || prefix === "JD1");
  assert.equal(shared.length, 6);
  assert.ok(shared.every(({ trainable, notes, status }) => trainable && notes && status === "contextual"));
  assert.ok(rows.get("ps-e4").notes.includes("E4A – E4Z"));
  assert.ok(rows.get("ck-e5").notes.includes("sjevernim i južnim"));
  assert.ok(rows.get("gb-g").aliases.includes("Velika Britanija"));
  assert.ok(rows.get("us-w").aliases.includes("SAD"));
  assert.ok(rows.get("mk-z3").aliases.includes("Makedonija"));
  assert.equal(rows.get("fj-rotuma-3d2-r").kind, "entity");
  assert.equal(rows.get("kp-hm").status, "allocation");
  assert.match(rows.get("za-s8").notes, /S8A – S8Z/);
  for (const id of ["sx-pj0", "sx-pj8", "za-zt", "za-marion-zt8"]) {
    assert.equal(rows.get(id).status, "unverified");
    assert.equal(rows.get(id).trainable, false);
  }
  for (const id of ["za-h5", "za-s4", "za-s8", "za-v9"]) {
    assert.equal(rows.get(id).status, "historical");
    assert.equal(rows.get(id).trainable, false);
  }
});

test("call families use a source for each association and preserve historical suffixes in search", () => {
  const rows = new Map(catalog.rows.map(row => [row.id, row]));
  const suffix = rows.get("kw-nld");
  assert.equal(suffix.prefix, "/NLD");
  assert.equal(suffix.trainable, false);
  assert.equal(suffix.status, "historical");
  assert.equal(suffix.operatingIndicator, true);
  for (const id of ["bd-s3", "lr-d5", "mg-5s", "mg-6x"]) {
    assert.equal(rows.get(id).status, "allocation", id);
    assert.equal(rows.get(id).trainable, false, id);
  }
  assert.equal(rows.get("lr-6z").status, "historical");
  assert.equal(rows.get("lr-6z").trainable, false);
  for (const [id, sourceId, example] of [
    ["mh-v7", "mh-documented-v73", /V73WW/],
    ["sa-8z", "sa-sars-national-day-2021", /8Z91ND/],
    ["sa-hz", "sa-cst-hz0", /HZ0ISS/],
    ["mm-xy", "mm-gdxf-xy-operations", /XY3C/],
    ["so-t5", "so-ncdxf-t5yd", /T5YD/],
    ["smom-1a", "smom-poste-magistrali-1a", /1A0C/],
  ]) {
    const row = rows.get(id);
    assert.equal(row.sourceId, sourceId, id);
    assert.equal(row.trainable, true, id);
    assert.equal(row.documentedUse, true, id);
    assert.match(row.notes, example, id);
  }
});

test("Asian practice uses published amateur assignments and preserves unresolved series for lookup", () => {
  const rows = new Map(catalog.rows.map(row => [row.id, row]));
  for (const [id, sourceId, notes] of [
    ["in-vu", "itu-operational-bulletin-1350", /VU2 i VU3/],
    ["in-at", "in-dot-amateur-events-2025", /AT1HQ/],
    ["in-au", "in-dot-amateur-events-2025", /AU5J/],
    ["in-andaman-nicobar-vu4", "arrl-dxcc-current", /Andamanskim i Nikobarskim/],
    ["in-lakshadweep-vu7", "arrl-dxcc-current", /Lakshadweep/],
    ["ph-du", "ph-ntc-mc-08-08-2003", /A, B i C/],
    ["ph-dw", "ph-ntc-mc-08-08-2003", /razred C/],
    ["ph-dz", "ph-ntc-mc-08-08-2003", /repetitore/],
    ["pk-ap", "itu-operational-bulletin-1350", /AP2 do AP9/],
    ["spratly-bv9s", "tw-ctarl-taiping", /Taiping.*Itu Aba/],
  ]) {
    assert.equal(rows.get(id).sourceId, sourceId, id);
    assert.equal(rows.get(id).trainable, true, id);
    assert.match(rows.get(id).notes, notes, id);
  }
  for (const prefix of ["6k", "6l", "6m", "6n", "d7", "d8", "d9", "ds", "dt"]) {
    assert.equal(rows.get("kr-" + prefix).sourceId, "kr-crms-amateur-call-order", prefix);
    assert.equal(rows.get("kr-" + prefix).trainable, true, prefix);
  }
  for (const id of ["in-vt", "in-aw", "in-8y", "kr-kl9k", "lk-4p", "ir-eq", "pk-as", "spratly-bx9s"]) {
    assert.equal(rows.get(id).trainable, false, id);
  }
  assert.equal(rows.get("kr-kl9k").status, "historical");
  assert.equal(rows.get("spratly-bx9s").status, "unverified");
});

test("African and Caribbean references retain allocations and distinguish documented amateur use", () => {
  const rows = new Map(catalog.rows.map(row => [row.id, row]));
  for (const id of ["eg-6a", "eg-6b", "eg-ss", "ma-5e", "ma-5f", "ma-5g"]) {
    assert.equal(rows.get(id).status, "allocation", id);
    assert.equal(rows.get(id).trainable, false, id);
    assert.equal(rows.get(id).sourceId, "itu-appendix-42", id);
  }
  for (const [id, sourceId, note] of [
    ["cu-cl", "cu-mincom-77-2022", /treću kategoriju/],
    ["cu-cm", "cu-mincom-77-2022", /drugu kategoriju/],
    ["cu-co", "cu-mincom-77-2022", /prvu kategoriju/],
    ["cu-t4", "cu-mincom-77-2022", /radioamaterskom savezu/],
    ["ni-h6", "rsgb", /pojedinačne dodjele/i],
    ["ni-h7", "ni-h7dx-operator", /H7DX/],
    ["ni-ht", "ni-cqww-2008-ht2n", /HT2N/],
    ["tt-9z", "tt-tatt-amateur", /9Z3.*9Z4/],
    ["ma-cn", "itu-operational-bulletin-1350", /CN2.*CN8.*CN4/],
    ["ss-z8", "ss-arrl-z81", /Z81/],
  ]) {
    const row = rows.get(id);
    assert.equal(row.sourceId, sourceId, id);
    assert.equal(row.trainable, true, id);
    assert.match(row.notes, note, id);
  }
  const visitor = rows.get("ni-h7-");
  assert.equal(visitor.sourceId, "ni-telcor-aa-14-98");
  assert.equal(visitor.trainable, false);
  assert.equal(visitor.operatingIndicator, true);
});

test("national and dependent-area prefixes distinguish confirmed families from old catalogue associations", () => {
  const rows = new Map(catalog.rows.map(row => [row.id, row]));
  for (const [id, sourceId, note] of [
    ["be-oo", "be-bipt-short-callsigns", /kratku oznaku na zahtjev/],
    ["gl-xp", "gl-amateur-order-1999", /OX i XP/],
    ["mc-3a", "itu-operational-bulletin-1350", /3A1.*3A2/],
    ["sm-t7", "itu-operational-bulletin-1350", /T72, T77/],
    ["gi-zb", "itu-operational-bulletin-1350", /ZB0, ZB2 i ZB3/],
    ["sh-ascension-zd8", "itu-operational-bulletin-1350", /Ascension/],
    ["sh-tristan-zd9", "itu-operational-bulletin-1350", /Tristan da Cunhu i otok Gough/],
    ["nz-zk", "nz-rsm", /AREC.*ZK3.*Tokelauu/],
    ["to-a3", "itu-operational-bulletin-1350", /uži oblik A35/],
  ]) {
    const row = rows.get(id);
    assert.equal(row.sourceId, sourceId, id);
    assert.equal(row.trainable, true, id);
    assert.match(row.notes, note, id);
  }
  assert.equal(rows.get("fo-ow").trainable, false);
  assert.equal(rows.get("fo-ow").status, "unverified");
  assert.equal(rows.get("fo-oy").trainable, true);
  for (const [id, example] of [["sm-t70", /T70A/], ["sm-t71", /T71CE/]]) {
    assert.equal(rows.get(id).documentedUse, true, id);
    assert.match(rows.get(id).notes, example, id);
  }
});

test("Antarctic practice distinguishes documented operation from a possible assignment", () => {
  const rows = new Map(catalog.rows.map((record) => [record.id, record]));
  for (const [id, sourceId, evidence] of [
    ["aq-lu1z", "ar-gendarmeria-polar-stations-2024", /LU1ZV.*Esperanza/],
    ["aq-lu4z", "ar-gendarmeria-polar-stations-2024", /LU4ZS.*Marambio/],
    ["aq-kc4", "us-fcc-polar-call-blocks", /KC4USA–KC4USZ.*KC4AAA–KC4AAF/],
    ["aq-ce9", "itu-operational-bulletin-1350", /Cabo de Hornos/],
    ["aq-south-shetland-ce9", "cl-ce9-king-george-2006", /CE9\/HB9BXE/],
    ["aq-zs7", "za-icasa-sanae", /SANAE/],
  ]) {
    const row = rows.get(id);
    assert.equal(row.sourceId, sourceId, id);
    assert.equal(row.trainable, true, id);
    assert.equal(row.documentedUse, true, id);
    assert.match(row.notes, evidence);
  }
  for (let digit = 1; digit <= 9; digit += 1) {
    const ay = rows.get("aq-ay" + digit + "z");
    assert.equal(ay.trainable, false);
    assert.equal(ay.sourceId, "ar-enacom-polar-suffix");
    if (digit === 1 || digit === 4) continue;
    const lu = rows.get("aq-lu" + digit + "z");
    assert.equal(lu.trainable, false);
    assert.equal(lu.sourceId, "ar-rca-polar-certificate");
  }
  const xr9 = rows.get("aq-south-shetland-xr9");
  assert.equal(xr9.trainable, false);
  assert.match(xr9.notes, /XR9H2O.*XR9JA/);
});

test("Swedish callsigns distinguish ordinary licence classes and additional assignments", () => {
  const byPrefix = new Map(catalog.rows.filter(({ territoryId }) => territoryId === "SE")
    .map((row) => [row.prefix, row]));
  for (const [prefix, status, notes] of [
    ["SA", "amateur", /HAREC/],
    ["SH", "amateur", /početnički certifikat/],
    ["SK", "contextual", /pravne osobe/],
    ["SM", "contextual", /Ranije dodijeljene/],
  ]) {
    const row = byPrefix.get(prefix);
    assert.equal(row.sourceId, "se-pts-annex-c-2026");
    assert.equal(row.status, status);
    assert.ok(row.trainable);
    assert.match(row.notes, notes);
  }
  for (const prefix of ["SB", "SC", "SD", "SE", "SF", "SG", "SI", "SJ", "7S", "8S"]) {
    const row = byPrefix.get(prefix);
    assert.equal(row.sourceId, "se-pts-annex-c-2026");
    assert.equal(row.status, "contextual");
    assert.ok(row.trainable);
    assert.match(row.notes, /dodatne oznake/);
  }
  assert.equal(byPrefix.get("SL").sourceId, "se-fro-sl-families");
  assert.match(byPrefix.get("SL").notes, /SLnZxx i SLnFRO/);
});

test("national rules and reported formats preserve class, territory and exception scope", () => {
  const rows = new Map(catalog.rows.map((record) => [record.id, record]));
  for (const [id, source, status, notes] of [
    ["lu-lx0", "lu-ilr-f26-2", "contextual", /automatske postaje/],
    ["lu-lx7", "lu-ilr-f26-2", "amateur", /BASE/],
    ["lu-lx9", "lu-ilr-f26-2", "contextual", /klupske postaje/],
    ["be-on2", "be-bipt-personal", "amateur", /razred B/],
    ["be-op", "be-bipt-clubs", "contextual", /klubovima/],
    ["ee-es9", "ee-riigi-teataja-amateur", "contextual", /savezu/],
    ["lt-ly0", "lt-rrt-amateur", "contextual", /repetitore i radiofarove/],
    ["pl-sr5", "pl-uke-amateur", "contextual", /bez operatora/],
    ["ro-yo0", "ro-ancom-amateur", "contextual", /posebnu/],
    ["no-lb0", "no-nkom-callsign-guide", "amateur", /osobne dodjele/],
    ["mz-c97", "mz-decree-19-2022", "amateur", /Cabo Delgado i Niassa/],
    ["dj-j20", "itu-operational-bulletin-1350", "contextual", /privremenu dozvolu/],
    ["bb-8p9", "bb-telecoms-visitor", "contextual", /u posjetu/],
    ["dm-j74", "dm-ntrc-amateur", "amateur", /Napredna/],
    ["lc-j68", "lc-ntrc-amateur", "contextual", /posjetitelje/],
    ["tt-9z6", "tt-tatt-amateur", "contextual", /repetitore/],
  ]) {
    assert.equal(rows.get(id)?.sourceId, source, id);
    assert.equal(rows.get(id)?.status, status, id);
    assert.equal(rows.get(id)?.trainable, true, id);
    assert.match(rows.get(id).notes, notes);
  }
  for (const id of ["mr-5t2", "lc-j63", "bq-saba-eustatius-pj5", "bq-saba-eustatius-pj6"]) {
    assert.equal(rows.get(id)?.trainable, false, id);
  }
});

test("new national evidence scopes geographic, administrative, and special forms", () => {
  const rows = new Map(catalog.rows.map((row) => [row.id, row]));
  for (const [id, source, fragment] of [
    ["mx-xf4", "itu-operational-bulletin-1350", /točan otok/],
    ["mx-6g", "mx-ift-amateur-events", /posebne događaje/],
    ["ve-aves-yv0", "ve-amateur-gazette", /otok Aves/],
    ["jm-6y5", "itu-operational-bulletin-1350", /6Y5ZZ/],
    ["bs-c6a", "iaru-member-societies", /Bahama/],
    ["ch-hb3", "ch-bakom-amateur", /Novice/],
    ["li-hb0y", "li-ak-amateur", /još dva slova/],
    ["nl-pd6", "nl-rdi-amateur", /posebne dodjele/],
    ["es-canary-ea8", "es-boe-amateur", /prebivališta pri dodjeli/],
    ["mt-9h7", "mt-amateur-regulations", /Gozu/],
    ["pt-azores-cu9", "pt-azores-22-2026", /Azorima/],
    ["cy-5b4", "itu-operational-bulletin-1350", /5B4ZZZ/],
    ["it-pantelleria-ih9", "itu-operational-bulletin-1350", /Pantelleriju/],
    ["it-pelagie-ig9", "itu-operational-bulletin-1350", /Pelagijske/],
    ["gr-dodecanese-sy5", "gr-amateur-gazette", /početni razred/],
  ]) {
    const row = rows.get(id);
    assert.equal(row?.sourceId, source, id);
    assert.equal(row.trainable, true, id);
    assert.match(row.notes, fragment);
  }
  for (const id of ["mx-revillagigedo-xf4", "bs-c62", "ch-he", "li-he0", "nl-pi9", "es-canary-ao8", "it-pelagie-ih9", "it-sicily-id9", "it-4u"]) {
    assert.equal(rows.get(id)?.trainable, false, id);
  }
  assert.equal(rows.get("es-canary-ea8").assignmentArea, true);
  assert.equal(rows.get("it-pantelleria-ih9").iso, "IT");
});

test("Asian and Pacific sources distinguish assignment regions and listed special forms", () => {
  const rows = new Map(catalog.rows.map((row) => [row.id, row]));
  for (const [id, source, fragment] of [
    ["cn-bg7", "cn-miit-amateur-order-67", /Guangdong/],
    ["cn-bj1", "cn-miit-amateur-order-67", /svemiru/],
    ["cn-br0", "cn-miit-amateur-order-67", /repetitore i radiofarove/],
    ["hk-vr2", "hk-ofca-amateur-callsigns", /Morseova koda/],
    ["tw-bv0", "tw-ncc-amateur-callsigns", /privremena postaja/],
    ["tw-bv9", "tw-ncc-amateur-callsigns", /izvan glavnog tajvanskog otoka/],
    ["my-9w3", "my-mcmc-individual-callsigns", /razreda C u cijeloj Maleziji/],
    ["my-sabah-labuan-9m6", "my-mcmc-individual-callsigns", /razreda A/],
    ["jp-kanto-7k4", "jarl", /Kantō/],
    ["aq-8j1", "jarl", /Antarktici/],
    ["fm-v63", "itu-operational-bulletin-1350", /Mikroneziji/],
    ["pg-p29n", "itu-operational-bulletin-1350", /početnu dozvolu/],
    ["pw-t88", "pw-prc-amateur-callsigns", /redovni oblik/],
    ["tv-t22", "itu-operational-bulletin-1350", /i eksperimentalne/],
    ["ki-banaba-t33", "arrl-dxcc-current", /Banaba/],
    ["mh-v73", "mh-documented-v73", /dozvoli/],
  ]) {
    const row = rows.get(id);
    assert.equal(row?.sourceId, source, id);
    assert.equal(row.trainable, true, id);
    assert.match(row.notes, fragment);
  }
  for (const id of ["cn-b0", "cn-bt", "cn-3h", "tw-pratas-bv9p", "my-east-9m6", "my-9m4e", "fm-v62x"]) {
    assert.equal(rows.get(id)?.trainable, false, id);
  }
  assert.equal(rows.get("my-sabah-labuan-9m6").assignmentArea, true);
  assert.equal(rows.get("jp-kanto-7k4").assignmentArea, true);
});

test("territory sources distinguish ordinary, special, historical, and operating-area forms", () => {
  const rows = new Map(catalog.rows.map((row) => [row.id, row]));
  for (const [id, source, details] of [
    ["fi-og9", "fi-traficom-amateur", /na zahtjev/],
    ["ax-oh0", "fi-traficom-amateur", /Ålandskim/],
    ["ad-c37", "ad-amateur-regulation", /kolektivnim/],
    ["al-sazan-za0", "al-akep-amateur", /Sazan/],
    ["me-4o0", "me-ekip-amateur", /automatske postaje/],
    ["tc-vp5", "tc-amateur-licence-form", /dozvole za rezidente/],
    ["kn-v44", "kn-ntrc-amateur-registry", /regist/],
    ["gd-j38", "gd-gcars-amateur", /posjetitelje/],
    ["gu-kh2", "us-fcc-territorial-assignments", /poštanske adrese/],
    ["um-wake-kh9", "us-cept-operating-indicators", /gostujućeg operatora/],
    ["um-kingman-reef-kh5k", "us-cept-operating-indicators", /matičnoj pozivnoj oznaci/],
    ["pr-desecheo-kp5", "us-cept-operating-indicators", /matičnoj pozivnoj oznaci/],
  ]) {
    const row = rows.get(id);
    assert.equal(row?.trainable, true, id);
    assert.equal(row.sourceId, source, id);
    assert.match(row.notes, details);
  }
  assert.equal(rows.get("fi-of").status, "historical");
  for (const id of ["fi-of", "ht-4v", "tc-vq5", "um-wake-wh9", "um-navassa-np1", "us-kure-ah7k"]) {
    assert.equal(rows.get(id)?.trainable, false, id);
  }
  assert.equal(rows.get("um-wake-kh9").operatingIndicator, true);
  assert.equal(rows.get("gu-kh2").assignmentArea, true);
});

test("national formats retain source scope and keep visitor and experimental forms searchable", () => {
  const rows = new Map(catalog.rows.map((row) => [row.id, row]));
  for (const [id, source] of [
    ["am-ek", "am-psrc-amateur"],
    ["ge-4l9", "ge-comcom-amateur"],
    ["kg-ex0", "itu-operational-bulletin-1350"],
    ["kz-un9", "kz-amateur-regulations"],
    ["uz-uk8", "uz-cemc-y079"],
    ["cf-tl8", "itu-operational-bulletin-1350"],
    ["td-tt1", "td-operator-tt1"],
    ["km-d68", "itu-operational-bulletin-1350"],
    ["km-d60", "km-iota-d60"],
    ["ng-5n0", "itu-operational-bulletin-1350"],
    ["gq-3c3", "gq-operator-dxpedition-2025"],
  ]) {
    assert.equal(rows.get(id)?.sourceId, source, id);
    assert.equal(rows.get(id).trainable, true, id);
  }

  for (const id of ["am-ek-", "ge-4l-", "kg-ex-", "kz-un-", "uz-uk-", "sy-yk-"]) {
    assert.equal(rows.get(id)?.operatingIndicator, true, id);
    assert.equal(rows.get(id).trainable, false, id);
  }
  for (const id of ["kz-uo", "kz-uq", "uz-uj", "uz-ul", "uz-um", "la-xw8e"]) {
    assert.equal(rows.get(id)?.trainable, false, id);
  }
  assert.match(rows.get("kz-un9").notes, /prvo završno slovo/);
  assert.match(rows.get("la-xw8e").notes, /eksperimentalne/);
  assert.match(rows.get("gq-3c3").notes, /2025/);
});

test("countrywide coverage keeps ordinary assignment areas distinct from event and visitor forms", () => {
  const rows = new Map(catalog.rows.map((row) => [row.id, row]));
  for (const [id, source, area] of [
    ["md-district-1-er1", "md-arcom-amateur", "Kišinjev, Orhei i okolica"],
    ["tr-district-2-ta2", "tr-kegm-amateur", "Ankara, Kocaeli i okolica"],
    ["tr-europe-ym1", "tr-kegm-amateur", "Turska (europski dio)"],
    ["by-vitebsk-ew6", "by-belgie-amateur", "Vitepska oblast"],
    ["tj-kulob-ey5", "tj-tarl-call-areas", "Područje Kuloba"],
    ["sl-western-9l1", "itu-operational-bulletin-1350", "Zapadno područje Sijera Leonea"],
  ]) {
    const row = rows.get(id);
    assert.equal(row?.sourceId, source, id);
    assert.equal(row.place, area, id);
    assert.ok(row.assignmentArea && row.trainable, id);
    assert.equal(catalog.territories.find(({ id }) => id === row.territoryId).iso, row.iso);
  }

  for (const id of ["tr-district-2-ta2-", "by-ew-", "md-er-", "tj-kulob-ey5-"]) {
    assert.ok(rows.get(id)?.operatingIndicator, id);
    assert.equal(rows.get(id).trainable, false, id);
  }
  assert.equal(rows.get("tr-europe-tc1").trainable, false);
  assert.equal(rows.get("tr-ta").place, "Turska");
  assert.equal(rows.get("ru-rr").place, "Rusija");
  assert.match(rows.get("md-er7").notes, /posebne namjene/);
  assert.match(rows.get("eh-s0").notes, /nije međunarodno dodijeljena/);
});

test("Russian digit families keep the geographic scope supported by the assignment order", () => {
  const families = catalog.rows.filter(({ id, trainable }) => trainable && /^ru-asia-[a-z]+[089]$/.test(id));
  assert.equal(families.length, 78);
  for (const row of families) {
    const digit = row.prefix.at(-1);
    assert.equal(row.sourceId, "ru-amateur-order-74", row.id);
    assert.equal(row.territoryId, digit === "0" ? "ru-asia" : "RU", row.id);
    assert.ok(!row.aliases?.includes("European Russia"), row.id);
    assert.ok(row.trainable);
    assert.equal(row.status, "amateur", row.id);
    assert.match(row.notes, digit === "0" ? /0Q za Jakutiju/ : /prvo slovo.*8X i 9X/, row.id);
  }
  for (const id of ["ru-r", "ru-u", "ru-ra", "ru-ua", "ru-rr", "ru-rb"]) {
    const row = catalog.rows.find((candidate) => candidate.id === id);
    assert.ok(!row.aliases?.includes("European Russia"), row.id);
  }
  const antarctica = catalog.rows.find(({ id }) => id === "aq-ri1an");
  assert.equal(antarctica.sourceId, "ru-amateur-order-74");
  assert.match(antarctica.notes, /RI1ANA–RI1ANZ za antarktičke ekspedicije/);
});

test("CTY import drops exact calls and strips zone data, retaining geographic overrides", () => {
  const cty = parseCountryFiles(`
Mainland:     1: 2: EU: 0: 0: 0: ZZ:
  ZZ,ZZ1(3),ZZ2B{AF},ZZ3,=ZZ3XX/P;
Area:         1: 2: EU: 0: 0: 0: ZZ2:
  ZZ2[4],ZZ2Z(5),=ZZ9YY;
Exact only:   1: 2: EU: 0: 0: 0: *ZZ/A:
  =ZZ4XX,=ZZ4YY;
`);
  const normalized = normalizeFamilies(cty);
  assert.deepEqual(normalized.map(({ key, patterns }) => [key, patterns.map(({ prefix }) => prefix)]), [
    ["ZZ", ["ZZ", "ZZ2B", "ZZ3"]],
    ["ZZ2", ["ZZ2"]],
    ["*ZZ/A", []],
  ]);
});

test("Indian Ocean and Pacific records distinguish current local forms from experimental and former assignments", () => {
  const rows = new Map(catalog.rows.map((entry) => [entry.id, entry]));
  for (const [id, sourceId] of [
    ["mu-agalega-3b6", "mu-icta-amateur"],
    ["mu-st-brandon-3b7", "mu-icta-amateur"],
    ["tz-mainland-5h3", "itu-operational-bulletin-1350"],
    ["tz-zanzibar-5h1", "itu-operational-bulletin-1350"],
    ["ke-5z1", "ke-ca-amateur"],
    ["hm-vk9", "au-acma-amateur"],
    ["aq-zl5", "nz-rsm"],
    ["tk-zk3", "nz-rsm"],
  ]) {
    assert.equal(rows.get(id)?.sourceId, sourceId, id);
    assert.equal(rows.get(id).trainable, true, id);
  }
  assert.equal(rows.has("mu-agalega-3b7"), false);
  for (const id of ["ke-5z5", "nu-zk2", "au-lord-howe-vk9fl", "hm-vk0h"]) {
    assert.equal(rows.get(id)?.trainable, false, id);
  }
  assert.equal(catalog.rows.filter(({ prefix, trainable }) => prefix === "VK9" && trainable).length, 8);
});

test("Australian records distinguish assignment areas from physical use and historic suffixes", () => {
  const rows = new Map(catalog.rows.map((entry) => [entry.id, entry]));
  const stateRows = ["au-act-vk1", "au-nsw-vk2", "au-vic-vk3", "au-qld-vk4",
    "au-sa-vk5", "au-wa-vk6", "au-tas-vk7", "au-nt-vk8"];
  for (const id of stateRows) {
    assert.equal(rows.get(id)?.assignmentArea, true, id);
    assert.equal(rows.get(id)?.sourceId, "au-acma-amateur", id);
    assert.equal(rows.get(id)?.trainable, true, id);
  }
  for (const id of ["cc-vk9c", "cx-vz9x", "au-mellish-vk9m", "au-willis-vi9w", "aq-vk0", "aq-vi0"]) {
    assert.equal(rows.get(id)?.trainable, false, id);
  }
  for (const prefix of ["vk0", "ax0"]) {
    assert.equal(rows.get("aq-australian-antarctic-territory-" + prefix)?.trainable, true, prefix);
  }
});

test("South Asian and Gulf licence families preserve reserved, experimental and satellite distinctions", () => {
  const rows = new Map(catalog.rows.map((entry) => [entry.id, entry]));
  for (const id of ["bt-a50", "bt-a52", "lk-4s6", "in-vu2", "pk-ap9", "ae-a65", "qa-a71"]) {
    assert.equal(rows.get(id)?.trainable, true, id);
  }
  for (const id of ["ae-a64", "ae-a68", "ae-a69", "lk-4p3"]) {
    assert.equal(rows.get(id)?.trainable, false, id);
  }
  assert.equal(rows.get("ae-a65")?.sourceId, "ae-tdra-amateur");
  assert.match(rows.get("qa-a71")?.notes, /Dohu.*A71\//);
});

test("reported amateur ranges and national overrides retain current use context", () => {
  const rows = new Map(catalog.rows.map((entry) => [entry.id, entry]));
  const reported = ["bg-lz9", "dk-5p0", "fo-oy9", "gl-ox1", "hu-hg9", "dz-7x5", "gh-9g1",
    "bh-a90", "ir-ep9", "jo-jy1", "il-4z9", "kr-hl0", "om-a48", "bo-cp9", "sv-ys4", "gt-tg4", "py-zp0"];
  for (const id of reported) {
    assert.equal(rows.get(id)?.sourceId, "itu-operational-bulletin-1350", id);
    assert.equal(rows.get(id)?.trainable, true, id);
  }
  for (const id of ["cz-ok9", "dz-7x6", "gh-9g2", "sn-6v3", "tn-ts8", "om-a49", "sv-ys8", "cr-cocos-te9"]) {
    assert.equal(rows.get(id)?.trainable, false, id);
  }
  for (const [id, source] of [
    ["cr-ti2", "cr-micitt-amateur"], ["cr-cocos-ti9", "cr-micitt-amateur"], ["bz-v32", "bz-puc-amateur"],
    ["hn-hq9", "hn-conatel-amateur"], ["uy-cw", "uy-ursec-amateur"], ["uy-cx9", "uy-ursec-amateur"],
    ["sk-om9", "sk-ru-amateur"],
  ]) {
    assert.equal(rows.get(id)?.sourceId, source, id);
    assert.equal(rows.get(id)?.trainable, true, id);
  }
  assert.match(rows.get("uy-cw").notes, /posebne amaterske/);
  assert.match(rows.get("cr-ti2").notes, /San José/);
});

test("South and Central American rules keep island aliases and shared zones distinct", () => {
  const rows = new Map(catalog.rows.map((row) => [row.id, row]));
  for (const [id, source] of [
    ["ar-lu9", "itu-operational-bulletin-1350"], ["pa-hp1", "pa-mingob-amateur"],
    ["pe-oa4", "pe-mtc-amateur"], ["ec-galapagos-hd8", "ec-arcotel-amateur"],
    ["aq-ecuador-maldonado-hc9", "ec-arcotel-amateur"], ["co-hk0", "co-mintic-amateur"],
    ["co-5j9", "co-mintic-amateur"], ["cl-easter-ce0y", "cl-subtel-amateur"],
    ["cl-islands-x-ce0x", "cl-subtel-amateur"], ["cl-juan-fernandez-ce0z", "cl-subtel-amateur"],
  ]) {
    assert.equal(rows.get(id)?.trainable, true, id);
    assert.equal(rows.get(id)?.sourceId, source, id);
  }
  for (const id of ["pe-ob", "pe-oc", "co-san-andres-hk0", "co-malpelo-hk0m",
    "cl-easter-ce0", "cl-san-felix-ce0x", "cl-juan-fernandez-ce0i"]) {
    assert.equal(rows.get(id)?.trainable, false, id);
  }
  assert.ok(rows.get("co-hk0").aliases.includes("Malpelo"));
  assert.match(rows.get("cl-ce9").notes, /Cabo de Hornos/);
});

test("Southeast Asian national ranges keep experimental formats outside amateur drills", () => {
  const rows = new Map(catalog.rows.map((entry) => [entry.id, entry]));
  for (const [area, prefixes, digits] of [
    ["vn", ["xv", "3w"], [2, 3, 4, 5, 6, 7, 8, 9]],
    ["th", ["hs", "e2"], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]],
  ]) {
    for (const prefix of prefixes) {
      for (const digit of digits) {
        const id = area + "-" + prefix + digit;
        assert.equal(rows.get(id)?.sourceId, area + "-itu-ob1350", id);
        assert.equal(rows.get(id)?.trainable, true, id);
      }
    }
  }
  for (const id of ["th-e22a", "sg-9v2", "sg-s6"]) assert.equal(rows.get(id)?.trainable, false, id);
  for (const id of ["sg-9v0", "sg-9v1"]) assert.equal(rows.get(id)?.trainable, true, id);
  assert.match(rows.get("th-e22")?.notes, /E22AAA.*eksperimentalnim/);
});

test("territorial policies retain shared VP0 context and exact Cayman operating areas", () => {
  const rows = new Map(catalog.rows.map((entry) => [entry.id, entry]));
  for (const id of ["gs-vp0", "gs-vp0g", "gs-vp0s", "fk-vp8", "sh-st-helena-zd7", "ky-zf2", "ky-grand-cayman-zf1", "ky-little-cayman-zf8", "ky-cayman-brac-zf9"]) {
    assert.equal(rows.get(id)?.trainable, true, id);
  }
  for (const id of ["aq-british-antarctic-territory-vp0", "gs-south-georgia-vp0g", "gs-south-sandwich-vp0s", "pn-ducie-vp6-d"]) {
    assert.equal(rows.get(id)?.trainable, false, id);
  }
  assert.equal(rows.get("ky-grand-cayman-zf1")?.iso, "KY");
  assert.equal(rows.get("ky-grand-cayman-zf1")?.sourceId, "ky-ofreg-amateur");
  assert.match(rows.get("pn-vp6")?.notes, /Henderson, Ducie i Oeno/);
  assert.equal(rows.get("io-vq9")?.sourceId, "itu-operational-bulletin-1350");
});

test("ISED geographic designations keep Canadian regions distinct from special events and maritime use", () => {
  const byPrefix = new Map(catalog.rows.filter(({ iso }) => iso === "CA").map((row) => [row.prefix, row]));
  const ordinary = [
    ["ca-ns", "VE1", "VA1"], ["ca-qc", "VE2", "VA2"], ["ca-on", "VE3", "VA3"],
    ["ca-mb", "VE4", "VA4"], ["ca-sk", "VE5", "VA5"], ["ca-ab", "VE6", "VA6"],
    ["ca-bc", "VE7", "VA7"], ["ca-nt", "VE8"], ["ca-nb", "VE9"],
    ["ca-newfoundland", "VO1"], ["ca-labrador", "VO2"], ["ca-yt", "VY1"],
    ["ca-pe", "VY2"], ["ca-nu", "VY0"],
  ];
  for (const [area, ...prefixes] of ordinary) {
    for (const prefix of prefixes) {
      const row = byPrefix.get(prefix);
      assert.equal(row.territoryId, area, prefix);
      assert.equal(row.sourceId, "ised-rbr-4", prefix);
      assert.ok(row.trainable, prefix);
    }
  }
  const ordinaryAreas = new Set(ordinary.map(([area]) => area));
  const events = [...byPrefix.values()].filter(({ sourceId, territoryId }) =>
    sourceId === "ised-ric-9" && ordinaryAreas.has(territoryId));
  assert.equal(events.length, 105);
  assert.ok(events.every(({ trainable, status }) => trainable && status === "contextual"));
  for (const prefix of ["CF", "CG", "CJ", "CK", "VB", "VC", "VG", "VX", "XL", "XM"]) {
    const row = byPrefix.get(prefix);
    assert.equal(row.sourceId, "ised-ric-9", prefix);
    assert.equal(row.territoryId, "CA", prefix);
    assert.ok(row.trainable && row.status === "contextual", prefix);
  }
  for (const [prefix, area] of [["CY0", "ca-sable"], ["CY9", "ca-st-paul"]]) {
    const row = byPrefix.get(prefix);
    assert.equal(row.sourceId, "ised-ric-9", prefix);
    assert.equal(row.territoryId, area, prefix);
    assert.ok(row.trainable && row.status === "contextual", prefix);
  }
  assert.equal(byPrefix.get("CG3").territoryId, "ca-on");
  assert.equal(byPrefix.get("VF0").territoryId, "ca-nu");
  assert.equal(byPrefix.get("VE0").status, "contextual");
  assert.match(byPrefix.get("VE0").notes, /plovilima/);
  assert.equal(byPrefix.get("VY9").trainable, false);
});

test("Kure remains a separate DXCC entry in the Hawaiian Islands", () => {
  const kure = catalog.rows.filter(({ territoryId }) => territoryId === "us-kure");
  const locationIndicator = kure.find(({ operatingIndicator }) => operatingIndicator);
  assert.equal(locationIndicator.prefix, "KH7");
  assert.deepEqual(kure.filter(({ operatingIndicator }) => !operatingIndicator)
    .map(({ prefix }) => prefix).sort(), ["AH7K", "KH7K", "NH7K", "WH7K"]);
  assert.ok(kure.every(({ iso }) => iso === "US"));
  assert.equal(kure.find(({ prefix }) => prefix === "KH7K").sourceId, "arrl-kure");
  assert.ok(!catalog.territories.some(({ id }) => id === "um-kure"));
});

test("Anatel distinguishes Brazilian island and Antarctic forms, including foreign assignments", () => {
  const sources = new Map(catalog.sources.map((source) => [source.id, source]));
  const source = sources.get("anatel-3448");
  assert.equal(source.version, "2026-03-11");

  const oceanicAreas = [
    ["A", "aq-brazil", "AQ"],
    ["F", "br-noronha", "BR"],
    ["M", "br-martim-vaz", "BR"],
    ["R", "br-rocas", "BR"],
    ["S", "br-peter-paul", "BR"],
    ["T", "br-trindade", "BR"],
  ];
  const special = ["PP", "PQ", "PR", "PS", "PT", "PV", "PW", "PX", "ZV", "ZW", "ZX", "ZY", "ZZ"];
  for (const [area, territoryId, iso] of oceanicAreas) {
    const records = catalog.rows.filter((row) => row.territoryId === territoryId && row.trainable);
    const prefixes = [
      `PY0${area}`, `PU0${area}`, `PY0Z${area}`, `PU0Z${area}`,
      ...special.map((prefix) => `${prefix}0${area}`),
      ...special.filter((prefix) => prefix.startsWith("Z")).map((prefix) => `${prefix}0${area}W`),
    ];
    assert.deepEqual(records.map(({ prefix }) => prefix).sort(), prefixes.sort(), territoryId);
    assert.ok(records.every((row) => row.iso === iso && row.sourceId === source.id && row.status === "contextual"));
    assert.match(records.find(({ prefix }) => prefix === `PY0Z${area}`).notes, /stranih radioamatera/);
  }
  assert.equal(catalog.territories.find(({ id }) => id === "aq-brazil").place, "Brazilske postaje na Antarktici");
  assert.equal(catalog.territories.find(({ id }) => id === "br-trindade").place, "Otok Trindade");

  const byId = new Map(catalog.rows.map((row) => [row.id, row]));
  for (const id of ["br-rocas-pp0zr", "br-trindade-pp0zt", "br-peter-paul-zz0zs", "br-py0z", "br-zy0z"]) {
    const row = byId.get(id);
    assert.equal(row.status, "unverified", id);
    assert.equal(row.trainable, false, id);
    assert.equal(row.sourceId, "country-files", id);
    assert.match(row.notes, /CTY.*Anatel/, id);
  }
  assert.ok(!byId.has("br-noronha-py0r"));
});

test("KG4 geography depends on the suffix and U.S. regional forms describe assignment", () => {
  const kg4 = catalog.rows.filter(({ prefix }) => prefix === "KG4");
  assert.deepEqual(kg4.map(({ territoryId }) => territoryId).sort(), ["US", "cu-guantanamo"]);
  assert.ok(kg4.every((row) => row.trainable && row.status === "contextual"));
  const navalBase = kg4.find(({ territoryId }) => territoryId === "cu-guantanamo");
  assert.equal(navalBase.sourceId, "fcc-guantanamo");
  assert.match(navalBase.notes, /KG4AA – KG4ZZ.*točno dva slova/);
  assert.match(kg4.find(({ territoryId }) => territoryId === "US").notes, /jednim ili trima slovima/);

  const countryRows = new Map(catalog.rows.filter(({ territoryId }) => territoryId === "US")
    .map((row) => [row.prefix, row]));
  for (const family of ["K", "N", "W"]) {
    for (let digit = 0; digit <= 9; digit += 1) {
      const record = countryRows.get(family + digit);
      assert.equal(record.sourceId, "fcc-regional-assignment");
      assert.ok(record.trainable);
      assert.match(record.notes, /poštanske adrese.*stvarno mjesto rada/);
    }
  }
  for (const id of ["us-alaska-kl", "us-hawaii-kh6", "gu-kh2", "vi-kp2", "pr-kp4"]) {
    const row = catalog.rows.find((record) => record.id === id);
    assert.ok(row.trainable);
    assert.match(row.notes, /FCC-ovoj dodjeli.*stvarno mjesto rada/);
  }
});

test("Luxembourg recognises current assignment forms and keeps visitor and older reported forms searchable", () => {
  const records = catalog.rows.filter(({ iso }) => iso === "LU");
  const byPrefix = new Map(records.map((row) => [row.prefix, row]));
  assert.deepEqual(records.filter((row) => row.trainable).map((row) => row.prefix).sort(),
    ["LX", "LX0", "LX1", "LX2", "LX3", "LX4", "LX5", "LX6", "LX7", "LX9"]);
  assert.equal(byPrefix.get("LX8").sourceId, "itu-operational-bulletin-1350");
  assert.equal(byPrefix.get("LX8").trainable, false);
  for (const [prefix, certificate] of [["LX/", "HAREC"], ["LX6/", "NOVICE"]]) {
    const row = byPrefix.get(prefix);
    assert.equal(row.sourceId, "lu-ilr-f26-2");
    assert.equal(row.operatingIndicator, true);
    assert.equal(row.trainable, false);
    assert.ok(row.notes.includes(certificate));
  }
});

test("Norwegian class formats and polar operating indicators preserve the scope of the 2026 rule", () => {
  const rows = new Map(catalog.rows.map((row) => [row.id, row]));
  assert.equal(rows.get("no-lc").status, "amateur");
  assert.match(rows.get("no-lc").notes, /tri završna slova.*jednim slovom/);
  for (const digit of "0123456789") {
    assert.equal(rows.get(`no-la${digit}`).sourceId, "no-nkom-licence-guide");
    assert.equal(rows.get(`no-lc${digit}`).sourceId, "no-nkom-licence-guide");
  }
  for (const letter of "defghijklmn") {
    assert.equal(rows.get(`no-l${letter}`).sourceId, "nkom");
    assert.match(rows.get(`no-l${letter}`).notes, /ne određuje namjenu/);
  }
  for (const prefix of ["JW", "JX", "3Y"]) {
    const records = catalog.rows.filter((row) => row.prefix === prefix + "/");
    assert.deepEqual(records.map((row) => row.territoryId).sort(), {
      JW: ["sj-bear", "sj-svalbard"], JX: ["sj-jan-mayen"], "3Y": ["AQ", "BV", "aq-peter-i"],
    }[prefix]);
    assert.ok(records.every((row) => row.operatingIndicator && !row.trainable && row.sourceId === "nkom"));
  }
});

test("Greek and Italian regional series distinguish documented operations from regular assignment", () => {
  const rows = new Map(catalog.rows.map((row) => [row.id, row]));
  for (const [id, source] of [
    ["gr-crete-sw9", "gr-iota-crete"],
    ["gr-dodecanese-sw5", "gr-arrl-rhodes-2013"],
    ["gr-dodecanese-sx5", "gr-sral-rhodes-2024"],
    ["it-sardinia-iw0u", "it-ari-regional"],
    ["it-sicily-iq9", "it-ari-waip"],
  ]) {
    const row = rows.get(id);
    assert.ok(row.trainable && row.documentedUse && !row.assignmentArea, id);
    assert.equal(row.sourceId, source, id);
  }
  for (const prefix of ["ib9", "ii9", "io9", "ip9", "ir9"]) {
    assert.ok(rows.get("it-sicily-" + prefix).assignmentArea, prefix);
  }
  for (const prefix of ["ij9", "iu9", "iy9"]) {
    const row = rows.get("it-sicily-" + prefix);
    assert.ok(!row.trainable && row.status === "unverified", prefix);
  }
  for (const prefix of ["j4", "sw", "sx", "sz"]) {
    const row = rows.get("gr-" + prefix);
    assert.equal(row.status, "contextual", prefix);
    assert.equal(row.sourceId, "gr-amateur-special", prefix);
  }
});
