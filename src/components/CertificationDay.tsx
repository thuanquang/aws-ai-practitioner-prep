"use client";

import { useMemo, useState } from 'react';
import { ArrowRight, ArrowSquareOut, Check, Clock, Sparkle } from '@phosphor-icons/react';
import { isCorrect, type ExamQuestion } from '@/lib/certification/questions';
import { buildDailyCurriculum, type DailySession } from '@/lib/certification/daily';
import { completeDailySession, nextDailySession, recallQuestion, recordDecision, recordQuizAnswer, recordWarmupAnswer, saveDailyStep } from '@/lib/certification/daily-progress';
import type { Progress } from '@/lib/certification/state';
import type { CertificationTrack } from '@/lib/certification/types';
import CertificationCoach from './CertificationCoach';
import s from './CertificationDay.module.css';

type Props = {
  track: CertificationTrack;
  progress: Progress;
  clientId: string;
  update: (change: (current: Progress) => Progress) => void;
  onMock: () => void;
  onPractice: (day: DailySession) => void;
};

function CheckCard({ question, label, saved, passed, onAnswer, onRetry, coach }: {
  question: ExamQuestion; label: string; saved?: boolean; passed?: boolean;
  onAnswer: (answer: number[]) => void; onRetry?: () => void; coach?: React.ReactNode;
}) {
  const [selected, setSelected] = useState<number[]>([]);
  const [result, setResult] = useState<boolean | null>(null);
  const settled = Boolean(saved || passed);
  function toggle(index: number) {
    if (settled) return;
    setResult(null);
    setSelected(current => question.kind === 'multiple'
      ? current.includes(index) ? current.filter(item => item !== index) : [...current, index]
      : [index]);
  }
  function submit() {
    if (!selected.length) return;
    setResult(isCorrect(question, selected));
    onAnswer(selected);
  }
  return <div className={s.checkCard}>
    <span className={s.eyebrow}>{label}</span>
    <h3>{question.prompt}</h3>
    {question.kind === 'multiple' && <p className={s.helper}>Choose {question.correct.length} answers.</p>}
    <div className={s.options}>
      {question.options.map((option, index) => <button key={index} type="button"
        aria-pressed={selected.includes(index)} disabled={settled}
        onClick={() => toggle(index)}>{option}</button>)}
    </div>
    {label !== 'Warm-up' && label !== 'Earlier idea' && !settled && <details className={s.hint}><summary>Need a hint?</summary><p>Find the hard requirement in the scenario. Eliminate each option that breaks it, then compare the remaining trade-offs.</p></details>}
    {settled ? <p className={s.feedback} data-right={passed || undefined}>
      {passed ? 'Concept demonstrated.' : 'Your starting answer is saved. Revisit this after the lesson.'}
    </p> : <button className={s.smallPrimary} type="button" disabled={!selected.length} onClick={submit}>
      {label === 'Warm-up' ? 'Save starting answer' : 'Check answer'}
    </button>}
    {result !== null && label !== 'Warm-up' && <div className={s.feedback} data-right={result || undefined} role="status">
      <strong>{result ? 'Correct.' : 'Not yet. Try another route.'}</strong> {question.explanation}
      {label === 'Design exercise' && question.rationales && selected.map(index =>
        <p key={index}><strong>Your choice:</strong> {question.rationales![index]}</p>)}
      {!result && <button type="button" className={s.textButton} onClick={() => { setSelected([]); setResult(null); onRetry?.(); }}>{onRetry ? 'Try a different question' : 'Try again'}</button>}
    </div>}
    {coach}
  </div>;
}

