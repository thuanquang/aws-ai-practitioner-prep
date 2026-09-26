import { z } from 'zod';
import type { Progress, Run } from './state';
import { isCorrect, type ExamQuestion } from './questions';

export const evidenceSchema = z.object({
  firstCorrect: z.boolean(), firstAided: z.boolean(), firstAt: z.number().nonnegative(),
  attempts: z.number().int().nonnegative(), unaidedCorrect: z.number().int().nonnegative(),
  lastCorrect: z.boolean(), lastAided: z.boolean(), lastAt: z.number().nonnegative(), lastRunId: z.string(),
});
export const recallSchema = z.object({
  questionId: z.string(), lastSeen: z.number().nonnegative(), nextDue: z.number().nonnegative(),
  lastCorrect: z.boolean(), lastAided: z.boolean(), successes: z.number().int().nonnegative(),
  delayedUnaided: z.boolean().default(false),
});
export const mockReviewSchema = z.object({
  questionIds: z.array(z.string()), repairedIds: z.array(z.string()), attemptedIds: z.array(z.string()).default([]),
  exemptions: z.record(z.string(),z.string().min(1)).optional(),
  startedAt: z.number().nonnegative(), completedAt: z.number().nonnegative().nullable(), mockId: z.string().optional(),
});

/** Evidence is separate from eventually passing a question after feedback. */
export function recordQuestionEvidence(progress: Progress, questionId: string, correct: boolean, options: {at?: number; aided?: boolean; runId?: string} = {}): Progress {
  const at=options.at ?? Date.now(), aided=options.aided ?? false;
  const old=progress.evidence?.[questionId];
  if(options.runId && old?.lastRunId===options.runId) return progress;
  return {...progress,evidence:{...progress.evidence,[questionId]:{
    firstCorrect:old?.firstCorrect ?? correct,firstAided:old?.firstAided ?? (aided || Boolean(progress.records[questionId]?.attempts)),firstAt:old?.firstAt ?? at,
    attempts:(old?.attempts ?? 0)+1,unaidedCorrect:(old?.unaidedCorrect ?? 0)+(correct&&!aided?1:0),
    lastCorrect:correct,lastAided:aided,lastAt:at,lastRunId:options.runId ?? '',
  }}};
}
const DAY=86_400_000;
export function recordRecallResult(progress: Progress, questionId: string, correct: boolean, options: {conceptId?: string; at?: number; aided?: boolean} = {}): Progress {
  const key=options.conceptId ?? questionId, at=options.at ?? Date.now(), aided=options.aided ?? false;
  const old=progress.recall?.[key];
  const successes=correct&&!aided?(old?.successes ?? 0)+1:0;
  return {...progress,recall:{...progress.recall,[key]:{
    questionId,lastSeen:at,nextDue:at+(successes?Math.min(14,3*2**(successes-1)):1)*DAY,
    lastCorrect:correct,lastAided:aided,successes,
    delayedUnaided: Boolean(correct&&!aided&&old&&at-old.lastSeen>=DAY),
  }}};
}
export function dueRecallIds(progress: Progress, candidates: string[], at=Date.now()): string[] {
  const allowed=new Set(candidates);
  return Object.values(progress.recall ?? {}).filter(r=>allowed.has(r.questionId)&&r.nextDue<=at)
    .sort((a,b)=>Number(a.lastCorrect)-Number(b.lastCorrect)||a.nextDue-b.nextDue||a.lastSeen-b.lastSeen).map(r=>r.questionId);
}
export function startMockReview(progress: Progress, run: Run, byId: Record<string,ExamQuestion>): Progress {
  if((run.mode!=='mock'&&run.assessmentKind!=='mixed')||run.finishedAt===null) return progress;
  if(progress.mockReviews?.[run.id]) return progress;
  const questionIds=run.ids.filter(id=>run.flags.includes(id)||!byId[id]||!isCorrect(run.questionSnapshots?.[id] ?? byId[id],run.answers[id]));
  return {...progress,mockReviews:{...progress.mockReviews,[run.id]:{questionIds,repairedIds:[],attemptedIds:[],startedAt:run.finishedAt,completedAt:questionIds.length?null:run.finishedAt,mockId:run.mockId}}};
}
export function nextMockReviewBatch(progress: Progress, runId:string, count=20): string[] {
  const review=progress.mockReviews?.[runId]; if(!review) return [];
  const pending=review.questionIds.filter(id=>!review.repairedIds.includes(id)&&!review.exemptions?.[id]);
  return [...pending.filter(id=>!review.attemptedIds.includes(id)),...pending.filter(id=>review.attemptedIds.includes(id))].slice(0,count);
}
export function finishMockReviewBatch(progress: Progress, mockRunId:string, repair: Run, byId: Record<string,ExamQuestion>): Progress {
  const review=progress.mockReviews?.[mockRunId]; if(!review) return progress;
  const ids=repair.ids.filter(id=>review.questionIds.includes(id));
  const repairedIds=[...new Set([...review.repairedIds,...ids.filter(id=>byId[id]&&isCorrect(repair.questionSnapshots?.[id] ?? byId[id],repair.answers[id]))])];
  return {...progress,mockReviews:{...progress.mockReviews,[mockRunId]:{...review,repairedIds,attemptedIds:[...new Set([...review.attemptedIds,...ids])],completedAt:review.questionIds.every(id=>repairedIds.includes(id)||review.exemptions?.[id])?review.completedAt ?? Date.now():null}}};
}
/** Explicit audited dispositions remove flawed items from scored repair, preserving the reason. */
export function exemptMockReviewItems(progress:Progress,runId:string,dispositions:{questionId:string;reason:string}[]):Progress {
  const review=progress.mockReviews?.[runId];if(!review) return progress;
  const exemptions={...review.exemptions};
  for(const disposition of dispositions) {
    if(!disposition.reason.trim()) throw new Error('An audited exemption reason is required');
    if(!review.questionIds.includes(disposition.questionId)) throw new Error('Question does not belong to this review');
    exemptions[disposition.questionId]=disposition.reason;
  }
  const done=review.questionIds.every(id=>review.repairedIds.includes(id)||exemptions[id]);
  return {...progress,mockReviews:{...progress.mockReviews,[runId]:{...review,exemptions,completedAt:done?review.completedAt ?? Date.now():null}}};
}
export function mockReviewComplete(progress: Progress, runId:string): boolean {return progress.mockReviews?.[runId]?.completedAt != null;}

