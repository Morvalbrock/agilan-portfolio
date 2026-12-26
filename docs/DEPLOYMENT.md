# GitHub Pages deployment

The site is published at https://morvalbrock.github.io/agilan-portfolio/ and redeploys automatically on
every push to `main` (the workflow can also be run by hand). Everything pushed to `main` becomes public.

## Before publishing

1. Decide the public content. Everything in `src/data/public.json`, the locale files and `public/` becomes
   public. Have the Tamil text reviewed.
2. Run the release checks locally:
   `npm ci`, `npm run lint`, `npm run typecheck`, `npm run test:ci`, `npm run build`, `npm run audit:dist`,
   `npm run test:e2e`, `npm run verify:pages` (and `npm run test:e2e:gpu` on a machine with a GPU).
3. Check what git tracks: `git ls-files` must show nothing from `reference-assets/`, `src/data/draft/` or
   any `.env` file. Remember that making a repository public also publishes its whole commit history and
   `docs/screenshots/`.

## Hosting requirement

GitHub Pages is free only for **public** repositories. This repository is private, so publishing needs one
of: making this repository public, pushing the reviewed code to a new public repository, or a paid GitHub
plan that allows Pages from private repositories (the site itself is public either way).

## Steps

1. With approval, make the code available in the repository that will host the site.
2. Repository Settings → Pages → Build and deployment → Source: **GitHub Actions**.
3. Actions → **Deploy Portfolio** → Run workflow (it only runs by hand).
   It installs, lints, type-checks, tests, builds, audits and deploys `dist/`.
4. The workflow sets two values from the Pages configuration, so nothing is hard-coded:
   - `VITE_BASE_PATH`: `/agilan-portfolio/` for a project site, `/` for a `USERNAME.github.io` root site.
   - `VITE_PUBLIC_SITE_URL`: the public address, which turns on the canonical link, `og:url` and
     `sitemap.xml`.
5. Open the URL the workflow reports and check: the traditional page, "Start My Journey", a direct link to
   `#journey`, the language switch, a phone, and the browser console.
6. Re-run Lighthouse and, if wanted, `npm run measure:perf <public URL>` against the live site, and record
   the results in `docs/TEST_REPORT.md`.

Optional, with separate approval: deploy automatically on pushes to `main`, and protect the branch.

## How the base path works

- `vite.config.ts` reads `VITE_BASE_PATH` (default `/`). Vite rewrites script, style, font and favicon URLs.
- Public files are addressed through `import.meta.env.BASE_URL` (`src/utils/assetPath.ts`).
- Navigation uses hashes (`#journey`, `#contact`), so there are no server routes and no 404 handling to set up.
- `npm run verify:pages` builds both variants and loads them in a browser from a server that returns 404
  for anything outside the base path.

## State of the workflows

- `ci.yml` (lint, type-check, unit tests, build, audit) runs on every push and pull request.
  It does not run the browser tests.
- `deploy.yml` has never been run. Its action versions were set to the latest major releases on
  26 December 2026 (checkout v7, setup-node v7, configure-pages v6, upload-pages-artifact v5,
  deploy-pages v5); the Pages-specific steps are untested until the first real deployment.
