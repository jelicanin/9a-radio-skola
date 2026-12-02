import React, { useState } from "react";
import { Banner } from "@astryxdesign/core/Banner";
import { Heading } from "@astryxdesign/core/Heading";
import { HStack } from "@astryxdesign/core/HStack";
import { Icon } from "@astryxdesign/core/Icon";
import { Link } from "@astryxdesign/core/Link";
import { MetadataList, MetadataListItem } from "@astryxdesign/core/MetadataList";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { DetailsDisclosure } from "./DetailsDisclosure.jsx";

export function QuestionLesson({ lesson, figureDescription }) {
  const [isOpen, setIsOpen] = useState(false);
  const [firstParagraph, ...additionalParagraphs] = lesson.paragraphs ?? [];
  const summary = lesson.summary ?? firstParagraph;
  const steps = lesson.steps ?? [];
  const terms = lesson.terms ?? [];
  const details = lesson.detail ? [...additionalParagraphs, lesson.detail] : additionalParagraphs;
  const hasDetails = figureDescription || steps.length > 0 || terms.length > 0 || details.length > 0;
  const source = typeof lesson.source === "string"
    ? { url: lesson.source, reference: lesson.sourceReference }
    : lesson.source;

  return (
    <VStack gap={4} paddingBlockStart={1}>
      {lesson.discrepancy && (
        <Banner status="warning" title="Napomena o ispitnom odgovoru" description={lesson.discrepancy} />
      )}
      <VStack gap={3}>
        <HStack gap={2} vAlign="center">
          <Icon icon="info" size="md" color="accent" />
          <Heading level={3}>Zašto?</Heading>
        </HStack>
        <Text as="p">{summary}</Text>
        {lesson.formula && (
          <Text as="p" type="large" weight="bold" hasTabularNumbers>{lesson.formula}</Text>
        )}
      </VStack>
      {hasDetails && (
        <DetailsDisclosure
          label={isOpen ? "Sakrij detalje" : "Saznaj više"}
          isOpen={isOpen}
          onOpenChange={setIsOpen}
        >
          {figureDescription && (
            <VStack gap={2}>
              <Heading level={4}>Prikazi u odgovorima</Heading>
              <Text as="p">{figureDescription}</Text>
            </VStack>
          )}
          {steps.length > 0 && (
            <VStack gap={2}>
              <Heading level={4}>Korak po korak</Heading>
              <VStack
                as="ol"
                gap={2}
                paddingInlineStart={6}
                style={{ listStyle: "decimal outside" }}
              >
                {steps.map((step) => (
                  <li key={step}><Text>{step}</Text></li>
                ))}
              </VStack>
            </VStack>
          )}
          {terms.length > 0 && <VStack gap={2}>
            <Heading level={4}>Pojmovi u ovom pitanju</Heading>
            <MetadataList label={{ position: "start", width: "fit-content(32%)" }}>
              {terms.map(([term, definition]) => (
                <MetadataListItem
                  key={term}
                  label={term}
                  style={{
                    fontWeight: "var(--font-weight-semibold)",
                    color: "var(--color-text-primary)",
                  }}
                >
                  <Text>{definition}</Text>
                </MetadataListItem>
              ))}
            </MetadataList>
          </VStack>}
          {details.map((paragraph, index) => <Text key={index} as="p">{paragraph}</Text>)}
        </DetailsDisclosure>
      )}
      {source?.url && <Link
        href={source.url}
        isExternalLink
        isStandalone
        newTabLabel="(otvara se u novoj kartici)"
      >
        {source.reference || "Izvor"}
      </Link>}
    </VStack>
  );
}
