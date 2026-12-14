import React, { useEffect, useRef, useState } from "react";
import { Banner } from "@astryxdesign/core/Banner";
import { Button } from "@astryxdesign/core/Button";
import { InternationalizationProvider } from "@astryxdesign/core/i18n";
import { FileInput } from "@astryxdesign/core/FileInput";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";
import { createBackup, readBackup } from "./progress-backup.mjs";

const backupLabels = {
  hr: {
    "@astryx.button.loading": "Učitavanje",
    "@astryx.spinner.loading": "Učitavanje",
    "@astryx.fileInput.dropHint": "Ispusti datoteku ovdje",
    "@astryx.fileInput.errorInvalidType": "Odaberi JSON datoteku umjesto datoteke „{fileName}”.",
    "@astryx.fileInput.fileSelected": "Odabrana je datoteka „{fileName}”.",
    "@astryx.fileInput.clearLabel": "Poništi odabir datoteke",
  },
};

async function saveFile(file) {
  const files = [file];
  if (navigator.share && navigator.canShare?.({ files })) {
    try {
      await navigator.share({ files });
      return;
    } catch (error) {
      if (error.name === "AbortError") return;
    }
  }
  const link = document.createElement("a");
  link.download = file.name;
  link.href = URL.createObjectURL(file);
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
}

function Summary({ title, progress }) {
  const items = Object.values(progress);
  const total = field => items.reduce((sum, item) => sum + item[field], 0);
  return (
    <VStack gap={1}>
      <Text as="p" weight="semibold">{title}</Text>
      <Text as="p" type="supporting">
        Pitanja {items.length} · Točno {total("correct")} · Netočno {total("incorrect")}
      </Text>
    </VStack>
  );
}

export function ProgressBackup(props) {
  return (
    <InternationalizationProvider locale="hr" overrides={backupLabels}>
      <BackupPanel {...props} />
    </InternationalizationProvider>
  );
}

function BackupPanel({ state, questions, storageError, partialProgress, restore }) {
  const [preview, setPreview] = useState(null);
  const [undo, setUndo] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);
  const panel = useRef(null);
  const hasProgress = Object.keys(state.progress).length > 0;
  const stale = preview && preview.expected !== state;
  const canUndo = undo && state.progress === undo.imported && state.revision === undo.revision;

  useEffect(() => {
    panel.current.focus();
    panel.current.scrollIntoView({ block: "nearest" });
  }, [preview]);

  async function exportFile() {
    setMessage(null);
    setBusy(true);
    try {
      await saveFile(createBackup(state.progress, questions));
    } catch {
      setMessage({ status: "error", title: "Kopiju nije moguće izvesti. Napredak nije promijenjen." });
    } finally {
      setBusy(false);
    }
  }

  async function selectFile(file) {
    if (!file) return;
    setMessage(null);
    setBusy(true);
    try {
      const copy = await readBackup(file, questions);
      setPreview({ ...copy, expected: state });
    } catch {
      setMessage({ status: "error", title: "Odaberi valjanu JSON kopiju napretka iz ove aplikacije." });
    } finally {
      setBusy(false);
    }
  }

  async function confirmImport() {
    setBusy(true);
    const result = await restore(preview.expected, preview.progress);
    setPreview(null);
    setBusy(false);
    if (result === "saved") {
      setUndo({
        previous: preview.expected.progress,
        imported: preview.progress,
        revision: preview.expected.revision + 1,
      });
    } else {
      setMessage({ status: "error", title: result === "changed"
        ? "Napredak se promijenio. Ponovno odaberi kopiju."
        : "Uvoz nije uspio. Postojeći napredak je sačuvan." });
    }
  }

  async function undoImport() {
    if (!canUndo || busy) return;
    setBusy(true);
    const result = await restore(state, undo.previous);
    setBusy(false);
    if (result === "saved") {
      setUndo(null);
      setMessage({ status: "success", title: "Vraćen je prethodni napredak." });
    } else {
      setMessage({ status: "error", title: result === "changed"
        ? "Napredak se promijenio. Uvoz se više ne može poništiti."
        : "Poništavanje nije uspjelo. Uvezeni napredak je sačuvan." });
    }
  }

  return (
    <section ref={panel} tabIndex={-1} aria-label="Sigurnosna kopija napretka">
      <VStack gap={4}>
        {partialProgress && (
          <Banner status="warning" role="alert" title="Dio napretka nije moguće pročitati."
            description="Prikaz i izvoz uključuju samo čitljive rezultate. Izvorni zapis ostaje na uređaju." />
        )}
        <Summary title="Na ovom uređaju" progress={state.progress} />
        {message && <Banner {...message} role={message.status === "error" ? "alert" : "status"} />}
        {preview ? (
          <VStack gap={3}>
            <Summary title={`Kopija od ${new Date(preview.createdAt).toLocaleString("hr-HR", {
              dateStyle: "medium", timeStyle: "short",
            })}`} progress={preview.progress} />
            <Text as="p" role="status">
              {stale ? "Napredak se promijenio. Ponovno odaberi kopiju." :
                hasProgress ? "Uvoz će zamijeniti napredak za oba razreda. Trenutačna vježba ili ispit ostaju sačuvani." :
                  "Uvest će se rezultati i raspored ponavljanja iz kopije."}
            </Text>
            {hasProgress && !stale && (
              <Button label="Izvezi postojeći napredak" onClick={exportFile} isDisabled={busy} />
            )}
            <Button label={hasProgress ? "Zamijeni napredak" : "Uvezi napredak"}
              variant={hasProgress ? "destructive" : "primary"} onClick={confirmImport}
              isLoading={busy} isDisabled={Boolean(stale || storageError)} />
            <Button label="Odustani" onClick={() => setPreview(null)} isDisabled={busy} />
          </VStack>
        ) : (
          <>
            {canUndo && (
              <VStack gap={2}>
                <Banner status="success" role="status" title="Napredak je uvezen i spremljen na uređaju."
                  description="Uvoz možeš poništiti dok je ovaj prikaz otvoren i podaci se ne promijene." />
                <Button label="Poništi uvoz" onClick={undoImport} isDisabled={busy || storageError} />
              </VStack>
            )}
            <VStack gap={2}>
              <Heading level={3}>Izvoz</Heading>
              <Text as="p" type="supporting">
                Kopija sadrži rezultate i raspored ponavljanja za oba razreda. Otvorena vježba ili ispit ostaju na uređaju.
              </Text>
              {!hasProgress && !partialProgress && <Text as="p" type="supporting">Još nema rezultata za izvoz.</Text>}
              <Button label="Izvezi kopiju" variant="primary" onClick={exportFile}
                isDisabled={busy || !hasProgress} />
            </VStack>
            {storageError ?
              <Banner status="warning" title="Uvoz nije dostupan dok uređaj ne može spremiti napredak." /> :
              <FileInput label="Uvoz" placeholder="Odaberi kopiju" value={null} onChange={selectFile}
                accept=".json,application/json" isDisabled={busy}
                description="Odaberi JSON datoteku za pregled prije uvoza."
                controlStyle={{ minHeight: "var(--spacing-11)" }} width="100%" />}
          </>
        )}
      </VStack>
    </section>
  );
}
