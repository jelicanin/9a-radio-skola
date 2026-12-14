import React from "react";
import { AppVersion } from "./AppVersion";
import { Button } from "@astryxdesign/core/Button";
import { ClickableCard } from "@astryxdesign/core/ClickableCard";
import { Heading } from "@astryxdesign/core/Heading";
import { HStack } from "@astryxdesign/core/HStack";
import { Grid } from "@astryxdesign/core/Grid";
import { Link } from "@astryxdesign/core/Link";
import { List, ListItem } from "@astryxdesign/core/List";
import { Section } from "@astryxdesign/core/Section";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { useMediaQuery } from "@astryxdesign/core/hooks";
import { operatingGuide } from "../data/operating-guide.mjs";
import { OPERATING_GUIDE_FILE, PRACTICE_PAGE_FILES, PRACTICE_PAGE_METADATA, setupHref } from "./navigation.mjs";

const hrs = "https://www.hamradio.hr/kako-postati-radioamater/";
const materials = [
  [
    "A razred: Pravila i postupci",
    "RA_ispiti_7_A_razred_Pravila_i_postupci.pdf",
  ],
  [
    "A razred: Hrvatski i međunarodni propisi",
    "RA_ispiti_8_A_razred_HR_i_medjunarodni_propisi.pdf",
  ],
  ["A razred: Tehnički dio", "RA_ispiti_9_A_razred_Tehnicki_dio.pdf"],
  [
    "P razred: Pravila i postupci",
    "RA_ispiti_10_P_razred_Pravila_i_postupci.pdf",
  ],
  [
    "P razred: Hrvatski i međunarodni propisi",
    "RA_ispiti_11_P_razred_HR_i_medjunarodni_propisi.pdf",
  ],
  ["P razred: Tehnički dio", "RA_ispiti_12_P_razred_Tehnicki_dio.pdf"],
];

function Footer({ onAbout }) {
  return (
    <Section variant="transparent" padding={0} paddingBlockStart={6} dividers={["top"]}>
      <VStack as="footer" gap={4}>
        <HStack gap={6} wrap="wrap">
          <Link href={hrs} isExternalLink isStandalone newTabLabel="(otvara se u novoj kartici)">
            Ispitni materijali · HRS
          </Link>
          <Link href="https://github.com/jelicanin/9a-radio-skola" isExternalLink isStandalone newTabLabel="(otvara se u novoj kartici)">
            Izvorni kod na GitHubu
          </Link>
          {onAbout && (
            <Link href="./o-projektu.html" isStandalone onClick={onAbout}>
              O projektu
            </Link>
          )}
        </HStack>
        <VStack maxWidth="42rem">
          <Text as="p" type="supporting" color="secondary" textWrap="pretty">
            9A Radio škola neovisni je projekt i nije službeno povezana s
            Hrvatskim radioamaterskim savezom.
          </Text>
        </VStack>
      </VStack>
    </Section>
  );
}

function GuideLink({ onClick }) {
  return (
    <Link href={`./${OPERATING_GUIDE_FILE}`} hasUnderline isStandalone onClick={onClick}>
      {operatingGuide.title}
    </Link>
  );
}

function DestinationCard({ title, description, href, onNavigate }) {
  return (
    <ClickableCard
      label={title}
      href={href}
      onClick={onNavigate}
      onClickCapture={(event) => {
        if (event.target instanceof HTMLAnchorElement) onNavigate(event);
      }}
      padding={4}
      height="100%"
    >
      <VStack gap={2}>
        <Heading level={3} textWrap="balance">{title}</Heading>
        <Text as="p" color="secondary" textWrap="pretty">{description}</Text>
      </VStack>
    </ClickableCard>
  );
}

function DestinationGrid({ cards, columns }) {
  const rows = [];
  for (let start = 0; start < cards.length; start += columns) {
    const row = cards.slice(start, start + columns);
    rows.push(
      <Grid key={row[0].href} columns={row.length} gap={3}>
        {row.map((card) => <DestinationCard key={card.href} {...card} />)}
      </Grid>,
    );
  }
  return <VStack gap={3}>{rows}</VStack>;
}

