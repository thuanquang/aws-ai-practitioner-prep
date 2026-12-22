import { test, expect, type Page } from '@playwright/test';
import { planUnits } from '../../src/lib/react/plan';

type Saved = { progress: null | Record<string, unknown>; revision: number; puts: number };

// In-memory progress service, so the browser flow never touches saved progress.
async function savedProgress(page: Page, initial: Saved['progress'] = null) {
  const saved: Saved = { progress: initial, revision: initial ? 1 : 0, puts: 0 };
  await page.route('**/api/react/progress', async route => {
    if (route.request().method() === 'PUT') {
      const body = route.request().postDataJSON();
      if (body.revision !== saved.revision) return route.fulfill({ status: 409, json: { error: 'Stale' } });
      saved.progress = body.progress; saved.revision++; saved.puts++;
      return route.fulfill({ json: { saved: true, revision: saved.revision } });
    }
    return route.fulfill({ json: { progress: saved.progress, revision: saved.revision, workspaceId: 'test-react' } });
  });
  return saved;
}
/** Everything ticked up to a unit, not including it. */
const doneBefore = (id: string) => planUnits.slice(0, planUnits.findIndex(unit => unit.id === id)).flatMap(unit => unit.tasks.map(task => task.id));
const progress = (patch: Record<string, unknown> = {}) => ({ plan: 1, checked: [], log: [], exercises: [], reviews: [], checkpoints: [], feedback: {}, ...patch });
async function open(page: Page) {
  await page.goto('/react');
  await expect(page.getByRole('status')).toHaveText('Saved');
}
const overflowing = (page: Page) => page.evaluate(() => [...document.querySelectorAll('body *')]
  .filter(el => el.getBoundingClientRect().right > window.innerWidth + 1 && !el.closest('pre, [role="region"][tabindex], table, .katex'))
  .map(el => `${el.tagName}.${el.className}: ${(el.textContent ?? '').slice(0, 40)}`).slice(0, 5));

test('today shows day 1 in three parts, and ticking a task saves it', async ({ page }) => {
  const saved = await savedProgress(page);
  await open(page);
  await expect(page.getByRole('heading', { name: 'React, with an agent and without one' })).toBeVisible();
  const today = page.locator('#today');
  await expect(today.getByText('Day 1', { exact: true })).toBeVisible();
  await expect(today.getByRole('heading', { level: 4 })).toHaveText([/^Learn/u, /^By hand, no AI/u, /^With the agent/u]);
  await expect(today.getByText('Done when', { exact: true })).toHaveCount(planUnits[0].tasks.length);
  await today.getByRole('checkbox').first().check();
  await expect.poll(() => saved.progress?.checked).toEqual([planUnits[0].tasks[0].id]);
});

test('a start date and logged time update the progress panel', async ({ page }) => {
  const saved = await savedProgress(page);
  await open(page);
  await expect(page.getByText('Set a start date in Today to see your pace.')).toBeVisible();
  await page.getByRole('button', { name: 'Set start date' }).click();
  await expect(page.getByTestId('pace')).toContainText('Projected finish');
  const log = page.getByRole('form', { name: 'Log study time' });
  await log.getByLabel('Minutes').fill('90');
  await log.getByRole('button', { name: 'Add' }).click();
  await expect(page.getByTestId('hours-logged')).toContainText('1.5 h');
  await expect.poll(() => (saved.progress?.log as unknown[] | undefined)?.length).toBe(1);
  expect(saved.progress?.startDate).toMatch(/^\d{4}-\d{2}-\d{2}$/u);
});

test('finishing a day keeps it on screen to log and mark, until you move on', async ({ page }) => {
  await savedProgress(page);
  await open(page);
  const today = page.locator('#today');
  for (const box of await today.getByRole('checkbox').all()) await box.check();
  await expect(today.getByText('Day 1 is done.')).toBeVisible();
  await today.getByRole('button', { name: 'Go to Day 2' }).click();
  await expect(today.getByText('Day 2', { exact: true })).toBeVisible();
  await expect(today.getByText('Day 1 is done.')).toHaveCount(0);
});

