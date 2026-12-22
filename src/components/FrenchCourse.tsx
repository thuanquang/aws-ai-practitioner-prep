"use client";
import { useEffect, useMemo, useState } from "react";
import { ArrowSquareOut, CaretDown, Moon, Sun, Translate, Trash } from "@phosphor-icons/react";
import RichText from "./RichText";
import InterviewLessonView from "./InterviewLessonView";
import { SaveIndicator } from "./SaveIndicator";
import FeedbackMarks from "./FeedbackMarks";
import FrenchAssessment from "./FrenchAssessment";
import FrenchCoach from "./FrenchCoach";
import FrenchAnswers from "./FrenchAnswers";
import FrenchEarTest from "./FrenchEarTest";
import { PronounceProvider } from "./Pronounce";
import s from "./InterviewPrep.module.css";
import f from "./FrenchCourse.module.css";
import { useSavedProgress } from "@/lib/use-saved-progress";
import { CATCH_UP_DAYS, TOTAL_STUDY_DAYS, phaseById, phases, planTasks, planUnits, plannedMinutesThrough, plannedMinutesTotal, unitById, unitLabel, unitMinutes, unitOfTask } from "@/lib/french/plan";
import { notUsed, resourceById, resources, skillLabels } from "@/lib/french/resources";
import { EAR_PASS, EAR_QUESTIONS } from "@/lib/french/ear";
import { frenchLessons } from "@/lib/french/lessons";
import { conceptLabel, unitLedger } from "@/lib/french/ledger";
import { DELF_B1_FEE, DELF_INFO_URL } from "@/lib/french/assessment";
import {
  LOG_NOTE_LIMIT, catchUpsDone, cleanFrenchProgress, emptyFrenchProgress, fittingSession, isUnitDone, localToday, loggedMinutes,
  newEntryId, nextUnit, pace, studyDaysDone, unitDaysDone, type FrenchProgress, type LogEntry, type Mark,
} from "@/lib/french/progress";
import { duration, formatDate, hours, plural } from "@/lib/french/format";
import type { FrenchTask, PlanUnit, TaskKind } from "@/lib/french/types";

const ENDPOINT = "/api/french/progress";
const paths: Record<string, string> = { aif: "/certification", saa: "/certification/saa", interview: "/interview", french: "/french", react: "/react" };
const kindLabels: Record<TaskKind, string> = {
  anki: "Anki", course: "Course", sounds: "Sounds", listen: "Listen", speak: "Speak", write: "Write",
  lesson: "In-app lesson", checkpoint: "Checkpoint", mock: "Mock exam", admin: "To do", review: "Review", read: "Read",
};
const sectionLabels = { answers: "Go to the interview answers", ear: "Go to the ear test", coach: "Go to the coach and prompts", lessons: "Go to the lessons" };
const unitNoun = { day: "day", week: "week", catchup: "catch-up day" } as const;
const lessonTasks = planTasks.filter(task => task.kind === "lesson");

