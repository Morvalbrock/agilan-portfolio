import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';
import { LANDMARK_ORIGINS } from '../../src/world/landmarks';

const locale = (l: string) =>
  JSON.parse(
    readFileSync(`src/i18n/locales/${l}.json`, 'utf8'),
  ) as typeof import('../../src/i18n/locales/en.json');
const en = locale('en');
const ta = locale('ta');

const state = (page: Page) => page.getByTestId('state');
const camera = (page: Page) => page.getByTestId('camera');
const bubble = (page: Page) => page.getByTestId('dialogue-text');
const yaw = async (page: Page) => Number(await state(page).getAttribute('data-yaw'));
const pos = async (page: Page) => {
  const el = page.getByTestId('position');
  return { x: Number(await el.getAttribute('data-x')), z: Number(await el.getAttribute('data-z')) };
};
const angleDiff = (a: number, b: number) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
/** Facing that looks away from a landmark, toward a camera standing on the far side of the avatar. */
async function facesCameraAwayFrom(page: Page, chapter: keyof typeof LANDMARK_ORIGINS) {
  const [lx, lz] = LANDMARK_ORIGINS[chapter];
  const p = await pos(page);
  return angleDiff(await yaw(page), Math.atan2(p.x - lx, p.z - lz));
}
const scrollToFraction = (page: Page, f: number) =>
  page.evaluate((fr) => {
    window.scrollTo(0, fr * (document.documentElement.scrollHeight - window.innerHeight));
  }, f);

/** Chapters and Reset live in the header menu, which closes itself after each choice. */
async function menuItem(page: Page, name: string) {
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  return page.locator('#journey-menu').getByRole('button', { name, exact: true });
}

async function open(page: Page, opts: { skipIntro?: boolean; width?: number } = {}) {
  const problems: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error') problems.push(m.text());
  });
  page.on('pageerror', (e) => problems.push(e.message));
  // Small viewport: software-rendered WebGL is fill-rate bound (see KNOWN_LIMITATIONS, Phase 7).
  await page.setViewportSize({ width: opts.width ?? 520, height: 340 });
  await page.goto('/#journey-preview');
  await expect(page.locator('canvas')).toBeVisible({ timeout: 20000 });
  await expect(page.getByTestId('chapter')).toHaveAttribute('data-id', 'welcome', {
    timeout: 20000,
  });
  if (opts.skipIntro !== false) {
    await page.getByRole('button', { name: /^(Skip intro|அறிமுகத்தைத் தவிர்)$/ }).click();
    await expect(page.getByRole('button', { name: /^(Skip intro|அறிமுகத்தைத் தவிர்)$/ })).toHaveCount(
      0,
      {
        timeout: 15000,
      },
    );
  }
  return problems;
}

test('intro plays, can be skipped, and then Agilan waves at Welcome facing the camera', async ({
  page,
}) => {
  const problems = await open(page, { skipIntro: false });
  await expect(camera(page)).toHaveText('intro');
  await expect(bubble(page)).toHaveCount(0); // no greeting until the intro is over
  await page.locator('canvas').screenshot({ path: 'test-results/screens/chapters-intro.png' });

  await page.getByRole('button', { name: /^(Skip intro|அறிமுகத்தைத் தவிர்)$/ }).click();
  await expect(page.getByRole('button', { name: /^(Skip intro|அறிமுகத்தைத் தவிர்)$/ })).toHaveCount(
    0,
    { timeout: 15000 },
  );
  await expect(state(page)).toHaveText(/wave|turn/, { timeout: 10000 });
  await expect(bubble(page)).toHaveText(en.chapters.welcome.dialogue);
  await expect(camera(page)).toHaveText('focus');
  await page.waitForTimeout(1200);
  await page.locator('canvas').screenshot({ path: 'test-results/screens/chapters-welcome.png' });

  // Standing still, the avatar faces the camera, which has swung to the far side of him from the house.
  await expect
    .poll(() => facesCameraAwayFrom(page, 'welcome'), { timeout: 10000 })
    .toBeLessThan(0.3);
  expect(problems).toEqual([]);
});

