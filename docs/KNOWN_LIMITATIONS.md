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
