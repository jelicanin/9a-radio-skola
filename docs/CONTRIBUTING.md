# Contributing

Check the [project scope](../SCOPE.md) before proposing a feature. For questions about exam material, begin with the [HRS exam documents](https://www.hamradio.hr/kako-postati-radioamater/) and the [content guide](CONTENT.md).

## Report a problem

Describe what happened, what you expected, the steps to reproduce it, and the device and browser. Include a screenshot when it helps explain a visual issue. Avoid personal data and browser storage exports.

- **Exam behavior** — Include the class, area, time remaining and whether you reloaded, went offline or used another tab. Say whether the discrepancy appeared at submission, in the final result or after follow-up practice.
- **Source correction** — Include the question ID, HRS PDF, page and the exact wording or marking that differs from the app.
- **Explanation correction** — Identify the sentence, give the proposed correction and cite the relevant source. If the explanation conflicts with the marked answer, describe the conflict separately.

## Propose a change

For changes to study or mock exams, start with the [glossary](../GLOSSARY.md) and [exam rules](PROJECT.md#mock-exam-rules). Describe one concrete example a reviewer can repeat. For instance, submit an area with one wrong answer and one blank. The result should show one mistake and one unanswered question, each in its own review list.

1. Create a focused branch from an up-to-date `main` and make one coherent change.
2. Follow [Development](DEVELOPMENT.md) and [repository guidance](../AGENTS.md). Use English for technical writing, commit messages, and pull requests. Use standard Croatian for the interface and main README.
3. Keep exam questions, answer options, marked answers, images, and IDs faithful to the source. Follow [CONTENT.md](CONTENT.md) for proposed content changes.
4. Run the relevant [checks](DEVELOPMENT.md#checks). For interface changes, follow the [design review checklist](DESIGN.md#visual-review) before requesting review.
5. Follow the [pull request template](../.github/PULL_REQUEST_TEMPLATE.md). Show the same example before and after the change. List checks run on the proposed branch and any gaps. Describe affected workflows, how to recover and which data changes would survive a revert. Link the issue or source evidence when applicable.

Keep changes focused. Do not include generated build output, dependencies, local scratch files, credentials, or unrelated personal data in a contribution.