test('reduced motion: no intro, no skip button, the camera cuts straight to the framing', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page, { skipIntro: false });
  await expect(page.getByRole('button', { name: /^(Skip intro|அறிமுகத்தைத் தவிர்)$/ })).toHaveCount(0);
  await expect(camera(page)).not.toHaveText('intro');
  await expect(bubble(page)).toHaveText(en.chapters.welcome.dialogue);
});

test('arriving at a chapter shows its line, talks, focuses the camera, and leaving clears it', async ({
  page,
}) => {
  await open(page);
  await (await menuItem(page, 'Education')).click();
  await expect(bubble(page)).toHaveText(en.chapters.education.dialogue, { timeout: 45000 });
  await expect(state(page)).toHaveText(/talk|turn/, { timeout: 10000 });
  await expect(camera(page)).toHaveText('focus');
  await expect
    .poll(() => facesCameraAwayFrom(page, 'education'), { timeout: 10000 })
    .toBeLessThan(0.3);
  await page.waitForTimeout(800);
  await page.locator('canvas').screenshot({ path: 'test-results/screens/chapters-education.png' });

  // Scroll on to open ground between chapters: bubble gone, camera back to following.
  await page.evaluate(() => window.scrollBy(0, 0.07 * document.documentElement.scrollHeight));
  await expect(bubble(page)).toHaveCount(0, { timeout: 30000 });
  await expect(camera(page)).toHaveText('follow', { timeout: 10000 });
});

test('the chapter panel is an accessible dialog: focus in, background inert, Tab contained, Escape restores focus', async ({
  page,
}) => {
  await open(page);
  const opener = page.getByRole('button', { name: 'Open chapter' });
  await expect(opener).toBeVisible({ timeout: 15000 });
  await opener.focus();
  await opener.press('Enter');

  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('heading', { name: en.chapters.welcome.title })).toBeFocused();
  await expect(dialog).toContainText(en.profile.summary); // real content, from the shared sections
  expect(
    await page.evaluate(() => document.querySelector('main')?.parentElement?.hasAttribute('inert')),
  ).toBe(true);

  for (let i = 0; i < 6; i++) {
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => !!document.activeElement?.closest('[role=dialog]'))).toBe(
      true,
    );
  }

  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(opener).toBeFocused();
  expect(
    await page.evaluate(() => document.querySelector('main')?.parentElement?.hasAttribute('inert')),
  ).toBe(false);
});

