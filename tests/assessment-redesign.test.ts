import assert from 'node:assert/strict';
import test from 'node:test';
import { createCertificationState } from '../src/lib/certification/state';
import type { ExamQuestion } from '../src/lib/certification/questions';
import { startMockReview, nextMockReviewBatch, finishMockReviewBatch, mockReviewComplete, recordRecallResult, dueRecallIds, readinessReport } from '../src/lib/certification/assessment';
import { migrateCurriculumProgress } from '../src/lib/certification/curriculum-progress';
import type { DailySession } from '../src/lib/certification/daily';
const domains = [{ id: 1, weight: 50, mock: 33 }, { id: 2, weight: 50, mock: 32 }];
const questions: ExamQuestion[] = domains.flatMap(d => Array.from({length: 70}, (_, i) => ({id: `q-${d.id}-${i}`, domain:d.id, prompt:'Which meets the requirement?',options:['A','B'],correct:[1],explanation:'B',lesson:'topic',kind:'single',source:'bank',conceptId:`concept-${i}`})));
const byId = Object.fromEntries(questions.map(q => [q.id,q]));
const engine = () => createCertificationState(questions,domains,56);
const day = (id:string, bankQuestions:string[]): DailySession => ({id,kind:'learn',title:id,objective:'learn',minutes:75,lessonIds:[],topicIds:[],questions:[],bankQuestions,example:'',resources:[],revision:'v2'});

test('mock B prefers questions absent from mock A even after every bank item was practiced', () => {
 const e=engine(), p=e.emptyProgress();
 for(const q of questions) p.records[q.id]={...e.emptyRecord(),attempts:1};
 const first=e.makeRun(p,'mock','all',65,130); p.history=[{...first,finishedAt:Date.now()}];
 const second=e.makeRun(p,'mock','all',65,130);
 assert.equal(second.ids.filter(id=>first.ids.includes(id)).length,0);
 assert.equal(second.seenBefore,65); assert.equal(second.repeatedFromMocks,0);
});
test('ineligible legacy items survive saved history but never enter new scored practice', () => {
 const e=createCertificationState(questions,domains,56,[],{eligibleQuestionIds:[questions[0].id]});
 assert.deepEqual(e.bankQuestions('all').map(q=>q.id),[questions[0].id]);
 const old=engine().makePracticeRunForIds(engine().emptyProgress(),[questions[2].id]);
 assert.ok(e.progressSchema.safeParse({...e.emptyProgress(),active:old}).success);
 assert.throws(()=>e.makePracticeRunForIds(e.emptyProgress(),[questions[2].id]),/eligible|approved/i);
});
test('all wrong, skipped and flagged mock answers survive review batches and reload', () => {
 const e=engine(); let p=e.emptyProgress(); const mock=e.makeRun(p,'mock','all',65,130);
 mock.answers=Object.fromEntries(mock.ids.map((id,i)=>[id,i<5?[1]:i<30?[0]:[]])); mock.flags=[mock.ids[0]]; mock.finishedAt=Date.now();
 p=startMockReview(p,mock,byId); assert.equal(p.mockReviews![mock.id].questionIds.length,61);
 let rounds=0;
 while(!mockReviewComplete(p,mock.id)) {const ids=nextMockReviewBatch(p,mock.id); assert.ok(ids.length<=20); const repair=e.makePracticeRunForIds(p,ids); repair.answers=Object.fromEntries(ids.map(id=>[id,[1]])); p=e.progressSchema.parse(finishMockReviewBatch(p,mock.id,repair,byId)); assert.ok(++rounds<5);}
 assert.equal(rounds,4); assert.equal(p.mockReviews![mock.id].repairedIds.length,61);
});
test('skips never repair a mistake and one successful batch never clears an entire queue', () => {
 const e=engine(); const mock=e.makeRun(e.emptyProgress(),'mock','all',65,130); mock.finishedAt=Date.now();
 let p=startMockReview(e.emptyProgress(),mock,byId); const repair=e.makePracticeRunForIds(p,nextMockReviewBatch(p,mock.id)); repair.answers[repair.ids[0]]=[1];
 p=finishMockReviewBatch(p,mock.id,repair,byId); assert.equal(mockReviewComplete(p,mock.id),false); assert.equal(nextMockReviewBatch(p,mock.id).includes(repair.ids[0]),false); assert.equal(p.mockReviews![mock.id].repairedIds.length,1);
});
test('recall rotates by concept, schedules failures sooner, and later success replaces weakness', () => {
 let p=engine().emptyProgress(); const at=1_000_000;
 p=recordRecallResult(p,'q1',false,{conceptId:'one',at}); p=recordRecallResult(p,'q2',true,{conceptId:'two',at});
 assert.deepEqual(dueRecallIds(p,['q1','q2'],at+86_400_000),['q1']);
 p=recordRecallResult(p,'q1',true,{conceptId:'one',at:at+86_400_000});
 assert.equal(p.recall!.one.lastCorrect,true); assert.deepEqual(dueRecallIds(p,['q1','q2'],at+3*86_400_000),['q2']);
});
test('migration preserves old progress and transfers only identical question versions without day credit', () => {
 const e=engine(), p=e.emptyProgress(); const id=questions[0].id; p.days=[1]; p.records[id]={...e.emptyRecord(),note:'keep',bookmarked:true};
 p.daily.old={step:2,runId:null,warmupAnswers:{},decisions:{},quizAttempts:{},quizPassed:[],bankPassed:[id],completedAt:123};
 const migrated=migrateCurriculumProgress(p,[day('new',[id,`${id}@v2`])],byId,'2026-v2');
 assert.equal(migrated.daily.old.completedAt,123); assert.equal(migrated.daily.new.completedAt,null); assert.deepEqual(migrated.daily.new.bankPassed,[id]); assert.deepEqual(migrated.days,[1]); assert.equal(migrated.records[id].note,'keep');
});
test('blank or late mocks provide no timed readiness evidence and retries are not first attempts', () => {
 const e=engine(); let p=e.emptyProgress(); const mock=e.makeRun(p,'mock','all',65,130); mock.finishedAt=mock.endsAt!+1;
 mock.answers=Object.fromEntries(mock.ids.map(id=>[id,[1]])); p.history=[mock];
 let report=readinessReport(p,questions,domains); assert.equal(report.validTimedMocks,0); assert.equal(report.domains[0].firstAttempt.total,0);
 const run=e.makePracticeRunForIds(p,[questions[0].id]); run.answers[questions[0].id]=[0]; p=e.recordResponses(p,run,run.ids);
 const retry=e.makePracticeRunForIds(p,[questions[0].id]); retry.answers[questions[0].id]=[1]; p=e.recordResponses(p,retry,retry.ids);
 report=readinessReport(p,questions,domains); assert.equal(report.domains[0].firstAttempt.total,1); assert.equal(report.domains[0].firstAttempt.correct,0); assert.equal(report.domains[0].completion,1);
});

