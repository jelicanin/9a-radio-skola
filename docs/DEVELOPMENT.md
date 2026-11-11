# Development

## Setup

Use Node.js 22.13 or newer and npm. The CI workflows use the exact Node.js version specified in `.github/workflows/`.

```sh
npm ci
npm run dev
```

The development server binds to `127.0.0.1`. For a local production build and preview:

```sh
npm test
npm run build
npm run preview
```

`npm run build` runs Vite and then `scripts/prepare-dist.mjs`. The output is `dist/`, including the question bank, icons, web manifest, font license, and a service worker with a content-derived cache version. `dist/`, `node_modules/`, browser artifacts, and `.local/` are ignored by Git.

## Structure

- `src/main.jsx`: React interface and session orchestration.
- `src/exam-session.mjs`: exam follow-up and result restoration.
- `src/ui.css`: app-specific responsive and state styles, using Astryx tokens.
- `src/astryx-themes.js`: CLI-generated Astryx theme registration.
- `engine.mjs`: selection, scoring, progress, timing, image access, and lesson selection.
- `data/questions.json`: question bank and learning material.
- `tests/`: Node tests and fixtures.
- `scripts/`: build, release, and reviewed content maintenance utilities.

The app uses React 19, Vite, Astryx components and the Gothic theme. Follow `AGENTS.md` and the Astryx CLI documentation when changing the interface. Preserve responsive behavior and check the dark appearance. Changes to the source bank follow [CONTENT.md](CONTENT.md).

The Astryx-generated theme module imports the built theme and font stylesheets
as required by the production theme setup. The app stylesheet provides image
sizing and answer states that are not exposed as Astryx component props.
Heading sizing is defined in the Astryx theme. The built-output doctor checks
the compiled application; use the source check when reviewing component usage.

## Persistence and offline behavior

Progress, selection, and the active session are stored in browser local storage. They are scoped to the site's origin and are not synchronized between browsers or devices. The Web Locks API allows one tab per origin to modify the session; another tab waits until the active tab closes. A secure context and browser support for Web Locks are required. Changing the domain changes the origin; saved progress is not automatically moved. A mock-exam deadline is based on the device clock and continues after reload.

PWA updates wait until pages controlled by the previous service worker close. The active worker retains caches needed by identified open pages and conservatively retains old caches when a page cannot report its version. It removes unused application caches when a compatible page opens or becomes active; a cache lock prevents cleanup during an installation. Browsers without Web Locks retain old caches rather than deleting them unsafely.

Service workers require a secure context: HTTPS or localhost. Open the app online once to cache it before testing offline reload. Reopening existing tabs may be necessary for an updated worker to take control. Source links require a connection.

## Checks

```sh
npm test
npm run build
npx astryx doctor --built dist
```

The CI workflow runs these checks for pull requests and pushes to `main`. The separate Pages workflow runs checks and publishes a selected stable tag when manually dispatched. For releases and recovery, see [RELEASING.md](RELEASING.md).
