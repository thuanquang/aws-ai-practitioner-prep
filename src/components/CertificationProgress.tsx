"use client";
import { useCertification } from "./CertificationContext";
import { type Progress } from "@/lib/certification/state";
import s from "./CertificationStudio.module.css";
import ReadinessEvidence from './ReadinessEvidence';

export default function CertificationProgress({
  progress,
  source,
  onDomain,
}: {
  progress: Progress;
  source: string;
  onDomain: (id: number) => void;
}) {
  const track = useCertification();
  const { domains, state: { progressFor } } = track;
  const total = progressFor(progress, source);
  return (
    <>
      <div className={s.progressMetrics}>
        <div>
          <span>Coverage</span>
          <strong>
            {total.attempted}
            <small>/{total.total}</small>
          </strong>
          <progress
            aria-label="Question coverage"
            value={total.attempted}
            max={total.total}
          />
        </div>
        <div>
          <span>Repeated success</span>
          <strong>
            {total.mastered}
            <small>/{total.total}</small>
          </strong>
          <progress
            aria-label="Repeated question success"
            value={total.mastered}
            max={total.total}
          />
        </div>
        <div>
          <span>Accuracy</span>
          <strong>
            {total.accuracy === null ? "Not yet" : `${total.accuracy}%`}
          </strong>
          <small>
            {total.attempts} {total.attempts === 1 ? "attempt" : "attempts"}
          </small>
        </div>
      </div>
      <details className={s.metricHelp}>
        <summary>How progress is measured</summary>
        <p>
          Coverage counts questions you answered and reviewed. Repeated success means
          two correct attempts in separate sessions, with no later miss.
          Accuracy counts all reviewed attempts, including repeats. These are
          learning measures, not an exam-pass prediction.
        </p>
      </details>
      <h2>By domain</h2>
      {domains.map((d) => {
        const v = progressFor(progress, source, d.id);
        return (
          <button
            className={s.domainRow}
            key={d.id}
            onClick={() => onDomain(d.id)}
          >
            <span>
              {d.name}
              <small>
                {v.attempted}/{v.total} covered · {v.mastered} with repeated success
              </small>
            </span>
            <strong>
              {v.accuracy === null ? "Not tried" : `${v.accuracy}%`}
            </strong>
          </button>
        );
      })}
      <ReadinessEvidence track={track} progress={progress} />
    </>
  );
}
