import React, { lazy, Suspense, useEffect, useLayoutEffect, useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { Heading } from "@astryxdesign/core/Heading";
import { HStack } from "@astryxdesign/core/HStack";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Link } from "@astryxdesign/core/Link";
import { List, ListItem } from "@astryxdesign/core/List";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { Tab, TabList } from "@astryxdesign/core/TabList";
import { Table, TableBody, TableCell, TableHeader, TableHeaderCell, TableRow } from "@astryxdesign/core/Table";
import { Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import { VisuallyHidden } from "@astryxdesign/core/VisuallyHidden";
import { VStack } from "@astryxdesign/core/VStack";
import { useMediaQuery } from "@astryxdesign/core/hooks";
import { DetailsDisclosure } from "./DetailsDisclosure.jsx";
import { MoreDetailsIcon } from "./MoreDetailsIcon.jsx";
import { PRACTICE_PAGE_FILES, PRACTICE_PAGE_METADATA } from "./navigation.mjs";
import {
  bandOperatingConditions, bandServiceGuide, bandUsageExamples, bandsReference,
  bandsReferenceDescription, bandsReferenceTitle, formatBandFrequency, formatBandRange,
  recommendedBandUsage, searchBandRanges, spectrumReferences,
} from "./bands-reference.mjs";

const BandPractice = lazy(() => import("./BandPractice.jsx").then(({ BandPractice }) => ({ default: BandPractice })));
const { source, notes } = bandsReference;
const noteAnchor = (id) => `napomena-${id.replace("*", "-zvjezdica")}`;
const formatRanges = (ranges) => ranges.map(({ startHz, endHz }) => formatBandRange(startHz, endHz)).join(", ");
const pageSize = 12;
const sourceLinkLabel = "(otvara se u novoj kartici)";
const rowHeadingId = (id) => `pojas-${id}`;

function SourceLink({ href, children }) {
  return <Link href={href} isStandalone isExternalLink newTabLabel={sourceLinkLabel}>{children}</Link>;
}

function NoteDetails({ note }) {
  return (
    <VStack gap={1}>
      <Text as="p">{note.summary}</Text>
      {note.satelliteDirections?.map(({ startHz, endHz, direction }) => (
        <Text as="p" key={startHz}>{formatBandRange(startHz, endHz)} · {direction === "earth-to-space" ? "Zemlja → svemir" : "svemir → Zemlja"}</Text>
      ))}
      {note.interferenceAcceptance && (
        <>
          <Text as="p">Industrijska, znanstvena i medicinska oprema (ISM) i daljinsko upravljanje · {formatRanges(note.interferenceAcceptance.ismAndRemoteControl)}</Text>
          <Text as="p">Dodatni podpojasevi · {formatRanges(note.interferenceAcceptance.additional)}</Text>
        </>
      )}
      {note.channelWidthConditions?.map(({ bandwidthHz, use }) => (
        <Text as="p" key={use}>{bandwidthHz.map(formatBandFrequency).join(" i ")} · {use}</Text>
      ))}
    </VStack>
  );
}

function BandConditions({ row }) {
  const status = bandServiceGuide[row.serviceStatus];
  return (
    <VStack gap={2}>
      <Text as="p"><strong>{status.label}</strong> · {status.explanation}</Text>
      {row.noteIds.map((id) => (
        <VStack key={id} gap={1}>
          <Text weight="semibold">Napomena {id} iz pravilnika</Text>
          <NoteDetails note={notes[id]} />
        </VStack>
      ))}
    </VStack>
  );
}

function BandDetails({ id, range }) {
  const { entries } = range;
  const [first] = entries;
  const shared = entries.every((row) =>
    row.serviceStatus === first.serviceStatus && row.noteIds.join() === first.noteIds.join());
  const example = recommendedBandUsage(range);
  return (
    <VStack id={id} gap={3} paddingBlock={2}>
      {entries.map((row) => (
        <VStack key={row.id} gap={1}>
          {entries.length > 1 && <Text weight="semibold">Razred {row.licenseClass}</Text>}
          <Text as="p">Snaga {row.powerLabel} · Najveća širina pojasa {row.bandwidthLabel}</Text>
          {(row.powerLabel === "—" || row.bandwidthLabel === "—") && (
            <Text as="p" type="supporting" color="secondary">Crtica znači da u retku Tablice 1 nema vrijednosti. Opći uvjeti i dalje vrijede.</Text>
          )}
          {!shared && <BandConditions row={row} />}
        </VStack>
      ))}
      {shared && <BandConditions row={first} />}
      <SourceLink href={source.url}>Hrvatski pravilnik · Dodatak 1, Tablica 1</SourceLink>
      {example && (
        <VStack gap={1}>
          <Text weight="semibold">Preporuka IARU-a za rad</Text>
          <Text as="p">{example.frequency} · {example.description}</Text>
          <SourceLink href={example.url}>IARU plan za {example.band}</SourceLink>
        </VStack>
      )}
    </VStack>
  );
}

function RangeLabel({ band }) {
  return (
    <VStack gap={1}>
      <Text id={rowHeadingId(band.id)} tabIndex={-1} type="large" weight="bold" hasTabularNumbers>{band.rangeLabel}</Text>
    </VStack>
  );
}

function MobileBandDetails({ range, id }) {
  const [{ serviceStatus, noteIds }] = range.entries;
  const combined = range.entries.every((row) =>
    row.serviceStatus === serviceStatus && row.noteIds.join() === noteIds.join());
  const recommendation = recommendedBandUsage(range);
  const firstPower = range.entries[0].powerLabel;
  const samePower = range.entries.every(row => row.powerLabel === firstPower);
  return (
    <VStack id={id} gap={2} paddingBlock={2}>
      <VStack gap={1}>
        <Text weight="semibold">Najveća snaga</Text>
        {samePower
          ? <Text as="p">{firstPower}</Text>
          : range.entries.map(row => (
            <Text as="p" key={row.id}><strong>Razred {row.licenseClass}</strong> · {row.powerLabel}</Text>
          ))}
      </VStack>
      {combined ? (
        <>
          <Text as="p">{bandServiceGuide[serviceStatus].explanation}</Text>
          {noteIds.map((noteId) => <NoteDetails key={noteId} note={notes[noteId]} />)}
        </>
      ) : range.entries.map((row) => (
        <VStack key={row.id} gap={1}>
          <Text weight="semibold">Razred {row.licenseClass}</Text>
          <BandConditions row={row} />
        </VStack>
      ))}
      <SourceLink href={source.url}>Hrvatski pravilnik · Dodatak 1, Tablica 1</SourceLink>
      {recommendation && <SourceLink href={recommendation.url}>Preporuka IARU-a za {recommendation.band}</SourceLink>}
    </VStack>
  );
}

function MobileBandTable({ groups, expanded, onExpand }) {
  return (
    <Table aria-label="Frekvencijski rasponi" density="compact" className="expandable-reference-table mobile-reference-table mobile-reference-table--bands">
      <colgroup><col /><col /><col /></colgroup>
      <TableHeader>
        <TableRow>
          <TableHeaderCell scope="col">Frekvencija</TableHeaderCell>
          <TableHeaderCell scope="col">Pojas</TableHeaderCell>
          <TableHeaderCell scope="col"><VisuallyHidden>Detalji</VisuallyHidden></TableHeaderCell>
        </TableRow>
      </TableHeader>
      <TableBody>
        {groups.map((band) => {
          const open = expanded === band.id;
          const detailsId = `pojas-detalji-${band.id}`;
          const statuses = [...new Set(band.entries.map(row => bandServiceGuide[row.serviceStatus].label))];
          return (
            <React.Fragment key={band.id}>
              <TableRow data-record-expanded={open}>
                <TableHeaderCell scope="row" className="reference-main-cell">
                  <Text id={rowHeadingId(band.id)} tabIndex={-1} className="reference-frequency" weight="bold" hasTabularNumbers>{band.rangeLabel}</Text>
                </TableHeaderCell>
                <TableCell className="reference-main-cell"><Text className="reference-band-label" weight="semibold">{band.bandLabel || "—"}</Text></TableCell>
                <TableCell className="reference-main-cell reference-details-toggle">
                  <IconButton
                    label={`${open ? "Sakrij" : "Prikaži"} detalje · ${band.rangeLabel}`}
                    icon={<MoreDetailsIcon />}
                    variant="ghost"
                    style={{ minHeight: "var(--spacing-11)", minWidth: "var(--spacing-11)" }}
                    aria-expanded={open} aria-controls={open ? detailsId : undefined}
                    onClick={() => onExpand(open ? null : band.id)}
                  />
                </TableCell>
              </TableRow>
              <TableRow data-record-expanded={open}>
                <TableCell colSpan={3} className="reference-band-summary">
                  <Text as="p" color="secondary"><strong>{band.classes}</strong> · {statuses.join(" / ")}</Text>
                </TableCell>
              </TableRow>
              {open && (
                <TableRow data-record-expanded="true">
                  <TableCell colSpan={3} className="reference-expanded">
                    <MobileBandDetails range={band} id={detailsId} />
                  </TableCell>
                </TableRow>
              )}
            </React.Fragment>
          );
        })}
      </TableBody>
    </Table>
  );
}

function BandTable({ groups, expanded, onExpand }) {
  const items = groups.map((band) => {
    const { id } = band;
    const isOpen = expanded === id;
    const detailsId = `pojas-detalji-${id}`;
    const button = (
      <IconButton
        label={`${isOpen ? "Sakrij" : "Prikaži"} detalje · ${band.rangeLabel}`}
        icon={<MoreDetailsIcon />}
        variant="ghost"
        style={{ minHeight: "var(--spacing-11)", minWidth: "var(--spacing-11)" }}
        aria-expanded={isOpen}
        aria-controls={isOpen ? detailsId : undefined}
        onClick={() => onExpand(isOpen ? null : id)}
      />
    );
    const details = isOpen && <BandDetails id={detailsId} range={band} />;
    return (
      <React.Fragment key={id}>
        <TableRow data-record-expanded={isOpen}>
          <TableHeaderCell scope="row"><RangeLabel band={band} /></TableHeaderCell>
          <TableCell>{band.bandLabel || "—"}</TableCell>
          <TableCell><Text weight="semibold">{band.classes}</Text></TableCell>
          <TableCell>{button}</TableCell>
        </TableRow>
        {isOpen && <TableRow data-record-expanded="true"><TableCell colSpan={4} className="reference-expanded">{details}</TableCell></TableRow>}
      </React.Fragment>
    );
  });

  return (
    <Table aria-label="Frekvencijski rasponi" density="balanced" className="expandable-reference-table">
      <colgroup>
        <col />
        <col style={{ width: "calc(var(--spacing-12) * 3)" }} />
        <col style={{ width: "calc(var(--spacing-12) * 3)" }} />
        <col style={{ width: "calc(var(--spacing-12) + var(--spacing-5))" }} />
      </colgroup>
      <TableHeader><TableRow>
        <TableHeaderCell scope="col">Frekvencijski raspon</TableHeaderCell>
        <TableHeaderCell scope="col">Pojas</TableHeaderCell>
        <TableHeaderCell scope="col">Razred dozvole</TableHeaderCell>
        <TableHeaderCell scope="col"><VisuallyHidden>Detalji</VisuallyHidden></TableHeaderCell>
      </TableRow></TableHeader>
      <TableBody>{items}</TableBody>
    </Table>
  );
}

const conditionsId = (hash) => {
  if (hash === "#propisi-pojma") return "propisi-pojma";
  if (/^#napomena/.test(hash)) return "napomene";
  if (/^#iaru-/.test(hash)) return "iaru-preporuke";
  return null;
};

function Conditions({ section, onChange }) {
  const open = (id) => (value) => onChange(value ? id : null);
  const contentMaxWidth = "44rem";
  return (
    <VStack gap={3}>
      <VStack id="propisi-pojma">
        <DetailsDisclosure
          contentMaxWidth={contentMaxWidth}
          showEndDivider={false}
          label="Status službe i zaštita od smetnji"
          isOpen={section === "propisi-pojma"}
          onOpenChange={open("propisi-pojma")}
        >
          <Text as="p">Radijska služba je vrsta uporabe frekvencija, primjerice amaterska služba. Status određuje tko ima prednost kad više službi dijeli pojas.</Text>
          {Object.entries(bandServiceGuide).map(([code, { label, explanation }]) => (
            <Text key={code} as="p"><strong>{label}</strong> · {explanation}</Text>
          ))}
        </DetailsDisclosure>
      </VStack>
      <DetailsDisclosure
        contentMaxWidth={contentMaxWidth}
        showEndDivider={false}
        label="Dozvola, snaga i širina pojasa"
        isOpen={section === "dozvola"}
        onOpenChange={open("dozvola")}
      >
        <Text as="p"><strong>PEP</strong> je vršna snaga ovojnice. Opće granice su 1 500 W za razred A i 100 W za razred P. U retku pojedinog raspona provjeri njegovu granicu i vrstu snage.</Text>
        <Text as="p"><strong>EIRP</strong> je ekvivalentna izotropno izračena snaga. Uključuje učinak odašiljačke antene.</Text>
        {bandOperatingConditions.slice(1).map((condition) => <Text key={condition} as="p">{condition}</Text>)}
      </DetailsDisclosure>
      <VStack id="napomene">
        <DetailsDisclosure
          contentMaxWidth={contentMaxWidth}
          showEndDivider={false}
          label="Napomene iz pravilnika"
          isOpen={section === "napomene"}
          onOpenChange={open("napomene")}
        >
          {Object.entries(notes).map(([id, note]) => (
            <VStack id={noteAnchor(id)} key={id} gap={1}>
              <Text weight="semibold">Napomena {id}</Text>
              <NoteDetails note={note} />
            </VStack>
          ))}
        </DetailsDisclosure>
      </VStack>
      <VStack id="iaru-preporuke">
        <DetailsDisclosure
          contentMaxWidth={contentMaxWidth}
          label="Preporuke IARU-a"
          isOpen={section === "iaru-preporuke"}
          onOpenChange={open("iaru-preporuke")}
        >
          <Text as="p">IARU preporučuje gdje se u pojasu okupljaju pojedine vrste rada. Uvjete odašiljanja u Hrvatskoj određuju pravilnik i dozvola postaje.</Text>
          {bandUsageExamples.map(({ anchor, band, frequency, description, url }) => (
            <VStack key={anchor} id={anchor} gap={1}>
              <Text as="p"><strong>{band} · {frequency}</strong></Text>
              <Text as="p">{description}</Text>
              <SourceLink href={url}>IARU plan za {band}</SourceLink>
            </VStack>
          ))}
        </DetailsDisclosure>
      </VStack>
    </VStack>
  );
}

export function BandsReference({ headingRef, onResume, resumeLabel, runningExamNote, round, onRoundChange, onPractice }) {
  const [hash, setHash] = useState(() => window.location.hash);
  const [tab, setTab] = useState(() => conditionsId(hash) ? "conditions" : round ? "practice" : "reference");
  const [section, setSection] = useState(() => conditionsId(hash));
  const [licenseClass, setLicenseClass] = useState("all");
  const [practiceClass, setPracticeClass] = useState(round?.licenseClass ?? "P");
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(pageSize);
  const [expanded, setExpanded] = useState(null);
  const [focusRange, setFocusRange] = useState(null);
  const mobileLayout = useMediaQuery("(max-width: 47.99rem), (max-width: 64rem) and (max-height: 32rem) and (pointer: coarse)");
  const groups = searchBandRanges(query, licenseClass);
  const shown = groups.slice(0, limit);

  useEffect(() => {
    const sync = () => {
      const fragment = window.location.hash;
      const target = conditionsId(fragment);
      if (!target) return;
      setHash(fragment);
      setTab("conditions");
      setSection(target);
    };
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  useLayoutEffect(() => {
    if (!hash || tab !== "conditions") return;
    const frame = requestAnimationFrame(() => document.getElementById(hash.slice(1))?.scrollIntoView());
    return () => cancelAnimationFrame(frame);
  }, [hash, tab]);
  useLayoutEffect(() => {
    if (focusRange) document.getElementById(rowHeadingId(focusRange))?.focus();
  }, [focusRange]);
  const resetResults = () => {
    setLimit(pageSize);
    setExpanded(null);
    setFocusRange(null);
  };

  return (
    <VStack gap={5}>
      <VStack gap={2}>
        <Heading ref={headingRef} tabIndex={-1} level={1}>{bandsReferenceTitle}</Heading>
        <Text as="p" type="large" color="secondary">{bandsReferenceDescription}</Text>
        <Link href={`./${PRACTICE_PAGE_FILES.propagation}`} isStandalone onClick={(event) => onPractice(event, "propagation")}>
          {PRACTICE_PAGE_METADATA.propagation.title}
        </Link>
        {onResume && <Link href="./?prikaz=sesija" isStandalone onClick={onResume}>{resumeLabel}</Link>}
        {runningExamNote && <Text as="p" color="secondary">{runningExamNote}</Text>}
      </VStack>

      <TabList role="tablist" aria-label="Pojasevi i frekvencije" value={tab} onChange={setTab} layout="fill" size="lg" hasDivider>
        <Tab id="band-reference-tab" value="reference" label="Popis" panelId="band-reference" />
        <Tab id="band-conditions-tab" value="conditions" label="Uvjeti" panelId="band-conditions" />
        <Tab id="band-sources-tab" value="sources" label="Izvori" panelId="band-sources" />
        <Tab id="band-practice-tab" value="practice" label="Vježba" panelId="band-practice" />
      </TabList>

      <section role="tabpanel" id="band-reference" aria-labelledby="band-reference-tab" tabIndex={0} hidden={tab !== "reference"}>
        {tab === "reference" && <VStack gap={3}>
          <SegmentedControl label="Razred dozvole" value={licenseClass} onChange={(value) => { setLicenseClass(value); resetResults(); }} layout="fill" size="lg">
            <SegmentedControlItem value="all" label="Oba razreda" />
            <SegmentedControlItem value="A" label="Razred A" />
            <SegmentedControlItem value="P" label="Razred P" />
          </SegmentedControl>
          <TextInput
            label="Pretraži pojas ili frekvenciju"
            placeholder="Npr. 20 m ili 145,500 MHz"
            value={query}
            onChange={(value) => { setQuery(value); resetResults(); }}
            type="search"
            startIcon="search"
            hasClear
            hasSpellCheck={false}
            width="100%"
          />
          <Text as="p" color="secondary" type="supporting" role="status">
            {groups.length === 1 && "Pronađen je jedan raspon."}
            {groups.length > 1 && `Prikazano ${shown.length} od ${groups.length} raspona.`}
            {!groups.length && "Nema raspona za taj upit i razred."}
          </Text>
          {shown.length > 0 && (mobileLayout
            ? <MobileBandTable groups={shown} expanded={expanded} onExpand={setExpanded} />
            : <BandTable groups={shown} expanded={expanded} onExpand={setExpanded} />)}
          {groups.length > pageSize && (
            <HStack>
              <Button label="Prikaži još raspona" variant="secondary" isDisabled={shown.length === groups.length}
                onClick={() => { setFocusRange(groups[shown.length].id); setLimit(limit + pageSize); }} />
            </HStack>
          )}
        </VStack>}
      </section>
      <section role="tabpanel" id="band-conditions" aria-labelledby="band-conditions-tab" tabIndex={0} hidden={tab !== "conditions"}>
        {tab === "conditions" && <Conditions section={section} onChange={setSection} />}
      </section>
      <section role="tabpanel" id="band-sources" aria-labelledby="band-sources-tab" tabIndex={0} hidden={tab !== "sources"}>
        {tab === "sources" && (
          <List edge="flush" hasDividers>
            {spectrumReferences.map(({ title, url }) => (
              <ListItem key={url} label={<SourceLink href={url}>{title}</SourceLink>} />
            ))}
          </List>
        )}
      </section>
      <section role="tabpanel" id="band-practice" aria-labelledby="band-practice-tab" tabIndex={0} hidden={tab !== "practice"}>
        {tab === "practice" && (
          <Suspense fallback={<Text as="p" role="status">Učitavanje vježbe…</Text>}>
            <BandPractice
              licenseClass={practiceClass}
              onClassChange={setPracticeClass}
              round={round}
              onRoundChange={onRoundChange}
            />
          </Suspense>
        )}
      </section>
    </VStack>
  );
}
