"use client";
import { useState } from "react";
import { ArrowSquareOut, Trash } from "@phosphor-icons/react";
import RichText from "./RichText";
import s from "./InterviewPrep.module.css";
import f from "./FrenchCourse.module.css";
import { DELF_B1_FEE, DELF_INFO_URL, checkpoints, delfSessions, mockExams } from "@/lib/french/assessment";
import { mockOutcome, newEntryId, type FrenchProgress, type MockResult } from "@/lib/french/progress";
import { formatDate } from "@/lib/french/format";
import type { CanDoRating, MockExam } from "@/lib/french/types";

const ratingLabels: Record<CanDoRating, string> = { no: "Not yet", help: "With help", yes: "Yes" };
const skills = ["listening", "reading", "writing", "speaking"] as const;
const skillNames: Record<typeof skills[number], string> = { listening: "Listening", reading: "Reading", writing: "Writing", speaking: "Speaking" };

type Props = { progress: FrenchProgress; update: (fn: (previous: FrenchProgress) => FrenchProgress) => void; loaded: boolean; today: string };

/** Can-do checkpoints and DELF mock exams. */
export default function FrenchAssessment({ progress, update, loaded, today }: Props) {
  const rate = (id: string, rating: CanDoRating) => update(previous => {
    const cando = { ...previous.cando };
    if (cando[id] === rating) delete cando[id]; else cando[id] = rating;
    return { ...previous, cando };
  });
  return (
    <>
      <section id="checkpoints" className={s.module}>
        <div className={s.moduleHead}>
          <span className={s.label}>Self-assessment</span>
          <h2>Can-do checkpoints</h2>
          <p>Four honest checks, on days 14, 56, 119 and 182. The statements paraphrase the Council of Europe self-assessment grid, plus a few for work. Rate each one and change it whenever you improve.</p>
        </div>
        {checkpoints.map(checkpoint => {
          const yes = checkpoint.statements.filter(statement => progress.cando[statement.id] === "yes").length;
          return (
            <details key={checkpoint.id} id={`checkpoint-${checkpoint.id}`} className={f.phase}>
              <summary>
                <span><b>{checkpoint.title}</b> · day {checkpoint.day}</span>
                <span className={f.phaseMeta}>{yes}/{checkpoint.statements.length} yes</span>
              </summary>
              <p>{checkpoint.summary}</p>
              <ul className={f.statements}>
                {checkpoint.statements.map(statement => (
                  <li key={statement.id}>
                    <span><RichText inline>{statement.text}</RichText></span>
                    <div className={f.rating} role="group" aria-label="Your rating">
                      {(["no", "help", "yes"] as const).map(rating => (
                        <button key={rating} type="button" data-rating={rating} aria-pressed={progress.cando[statement.id] === rating}
                          disabled={!loaded} onClick={() => rate(statement.id, rating)}>{ratingLabels[rating]}</button>
                      ))}
                    </div>
                  </li>
                ))}
              </ul>
            </details>
          );
        })}
      </section>

      <section id="mocks" className={s.module}>
        <div className={s.moduleHead}>
          <span className={s.label}>DELF practice</span>
          <h2>Mock exams</h2>
          <p>Use the official France Éducation International papers. Score each skill out of 25 with the marking key and grids, and use the coach for a second opinion on writing. To pass DELF you need 50/100 overall and at least 5/25 in every skill.</p>
        </div>
        {mockExams.map(mock => (
          <MockCard key={mock.id} mock={mock} today={today} loaded={loaded}
            results={progress.mocks.filter(result => result.mockId === mock.id)}
            onAdd={result => update(previous => ({ ...previous, mocks: [...previous.mocks, result] }))}
            onRemove={id => update(previous => ({ ...previous, mocks: previous.mocks.filter(result => result.id !== id) }))} />
        ))}
        <div className={f.sessions}>
          <h3>The real exam in Ho Chi Minh City, 2027</h3>
          <p>Optional. DELF B1 costs {DELF_B1_FEE}. Register in the window before your session. <a href={DELF_INFO_URL} target="_blank" rel="noreferrer noopener">Institut français du Vietnam: DELF/DALF</a></p>
          <div className={s.tableWrap}>
            <table>
              <thead><tr><th>Written exam</th><th>Registration</th><th>Center</th></tr></thead>
              <tbody>
                {delfSessions.map(session => (
                  <tr key={session.exam}>
                    <td className={s.day}>{formatDate(session.exam)}</td>
                    <td>{formatDate(session.registrationOpens)} – {formatDate(session.registrationCloses)}</td>
                    <td>{session.center}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </>
  );
}

function MockCard({ mock, results, today, loaded, onAdd, onRemove }: {
  mock: MockExam; results: MockResult[]; today: string; loaded: boolean;
  onAdd: (result: MockResult) => void; onRemove: (id: string) => void;
}) {
  const [date, setDate] = useState("");
  const [scores, setScores] = useState<Record<typeof skills[number], string>>({ listening: "", reading: "", writing: "", speaking: "" });
  const [error, setError] = useState("");
  return (
    <article id={`mock-${mock.id}`} className={f.mock}>
      <h3>{mock.title}</h3>
      <p>{mock.summary}</p>
      <ul className={f.docs}>
        {mock.documents.map(document => <li key={document.url + document.title}>
          <a href={document.url} target="_blank" rel="noreferrer noopener">{document.title}<ArrowSquareOut size={13} /></a>
        </li>)}
      </ul>
      <form className={f.scoreForm} aria-label={`Scores for ${mock.title}`} onSubmit={event => {
        event.preventDefault();
        const values = Object.fromEntries(skills.map(skill => [skill, Number(scores[skill])])) as Record<typeof skills[number], number>;
        if (skills.some(skill => scores[skill] === "" || !(values[skill] >= 0 && values[skill] <= 25) || values[skill] * 2 % 1 !== 0))
          return setError("Each score is a number from 0 to 25, in steps of 0.5.");
        const day = date || today;
        if (!day) return setError("Pick a date.");
        setError("");
        onAdd({ id: newEntryId(), mockId: mock.id, date: day, ...values });
        setScores({ listening: "", reading: "", writing: "", speaking: "" });
      }}>
        <label><span>Date</span><input type="date" value={date || today} onChange={event => setDate(event.target.value)} /></label>
        {skills.map(skill => (
          <label key={skill}><span>{skillNames[skill]} /25</span>
            <input type="number" inputMode="decimal" min={0} max={25} step={0.5} value={scores[skill]}
              onChange={event => setScores(previous => ({ ...previous, [skill]: event.target.value }))} />
          </label>
        ))}
        <button type="submit" disabled={!loaded}>Save scores</button>
      </form>
      {error && <p className={f.error} role="alert">{error}</p>}
      {results.length > 0 && <ul className={f.results} aria-label={`${mock.title} results`}>
        {[...results].sort((a, b) => b.date.localeCompare(a.date)).map(result => {
          const outcome = mockOutcome(result);
          return <li key={result.id} data-passed={outcome.passed || undefined}>
            <span>{formatDate(result.date)}</span>
            <span>{skills.map(skill => `${skillNames[skill][0]} ${result[skill]}`).join(" · ")}</span>
            <strong>{outcome.total}/100 · {outcome.passed ? "Pass" : "Not yet"}</strong>
            <span className={f.grow}>{outcome.belowMinimum.length ? `Below 5: ${outcome.belowMinimum.join(", ")}` : `Weakest: ${outcome.weakest}`}</span>
            <button type="button" aria-label={`Remove result from ${formatDate(result.date)}`} disabled={!loaded} onClick={() => onRemove(result.id)}><Trash size={14} /></button>
          </li>;
        })}
      </ul>}
    </article>
  );
}
