import { test, expect, type Page } from '@playwright/test';

// In-memory checklist service, so the browser flow never touches saved progress.
async function savedChecklist(page: Page) {
  const saved = { progress: null as null | { checked: string[]; feedback?: Record<string, unknown> }, revision: 0, puts: 0 };
  await page.route('**/api/interview/progress', async route => {
    if (route.request().method() === 'PUT') {
      const body = route.request().postDataJSON();
      if (body.revision !== saved.revision) return route.fulfill({ status: 409, json: { error: 'Stale' } });
      saved.progress = body.progress; saved.revision++; saved.puts++;
      return route.fulfill({ json: { saved: true, revision: saved.revision } });
    }
    return route.fulfill({ json: { progress: saved.progress, revision: saved.revision } });
  });
  return saved;
}

test('interview prep opens a lesson, steps its diagram and saves a tick', async ({ page }) => {
  const saved = await savedChecklist(page);
  await page.goto('/interview');
  await expect(page.getByRole('heading', { name: 'OPSWAT interview prep' })).toBeVisible();
  await expect(page.getByRole('status')).toHaveText('Saved');

  await page.getByRole('heading', { name: 'Day plan' }).scrollIntoViewIfNeeded();
  await page.locator('#plan').getByRole('button', { name: 'Stack vs heap, object lifetime and scope' }).click();
  const item = page.locator('#item-memory-lifetime');
  await expect(item.getByText('The problem', { exact: true })).toBeVisible();
  await expect(item.getByText('Step 1 of', { exact: false })).toBeVisible();
  await item.getByRole('button', { name: 'Next step' }).click();
  await expect(item.getByText('Step 2 of', { exact: false })).toBeVisible();
  await item.getByText('Show the answer').first().click();
  await expect(item.locator('details[open]').first()).toBeVisible();

  await item.getByRole('checkbox').check();
  await expect.poll(() => saved.puts).toBe(1);
  expect(saved.progress?.checked).toEqual(['memory-lifetime']);
  await expect(page.getByRole('status')).toHaveText('Saved');
});

test('a coding lesson offers practice with the hint and solution hidden until asked', async ({ page }) => {
  await savedChecklist(page);
  await page.goto('/interview');
  await expect(page.getByRole('heading', { name: /Interview-ready core · days 1–\d+/ })).toBeVisible();
  await page.locator('#plan').getByRole('button', { name: /Pattern: arrays, strings and hash maps/ }).click();
  const item = page.locator('#item-coding-hashing');
  const practice = item.getByRole('region', { name: 'Practice on your own' });
  await expect(practice.getByRole('heading', { name: 'Practice on your own, by hand' })).toBeVisible();
  const first = practice.locator('li').first();
  await expect(first.getByText('Warm-up', { exact: true })).toBeVisible();
  await expect(first.locator('pre code').first()).toBeHidden();
  await first.getByText('Full solution').click();
  await expect(first.locator('pre code').first()).toBeVisible();
});

test('the plan and an open coding solution fit a phone screen without sideways scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await savedChecklist(page);
  await page.goto('/interview');
  await page.locator('#plan').getByRole('button', { name: /Pattern: arrays, strings and hash maps/ }).click();
  const first = page.locator('#item-coding-hashing').getByRole('region', { name: 'Practice on your own' }).locator('li').first();
  await first.getByText('Full solution').click();
  await expect(first.locator('pre code').first()).toBeVisible();
  const overflow = await page.evaluate(() => [...document.querySelectorAll('body *')]
    .filter(el => el.getBoundingClientRect().right > window.innerWidth + 1 && !el.closest('pre, [role="region"][tabindex], table'))
    .map(el => `${el.tagName}.${el.className}: ${(el.textContent ?? '').slice(0, 40)}`).slice(0, 5));
  expect(overflow).toEqual([]);
});

test('marking a lesson as confusing saves it, tags it and copies it for Claude', async ({ page }) => {
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  const saved = await savedChecklist(page);
  await page.goto('/interview');
  await expect(page.getByRole('status')).toHaveText('Saved');
  await page.locator('#plan').getByRole('button', { name: 'Stack vs heap, object lifetime and scope' }).click();
  const item = page.locator('#item-memory-lifetime');
  const marks = item.getByRole('group', { name: 'How this lesson went' });
  await marks.getByRole('button', { name: 'Lost me somewhere' }).click();
  await marks.getByRole('textbox').fill('The stack frame part');
  await expect.poll(() => JSON.stringify(saved.progress?.feedback)).toBe(JSON.stringify({ 'memory-lifetime': { lost: true, note: 'The stack frame part' } }));
  expect(saved.progress?.checked).toEqual([]);
  await expect(item.getByText('Lost me', { exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'Copy for Claude' }).click();
  await expect(page.getByRole('button', { name: 'Copied' })).toBeVisible();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toContain('memory-lifetime');
  expect(copied).toContain('lost me. Note: The stack frame part');

  // Clearing the mark removes the note with it.
  await marks.getByRole('button', { name: 'Lost me somewhere' }).click();
  await expect.poll(() => JSON.stringify(saved.progress?.feedback)).toBe('{}');
});

test('the certification selector links to interview prep and back', async ({ page }) => {
  await savedChecklist(page);
  await page.goto('/interview');
  await expect(page.getByLabel('Certification', { exact: true })).toHaveValue('interview');
  await expect(page.getByLabel('Certification', { exact: true }).locator('option')).toHaveText([
    'AI Practitioner · AIF-C01', 'Solutions Architect · SAA-C03', 'Interview · OPSWAT', 'French · A0→B1', 'React · Agent-first',
  ]);
});
