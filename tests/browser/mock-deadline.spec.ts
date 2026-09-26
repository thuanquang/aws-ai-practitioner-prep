import {test,expect} from '@playwright/test';
import {tracks} from '../../src/lib/certification/tracks';
import {expandProgress} from '../../src/lib/certification/progress-storage';
import type {Progress} from '../../src/lib/certification/state';

for (const enforced of [false,true]) test(`expired ${enforced?'timestamped':'legacy'} mock keeps actual submission time and conservative readiness`,async({page})=>{
 const track=tracks.saa;
 let progress:Progress={...track.state.emptyProgress(),curriculumVersion:track.curriculum!.version};
 const run=track.state.makeRun(progress,'mock','all',65,130);
 const deadline=Date.now()-60_000;
 run.startedAt=deadline-130*60_000;
 run.endsAt=deadline;
 run.mockId='mock-a';
 run.deadlineEnforced=enforced || undefined;
 run.answers=Object.fromEntries(run.ids.map(id=>[id,track.questionById[id].correct]));
 run.answerTimes=enforced?Object.fromEntries(run.ids.map(id=>[id,deadline-1000])):undefined;
 progress.active=run;
 progress.daily['mock-a']={step:0,runId:run.id,warmupAnswers:{},decisions:{},quizAttempts:{},quizPassed:[],completedAt:null};
 let revision=0;
 await page.route('**/api/certification/progress*',route=>{
  if(route.request().method()==='GET') return route.fulfill({json:{progress,revision,workspaceId:'isolated-deadline-review'}});
  progress=expandProgress(route.request().postDataJSON().progress) as Progress;
  return route.fulfill({json:{saved:true,revision:++revision}});
 });
 await page.goto('/certification/saa');
 await expect.poll(()=>progress.history.length).toBe(1);
 expect(progress.history[0].finishedAt).toBeGreaterThan(deadline);
 expect(progress.history[0].answers).toEqual(run.answers);
 await expect(page.getByText(new RegExp(`Complete timed mocks: ${enforced?1:0}`))).toBeVisible();
});
