import type { Progress } from './state';
import { dayDecisionKey, type DailySession } from './daily';
import { isCorrect, type ExamQuestion } from './questions';

type DailyRecord = Progress['daily'][string];
const emptyDailyRecord = (): DailyRecord => ({
  step: 0, runId: null, warmupAnswers: {}, decisions: {}, quizAttempts: {}, quizPassed: [], completedAt: null,
});

function change(progress: Progress, dayId: string, fn: (record: DailyRecord) => DailyRecord): Progress {
  return {
    ...progress,
    daily: { ...progress.daily, [dayId]: fn(progress.daily[dayId] ?? emptyDailyRecord()) },
  };
}

export function saveDailyStep(progress: Progress, dayId: string, step: number): Progress {
  return change(progress, dayId, record => ({ ...record, step }));
}

export function saveDailyRun(progress: Progress, dayId: string, runId: string | null): Progress {
  return change(progress, dayId, record => ({ ...record, runId }));
}

export function recordWarmupAnswer(progress: Progress, dayId: string, questionId: string, answer: number[]): Progress {
  return change(progress, dayId, record => ({
    ...record, warmupAnswers: { ...record.warmupAnswers, [questionId]: answer },
  }));
}

export function recordDecision(progress: Progress, dayId: string, lessonId: string, correct: boolean): Progress {
  return change(progress, dayId, record => ({
    ...record, decisions: { ...record.decisions, [lessonId]: correct || Boolean(record.decisions[lessonId]) },
  }));
}

export function recordQuizAnswer(progress: Progress, dayId: string, questionId: string, correct: boolean): Progress {
  return change(progress, dayId, record => ({
    ...record,
    // Saturate the stored counter, not the learner's ability to retry.
    quizAttempts: { ...record.quizAttempts, [questionId]: Math.min(1000, (record.quizAttempts[questionId] ?? 0) + 1) },
    quizPassed: correct && !record.quizPassed.includes(questionId)
      ? [...record.quizPassed, questionId] : record.quizPassed,
  }));
}

export function completeDailySession(progress: Progress, day: DailySession): Progress {
  return change(progress, day.id, record => {
    const decisionsDone = day.lessonIds.every(id => record.decisions[dayDecisionKey(day, id)]);
    const quizDone = day.questions.every(id => record.quizPassed.includes(id));
    const bankDone = (day.bankQuestions ?? []).every(id => record.bankPassed?.includes(id));
    if (!decisionsDone || !quizDone || !bankDone) return record;
    return { ...record, completedAt: record.completedAt ?? Date.now() };
  });
}

export function nextDailySession(days: DailySession[], progress: Progress): DailySession {
  const mock = days.find(day => day.kind === 'mock');
  const review = days.find(day => day.kind === 'review');
  if (mock && review && progress.daily[mock.id]?.completedAt && !progress.daily[review.id]?.completedAt) return review;
  return days.find(day => day.kind !== 'ongoing' && !progress.daily[day.id]?.completedAt)
    ?? days.find(day => day.kind === 'ongoing')!;
}

/** Bring back a missed idea first, otherwise the oldest completed idea. */
export function recallQuestion(days: DailySession[], day: DailySession, progress: Progress, questionById: Record<string, ExamQuestion>): string | null {
  const earlier = days.slice(0, days.findIndex(item => item.id === day.id))
    .filter(item => item.kind === 'learn' && progress.daily[item.id]?.completedAt);
  const candidates = earlier.flatMap(item => [...new Set([...item.questions, ...(item.warmupQuestions ?? [])])].map(id => ({ id, record: progress.daily[item.id] })));
  return candidates.find(({ id, record }) =>
    (record?.quizAttempts[id] ?? 0) > 1 ||
    (record?.warmupAnswers[id] && !isCorrect(questionById[id], record.warmupAnswers[id])))?.id
    ?? candidates[0]?.id ?? null;
}

/** A continuing session deliberately combines repair, spaced recall and a fresh scenario. */
export function dailyPracticeQuestions(days: DailySession[], progress: Progress, questions: ExamQuestion[], questionById: Record<string, ExamQuestion>, kind: 'review' | 'ongoing', count = 10): string[] {
  const selected: string[] = [];
  const add = (ids: string[], limit: number) => {
    for (const id of ids) if (selected.length < limit && !selected.includes(id)) selected.push(id);
  };
  const completed = days.filter(day => day.kind === 'learn' && progress.daily[day.id]?.completedAt);
  const older = completed.flatMap(day => day.questions);
  const weak = [
    ...Object.entries(progress.records).filter(([, record]) => record.attempts && !record.lastCorrect).map(([id]) => id),
    ...completed.flatMap(day => [...new Set([...day.questions, ...(day.warmupQuestions ?? [])])].filter(id =>
      (progress.daily[day.id]?.quizAttempts[id] ?? 0) > 1 ||
      (progress.daily[day.id]?.warmupAnswers[id] && !isCorrect(questionById[id], progress.daily[day.id].warmupAnswers[id])))),
  ];
  const fresh = questions.filter(question => !progress.records[question.id]?.attempts && !older.includes(question.id)).map(question => question.id);
  add(weak, kind === 'review' ? 7 : 4);
  add(older, kind === 'review' ? 9 : 7);
  add(fresh, count);
  add(questions.map(question => question.id), count);
  return selected.slice(0, count);
}
