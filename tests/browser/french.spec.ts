import { test, expect, type Page } from '@playwright/test';

type Saved = { progress: null | Record<string, unknown>; revision: number; puts: number };

// In-memory progress service, so the browser flow never touches saved progress.
async function savedProgress(page: Page, initial: Saved['progress'] = null) {
  const saved: Saved = { progress: initial, revision: initial ? 1 : 0, puts: 0 };
  await page.route('**/api/french/progress', async route => {
    if (route.request().method() === 'PUT') {
      const body = route.request().postDataJSON();
      if (body.revision !== saved.revision) return route.fulfill({ status: 409, json: { error: 'Stale' } });
      saved.progress = body.progress; saved.revision++; saved.puts++;
      return route.fulfill({ json: { saved: true, revision: saved.revision } });
    }
    return route.fulfill({ json: { progress: saved.progress, revision: saved.revision, workspaceId: 'test-french' } });
  });
  return saved;
}

test('today shows day 1, and ticking a task saves it', async ({ page }) => {
  const saved = await savedProgress(page);
  await page.goto('/french');
  await expect(page.getByRole('heading', { name: 'French, from zero to B1' })).toBeVisible();
  await expect(page.getByRole('status')).toHaveText('Saved');
  const today = page.locator('#today');
  await expect(today.getByText('Day 1', { exact: true })).toBeVisible();
  // Each task bounds the work: what to do, what to skip, and when to stop.
  const alphabet = today.locator('li', { hasText: 'Lawless French: the alphabet and the accents' });
  await expect(alphabet.getByText('Do', { exact: true })).toBeVisible();
  await expect(alphabet.getByText(/All 26 letters: play each of the 27 clips/)).toBeVisible();
  await expect(alphabet.getByText(/Spelling with accents/)).toBeVisible();
  await expect(alphabet.getByText('Done when', { exact: true })).toBeVisible();
  await expect(today.getByText('New', { exact: true })).toBeVisible();
  await today.getByRole('checkbox').first().check();
  await expect.poll(() => saved.puts).toBeGreaterThan(0);
  expect(saved.progress?.checked).toEqual(['d01-anki']);
});

test('a start date and logged time update the progress panel', async ({ page }) => {
  const saved = await savedProgress(page);
  await page.goto('/french');
  await expect(page.getByRole('status')).toHaveText('Saved');
  await expect(page.getByText('Set a start date in Today to see your pace.')).toBeVisible();
  await page.getByRole('button', { name: 'Set start date' }).click();
  await expect(page.getByTestId('pace')).toContainText('On pace');
  const log = page.getByRole('form', { name: 'Log study time' });
  await log.getByLabel('Minutes').fill('90');
  await log.getByRole('button', { name: 'Add' }).click();
  await expect(page.getByTestId('hours-logged')).toContainText('1.5 h');
  await expect.poll(() => (saved.progress?.log as unknown[] | undefined)?.length).toBe(1);
  expect(saved.progress?.startDate).toMatch(/^\d{4}-\d{2}-\d{2}$/u);
});

test('finishing a day keeps it on screen to log and mark, until you move on', async ({ page }) => {
  const saved = await savedProgress(page);
  await page.goto('/french');
  await expect(page.getByRole('status')).toHaveText('Saved');
  const today = page.locator('#today');
  const boxes = today.getByRole('checkbox');
  const count = await boxes.count();
  for (let i = 0; i < count; i++) await boxes.nth(i).check();
  await expect(today.getByText('Day 1 is done.')).toBeVisible();
  await expect(today.getByText('Day 1', { exact: true })).toBeVisible();
  await expect.poll(() => (saved.progress?.checked as string[] | undefined)?.every(id => id.startsWith('d01-'))).toBe(true);
  await today.getByRole('button', { name: 'Go to Day 2' }).click();
  await expect(today.getByText('Day 2', { exact: true })).toBeVisible();
  await expect(today.getByText('Day 1 is done.')).toHaveCount(0);
});

