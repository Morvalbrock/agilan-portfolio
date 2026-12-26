import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';

const meta = JSON.parse(readFileSync('src/config/site.meta.json', 'utf8')) as {
  title: string;
  description: string;
};
const profile = (
  JSON.parse(readFileSync('src/data/public.json', 'utf8')) as {
    profile: { displayName: string; summary: string };
  }
).profile;

test('the built page carries title, description, Open Graph, favicon and Person JSON-LD', async ({
  page,
  request,
}) => {
  await page.goto('/');
  await expect(page).toHaveTitle(meta.title);
  const attr = (sel: string, name: string) => page.locator(sel).getAttribute(name);
  expect(await attr('meta[name=description]', 'content')).toBe(meta.description);
  expect(await attr('meta[property="og:title"]', 'content')).toBe(meta.title);
  expect(await attr('meta[property="og:type"]', 'content')).toBe('website');

  // No public URL is configured for this build, so no URL-bearing tag may exist (and no placeholder).
  await expect(page.locator('link[rel=canonical]')).toHaveCount(0);
  await expect(page.locator('meta[property="og:url"]')).toHaveCount(0);
  await expect(page.locator('meta[property="og:image"]')).toHaveCount(0);

  const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
  expect(ld['@type']).toBe('Person');
  expect(ld.name).toBe(profile.displayName);
  expect(Object.keys(ld).sort()).toEqual(['@context', '@type', 'description', 'jobTitle', 'name']);

  const icon = await attr('link[rel=icon]', 'href');
  const favicon = await request.get(icon!);
  expect(favicon.ok()).toBe(true);
  expect(favicon.headers()['content-type']).toContain('svg');

  const robots = await request.get('/robots.txt');
  expect(robots.ok()).toBe(true);
  expect(await robots.text()).toBe('User-agent: *\nAllow: /\n');
});

test('without JavaScript the page still states who this is', async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: profile.displayName })).toBeVisible();
  // Playwright's text locators skip <noscript>, so read the paragraphs by role instead.
  expect(await page.getByRole('paragraph').allTextContents()).toContain(profile.summary);
  await ctx.close();
});

test('Start My Journey without WebGL leads to an accessible fallback and back to the text portfolio', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      type: string,
      ...rest: unknown[]
    ) {
      if (type.startsWith('webgl')) return null;
      return (original as (...a: unknown[]) => unknown).call(this, type, ...rest);
    } as typeof original;
  });
  await page.goto('/');
  await page.getByRole('button', { name: 'Start My Journey' }).click();
  const alert = page.getByRole('alert');
  await expect(alert).toContainText('3D view unavailable');
  await expect(page.locator('canvas')).toHaveCount(0);
  await alert.getByRole('link', { name: 'Traditional Portfolio' }).click();
  await expect(page.getByRole('heading', { level: 1, name: /Agilan/ })).toBeVisible();
});
