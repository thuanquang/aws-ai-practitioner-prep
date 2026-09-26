import { test, expect, type Page } from '@playwright/test';
import { tracks, legacyTracks } from '../../src/lib/certification/tracks';
import { buildDailyCurriculum, dayDecisionKey } from '../../src/lib/certification/daily';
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
  await expect(page.getByRole('heading', { name: buildDailyCurriculum(tracks.saa)[0].title })).toBeVisible();
  await page.getByRole('button', { name: 'Start today' }).click();
  await expect(page.getByRole('heading', { name: 'Warm-up' })).toBeVisible();
  for (const question of buildDailyCurriculum(tracks.saa)[0].warmupQuestions!) {
    const card = page.getByRole('heading', { name: tracks.saa.questionById[question].prompt }).locator('..');
    await card.getByRole('button', { name: tracks.saa.questionById[question].options[0] }).click();
    await card.getByRole('button', { name: 'Save starting answer' }).click();
  }
  await page.getByRole('button', { name: 'Continue to lesson' }).click();
  await expect(page.getByRole('heading', { name: tracks.saa.courseLessons[0].title })).toBeVisible();
  await expect.poll(() => saved.saa.progress?.daily[buildDailyCurriculum(tracks.saa)[0].id]?.step).toBe(2);
  await page.reload();
  await expect(page.getByRole('heading', { name: tracks.saa.courseLessons[0].title })).toBeVisible();
});

test('guided day teaches, checks decisions, and advances only after passing', async ({ page }) => {
  const saved = await savedWorkspace(page);
  const day = buildDailyCurriculum(tracks.saa)[0];
  const existing = {...tracks.saa.state.emptyProgress(), curriculumVersion: tracks.saa.curriculum!.version};
  existing.daily[day.id] = { step: 0, runId: null, warmupAnswers: {}, decisions: {}, quizAttempts: {}, quizPassed: [], bankPassed: [...day.bankQuestions!], completedAt: null };
  saved.saa.progress = existing;
  await page.goto('/certification/saa');
  await page.getByRole('button', { name: 'Start today' }).click();
  for (const id of day.warmupQuestions!) {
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
  await exerciseCard.getByRole('button', { name: 'Try again', exact: true }).click();
  const retry = exercise;
  const retryCard = page.getByRole('heading', { name: retry.prompt }).locator('..');
  await retryCard.getByRole('button', { name: retry.options[retry.correct[0]] }).click();
  await retryCard.getByRole('button', { name: 'Check answer' }).click();
  await page.getByRole('button', { name: 'Continue to end check' }).click();
  await expect(page.getByRole('heading', { name: 'End check' })).toBeVisible();
  for (const id of day.questions.slice(1)) {
    const question = tracks.saa.questionById[id];
    const card = page.getByRole('heading', { name: question.prompt }).locator('..');
    for (const index of question.correct) await card.getByRole('button', { name: question.options[index] }).click();
    await card.getByRole('button', { name: 'Check answer' }).click();
  }
  await expect(page.getByRole('heading', { name: 'End check' })).toBeVisible();
  const lastQuestion = tracks.saa.questionById[day.questions.at(-1)!];
  await expect(page.getByText(lastQuestion.explanation, { exact: false })).toBeVisible();
  await page.getByRole('button', { name: 'Continue to bank quiz', exact: true }).click();
  await page.getByRole('button', { name: 'See summary', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'What you can now explain' })).toBeVisible();
  await expect.poll(() => saved.saa.progress?.daily[day.id]?.completedAt).toBeGreaterThan(0);
  await page.getByRole('button', { name: /^\d+\. End check$/ }).click();
  await expect(page.getByText(lastQuestion.explanation, { exact: false })).toBeVisible();
  await page.getByRole('button', { name: 'Continue to bank quiz', exact: true }).click();
  await page.getByRole('button', { name: 'See summary', exact: true }).click();
  await page.getByRole('button', { name: 'Continue learning' }).click();
  await expect(page.getByRole('heading', { name: buildDailyCurriculum(tracks.saa)[1].title })).toBeVisible();
});

