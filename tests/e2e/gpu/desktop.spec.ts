// Hardware-WebGL checks at tablet, desktop and landscape-phone sizes (project "desktop-gpu").
// These also write the screenshots kept in docs/screenshots/.
import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { CHAPTER_IDS } from '../../../src/types/world.types';

const locale = (l: string) =>
  JSON.parse(
    readFileSync(`src/i18n/locales/${l}.json`, 'utf8'),
  ) as typeof import('../../../src/i18n/locales/en.json');
const en = locale('en');
const ta = locale('ta');
const SHOTS = 'docs/screenshots';

/** Chapter buttons scroll the page to the chapter (guided) or walk the road to it (free). */
async function goTo(page: Page, i: number) {
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  await page.locator('#journey-menu nav button').nth(i).click();
}

const overflowX = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
const marker = (page: Page, id: string) =>
  page.locator(`[data-testid=minimap] [data-chapter=${id}]`);
const bubble = (page: Page) => page.getByTestId('dialogue-text');

async function open(
  page: Page,
  size: { width: number; height: number },
  hash = '#journey-preview',
) {
  const problems: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error') problems.push(m.text());
  });
  page.on('pageerror', (e) => problems.push(e.message));
  await page.setViewportSize(size);
  await page.goto(`/${hash}`);
  await expect(page.locator('canvas')).toBeVisible({ timeout: 30000 });
  const skip = page.getByRole('button', { name: /^(Skip intro|அறிமுகத்தைத் தவிர்)$/ });
  if (await skip.count()) await skip.click({ timeout: 3000 }).catch(() => {});
  await expect(skip).toHaveCount(0, { timeout: 15000 });
  return problems;
}

