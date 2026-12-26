import { expect, test, type Page } from '@playwright/test';

const pos = async (page: Page) => {
  const el = page.getByTestId('position');
  return { x: Number(await el.getAttribute('data-x')), z: Number(await el.getAttribute('data-z')) };
};
const progress = async (page: Page) =>
  Number(await page.getByTestId('progress').getAttribute('data-value'));
const dist = (a: { x: number; z: number }, b: { x: number; z: number }) =>
  Math.hypot(a.x - b.x, a.z - b.z);
const scrollFraction = (page: Page) =>
  page.evaluate(
    () => window.scrollY / (document.documentElement.scrollHeight - window.innerHeight),
  );
const scrollToFraction = (page: Page, f: number) =>
  page.evaluate((fr) => {
    window.scrollTo(0, fr * (document.documentElement.scrollHeight - window.innerHeight));
  }, f);

/** Chapters and Reset live in the header menu, which closes itself after each choice. */
async function menuItem(page: Page, name: string) {
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  return page.locator('#journey-menu').getByRole('button', { name, exact: true });
}

async function open(page: Page) {
  const problems: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error') problems.push(m.text());
  });
  page.on('pageerror', (e) => problems.push(e.message));
  // Software-rendered WebGL fills pixels slowly (2.9 fps at 1280x800, 21 fps here); a small viewport keeps game
  // time at real time. It is also the low-quality, phone-sized layout.
  await page.setViewportSize({ width: 520, height: 340 });
  await page.goto('/#journey-preview');
  await expect(page.locator('canvas')).toBeVisible({ timeout: 20000 });
  // The first frame of the guided driver activates the welcome chapter: the avatar is live.
  await expect(page.getByTestId('chapter')).toHaveAttribute('data-id', 'welcome', {
    timeout: 20000,
  });
  return problems;
}

/** Sample the avatar every ~100 ms and return the largest jump between samples, in world units. */
async function maxJump(page: Page, samples: number) {
  let prev = await pos(page);
  let max = 0;
  for (let i = 0; i < samples; i++) {
    await page.waitForTimeout(100);
    const p = await pos(page);
    max = Math.max(max, dist(prev, p));
    prev = p;
  }
  return max;
}

async function goFree(page: Page) {
  // The intro camera is directed (no orbit, wide view); skip it so free mode starts from the follow camera.
  const skip = page.getByRole('button', { name: /^(Skip intro|அறிமுகத்தைத் தவிர்)$/ });
  if (await skip.count()) await skip.click().catch(() => {}); // it may have just finished on its own
  await expect(page.getByTestId('camera')).not.toHaveText('intro', { timeout: 10000 });
  await page.getByRole('button', { name: 'Free Exploration' }).click();
  await expect(page.getByTestId('mode')).toHaveText('free');
  await expect(page.getByTestId('camera')).toHaveText('follow', { timeout: 10000 });
}

test('guided: scrolling walks the path to the last chapter and back, in both directions', async ({
  page,
}) => {
  const problems = await open(page);
  await expect(page.getByTestId('mode')).toHaveText('guided');

  await scrollToFraction(page, 0.5);
  await expect(page.getByTestId('state')).toHaveText(/walk|run/, { timeout: 10000 });
  await page.waitForTimeout(600);
  await page.locator('canvas').screenshot({ path: 'test-results/screens/journey-walking.png' });
  // Page scroll is not linear in progress (each chapter holds the avatar still for a stretch), so assert the
  // avatar settles somewhere around the middle of the journey rather than at exactly 0.5.
  await expect.poll(() => progress(page), { timeout: 40000 }).toBeGreaterThan(0.3);
  expect(await progress(page)).toBeLessThan(0.7);
  await expect(page.getByTestId('state')).toHaveText(/idle|talk/, { timeout: 40000 });

  await scrollToFraction(page, 1);
  await expect.poll(async () => (await pos(page)).x, { timeout: 60000 }).toBeGreaterThan(71);
  await expect(page.getByTestId('chapter')).toHaveAttribute('data-id', 'contact', {
    timeout: 10000,
  });
  const end = await pos(page);
  expect(dist(end, { x: 72, z: 5 })).toBeLessThan(1.5);
  await page.locator('canvas').screenshot({ path: 'test-results/screens/journey-contact.png' });

  // Reverse scroll: the avatar walks back all the way, and never leaves the path's ends.
  await scrollToFraction(page, 0);
  await expect.poll(async () => (await pos(page)).x, { timeout: 90000 }).toBeLessThan(1);
  await expect(page.getByTestId('chapter')).toHaveAttribute('data-id', 'welcome', {
    timeout: 10000,
  });
  expect(problems).toEqual([]);
});

