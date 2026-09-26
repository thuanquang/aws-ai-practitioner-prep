import type { DailySession } from './daily';
import type { Progress, Run } from './state';
import { isCorrect, type ExamQuestion } from './questions';
import { completeDailySession, saveDailyRun, saveDailyStep } from './daily-progress';
import { recordQuestionEvidence, recordRecallResult } from './assessment';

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
  let evidence=progress;
  for(const id of answered) {
    const question=run.questionSnapshots?.[id] ?? byId[id], correct=isCorrect(question,run.answers[id]);
    if(evidence.evidence?.[id]?.lastRunId!==run.id) {
      evidence=recordQuestionEvidence(evidence,id,correct,{runId:run.id,aided:run.aidedIds?.includes(id)});
      evidence=recordRecallResult(evidence,id,correct,{conceptId:question.conceptId,aided:run.aidedIds?.includes(id)});
    }
  }
  const base = saveDailyStep(saveDailyRun(evidence, day.id, null), day.id, day.lessonIds.length + 4);
  const record = base.daily[day.id];
  return completeDailySession({ ...base, daily: { ...base.daily, [day.id]: {
    ...record,
    bankLastRunId: run.id,
    bankAttempted: [...new Set([...(record.bankAttempted ?? []), ...answered])],
    bankPassed: [...new Set([...(record.bankPassed ?? []), ...answered.filter(id => isCorrect(run.questionSnapshots?.[id] ?? byId[id], run.answers[id]))])],
  } } }, day);
}