const axe = async (page: Page) => {
  await page.evaluate(async () => {
    await Promise.all(document.getAnimations().map((a) => a.finished));
  });
  const r = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .exclude('canvas')
    .analyze();
  return r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`);
};

test('this run really uses hardware WebGL at 60 fps-class speed', async ({ page }) => {
  await open(page, { width: 1440, height: 900 });
  const renderer = await page.evaluate(() => {
    const c = document.querySelector('canvas')!;
    const gl = (c.getContext('webgl2') ?? c.getContext('webgl')) as WebGLRenderingContext;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    return ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : 'unknown';
  });
  test.info().annotations.push({ type: 'renderer', description: renderer });
  expect(renderer).not.toMatch(/SwiftShader|llvmpipe|Software/i);
});

for (const [name, size] of [
  ['tablet-portrait-768x1024', { width: 768, height: 1024 }],
  ['desktop-1440x900', { width: 1440, height: 900 }],
  ['phone-landscape-844x390', { width: 844, height: 390 }],
  ['phone-portrait-375x812', { width: 375, height: 812 }],
] as const) {
  for (const [language, dict] of [
    ['en', en],
    ['ta', ta],
  ] as const) {
    test(`${name} (${language}): layout holds, axe is clean with bubble and panel, screenshots`, async ({
      page,
    }) => {
      await page.addInitScript((lang) => {
        localStorage.setItem(
          'agilan.settings',
          JSON.stringify({ state: { language: lang, guideSeen: false }, version: 0 }),
        );
      }, language);
      const problems = await open(page, size, '#journey');
      await expect(bubble(page)).toHaveText(dict.chapters.welcome.dialogue, { timeout: 20000 });
      expect(await overflowX(page)).toBeLessThanOrEqual(0);

      // Header: one row, every control inside the viewport, nothing overlapping its neighbour.
      const boxes = [];
      for (const control of await page.getByRole('banner').locator('a, button').all()) {
        const b = (await control.boundingBox())!;
        expect(b.x).toBeGreaterThanOrEqual(0);
        expect(b.x + b.width).toBeLessThanOrEqual(size.width);
        expect(b.height).toBeGreaterThanOrEqual(40);
        boxes.push(b);
      }
      boxes.sort((a, b) => a.x - b.x);
      for (let i = 1; i < boxes.length; i++) {
        expect(boxes[i]!.x).toBeGreaterThanOrEqual(boxes[i - 1]!.x + boxes[i - 1]!.width - 1);
      }
      // The mini-map, the tip and the bubble do not cover one another.
      const rect = async (testId: string) => (await page.getByTestId(testId).boundingBox())!;
      const map = await rect('minimap');
      const tip = await rect('control-tip');
      const text = await rect('dialogue-text');
      expect(tip.x).toBeGreaterThanOrEqual(map.x + map.width);
      expect(text.y).toBeGreaterThanOrEqual(Math.max(map.y + map.height, tip.y + tip.height));

      expect(await axe(page)).toEqual([]);
      await page.screenshot({ path: `${SHOTS}/journey-${name}-${language}.png` });

      await page.getByRole('button', { name: dict.ui.openChapter }).click();
      const dialog = page.getByRole('dialog');
      await expect(dialog).toBeVisible();
      const d = (await dialog.boundingBox())!;
      expect(d.x).toBeGreaterThanOrEqual(0);
      expect(d.x + d.width).toBeLessThanOrEqual(size.width);
      expect(d.y + d.height).toBeLessThanOrEqual(size.height);
      if (size.width >= 640) {
        expect(d.width).toBeLessThan(size.width * 0.7); // a floating card beside the scene
        expect(d.y).toBeGreaterThanOrEqual(56); // clear of the header
      } else {
        expect(d.width).toBeGreaterThan(size.width * 0.95); // a bottom sheet
      }
      expect(await axe(page)).toEqual([]);
      await page.screenshot({ path: `${SHOTS}/panel-${name}-${language}.png` });
      expect(problems).toEqual([]);
    });
  }
}

test('guided at 1440x900: the page scrolls through all eight chapters in order, each greets, then all the way back', async ({
  page,
}) => {
  const problems = await open(page, { width: 1440, height: 900 });
  for (const [i, id] of CHAPTER_IDS.entries()) {
    await goTo(page, i);
    await expect(page.getByTestId('chapter')).toHaveAttribute('data-id', id, { timeout: 40000 });
    await expect(bubble(page)).toHaveText(en.chapters[id].dialogue, { timeout: 15000 });
    await expect(marker(page, id)).toHaveAttribute('data-visited', 'true');
    await expect(marker(page, id)).toHaveAttribute('data-current', 'true');
    if (id === 'skills' || id === 'contact') {
      await page.screenshot({ path: `docs/screenshots/journey-${id}-1440x900.png` });
    }
  }
  await expect(page.locator('[data-testid=minimap] [data-visited=true]')).toHaveCount(8);
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100');

  for (const [i, id] of [...CHAPTER_IDS.entries()].reverse()) {
    await goTo(page, i);
    await expect(page.getByTestId('chapter')).toHaveAttribute('data-id', id, { timeout: 40000 });
  }
  await expect(page.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0');
  expect(problems).toEqual([]);
});

test('free at 1440x900: every chapter can be reached from the menu and opened with E', async ({
  page,
}) => {
  test.setTimeout(420_000);
  await open(page, { width: 1440, height: 900 });
  await page.getByRole('button', { name: en.ui.free }).click();
  await expect(page.getByTestId('mode')).toHaveText('free');
  for (const id of CHAPTER_IDS) {
    await goTo(page, CHAPTER_IDS.indexOf(id));
    await expect(page.getByTestId('chapter')).toHaveAttribute('data-id', id, { timeout: 60000 });
    await expect(page.getByTestId('state')).toHaveText(/idle|talk|turn/, { timeout: 30000 });
    await page.getByRole('application').focus();
    await page.keyboard.press('KeyE');
    await expect(
      page.getByRole('dialog').getByRole('heading', { name: en.chapters[id].title }),
    ).toBeVisible({ timeout: 10000 });
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
  }
});

test('keyboard only at 1440x900: visible focus on every header control, menu, chapter and panel by keys', async ({
  page,
}) => {
  await open(page, { width: 1440, height: 900 });
  await expect(bubble(page)).toBeVisible({ timeout: 20000 });

  // Tab along the header from the logo: each stop must show a focus outline.
  await page.getByRole('banner').getByRole('link').focus();
  // Focus rings show for keyboard focus only, so arrive at the logo with real key presses.
  await page.keyboard.press('Tab');
  await page.keyboard.press('Shift+Tab');
  const seen: string[] = [];
  for (let i = 0; i < 6; i++) {
    if (i > 0) await page.keyboard.press('Tab');
    const info = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement;
      const cs = getComputedStyle(el);
      return {
        name: el.getAttribute('aria-label') ?? el.textContent?.trim() ?? el.tagName,
        outline: cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) >= 2,
        inHeader: Boolean(el.closest('header')),
      };
    });
    expect(info.outline, `focus outline on "${info.name}"`).toBe(true);
    expect(info.inHeader).toBe(true);
    seen.push(info.name);
  }
  expect(seen.join(' | ')).toMatch(/Guided Story.*Free Exploration.*English.*தமிழ்.*Menu/);

  // Menu by keyboard: Enter opens, Tab to Skills, Enter walks there.
  await page.keyboard.press('Enter');
  await expect(page.locator('#journey-menu')).toBeVisible();
  for (let i = 0; i < 4; i++) await page.keyboard.press('Tab');
  await expect(page.locator('#journey-menu').getByRole('button', { name: 'Skills' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('chapter')).toHaveAttribute('data-id', 'skills', {
    timeout: 60000,
  });
  await expect(bubble(page)).toHaveText(en.chapters.skills.dialogue, { timeout: 15000 });

  // Open the chapter with the keyboard, read it, and Escape back to where focus was.
  const opener = page.getByRole('button', { name: en.ui.openChapter });
  await opener.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog').getByRole('heading', { level: 2 })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(opener).toBeFocused();
});

for (const [name, width, height] of [
  ['phone-320x568', 320, 568],
  ['tablet-768x1024', 768, 1024],
  ['desktop-1440x900', 1440, 900],
] as const) {
  for (const language of ['en', 'ta'] as const) {
    test(`traditional page screenshot: ${name} (${language})`, async ({ page }) => {
      await page.addInitScript((lang) => {
        localStorage.setItem(
          'agilan.settings',
          JSON.stringify({ state: { language: lang }, version: 0 }),
        );
      }, language);
      await page.setViewportSize({ width, height });
      await page.goto('/');
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all(document.getAnimations().map((a) => a.finished));
      });
      expect(await overflowX(page)).toBeLessThanOrEqual(0);
      await page.screenshot({
        path: `${SHOTS}/traditional-${name}-${language}.png`,
        fullPage: true,
      });
    });
  }
}