test('guided: clicking a chapter scrolls the page and the avatar arrives at its checkpoint', async ({
  page,
}) => {
  await open(page);
  await (await menuItem(page, 'Skills')).click();
  await expect.poll(() => scrollFraction(page), { timeout: 10000 }).toBeGreaterThan(0.3);
  await expect(page.getByTestId('chapter')).toHaveAttribute('data-id', 'skills', {
    timeout: 40000,
  });
  expect(dist(await pos(page), { x: 30, z: 6 })).toBeLessThan(2.5);
  await expect(await menuItem(page, 'Skills')).toHaveAttribute('aria-current', 'location');
});

test('guided: the page is never trapped (wheel and arrow keys scroll it natively)', async ({
  page,
}) => {
  await open(page);
  await page.mouse.move(640, 400);
  await page.mouse.wheel(0, 600);
  await expect
    .poll(() => page.evaluate(() => window.scrollY), { timeout: 5000 })
    .toBeGreaterThan(100);
  const y = await page.evaluate(() => window.scrollY);
  await page.getByRole('application').focus();
  await page.keyboard.press('ArrowDown');
  await expect
    .poll(() => page.evaluate(() => window.scrollY), { timeout: 5000 })
    .toBeGreaterThan(y);
});

test('switching modes never teleports the avatar, in either direction', async ({ page }) => {
  await open(page);
  await scrollToFraction(page, 0.45);
  await expect.poll(() => progress(page), { timeout: 40000 }).toBeGreaterThan(0.3);
  // Resting inside a chapter, the avatar greets (talk); between chapters it idles.
  await expect(page.getByTestId('state')).toHaveText(/idle|talk/, { timeout: 10000 });

  const before = await pos(page);
  await goFree(page);
  expect(dist(before, await pos(page))).toBeLessThan(0.6);

  // Walk off the road (D = right of the camera), then go back to guided.
  await page.getByRole('application').focus();
  await page.keyboard.down('KeyD');
  await page.waitForTimeout(2500);
  await page.keyboard.up('KeyD');
  await expect(page.getByTestId('state')).toHaveText('idle', { timeout: 5000 });
  const off = await pos(page);
  expect(dist(off, before)).toBeGreaterThan(3);

  await page.getByRole('button', { name: 'Guided Story' }).click();
  await expect(page.getByTestId('mode')).toHaveText('guided');
  // The gap to the path closes at a walking pace: no sample-to-sample jump anywhere near a teleport.
  const jump = await maxJump(page, 25);
  expect(jump).toBeLessThan(1.2);
  // The page scroll was set to where the avatar is, not left at the top.
  expect(await scrollFraction(page)).toBeGreaterThan(0.3);
});

test('free: WASD moves relative to the camera, Shift runs, and keys need focus', async ({
  page,
}) => {
  await open(page);
  await goFree(page);
  const start = await pos(page);

  await page.getByRole('button', { name: 'Menu', exact: true }).focus();
  await page.keyboard.down('KeyW'); // not focused on the stage: must do nothing
  await page.waitForTimeout(500);
  await page.keyboard.up('KeyW');
  expect(dist(start, await pos(page))).toBeLessThan(0.1);

  await page.getByRole('application').focus();
  await page.keyboard.down('KeyW');
  await expect(page.getByTestId('state')).toHaveText('walk', { timeout: 5000 });
  await page.waitForTimeout(1200);
  await page.locator('canvas').screenshot({ path: 'test-results/screens/journey-free-walk.png' });
  await page.keyboard.up('KeyW');
  const moved = await pos(page);
  // Initial camera at (-9,8,9) looks toward +x/-z, so W goes +x and -z.
  expect(moved.x).toBeGreaterThan(start.x + 0.8);
  expect(moved.z).toBeLessThan(start.z - 0.8);

  await page.keyboard.down('Shift');
  await page.keyboard.down('KeyD');
  await expect(page.getByTestId('state')).toHaveText('run', { timeout: 5000 });
  await page.keyboard.up('KeyD');
  await page.keyboard.up('Shift');
});

