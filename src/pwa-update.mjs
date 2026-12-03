import { useEffect, useRef, useState } from "react";

const checkInterval = 60_000;

export const updateMessages = {
  checking: "Provjeravam ažuriranje…",
  current: "Učitana je najnovija verzija.",
  deferred: "Ažuriranje je spremno. Učitat će se kad završi otvoreno učenje ili ispit.",
  ready: "Ažuriranje je spremno.",
  offline: "Za provjeru ažuriranja potrebna je veza s internetom.",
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
    let activating = null;
    let changedVersion = false;
    let reloading = false;
    let controller = serviceWorker.controller;

    function report(next) {
      if (active) setStatus(next);
    }

    function announce() {
      serviceWorker.controller?.postMessage({ type: "CACHE_CLIENT_VERSION", version });
    }

    async function applyReadyUpdate() {
      if (!active || reloading) return true;
      const waiting = registration?.waiting;
      if (!waiting && !changedVersion) return Boolean(activating);
      const { automatic: auto, canReload: safe } = permitted.current;
      if (!safe || (!auto && !manual) || document.visibilityState !== "visible") {
        report(safe ? "ready" : "deferred");
        return true;
      }
      if (new URLSearchParams(location.search).get("prikaz") === "sesija") return true;
      if (changedVersion) {
        reloading = true;
        location.reload();
        return true;
      }
      if (!activating) {
        activating = askWorker(waiting, "ACTIVATE_UPDATE").then((accepted) => {
          activating = null;
          if (accepted === false) report("deferred");
          else if (accepted === true) report("ready");
          else if (manual) report("failed");
        });
      }
      await activating;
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
      await applyReadyUpdate();
    }

    const registered = serviceWorker.register("./sw.js", { updateViaCache: "none" }).then((result) => {
      registration = result;
      if (active) announce();
      return result;
    }).catch(() => null);

    function check(requested = false) {
      if (requested) {
        manual = true;
        report("checking");
      }
      if (checking) return checking;
      checking = (async () => {
        if (!navigator.onLine) {
          if (manual) report("offline");
          manual = false;
          return;
        }
        const registeredWorker = await registered;
        if (!active) return;
        if (!registeredWorker) throw new Error("Service worker unavailable");
        if (!registration.waiting && !changedVersion) {
          if (!registration.installing) await registration.update();
          await finishInstallation(registration.installing);
        }
        if (!await applyReadyUpdate() && manual) {
          report("current");
          manual = false;
        }
      })().catch(() => {
        if (manual) report(navigator.onLine ? "failed" : "offline");
        manual = false;
      }).finally(() => { checking = null; });
      return checking;
    }

    const onVisible = () => {
      if (document.visibilityState !== "visible") return;
      void controllerChanged();
      void check();
    };
    serviceWorker.addEventListener("controllerchange", controllerChanged);
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("online", onVisible);
    const timer = setInterval(onVisible, checkInterval);
    updater.current = { check, applyReadyUpdate };
    onVisible();
    return () => {
      active = false;
      updater.current = null;
      clearInterval(timer);
      serviceWorker.removeEventListener("controllerchange", controllerChanged);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("online", onVisible);
    };
  }, [supported, version]);

  useEffect(() => {
    void updater.current?.applyReadyUpdate();
  }, [automatic, canReload]);

  return { version, status, supported, check: () => updater.current?.check(true) };
}
