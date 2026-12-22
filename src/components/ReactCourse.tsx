"use client";
import { useDeferredValue, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { ArrowSquareOut, Atom, CaretDown, Moon, Sun, Trash } from "@phosphor-icons/react";
import CourseText from "./CourseText";
import { SaveIndicator } from "./SaveIndicator";
import ReactCheckpoints from "./ReactCheckpoints";
import ReactHand from "./ReactHand";
import ReactPrediction from "./ReactPrediction";
import ReactPrompts from "./ReactPrompts";
import ReactRounds from "./ReactRounds";
import { CopyButton, FeedbackMarks, type SectionProps } from "./ReactParts";
import s from "./InterviewPrep.module.css";
import f from "./FrenchCourse.module.css";
import r from "./ReactCourse.module.css";
import { useSavedProgress } from "@/lib/use-saved-progress";
import {
  CATCH_UP_DAYS, TOTAL_STUDY_DAYS, conceptLabel, phaseById, phases, planTasks, planUnits, plannedMinutesThrough, plannedMinutesTotal,
  shortLabel, unitById, unitLabel, unitLedger, unitMinutes, unitOfTask,
} from "@/lib/react/plan";
import { checkpointById, checkpoints } from "@/lib/react/checkpoints";
import { exerciseById, exercises } from "@/lib/react/exercises";
import { predictionById } from "@/lib/react/predictions";
import { promptById } from "@/lib/react/prompts";
import { notUsed, resourceById, resources, skillLabels } from "@/lib/react/resources";
import { reviewRounds } from "@/lib/react/rounds";
import {
  LOG_NOTE_LIMIT, catchUpsDone, checkpointOutcome, cleanReactProgress, currentStudyDay, emptyReactProgress, exerciseStates, isUnitDone,
  latestReview, localToday, loggedMinutes, newEntryId, nextUnit, pace, studyDaysDone, unitDaysDone, type LogEntry, type Mark, type ReactProgress,
} from "@/lib/react/progress";
import { duration, formatDate, hours, plural } from "@/lib/french/format";
import type { Part, PlanUnit, ReactTask, TaskKind } from "@/lib/react/types";

const ENDPOINT = "/api/react/progress";
const paths: Record<string, string> = { aif: "/certification", saa: "/certification/saa", interview: "/interview", french: "/french", react: "/react" };
const kindLabels: Record<TaskKind, string> = {
  watch: "Watch", read: "Read", practice: "Practice", lesson: "In-app lesson", hand: "By hand", setup: "Setup", plan: "Plan", predict: "Predict",
  build: "Build", review: "Review", test: "Test", explain: "Explain", checkpoint: "Checkpoint",
};
const partLabels: Record<Part, string> = { learn: "Learn", hand: "By hand, no AI", agent: "With the agent" };
const sectionLabels = {
  hand: "Go to By hand", rounds: "Go to Review rounds", lessons: "Go to the lessons", checkpoints: "Go to the checkpoints", prompts: "Go to Prompts and setup",
};
const unitNoun = { day: "day", week: "week", catchup: "catch-up day" } as const;
const lessonTasks = planTasks.filter(task => task.lessonId);

// Loaded when a lesson is opened. A failed download must not take the page down with it.
const ReactLesson = dynamic(() => import("./ReactLesson").catch(() => ({ default: LessonFailed })), {
  loading: () => <p className={f.small} role="status">Opening the lesson</p>,
});
function LessonFailed() {
  return <p className={f.error} role="alert">The lesson did not load. Check your connection, then reload the page.</p>;
}

export default function ReactCourse() {
  const saved = useSavedProgress<ReactProgress>(ENDPOINT, emptyReactProgress, cleanReactProgress);
  const { progress, update, loaded } = saved;
  const [theme, setTheme] = useState("light");
  const [today, setToday] = useState("");
  /** Open days, lessons, exercises, rounds and checkpoints, by id. */
  const [open, setOpen] = useState<ReadonlySet<string>>(new Set());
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
  const studyDay = currentStudyDay(checked);
  const current = nextUnit(checked);
  const currentPhase = current ? phaseById[current.phase] : phases.at(-1)!;
  const minutesLogged = loggedMinutes(progress.log);
  const paceNow = progress.startDate && today ? pace(progress.startDate, today, daysDone, catchUpsDone(checked)) : undefined;
  const pinned = shownId ? unitById.get(shownId) : undefined;
  const todayUnit = pinned && isUnitDone(pinned, checked) ? pinned : current;
  const finished = todayUnit && isUnitDone(todayUnit, checked) ? todayUnit : undefined;
  const started = Boolean(progress.startDate) || progress.checked.length > 0;
  // Decided once per visit, so setting a start date doesn't collapse the intro mid-session. Set while rendering, so
  // the intro and the days below it appear together, and nothing jumps.
  const [returning, setReturning] = useState<boolean>();
  if (loaded && returning === undefined) setReturning(started);
  // Until the saved progress is here, the days would be the wrong ones. If it can't be loaded, the plan is still worth reading.
  const ready = loaded || saved.status.startsWith("Couldn");
  // Today comes first. The long sections below it follow in small steps, so the page answers taps right away.
  const rest = useDeferredValue(ready);
  // The browser looked for the address's section before it existed.
  useEffect(() => { if (rest && location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView(); }, [rest]);

  const byHand = exerciseStates(progress.exercises, studyDay);
  const tried = reviewRounds.flatMap(round => { const result = latestReview(progress.reviews, round.id); return result ? [{ round, result }] : []; });
  const bugsFound = tried.reduce((sum, { result }) => sum + result.found.length, 0);
  const bugsSeen = tried.reduce((sum, { round }) => sum + round.bugs.length, 0);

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
  const toggleOpen = (id: string) => setOpen(previous => {
    const next = new Set(previous);
    if (!next.delete(id)) next.add(id);
    return next;
  });
  /** For links: opens the card before the browser scrolls to it. */
  const reveal = (id: string) => setOpen(previous => previous.has(id) ? previous : new Set(previous).add(id));

  const marked = Object.entries(progress.feedback);
  const feedbackText = ["My React course marks:", ...marked.map(([key, value]) => {
    const unit = unitById.get(key);
    const label = unit ? `${unitLabel(unit)} (${key}, planned ${unitMinutes(unit)} min)`
      : `Lesson "${lessonTasks.find(task => task.lessonId === key)?.title ?? key}" (${key}, planned ${lessonTasks.find(task => task.lessonId === key)?.minutes} min)`;
    const what = [value.longer && "took longer", value.lost && "lost me"].filter(Boolean).join(", ");
    return `- ${label}: ${what}${value.note?.trim() ? `. Note: ${value.note.trim()}` : ""}`;
  })].join("\n");

  const unitProps = { checked, loaded, feedback: progress.feedback, onToggle: toggle, onSetMany: setChecked, onMark: mark, onReveal: reveal };
  const todayProps = todayUnit ? {
    ...unitProps,
    onToggle: (id: string) => { setShownId(todayUnit.id); toggle(id); },
    onSetMany: (ids: string[], value: boolean) => { setShownId(todayUnit.id); setChecked(ids, value); },
  } : unitProps;
  const sectionProps: SectionProps = { progress, update, loaded, today, studyDay, open, onToggle: toggleOpen };

  return (
    <main className={s.shell}>
      <div className={s.frame}>
        <header className={s.header}>
          <strong className="brand"><Atom size={20} weight="duotone" />React, agent-first</strong>
          <div className={s.headerActions}>
            <select aria-label="Certification" className={s.trackSelect} value="react" disabled={saved.conflict}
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
              <span className={s.eyebrow}>Zero to job-ready · 60 minutes a day, then 90</span>
              <h1>React, with an agent and without one</h1>
              {/* New learners see how it works; returning learners get straight to Today. */}
              <details className={`${f.about} ${r.about}`} open={returning === false || undefined}>
                <summary>How this course works</summary>
                <p>A coding agent writes most of the code. You learn the part that is hard to hand over: to plan a change, read the code, predict what it does, find the mistakes, test it and explain it. One app grows through the whole course, a desk where teachers review essays, and you must be able to defend every decision in it.</p>
                <div className={s.gates}>
                  <div><b className={s.explain}>Learn</b><span>Videos on LinkedIn Learning and pages of react.dev. This page teaches only what they leave out.</span></div>
                  <div><b className={s.spot}>By hand</b><span>20 minutes a day without AI. Twelve short exercises return until they are easy.</span></div>
                  <div><b className={s.verify}>With the agent</b><span>Plan, build and review your app. You decide, and the agent types.</span></div>
                </div>
                <p className={s.howto}>Start from Today. The first 14 days are a trial at 60 minutes a day, and the checkpoint on day 14 decides whether you move to 90. After every seven study days comes a light catch-up day. Tết, 4 to 10 February 2027, is off. The pace line counts both, so using them never puts you behind.</p>
                <p className={s.howto}>Every task says what to do, what to skip and when it is done. When its minutes run out, stop anyway, tick it, and mark the day &quot;took longer&quot;. There is no deadline: you apply for jobs when a checkpoint says so.</p>
              </details>
            </section>

            {!ready ? <p className={r.loading}>Loading your plan</p> : <div className={s.layout}>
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
                      : paceNow.today === "before" ? `Starts on ${formatDate(progress.startDate!)}`
                      : paceNow.behind > 0 ? `${plural(paceNow.behind, "study day")} behind the plan`
                      : paceNow.ahead > 0 ? `${plural(paceNow.ahead, "study day")} ahead of pace`
                        : paceNow.today === "catchup" ? "On pace: today is a catch-up day"
                          : paceNow.todayDone ? "On pace: today's study day is done" : "On pace: today's study day is next"}</span>
                    <span>Planned by today: {hours(plannedMinutesThrough(paceNow.planDay))}</span>
                    <span>Projected finish: {formatDate(paceNow.projectedFinish)}</span>
                  </div> : <span className={s.remaining}>Set a start date in Today to see your pace.</span>}
                  {marked.length > 0 && <div className={s.feedbackSummary}>
                    <span>{plural(marked.length, "mark")} on days, weeks or lessons. Send the list to Claude to adjust the plan.</span>
                    <CopyButton text={feedbackText} label="Copy for Claude" />
                  </div>}
                </div>
                <ol>
                  <li><a href="#today"><span>Today</span>{current && <span className={s.count}>{shortLabel(current)}</span>}</a></li>
                  <li><a href="#plan"><span>Plan</span><span className={s.count}>{currentPhase.title.split(" · ")[0]}</span></a></li>
                  <li><a href="#hand"><span>By hand</span><span className={s.count}>{byHand.due.length ? `${byHand.due.length} due` : `${byHand.easy}/${exercises.length} easy`}</span></a></li>
                  <li><a href="#rounds"><span>Review rounds</span>{bugsSeen > 0 && <span className={s.count}>{bugsFound}/{bugsSeen} bugs</span>}</a></li>
                  <li><a href="#lessons"><span>In-app lessons</span><span className={s.count}>{lessonTasks.filter(task => checked.has(task.id)).length}/{lessonTasks.length}</span></a></li>
                  <li><a href="#checkpoints"><span>Checkpoints</span><span className={s.count}>{checkpoints.filter(item => checkpointOutcome(item, progress.checkpoints).complete).length}/{checkpoints.length}</span></a></li>
                  <li><a href="#prompts"><span>Prompts and setup</span></a></li>
                  <li><a href="#resources"><span>Resources</span></a></li>
                </ol>
              </nav>

              <div className={s.modules}>
                <section id="today" className={s.module}>
                  <div className={s.moduleHead}>
                    <span className={s.label}>{currentPhase.title}</span>
                    <h2>Today</h2>
                    <p>{todayUnit?.kind === "week" ? "Your current week. Each study day has the same three parts: learn something, write something by hand, then work on your app with the agent."
                      : todayUnit?.kind === "catchup" ? "A light day. Finish anything you missed first. If there is nothing, do these tasks or rest, then tick the day."
                      : "Your next unfinished day. Do the parts in order, and stop when a task's minutes run out."}</p>
                  </div>
                  {!progress.startDate && <StartDate today={today} disabled={!loaded}
                    onStart={date => update(previous => ({ ...previous, startDate: date }))} />}
                  {finished && <div className={f.doneBanner} aria-live="polite">
                    <b>{shortLabel(finished)} is done.</b>
                    <span>Log the time you really spent, and mark the {unitNoun[finished.kind]} below if it ran long or lost you. That is how the later weeks get adjusted to you.</span>
                    {current && <button type="button" onClick={() => setShownId(undefined)}>Go to {shortLabel(current)}</button>}
                  </div>}
                  {byHand.due.length > 0 && <div className={r.due}>
                    <b>Due by hand today</b>
                    <ul>{byHand.due.map(({ exercise }) => <li key={exercise.id}>
                      <a href={`#exercise-${exercise.id}`} onClick={() => reveal(`exercise-${exercise.id}`)}>{exercise.n}. {exercise.title}</a> <span className={f.small}>{exercise.targetMinutes} min</span>
                    </li>)}</ul>
                  </div>}
                  {todayUnit ? <UnitCard unit={todayUnit} expanded fixed {...todayProps} />
                    : <p className={s.note}>Every day and week is ticked. Keep the exercises easy, keep the app running, and keep applying.</p>}
                  <TimeLog log={progress.log} today={today} disabled={!loaded}
                    defaultMinutes={todayUnit ? Math.round(unitMinutes(todayUnit) / todayUnit.length) : 90}
                    onAdd={entry => update(previous => ({ ...previous, log: [...previous.log, entry] }))}
                    onRemove={id => update(previous => ({ ...previous, log: previous.log.filter(entry => entry.id !== id) }))} />
                  {progress.startDate && <p className={f.small}>Started {formatDate(progress.startDate)}. <button type="button" className={f.link} disabled={!loaded}
                    onClick={() => update(previous => ({ ...previous, startDate: undefined }))}>Change start date</button></p>}
                </section>

                {rest && <>
                <section id="plan" className={s.module}>
                  <div className={s.moduleHead}>
                    <span className={s.label}>Schedule</span>
                    <h2>Plan</h2>
                    <p>{TOTAL_STUDY_DAYS} study days and {CATCH_UP_DAYS} light catch-up days, about {hours(plannedMinutesTotal)}. Days 1 to 56 are written day by day. Weeks 9 to 24 are weekly targets, and become days when you reach them, using your marks.</p>
                    <p>You start applying after checkpoint 3, at the end of week 12, while you keep studying. C# and .NET begin in week 13. If your contact says that French-speaking teams use Java, that part changes before you get there.</p>
                  </div>
                  {phases.map(phase => {
                    const units = planUnits.filter(unit => unit.phase === phase.id);
                    const first = units[0].startDay;
                    const last = Math.max(...units.map(unit => unit.kind === "catchup" ? unit.startDay : unit.startDay + unit.length - 1));
                    const done = units.reduce((sum, unit) => sum + unitDaysDone(unit, checked), 0);
                    return (
                      <details key={phase.id} className={f.phase} open={phase.id === currentPhase.id}>
                        <summary>
                          <span><b>{phase.title}</b> · days {first} to {last}</span>
                          <span className={f.phaseMeta}>{hours(units.reduce((sum, unit) => sum + unitMinutes(unit), 0))} · {done}/{last - first + 1} days</span>
                        </summary>
                        <p>{phase.summary}</p>
                        <div className={f.units}>
                          {units.map(unit => <UnitCard key={unit.id} unit={unit} expanded={open.has(unit.id)}
                            next={unit === current} onExpand={() => toggleOpen(unit.id)} {...unitProps} />)}
                        </div>
                      </details>
                    );
                  })}
                </section>

                <ReactHand {...sectionProps} />
                <ReactRounds {...sectionProps} />

                <section id="lessons" className={s.module}>
                  <div className={s.moduleHead}>
                    <span className={s.label}>Taught here</span>
                    <h2>In-app lessons</h2>
                    <p>Only where free courses are weak: reading, planning, reviewing and explaining code that an agent wrote, and two JavaScript ideas from your level check. Each lesson ends with three checks. Tick it when you got all three right without peeking.</p>
                  </div>
                  <ul className={s.items}>
                    {lessonTasks.map(task => {
                      const unit = unitOfTask.get(task.id)!;
                      const key = `lesson-${task.id}`;
                      const isOpen = open.has(key);
                      const value = progress.feedback[task.lessonId!];
                      return (
                        <li key={task.id} id={key} className={s.item} data-checked={checked.has(task.id) || undefined}>
                          <input type="checkbox" id={`rx-${key}`} checked={checked.has(task.id)} disabled={!loaded} onChange={() => toggle(task.id)} />
                          <div className={s.itemBody}>
                            <label htmlFor={`rx-${key}`} className={s.itemTitle}><CourseText inline>{task.title}</CourseText></label>
                            <span className={s.detail}>{unitLabel(unit)} · {phaseById[unit.phase].title}</span>
                            <Flags value={value} />
                            <button type="button" className={s.openLesson} aria-expanded={isOpen} onClick={() => toggleOpen(key)}>
                              <CaretDown size={14} weight="bold" />{isOpen ? "Close lesson" : "Open lesson"} · {duration(task.minutes)}
                            </button>
                            {isOpen && <ReactLesson lessonId={task.lessonId!} />}
                            {isOpen && <FeedbackMarks what="lesson" minutes={task.minutes} value={value ?? {}} disabled={!loaded} onChange={patch => mark(task.lessonId!, patch)} />}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </section>

                <ReactCheckpoints {...sectionProps} />
                <ReactPrompts />

                <section id="resources" className={s.module}>
                  <div className={s.moduleHead}>
                    <span className={s.label}>Links</span>
                    <h2>Resources</h2>
                    <p>Everything here is free, or something you already have. The links were checked on 22 December 2026.</p>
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
                            <span className={f.cost}>{resource.cost}</span>
                          </a>
                        ))}
                      </div>
                    </div>;
                  })}
                  <details className={f.notUsed}>
                    <summary>Not used, and why</summary>
                    <ul>{notUsed.map(item => <li key={item.title}><b>{item.title}.</b> {item.reason}</li>)}</ul>
                  </details>
                </section>
                </>}
              </div>
            </div>}
          </div>
        </div>
      </div>
    </main>
  );
}

