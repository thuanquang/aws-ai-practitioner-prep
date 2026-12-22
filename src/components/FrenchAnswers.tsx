"use client";
import { useState } from "react";
import f from "./FrenchCourse.module.css";
import { answerParts, answerPrompt, interviewAnswers } from "@/lib/french/answers";
import { LIVE_HOW, coachLevels, type CoachLevel } from "@/lib/french/coach";

/** The interview answers the learner builds from week 3, one level at a time, with a drill prompt for each. */
export default function FrenchAnswers({ defaultLevel }: { defaultLevel: CoachLevel }) {
  const [level, setLevel] = useState<CoachLevel>(defaultLevel);
  const [copied, setCopied] = useState("");
  const [manual, setManual] = useState("");
  async function copy(id: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(id); setManual("");
      setTimeout(() => setCopied(current => current === id ? "" : current), 2000);
    } catch { setManual(id); }
  }
  return (
    <div className={f.coach}>
      <div className={f.coachOptions}>
        <label><span>Show answers up to level</span>
          <select value={level} onChange={event => setLevel(event.target.value as CoachLevel)}>
            {coachLevels.map(item => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>
      </div>
      <p className={f.small}>Drill with Gemini: {LIVE_HOW.replace(/\*\*/gu, "").replace("Copy it", "copy the prompt")}</p>
      <ul className={f.answers}>
        {interviewAnswers.map(answer => <li key={answer.id}>
          <div className={f.promptHead}><b lang="fr">{answer.question}</b><span className={f.small}>{answer.english} From week {answer.week}.</span>
            <button type="button" aria-label={`Copy the drill prompt for ${answer.question}`} onClick={() => void copy(answer.id, answerPrompt(answer, level))}>{copied === answer.id ? "Copied" : "Copy drill prompt"}</button>
          </div>
          <dl className={f.bounds}>
            {answerParts(answer, level).map((part, index) => <div key={part.level}><dt>{index ? `Add at ${part.level}` : part.level}</dt><dd lang="fr">{part.text}</dd></div>)}
          </dl>
          <p className={f.small}>{answer.tip}</p>
          {manual === answer.id && <textarea readOnly rows={6} value={answerPrompt(answer, level)} aria-label="Drill prompt to copy" onFocus={event => event.currentTarget.select()} autoFocus />}
        </li>)}
      </ul>
    </div>
  );
}
