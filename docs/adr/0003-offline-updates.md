# Keep an active session on a consistent offline build

An open tab may still need a question bank or an explanation from an earlier build. Immediately replacing cached files on update could break review even after the learner has finished an area. The app ties the bank to its content hash, precaches the build and defers automatic reload while work is in progress.

An older cache can occupy space until open clients can be matched to their builds. This cost preserves offline access while the learner finishes a session.
