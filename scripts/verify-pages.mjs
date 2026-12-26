// Builds the site the way GitHub Pages will serve it and checks the result in a real browser.
//   node scripts/verify-pages.mjs
// Two variants: a project site under /agilan-portfolio/ and a root (user) site at /. Each is built into a
// temporary folder, served by a tiny static server that mounts it at its base path (anything outside the
// base is a 404, as on Pages), and then loaded in Chromium. Exits non-zero if any check fails.
import { execFileSync } from 'node:child_process';
import { createReadStream, existsSync, readFileSync, rmSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { chromium } from '@playwright/test';

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml',
  '.json': 'application/json',
};

function serve(dir, base) {
  const server = createServer((req, res) => {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (!path.startsWith(base)) {
      res.writeHead(404).end('outside base');
      return;
    }
    let file = normalize(join(dir, path.slice(base.length)));
    if (!file.startsWith(normalize(dir))) {
      res.writeHead(403).end();
      return;
    }
    if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
    if (!existsSync(file)) {
      res.writeHead(404).end('not found');
      return;
    }
    res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' });
    createReadStream(file).pipe(res);
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)));
}

const failures = [];
const check = (variant, name, ok, detail = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  [${variant}] ${name}${ok || !detail ? '' : `: ${detail}`}`);
  if (!ok) failures.push(`[${variant}] ${name}`);
};

async function verify(variant, base) {
  const dir = `dist-verify-${variant}`;
  const siteUrl = `https://example.invalid${base}`; // only to exercise the URL-bearing tags; never deployed
  rmSync(dir, { recursive: true, force: true });
  execFileSync(process.execPath, ['node_modules/vite/bin/vite.js', 'build', '--outDir', dir], {
    env: { ...process.env, VITE_BASE_PATH: base, VITE_PUBLIC_SITE_URL: siteUrl },
    stdio: 'pipe',
  });

  const html = readFileSync(join(dir, 'index.html'), 'utf8');
  const refs = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map((m) => m[1]);
  const local = refs.filter((r) => !/^https?:/.test(r));
  check(
    variant,
    'every asset URL in index.html starts with the base path',
    local.every((r) => r.startsWith(base)),
    local.filter((r) => !r.startsWith(base)).join(', '),
  );
  check(
    variant,
    'canonical and og:url use the configured site URL',
    html.includes(`<link rel="canonical" href="${siteUrl}">`) &&
      html.includes(`content="${siteUrl}"`),
  );
  check(
    variant,
    'sitemap.xml and robots.txt name the site URL',
    readFileSync(join(dir, 'sitemap.xml'), 'utf8').includes(`<loc>${siteUrl}</loc>`) &&
      readFileSync(join(dir, 'robots.txt'), 'utf8').includes(`Sitemap: ${siteUrl}sitemap.xml`),
  );

  const server = await serve(dir, base);
  const origin = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 520, height: 340 } });
  const problems = [];
  page.on('console', (m) => m.type() === 'error' && problems.push(`console: ${m.text()}`));
  page.on('pageerror', (e) => problems.push(`page: ${e.message}`));
  page.on('requestfailed', (r) => problems.push(`failed: ${r.url()}`));
  page.on('response', (r) => r.status() >= 400 && problems.push(`${r.status()}: ${r.url()}`));
  const requested = [];
  page.on('request', (r) => requested.push(new URL(r.url()).pathname));
  try {
    await page.goto(origin + base, { waitUntil: 'networkidle' });
    check(
      variant,
      'traditional page renders',
      await page.getByRole('heading', { level: 1 }).isVisible(),
    );
    const fonts = await page.evaluate(() =>
      document.fonts.ready.then(
        () => [...document.fonts].filter((f) => f.status === 'loaded').length,
      ),
    );
    check(variant, 'self-hosted fonts load', fonts > 0, `${fonts} loaded`);
    const favicon = await page.request.get(origin + `${base}favicon.svg`);
    check(variant, 'favicon is served under the base path', favicon.ok());

    await page.goto(`${origin}${base}#contact`, { waitUntil: 'networkidle' });
    check(
      variant,
      'a section deep link opens the traditional page',
      await page.locator('#contact').isVisible(),
    );

    await page.goto(origin + base, { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: 'Start My Journey' }).click();
    await page.locator('canvas').waitFor({ timeout: 30000 });
    await page.getByTestId('minimap').waitFor({ timeout: 30000 });
    check(variant, 'Start My Journey loads the 3D journey (lazy chunks resolve)', true);
    check(
      variant,
      'journey URL is the base path plus #journey',
      page.url() === `${origin}${base}#journey`,
      page.url(),
    );

    await page.goto(`${origin}${base}#journey`, { waitUntil: 'domcontentloaded' });
    await page.locator('canvas').waitFor({ timeout: 30000 });
    check(variant, 'the journey opens from a direct link', true);

    check(
      variant,
      'every request stayed inside the base path',
      requested.every((p) => p.startsWith(base)),
      requested.filter((p) => !p.startsWith(base)).join(', '),
    );
    check(
      variant,
      'no failed requests, 4xx/5xx responses or console errors',
      problems.length === 0,
      problems.join(' | '),
    );
  } catch (e) {
    check(variant, 'browser run completed', false, e.message);
  } finally {
    await browser.close();
    server.close();
    rmSync(dir, { recursive: true, force: true });
  }
}

await verify('project-site', '/agilan-portfolio/');
await verify('root-site', '/');
console.log(
  failures.length ? `\n${failures.length} check(s) failed` : '\nAll GitHub Pages checks passed',
);
process.exit(failures.length ? 1 : 0);
