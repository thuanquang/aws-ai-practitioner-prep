import type { Progress } from './state';
import { dayDecisionKey, type DailySession } from './daily';
import { isCorrect, type ExamQuestion } from './questions';
import { assessmentMatchesReview, mockReviewComplete, recordQuestionEvidence, recordRecallResult } from './assessment';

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

export function recordWarmupAnswer(progress: Progress, dayId: string, questionId: string, answer: number[], options: {question?: ExamQuestion; at?: number; aided?: boolean} = {}): Progress {
  const correct = options.question ? isCorrect(options.question, answer) : null;
  const updated = correct === null ? progress : recordRecallResult(recordQuestionEvidence(progress, questionId, correct, options), questionId, correct, {...options,conceptId:options.question?.conceptId});
  return change(updated, dayId, record => ({
    ...record, warmupAnswers: { ...record.warmupAnswers, [questionId]: answer },
  }));
}

export function recordDecision(progress: Progress, dayId: string, lessonId: string, correct: boolean): Progress {
  return change(progress, dayId, record => ({
    ...record, decisions: { ...record.decisions, [lessonId]: correct || Boolean(record.decisions[lessonId]) },
  }));
}

export function recordQuizAnswer(progress: Progress, dayId: string, questionId: string, correct: boolean, options: {at?: number; aided?: boolean; actualQuestionId?: string; conceptId?: string} = {}): Progress {
  const id=options.actualQuestionId ?? questionId;
  const updated=recordRecallResult(recordQuestionEvidence(progress,id,correct,options),id,correct,options);
  return change(updated, dayId, record => ({
    ...record,
    // Saturate the stored counter, not the learner's ability to retry.
    quizAttempts: { ...record.quizAttempts, [questionId]: Math.min(1000, (record.quizAttempts[questionId] ?? 0) + 1) },
    quizPassed: correct && !record.quizPassed.includes(questionId)
      ? [...record.quizPassed, questionId] : record.quizPassed,
  }));
}

export function completeDailySession(progress: Progress, day: DailySession): Progress {
  return change(progress, day.id, record => {
    if (day.contentReady === false) return record;
    const decisionsDone = day.lessonIds.every(id => record.decisions[dayDecisionKey(day, id)]);
    const quizDone = day.questions.every(id => record.quizPassed.includes(id));
    const bankDone = (day.bankQuestions ?? []).every(id => record.bankPassed?.includes(id));
    if (!decisionsDone || !quizDone || !bankDone) return record;
    return { ...record, completedAt: record.completedAt ?? Date.now() };
  });
}

export function nextDailySession(days: DailySession[], progress: Progress): DailySession {
  for(const review of days.filter(day=>day.kind==='review')) {
    if (progress.history.some(run => assessmentMatchesReview(run,review) && !mockReviewComplete(progress,run.id))) return review;
    const mockId=review.mockId ?? (review.id==='checkpoint-repair'?'mixed-checkpoint':days.find(day=>day.kind==='mock')?.id);
    if(mockId && progress.daily[mockId]?.completedAt && !progress.daily[review.id]?.completedAt) return review;
  }
  return days.find(day => day.kind !== 'ongoing' && !progress.daily[day.id]?.completedAt)
    ?? days.find(day => day.kind === 'ongoing')!;
}

/** Current evidence supersedes old retry flags; unseen/overdue ideas rotate before recent successes. */
function recallCandidates(days: DailySession[], progress: Progress, byId: Record<string,ExamQuestion>, at=Date.now()) {
  const candidates=days.filter(day=>day.kind==='learn'&&progress.daily[day.id]?.completedAt)
    .flatMap(day=>[...new Set([...day.questions,...(day.warmupQuestions ?? []),...(day.bankQuestions ?? [])])].map(id=>({id,day})));
  const groups=new Map<string,typeof candidates>();
  for(const candidate of candidates.filter(({id})=>byId[id])) {
    const key=byId[candidate.id].conceptId ?? candidate.id;
    groups.set(key,[...(groups.get(key) ?? []),candidate]);
  }
  return [...groups].map(([key,group])=>{
    const latest=progress.recall?.[key] ?? Object.values(progress.recall ?? {}).find(r=>group.some(candidate=>candidate.id===r.questionId));
    const {id,day}=group.find(candidate=>candidate.id===latest?.questionId) ?? group[0];
    const record=progress.daily[day.id];
    const historicalWeak=(record.quizAttempts[id] ?? 0)>1 || (record.warmupAnswers[id] && !isCorrect(byId[id],record.warmupAnswers[id]));
    const weak=latest?!latest.lastCorrect||latest.lastAided:Boolean(historicalWeak);
    return {id,weak,due:!latest||latest.nextDue<=at,lastSeen:latest?.lastSeen ?? 0,nextDue:latest?.nextDue ?? 0};
  }).sort((a,b)=>Number(b.due)-Number(a.due)||Number(b.weak)-Number(a.weak)||a.nextDue-b.nextDue||a.lastSeen-b.lastSeen);
}
export function recallQuestion(days: DailySession[], day: DailySession, progress: Progress, questionById: Record<string, ExamQuestion>): string | null {
  const earlier=days.slice(0,days.findIndex(item=>item.id===day.id));
  // Warm-up cards support choice answers; ordering/matching remain available in
  // ongoing practice, which renders their full answer controls.
  return recallCandidates(earlier,progress,questionById).find(item=>item.due && ['single','multiple'].includes(questionById[item.id].kind))?.id ?? null;
}

/** Repair current misses, then overdue recall and fresh changed scenarios. */
export function dailyPracticeQuestions(days: DailySession[], progress: Progress, questions: ExamQuestion[], questionById: Record<string, ExamQuestion>, kind: 'review' | 'ongoing', count = 10): string[] {
  const selected:string[]=[];
  const approved=new Set(questions.map(q=>q.id));
  const add=(ids:string[],limit:number)=>{for(const id of ids) if(selected.length<limit&&!selected.includes(id)&&approved.has(id)) selected.push(id);};
  const recall=recallCandidates(days,progress,questionById);
  const weak=[...Object.entries(progress.records).filter(([id,r])=>r.attempts&&!r.lastCorrect&&!(progress.evidence?.[id]?.lastCorrect)).map(([id])=>id),...recall.filter(r=>r.weak&&r.due).map(r=>r.id)];
  add(weak,kind==='review'?Math.min(7,count):Math.min(4,count));
  add(recall.filter(r=>r.due).map(r=>r.id),kind==='review'?Math.min(9,count):Math.min(7,count));
  add(questions.filter(q=>!progress.records[q.id]?.attempts&&!progress.evidence?.[q.id]).map(q=>q.id),count);
  add(recall.map(r=>r.id),count);
  add([...questions].sort((a,b)=>(progress.records[a.id]?.lastAt ?? 0)-(progress.records[b.id]?.lastAt ?? 0)).map(q=>q.id),count);
  return selected;
}
