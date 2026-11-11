export const needsStartConfirmation = (session) => session.page !== "home";

export function acquireSessionLock(locks, onState) {
  if (!locks?.request) {
    onState("unsupported");
    return () => {};
  }
  const abort = new AbortController();
  let release;
  let stopped = false;
  const hold = () => {
    if (stopped) return;
    onState("active");
    return new Promise((resolve) => { release = resolve; });
  };
  locks.request("9a-radio-skola-session", { ifAvailable: true }, (lock) => {
    if (lock) return hold();
    if (stopped) return;
    onState("waiting");
    return locks.request("9a-radio-skola-session", { signal: abort.signal }, hold);
  }).catch((error) => {
    if (!stopped && error.name !== "AbortError") onState("unsupported");
  });
  return () => {
    stopped = true;
    abort.abort();
    release?.();
  };
}