test('an in-app lesson opens inside its day and can be marked', async ({ page }) => {
  const saved = await savedProgress(page);
  await page.goto('/french');
  await expect(page.getByRole('status')).toHaveText('Saved');
  await page.locator('#plan').getByRole('button', { name: /^Day 2\b/u }).click();
  await page.locator('#unit-d02').getByRole('button', { name: 'Open the lesson' }).click();
  const lesson = page.locator('#unit-d02');
  await expect(lesson.getByText('The problem', { exact: true })).toBeVisible();
  await lesson.getByText('Show the answer').first().click();
  await lesson.getByRole('group', { name: 'How this lesson went' }).getByRole('button', { name: 'Took longer than 40 min' }).click();
  await expect.poll(() => JSON.stringify(saved.progress?.feedback)).toBe(JSON.stringify({ 'fr-sounds-vowels': { longer: true } }));
  await expect(page.getByRole('button', { name: 'Copy for Claude' })).toBeVisible();
});

test('French words in a lesson have a button that plays their recording', async ({ page }) => {
  await savedProgress(page);
  await page.goto('/french');
  await expect(page.getByRole('status')).toHaveText('Saved');
  await page.locator('#plan').getByRole('button', { name: /^Day 2\b/u }).click();
  const day = page.locator('#unit-d02');
  await day.getByRole('button', { name: 'Open the lesson' }).click();
  const hear = day.getByRole('button', { name: /^Hear "rue"\. Recorded by .+, Lingua Libre/u }).first();
  await expect(hear).toBeVisible();
  const request = page.waitForRequest(/\/audio\/fr\/[0-9a-z]+\.mp3$/u);
  await hear.click();
  expect((await request).url()).toMatch(/\/audio\/fr\//u);
  // A button inside a checkbox label would tick the box, so titles get none.
  await expect(page.locator('label .say-button')).toHaveCount(0);
});

test('the ear test plays a voice, says which word it was, and scores the round', async ({ page }) => {
  await savedProgress(page);
  await page.goto('/french');
  await expect(page.getByRole('status')).toHaveText('Saved');
  const ear = page.locator('#ear');
  const clip = page.waitForRequest(/fr-ear\/[0-9a-z]+\.mp3$|upload\.wikimedia\.org.+\.mp3$/u);
  await ear.getByRole('button', { name: 'Start: 12 words' }).click();
  await clip;
  for (let i = 0; i < 12; i++) {
    await expect(ear.getByText(`Word ${i + 1} of 12`)).toBeVisible();
    await ear.getByRole('group', { name: 'Which word did you hear?' }).getByRole('button').first().click();
    await expect(ear.getByText(/^Right\.$|^It was « .+ »\.$/u)).toBeVisible();
    await ear.getByRole('button', { name: i === 11 ? 'See your score' : 'Next word' }).click();
  }
  await expect(ear.getByText(/^\d+ of 12: /u)).toBeVisible();
});

test('interview answers grow with the level and give a prompt to copy', async ({ page }) => {
  await savedProgress(page);
  await page.goto('/french');
  const answers = page.locator('#answers');
  await expect(answers.getByText('Pouvez-vous vous présenter ?', { exact: true })).toBeVisible();
  await expect(answers.getByText('Add at B1')).toHaveCount(0);
  await answers.getByRole('combobox').selectOption('B1');
  await expect(answers.getByText('Add at B1').first()).toBeVisible();
  await expect(answers.getByRole('button', { name: /^Copy the drill prompt/u })).toHaveCount(8);
});

test('progress from the old plan stays done, and a catch-up day comes after day 7', async ({ page }) => {
  const day = (n: number, ids: string[]) => ids.map(id => id.startsWith('fr-') ? id : `d0${n}-${id}`);
  const checked = [1, 2, 3, 4, 5, 6, 7].flatMap(n => day(n, ['anki', ({ 2: 'fr-sounds-vowels', 3: 'fr-numbers-small', 4: 'fr-sounds-nasals', 6: 'fr-sounds-r-silent' } as Record<number, string>)[n] ?? 'sounds', 'course', 'listen']));
  await savedProgress(page, { checked, log: [], cando: {}, mocks: [], feedback: {} });
  await page.goto('/french');
  await expect(page.getByRole('status')).toHaveText('Saved');
  const today = page.locator('#today');
  await expect(today.getByText('Catch-up day 1', { exact: true })).toBeVisible();
  await today.getByRole('button', { name: 'Tick the whole catch-up day' }).click();
  await today.getByRole('button', { name: 'Go to Day 8' }).click();
  await expect(today.getByText('Day 8', { exact: true })).toBeVisible();
});

test('mock scores show pass or not yet, with the per-skill minimum', async ({ page }) => {
  const saved = await savedProgress(page);
  await page.goto('/french');
  await expect(page.getByRole('status')).toHaveText('Saved');
  const form = page.getByRole('form', { name: 'Scores for Official DELF B1 sample 1' });
  await form.getByLabel('Listening /25').fill('4.5');
  await form.getByLabel('Reading /25').fill('20');
  await form.getByLabel('Writing /25').fill('15');
  await form.getByLabel('Speaking /25').fill('15');
  await form.getByRole('button', { name: 'Save scores' }).click();
  const results = page.getByRole('list', { name: 'Official DELF B1 sample 1 results' });
  await expect(results).toContainText('54.5/100 · Not yet');
  await expect(results).toContainText('Below 5: listening');
  await expect.poll(() => (saved.progress?.mocks as unknown[] | undefined)?.length).toBe(1);
});

test('can-do ratings save, and the coach explains when it is unavailable', async ({ page }) => {
  const saved = await savedProgress(page);
  await page.route('**/api/french/coach', route => route.fulfill({ status: 503, json: { error: 'The coach is unavailable right now. The voice-practice prompts below still work in ChatGPT or Gemini.' } }));
  await page.goto('/french');
  await expect(page.getByRole('status')).toHaveText('Saved');
  await page.locator('#checkpoint-cd-trial summary').click();
  await page.locator('#checkpoint-cd-trial').getByRole('button', { name: 'Yes' }).first().click();
  await expect.poll(() => JSON.stringify(saved.progress?.cando)).toBe(JSON.stringify({ 'trial-read-aloud': 'yes' }));

  const coach = page.locator('#coach');
  await coach.getByRole('textbox', { name: 'Message to the coach' }).fill('Je suis développeur.');
  await coach.getByRole('button', { name: 'Send' }).click();
  await expect(coach.getByRole('alert')).toContainText('voice-practice prompts');
  await expect(coach.getByRole('textbox', { name: 'Message to the coach' })).toHaveValue('Je suis développeur.');
  await expect(coach.getByText('Conversation partner', { exact: true })).toBeVisible();
});

test('the coach shows a reply in a role-play', async ({ page }) => {
  await savedProgress(page);
  await page.route('**/api/french/coach', async route => {
    const body = route.request().postDataJSON();
    expect(body).toMatchObject({ mode: 'roleplay', level: 'A1', scenario: 'self-intro' });
    return route.fulfill({ json: { text: 'Bonjour ! Comment vous appelez-vous ?\n\n---\n**Feedback:** No errors.' } });
  });
  await page.goto('/french');
  const coach = page.locator('#coach');
  await coach.getByRole('button', { name: 'Role-play' }).click();
  await coach.getByRole('button', { name: 'Start the role-play' }).click();
  await expect(coach.getByRole('list', { name: 'Conversation' })).toContainText('Comment vous appelez-vous');
});

test('the selector lists all five tracks, and the page fits a phone screen', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await savedProgress(page);
  await page.goto('/french');
  await expect(page.getByLabel('Certification', { exact: true })).toHaveValue('french');
  await expect(page.getByLabel('Certification', { exact: true }).locator('option')).toHaveText([
    'AI Practitioner · AIF-C01', 'Solutions Architect · SAA-C03', 'Interview · OPSWAT', 'French · A0→B1', 'React · Agent-first',
  ]);
  await expect(page.getByRole('status')).toHaveText('Saved');
  await page.locator('#plan').getByRole('button', { name: /^Day 2\b/u }).click();
  await page.locator('#ear').getByRole('button', { name: 'Start: 12 words' }).click();
  await page.locator('#unit-d02').getByRole('button', { name: 'Open the lesson' }).click();
  await expect(page.locator('#unit-d02').getByText('The problem', { exact: true })).toBeVisible();
  const overflow = await page.evaluate(() => [...document.querySelectorAll('body *')]
    .filter(el => el.getBoundingClientRect().right > window.innerWidth + 1 && !el.closest('pre, [role="region"][tabindex], table, .katex'))
    .map(el => `${el.tagName}.${el.className}: ${(el.textContent ?? '').slice(0, 40)}`).slice(0, 5));
  expect(overflow).toEqual([]);
});
