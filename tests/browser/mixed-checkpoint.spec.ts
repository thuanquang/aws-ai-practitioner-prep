import {test,expect} from '@playwright/test';
import {tracks} from '../../src/lib/certification/tracks';
test('75-minute mixed checkpoint hides help and sends every skipped question to its own repair queue',async({page})=>{
 const track=tracks.saa;let progress=track.state.emptyProgress(),revision=0;
 await page.route('**/api/certification/progress*',route=>{
   if(route.request().method()==='PUT'){progress=track.state.progressSchema.parse(route.request().postDataJSON().progress);revision++;return route.fulfill({json:{saved:true,revision}});}
   return route.fulfill({json:{progress,revision,workspaceId:'isolated-mixed-checkpoint'}});
 });
 await page.goto('/certification/saa');
 await page.getByRole('button',{name:/Mixed reasoning checkpoint/}).click();
 await page.getByRole('button',{name:'Start mixed checkpoint'}).click();
 await expect.poll(()=>progress.active?.ids.length).toBe(15);
 await expect(page.getByText('Mixed scenario · topic hidden')).toBeVisible();
 await expect(page.getByRole('button',{name:'Check answer',exact:true})).toHaveCount(0);
 await expect(page.getByText('Ask AI coach',{exact:true})).toHaveCount(0);
 await page.getByRole('button',{name:'Finish',exact:true}).click();
 await page.getByRole('button',{name:'Submit & review',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Repair and retrieve',exact:true})).toBeVisible();
 await expect(page.getByText('15 questions need review',{exact:false})).toBeVisible();
 await page.getByRole('button',{name:'Start targeted practice'}).click();
 await expect.poll(()=>progress.active?.assessmentKind).toBe('repair');
 expect(progress.active!.ids).toHaveLength(15);
});
