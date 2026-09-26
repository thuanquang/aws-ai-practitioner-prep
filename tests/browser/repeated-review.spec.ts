import {test,expect} from '@playwright/test';
import {tracks} from '../../src/lib/certification/tracks';
import {expandProgress} from '../../src/lib/certification/progress-storage';
import type {Progress} from '../../src/lib/certification/state';

test('repeating mock A preserves and repairs every previous mistake queue',async({page})=>{
 const track=tracks.saa;
 let progress:Progress={...track.state.emptyProgress(),curriculumVersion:track.curriculum!.version};
 const first=track.state.makeRun(progress,'mock','all',65,130);
 const second=track.state.makeRun(progress,'mock','all',65,130);
 const missed1=first.ids.find(id=>track.questionById[id].kind==='single')!;
 const missed2=second.ids.find(id=>track.questionById[id].kind==='single'&&id!==missed1)!;
 for(const [run,missed] of [[first,missed1],[second,missed2]] as const) {
  run.mockId='mock-a';run.finishedAt=run.startedAt+1000;
  run.answers=Object.fromEntries(run.ids.map(id=>[id,id===missed?[]:track.questionById[id].correct]));
 }
 second.finishedAt=first.finishedAt!+1000;
 progress.history=[second,first];
 progress.daily['mock-review-a']={step:1,runId:null,warmupAnswers:{},decisions:{},quizAttempts:{},quizPassed:[],completedAt:1};
 let revision=0;
 await page.route('**/api/certification/progress*',route=>{
  if(route.request().method()==='GET') return route.fulfill({json:{progress,revision,workspaceId:'isolated-repeated-review'}});
  progress=expandProgress(route.request().postDataJSON().progress) as Progress;
  return route.fulfill({json:{saved:true,revision:++revision}});
 });
 await page.goto('/certification/saa');
 for(const [index,id] of [missed1,missed2].entries()) {
  await expect(page.getByRole('heading',{name:'Review every mistake from mock A',exact:true})).toBeVisible();
  await page.getByRole('button',{name:/Start targeted practice/}).click();
  const question=track.questionById[id];
  await expect(page.getByRole('heading',{name:question.prompt,exact:true})).toBeVisible();
  await page.getByText(question.options[question.correct[0]],{exact:true}).click();
  await page.getByRole('button',{name:'Check answer',exact:true}).click();
  await page.getByRole('button',{name:'Finish',exact:true}).click();
  await page.getByRole('button',{name:'Submit & review',exact:true}).click();
  if(index===0) await expect.poll(()=>progress.daily['mock-review-a'].completedAt).toBeNull();
 }
 await expect.poll(()=>progress.daily['mock-review-a'].completedAt).toBeGreaterThan(0);
 expect(progress.mockReviews![first.id].repairedIds).toEqual([missed1]);
 expect(progress.mockReviews![second.id].repairedIds).toEqual([missed2]);
});
