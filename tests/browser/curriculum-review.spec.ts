import { test, expect } from '@playwright/test';
import { tracks } from '../../src/lib/certification/tracks';
import { buildDailyCurriculum } from '../../src/lib/certification/daily';

test('practice counts only the approved bank and standalone integration avoids an empty-bank instruction', async ({page}) => {
  let writes = 0;
  await page.route('**/api/certification/progress*', route => {
    if (route.request().method() !== 'GET') writes++;
    return route.fulfill({json:{progress:null,revision:0,workspaceId:'isolated-release-copy'}});
  });
  for (const [path, count] of [['/certification',961],['/certification/saa',787]] as const) {
    await page.goto(path);
    await page.getByRole('button',{name:'Practice',exact:true}).click();
    await expect(page.getByLabel('Question source').locator('option:checked')).toHaveText(`All questions (${count})`);
  }
  await page.goto('/certification');
  await page.getByRole('button',{name:/91 Defend value, evaluation, safety, security and cost together/}).click();
  await expect(page.getByText('This integration session uses its own design exercise and end check.')).toBeVisible();
  await expect(page.getByText('Finish with all 0', {exact:false})).toHaveCount(0);
  expect(writes).toBe(0);
});

test('mock repair exposes every missed and flagged question without changing real progress', async ({ page }) => {
  const track = tracks.saa;
  const p = track.state.emptyProgress();
  const mock = track.state.makeRun(p, 'mock', 'all', 65, 130);
  mock.finishedAt = mock.startedAt + 1000;
  mock.mockId = 'mock-a';
  // 16 wrong/unanswered plus a flagged correct question: all 17 need review.
  for (const id of mock.ids.slice(16)) mock.answers[id] = track.questionById[id].correct;
  mock.flags = [mock.ids[16]];
  p.history = [mock];
  let writes = 0;
  await page.route('**/api/certification/progress*', route => {
    if (route.request().method() !== 'GET') { writes++; return route.fulfill({json:{saved:true,revision:writes}}); }
    return route.fulfill({json:{progress:p,revision:0,workspaceId:'isolated-browser-review'}});
  });
  await page.goto('/certification/saa');
  const reviewDay = buildDailyCurriculum(track).find(d => d.kind === 'review' && d.mockId === 'mock-a')!;
  await page.getByRole('button', {name: new RegExp(reviewDay.title)}).first().click();
  await expect(page.getByText('17 questions need review', {exact:false})).toBeVisible();
  await expect(page.getByText(track.questionById[mock.ids[15]].prompt, {exact:true})).toBeVisible();
  await expect(page.getByText(track.questionById[mock.ids[16]].prompt, {exact:true})).toBeVisible();
  expect(writes).toBe(0);
});
