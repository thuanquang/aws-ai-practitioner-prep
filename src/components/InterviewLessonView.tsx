"use client";
import RichText from "./RichText";
import InterviewVisual from "./InterviewVisual";
import s from "./InterviewLessonView.module.css";
import type { InterviewLesson, PracticeProblem } from "@/lib/interview/lesson-types";
import type { VisualId } from "@/lib/interview/opswat";

const checkLabels = { quick: "Quick check", scenario: "Scenario", transfer: "Transfer" } as const;
const levelLabels = { "warm-up": "Warm-up", easy: "Easy", medium: "Medium" } as const;

/** Problem first, then mechanism, example, review skills and checks, per docs/lesson-authoring.md. */
export default function InterviewLessonView({ lesson, visual, practice = [] }: { lesson: InterviewLesson; visual?: VisualId; practice?: PracticeProblem[] }) {
  return (
    <div className={s.lesson}>
      <section className={s.problem} aria-label="The problem">
        <span className={s.kicker}>The problem</span>
        <RichText>{lesson.problem}</RichText>
      </section>

      {lesson.sections.map((section, index) => (
        <section key={section.title} className={s.section}>
          <span className={s.kicker}>Understand · {index + 1}</span>
          <h3>{section.title}</h3>
          <RichText>{section.body}</RichText>
        </section>
      ))}

      {visual && <InterviewVisual id={visual} />}

      <section className={s.example} aria-label="Worked example">
        <span className={s.kicker}>Work through an example</span>
        <h3>{lesson.example.title}</h3>
        <ol>{lesson.example.steps.map((step, index) => <li key={index}><RichText>{step}</RichText></li>)}</ol>
        <div className={s.result}><strong>What happens and why</strong><RichText>{lesson.example.result}</RichText></div>
      </section>

      {practice.length > 0 && <section className={s.practice} aria-label="Practice on your own">
        <h3>Practice on your own, by hand</h3>
        <p className={s.hint}>The lesson time covers the first two problems. Give each one 20 minutes in a plain editor. Open the hint after 10 minutes stuck and the solution after 20. If you needed the solution, type it again from memory the next day. Do the rest whenever a day has time left.</p>
        <ol>
          {practice.map(problem => (
            <li key={problem.title}>
              <div className={s.practiceHead}>
                <a href={problem.url} target="_blank" rel="noreferrer noopener">{problem.title}</a>
                <span className={s.level} data-level={problem.level}>{levelLabels[problem.level]}</span>
              </div>
              <RichText>{problem.prompt}</RichText>
              <details>
                <summary>Hint</summary>
                <RichText>{problem.hint}</RichText>
              </details>
              <details>
                <summary>Full solution</summary>
                <RichText>{problem.solution}</RichText>
                <p className={s.complexity}><b>Cost:</b> <RichText inline>{problem.complexity}</RichText></p>
              </details>
            </li>
          ))}
        </ol>
      </section>}

      {(lesson.agentMistake || lesson.verify) && <div className={s.review}>
        {lesson.agentMistake && <section className={s.spot}>
          <span className={s.kicker}>Spot it in an agent&apos;s diff</span>
          <RichText>{lesson.agentMistake}</RichText>
        </section>}
        {lesson.verify && <section className={s.verify}>
          <span className={s.kicker}>Verify it</span>
          <RichText>{lesson.verify}</RichText>
        </section>}
      </div>}

      <details className={s.misconception}>
        <summary>Check your intuition: “<RichText inline>{lesson.misconception.claim}</RichText>”</summary>
        <RichText>{lesson.misconception.correction}</RichText>
      </details>

      <section className={s.recap} aria-label="Take it with you">
        <h3>Take it with you</h3>
        <ul>{lesson.recap.map(point => <li key={point}><RichText inline>{point}</RichText></li>)}</ul>
      </section>

      <section className={s.checks} aria-label="Check yourself">
        <h3>Check yourself</h3>
        <p className={s.hint}>Answer out loud or in writing before opening each answer. Tick the lesson as done only when all three were right without peeking.</p>
        <ol>
          {lesson.checks.map((check, index) => (
            <li key={index}>
              <span className={s.checkKind}>{checkLabels[check.kind]}</span>
              <RichText>{check.question}</RichText>
              <details>
                <summary>Show the answer</summary>
                <RichText>{check.answer}</RichText>
              </details>
            </li>
          ))}
        </ol>
      </section>

      {lesson.sources.length > 0 && <details className={s.sources}>
        <summary>Sources and further reading · optional</summary>
        <ul>{lesson.sources.map(source => <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer noopener">{source.title}</a></li>)}</ul>
      </details>}
    </div>
  );
}
