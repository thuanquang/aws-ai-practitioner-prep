"use client";
import { useId, useState } from "react";
import RichText from "./RichText";
import s from "./InterviewVisual.module.css";
import { VISUAL_WIDTH, visuals, type Tone, type VisualArrow } from "@/lib/interview/visuals";
import type { VisualId } from "@/lib/interview/opswat";

const tones: Tone[] = ["ink", "accent", "good", "bad", "faint"];

/** A step-through diagram: one caption per step, drawn from data in lib/interview/visuals. */
export default function InterviewVisual({ id }: { id: VisualId }) {
  const visual = visuals[id];
  const [index, setIndex] = useState(0);
  const markerBase = useId().replace(/:/g, "");
  const step = visual.steps[index];
  const last = visual.steps.length - 1;
  const head = (a: VisualArrow) => `url(#${markerBase}-${a.tone ?? "ink"})`;
  return (
    <figure className={s.visual}>
      <figcaption className={s.title}>
        <span>{visual.title}</span>
        <span className={s.counter}>Step {index + 1} of {visual.steps.length}</span>
      </figcaption>
      <span className={s.swipe}>Swipe sideways to see the whole diagram.</span>
      <div className={s.canvas} role="region" tabIndex={0} aria-label="Diagram, scrolls sideways on small screens">
        <svg viewBox={`0 0 ${VISUAL_WIDTH} ${visual.height}`} role="img" aria-label={`${visual.title}, step ${index + 1}`}>
          <defs>
            {tones.map(t => (
              <marker key={t} id={`${markerBase}-${t}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M0,0 L10,5 L0,10 z" className={s[`head-${t}`]} />
              </marker>
            ))}
          </defs>
          {step.boxes.map((b, i) => (
            <g key={`b${i}`} className={s[`tone-${b.tone ?? "ink"}`]}>
              <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={8} strokeDasharray={b.dashed ? "5 4" : undefined} />
              <text x={b.x + b.w / 2} y={b.top ? b.y + 18 : b.y + b.h / 2 + (b.sub ? -3 : 4)} className={s.label}>{b.label}</text>
              {b.sub && !b.top && <text x={b.x + b.w / 2} y={b.y + b.h / 2 + 13} className={s.sub}>{b.sub}</text>}
            </g>
          ))}
          {step.arrows?.map((a, i) => (
            <g key={`a${i}`} className={s[`line-${a.tone ?? "ink"}`]}>
              <line x1={a.x1} y1={a.y1} x2={a.x2} y2={a.y2} strokeDasharray={a.dashed ? "5 4" : undefined} markerEnd={head(a)} />
              {a.label && <text x={(a.x1 + a.x2) / 2} y={(a.y1 + a.y2) / 2 - 6} className={s.arrowLabel}>{a.label}</text>}
            </g>
          ))}
          {step.texts?.map((t, i) => (
            <text key={`t${i}`} x={t.x} y={t.y} className={`${s.heading} ${s[`text-${t.tone ?? "ink"}`]}`}>{t.text}</text>
          ))}
        </svg>
      </div>
      <div className={s.caption} aria-live="polite"><RichText inline>{step.caption}</RichText></div>
      <div className={s.controls}>
        <button type="button" onClick={() => setIndex(i => Math.max(0, i - 1))} disabled={index === 0}>Back</button>
        <div className={s.dots} aria-hidden="true">
          {visual.steps.map((_, i) => <span key={i} data-on={i === index || undefined} />)}
        </div>
        {index < last
          ? <button type="button" className={s.primary} onClick={() => setIndex(i => Math.min(last, i + 1))}>Next step</button>
          : <button type="button" onClick={() => setIndex(0)}>Start over</button>}
      </div>
    </figure>
  );
}
