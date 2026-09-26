import { test, expect } from '@playwright/test';
import { tracks } from '../../src/lib/certification/tracks';
import { buildDailyCurriculum } from '../../src/lib/certification/daily';
import { recallQuestion } from '../../src/lib/certification/daily-progress';

test('one warmup recall stays pinned after answering and reloading with other overdue ideas',async({page})=>{
 const track=tracks.saa,days=buildDailyCurriculum(track),day=days[2];
 let progress={...track.state.emptyProgress(),curriculumVersion:track.curriculum!.version};
 const record=()=>({step:0,runId:null,warmupAnswers:{},decisions:{},quizAttempts:{},quizPassed:[],completedAt:null});
 for(const earlier of days.slice(0,2)) progress.daily[earlier.id]={...record(),completedAt:1,contentVersion:earlier.revision};
 progress.daily[day.id]={...record(),step:1,contentVersion:day.revision,warmupAnswers:Object.fromEntries(day.warmupQuestions!.map(id=>[id,track.questionById[id].correct]))};
 const recallId=recallQuestion(days,day,progress,track.questionById)!;
 const question=track.questionById[recallId];
 let revision=0;
 await page.route('**/api/certification/progress*',route=>{
   if(route.request().method()==='PUT'){const body=route.request().postDataJSON();progress=track.state.progressSchema.parse(body.progress) as typeof progress;revision++;return route.fulfill({json:{saved:true,revision}});}
   return route.fulfill({json:{progress,revision,workspaceId:'isolated-pinned-recall'}});
 });
 await page.goto('/certification/saa');
 const card=page.getByText('Earlier idea',{exact:true}).locator('..');
 for(const answer of question.correct) await card.getByRole('button',{name:question.options[answer],exact:true}).click();
 await card.getByRole('button',{name:'Check answer'}).click();
 await expect(page.getByRole('button',{name:'Continue to lesson'})).toBeEnabled();
 await expect.poll(()=>progress.daily[day.id].warmupRecallId).toBe(recallId);
 await page.reload();
 await expect(page.getByText('Earlier idea',{exact:true}).locator('..').getByRole('heading')).toHaveText(question.prompt);
 await expect(page.getByRole('button',{name:'Continue to lesson'})).toBeEnabled();
});
