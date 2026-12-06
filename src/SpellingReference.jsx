import React, { useState } from "react";
import { IconButton } from "@astryxdesign/core/IconButton";
import { Table, TableBody, TableCell, TableHeader, TableHeaderCell, TableRow } from "@astryxdesign/core/Table";
import { Text } from "@astryxdesign/core/Text";
import { VisuallyHidden } from "@astryxdesign/core/VisuallyHidden";
import { VStack } from "@astryxdesign/core/VStack";
import { MoreDetailsIcon } from "./MoreDetailsIcon.jsx";

export function SpellingReference({ rows }) {
  const [expandedLetter, setExpandedLetter] = useState(null);

  return (
    <Table aria-label="Hrvatsko i međunarodno slovkanje" density="compact" className="expandable-reference-table mobile-reference-table spelling-reference-table">
      <colgroup>
        <col style={{ width: "calc(var(--spacing-12) + var(--spacing-3))" }} />
        <col />
        <col />
        <col style={{ width: "calc(var(--spacing-12) + var(--spacing-3))" }} />
      </colgroup>
      <TableHeader>
        <TableRow>
          <TableHeaderCell scope="col">Slovo</TableHeaderCell>
          <TableHeaderCell scope="col" aria-label="Hrvatsko slovkanje">HR</TableHeaderCell>
          <TableHeaderCell scope="col" aria-label="Međunarodno slovkanje">EN</TableHeaderCell>
          <TableHeaderCell scope="col"><VisuallyHidden>Detalji</VisuallyHidden></TableHeaderCell>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map(({ id, hr, en, details }) => {
          const expanded = expandedLetter === id;
          const detailsId = `spelling-details-${id}`;
          return (
            <React.Fragment key={id}>
              <TableRow data-record-expanded={expanded}>
                <TableHeaderCell scope="row"><Text type="large" size="xl" weight="bold">{id}</Text></TableHeaderCell>
                <TableCell>{hr}</TableCell>
                <TableCell>{en ?? "—"}</TableCell>
                <TableCell className="reference-details-toggle">
                  {details && (
                    <IconButton
                      label={`${expanded ? "Sakrij" : "Prikaži"} detalje za ${id}`}
                      icon={<MoreDetailsIcon />}
                      variant="ghost"
                      style={{ minHeight: "var(--spacing-11)", minWidth: "var(--spacing-11)" }}
                      aria-expanded={expanded}
                      aria-controls={expanded ? detailsId : undefined}
                      onClick={() => setExpandedLetter(expanded ? null : id)}
                    />
                  )}
                </TableCell>
              </TableRow>
              {expanded && (
                <TableRow id={detailsId} data-record-expanded="true">
                  <TableCell colSpan={4} className="reference-expanded">
                    <VStack paddingBlock={2}><Text as="p">{details}</Text></VStack>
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
