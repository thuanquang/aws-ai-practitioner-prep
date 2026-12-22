"use client";
import { useState } from "react";
import { Trash } from "@phosphor-icons/react";
import CourseText from "./CourseText";
import s from "./InterviewPrep.module.css";
import f from "./FrenchCourse.module.css";
import r from "./ReactCourse.module.css";
import { CardHead, CodeBlock, type SectionProps } from "./ReactParts";
import { reviewRounds } from "@/lib/react/rounds";
import { latestReview, missedBugs, newEntryId, type ReviewResult } from "@/lib/react/progress";
import { formatDate, plural } from "@/lib/french/format";
import type { ReviewRound } from "@/lib/react/types";

/** Code an agent might write, with real bugs in it: read, note, then compare with the answer key. */
export default function ReactRounds({ progress, update, loaded, today, studyDay, open, onToggle }: SectionProps) {
  const missed = missedBugs(progress.reviews);
  const add = (result: Omit<ReviewResult, "id" | "date">) => update(previous => ({
    ...previous, reviews: [...previous.reviews, { ...result, id: newEntryId(), date: today }],
  }));
  return (
    <section id="rounds" className={s.module}>
      <div className={s.moduleHead}>
        <span className={s.label}>Spot it</span>
        <h2>Review rounds</h2>
        <p>Each round shows what an agent was asked to do, and the code it wrote. It looks fine, and it has real mistakes in it. Read the request first, write your notes, and only then open the answer key. From week 9 on, an agent plants the bugs in your own app.</p>
      </div>
      {missed.length > 0 && <div className={r.missed}>
        <h3>Bug types you missed</h3>
        <p className={f.small}>The oldest is first. Open its round and find the bug again without the answer.</p>
        <ul aria-label="Bug types you missed">
          {missed.map(({ round, bug }) => <li key={`${round.id}-${bug.id}`}>
            <b>{bug.kind}</b><span className={f.grow}>{round.title}</span>
            <a className={f.link} href={`#${round.id}`} onClick={() => { if (!open.has(round.id)) onToggle(round.id); }}>Open the round</a>
            <button type="button" className={r.button} disabled={!loaded} onClick={() => {
              const latest = latestReview(progress.reviews, round.id)!;
              add({ roundId: round.id, found: [...latest.found, bug.id], falseAlarms: latest.falseAlarms });
            }}>Found it now</button>
          </li>)}
        </ul>
      </div>}
      <div className={f.units}>
        {reviewRounds.map(round => {
          const latest = latestReview(progress.reviews, round.id);
          return (
            <article key={round.id} id={round.id} className={f.unit} data-done={latest && latest.found.length === round.bugs.length || undefined}>
              <CardHead id={round.id} title={round.title} open={open.has(round.id)} onToggle={onToggle}
                meta={latest ? `${latest.found.length} of ${round.bugs.length} found` : `Day ${round.day}`} />
              {open.has(round.id) && <RoundBody round={round} loaded={loaded} early={studyDay < round.day}
                results={progress.reviews.filter(entry => entry.roundId === round.id)} onSave={(found, falseAlarms) => add({ roundId: round.id, found, falseAlarms })}
                onRemove={entryId => update(previous => ({ ...previous, reviews: previous.reviews.filter(entry => entry.id !== entryId) }))} />}
            </article>
          );
        })}
      </div>
    </section>
  );
}

const lineText = (lines: number[]) => `${lines.length === 1 ? "Line" : "Lines"} ${lines.join(", ")}`;