export default function FrenchCourse() {
  const saved = useSavedProgress<FrenchProgress>(ENDPOINT, emptyFrenchProgress, cleanFrenchProgress);
  const { progress, update, loaded } = saved;
  const [theme, setTheme] = useState("light");
  const [today, setToday] = useState("");
  const [openUnits, setOpenUnits] = useState<Set<string>>(new Set());
  const [openLessons, setOpenLessons] = useState<Set<string>>(new Set());
  const [copyState, setCopyState] = useState<"idle" | "copied" | "manual">("idle");
  // The unit Today was showing when the learner last ticked in it. A finished day stays on screen
  // (to log and mark it) until they choose to move on, instead of swapping under their cursor.
  const [shownId, setShownId] = useState<string>();

  useEffect(() => {
    setToday(localToday());
    const preference = localStorage.getItem("sa-rehearsal-theme") ??
      (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    setTheme(preference);
    document.documentElement.dataset.theme = preference;
  }, []);

  const checked = useMemo(() => new Set(progress.checked), [progress.checked]);
  const daysDone = studyDaysDone(checked);
  const current = nextUnit(checked);
  const currentPhase = current ? phaseById[current.phase] : phases.at(-1)!;
  const minutesLogged = loggedMinutes(progress.log);
  const paceNow = progress.startDate && today ? pace(progress.startDate, today, daysDone, catchUpsDone(checked)) : undefined;
  const session = paceNow ? fittingSession(paceNow.projectedFinish, today) : undefined;
  const pinned = shownId ? unitById.get(shownId) : undefined;
  const todayUnit = pinned && isUnitDone(pinned, checked) ? pinned : current;
  const finished = todayUnit && isUnitDone(todayUnit, checked) ? todayUnit : undefined;
  const started = Boolean(progress.startDate) || progress.checked.length > 0;
  // Decided once per visit, so setting a start date doesn't collapse the intro mid-session.
  const [returning, setReturning] = useState<boolean>();
  useEffect(() => { if (loaded) setReturning(previous => previous ?? started); }, [loaded, started]);

  const setChecked = (ids: string[], value: boolean) => update(previous => {
    const next = new Set(previous.checked);
    for (const id of ids) if (value) next.add(id); else next.delete(id);
    return { ...previous, checked: [...next].sort() };
  });
  const toggle = (id: string) => setChecked([id], !checked.has(id));
  const mark = (key: string, patch: Mark) => update(previous => {
    const merged = { ...previous.feedback[key], ...patch };
    const feedback = { ...previous.feedback };
    // A note only means something next to a mark, so clearing both marks clears the note too.
    if (merged.longer || merged.lost) {
      feedback[key] = { ...(merged.longer && { longer: true }), ...(merged.lost && { lost: true }), ...(merged.note && { note: merged.note }) };
    } else delete feedback[key];
    return { ...previous, feedback };
  });

  const toggleSet = (setter: typeof setOpenUnits, id: string) => setter(previous => {
    const next = new Set(previous);
    if (next.has(id)) next.delete(id); else next.add(id);
    return next;
  });

  const marked = Object.entries(progress.feedback);
  const feedbackText = () => ["My French course marks:", ...marked.map(([key, value]) => {
    const unit = unitById.get(key);
    const label = unit ? `${unitLabel(unit)} (${key}, planned ${unitMinutes(unit)} min)`
      : `Lesson "${lessonTasks.find(task => task.lessonId === key)?.title ?? key}" (${key}, planned ${frenchLessons[key]?.minutes} min)`;
    const what = [value.longer && "took longer", value.lost && "lost me"].filter(Boolean).join(", ");
    return `- ${label}: ${what}${value.note?.trim() ? `. Note: ${value.note.trim()}` : ""}`;
  })].join("\n");
  async function copyFeedback() {
    try {
      await navigator.clipboard.writeText(feedbackText());
      setCopyState("copied");
      setTimeout(() => setCopyState("idle"), 2000);
    } catch { setCopyState("manual"); }
  }

  const unitProps = { checked, loaded, feedback: progress.feedback, onToggle: toggle, onSetMany: setChecked, onMark: mark };
  const todayProps = todayUnit ? {
    ...unitProps,
    onToggle: (id: string) => { setShownId(todayUnit.id); toggle(id); },
    onSetMany: (ids: string[], value: boolean) => { setShownId(todayUnit.id); setChecked(ids, value); },
  } : unitProps;

  return (
    <PronounceProvider>
    <main className={s.shell}>
      <div className={s.frame}>
        <header className={s.header}>
          <strong className="brand"><Translate size={20} weight="duotone" />French A0 → B1</strong>
          <div className={s.headerActions}>
            <select aria-label="Certification" className={s.trackSelect} value="french" disabled={saved.conflict}
              onChange={async event => {
                const target = paths[event.target.value];
                if (!loaded || await saved.flush()) window.location.assign(target);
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
            <button className={s.icon} aria-label="Change theme"
              onClick={() => {
                const next = theme === "light" ? "dark" : "light";
                setTheme(next);
                document.documentElement.dataset.theme = next;
                localStorage.setItem("sa-rehearsal-theme", next);
              }}>
              {theme === "light" ? <Moon size={19} /> : <Sun size={19} />}
            </button>
          </div>
        </header>

        <div className={s.scroll}>
          <div className={s.page}>
            <section className={s.intro}>
              <span className={s.eyebrow}>Zero to B1 · free resources · about 2 hours a day</span>
              <h1>French, from zero to B1</h1>
              {/* New learners see how it works; returning learners get straight to Today. */}
              <details className={f.about} open={returning === false || undefined}>
                <summary>How this course works</summary>
                <p>Capgemini Vietnam hires French speakers for some engineering tracks and trains the technical part. This page is your plan and your progress bar. Each day sends you to the best free resource for that step, and the app teaches what those resources leave out. The finish line covers both a French interview and the DELF B1 exam.</p>
                <div className={s.gates}>
                  <div><b className={s.explain}>Every day</b><span>Anki first, then the course, listening, and something said aloud. You speak from the first weeks, not at the end.</span></div>
                  <div><b className={s.verify}>Tick and log</b><span>Tick tasks as you finish them, and log the minutes you really studied.</span></div>
                  <div><b className={s.spot}>Mark it</b><span>If a day ran long or lost you, mark it. Your marks shape the later weeks.</span></div>
                </div>
                <p className={s.howto}>Start from Today. Links open the exact module, unit or episode. After every seven study days comes a light catch-up day: use it for what you missed, or to rest. Tết, 4 to 10 February 2027, is off. The pace line counts both, so using them never puts you behind.</p>
                <p className={s.howto}>Every task says what to do, what to skip, and when it is done, so you never have to guess how much is enough. When a task's minutes run out, stop anyway, tick it, and mark the day "took longer". Each day also lists what it introduces and which earlier days it builds on.</p>
              </details>
            </section>

            <div className={s.layout}>
              <nav className={`${s.index} ${f.index}`} aria-label="Sections">
                <div className={s.total} aria-label="Progress">
                  <span className={s.eyebrow}>Study days</span>
                  <strong>{daysDone} <small>/ {TOTAL_STUDY_DAYS}</small></strong>
                  <div className={s.track}><i style={{ width: `${(daysDone / TOTAL_STUDY_DAYS) * 100}%` }} /></div>
                  <span className={s.eyebrow}>Hours logged</span>
                  <strong data-testid="hours-logged">{hours(minutesLogged)} <small>/ {hours(plannedMinutesTotal)}</small></strong>
                  <div className={s.track}><i style={{ width: `${Math.min(minutesLogged / plannedMinutesTotal, 1) * 100}%` }} /></div>
                  {paceNow ? <div className={f.pace} data-testid="pace">
                    <span>{paceNow.today === "break" ? `${paceNow.breakName} break: nothing planned today`
                      : paceNow.behind > 0 ? `${plural(paceNow.behind, "study day")} behind the plan`
                      : paceNow.ahead > 0 ? `${plural(paceNow.ahead, "study day")} ahead of pace`
                        : paceNow.today === "catchup" ? "On pace: today is a catch-up day"
                          : paceNow.todayDone ? "On pace: today's study day is done" : "On pace: today's study day is next"}</span>
                    <span>Planned by today: {hours(plannedMinutesThrough(paceNow.planDay))}</span>
                    <span>Projected finish: {formatDate(paceNow.projectedFinish)}</span>
                    {session ? <span>DELF B1 that fits: <a href={DELF_INFO_URL} target="_blank" rel="noreferrer noopener">{formatDate(session.exam)}</a>, register {formatDate(session.registrationOpens)} – {formatDate(session.registrationCloses)}</span>
                      : <span>No 2027 HCMC session left after that date. <a href={DELF_INFO_URL} target="_blank" rel="noreferrer noopener">Check new dates</a>.</span>}
                  </div> : <span className={s.remaining}>Set a start date in Today to see your pace.</span>}
                  {marked.length > 0 && <div className={s.feedbackSummary}>
                    <span>{plural(marked.length, "mark")} on days, weeks or lessons. Send the list to Claude to adjust the plan.</span>
                    <button type="button" onClick={() => void copyFeedback()}>{copyState === "copied" ? "Copied" : "Copy for Claude"}</button>
                    {copyState === "manual" && <textarea readOnly rows={4} value={feedbackText()} aria-label="Marks to copy"
                      onFocus={event => event.currentTarget.select()} />}
                  </div>}
                </div>
                <ol>
                  <li><a href="#today"><span>Today</span>{current && <span className={s.count}>{unitLabel(current).split(" · ")[0]}</span>}</a></li>
                  <li><a href="#plan"><span>Plan</span><span className={s.count}>{currentPhase.title.split(" · ")[0]}</span></a></li>
                  <li><a href="#lessons"><span>In-app lessons</span><span className={s.count}>{lessonTasks.filter(task => checked.has(task.id)).length}/{lessonTasks.length}</span></a></li>
                  <li><a href="#answers"><span>Interview answers</span></a></li>
                  <li><a href="#ear"><span>Ear test</span></a></li>
                  <li><a href="#checkpoints"><span>Can-do checkpoints</span></a></li>
                  <li><a href="#mocks"><span>Mock exams</span></a></li>
                  <li><a href="#coach"><span>Coach</span></a></li>
                  <li><a href="#resources"><span>Resources</span></a></li>
                </ol>
              </nav>

              <div className={s.modules}>
                <section id="today" className={s.module}>
                  <div className={s.moduleHead}>
                    <span className={s.label}>{currentPhase.title}</span>
                    <h2>Today</h2>
                    <p>{todayUnit?.kind === "week"
                      ? "Your current week. Each study day, do Anki first, then work down the list: a slice of the course, some listening, and speaking or writing."
                      : todayUnit?.kind === "catchup" ? "A light day. Finish anything you missed first; if there is nothing, do these tasks or rest, then tick the day."
                      : "Your next unfinished day. Do the tasks in order: Anki while you are fresh, then the course, listening, and output."}
                      {" "}Each task says what to do, what to skip and when it is done. When its minutes run out, stop anyway and mark the day "took longer".</p>
                  </div>
                  {!progress.startDate && <StartDate today={today} disabled={!loaded}
                    onStart={date => update(previous => ({ ...previous, startDate: date }))} />}
                  {finished && <div className={f.doneBanner} aria-live="polite">
                    <b>{unitLabel(finished).split(" · ")[0]} is done.</b>
                    <span>Log the time you really spent, and mark the {unitNoun[finished.kind]} below if it ran long or lost you. That is how the later weeks get adjusted to you.</span>
                    {current && <button type="button" onClick={() => setShownId(undefined)}>Go to {unitLabel(current).split(" · ")[0]}</button>}
                  </div>}
                  {todayUnit ? <UnitCard unit={todayUnit} expanded fixed {...todayProps} />
                    : <p className={s.note}>Every day and week is ticked. Take the final can-do check seriously, and consider the next HCMC DELF B1 session.</p>}
                  <TimeLog log={progress.log} today={today} disabled={!loaded}
                    defaultMinutes={todayUnit ? Math.round(unitMinutes(todayUnit) / todayUnit.length) : 120}
                    onAdd={entry => update(previous => ({ ...previous, log: [...previous.log, entry] }))}
                    onRemove={id => update(previous => ({ ...previous, log: previous.log.filter(entry => entry.id !== id) }))} />
                  {progress.startDate && <p className={f.small}>Started {formatDate(progress.startDate)}. <button type="button" className={f.link} disabled={!loaded}
                    onClick={() => update(previous => ({ ...previous, startDate: undefined }))}>Change start date</button></p>}
                </section>

                <section id="plan" className={s.module}>
                  <div className={s.moduleHead}>
                    <span className={s.label}>Schedule</span>
                    <h2>Plan</h2>
                    <p>{TOTAL_STUDY_DAYS} study days and {CATCH_UP_DAYS} light catch-up days, about {hours(plannedMinutesTotal)}. Days 1–56 are written day by day. Weeks 9–26 are written as weekly targets and will be turned into days when you reach them, using your marks.</p>
                    <p>French schools usually estimate 350–400 hours of study for B1, so {hours(plannedMinutesTotal)} is inside that range, at the lower end. The official sample papers on day 55 and in weeks 17, 20 and 24 tell you honestly where you stand; if you fall behind, the plan stretches, it does not fail.</p>
                  </div>
                  {phases.map(phase => {
                    const units = planUnits.filter(unit => unit.phase === phase.id);
                    const first = units[0].startDay;
                    const last = Math.max(...units.map(unit => unit.kind === "catchup" ? unit.startDay : unit.startDay + unit.length - 1));
                    const done = units.reduce((sum, unit) => sum + unitDaysDone(unit, checked), 0);
                    return (
                      <details key={phase.id} className={f.phase} open={phase.id === currentPhase.id}>
                        <summary>
                          <span><b>{phase.title}</b> · days {first}–{last}</span>
                          <span className={f.phaseMeta}>{hours(units.reduce((sum, unit) => sum + unitMinutes(unit), 0))} · {done}/{last - first + 1} days</span>
                        </summary>
                        <p>{phase.summary}</p>
                        <div className={f.units}>
                          {units.map(unit => <UnitCard key={unit.id} unit={unit} expanded={openUnits.has(unit.id)}
                            next={unit === current} onExpand={() => toggleSet(setOpenUnits, unit.id)} {...unitProps} />)}
                        </div>
                      </details>
                    );
                  })}
                </section>

                <section id="lessons" className={s.module}>
                  <div className={s.moduleHead}>
                    <span className={s.label}>Taught here</span>
                    <h2>In-app lessons</h2>
                    <p>Only where free courses are weak for you: sounds that English and Vietnamese don&apos;t have, grammar explained against English, and French for work. Each lesson ends with three checks. Tick it when you got all three right without peeking.</p>
                  </div>
                  <ul className={s.items}>
                    {lessonTasks.map(task => {
                      const lesson = frenchLessons[task.lessonId!];
                      const unit = unitOfTask.get(task.id)!;
                      const isOpen = openLessons.has(task.id);
                      const value = progress.feedback[task.id];
                      return (
                        <li key={task.id} id={`lesson-${task.id}`} className={s.item} data-checked={checked.has(task.id) || undefined}>
                          <input type="checkbox" id={`fr-lesson-${task.id}`} checked={checked.has(task.id)} disabled={!loaded} onChange={() => toggle(task.id)} />
                          <div className={s.itemBody}>
                            <label htmlFor={`fr-lesson-${task.id}`} className={s.itemTitle}><RichText inline>{task.title}</RichText></label>
                            <span className={s.detail}>{unitLabel(unit)} · {phaseById[unit.phase].title}</span>
                            {value && <span className={s.flags}>{value.longer && <span>Took longer</span>}{value.lost && <span>Lost me</span>}</span>}
                            <button type="button" className={s.openLesson} aria-expanded={isOpen} onClick={() => toggleSet(setOpenLessons, task.id)}>
                              <CaretDown size={14} weight="bold" />{isOpen ? "Close lesson" : "Open lesson"} · {duration(lesson.minutes)}
                            </button>
                            {isOpen && <InterviewLessonView lesson={lesson} />}
                            {isOpen && <FeedbackMarks what="lesson" minutes={lesson.minutes} value={value ?? {}} disabled={!loaded} onChange={patch => mark(task.id, patch)} />}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </section>

                <section id="answers" className={s.module}>
                  <div className={s.moduleHead}>
                    <span className={s.label}>For the interview</span>
                    <h2>Interview answers</h2>
                    <p>Eight answers you build from week 3 and keep until the interview. Each starts short and grows at A2 and B1. Change everything in [brackets] to your own facts, and say it aloud: three rounds, a little faster each time.</p>
                  </div>
                  <FrenchAnswers key={currentPhase.level} defaultLevel={currentPhase.level} />
                </section>

                <section id="ear" className={s.module}>
                  <div className={s.moduleHead}>
                    <span className={s.label}>Listening for sounds</span>
                    <h2>Ear test</h2>
                    <p>You hear one word from a native speaker who lives in France, and choose which word it was. The voices change on purpose, so you learn the sound and not one person. {EAR_PASS} of {EAR_QUESTIONS} is a pass.</p>
                  </div>
                  <FrenchEarTest />
                </section>

                <FrenchAssessment progress={progress} update={update} loaded={loaded} today={today} />

                <section id="coach" className={s.module}>
                  <div className={s.moduleHead}>
                    <span className={s.label}>Practice partner</span>
                    <h2>Coach</h2>
                    <p>For speaking, copy a voice prompt below into Gemini and talk: that is your main practice. The coach here is for writing and questions, and its typed role-play is there for days when you can&apos;t speak aloud.</p>
                  </div>
                  <FrenchCoach key={currentPhase.level} defaultLevel={currentPhase.level} />
                </section>

                <section id="resources" className={s.module}>
                  <div className={s.moduleHead}>
                    <span className={s.label}>Links</span>
                    <h2>Resources</h2>
                    <p>Everything here is free, or something you already have. Most links were checked on 2 December 2026, the reading texts on 22 December.</p>
                  </div>
                  {Object.entries(skillLabels).map(([skill, label]) => {
                    const group = resources.filter(resource => resource.skill === skill);
                    if (!group.length) return null;
                    return <div key={skill} className={f.resourceGroup}>
                      <h3>{label}</h3>
                      <div className={s.resources}>
                        {group.map(resource => (
                          <a key={resource.id} href={resource.url} target="_blank" rel="noreferrer noopener">
                            <b>{resource.title}</b>
                            <span>{resource.detail}</span>
                            <span className={f.cost}>{resource.levels.join(", ")} · {resource.cost}</span>
                          </a>
                        ))}
                      </div>
                    </div>;
                  })}
                  <details className={f.notUsed}>
                    <summary>Not used, and why</summary>
                    <ul>{notUsed.map(item => <li key={item.title}><b>{item.title}.</b> {item.reason}</li>)}</ul>
                  </details>
                  <p className={f.small}>Real exam: DELF B1 in Ho Chi Minh City costs {DELF_B1_FEE}. Dates and registration windows are in Mock exams.</p>
                  <p className={f.small}>Pronunciation buttons: single words play human recordings by <a href="https://lingualibre.org" target="_blank" rel="noreferrer noopener">Lingua Libre</a> speakers who live in France (CC BY-SA 4.0, via Wikimedia Commons; hover a button to see the speaker). Phrases with no recording use a generated voice, and anything else uses your browser&apos;s French voice.</p>
                </section>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
    </PronounceProvider>
  );
}

type UnitProps = {
  unit: PlanUnit; expanded: boolean; fixed?: boolean; next?: boolean; onExpand?: () => void;
  checked: ReadonlySet<string>; loaded: boolean; feedback: Record<string, Mark>;
  onToggle: (id: string) => void; onSetMany: (ids: string[], value: boolean) => void;
  onMark: (key: string, patch: Mark) => void;
};

const perDay = (unit: PlanUnit, kinds: TaskKind[]) =>
  Math.round(unit.tasks.filter(task => kinds.includes(task.kind)).reduce((sum, task) => sum + task.minutes, 0) / unit.length);

/** What one study day of a planning week looks like, so a week is not just a 14-hour list. */
function TypicalDay({ unit }: { unit: PlanUnit }) {
  const once = unit.tasks.filter(task => ["mock", "checkpoint", "admin"].includes(task.kind));
  const parts = [
    `Anki ${perDay(unit, ["anki"])} min`,
    `about ${perDay(unit, ["course", "lesson", "sounds"])} min of course and grammar`,
    `${perDay(unit, ["listen", "read"])} min of listening${unit.tasks.some(task => task.kind === "read") ? " and reading" : ""}`,
    `${perDay(unit, ["speak", "write"])} min of speaking or writing`,
  ];
  return (
    <div className={f.typical}>
      <b>A typical study day this week</b>
      <span>{parts.join(", ")}. Work down the list in order and tick a task when its weekly amount is done.</span>
      {once.length > 0 && <span>Once this week, on a day you have the full time: {once.map(task => `${task.title.replace(/\*/gu, "")} (${duration(task.minutes)})`).join("; ")}.</span>}
    </div>
  );
}

/** What this unit introduces and which earlier units it relies on, from the plan's ledger. */
function UnitLedger({ unit }: { unit: PlanUnit }) {
  const { introduces, buildsOn } = unitLedger(unit);
  if (!introduces.length && !buildsOn.length) return null;
  return (
    <dl className={f.ledger}>
      {introduces.length > 0 && <><dt>New</dt><dd>{introduces.map(conceptLabel).join(" · ")}</dd></>}
      {buildsOn.length > 0 && <><dt>Builds on</dt><dd>{buildsOn.map(({ id, unit: from }) =>
        <span key={id}>{conceptLabel(id)} <small>({unitLabel(from).split(" · ")[0].toLowerCase()})</small></span>)}</dd></>}
    </dl>
  );
}

/** A day or week: its focus, and its tasks once expanded. */
function UnitCard({ unit, expanded, fixed, next, onExpand, checked, loaded, feedback, onToggle, onSetMany, onMark }: UnitProps) {
  const done = unit.tasks.filter(task => checked.has(task.id)).length;
  const complete = isUnitDone(unit, checked);
  const minutes = unitMinutes(unit);
  const head = <><strong>{unitLabel(unit)}</strong>{" "}<span>{duration(minutes)} · {done}/{unit.tasks.length}</span></>;
  return (
    <article id={fixed ? undefined : `unit-${unit.id}`} className={f.unit} data-done={complete || undefined} data-next={next || undefined} data-fixed={fixed || undefined}>
      {fixed ? <div className={f.unitHead}>{head}</div>
        : <button type="button" className={f.unitHead} aria-expanded={expanded} onClick={onExpand}>{head}<CaretDown size={14} weight="bold" /></button>}
      <p className={f.focus}>{unit.focus}</p>
      {feedback[unit.id] && <span className={s.flags}>{feedback[unit.id].longer && <span>Took longer</span>}{feedback[unit.id].lost && <span>Lost me</span>}</span>}
      {expanded && <>
        <UnitLedger unit={unit} />
        {unit.kind === "week" && <TypicalDay unit={unit} />}
        <ul className={s.items}>
          {unit.tasks.map(task => <TaskRow key={task.id} task={task} scope={fixed ? `today-${unit.id}` : unit.id} checked={checked.has(task.id)} disabled={!loaded}
            onToggle={() => onToggle(task.id)} lessonMark={feedback[task.id]} onMark={patch => onMark(task.id, patch)} />)}
        </ul>
        <div className={f.unitActions}>
          <button type="button" disabled={!loaded} onClick={() => onSetMany(unit.tasks.map(task => task.id), !complete)}>
            {complete ? `Untick the whole ${unitNoun[unit.kind]}` : `Tick the whole ${unitNoun[unit.kind]}`}
          </button>
        </div>
        <FeedbackMarks what={unitNoun[unit.kind]} minutes={minutes} value={feedback[unit.id] ?? {}} disabled={!loaded} onChange={patch => onMark(unit.id, patch)} />
      </>}
    </article>
  );
}

function TaskRow({ task, scope, checked, disabled, onToggle, lessonMark, onMark }: {
  task: FrenchTask; scope: string; checked: boolean; disabled: boolean; onToggle: () => void;
  lessonMark?: Mark; onMark: (patch: Mark) => void;
}) {
  const [lessonOpen, setLessonOpen] = useState(false);
  const resource = task.resource ? resourceById.get(task.resource) : undefined;
  const url = task.url ?? resource?.url;
  const inputId = `fr-${scope}-${task.id}`;
  const lesson = task.lessonId ? frenchLessons[task.lessonId] : undefined;
  return (
    <li className={`${s.item} ${f.task}`} data-checked={checked || undefined}>
      <input type="checkbox" id={inputId} checked={checked} disabled={disabled} onChange={onToggle} />
      <div className={s.itemBody}>
        <div className={f.taskHead}>
          <label htmlFor={inputId} className={s.itemTitle}><RichText inline>{task.title}</RichText></label>
          <span className={f.meta}><span className={f.kind} data-kind={task.kind}>{kindLabels[task.kind]}</span>{task.minutes} min</span>
        </div>
        {task.detail && <div className={f.taskDetail}><RichText>{task.detail}</RichText></div>}
        {/* The upper bound and the stop condition, so "enough" is never a guess. */}
        <dl className={f.bounds}>
          {task.scope && <><dt>Do</dt><dd><RichText>{task.scope}</RichText></dd></>}
          {task.skip && <><dt>Skip</dt><dd><RichText>{task.skip}</RichText></dd></>}
          <dt>Done when</dt><dd><RichText>{task.doneWhen}</RichText></dd>
        </dl>
        <div className={f.taskLinks}>
          {url && <a href={url} target="_blank" rel="noreferrer noopener">{resource?.title ?? "Open"}<ArrowSquareOut size={13} /></a>}
          {lesson && <button type="button" aria-expanded={lessonOpen} onClick={() => setLessonOpen(open => !open)}>
            {lessonOpen ? "Close the lesson" : "Open the lesson"}</button>}
          {task.checkpointId && <a href="#checkpoints">Go to the checkpoint</a>}
          {task.mockId && <a href="#mocks">Go to the mock exam</a>}
          {task.section && <a href={`#${task.section}`}>{sectionLabels[task.section]}</a>}
        </div>
        {/* The lesson opens in place, so the learner never loses their day. */}
        {lesson && lessonOpen && <div className={f.inlineLesson}>
          <InterviewLessonView lesson={lesson} />
          <FeedbackMarks what="lesson" minutes={lesson.minutes} value={lessonMark ?? {}} disabled={disabled} onChange={onMark} />
          <p className={f.small}>
            {!checked && "Tick this task when you got all three checks right without peeking. "}
            <button type="button" className={f.link} onClick={() => setLessonOpen(false)}>Close the lesson</button>
          </p>
        </div>}
      </div>
    </li>
  );
}

function StartDate({ today, disabled, onStart }: { today: string; disabled: boolean; onStart: (date: string) => void }) {
  const [date, setDate] = useState("");
  const value = date || today;
  return (
    <form className={f.start} onSubmit={event => { event.preventDefault(); if (value) onStart(value); }}>
      <label><span>Day 1 is</span><input type="date" value={value} onChange={event => setDate(event.target.value)} required /></label>
      <button type="submit" disabled={disabled || !value}>Set start date</button>
      <span className={f.small}>Only used for the pace line. Pick today if you start today.</span>
    </form>
  );
}

function TimeLog({ log, today, defaultMinutes, disabled, onAdd, onRemove }: {
  log: LogEntry[]; today: string; defaultMinutes: number; disabled: boolean;
  onAdd: (entry: LogEntry) => void; onRemove: (id: string) => void;
}) {
  const [date, setDate] = useState("");
  const [minutes, setMinutes] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const recent = [...log].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  return (
    <div className={f.log}>
      <form aria-label="Log study time" onSubmit={event => {
        event.preventDefault();
        const value = Number(minutes || defaultMinutes);
        const day = date || today;
        if (!Number.isInteger(value) || value < 1 || value > 600) return setError("Minutes must be a whole number from 1 to 600.");
        if (!day) return setError("Pick a date.");
        setError("");
        onAdd({ id: newEntryId(), date: day, minutes: value, ...(note.trim() && { note: note.trim() }) });
        setMinutes(""); setNote("");
      }}>
        <b>Log study time</b>
        <label><span>Date</span><input type="date" value={date || today} onChange={event => setDate(event.target.value)} /></label>
        <label><span>Minutes</span><input type="number" inputMode="numeric" min={1} max={600} placeholder={String(defaultMinutes)} value={minutes} onChange={event => setMinutes(event.target.value)} /></label>
        <label className={f.grow}><span>Note (optional)</span><input type="text" maxLength={LOG_NOTE_LIMIT} value={note} onChange={event => setNote(event.target.value)} placeholder="e.g. skipped listening" /></label>
        <button type="submit" disabled={disabled}>Add</button>
      </form>
      {error && <p className={f.error} role="alert">{error}</p>}
      {recent.length > 0 && <ul aria-label="Recent study sessions">
        {recent.map(entry => <li key={entry.id}>
          <span>{formatDate(entry.date)}</span><span>{duration(entry.minutes)}</span><span className={f.grow}>{entry.note}</span>
          <button type="button" aria-label={`Remove ${formatDate(entry.date)}, ${entry.minutes} minutes`} disabled={disabled} onClick={() => onRemove(entry.id)}><Trash size={14} /></button>
        </li>)}
      </ul>}
    </div>
  );
}
