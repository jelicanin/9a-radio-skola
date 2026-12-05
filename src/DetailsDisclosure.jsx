import React from "react";
import { Collapsible } from "@astryxdesign/core/Collapsible";
import { Divider } from "@astryxdesign/core/Divider";
import { HStack } from "@astryxdesign/core/HStack";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { MoreDetailsIcon } from "./MoreDetailsIcon.jsx";

export function DetailsDisclosure({ label, isOpen, onOpenChange, showEndDivider = true, contentMaxWidth, children }) {
  return (
    <VStack gap={2}>
      <Divider />
      <Collapsible
        className={isOpen ? "details-disclosure-open" : undefined}
        isOpen={isOpen}
        onOpenChange={onOpenChange}
        trigger={
          <HStack as="span" gap={2} minHeight="var(--spacing-11)" vAlign="center">
            <MoreDetailsIcon />
            <Text type="inherit" weight="semibold">{label}</Text>
          </HStack>
        }
      >
        <VStack gap={4} maxWidth={contentMaxWidth} paddingBlockEnd={3} paddingInlineStart={3}>
          {children}
        </VStack>
      </Collapsible>
      {showEndDivider && <Divider />}
    </VStack>
  );
}
