# Architecture and coding contracts

Browser → React app → lazy 3D world / independent traditional HTML → shared approved portfolio data.
3D world → environment + character + camera + journey + controls.
HUD/panels read chapter/mode from store and dispatch actions; renderer updates transforms in frame loop rather than React state every frame.

## Modules
- app/: mode, providers, fallback, routing.
- world/: scene, environment, destinations, collision/boundaries.
- character/: model adapter, procedural avatar, state machine, frame controller.
- camera/: intro/follow/focus controllers and limits.
- journey/: spline/checkpoints, scroll, chapter transition, dialogue.
- controls/: input ownership, joystick, click travel.
- components/: layout, HUD, dialogs/panels, loading, accessible controls.
- traditional/: semantic sections and fallback.
- data/: editable content; unapproved draft data must never enter production bundle.
- config/: site, performance, world and asset configuration.
- stores/: character/journey/UI/settings state.
- hooks/, utils/, types/, styles/, i18n/: cross-cutting modules.

## Contracts
- Journey progress p clamped 0..1; sample spline with arc-length parameter `getPointAt(p)` and `getTangentAt(p)`. Store checkpoint progress independently from raw geometry. Use reverse tangent for reverse movement. On scroll, map vertical scroll to normalized progress, interpolate with delta-safe damping, derive speed and animation state; do not tie motion to frame count.
- Explicit guided/free mode state. Switching modes resets input ownership, preserves current position or chooses nearest valid checkpoint/path position without abrupt teleport. Click chapter updates scroll in guided mode; free mode navigates safely.
- Character frame update order: input → movement proposal → collision/bounds → position/rotation → animation state → camera → UI checkpoint event. Use ref-based transforms; throttle HUD updates.
- Checkpoint enter/exit hysteresis prevents flicker; camera focus uses chapter and position. Character model adapter exposes named animation states; procedural and rigged models use same interface.
- Dialogs and panels: keyboard-friendly focus management, close and restore focus; don't capture keys while user types.
- Public content allow-list: explicit approved=true required for projects/experience drafts; never import private source into client bundle. Build sanitized public content or maintain separate reviewed public files; check emitted JS/assets for sensitive fields. Hide absent links rather than rendering fake placeholders.
- `import.meta.env.BASE_URL` prefixes all public asset paths; use hash navigation; do not hardcode repo URL.

## Proposed source tree
See FOLDER_STRUCTURE.txt. Empty folders are intentional scaffolding. Create real implementations in phases, not dummy files that claim functionality.
