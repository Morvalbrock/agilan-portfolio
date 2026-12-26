# Test report

Only checks that were actually run are recorded here. The full consolidated test pass, screenshots and
responsive review are Phase 11; this file currently holds the Phase 10 performance and SEO measurements.

## Phase 10: performance, SEO and public-content review (26 December 2026)

### Environment

- Machine: Dell Latitude 5420, Windows 11 Pro, 16 GB RAM, Intel Iris Xe integrated graphics.
- Browser: Playwright's Chromium 161.0.8219.4, headless.
- Server: `npm run build` then `vite preview` on localhost (no network latency; real hosting will be slower).
- Tools: `scripts/measure-perf.mjs` (frame rate, load timing, transfer size) and Lighthouse 13.9.1.
- Not measured: any phone or tablet, any other GPU, Firefox, Safari, a throttled or real network.

### Frame rate in the 3D journey

Five-second samples after the intro, standing at Welcome and while walking to mid-journey.
The page with no WebGL delivered 60 animation frames per second on this display, so 60 is the ceiling.

| Viewport (CSS px @ device pixel ratio) | Canvas pixels | Renderer | Standing fps | Walking fps | 95th-percentile frame |
|---|---|---|---|---|---|
| 1280x800 @1 | 1280x800 | Intel Iris Xe (D3D11) | 59.9 | 60.0 | 16.9 ms |
| 1920x1080 @1 | 1920x1080 | Intel Iris Xe (D3D11) | 60.0 | 60.1 | 17.1 ms |
| 390x844 @3 (phone-sized, low tier) | 585x1266 | Intel Iris Xe (D3D11) | 60.0 | 59.9 | 16.9 ms |
| 1280x800 @1 | 1280x800 | SwiftShader (software) | 2.5 | 2.5 | 433 ms |
| 1920x1080 @1 | 1920x1080 | SwiftShader (software) | 1.2 | 1.4 | 767-900 ms |
| 390x844 @3 | 585x1266 | SwiftShader (software) | 8.5 | 8.5 | 133 ms |

Notes:

- The hardware run was repeated three times. Two runs gave the numbers above. The first run gave a steady
  30 fps at every size (33.6 ms frames, identical at 390 px and 1920 px, so a frame cap rather than a GPU
  limit). The cause was not identified; the adaptive-resolution thresholds were changed between that run
  and the next, and the machine's power state was not controlled.
- The phone-sized row is a laptop GPU drawing a phone-sized canvas. It says nothing about a real phone.
- Software rendering is what the automated browser tests use, which is why they run in small windows.

### Page load (localhost, 1280x800, hardware run)

| Page | Requests | Transfer | JavaScript files | First contentful paint | Largest contentful paint |
|---|---|---|---|---|---|
| Traditional portfolio (`/`) | 7 | 204 kB | entry script only | 132 ms | 164 ms |
| 3D journey (`/#journey`) | 15 | 469 kB | entry + 8 lazy chunks | 544 ms | 544 ms |

Three font files are fetched on each page (only the Unicode ranges in use).

### Bundle sizes (`npm run build`)

| File | Size | Gzipped |
|---|---|---|
| Entry script (traditional page) | 256.7 kB | 81.0 kB |
| Stylesheet | 33.4 kB | 8.1 kB |
| Shared 3D chunk (three.js, React Three Fiber, world) | 932.5 kB | 246.2 kB |
| Journey screen and HUD | 24.4 kB | 8.5 kB |
| Journey canvas | 10.1 kB | 4.3 kB |
| Orbit controls | 20.6 kB | 6.6 kB |
| World scene | 17.7 kB | 5.7 kB |

The entry script contains no three.js code (checked by searching the built file and by a browser test
that the traditional page requests only the entry script).

### Lighthouse 13.9.1, traditional page

| Run | Performance | Accessibility | Best practices | SEO | FCP | LCP | Total blocking time | CLS |
|---|---|---|---|---|---|---|---|---|
| Mobile (simulated slow 4G, 4x CPU slowdown), before fixes | 86 | 100 | 100 | 100 | 0.8 s | 2.2 s | 490 ms | 0.006 |
| Mobile, after fixes (three runs, same result) | 99 | 100 | 100 | 100 | 0.8 s | 2.2-2.3 s | 0 ms | 0.006 |
| Desktop, after fixes | 100 | 100 | 100 | 100 | 0.2 s | 0.2 s | 0 ms | 0.007 |

Fixes made from the first run: the landing page no longer creates a WebGL context just to decide whether
to show "Start My Journey" (that was the 490 ms of blocking time), and the header logo's accessible name
now contains its visible text. Lighthouse was not run on the 3D journey: its lab scoring is not meaningful
for a continuously rendering WebGL scene.

### SEO output (checked in the built `dist/index.html` and by browser tests)

- Present: title, description, theme colour, SVG favicon, Open Graph (type, site name, title, description,
  locale and Tamil alternate), Twitter card type, Person JSON-LD (name, job title, description only), a
  no-JavaScript summary of the public profile, and `robots.txt` allowing crawling.
- Deliberately absent until the public URL is known (`VITE_PUBLIC_SITE_URL` at build time): canonical link,
  `og:url`, `sitemap.xml` and the sitemap line in `robots.txt`. No placeholder URLs are emitted.
- Absent because nothing is approved: `og:image` (no approved public image), and any contact or social
  links in the JSON-LD.

### Public-content review

- `src/data/public.json` holds only: display name, headline, location and summary. Education, experience,
  skills, projects, achievements and contact are empty.
- `npm run audit:dist` scanned the built text files against 23 strings from 7 private draft files and found
  none; no reference image is in `dist/`.
- `public/` contains the favicon and empty placeholder folders only. No images, models, audio or documents.
