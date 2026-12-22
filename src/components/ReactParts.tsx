"use client";
import { useState } from "react";
import s from "./InterviewPrep.module.css";
import f from "./FrenchCourse.module.css";
import r from "./ReactCourse.module.css";
import { FEEDBACK_NOTE_LIMIT, type Mark, type ReactProgress } from "@/lib/react/progress";

/** What every section of the React page gets. */
export type SectionProps = {
  progress: ReactProgress; update: (fn: (previous: ReactProgress) => ReactProgress) => void; loaded: boolean; today: string;
  /** The study day the learner is on. */
  studyDay: number;
  /** Which exercises, rounds and checkpoints are open, so a link in a task can open one. */
  open: ReadonlySet<string>; onToggle: (id: string) => void;
};

export function CopyButton({ text, label = "Copy" }: { text: string; label?: string }) {
  const [state, setState] = useState<"idle" | "copied" | "manual">("idle");
  return (
    <>
      <button type="button" className={r.copy} onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setState("copied");
          setTimeout(() => setState("idle"), 2000);
        } catch { setState("manual"); }
      }}>{state === "copied" ? "Copied" : label}</button>
      {state === "manual" && <textarea className={r.manual} readOnly rows={5} value={text} aria-label="Text to copy"
        onFocus={event => event.currentTarget.select()} />}
    </>
  );
}

/** Code with an optional name, line numbers and marked lines. The numbers are drawn by CSS, so they are never copied. */
export function CodeBlock({ code, name, numbered, marked, copy = true }: {
  code: string; name?: string; numbered?: boolean; marked?: ReadonlySet<number>; copy?: boolean;
}) {
  const lines = code.replace(/\n$/u, "").split("\n");
  return (
    <div className={r.code}>
      {(name || copy) && <div className={r.codeHead}><code>{name}</code>{copy && <CopyButton text={code} />}</div>}
      <pre tabIndex={0} aria-label={name ? `Code: ${name}` : "Code"} data-numbered={numbered || undefined}>
        <code>{lines.map((line, index) => <span key={index} data-marked={marked?.has(index + 1) || undefined}>{line}{"\n"}</span>)}</code>
      </pre>
    </div>
  );
}

/** Two marks and a note, so a slow or confusing day, week or lesson can be found and fixed later. The French copy would load the French plan here. */
export function FeedbackMarks({ what, minutes, value, disabled, onChange }: {
  what: string; minutes: number; value: Mark; disabled: boolean; onChange: (patch: Mark) => void;
}) {
  return (
    <div className={s.feedback} role="group" aria-label={`How this ${what} went`}>
      <span className={s.feedbackLabel}>How did this {what} go? Mark it if it didn&apos;t fit, so it can be fixed.</span>
      <div className={s.feedbackButtons}>
        <button type="button" aria-pressed={Boolean(value.longer)} disabled={disabled}
          onClick={() => onChange({ longer: !value.longer })}>Took longer than {minutes} min</button>
        <button type="button" aria-pressed={Boolean(value.lost)} disabled={disabled}
          onClick={() => onChange({ lost: !value.lost })}>Lost me somewhere</button>
      </div>
      {(value.longer || value.lost) && <label className={s.feedbackNote}>
        <span>Optional: what lost you, or how long did it really take?</span>
        <textarea rows={2} maxLength={FEEDBACK_NOTE_LIMIT} value={value.note ?? ""} disabled={disabled}
          onChange={event => onChange({ note: event.target.value })} />
      </label>}
    </div>
  );
}

/** The heading row of an exercise, round or checkpoint, which opens it. */
export function CardHead({ id, title, meta, state, open, onToggle }: {
  id: string; title: string; meta: string; state?: string; open: boolean; onToggle: (id: string) => void;
}) {
  return (
    <button type="button" className={`${f.unitHead} ${r.cardHead}`} aria-expanded={open} aria-controls={`${id}-body`} onClick={() => onToggle(id)}>
      <strong>{title}</strong>{" "}
      <span data-state={state}>{meta}</span>
    </button>
  );
}
