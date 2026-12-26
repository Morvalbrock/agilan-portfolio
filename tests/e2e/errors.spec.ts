import { expect, test } from '@playwright/test';

test('if the 3D code fails to download, the journey shows the error fallback with a way back', async ({
  page,
}) => {
  await page.route(/assets\/JourneyCanvas-.*\.js$/, (route) => route.abort());
  await page.setViewportSize({ width: 520, height: 340 });
  await page.goto('/#journey');
  const alert = page.getByRole('alert');
  await expect(alert).toContainText('The 3D world could not load', { timeout: 20000 });
  await expect(page.locator('canvas')).toHaveCount(0);
  // The header is still usable, and the fallback links back to the text portfolio.
  await expect(
    page.getByRole('banner').getByRole('link', { name: /Agilan S. home/ }),
  ).toBeVisible();
  await alert.getByRole('link', { name: 'Traditional Portfolio' }).click();
  await expect(page.getByRole('heading', { level: 1, name: /Agilan/ })).toBeVisible();
});

test('no request fails and nothing is logged as an error on either screen', async ({ page }) => {
  const problems: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error') problems.push(`console: ${m.text()}`);
  });
  page.on('pageerror', (e) => problems.push(`page: ${e.message}`));
  page.on('requestfailed', (r) => problems.push(`failed: ${r.url()}`));
  page.on('response', (r) => {
    if (r.status() >= 400) problems.push(`${r.status()}: ${r.url()}`);
  });
  await page.setViewportSize({ width: 520, height: 340 });
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.getByRole('button', { name: 'Start My Journey' }).click();
  await expect(page.locator('canvas')).toBeVisible({ timeout: 20000 });
  await expect(page.getByTestId('dialogue-text')).toBeVisible({ timeout: 30000 });
  expect(problems).toEqual([]);
});
