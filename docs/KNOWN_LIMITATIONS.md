# Known limitations (starter)
- No executable app, installed dependencies, compiled output, rigged GLB, animations, or tests are included yet; Antigravity must implement them.
- Generated character sheet is a 2D design reference, not 3D geometry.
- Career dates, qualification details, public contacts, resume and project permissions require confirmation.
- Deployment template is not yet exercised against a generated app or configured GitHub repository.
- Visual direction, coordinates and planning duration are proposals; revise after testing.
- No current real-world FPS, accessibility score, build status or deployment URL is claimed.

## Decisions and status log
- Phase 2: the public-data validation step is built together with the sanitizing pipeline in Phase 3, because it has nothing to validate before then.
- Phase 2: Playwright browsers are not installed yet; e2e is first run in Phase 11. `test:e2e` is configured but unexercised.
- Git Bash rewrites `/agilan-portfolio/` env values into Windows paths. Build sub-path tests must set `MSYS_NO_PATHCONV=1` (or use PowerShell). CI on Linux is unaffected.
- Commit identity for this repo is the GitHub noreply address of the personal account, set locally.
- Company-repo findings live only in the gitignored `src/data/draft/repo-findings.json`; nothing from them is public.
- Phase 3: `src/data/public.json` holds only the profile text from the project brief. Education, experience, skills, projects, achievements and contact are intentionally empty until the owner confirms them; the UI shows a truthful "not yet published" state.
- Phase 3: there is no draft-to-public generator. Records are promoted by hand into `public.json`, and `src/data/validatePublic.ts` (run by `npm run test:ci`) rejects unknown keys such as `approved`/`confidential`, nulls, non-https links and unsafe paths.
- Phase 3: Tamil strings were written by the assistant and have NOT been reviewed by a Tamil speaker. They need owner review before release. Profile text exists in both `public.json` (English source) and `ta.json`/`en.json` under `profile.*`; keep them in sync when editing.
- Phase 3: `npm run audit:dist` compares the build against draft strings, which exist only locally (gitignored). On a clean clone or in CI the draft check is vacuous; it still flags reference-asset files. The check is weak until the app imports data (Phase 4).
- Phase 3: no canonical/Open Graph URL is emitted because the public site URL is unknown (`VITE_PUBLIC_SITE_URL` unset).
