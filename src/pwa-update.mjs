import { useEffect, useRef, useState } from "react";

const checkInterval = 60_000;

const updateMessages = {
  checking: "Provjeravam ažuriranje…",
  current: "Učitana je najnovija verzija.",
  deferred: "Učitat će se čim to bude moguće bez prekida rada.",
  ready: "Ažuriranje je spremno.",
  offline: "Za provjeru ažuriranja potrebna je internetska veza.",
  failed: "Ažuriranje trenutačno nije moguće provjeriti.",
};

function askWorker(worker, type) {
  return new Promise((resolve) => {
    const { port1, port2 } = new MessageChannel();
    const finish = (value) => {
      clearTimeout(timeout);
      port1.close();
      resolve(value);
    };
    const timeout = setTimeout(() => finish(null), 5_000);
    port1.onmessage = ({ data }) => finish(data);
    try {
      worker.postMessage({ type }, [port2]);
    } catch {
      port2.close();
      finish(null);
    }
  });
}

function finishInstallation(worker) {
  if (!worker || !["installing", "parsed"].includes(worker.state)) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const finish = () => {
      clearTimeout(timeout);
      worker.removeEventListener("statechange", changed);
    };
    const changed = () => {
      if (["parsed", "installing"].includes(worker.state)) return;
      finish();
      if (worker.state === "redundant") reject(new Error("Update installation failed"));
      else resolve();
    };
    const timeout = setTimeout(() => {
      finish();
      reject(new Error("Update installation timed out"));
    }, 30_000);
    worker.addEventListener("statechange", changed);
    changed();
  });
}

