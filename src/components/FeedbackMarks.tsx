"use client";
import s from "./InterviewPrep.module.css";
import { FEEDBACK_NOTE_LIMIT, type Mark } from "@/lib/french/progress";

/** Two marks and a note, so a slow or confusing day, week or lesson can be found and fixed later. */
export default function FeedbackMarks({ what, minutes, value, disabled, onChange }: {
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
