# Contributing

Contributions that help candidates learn and maintain the application are welcome. For questions about exam material, begin with the [HRS exam documents](https://www.hamradio.hr/kako-postati-radioamater/) and the [content guide](CONTENT.md).

## Report a problem

Describe what happened, what you expected, the steps to reproduce it, and the device and browser. Include a screenshot when it helps explain a visual issue. For a question or answer, provide its ID, the HRS PDF, page, and the exact discrepancy. Avoid including personal data in reports.

## Propose a change

1. Create a focused branch from an up-to-date `main` and make one coherent change.
2. Follow [DEVELOPMENT.md](DEVELOPMENT.md) and the repository's `AGENTS.md` guidance. Write technical comments and documentation in English; user-facing interface text and the main README are in Croatian.
3. Keep exam questions, answer options, marked answers, images, and IDs faithful to the source. Follow [CONTENT.md](CONTENT.md) for proposed content changes.
4. Run the relevant tests and `npm run build`. For interface changes, check the affected flows and narrow and wide layouts in the Gothic dark theme.
5. Open a pull request describing the problem, the change, and the checks performed. Link the issue or source evidence when applicable.

Keep changes focused. Do not include generated build output, dependencies, local scratch files, credentials, or unrelated personal data in a contribution.