test('new run snapshots freeze answer keys across a content correction', () => {
 const e=engine(), p=e.emptyProgress(), run=e.makePracticeRunForIds(p,[questions[0].id]); run.answers[questions[0].id]=[1];
 const corrected=questions.map(q=>q.id===questions[0].id?{...q,correct:[0],options:['changed A','changed B']}:q);
 const next=createCertificationState(corrected,domains,56); const parsed=next.progressSchema.parse({...p,active:run});
 assert.equal(next.score(parsed.active!).correct,1); assert.equal(parsed.active!.questionSnapshots![questions[0].id].options[0],'A');
});
test('historical practice does not masquerade as a first unaided attempt after migration', () => {
 const e=engine();let p=e.emptyProgress(); const id=questions[0].id; p.records[id]={...e.emptyRecord(),attempts:4,correct:3};
 const run=e.makePracticeRunForIds(p,[id]);run.answers[id]=[1];p=e.recordResponses(p,run,[id]);
 assert.equal(readinessReport(p,questions,domains).domains[0].firstAttempt.total,0);
});
test('revised curriculum retains history but clears lesson check credit from previous content', () => {
 const e=engine(), p=e.emptyProgress(), id=questions[0].id;
 p.daily.same={step:4,runId:null,warmupAnswers:{[id]:[1]},decisions:{old:true},quizAttempts:{[id]:1},quizPassed:[id],bankPassed:[id],completedAt:123,contentVersion:'v1'};
 const migrated=migrateCurriculumProgress(p,[day('same',[id])],byId,'v2');
 assert.equal(migrated.daily.same.completedAt,null);assert.deepEqual(migrated.daily.same.quizPassed,[]);assert.equal(migrated.daily.same.historicalCompletedAt,123);
 assert.deepEqual(migrated.daily['same@v1'].quizPassed,[id]);
 assert.deepEqual(migrated.daily.same.warmupAnswers,{},'new content must not reuse a historical warmup as current recall');
 assert.deepEqual(migrated.daily['same@v1'].warmupAnswers,{[id]:[1]},'the original starting answer remains archived');
});

