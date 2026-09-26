"use client";
import RichText from './RichText';

import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, ArrowSquareOut, Check, Clock, Sparkle } from '@phosphor-icons/react';
import { isCorrect, type ExamQuestion } from '@/lib/certification/questions';
import { buildDailyCurriculum, dayDecisionKey, type DailySession } from '@/lib/certification/daily';
import { completeDailySession, nextDailySession, recallQuestion, recordDecision, recordQuizAnswer, recordWarmupAnswer, saveDailyStep } from '@/lib/certification/daily-progress';
import type { Progress } from '@/lib/certification/state';
import type { CertificationTrack } from '@/lib/certification/types';
import CertificationCoach from './CertificationCoach';
import LessonTeaching from './LessonTeaching';
import { learningOptionOrder } from '@/lib/certification/learning-options';
import s from './CertificationDay.module.css';
import QuestionTeaching from './QuestionTeaching';
import { mockReviewComplete, recordQuestionEvidence, recordRecallResult } from '@/lib/certification/assessment';
import { assessmentForReview, prepareAssessmentReview } from '@/lib/certification/assessment-review';
import ReadinessEvidence from './ReadinessEvidence';

type Props = {
  track: CertificationTrack;
  progress: Progress;
  clientId: string;
  update: (change: (current: Progress) => Progress) => void;
  onMock: (day: DailySession) => void;
  onPractice: (day: DailySession) => void;
  initialDayId?: string | null;
};

function CheckCard({ question, label, saved, passed, onAnswer, onRetry, coach }: {
  question: ExamQuestion; label: string; saved?: boolean; passed?: boolean;
  onAnswer: (answer: number[], aided: boolean) => void; onRetry?: () => void; coach?: (answer: number[], revealed: boolean) => React.ReactNode;
}) {
  const [selected, setSelected] = useState<number[]>([]);
  const [result, setResult] = useState<boolean | null>(null);
  const [aided, setAided] = useState(false);
  const settled = Boolean(saved || passed);
  function toggle(index: number) {
    if (settled) return;
    if (result !== null) setAided(true);
    setResult(null);
    setSelected(current => question.kind === 'multiple'
      ? current.includes(index) ? current.filter(item => item !== index) : [...current, index]
      : [index]);
  }
  function submit() {
    if (!selected.length) return;
    setResult(isCorrect(question, selected));
    onAnswer(selected, aided || result !== null);
  }
  return <div className={s.checkCard}>
    <span className={s.eyebrow}>{label}</span>
    <h3><RichText inline>{question.prompt}</RichText></h3>
    {question.kind === 'multiple' && <p className={s.helper}>Choose {question.correct.length} answers.</p>}
    <div className={s.options}>
      {learningOptionOrder(question.id, question.options.length).map(index => <button key={index} type="button"
        aria-pressed={selected.includes(index)} disabled={settled}
        onClick={() => toggle(index)}><RichText inline>{question.options[index]}</RichText></button>)}
    </div>
    {label !== 'Warm-up' && label !== 'Earlier idea' && !settled && <details className={s.hint} onToggle={event => { if (event.currentTarget.open) setAided(true); }}><summary>Need a hint?</summary><RichText>{question.hint ?? 'Start with the requirement the design must satisfy. Trace what happens to the request or data under each choice.'}</RichText></details>}
    {settled ? <p className={s.feedback} data-right={passed || undefined}>
      {passed ? 'Concept demonstrated.' : 'Your starting answer is saved. Revisit this after the lesson.'}
    </p> : <button className={s.smallPrimary} type="button" disabled={!selected.length} onClick={submit}>
      {label === 'Warm-up' ? 'Save starting answer' : 'Check answer'}
    </button>}
    {!settled && label === 'Warm-up' && <button type="button" className={s.textButton} onClick={() => onAnswer([], false)}>I don’t know yet</button>}
    {(result !== null || passed) && label !== 'Warm-up' && <div className={s.feedback} data-right={result || passed || undefined} role="status">
      <strong>{result || passed ? 'Correct.' : 'Not yet. Try another route.'}</strong><RichText>{question.explanation}</RichText>
      {label === 'Design exercise' && question.rationales && selected.map(index =>
        <div key={index}><strong>Your choice:</strong><RichText>{question.rationales![index]}</RichText></div>)}
      {!result && !passed && <button type="button" className={s.textButton} onClick={() => { setAided(true); setSelected([]); setResult(null); onRetry?.(); }}>{onRetry ? 'Try a different question' : 'Try again'}</button>}
    </div>}
    {coach && <div onClickCapture={() => setAided(true)}>{coach(selected, result !== null || Boolean(passed))}</div>}
  </div>;
}

