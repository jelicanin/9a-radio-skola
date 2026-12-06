# Interface design

The app uses Astryx Core with the local radio theme extending Gothic. Read the Astryx block in [AGENTS.md](../AGENTS.md) for the toolchain rules. Check component props and patterns with the installed version, for example `npx --no-install astryx component Selector` or `npx --no-install astryx docs layout`. Use the [Astryx component gallery](https://astryx.atmeta.com/components) for examples.

## Layout and controls

- Keep the existing Astryx page shell. Give a page one shared content width across its tabs. Use a single column on narrow screens and place secondary content alongside it when both columns have usable space.
- Use one primary action per task. Use tabs for distinct views, segmented controls for short mutually exclusive choices, radio lists when all options need to be visible, and selectors when compactness or longer option text matters.
- Start with Astryx component props and semantic tokens. Define shared visual variants in `src/themes/radio/radioTheme.ts`. Put app-specific responsive rules in `src/ui.css` only when component props or theme variants do not cover the behavior.

## Established patterns

- The homepage links directly to study, the mock exam, operators' practice, and the reference and practice pages. Return learners to saved work or confirm before replacing it.
- The reference pages use Astryx tables at every width. Keep essential data in readable rows, keep Q-codes on one line, and allow long callsign prefixes to wrap in full. On narrow phones the band table keeps the frequency and band designation on the same row, with the permitted classes and short description underneath and maximum power in the details.
- The radio spelling table fills the shared content width. Below `32rem`, the letter header stays on one line, rows without a details control give that space to EN, and only the Croatian entry for Ž may wrap. At wider viewports, HR uses four `--spacing-12` units plus `--spacing-8` to fit documented alternatives and keep the code words close.
- Use the shared quiet question mark for optional details. Keep its accessible label and expanded state. Align expanded table content with the first data column, use one background for the open row and its details, and place the divider after the expanded content when another row follows. Keep sources in their reference tabs.
- In study and submitted-answer review, start with the answer and a brief explanation. Use the shared disclosure for optional worked steps, terms, and sources. During the active mock exam, show selection without revealing the answer.

## Visual review

Check the affected route and states on local Vite. Verify narrow phone portrait from 320 CSS px, phone landscape, and a wide screen. Check keyboard focus, touch targets, text wrapping, and horizontal overflow. Capture current screenshots for visual review when the rendering changes. Use [Development](DEVELOPMENT.md) for build and Astryx checks.
