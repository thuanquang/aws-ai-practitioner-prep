"use client";
import RichText from './RichText';
import { useEffect, useRef, useState } from "react";
import { useSavedProgress } from "@/lib/use-saved-progress";
import { SaveIndicator } from "./SaveIndicator";
import {
  ArrowLeft,
  ArrowRight,
  ArrowSquareOut,
  Check,
  Clock,
  Flag,
  Moon,
  Sun,
  DownloadSimple,
  X,
  BookmarkSimple,
  Certificate,
} from "@phosphor-icons/react";
import { isCorrect, type ExamQuestion } from "@/lib/certification/questions";
import type { Progress, Run } from "@/lib/certification/state";
import type { CertificationId } from "@/lib/certification/types";
import { trackEndpoint, tracks } from "@/lib/certification/tracks";
import { CertificationProvider, useCertification } from "./CertificationContext";
import s from "./CertificationStudio.module.css";
import CertificationCoach from "./CertificationCoach";
import CertificationProgress from "./CertificationProgress";
import CertificationLibrary from "./CertificationLibrary";
import CertificationCourse, { nextCourseLesson } from "./CertificationCourse";
import CertificationDay from "./CertificationDay";
import type { DailySession } from "@/lib/certification/daily";
import { dailyPracticeQuestions, saveDailyRun, saveDailyStep } from "@/lib/certification/daily-progress";
import { buildDailyCurriculum } from "@/lib/certification/daily";
import { finishDailyBankBatch, nextDailyBankBatch } from "@/lib/certification/daily-bank";
import { answerRunQuestion, finishRun, finishMockReviewBatch, mockReviewComplete, nextMockReviewBatch } from '@/lib/certification/assessment';
import { migrateCurriculumProgress, transferResumedBankCredit } from '@/lib/certification/curriculum-progress';
import QuestionTeaching from './QuestionTeaching';
import { assessmentForReview, completeAssessmentReview, prepareAssessmentReview } from '@/lib/certification/assessment-review';
import { compactProgress, expandProgress } from '@/lib/certification/progress-storage';

type View = "day" | "practice" | "course" | "plan" | "learn" | "resources" | "results" | "library";
const duration = (seconds: number) =>
  `${Math.floor(Math.max(0, seconds) / 60)
    .toString()
    .padStart(
      2,
      "0",
    )}:${Math.max(0, seconds) % 60 < 10 ? "0" : ""}${Math.max(0, seconds) % 60}`;
