import {
  LEARNING_STATE, PREVIOUS_LEARNING_STATE, updateSavedLearningState,
} from "./session-lock.mjs";

const SESSION = "9a-session-v2";
const PROGRESS = "9a-progress-v1";
const SELECTION = "9a-selection-v1";
const legacyKeys = new Set([PREVIOUS_LEARNING_STATE, SESSION, PROGRESS]);

export const emptySession = {
  page: "home", mode: "study", ids: [], index: 0, answers: {}, checked: false, section: null,
};

function readState(browser) {
  let storageError = false;
  function readRecord(key) {
    try {
      const raw = browser.localStorage.getItem(key);
      if (raw === null) return null;
      const value = JSON.parse(raw);
      if (value && typeof value === "object" && !Array.isArray(value)) return value;
    } catch {
      // Read independent records even when one key is inaccessible or malformed.
    }
    storageError = true;
    return null;
  }

  const latest = readRecord(LEARNING_STATE);
  const previous = latest?.session == null || latest?.progress == null
    ? readRecord(PREVIOUS_LEARNING_STATE) : null;
  const stored = latest ?? previous;
  const savedProgress = latest?.progress ?? previous?.progress ?? readRecord(PROGRESS) ?? {};
  const records = Object.entries(savedProgress);
  const readable = records.filter(([, item]) =>
    Number.isSafeInteger(item?.correct) && item.correct >= 0 &&
    Number.isSafeInteger(item?.incorrect) && item.incorrect >= 0);
  const partialProgress = typeof savedProgress !== "object" || Array.isArray(savedProgress) ||
    readable.length !== records.length;
  const session = latest?.session ?? previous?.session ?? readRecord(SESSION);
  const state = {
    revision: Number.isSafeInteger(stored?.revision) && stored.revision > 0 ? stored.revision : 0,
    progress: Object.fromEntries(readable),
    session: { ...emptySession, ...session },
  };
  return { state, storageError: storageError || partialProgress, partialProgress };
}

export function createLearningStore(browser) {
  const locks = browser.navigator.locks;
  const listeners = new Set();
  const initial = readState(browser);
  let current = {
    state: initial.state,
    partialProgress: initial.partialProgress,
    storageError: initial.storageError || typeof locks?.request !== "function",
    externalChanges: 0,
  };

  function read() {
    const { state, storageError } = readState(browser);
    if (storageError) throw new Error("Cannot safely update saved learning data");
    return state;
  }

  function publish(state, storageError, external = false) {
    if (state === current.state && storageError === current.storageError) return;
    current = { ...current, state, storageError, externalChanges: current.externalChanges + Number(external) };
    for (const listener of listeners) listener();
  }

  function sync(event) {
    if (current.storageError) return;
    if (event.key !== null && event.key !== LEARNING_STATE && !legacyKeys.has(event.key)) return;
    try {
      if (event.storageArea && event.storageArea !== browser.localStorage) return;
      if (legacyKeys.has(event.key) && browser.localStorage.getItem(LEARNING_STATE) !== null) return;
      const next = read();
      if (JSON.stringify(next) !== JSON.stringify(current.state)) publish(next, false, true);
    } catch {
      publish(current.state, true);
    }
  }

  function subscribe(listener) {
    if (!listeners.size) browser.addEventListener("storage", sync);
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
      if (!listeners.size) browser.removeEventListener("storage", sync);
    };
  }

  function write(next) {
    try {
      browser.localStorage.setItem(LEARNING_STATE, JSON.stringify(next));
      return true;
    } catch {
      return false;
    }
  }

  async function update(expected, change) {
    if (expected !== current.state) return;
    if (current.storageError) {
      publish(change(expected), true);
      return;
    }
    let started = false;
    try {
      await updateSavedLearningState(locks, expected, read, write,
        state => {
          if (current.state !== expected) return state;
          started = true;
          return change(state);
        },
        (next, saved, external) => {
          if (current.state === expected) publish(next, !saved, external);
        },
      );
    } catch (error) {
      if (started) throw error;
      if (current.state === expected) publish(change(expected), true);
    }
  }

  // An import must either reach storage or leave the original in-memory state intact.
  async function restoreProgress(expected, progress) {
    if (expected !== current.state) return "changed";
    if (current.storageError) return "failed";
    let result = "changed";
    try {
      await updateSavedLearningState(locks, expected, read, write,
        state => current.state === expected ? { ...state, progress } : state,
        (next, saved, external) => {
          if (current.state !== expected) return;
          if (!saved) {
            result = "failed";
            return;
          }
          publish(next, false, external);
          if (!external) result = "saved";
        },
      );
      return result;
    } catch {
      return "failed";
    }
  }

  return {
    snapshot: () => current,
    subscribe,
    update,
    restoreProgress,
    readSelection() {
      if (current.storageError) return {};
      try {
        return JSON.parse(browser.localStorage.getItem(SELECTION)) ?? {};
      } catch {
        return {};
      }
    },
    saveSelection(selection) {
      if (current.storageError) return;
      try {
        browser.localStorage.setItem(SELECTION, JSON.stringify(selection));
      } catch {
        // Preferences are optional. A failed session write triggers the progress warning.
      }
    },
  };
}