import { recallQuestion, recordQuizAnswer, recordWarmupAnswer, nextDailySession, dailyPracticeQuestions } from '../src/lib/certification/daily-progress';
test('a paired second mock review takes precedence after mock B is submitted', () => {
 const e=engine(), p=e.emptyProgress(); const days=[day('learning',[]),{...day('mock-a',[]),kind:'mock' as const},{...day('mock-review-a',[]),kind:'review' as const,mockId:'mock-a'},{...day('mock-b',[]),kind:'mock' as const},{...day('mock-review-b',[]),kind:'review' as const,mockId:'mock-b'}];
 p.daily['mock-a']={step:0,runId:null,warmupAnswers:{},decisions:{},quizAttempts:{},quizPassed:[],completedAt:1};p.daily['mock-review-a']={...p.daily['mock-a']};p.daily['mock-b']={...p.daily['mock-a']};
 assert.equal(nextDailySession(days,p).id,'mock-review-b');
});
test('daily retry completion retains first-attempt and aided evidence', () => {
 let p=engine().emptyProgress();const id=questions[0].id;
 p=recordQuizAnswer(p,'unit',id,false,{at:100,aided:true});p=recordQuizAnswer(p,'unit',id,true,{at:200});
 assert.deepEqual(p.daily.unit.quizPassed,[id]);assert.equal(p.evidence![id].firstCorrect,false);assert.equal(p.evidence![id].firstAided,true);assert.equal(p.evidence![id].attempts,2);
});
test('a successful later recall supersedes an old retry weakness and rotates the warmup', () => {
 const e=engine();let p=e.emptyProgress();const first={...day('first',[]),questions:questions.slice(0,2).map(q=>q.id)},next=day('next',[]);
 p=recordQuizAnswer(p,first.id,first.questions[0],false);p=recordQuizAnswer(p,first.id,first.questions[0],true);p.daily.first.completedAt=1;
 p=recordRecallResult(p,first.questions[0],true,{at:Date.now()});
 assert.equal(recallQuestion([first,next],next,p,byId),first.questions[1]);
});

import { completeDailySession } from '../src/lib/certification/daily-progress';
test('unreviewed lesson content cannot silently grant completion', () => {
 const blocked={...day('pending',[]),contentReady:false}; const p=completeDailySession(engine().emptyProgress(),blocked);assert.equal(p.daily.pending.completedAt,null);
});
test('a mixed assessment retains its identity and aid disclosure across a reload',()=>{
 const e=engine(),p=e.emptyProgress(),run={...e.makePracticeRunForIds(p,[questions[0].id]),assessmentKind:'mixed' as const,aidedIds:[questions[0].id]};
 const parsed=e.progressSchema.parse({...p,active:run});assert.equal(parsed.active!.assessmentKind,'mixed');assert.deepEqual(parsed.active!.aidedIds,run.aidedIds);
});

