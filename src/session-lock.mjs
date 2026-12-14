export const LEARNING_STATE = "9a-learning-state-v2";
export const PREVIOUS_LEARNING_STATE = "9a-learning-state-v1";
const LEGACY_SESSION_LOCK = "9a-radio-skola-session";

export const needsStartConfirmation = (session) => session.page !== "home";

export function updateSavedLearningState(locks, expected, read, write, update, apply) {
  const save = () => locks.request(LEARNING_STATE, () => {
    const current = read();
    if (current.revision !== expected.revision ||
        (!current.revision && JSON.stringify(current) !== JSON.stringify(expected))) {
      apply(current, true, true);
      return;
    }

    const changed = update(current);
    if (changed === current) return;
    const next = { ...changed, revision: current.revision + 1 };
    apply(next, write(next));
  });

  // The old release holds this lock while it can still write the legacy keys.
  return expected.revision === 0 ? locks.request(LEGACY_SESSION_LOCK, save) : save();
}
