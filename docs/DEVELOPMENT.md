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
- `src/exam-session.mjs`: exam follow-up and result restoration.
- `src/themes/radio/radioTheme.ts` and `src/ui.css`: radio theme source and app-specific styles.
- `engine.mjs`: selection, scoring, progress, timing, image access, and lesson selection.
- `data/`: question bank, reviewed learning material, and reference datasets.
- `tests/`: Node tests and fixtures.
- `scripts/`: build, release, and reviewed content maintenance utilities.

Use [Design](DESIGN.md) for component and layout decisions, [Content](CONTENT.md) for material and source changes, and [Project](PROJECT.md) for behavior and exam rules.

## Persistence and offline behavior

Progress, selection, and the active session use browser local storage scoped to the site's origin. Multiple tabs can stay open. Web Locks serialize saved session and progress writes, revision checks reject stale writes, and storage events synchronize session and progress across tabs. If a browser cannot safely save updates, learning continues in memory. A mock-exam deadline uses the device clock and continues after reload when the session is saved.

The PWA can apply an update automatically on the homepage when it is safe to reload. The menu also offers **Provjeri ažuriranje**. Updates defer during active learning or a timed exam, an active topic drill, a confirmation dialog, or when reloading would lose unsaved work. The production version shown in the menu comes from the release tag. The service worker uses a separate build fingerprint and the build points to a content-versioned question bank.

Use the built preview for offline and update checks. Service workers require HTTPS or a trusted loopback origin. Load the app online once before checking offline reload. External source links require a connection.

## Checks

```sh
npm test
npm run build
npx --no-install astryx doctor --built dist
npx --no-install playwright install chromium --only-shell
npm run test:browser
```

The [CI workflow](../.github/workflows/ci.yml) runs these checks for pull requests and pushes to `main`. Use `npx --no-install astryx doctor` for source and instruction checks without rebuilding. For publication and recovery, see [Releasing](RELEASING.md).
