import test from 'node:test';
import assert from 'node:assert/strict';
import { legacyTracks } from '../src/lib/certification/tracks';
import type { DailySession } from '../src/lib/certification/daily';
import { assessmentForReview, completeAssessmentReview, prepareAssessmentReview } from '../src/lib/certification/assessment-review';
import { nextMockReviewBatch } from '../src/lib/certification/assessment';

const track = legacyTracks.saa;
const review = (id: string, mockId?: string): DailySession => ({id, mockId, kind:'review', title:id, objective:'Review all errors', minutes:60, lessonIds:[],topicIds:[],questions:[],example:'',resources:[]});

test('checkpoint repair and mock A never pick newer mock B mistakes', () => {
  const progress = track.state.emptyProgress();
  const checkpoint = track.state.makePracticeRunForIds(progress,track.questions.slice(0,20).map(q=>q.id));
  checkpoint.assessmentKind='mixed'; checkpoint.finishedAt=checkpoint.startedAt+1000;
  const a=track.state.makeRun(progress,'mock','all',65,130); a.mockId='mock-a';a.finishedAt=a.startedAt+1000;
  const b={...a,id:'49837182-e7e9-4cce-94bf-a46547b3b80e',mockId:'mock-b'};
  progress.history=[b,a,checkpoint];
  assert.equal(assessmentForReview(review('checkpoint-repair'),progress)?.id,checkpoint.id);
  assert.equal(assessmentForReview(review('mock-review-a','mock-a'),progress)?.id,a.id);
  const prepared=prepareAssessmentReview(progress,checkpoint,track);
  assert.equal(nextMockReviewBatch(prepared,checkpoint.id).length,20);
});

test('a perfect unflagged assessment can finish its review without inventing a repair run',()=>{
  const progress=track.state.emptyProgress(),run=track.state.makeRun(progress,'mock','all',65,130);
  run.finishedAt=run.startedAt+1000;run.answers=Object.fromEntries(run.ids.map(id=>[id,track.questionById[id].correct]));
  const prepared=prepareAssessmentReview(progress,run,track);
  assert.equal(nextMockReviewBatch(prepared,run.id).length,0);
  const complete=completeAssessmentReview(prepared,review('mock-review-a','mock-a'),run);
  assert.ok(complete.daily['mock-review-a'].completedAt);
  assert.equal(complete.history.length,0);
});

test('known flawed historical answers are explicitly exempted with audit reasons and preserved',()=>{
  const progress=track.state.emptyProgress(),run=track.state.makeRun(progress,'mock','all',65,130);
  run.finishedAt=run.startedAt+1000;progress.history=[run];
  const id=run.ids[0];
  const reviewedTrack={...track,curriculum:{version:'test',units:[],originals:[],coverage:[],placements:[{
    id,version:'v2',status:'corrected' as const,primaryDayId:'unit',testedConcepts:[],prerequisites:[],sections:[],rationale:'The original timing guarantee was unsupported by the service documentation.',distractorDistinctions:'Use the documented timing range.',sources:[],placementReviewed:true,answerReviewed:true,teachingReviewed:true,
  }]}};
  const prepared=prepareAssessmentReview(progress,run,reviewedTrack);
  assert.match(prepared.mockReviews![run.id].exemptions![id],/Historical version replaced.*unsupported/);
  assert.ok(!nextMockReviewBatch(prepared,run.id).includes(id));
  assert.deepEqual(prepared.history,progress.history);
  assert.equal(completeAssessmentReview(prepared,review('mock-review-a'),run).daily['mock-review-a'].completedAt,null);
});

test('exam-style practice excludes guided explanations unless that source is explicitly requested',()=>{
  assert.ok(track.state.bankQuestions('all').every(question=>question.source!=='guided-lesson'));
  assert.ok(track.state.bankQuestions('guided-lesson').length>0);
});

import {nextDailySession} from '../src/lib/certification/daily-progress';

test('repeated mock labels retain the oldest unfinished queue and recommendation until every run is repaired',()=>{
 const p=track.state.emptyProgress();
 const a=track.state.makeRun(p,'mock','all',65,130);a.mockId='mock-a';a.finishedAt=a.startedAt+1000;
 const b={...a,id:'b72b19d5-5692-41a9-80b1-e2d57747ce95',finishedAt:a.finishedAt+1000};
 p.history=[b,a];
 const day=review('mock-review-a','mock-a');
 p.daily[day.id]={step:1,runId:null,warmupAnswers:{},decisions:{},quizAttempts:{},quizPassed:[],completedAt:1};
 let prepared=prepareAssessmentReview(prepareAssessmentReview(p,a,track),b,track);
 assert.equal(assessmentForReview(day,prepared)?.id,a.id);
 assert.equal(nextDailySession([{...day,id:'unfinished-lesson',kind:'learn'},day],prepared).id,day.id,'saved old-day completion must not hide a new review');
 prepared.mockReviews![a.id].repairedIds=[...a.ids];prepared.mockReviews![a.id].completedAt=2;
 assert.equal(completeAssessmentReview(prepared,day,a).daily[day.id].completedAt,null,'finishing one mock cannot clear another');
 assert.equal(assessmentForReview(day,prepared)?.id,b.id);
 prepared.mockReviews![b.id].repairedIds=[...b.ids];prepared.mockReviews![b.id].completedAt=3;
 assert.ok(completeAssessmentReview(prepared,day,b).daily[day.id].completedAt);
});
