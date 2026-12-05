# Maintaining exam content

The question bank is `data/questions.json`. HRS exam PDFs are the source for questions, choices, images, and marked correct answers. The app also presents explanations with their own source references. Begin with the [HRS exam documents](https://www.hamradio.hr/kako-postati-radioamater/).

## Questions and answer keys

Preserve the original wording, answer order, source markings, and images. Do not silently correct source wording or replace an exam answer with an inferred answer. A source discrepancy should be reported with the exam class, area, question ID, PDF name, page, and the observed text or marking. Discuss a correction before changing the bank, and document its evidence in the change.

The stable `id` links a question to locally saved progress. Do not change an existing ID for a wording correction. Review the source PDF visually where colour, diagrams, or image placement matter; extracted text alone cannot establish a marked answer or verify a diagram.

## Images

Question and answer images are stored in the JSON as data URLs with descriptive alternative text. Preserve the source image and its association with the question or choice. Keep image descriptions useful to a person using a screen reader.

## Explanations

Keep learning material concise and useful. Cite the specific source and reference used for each explanation. Use HRS learning materials or another reliable source when needed; distinguish an exam answer from independently sourced context. Avoid unsupported claims and explanations that merely restate the selected answer.

The app displays embedded lessons marked `supplied-source-reviewed` or `reliable-source-reviewed`. An approved companion takes precedence when present. Its approval must match the exact reviewed record in `data/learning-companion-approvals.json`. [The build validator](../scripts/approved-companions.mjs) verifies the question, approval, and companion together. Keep drafts under `.local/` until the wording and sources are approved.

Keep the core explanation short. Use optional details for formulas, worked steps, and abbreviations. Record discrepancies explicitly and preserve the original HRS answer key. For callsign, Q-code, and band reference changes, cite the authority or operating guide for the specific entry. Distinguish licence conditions from operating recommendations.

## Checks

Run `npm test` after a change. The source-content and answer-key fixtures detect subsequent changes against recorded snapshots; a matching snapshot is not itself proof of agreement with an original PDF. After a deliberate, source-supported change to one existing question, update its content fingerprint only after review:

```sh
node scripts/update-question-baseline.mjs hrs-a-t21
```

Replace the example with the actual ID. The script updates one existing entry; answer-key changes require separate review of the answer-key fixture. Keep the source evidence with the proposed change.