const Flags = ({ value }: { value?: Mark }) => value
  ? <span className={s.flags}>{value.longer && <span>Took longer</span>}{value.lost && <span>Lost me</span>}</span> : null;

type UnitProps = {
  unit: PlanUnit; expanded: boolean; fixed?: boolean; next?: boolean; onExpand?: () => void;
  checked: ReadonlySet<string>; loaded: boolean; feedback: Record<string, Mark>;
  onToggle: (id: string) => void; onSetMany: (ids: string[], value: boolean) => void;
  onMark: (key: string, patch: Mark) => void; onReveal: (id: string) => void;
};

const partMinutes = (unit: PlanUnit, part: Part) => unit.tasks.filter(task => task.part === part).reduce((sum, task) => sum + task.minutes, 0);

/** What one study day of a planning week looks like, so a week is not just a ten-hour list. */
function TypicalDay({ unit }: { unit: PlanUnit }) {
  const once = unit.tasks.filter(task => task.kind === "checkpoint" || task.kind === "setup");
  const perDay = (part: Part) => Math.round(partMinutes(unit, part) / unit.length);
  return (
    <div className={f.typical}>
      <b>A typical study day this week</b>
      <span>About {perDay("learn")} min learning, {perDay("hand")} min by hand and {perDay("agent")} min with the agent. Work down each list in order, and tick a task when its weekly amount is done.</span>
      {once.length > 0 && <span>Once this week, on a day you have the full time: {once.map(task => `${task.title} (${duration(task.minutes)})`).join("; ")}.</span>}
    </div>
  );
}