export function assessmentMatchesReview(run: Run, day: {id: string; kind: string; mockId?: string}): boolean {
  return day.kind === 'review' && run.finishedAt !== null && (day.id === 'checkpoint-repair'
    ? run.assessmentKind === 'mixed'
    : run.mode === 'mock' && (!day.mockId || run.mockId === day.mockId));
}

function rate(correct:number,total:number) {return {correct,total,percent:total?Math.round(correct/total*100):null};}

/** Enforce the clock at the mutation, including the gap before the timer effect runs. */
export function answerRunQuestion(run: Run, questionId: string, answer: number[], at = Date.now()): Run {
  if (run.finishedAt !== null || !run.ids.includes(questionId) || (run.endsAt !== null && at >= run.endsAt)) return run;
  return {...run, answers: {...run.answers, [questionId]: answer}, answerTimes: {...run.answerTimes, [questionId]: at}};
}

/** A suspended tab may submit later; its historical timestamp must remain truthful. */
export function finishRun(run: Run, at = Date.now()): Run {
  return run.finishedAt !== null ? run : {...run, finishedAt: at};
}

function answeredWithinDeadline(run: Run): boolean {
  if (run.finishedAt === null || run.endsAt === null || run.endsAt <= run.startedAt) return false;
  if (run.finishedAt <= run.endsAt) return true;
  // Old sessions have no enforcement/timestamp evidence. Preserve their scores,
  // but do not infer that answers in an expired restored session were on time.
  return run.deadlineEnforced === true && run.ids.every(id => {
    const at = run.answerTimes?.[id];
    return at !== undefined && at >= run.startedAt && at < run.endsAt!;
  });
}
/** Internal study evidence only: familiar-bank scores cannot predict an exam pass. */
export function readinessReport(progress: Progress, questions: ExamQuestion[], domains: readonly {id:number}[]) {
  const approved=new Set(questions.map(q=>q.id));
  const valid=progress.history.filter(run=>!run.aidedIds?.length&&run.ids.every(id=>approved.has(id))&&run.mode==='mock'&&run.ids.length===65&&run.finishedAt!==null&&answeredWithinDeadline(run)&&run.finishedAt>run.startedAt&&run.ids.every(id=>{
    const q=run.questionSnapshots?.[id] ?? questions.find(q=>q.id===id), answer=run.answers[id];
    return q&&answer&&answer.length===q.correct.length&&answer.every(n=>n>=0&&n<q.options.length)&&new Set(answer).size===answer.length;
  }));
  const domainReports=domains.map(domain=>{
    const bank=questions.filter(q=>q.domain===domain.id), records=bank.map(q=>progress.evidence?.[q.id]).filter(r=>r!==undefined);
    const first=records.filter(r=>!r.firstAided);
    return {id:domain.id,completion:bank.filter(q=>progress.evidence?.[q.id]?.unaidedCorrect||progress.records[q.id]?.correct).length,
      firstAttempt:rate(first.filter(r=>r.firstCorrect).length,first.length),
      delayedRecall:new Set(bank.filter(q=>Object.entries(progress.recall ?? {}).some(([key,r])=>(key===(q.conceptId ?? q.id)||r.questionId===q.id)&&r.delayedUnaided&&r.lastCorrect&&!r.lastAided)).map(q=>q.conceptId ?? q.id)).size,
      uncertain:first.length<10};
  });
  const mockResults=valid.map(run=>({id:run.id,mockId:run.mockId,percent:Math.round(run.ids.filter(id=>isCorrect(run.questionSnapshots?.[id] ?? questions.find(q=>q.id===id)!,run.answers[id])).length/65*100),seenBefore:run.seenBefore,repeatedFromMocks:run.repeatedFromMocks ?? 0,reviewComplete:mockReviewComplete(progress,run.id)}));
  const labels=new Set(mockResults.filter(r=>r.percent>=85&&r.reviewComplete).map(r=>r.mockId).filter(Boolean));
  const mixedAssessments=progress.history.filter(run=>run.assessmentKind==='mixed'&&run.finishedAt!==null&&!run.aidedIds?.length&&run.ids.length>=10&&run.ids.every(id=>approved.has(id)&&run.answers[id]?.length===questions.find(q=>q.id===id)!.correct.length)).map(run=>({id:run.id,total:run.ids.length,seenBefore:run.seenBefore,reviewComplete:mockReviewComplete(progress,run.id),percent:Math.round(run.ids.filter(id=>isCorrect(run.questionSnapshots?.[id] ?? questions.find(q=>q.id===id)!,run.answers[id])).length/run.ids.length*100)}));
  const studyTargetMet=mixedAssessments.some(run=>run.percent>=85&&run.reviewComplete)&&labels.has('mock-a')&&labels.has('mock-b')&&domainReports.every(d=>!d.uncertain&&(d.firstAttempt.percent ?? 0)>=85&&d.delayedRecall>0);
  return {domains:domainReports,validTimedMocks:valid.length,mocks:mockResults,mixedAssessments,studyTargetMet,
    caveat:'Study targets are not a pass prediction. Familiar and repeated questions inflate scores; compare first unaided attempts, delayed recall and domain sample sizes.'};
}
