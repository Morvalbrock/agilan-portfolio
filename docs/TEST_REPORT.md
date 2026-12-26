# Test report

Only checks that were actually run are recorded here, with the machine they ran on.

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

## Phase 11: full test pass (26 December 2026)

Run on the working tree that became the Phase 11 commit, on the same machine as above (Dell Latitude 5420,
Windows 11 Pro, Intel Iris Xe, Node 24.12, Playwright Chromium 161 headless). Nothing was skipped or retried.

| Check | Command | Result |
|---|---|---|
| Formatting | `npx prettier --check src tests scripts playwright.config.ts` | pass |
| Type check | `npm run typecheck` | pass |
| Lint | `npm run lint` | pass |
| Unit and integration | `npm run test:ci` | 150 passed, 0 failed (16 files) |
| Build | `npm run build` | pass |
| Private-data audit | `npm run audit:dist` | OK: 16 built text files, 23 draft strings from 7 draft files, none found |
| Browser, software WebGL | `npm run test:e2e` | 60 passed, 0 failed (7.9 min) |
| Browser, hardware WebGL | `npm run test:e2e:gpu` | 18 passed, 0 failed (2.5 min) |

### What the browser tests cover

Software-WebGL project (runs anywhere; journey tests use 520x340, 360x640 and 320x568 windows):

- Traditional page at 320, 375, 768 and 1440 px in English and Tamil: loads without console errors, no
  horizontal overflow, axe clean; language persistence; deep links; skip link; reduced motion; keyboard menu.
- Journey: intro and skip, reduced motion, scroll to the last chapter and back, chapter buttons, natural
  wheel scrolling, dwell at chapters, mode switching without teleporting, WASD and Shift, focus rules,
  click-to-travel, touch stick, real touch swipe, reset, dialogue, chapter panel focus handling, scroll lock,
  Tamil, axe with bubble and panel, header, menu, mini-map, control tip, 320 px layout.
- SEO tags, robots.txt, favicon, no-JavaScript summary.
- Failure paths: WebGL unavailable (fallback and link back), the 3D code failing to download (error
  fallback), and a check that no request fails and nothing is logged as an error on either screen.

Hardware-WebGL project (needs a GPU; asserts the renderer is not a software one):

- Journey layout, axe (bubble and panel) and screenshots at 768x1024, 1440x900, 844x390 (landscape phone)
  and 375x812, each in English and Tamil.
- Guided mode: all eight chapters in order, each with its greeting and mini-map marker, then back to the start.
- Free mode: all eight chapters reached from the menu and opened with E.
- Keyboard only: visible focus ring on every header control, menu and chapter by keys, panel opened and
  closed by keys with focus restored.
- Full-page screenshots of the traditional page at 320, 768 and 1440 px in both languages.

### Screenshots

26 images in `docs/screenshots/`, written by the hardware-WebGL project on each run. They show only content
that is already public in the build (name, headline, summary, the procedural world and character). Files
named `journey-skills-*` and `journey-contact-*` come from the diagnostic route and include its readout.

### Not tested

- Any real phone or tablet, any browser other than Chromium, any screen reader.
- Project detail with real projects (none is approved; the disclosure list is tested with fixture data).
- Contact links and resume download with real data (none is published; the conditional rendering is tested
  with fixture data).
- The GitHub Pages sub-path build (`/agilan-portfolio/`) and root build: Phase 12.
- Chapter deep links and mini-map clicks, which the testing brief lists: neither feature exists (see
  KNOWN_LIMITATIONS).
- Code coverage was not measured (no coverage tool is installed).

## Phase 12: GitHub Pages builds (26 December 2026)

`npm run verify:pages` on the same machine (Node 24.12; the workflows use Node 22, which was not run locally).
It builds the site twice, serves each build from a local server that returns 404 outside the base path, and
loads it in headless Chromium (software WebGL, 520x340).

| Variant | Base path | Result |
|---|---|---|
| Project site | `/agilan-portfolio/` | 12 of 12 checks passed |
| Root (user) site | `/` | 12 of 12 checks passed |

Checks per variant: asset URLs in `index.html` carry the base path; canonical, `og:url`, `sitemap.xml` and
`robots.txt` use the configured site URL (a non-resolving test address); the traditional page renders;
fonts load; the favicon is served; a section deep link works; "Start My Journey" loads the 3D journey and
its lazy chunks; the journey opens from a direct link; every request stays inside the base path; no failed
requests, error responses or console errors.

Not tested: the real GitHub Pages service, the deploy workflow itself (never run), and caching behaviour.
