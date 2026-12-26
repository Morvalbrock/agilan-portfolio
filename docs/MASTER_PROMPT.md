# Master development prompt
## Project: Agilan — Beyond the Code
Act as a senior creative frontend developer, Three.js engineer, 3D environment/character designer, UI/UX designer, QA, accessibility and DevOps engineer. Build a production-ready original personal portfolio that tells Agilan's career through a miniature character walking from place to place.

Reference: https://ashokforchange.com/ — use only as inspiration for interactive chapter-driven storytelling. Do not copy the website's source, visual identity, political content, layout or assets. Our design must be distinctly original.

## Objective and content
The site should combine cinematic storytelling, an interactive 3D low-poly world, a playable miniature character, accessible portfolio content, responsive UI and free static GitHub Pages hosting. Default mode is guided scroll, with optional free exploration and traditional HTML. Visitors meet Agilan, explore his education, career, skills, projects, AI innovation, milestones and contacts.

Name: Agilan S. Suggested headline: Flutter Developer | Mobile Application Developer | AI-Driven Software Engineering Enthusiast. Location: Tamil Nadu, India. Summary: I build mobile applications, enterprise solutions and AI-driven software delivery workflows. All biography, employment dates, education, skills, project content, translations and links must be configurable. Verify unconfirmed data; distinguish professional experience from learning. Do not publish sensitive company/client information or unverified achievements.

## Stack
React, strict TypeScript, Vite, Three.js, @react-three/fiber, @react-three/drei, GSAP + ScrollTrigger, Framer Motion (or equivalent isolated UI animation library), Zustand, Tailwind CSS, Lucide React, Vitest, React Testing Library, Playwright, ESLint, Prettier, npm, GitHub Actions, GitHub Pages. Choose mutually compatible stable versions and lock dependencies. Blender/GLB/glTF for optional custom assets. No backend, database or authentication. Never add paid services without approval.

## Visual direction
Original isometric/third-person miniature technology town: green terrain, curved pathways, home, college, office, skills lab, project park, AI research lab, achievement garden, contact station; trees, plants, signboards, streetlights, benches, subtle ambient details, warm lighting and soft shadows. Premium stylized low-poly, not an exact recreation. Use restrained motion, warm paper/cream UI, sage green, forest green, ochre gold, dark navy. Fonts Space Grotesk and Inter; Tamil-compatible font when needed. Read DESIGN_SYSTEM.md.

## Opening experience
Show an AS logo and real asset loading progress; meaningful fallback if loading fails. Fade to the world with cinematic camera transition. Hero: "Hello, I'm Agilan." Supporting line: "I build digital experiences, solve real-world problems and explore the future of AI-driven software development." Buttons: Start My Journey and View Traditional Portfolio. Show a short skippable tutorial for scroll/keyboard/touch; no auto-playing audio.

## Character (mandatory)
Use reference-assets/character/agilan-original-photo.webp and agilan-character-sheet.png as personal visual references. Preserve recognizable hairstyle, beard, complexion, cream textured sweatshirt, olive cargo trousers and white sneakers in a stylized miniature form. Optional laptop backpack is a design choice, not an attribute of the original photo. Build a procedural character from meshes first, with separately pivoted limbs, torso, head and hair/beard; later swap to an original rigged glTF/GLB with animation clips. Required states: idle, walk, run, turn, wave, talk, sit and celebrate. Smoothly blend transitions, drive motion with delta time, face movement through quaternion interpolation, and avoid clipping/collisions. The PNG is a reference sheet, never represent it as a rigged model. Private images must remain outside public/ and the build bundle unless user authorizes publication.

## World destinations
Eight connected locations, each with an original scene/building, checkpoint, dialogue and information panel:
1. Welcome Home: garden and miniature house; introduction, profile and start journey; character waves.
2. Education Street: college and school building; educational history and learning milestones, verified dates.
3. Career Avenue: miniature IT office buildings; professional timeline, responsibilities, collaboration, module leadership, confirmed experience.
4. Skills Laboratory: computers, technology displays and floating symbols; Flutter/Dart, Android/iOS, frontend, APIs, security, tools, learning technologies; no made-up skill percentages.
5. Project City: individual project displays/buildings for approved projects; project problem, solution, role, features, stack, status, public screenshots, links. Private projects remain excluded from public bundle.
6. AI Innovation Hub: futuristic lab, robots and terminals; Claude Code skills, MCP, approval-driven SDLC, QA, automated review, centralized memory concepts, distinguish experiments from delivered features. Animated workflow Requirements → BRD → FRD → SRS → Architecture → Development → QA → UAT → Deployment.
7. Achievement Park: milestone boards/trophies, professional growth, leadership, delivery and learning; only confirmed achievements.
8. Contact Station: mailbox, laptop, signboards; validated email, LinkedIn, GitHub, resume download, opportunities. Copy email and mailto only when configured; omit missing links.

