# Playing Both Sides: notes

Decisions and calls made where SPEC.md is silent. See SPEC.md for the full brief and STAGE_PROMPTS.md for the stage plan.

## Stage 0: repo and hosting

- Repo: public GitHub repo `ArusheeThakur/playing-both-sides`, auto-deploy to GitHub Pages on every push to `main` (`.github/workflows/deploy.yml`, Pages source set to GitHub Actions).
- Vite + TypeScript, plain DOM. GSAP installed for stage 2.
- Vite `base` comes from `VITE_BASE`, default `/playing-both-sides/`. For Vercel or any root deploy, build with `VITE_BASE=/`.
- `src/data/research/` (ChatGPT handoff file) is gitignored and never imported by app code, so it is never committed or bundled.
- Riso reference screenshots renamed to `references/riso/riso-reference-01.png` and `-02.png`.
- Fonts picked: Anton (grotesk), Fraunces 900 with high optical size (editorial serif), IBM Plex Mono.
- `vite.config.ts` is left out of the `tsc` check (it only needs `process.env` at build time) to avoid adding Node types.
- This project's notes live in this file. The `NOTES.md` one folder up (in Downloads) belongs to a different project and is not used here.
- Workflow actions use current majors (checkout v7, setup-node v7, upload-pages-artifact v5, deploy-pages v5), which clears the Node 20 deprecation warning.
- Status: done. Live at https://arusheethakur.github.io/playing-both-sides/. Checked: page returns 200, Anton, Fraunces and Plex Mono all load, `?record=1` is detected, a second push redeployed on its own, and the research folder is absent from `git ls-files`, the GitHub tree and `dist`.
