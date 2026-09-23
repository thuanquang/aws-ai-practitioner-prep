import { test, expect, type Page } from '@playwright/test';
import { tracks } from '../../src/lib/certification/tracks';
import { workspaceId } from '../../src/lib/workspace';
import type { Progress } from '../../src/lib/certification/state';

// In-memory progress service exercises the complete browser save flow without
// changing the learner's real answers or using a configured AI account.
async function savedWorkspace(page: Page) {
  const saved: Record<string, { progress: Progress | null; revision: number }> = {
    aif: { progress: null, revision: 0 }, saa: { progress: null, revision: 0 },
  };
  await page.route('**/api/certification/progress*', async route => {
    const id = new URL(route.request().url()).searchParams.get('track') === 'saa' ? 'saa' : 'aif';
    const item = saved[id];
    if (route.request().method() === 'PUT') {
      const body = route.request().postDataJSON();
      const parsed = tracks[id].state.progressSchema.safeParse(body.progress);
      if (!parsed.success) return route.fulfill({ status: 400, json: { error: 'Invalid progress' } });
      if (body.revision !== item.revision) return route.fulfill({ status: 409, json: { error: 'Stale' } });
      item.progress = parsed.data; item.revision++;
      return route.fulfill({ json: { saved: true, revision: item.revision } });
    }
    return route.fulfill({ json: { ...item, workspaceId: workspaceId(id) } });
  });
  return saved;
}

test('SAA course, quick checks, study plan, download and track switching preserve independent progress', async ({ page }) => {
  const saved = await savedWorkspace(page);
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('/certification/saa');
  await expect(page.getByRole('heading', { name: 'What will you practice?' })).toBeVisible();
  await expect(page.getByLabel('Certification', { exact: true })).toHaveValue('saa');
  await page.getByRole('button', { name: 'Question bank', exact: true }).click();
  await expect(page.getByLabel('Question source', { exact: true })).toContainText('All questions (779)');
  await page.getByLabel('Question source', { exact: true }).selectOption('saa-certsafari');
  await expect(page.getByLabel('Question source', { exact: true })).toContainText('CertSafari · SAA-C03 practice (349)');
  await page.getByRole('button', { name: 'Video course', exact: true }).click();
  const lesson = tracks.saa.courseLessons[0];
  await expect(page.getByRole('heading', { name: lesson.title, exact: true })).toBeVisible();
  await page.getByRole('button', { name: lesson.check.options[lesson.check.answer], exact: false }).click();
  await expect(page.getByText(lesson.check.why, { exact: false })).toBeVisible();
  // Immediate navigation must flush a pending quick-check save.
  await page.getByLabel('Certification', { exact: true }).selectOption('aif');
  await expect(page).toHaveURL(/\/certification$/);
  await expect(page.getByRole('heading', { name: 'What will you practice?' })).toBeVisible();
  expect(saved.saa.progress?.course[lesson.id]).toBe(lesson.check.answer);
  expect(saved.aif.progress).toBeNull();
  await page.getByLabel('Certification', { exact: true }).selectOption('saa');
  await expect(page).toHaveURL(/\/certification\/saa$/);
  await expect(page.getByRole('heading', { name: 'What will you practice?' })).toBeVisible();
  await page.getByRole('button', { name: '28-day plan', exact: true }).click();
  const last = tracks.saa.roadmap.at(-1)!;
  await page.getByRole('button', { name: new RegExp(last.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')) }).click();
  await page.getByRole('button', { name: 'Mark complete', exact: true }).click();
  await expect.poll(() => saved.saa.progress?.days).toContain(28);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'What will you practice?' })).toBeVisible();
  expect(saved.saa.progress?.course[lesson.id]).toBe(lesson.check.answer);
  await page.getByRole('button', { name: 'Resources', exact: true }).click();
  const download = page.waitForEvent('download');
  await page.getByRole('link', { name: 'Full guide', exact: true }).click();
  expect((await download).suggestedFilename()).toBe('aws-solutions-architect-associate-study-guide.md');
  expect(errors).toEqual([]);
});

test('SAA practice saves explanations, notes and bookmarks; mock hides help and survives reload', async ({ page }) => {
  const saved = await savedWorkspace(page);
  await page.goto('/certification/saa');
  await page.getByRole('button', { name: 'Try a 5-question sample' }).click();
  await expect.poll(() => saved.saa.progress?.active?.ids.length).toBe(5);
  const run = saved.saa.progress!.active!;
  const question = tracks.saa.questionById[run.ids[0]];
  for (const index of question.correct) await page.getByText(question.options[index], { exact: true }).click();
  await page.getByRole('button', { name: 'Check answer', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Correct', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Save question', exact: true }).click();
  await page.getByRole('button', { name: 'My notes', exact: true }).click();
  await page.getByLabel('Question notes').fill('Compare the resilience requirements.');
  await expect.poll(() => saved.saa.progress?.records[question.id]?.note).toBe('Compare the resilience requirements.');
  await page.reload();
  await expect(page.getByRole('heading', { name: question.prompt, exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Unsave question', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Finish', exact: true }).click();
  await page.getByRole('button', { name: 'Submit & review', exact: true }).click();
  await page.getByRole('button', { name: 'Practice', exact: true }).click();
  await page.getByRole('button', { name: 'Timed mock', exact: true }).click();
  await expect(page.getByText(/^130\s+minutes$/)).toBeVisible();
  await page.getByRole('button', { name: 'Start mock', exact: false }).click();
  await expect.poll(() => saved.saa.progress?.active?.ids.length).toBe(65);
  const endsAt = saved.saa.progress!.active!.endsAt;
  await expect(page.getByRole('button', { name: 'AI coach', exact: true })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Video course', exact: true })).toBeDisabled();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Finish', exact: true })).toBeVisible();
  expect(saved.saa.progress!.active!.endsAt).toBe(endsAt);
});

test('small starter source cannot start a short mock; mobile navigation fits', async ({ page }) => {
  await savedWorkspace(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/certification/saa');
  await page.getByRole('button', { name: 'Timed mock', exact: true }).click();
  const starter = Object.keys(tracks.saa.questionSources).find(key => tracks.saa.state.bankQuestions(key).length < 65)!;
  await page.getByLabel('Question source', { exact: true }).selectOption(starter);
  await expect(page.getByRole('button', { name: 'Start mock', exact: false })).toBeDisabled();
  await expect(page.getByText('This source has too few questions', { exact: false })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.getByRole('button', { name: 'Video course', exact: true }).click();
  await expect(page.getByRole('heading', { name: tracks.saa.courseLessons[0].title, exact: true })).toBeVisible();
});
