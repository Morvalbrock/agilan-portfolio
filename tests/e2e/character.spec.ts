import { expect, test, type Page } from '@playwright/test';

const state = (page: Page) => page.getByTestId('state');
const pos = async (page: Page) => {
  const el = page.getByTestId('position');
  return { x: Number(await el.getAttribute('data-x')), z: Number(await el.getAttribute('data-z')) };
};

async function open(page: Page) {
  const problems: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error') problems.push(m.text());
  });
  page.on('pageerror', (e) => problems.push(e.message));
  await page.setViewportSize({ width: 1200, height: 800 });
  await page.goto('/#character-preview');
  await expect(page.locator('canvas')).toBeVisible({ timeout: 15000 });
  await expect(state(page)).toHaveText('idle', { timeout: 10000 });
  // The avatar starts at z = -1; wait until the readout reflects that, not the store defaults.
  await expect(page.getByTestId('position')).toHaveAttribute('data-z', '-1.00');
  return problems;
}

test('plays every gesture from real buttons and returns to idle', async ({ page }) => {
  const problems = await open(page);
  const shot = (n: string) =>
    page.locator('canvas').screenshot({ path: `test-results/screens/character-${n}.png` });

  await shot('idle');
  await page.getByRole('button', { name: 'Wave' }).click();
  await expect(state(page)).toHaveText('wave');
  await page.waitForTimeout(400);
  await shot('wave');
  // wave is a one-shot: it must end on its own
  await expect(state(page)).toHaveText('idle', { timeout: 20000 });

  await page.getByRole('button', { name: 'Talk' }).click();
  await expect(state(page)).toHaveText('talk');
  await page.waitForTimeout(500);
  await shot('talk');
  await page.waitForTimeout(3000);
  await expect(state(page)).toHaveText('talk'); // persists until cancelled

  await page.getByRole('button', { name: 'Sit' }).click();
  await expect(state(page)).toHaveText('sit');
  await page.waitForTimeout(2500);
  await shot('sit');
  await page.getByRole('button', { name: 'Stand / Idle' }).click();
  await expect(state(page)).toHaveText('idle');

  await page.getByRole('button', { name: 'Celebrate' }).click();
  await expect(state(page)).toHaveText('celebrate');
  await page.waitForTimeout(500);
  await shot('celebrate');
  await expect(state(page)).toHaveText('idle', { timeout: 25000 });
  expect(problems).toEqual([]);
});

test('walks and runs with the keyboard, and keys only work when the stage is focused', async ({
  page,
}) => {
  await open(page);
  const start = await pos(page);

  // Not focused: keys do nothing.
  await page.getByText('Click the scene').click();
  await page.keyboard.down('KeyW');
  await page.waitForTimeout(500);
  await page.keyboard.up('KeyW');
  expect((await pos(page)).z).toBeCloseTo(start.z, 1);

  await page.getByRole('application').focus();
  await page.keyboard.down('KeyD');
  await expect(state(page)).toHaveText('walk', { timeout: 3000 });
  await page.waitForTimeout(500);
  await page.locator('canvas').screenshot({ path: 'test-results/screens/character-walk.png' });
  await page.keyboard.up('KeyD');
  await expect(state(page)).toHaveText('idle', { timeout: 3000 });
  expect((await pos(page)).x).toBeGreaterThan(start.x + 0.5);

  await page.keyboard.down('Shift');
  await page.keyboard.down('KeyA');
  await expect(state(page)).toHaveText('run', { timeout: 3000 });
  await page.waitForTimeout(300);
  await page.locator('canvas').screenshot({ path: 'test-results/screens/character-run.png' });
  await page.keyboard.up('KeyA');
  await page.keyboard.up('Shift');
});

test('is stopped by solid obstacles and by the world edge', async ({ page }) => {
  await open(page);
  await page.getByRole('application').focus();

  // Cream block spans x 2..4 at z -2..0; character radius 0.42 so it must stop at about x = 1.58.
  await page.keyboard.down('KeyD');
  await expect.poll(async () => (await pos(page)).x, { timeout: 20000 }).toBeGreaterThan(1.3);
  await page.waitForTimeout(2500); // keep pushing into the block for a while
  await page.keyboard.up('KeyD');
  const blocked = await pos(page);
  expect(blocked.x).toBeLessThan(1.65);
  await expect(state(page)).toHaveText('idle', { timeout: 10000 });

  // Walk toward the near edge (z = +12): must clamp at 12 - radius.
  await page.keyboard.down('KeyS');
  await expect.poll(async () => (await pos(page)).z, { timeout: 40000 }).toBeGreaterThan(11.4);
  await page.waitForTimeout(1500); // keep pushing against the edge
  await page.keyboard.up('KeyS');
  expect((await pos(page)).z).toBeLessThanOrEqual(11.6);
});

test('the world preview shows the waving avatar without errors', async ({ page }) => {
  const problems: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error') problems.push(m.text());
  });
  page.on('pageerror', (e) => problems.push(e.message));
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/#world-preview');
  await expect(page.locator('canvas')).toBeVisible({ timeout: 15000 });
  await page.waitForTimeout(1500);
  expect(problems).toEqual([]);
});
