import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AlertDialog } from "@astryxdesign/core/AlertDialog";
import { Button } from "@astryxdesign/core/Button";
import { Table, TableBody, TableCell, TableHeader, TableHeaderCell, TableRow } from "@astryxdesign/core/Table";
import { Heading } from "@astryxdesign/core/Heading";
import { HStack } from "@astryxdesign/core/HStack";
import { Icon } from "@astryxdesign/core/Icon";
import { Link } from "@astryxdesign/core/Link";
import { List, ListItem } from "@astryxdesign/core/List";
import { IconButton } from "@astryxdesign/core/IconButton";
import { ProgressBar } from "@astryxdesign/core/ProgressBar";
import { RadioList, RadioListItem } from "@astryxdesign/core/RadioList";
import { Section } from "@astryxdesign/core/Section";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { StackItem } from "@astryxdesign/core/Stack";
import { Tab, TabList } from "@astryxdesign/core/TabList";
import { Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import { VStack } from "@astryxdesign/core/VStack";
import { DetailsDisclosure } from "./DetailsDisclosure.jsx";
import { MoreDetailsIcon } from "./MoreDetailsIcon.jsx";
import { VisuallyHidden } from "@astryxdesign/core/VisuallyHidden";
import { callsignStatus } from "./callsign-practice.mjs";
import { createPracticeRound, searchPractice } from "./radio-practice.mjs";
import { SpellingReference } from "./SpellingReference.jsx";

const roundLength = 5;
const referencePageSize = 30;
const sourceLabels = {
  syllabus: "Ispitni materijali HRS-a",
  allocation: "Međunarodna raspodjela pozivnih oznaka · ITU",
  croatia: "Hrvatski pravilnik o amaterskim radijskim komunikacijama",
  uk: "Pozivne oznake u Ujedinjenom Kraljevstvu · Ofcom",
  cept: "Ispitni program · CEPT T/R 61-02",
  itu: "Značenja Q-kodova · ITU-R M.1172",
  hrs: "Ispitni materijali HRS-a",
};

function QCodeReferenceTable({ records }) {
  const [expandedCode, setExpandedCode] = useState(null);

  return (
    <Table aria-label="Popis Q-kodova" density="compact" className="expandable-reference-table mobile-reference-table mobile-reference-table--qcodes">
      <colgroup>
        <col style={{ width: "calc(var(--spacing-12) + var(--spacing-10))" }} />
        <col />
        <col style={{ width: "calc(var(--spacing-12) + var(--spacing-3))" }} />
      </colgroup>
      <TableHeader>
        <TableRow>
          <TableHeaderCell scope="col">Q-kod</TableHeaderCell>
          <TableHeaderCell scope="col">Značenje</TableHeaderCell>
          <TableHeaderCell scope="col"><VisuallyHidden>Detalji</VisuallyHidden></TableHeaderCell>
        </TableRow>
      </TableHeader>
      <TableBody>
        {records.map((record) => {
          const expanded = expandedCode === record.id;
          const detailsId = `q-code-details-${record.id}`;
          return (
            <React.Fragment key={record.id}>
              <TableRow data-record-expanded={expanded}>
                <TableHeaderCell scope="row">
                  <Text className="reference-q-code" type="large" size="xl" weight="bold">{record.id}</Text>
                </TableHeaderCell>
                <TableCell>{record.label}</TableCell>
                <TableCell className="reference-details-toggle">
                  <IconButton
                    label={expanded ? `Sakrij detalje za ${record.id}` : `Prikaži detalje za ${record.id}`}
                    icon={<MoreDetailsIcon />}
                    variant="ghost"
                    style={{ minHeight: "var(--spacing-11)", minWidth: "var(--spacing-11)" }}
                    aria-expanded={expanded}
                    aria-controls={expanded ? detailsId : undefined}
                    onClick={() => setExpandedCode(expanded ? null : record.id)}
                  />
                </TableCell>
              </TableRow>
              {expanded && (
                <TableRow id={detailsId} data-record-expanded="true">
                  <TableCell colSpan={3} className="reference-expanded">
                    <VStack gap={2} paddingBlock={2}>
                      <Text as="p"><strong>Pitanje</strong> · {record.question}</Text>
                      <Text as="p"><strong>Odgovor ili uputa</strong> · {record.statementExample && `„${record.statementExample}” · `}{record.statement}</Text>
                      <Text as="p"><strong>U radiovezi</strong> · {record.scenario}</Text>
                      {record.usage && <Text as="p" color="secondary">{record.usage}</Text>}
                    </VStack>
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

function CallsignCatalogueTable({ records, renderPrefix, renderDetails, expandedId, onExpand }) {
  return (
    <Table aria-label="Popis pozivnih oznaka" density="compact" className="expandable-reference-table mobile-reference-table mobile-reference-table--callsigns">
      <colgroup>
        <col />
        <col />
        <col style={{ width: "calc(var(--spacing-12) + var(--spacing-3))" }} />
      </colgroup>
      <TableHeader>
        <TableRow>
          <TableHeaderCell scope="col">Prefiks</TableHeaderCell>
          <TableHeaderCell scope="col">Država ili područje</TableHeaderCell>
          <TableHeaderCell scope="col"><VisuallyHidden>Detalji</VisuallyHidden></TableHeaderCell>
        </TableRow>
      </TableHeader>
      <TableBody>
        {records.map((record) => {
          const expanded = expandedId === record.id;
          const detailsId = `callsign-details-${record.id}`;
          const prefix = record.prefix?.replace(/…$/, "");
          const name = prefix ? `${prefix}, ${record.place}` : record.place;
          return (
            <React.Fragment key={record.id}>
              <TableRow data-record-expanded={expanded}>
                <TableHeaderCell scope="row" className="callsign-prefix-cell">
                  {renderPrefix(record, prefix)}
                </TableHeaderCell>
                <TableCell>{record.place}</TableCell>
                <TableCell className="reference-details-toggle">
                  <IconButton
                    label={expanded ? `Sakrij detalje za ${name}` : `Prikaži detalje za ${name}`}
                    icon={<MoreDetailsIcon />}
                    variant="ghost"
                    style={{ minHeight: "var(--spacing-11)", minWidth: "var(--spacing-11)" }}
                    aria-expanded={expanded}
                    aria-controls={expanded ? detailsId : undefined}
                    onClick={() => onExpand(expanded ? null : record.id)}
                  />
                </TableCell>
              </TableRow>
              {expanded && (
                <TableRow id={detailsId} data-record-expanded="true">
                  <TableCell colSpan={3} className="reference-expanded">
                    {renderDetails(record)}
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

const mainSourceIds = {
  callsigns: ["hr-amateur-ordinance", "syllabus", "itu-appendix-42", "itu-operational-bulletin-1350"],
  qcodes: ["hrs-a", "hrs-p", "cept", "itu", "iaru"],
};

function PracticeSourceList({ sources }) {
  return (
    <List edge="flush" hasDividers>
      {sources.map(([id, { title, reference, url }]) => (
        <ListItem
          key={id}
          label={
            <Link href={url} isStandalone isExternalLink newTabLabel="(otvara se u novoj kartici)">
              {title || reference || sourceLabels[id]}
            </Link>
          }
        />
      ))}
    </List>
  );
}

function PracticeSources({ topic }) {
  const { sources } = topic;
  const ids = mainSourceIds[topic.id];
  const [otherOpen, setOtherOpen] = useState(false);
  if (topic.id === "spelling") {
    return (
      <VStack gap={4}>
        <Text as="p">Hrvatska vježba slijedi tablicu „9A slovkanje” iz priručnika HRS-a. U drugim tablicama možeš susresti i drukčije riječi, primjerice Split umjesto Sisak za slovo S.</Text>
        <Text as="p">Međunarodna vježba slijedi tablicu za slova iz Dodatka 14 Radijskih propisa ITU-a.</Text>
        <PracticeSourceList sources={Object.entries(sources)} />
      </VStack>
    );
  }
  const main = ids.filter((id) => Object.hasOwn(sources, id)).map((id) => [id, sources[id]]);
  const other = Object.entries(sources).filter(([id]) => !ids.includes(id));
  return (
    <VStack gap={4}>
      <PracticeSourceList sources={main} />
      <DetailsDisclosure label="Ostali izvori" isOpen={otherOpen} onOpenChange={setOtherOpen}>
        {otherOpen && <PracticeSourceList sources={other} />}
      </DetailsDisclosure>
    </VStack>
  );
}

function PracticeReference({ topic, query, onQuery, onStartFiltered }) {
  const callsigns = topic.id === "callsigns";
  const [expandedCallsignId, setExpandedCallsignId] = useState(null);
  const entries = searchPractice(topic, query);
  const [limit, setLimit] = useState(referencePageSize);
  const [firstAddedIndex, setFirstAddedIndex] = useState(-1);
  const firstAddedResult = useRef(null);
  const results = callsigns ? topic.catalogue.match(entries, query) : entries;
  const shown = callsigns ? results.slice(0, limit) : results;
  const eligible = callsigns && onStartFiltered && query.trim() ? entries.filter(({ trainable }) => trainable) : [];
  const total = results.length;
  const rowDetails = (record) => (
    <VStack gap={4} paddingBlock={2}>
      {record.rules.map(({ variants, status, notes, sourceId, area, examPrefixes }, index) => {
        const source = topic.sources[sourceId];
        return (
          <VStack key={index} gap={1}>
            {variants && <Text weight="semibold">{variants}</Text>}
            {area && <Text>{area}</Text>}
            {callsignStatus[status] && <Text color="secondary" type="supporting">{callsignStatus[status]}</Text>}
            {notes && <Text as="p">{notes}</Text>}
            {examPrefixes && <Text color="secondary" type="supporting">Primjer iz ispita HRS-a · {examPrefixes}</Text>}
            {source && (
              <Link href={source.url} isStandalone isExternalLink newTabLabel="(otvara se u novoj kartici)">
                {source.title || source.reference}
              </Link>
            )}
          </VStack>
        );
      })}
    </VStack>
  );
  const renderPrefix = (record, prefix) => {
    const prefixes = (prefix || "—").split(", ");
    return (
      <Text
        ref={record.id === shown[firstAddedIndex]?.id ? firstAddedResult : undefined}
        tabIndex={record.id === shown[firstAddedIndex]?.id ? -1 : undefined}
        type="large"
        weight="bold"
      >
        {prefixes.map((value, index) => (
          <React.Fragment key={value}>
            {index > 0 && " "}
            <Text as="span" className="callsign-prefix-token">
              {value}{index < prefixes.length - 1 && ","}
            </Text>
          </React.Fragment>
        ))}
      </Text>
    );
  };

  useLayoutEffect(() => {
    if (firstAddedIndex >= 0) firstAddedResult.current?.focus();
  }, [firstAddedIndex]);

  function updateQuery(value) {
    setExpandedCallsignId(null);
    setFirstAddedIndex(-1);
    setLimit(referencePageSize);
    onQuery(value);
  }

  return (
    <VStack gap={5}>
      <VStack gap={2}>
        <TextInput
          label={callsigns ? "Pretraži po državi, području ili prefiksu" : "Pretraži po kodu ili značenju"}
          type="search"
          startIcon="search"
          value={query}
          onChange={updateQuery}
          hasClear
          hasSpellCheck={false}
          hasAutoCorrect={false}
          autoCapitalize="off"
          width="100%"
        />
        <Text as="p" color="secondary" type="supporting" role="status">
          {total ? `Prikazano ${shown.length} od ${total}` : "Nema rezultata. Pokušaj s drugim pojmom."}
        </Text>
        {eligible.length > 0 && (
          <HStack>
            <Button label="Vježbaj rezultate" variant="secondary" onClick={() => onStartFiltered(eligible.map(({ id }) => id))} />
          </HStack>
        )}
        {callsigns && query.trim() && total > 0 && eligible.length === 0 && (
          <Text as="p" color="secondary" type="supporting">Ovi su rezultati samo za pregled.</Text>
        )}
      </VStack>
      {total > 0 && (callsigns ? (
        <CallsignCatalogueTable
          records={shown}
          renderPrefix={renderPrefix}
          renderDetails={rowDetails}
          expandedId={expandedCallsignId}
          onExpand={setExpandedCallsignId}
        />
      ) : (
        <QCodeReferenceTable records={shown} />
      ))}
      {callsigns && total > referencePageSize && (
        <HStack>
          <Button
            label="Prikaži još"
            variant="secondary"
            aria-disabled={shown.length === total}
            onClick={() => {
              if (shown.length === total) return;
              setFirstAddedIndex(shown.length);
              setLimit((previous) => Math.min(previous + referencePageSize, total));
            }}
          />
        </HStack>
      )}
    </VStack>
  );
}

export function RadioPractice({ topic, headingRef, onResume, resumeLabel, runningExamNote, round, onRoundChange }) {
  const [tab, setTab] = useState(round ? "drill" : "reference");
  const [direction, setDirection] = useState(topic.directions[0].id);
  const [alphabetId, setAlphabetId] = useState(round?.alphabetId ?? topic.alphabets?.[0].id);
  const alphabet = topic.alphabets?.find(({ id }) => id === alphabetId);
  const [query, setQuery] = useState("");
  const [pendingTargets, setPendingTargets] = useState(null);
  const focusTarget = useRef(null);
  const focusRequested = useRef(false);
  const item = round?.items[round.index];
  const source = item?.sourceId && topic.sources[item.sourceId];
  const selected = item && round.answers[round.index];
  const mistakes = round?.items.filter(({ answerId }, index) => round.answers[index] !== answerId) ?? [];

  useEffect(() => {
    if (focusRequested.current) {
      focusRequested.current = false;
      focusTarget.current?.focus();
    }
  }, [round]);

  function replaceRound(items, { mode = alphabetId, focus = true } = {}) {
    focusRequested.current = focus;
    onRoundChange(() => ({ items, index: 0, answers: [], ...(mode && { alphabetId: mode }) }));
  }

  function startSpellingRound(selectedAlphabet, focus = false) {
    const items = createPracticeRound({ ...topic, records: selectedAlphabet.records }, direction, { count: roundLength });
    replaceRound(items, { mode: selectedAlphabet.id, focus });
  }

  function changeTab(nextTab) {
    setTab(nextTab);
    if (alphabet && nextTab === "drill" && !round) startSpellingRound(alphabet);
  }

  function changeAlphabet(nextId) {
    if (nextId === alphabetId) return;
    setAlphabetId(nextId);
    startSpellingRound(topic.alphabets.find(({ id }) => id === nextId));
  }

  function answer(choiceId) {
    focusRequested.current = true;
    onRoundChange((current) => current.answers.length === current.index
      ? { ...current, answers: [...current.answers, choiceId] }
      : current);
  }

  function advance() {
    focusRequested.current = true;
    onRoundChange((current) => current.answers.length === current.index + 1
      ? { ...current, index: current.index + 1 }
      : current);
  }

  function reset() {
    focusRequested.current = true;
    onRoundChange(() => null);
  }

  function startFiltered(targetIds) {
    setTab("drill");
    replaceRound(createPracticeRound(topic, direction, { count: roundLength, targetIds }));
  }

  return (
    <VStack gap={5}>
      <VStack gap={2}>
        <Heading ref={headingRef} tabIndex={-1} level={1}>{topic.title}</Heading>
        <Text as="p" type="large" color="secondary" textWrap="pretty">{topic.description}</Text>
        {onResume && (
          <VStack gap={1}>
            <Link href="./?prikaz=sesija" isStandalone onClick={onResume}>{resumeLabel}</Link>
            {runningExamNote && <Text as="p" color="secondary">{runningExamNote}</Text>}
          </VStack>
        )}
      </VStack>
      <TabList role="tablist" aria-label="Prikaz teme" value={tab} onChange={changeTab} layout="fill" size="lg" hasDivider>
        <Tab id="practice-reference-tab" value="reference" label="Popis" panelId="practice-reference" />
        <Tab id="practice-drill-tab" value="drill" label="Vježba" panelId="practice-drill" />
        <Tab id="practice-sources-tab" value="sources" label="Izvori" panelId="practice-sources" />
      </TabList>
      <section role="tabpanel" id="practice-drill" aria-labelledby="practice-drill-tab" tabIndex={0} hidden={tab !== "drill"}>
        {alphabet && tab === "drill" && (
          <VStack paddingBlockEnd={5}>
            <SegmentedControl label="Način slovkanja" value={alphabetId} onChange={changeAlphabet} layout="fill" size="lg">
              {topic.alphabets.map(({ id, label }) => <SegmentedControlItem key={id} value={id} label={label} />)}
            </SegmentedControl>
          </VStack>
        )}
        {!round ? (
          !alphabet && <VStack gap={5}>
            <VStack gap={2}>
              <Heading ref={focusTarget} tabIndex={-1} level={2}>Kratka vježba</Heading>
              <Text as="p" color="secondary">Pet pitanja bez vremenskog ograničenja. Nakon svakog odgovora vidiš objašnjenje.</Text>
            </VStack>
            <RadioList label="Vrsta pitanja" value={direction} onChange={setDirection} width="100%">
              {topic.directions.map(({ id, label }) => <RadioListItem key={id} value={id} label={label} />)}
            </RadioList>
            <HStack>
              <Button
                label="Započni vježbu"
                variant="primary"
                size="lg"
                onClick={() => replaceRound(createPracticeRound(topic, direction, { count: roundLength }))}
              />
            </HStack>
          </VStack>
        ) : item ? (
          <VStack gap={4}>
            <VStack gap={2}>
              <Text as="p" type="supporting" color="secondary">Pitanje {round.index + 1} od {round.items.length}</Text>
              <ProgressBar label="Napredak kroz pitanja" isLabelHidden variant="accent" value={round.index + 1} max={round.items.length} />
            </VStack>
            <Heading ref={!selected ? focusTarget : null} tabIndex={-1} level={2} textWrap="pretty">{item.prompt}</Heading>
            <VStack gap={2}>
              {item.choices.map(({ id, label }) => {
                const correct = Boolean(selected) && id === item.answerId;
                const wrong = !correct && id === selected;
                return (
                  <Button
                    key={id}
                    label={`${label}${correct ? " — točan odgovor" : wrong ? " — tvoj netočan odgovor" : ""}`}
                    variant={correct ? "answer-correct" : wrong ? "answer-incorrect" : "answer"}
                    isDisabled={Boolean(selected)}
                    width="100%"
                    size="lg"
                    onClick={() => answer(id)}
                  >
                    <HStack as="span" gap={2} width="100%" vAlign="center" paddingInlineEnd={6}>
                      <StackItem as="span" size="fill"><Text type="inherit">{label}</Text></StackItem>
                      {(correct || wrong) && (
                        <StackItem as="span" size="static" aria-hidden="true">
                          <Icon icon={correct ? "check" : "close"} size="sm" />
                        </StackItem>
                      )}
                    </HStack>
                  </Button>
                );
              })}
            </VStack>
            {selected && (
              <VStack gap={3}>
                <Section variant="information-panel" padding={4}>
                  <VStack gap={2}>
                    <Heading ref={focusTarget} tabIndex={-1} level={3}>{selected === item.answerId ? "Točno" : "Netočno"}</Heading>
                    <Text as="p" textWrap="pretty">{item.explanation}</Text>
                    {source && (
                      <Link href={source.url} isStandalone isExternalLink newTabLabel="(otvara se u novoj kartici)">
                        {source.title || source.reference}
                      </Link>
                    )}
                  </VStack>
                </Section>
                <HStack justify="end">
                  <Button
                    label={round.index + 1 === round.items.length ? "Prikaži rezultat" : "Sljedeće pitanje"}
                    variant="primary"
                    size="lg"
                    onClick={advance}
                  />
                </HStack>
              </VStack>
            )}
          </VStack>
        ) : (
          <VStack gap={4}>
            <Section variant="information-panel" padding={4}>
              <VStack gap={2}>
                <Heading ref={focusTarget} tabIndex={-1} level={2}>Rezultat vježbe</Heading>
                <Text as="p" type="large">Točni odgovori · {round.items.length - mistakes.length} od {round.items.length}</Text>
              </VStack>
            </Section>
            <HStack gap={2} wrap="wrap">
              {mistakes.length > 0 && (
                <Button
                  label="Ponovi pogreške"
                  size="lg"
                  variant="primary"
                  onClick={() => replaceRound(mistakes.map((miss) => ({
                    ...miss,
                    choices: [...miss.choices.slice(1), miss.choices[0]],
                  })))}
                />
              )}
              <Button label="Nova vježba" size="lg" variant={mistakes.length ? "secondary" : "primary"} onClick={alphabet ? () => startSpellingRound(alphabet, true) : reset} />
            </HStack>
          </VStack>
        )}
      </section>
      <section role="tabpanel" id="practice-reference" aria-labelledby="practice-reference-tab" tabIndex={0} hidden={tab !== "reference"}>
        {alphabet ? <SpellingReference rows={topic.referenceRows} /> : (
          <PracticeReference
            topic={topic}
            query={query}
            onQuery={setQuery}
            onStartFiltered={(ids) => item ? setPendingTargets(ids) : startFiltered(ids)}
          />
        )}
      </section>
      <section role="tabpanel" id="practice-sources" aria-labelledby="practice-sources-tab" tabIndex={0} hidden={tab !== "sources"}>
        {tab === "sources" && <PracticeSources topic={topic} />}
      </section>
      {pendingTargets && (
        <AlertDialog
          isOpen
          title="Započeti novu vježbu?"
          description="Nova vježba zamijenit će trenutačnu rundu."
          cancelLabel="Odustani"
          actionLabel="Započni vježbu"
          onOpenChange={(open) => { if (!open) setPendingTargets(null); }}
          onAction={() => {
            startFiltered(pendingTargets);
            setPendingTargets(null);
          }}
        />
      )}
    </VStack>
  );
}