export function Landing({
  headingRef, onSetup, onResume, resumeLabel, resumeDescription, onAbout, onGuide, onPractice,
}) {
  const spacious = useMediaQuery("(min-width: 48rem) and (min-height: 32rem)");
  const twoColumns = useMediaQuery("(min-width: 43rem)");
  const wideCatalog = useMediaQuery("(min-width: 65rem)");
  const columns = wideCatalog ? 3 : twoColumns ? 2 : 1;
  const practiceCards = Object.entries(PRACTICE_PAGE_FILES).map(([topicId, file]) => ({
    ...PRACTICE_PAGE_METADATA[topicId],
    href: `./${file}`,
    onNavigate: (event) => onPractice(event, topicId),
  }));
  const destinations = [
    ...(onSetup ? [
      {
        title: "Učenje i vježbanje",
        description: "Uči po područjima bez vremenskog ograničenja. Ponovi pitanja koja su ti bila teška.",
        href: setupHref("study"),
        onNavigate: (event) => onSetup(event, "study"),
      },
      {
        title: "Probni ispit",
        description: "Rješavaj pitanja na vrijeme i nakon svakog područja provjeri rezultat.",
        href: setupHref("exam"),
        onNavigate: (event) => onSetup(event, "exam"),
      },
    ] : []),
    {
      title: operatingGuide.title,
      description: "Uvježbaj prvu radiovezu, rad preko repetitora i vođenje dnevnika.",
      href: `./${OPERATING_GUIDE_FILE}`,
      onNavigate: onGuide,
    },
  ];

  return (
    <VStack gap={spacious ? 10 : 6} width="100%">
      <Section variant="information-panel" padding={spacious ? 8 : 5}>
        <VStack gap={4} maxWidth="40rem">
          <VStack gap={2}>
            <Heading ref={headingRef} tabIndex={-1} level={1} type={spacious ? "display-1" : "display-3"} textWrap="balance">
              Postani radioamater
            </Heading>
            <Text as="p" type="large" color="secondary" textWrap="pretty">
              Pripremi se za ispit A ili P razreda uz pitanja Hrvatskog radioamaterskog saveza.
            </Text>
          </VStack>
          {(onResume || onSetup) && (
            <VStack gap={2} hAlign="start">
              <Button
                label={onResume ? resumeLabel : "Kreni s učenjem"}
                variant="primary"
                size="lg"
                href={onResume ? undefined : setupHref("study")}
                onClick={onResume ?? ((event) => onSetup(event, "study"))}
              />
              {onResume && resumeDescription && <Text as="p" color="secondary">{resumeDescription}</Text>}
            </VStack>
          )}
        </VStack>
      </Section>
      <VStack as="section" aria-labelledby="home-destinations" gap={4}>
        <Heading level={2} id="home-destinations">Kako želiš učiti?</Heading>
        <DestinationGrid cards={destinations} columns={columns} />
      </VStack>
      <VStack as="section" aria-labelledby="home-practice" gap={4}>
        <Heading level={2} id="home-practice">Priručnici i vježbe</Heading>
        <DestinationGrid cards={practiceCards} columns={columns} />
      </VStack>
      <Footer onAbout={onAbout} />
    </VStack>
  );
}

export function About({ onStart, onGuide, headingRef }) {
  const wide = useMediaQuery("(min-width: 48rem)");
  const sectionPadding = wide ? 8 : 5;
  return (
    <VStack as="section" gap={10} width="100%">
      <VStack gap={6} hAlign="center" paddingBlock={wide ? 8 : 4}>
        <VStack gap={3} hAlign="center" maxWidth="48rem">
          <Heading ref={headingRef} tabIndex={-1} level={1} type="display-2" justify="center" textWrap="balance">
            O projektu
          </Heading>
          <Text as="p" type="large" justify="center" textWrap="balance">
            9A Radio škola neovisna je učilica za pripremu radioamaterskog
            ispita A i P razreda.
          </Text>
        </VStack>
        {onStart && (
          <Button label="Kreni s učenjem" variant="primary" size="lg" onClick={onStart} />
        )}
      </VStack>
      <Section variant="transparent" padding={0} paddingInline={sectionPadding}>
        <VStack gap={3} maxWidth="48rem">
          <Heading level={2}>Kako učiti?</Heading>
          <Text as="p" textWrap="pretty">
            U učenju i vježbanju nakon odgovora vidiš točan odgovor i dostupno
            objašnjenje. Pitanja možeš odabrati po području i ponavljati
            pogrešne odgovore.
          </Text>
          <Text as="p" textWrap="pretty">
            Probni ispit rješava se na vrijeme. Rezultat možeš pregledati nakon
            svakog područja i na kraju ispita.
          </Text>
          <GuideLink onClick={onGuide} />
        </VStack>
      </Section>
      <Section variant="information-panel" padding={sectionPadding}>
        <VStack gap={6}>
          <VStack gap={3} maxWidth="48rem">
            <Heading level={2}>Ispitni materijali</Heading>
            <Text as="p" textWrap="pretty">
              Pitanja, ponuđeni odgovori i oznake točnih odgovora potječu iz
              ispitnih materijala Hrvatskog radioamaterskog saveza. Objašnjenja
              upućuju na HRS-ove i druge stručne izvore.
            </Text>
            <Link href={hrs} isExternalLink isStandalone newTabLabel="(otvara se u novoj kartici)">
              Službene ispitne informacije i materijali HRS-a
            </Link>
          </VStack>
          <Grid columns={wide ? 2 : 1} gap={wide ? 8 : 6}>
            {["A", "P"].map((examClass) => (
              <List
                key={examClass}
                header={<Heading level={3}>{examClass} razred</Heading>}
                edge="flush"
                hasDividers
              >
                {materials
                  .filter(([label]) => label.startsWith(`${examClass} razred:`))
                  .map(([label, file]) => (
                    <ListItem
                      key={file}
                      label={
                        <Link
                          href={`https://www.hamradio.hr/download/${file}`}
                          isExternalLink
                          isStandalone
                          newTabLabel="(otvara se u novoj kartici)"
                        >
                          {label.slice(`${examClass} razred: `.length)}
                        </Link>
                      }
                    />
                  ))}
              </List>
            ))}
          </Grid>
        </VStack>
      </Section>
      <Section variant="transparent" padding={0} paddingInline={sectionPadding}>
        <VStack gap={3} hAlign="start">
          <Heading level={2}>Verzija aplikacije</Heading>
          <AppVersion />
        </VStack>
      </Section>
      <Footer />
    </VStack>
  );
}
