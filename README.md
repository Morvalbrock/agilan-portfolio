# Agilan S. — Beyond the Code

An interactive portfolio for Agilan S. A small low-poly version of Agilan walks through eight places that
tell his professional story, with a regular text portfolio alongside it for anyone who prefers one or
cannot run 3D.

**Status:** built and tested locally; **not published**. The repository is private and GitHub Pages
deployment is manual and waits for approval. Only a short profile (name, headline, location, summary) is
public content so far; six of the eight chapters show "not yet published" until their content is confirmed.

## What is in it

- **3D journey** (`#journey`): eight destinations (Welcome Home, Education Street, Career Avenue, Skills
  Laboratory, Project City, AI Innovation Hub, Achievement Park, Contact Station) on one path.
  - _Guided Story_: scroll the page and the character walks the path, stopping to greet at each chapter.
  - _Free Exploration_: WASD or arrow keys (Shift to run), click or tap the ground, or the on-screen stick
    on touch devices; press E near a destination.
  - Header with progress, mode and language switches, a chapter menu and a mini-map; chapter content opens
    in a panel (a bottom sheet on phones).
- **Traditional portfolio** (`/`): the same content as an accessible, responsive HTML page. It never
  downloads the 3D code.
- **English and Tamil**, remembered between visits. The Tamil text has not yet been reviewed by a Tamil
  speaker.
- **Fallbacks**: no WebGL, a failed 3D download, reduced motion and no JavaScript are all handled.
- Everything in the world and the character is procedural (built from code); there are no model, texture,
  image or audio files.

Stack: React 19, TypeScript (strict), Vite, Three.js with React Three Fiber, Tailwind CSS, Zustand,
Vitest, Playwright. No backend, no secrets, no paid services.

## Commands

Requires Node 22 or newer.

| Command                                                 | What it does                                                                                                            |
| ------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `npm ci`                                                | Install exact dependencies                                                                                              |
| `npm run dev`                                           | Development server                                                                                                      |
| `npm run build`                                         | Type-check and build to `dist/`                                                                                         |
| `npm run preview`                                       | Serve the built site locally                                                                                            |
| `npm run lint` / `npm run typecheck` / `npm run format` | Static checks and formatting                                                                                            |
| `npm run test:ci`                                       | Unit and integration tests (Vitest)                                                                                     |
| `npm run test:e2e`                                      | Browser tests with software WebGL; runs on any machine                                                                  |
| `npm run test:e2e:gpu`                                  | Browser tests with hardware WebGL at tablet and desktop sizes; needs a GPU, Windows flags; rewrites `docs/screenshots/` |
| `npm run audit:dist`                                    | Fails if private draft text or reference images are in `dist/` (run after a build)                                      |
| `npm run verify:pages`                                  | Builds for a GitHub Pages project site and a root site and checks both in a browser                                     |
| `npm run measure:perf`                                  | Prints load and frame-rate measurements against a running preview server                                                |

First browser-test run on a machine: `npx playwright install chromium`.

## Latest verified results

Run on 26 December 2026 on one machine (Dell Latitude 5420, Windows 11, Intel Iris Xe, Node 24.12,
Playwright Chromium 161). Details, method and everything that was _not_ tested are in
[docs/TEST_REPORT.md](docs/TEST_REPORT.md).

| Check                                           | Result                                                     |
| ----------------------------------------------- | ---------------------------------------------------------- |
| Lint, type-check, build                         | pass                                                       |
| Unit and integration tests                      | 150 passed                                                 |
| Browser tests, software WebGL                   | 60 passed                                                  |
| Browser tests, hardware WebGL                   | 18 passed                                                  |
| GitHub Pages builds (project sub-path and root) | 24 of 24 checks passed                                     |
| Private-data audit of the build                 | clean                                                      |
| Journey frame rate on the test laptop           | 60 fps at 1280x800 and 1920x1080                           |
| Lighthouse, traditional page, local server      | mobile 99 / 100 / 100 / 100, desktop 100 / 100 / 100 / 100 |

Not verified: real phones or tablets, browsers other than Chromium, screen readers, and the deployed site
(it has never been deployed).

## Editing content

- Public content lives in [`src/data/public.json`](src/data/public.json) and is checked by
  `src/data/validatePublic.ts`. **Anything in that file ships to every visitor**, whether or not the page
  shows it, so add only confirmed, approved facts.
- Private working notes go in `src/data/draft/`, which is ignored by git and never bundled.
  `npm run audit:dist` checks that none of their text reached the build.
- Interface text and chapter dialogue: `src/i18n/locales/en.json` and `ta.json`. A test requires both files
  to define exactly the same keys.
- Site title and description: `src/config/site.meta.json`.
- A resume goes in `public/assets/documents/` with its path in `contact.resume`; the download links appear
  only when it is set. Contact links work the same way.
- See [docs/CONTENT_EDITING.md](docs/CONTENT_EDITING.md).

## Privacy rules for this repository

- `reference-assets/` (the original photograph and character sheet) is ignored by git and must never be
  imported or copied into the site.
- No client names, screenshots, achievements, dates or links are published without review.
- No `.env` file or secret is needed to build.

## Deployment

Manual, and only after approval: see [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md). In short, GitHub Pages on a
free plan needs a public repository; once Pages is set to "GitHub Actions", the **Deploy Portfolio**
workflow is run by hand from the Actions tab. It sets the base path and public URL itself.

## Documentation

| File                                                                                                                                       | Contents                                          |
| ------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------- |
| [docs/KNOWN_LIMITATIONS.md](docs/KNOWN_LIMITATIONS.md)                                                                                     | Every assumption, gap and untested area, by phase |
| [docs/TEST_REPORT.md](docs/TEST_REPORT.md)                                                                                                 | What was run, where, and the results              |
| [docs/IMPLEMENTATION_PLAN.md](docs/IMPLEMENTATION_PLAN.md)                                                                                 | The twelve phases and their status                |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), [docs/WORLD_DESIGN.md](docs/WORLD_DESIGN.md), [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md) | Original design briefs                            |
| [docs/ASSET_ATTRIBUTION.md](docs/ASSET_ATTRIBUTION.md)                                                                                     | Fonts, icons and their licences                   |
| [docs/screenshots/](docs/screenshots/)                                                                                                     | Captured by the hardware browser tests            |
| [AGENTS.md](AGENTS.md)                                                                                                                     | Rules for coding agents working on this project   |
