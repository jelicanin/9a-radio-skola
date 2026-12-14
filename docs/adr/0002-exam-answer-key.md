# Keep the answer key used when the mock exam started

A question bank update can change a marked answer while a learner has a saved exam. Grading against the newest bank on every reload could change a submitted result. A new exam therefore stores the marked answer for each selected question and uses that key for scoring and review.

Saving the key keeps the record smaller than a full copy of the questions and figures. It cannot preserve old wording or restore a removed choice. Sessions predating the stored key use the available bank. A fresh retake takes its key from the current bank.
