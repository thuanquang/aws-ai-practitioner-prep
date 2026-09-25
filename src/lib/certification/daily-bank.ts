import type { DailySession } from './daily';
import type { Progress, Run } from './state';
import { isCorrect, type ExamQuestion } from './questions';
import { completeDailySession, saveDailyRun, saveDailyStep } from './daily-progress';

/** Visit every matching question before repeating misses; never truncate the full pool. */
export function nextDailyBankBatch(day: DailySession, progress: Progress): string[] {
  const record = progress.daily[day.id];
  const remaining = (day.bankQuestions ?? []).filter(id => !record?.bankPassed?.includes(id));
  return [...remaining.filter(id => !record?.bankAttempted?.includes(id)),
    ...remaining.filter(id => record?.bankAttempted?.includes(id))].slice(0, 20);
}

export function finishDailyBankBatch(progress: Progress, day: DailySession, run: Run, byId: Record<string, ExamQuestion>): Progress {
  const relevant = new Set(day.bankQuestions ?? []);
  const answered = run.ids.filter(id => relevant.has(id) && run.answers[id]?.some(index => index >= 0));
  const base = saveDailyStep(saveDailyRun(progress, day.id, null), day.id, day.lessonIds.length + 4);
  const record = base.daily[day.id];
  return completeDailySession({ ...base, daily: { ...base.daily, [day.id]: {
    ...record,
    bankLastRunId: run.id,
    bankAttempted: [...new Set([...(record.bankAttempted ?? []), ...answered])],
    bankPassed: [...new Set([...(record.bankPassed ?? []), ...answered.filter(id => isCorrect(byId[id], run.answers[id]))])],
  } } }, day);
}
