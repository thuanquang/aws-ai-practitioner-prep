import { test, expect, type Page } from '@playwright/test';

// In-memory checklist service, so the browser flow never touches saved progress.
async function savedChecklist(page: Page) {
  const saved = { progress: null as null | { checked: string[] }, revision: 0, puts: 0 };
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

test('the certification selector links to interview prep and back', async ({ page }) => {
  await savedChecklist(page);
  await page.goto('/interview');
  await expect(page.getByLabel('Certification', { exact: true })).toHaveValue('interview');
  await expect(page.getByLabel('Certification', { exact: true }).locator('option')).toHaveText([
    'AI Practitioner · AIF-C01', 'Solutions Architect · SAA-C03', 'Interview · OPSWAT',
  ]);
});
