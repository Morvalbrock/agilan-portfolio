# Implementation plan
Check off only after implementation and verification.

- [x] Phase 1 — Review reference, private images, scope, missing biography and approvals; prepare plan.
- [x] Phase 2 — Initialize Vite strict TS, dependency lock, lint, typecheck, scripts, architecture and data validation. (data validation moved to Phase 3; see KNOWN_LIMITATIONS)
- [x] Phase 3 — Approved public data pipeline, site metadata, English/Tamil translations. (public.json is hand-reviewed; validator enforces an allow-list, no generator script)
- [x] Phase 4 — Traditional HTML portfolio, responsive design system, accessible UI and fallback.
- [x] Phase 5 — Procedural world with eight landmarks, terrain, roads, lighting, colliders and world bounds.
- [x] Phase 6 — Procedural Agilan avatar, pivots, character controller and eight animation states; model adapter.
- [x] Phase 7 — Arc-length guided scroll and checkpoint system; free exploration, keyboard, touch, collision, reset, click travel. (host at #journey-preview; interim controls and camera, replaced in Phases 8-9)
- [x] Phase 8 — Cinematic/follow/focus camera, dialogue, chapter panels and project interaction. (host still the interim #journey-preview; project interaction is a disclosure list in the panel, see KNOWN_LIMITATIONS)
- [x] Phase 9 — Mini-map and HUD, bilingual UI, adaptive mobile, accessibility, reduced motion and fallback. (journey now at #journey via Start My Journey; no fullscreen/sound/settings panel, see KNOWN_LIMITATIONS)
- [x] Phase 10 — Asset optimization, performance profiling, SEO and public-content review. (measured on one laptop only; no external assets exist to optimise; see TEST_REPORT and KNOWN_LIMITATIONS)
- [x] Phase 11 — Unit/integration/e2e tests, screenshots, console checks, responsive and accessibility verification. (Chromium on one laptop only; results and gaps in TEST_REPORT)
- [ ] Phase 12 — GitHub Pages subpath test, deployment review, README and handover; publish only after explicit approval. (sub-path and root builds verified, workflows and README updated; NOT published: awaiting approval and a public repository or paid plan)

Estimated planning baseline: 13 development days for an initial polished procedural version; custom character/GLB or complex animation may take longer. Do not treat estimate as guaranteed.

## Milestone exit gates
MVP: all chapters accessible with procedural 3D and traditional mode.
Polish: dialogue, animation, camera, mobile controls, i18n and responsive UI.
Release: verified build/test, approved public information, asset attribution, GitHub Pages deployment approval.
