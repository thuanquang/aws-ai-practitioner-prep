import { test, expect } from '@playwright/test';
import { tracks } from '../../src/lib/certification/tracks';
import { buildDailyCurriculum } from '../../src/lib/certification/daily';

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
