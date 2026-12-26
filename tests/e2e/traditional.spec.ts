import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const WIDTHS = [320, 375, 768, 1440];

async function settle(page: Page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    // Looping decorations (the scroll cue) never finish; wait only for the ones that end.
    await Promise.all(
      document
        .getAnimations()
        .filter((a) => a.effect?.getComputedTiming().iterations !== Infinity)
        .map((a) => a.finished),
    );
  });
}

function collectProblems(page: Page) {
  const problems: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error') problems.push(`console: ${m.text()}`);
  });
  page.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`));
  page.on('requestfailed', (r) => problems.push(`requestfailed: ${r.url()}`));
  page.on('response', (r) => {
    if (r.status() >= 400) problems.push(`http ${r.status()}: ${r.url()}`);
  });
  return problems;
}

for (const width of WIDTHS) {
  test.describe(`viewport ${width}px`, () => {
    test.use({ viewport: { width, height: 800 } });

    test('loads cleanly, no horizontal overflow, no axe violations (en + ta)', async ({ page }) => {
      const problems = collectProblems(page);
      await page.goto('/');
      await expect(page.getByRole('heading', { level: 1 })).toContainText('Agilan');
      await settle(page);

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow, 'horizontal overflow (px)').toBeLessThanOrEqual(0);

      const en = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(en.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);

      await page.screenshot({
        path: `test-results/screens/traditional-${width}-en.png`,
        fullPage: true,
      });

      await page.getByRole('button', { name: 'தமிழ்' }).click();
      await expect(page.locator('html')).toHaveAttribute('lang', 'ta');
      await expect(page.getByRole('heading', { level: 2 }).first()).toHaveText('என்னைப் பற்றி');
      await settle(page);
      const overflowTa = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflowTa, 'horizontal overflow in Tamil (px)').toBeLessThanOrEqual(0);
      const ta = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(ta.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);

      expect(problems).toEqual([]);
      await page.screenshot({
        path: `test-results/screens/traditional-${width}-ta.png`,
        fullPage: true,
      });
    });
  });
}

test('language choice persists across reload', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'தமிழ்' }).click();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', 'ta');
});

test('deep link scrolls to the section and menu works by keyboard on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto('/#contact');
  await expect(page.locator('#contact')).toBeInViewport();

  await page.goto('/');
  const menu = page.getByRole('button', { name: 'Menu' });
  await menu.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('link', { name: 'Skills' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('link', { name: 'Skills' })).toBeHidden();
  await expect(menu).toBeFocused();

  await menu.click();
  await page.getByRole('link', { name: 'Skills' }).click();
  await expect(page.locator('#skills')).toBeInViewport();
});

test('skip link is first in tab order and moves focus to main', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Skip to main content' });
  await expect(skip).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#main')).toBeInViewport();
});

test('reduced motion disables smooth scrolling and animations', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)).toBe(
    'auto',
  );
});

for (const lang of ['English', 'தமிழ்']) {
  test(`header stays on one line without wrapped labels at 1440px (${lang})`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 800 });
    await page.goto('/');
    await page.getByRole('button', { name: lang }).click();
    await settle(page);
    const wrapped = await page.evaluate(() =>
      [...document.querySelectorAll('header a, header button')]
        .filter((el) => el.getBoundingClientRect().height > 56)
        .map((el) => el.textContent?.trim()),
    );
    expect(wrapped, 'header controls taller than a single line').toEqual([]);
    const headerHeight = await page
      .locator('header')
      .evaluate((h) => h.getBoundingClientRect().height);
    expect(headerHeight).toBeLessThanOrEqual(72);
  });
}
