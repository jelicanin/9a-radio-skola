import React, { useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { Divider } from "@astryxdesign/core/Divider";
import { Grid } from "@astryxdesign/core/Grid";
import { Heading } from "@astryxdesign/core/Heading";
import { HStack } from "@astryxdesign/core/HStack";
import { Link } from "@astryxdesign/core/Link";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { Tab, TabList } from "@astryxdesign/core/TabList";
import { Table, TableBody, TableCell, TableHeader, TableHeaderCell, TableRow } from "@astryxdesign/core/Table";
import { Text } from "@astryxdesign/core/Text";
import { ToggleButton, ToggleButtonGroup } from "@astryxdesign/core/ToggleButton";
import { VStack } from "@astryxdesign/core/VStack";
import { useMediaQuery } from "@astryxdesign/core/hooks";
import { DetailsDisclosure } from "./DetailsDisclosure.jsx";
import { MufDiagram, PropagationDiagram } from "./PropagationDiagram.jsx";
import { formatBandRange } from "./bands-reference.mjs";
import { criticalFrequencyMHz, mufExample, propagationBands, propagationSources } from "./band-propagation.mjs";
import { PRACTICE_PAGE_FILES, PRACTICE_PAGE_METADATA } from "./navigation.mjs";

const { title } = PRACTICE_PAGE_METADATA.propagation;
const bandsHref = `./${PRACTICE_PAGE_FILES.bands}`;

const demo = new URLSearchParams(location.search).get("pokus") === "muf";
const examples = {
  "160 m": ["Danju D-sloj jako prigušuje signal. Veze pri tlu još su moguće.", "Noću se signal manje prigušuje pa može stići mnogo dalje."],
  "80 m": ["Danju su česte veze unutar regije.", "Manje prigušenje noću često omogućuje daleke veze."],
  "40 m": ["Danju često čujemo postaje u široj regiji.", "Noću možemo čuti i vrlo udaljene postaje."],
  "20 m": ["Danju su često moguće veze između kontinenata.", "Nakon zalaska Sunca pojas ponekad ostaje otvoren. To ovisi o ionizaciji."],
  "15 m": ["Za daleke veze na ovom pojasu osobito je važna dovoljna ionizacija.", "Noću se signal na 15 m rjeđe vraća prema tlu. Ovdje prolazi kroz sloj F."],
  "10 m": ["Pri jačoj Sunčevoj aktivnosti moguća je veza između kontinenata.", "Nakon zalaska Sunca signal na 10 m često prođe kroz sloj F."],
};
const conditions = {
  skywave: [
    { label: "Dan", scene: "day", caption: "Signal slabi pri oba prolaska kroz D-sloj." },
    { label: "Noć", scene: "night", caption: "Noću D-sloj gotovo nestaje, a E-sloj slabi. F1 se obično više ne razaznaje zasebno, a područje F ostaje." },
  ],
  sporadic: [
    { label: "Uobičajeno", scene: "direct", caption: "Dvije bliske postaje mogu se čuti izravno." },
    { label: "Sporadični E", scene: "sporadic", caption: "Lokalno područje pojačane ionizacije u E-sloju može saviti signal prema udaljenoj postaji." },
  ],
  local: [
    { label: "Bez repetitora", scene: "blocked", caption: "Brdo zaklanja izravnu putanju između postaja." },
    { label: "S repetitorom", scene: "repeater", caption: "Repetitor na brdu prima signal na jednoj frekvenciji i šalje ga dalje na drugoj." },
  ],
};

function familyOf({ scene }) {
  if (scene === "sporadic") return "sporadic";
  if (scene === "direct" || scene === "repeater") return "local";
  return "skywave";
}

function BandInfographic({ onTryBand, onBands }) {
  return (
    <VStack gap={3}>
      <Text as="p" color="secondary">Odaberi jedan od devet pojaseva i pogledaj kako signal može putovati. Crteži nisu u mjerilu.</Text>
      <Table aria-label="Pregled pojaseva" className="propagation-table" density="compact" textOverflow="wrap" hasHover>
        <colgroup><col /><col /><col /><col /></colgroup>
        <TableHeader><TableRow>
          <TableHeaderCell scope="col">Pojas</TableHeaderCell>
          <TableHeaderCell scope="col">Raspon <br />(MHz)</TableHeaderCell>
          <TableHeaderCell scope="col">Valna duljina</TableHeaderCell>
          <TableHeaderCell scope="col">Kada i za što</TableHeaderCell>
        </TableRow></TableHeader>
        <TableBody>{propagationBands.map((band) => (
          <TableRow key={band.label} className="propagation-band-row" onClick={() => onTryBand(band)}>
            <TableHeaderCell scope="row">
              <Button variant="ghost" size="sm" className="propagation-band-action" label={`Isprobaj pojas ${band.label}`}
                aria-controls="propagation-experiment" onClick={(event) => { event.stopPropagation(); onTryBand(band); }}>
                {band.label}
              </Button>
            </TableHeaderCell>
            <TableCell>{band.frequency.replace(/ MHz$/, "")}</TableCell>
            <TableCell>{band.wavelength}</TableCell>
            <TableCell>
              <HStack className="propagation-table-example" gap={2} vAlign="center">
                <PropagationDiagram compact scene={band.scene} />
                <Text className="propagation-use">{band.use}</Text>
              </HStack>
            </TableCell>
          </TableRow>
        ))}</TableBody>
      </Table>
      <Link href={bandsHref} isStandalone onClick={onBands}>Uvjeti rada u Hrvatskoj</Link>
      <SourceLinks sources={[propagationSources.regulation, propagationSources.hakom]} />
      <Text as="p" color="secondary">Primjeri širenja signala ovise o uvjetima i dobu dana.</Text>
      <SourceLinks sources={[propagationSources.hf, propagationSources.vhf, propagationSources.local]} />
    </VStack>
  );
}

function SourceLinks({ sources }) {
  return (
    <HStack gap={3} wrap="wrap">
      {sources.map(({ title, url }) => (
        <Link key={url} href={url} isStandalone isExternalLink newTabLabel="(otvara se u novoj kartici)">
          {title}
        </Link>
      ))}
    </HStack>
  );
}

function BandConditions({ band, onBands }) {
  return (
    <VStack gap={3}>
      <HStack as="dl" gap={6} wrap="wrap" style={{ margin: 0 }}>
        <VStack gap={0.5}>
          <Text as="dt" type="supporting" color="secondary">Raspon frekvencija</Text>
          <Text as="dd" weight="semibold">{band.frequency}</Text>
        </VStack>
        <VStack gap={0.5}>
          <Text as="dt" type="supporting" color="secondary">Dopušteni razredi</Text>
          <Text as="dd" weight="semibold">{band.partialP ? "A i djelomično P" : band.licence}</Text>
        </VStack>
      </HStack>
      <VStack gap={2}>
        {band.partialP && <Text as="p">Razred P: {band.classPRanges.map(([start, end]) => formatBandRange(start, end)).join(" i ")}</Text>}
        <Text as="p" color="secondary">Pri {band.sampleMHz} MHz valna je duljina približno {band.sampleMetres} m.</Text>
      </VStack>
      <Link href={bandsHref} isStandalone onClick={onBands}>Uvjeti rada u Hrvatskoj</Link>
    </VStack>
  );
}

const limitFormat = new Intl.NumberFormat("hr-HR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

function MufExperiment({ band, angle, onAngleChange }) {
  const { limitMHz, returns } = mufExample(band.sampleHz, Number(angle));
  const [details, setDetails] = useState(false);
  const limit = limitFormat.format(limitMHz);
  const critical = limitFormat.format(criticalFrequencyMHz);
  return (
    <VStack gap={4}>
      <VStack gap={2}>
        <Heading level={2}>Hoće li se signal vratiti?</Heading>
        <Text as="p">Frekvencija je {band.sampleMHz} MHz. Promijeni kut pod kojim ulazi u sloj F2.</Text>
        <Text as="p" color="secondary">Kut mjerimo od isprekidane crte, okomite na sloj.</Text>
      </VStack>
      <SegmentedControl label="Kut upada" value={angle} onChange={onAngleChange} layout="fill" size="lg">
        <SegmentedControlItem value="45" label="45°" /><SegmentedControlItem value="60" label="60°" />
      </SegmentedControl>
      <VStack gap={2}>
        <MufDiagram angle={Number(angle)} returns={returns} />
        <VStack gap={1} role="status" aria-atomic="true">
          <Text weight="bold">{returns ? "Signal se može vratiti prema tlu." : "Signal prolazi kroz sloj F2."}</Text>
          <Text as="p">Frekvencija signala ({band.sampleMHz} MHz) je {returns ? "ispod" : "iznad"} granice od {limit} MHz.</Text>
        </VStack>
      </VStack>
      <Text as="p" color="secondary">MUF je najviša uporabiva frekvencija za zadanu putanju. U ovom pokusu veći kut znači položeniju putanju i višu granicu.</Text>
      <Text as="p" type="supporting" color="secondary">Za oba kuta uzimamo istu kritičnu frekvenciju od {critical} MHz. Ovo je pojednostavnjen primjer. Stvarni uvjeti se mijenjaju.</Text>
      <DetailsDisclosure label="Kako računamo MUF?" isOpen={details} onOpenChange={setDetails}>
        <Text as="p">Pri okomitom upadu kut je 0°. Najvišu frekvenciju koja se tada vraća zovemo kritičnom.</Text>
        <Text as="p">U približnom računu sloj smatramo ravnim. Kritičnu frekvenciju podijelimo kosinusom kuta upada.</Text>
        <Text weight="semibold">{critical} MHz ÷ cos({angle}°) ≈ {limit} MHz</Text>
        <Text as="p">Povratak vala ne jamči vezu. Važni su i gubici signala te šum pri prijemu.</Text>
        <SourceLinks sources={[propagationSources.muf, propagationSources.secant]} />
      </DetailsDisclosure>
    </VStack>
  );
}

function BandExperiment({ band, onBandChange, alternate, onAlternateChange, onBands }) {
  const [angle, setAngle] = useState("45");
  const [mufOpen, setMufOpen] = useState(demo);
  const wide = useMediaQuery("(min-width: 55rem)");
  const family = familyOf(band);
  const options = conditions[family];
  const { scene, caption } = options[Number(alternate)];
  const experiment = band.hasMuf && mufOpen;
  const escapes = scene === "night" && ["10 m", "15 m"].includes(band.label);
  const absorbed = scene === "day" && band.label === "160 m";
  const statement = examples[band.label]?.[Number(alternate)] ?? caption;

  return (
    <VStack gap={4}>
      <VStack gap={2}>
        <Text as="p" weight="semibold">Pojas</Text>
        <ToggleButtonGroup label="Pojas" type="single" value={band.label}
          onChange={(label) => { if (label && !propagationBands.find(b => b.label === label).hasMuf) setMufOpen(false); if (label) onBandChange(propagationBands.find((entry) => entry.label === label)); }} style={{ width: "100%" }}>
          <Grid columns={wide ? 9 : 3} gap={1} width="100%">
            {propagationBands.map(({ label }) => <ToggleButton key={label} value={label} label={label} size="lg" />)}
          </Grid>
        </ToggleButtonGroup>
      </VStack>
      <SegmentedControl label="Uvjeti širenja signala" value={experiment ? "muf" : alternate ? "alternate" : "base"}
        onChange={(value) => {setMufOpen(value === "muf"); if (value !== "muf") onAlternateChange(value === "alternate");}} layout="fill" size="lg">
        <SegmentedControlItem value="base" label={options[0].label} />
        <SegmentedControlItem value="alternate" label={options[1].label} />
        {band.hasMuf && <SegmentedControlItem value="muf" label="MUF" />}
      </SegmentedControl>
      <VStack gap={5} className="propagation-reading">
        {experiment ? <MufExperiment {...{ band, angle }} onAngleChange={setAngle} /> : (
          <VStack as="figure" gap={3} style={{ margin: 0 }}>
            <PropagationDiagram scene={absorbed ? "absorbed" : escapes ? "escape" : scene} title={`${band.label} · ${statement}`} />
            <Text as="figcaption" aria-live="polite">{statement}</Text>
            {family === "skywave" && !absorbed && <Text as="p" color="secondary">{caption}</Text>}
            <Text as="p" color="secondary" type="supporting">Prikazana je jedna moguća putanja. Crtež nije u mjerilu.</Text>
          </VStack>
        )}
        <BandConditions band={band} onBands={onBands} />
        <VStack as="section" aria-labelledby="propagation-source-heading" gap={3}>
          <Divider />
          <Text as="h2" id="propagation-source-heading" weight="semibold">Izvori</Text>
          <SourceLinks sources={family === "local"
            ? [propagationSources.local, propagationSources.vhf]
            : [propagationSources.hrs, propagationSources.ionosphere, family === "sporadic" ? propagationSources.vhf : propagationSources.hf]} />
        </VStack>
      </VStack>
    </VStack>
  );
}

export function BandPropagation({ headingRef, onResume, resumeLabel, runningExamNote, onPractice }) {
  const onBands = (event) => onPractice(event, "bands");
  const [tab, setTab] = useState(demo ? "experiment" : "infographic");
  const [selection, setSelection] = useState({ band: demo ? propagationBands[3] : propagationBands[1], alternate: !demo });

  function chooseBand(band) {
    setSelection((previous) => ({
      band,
      alternate: familyOf(previous.band) === familyOf(band) && previous.alternate,
    }));
  }

  function tryBand(band) {
    chooseBand(band);
    setTab("experiment");
    requestAnimationFrame(() => document.getElementById("propagation-experiment-tab")?.focus());
  }

  return (
    <VStack gap={5}>
      <VStack gap={2}>
        <Heading ref={headingRef} tabIndex={-1} level={1}>{title}</Heading>
        {onResume && <Link href="./?prikaz=sesija" isStandalone onClick={onResume}>{resumeLabel}</Link>}
        {runningExamNote && <Text as="p" color="secondary">{runningExamNote}</Text>}
      </VStack>
      <TabList role="tablist" aria-label={title} value={tab} onChange={setTab} layout="fill" size="lg" hasDivider>
        <Tab id="propagation-infographic-tab" value="infographic" label="Pregled pojaseva" panelId="propagation-infographic" />
        <Tab id="propagation-experiment-tab" value="experiment" label="Isprobaj" panelId="propagation-experiment" />
      </TabList>
      <section role="tabpanel" id="propagation-infographic" aria-labelledby="propagation-infographic-tab" tabIndex={0} hidden={tab !== "infographic"}>
        <BandInfographic onTryBand={tryBand} onBands={onBands} />
      </section>
      <section role="tabpanel" id="propagation-experiment" aria-labelledby="propagation-experiment-tab" tabIndex={0} hidden={tab !== "experiment"}>
        <BandExperiment {...selection} onBandChange={chooseBand} onBands={onBands}
          onAlternateChange={(alternate) => setSelection((previous) => ({ ...previous, alternate }))} />
      </section>
    </VStack>
  );
}
