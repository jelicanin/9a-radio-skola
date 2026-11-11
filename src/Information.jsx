import React from "react";
import { Button } from "@astryxdesign/core/Button";
import { Heading } from "@astryxdesign/core/Heading";
import { HStack } from "@astryxdesign/core/HStack";
import { Grid } from "@astryxdesign/core/Grid";
import { Link } from "@astryxdesign/core/Link";
import { List, ListItem } from "@astryxdesign/core/List";
import { Section } from "@astryxdesign/core/Section";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { useMediaQuery } from "@astryxdesign/core/hooks";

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
            Postani radioamater · HRS
          </Link>
          <Link href="https://github.com/jelicanin/9a-radio-skola" isExternalLink isStandalone newTabLabel="(otvara se u novoj kartici)">
            Izvorni kod na GitHubu
          </Link>
          {onAbout && (
            <Link
              href="./o-projektu.html"
              isStandalone
              onClick={(event) => {
                if (
                  event.defaultPrevented ||
                  event.button !== 0 ||
                  event.metaKey ||
                  event.ctrlKey ||
                  event.shiftKey ||
                  event.altKey
                ) {
                  return;
                }
                event.preventDefault();
                onAbout();
              }}
            >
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

export function Landing({ onStart, onResume, onAbout }) {
  const wide = useMediaQuery("(min-width: 48rem)");
  return (
    <VStack as="section" gap={10} width="100%">
      <VStack gap={6} hAlign="center" paddingBlock={wide ? 8 : 4}>
        <img src="./icon.svg" width={wide ? 112 : 80} height={wide ? 112 : 80} alt="" />
        <VStack gap={3} hAlign="center" maxWidth="48rem">
          <Heading
            level={1}
            type="display-2"
            justify="center"
            textWrap="balance"
          >
            Postani radioamater
          </Heading>
          <Text as="p" type="large" justify="center" textWrap="balance">
            Pripremi se za radioamaterski ispit uz pitanja i odgovore iz
            ispitnih materijala Hrvatskog radioamaterskog saveza.
          </Text>
        </VStack>
        <HStack gap={3} wrap="wrap" justify="center">
          <Button
            label="Kreni s učenjem"
            variant="primary"
            size="lg"
            onClick={onStart}
          />
          {onResume && (
            <Button label="Nastavi učenje" size="lg" onClick={onResume} />
          )}
        </HStack>
      </VStack>
      <Section variant="information-panel" padding={wide ? 8 : 5}>
        <VStack gap={6}>
          <VStack gap={2}>
            <Heading level={2}>Priprema za radioamaterski ispit</Heading>
            <Text as="p" color="secondary" textWrap="pretty">
              Odaberi A ili P razred i način koji ti odgovara.
            </Text>
          </VStack>
          <Grid columns={wide ? 2 : 1} gap={wide ? 8 : 6}>
            <VStack gap={2}>
              <Heading level={3}>Uči i vježbaj</Heading>
              <Text as="p" textWrap="pretty">
                Uči po područjima i nakon svakog odgovora provjeri točan odgovor
                i dostupno objašnjenje.
              </Text>
            </VStack>
            <VStack gap={2}>
              <Heading level={3}>Probni ispit</Heading>
              <Text as="p" textWrap="pretty">
                Riješi pitanja uz vremensko ograničenje, pogledaj rezultate po
                područjima i ponovi pogreške.
              </Text>
            </VStack>
          </Grid>
        </VStack>
      </Section>
      <Section variant="transparent" padding={0}>
        <VStack gap={3} maxWidth="48rem">
          <Heading level={2}>Pitanja iz ispitnih materijala</Heading>
          <Text as="p" textWrap="pretty">
            Učilica koristi pitanja i ponuđene odgovore iz materijala Hrvatskog
            radioamaterskog saveza za A i P razred.
          </Text>
          <Link href={hrs} isExternalLink isStandalone newTabLabel="(otvara se u novoj kartici)">
            Ispitni materijali i informacije HRS-a
          </Link>
        </VStack>
      </Section>
      <Footer onAbout={onAbout} />
    </VStack>
  );
}

export function About({ onStart }) {
  const wide = useMediaQuery("(min-width: 48rem)");
  return (
    <VStack as="section" gap={10} width="100%">
      <VStack gap={6} hAlign="center" paddingBlock={wide ? 8 : 4}>
        <VStack gap={3} hAlign="center" maxWidth="48rem">
          <Heading level={1} type="display-2" justify="center" textWrap="balance">
            O projektu
          </Heading>
          <Text as="p" type="large" justify="center" textWrap="balance">
            9A Radio škola neovisna je učilica za pripremu radioamaterskog
            ispita A i P razreda.
          </Text>
        </VStack>
        <Button
          label="Kreni s učenjem"
          variant="primary"
          size="lg"
          onClick={onStart}
        />
      </VStack>
      <Section variant="transparent" padding={0}>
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
        </VStack>
      </Section>
      <Section variant="information-panel" padding={wide ? 8 : 5}>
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
      <Footer />
    </VStack>
  );
}
