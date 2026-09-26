import type { Progress, Run } from './state';
import type { DailySession } from './daily';
import { isCorrect, type ExamQuestion } from './questions';

/** A bank sitting started before migration can finish afterwards; only exact IDs transfer. */
export function transferResumedBankCredit(progress:Progress, days:DailySession[], run:Run, byId:Record<string,ExamQuestion>):Progress {
  const daily={...progress.daily};
  for(const day of days.filter(day=>day.kind==='learn')) {
    const record=daily[day.id];
    if(!record) continue;
    const answered=(day.bankQuestions ?? []).filter(id=>run.ids.includes(id)&&run.answers[id]?.some(value=>value>=0));
    if(!answered.length) continue;
    daily[day.id]={...record,
      bankAttempted:[...new Set([...(record.bankAttempted ?? []),...answered])],
      bankPassed:[...new Set([...(record.bankPassed ?? []),...answered.filter(id=>isCorrect(run.questionSnapshots?.[id] ?? byId[id],run.answers[id]))])],
    };
  }
  return {...progress,daily};
}

/** Stable runtime question IDs include revisions. Day numbers never grant credit. */
export function migrateCurriculumProgress(progress:Progress, days:DailySession[], _byId:Record<string,ExamQuestion>, version:string):Progress {
  if(progress.curriculumVersion===version) return progress;
  const passed=new Set(Object.values(progress.daily).flatMap(record=>record.bankPassed ?? []));
  const attempted=new Set(Object.values(progress.daily).flatMap(record=>record.bankAttempted ?? []));
  const daily={...progress.daily};
  for(const day of days) {
    const old: Progress["daily"][string] | undefined=Object.prototype.hasOwnProperty.call(daily,day.id)?daily[day.id]:undefined;
    const sameVersion=old?.contentVersion===day.revision;
    if(old&&!sameVersion) daily[`${day.id}@${old.contentVersion ?? 'legacy'}`] ??= {...old};
    daily[day.id]={
      ...(old ?? {step:0,runId:null,warmupAnswers:{},decisions:{},quizAttempts:{},quizPassed:[],completedAt:null}),
      // Preserve historical completion on its original record; changed content requires current checks.
      ...(old&&!sameVersion?{step:0,quizPassed:[],decisions:{},warmupAnswers:{},warmupRecallId:undefined,completedAt:null,historicalCompletedAt:old.historicalCompletedAt ?? old.completedAt}:{}),
      contentVersion:day.revision,
      bankPassed:[...new Set([...(old?.bankPassed ?? []),...(day.bankQuestions ?? []).filter(id=>passed.has(id))])],
      bankAttempted:[...new Set([...(old?.bankAttempted ?? []),...(day.bankQuestions ?? []).filter(id=>attempted.has(id))])],
    };
  }
  return {...progress,daily,curriculumVersion:version};
}