## Interactions and journey
Guided mode is default. Build continuous CatmullRomCurve3 path with eight ordered checkpoint positions, map natural page scroll progress to arc-length distance, interpolate position, orient by tangent and direction. Character walks between checkpoints, slows and stops when approaching a chapter, turns to camera, switches idle/talk, shows dialogue and chapter panel. Support reverse scroll, progress updates, click-to-travel via mini-map and navigation; avoid scroll trapping. Each chapter remains accessible via semantic HTML and direct hash link.

Free exploration: WASD, arrows, optional Shift run, touch joystick, E or button to interact near a destination. Bound movement, collide with obstacles, turn/follow smoothly. Capture keys only when mode is active and canvas focused; never intercept text fields. Coordinate mode switches without jumping. Provide reset, exit and guide.

## Camera
Intro cinematic, isometric/follow, destination focus, configurable safe zoom, damped interpolation and responsive framing. Avoid clipping through buildings, jumps or control conflict. Keep camera and chapter stable while panel is open. Reduce motion when requested.

## Dialogue and UI
Character waves or talks when arriving; show localized dialogue bubbles and relevant content panel. Typewriter optional and skippable. Desktop floating panels adjacent to scene, mobile accessible bottom sheets. Header AS logo, chapters, journey progress, mini-map with current position and visited markers, guided/free toggle, language switch, help, resume if available, accessible settings and traditional mode. Fullscreen only if supported, sound switch only if approved sound exists. All controls functional; no decorative placeholders. No audio autoplay.

## Traditional portfolio
Provide full semantic HTML containing hero/about, education, experience, skills, projects, innovation, achievements, contact; reuse the approved content source. Accessible without WebGL; load independently of 3D. Support ordinary browser navigation and deep links. Keep text outside canvas.

## Responsive and accessibility
Support 320px+ mobile, tablet, desktop and portrait/landscape. Mobile uses simpler environment, lower shadows, capped DPR and no pricey post-processing; controls large enough to tap. No horizontal overflow. Target WCAG 2.2 AA where applicable: skip link, contrast, focus indicators, labels, keyboard navigation, accessible dialog focus trap/restoration, reduced motion, screen-reader text, independent fallback. Respect prefers-reduced-motion; do not require gameplay to access information.

## English/Tamil
English default. Translate UI, navigation, instructions, dialogue and approved content. Persist language preference locally. Use Unicode Tamil-compatible typography, lang attributes and test wrapping.

## Performance and SEO
Lazy load 3D separately; use dynamic imports, instanced meshes, reusable geometry/materials, compressed/optimized GLB and textures, frustum culling, adaptive pixel ratio, cleanup/disposal; pause when tab hidden when practical. Lazy load screenshots. Measure actual metrics and record device/browser; do not promise untested performance. Provide title, description, Open Graph, canonical, favicon, robots/sitemap, Person JSON-LD only with approved public fields. Use static or prerendered semantic content where feasible. No unresolved URLs.

## Deployment
Static GitHub Pages only, deploy to username.github.io/repository/ or root user site. Configure Vite base from Pages configuration and import.meta.env.BASE_URL for public assets. Prefer hash/anchor routing; avoid server routes. Include npm ci, lint, typecheck, tests, build, upload dist and Pages deploy. Keep initial deployment manual, with approval requested before any publication. Review bundle for private information. Do not commit secrets or private references.

## Asset management
Use original procedural assets or appropriately licensed models. Keep ASSET_ATTRIBUTION.md updated; do not use protected assets from references. Fallback to procedural objects if GLB unavailable. Original photo and generated sheet are local reference-only. No unapproved public resume or project screenshots.

## Tests and delivery
Unit test movement, animation transitions, checkpoints, mode, i18n, public data validation, path mapping. Integration and Playwright: loading, guided journey, forward/reverse, free mode, keyboard/touch, project panels, language, reduced motion, fallback, accessibility, contact/resume, GitHub Pages base path, console and layout. Capture screenshots and measure performance on representative devices. Finish each phase before next; list actual pass/fail and limitations.

Deliver final source, eight connected destinations, animated character, guided/free modes, responsive traditional mode, English/Tamil, tests, deployment workflow, README, architectural documentation, design system, attribution, content guide, deployment guide, actual test report and known limitations. Do not mark unfinished work completed.

Acceptance: app builds; character moves correctly; all eight chapters accessible in guided, free and traditional modes; controls and camera function; no critical console errors, broken assets, private data leaks or mobile overflow; accessible fallback and reduced motion; tests and Pages subpath build pass. Ask for confirmation before publishing or exposing personal/confidential information.
