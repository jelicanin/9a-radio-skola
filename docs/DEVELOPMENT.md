# Development

## Setup

Use npm and the Node.js version pinned in the [CI workflow](../.github/workflows/ci.yml). That version is the baseline for reproducing CI locally.

```sh
npm ci
npm run dev
```

The Vite development server binds to `127.0.0.1`. Use it for routine checks. For a local production build and preview:

```sh
npm run build
npm run preview
```

`npm run build` runs Vite and then `scripts/prepare-dist.mjs`. The output is `dist/`, including the question bank, icons, web manifest, font license, and a service worker with a content-derived cache version. `dist/`, `node_modules/`, browser artifacts, and `.local/` are ignored by Git.

## Version display

The menu and About page read the loaded document. An unpackaged Vite session shows a development label. A normal build shows its full 16-character test ID. Staging and stable builds show the first eight characters of the build ID. The identifier covers asset paths, content and generated worker behavior. It is independent of the build time.

For a local staging rehearsal, use `RADIO_SCHOOL_STAGING=1 npm run build`. Optionally set `RADIO_SCHOOL_CANDIDATE=0.3.0-rc.1` in the same command to simulate a candidate. Keep both variables unset for stable releases. The [release procedure](RELEASING.md) requires a stable tag matching both manifests.

A stable build includes a link to public notes only when `RADIO_SCHOOL_RELEASE_NOTES_TAG` matches `RADIO_SCHOOL_RELEASE_TAG`. The Pages workflow passes the confirmed tag after manual verification. The app makes no request to check for notes.

A waiting worker can report its proposed version separately. Older workers use a generic update message. The pending label survives an offline check. A successful online check refreshes the waiting worker before activation, including when a release was withdrawn. If the first registration fails, retry from the menu without reloading. The loaded version changes only after reloading the document. Check the same installed scope through a failed download, deferred activation during an exam and offline restart. Verify that progress and answers remain intact.

## Structure

- `src/main.jsx`: React interface and session orchestration.
- `src/navigation.mjs`: application routes.
- `src/RadioPractice.jsx`, `src/BandsReference.jsx`, and `src/OperatingGuide.jsx`: reference, practice, and guide views.
- `src/BandPropagation.jsx` and `src/PropagationDiagram.jsx`: the nine-band lesson and shared illustrations. `src/band-propagation.mjs` derives licence intervals from the band reference and calculates the simplified MUF example.
- `src/learning-session.mjs` applies study filters, starts and validates sessions, records answers and assembles results.
- `src/exam-session.mjs` handles area navigation, submission, review and the return from follow-up practice.
- `src/session-lock.mjs` coordinates writes across tabs.
- `src/learning-store.mjs` reads current and legacy browser data, synchronizes changes and handles failures in memory.
- `src/themes/radio/radioTheme.ts` and `src/ui.css`: radio theme source and app-specific styles.
- `engine.mjs`: selection, scoring, progress, timing, image access, and lesson selection.
- `data/`: question bank, reviewed learning material, and reference datasets.
- `tests/`: Node tests and fixtures.
- `scripts/`: build, release, and reviewed content maintenance utilities.

Use [Design](DESIGN.md) for component and layout decisions, [Content](CONTENT.md) for material and source changes, and [Project](PROJECT.md) for behavior and exam rules.

## Architecture decisions

- [Save the session and progress together](adr/0001-local-learning-state.md)
- [Keep the original exam answer key](adr/0002-exam-answer-key.md)
- [Keep an active session on a consistent offline build](adr/0003-offline-updates.md)

## Persistence and offline behavior

Progress, selection, and the active session use browser local storage scoped to the site's origin. Multiple tabs can stay open. Web Locks serialize saved session and progress writes, revision checks reject stale writes, and storage events synchronize session and progress across tabs. If a browser cannot safely save updates, learning continues in memory. A mock-exam deadline uses the device clock and continues after reload when the session is saved.

The store resolves session and progress independently, preferring the current record, then the previous combined format, then the older separate keys. An explicit empty progress object represents a reset. The next successful change saves the combined record. If a key is unreadable or an attempt has invalid counts, the app keeps the original data untouched and continues in memory. The backup screen identifies partial results when it omits damaged attempts.

**Izbornik → Sigurnosna kopija** exports a local JSON file with per-question results and review schedules across both classes. An open session and preferences stay on the device. The import preview checks the format, schema version, timestamp and all question records against the loaded bank. A learner can export current results from the preview before replacing them. A confirmed restore replaces progress in one revision-checked write. The open backup panel retains one undo in memory until the next saved change or the panel closes. Undo uses the same revision check and preserves the session. For recovery after closing the panel or reloading, import the earlier exported file. A stale preview, unsupported file, or failed write leaves existing results intact. Use synthetic data for round trips and keep personal exports out of reports and fixtures.

The PWA can apply an update automatically on the homepage when it is safe to reload. The menu also offers **Provjeri ažuriranje**. Updates defer during active learning or a timed exam, an active topic drill, a backup or confirmation dialog, or when reloading would lose unsaved work. The production version shown in the menu comes from the release tag. The service worker uses a separate build fingerprint and the build points to a content-versioned question bank.

The worker verifies SHA-256 digests for reused files and fresh downloads, including the final HTML after build ID injection. The root and index page must serve identical bytes. To test recovery, serve a missing script, an HTML fallback with status 200 and a stale script during separate updates. Check that the previous exam still opens offline after each failure, then retry with the correct files.

Use the built preview for offline and update checks. Service workers require HTTPS or a trusted loopback origin. Load the app online once before checking offline reload. External source links require a connection.

The build removes insignificant whitespace from the question bank before hashing it. During installation, the service worker checks earlier cached assets from the same scope against the new build's SHA-256 digests. It fetches HTML, missing files and changed assets again. A failed installation leaves the active cache available.

## Checks

For a bug fix, first run a focused test that reproduces the reported behavior. Exercise the same interface a caller uses. Choose expected results from the [exam rules](PROJECT.md#mock-exam-rules), source evidence or a worked example. Verify the same case after the fix.

This focused suite covers scoring, area submission and follow-up practice.

```sh
node --test tests/engine.test.mjs tests/exam-*.test.mjs tests/learning-*.test.mjs tests/session-lock.test.mjs
```

Run `node --test tests/architecture.test.mjs` to check imports and browser access in the learning modules and React views. Run `node --test tests/service-worker.test.mjs tests/question-bank-build.test.mjs` for offline changes.

### Full local checks

Exercise browser behavior against a fresh build.

```sh
npm test
npm run build
npx --no-install astryx doctor --built dist
npx --no-install playwright install chromium --only-shell
npm run test:browser
```

The browser suite uses the last build in `dist/`. Rebuild after changing application code. To repeat the mock exam flows alone, use `npm run test:browser -- mock-exam`. These checks cover expiry, offline reload, two tabs and returning from follow-up practice.

The [CI workflow](../.github/workflows/ci.yml) runs the full checks for pull requests and pushes to `main`. Use `npx --no-install astryx doctor` for source and instruction checks without rebuilding. For publication and recovery, see [Releasing](RELEASING.md).