test('a full daily skill check resumes after reload and opens its review day', async ({ page }) => {
  const saved = await savedWorkspace(page);
  await page.goto('/certification/saa');
  await page.getByRole('button', { name: /Timed mock A/ }).first().click();
  await expect(page.getByRole('heading', { name: 'Timed mock A' })).toBeVisible();
  await page.getByRole('button', { name: 'Start full skill check' }).click();
  await expect.poll(() => Boolean(saved.saa.progress?.active?.id && saved.saa.progress.daily['mock-a']?.runId === saved.saa.progress.active.id)).toBe(true);
  await page.reload();
  await expect(page.getByRole('button', { name: 'Finish', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Finish', exact: true }).click();
  await page.getByRole('button', { name: 'Submit & review', exact: true }).click();
  await expect.poll(() => saved.saa.progress?.daily['mock-a']?.completedAt).toBeGreaterThan(0);
  await expect(page.getByRole('heading', { name: 'Review every mistake from mock A' })).toBeVisible();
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
  await expect(page.getByLabel('Question source', { exact: true })).toContainText('All sources');
  await page.getByLabel('Question source', { exact: true }).selectOption('saa-certsafari');
  await expect(page.getByLabel('Question source', { exact: true })).toContainText('CertSafari · SAA-C03 practice');
  await page.getByRole('button', { name: 'Lessons', exact: true }).click();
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
  expect(saved.saa.progress?.course[`${lesson.id}:${tracks.saa.curriculum!.version}`]).toBe(lesson.check.answer);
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
  expect(saved.saa.progress?.course[`${lesson.id}:${tracks.saa.curriculum!.version}`]).toBe(lesson.check.answer);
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
  await expect(page.getByRole('button', { name: 'Lessons', exact: true })).toBeDisabled();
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
  await page.getByRole('button', { name: 'Lessons', exact: true }).click();
  await expect(page.getByRole('heading', { name: tracks.saa.courseLessons[0].title, exact: true })).toBeVisible();
});

test('private object access explains uploads, offers relevant hints and fits a phone', async ({ page }) => {
  await savedWorkspace(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/certification/saa');
  const day = buildDailyCurriculum(tracks.saa).find(item => item.id === 'saa-object-access')!;
  await page.getByRole('button', { name: new RegExp(day.title) }).first().click();
  await page.getByRole('button', { name: 'Start today' }).click();
  for (const id of day.warmupQuestions!) {
    const card = page.getByRole('heading', { name: tracks.saa.questionById[id].prompt }).locator('..');
    await card.getByRole('button', { name: 'I don’t know yet' }).click();
  }
  await page.getByRole('button', { name: 'Continue to lesson' }).click();
  const lesson = tracks.saa.courseLessonById['saa-object-access'];
  await expect(page.getByText(lesson.tutorial!.scenario, { exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: lesson.tutorial!.example.title, exact: true })).toBeVisible();
  await expect(page.getByText(lesson.tutorial!.example.result, { exact: false })).toBeVisible();
  await page.getByText('Help me reason it through', { exact: true }).click();
  await expect(page.getByText(lesson.check.hint!, { exact: true })).toBeVisible();
  await page.getByText(`Check your intuition: “${lesson.tutorial!.misconception.claim}”`, { exact: true }).click();
  await expect(page.getByText(lesson.tutorial!.misconception.correction, { exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.locator('article').evaluate(element => element.scrollTo(0, 0));
  await page.screenshot({ path: 'test-results/saa-explained-mobile.png', fullPage: true });
  await page.getByRole('button', { name: lesson.check.options[lesson.check.answer], exact: true }).click();
  await page.getByRole('button', { name: 'Continue to design exercise' }).click();
  const exercise = tracks.saa.questionById[day.questions[0]];
  const card = page.getByRole('heading', { name: exercise.prompt }).locator('..');
  await card.getByRole('button', { name: exercise.options.find((_, index) => !exercise.correct.includes(index))!, exact: true }).click();
  await card.getByRole('button', { name: 'Check answer', exact: true }).click();
  await card.getByRole('button', { name: 'Try again', exact: true }).click();
  const alternate = exercise;
  const alternateCard = page.getByRole('heading', { name: alternate.prompt }).locator('..');
  await expect(alternateCard).toBeVisible();
  await alternateCard.getByRole('button', { name: alternate.options[alternate.correct[0]], exact: true }).click();
  await alternateCard.getByRole('button', { name: 'Check answer', exact: true }).click();
  await expect(alternateCard.getByText(alternate.explanation, { exact: false })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Continue to end check', exact: true })).toBeEnabled();
});

test('AIF numerical examples are taught in Today and the same content is downloadable', async ({ page }) => {
  await savedWorkspace(page);
  await page.goto('/certification');
  const day = buildDailyCurriculum(tracks.aif).find(item => item.id === 'aif-metrics')!;
  await page.getByRole('button', { name: new RegExp(day.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')) }).first().click();
  await page.getByRole('button', { name: 'Start today' }).click();
  for (const id of day.warmupQuestions!) {
    await page.getByRole('heading', { name: tracks.aif.questionById[id].prompt }).locator('..').getByRole('button', { name: 'I don’t know yet' }).click();
  }
  await page.getByRole('button', { name: 'Continue to lesson' }).click();
  const lesson = tracks.aif.courseLessonById['aif-metrics'];
  await expect(page.getByText(lesson.tutorial!.scenario, { exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: lesson.tutorial!.example.title, exact: true })).toBeVisible();
  const response = await page.request.get('/api/certification/handbook');
  expect(await response.text()).toContain(lesson.tutorial!.example.result);
});

test('previous completion survives and does not mark new teaching checks as answered', async ({ page }) => {
  const saved = await savedWorkspace(page);
  const day = buildDailyCurriculum(tracks.saa)[0];
  const old = tracks.saa.state.emptyProgress();
  const completedAt = 1000;
  old.daily[day.id] = { step: 0, runId: null, warmupAnswers: {}, decisions: Object.fromEntries(day.lessonIds.map(id => [id, true])), quizAttempts: {}, quizPassed: [], completedAt };
  old.course[day.lessonIds[0]] = 0;
  saved.saa.progress = old;
  await page.goto('/certification/saa');
  await page.getByRole('button', { name: new RegExp(day.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')) }).first().click();
  await expect(page.getByText('historical completed sessions preserved', { exact: false })).toBeVisible();
  await page.getByRole('button', { name: 'Start today' }).click();
  for (const id of day.warmupQuestions!) {
    await page.getByRole('heading', { name: tracks.saa.questionById[id].prompt }).locator('..').getByRole('button', { name: 'I don’t know yet' }).click();
  }
  await page.getByRole('button', { name: 'Continue to lesson' }).click();
  const lesson = tracks.saa.courseLessonById[day.lessonIds[0]];
  await expect(page.getByRole('button', { name: lesson.check.options[lesson.check.answer], exact: true })).toBeEnabled();
  await expect(page.getByRole('button', { name: 'Continue to design exercise', exact: true })).toBeDisabled();
  await expect.poll(() => saved.saa.progress?.daily[`${day.id}@legacy`]?.completedAt).toBe(completedAt);
  expect(saved.saa.progress!.daily[day.id].completedAt).toBeNull();
  expect(saved.saa.progress!.course[day.lessonIds[0]]).toBe(0);
});

test('returning to missed lesson decisions after the end check completes the day', async ({ page }) => {
  const saved = await savedWorkspace(page);
  const day = buildDailyCurriculum(tracks.saa)[0];
  const progress = {...tracks.saa.state.emptyProgress(), curriculumVersion: tracks.saa.curriculum!.version};
  progress.daily[day.id] = { step: 2, runId: null, warmupAnswers: {}, decisions: {}, quizAttempts: {}, quizPassed: [...day.questions], bankPassed: [...day.bankQuestions!], completedAt: null };
  saved.saa.progress = progress;
  await page.goto('/certification/saa');
  for (const [index, id] of day.lessonIds.entries()) {
    const lesson = tracks.saa.courseLessonById[id];
    await page.getByRole('button', { name: lesson.check.options[lesson.check.answer], exact: true }).click();
    if (index < day.lessonIds.length - 1) await page.getByRole('button', { name: 'Next idea', exact: true }).click();
  }
  await expect(page.getByRole('heading', { name: tracks.saa.courseLessonById[day.lessonIds.at(-1)!].title, exact: true })).toBeVisible();
  await expect(page.getByText(tracks.saa.courseLessonById[day.lessonIds.at(-1)!].check.why, { exact: false })).toBeVisible();
  await expect.poll(() => saved.saa.progress?.daily[day.id]?.completedAt).toBeGreaterThan(0);
  await page.getByRole('button', { name: /^\d+\. End check$/ }).click();
  await page.getByRole('button', { name: 'Continue to bank quiz', exact: true }).click();
  await page.getByRole('button', { name: 'See summary', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'What you can now explain' })).toBeVisible();
});

test('unfinished historical checks are preserved without claiming revised completion', async ({ page }) => {
  const saved = await savedWorkspace(page);
  const day = buildDailyCurriculum(tracks.saa).find(item => item.id === 'saa-object-access')!;
  const progress = tracks.saa.state.emptyProgress();
  progress.daily[day.id] = {
    step: 6, runId: null, warmupAnswers: {},
    decisions: { 's3-model': true, 's3-access': true, 's3-recovery': true },
    quizAttempts: {}, quizPassed: [], completedAt: null,
  };
  saved.saa.progress = progress;
  await page.goto('/certification/saa');
  await page.getByRole('button', { name: new RegExp(day.title) }).first().click();
  await expect(page.getByText('Day complete', { exact: true })).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Start with what you know', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Start today', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Warm-up', exact: true })).toBeVisible();
  expect(saved.saa.progress!.daily[day.id].completedAt).toBeNull();
  await expect.poll(() => saved.saa.progress?.daily[`${day.id}@legacy`]?.decisions['s3-recovery']).toBe(true);
});

test('daily bank batches resume after reload and keep unattempted questions for the next batch', async ({ page }) => {
  const saved = await savedWorkspace(page);
  const day = buildDailyCurriculum(tracks.saa).find(day => (day.bankQuestions?.length ?? 0) >= 2)!;
  const progress = {...tracks.saa.state.emptyProgress(), curriculumVersion: tracks.saa.curriculum!.version};
  progress.daily[day.id] = { step: day.lessonIds.length + 4, runId: null, warmupAnswers: {},
    decisions: Object.fromEntries(day.lessonIds.map(id => [dayDecisionKey(day,id), true])),
    quizAttempts: {}, quizPassed: [...day.questions], completedAt: null };
  saved.saa.progress = progress;
  await page.goto('/certification/saa');
  await page.getByRole('button', { name: new RegExp(day.title) }).first().click();
  await expect(page.getByRole('heading', { name: 'Bank quiz', exact: true })).toBeVisible();
  await page.getByRole('button', { name: /^Start bank quiz/ }).click();
  await expect.poll(() => saved.saa.progress?.active?.ids.length).toBe(Math.min(20,day.bankQuestions!.length));
  const run = saved.saa.progress!.active!;
  const question = tracks.saa.questionById[run.ids[0]];
  for (const index of question.correct) await page.getByText(question.options[index], { exact: true }).click();
  await page.getByRole('button', { name: 'Check answer', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Correct', exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: question.prompt, exact: true })).toBeVisible();
  expect(saved.saa.progress!.active!.id).toBe(run.id);
  await page.getByRole('button', { name: 'Finish', exact: true }).click();
  await page.getByRole('button', { name: 'Submit & review', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Bank quiz', exact: true })).toBeVisible();
  await expect.poll(() => saved.saa.progress?.daily[day.id].bankPassed).toEqual([question.id]);
  expect(saved.saa.progress!.daily[day.id].completedAt).toBeNull();
  await page.getByRole('button', { name: /^Continue bank quiz/ }).click();
  await expect.poll(() => Boolean(saved.saa.progress?.active?.id && saved.saa.progress.active.id !== run.id)).toBe(true);
  expect(saved.saa.progress!.active!.ids).not.toContain(question.id);
  expect(saved.saa.progress!.active!.ids).toContain(run.ids[1]);
});

test('passing the last bank question completes the day and returns to its summary', async ({ page }) => {
  const saved = await savedWorkspace(page);
  const day = buildDailyCurriculum(tracks.saa)[0];
  const question = tracks.saa.questionById[day.bankQuestions!.find(id => tracks.saa.questionById[id].kind === 'single')!];
  const progress = {...tracks.saa.state.emptyProgress(), curriculumVersion: tracks.saa.curriculum!.version};
  progress.daily[day.id] = { step: day.lessonIds.length + 4, runId: null, warmupAnswers: {},
    decisions: Object.fromEntries(day.lessonIds.map(id => [dayDecisionKey(day,id), true])),
    quizAttempts: {}, quizPassed: [...day.questions], bankPassed: day.bankQuestions!.filter(id => id !== question.id), completedAt: null };
  saved.saa.progress = progress;
  await page.goto('/certification/saa');
  await page.getByRole('button', { name: /^Start bank quiz/ }).click();
  await page.getByText(question.options[question.correct[0]], { exact: true }).click();
  await page.getByRole('button', { name: 'Check answer', exact: true }).click();
  await page.getByRole('button', { name: 'Finish', exact: true }).click();
  await page.getByRole('button', { name: 'Submit & review', exact: true }).click();
  await expect(page.getByText('All related bank questions passed.', { exact: true })).toBeVisible();
  await expect.poll(() => saved.saa.progress?.daily[day.id].completedAt).toBeGreaterThan(0);
  await page.getByRole('button', { name: 'See summary', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'What you can now explain' })).toBeVisible();
  await page.getByRole('button', { name: 'Continue learning', exact: true }).click();
  await expect(page.getByRole('heading', { name: buildDailyCurriculum(tracks.saa)[1].title, exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Lessons', exact: true }).click();
  await page.getByRole('button', { name: 'Today', exact: true }).click();
  await expect(page.getByRole('heading', { name: buildDailyCurriculum(tracks.saa)[1].title, exact: true })).toBeVisible();
});

test('the reported S3 explanation renders lists and nested retrieval details on desktop and phone', async ({ page }) => {
  const saved = await savedWorkspace(page);
  const question = tracks.saa.questionById['saa-guide-04-002'];
  const progress = {...tracks.saa.state.emptyProgress(), curriculumVersion: tracks.saa.curriculum!.version};
  const run = legacyTracks.saa.state.makePracticeRunForIds(progress, [question.id]);
  run.answers[question.id] = [0];
  run.checked = [question.id];
  progress.active = run;
  saved.saa.progress = progress;
  await page.goto('/certification/saa');
  await expect(page.getByRole('heading', { name: 'Let’s clear this up' })).toBeVisible();
  await expect(page.locator('aside .rich-text > ul').first().locator(':scope > li')).toHaveCount(6);
  await expect(page.locator('aside .rich-text').first().locator('ul ul')).toHaveCount(2);
  await expect(page.locator('aside .rich-text').first().locator('strong').filter({hasText:'S3 Retrieval Times'})).toBeVisible();
  await page.screenshot({path:'test-results/markdown-explanation-desktop.png'});
  await page.setViewportSize({width:390,height:844});
  await page.getByRole('button', {name:'Explanation',exact:true}).click();
  await page.locator('aside .rich-text').first().scrollIntoViewIfNeeded();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({path:'test-results/markdown-explanation-mobile.png'});
});

test('coach and notes render Markdown tables and LaTeX without changing currency', async ({ page }) => {
  const saved = await savedWorkspace(page);
  const progress = tracks.aif.state.emptyProgress();
  const question = tracks.aif.questions[0];
  progress.active = tracks.aif.state.makePracticeRunForIds(progress, [question.id]);
  progress.chats[question.id] = [{role:'assistant',content:'### Compare\n\n| Metric | Meaning |\n| --- | --- |\n| Precision | Correct flags |\n\n$$F_1=\\frac{2PR}{P+R}$$\n\nCosts are $25 and $70.'}];
  saved.aif.progress = progress;
  await page.goto('/certification');
  await page.getByRole('button', {name:'AI coach',exact:true}).click();
  await expect(page.getByRole('table')).toBeVisible();
  await expect(page.locator('.katex')).toBeVisible();
  await expect(page.getByText('Costs are $25 and $70.',{exact:true})).toBeVisible();
  await page.getByRole('button', {name:'My notes',exact:true}).click();
  await page.getByLabel('Question notes').fill('**Remember**\n\n- Precision checks flags\n- Recall checks actual cases');
  const preview = page.getByRole('region',{name:'Note preview'});
  await expect(preview.locator('strong')).toHaveText('Remember');
  await expect(preview.getByRole('listitem')).toHaveCount(2);
});


test('lesson library answer text keeps its full width beside the number badge', async ({ page }) => {
  await savedWorkspace(page);
  await page.goto('/certification/saa');
  await page.getByRole('button', { name: 'Lessons', exact: true }).click();
  const check = page.getByRole('region', { name: 'Quick check', exact: true });
  const answer = check.getByRole('button').first();
  await answer.scrollIntoViewIfNeeded();
  const sizes = await answer.evaluate(button => {
    const [badge, text] = button.children;
    return { badge: badge.getBoundingClientRect().width, text: text.getBoundingClientRect().width };
  });
  expect(sizes.badge).toBe(22);
  expect(sizes.text).toBeGreaterThan(100);
  await page.screenshot({ path: 'test-results/markdown-library-check.png' });
});