/** What this unit introduces, which earlier units it relies on, and what it leaves behind. */
function UnitLedger({ unit }: { unit: PlanUnit }) {
  const { introduces, buildsOn } = unitLedger(unit);
  const makes = [...new Set(unit.tasks.flatMap(task => task.leaves ?? []))];
  return (
    <dl className={f.ledger}>
      {introduces.length > 0 && <><dt>New</dt><dd><CourseText inline>{introduces.map(conceptLabel).join(" · ")}</CourseText></dd></>}
      {buildsOn.length > 0 && <><dt>Builds on</dt><dd>{buildsOn.map(({ id, unit: from }) =>
        <span key={id}><CourseText inline>{conceptLabel(id)}</CourseText> <small>({shortLabel(from).toLowerCase()})</small></span>)}</dd></>}
      {makes.length > 0 && <><dt>You make</dt><dd>{makes.join(" · ")}</dd></>}
    </dl>
  );
}

/** Neighboring tasks of the same part, so a day reads as learn, by hand, with the agent. */
function byPart(tasks: readonly ReactTask[]) {
  const groups: { part: Part; tasks: ReactTask[] }[] = [];
  for (const task of tasks) if (groups.at(-1)?.part === task.part) groups.at(-1)!.tasks.push(task); else groups.push({ part: task.part, tasks: [task] });
  return groups;
}

