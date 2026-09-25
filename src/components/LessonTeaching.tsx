import type { LessonTutorial } from '@/lib/certification/tutorial';
import s from './LessonTeaching.module.css';

/** The same teaching appears in Today, the course library and the exported guide. */
export default function LessonTeaching({ tutorial }: { tutorial: LessonTutorial }) {
  return <div className={s.lesson}>
    <section className={s.scenario} aria-label="The problem to solve">
      <span className={s.label}>The problem to solve</span>
      <p>{tutorial.scenario}</p>
    </section>
    {tutorial.sections.map((section, index) => <section className={s.section} key={section.title}>
      <span className={s.number}>Understand · {index + 1}</span>
      <h3>{section.title}</h3>
      {section.paragraphs.map((paragraph, i) => <p key={i}>{paragraph}</p>)}
    </section>)}
    <section className={s.example} aria-label="Worked example">
      <span className={s.label}>Work through an example</span>
      <h3>{tutorial.example.title}</h3>
      <ol>{tutorial.example.steps.map((step, index) => <li key={index}>{step}</li>)}</ol>
      <p className={s.result}><strong>What happens and why:</strong> {tutorial.example.result}</p>
    </section>
    <details className={s.misconception}>
      <summary>Check your intuition: “{tutorial.misconception.claim}”</summary>
      <p>{tutorial.misconception.correction}</p>
    </details>
    <section className={s.recap} aria-label="Take it with you">
      <h3>Take it with you</h3>
      <ul>{tutorial.recap.map(point => <li key={point}>{point}</li>)}</ul>
    </section>
    <details className={s.sources}>
      <summary>Sources and further reading · optional</summary>
      <ul>{tutorial.sources.map(source => <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.title}</a></li>)}</ul>
    </details>
  </div>;
}
