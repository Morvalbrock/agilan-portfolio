# Agilan — Beyond the Code
Antigravity project blueprint and starter workspace. This is **not yet a built website**. It contains a complete implementation brief, proposed architecture, real character reference images, editable portfolio content, and deployment templates.

## Start here
1. Extract the ZIP into a local folder.
2. Open the extracted `agilan-portfolio` folder in Google Antigravity.
3. Open `START_HERE.md` and paste its kickoff prompt into the agent.
4. Ask Antigravity to read `AGENTS.md`, `docs/MASTER_PROMPT.md`, and the supporting specifications.
5. Review its plan, then authorize implementation phase by phase.
6. Antigravity must initialize compatible dependencies and create real source files; the empty directory placeholders are deliberate.
7. After implementation, run the local build and tests. Review all public content before pushing to GitHub.
8. Follow `docs/DEPLOYMENT.md` for Pages hosting.

## Key paths
- `docs/MASTER_PROMPT.md`: full engineering instructions.
- `docs/WORLD_DESIGN.md`: miniature world, story, character and navigation.
- `docs/ARCHITECTURE.md`: structure, code boundaries and movement contracts.
- `docs/IMPLEMENTATION_PLAN.md`: phased delivery and checklist.
- `docs/TESTING.md`: acceptance tests and performance requirements.
- `src/data/`: starter editable data (verify before public use).
- `reference-assets/character/`: original photograph and generated pose sheet; private, ignored by Git.
- `.github/workflows/deploy.yml`: manual GitHub Pages deployment template.
- `templates/`: Vite and environment examples.

The generated pose sheet is a 2D reference image, not a rigged GLB or animated model. Use the reference to create an original procedural character first, then introduce a licensed or custom rigged model. No model or resume PDF is supplied.