export function usePwaUpdate({ automatic, canReload }) {
  const version = document.querySelector('meta[name="app-cache-version"]')?.content;
  const [status, setStatus] = useState("");
  const [pending, setPending] = useState(null);
  const updater = useRef(null);
  const permitted = useRef(null);
  permitted.current = { automatic, canReload };
  const supported = Boolean(version && navigator.serviceWorker);

  useEffect(() => {
    if (!supported || canReload || typeof navigator.locks?.request !== "function") return undefined;
    const scope = new URL(".", location.href).href;
    let release;
    const hold = new Promise((resolve) => { release = resolve; });
    navigator.locks.request("radio-skola-update:" + scope, { mode: "shared" }, () => hold).catch(() => {});
    return release;
  }, [supported, canReload]);

  useEffect(() => {
    if (!supported) return undefined;
    const serviceWorker = navigator.serviceWorker;
    let registration;
    let active = true;
    let manual = false;
    let checking = null;
    let changedVersion = false;
    let reloading = false;
    let controller = serviceWorker.controller;
    let pendingWorker;
    let retryActivation;

    function showPending(worker, deferred) {
      if (!active) return;
      if (pendingWorker === worker) {
        setPending(previous => previous && { ...previous, deferred });
        return;
      }
      pendingWorker = worker;
      setPending(worker ? { deferred } : null);
      // Older workers may not reply. The generic status stays visible in that case.
      if (worker) void askWorker(worker, "CACHE_WORKER_RELEASE").then(release => {
        if (active && pendingWorker === worker && typeof release === "string" &&
            /^\d+\.\d+\.\d+(-rc\.\d+)?$/.test(release)) {
          setPending(previous => previous && { ...previous, release });
        }
      });
    }

    function announce() {
      serviceWorker.controller?.postMessage({ type: "CACHE_CLIENT_VERSION", version });
    }

    async function applyReadyUpdate(retry = true) {
      if (!active || reloading) return true;
      const waiting = registration?.waiting;
      // A fresh install or a rollback can briefly leave a copy of this build waiting.
      if (waiting && waiting !== pendingWorker) {
        const id = await askWorker(waiting, "CACHE_WORKER_VERSION");
        if (!active || reloading) return true;
        if (waiting !== registration.waiting) return applyReadyUpdate(retry);
        if (id === version && !changedVersion) {
          showPending(null);
          return false;
        }
      }
      if (!waiting && !changedVersion) {
        showPending(null);
        return false;
      }
      const { automatic: auto, canReload: safe } = permitted.current;
      if (!safe || (!auto && !manual) || document.visibilityState !== "visible") {
        showPending(waiting ?? controller, !safe);
        return true;
      }
      if (new URLSearchParams(location.search).get("prikaz") === "sesija") return true;
      if (changedVersion) {
        reloading = true;
        location.reload();
        return true;
      }
      clearTimeout(retryActivation);
      // The controller can change before the worker replies. Keep manual intent
      // until the new controller has been compared with the loaded document.
      showPending(waiting, false);
      const accepted = await askWorker(waiting, "ACTIVATE_UPDATE");
      if (!active || registration?.waiting !== waiting) return true;
      if (accepted === false) {
        showPending(waiting, true);
        // A just-released session lock can still be busy. Recheck once.
        if (retry) retryActivation = setTimeout(() => {
          if (registration?.waiting === waiting) void check(false, false);
        }, 1_000);
      } else if (accepted !== true) throw new Error("Update activation did not respond");
      return true;
    }

    async function controllerChanged() {
      const next = serviceWorker.controller;
      announce();
      if (!next || next === controller) return;
      controller = next;
      const nextVersion = await askWorker(next, "CACHE_WORKER_VERSION");
      if (!active || next !== serviceWorker.controller || typeof nextVersion !== "string") return;
      changedVersion = nextVersion !== version;
      if (!changedVersion && !registration?.waiting) showPending(null);
      else {
        await checking;
        if (active && next === serviceWorker.controller) void check();
      }
    }

    function finishCheck(result) {
      // Keep the result of a network check separate from an already downloaded update.
      if (!active) return;
      if (manual) setStatus(result);
      else setStatus(previous => previous ? result : previous);
      if (!pendingWorker) manual = false;
    }

    function check(requested = false, retry = true) {
      if (requested) {
        manual = true;
        setStatus("checking");
      }
      if (checking) return checking;
      checking = (async () => {
        // Only retain a successful registration. Concurrent checks share this attempt.
        if (!registration) {
          registration = navigator.onLine
            ? await serviceWorker.register("./sw.js", { updateViaCache: "none" })
            : await serviceWorker.getRegistration();
          if (!active) return;
          announce();
        }
        if (navigator.onLine && !changedVersion) {
          if (!registration) throw new Error("Service worker unavailable");
          // A waiting release may have been withdrawn since the last check.
          if (!registration.installing) await registration.update();
          await finishInstallation(registration.installing);
        }
        const available = await applyReadyUpdate(retry);
        finishCheck(!navigator.onLine ? "offline" : available ? "" : "current");
      })().catch(() => {
        finishCheck(navigator.onLine ? "failed" : "offline");
      }).finally(() => { checking = null; });
      return checking;
    }

    function resume() {
      if (registration?.waiting || changedVersion) void check();
    }

    const onVisible = () => {
      if (document.visibilityState !== "visible") return;
      void controllerChanged();
      void check();
    };
    const onOffline = () => setStatus("offline");
    window.addEventListener("offline", onOffline);
    serviceWorker.addEventListener("controllerchange", controllerChanged);
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("online", onVisible);
    const timer = setInterval(onVisible, checkInterval);
    updater.current = { check, resume };
    onVisible();
    return () => {
      active = false;
      updater.current = null;
      clearInterval(timer);
      clearTimeout(retryActivation);
      serviceWorker.removeEventListener("controllerchange", controllerChanged);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("online", onVisible);
      window.removeEventListener("offline", onOffline);
    };
  }, [supported, version]);

  useEffect(() => {
    updater.current?.resume();
  }, [automatic, canReload]);

  const available = pending?.release ? `Dostupna je verzija ${pending.release}.` : updateMessages.ready;
  const message = [
    pending && available,
    pending?.deferred && updateMessages.deferred,
    updateMessages[status],
  ].filter(Boolean).join(" ");
  return { version, status, message, supported, check: () => updater.current?.check(true) };
}