test('chapters with no confirmed content say so honestly, and Close works', async ({ page }) => {
  await open(page);
  await (await menuItem(page, 'Projects')).click();
  // Wait for the Projects line itself: the avatar passes other chapters on the way, each with its own bubble.
  await expect(bubble(page)).toHaveText(en.chapters.projects.dialogue, { timeout: 90000 });
  await page.getByRole('button', { name: 'Open chapter' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('heading', { name: en.chapters.projects.title })).toBeVisible();
  await expect(dialog.getByRole('note')).toHaveText(en.empty.unconfirmed);
  await dialog.getByRole('button', { name: 'Close' }).click();
  await expect(dialog).toHaveCount(0);
});

test('a programmatic scroll away still closes the panel (safety net) and restores a usable page', async ({
  page,
}) => {
  await open(page);
  await page.getByRole('button', { name: 'Open chapter' }).click({ timeout: 15000 });
  await expect(page.getByRole('dialog')).toBeVisible();
  await scrollToFraction(page, 0.6);
  await expect(page.getByRole('dialog')).toHaveCount(0, { timeout: 60000 });
  expect(
    await page.evaluate(() => document.querySelector('main')?.parentElement?.hasAttribute('inert')),
  ).toBe(false);
});

test('on a phone the panel is a bottom sheet that spans the width', async ({ page }) => {
  await open(page);
  await page.getByRole('button', { name: 'Open chapter' }).click({ timeout: 15000 });
  const box = (await page.getByRole('dialog').boundingBox())!;
  expect(box.x).toBeLessThan(1);
  expect(box.width).toBeGreaterThan(518);
  expect(box.y + box.height).toBeGreaterThan(338);
  expect(box.height).toBeLessThan(340 * 0.7);
});

test('free mode: interacting opens the panel and plays the greeting', async ({ page }) => {
  await open(page);
  await page.getByRole('button', { name: 'Free Exploration' }).click();
  await (await menuItem(page, 'Education')).click();
  await expect(page.getByRole('button', { name: /Interact/ })).toBeVisible({ timeout: 45000 });
  await expect(state(page)).toHaveText('idle', { timeout: 15000 });
  await page.getByRole('button', { name: /Interact/ }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(state(page)).toHaveText(/talk|turn/);
  await expect(bubble(page)).toHaveText(en.chapters.education.dialogue);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('Tamil: the dialogue and panel heading are in Tamil with no unexpected errors', async ({
  page,
}) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      'agilan.settings',
      JSON.stringify({ state: { language: 'ta' }, version: 0 }),
    );
  });
  const problems = await open(page);
  await expect(bubble(page)).toHaveText(ta.chapters.welcome.dialogue);
  await page.getByRole('button', { name: ta.ui.openChapter }).click();
  await expect(
    page.getByRole('dialog').getByRole('heading', { name: ta.chapters.welcome.title }),
  ).toBeVisible();
  expect(problems).toEqual([]);
});

test('switching to free mode ends the greeting instead of leaving him talking to no one', async ({
  page,
}) => {
  await open(page);
  await expect(state(page)).toHaveText(/wave|turn|idle/, { timeout: 15000 });
  await expect(bubble(page)).toHaveText(en.chapters.welcome.dialogue);
  await page.getByRole('button', { name: 'Free Exploration' }).click();
  await expect(bubble(page)).toHaveCount(0);
  await expect(state(page)).toHaveText('idle', { timeout: 10000 });
});

const scrollY = (page: Page) => page.evaluate(() => Math.round(window.scrollY));

test('an open panel holds the journey still: wheel, Space, PageDown and arrows do not scroll or move him', async ({
  page,
}) => {
  await open(page);
  await page.getByRole('button', { name: 'Open chapter' }).click({ timeout: 15000 });
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  const y0 = await scrollY(page);
  const p0 = await pos(page);

  await page.mouse.move(400, 120); // over the scene, outside the panel
  await page.mouse.wheel(0, 900);
  await page.mouse.move(260, 200); // over the panel (a bottom sheet on this width)
  await page.mouse.wheel(0, 900);
  for (const key of ['Space', 'PageDown', 'ArrowDown', 'End']) await page.keyboard.press(key);
  await page.waitForTimeout(2500); // long enough for any walk to have started

  expect(await scrollY(page)).toBe(y0);
  expect(await pos(page)).toEqual(p0);
  await expect(dialog).toBeVisible();
  await expect(page.getByTestId('chapter')).toHaveAttribute('data-id', 'welcome');
});