/** A day or week: its focus, and its tasks once expanded. */
function UnitCard({ unit, expanded, fixed, next, onExpand, checked, loaded, feedback, onToggle, onSetMany, onMark, onReveal }: UnitProps) {
  const done = unit.tasks.filter(task => checked.has(task.id)).length;
  const complete = isUnitDone(unit, checked);
  const minutes = unitMinutes(unit);
  const head = <><strong>{unitLabel(unit)}</strong>{" "}<span>{duration(minutes)} · {done}/{unit.tasks.length}</span></>;
  return (
    <article id={fixed ? undefined : `unit-${unit.id}`} className={f.unit} data-done={complete || undefined} data-next={next || undefined} data-fixed={fixed || undefined}>
      {fixed ? <div className={f.unitHead}>{head}</div>
        : <button type="button" className={f.unitHead} aria-expanded={expanded} onClick={onExpand}>{head}<CaretDown size={14} weight="bold" /></button>}
      <p className={f.focus}>{unit.focus}</p>
      <Flags value={feedback[unit.id]} />
      {expanded && <>
        <UnitLedger unit={unit} />
        {unit.kind === "week" && <TypicalDay unit={unit} />}
        <div className={r.parts}>
          {byPart(unit.tasks).map(group => <div key={group.tasks[0].id} className={r.part}>
            <h4>{partLabels[group.part]}<span>{duration(group.tasks.reduce((sum, task) => sum + task.minutes, 0))}</span></h4>
            <ul className={s.items}>
              {group.tasks.map(task => <TaskRow key={task.id} task={task} scope={fixed ? `today-${unit.id}` : unit.id} checked={checked.has(task.id)} disabled={!loaded}
                onToggle={() => onToggle(task.id)} onReveal={onReveal}
                lessonMark={task.lessonId ? feedback[task.lessonId] : undefined} onMark={patch => onMark(task.lessonId!, patch)} />)}
            </ul>
          </div>)}
        </div>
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

function TaskRow({ task, scope, checked, disabled, onToggle, onReveal, lessonMark, onMark }: {
  task: ReactTask; scope: string; checked: boolean; disabled: boolean; onToggle: () => void; onReveal: (id: string) => void;
  lessonMark?: Mark; onMark: (patch: Mark) => void;
}) {
  const [shown, setShown] = useState<"lesson" | "prediction">();
  const resource = task.resource ? resourceById.get(task.resource) : undefined;
  const url = task.url ?? resource?.url;
  const inputId = `rx-${scope}-${task.id}`;
  const { lessonId } = task;
  const prediction = task.predictionId ? predictionById.get(task.predictionId) : undefined;
  // One link for each exercise, round or checkpoint the task names. The general section link is only for tasks that name none.
  const cards = [
    ...(task.exerciseIds ?? []).map(id => ({ id: `exercise-${id}`, label: `Open exercise ${exerciseById.get(id)!.n}` })),
    ...(task.roundId ? [{ id: task.roundId, label: "Open the review round" }] : []),
    ...(task.checkpointId ? [{ id: task.checkpointId, label: `Open ${checkpointById.get(task.checkpointId)!.title.split(":")[0]}` }] : []),
  ];
  const toggle = (what: "lesson" | "prediction") => setShown(previous => previous === what ? undefined : what);
  return (
    <li className={`${s.item} ${f.task}`} data-checked={checked || undefined}>
      <input type="checkbox" id={inputId} checked={checked} disabled={disabled} onChange={onToggle} />
      <div className={s.itemBody}>
        <div className={f.taskHead}>
          <label htmlFor={inputId} className={s.itemTitle}><CourseText inline>{task.title}</CourseText></label>
          <span className={f.meta}><span className={f.kind} data-kind={task.kind}>{kindLabels[task.kind]}</span>{task.minutes} min</span>
        </div>
        {task.detail && <div className={f.taskDetail}><CourseText>{task.detail}</CourseText></div>}
        {/* The upper bound and the stop condition, so "enough" is never a guess. */}
        <dl className={f.bounds}>
          <dt>Do</dt><dd><CourseText>{task.scope}</CourseText></dd>
          <dt>Skip</dt><dd><CourseText>{task.skip}</CourseText></dd>
          <dt>Done when</dt><dd><CourseText>{task.doneWhen}</CourseText></dd>
        </dl>
        <div className={f.taskLinks}>
          {url && <a href={url} target="_blank" rel="noreferrer noopener">{resource?.title ?? "Open"}<ArrowSquareOut size={13} /></a>}
          {lessonId && <button type="button" aria-expanded={shown === "lesson"} onClick={() => toggle("lesson")}>{shown === "lesson" ? "Close the lesson" : "Open the lesson"}</button>}
          {prediction && <button type="button" aria-expanded={shown === "prediction"} onClick={() => toggle("prediction")}>{shown === "prediction" ? "Close the prediction" : "Open the prediction"}</button>}
          {cards.map(card => <a key={card.id} href={`#${card.id}`} onClick={() => onReveal(card.id)}>{card.label}</a>)}
          {task.section && !cards.length && !(task.section === "prompts" && task.promptIds) && <a href={`#${task.section}`}>{sectionLabels[task.section]}</a>}
          {task.promptIds?.map(id => <a key={id} href={`#prompt-${id}`}>Prompt: {promptById.get(id)!.title}</a>)}
        </div>
        {/* The lesson or prediction opens in place, so the learner never loses their day. */}
        {lessonId && shown === "lesson" && <div className={f.inlineLesson}>
          <ReactLesson lessonId={lessonId} />
          <FeedbackMarks what="lesson" minutes={task.minutes} value={lessonMark ?? {}} disabled={disabled} onChange={onMark} />
          <p className={f.small}>
            {!checked && "Tick this task when you got all three checks right without peeking. "}
            <button type="button" className={f.link} onClick={() => setShown(undefined)}>Close the lesson</button>
          </p>
        </div>}
        {prediction && shown === "prediction" && <ReactPrediction prediction={prediction} />}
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
      <span className={f.small}>Start on the day after a French catch-up day, so that both courses rest on the same day.</span>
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
        <label className={f.grow}><span>Note (optional)</span><input type="text" maxLength={LOG_NOTE_LIMIT} value={note} onChange={event => setNote(event.target.value)} placeholder="e.g. skipped the second video" /></label>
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
