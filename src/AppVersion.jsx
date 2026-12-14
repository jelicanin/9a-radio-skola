import React, { useState } from "react";
import { Link } from "@astryxdesign/core/Link";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";

function loadedVersion() {
  const meta = name => document.querySelector(`meta[name="${name}"]`)?.content;
  const build = meta("app-cache-version");
  const release = meta("app-release-version");
  const version = release ?? meta("app-candidate-version");
  if (!build) return { title: "Razvojna verzija" };
  if (!version && !meta("app-staging")) {
    return { title: `Testni build ${build}` };
  }

  const title = version ? `Verzija ${version}` : "Predizdanje";
  return {
    title,
    build,
    notes: release && meta("app-release-notes") === `v${release}` &&
      `https://github.com/jelicanin/9a-radio-skola/releases/tag/v${release}`,
  };
}

export function AppVersion({ updateMessage }) {
  const [{ title, build, notes }] = useState(loadedVersion);
  return (
    <VStack gap={2}>
      <VStack gap={1}>
        <Text as="p" type={build ? "label" : "supporting"} color={build ? "primary" : "secondary"}>
          {title}
        </Text>
        {build && (
          <Text as="p" type="supporting" color="secondary">
            Build {build.slice(0, 8)}
          </Text>
        )}
        {updateMessage && <Text as="p" type="supporting" role="status">{updateMessage}</Text>}
      </VStack>
      {notes && (
        <Link href={notes} isExternalLink isStandalone newTabLabel="(otvara se u novoj kartici)">
          Što je novo
        </Link>
      )}
    </VStack>
  );
}
