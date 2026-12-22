"use client";
import { useEffect, useState } from "react";
import { Trash } from "@phosphor-icons/react";
import CourseText from "./CourseText";
import s from "./InterviewPrep.module.css";
import f from "./FrenchCourse.module.css";
import r from "./ReactCourse.module.css";
import { CardHead, CodeBlock, type SectionProps } from "./ReactParts";
import { EASY_AFTER, exerciseStates, newEntryId, type Attempt, type ExerciseState } from "@/lib/react/progress";
import { formatDate, plural } from "@/lib/french/format";

/** From this study day on, the React project exists and the test files can be used. */
const TESTS_FROM_DAY = 29;

const stateText = ({ exercise, open, due, dueDay, easy }: ExerciseState) =>
  !open ? `Starts on day ${exercise.startDay}` : `${easy ? "Easy · " : ""}${due ? "Due" : `Back on day ${dueDay}`}`;

/** Twelve short exercises without AI, which return until they are easy. */
export default function ReactHand({ progress, update, loaded, today, studyDay, open, onToggle }: SectionProps) {
  const { all, due, easy } = exerciseStates(progress.exercises, studyDay);
  return (
    <section id="hand" className={s.module}>
      <div className={s.moduleHead}>
        <span className={s.label}>No AI</span>
        <h2>By hand</h2>
        <p>Twelve short exercises you write yourself, because many live coding rounds still ban AI. One solved alone returns after 3, 7 and then 21 study days. One that needed help returns on the next study day. After {EASY_AFTER} good tries on different days, alone and within the target time, it counts as easy.</p>
      </div>
      <p className={s.note} data-testid="hand-summary">{due.length
        ? <><b>{due.length === 1 ? "One is" : `${due.length} are`} due:</b> {due.map(state => `${state.exercise.n}. ${state.exercise.title}`).join(", ")}.</>
        : studyDay < all[0].exercise.startDay ? "The first exercise starts on day 10. Until then, the plan has you rebuild the day's examples from memory."
          : "Nothing is due today."} {easy} of {all.length} are easy.</p>
      <div className={f.units}>
        {all.map(state => {
          const { exercise } = state;
          const id = `exercise-${exercise.id}`;
          return (
            <article key={exercise.id} id={id} className={f.unit} data-done={state.easy || undefined} data-next={state.due || undefined}>
              <CardHead id={id} title={`${exercise.n}. ${exercise.title}`} meta={`${exercise.targetMinutes} min · ${stateText(state)}`}
                open={open.has(id)} onToggle={onToggle} />
              {open.has(id) && <ExerciseBody state={state} loaded={loaded} studyDay={studyDay}
                attempts={progress.exercises.filter(entry => entry.exerciseId === exercise.id)}
                onAdd={(minutes, clean) => update(previous => ({
                  ...previous, exercises: [...previous.exercises, { id: newEntryId(), exerciseId: exercise.id, date: today, day: studyDay, minutes, clean }],
                }))}
                onRemove={entryId => update(previous => ({ ...previous, exercises: previous.exercises.filter(entry => entry.id !== entryId) }))} />}
            </article>
          );
        })}
      </div>
    </section>
  );
}

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