function LessonDecision({ lesson, passed, onAnswer }: {
  lesson: CertificationTrack['courseLessons'][number]; passed: boolean; onAnswer: (correct: boolean) => void;
}) {
  const [selected, setSelected] = useState<number | null>(null);
  const correct = selected === lesson.check.answer;
  return <div className={s.decision}>
    <span className={s.eyebrow}>Make the decision</span>
    <h3>{lesson.check.q}</h3>
    <div className={s.options}>
      {lesson.check.options.map((option, index) => <button key={index} type="button"
        aria-pressed={selected === index} disabled={passed} onClick={() => { setSelected(index); onAnswer(index === lesson.check.answer); }}>
        {option}
      </button>)}
    </div>
    {(selected !== null || passed) && <p className={s.feedback} data-right={correct || passed || undefined} role="status">
      <strong>{correct || passed ? 'That works.' : 'Think again.'}</strong> {lesson.check.why}
    </p>}
  </div>;
}

export default function CertificationDay({ track, progress, clientId, update, onMock, onPractice }: Props) {
  const days = useMemo(() => buildDailyCurriculum(track), [track]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [alternateShown, setAlternateShown] = useState<Record<string, boolean>>({});
  const recommended = nextDailySession(days, progress);
  const day = days.find(item => item.id === selectedId) ?? recommended;
  const record = progress.daily[day.id];
  const step = record?.step ?? 0;
  const lessonCount = day.lessonIds.length;
  const exerciseStep = lessonCount + 2;
  const quizStep = exerciseStep + 1;
  const summaryStep = quizStep + 1;
  const completed = Boolean(record?.completedAt);
  const recallId = day.kind === 'learn' ? recallQuestion(days, day, progress, track.questionById) : null;
  const warmupIds = [...new Set([...day.questions.slice(1, 3), ...(recallId ? [recallId] : [])])];
  const warmupDone = warmupIds.every(id => Boolean(record?.warmupAnswers[id]));
  const decisionsDone = day.lessonIds.every(id => record?.decisions[id]);
  const quizDone = day.questions.every(id => record?.quizPassed.includes(id));
  const totalChecks = warmupIds.length + lessonCount + day.questions.length;
  const passedChecks = warmupIds.filter(id => record?.warmupAnswers[id]).length
    + day.lessonIds.filter(id => record?.decisions[id]).length
    + day.questions.filter(id => record?.quizPassed.includes(id)).length;
  const completion = totalChecks ? Math.round((passedChecks / totalChecks) * 100) : completed ? 100 : 0;
  const lesson = step >= 2 && step < exerciseStep ? track.courseLessonById[day.lessonIds[step - 2]] : null;
  const lessonExample = lesson ? track.lessons.find(item => item.id === day.topicIds[Math.min(step - 2, day.topicIds.length - 1)])?.example ?? day.example : '';
  const finishedDays = days.filter(item => item.kind === 'learn' && progress.daily[item.id]?.completedAt);
  const learnedTitles = finishedDays.flatMap(item => item.lessonIds.map(id => track.courseLessonById[id].title));
  const dailyWeakTitles = finishedDays.filter(item => item.questions.some(id => {
    const previous = progress.daily[item.id];
    return (previous?.quizAttempts[id] ?? 0) > 1 ||
      (previous?.warmupAnswers[id] && !isCorrect(track.questionById[id], previous.warmupAnswers[id]));
  })).map(item => item.title);
  const practiceWeakTitles = Object.entries(progress.records).filter(([id, item]) => item.attempts > 0 && !item.lastCorrect && track.questionById[id])
    .map(([id]) => track.lessons.find(item => item.id === track.questionById[id].lesson)?.title ?? track.questionById[id].lesson);
  const weakTitles = [...new Set([...dailyWeakTitles, ...practiceWeakTitles])];

  function move(to: number) {
    setSelectedId(day.id);
    update(current => saveDailyStep(current, day.id, to));
  }
  function select(next: DailySession) { setSelectedId(next.id); }
  function decision(lessonId: string, correct: boolean) {
    update(current => recordDecision(current, day.id, lessonId, correct));
  }
  function questionFor(id: string, index: number): ExamQuestion {
    const attempt = record?.quizAttempts[id] ?? 0;
    if (record?.quizPassed.includes(id) && alternateShown[id] === undefined) return track.questionById[id];
    if (!(alternateShown[id] ?? Boolean(attempt))) return track.questionById[id];
    const lessonId = day.lessonIds[Math.min(index, day.lessonIds.length - 1)];
    const check = track.courseLessonById[lessonId]?.check;
    if (!check) return track.questionById[id];
    return {
      id: `daily-retry-${id}`, domain: track.questionById[id].domain, lesson: track.questionById[id].lesson,
      prompt: check.q, options: check.options, correct: [check.answer], explanation: check.why,
      kind: 'single', source: 'guided-day',
    };
  }
  function quiz(questionId: string, question: ExamQuestion, answer: number[]) {
    setAlternateShown(current => ({ ...current, [questionId]: current[questionId] ?? false }));
    update(current => {
      const answered = recordQuizAnswer(current, day.id, questionId, isCorrect(question, answer));
      const finished = completeDailySession(answered, day);
      return finished.daily[day.id]?.completedAt ? saveDailyStep(finished, day.id, summaryStep) : finished;
    });
  }
  function coachFor(id: string) {
    return <details className={s.coach}><summary>Ask AI coach · optional</summary>
      <CertificationCoach key={id} clientId={clientId} questionId={id} answer={[]}
        history={progress.chats[id] ?? []} revealed={Boolean(record?.quizPassed.includes(id))}
        onReply={messages => update(current => ({ ...current, chats: {
          ...current.chats, [id]: [...(current.chats[id] ?? []), ...messages].slice(-16),
        } }))} />
    </details>;
  }

  return <section className={s.shell}>
    <aside className={s.rail} aria-label="Learning days">
      <div className={s.railIntro}><span className={s.eyebrow}>Your course</span><h2>Get better every day</h2>
        <p>Move at your own pace. Open any day, then come back where you left off.</p></div>
      <div className={s.dayList}>{days.map((item, index) => <button key={item.id} type="button"
        aria-current={item.id === day.id ? 'step' : undefined} onClick={() => select(item)}>
        <span className={s.dayIndex}>{progress.daily[item.id]?.completedAt ? <Check size={15} /> : index + 1}</span>
        <span>{item.title}<small>{item.kind === 'learn' ? `${item.minutes} min${item.legacyDay && progress.days.includes(item.legacyDay) && !progress.daily[item.id]?.completedAt ? ' · previous plan done' : ''}` : item.kind === 'mock' ? 'Full timed check' : item.kind === 'ongoing' ? 'Ongoing' : 'Review'}</small></span>
      </button>)}</div>
    </aside>
    <article className={s.main}>
      <div className={s.topline}><span className={s.eyebrow}>Today’s learning</span><span><Clock size={16} /> {day.minutes} min {day.kind === 'mock' ? '· longer session' : '· suggested'}</span></div>
      <h1>{day.title}</h1>
      <p className={s.objective}>{day.objective}</p>
      {day.legacyDay && progress.days.includes(day.legacyDay) && !completed && <p className={s.legacy}>You marked a related day complete in the previous plan. New activities are shown separately.</p>}
      {day.kind === 'learn' ? <>
        <div className={s.progressText}><span>Day progress</span><strong>{completion}%</strong></div>
        <progress aria-label="Day progress" value={completion} max={100} />
        <nav className={s.steps} aria-label="Steps in this day">
          {['Overview', 'Warm-up', ...day.lessonIds.map(id => track.courseLessonById[id].title), 'Design exercise', 'End check', 'Summary'].map((title, index) =>
            <button key={`${index}-${title}`} type="button" aria-current={step === index ? 'step' : undefined}
              disabled={index > step && !completed} onClick={() => move(index)}>{index + 1}. {title}</button>)}
        </nav>
        {step === 0 && <div className={s.panel}>
          <span className={s.eyebrow}>Your route today</span><h2>Start with what you know</h2>
          <p>Answer {warmupIds.length} ungraded questions, learn the ideas in short steps, make a decision after each idea, then pass the end check. Everything required is here.</p>
          <div className={s.insights}>
            <div><span className={s.eyebrow}>Can now explain</span><strong>{learnedTitles.length} concepts</strong><p>{learnedTitles.slice(-2).join(' · ') || 'Your first concepts will appear here after this day.'}</p></div>
            <div><span className={s.eyebrow}>Worth revisiting</span><strong>{weakTitles.length} areas</strong><p>{weakTitles.slice(0, 2).join(' · ') || 'No weak areas recorded yet.'}</p></div>
            <div><span className={s.eyebrow}>Next focus</span><strong>{day.title}</strong><p>{day.lessonIds.map(id => track.courseLessonById[id].title).join(' · ')}</p></div>
          </div>
          <div className={s.route}><span>{warmupIds.length} quick questions</span><ArrowRight size={16} /><span>{lessonCount} short lessons</span><ArrowRight size={16} /><span>Design exercise</span><ArrowRight size={16} /><span>End check</span></div>
          <button className={s.primary} type="button" onClick={() => move(1)}>Start today <ArrowRight size={17} /></button>
        </div>}
        {step === 1 && <div className={s.panel}>
          <span className={s.eyebrow}>Step 1</span><h2>Warm-up</h2>
          <p>Answer from memory. These do not count toward completion; you will see these ideas again after learning.</p>
          {warmupIds.map(id => <CheckCard key={id} question={track.questionById[id]} label={id === recallId ? 'Earlier idea' : 'Warm-up'}
            saved={Boolean(record?.warmupAnswers[id])} onAnswer={answer => update(current => recordWarmupAnswer(current, day.id, id, answer))} />)}
          <button className={s.primary} type="button" disabled={!warmupDone} onClick={() => move(2)}>Continue to lesson <ArrowRight size={17} /></button>
        </div>}
        {lesson && <div className={s.panel}>
          <span className={s.eyebrow}>Idea {step - 1} of {lessonCount}</span><h2>{lesson.title}</h2>
          <p className={s.gist}>{lesson.gist}</p>
          {lesson.points?.length ? <ul className={s.points}>{lesson.points.map(point => <li key={point}>{point}</li>)}</ul> : null}
          {lesson.flow?.length ? <ol className={s.points}>{lesson.flow.map(point => <li key={point}>{point}</li>)}</ol> : null}
          {lesson.table?.length ? <dl className={s.table}>{lesson.table.map(([name, meaning]) => <div key={name}><dt>{name}</dt><dd>{meaning}</dd></div>)}</dl> : null}
          <div className={s.example}><span className={s.eyebrow}>Worked example</span><p>{lessonExample}</p></div>
          <p className={s.decisionRule}><strong>Decision rule:</strong> {lesson.exam}</p>
          {lesson.update && <div className={s.update}><strong>Current-service note</strong><p>{lesson.update}</p></div>}
          <LessonDecision key={lesson.id} lesson={lesson} passed={Boolean(record?.decisions[lesson.id])}
            onAnswer={correct => decision(lesson.id, correct)} />
          <button className={s.primary} type="button" disabled={!record?.decisions[lesson.id]} onClick={() => move(step + 1)}>
            {step + 1 === exerciseStep ? 'Continue to design exercise' : 'Next idea'} <ArrowRight size={17} />
          </button>
        </div>}
        {step === exerciseStep && <div className={s.panel}>
          <span className={s.eyebrow}>Put the pieces together</span><h2>Design exercise</h2>
          <p>Choose a design from the requirements. Check the reasoning, revise if needed, then carry the rule into the end check.</p>
          <CheckCard key={questionFor(day.questions[0], 0).id} question={questionFor(day.questions[0], 0)} label="Design exercise"
            passed={Boolean(record?.quizPassed.includes(day.questions[0]))}
            onAnswer={answer => quiz(day.questions[0], questionFor(day.questions[0], 0), answer)}
            onRetry={questionFor(day.questions[0], 0).id.startsWith('daily-retry-') ? undefined : () => setAlternateShown(current => ({ ...current, [day.questions[0]]: true }))}
            coach={coachFor(day.questions[0])} />
          <button className={s.primary} type="button" disabled={!record?.quizPassed.includes(day.questions[0])}
            onClick={() => move(quizStep)}>Continue to end check <ArrowRight size={17} /></button>
        </div>}
        {step === quizStep && <div className={s.panel}>
          <span className={s.eyebrow}>Apply what you learned</span><h2>End check</h2>
          <p>Explain your choice before checking it. Each question must be right; you can retry with feedback.</p>
          {day.questions.slice(1).map((id, index) => <CheckCard key={questionFor(id, index + 1).id} question={questionFor(id, index + 1)} label={`Concept ${index + 1}`}
            passed={Boolean(record?.quizPassed.includes(id))} onAnswer={answer => quiz(id, questionFor(id, index + 1), answer)}
            onRetry={questionFor(id, index + 1).id.startsWith('daily-retry-') ? undefined : () => setAlternateShown(current => ({ ...current, [id]: true }))} coach={coachFor(id)} />)}
          {!decisionsDone && <p className={s.helper}>Return to the lesson decisions to complete this day.</p>}
          {quizDone && decisionsDone && <button className={s.primary} type="button" onClick={() => move(summaryStep)}>See summary <ArrowRight size={17} /></button>}
        </div>}
        {step >= summaryStep && <div className={s.panel}>
          <span className={s.eyebrow}>Day complete</span><h2>What you can now explain</h2>
          <ul className={s.points}>{day.lessonIds.map(id => <li key={id}>{track.courseLessonById[id].title}</li>)}</ul>
          <p>Keep this knowledge active. Later days will bring back older and weaker ideas.</p>
          <button className={s.primary} type="button" onClick={() => select(nextDailySession(days, progress))}>Continue learning <ArrowRight size={17} /></button>
        </div>}
      </> : <div className={s.panel}>
        <span className={s.eyebrow}>{day.kind === 'mock' ? 'Longer skill check' : day.kind === 'review' ? 'Learn from mistakes' : 'Your continuing practice'}</span>
        <h2>{day.kind === 'mock' ? 'Apply it under the clock' : day.kind === 'review' ? 'Repair the gaps' : 'Keep the loop going'}</h2>
        <p>{day.kind === 'mock' ? `Take ${track.minutes === 130 ? 130 : 90} minutes for a full mixed-domain check. Review the answers in a separate session.` : day.kind === 'review' ? 'Open your recent results, explain the closest wrong option, and practice the weakest topics.' : 'Practice older and weak topics, then try a new scenario. This session remains available after the course.'}</p>
        {day.kind === 'review' && progress.history.find(run => run.mode === 'mock') && <div className={s.reviewList}>
          <h3>Questions to revisit</h3>
          {progress.history.find(run => run.mode === 'mock')!.ids
            .filter(id => !isCorrect(track.questionById[id], progress.history.find(run => run.mode === 'mock')!.answers[id]))
            .slice(0, 12).map(id => <details key={id}>
              <summary>{track.questionById[id].prompt}</summary>
              <p>{track.questionById[id].explanation}</p>
            </details>)}
        </div>}
        <button className={s.primary} type="button" onClick={day.kind === 'mock' ? onMock : () => onPractice(day)}>{day.kind === 'mock' ? 'Start full skill check' : 'Start targeted practice'} <ArrowRight size={17} /></button>
      </div>}
      {day.resources.length > 0 && <details className={s.resources}><summary>Explore further · optional references</summary>
        <div>{day.resources.map(key => <a key={key} href={track.sources[key].url} target="_blank" rel="noreferrer">
          {track.sources[key].title} <ArrowSquareOut size={14} />
        </a>)}</div>
      </details>}
      {day.kind === 'learn' && <p className={s.footnote}><Sparkle size={15} /> No calendar deadline. This day is complete when you can make the decisions, not when a timer runs out.</p>}
    </article>
  </section>;
}