test('free: a chapter button walks the avatar there along the road, and E interacts on arrival', async ({
  page,
}) => {
  await open(page);
  await goFree(page);
  await (await menuItem(page, 'Education')).click();
  await expect(page.getByTestId('state')).toHaveText(/walk|run/, { timeout: 5000 });
  await expect
    .poll(async () => dist(await pos(page), { x: 10, z: -8 }), { timeout: 45000 })
    .toBeLessThan(1.2);
  await expect(page.getByTestId('state')).toHaveText('idle', { timeout: 5000 });
  await expect(page.getByTestId('chapter')).toHaveAttribute('data-id', 'education');

  const interact = page.getByRole('button', { name: /Interact/ });
  await expect(interact).toBeVisible();
  await interact.click();
  await expect(page.getByTestId('state')).toHaveText('talk');
  await page.locator('canvas').screenshot({ path: 'test-results/screens/journey-interact.png' });
});

test('free: pressing a key cancels click-travel and the player takes over', async ({ page }) => {
  await open(page);
  await goFree(page);
  await (await menuItem(page, 'Projects')).click();
  await expect(page.getByTestId('state')).toHaveText(/walk|run/, { timeout: 5000 });
  await page.getByRole('application').focus();
  await page.keyboard.down('KeyS'); // back toward the camera, away from the destination
  await page.waitForTimeout(400);
  await page.keyboard.up('KeyS');
  await expect(page.getByTestId('state')).toHaveText('idle', { timeout: 5000 });
  const stopped = await pos(page);
  await page.waitForTimeout(1500);
  expect(dist(stopped, await pos(page))).toBeLessThan(0.1); // travel did not resume
});

test('free: clicking the ground walks there, ignoring camera drags', async ({ page }) => {
  await open(page);
  await goFree(page);
  const start = await pos(page);
  const box = (await page.locator('canvas').boundingBox())!;

  // A drag orbits the camera and must not start a walk.
  await page.mouse.move(box.x + 300, box.y + 500);
  await page.mouse.down();
  await page.mouse.move(box.x + 380, box.y + 520, { steps: 6 });
  await page.mouse.up();
  await page.waitForTimeout(800);
  expect(dist(start, await pos(page))).toBeLessThan(0.1);

  await page.mouse.click(box.x + box.width * 0.6, box.y + box.height * 0.92);
  await expect(page.getByTestId('state')).toHaveText(/walk|run/, { timeout: 5000 });
  await expect(page.getByTestId('state')).toHaveText('idle', { timeout: 40000 });
  expect(dist(start, await pos(page))).toBeGreaterThan(2.5);
});

test('free: the on-screen stick walks and re-centres on release', async ({ page }) => {
  // The stick is offered only on touch devices; report one, and drive the pad with pointer events.
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'maxTouchPoints', { get: () => 5 });
  });
  await open(page);
  await goFree(page);
  const start = await pos(page);
  const pad = (await page.getByTestId('joystick').boundingBox())!;
  const cx = pad.x + pad.width / 2;
  const cy = pad.y + pad.height / 2;

  await page.mouse.move(cx, cy);
  await page.mouse.down();
  await page.mouse.move(cx + pad.width * 0.3, cy, { steps: 4 });
  await expect(page.getByTestId('state')).toHaveText('walk', { timeout: 5000 });
  await page.mouse.move(cx + pad.width * 0.9, cy, { steps: 4 }); // pushed to the edge: run
  await expect(page.getByTestId('state')).toHaveText('run', { timeout: 5000 });
  await page.mouse.up();
  await expect(page.getByTestId('state')).toHaveText('idle', { timeout: 5000 });
  expect(dist(start, await pos(page))).toBeGreaterThan(1);
});

