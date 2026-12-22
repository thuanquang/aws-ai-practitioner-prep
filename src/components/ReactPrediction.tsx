"use client";
import { useState } from "react";
import CourseText from "./CourseText";
import f from "./FrenchCourse.module.css";
import r from "./ReactCourse.module.css";
import { CodeBlock } from "./ReactParts";
import type { Prediction } from "@/lib/react/types";

/** Read the code, commit to an answer, then compare line by line. */
export default function ReactPrediction({ prediction }: { prediction: Prediction }) {
  const [guess, setGuess] = useState("");
  const [shown, setShown] = useState(false);
  const lines = guess.split("\n").map(line => line.trim()).filter(Boolean);
  const right = prediction.output.filter((line, index) => lines[index] === line).length;
  return (
    <div className={r.body}>
      <CodeBlock code={prediction.code} numbered />
      <CourseText>{prediction.ask}</CourseText>
      <label className={r.notes}><span className={f.small}>Your prediction, one answer per line</span>
        <textarea rows={Math.min(prediction.output.length + 1, 9)} value={guess} readOnly={shown} onChange={event => setGuess(event.target.value)} /></label>
      {!shown ? <div className={f.unitActions}><button type="button" disabled={!lines.length} onClick={() => setShown(true)}>Show what really happens</button></div> : <>
        <ol className={r.answers} aria-label="What really happens" aria-live="polite">
          {prediction.output.map((line, index) => <li key={index} data-right={lines[index] === line || undefined}>
            <code>{line}</code>
            {lines[index] !== line && <span className={f.small}>You wrote: {lines[index] ? <code>{lines[index]}</code> : "nothing"}</span>}
            <CourseText>{prediction.why[index]}</CourseText>
          </li>)}
        </ol>
        <p className={f.small}>{right} of {prediction.output.length} match exactly. If only spaces or quotes differ, count it as right. For a wrong one, say aloud which rule you missed.{" "}
          <button type="button" className={f.link} onClick={() => { setShown(false); setGuess(""); }}>Try again</button></p>
      </>}
    </div>
  );
}
