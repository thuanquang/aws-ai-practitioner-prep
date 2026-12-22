"use client";
import CourseText from "./CourseText";
import s from "./InterviewPrep.module.css";
import f from "./FrenchCourse.module.css";
import r from "./ReactCourse.module.css";
import { CardHead, type SectionProps } from "./ReactParts";
import { checkpointItems, checkpoints } from "@/lib/react/checkpoints";
import { LOG_NOTE_LIMIT, checkpointOutcome, latestCheckpointResult, newEntryId, type CheckpointResult } from "@/lib/react/progress";
import { formatDate } from "@/lib/french/format";
import type { CheckpointItem } from "@/lib/react/types";

/** Evidence with a result and a note, and the decision it leads to. */
export default function ReactCheckpoints({ progress, update, loaded, today, open, onToggle }: SectionProps) {
  const setResults = (fn: (results: CheckpointResult[]) => CheckpointResult[]) =>
    update(previous => ({ ...previous, checkpoints: fn(previous.checkpoints) }));
  /** One result a day for each item: pressing the other button corrects it, pressing the same one takes it back. */
  const record = (itemId: string, passed: boolean) => setResults(results => {
    const latest = latestCheckpointResult(results, itemId);
    if (latest?.date !== today) return [...results, { id: newEntryId(), itemId, date: today, passed }];
    if (latest.passed === passed) return results.filter(entry => entry !== latest);
    return results.map(entry => entry === latest ? { ...latest, passed } : entry);
  });
  const note = (id: string, text: string) => setResults(results => results.map(entry => {
    if (entry.id !== id) return entry;
    const { note: _old, ...rest } = entry;
    return text ? { ...rest, note: text } : rest;
  }));
  return (
    <section id="checkpoints" className={s.module}>
      <div className={s.moduleHead}>
        <span className={s.label}>Evidence, not feelings</span>
        <h2>Checkpoints</h2>
        <p>Five times you prove what you can do: write something without AI, find planted bugs, and explain a change aloud. The result tells you what to do next, not how good you are.</p>
      </div>
      <div className={f.units}>
        {checkpoints.map(checkpoint => {
          const outcome = checkpointOutcome(checkpoint, progress.checkpoints);
          const items = checkpointItems(checkpoint);
          return (
            <article key={checkpoint.id} id={checkpoint.id} className={f.unit} data-done={outcome.complete || undefined}>
              <CardHead id={checkpoint.id} title={checkpoint.title} open={open.has(checkpoint.id)} onToggle={onToggle}
                meta={outcome.recorded ? `${outcome.passed} of ${outcome.total} passed` : `Day ${checkpoint.day}`} />
              {open.has(checkpoint.id) && <div id={`${checkpoint.id}-body`} className={r.body}>
                <p className={f.focus}>{checkpoint.summary}</p>
                <ul className={r.proofs}>
                  {items.map(item => <ProofRow key={item.id} item={item} loaded={loaded} today={today}
                    results={progress.checkpoints.filter(entry => entry.itemId === item.id)}
                    onRecord={passed => record(item.id, passed)} onNote={note} />)}
                </ul>
                {outcome.decision ? <div className={f.doneBanner} aria-live="polite">
                  <b>{outcome.passed} of {outcome.total} passed.</b>
                  <span>{outcome.decision}{outcome.pace && ` ${outcome.pace}`}</span>
                </div> : <p className={f.small}>{outcome.recorded} of {items.length} recorded. The decision appears when every part has a result.</p>}
              </div>}
            </article>
          );
        })}
      </div>
    </section>
  );
}

function ProofRow({ item, results, today, loaded, onRecord, onNote }: {
  item: CheckpointItem; results: CheckpointResult[]; today: string; loaded: boolean;
  onRecord: (passed: boolean) => void; onNote: (id: string, text: string) => void;
}) {
  const latest = results.at(-1);
  return (
    <li>
      <b>{item.title}</b>
      <dl className={f.bounds}>
        <dt>How</dt><dd><CourseText>{item.how}</CourseText></dd>
        <dt>Pass</dt><dd><CourseText>{item.pass}</CourseText></dd>
      </dl>
      <div className={r.proofActions}>
        <div className={f.rating} role="group" aria-label={`Result: ${item.title}`}>
          <button type="button" data-rating="no" aria-pressed={latest?.passed === false} disabled={!loaded} onClick={() => onRecord(false)}>Not yet</button>
          <button type="button" data-rating="yes" aria-pressed={latest?.passed === true} disabled={!loaded} onClick={() => onRecord(true)}>Passed</button>
        </div>
        {latest && <span className={f.small}>{latest.date === today ? "Today" : formatDate(latest.date)}{results.length > 1 && ` · try ${results.length}`}</span>}
      </div>
      {latest && <label className={r.notes}><span className={f.small}>Note (optional)</span>
        <input type="text" maxLength={LOG_NOTE_LIMIT} value={latest.note ?? ""} disabled={!loaded} placeholder="What went wrong, or where the recording is"
          onChange={event => onNote(latest.id, event.target.value)} /></label>}
    </li>
  );
}