function LessonDecision({ lesson, passed, onAnswer }: {
  lesson: CertificationTrack['courseLessons'][number]; passed: boolean; onAnswer: (correct: boolean) => void;
}) {
  const [selected, setSelected] = useState<number | null>(null);
  const correct = selected === lesson.check.answer;
  return <div className={s.decision}>
    <span className={s.eyebrow}>Make the decision</span>
    <h3><RichText inline>{lesson.check.q}</RichText></h3>
    {lesson.check.hint && !passed && <details className={s.hint}><summary>Help me reason it through</summary><RichText>{lesson.check.hint}</RichText></details>}
    <div className={s.options}>
      {learningOptionOrder(`lesson-${lesson.id}`, lesson.check.options.length).map(index => <button key={index} type="button"
        aria-pressed={selected === index} disabled={passed} onClick={() => { setSelected(index); onAnswer(index === lesson.check.answer); }}>
        <RichText inline>{lesson.check.options[index]}</RichText>
      </button>)}
    </div>
    {(selected !== null || passed) && <div className={s.feedback} data-right={correct || passed || undefined} role="status">
      <strong>{correct || passed ? 'That works.' : 'Think again.'}</strong><RichText>{lesson.check.why}</RichText>
    </div>}
  </div>;
}

export default function CertificationDay({ track, progress, clientId, update, onMock, onPractice, initialDayId }: Props) {
  const days = useMemo(() => buildDailyCurriculum(track), [track]);
  const [selectedId, setSelectedId] = useState<string | null>(initialDayId ?? null);
  const [alternateShown, setAlternateShown] = useState<Record<string, boolean>>({});
  const articleRef = useRef<HTMLElement>(null);
  const recommended = nextDailySession(days, progress);
  const day = days.find(item => item.id === selectedId) ?? recommended;
  const reviewRun = assessmentForReview(day, progress);
  const reviewProgress = reviewRun ? prepareAssessmentReview(progress, reviewRun, track) : progress;
  const reviewQueue = reviewRun ? reviewProgress.mockReviews?.[reviewRun.id] : undefined;
  const historicalDays = Object.entries(progress.daily).filter(([id, old]) => old.completedAt && !days.some(item => item.id === id));
  const record = progress.daily[day.id];
  const storedStep = record?.step ?? 0;
  const lessonCount = day.lessonIds.length;
  const exerciseStep = lessonCount + 2;
  const quizStep = exerciseStep + 1;
  const bankStep = quizStep + 1;
  const summaryStep = bankStep + 1;
  const completed = Boolean(record?.completedAt);
  const previousRecall = Object.keys(record?.warmupAnswers ?? {}).find(id=>!(day.warmupQuestions ?? day.questions.slice(1,3)).includes(id));
  const recallId = day.kind !== 'learn' ? null : record?.warmupRecallId !== undefined ? record.warmupRecallId
    : previousRecall ?? recallQuestion(days, day, progress, track.questionById);
  const warmupIds = [...new Set([...(day.warmupQuestions ?? day.questions.slice(1, 3)), ...(recallId ? [recallId] : [])])];
  const warmupDone = warmupIds.every(id => Boolean(record?.warmupAnswers[id]));
  const decisionsDone = day.lessonIds.every(id => record?.decisions[dayDecisionKey(day, id)]);
  const quizDone = day.questions.every(id => record?.quizPassed.includes(id));
  const bankIds = day.bankQuestions ?? [];
  const bankPassed = bankIds.filter(id => record?.bankPassed?.includes(id)).length;
  const bankDone = bankPassed === bankIds.length;
  const lastBankRun = progress.history.find(run => run.id === record?.bankLastRunId);
  // A shorter revised day can reuse a legacy end-check index for its summary.
  // Preserve the record but offer the current route until its checks are done.
  const step = !completed && storedStep >= bankStep && (!decisionsDone || !quizDone) ? 0
    : !completed && storedStep >= summaryStep && !bankDone ? bankStep : storedStep;
  const totalChecks = warmupIds.length + lessonCount + day.questions.length + bankIds.length;
  const passedChecks = warmupIds.filter(id => record?.warmupAnswers[id]).length
    + day.lessonIds.filter(id => record?.decisions[dayDecisionKey(day, id)]).length
    + day.questions.filter(id => record?.quizPassed.includes(id)).length + bankPassed;
  const completion = totalChecks ? Math.round((passedChecks / totalChecks) * 100) : completed ? 100 : 0;
  const lesson = step >= 2 && step < exerciseStep ? track.courseLessonById[day.lessonIds[step - 2]] : null;
  const hasPreviousWork = completed || day.lessonIds.some(id => record?.decisions[id] !== undefined);
  const revisedChecksRemain = hasPreviousWork && (!quizDone || !decisionsDone);
  const finishedDays = days.filter(item => item.kind === 'learn' && progress.daily[item.id]?.completedAt);
  const learnedTitles = finishedDays.flatMap(item => item.lessonIds.map(id => track.courseLessonById[id].title));
  const dailyWeakTitles = finishedDays.filter(item => [...item.questions, ...(item.warmupQuestions ?? [])].some(id => {
    const latest = progress.recall?.[track.questionById[id]?.conceptId ?? id] ?? Object.values(progress.recall ?? {}).find(item => item.questionId === id);
    if (latest) return !latest.lastCorrect || latest.lastAided;
    const previous = progress.daily[item.id];
    return (previous?.quizAttempts[id] ?? 0) > 1 ||
      (previous?.warmupAnswers[id] && !isCorrect(track.questionById[id], previous.warmupAnswers[id]));
  })).map(item => item.title);
  const practiceWeakTitles = Object.entries(progress.records).filter(([id, item]) => item.attempts > 0 && !item.lastCorrect && track.questionById[id])
    .map(([id]) => track.lessons.find(item => item.id === track.questionById[id].lesson)?.title ?? track.questionById[id].lesson);
  const weakTitles = [...new Set([...dailyWeakTitles, ...practiceWeakTitles])];
  useEffect(() => { articleRef.current?.scrollTo({ top: 0 }); }, [day.id, step]);

  function move(to: number) {
    setSelectedId(day.id);
    update(current => {
      const base=saveDailyStep(current, day.id, to);
      return to===1 && base.daily[day.id].warmupRecallId===undefined
        ? {...base,daily:{...base.daily,[day.id]:{...base.daily[day.id],warmupRecallId:recallId}}} : base;
    });
  }
  function select(next: DailySession) { setSelectedId(next.id); }
  function finishIfReady(current: Progress) {
    return completeDailySession(current, day);
  }
  function decision(lessonId: string, correct: boolean) {
    setSelectedId(day.id);
    update(current => finishIfReady(recordDecision(current, day.id, dayDecisionKey(day, lessonId), correct)));
  }
  function questionFor(id: string): ExamQuestion {
    const attempt = record?.quizAttempts[id] ?? 0;
    if (record?.quizPassed.includes(id) && alternateShown[id] === undefined) return track.questionById[id];
    if (!(alternateShown[id] ?? Boolean(attempt))) return track.questionById[id];
    const original = track.questionById[id];
    const alternate = original.retryId ? track.questionById[original.retryId] : undefined;
    return alternate?.retryFor === original.id && alternate.conceptId === original.conceptId ? alternate : original;
  }
  function quiz(questionId: string, question: ExamQuestion, answer: number[], aided: boolean) {
    setSelectedId(day.id);
    setAlternateShown(current => ({ ...current, [questionId]: current[questionId] ?? false }));
    update(current => {
      const answered = recordQuizAnswer(current, day.id, questionId, isCorrect(question, answer), {aided: aided || Boolean(record?.quizAttempts[questionId]), actualQuestionId: question.id, conceptId: question.conceptId});
      return finishIfReady(answered);
    });
  }
  function coachFor(id: string) {
    return (answer: number[], revealed: boolean) => <details className={s.coach}><summary>Ask AI coach · optional</summary>
      <CertificationCoach key={id} clientId={clientId} questionId={id} answer={answer}
        history={progress.chats[id] ?? []} revealed={revealed}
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
    <article className={s.main} ref={articleRef}>
      <div className={s.topline}><span className={s.eyebrow}>Today’s learning</span><span><Clock size={16} /> {day.minutes} min {day.kind === 'mock' ? '· longer session' : '· suggested'}</span></div>
      <h1>{day.title}</h1>
      <p className={s.objective}><RichText inline>{day.objective}</RichText></p>
      {historicalDays.length > 0 && <details className={s.legacy}><summary>{historicalDays.length} historical completed sessions preserved</summary><p>Earlier completion remains part of your history. The revised curriculum shows new requirements separately; identical bank answers retain their credit.</p><ul>{historicalDays.map(([id]) => <li key={id}>{id}</li>)}</ul></details>}
      {day.prerequisiteSummary && <details className={s.legacy}><summary>Before this decision · prerequisite refresher</summary><RichText>{day.prerequisiteSummary}</RichText></details>}
      {day.contentReady === false && <p className={s.legacy}>This lesson is still under editorial review. It cannot establish completed curriculum coverage yet.</p>}
      {day.legacyDay && progress.days.includes(day.legacyDay) && !completed && <p className={s.legacy}>You marked a related day complete in the previous plan. New activities are shown separately.</p>}
      {revisedChecksRemain && <div className={s.legacy}>{completed ? 'Your previous completion is saved.' : 'Your earlier work is saved.'} This day now has fuller explanations and {day.questions.filter(id => !record?.quizPassed.includes(id)).length + day.lessonIds.filter(id => !record?.decisions[dayDecisionKey(day, id)]).length} new checks.
        <button type="button" className={s.textButton} onClick={() => move(1)}>Explore the updated lesson</button>
      </div>}
      {completed && !bankDone && <div className={s.legacy}>Your completed day stays complete. The new bank quiz has {bankIds.length - bankPassed} questions left.
        <button type="button" className={s.textButton} onClick={() => move(bankStep)}>Open bank quiz</button>
      </div>}
      {day.kind === 'learn' ? <>
        <div className={s.progressText}><span>Day progress</span><strong>{completion}%</strong></div>
        <progress aria-label="Day progress" value={completion} max={100} />
        <nav className={s.steps} aria-label="Steps in this day">
          {['Overview', 'Warm-up', ...day.lessonIds.map(id => track.courseLessonById[id].title), 'Design exercise', 'End check', 'Bank quiz', 'Summary'].map((title, index) =>
            <button key={`${index}-${title}`} type="button" aria-current={step === index ? 'step' : undefined}
              disabled={index > step && !completed} onClick={() => move(index)}>{index + 1}. {title}</button>)}
        </nav>
        {step === 0 && <div className={s.panel}>
          <span className={s.eyebrow}>Your route today</span><h2>Start with what you know</h2>
          <p>Answer {warmupIds.length} ungraded questions, learn the ideas in short steps, make a decision after each idea, then pass the end check. Everything required is here.</p>
          {bankIds.length > 0 ? <p>Finish with all {bankIds.length} approved questions assigned to this session. Dense topics continue in required application sessions; these divide the full bank without omitting questions.</p> : <p>This integration session uses its own design exercise and end check.</p>}
          <p>The daily target is 75 minutes, including reasoning and review. Your progress saves if you need to pause.</p>
          {day.pacing && <section aria-label="75-minute learning plan"><h3>Your 75 minutes</h3><ul className={s.points}>
            {Object.entries(day.pacing).map(([key, minutes]) => minutes > 0 && <li key={key}><strong>{minutes} min</strong> · {{recall:'Retrieve earlier ideas and predict before reading',teaching:'Learn the mechanisms and compare alternatives',workedExample:'Trace the worked example and its failure cases',reasoning:'Solve changed requirements and explain your choice',bank:'Answer every assigned bank question and inspect the distractors',reflection:'Repair mistakes and write what changes the decision'}[key as keyof typeof day.pacing]}</li>)}
          </ul><p>Before revealing an answer, identify the decisive requirement and explain why the closest alternative fails. A correct guess alone is not the goal.</p></section>}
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
          <p>Make a guess or choose “I don’t know yet.” These are ungraded. We will revisit your starting answers after learning.</p>
          {warmupIds.map(id => <CheckCard key={id} question={track.questionById[id]} label={id === recallId ? 'Earlier idea' : 'Warm-up'}
            saved={Boolean(record?.warmupAnswers[id])} onAnswer={answer => update(current => {
              const answered = recordWarmupAnswer(current, day.id, id, answer);
              const saved = {...answered,daily:{...answered.daily,[day.id]:{...answered.daily[day.id],warmupRecallId:recallId}}};
              return id === recallId ? recordRecallResult(recordQuestionEvidence(saved, id, isCorrect(track.questionById[id], answer)), id, isCorrect(track.questionById[id], answer), {conceptId: track.questionById[id].conceptId}) : saved;
            })} />)}
          <button className={s.primary} type="button" disabled={!warmupDone} onClick={() => move(2)}>Continue to lesson <ArrowRight size={17} /></button>
        </div>}
        {lesson && <div className={s.panel}>
          <span className={s.eyebrow}>Idea {step - 1} of {lessonCount}</span><h2>{lesson.title === day.title ? 'Mechanisms and worked reasoning' : lesson.title}</h2>
          {lesson.tutorial && <LessonTeaching tutorial={lesson.tutorial} />}
          <LessonDecision key={lesson.id} lesson={lesson} passed={Boolean(record?.decisions[dayDecisionKey(day, lesson.id)])}
            onAnswer={correct => decision(lesson.id, correct)} />
          <button className={s.primary} type="button" disabled={!record?.decisions[dayDecisionKey(day, lesson.id)]} onClick={() => move(step + 1)}>
            {step + 1 === exerciseStep ? 'Continue to design exercise' : 'Next idea'} <ArrowRight size={17} />
          </button>
        </div>}
        {step === exerciseStep && <div className={s.panel}>
          <span className={s.eyebrow}>Put the pieces together</span><h2>Design exercise</h2>
          <p>Before checking, state the decisive requirement, trace how your design meets it, and reject the closest alternative. Then change one requirement and explain whether your choice changes.</p>
          <label htmlFor="daily-reasoning">Your reasoning · saved with this session</label>
          <textarea id="daily-reasoning" rows={6} maxLength={4000} value={record?.reasoningNote ?? ''} onChange={event=>{
            const reasoningNote=event.target.value;
            update(current=>{const base=saveDailyStep(current,day.id,step);return {...base,daily:{...base.daily,[day.id]:{...base.daily[day.id],reasoningNote}}};});
          }} placeholder="Requirement → mechanism → rejected alternative → changed condition" />
          <p className={s.helper}>These notes are for your reasoning and reflection. Writing them does not count as scored readiness evidence.</p>
          <CheckCard key={questionFor(day.questions[0]).id} question={questionFor(day.questions[0])} label="Design exercise"
            passed={Boolean(record?.quizPassed.includes(day.questions[0]))}
            onAnswer={(answer, aided) => quiz(day.questions[0], questionFor(day.questions[0]), answer, aided)}
            onRetry={questionFor(day.questions[0]).id !== day.questions[0] || !track.questionById[day.questions[0]].retryId ? undefined : () => setAlternateShown(current => ({ ...current, [day.questions[0]]: true }))}
            coach={coachFor(questionFor(day.questions[0]).id)} />
          <button className={s.primary} type="button" disabled={!record?.quizPassed.includes(day.questions[0])}
            onClick={() => move(quizStep)}>Continue to end check <ArrowRight size={17} /></button>
        </div>}
        {step === quizStep && <div className={s.panel}>
          <span className={s.eyebrow}>Apply what you learned</span><h2>End check</h2>
          <p>Explain your choice before checking it. Each question must be right; you can retry with feedback.</p>
          {day.questions.slice(1).map((id, index) => <CheckCard key={questionFor(id).id} question={questionFor(id)} label={`Concept ${index + 1}`}
            passed={Boolean(record?.quizPassed.includes(id))} onAnswer={(answer, aided) => quiz(id, questionFor(id), answer, aided)}
            onRetry={questionFor(id).id !== id || !track.questionById[id].retryId ? undefined : () => setAlternateShown(current => ({ ...current, [id]: true }))} coach={coachFor(questionFor(id).id)} />)}
          {!decisionsDone && <p className={s.helper}>Return to the lesson decisions to complete this day.</p>}
          {quizDone && decisionsDone && <button className={s.primary} type="button" onClick={() => move(bankStep)}>Continue to bank quiz <ArrowRight size={17} /></button>}
        </div>}
        {step === bankStep && <div className={s.panel}>
          <span className={s.eyebrow}>Complete the assigned bank</span><h2>Bank quiz</h2>
          <p>{bankPassed} of {bankIds.length} questions passed. Every approved question with this primary teaching assignment is required. Later appearances are review, and successful retries count toward completion.</p>
          <p>Completion through retries is separate from independent first-attempt and delayed-recall evidence.</p>
          <p>Work through up to 20 questions at a time. Your answers save as you go. Check each answer for its explanation; missed questions return after the unattempted questions. There is no timer or daily deadline.</p>
          <progress aria-label="Bank quiz progress" value={bankPassed} max={Math.max(1, bankIds.length)} />
          {!bankDone && <button className={s.primary} type="button" onClick={() => onPractice(day)}>
            {record?.bankAttempted?.length ? 'Continue bank quiz' : 'Start bank quiz'} · {Math.min(20, bankIds.length - bankPassed)} questions <ArrowRight size={17} />
          </button>}
          {bankDone && <><p>All related bank questions passed.</p><button className={s.primary} type="button" onClick={() => move(summaryStep)}>See summary <ArrowRight size={17} /></button></>}
          {lastBankRun && <details className={s.reviewList}><summary>Review last batch · {lastBankRun.ids.length} questions</summary>
            {lastBankRun.ids.map(id => {
              const question = lastBankRun.questionSnapshots?.[id] ?? track.questionById[id];
              return <details key={id}><summary>{isCorrect(question, lastBankRun.answers[id]) ? 'Correct' : 'To revisit'} · <RichText inline>{question.prompt}</RichText></summary>
                <RichText>{question.explanation}</RichText>
                <QuestionTeaching track={track} questionId={id} />
              </details>;
            })}
          </details>}
        </div>}
        {step >= summaryStep && <div className={s.panel}>
          <span className={s.eyebrow}>{revisedChecksRemain ? 'Previous completion saved' : 'Day complete'}</span><h2>What you can now explain</h2>
          <ul className={s.points}>{day.lessonIds.flatMap(id => (track.courseLessonById[id].tutorial?.recap ?? [track.courseLessonById[id].title]).map(point => <li key={`${id}-${point}`}><RichText inline>{point}</RichText></li>))}</ul>
          <div className={s.reviewList}><h3>Revisit your starting answers</h3>
            {warmupIds.filter(id => record?.warmupAnswers[id]).map(id => {
              const question = track.questionById[id];
              const answer = record!.warmupAnswers[id];
              return <details key={id}><summary><RichText inline>{question.prompt}</RichText></summary>
                <p><strong>Your starting answer:</strong> <RichText inline>{answer.length ? answer.map(index => question.options[index]).join('; ') : 'I didn’t know yet.'}</RichText></p>
                <RichText>{question.explanation}</RichText>
              </details>;
            })}
          </div>
          <p>Passing through retries completes the practice requirements. Readiness also needs independent mixed decisions and delayed recall; completion alone does not predict an exam pass.</p>
          {record?.reasoningNote && <details><summary>Your saved reasoning</summary><RichText>{record.reasoningNote}</RichText></details>}
          <button className={s.primary} type="button" onClick={() => select(nextDailySession(days, progress))}>Continue learning <ArrowRight size={17} /></button>
        </div>}
      </> : <div className={s.panel}>
        <span className={s.eyebrow}>{day.kind === 'mock' ? 'Longer skill check' : day.kind === 'review' ? 'Learn from mistakes' : 'Your continuing practice'}</span>
        <h2>{day.kind === 'mock' ? 'Apply it under the clock' : day.kind === 'review' ? 'Repair the gaps' : 'Keep the loop going'}</h2>
        <p>{day.kind === 'mock' ? `Take ${track.minutes === 130 ? 130 : 90} minutes for a full mixed-domain check. Review the answers in a separate session.` : day.kind === 'review' ? 'Open your recent results, explain the closest wrong option, and practice the weakest topics.' : 'Practice older and weak topics, then try a new scenario. This session remains available after the course.'}</p>
        {day.kind === 'review' && <p>Use a 75-minute review sitting: 10 minutes to reconstruct the requirements, 45 to explain and retry mistakes, 15 for changed scenarios, and 5 to record the remaining gaps. Resume the saved queue in another 75-minute sitting when needed; every mistake remains required.</p>}
        {day.kind === 'mixed' && <p>Plan 60 minutes for 15 mixed scenarios, including your own explanation of each choice, and 15 minutes to record uncertainty before reviewing. Help and answers stay hidden until submission. This additional checkpoint does not replace any required lesson-bank questions.</p>}
        {day.kind === 'ongoing' && <p>Use 15 minutes to recall earlier mechanisms, 40 for the next ten scenarios, 15 to explain mistakes and changed conditions, and 5 to record the next focus. Repeated items are practice; inspect independent evidence separately.</p>}
        {day.kind === 'review' && reviewRun && reviewQueue && <div className={s.reviewList}>
          <h3>Questions to revisit</h3>
          <p>{reviewQueue.questionIds.length} questions need review · {reviewQueue.repairedIds.length} repaired. This includes all incorrect, unanswered and flagged answers.</p>
          {reviewQueue.questionIds.map(id => <details key={id}>
              <summary><RichText inline>{(reviewRun.questionSnapshots?.[id] ?? track.questionById[id]).prompt}</RichText></summary>
              {reviewQueue.exemptions?.[id] ? <p>Removed from scored repair after source review: {reviewQueue.exemptions[id]}. Your original answer remains in history.</p> : <RichText>{(reviewRun.questionSnapshots?.[id] ?? track.questionById[id]).explanation}</RichText>}
              <QuestionTeaching track={track} questionId={id} />
            </details>)}
        </div>}
        {day.kind === 'review' && !reviewRun ? <p>Complete the paired {day.id === 'checkpoint-repair' ? 'mixed checkpoint' : 'timed mock'} to create its review queue.</p> : <button className={s.primary} type="button" disabled={Boolean(reviewRun && completed && mockReviewComplete(reviewProgress, reviewRun.id))} onClick={() => day.kind === 'mock' ? onMock(day) : onPractice(day)}>{day.kind === 'mock' ? 'Start full skill check' : reviewRun && mockReviewComplete(reviewProgress, reviewRun.id) ? completed ? 'All mistakes reviewed' : 'Confirm review complete' : day.kind === 'mixed' ? 'Start mixed checkpoint' : 'Start targeted practice'} <ArrowRight size={17} /></button>}
        {(day.kind === 'review' || day.kind === 'ongoing') && <ReadinessEvidence track={track} progress={reviewProgress} />}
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