test('a prediction opens in its task and is compared line by line', async ({ page }) => {
  await savedProgress(page);
  await open(page);
  const today = page.locator('#today');
  await today.getByRole('button', { name: 'Open the prediction' }).click();
  await expect(today.getByRole('button', { name: 'Show what really happens' })).toBeDisabled();
  await today.getByLabel('Your prediction, one answer per line').fill('Essay 1\n23\n2 + 3');
  await today.getByRole('button', { name: 'Show what really happens' }).click();
  const answers = today.getByRole('list', { name: 'What really happens' });
  await expect(answers.getByRole('listitem')).toHaveCount(3);
  await expect(answers).toContainText('You wrote: 23');
  await expect(today.getByText('2 of 3 match exactly.')).toBeVisible();
});

test('a lesson opens inside its day and can be marked', async ({ page }) => {
  const saved = await savedProgress(page);
  await open(page);
  await page.locator('#plan').getByRole('button', { name: /^Day 2\b/u }).click();
  const day = page.locator('#unit-d02');
  await day.getByRole('button', { name: 'Open the lesson' }).click();
  await expect(day.getByText('The problem', { exact: true })).toBeVisible();
  await day.getByText('Show the answer').first().click();
  await day.getByRole('group', { name: 'How this lesson went' }).getByRole('button', { name: 'Took longer than 10 min' }).click();
  await expect.poll(() => saved.progress?.feedback).toEqual({ 'rx-read-code': { longer: true } });
  await expect(page.locator('#lessons').getByText('Took longer')).toBeVisible();
});

test('a due exercise opens from Today, keeps its solution closed, and returns after a good try', async ({ page }) => {
  const saved = await savedProgress(page, progress({ checked: doneBefore('d10') }));
  await open(page);
  await page.locator('#today').getByRole('link', { name: '1. The average of the passing scores' }).click();
  const card = page.locator('#exercise-average-passing');
  await expect(card.getByText(/It gives back the average/u)).toBeVisible();
  await expect(card.getByText('let count = 0;')).toBeHidden();
  await card.getByRole('button', { name: 'Start the clock · 8 min' }).click();
  await expect(card.getByRole('timer')).toHaveText('0:01');
  await card.getByRole('button', { name: 'Stop the clock' }).click();
  await expect(card.getByLabel('Minutes it took')).toHaveValue('1');
  await card.getByLabel('Minutes it took').fill('7');
  await card.getByRole('button', { name: 'Done alone' }).click();
  await expect(card.getByText('Alone, in time')).toBeVisible();
  await expect(card.getByText('Back on day 13')).toBeVisible();
  await expect.poll(() => saved.progress?.exercises).toMatchObject([{ exerciseId: 'average-passing', day: 10, minutes: 7, clean: true }]);
  await card.getByLabel('Minutes it took').fill('20');
  await card.getByRole('button', { name: 'Needed help' }).click();
  await expect(card.getByText('Back on day 11')).toBeVisible();
});

test('a review round hides its bugs until you ask, and missed ones come back', async ({ page }) => {
  const saved = await savedProgress(page, progress({ checked: doneBefore('d07') }));
  await open(page);
  await page.locator('#today').getByRole('link', { name: 'Open the review round' }).click();
  const round = page.locator('#round-1');
  await expect(round.getByText('What it wrote')).toBeVisible();
  await expect(round.getByText('Wrong boundary')).toHaveCount(0);
  await round.getByLabel('3. Your notes').fill('Line 4: 50 is missing');
  await round.getByRole('button', { name: 'Open the answer key' }).click();
  await round.getByRole('checkbox', { name: /^Wrong boundary/u }).check();
  await round.getByLabel('False alarms').fill('2');
  await round.getByRole('button', { name: 'Save: 1 of 3 found' }).click();
  await expect.poll(() => saved.progress?.reviews).toMatchObject([{ roundId: 'round-1', found: ['edge'], falseAlarms: 2 }]);
  const missed = page.locator('#rounds').getByRole('list', { name: 'Bug types you missed' });
  await expect(missed.getByRole('listitem')).toHaveCount(2);
  await missed.getByRole('listitem').filter({ hasText: 'Changed the original' }).getByRole('button', { name: 'Found it now' }).click();
  await expect(missed.getByRole('listitem')).toHaveCount(1);
  await expect(missed).toContainText('Result thrown away');
});

