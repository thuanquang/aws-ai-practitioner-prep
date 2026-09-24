import { test, expect, type Page } from '@playwright/test';
import { tracks } from '../../src/lib/certification/tracks';
import { buildDailyCurriculum } from '../../src/lib/certification/daily';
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

test('guided day is the home screen and resumes the same lesson step', async ({ page }) => {
  const saved = await savedWorkspace(page);
  await page.goto('/certification/saa');
  await expect(page.getByText('Today’s learning')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Introduction + setup' })).toBeVisible();
  await page.getByRole('button', { name: 'Start today' }).click();
  await expect(page.getByRole('heading', { name: 'Warm-up' })).toBeVisible();
  for (const question of buildDailyCurriculum(tracks.saa)[0].questions.slice(1, 3)) {
    const card = page.getByRole('heading', { name: tracks.saa.questionById[question].prompt }).locator('..');
    await card.getByRole('button', { name: tracks.saa.questionById[question].options[0] }).click();
    await card.getByRole('button', { name: 'Save starting answer' }).click();
  }
  await page.getByRole('button', { name: 'Continue to lesson' }).click();
  await expect(page.getByRole('heading', { name: tracks.saa.courseLessons[0].title })).toBeVisible();
  await expect.poll(() => saved.saa.progress?.daily['intro-1']?.step).toBe(2);
  await page.reload();
  await expect(page.getByRole('heading', { name: tracks.saa.courseLessons[0].title })).toBeVisible();
});

test('guided day teaches, checks decisions, and advances only after passing', async ({ page }) => {
  const saved = await savedWorkspace(page);
  const day = buildDailyCurriculum(tracks.saa)[0];
  await page.goto('/certification/saa');
  await page.getByRole('button', { name: 'Start today' }).click();
  for (const id of day.questions.slice(1, 3)) {
    const question = tracks.saa.questionById[id];
    const card = page.getByRole('heading', { name: question.prompt }).locator('..');
    await card.getByRole('button', { name: question.options[0] }).click();
    await card.getByRole('button', { name: 'Save starting answer' }).click();
  }
  await page.getByRole('button', { name: 'Continue to lesson' }).click();
  for (const lessonId of day.lessonIds) {
    const lesson = tracks.saa.courseLessonById[lessonId];
    await expect(page.getByRole('heading', { name: lesson.title, exact: true })).toBeVisible();
    await page.getByRole('button', { name: lesson.check.options[lesson.check.answer], exact: true }).click();
    await page.getByRole('button', { name: /Next idea|Continue to design exercise/ }).click();
  }
  await expect(page.getByRole('heading', { name: 'Design exercise' })).toBeVisible();
  const exercise = tracks.saa.questionById[day.questions[0]];
  const exerciseCard = page.getByRole('heading', { name: exercise.prompt }).locator('..');
  const wrongIndex = exercise.options.findIndex((_, index) => !exercise.correct.includes(index));
  await exerciseCard.getByRole('button', { name: exercise.options[wrongIndex] }).click();
  await exerciseCard.getByRole('button', { name: 'Check answer' }).click();
  await expect(exerciseCard.getByText('Not yet. Try another route.')).toBeVisible();
  await exerciseCard.getByRole('button', { name: 'Try a different question' }).click();
  const retry = tracks.saa.courseLessonById[day.lessonIds[0]].check;
  const retryCard = page.getByRole('heading', { name: retry.q }).locator('..');
  await retryCard.getByRole('button', { name: retry.options[retry.answer] }).click();
  await retryCard.getByRole('button', { name: 'Check answer' }).click();
  await page.getByRole('button', { name: 'Continue to end check' }).click();
  await expect(page.getByRole('heading', { name: 'End check' })).toBeVisible();
  for (const id of day.questions.slice(1)) {
    const question = tracks.saa.questionById[id];
    const card = page.getByRole('heading', { name: question.prompt }).locator('..');
    for (const index of question.correct) await card.getByRole('button', { name: question.options[index] }).click();
    await card.getByRole('button', { name: 'Check answer' }).click();
  }
  await expect(page.getByRole('heading', { name: 'What you can now explain' })).toBeVisible();
  await expect.poll(() => saved.saa.progress?.daily[day.id]?.completedAt).toBeGreaterThan(0);
  await page.getByRole('button', { name: 'Continue learning' }).click();
  await expect(page.getByRole('heading', { name: 'Amazon S3 · 1 of 2' })).toBeVisible();
});

test('a full daily skill check resumes after reload and opens its review day', async ({ page }) => {
  const saved = await savedWorkspace(page);
  await page.goto('/certification/saa');
  await page.getByRole('button', { name: /Full skill check/ }).first().click();
  await expect(page.getByRole('heading', { name: 'Full skill check' })).toBeVisible();
  await page.getByRole('button', { name: 'Start full skill check' }).click();
  await expect.poll(() => Boolean(saved.saa.progress?.active?.id && saved.saa.progress.daily['full-mock']?.runId === saved.saa.progress.active.id)).toBe(true);
  await page.reload();
  await expect(page.getByRole('button', { name: 'Finish', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Finish', exact: true }).click();
  await page.getByRole('button', { name: 'Submit & review', exact: true }).click();
  await expect.poll(() => saved.saa.progress?.daily['full-mock']?.completedAt).toBeGreaterThan(0);
  await expect(page.getByRole('heading', { name: 'Review and repair' })).toBeVisible();
});

test('SAA course, quick checks, study plan, download and track switching preserve independent progress', async ({ page }) => {
  const saved = await savedWorkspace(page);
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('/certification/saa');
  await page.getByRole('button', { name: 'Practice', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'What will you practice?' })).toBeVisible();
  await expect(page.getByLabel('Certification', { exact: true })).toHaveValue('saa');
  await page.getByRole('button', { name: 'Question bank', exact: true }).click();
  await expect(page.getByLabel('Question source', { exact: true })).toContainText(`All questions (${tracks.saa.questions.length})`);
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
  await expect(page.getByRole('button', { name: 'Saved', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Practice', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'What will you practice?' })).toBeVisible();
  expect(saved.saa.progress?.course[lesson.id]).toBe(lesson.check.answer);
  expect(saved.aif.progress).toBeNull();
  await page.getByLabel('Certification', { exact: true }).selectOption('saa');
  await expect(page).toHaveURL(/\/certification\/saa$/);
  await expect(page.getByRole('button', { name: 'Saved', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Practice', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'What will you practice?' })).toBeVisible();
  await page.getByRole('button', { name: 'Resources', exact: true }).click();
  await page.getByRole('button', { name: 'Previous study plan', exact: true }).click();
  const last = tracks.saa.roadmap.at(-1)!;
  await page.getByRole('button', { name: new RegExp(last.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')) }).click();
  await page.getByRole('button', { name: 'Mark complete', exact: true }).click();
  await expect.poll(() => saved.saa.progress?.days).toContain(28);
  await page.reload();
  await expect(page.getByText('Today’s learning')).toBeVisible();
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
  await page.getByRole('button', { name: 'Practice', exact: true }).click();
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
  await expect(page.getByText('Today’s learning')).toBeVisible();
  await expect(page.getByText('Today’s learning')).toBeInViewport();
  expect(await page.locator('article').evaluate(element => element.getBoundingClientRect().width)).toBeLessThanOrEqual(390);
  await page.getByRole('button', { name: 'Practice', exact: true }).click();
  await page.getByRole('button', { name: 'Timed mock', exact: true }).click();
  const starter = Object.keys(tracks.saa.questionSources).find(key => tracks.saa.state.bankQuestions(key).length < 65)!;
  await page.getByLabel('Question source', { exact: true }).selectOption(starter);
  await expect(page.getByRole('button', { name: 'Start mock', exact: false })).toBeDisabled();
  await expect(page.getByText('This source has too few questions', { exact: false })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.getByRole('button', { name: 'Video course', exact: true }).click();
  await expect(page.getByRole('heading', { name: tracks.saa.courseLessons[0].title, exact: true })).toBeVisible();
});