function ExerciseBody({ state, attempts, loaded, studyDay, onAdd, onRemove }: {
  state: ExerciseState; attempts: Attempt[]; loaded: boolean; studyDay: number;
  onAdd: (minutes: number, clean: boolean) => void; onRemove: (id: string) => void;
}) {
  const { exercise, good } = state;
  const [minutes, setMinutes] = useState("");
  const [error, setError] = useState("");
  const [startedAt, setStartedAt] = useState<number>();
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    if (!startedAt) return;
    const timer = setInterval(() => setElapsed(Math.floor((Date.now() - startedAt) / 1000)), 1000);
    return () => clearInterval(timer);
  }, [startedAt]);

  function stop() {
    setMinutes(String(Math.min(Math.max(Math.ceil((Date.now() - startedAt!) / 60_000), 1), 180)));
    setStartedAt(undefined);
  }
  function add(clean: boolean) {
    const value = Number(minutes);
    if (!Number.isInteger(value) || value < 1 || value > 180) return setError("Minutes must be a whole number from 1 to 180.");
    setError("");
    setMinutes("");
    onAdd(value, clean);
  }

  return (
    <div id={`exercise-${exercise.id}-body`} className={r.body}>
      <CourseText>{exercise.spec}</CourseText>
      {exercise.csharp && <p className={f.small}><b>C#:</b> <CourseText inline>{exercise.csharp}</CourseText></p>}
      {exercise.given && <>
        <p className={r.step}>Start from this code</p>
        <CodeBlock code={exercise.given.code} name={exercise.given.file} />
      </>}
      <p className={f.small}>Write it in <code>{exercise.file}</code>{studyDay >= TESTS_FROM_DAY && <>, inside <code>src/practice</code></>}. No AI, and no suggestions in your editor.</p>

      <div className={r.timer}>
        {startedAt ? <>
          <b role="timer">{clock(elapsed)}</b><span className={f.small}>of {exercise.targetMinutes}:00</span>
          <button type="button" className={r.button} onClick={stop}>Stop the clock</button>
        </> : <button type="button" className={r.button} onClick={() => { setElapsed(0); setStartedAt(Date.now()); }}>Start the clock · {exercise.targetMinutes} min</button>}
      </div>

      {exercise.check && <details className={r.fold} open={studyDay < TESTS_FROM_DAY || undefined}>
        <summary>How to check it</summary>
        <CourseText>{exercise.check}</CourseText>
      </details>}
      {exercise.test && <details className={r.fold}>
        <summary>Test file, from day {TESTS_FROM_DAY}</summary>
        <p>Save it next to your file and run <code>npx vitest run</code>.{exercise.exports && <> Put <code>export</code> in front of {exercise.exports.map((name, index) =>
          <span key={name}>{index > 0 && " and "}<code>{name}</code></span>)} first, so that the test can reach {exercise.exports.length === 1 ? "it" : "them"}.</>}</p>
        <CodeBlock code={exercise.test.code} name={exercise.test.file} />
      </details>}
      <details className={r.fold}>
        <summary>Solution and common mistakes. Open it only after {exercise.targetMinutes} minutes</summary>
        <CodeBlock code={exercise.solution} name={exercise.file} copy={false} />
        <p className={r.step}>Common mistakes</p>
        <ul className={r.mistakes}>
          {exercise.wrong.map(item => <li key={item.why}>
            {item.to.trim() ? <CodeBlock code={item.to} copy={false} /> : <p className={f.small}>Leaving this out:</p>}
            {!item.to.trim() && <CodeBlock code={item.from} copy={false} />}
            <CourseText>{item.why}</CourseText>
          </li>)}
        </ul>
      </details>

      <form className={f.scoreForm} aria-label={`Log a try at exercise ${exercise.n}`} onSubmit={event => {
        event.preventDefault();
        add((event.nativeEvent as SubmitEvent).submitter?.getAttribute("value") !== "help");
      }}>
        <label><span>Minutes it took</span>
          <input type="number" inputMode="numeric" min={1} max={180} value={minutes} onChange={event => setMinutes(event.target.value)} /></label>
        <button type="submit" value="alone" disabled={!loaded}>Done alone</button>
        <button type="submit" value="help" disabled={!loaded}>Needed help</button>
      </form>
      <p className={f.small}>Help means AI, your notes or the solution. {plural(good, "good try").replace("trys", "tries")} of {EASY_AFTER} so far.</p>
      {error && <p className={f.error} role="alert">{error}</p>}
      {attempts.length > 0 && <ul className={f.results} aria-label={`Tries at exercise ${exercise.n}`}>
        {[...attempts].reverse().map(entry => <li key={entry.id} data-passed={(entry.clean && entry.minutes <= exercise.targetMinutes) || undefined}>
          <span>{formatDate(entry.date)}</span><span>{entry.minutes} min</span>
          <strong>{!entry.clean ? "With help" : entry.minutes <= exercise.targetMinutes ? "Alone, in time" : "Alone, slower than the target"}</strong><span className={f.grow} />
          <button type="button" aria-label={`Remove the try from ${formatDate(entry.date)}`} disabled={!loaded} onClick={() => onRemove(entry.id)}><Trash size={14} /></button>
        </li>)}
      </ul>}
    </div>
  );
}