test('a checkpoint gives its decision when every part has a result', async ({ page }) => {
  const saved = await savedProgress(page, progress({ checked: doneBefore('d14') }));
  await open(page);
  await page.locator('#today').getByRole('link', { name: 'Open Checkpoint 1' }).click();
  const checkpoint = page.locator('#cp-1');
  const results = checkpoint.getByRole('group', { name: /^Result:/u });
  await expect(results).toHaveCount(5);
  for (let index = 0; index < 4; index++) await results.nth(index).getByRole('button', { name: index === 1 ? 'Not yet' : 'Passed' }).click();
  await expect(checkpoint.getByText('4 of 5 recorded.')).toBeVisible();
  await results.nth(4).getByRole('button', { name: 'Passed' }).click();
  await expect(checkpoint.getByText('3 of 4 passed.')).toBeVisible();
  await expect(checkpoint.getByText(/Repeat the day that taught the part you missed/u)).toBeVisible();
  // Pressing the other button corrects today's result, and a note is kept with it.
  await results.nth(1).getByRole('button', { name: 'Passed' }).click();
  await expect(checkpoint.getByText(/Move to 90 minutes a day/u)).toBeVisible();
  await checkpoint.getByLabel('Note (optional)').first().fill('12 minutes');
  await expect.poll(() => (saved.progress?.checkpoints as unknown[] | undefined)?.length).toBe(5);
  await expect.poll(() => JSON.stringify(saved.progress?.checkpoints)).toContain('12 minutes');
});

test('a week shows a typical day, and prompts and setup can be copied', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await savedProgress(page, progress({ checked: doneBefore('w09') }));
  await open(page);
  await expect(page.locator('#today').getByText('A typical study day this week')).toBeVisible();
  await expect(page.locator('#today').getByText(/About 35 min learning, 20 min by hand and 35 min with the agent/u)).toBeVisible();
  await page.locator('#prompt-plan-first').getByRole('button', { name: 'Copy' }).click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('Wait for my approval before you edit.');
  const setup = page.locator('#setup');
  await expect(setup).toContainText('npm create vite@latest app');
  await setup.getByRole('button', { name: 'Copy' }).nth(1).click();
  expect((await page.evaluate(() => navigator.clipboard.readText())).split(/\r?\n/u)[0]).toBe('import react from "@vitejs/plugin-react";');
});

test('a catch-up day comes after day 7 and is not a study day', async ({ page }) => {
  await savedProgress(page, progress({ startDate: '2026-12-28', checked: doneBefore('c01') }));
  await open(page);
  await expect(page.locator('#today').getByText('Catch-up day 1', { exact: true })).toBeVisible();
  await expect(page.getByLabel('Progress').getByText('7 / 168')).toBeVisible();
});

test('the selector lists all five tracks, and the page fits a phone screen', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await savedProgress(page, progress({ checked: doneBefore('d41'), reviews: [{ id: 'r00001', roundId: 'round-1', date: '2027-01-03', found: [], falseAlarms: 0 }] }));
  await open(page);
  const selector = page.getByLabel('Certification', { exact: true });
  await expect(selector).toHaveValue('react');
  await expect(selector.locator('option')).toHaveText([
    'AI Practitioner · AIF-C01', 'Solutions Architect · SAA-C03', 'Interview · OPSWAT', 'French · A0→B1', 'React · Agent-first',
  ]);
  // The widest things on the page: a lesson with code, a prediction, an exercise, an open answer key and a checkpoint.
  await page.locator('#today').getByRole('button', { name: 'Open the lesson' }).click();
  await page.locator('#hand').getByRole('button', { name: /^9\. / }).click();
  for (const summary of await page.locator('#exercise-comment-form summary').all()) await summary.click();
  await page.locator('#round-6').getByRole('button', { name: /^Round 6/u }).click();
  await page.locator('#round-6').getByRole('button', { name: 'Open the answer key' }).click();
  await page.locator('#round-6').getByText('The repaired code').click();
  await page.locator('#cp-2').getByRole('button', { name: /^Checkpoint 2/u }).click();
  await page.locator('#prompt-plan-first').getByText('Read the prompt').click();
  expect(await overflowing(page)).toEqual([]);
});

