# GitHub Pages deployment
1. Complete implementation locally. Create package-lock.json and scripts lint, typecheck, test:ci, build and test:e2e.
2. Run npm ci, npm run lint, npm run typecheck, npm run test:ci, npm run build, npm run test:e2e. Test base path /agilan-portfolio/ and root.
3. Confirm permission to publish; inspect dist for private data/assets and remove any unapproved biography, client information or URLs.
4. Create a GitHub public repository agilan-portfolio (or USERNAME.github.io for a root site). Never commit reference-assets, confidential content, secrets or unapproved images. Check git status and git ls-files before the initial push.
5. Push reviewed code to main only with authorization. Go to Settings → Pages → Source: GitHub Actions.
6. Run the manual workflow Deploy Portfolio in Actions after approval. Deployment URL is reported by GitHub; typical project URL is https://USERNAME.github.io/agilan-portfolio/.
7. Verify the deployed site, asset paths, direct links, mobile controls, traditional mode and console. Use actual public URL in SEO metadata.
8. Optional: after separate authorization, enable main branch automatic deployment and branch protection.

Vite base: copy templates/vite.config.ts into root during initialization. Public assets use import.meta.env.BASE_URL. Use hash/anchor navigation, no server-side route assumptions. Workflow uses supported major action versions from the starting template; confirm compatible/current versions when implementing. Node 22 is the proposed baseline. No paid backend needed. GitHub plan/repo visibility requirements may vary.
