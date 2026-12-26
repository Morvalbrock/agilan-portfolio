import { expect, test } from '@playwright/test';

test('traditional page loads only the entry script, never the 3D code', async ({ page }) => {
  const scripts: { url: string; bytes: number }[] = [];
  page.on('response', async (r) => {
    if (r.request().resourceType() === 'script') {
      scripts.push({ url: r.url(), bytes: (await r.body()).length });
    }
  });
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.waitForLoadState('networkidle');
  // Chunk names are bundler-chosen, so assert on what was loaded, not on a name.
  expect(scripts, JSON.stringify(scripts)).toHaveLength(1);
  expect(scripts[0]?.bytes).toBeLessThan(400_000); // the three.js chunk is ~950 kB
});

test('3D world preview renders a canvas with no console or network errors', async ({ page }) => {
  const problems: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error') problems.push(`console: ${m.text()}`);
  });
  page.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`));
  page.on('response', (r) => {
    if (r.status() >= 400) problems.push(`http ${r.status()}: ${r.url()}`);
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/#world-preview');
  const canvas = page.locator('canvas');
  await expect(canvas).toBeVisible({ timeout: 15000 });
  await page.waitForTimeout(1500);
  const box = await canvas.boundingBox();
  expect(box?.width).toBeGreaterThan(1000);
  await page.screenshot({ path: 'test-results/screens/world-1440.png' });
  expect(problems).toEqual([]);
});

test('3D world fits a 375px phone viewport without overflow', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 700 });
  await page.goto('/#world-preview');
  await expect(page.locator('canvas')).toBeVisible({ timeout: 15000 });
  await page.waitForTimeout(1000);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
  await page.screenshot({ path: 'test-results/screens/world-375.png' });
});

test('shows the accessible fallback when WebGL is unavailable', async ({ page }) => {
  await page.addInitScript(() => {
    const orig = HTMLCanvasElement.prototype.getContext as (
      this: HTMLCanvasElement,
      ...a: unknown[]
    ) => unknown;
    (HTMLCanvasElement.prototype as unknown as { getContext: unknown }).getContext = function (
      this: HTMLCanvasElement,
      type: string,
      ...rest: unknown[]
    ) {
      if (/webgl/i.test(type)) return null;
      return orig.call(this, type, ...rest);
    };
  });
  await page.goto('/#world-preview');
  const alert = page.getByRole('alert');
  await expect(alert).toContainText('3D view unavailable');
  await expect(page.locator('canvas')).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Traditional Portfolio' })).toBeVisible();
});
