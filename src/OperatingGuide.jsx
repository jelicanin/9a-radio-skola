import React, { useEffect, useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { Heading } from "@astryxdesign/core/Heading";
import { HStack } from "@astryxdesign/core/HStack";
import { Icon } from "@astryxdesign/core/Icon";
import { Link } from "@astryxdesign/core/Link";
import { MetadataList, MetadataListItem } from "@astryxdesign/core/MetadataList";
import { Outline } from "@astryxdesign/core/Outline";
import { RadioList, RadioListItem } from "@astryxdesign/core/RadioList";
import { Collapsible } from "@astryxdesign/core/Collapsible";
import { Section } from "@astryxdesign/core/Section";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { useMediaQuery } from "@astryxdesign/core/hooks";
import { DetailsDisclosure } from "./DetailsDisclosure.jsx";
import { operatingGuide } from "../data/operating-guide.mjs";

const contentsId = "sadrzaj-vodica";

function SourceLinks({ links }) {
  return (
    <VStack as="ul" role="list" gap={2}>
      {links.map(([label, href]) => (
        <li key={href}>
          <Link href={href} isStandalone isExternalLink newTabLabel="(otvara se u novoj kartici)">
            {label}
          </Link>
        </li>
      ))}
    </VStack>
  );
}

function Chapter({ chapter, compact, showContentsLink }) {
  const { id, title, lead, steps, example, terms, rule, practice } = chapter;
  const [termsOpen, setTermsOpen] = useState(false);
  const [sourcesOpen, setSourcesOpen] = useState(false);
  return (
    <VStack as="section" gap={5} aria-labelledby={id}>
      <VStack gap={2}>
        <Heading level={2} id={id} tabIndex={-1} style={{ scrollMarginBlockStart: "var(--spacing-4)" }}>
          {title}
        </Heading>
        <Text as="p" type="large" textWrap="pretty">{lead}</Text>
      </VStack>
      <VStack as="ol" gap={3} paddingInlineStart={8} style={{ listStyle: "decimal outside" }}>
        {steps.map(([label, body]) => (
          <li key={label}>
            <Text weight="bold">{label}</Text>{" "}
            <Text>{body}</Text>
          </li>
        ))}
      </VStack>
      {example && (
        <Section variant="information-panel" padding={compact ? 4 : 5}>
          <VStack gap={3}>
            <Heading level={3}>{example.title}</Heading>
            <Text as="p" color="secondary">{example.note}</Text>
            <MetadataList label={compact ? { position: "top" } : { position: "start", width: "fit-content(36%)" }}>
              {example.rows.map(([label, value]) => (
                <MetadataListItem key={value} label={label}>
                  <Text>{value}</Text>
                </MetadataListItem>
              ))}
            </MetadataList>
          </VStack>
        </Section>
      )}
      {terms && (
        <DetailsDisclosure label="Pojmovi i kratice" isOpen={termsOpen} onOpenChange={setTermsOpen}>
          <MetadataList label={compact ? { position: "top" } : { position: "start", width: "fit-content(25%)" }}>
            {terms.map(([term, definition]) => (
              <MetadataListItem key={term} label={term}>
                <Text>{definition}</Text>
              </MetadataListItem>
            ))}
          </MetadataList>
        </DetailsDisclosure>
      )}
      <Section variant="transparent" padding={0} paddingInlineStart={4} dividers={["start"]}>
        <VStack gap={2}>
          <HStack gap={2} vAlign="center">
            <Icon icon="info" size="md" color="accent" />
            <Heading level={3}>{rule.title ?? "Propisi u Hrvatskoj"}</Heading>
          </HStack>
          <Text as="p" textWrap="pretty">{rule.text}</Text>
          <DetailsDisclosure label="Izvori za ovo poglavlje" isOpen={sourcesOpen}
            onOpenChange={setSourcesOpen} showEndDivider={false}>
            <SourceLinks links={rule.links} />
          </DetailsDisclosure>
        </VStack>
      </Section>
      {practice && <GuidePractice headingId={`${id}-vjezba`} practice={practice} />}
      {showContentsLink && <Link href={`#${contentsId}`} hasUnderline isStandalone>Na sadržaj vodiča</Link>}
    </VStack>
  );
}

function GuidePractice({ headingId, practice }) {
  const [selected, setSelected] = useState(null);
  return (
    <Section variant="information-panel" padding={4}>
      <VStack gap={3} aria-labelledby={headingId} as="section">
        <Heading level={3} id={headingId}>Probaj samostalno</Heading>
        <RadioList label={practice.question} width="100%" value={selected === null ? "" : String(selected)}
          onChange={(value) => setSelected(Number(value))}>
          {practice.choices.map(([label], index) => (
            <RadioListItem key={label} value={String(index)} label={<Text>{label}</Text>} />
          ))}
        </RadioList>
        <VStack role="status" aria-atomic="true">
          {selected !== null && <Text as="p">{practice.choices[selected][1]}</Text>}
        </VStack>
      </VStack>
    </Section>
  );
}

export function OperatingGuide({ headingRef, onResume, resumeLabel }) {
  const { title, description, chapters, sources } = operatingGuide;
  const compact = useMediaQuery("(max-width: 43.75rem), (max-height: 32rem)");
  const withRail = useMediaQuery("(min-width: 64rem) and (min-height: 40rem)");
  const [contentsOpen, setContentsOpen] = useState(() => window.location.hash === "#" + contentsId);
  const [fragment, setFragment] = useState(() => window.location.hash);
  const activeChapter = chapters.find(({ id }) => fragment === `#${id}`);

  useEffect(() => {
    const syncFragment = () => {
      if (window.location.hash === "#" + contentsId) setContentsOpen(true);
      setFragment(window.location.hash);
    };
    window.addEventListener("hashchange", syncFragment);
    return () => window.removeEventListener("hashchange", syncFragment);
  }, []);

  useEffect(() => {
    const targetId = fragment === `#${contentsId}` ? contentsId : activeChapter?.id;
    if (!targetId) return;
    const target = document.getElementById(targetId);
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: "start" });
  }, [activeChapter, fragment]);

  const contents = (
    <VStack
      as="nav"
      id={contentsId}
      tabIndex={-1}
      aria-label="Sadržaj vodiča"
      gap={2}
      width={withRail ? "13rem" : "100%"}
      style={{ scrollMarginBlockStart: "var(--spacing-4)" }}
    >

      <VStack as="ul" role="list" gap={2}>
        {chapters.map(({ id, title: chapterTitle }) => (
          <li key={id}>
            <Link
              href={`#${id}`}
              hasUnderline
              isStandalone
              weight={activeChapter?.id === id ? "bold" : undefined}
              aria-current={activeChapter?.id === id ? "location" : undefined}
            >
              {chapterTitle}
            </Link>
          </li>
        ))}
      </VStack>
    </VStack>
  );

  return (
    <HStack width="100%" justify="center" align="start" gap={10}>
      {withRail && (
        <VStack width="16rem" style={{ order: 1, position: "sticky", insetBlockStart: "var(--spacing-5)" }}>
          <Section variant="transparent" paddingInlineStart={5} paddingBlock={3}>
            <Outline label="Sadržaj vodiča" items={chapters.map(({ id, title }) => ({ id, label: title, level: 2 }))}
              onNavigateEnd={(id) => {
                if (window.location.hash !== "#" + id) window.history.pushState(null, "", "#" + id);
                document.getElementById(id)?.focus({ preventScroll: true });
              }} />
          </Section>
        </VStack>
      )}
      <VStack as="article" width="100%" maxWidth="44rem" gap={compact ? 6 : 10} style={{ minWidth: 0 }}>
        <VStack gap={3} paddingBlockStart={compact ? 2 : 4}>
          <Heading ref={headingRef} tabIndex={-1} level={1} type={compact ? "display-3" : "display-2"}>
            {title}
          </Heading>
          <Text as="p" type="large" color="secondary" textWrap="pretty">{description}</Text>
          {onResume && (
            <HStack>
              <Button label={resumeLabel} onClick={onResume} />
            </HStack>
          )}
        </VStack>
        {!withRail && (
          <Section variant="transparent" dividers={["top", "bottom"]} padding={0} paddingBlock={3}>
            <Collapsible trigger={`Sadržaj vodiča (${chapters.length} poglavlja)`} isOpen={contentsOpen} onOpenChange={setContentsOpen}>
              {contents}
            </Collapsible>
          </Section>
        )}
        {chapters.map((chapter) => (
          <Chapter key={chapter.id} chapter={chapter} compact={compact} showContentsLink={!withRail} />
        ))}
        <Section variant="transparent" dividers={["top"]} padding={0} paddingBlockStart={5}>
          <VStack gap={3}>
            <Heading level={2}>Izvori i dalje čitanje</Heading>
            <SourceLinks links={sources} />
          </VStack>
        </Section>
      </VStack>
    </HStack>
  );
}