export default function CertificationStudio({ certification = "aif" }: { certification?: CertificationId }) {
  return <CertificationProvider id={certification}><Studio key={certification} /></CertificationProvider>;
}
function Studio() {
  const track = useCertification();
  const { domains, examNotes, lessons, resources, roadmap, sources, questions, questionById,
    questionSources, chapters, courseLessons, courseLessonById } = track;
  const CHECKED = track.checked;
  const { attemptedIds, emptyProgress, makeRun, makePracticeRunForIds, progressSchema, score, emptyRecord,
    recordResponses, selectQuestions, bankQuestions } = track.state;
  const saved = useSavedProgress<Progress>(trackEndpoint(track, "progress"), emptyProgress, value => {
    const parsed = progressSchema.parse(expandProgress(value));
    return track.curriculum ? migrateCurriculumProgress(parsed, buildDailyCurriculum(track), questionById, track.curriculum.version) : parsed;
  }, compactProgress);
  const { progress, update, loaded } = saved;
  const clientId = saved.workspace;
  const loadError = saved.status.includes("Couldn’t load");
  const dialogRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    for (const child of Array.from(frameRef.current?.children ?? [])) {
      if (child instanceof HTMLElement && child.tagName !== "HEADER") child.inert = saved.conflict;
    }
  }, [saved.conflict]);
  const [view, setView] = useState<View>("day");
  const [dayRun, setDayRun] = useState<string | null>(null);
  const [returnDayId, setReturnDayId] = useState<string | null>(null);
  const [mode, setMode] = useState<"practice" | "mock">("practice");
  const [filter, setFilter] = useState("all");
  const [count, setCount] = useState(20);
  const [minutes, setMinutes] = useState(track.minutes);
  const [bank, setBank] = useState("all");
  const [balance, setBalance] = useState<"weighted" | "equal">("weighted");
  const [theme, setTheme] = useState("light");
  const [now, setNow] = useState(Date.now());
  const [reviewId, setReviewId] = useState<string | null>(null);
  const [reviewIndex, setReviewIndex] = useState(0);
  const [reviewFilter, setReviewFilter] = useState("all");
  const [day, setDay] = useState(1);
  const [lessonId, setLessonId] = useState("cloud");
  const [courseId, setCourseId] = useState(courseLessons[0].id);
  const [resourceGroup, setResourceGroup] = useState("All");
  const [info, setInfo] = useState(false);
  const [finishConfirm, setFinishConfirm] = useState(false);
  const [panel, setPanel] = useState<"explain" | "lesson" | "tutor" | "notes">(
    "explain",
  );
  const run = progress.active;
  const activeDayRun = dayRun ?? Object.entries(progress.daily).find(([, record]) => record.runId === run?.id)?.[0] ?? null;
  const activeDay = buildDailyCurriculum(track).find(day => day.id === activeDayRun);
  const isBankRun = activeDay?.kind === 'learn';
  const independentRun = run?.mode === 'mock' || run?.assessmentKind === 'mixed';
  const review = progress.history.find((r) => r.id === reviewId) ?? null;
  const reviewIds =
    review?.ids.filter(
      (id) =>
        reviewFilter === "all" ||
        (reviewFilter === "wrong" &&
          !isCorrect(review.questionSnapshots?.[id] ?? questionById[id], review.answers[id])) ||
        (reviewFilter === "flagged" && review.flags.includes(id)),
    ) ?? [];
  const displayedRun = view === "results" ? review : run;
  const displayedId =
    view === "results" ? reviewIds[reviewIndex] : run?.ids[run.index];
  const question = displayedId ? displayedRun?.questionSnapshots?.[displayedId] ?? questionById[displayedId] : null;
  const revealed = Boolean(
    question &&
    displayedRun &&
    (displayedRun.finishedAt || displayedRun.checked.includes(question.id)),
  );
  const lesson =
    lessons.find((l) => l.id === (question?.lesson ?? lessonId)) ?? lessons[0];
  const selectedLesson = lessons.find((l) => l.id === lessonId) ?? lessons[0];
  const seen = attemptedIds(progress);
  const missed = selectQuestions(progress, bank, "missed");
  const eligible = selectQuestions(progress, bank, filter);
  const bookmark = (id: string) =>
    update((p) => ({
      ...p,
      records: {
        ...p.records,
        [id]: {
          ...(p.records[id] ?? emptyRecord()),
          bookmarked: !p.records[id]?.bookmarked,
        },
      },
    }));
  const updateRun = (fn: (r: Run) => Run) =>
    update((p) => (p.active ? { ...p, active: fn(p.active) } : p));
  function finish() {
    if (!run) return;
    const completed = finishRun(run);
    const learningDay = buildDailyCurriculum(track).find(day => day.id === activeDayRun && day.kind === 'learn');
    update((p) => {
      let base: Progress = {
        ...recordResponses(p, completed, completed.ids),
        active: null,
        history: [completed, ...p.history.filter((r) => r.id !== completed.id)],
      };
      if (completed.mode === 'mock' || completed.assessmentKind === 'mixed') base = prepareAssessmentReview(base, completed, track);
      if (!activeDayRun) return base;
      if (activeDayRun === 'ongoing-practice') return saveDailyRun(base, activeDayRun, null);
      if (learningDay) return finishDailyBankBatch(base, learningDay, completed, questionById);
      if (activeDay?.kind === 'review') {
        const mock = assessmentForReview(activeDay, p);
        if (mock) {
          const repaired = finishMockReviewBatch(prepareAssessmentReview(base, mock, track), mock.id, completed, questionById);
          return completeAssessmentReview(repaired, activeDay, mock);
        }
      }
      if (!activeDay) base = transferResumedBankCredit(base, buildDailyCurriculum(track), completed, questionById);
      const withDay = saveDailyStep(base, activeDayRun, 1);
      return { ...withDay, daily: { ...withDay.daily, [activeDayRun]: { ...withDay.daily[activeDayRun], completedAt: Date.now(), runId: null } } };
    });
    setReviewId(completed.id);
    setReviewIndex(0);
    setReviewFilter("all");
    setView(activeDayRun ? "day" : "results");
    setReturnDayId(activeDay?.kind === 'mixed' ? 'checkpoint-repair'
      : activeDay?.kind === 'mock' ? buildDailyCurriculum(track).find(day => day.kind === 'review' && day.mockId === activeDay.id)?.id ?? null : activeDay?.id ?? null);
    setDayRun(null);
    setFinishConfirm(false);
  }
  useEffect(() => {
    const preference = localStorage.getItem("sa-rehearsal-theme") ??
      (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    setTheme(preference);
    document.documentElement.dataset.theme = preference;
  }, []);
  useEffect(() => {
    if (!loaded) return;
    setDay(roadmap.find(d => !progress.days.includes(d.day))?.day ?? roadmap.length);
    setCourseId(nextCourseLesson(progress, undefined, courseLessons, track.curriculum?.version));
  }, [saved.restoreCount]);
  useEffect(() => {
    const tick = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(tick);
  }, []);
  useEffect(() => {
    if (loaded && !saved.conflict && run?.endsAt && now >= run.endsAt) finish();
  }, [now, run?.endsAt]);
  useEffect(() => {
    setPanel("explain");
  }, [displayedId]);
  useEffect(() => {
    if (!info && !finishConfirm) return;
    const previous = document.activeElement as HTMLElement | null;
    const element = dialogRef.current;
    const focusable = () =>
      element?.querySelectorAll<HTMLElement>(
        'button:not(:disabled), a[href], select, textarea, [tabindex="0"]',
      );
    focusable()?.[0]?.focus();
    const trap = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;
      const items = focusable();
      if (!items?.length) return;
      const first = items[0],
        last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    element?.addEventListener("keydown", trap);
    return () => {
      element?.removeEventListener("keydown", trap);
      previous?.focus();
    };
  }, [info, finishConfirm]);
  const setAnswer = (answer: number[]) => {
    if (!question || revealed) return;
    updateRun((r) => answerRunQuestion(r, question.id, answer));
  };
  function start() {
    if (mode === "mock" && !mockAvailable) return;
    const next = makeRun(progress, mode, filter, count, minutes, bank, balance);
    if (!next.ids.length) return;
    update((p) => ({ ...p, active: next }));
    setView("practice");
    setReviewId(null);
  }
  function quickSample() {
    if (run) {
      setView("practice");
      return;
    }
    const next = makeRun(progress, "practice", "all", 5, track.minutes, bank, "equal");
    update((p) => ({ ...p, active: next }));
    setView("practice");
    setReviewId(null);
  }
  function startDayMock(day: DailySession) {
    if (run) { setView('day'); return; }
    if (!domains.every(d => bankQuestions('all').filter(q => q.source !== 'guided-lesson' && q.domain === d.id).length >= d.mock)) return;
    const next = makeRun(progress, "mock", "all", 65, track.minutes, "all", "weighted");
    next.mockId = day.id;
    update((p) => ({ ...saveDailyRun(p, day.id, next.id), active: next }));
    setDayRun(day.id);
    setView("day");
    setReviewId(null);
  }
  function startDayPractice(day: DailySession) {
    if (run) { setView('day'); return; }
    const mock = assessmentForReview(day, progress);
    const prepared = mock ? prepareAssessmentReview(progress, mock, track) : progress;
    if (day.kind === 'review' && !mock) return;
    if (mock && mockReviewComplete(prepared, mock.id)) {
      update(current => completeAssessmentReview(prepareAssessmentReview(current, mock, track), day, mock));
      return;
    }
    const ids = day.kind === 'learn' ? nextDailyBankBatch(day, progress)
      : mock ? nextMockReviewBatch(prepared, mock.id)
      : day.kind === 'mixed' ? makeRun(progress, 'practice', 'all', 15, track.minutes, 'all', 'equal').ids
      : dailyPracticeQuestions(buildDailyCurriculum(track), progress, [...bankQuestions('all'), ...buildDailyCurriculum(track).flatMap(day => day.questions.map(id => questionById[id]))], questionById, day.kind === 'review' ? 'review' : 'ongoing');
    if (!ids.length) return;
    const next = makePracticeRunForIds(progress, ids);
    if (day.kind === 'mixed') next.assessmentKind = 'mixed';
    if (day.kind === 'review') next.assessmentKind = 'repair';
    update((p) => ({ ...saveDailyRun(mock ? prepareAssessmentReview(p, mock, track) : p, day.id, next.id), active: next }));
    setDayRun(day.id);
    setView("day");
    setReviewId(null);
  }
  function practiceQuestion(q: ExamQuestion) {
    if (run) {
      setView("practice");
      return;
    }
    if (!bankQuestions('all').some(question => question.id === q.id)) return;
    const next = makePracticeRunForIds(progress, [q.id]);
    update((p) => ({ ...p, active: next }));
    setView("practice");
    setReviewId(null);
  }
  function checkAnswer() {
    if (!run || !question) return;
    const next = {
      ...run,
      checked: [...new Set([...run.checked, question.id])],
    };
    update((p) => ({
      ...recordResponses(p, next, [question.id]),
      active: next,
    }));
    setPanel("explain");
  }
  function renderLesson(l: (typeof lessons)[number]) {
    return (
      <>
        <h2>{l.title}</h2>
        {l.flow && (
          <ol className={s.flow}>
            {l.flow.map((step, i) => (
              <li key={step}>
                <span>{i + 1}</span>
                {step}
                {i < l.flow!.length - 1 && <ArrowRight aria-hidden size={17} />}
              </li>
            ))}
          </ol>
        )}
        <RichText>{l.body.join('\n\n')}</RichText>
        <h3>Make it concrete</h3>
        <RichText>{l.example}</RichText>
        <h3>Watch for this</h3>
        <RichText>{l.trap}</RichText>
        <div className={s.references}>
          {l.refs.map((key) => (
            <a
              href={sources[key].url}
              key={key}
              target="_blank"
              rel="noreferrer"
            >
              {sources[key].title}
              <ArrowSquareOut size={13} />
            </a>
          ))}
        </div>
      </>
    );
  }
  const totalAnswer =
    displayedRun && question ? (displayedRun.answers[question.id] ?? []) : [];
  const completeAnswer =
    question &&
    (question.kind === "single"
      ? totalAnswer.length === 1
      : question.kind === "multiple"
        ? totalAnswer.length === question.correct.length
        : totalAnswer.length === question.correct.length &&
          totalAnswer.every((i) => i >= 0));
  const optionOrder =
    question && displayedRun ? displayedRun.optionOrder[question.id] : [];
  const mockAvailable = domains.every(d => bankQuestions(bank).filter(q => q.source !== 'guided-lesson' && q.domain === d.id).length >= d.mock);
  const navDisabled = Boolean(independentRun);
  return (
    <main className={s.shell}>
      <div ref={frameRef} className={s.frame} data-conflict={saved.conflict || undefined}>
        <header className={s.header}>
          <strong className="brand"><Certificate size={20} weight="duotone" />{track.shortTitle} Prep</strong>
          <div className={s.headerActions}>
            <select aria-label="Certification" className={s.trackSelect} value={track.id} disabled={!loaded || saved.conflict}
              onChange={async e => {
                const path = e.target.value === "interview" ? "/interview" : e.target.value === "french" ? "/french" : e.target.value === "react" ? "/react" : tracks[e.target.value as CertificationId].path;
                if (!loaded || await saved.flush()) window.location.assign(path);
              }}>
              <option value="aif">AI Practitioner · AIF-C01</option>
              <option value="saa">Solutions Architect · SAA-C03</option>
              <option value="interview">Interview · OPSWAT</option>
              <option value="french">French · A0→B1</option>
              <option value="react">React · Agent-first</option>
            </select>
            <SaveIndicator status={saved.status} conflict={saved.conflict}
              retry={() => loaded ? void saved.flush() : void saved.load()}
              reload={() => { saved.download(); void saved.load(true); }} download={saved.download} />
            <button
              className={s.icon}
              onClick={() => {
                const t = theme === "light" ? "dark" : "light";
                setTheme(t);
                document.documentElement.dataset.theme = t;
                localStorage.setItem("sa-rehearsal-theme", t);
              }}
              aria-label="Change theme"
            >
              {theme === "light" ? <Moon size={19} /> : <Sun size={19} />}
            </button>
          </div>
        </header>
        <nav className={s.nav} aria-label="Certification preparation">
          {(["day", "practice", "course", "library", "learn", "resources"] as const).map(
            (v) => (
              <button
                key={v}
                disabled={
                  !loaded || (Boolean(run) && v === "library") ||
                  (navDisabled && v !== "practice" && v !== "day")
                }
                aria-current={view === v ? "page" : undefined}
                onClick={() => { setReturnDayId(null); setView(v); }}
              >
                {v === "day"
                  ? "Today"
                  : v === "practice"
                  ? "Practice"
                  : v === "course"
                    ? "Lessons"
                  : v === "library"
                    ? "Question bank"
                  : v === "learn"
                        ? "Reference"
                        : "Resources"}
              </button>
            ),
          )}
          <button className={s.about} onClick={() => setInfo(true)}>
            Exam details
          </button>
        </nav>
        {!loaded ? (
          <div className={s.loading} role="status">
            {loadError ? (
              <>
                <h2>Couldn’t load your progress</h2>
                <button className={s.primary} onClick={() => void saved.load()}>
                  Retry
                </button>
              </>
            ) : (
              <>
                <div className={s.skeleton} />
                <div className={s.skeleton} />
                <span>Opening your workspace…</span>
              </>
            )}
          </div>
        ) : view === "day" && !run ? (
          <CertificationDay track={track} progress={progress} clientId={clientId} update={update}
            onMock={startDayMock} onPractice={startDayPractice} initialDayId={returnDayId} />
        ) : view === "practice" && !run ? (
          <section className={s.home}>
            <div className={s.startColumn}>
              <span className={s.meta}>
                {track.code} ·{" "}
                {bankQuestions('all').length} approved bank questions
              </span>
              <h1>What will you practice?</h1>
              <div className={s.modeSwitch}>
                <button
                  aria-pressed={mode === "practice"}
                  onClick={() => setMode("practice")}
                >
                  Guided practice
                </button>
                <button
                  aria-pressed={mode === "mock"}
                  onClick={() => setMode("mock")}
                >
                  Timed mock
                </button>
              </div>
              <label className={s.bankLabel}>
                Question source
                <select
                  aria-label="Question source"
                  value={bank}
                  onChange={(e) => {
                    setBank(e.target.value);
                    setFilter("all");
                  }}
                >
                  <option value="all">
                    All questions ({bankQuestions('all').length})
                  </option>
                  {Object.entries(questionSources).filter(([id]) => bankQuestions(id).length > 0).map(([id, src]) => (
                    <option key={id} value={id}>
                      {src.name} ({bankQuestions(id).length})
                    </option>
                  ))}
                </select>
              </label>
              {track.id === "saa" && (
                <aside className={s.morePractice}>
                  <div>
                    <strong>Practice on CertSafari</strong>
                    <p>The original site offers its own quiz flow. Progress there is separate from this app.</p>
                  </div>
                  <a href={sources.certsafari.url} target="_blank" rel="noreferrer">
                    Open CertSafari <ArrowSquareOut size={16} />
                  </a>
                </aside>
              )}
              {mode === "practice" ? (
                <div className={s.formRow}>
                  <label>
                    Focus
                    <select
                      aria-label="Practice focus"
                      value={filter}
                      onChange={(e) => setFilter(e.target.value)}
                    >
                      <option value="all">All domains</option>
                      <option value="unseen">Not tried</option>
                      <option value="saved">Saved questions</option>
                      <option value="missed" disabled={!missed.length}>
                        Missed questions ({missed.length})
                      </option>
                      {domains.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Questions
                    <select
                      aria-label="Question count"
                      value={count}
                      onChange={(e) => setCount(Number(e.target.value))}
                    >
                      {[5, 10, 20, 25, 50, 65].map((n) => (
                        <option key={n}>{n}</option>
                      ))}
                    </select>
                  </label>
                </div>
              ) : (
                <>
                  <div className={s.mockFacts}>
                    <strong>
                      65 <small>questions</small>
                    </strong>
                    <strong>
                      {minutes} <small>minutes</small>
                    </strong>
                  </div>
                  <label className={s.checkLabel}>
                    <input
                      type="checkbox"
                      checked={minutes === track.minutes + 30}
                      onChange={(e) => setMinutes(e.target.checked ? track.minutes + 30 : track.minutes)}
                    />
                    Simulate approved ESL +30 accommodation
                  </label>
                </>
              )}
              {mode === "practice" && filter === "all" && (
                <div className={s.balanceRow}>
                  <span>Mix</span>
                  <button
                    aria-pressed={balance === "weighted"}
                    onClick={() => setBalance("weighted")}
                  >
                    Exam weighted
                  </button>
                  <button
                    aria-pressed={balance === "equal"}
                    onClick={() => setBalance("equal")}
                  >
                    Equal domains
                  </button>
                </div>
              )}
              <p className={s.muted}>
                {mode === "mock"
                  ? mockAvailable ? "No hints. Review after submitting." : bank === "guided-lesson" ? "Lesson checks are for learning. Choose All questions or an exam source for a full mock." : "This source has too few questions for a full mock. Choose All questions."
                  : `${eligible.length} available. Explanations and coaching as you go.`}
              </p>
              <button
                className={s.primary}
                onClick={start}
                disabled={mode === "practice" ? !eligible.length : !mockAvailable}
              >
                Start {mode === "mock" ? "mock" : "practice"}
                <ArrowRight size={18} />
              </button>
              <button className={s.textButton} onClick={quickSample}>
                Try a 5-question sample
                <ArrowRight size={15} />
              </button>
              <button className={s.textButton} onClick={() => setView("course")}>
                {Object.keys(progress.course).length
                  ? `Continue the lessons · ${courseLessons.filter(l => progress.course[l.id] !== undefined || progress.course[`${l.id}:explained-v1`] !== undefined).length}/${courseLessons.length} lessons`
                  : "Explore the lesson library"}
                <ArrowRight size={15} />
              </button>
              <p className={s.fine}>
                Sources are labeled on every question. None are released AWS
                exam questions.
              </p>
            </div>
            <aside className={s.overview}>
              <CertificationProgress
                progress={progress}
                source={bank}
                onDomain={(id) => {
                  setFilter(String(id));
                  setMode("practice");
                }}
              />
              <h2>Recent sessions</h2>
              {progress.history.length ? (
                <div className={s.history}>
                  {progress.history.slice(0, 8).map((r) => (
                    <button
                      key={r.id}
                      onClick={() => {
                        setReviewId(r.id);
                        setReviewIndex(0);
                        setReviewFilter("all");
                        setView("results");
                      }}
                    >
                      <span>
                        {r.mode === "mock" ? "Timed mock" : "Practice"}
                        <small>
                          {new Date(r.finishedAt!).toLocaleDateString()} ·{" "}
                          {r.ids.length}{" "}
                          {r.ids.length === 1 ? "question" : "questions"}
                        </small>
                      </span>
                      <strong>
                        {score(r).percent}%<ArrowRight size={15} />
                      </strong>
                    </button>
                  ))}
                </div>
              ) : (
                <p className={s.muted}>Your first result will appear here.</p>
              )}
            </aside>
          </section>
        ) : ((view === "practice" || view === "day") && run) || (view === "results" && review) ? (
          <section className={s.session}>
            <div className={s.sessionTop}>
              {view === "results" ? (
                <>
                  <div>
                    <strong>
                      {score(review!).correct}/{review!.ids.length} correct ·{" "}
                      {score(review!).percent}%
                    </strong>
                    <span className={s.meta}>
                      Raw practice score, not an AWS scaled score.{" "}
                      {review!.seenBefore} previously attempted.
                      {' '}{review!.repeatedFromMocks ?? 0} repeated from earlier mocks. Submission, completed repairs and readiness evidence are separate.
                    </span>
                  </div>
                  <button
                    className={s.secondary}
                    onClick={() => setView("practice")}
                  >
                    Done
                  </button>
                </>
              ) : (
                <>
                  <span>
                    {run!.mode === "mock" ? "Timed mock" : isBankRun ? "Day bank quiz" : "Guided practice"}{" "}
                    <strong>
                      {run!.index + 1}/{run!.ids.length}
                    </strong>
                  </span>
                  <span
                    className={s.timer}
                    data-low={Boolean(
                      run?.endsAt && run.endsAt - now < 300_000,
                    )}
                  >
                    <Clock size={17} />
                    {isBankRun ? 'Untimed' : duration(
                      Math.floor(
                        run!.endsAt
                          ? (run!.endsAt - now) / 1000
                          : (now - run!.startedAt) / 1000,
                      ),
                    )}
                  </span>
                  <button
                    className={s.secondary}
                    onClick={() => setFinishConfirm(true)}
                  >
                    Finish
                  </button>
                </>
              )}
            </div>
            <div className={s.sessionBody}>
              <div className={s.questionColumn}>
                {view === "results" && (
                  <div className={s.reviewBar}>
                    <label>
                      Review
                      <select
                        aria-label="Review questions"
                        value={reviewFilter}
                        onChange={(e) => {
                          setReviewFilter(e.target.value);
                          setReviewIndex(0);
                        }}
                      >
                        <option value="all">All questions</option>
                        <option value="wrong">Incorrect / unanswered</option>
                        <option value="flagged">Flagged</option>
                      </select>
                    </label>
                    <span>
                      {reviewIds.length}{" "}
                      {reviewIds.length === 1 ? "question" : "questions"}
                    </span>
                  </div>
                )}
                {question && displayedRun ? (
                  <>
                    <div className={s.questionScroll}>
                      <div className={s.qMeta}>
                        <div>
                          <span>{independentRun && !revealed ? 'Mixed scenario · topic hidden' : domains[question.domain - 1].name}</span>
                          {(!independentRun || revealed) && <div className={s.sourceLine}>
                            <a
                              href={question.sourceUrl ?? questionSources[question.source].url}
                              target="_blank"
                              rel="noreferrer"
                            >
                              {questionSources[question.source].name}
                              <ArrowSquareOut size={11} />
                            </a>
                            <a
                              href={questionSources[question.source].licenseUrl ?? (questionSources[question.source].license === "MIT" ? `/certification/${question.source}-LICENSE.txt` : track.noticesUrl)}
                              target="_blank"
                              rel="noreferrer"
                            >
                              {questionSources[question.source].license}
                            </a>
                          </div>}
                        </div>
                        <div className={s.questionTools}>
                          <button
                            className={s.icon}
                            aria-label={
                              progress.records[question.id]?.bookmarked
                                ? "Unsave question"
                                : "Save question"
                            }
                            aria-pressed={Boolean(
                              progress.records[question.id]?.bookmarked,
                            )}
                            onClick={() => bookmark(question.id)}
                          >
                            <BookmarkSimple
                              size={18}
                              weight={
                                progress.records[question.id]?.bookmarked
                                  ? "fill"
                                  : "regular"
                              }
                            />
                          </button>
                          {!displayedRun.finishedAt && (
                            <button
                              className={s.icon}
                              aria-label={
                                displayedRun.flags.includes(question.id)
                                  ? "Unflag question"
                                  : "Flag question"
                              }
                              aria-pressed={displayedRun.flags.includes(
                                question.id,
                              )}
                              onClick={() =>
                                updateRun((r) => ({
                                  ...r,
                                  flags: r.flags.includes(question.id)
                                    ? r.flags.filter((id) => id !== question.id)
                                    : [...r.flags, question.id],
                                }))
                              }
                            >
                              <Flag
                                size={18}
                                weight={
                                  displayedRun.flags.includes(question.id)
                                    ? "fill"
                                    : "regular"
                                }
                              />
                            </button>
                          )}
                        </div>
                      </div>
                      <h2 className={s.prompt}><RichText inline>{question.prompt}</RichText></h2>
                      <span className={s.instruction}>
                        {question.kind === "multiple"
                          ? `Select ${question.correct.length}.`
                          : question.kind === "ordering"
                            ? "Choose the correct sequence."
                            : question.kind === "matching"
                              ? "Choose one match for each row."
                              : "Select one answer."}
                      </span>
                      <fieldset className={s.options} disabled={revealed}>
                        <legend className={s.sr}>Answer options</legend>
                        {question.kind === "matching" ||
                        question.kind === "ordering"
                          ? question.correct.map((_, i) => (
                              <label
                                className={s.matchRow}
                                key={i}
                                data-result={
                                  revealed
                                    ? totalAnswer[i] === question.correct[i]
                                      ? "correct"
                                      : "wrong"
                                    : undefined
                                }
                              >
                                <span>
                                  {question.pairs?.[i] ?? `Position ${i + 1}`}
                                </span>
                                <select
                                  aria-label={
                                    question.pairs?.[i] ?? `Position ${i + 1}`
                                  }
                                  value={totalAnswer[i] ?? -1}
                                  onChange={(e) => {
                                    const a = question.correct.map(
                                      (_, j) => totalAnswer[j] ?? -1,
                                    );
                                    a[i] = Number(e.target.value);
                                    setAnswer(a);
                                  }}
                                >
                                  <option value={-1}>Choose…</option>
                                  {optionOrder.map((idx) => (
                                    <option value={idx} key={idx}>
                                      {question.options[idx]}
                                    </option>
                                  ))}
                                </select>
                                {revealed &&
                                  totalAnswer[i] !== question.correct[i] && (
                                    <small
                                      className={
                                        totalAnswer[i] === question.correct[i]
                                          ? s.correctText
                                          : s.incorrectText
                                      }
                                    >
                                      Correct:{" "}
                                      {question.options[question.correct[i]]}
                                    </small>
                                  )}
                              </label>
                            ))
                          : optionOrder.map((idx, visual) => (
                              <label
                                key={idx}
                                className={s.option}
                                data-selected={totalAnswer.includes(idx)}
                                data-result={
                                  revealed
                                    ? question.correct.includes(idx)
                                      ? "correct"
                                      : totalAnswer.includes(idx)
                                        ? "wrong"
                                        : undefined
                                    : undefined
                                }
                              >
                                <input
                                  type={
                                    question.kind === "single"
                                      ? "radio"
                                      : "checkbox"
                                  }
                                  name={question.id}
                                  checked={totalAnswer.includes(idx)}
                                  onChange={() =>
                                    setAnswer(
                                      question.kind === "single"
                                        ? [idx]
                                        : totalAnswer.includes(idx)
                                          ? totalAnswer.filter((i) => i !== idx)
                                          : [...totalAnswer, idx],
                                    )
                                  }
                                />
                                <span className={s.letter}>
                                  {String.fromCharCode(65 + visual)}
                                </span>
                                <RichText inline>{question.options[idx]}</RichText>
                                {revealed && question.correct.includes(idx) && (
                                  <Check
                                    aria-label="Correct option"
                                    size={18}
                                  />
                                )}
                              </label>
                            ))}
                      </fieldset>
                    </div>
                    <div className={s.answerActions}>
                      {view === "results" ? (
                        <>
                          <button
                            className={s.secondary}
                            disabled={reviewIndex === 0}
                            onClick={() => setReviewIndex((n) => n - 1)}
                          >
                            <ArrowLeft size={17} />
                            Previous
                          </button>
                          <span>
                            {reviewIndex + 1}/{reviewIds.length}
                          </span>
                          <button
                            className={s.primary}
                            disabled={reviewIndex >= reviewIds.length - 1}
                            onClick={() => setReviewIndex((n) => n + 1)}
                          >
                            Next
                            <ArrowRight size={17} />
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            className={s.secondary}
                            disabled={run!.index === 0}
                            onClick={() =>
                              updateRun((r) => ({ ...r, index: r.index - 1 }))
                            }
                          >
                            <ArrowLeft size={17} />
                            Back
                          </button>
                          {run!.mode === "practice" && !independentRun && !revealed ? (
                            <button
                              className={`${s.primary} ${s.advance}`}
                              disabled={!completeAnswer}
                              onClick={checkAnswer}
                            >
                              Check answer
                              <Check size={17} />
                            </button>
                          ) : (
                            <button
                              className={`${s.primary} ${s.advance}`}
                              onClick={() =>
                                run!.index === run!.ids.length - 1
                                  ? setFinishConfirm(true)
                                  : updateRun((r) => ({
                                      ...r,
                                      index: r.index + 1,
                                    }))
                              }
                            >
                              {run!.index === run!.ids.length - 1
                                ? "Review & finish"
                                : "Next"}
                              <ArrowRight size={17} />
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </>
                ) : (
                  <div className={s.loading}>
                    <h2>No questions in this filter</h2>
                    <p>Choose another review filter.</p>
                  </div>
                )}
              </div>
              <aside className={s.insightColumn}>
                {question && (revealed || (run?.mode === "practice" && !independentRun)) ? (
                  <>
                    <div className={s.panelTabs}>
                      {(["explain", "lesson", "tutor", "notes"] as const).map(
                        (t) => (
                          <button
                            key={t}
                            aria-pressed={panel === t}
                            onClick={() => { setPanel(t); if (!revealed && (t === 'tutor' || t === 'lesson')) updateRun(r => ({...r, aidedIds: [...new Set([...(r.aidedIds ?? []), question.id])]})); }}
                          >
                            {t === "explain"
                              ? revealed
                                ? "Explanation"
                                : "Hint"
                              : t === "lesson"
                                ? "Learn this"
                                : t === "notes"
                                  ? "My notes"
                                  : "AI coach"}
                          </button>
                        ),
                      )}
                    </div>
                    <div
                      className={
                        panel === "tutor" ? s.chatPanel : s.panelContent
                      }
                    >
                      {panel === "explain" ? (
                        !revealed ? (
                          <>
                            <h2>Take your best shot</h2>
                            <p>Need a nudge? Ask your AI coach for a hint.</p>
                            <button
                              className={s.secondary}
                              onClick={() => { setPanel('tutor'); updateRun(r => ({...r, aidedIds: [...new Set([...(r.aidedIds ?? []), question.id])]})); }}
                            >
                              Get a hint
                              <ArrowRight size={16} />
                            </button>
                          </>
                        ) : (
                          <>
                            <h2
                              className={
                                isCorrect(question, totalAnswer)
                                  ? s.correctText
                                  : s.incorrectText
                              }
                            >
                              {isCorrect(question, totalAnswer)
                                ? "Correct"
                                : "Let’s clear this up"}
                            </h2>
                            <RichText>{question.explanation}</RichText>
                            <QuestionTeaching track={track} questionId={question.id} />
                            {Boolean(question.rationales?.some(Boolean)) && (
                              <details className={s.rationaleDetails}>
                                <summary>
                                  Why the other options don’t fit
                                </summary>
                                {question.rationales!.map((text, i) =>
                                  text ? (
                                    <div key={i}>
                                      <strong>
                                        <RichText inline>{question.options[i]}</RichText>: {" "}
                                      </strong>
                                      <RichText>{text}</RichText>
                                    </div>
                                  ) : null,
                                )}
                              </details>
                            )}
                            <button
                              className={s.textButton}
                              onClick={() => setPanel("lesson")}
                            >
                              Understand the concept
                              <ArrowRight size={15} />
                            </button>
                            <div className={s.references}>
                              {lesson.refs.map((key) => (
                                <a
                                  key={key}
                                  href={sources[key].url}
                                  target="_blank"
                                  rel="noreferrer"
                                >
                                  {sources[key].title}
                                  <ArrowSquareOut size={13} />
                                </a>
                              ))}
                            </div>
                          </>
                        )
                      ) : panel === "lesson" ? (
                        track.placementByQuestionId?.[question.id] ? <QuestionTeaching track={track} questionId={question.id} /> : renderLesson(lesson)
                      ) : panel === "notes" ? (
                        <>
                          <h2>Your takeaway</h2>
                          <label>
                            What will you remember?
                            <textarea
                              className={s.notesInput}
                              aria-label="Question notes"
                              placeholder="The clue I missed, and the rule to remember…"
                              value={progress.records[question.id]?.note ?? ""}
                              maxLength={2400}
                              onChange={(e) => {
                                const note = e.target.value,
                                  id = question.id;
                                update((p) => ({
                                  ...p,
                                  records: {
                                    ...p.records,
                                    [id]: {
                                      ...(p.records[id] ?? emptyRecord()),
                                      note,
                                    },
                                  },
                                }));
                              }}
                            />
                          </label>
                          <p className={s.fine}>
                            Saved with this question. Find it later in Question
                            bank → With notes.
                          </p>
                          <details><summary>Formatting help</summary><p>Use **bold**, - bullets, numbered lists, and fenced code blocks. Write formulas between double-dollar signs, such as {'$$F_1 = 2PR/(P+R)$$'}. Single-dollar amounts stay as currency.</p></details>
                          {progress.records[question.id]?.note && <section aria-label="Note preview"><h3>Preview</h3><RichText>{progress.records[question.id].note}</RichText></section>}
                        </>
                      ) : (
                        <CertificationCoach
                          key={question.id}
                          clientId={clientId}
                          questionId={question.id}
                          answer={totalAnswer}
                          history={progress.chats[question.id] ?? []}
                          revealed={revealed}
                          onReply={(messages) => {
                            const id = question.id;
                            update((p) => ({
                              ...p,
                              chats: {
                                ...p.chats,
                                [id]: [
                                  ...(p.chats[id] ?? []),
                                  ...messages,
                                ].slice(-16),
                              },
                            }));
                          }}
                        />
                      )}
                    </div>
                  </>
                ) : (
                  <div className={s.panelContent}>
                    <h2>
                      {run?.mode === "mock"
                        ? "Question navigator"
                        : "Take your best shot"}
                    </h2>
                    <p className={s.muted}>
                      {run?.mode === "mock"
                        ? "Flag uncertain answers. Explanations unlock when you finish."
                        : "Choose an answer first. Then explore the explanation, lesson or tutor."}
                    </p>
                    {run && (
                      <div className={s.questionGrid}>
                        {run.ids.map((id, i) => (
                          <button
                            key={id}
                            className={i === run.index ? s.current : ""}
                            data-answered={Boolean(
                              run.answers[id]?.some((n) => n >= 0),
                            )}
                            aria-label={`Question ${i + 1}${run.flags.includes(id) ? ", flagged" : ""}`}
                            onClick={() =>
                              updateRun((r) => ({ ...r, index: i }))
                            }
                          >
                            {i + 1}
                            {run.flags.includes(id) && (
                              <Flag size={9} weight="fill" />
                            )}
                          </button>
                        ))}
                      </div>
                    )}
                    {run && (
                      <p className={s.fine}>
                        {
                          run.ids.filter((id) =>
                            run.answers[id]?.some((n) => n >= 0),
                          ).length
                        }{" "}
                        answered · {run.flags.length} flagged
                      </p>
                    )}
                  </div>
                )}
                {view === "results" && review && (
                  <div className={s.resultDomains}>
                    {domains.map((d) => {
                      const v = score(review, d.id);
                      return (
                        <span key={d.id}>
                          {d.name}
                          <strong>
                            {v.total
                              ? `${v.correct}/${v.total}`
                              : "Not covered"}
                          </strong>
                        </span>
                      );
                    })}
                  </div>
                )}
              </aside>
            </div>
          </section>
        ) : view === "course" ? (
          <CertificationCourse
            progress={progress}
            update={update}
            lessonId={courseId}
            onLesson={setCourseId}
            onPractice={(domain) => {
              setFilter(String(domain));
              setMode("practice");
              setBank("all");
              setView("practice");
            }}
          />
        ) : view === "library" ? (
          <CertificationLibrary
            key={bank}
            progress={progress}
            source={bank}
            onSource={setBank}
            onPractice={practiceQuestion}
            onBookmark={bookmark}
          />
        ) : view === "plan" ? (
          <section className={s.reading}>
            <aside className={s.sideList}>
              <h2>Your {roadmap.length}-day study plan</h2>
              {roadmap.map((d) => (
                <button
                  aria-current={day === d.day ? "step" : undefined}
                  key={d.day}
                  onClick={() => setDay(d.day)}
                >
                  <span className={s.dayNumber}>
                    {progress.days.includes(d.day) ? (
                      <Check size={15} />
                    ) : (
                      d.day
                    )}
                  </span>
                  <span>{d.title}</span>
                </button>
              ))}
            </aside>
            <article className={s.article}>
              <p className={s.fine}>Previous study schedule · Today is the current guided learning path.</p>
              <button className={s.secondary} onClick={() => setView("day")}>Back to Today</button>
              <span className={s.meta}>
                Day {day} · {roadmap[day - 1].minutes} minutes
              </span>
              <h1>{roadmap[day - 1].title}</h1>
              <p>
                {track.id === "saa" ? "Follow the course, draw the architecture, then test your reasoning. Extend the plan if you need more hands-on time." : "Use your engineering and applied-AI experience. Learn the AWS concepts from scratch where needed."}
              </p>
              <ol className={s.tasks}>
                {roadmap[day - 1].tasks.map((t) => (
                  <li key={t}><RichText inline>{t}</RichText></li>
                ))}
              </ol>
              <h2>Understand before moving on</h2>
              <RichText>{roadmap[day - 1].check}</RichText>
              <div className={s.topicLinks}>
                {roadmap[day - 1].course.map((id) => {
                  const chapter = chapters.find((c) => c.id === id);
                  const archivedLesson = Object.values(courseLessonById).find(lesson=>lesson.chapter.id===id);
                  return (
                    <button
                      key={id}
                      className={s.secondary}
                      disabled={!chapter && !archivedLesson && !courseLessonById[id]}
                      onClick={() => {
                        setCourseId(chapter ? nextCourseLesson(progress, chapter, [], track.curriculum?.version) : archivedLesson?.id ?? id);
                        setView("course");
                      }}
                    >
                      {chapter?.title ?? archivedLesson?.chapter.title ?? courseLessonById[id]?.title ?? 'Historical lesson reference'}
                      <ArrowRight size={15} />
                    </button>
                  );
                })}
                {roadmap[day - 1].topics.map((id) => (
                  <button
                    key={id}
                    className={s.secondary}
                    onClick={() => {
                      setLessonId(id);
                      setView("learn");
                    }}
                  >
                    {lessons.find((l) => l.id === id)?.title}
                    <ArrowRight size={15} />
                  </button>
                ))}
              </div>
              <div className={s.references}>
                {roadmap[day - 1].refs.map((key) => (
                  <a
                    href={sources[key].url}
                    key={key}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {sources[key].title}
                    <ArrowSquareOut size={14} />
                  </a>
                ))}
              </div>
              <button
                className={s.primary}
                onClick={() =>
                  update((p) => ({
                    ...p,
                    days: p.days.includes(day)
                      ? p.days.filter((d) => d !== day)
                      : [...p.days, day],
                  }))
                }
              >
                {progress.days.includes(day)
                  ? "Mark incomplete"
                  : "Mark complete"}
                <Check size={18} />
              </button>
              <p className={s.fine}>
                Your {roadmap.length} days start when you start studying, not from the
                research date. Completion is your own checklist, not an
                exam-readiness guarantee.
              </p>
            </article>
          </section>
        ) : view === "learn" ? (
          <section className={s.reading}>
            <aside className={s.sideList}>
              <h2>Reference</h2>
              {lessons.map((l) => (
                <button
                  key={l.id}
                  aria-current={lessonId === l.id ? "page" : undefined}
                  onClick={() => setLessonId(l.id)}
                >
                  {l.title}
                </button>
              ))}
              <a
                className={s.download}
                href={trackEndpoint(track, "handbook")}
                download
              >
                <DownloadSimple size={16} />
                Download full guide
              </a>
            </aside>
            <article className={s.article}>
              {renderLesson(selectedLesson)}
            </article>
          </section>
        ) : view === "resources" ? (
          <section className={s.resourcePage}>
            <div className={s.resourceHead}>
              <div>
                <h1>Use the right material</h1>
                <p>
                  Official AWS first. One course, one extra question bank.
                  Checked {CHECKED}.
                </p>
              </div>
              <a
                className={s.secondary}
                href={trackEndpoint(track, "handbook")}
                download
              >
                <DownloadSimple size={17} />
                Full guide
              </a>
            </div>
            <button className={s.secondary} onClick={() => setView("plan")}>Previous study plan</button>
            <div className={s.filters}>
              {["All", "Official", "Courses", "Practice", "Community"].map(
                (g) => (
                  <button
                    key={g}
                    aria-pressed={resourceGroup === g}
                    onClick={() => setResourceGroup(g)}
                  >
                    {g}
                  </button>
                ),
              )}
            </div>
            <div className={s.resourceList}>
              {(resourceGroup === "All" || resourceGroup === "Community") && (
                <div className={s.importNotice}>
                  <strong>Questions in this app</strong>
                  <p>
                    {track.notice}
                  </p>
                  <a
                    href={track.noticesUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Attribution and import record
                  </a>
                </div>
              )}
              {resources
                .filter(
                  (r) => resourceGroup === "All" || r.group === resourceGroup,
                )
                .map((r) => (
                  <div className={s.resource} key={r.key}>
                    <div>
                      <a
                        href={sources[r.key].url}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {sources[r.key].title}
                        <ArrowSquareOut size={16} />
                      </a>
                      <RichText>{r.note}</RichText>
                    </div>
                    <span>{r.access}</span>
                  </div>
                ))}
            </div>
          </section>
        ) : null}
        {(info || finishConfirm) && (
          <div
            className={s.overlay}
            onClick={() => {
              setInfo(false);
              setFinishConfirm(false);
            }}
          >
            <section
              role="dialog"
              ref={dialogRef}
              aria-modal="true"
              aria-label={info ? "Exam details" : "Finish session"}
              className={s.dialog}
              onClick={(e) => e.stopPropagation()}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  setInfo(false);
                  setFinishConfirm(false);
                }
              }}
            >
              <button
                className={s.close}
                autoFocus
                aria-label="Close dialog"
                onClick={() => {
                  setInfo(false);
                  setFinishConfirm(false);
                }}
              >
                <X size={20} />
              </button>
              {info ? (
                <>
                  <h1>{track.code} essentials</h1>
                  {examNotes.map((note) => (
                    <p key={note}>{note}</p>
                  ))}
                  <div className={s.references}>
                    {(
                      [
                        "exam",
                        "guide",
                        "policies",
                        "after",
                        "agreement",
                      ] as const
                    ).map((k) => (
                      <a
                        key={k}
                        target="_blank"
                        rel="noreferrer"
                        href={sources[k].url}
                      >
                        {sources[k].title}
                        <ArrowSquareOut size={14} />
                      </a>
                    ))}
                  </div>
                </>
              ) : (
                <>
                  <h1>Finish this session?</h1>
                  <p>
                    {run?.ids.filter(
                      (id) => !run.answers[id]?.some((n) => n >= 0),
                    ).length ?? 0}{" "}
                    unanswered. Incomplete or unanswered questions count as
                    incorrect.
                  </p>
                  <div className={s.formRow}>
                    <button
                      className={s.secondary}
                      onClick={() => setFinishConfirm(false)}
                    >
                      Keep answering
                    </button>
                    <button className={s.primary} onClick={finish}>
                      Submit & review
                    </button>
                  </div>
                </>
              )}
            </section>
          </div>
        )}
      </div>
    </main>
  );
}