import { finishDailyBankBatch, nextDailyBankBatch } from '../src/lib/certification/daily-bank';
import { transferResumedBankCredit } from '../src/lib/certification/curriculum-progress';
test('finishing a preserved old daily run credits identical current bank items without new lesson completion',()=>{
 const e=engine(),id=questions[0].id,p=e.emptyProgress(),run=e.makePracticeRunForIds(p,[id]);run.answers[id]=[1];
 const units=[day('current',[id]),day('revised',[`${id}@v2`])];
 const migrated=migrateCurriculumProgress(p,units,byId,'v2');
 const next=transferResumedBankCredit(migrated,units,run,byId);
 assert.deepEqual(next.daily.current.bankPassed,[id]);assert.equal(next.daily.current.completedAt,null);
 assert.deepEqual(next.daily.current.quizPassed,[]);assert.deepEqual(next.daily.revised.bankPassed,[]);
});
test('all 125 assigned approved questions persist across batches with skipped and incorrect items unfinished',()=>{
 const e=engine(), unit=day('large',questions.slice(0,125).map(q=>q.id));let p=e.emptyProgress();
 const first=e.makePracticeRunForIds(p,nextDailyBankBatch(unit,p));first.answers[first.ids[0]]=[1];first.answers[first.ids[1]]=[0];
 p=e.progressSchema.parse(finishDailyBankBatch(p,unit,first,byId));assert.equal(p.daily.large.bankPassed!.length,1);assert.equal(p.daily.large.completedAt,null);
 let batches=0;while(nextDailyBankBatch(unit,p).length){const run=e.makePracticeRunForIds(p,nextDailyBankBatch(unit,p));run.answers=Object.fromEntries(run.ids.map(id=>[id,[1]]));p=e.progressSchema.parse(finishDailyBankBatch(p,unit,run,byId));assert.ok(++batches<10);}
 assert.equal(p.daily.large.bankPassed!.length,125);assert.ok(p.daily.large.completedAt);assert.equal(p.evidence![first.ids[1]].firstCorrect,false);
});
test('bank completion uses a resumed frozen key and never credits a newer revision by source id',()=>{
 const e=engine(),id=questions[0].id,unit=day('frozen',[id]),run=e.makePracticeRunForIds(e.emptyProgress(),[id]);run.answers[id]=[1];
 const changed={...byId,[id]:{...byId[id],correct:[0]}};const p=finishDailyBankBatch(e.emptyProgress(),unit,run,changed);
 assert.deepEqual(p.daily.frozen.bankPassed,[id]);assert.equal(nextDailyBankBatch(day('newer',[`${id}@v2`]),p).length,1);
});

test('timed evidence excludes assisted runs and questions no longer approved',()=>{
 const e=engine(),p=e.emptyProgress(),run=e.makeRun(p,'mock','all',65,130);run.answers=Object.fromEntries(run.ids.map(id=>[id,[1]]));run.finishedAt=run.startedAt+1000;run.aidedIds=[run.ids[0]];p.history=[run];
 assert.equal(readinessReport(p,questions,domains).validTimedMocks,0);
 run.aidedIds=[];assert.equal(readinessReport(p,questions.filter(q=>q.id!==run.ids[0]),domains).validTimedMocks,0);
});
test('readiness reports scored mixed scenarios separately from eventually completed practice',()=>{
 const e=engine(),p=e.emptyProgress(),run=e.makePracticeRunForIds(p,questions.slice(0,20).map(q=>q.id));run.assessmentKind='mixed';run.answers=Object.fromEntries(run.ids.map(id=>[id,[1]]));run.finishedAt=run.startedAt+1000;p.history=[run];
 const report=readinessReport(p,questions,domains);assert.equal(report.mixedAssessments.length,1);assert.equal(report.mixedAssessments[0].percent,100);assert.equal(report.studyTargetMet,false);
});

import { exemptMockReviewItems } from '../src/lib/certification/assessment';
test('retained history supports more than sixty completed sessions without discarding records',()=>{
 const e=engine(),p=e.emptyProgress();p.history=Array.from({length:61},()=>({...e.makePracticeRunForIds(p,[questions[0].id]),finishedAt:Date.now()}));
 assert.equal(e.progressSchema.parse(p).history.length,61);
});
test('quarantined review items require an explicit persisted reason instead of scoring the flawed key',()=>{
 const e=engine(),mock=e.makeRun(e.emptyProgress(),'mock','all',65,130);mock.answers=Object.fromEntries(mock.ids.slice(1).map(id=>[id,[1]]));mock.finishedAt=Date.now();
 let p=startMockReview(e.emptyProgress(),mock,byId);const id=mock.ids[0];assert.equal(mockReviewComplete(p,mock.id),false);
 assert.throws(()=>exemptMockReviewItems(p,mock.id,[{questionId:id,reason:''}]),/reason/i);
 p=e.progressSchema.parse(exemptMockReviewItems(p,mock.id,[{questionId:id,reason:'Quarantined: the supplied answer contradicts current AWS documentation.'}]));
 assert.equal(mockReviewComplete(p,mock.id),true);assert.deepEqual(p.mockReviews![mock.id].repairedIds,[]);assert.match(p.mockReviews![mock.id].exemptions![id],/Quarantined/);assert.deepEqual(nextMockReviewBatch(p,mock.id),[]);
});

import * as assessment from '../src/lib/certification/assessment';

