import React, { useEffect, useRef, useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { Heading } from "@astryxdesign/core/Heading";
import { HStack } from "@astryxdesign/core/HStack";
import { Icon } from "@astryxdesign/core/Icon";
import { Link } from "@astryxdesign/core/Link";
import { ProgressBar } from "@astryxdesign/core/ProgressBar";
import { Section } from "@astryxdesign/core/Section";
import { SegmentedControl, SegmentedControlItem } from "@astryxdesign/core/SegmentedControl";
import { StackItem } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { DetailsDisclosure } from "./DetailsDisclosure.jsx";
import { bandRows, bandsReference } from "./bands-reference.mjs";
import practiceContent from "../data/band-practice.json";

const roundLength = 5;
const rowsById = new Map(bandRows.map((row) => [row.id, row]));

function shuffled(values) {
  const items = [...values];
  for (let index = items.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [items[index], items[other]] = [items[other], items[index]];
  }
  return items;
}

function Sources({ ids }) {
  return ids.map((id) => {
    const { url, title } = practiceContent.sources[id];
    return <Link key={id} href={url} isStandalone isExternalLink newTabLabel="(otvara se u novoj kartici)">{title}</Link>;
  });
}

function PracticeDisclosure({ label, children }) {
  const [open, setOpen] = useState(false);
  return <DetailsDisclosure label={label} isOpen={open} onOpenChange={setOpen} showEndDivider={false}>{children}</DetailsDisclosure>;
}

function QuestionReference({ item }) {
  const planOnly = item.kind === "plan-interpretation";
  const sourceIds = planOnly
    ? item.sourceIds.filter((id) => practiceContent.sources[id].title.startsWith("IARU"))
    : item.sourceIds;
  const rows = planOnly ? [] : item.allocationIds.map((id) => rowsById.get(id));
  return (
    <PracticeDisclosure label="Otvori izvor">
      {rows.map((row) => (
        <VStack key={row.id} gap={1}>
          <Text as="p" weight="semibold">Razred {row.licenseClass} · {row.rangeLabel}</Text>
          <Text as="p">Snaga {row.powerLabel} · Najveća širina pojasa {row.bandwidthLabel}</Text>
          <Text as="p">{row.statusLabel}{row.noteIds.length > 0 && ` · Napomene ${row.noteIds.join(", ")}`}</Text>
        </VStack>
      ))}
      {item.noteId && <Text as="p">{bandsReference.notes[item.noteId].summary}</Text>}
      <Sources ids={sourceIds} />
    </PracticeDisclosure>
  );
}

export function BandPractice({ licenseClass, onClassChange, round, onRoundChange }) {
  const focusTarget = useRef(null);
  const focusRequested = useRef(false);
  const item = round?.items[round.index];
  const selected = item && round.answers[round.index];

  useEffect(() => {
    if (focusRequested.current) {
      focusRequested.current = false;
      focusTarget.current?.focus();
    }
  }, [round]);

  function updateRound(update) {
    focusRequested.current = true;
    onRoundChange(update);
  }

  function start() {
    const eligible = practiceContent.items.filter(({ classes }) => classes.includes(licenseClass));
    const items = shuffled(eligible).slice(0, roundLength).map((entry) => ({
      ...entry,
      choices: shuffled(entry.choices),
    }));
    updateRound(() => ({ licenseClass, items, index: 0, answers: [] }));
  }

  if (!round) {
    return (
      <VStack gap={4}>
        <VStack gap={2}>
          <Heading ref={focusTarget} tabIndex={-1} level={2}>Kratka vježba</Heading>
          <Text as="p" color="secondary">Pet pitanja bez vremenskog ograničenja. Nakon svakog odgovora vidiš objašnjenje.</Text>
        </VStack>
        <SegmentedControl label="Razred dozvole" value={licenseClass} onChange={onClassChange} layout="fill" size="lg">
          <SegmentedControlItem value="A" label="Razred A" />
          <SegmentedControlItem value="P" label="Razred P" />
        </SegmentedControl>
        <HStack><Button label="Započni vježbu" variant="primary" size="lg" onClick={start} /></HStack>
      </VStack>
    );
  }

  if (!item) {
    return (
      <VStack gap={4}>
        <Heading ref={focusTarget} tabIndex={-1} level={2}>Vježba završena</Heading>
        <HStack><Button label="Nova vježba" variant="primary" size="lg" onClick={() => updateRound(() => null)} /></HStack>
      </VStack>
    );
  }

  return (
    <VStack gap={4}>
      <VStack gap={2}>
        <Text as="p" type="supporting" color="secondary">Razred {round.licenseClass} · Pitanje {round.index + 1} od {round.items.length}</Text>
        <ProgressBar label="Napredak kroz pitanja" isLabelHidden variant="accent" value={round.index + 1} max={round.items.length} />
      </VStack>
      <Heading ref={!selected ? focusTarget : null} tabIndex={-1} level={2} textWrap="pretty">{item.prompt}</Heading>
      <QuestionReference key={item.id} item={item} />
      <VStack gap={2}>
        {item.choices.map(({ id, label }) => {
          const correct = Boolean(selected) && id === item.correct;
          const wrong = !correct && id === selected;
          return (
            <Button
              key={id}
              label={`${label}${correct ? " — točan odgovor" : wrong ? " — tvoj netočan odgovor" : ""}`}
              variant={correct ? "answer-correct" : wrong ? "answer-incorrect" : "answer"}
              isDisabled={Boolean(selected)}
              width="100%"
              size="lg"
              onClick={() => updateRound((current) => current.answers.length === current.index
                ? { ...current, answers: [...current.answers, id] }
                : current)}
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
              <Heading ref={focusTarget} tabIndex={-1} level={3}>{selected === item.correct ? "Točno" : "Netočno"}</Heading>
              <Text as="p" textWrap="pretty">{item.feedback}</Text>
              <PracticeDisclosure label="Izvori">
                <Sources ids={item.sourceIds} />
              </PracticeDisclosure>
            </VStack>
          </Section>
          <HStack justify="end">
            <Button
              label={round.index + 1 === round.items.length ? "Završi vježbu" : "Sljedeće pitanje"}
              variant="primary"
              size="lg"
              onClick={() => updateRound((current) => current.answers.length === current.index + 1
                ? { ...current, index: current.index + 1 }
                : current)}
            />
          </HStack>
        </VStack>
      )}
    </VStack>
  );
}
