# Save the session and progress together on the learner's device

A learner can reload during a timed exam or open a second tab while an answer is being saved. Separate writes could leave a submitted area without its attempts, or count those attempts again on recovery. We keep the session and progress in one versioned browser record, serialize writes with Web Locks and reject stale revisions.

This keeps practice available without an account or a connection. Progress stays on one browser and origin. When safe writes are unavailable, the learner can continue in memory and sees a warning that changes may be lost.