function RoundBody({ round, results, loaded, early, onSave, onRemove }: {
  round: ReviewRound; results: ReviewResult[]; loaded: boolean; early: boolean;
  onSave: (found: string[], falseAlarms: number) => void; onRemove: (id: string) => void;
}) {
  const [notes, setNotes] = useState("");
  const [revealed, setRevealed] = useState(false);
  const [found, setFound] = useState<string[]>([]);
  const [falseAlarms, setFalseAlarms] = useState("0");
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  return (
    <div id={`${round.id}-body`} className={r.body}>
      {early && !revealed && <p className={s.note}>This round is planned for day {round.day}. Leave it closed until then, so the bugs are still new to you.</p>}
      <p className={r.step}>1. What the agent was asked to do</p>
      <CourseText>{round.request}</CourseText>
      <p className={r.step}>2. What it wrote</p>
      <CodeBlock code={round.code} numbered copy={false} marked={revealed ? new Set(round.bugs.flatMap(bug => bug.lines)) : undefined} />
      <label className={r.notes}>
        <span className={r.step}>3. Your notes</span>
        <textarea rows={5} value={notes} onChange={event => setNotes(event.target.value)}
          placeholder="Line 4: what happens, and what you suggest" />
        <span className={f.small}>One line for each problem. This box is not saved.</span>
      </label>
      {!revealed ? <div className={f.unitActions}><button type="button" onClick={() => setRevealed(true)}>Open the answer key</button></div> : <>
        <p className={r.step}>4. The answer key: {plural(round.bugs.length, "bug")}</p>
        <p className={f.small}>Tick a bug only if your notes say what goes wrong, not just that something looks odd.</p>
        <ul className={s.items}>
          {round.bugs.map(bug => <li key={bug.id} className={s.item}>
            <input type="checkbox" id={`${round.id}-${bug.id}`} checked={found.includes(bug.id)}
              onChange={() => { setSaved(false); setFound(previous => previous.includes(bug.id) ? previous.filter(id => id !== bug.id) : [...previous, bug.id]); }} />
            <div className={s.itemBody}>
              <label htmlFor={`${round.id}-${bug.id}`} className={s.itemTitle}>{bug.kind} · {lineText(bug.lines)}</label>
              <CourseText>{bug.what}</CourseText>
              <dl className={f.bounds}>
                <dt>A user sees</dt><dd><CourseText>{bug.effect}</CourseText></dd>
                <dt>Repair</dt><dd><CourseText>{bug.fix}</CourseText></dd>
              </dl>
            </div>
          </li>)}
        </ul>
        <div className={r.fine}>
          <b>Not bugs, if you wrote one of these down</b>
          <ul>{round.fine.map(item => <li key={item}><CourseText inline>{item}</CourseText></li>)}</ul>
        </div>
        <form className={f.scoreForm} aria-label={`Result for ${round.title}`} onSubmit={event => {
          event.preventDefault();
          const count = Number(falseAlarms || 0);
          if (!Number.isInteger(count) || count < 0 || count > 50) return setError("False alarms must be a whole number from 0 to 50.");
          setError("");
          onSave(found, count);
          setSaved(true);
        }}>
          <label><span>False alarms</span>
            <input type="number" inputMode="numeric" min={0} max={50} value={falseAlarms} onChange={event => { setSaved(false); setFalseAlarms(event.target.value); }} /></label>
          <button type="submit" disabled={!loaded || saved}>{saved ? "Saved" : `Save: ${found.length} of ${round.bugs.length} found`}</button>
          <button type="button" onClick={() => { setRevealed(false); setFound([]); setNotes(""); setFalseAlarms("0"); setSaved(false); }}>Start again</button>
        </form>
        {error && <p className={f.error} role="alert">{error}</p>}
        <details className={r.fold}>
          <summary>The repaired code</summary>
          <CodeBlock code={round.fixed} numbered />
        </details>
      </>}
      {results.length > 0 && <ul className={f.results} aria-label={`${round.title} results`}>
        {[...results].reverse().map(entry => <li key={entry.id} data-passed={entry.found.length === round.bugs.length || undefined}>
          <span>{formatDate(entry.date)}</span><strong>{entry.found.length} of {round.bugs.length} found</strong>
          <span className={f.grow}>{plural(entry.falseAlarms, "false alarm")}</span>
          <button type="button" aria-label={`Remove the result from ${formatDate(entry.date)}`} disabled={!loaded} onClick={() => onRemove(entry.id)}><Trash size={14} /></button>
        </li>)}
      </ul>}
    </div>
  );
}