test('reset returns the avatar to the start in both modes', async ({ page }) => {
  await open(page);
  await scrollToFraction(page, 0.3);
  await expect.poll(async () => (await pos(page)).x, { timeout: 40000 }).toBeGreaterThan(15);
  await (await menuItem(page, 'Reset')).click();
  await expect
    .poll(async () => dist(await pos(page), { x: 0, z: 0 }), { timeout: 5000 })
    .toBeLessThan(0.5);
  expect(await scrollFraction(page)).toBeLessThan(0.01);
  await page.waitForTimeout(800); // it must stay there, not be dragged back to the old progress
  expect(dist(await pos(page), { x: 0, z: 0 })).toBeLessThan(0.5);

  await goFree(page);
  await page.getByRole('application').focus();
  await page.keyboard.down('KeyW');
  await page.waitForTimeout(1500);
  await page.keyboard.up('KeyW');
  expect(dist(await pos(page), { x: 0, z: 0 })).toBeGreaterThan(1);
  await (await menuItem(page, 'Reset')).click();
  await expect
    .poll(async () => dist(await pos(page), { x: 0, z: 0 }), { timeout: 5000 })
    .toBeLessThan(0.5);
});

/** Every element from the canvas up to <html> whose computed touch-action is exactly "none". */
const touchBlockers = (page: Page) =>
  page.evaluate(() => {
    const out: string[] = [];
    for (let e: HTMLElement | null = document.querySelector('canvas'); e; e = e.parentElement) {
      if (getComputedStyle(e).touchAction === 'none') out.push(e.tagName.toLowerCase());
    }
    return out;
  });

test('guided: a touch swipe over the scene scrolls the page (nothing above the canvas blocks panning)', async ({
  browser,
}) => {
  const ctx = await browser.newContext({ hasTouch: true, viewport: { width: 520, height: 340 } });
  const page = await ctx.newPage();
  await page.goto('/#journey-preview');
  await expect(page.getByTestId('chapter')).toHaveAttribute('data-id', 'welcome', {
    timeout: 20000,
  });
  expect(await touchBlockers(page)).toEqual([]);

  // A real touch swipe through the browser's input pipeline, over the scene (right of the control panel).
  // (Input.synthesizeScrollGesture does nothing in headless Chromium, even on a plain page, so it is not used.)
  const cdp = await ctx.newCDPSession(page);
  const finger = (y: number) => [{ x: 400, y, id: 1 }];
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: finger(300) });
  for (let y = 300; y >= 60; y -= 20) {
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: finger(y) });
    await page.waitForTimeout(16);
  }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await expect
    .poll(() => page.evaluate(() => window.scrollY), { timeout: 10000 })
    .toBeGreaterThan(100);

  // In free mode the page does not scroll and the controls own touch: orbiting must still work, once the
  // intro has finished (orbiting is off while the camera is directed).
  const skip = page.getByRole('button', { name: /^(Skip intro|அறிமுகத்தைத் தவிர்)$/ });
  if (await skip.count()) await skip.click({ timeout: 3000 }).catch(() => {}); // it may have just finished
  await expect(page.getByTestId('camera')).not.toHaveText('intro', { timeout: 10000 });
  await page.getByRole('button', { name: 'Free Exploration' }).click();
  await expect(page.getByTestId('mode')).toHaveText('free');
  await expect(page.getByTestId('camera')).toHaveText('follow');
  expect((await touchBlockers(page)).length).toBeGreaterThan(0);
  await page.getByRole('button', { name: 'Guided Story' }).click();
  await expect(page.getByTestId('mode')).toHaveText('guided');
  expect(await touchBlockers(page)).toEqual([]);
  await ctx.close();
});

test('a Reset made earlier is not replayed when another 3D preview mounts', async ({ page }) => {
  await open(page);
  await (await menuItem(page, 'Reset')).click();
  await expect(page.getByTestId('position')).toHaveAttribute('data-x', '0.00');
  // Same page (store survives): the character stage starts at z = -1 and must stay there.
  await page.evaluate(() => {
    window.location.hash = '#character-preview';
  });
  await expect(page.getByRole('button', { name: 'Wave' })).toBeVisible({ timeout: 20000 });
  await expect(page.getByTestId('position')).toHaveAttribute('data-z', '-1.00', {
    timeout: 10000,
  });
  await page.waitForTimeout(1000);
  await expect(page.getByTestId('position')).toHaveAttribute('data-z', '-1.00');
});
