import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';

const locale = (l: string) =>
  JSON.parse(
    readFileSync(`src/i18n/locales/${l}.json`, 'utf8'),
  ) as typeof import('../../src/i18n/locales/en.json');
const en = locale('en');
const ta = locale('ta');

const scrollToFraction = (page: Page, f: number) =>
  page.evaluate((fr) => {
    window.scrollTo(0, fr * (document.documentElement.scrollHeight - window.innerHeight));
  }, f);
const overflowX = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
const marker = (page: Page, id: string) =>
  page.locator(`[data-testid=minimap] [data-chapter=${id}]`);
const playerX = async (page: Page) =>
  Number(await page.getByTestId('minimap-player').getAttribute('data-x'));

/** Small viewports: software-rendered WebGL is fill-rate bound (see KNOWN_LIMITATIONS, Phase 7). */
async function open(page: Page, size = { width: 520, height: 340 }, hash = '#journey') {
  const problems: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error') problems.push(m.text());
  });
  page.on('pageerror', (e) => problems.push(e.message));
  await page.setViewportSize(size);
  await page.goto(`/${hash}`);
  await expect(page.locator('canvas')).toBeVisible({ timeout: 20000 });
  await page.getByRole('button', { name: /^(Skip intro|அறிமுகத்தைத் தவிர்)$/ }).click();
  await expect(page.getByRole('button', { name: /^(Skip intro|அறிமுகத்தைத் தவிர்)$/ })).toHaveCount(
    0,
    { timeout: 15000 },
  );
  return problems;
}

