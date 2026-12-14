# Project specification

9A Radio škola is a Croatian-language learning application for the Croatian amateur radio operator examinations. It presents HRS source questions and their marked answers for classes A and P, with optional explanations and source links. The application is an independent community project and is not affiliated with HRS.

## User journeys

- Choose A or P, then switch between the study and mock-exam tabs. In study mode, choose a category and optionally a topic, question count, order, or review filter.
- In study mode, receive immediate answer feedback and a learning explanation when one is available. Practice may focus on mistakes or questions due for review.
- In mock-exam mode, navigate between questions within the active timed section. The question navigator distinguishes answered and unanswered questions and allows answers to be changed before submission. A confirmation shows the number of unanswered questions. After submission or timeout, see the section result and optionally review incorrect answers or unanswered questions separately before continuing. At the end, see the full result. A follow-up exercise can include incorrect answers or unanswered questions, and the exam result remains accessible after practice.
- Export progress and review dates for both classes to a JSON file. Preview the imported results and optionally save the current results before confirming replacement. Undo the most recent import while the backup screen is open and the saved record is unchanged.
- Resume a session and its answers after refreshing the page. Progress and preferences remain on the same browser and device.
- Read the operators' practice guide and use the callsign, Q-code, and Croatian bands and frequencies pages as searchable references and dedicated drills.
- Learn Croatian and international radio spelling with a reference table and short rounds that alternate between letters and code words.
- Open external source links in a new browser tab. Cancelling a confirmation opened from the menu returns the learner to the menu.
- Use the Gothic dark theme on a phone, tablet, or desktop browser.

## Mock-exam rules

| Class | Technical | Regulations | Operations | Pass threshold |
| --- | --- | --- | --- | --- |
| A | 40 questions, 45 minutes | 20 questions, 30 minutes | 20 questions, 30 minutes | 70% in each area |
| P | 20 questions, 30 minutes | 20 questions, 30 minutes | 20 questions, 30 minutes | 60% in each area |

The mock exam uses an independent deadline for each area. The active deadline survives a browser refresh and uses the device clock, including while the navigator or submission confirmation is open. A submitted area cannot be edited. The next area's clock starts only when the learner starts it. Unanswered questions are recorded separately. The pass threshold applies to each area, not just the total.

## Data and sources

The question bank is `data/questions.json`. Each question has a stable ID, class, category, choices, marked answer, and source provenance. Questions and choices may include images. Each question has a cited explanation and expandable details in `data/question-explanations.json`. See [CONTENT.md](CONTENT.md) for how to report and propose corrections.

Long-term progress, the active session, and selection are stored locally in the browser. There is no account or cross-device synchronization. Clearing browser storage removes the saved data. After the application and its assets have been cached, the service worker supports offline use in a secure context.

## Technology and delivery

The application uses React, Astryx with the Gothic theme, and Vite. It produces a static site that can be served under a GitHub Pages repository path. See [Development](DEVELOPMENT.md), [Design](DESIGN.md), and [Releasing](RELEASING.md).
