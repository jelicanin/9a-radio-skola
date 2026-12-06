import React, { useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { Theme } from "@astryxdesign/core/theme";
import { Button } from "@astryxdesign/core/Button";
import { Icon } from "@astryxdesign/core/Icon";
import { AlertDialog } from "@astryxdesign/core/AlertDialog";
import { Banner } from "@astryxdesign/core/Banner";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Grid, GridSpan } from "@astryxdesign/core/Grid";
import { Section } from "@astryxdesign/core/Section";
import { Card } from "@astryxdesign/core/Card";
import { List, ListItem } from "@astryxdesign/core/List";
import { StackItem } from "@astryxdesign/core/Stack";
import { Text } from "@astryxdesign/core/Text";
import { Heading } from "@astryxdesign/core/Heading";
import { Link } from "@astryxdesign/core/Link";
import { ProgressBar } from "@astryxdesign/core/ProgressBar";
import { Dialog, DialogHeader } from "@astryxdesign/core/Dialog";
import {
  Layout,
  LayoutContent,
  LayoutHeader,
  LayoutPanel,
} from "@astryxdesign/core/Layout";
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@astryxdesign/core/SegmentedControl";
import { Selector } from "@astryxdesign/core/Selector";
import { TabList, Tab } from "@astryxdesign/core/TabList";
import { useMediaQuery } from "@astryxdesign/core/hooks";
import { Landing, About } from "./Information";
import { OperatingGuide } from "./OperatingGuide";
import { QuestionLesson } from "./QuestionLesson.jsx";
import { updateMessages, usePwaUpdate } from "./pwa-update.mjs";
import { operatingGuide } from "../data/operating-guide.mjs";
import {
  HOME_HREF,
  OPERATING_GUIDE_FILE,
  PRACTICE_PAGE_FILES,
  PRACTICE_PAGE_METADATA,
  pathForView,
  readRoute,
} from "./navigation.mjs";
import {
  LEARNING_STATE,
  PREVIOUS_LEARNING_STATE,
  needsStartConfirmation,
  updateSavedLearningState,
} from "./session-lock.mjs";
import { themes, defaultThemeSlug } from "./astryx-themes";
import "@astryxdesign/core/reset.css";
import "@astryxdesign/core/astryx.css";
import "./ui.css";
import {
  startExamPractice,
  restoreExamResult,
  sectionQuestions,
  sectionMistakeIndexes,
  sectionUnansweredIndexes,
  continueExam,
} from "./exam-session.mjs";
import {
  finalizeExamSection,
  pinExamKeys,
  recordSubmittedExam,
  restartSession,
  validSavedSession,
} from "./learning-session.mjs";
import {
  EXAM_RULES,
  answerImage,
  questionImage,
  makeExam,
  practiceQuestions,
  recordAttempt,
  examFollowUp,
  examResult,
  score,
  sectionResults,
  startExamSection,
  examSectionRemaining,
} from "../engine.mjs";
const PROGRESS = "9a-progress-v1", SESSION = "9a-session-v2";
const practiceTopicLoaders = {
  callsigns: () => import("./callsign-topic.mjs"),
  qcodes: () => import("./qcode-topic.mjs"),
  spelling: () => import("./spelling-topic.mjs"),
};
const read = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};
const write = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
};
const shuffle = (items) => {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
};
const defaultSelection = {
  cls: "A",
  homeTab: "study",
  category: "all",
  topic: "all",
  focus: "all",
  order: "source",
  examOrder: "random",
  count: "all",
};
const emptySession = {
  page: "home",
  mode: "study",
  ids: [],
  index: 0,
  answers: {},
  checked: false,
  section: null,
};
function readLearningState() {
  const stored = read(LEARNING_STATE, null) ?? read(PREVIOUS_LEARNING_STATE, null);
  const savedProgress = stored?.progress ?? read(PROGRESS, {});
  return {
    revision: Number.isSafeInteger(stored?.revision) && stored.revision > 0 ? stored.revision : 0,
    progress: savedProgress && typeof savedProgress === "object" && !Array.isArray(savedProgress)
      ? savedProgress : {},
    session: { ...emptySession, ...(stored?.session ?? read(SESSION, {})) },
  };
}
const choice = (value, label) => ({
  value,
  label,
});
function Segments({ label, value, options, onChange }) {
  return (
    <VStack gap={2}>
      <Text type="label" weight="bold">
        {label}
      </Text>
      <SegmentedControl
        label={label}
        value={value}
        onChange={onChange}
        layout="fill"
        size="lg"
      >
        {options.map((o) => (
          <SegmentedControlItem key={o.value} value={o.value} label={o.label} />
        ))}
      </SegmentedControl>
    </VStack>
  );
}
function ResultCounts({ result, showTotal = false }) {
  return (
    <Text as="p">
      Točno {result.correct}{showTotal ? ` / ${result.total}` : ""} · Netočno {result.incorrect} · Bez odgovora {result.unanswered}
    </Text>
  );
}
function AppHeader({ menuOpen = false, onHome, onMenu }) {
  const isNarrow = useMediaQuery("(max-width: 43.75rem)");
  return (
    <LayoutHeader role="banner" padding={0}>
      <HStack width="100%" justify="center">
        <HStack
          width="100%"
          maxWidth="70rem"
          paddingInline={isNarrow ? 3 : 6}
          paddingBlock={isNarrow ? 2 : 3}
          justify="between"
          vAlign="center"
        >
          <Link
            color="inherit"
            weight="bold"
            href={HOME_HREF}
            aria-label="9A Radio škola"
            onClick={onHome ? (event) => {
              if (
                event.defaultPrevented || event.button !== 0 || event.metaKey ||
                event.ctrlKey || event.shiftKey || event.altKey
              ) return;
              event.preventDefault();
              onHome();
            } : undefined}
          >
            <HStack as="span" gap={2} vAlign="center">
              <img src="./icon.svg" width="30" height="30" alt="" />
              <Text type="inherit">Radio škola</Text>
            </HStack>
          </Link>
          <Button
            label="Izbornik"
            variant="secondary"
            size="sm"
            onClick={onMenu}
            isDisabled={!onMenu}
            aria-haspopup="dialog"
            aria-expanded={menuOpen}
          />
        </HStack>
      </HStack>
    </LayoutHeader>
  );
}
function App() {
  const persistent = typeof navigator.locks?.request === "function";
  const [topicRounds, setTopicRounds] = useState({});
  const isNarrow = useMediaQuery("(max-width: 43.75rem)");
  const isHomeStacked = useMediaQuery("(max-width: 54rem)");
  const [bank, setBank] = useState(null),
    [failure, setFailure] = useState(false);
  const [explanations, setExplanations] = useState(null);
  const [explanationsFailed, setExplanationsFailed] = useState(false);
  const [practiceModules, setPracticeModules] = useState({});
  const [learningState, replaceLearningState] = useState(readLearningState);
  const { progress, session } = learningState;
  const memoryOnly = useRef(!persistent);
  const migrationPending = useRef(false);
  const [storageError, setStorageError] = useState(!persistent);

  const applyLearningState = (next, saved) => {
    if (!saved) {
      memoryOnly.current = true;
      setStorageError(true);
    }
    replaceLearningState((previous) =>
      next.revision > 0 && previous.revision === next.revision ? previous : next,
    );
  };

  const setLearningState = (update) => {
    if (memoryOnly.current) {
      replaceLearningState(update);
      return;
    }
    const migrating = learningState.revision === 0;
    if (migrating && migrationPending.current) return;
    if (migrating) migrationPending.current = true;
    updateSavedLearningState(navigator.locks, learningState, readLearningState,
      (next) => write(LEARNING_STATE, next), update, applyLearningState,
    ).catch(() => {
      memoryOnly.current = true;
      setStorageError(true);
      replaceLearningState((previous) => previous === learningState ? update(previous) : previous);
    }).finally(() => {
      if (migrating) migrationPending.current = false;
    });
  };
  const setSession = (update) => setLearningState((previous) => ({
    ...previous,
    session: typeof update === "function" ? update(previous.session) : update,
  }));
  const setProgress = (value) => setLearningState((previous) => ({ ...previous, progress: value }));
  const initialRoute = readRoute(window.location.pathname, window.location.search);
  const [selection, setSelection] = useState(() => ({
    ...defaultSelection,
    ...(persistent ? read("9a-selection-v1", {}) : {}),
    ...(initialRoute.entry && { homeTab: initialRoute.entry === "exam" ? "exam" : "study" }),
  }));
  const [view, setView] = useState(initialRoute.view);
  const isPractice = Object.hasOwn(PRACTICE_PAGE_FILES, view);
  const practiceModule = isPractice ? practiceModules[view] : undefined;
  const Practice = practiceModule?.Component;
  const reviewingSection = session.page === "section-review";
  const reviewing = session.page === "review" || reviewingSection;
  const [menu, setMenu] = useState(false), [now, setNow] = useState(Date.now());
  const [confirmAction, setConfirmAction] = useState(null),
    [returnToMenu, setReturnToMenu] = useState(false),
    [startError, setStartError] = useState(false),
    [questionNavigator, setQuestionNavigator] = useState(false);
  const activeTopicRound = Object.values(topicRounds).some(round => round && round.index < round.items.length);
  const examInProgress = session.mode === "exam" && session.page === "question" && Boolean(session.section);
  const hasUnsavedLearning = storageError && (session.page !== "home" || Object.keys(progress).length > 0);
  const releaseVersion = document.querySelector('meta[name="app-release-version"]')?.content;
  const appUpdate = usePwaUpdate({
    automatic: view === "landing",
    canReload: view !== "app" && !examInProgress && !activeTopicRound && !hasUnsavedLearning && !confirmAction,
  });
  const heading = useRef(null);
  const feedbackHeading = useRef(null);
  const studyFocusSelector = useRef(null);
  const lastFocusKey = useRef(null);
  useEffect(() => {
    if (!isPractice || practiceModule !== undefined) return;
    let active = true;
    const request = view === "bands"
      ? import("./BandsReference").then(({ BandsReference: Component }) => ({ Component }))
      : Promise.all([
        import("./RadioPractice"),
        practiceTopicLoaders[view](),
      ]).then(([{ RadioPractice: Component }, { topic }]) => ({ Component, topic }));
    request.then(
      (module) => { if (active) setPracticeModules((previous) => ({ ...previous, [view]: module })); },
      () => { if (active) setPracticeModules((previous) => ({ ...previous, [view]: null })); },
    );
    return () => { active = false; };
  }, [isPractice, practiceModule, view]);
  useEffect(() => {
    if ((view !== "config" && view !== "app") || bank || failure) return;
    let active = true;
    const bankPath = document.querySelector('meta[name="app-question-bank"]')?.content ?? "./data/questions.json";
    fetch(bankPath)
      .then((r) => {
        if (!r.ok) throw Error("bank");
        return r.json();
      })
      .then((data) => { if (active) setBank(data); })
      .catch(() => { if (active) setFailure(true); });
    return () => { active = false; };
  }, [view, bank, failure]);
  useEffect(() => {
    const sync = (event) => {
      const legacyChange = [PREVIOUS_LEARNING_STATE, SESSION, PROGRESS].includes(event.key);
      if (memoryOnly.current || (event.key !== LEARNING_STATE &&
          (!legacyChange || read(LEARNING_STATE, null)))) return;
      const next = readLearningState();
      replaceLearningState((previous) => JSON.stringify(previous) === JSON.stringify(next) ? previous : next);
      setConfirmAction(null);
      setReturnToMenu(false);
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  useEffect(() => {
    document.title =
      ((isPractice ? PRACTICE_PAGE_METADATA[view].title : { about: "O projektu", guide: operatingGuide.title }[view])
        ?? "Postani radioamater – priprema za ispit") + " | 9A Radio škola";
  }, [view, isPractice]);
  useEffect(() => {
    const onPopState = () => {
      const { view: nextView, entry } = readRoute(window.location.pathname, window.location.search);
      setView(nextView);
      if (entry) setSelection((previous) => ({ ...previous, homeTab: entry === "exam" ? "exam" : "study" }));
      setMenu(false);
      setConfirmAction(null);
      setReturnToMenu(false);
      setQuestionNavigator(false);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);
  useEffect(() => {
    if (persistent) write("9a-selection-v1", selection);
  }, [selection, persistent]);
  useEffect(() => {
    document.documentElement.dataset.mode = "dark";
    document.documentElement.style.colorScheme = "dark";
  }, []);
  useEffect(() => {
    if (session.page !== "question" || session.mode !== "exam") return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    const wake = () => setNow(Date.now());
    document.addEventListener("visibilitychange", wake);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", wake);
    };
  }, [session.page, session.mode, session.section]);
  const byId = useMemo(
    () => new Map((bank?.questions ?? []).map((q) => [q.id, q])),
    [bank],
  );
  const validSession = useMemo(() => Boolean(bank) && validSavedSession(session, byId), [bank, session, byId]);
  const questions = useMemo(
    () => validSession ? pinExamKeys(session.ids.map((id) => byId.get(id)), session) : [],
    [validSession, byId, session],
  );
  const q = validSession ? questions[session.index] : null;
  const categoryName = (id) =>
    bank?.categories.find((c) => c.id === id)?.name ?? id;
  const sectionItems = sectionQuestions(session, questions);
  const unansweredInSection = sectionItems.filter((item) => !item.answered).length;
  const sectionMistakes = sectionMistakeIndexes(session, questions);
  const sectionUnanswered = sectionUnansweredIndexes(session, questions);
  const sectionReview = session.sectionReviewKind === "unanswered" ? sectionUnanswered : sectionMistakes;
  const finishSection = () => {
    const submittedAt = Date.now();
    setLearningState((previous) => finalizeExamSection(previous, questions, submittedAt));
  };
  useEffect(() => {
    if (
      validSession &&
      questions.length &&
      session.mode === "exam" &&
      session.page === "question" &&
      session.section &&
      examSectionRemaining(session.section, now) === 0
    ) {
      setQuestionNavigator(false);
      setConfirmAction(null);
      setReturnToMenu(false);
      finishSection();
    }
  }, [now, session.mode, session.page, session.section, validSession]);
  const updateSelection = (key, value) =>
    setSelection((prev) => ({
      ...prev,
      [key]: value,
      ...(["cls", "category"].includes(key)
        ? {
            topic: "all",
          }
        : {}),
    }));
  const showView = (nextView, entry) => {
    const setupEntry = entry ?? (selection.homeTab === "exam" ? "exam" : "study");
    const nextPath = pathForView(window.location.href, nextView, setupEntry);
    if (view !== nextView || window.location.pathname + window.location.search !== nextPath || window.location.hash) {
      window.history.pushState(null, "", nextPath);
    }
    if (entry) updateSelection("homeTab", entry === "exam" ? "exam" : "study");
    setView(nextView);
    setMenu(false);
    window.scrollTo(0, 0);
  };
  const followMenuLink = (event, nextView, entry) => {
    if (
      event.defaultPrevented || event.button !== 0 || event.metaKey ||
      event.ctrlKey || event.shiftKey || event.altKey
    ) return;
    event.preventDefault();
    showView(nextView, entry);
  };
  const changeSetupTab = (value) => {
    updateSelection("homeTab", value);
    window.history.replaceState(null, "", pathForView(window.location.href, "config", value));
  };
  const confirmFromMenu = (action) => {
    setMenu(false);
    setReturnToMenu(true);
    setConfirmAction(action);
  };
  const start = (type) => {
    let list;
    if (type === "exam") {
      try {
        const source = [...bank.questions].sort(
          (a, b) =>
            (a.provenance?.questionNumber ??
              Number(a.id.match(/\d+/)?.[0]) ??
              Infinity) -
              (b.provenance?.questionNumber ??
                Number(b.id.match(/\d+/)?.[0]) ??
                Infinity) || a.id.localeCompare(b.id),
        );
        list =
          selection.examOrder === "random"
            ? makeExam(source, selection.cls)
            : makeExam(source, selection.cls, () => 0.999999);
      } catch {
        setStartError(true);
        return;
      }
    } else {
      if (selection.order === "random") list = shuffle(available);
      else
        list = [...available].sort(
          (a, b) =>
            bank.categories.findIndex((c) => c.id === a.category) -
              bank.categories.findIndex((c) => c.id === b.category) ||
            (a.provenance?.questionNumber ??
              Number(a.id.match(/\d+/)?.[0]) ??
              Infinity) -
              (b.provenance?.questionNumber ??
                Number(b.id.match(/\d+/)?.[0]) ??
                Infinity) ||
            a.id.localeCompare(b.id),
        );
      if (studyCount < list.length) list = list.slice(0, studyCount);
      if (!list.length) return;
    }
    setStartError(false);
    setSession({
      page: type === "exam" ? "intro" : "question",
      mode: type === "exam" ? "exam" : "study",
      cls: selection.cls,
      ids: list.map((item) => item.id),
      index: 0,
      answers: {},
      checked: false,
      section: null,
      ...(type === "exam" && {
        answerKey: Object.fromEntries(list.map((item) => [item.id, item.correct])),
      }),
    });
    showView("app");
  };
  const practiceExamItems = (ids) => {
    const practice = startExamPractice(session, ids);
    if (!practice) return;
    setSession(practice);
    window.scrollTo(0, 0);
  };
  const returnToExam = () => {
    const exam = restoreExamResult(session);
    if (!exam) return;
    setSession(exam);
    window.scrollTo(0, 0);
  };
  const moveReview = (step) => {
    setSession((prev) => ({
      ...prev,
      index: prev.index + step,
    }));
    window.scrollTo(0, 0);
  };
  const home = () => {
    setSession(emptySession);
    showView("config");
  };
  const answer = (id) => {
    if (
      !q ||
      session.checked ||
      (session.mode === "exam" && examSectionRemaining(session.section) === 0)
    )
      return;
    const answeredAt = Date.now();
    setLearningState((previous) => {
      const active = previous.session;
      if (active.page !== "question" || active.checked || active.ids[active.index] !== q.id ||
          (active.mode === "exam" && examSectionRemaining(active.section) === 0))
        return previous;
      const studying = active.mode === "study";
      return {
        session: { ...active, answers: { ...active.answers, [q.id]: id }, checked: studying },
        progress: studying
          ? recordAttempt(previous.progress, q.id, id === q.correct, answeredAt)
          : previous.progress,
      };
    });
  };
  const next = () => {
    if (
      session.mode === "exam" &&
      examSectionRemaining(session.section) === 0
    ) {
      finishSection();
      return;
    }
    if (
      session.mode === "exam" &&
      (session.index === questions.length - 1 ||
        questions[session.index + 1].category !== q.category)
    ) {
      setConfirmAction("finish-section");
      return;
    }
    if (session.index + 1 >= questions.length) {
      setSession((s) => ({
        ...s,
        page: "result",
      }));
    } else
      setSession((s) => ({
        ...s,
        index: s.index + 1,
        checked: false,
      }));
    window.scrollTo(0, 0);
  };
  useEffect(() => {
    if (!validSession || session.mode !== "exam") return;
    const restoredAt = Date.now();
    if (recordSubmittedExam(learningState, questions, restoredAt) !== learningState) {
      setLearningState((previous) => recordSubmittedExam(previous, questions, restoredAt));
    }
  }, [session, questions, validSession]);
  const restart = (area) => {
    setSession((prev) => restartSession(prev, questions.map((question) => byId.get(question.id)), area));
    setMenu(false);
  };
  const confirmOptions = {
    "finish-section": {
      title: "Završiti područje?",
      description: unansweredInSection
        ? `Neodgovorena pitanja: ${unansweredInSection}. Nakon predaje odgovore više ne možeš mijenjati.`
        : "Nakon predaje odgovore više ne možeš mijenjati.",
      actionLabel: "Završi područje",
    },
    "start-study": {
      title: "Započeti novu vježbu?",
      description: "Trenutačna vježba ili ispit bit će zatvoreni. Spremljeni napredak ostaje.",
      actionLabel: "Započni novu vježbu",
    },
    "start-exam": {
      title: "Započeti novi ispit?",
      description: "Trenutačna vježba ili ispit bit će zatvoreni. Spremljeni napredak ostaje.",
      actionLabel: "Započni novi ispit",
    },
    area: {
      title: "Ponoviti ovo područje?",
      description:
        "Nova vježba obuhvatit će samo pitanja iz ovog područja. Spremljeni napredak ostaje.",
      actionLabel: "Ponovi područje",
    },
    all: {
      title: session.mode === "exam" ? "Ponoviti cijeli probni ispit?" : "Ponoviti cijelu vježbu?",
      description:
        "Odgovori u trenutačnoj vježbi ili ispitu bit će izbrisani. Spremljeni napredak ostaje.",
      actionLabel: "Ponovi ispočetka",
    },
    clear: {
      title: "Obrisati napredak?",
      description:
        "Spremljeni rezultati na ovom uređaju bit će izbrisani. Trenutačna vježba ostaje otvorena.",
      actionLabel: "Obriši napredak",
    },
  };
  const confirmChoice = confirmOptions[confirmAction];
  const executeConfirmedAction = () => {
    if (confirmAction === "finish-section") finishSection();
    else if (confirmAction === "start-study") start("study");
    else if (confirmAction === "start-exam") start("exam");
    else if (confirmAction === "area") restart(true);
    else if (confirmAction === "all") restart(false);
    else if (confirmAction === "clear") setProgress({});
    setConfirmAction(null);
    setReturnToMenu(false);
  };
  const requestStart = (type) => {
    if (type === "study" && !available.length) return;
    if (needsStartConfirmation(session)) setConfirmAction(`start-${type}`);
    else start(type);
  };
  const eligible =
    bank?.questions.filter(
      (item) =>
        item.class === selection.cls && item.reviewStatus === "verified",
    ) ?? [];
  const topics = (bank?.subcategories ?? []).filter(
    (t) =>
      t.category === selection.category &&
      eligible.some((item) => item.subcategory === t.id),
  );
  const available = bank
    ? practiceQuestions(
        eligible,
        selection.category,
        selection.focus,
        progress,
        selection.topic,
      )
    : [];
  const studyLimit = Number(selection.count);
  const studyCount = Number.isSafeInteger(studyLimit) && studyLimit > 0
    ? Math.min(available.length, studyLimit)
    : available.length;
  const revealed = reviewing || (session.mode === "study" && session.checked),
    selected = q ? session.answers[q.id] : null;
  const needsExplanation = view === "app" && revealed && Boolean(q);
  useEffect(() => {
    if (!needsExplanation || explanations || explanationsFailed) return;
    let active = true;
    import("../data/question-explanations.json")
      .then(({ default: lessons }) => { if (active) setExplanations(lessons); })
      .catch(() => { if (active) setExplanationsFailed(true); });
    return () => { active = false; };
  }, [needsExplanation, explanations, explanationsFailed]);
  const lesson = q ? explanations?.[q.id] : null;
  const contentPending = isPractice ? practiceModule === undefined : !bank;
  const contentError = isPractice ? practiceModule === null : failure;
  const promptImage = q ? questionImage(q) : null;
  const verdict = selected == null ? "Bez odgovora" : selected === q?.correct ? "Točno" : "Netočno";
  const examRules = EXAM_RULES[session.cls || selection.cls];
  const remaining = session.section
    ? Math.ceil(examSectionRemaining(session.section, now) / 1000)
    : 0;
  const canResume = session.page !== "home";
  const resumeLabel = session.page === "result"
    ? "Pogledaj rezultat"
    : session.mode === "exam" ? "Nastavi probni ispit" : "Nastavi učenje";
  const runningExamNote = session.mode === "exam" && session.page === "question" && session.section
    ? remaining > 0
      ? "Vrijeme probnog ispita i dalje teče."
      : "Vrijeme za ovo područje je isteklo."
    : undefined;
  const studyPosition = session.mode === "study" && session.page === "question" &&
    Array.isArray(session.ids) && Number.isInteger(session.index) &&
    session.index >= 0 && session.index < session.ids.length
    ? `Pitanje ${session.index + 1} od ${session.ids.length}`
    : undefined;
  const resumeDescription = [
    ["A", "P"].includes(session.cls) ? `${session.cls} razred` : undefined,
    runningExamNote ?? studyPosition,
  ].filter(Boolean).join(" · ");
  const labelNext =
    session.mode === "exam" &&
    (session.index === questions.length - 1 ||
      questions[session.index + 1]?.category !== q?.category)
      ? "Završi područje"
      : session.index === questions.length - 1
        ? "Završi"
        : "Sljedeće pitanje";
  const examSummary = validSession && session.mode === "exam" && session.page === "result"
    ? examResult(questions, session.answers, session.cls)
    : null;
  const result = validSession && session.page === "result"
    ? examSummary?.score ?? score(questions, session.answers)
    : null;
  const followUp =
    result && session.mode === "exam"
      ? examFollowUp(questions, session.answers)
      : null;
  const sections = result
    ? examSummary ?? sectionResults(
        questions,
        session.answers,
        bank.categories.map((c) => c.id),
        examRules.threshold,
      )
    : null;
  const completedQuestions = questions.filter((item) => item.category === session.completedCategory);
  const completedResult = validSession && session.page === "section-result" && completedQuestions.length
    ? score(completedQuestions, session.answers)
    : null;
  const completedPassed = completedResult && completedResult.correct * 100 >= examRules.threshold * completedResult.total;
  const reviewPosition = reviewingSection ? sectionReview.indexOf(session.index) : session.index;
  const reviewLength = reviewingSection ? sectionReview.length : questions.length;
  const focusFeedback = view === "app" && session.page === "question" && revealed;
  const focusKey = [view, view === "app" ? session.page : "", view === "app" ? q?.id : "", focusFeedback, contentPending, contentError].join(":");
  useEffect(() => {
    if (lastFocusKey.current === null) {
      lastFocusKey.current = focusKey;
      return;
    }
    if (lastFocusKey.current === focusKey) return;
    lastFocusKey.current = focusKey;
    if (
      view === "guide" &&
      operatingGuide.chapters.some(({ id }) => window.location.hash === `#${id}`)
    ) return;
    const target = focusFeedback ? feedbackHeading.current : heading.current;
    if (isPractice) {
      // The lazy practice panel may already have received keyboard focus.
      if (document.activeElement === document.body) target?.focus();
      return;
    }
    const frame = requestAnimationFrame(() => target?.focus());
    return () => cancelAnimationFrame(frame);
  }, [focusKey, focusFeedback, isPractice, view]);
  const nextAction = !reviewing && (session.mode === "exam" || revealed) && (
    <Button
      key="next"
      width={isNarrow ? "100%" : undefined}
      label={labelNext}
      variant="primary"
      size="lg"
      onClick={next}
    />
  );
  const previousAction = !reviewing &&
    session.mode === "exam" &&
    session.index > 0 &&
    questions[session.index - 1]?.category === q?.category && (
      <Button
        key="previous"
        label="Prethodno"
        onClick={() =>
          setSession((s) => ({
            ...s,
            index: s.index - 1,
          }))
        }
      />
    );
  return (
    <Theme theme={themes[defaultThemeSlug]} mode="dark">
      <Section variant="app-shell" padding={0} minHeight="100dvh">
        <AppHeader menuOpen={menu} onHome={() => showView("landing")} onMenu={() => setMenu(true)} />
        <Dialog
          isOpen={menu}
          onOpenChange={setMenu}
          variant="fullscreen"
          padding={4}
        >
          <Layout
            contentWidth="45rem"
            header={
              <DialogHeader
                title="Izbornik"
                hasDivider={false}
                endContent={
                  <Button
                    label="Zatvori"
                    variant="secondary"
                    onClick={() => setMenu(false)}
                  />
                }
              />
            }
            content={
              <LayoutContent label="Postavke i radnje" padding={4}>
                <VStack gap={10}>
                  <VStack gap={2}>
                    <Heading level={2}>9A Radio škola</Heading>
                    <Link href={HOME_HREF} isStandalone onClick={(event) => followMenuLink(event, "landing")}>
                      Početna stranica
                    </Link>
                    <Link href="./o-projektu.html" isStandalone onClick={(event) => followMenuLink(event, "about")}>
                      O projektu
                    </Link>
                    <Link href={`./${OPERATING_GUIDE_FILE}`} isStandalone onClick={(event) => followMenuLink(event, "guide")}>
                      {operatingGuide.title}
                    </Link>
                    {session.page !== "home" && (
                      <Button
                        label={resumeLabel}
                        onClick={() => showView("app")}
                      />
                    )}
                    <Button label="Postavke vježbe i ispita" onClick={() => showView("config")} />
                  </VStack>
                  {validSession && session.page !== "home" && (
                    <VStack gap={4}>
                      <Heading level={2}>
                        {session.mode === "exam" ? "Trenutačni probni ispit" : "Trenutačna vježba"}
                      </Heading>
                      {session.mode === "study" && (
                        <Button
                          label="Ponovi ovo područje"
                          onClick={() => confirmFromMenu("area")}
                        />
                      )}
                      <Button
                        label={session.mode === "exam" ? "Ponovi cijeli probni ispit" : "Ponovi cijelu vježbu"}
                        onClick={() => confirmFromMenu("all")}
                      />
                      <Text as="p" type="supporting">
                        Započni trenutačni skup ispočetka. Spremljeni napredak
                        ostaje.
                      </Text>
                    </VStack>
                  )}
                  <VStack gap={2}>
                    <Heading level={2}>Napredak</Heading>
                    <Text as="p" type="supporting">
                      Rezultati se spremaju na ovom uređaju. Brisanjem gubiš
                      spremljene rezultate.
                    </Text>
                    <Button
                      label="Obriši napredak"
                      variant="destructive"
                      onClick={() => confirmFromMenu("clear")}
                    />
                  </VStack>
                  {appUpdate.version && (
                    <VStack gap={2}>
                      {appUpdate.supported && (
                        <Button
                          label="Provjeri ažuriranje"
                          variant="secondary"
                          isLoading={appUpdate.status === "checking"}
                          onClick={appUpdate.check}
                        />
                      )}
                      <Text as="p" type="supporting" color="secondary">
                        {releaseVersion ? `Verzija ${releaseVersion}` : `Testni build ${appUpdate.version}`}
                      </Text>
                      <Text as="p" type="supporting" color="secondary" role="status">
                        {updateMessages[appUpdate.status]}
                      </Text>
                    </VStack>
                  )}
                </VStack>
              </LayoutContent>
            }
          />
        </Dialog>
        <Dialog
          isOpen={questionNavigator && session.page === "question" && session.mode === "exam"}
          onOpenChange={setQuestionNavigator}
          variant="fullscreen"
          padding={4}
        >
          <Layout
            contentWidth="45rem"
            header={<DialogHeader title="Pitanja u području" hasDivider={false} endContent={<Button label="Zatvori" onClick={() => setQuestionNavigator(false)} />} />}
            content={
              <LayoutContent label="Pregled pitanja" padding={4}>
                <VStack gap={4}>
                  <Text as="p">Odgovoreno {sectionItems.length - unansweredInSection} od {sectionItems.length} · Bez odgovora {unansweredInSection}</Text>
                  <Text as="p" type="supporting">✓ odgovoreno · ○ bez odgovora</Text>
                  <Text as="p" role="timer">Preostalo {Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, "0")}</Text>
                  <HStack gap={2} wrap="wrap">
                    {sectionItems.map((item, number) => (
                      <Button
                        key={item.index}
                        label={`Pitanje ${number + 1}, ${item.answered ? "odgovoreno" : "bez odgovora"}${item.index === session.index ? ", trenutačno" : ""}`}
                        aria-label={`Pitanje ${number + 1}, ${item.answered ? "odgovoreno" : "bez odgovora"}${item.index === session.index ? ", trenutačno" : ""}`}
                        aria-current={item.index === session.index ? "step" : undefined}
                        variant={item.index === session.index ? "primary" : item.answered ? "question-answered" : "secondary"}
                        size="lg"
                        onClick={() => {
                          setSession((prev) => ({ ...prev, index: item.index }));
                          setQuestionNavigator(false);
                        }}
                      >
                        {number + 1} {item.answered ? "✓" : "○"}
                      </Button>
                    ))}
                  </HStack>
                  <Button label="Završi područje" onClick={() => { setQuestionNavigator(false); setConfirmAction("finish-section"); }} />
                </VStack>
              </LayoutContent>
            }
          />
        </Dialog>
        {confirmChoice && ["start-study", "start-exam"].includes(confirmAction) ? (
          <Dialog
            isOpen={true}
            onOpenChange={(open) => { if (!open) setConfirmAction(null); }}
            purpose="form"
            padding={4}
          >
            <VStack gap={4}>
              <DialogHeader title={confirmChoice.title} hasDivider={false} />
              <Text as="p">{confirmChoice.description}</Text>
              <VStack gap={3}>
                <Button label={session.mode === "exam" ? "Nastavi ispit" : "Nastavi vježbu"} variant="primary" onClick={() => { setConfirmAction(null); showView("app"); }} />
                <Button label={confirmChoice.actionLabel} variant="secondary" onClick={executeConfirmedAction} />
                <Button label="Odustani" variant="ghost" onClick={() => setConfirmAction(null)} />
              </VStack>
            </VStack>
          </Dialog>
        ) : confirmChoice && (
          <AlertDialog
            isOpen={true}
            onOpenChange={(open) => {
              if (!open) {
                setConfirmAction(null);
                if (returnToMenu) setMenu(true);
                setReturnToMenu(false);
              }
            }}
            title={confirmChoice.title}
            description={confirmChoice.description}
            actionLabel={confirmChoice.actionLabel}
            cancelLabel="Odustani"
            onAction={executeConfirmedAction}
          />
        )}
        <LayoutContent role="main" isScrollable={false} padding={0}>
          <HStack width="100%" justify="center">
            <VStack
              width="100%"
              maxWidth="70rem"
              paddingInline={isNarrow ? 3 : 6}
              paddingBlockStart={isNarrow ? 3 : 5}
              paddingBlockEnd={10}
            >
              {storageError && (
                <Banner
                  status="error"
                  title="Napredak nije moguće spremiti na ovom uređaju."
                  role="alert"
                />
              )}
              {startError && (
                <Banner
                  status="error"
                  title="Probni ispit nije dostupan"
                  description="Nema dovoljno provjerenih pitanja u svim područjima."
                />
              )}
              {view === "landing" ? (
                <Landing
                  headingRef={heading}
                  onSetup={(event, entry) => followMenuLink(event, "config", entry)}
                  onResume={canResume ? () => showView("app") : undefined}
                  resumeLabel={resumeLabel}
                  resumeDescription={resumeDescription}
                  onAbout={(event) => followMenuLink(event, "about")}
                  onGuide={(event) => followMenuLink(event, "guide")}
                  onPractice={(event, topicId) => followMenuLink(event, topicId)}
                />
              ) : view === "about" ? (
                <About
                  headingRef={heading}
                  onStart={() => showView("config", "study")}
                  onGuide={(event) => followMenuLink(event, "guide")}
                />
              ) : view === "guide" ? (
                <OperatingGuide
                  headingRef={heading}
                  onResume={canResume ? () => showView("app") : undefined}
                  resumeLabel={resumeLabel}
                />
              ) : Practice && isPractice ? (
                <VStack width="100%" maxWidth="63rem" style={{ marginInline: "auto" }}>
                  <Practice
                    key={view}
                    topic={practiceModule.topic}
                    headingRef={heading}
                    onResume={canResume ? (event) => followMenuLink(event, "app") : undefined}
                    resumeLabel={resumeLabel}
                    runningExamNote={runningExamNote}
                    round={topicRounds[view] ?? null}
                    onRoundChange={(update) => setTopicRounds((previous) => ({
                      ...previous,
                      [view]: update(previous[view] ?? null),
                    }))}
                  />
                </VStack>
              ) : contentError ? (
                <section>
                  <Heading ref={heading} tabIndex={-1} level={1}>Podaci nisu dostupni</Heading>
                  <Text as="p">
                    Poveži se s internetom i pokušaj ponovno.
                  </Text>
                  <Button
                    label="Pokušaj ponovno"
                    onClick={isPractice ? () => window.location.reload() : () => setFailure(false)}
                  />
                </section>
              ) : contentPending ? (
                <Text as="p" role="status">Učitavanje…</Text>
              ) : !validSession ? (
                <section>
                  <Heading ref={heading} tabIndex={-1} level={1}>Spremljena vježba nije dostupna</Heading>
                  <Text as="p">Spremljeni napredak ostaje dostupan za nove vježbe.</Text>
                  <Button label="Postavi novu vježbu" onClick={home} />
                </section>
              ) : view === "config" || session.page === "home" ? (
                <section>
                  <VStack paddingBlockEnd={isNarrow ? 4 : 6}>
                    <VStack paddingBlockEnd={isNarrow ? 0.5 : 1} gap={2}>
                      <Text as="p" type="supporting" weight="bold">
                        RADIOAMATERSKI ISPIT
                      </Text>
                      <Heading ref={heading} tabIndex={-1} level={1}>Priprema za ispit</Heading>
                      <Text as="p" type="body" color="secondary">
                        Odaberi razred i postavke za odabrani način pripreme.
                      </Text>
                    </VStack>
                  </VStack>
                  <Grid
                    columns={isHomeStacked ? 1 : 3}
                    gap={isHomeStacked ? 5 : 10}
                  >
                    <GridSpan columns={isHomeStacked ? 1 : 2}>
                      <VStack gap={8}>
                        <Segments
                          label="Ispitni razred"
                          value={selection.cls}
                          options={[
                            choice("A", "A razred"),
                            choice("P", "P razred"),
                          ]}
                          onChange={(v) => updateSelection("cls", v)}
                        />
                        <TabList
                          role="tablist"
                          aria-label="Način pripreme"
                          value={
                            selection.homeTab === "exam" ? "exam" : "study"
                          }
                          onChange={changeSetupTab}
                          layout="fill"
                          size="lg"
                          hasDivider
                        >
                          <Tab
                            value="study"
                            label="Učenje i vježbanje"
                            panelId="study-panel"
                          />
                          <Tab
                            value="exam"
                            label="Probni ispit"
                            panelId="exam-panel"
                          />
                        </TabList>
                        <section
                          role="tabpanel"
                          id="study-panel"
                          aria-label="Učenje i vježbanje"
                          hidden={selection.homeTab === "exam"}
                        >
                          <VStack gap={6}>
                            <Selector
                              label="Područje"
                              value={selection.category}
                              options={[
                                choice("all", "Sva područja"),
                                ...bank.categories.map((c) =>
                                  choice(c.id, c.name),
                                ),
                              ]}
                              onChange={(v) => updateSelection("category", v)}
                              width="100%"
                              size="lg"
                              presentation="adaptive"
                            />
                            {topics.length > 0 && (
                              <Selector
                                label="Tema"
                                value={selection.topic}
                                options={[
                                  choice("all", "Sve teme"),
                                  ...topics.map((t) => choice(t.id, t.name)),
                                ]}
                                onChange={(v) => updateSelection("topic", v)}
                                width="100%"
                                size="lg"
                                presentation="adaptive"
                              />
                            )}
                            <Selector
                              ref={studyFocusSelector}
                              label="Odabir pitanja"
                              value={selection.focus}
                              options={[
                                choice("all", "Sva pitanja"),
                                {
                                  value: "mistakes",
                                  label: "Netočni odgovori",
                                  description: "Pitanja s netočnim posljednjim odgovorom.",
                                },
                                {
                                  value: "due",
                                  label: "Za ponavljanje",
                                  description: "Pitanja koja je vrijeme ponovno vježbati.",
                                },
                              ]}
                              onChange={(v) => updateSelection("focus", v)}
                              width="100%"
                              size="lg"
                              presentation="adaptive"
                            />
                            <Segments
                              label="Broj pitanja za učenje"
                              value={selection.count}
                              options={[
                                choice("all", "Sva"),
                                choice("10", "10"),
                                choice("20", "20"),
                                choice("40", "40"),
                              ]}
                              onChange={(v) => updateSelection("count", v)}
                            />
                            <Segments
                              label="Redoslijed za učenje"
                              value={selection.order}
                              options={[
                                choice("source", "Po materijalima"),
                                choice("random", "Nasumično"),
                              ]}
                              onChange={(v) => updateSelection("order", v)}
                            />
                            <VStack gap={2}>
                              {available.length > 0 ? (
                                <Text id="study-count" as="p" role="status" color="secondary">
                                  {studyCount} {studyCount === 1 ? "pitanje" : "pitanja"} u vježbi
                                </Text>
                              ) : (
                                <VStack gap={2} role="status">
                                  <Heading id="study-count" level={3}>
                                    {selection.focus === "due"
                                      ? "Nema pitanja za ponavljanje"
                                      : selection.focus === "mistakes"
                                        ? "Nema pitanja s netočnim odgovorima"
                                        : "Nema pitanja u ovom odabiru"}
                                  </Heading>
                                  <Text as="p">Promijeni odabir pitanja ili područje za nastavak.</Text>
                                </VStack>
                              )}
                              <Button
                                label="Uči i vježbaj"
                                variant="primary"
                                size="lg"
                                width="100%"
                                aria-describedby="study-count study-description"
                                isDisabled={available.length === 0}
                                onClick={() => requestStart("study")}
                              />
                              {!available.length && selection.focus !== "all" && (
                                <Button
                                  label="Prikaži sva pitanja"
                                  onClick={() => {
                                    updateSelection("focus", "all");
                                    studyFocusSelector.current?.focus();
                                  }}
                                />
                              )}
                              <Text
                                id="study-description"
                                as="p"
                                type="supporting"
                              >
                                Bez vremenskog ograničenja. Nakon svakog
                                odgovora vidiš točan odgovor i dostupno
                                objašnjenje.
                              </Text>
                            </VStack>
                          </VStack>
                        </section>
                        <section
                          role="tabpanel"
                          id="exam-panel"
                          aria-label="Probni ispit"
                          hidden={selection.homeTab !== "exam"}
                        >
                          <VStack gap={6}>
                            <Segments
                              label="Odabir za probni ispit"
                              value={selection.examOrder}
                              options={[
                                choice("random", "Nasumično"),
                                choice("source", "Po materijalima"),
                              ]}
                              onChange={(v) => updateSelection("examOrder", v)}
                            />
                            <VStack gap={2}>
                              <Button
                                label="Pokreni probni ispit"
                                variant="primary"
                                size="lg"
                                width="100%"
                                aria-describedby="exam-description"
                                onClick={() => requestStart("exam")}
                              />
                              <Text
                                id="exam-description"
                                as="p"
                                type="supporting"
                              >
                                Pitanja iz svih područja rješavaš na vrijeme.
                                Rezultat vidiš nakon svakog područja i na kraju ispita.
                              </Text>
                            </VStack>
                          </VStack>
                        </section>
                      </VStack>
                    </GridSpan>
                    <StackItem crossAlignSelf="start">
                      <Card
                        role="complementary"
                        aria-label="Napredak"
                        padding={5}
                      >
                        <VStack gap={3}>
                          <Heading level={2}>
                            Napredak · {selection.cls}
                          </Heading>
                          <Text as="p">
                            <strong>
                              {eligible.filter((x) => progress[x.id]).length}
                            </strong>{" "}
                            / {eligible.length} pitanja isprobano
                          </Text>
                          <Text as="p">
                            <strong>
                              {eligible.reduce(
                                (n, x) => n + (progress[x.id]?.correct || 0),
                                0,
                              )}
                            </strong>{" "}
                            točnih ·{" "}
                            <strong>
                              {eligible.reduce(
                                (n, x) => n + (progress[x.id]?.incorrect || 0),
                                0,
                              )}
                            </strong>{" "}
                            netočnih
                          </Text>
                        </VStack>
                      </Card>
                    </StackItem>
                  </Grid>
                </section>
              ) : session.page === "intro" && q ? (
                <HStack justify="center">
                  <VStack as="section" width="100%" maxWidth="47.5rem" gap={4}>
                    <Text as="p" type="supporting" weight="bold">
                      PROBNI ISPIT · {session.cls} RAZRED
                    </Text>
                    <Heading ref={heading} tabIndex={-1} level={1}>{categoryName(q.category)}</Heading>
                    <Text as="p">
                      Vrijeme za područje: {examRules.minutes[q.category]}{" "}
                      minuta.
                    </Text>
                    <Text as="p" type="body" color="secondary">
                      Odbrojavanje traje i nakon osvježavanja stranice.
                    </Text>
                    <Button
                      label="Započni područje"
                      variant="primary"
                      size="lg"
                      onClick={() => {
                        const startedAt = Date.now();
                        setNow(startedAt);
                        setSession((s) => ({
                          ...s,
                          page: "question",
                          section: startExamSection(s.cls, q.category, startedAt),
                        }));
                      }}
                    />
                  </VStack>
                </HStack>
              ) : (session.page === "question" || reviewing) && q ? (
                <HStack justify="center">
                  <VStack as="section" width="100%" maxWidth="47.5rem">
                    <HStack justify="between">
                      <Text type="supporting" weight="bold">
                        {reviewing
                          ? "PREGLED ODGOVORA"
                          : session.mode === "study"
                            ? "UČENJE"
                            : "PROBNI ISPIT"}{" "}
                        · {session.cls}
                      </Text>
                      <Text type="supporting" weight="bold">
                        {session.index + 1} / {questions.length}
                      </Text>
                    </HStack>
                    <VStack gap={2} paddingBlockStart={2}>
                      <ProgressBar
                        label="Napredak kroz pitanja"
                        value={session.index + 1}
                        max={questions.length}
                        isLabelHidden
                        variant="accent"
                      />
                      {!reviewing && session.mode === "exam" && (
                        <Text as="p" type="body" color="secondary" role="timer">
                          Preostalo {Math.floor(remaining / 60)}:
                          {String(remaining % 60).padStart(2, "0")}
                        </Text>
                      )}
                      {!reviewing && session.mode === "exam" && (
                        <HStack paddingBlockStart={2}>
                          <Button label={`Pregled pitanja (${sectionItems.length - unansweredInSection}/${sectionItems.length})`} size="sm" onClick={() => setQuestionNavigator(true)} />
                        </HStack>
                      )}
                    </VStack>
                    <VStack
                      paddingBlockStart={isNarrow ? 6 : 8}
                      paddingBlockEnd={isNarrow ? 1.5 : 2}
                    >
                      <Text
                        as="p"
                        display="block"
                        type="supporting"
                        weight="bold"
                      >
                        {categoryName(q.category)}
                      </Text>
                    </VStack>
                    <Heading ref={heading} tabIndex={-1} level={2} accessibilityLevel={1}>
                      {q.question}
                    </Heading>
                    {promptImage && (
                      <VStack as="figure" paddingBlockStart={3} hAlign="start">
                        <img
                          src={promptImage.src}
                          alt={promptImage.alt}
                        />
                      </VStack>
                    )}
                    <VStack paddingBlock={isNarrow ? 3 : 4}>
                      <Grid
                        columns={q.answers.some((a) => answerImage(a)) ? 2 : 1}
                        gap={4}
                      >
                        {q.answers.map((a) => {
                          const img = answerImage(a);
                          return (
                            <Button
                              key={a.id}
                              label={`${a.id} ${a.text || img?.alt || ""}${revealed && a.id === q.correct ? " — točan odgovor" : revealed && selected === a.id && a.id !== q.correct ? " — tvoj netočan odgovor" : ""}`}
                              variant={
                                revealed && a.id === q.correct
                                  ? "answer-correct"
                                  : revealed && selected === a.id
                                    ? "answer-incorrect"
                                    : "answer"
                              }
                              width="100%"
                              onClick={() => answer(a.id)}
                              isDisabled={revealed}
                              aria-pressed={session.mode === "exam" && !reviewing ? selected === a.id : undefined}
                            >
                              <HStack
                                as="span"
                                gap={3}
                                vAlign="center"
                                width="100%"
                                paddingInlineEnd={8}
                              >
                                <b>{a.id}</b>
                                <StackItem as="span" size="fill">
                                  {a.text && (
                                    <Text type="inherit">{a.text}</Text>
                                  )}
                                  {img && <img src={img.src} alt={img.alt} />}
                                </StackItem>
                                <StackItem
                                  as="span"
                                  size="static"
                                  aria-hidden="true"
                                >
                                  <HStack as="span" width="1.5em" justify="center">
                                    {revealed && a.id === q.correct ? (
                                      <Icon icon="check" color="inherit" size="md" />
                                    ) : revealed && selected === a.id && a.id !== q.correct ? (
                                      <Icon icon="close" color="inherit" size="md" />
                                    ) : null}
                                  </HStack>
                                </StackItem>
                              </HStack>
                            </Button>
                          );
                        })}
                      </Grid>
                    </VStack>
                    {revealed && (
                      <VStack paddingBlockEnd={isNarrow ? 3 : 4}>
                        <Section variant="information-panel" padding={isNarrow ? 3 : 4}>
                          <VStack as="article" gap={3}>
                            <Heading ref={feedbackHeading} tabIndex={-1} level={3} accessibilityLevel={2}>
                              {verdict}{lesson?.discrepancy && selected != null ? " prema ključu" : ""}
                            </Heading>
                            <Text as="p" type="supporting">
                              Odgovor prema ključu HRS-a: {q.correct.toUpperCase()}
                            </Text>
                            {lesson && (
                              <QuestionLesson key={q.id} lesson={lesson} figureDescription={lesson.figureEquivalent} />
                            )}
                            {!lesson && (explanationsFailed ? (
                              <VStack gap={2} hAlign="start">
                                <Text as="p" role="status">Objašnjenje nije dostupno.</Text>
                                <Button label="Pokušaj ponovno" onClick={() => {
                                  feedbackHeading.current?.focus();
                                  setExplanationsFailed(false);
                                }} />
                              </VStack>
                            ) : !explanations && (
                              <Text as="p" role="status">Učitavanje objašnjenja…</Text>
                            ))}
                          </VStack>
                        </Section>
                      </VStack>
                    )}
                    {!reviewing && (nextAction || previousAction) && (
                      <HStack gap={2} wrap="wrap" justify="end">
                        {isNarrow
                          ? [nextAction, previousAction]
                          : [previousAction, nextAction]}
                      </HStack>
                    )}
                    {reviewing && (
                      <VStack gap={2}>
                        {reviewPosition > 0 && (
                          <Button
                            label="Prethodno pitanje"
                            onClick={() => reviewingSection ? setSession((prev) => ({ ...prev, index: sectionReview[reviewPosition - 1] })) : moveReview(-1)}
                          />
                        )}{" "}
                        {reviewPosition < reviewLength - 1 && (
                          <Button
                            label="Sljedeće pitanje"
                            variant="primary"
                            onClick={() => reviewingSection ? setSession((prev) => ({ ...prev, index: sectionReview[reviewPosition + 1] })) : moveReview(1)}
                          />
                        )}
                        <Button
                          label="Povratak na rezultat"
                          onClick={() =>
                            setSession((prev) => ({
                              ...prev,
                              page: reviewingSection ? "section-result" : "result",
                            }))
                          }
                        />
                      </VStack>
                    )}
                  </VStack>
                </HStack>
              ) : session.page === "question" ? (
                <section>
                  <Heading ref={heading} tabIndex={-1} level={1}>Nema pitanja u ovom odabiru.</Heading>
                  <Button label="Početna stranica" onClick={home} />
                </section>
              ) : completedResult ? (
                <HStack justify="center">
                  <VStack as="section" width="100%" maxWidth="47.5rem" gap={6}>
                    <Text as="p" type="supporting" weight="bold">REZULTAT PODRUČJA</Text>
                    <Heading ref={heading} tabIndex={-1} level={1}>{categoryName(session.completedCategory)}</Heading>
                    <Text type="display-1" weight="bold" hasTabularNumbers>{completedResult.percent} %</Text>
                    <ResultCounts result={completedResult} showTotal />
                    <HStack gap={3} wrap="wrap" vAlign="center">
                      <Text weight="semibold">{completedPassed ? "Zadovoljen prag" : "Ispod praga"}</Text>
                      <Text type="body" color="secondary">Potrebno je {examRules.threshold} %.</Text>
                    </HStack>
                    <VStack gap={3}>
                      <Button
                        label={`Pogledaj pogreške (${sectionMistakes.length})`}
                        size="lg"
                        isDisabled={!sectionMistakes.length}
                        onClick={() => setSession((prev) => ({ ...prev, page: "section-review", sectionReviewKind: "mistakes", index: sectionMistakes[0] }))}
                      />
                      <Button
                        label={`Pogledaj preskočena pitanja (${sectionUnanswered.length})`}
                        size="lg"
                        isDisabled={!sectionUnanswered.length}
                        onClick={() => setSession((prev) => ({ ...prev, page: "section-review", sectionReviewKind: "unanswered", index: sectionUnanswered[0] }))}
                      />
                      <Button
                        label={session.nextIndex < 0 ? "Ukupni rezultat" : "Sljedeće područje"}
                        variant="primary"
                        size="lg"
                        onClick={() => { setSession(continueExam); window.scrollTo(0, 0); }}
                      />
                    </VStack>
                  </VStack>
                </HStack>
              ) : result ? (
                <HStack justify="center">
                  <VStack as="section" width="100%" maxWidth="47.5rem" gap={session.mode === "exam" ? 6 : 4}>
                    <Text as="p" type="supporting" weight="bold">
                      {session.mode === "exam"
                        ? "PROBNI ISPIT"
                        : "VJEŽBA JE ZAVRŠENA"}
                    </Text>
                    <Heading ref={heading} tabIndex={-1} level={1}>
                      {session.mode === "exam"
                        ? sections.passed
                          ? "Zadovoljio si prag."
                          : "Prag nije zadovoljen."
                        : "Rezultat vježbe"}
                    </Heading>
                    <Text type="display-1" weight="bold" hasTabularNumbers>
                      {result.percent} %
                    </Text>
                    <ResultCounts result={result} />
                    {session.mode === "exam" ? (
                      <List
                        header={<Heading level={2}>Rezultati po područjima</Heading>}
                        edge="flush"
                        hasDividers
                      >
                        {sections.sections.filter((x) => x.total).map((x) => (
                          <ListItem
                            key={x.category}
                            label={<Text>{categoryName(x.category)}</Text>}
                            description={<Text color="secondary">{x.passed ? "Zadovoljen prag" : "Ispod praga"}</Text>}
                            endContent={<Text hasTabularNumbers>{x.correct} / {x.total} · {x.percent} %</Text>}
                          />
                        ))}
                      </List>
                    ) : (
                      sections.sections.filter((x) => x.total).map((x) => (
                        <Text as="p" key={x.category}>
                          {categoryName(x.category)}: <strong>{x.correct}/{x.total}</strong> ({x.percent} %)
                        </Text>
                      ))
                    )}
                    {session.mode === "exam" && (
                      <Text as="p" type="body" color="secondary">
                        Za prolaz je potrebno {examRules.threshold} % u svakom području.
                      </Text>
                    )}
                    {followUp && (
                      <VStack gap={3}>
                        {followUp.mistakes.length > 0 && (
                          <Button
                            label={`Vježbaj pogreške (${followUp.mistakes.length})`}
                            variant="primary"
                            size="lg"
                            onClick={() => practiceExamItems(followUp.mistakes)}
                          />
                        )}
                        <Button
                          label="Pregled odgovora"
                          variant={followUp.mistakes.length ? "secondary" : "primary"}
                          size="lg"
                          onClick={() => {
                            setSession((prev) => ({
                              ...prev,
                              page: "review",
                              index: 0,
                            }));
                            window.scrollTo(0, 0);
                          }}
                        />
                        {followUp.unanswered.length > 0 && (
                          <Button
                            label={`Vježbaj neodgovorena (${followUp.unanswered.length})`}
                            size="lg"
                            onClick={() =>
                              practiceExamItems(followUp.unanswered)
                            }
                          />
                        )}
                      </VStack>
                    )}
                    {restoreExamResult(session) && (
                      <Button
                        label="Povratak na rezultat ispita"
                        variant="primary"
                        onClick={returnToExam}
                      />
                    )}
                    <Button
                      label="Povratak na početnu"
                      variant={
                        session.mode === "exam" ? "ghost" : restoreExamResult(session) ? "secondary" : "primary"
                      }
                      onClick={() => showView("landing")}
                    />
                  </VStack>
                </HStack>
              ) : null}
            </VStack>
          </HStack>
        </LayoutContent>
      </Section>
    </Theme>
  );
}
createRoot(document.getElementById("app")).render(<App />);
