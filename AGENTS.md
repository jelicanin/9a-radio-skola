# AGENTS.md

## Work in this repository

Verify the checkout and branch. Preserve unrelated work and leave the diff visible for review. Keep private notes and local test artifacts out of version control.

Use standard Croatian for the UI and README, and English for technical writing, commits and PRs. Obtain separate explicit approval for each Git or publication action.

## Choose the relevant guide

- For a feature request or a bug report, check [Scope](SCOPE.md) and [Contributing](docs/CONTRIBUTING.md).
- For exam rules, study or progress, read [Project](docs/PROJECT.md) and the [glossary](GLOSSARY.md). Before changing scoring, persistence or offline behavior, check the [decisions](docs/DEVELOPMENT.md#architecture-decisions).
- Before editing questions, explanations or references, read [Content](docs/CONTENT.md). Preserve HRS IDs, wording, choice order, marked answers and figures.
- For UI changes, read [Design](docs/DESIGN.md) and follow the Astryx block below. Show narrow and wide screenshots of the affected flow for approval before moving on.
- Before release work, read [Releasing](docs/RELEASING.md).

## Verify the change

Follow [Development](docs/DEVELOPMENT.md#checks). Report the behavior verified, the checks run and any gaps.

The installed Astryx CLI maintains the block below. Keep project guidance outside the markers. See the [Astryx CLI guide](https://astryx.atmeta.com/docs/cli) for the documentation and upgrade workflow.

<!-- ASTRYX:START -->
Astryx v0.7.23 · 178 components
CLI: run every command as `npx astryx <cmd>` (shown below as `astryx ...`).

SETUP (once, in app entry e.g. main.tsx) — without these, components render unstyled:
  import "@astryxdesign/core/reset.css";
  import "@astryxdesign/core/astryx.css";

WORKFLOW — start every page from a template, never from scratch:
1. `astryx build "<idea>"` — names the template to scaffold from and the parts it lacks.
2. `astryx template <name> <path>` — scaffold it; keep its frame, gap and padding; replace the content.
3. `astryx component <Name>` to read props before using one; `astryx template <Block>` prints a block example to read for a part it lacks. Astryx names differ from other libraries: buttons, badges, tokens and tabs take their text in `label` (Text, Heading and Link take children), booleans start with `is` or `has` (`isOpen`, `isDisabled`), and every input takes `value` and `onChange`.
Changing an existing page? Keep it: skip step 2 and add components inside its sections; read a block example when it helps.
Before you deliver a build, run `astryx doctor --built <dir>`; don't deliver it if it fails.
When asked to share a page as one file, run `astryx experimental export <page.tsx>`: the file opens anywhere and its controls work; `--reverse` gets the source back.

RULES:
- No <div> — components handle all layout and spacing.
- Read `astryx docs layout` before changing a template's frame.
- Dense data = rows (Table, List/Item), not Card-wrapped lists. Badge = counts only.
- Style with component props first, then tokens (var(--color-*|--spacing-*|--radius-*)). No raw hex/px. No StyleX/Tailwind compiler here — don't use xstyle/utility classes directly. Some templates use StyleX and need a compiler plugin; see `astryx docs styling-overview`.
- Palettes and custom colors go through the theme, never :root overrides; so does a denser or roomier app, never gap and padding changes page by page. A change to one kind of part (the sidebar, its selected item, the gaps in a form) is a theme change too, not props on one page. Run `astryx theme add <slug>` to import; in code, extend an imported theme to customize it; `theme eject <slug>` only forks source. See `astryx docs theme`.
- SELF-CHECK: re-read the file; replace any raw <div>/<span>, imported .css/@apply, or hardcoded #hex/px with the component or a token.

`astryx help` lists every command. Key ones beyond the workflow:
  search "<query>"   find any component / hook / doc / template
  discover <words>   integrations you could add
  docs <topic>       getting-started, principles, tokens, theme … (`astryx docs` lists all)
  docs cli           commands and API reference
  docs authoring     build an integration package, and every field it holds
  upgrade --from <old version> --apply   run after a dependency bump
To remove this block, run `astryx init --remove-agents`, which removes it from the agent files at the project root and in the folder you run it in; from any other file it leaves, delete everything from ASTRYX:START to ASTRYX:END.
<!-- ASTRYX:END -->
