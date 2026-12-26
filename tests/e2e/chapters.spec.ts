import { expect, test, type Page } from '@playwright/test';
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
    await page.getByRole('button', { name: 'Skip intro' }).click();
    await expect(page.getByRole('button', { name: 'Skip intro' })).toHaveCount(0, {
      timeout: 15000,
    });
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

  await page.getByRole('button', { name: 'Skip intro' }).click();
  await expect(page.getByRole('button', { name: 'Skip intro' })).toHaveCount(0, { timeout: 15000 });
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
  await expect(page.getByRole('button', { name: 'Skip intro' })).toHaveCount(0);
  await expect(camera(page)).not.toHaveText('intro');
  await expect(bubble(page)).toHaveText(en.chapters.welcome.dialogue);
});

test('arriving at a chapter shows its line, talks, focuses the camera, and leaving clears it', async ({
  page,
}) => {
  await open(page);
  await page
    .getByRole('navigation', { name: 'Chapters' })
    .getByRole('button', { name: 'Education' })
    .click();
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
    await page.evaluate(() => document.querySelector('main > div')?.hasAttribute('inert')),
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
    await page.evaluate(() => document.querySelector('main > div')?.hasAttribute('inert')),
  ).toBe(false);
});

test('chapters with no confirmed content say so honestly, and Close works', async ({ page }) => {
  await open(page);
  await page
    .getByRole('navigation', { name: 'Chapters' })
    .getByRole('button', { name: 'Projects' })
    .click();
  // Wait for the Projects line itself: the avatar passes other chapters on the way, each with its own bubble.
  await expect(bubble(page)).toHaveText(en.chapters.projects.dialogue, { timeout: 90000 });
  await page.getByRole('button', { name: 'Open chapter' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('heading', { name: en.chapters.projects.title })).toBeVisible();
  await expect(dialog.getByRole('note')).toHaveText(en.empty.unconfirmed);
  await dialog.getByRole('button', { name: 'Close' }).click();
  await expect(dialog).toHaveCount(0);
});

test('scrolling away closes the panel and restores a usable page', async ({ page }) => {
  await open(page);
  await page.getByRole('button', { name: 'Open chapter' }).click({ timeout: 15000 });
  await expect(page.getByRole('dialog')).toBeVisible();
  await scrollToFraction(page, 0.6);
  await expect(page.getByRole('dialog')).toHaveCount(0, { timeout: 60000 });
  expect(
    await page.evaluate(() => document.querySelector('main > div')?.hasAttribute('inert')),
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
  await page
    .getByRole('navigation', { name: 'Chapters' })
    .getByRole('button', { name: 'Education' })
    .click();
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
