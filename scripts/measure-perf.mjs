// Measures load and frame-rate numbers against a running preview server (npm run build && npm run preview).
// Usage: node scripts/measure-perf.mjs [baseUrl] [--gpu]
// --gpu asks Chromium for hardware WebGL (new headless mode); without it the software renderer is used.
// The script prints what it actually measured, including the WebGL renderer string, so results can be
// recorded with the device they came from. It makes no pass/fail judgement.
import { chromium } from '@playwright/test';

const base = process.argv.find((a) => a.startsWith('http')) ?? 'http://localhost:4173/';
const gpu = process.argv.includes('--gpu');
const browser = await chromium.launch(
  gpu
    ? { channel: 'chromium', args: ['--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=d3d11'] }
    : {},
);
const out = { base, browser: browser.version(), gpuRequested: gpu, load: {}, fps: [] };

async function load(name, hash) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const responses = [];
  page.on('requestfinished', async (req) => {
    // Bytes on the wire (compressed body), as the browser reports them.
    const sizes = await req.sizes().catch(() => null);
    responses.push({ url: req.url().replace(base, ''), bytes: sizes?.responseBodySize ?? 0 });
  });
  await page.goto(base + hash, { waitUntil: 'networkidle' });
  if (hash) await page.locator('canvas').waitFor({ timeout: 60000 });
  await page.waitForTimeout(1500);
  const timing = await page.evaluate(
    () =>
      new Promise((resolve) => {
        const nav = performance.getEntriesByType('navigation')[0];
        const paint = Object.fromEntries(
          performance.getEntriesByType('paint').map((p) => [p.name, Math.round(p.startTime)]),
        );
        let lcp = null;
        new PerformanceObserver((l) => {
          for (const e of l.getEntries()) lcp = Math.round(e.startTime);
        }).observe({ type: 'largest-contentful-paint', buffered: true });
        setTimeout(
          () =>
            resolve({
              domContentLoadedMs: Math.round(nav.domContentLoadedEventEnd),
              loadMs: Math.round(nav.loadEventEnd),
              ...paint,
              lcpMs: lcp,
            }),
          300,
        );
      }),
  );
  const js = responses.filter((r) => r.url.endsWith('.js'));
  out.load[name] = {
    ...timing,
    requests: responses.length,
    jsFiles: js.map((r) => r.url.replace(/^assets\//, '').replace(/-[\w-]{8}\.js$/, '.js')),
    transferKb: Math.round(responses.reduce((a, r) => a + r.bytes, 0) / 1024),
    fonts: responses.filter((r) => r.url.endsWith('.woff2')).length,
  };
  await page.close();
}

async function fps(width, height, deviceScaleFactor = 1) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor });
  await page.goto(base + '#journey');
  await page.locator('canvas').waitFor({ timeout: 60000 });
  await page.keyboard.press('Escape'); // skip the intro
  await page.waitForTimeout(4000);
  const sample = () =>
    page.evaluate(
      () =>
        new Promise((resolve) => {
          const times = [];
          let last = performance.now();
          const start = last;
          const tick = (now) => {
            times.push(now - last);
            last = now;
            if (now - start < 5000) requestAnimationFrame(tick);
            else {
              times.shift();
              times.sort((a, b) => a - b);
              resolve({
                fps: Math.round((times.length / (now - start)) * 10000) / 10,
                p95FrameMs: Math.round(times[Math.floor(times.length * 0.95)] * 10) / 10,
              });
            }
          };
          requestAnimationFrame(tick);
        }),
    );
  const info = await page.evaluate(() => {
    const c = document.querySelector('canvas');
    const gl = c.getContext('webgl2') ?? c.getContext('webgl');
    const ext = gl?.getExtension('WEBGL_debug_renderer_info');
    return {
      renderer: ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'unknown',
      canvasPixels: `${c.width}x${c.height}`,
    };
  });
  const standing = await sample();
  // Walking: scroll to the middle of the journey and sample while the avatar is on the move.
  await page.evaluate(() =>
    window.scrollTo(0, 0.5 * (document.documentElement.scrollHeight - window.innerHeight)),
  );
  await page.waitForTimeout(500);
  const walking = await sample();
  out.fps.push({
    viewport: `${width}x${height}@${deviceScaleFactor}x`,
    ...info,
    standing,
    walking,
  });
  await page.close();
}

// Baseline: how fast this browser/display delivers animation frames on a page with no WebGL at all.
{
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  await page.goto(base);
  await page.waitForTimeout(1000);
  out.baselineRafFps = await page.evaluate(
    () =>
      new Promise((resolve) => {
        let n = 0;
        const start = performance.now();
        const tick = (now) => {
          n++;
          if (now - start < 3000) requestAnimationFrame(tick);
          else resolve(Math.round((n / (now - start)) * 10000) / 10);
        };
        requestAnimationFrame(tick);
      }),
  );
  await page.close();
}
await load('traditional', '');
await load('journey', '#journey');
for (const [w, h, d] of [
  [1280, 800, 1],
  [1920, 1080, 1],
  [390, 844, 3],
]) {
  await fps(w, h, d);
}
await browser.close();
console.log(JSON.stringify(out, null, 2));