test('every other track can open the React course', async ({ page }) => {
  await savedProgress(page);
  for (const path of ['/certification', '/interview', '/french']) {
    await page.goto(path);
    await expect(page.getByLabel('Certification', { exact: true }).locator('option', { hasText: 'React · Agent-first' })).toHaveCount(1);
  }
});

test('the page loads light: math, French recordings and lessons come only with a lesson', async ({ page }) => {
  await savedProgress(page, progress({ checked: doneBefore('d41') }));
  const scripts: Promise<string>[] = [];
  page.on('response', response => { if (response.request().resourceType() === 'script') scripts.push(response.text().catch(() => '')); });
  const heavy = async () => { const code = (await Promise.all(scripts)).join('\n'); return ['KaTeX parse error', 'Lingua Libre', 'Question 1: does anything get'].filter(marker => code.includes(marker)); };
  await open(page);
  await expect(page.locator('#resources')).toBeVisible();
  expect(await heavy()).toEqual([]);
  await page.locator('#today').getByRole('button', { name: 'Open the lesson' }).click();
  await expect(page.locator('#today').getByRole('heading', { name: /^Question 1/u })).toBeVisible();
  // Proves that the three marks above would have been found.
  expect(await heavy()).toHaveLength(3);
});

test('a lesson that cannot be downloaded says so, and the page keeps working', async ({ page }) => {
  await savedProgress(page, progress({ checked: doneBefore('d41') }));
  await open(page);
  await expect(page.locator('#resources')).toBeVisible();
  await page.route('**/_next/static/**', route => route.abort());
  await page.locator('#today').getByRole('button', { name: 'Open the lesson' }).click();
  await expect(page.locator('#today').getByRole('alert')).toContainText('The lesson did not load');
  await page.locator('#today').getByRole('checkbox').first().check();
  await expect(page.locator('#today').getByRole('checkbox').first()).toBeChecked();
});

test('nothing jumps while saved progress loads, for a new or a returning learner', async ({ page }) => {
  await page.addInitScript({ content: `window.shift = 0; new PerformanceObserver(list => { for (const entry of list.getEntries()) if (!entry.hadRecentInput) window.shift += entry.value; }).observe({ type: 'layout-shift', buffered: true });` });
  for (const saved of [null, progress({ startDate: '2026-12-01', checked: doneBefore('d14') })]) {
    await page.unrouteAll();
    await page.route('**/api/react/progress', async route => {
      await new Promise(resolve => setTimeout(resolve, 700));
      await route.fulfill({ json: { progress: saved, revision: 1, workspaceId: 'test-react' } });
    });
    await page.goto('/react');
    await expect(page.getByText('Loading your plan')).toBeVisible();
    await expect(page.locator('#today').getByText(saved ? 'Day 14' : 'Day 1', { exact: true })).toBeVisible();
    await expect(page.locator('#resources')).toBeVisible();
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => (window as unknown as { shift: number }).shift)).toBeLessThan(0.05);
  }
});

test('when saved progress cannot load, the plan is still there to read, and a link to a section still works', async ({ page }) => {
  await page.route('**/api/react/progress', route => route.fulfill({ status: 503, json: { error: 'Unavailable' } }));
  await page.goto('/react#resources');
  await expect(page.getByRole('status').first()).toContainText('Retry');
  await expect(page.locator('#today').getByText('Day 1', { exact: true })).toBeVisible();
  await expect(page.locator('#today').getByRole('checkbox').first()).toBeDisabled();
  await expect(page.locator('#resources').getByRole('heading', { name: 'Resources' })).toBeInViewport();
});
