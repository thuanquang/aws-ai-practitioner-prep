import type { LessonTutorial } from '@/lib/certification/tutorial';
import s from './LessonTeaching.module.css';
import RichText from './RichText';

/** The same teaching appears in Today, the course library and the exported guide. */
export default function LessonTeaching({ tutorial }: { tutorial: LessonTutorial }) {
  return <div className={s.lesson}>
    <section className={s.scenario} aria-label="The problem to solve">
      <span className={s.label}>The problem to solve</span>
      <RichText>{tutorial.scenario}</RichText>
    </section>
    {tutorial.sections.map((section, index) => <section className={s.section} key={section.id ?? section.title} id={section.id}>
      <span className={s.number}>Understand · {index + 1}</span>
      <h3>{section.title}</h3>
      <RichText>{section.paragraphs.join('\n\n')}</RichText>
    </section>)}
    <section className={s.example} aria-label="Worked example">
      <span className={s.label}>Work through an example</span>
      <h3>{tutorial.example.title}</h3>
      <ol>{tutorial.example.steps.map((step, index) => <li key={index}><RichText>{step}</RichText></li>)}</ol>
      <div className={s.result}><strong>What happens and why</strong><RichText>{tutorial.example.result}</RichText></div>
    </section>
    <details className={s.misconception}>
      <summary>Check your intuition: “<RichText inline>{tutorial.misconception.claim}</RichText>”</summary>
      <RichText>{tutorial.misconception.correction}</RichText>
    </details>
    <section className={s.recap} aria-label="Take it with you">
      <h3>Take it with you</h3>
      <ul>{tutorial.recap.map(point => <li key={point}><RichText inline>{point}</RichText></li>)}</ul>
    </section>
    <details className={s.sources}>
      <summary>Sources and further reading · optional</summary>
      <ul>{tutorial.sources.map(source => <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.title}</a></li>)}</ul>
    </details>
  </div>;
}
