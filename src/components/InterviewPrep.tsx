"use client";
import { useEffect, useRef, useState } from "react";
import { Briefcase, CaretDown, Moon, Sun } from "@phosphor-icons/react";
import RichText from "./RichText";
import InterviewLessonView from "./InterviewLessonView";
import s from "./InterviewPrep.module.css";
import { interviewDrills, interviewItemIds, interviewItems, interviewModules, interviewPlan, interviewResources, DAY_LIMIT_MINUTES, DAY_SLACK_MINUTES, FEEDBACK_NOTE_LIMIT, WARMUP_MINUTES, lessonFeedbackSchema, type LessonFeedback, type PlanDay } from "@/lib/interview/opswat";
import { interviewLessons, interviewPractice, itemMinutes } from "@/lib/interview/lessons";

const ENDPOINT = "/api/interview/progress";
const known = new Set(interviewItemIds);
const itemById = Object.fromEntries(interviewItems.map(item => [item.id, item]));
const paths: Record<string, string> = { aif: "/certification", saa: "/certification/saa", interview: "/interview", french: "/french", react: "/react" };
const duration = (minutes: number) => minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)} h${minutes % 60 ? ` ${minutes % 60} min` : ""}`;
type Feedback = Record<string, LessonFeedback>;
type Progress = { checked: Set<string>; feedback: Feedback };
const serialize = (progress: Progress) => ({ checked: [...progress.checked].sort(), feedback: progress.feedback });
/** Keeps only well-formed marks on lessons that still exist. */
const cleanFeedback = (raw: unknown): Feedback => Object.fromEntries(Object.entries(raw && typeof raw === "object" ? raw : {})
  .filter(([id]) => id in interviewLessons)
  .flatMap(([id, value]) => {
    const parsed = lessonFeedbackSchema.safeParse(value);
    return parsed.success ? [[id, parsed.data] as const] : [];
  }));
const warmup = (day: PlanDay) => day.day > 1 ? WARMUP_MINUTES : 0;
const dayMinutes = (day: PlanDay) => day.itemIds.reduce((sum, id) => sum + itemMinutes(itemById[id]), 0) + warmup(day);
const phases = [
  { id: "core" as const, title: "Interview-ready core",
    summary: "Every interview area at intern depth, ending with a mock interview. If this is all you finish, you can still interview honestly." },
  { id: "depth" as const, title: "Depth",
    summary: "Stronger answers to follow-up questions: ABI, concurrency, the OS, more coding patterns, and a harder second mock." },
].map(phase => {
  const days = interviewPlan.filter(day => day.phase === phase.id);
  return { ...phase, days, minutes: days.reduce((sum, day) => sum + dayMinutes(day), 0) };
});

export default function InterviewPrep() {
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const [feedback, setFeedback] = useState<Feedback>({});
  const [copyState, setCopyState] = useState<"idle" | "copied" | "manual">("idle");
  const [open, setOpen] = useState<Set<string>>(new Set());
  const [loaded, setLoaded] = useState(false);
  const [status, setStatus] = useState("Loading…");
  const [theme, setTheme] = useState("light");
  const revision = useRef(0);
  /** The newest progress on screen, and the snapshot still waiting to be saved. */
  const latest = useRef<Progress>({ checked: new Set(), feedback: {} });
  const pending = useRef<Progress | null>(null);
  const saving = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  async function load() {
    setStatus("Loading…");
    try {
      const response = await fetch(ENDPOINT, { cache: "no-store" });
      if (!response.ok) throw new Error();
      const data = await response.json();
      const ids: unknown = data.progress?.checked;
      revision.current = data.revision ?? 0;
      const next: Progress = {
        checked: new Set(Array.isArray(ids) ? ids.filter((id): id is string => typeof id === "string" && known.has(id)) : []),
        feedback: cleanFeedback(data.progress?.feedback),
      };
      latest.current = next;
      setChecked(next.checked);
      setFeedback(next.feedback);
      setLoaded(true);
      setStatus("Saved");
    } catch {
      setStatus("Unavailable. Retry");
    }
  }

  async function save(): Promise<boolean> {
    clearTimeout(timer.current);
    const next = pending.current;
    if (saving.current || !next) return !next;
    saving.current = true;
    pending.current = null;
    setStatus("Saving…");
    try {
      const response = await fetch(ENDPOINT, {
        method: "PUT", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ revision: revision.current, progress: serialize(next) }),
      });
      if (response.status === 409) {
        saving.current = false;
        await load();
        setStatus("Loaded changes from another tab");
        return false;
      }
      if (!response.ok) throw new Error();
      revision.current = (await response.json()).revision;
    } catch {
      pending.current ??= next;
      saving.current = false;
      setStatus("Not saved. Retry");
      return false;
    }
    saving.current = false;
    if (pending.current) return save();
    setStatus("Saved");
    return true;
  }

  function queue(next: Progress) {
    latest.current = next;
    pending.current = next;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => void save(), 400);
  }

  function toggle(id: string) {
    const next = new Set(latest.current.checked);
    if (next.has(id)) next.delete(id); else next.add(id);
    setChecked(next);
    queue({ ...latest.current, checked: next });
  }

  function updateFeedback(id: string, patch: LessonFeedback) {
    const merged = { ...latest.current.feedback[id], ...patch };
    const next = { ...latest.current.feedback };
    // A note only means something next to a mark, so clearing both marks clears the note too.
    if (merged.longer || merged.lost) {
      next[id] = { ...(merged.longer && { longer: true }), ...(merged.lost && { lost: true }), ...(merged.note && { note: merged.note }) };
    } else delete next[id];
    setFeedback(next);
    queue({ ...latest.current, feedback: next });
  }

  const marked = Object.entries(feedback).filter(([id]) => itemById[id]);
  const feedbackText = () => ["My interview prep lesson feedback:", ...marked.map(([id, mark]) => {
    const what = [mark.longer && "took longer", mark.lost && "lost me"].filter(Boolean).join(", ");
    const note = mark.note?.trim() ? `. Note: ${mark.note.trim()}` : "";
    return `- ${itemById[id].title.replaceAll("`", "")} (${id}, planned ${interviewLessons[id].minutes} min): ${what}${note}`;
  })].join("\n");

  async function copyFeedback() {
    try {
      await navigator.clipboard.writeText(feedbackText());
      setCopyState("copied");
      setTimeout(() => setCopyState("idle"), 2000);
    } catch {
      setCopyState("manual");
    }
  }

  function setLessonOpen(id: string, value: boolean) {
    setOpen(previous => {
      const next = new Set(previous);
      if (value) next.add(id); else next.delete(id);
      return next;
    });
  }

  function goTo(id: string) {
    setLessonOpen(id, true);
    requestAnimationFrame(() => document.getElementById(`item-${id}`)?.scrollIntoView({ block: "start" }));
  }

  useEffect(() => {
    void load();
    const preference = localStorage.getItem("sa-rehearsal-theme") ??
      (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    setTheme(preference);
    document.documentElement.dataset.theme = preference;
    // A last toggle before closing the tab still reaches the server.
    const flush = () => {
      if (!pending.current || saving.current) return;
      void fetch(ENDPOINT, {
        method: "PUT", keepalive: true, headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ revision: revision.current, progress: serialize(pending.current) }),
      });
    };
    addEventListener("pagehide", flush);
    return () => removeEventListener("pagehide", flush);
  }, []);

  const total = interviewItemIds.length;
  const done = interviewItemIds.filter(id => checked.has(id)).length;
  const remaining = interviewItems.filter(item => !checked.has(item.id)).reduce((sum, item) => sum + itemMinutes(item), 0);
  const nextDay = interviewPlan.find(day => day.itemIds.some(id => !checked.has(id)));

  return (
    <main className={s.shell}>
      <div className={s.frame}>
        <header className={s.header}>
          <strong className="brand"><Briefcase size={20} weight="duotone" />Interview Prep</strong>
          <div className={s.headerActions}>
            <select aria-label="Certification" className={s.trackSelect} value="interview"
              onChange={async e => {
                const target = paths[e.target.value];
                if (await save()) window.location.assign(target);
              }}>
              <option value="aif">AI Practitioner · AIF-C01</option>
              <option value="saa">Solutions Architect · SAA-C03</option>
              <option value="interview">Interview · OPSWAT</option>
              <option value="french">French · A0→B1</option>
              <option value="react">React · Agent-first</option>
            </select>
            <div className="save-indicator" role="status">
              <button disabled={!status.includes("Retry")} onClick={() => void (loaded ? save() : load())}>{status}</button>
            </div>
            <button className={s.icon} aria-label="Change theme"
              onClick={() => {
                const t = theme === "light" ? "dark" : "light";
                setTheme(t);
                document.documentElement.dataset.theme = t;
                localStorage.setItem("sa-rehearsal-theme", t);
              }}>
              {theme === "light" ? <Moon size={19} /> : <Sun size={19} />}
            </button>
          </div>
        </header>

        <div className={s.scroll}>
          <div className={s.page}>
            <section className={s.intro}>
              <span className={s.eyebrow}>Associate SE / SDET · C++ endpoint SDK · agentic team</span>
              <h1>OPSWAT interview prep</h1>
              <p>You won&apos;t write most of your code by hand, so the bar isn&apos;t memorizing syntax. Every lesson trains three skills. When you can do all three, you can steer an agent and defend its output in an interview.</p>
              <div className={s.gates}>
                <div><b className={s.explain}>Explain</b><span>Say what it is and why it matters, in two sentences, without notes.</span></div>
                <div><b className={s.spot}>Spot</b><span>Catch it when an agent gets it wrong in a diff.</span></div>
                <div><b className={s.verify}>Verify</b><span>Prove it with a test, a sanitizer, a tool or a measurement.</span></div>
              </div>
              <p className={s.howto}>How to use it: follow the day plan. Start each day by answering the previous day&apos;s checks again from memory. Open each lesson, step through its diagram, then answer the three checks before revealing the answers. Tick a lesson only when you got all three right without peeking.</p>
            </section>

            <div className={s.layout}>
              <nav className={s.index} aria-label="Modules">
                <div className={s.total}>
                  <span className={s.eyebrow}>Overall</span>
                  <strong>{done} <small>/ {total}</small></strong>
                  <div className={s.track}><i style={{ width: `${(done / total) * 100}%` }} /></div>
                  <span className={s.remaining}>About {duration(remaining)} of study left</span>
                  {marked.length > 0 && <div className={s.feedbackSummary}>
                    <span>{marked.length} {marked.length === 1 ? "lesson" : "lessons"} marked as hard or slow. Send the list to Claude to fix them.</span>
                    <button type="button" onClick={() => void copyFeedback()}>{copyState === "copied" ? "Copied" : "Copy for Claude"}</button>
                    {copyState === "manual" && <textarea readOnly rows={4} value={feedbackText()} aria-label="Lesson feedback to copy"
                      onFocus={event => event.currentTarget.select()} />}
                  </div>}
                </div>
                <ol>
                  <li><a href="#plan"><span>Day plan</span>{nextDay && <span className={s.count}>Day {nextDay.day}</span>}</a></li>
                  {interviewModules.map(module => {
                    const count = module.items.filter(item => checked.has(item.id)).length;
                    return <li key={module.id}>
                      <a href={`#${module.id}`} data-done={count === module.items.length || undefined}>
                        <span>{module.title}</span><span className={s.count}>{count}/{module.items.length}</span>
                      </a>
                    </li>;
                  })}
                  <li><a href="#drills"><span>Daily drills</span></a></li>
                  <li><a href="#resources"><span>Resources</span></a></li>
                </ol>
              </nav>

              <div className={s.modules}>
                <section id="plan" className={s.module}>
                  <div className={s.moduleHead}>
                    <span className={s.label}>Schedule</span>
                    <h2>Day plan</h2>
                    <p>Built for where you are starting: some C# from university but not deep, new to pointers, threads and most of C++, about 2 hours a day, and no interview date yet. The goal is C++. Lessons mention C# only as an optional hook, explain the C# part when they do, and every exercise is in C++. The plan puts the most important material first. Each day is planned at {duration(DAY_LIMIT_MINUTES - DAY_SLACK_MINUTES)} or less, including a {WARMUP_MINUTES}-minute warm-up, so a lesson that runs long still fits in your 2 hours. These are study days, not calendar days: skip a day when you need to and carry on from where you stopped.</p>
                  </div>
                  <p className={s.note}><b>If you get a date:</b> count the study days left. If the core won&apos;t fit, keep going in order, but two days before the interview switch to the story tasks you haven&apos;t done and run the mock interview, wherever you are. The day before, only warm up and say your stories out loud.</p>
                  {phases.map(phase => (
                    <div key={phase.id} className={s.phase}>
                      <div className={s.phaseHead}>
                        <h3>{phase.title} · days {phase.days[0].day}–{phase.days.at(-1)!.day}</h3>
                        <span>About {duration(phase.minutes)}</span>
                      </div>
                      <p>{phase.summary}</p>
                      <ol className={s.days}>
                        {phase.days.map(day => {
                          const items = day.itemIds.map(id => itemById[id]);
                          const finished = items.filter(item => checked.has(item.id)).length;
                          return (
                            <li key={day.day} className={s.dayCard} data-done={finished === items.length || undefined} data-next={day === nextDay || undefined}>
                              <div className={s.dayHead}>
                                <strong>Day {day.day}</strong>
                                <span>{duration(dayMinutes(day))} · {finished}/{items.length}</span>
                              </div>
                              <p>{day.focus}</p>
                              {warmup(day) > 0 && <p className={s.warmup}>Warm-up, {WARMUP_MINUTES} min: answer day {day.day - 1}&apos;s checks again from memory.</p>}
                              <ul>
                                {items.map(item => (
                                  <li key={item.id} data-checked={checked.has(item.id) || undefined}>
                                    <button type="button" onClick={() => goTo(item.id)}><RichText inline>{item.title}</RichText></button>
                                  </li>
                                ))}
                              </ul>
                            </li>
                          );
                        })}
                      </ol>
                    </div>
                  ))}
                </section>

                {interviewModules.map(module => (
                  <section key={module.id} id={module.id} className={s.module}>
                    <div className={s.moduleHead}>
                      <span className={s.label}>{module.label}</span>
                      <h2>{module.title}</h2>
                      <p>{module.summary}</p>
                    </div>
                    {module.note && <p className={s.note}>{module.note}</p>}
                    <ul className={s.items}>
                      {module.items.map(item => {
                        const lesson = item.kind === "lesson" ? interviewLessons[item.id] : undefined;
                        const isOpen = open.has(item.id);
                        return (
                          <li key={item.id} id={`item-${item.id}`} className={s.item} data-checked={checked.has(item.id) || undefined}>
                            <input type="checkbox" id={`interview-${item.id}`} checked={checked.has(item.id)}
                              disabled={!loaded} onChange={() => toggle(item.id)} />
                            <div className={s.itemBody}>
                              <label htmlFor={`interview-${item.id}`} className={s.itemTitle}><RichText inline>{item.title}</RichText></label>
                              {feedback[item.id] && <span className={s.flags}>
                                {feedback[item.id].longer && <span>Took longer</span>}
                                {feedback[item.id].lost && <span>Lost me</span>}
                              </span>}
                              {item.detail && <p className={s.detail}><RichText inline>{item.detail}</RichText></p>}
                              {(item.explain || item.spot || item.verify) && <dl className={s.tags}>
                                {item.explain && <div><dt className={s.explain}>Explain</dt><dd><RichText inline>{item.explain}</RichText></dd></div>}
                                {item.spot && <div><dt className={s.spot}>Spot</dt><dd><RichText inline>{item.spot}</RichText></dd></div>}
                                {item.verify && <div><dt className={s.verify}>Verify</dt><dd><RichText inline>{item.verify}</RichText></dd></div>}
                              </dl>}
                              {lesson && <button type="button" className={s.openLesson} aria-expanded={isOpen}
                                onClick={() => setLessonOpen(item.id, !isOpen)}>
                                <CaretDown size={14} weight="bold" />{isOpen ? "Close lesson" : "Open lesson"} · {duration(lesson.minutes)}
                              </button>}
                              {lesson && isOpen && <InterviewLessonView lesson={lesson} visual={item.visual} practice={interviewPractice[item.id]} />}
                              {lesson && isOpen && <LessonFeedbackControls minutes={lesson.minutes} value={feedback[item.id] ?? {}}
                                disabled={!loaded} onChange={patch => updateFeedback(item.id, patch)} />}
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </section>
                ))}

                <section id="drills" className={s.module}>
                  <div className={s.moduleHead}>
                    <span className={s.label}>Daily drills</span>
                    <h2>How to study with an agent</h2>
                    <p>Use AI to test you, not only to explain things. Recall under pressure is what the interview measures.</p>
                  </div>
                  <ul className={s.items}>
                    {interviewDrills.map(drill => (
                      <li key={drill.title} className={`${s.item} ${s.plain}`}>
                        <div className={s.itemBody}><span className={s.itemTitle}>{drill.title}</span><p className={s.detail}>{drill.detail}</p></div>
                      </li>
                    ))}
                  </ul>
                </section>

                <section id="resources" className={s.module}>
                  <div className={s.moduleHead}><span className={s.label}>Links</span><h2>Resources</h2></div>
                  <div className={s.resources}>
                    {interviewResources.map(link => (
                      <a key={link.url} href={link.url} target="_blank" rel="noreferrer noopener"><b>{link.title}</b><span>{link.detail}</span></a>
                    ))}
                  </div>
                </section>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

/** Two marks and a note at the end of a lesson, so slow or confusing lessons can be found and fixed later. */
function LessonFeedbackControls({ minutes, value, disabled, onChange }: {
  minutes: number; value: LessonFeedback; disabled: boolean; onChange: (patch: LessonFeedback) => void;
}) {
  return (
    <div className={s.feedback} role="group" aria-label="How this lesson went">
      <span className={s.feedbackLabel}>How did this lesson go? Mark it if it didn&apos;t fit, so it can be fixed.</span>
      <div className={s.feedbackButtons}>
        <button type="button" aria-pressed={Boolean(value.longer)} disabled={disabled}
          onClick={() => onChange({ longer: !value.longer })}>Took longer than {minutes} min</button>
        <button type="button" aria-pressed={Boolean(value.lost)} disabled={disabled}
          onClick={() => onChange({ lost: !value.lost })}>Lost me somewhere</button>
      </div>
      {(value.longer || value.lost) && <label className={s.feedbackNote}>
        <span>Optional: where did it lose you, or how long did it really take?</span>
        <textarea rows={2} maxLength={FEEDBACK_NOTE_LIMIT} value={value.note ?? ""} disabled={disabled}
          onChange={event => onChange({ note: event.target.value })} />
      </label>}
    </div>
  );
}