test('the scroll lock is released by Escape, by Close, and by leaving the screen with the panel open', async ({
  page,
}) => {
  await open(page);
  const lockIsOff = () =>
    page.evaluate(() => getComputedStyle(document.documentElement).overflow !== 'hidden');
  const opener = page.getByRole('button', { name: 'Open chapter' });

  await opener.click({ timeout: 15000 });
  expect(await lockIsOff()).toBe(false);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  expect(await lockIsOff()).toBe(true);
  const y = await scrollY(page);
  await page.mouse.move(400, 120);
  await page.mouse.wheel(0, 300);
  await expect.poll(() => scrollY(page), { timeout: 5000 }).toBeGreaterThan(y); // scrolling works again

  await scrollToFraction(page, 0);
  await expect(opener).toBeVisible({ timeout: 30000 });
  await opener.click();
  await page.getByRole('dialog').getByRole('button', { name: 'Close' }).click();
  expect(await lockIsOff()).toBe(true);

  await opener.click();
  expect(await lockIsOff()).toBe(false);
  await page.evaluate(() => {
    window.location.hash = '#top'; // away to the traditional page while the panel is open
  });
  await expect(page.getByRole('main').getByRole('heading', { level: 1 })).toBeVisible({
    timeout: 20000,
  });
  expect(await lockIsOff()).toBe(true);
  const before = await scrollY(page);
  await page.mouse.wheel(0, 600);
  await expect.poll(() => scrollY(page), { timeout: 5000 }).toBeGreaterThan(before);
});

test('chapters hold the avatar still for a stretch of scroll: slows into a chapter and stays greeting', async ({
  page,
}) => {
  await open(page);
  await (await menuItem(page, 'Skills')).click();
  await expect(bubble(page)).toHaveText(en.chapters.skills.dialogue, { timeout: 60000 });
  await expect(state(page)).toHaveText(/talk|turn/, { timeout: 10000 });
  const at = await pos(page);
  const scrollable = await page.evaluate(
    () => document.documentElement.scrollHeight - window.innerHeight,
  );

  // A nudge of the page (1.2% of its range, inside the chapter's 4% band) must not move him or end the greeting.
  await page.evaluate((px) => window.scrollBy(0, -px), scrollable * 0.012);
  await page.waitForTimeout(1500);
  expect(await pos(page)).toEqual(at);
  await expect(bubble(page)).toHaveText(en.chapters.skills.dialogue);

  // Scrolling clear of the band sets him walking again.
  await page.evaluate((px) => window.scrollBy(0, -px), scrollable * 0.08);
  await expect(state(page)).toHaveText(/walk|run/, { timeout: 10000 });
});

test('natural scrolling alone reaches chapters: stopping near one lands on it and greets', async ({
  page,
}) => {
  await open(page);
  // Scroll in wheel-sized steps the way a reader would, and stop at the first greeting.
  await page.mouse.move(400, 120);
  const seen = new Set<string>();
  for (let i = 0; i < 60 && seen.size < 2; i++) {
    await page.mouse.wheel(0, 140);
    await page.waitForTimeout(700);
    const t = await bubble(page)
      .count()
      .then(async (n) => (n ? await bubble(page).textContent() : null));
    if (t) seen.add(t);
  }
  expect(seen.size).toBeGreaterThanOrEqual(2); // Welcome, then at least one more, reached by plain scrolling
});

for (const [name, language] of [
  ['English', 'en'],
  ['Tamil', 'ta'],
] as const) {
  test(`axe: no violations with the dialogue bubble and with the chapter panel open (${name})`, async ({
    page,
  }) => {
    await page.addInitScript((lang) => {
      localStorage.setItem(
        'agilan.settings',
        JSON.stringify({ state: { language: lang }, version: 0 }),
      );
    }, language);
    await open(page);
    await expect(bubble(page)).toBeVisible({ timeout: 15000 });
    const settle = () =>
      page.evaluate(async () => {
        await Promise.all(document.getAnimations().map((a) => a.finished));
      });
    await settle();
    const scan = () =>
      new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .exclude('canvas') // WebGL pixels are not analysable; the canvas has its own labelled wrapper
        .analyze();

    const bubbleScan = await scan();
    expect(
      bubbleScan.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`),
    ).toEqual([]);

    await page
      .getByRole('button', { name: language === 'ta' ? ta.ui.openChapter : en.ui.openChapter })
      .click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await settle();
    const panelScan = await scan();
    expect(
      panelScan.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`),
    ).toEqual([]);
  });
}