test('deadline-enforced mocks keep real finish time and reject answer changes after expiry', () => {
 const e=engine(), p=e.emptyProgress(); let run=e.makeRun(p,'mock','all',65,130);
 assert.equal(run.deadlineEnforced,true);
 assert.equal(typeof assessment.answerRunQuestion,'function');
 for(const id of run.ids) run=assessment.answerRunQuestion(run,id,[1],run.startedAt+1000);
 const before=run;
 assert.equal(assessment.answerRunQuestion(run,run.ids[0],[0],run.endsAt!+1),before);
 run=assessment.finishRun(run,run.endsAt!+60_000);
 assert.equal(run.finishedAt,run.endsAt!+60_000,'do not backdate submissions');
 p.history=[e.progressSchema.parse({...p,active:run}).active!];
 assert.equal(readinessReport(p,questions,domains).validTimedMocks,1,'verified answers made within the timer survive suspended-browser auto submission');
 delete run.deadlineEnforced;
 assert.equal(readinessReport({...p,history:[run]},questions,domains).validTimedMocks,0,'legacy expired runs cannot prove deadline enforcement');
});

test('late mocks need every answer timestamp before the deadline and no future timestamp', () => {
 const e=engine(), p=e.emptyProgress(); let run=e.makeRun(p,'mock','all',65,130);
 for(const id of run.ids) run=assessment.answerRunQuestion(run,id,[1],run.startedAt+1000);
 run=assessment.finishRun(run,run.endsAt!+1);
 delete run.answerTimes![run.ids[0]];
 assert.equal(readinessReport({...p,history:[run]},questions,domains).validTimedMocks,0);
 run.answerTimes![run.ids[0]]=run.endsAt!+1;
 assert.equal(readinessReport({...p,history:[run]},questions,domains).validTimedMocks,0);
});

test('warmup recall supports answerable cards while full ongoing recall retains ordering questions', () => {
 const complex={...questions[0],id:'ordering',kind:'ordering' as const,correct:[0,1],conceptId:'ordering'};
 const simple={...questions[1],id:'simple',conceptId:'simple'};
 const bank=[complex,simple], localById=Object.fromEntries(bank.map(q=>[q.id,q]));
 const e=createCertificationState(bank,[{id:1,weight:100,mock:2}]), p=e.emptyProgress();
 const first=day('first',bank.map(q=>q.id)), next=day('next',[]);
 p.daily.first={step:7,runId:null,warmupAnswers:{},decisions:{},quizAttempts:{},quizPassed:[],completedAt:1};
 assert.equal(recallQuestion([first,next],next,p,localById),'simple');
 assert.ok(dailyPracticeQuestions([first,next],p,bank,localById,'ongoing').includes('ordering'));
});

test('a high mixed score does not meet readiness until all checkpoint mistakes are repaired',()=>{
 const e=engine();let p=e.emptyProgress();
 for(const q of questions) {
  p=assessment.recordQuestionEvidence(p,q.id,true,{at:1});
  p=recordRecallResult(p,q.id,true,{conceptId:q.conceptId,at:1});
  p=recordRecallResult(p,q.id,true,{conceptId:q.conceptId,at:86_400_001});
 }
 for(const label of ['mock-a','mock-b']) {
  const run=e.makeRun(p,'mock','all',65,130);run.mockId=label;run.answers=Object.fromEntries(run.ids.map(id=>[id,[1]]));run.finishedAt=run.startedAt+1000;
  p={...startMockReview(p,run,byId),history:[run,...p.history]};
 }
 const mixed=e.makePracticeRunForIds(p,questions.slice(0,20).map(q=>q.id));mixed.assessmentKind='mixed';mixed.answers=Object.fromEntries(mixed.ids.map(id=>[id,[1]]));mixed.answers[mixed.ids[0]]=[0];mixed.finishedAt=mixed.startedAt+1000;
 p={...startMockReview(p,mixed,byId),history:[mixed,...p.history]};
 assert.equal(readinessReport(p,questions,domains).studyTargetMet,false);
 const repair=e.makePracticeRunForIds(p,[mixed.ids[0]]);repair.answers[mixed.ids[0]]=[1];
 p=finishMockReviewBatch(p,mixed.id,repair,byId);
 assert.equal(readinessReport(p,questions,domains).studyTargetMet,true);
});