test('Start My Journey opens the journey with its header; the logo leads back to the traditional page', async ({
  page,
}) => {
  await page.setViewportSize({ width: 520, height: 340 });
  await page.goto('/');
  await page.getByRole('button', { name: en.ui.start }).click();
  await expect(page).toHaveURL(/#journey$/);
  await expect(page.locator('canvas')).toBeVisible({ timeout: 20000 });
  await expect(page.getByRole('banner')).toBeVisible();
  await expect(page.getByTestId('position')).toHaveCount(0); // the diagnostic readout is not part of the real screen
  await expect(page.getByRole('progressbar', { name: en.ui.journeyProgress })).toBeVisible();

  await page.getByRole('link', { name: en.ui.home }).click();
  await expect(page.getByRole('heading', { level: 1, name: en.hero.greeting })).toBeVisible({
    timeout: 20000,
  });
});

test('the menu is a disclosure: opens, lists every chapter, Escape closes it and returns focus', async ({
  page,
}) => {
  const problems = await open(page);
  const toggle = page.getByRole('button', { name: 'Menu', exact: true });
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await toggle.click();
  const menu = page.locator('#journey-menu');
  await expect(menu.getByRole('navigation', { name: 'Chapters' }).getByRole('button')).toHaveCount(
    8,
  );
  await expect(menu.getByRole('link', { name: en.ui.traditional })).toBeVisible();
  await expect(menu.getByRole('link', { name: en.ui.downloadResume })).toHaveCount(0); // no resume is published
  await menu.getByText(en.ui.help).click();
  await expect(menu.getByText(en.guide.keyboard)).toBeVisible();

  await page.keyboard.press('Escape');
  await expect(menu).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Menu', exact: true })).toBeFocused();

  // A press outside closes it too.
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  await expect(menu).toBeVisible();
  await page.mouse.click(60, 300);
  await expect(menu).toHaveCount(0);
  expect(problems).toEqual([]);
});

test('mini-map and progress follow the journey: the marker moves, chapters fill in as they are visited', async ({
  page,
}) => {
  await open(page);
  const bar = page.getByRole('progressbar', { name: en.ui.journeyProgress });
  await expect(marker(page, 'welcome')).toHaveAttribute('data-visited', 'true', { timeout: 15000 });
  await expect(marker(page, 'welcome')).toHaveAttribute('data-current', 'true');
  await expect(marker(page, 'skills')).toHaveAttribute('data-visited', 'false');
  const x0 = await playerX(page);
  const v0 = Number(await bar.getAttribute('aria-valuenow'));

  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  await page.locator('#journey-menu').getByRole('button', { name: 'Skills', exact: true }).click();
  await expect(page.locator('#journey-menu')).toHaveCount(0); // choosing a chapter closes the menu
  await expect(marker(page, 'skills')).toHaveAttribute('data-visited', 'true', { timeout: 60000 });
  await expect(marker(page, 'skills')).toHaveAttribute('data-current', 'true');
  await expect(marker(page, 'welcome')).toHaveAttribute('data-current', 'false');
  await expect(marker(page, 'contact')).toHaveAttribute('data-visited', 'false');
  expect(await playerX(page)).toBeGreaterThan(x0 + 20);
  expect(Number(await bar.getAttribute('aria-valuenow'))).toBeGreaterThan(v0 + 20);
  await expect(page.getByTestId('minimap')).toHaveAttribute(
    'aria-label',
    new RegExp(en.chapters.skills.title),
  );
});

test('the control tip shows once: dismissing it is remembered across a reload', async ({
  page,
}) => {
  await open(page);
  const tip = page.getByTestId('control-tip');
  await expect(tip).toHaveText(new RegExp(en.guide.tipGuided));
  await page.getByRole('button', { name: en.ui.free }).click();
  await expect(tip).toHaveText(new RegExp(en.guide.tipFree.replace('.', '\\.')));
  await tip.getByRole('button', { name: en.ui.gotIt }).click();
  await expect(tip).toHaveCount(0);

  await page.reload();
  await expect(page.locator('canvas')).toBeVisible({ timeout: 20000 });
  await page.getByRole('button', { name: /^(Skip intro|அறிமுகத்தைத் தவிர்)$/ }).click();
  await expect(page.getByRole('button', { name: /^(Skip intro|அறிமுகத்தைத் தவிர்)$/ })).toHaveCount(
    0,
    { timeout: 15000 },
  );
  await expect(tip).toHaveCount(0);
});

test('the movement stick is offered only on touch devices', async ({ page, browser }) => {
  await open(page);
  await page.getByRole('button', { name: en.ui.free }).click();
  await expect(page.getByRole('button', { name: en.ui.free })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(page.getByTestId('joystick')).toHaveCount(0);

  const ctx = await browser.newContext({ hasTouch: true });
  const phone = await ctx.newPage();
  await open(phone, { width: 360, height: 640 });
  await phone.getByRole('button', { name: en.ui.free }).click();
  await expect(phone.getByTestId('joystick')).toBeVisible();
  await expect(phone.getByTestId('control-tip')).toHaveText(new RegExp(en.guide.tipTouch));
  await ctx.close();
});

for (const [name, language, dict] of [
  ['English', 'en', en],
  ['Tamil', 'ta', ta],
] as const) {
  test(`320px phone, ${name}: translated header and menu, nothing overflows, axe finds no violations`, async ({
    page,
  }) => {
    await page.addInitScript((lang) => {
      localStorage.setItem(
        'agilan.settings',
        JSON.stringify({ state: { language: lang }, version: 0 }),
      );
    }, language);
    const problems = await open(page, { width: 320, height: 568 });
    await expect(page.locator('html')).toHaveAttribute('lang', language);
    expect(await overflowX(page)).toBeLessThanOrEqual(0);
    await expect(page.getByTestId('control-tip')).toHaveText(new RegExp(dict.guide.tipGuided));

    // Every header control is on screen and at least 40px in both directions.
    const banner = page.getByRole('banner');
    for (const control of await banner.locator('a, button').all()) {
      const b = (await control.boundingBox())!;
      expect(b.x).toBeGreaterThanOrEqual(0);
      expect(b.x + b.width).toBeLessThanOrEqual(320);
      expect(Math.min(b.width, b.height)).toBeGreaterThanOrEqual(40);
    }
    await expect(banner.getByRole('button', { name: dict.ui.guided })).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    const scan = async () => {
      await page.evaluate(async () => {
        await Promise.all(document.getAnimations().map((a) => a.finished));
      });
      const r = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .exclude('canvas')
        .analyze();
      return r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`);
    };
    expect(await scan()).toEqual([]);

    await page.getByRole('button', { name: dict.ui.menu, exact: true }).click();
    const menu = page.locator('#journey-menu');
    await expect(
      menu.getByRole('navigation', { name: dict.ui.chapters }).getByRole('button', {
        name: dict.sections.skills,
        exact: true,
      }),
    ).toBeVisible();
    await menu.getByText(dict.ui.help).click();
    expect(await overflowX(page)).toBeLessThanOrEqual(0);
    const box = (await menu.boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(320);
    expect(await scan()).toEqual([]);
    expect(problems).toEqual([]);
  });
}

test('switching language in the header retranslates the journey in place and is remembered', async ({
  page,
}) => {
  await open(page);
  await page.getByRole('button', { name: 'தமிழ்' }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'ta');
  await expect(page.getByTestId('dialogue-text')).toHaveText(ta.chapters.welcome.dialogue, {
    timeout: 15000,
  });
  await expect(page.getByRole('progressbar', { name: ta.ui.journeyProgress })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('button', { name: ta.ui.skipIntro })).toBeVisible({ timeout: 20000 });
});

test('free mode: the progress strip tracks the nearest point on the road', async ({ page }) => {
  await open(page);
  await scrollToFraction(page, 0.5);
  const bar = page.getByRole('progressbar', { name: en.ui.journeyProgress });
  await expect
    .poll(async () => Number(await bar.getAttribute('aria-valuenow')), { timeout: 60000 })
    .toBeGreaterThan(30);
  const guided = Number(await bar.getAttribute('aria-valuenow'));
  await page.getByRole('button', { name: en.ui.free }).click();
  await page.waitForTimeout(1500);
  expect(Math.abs(Number(await bar.getAttribute('aria-valuenow')) - guided)).toBeLessThanOrEqual(8);
});
