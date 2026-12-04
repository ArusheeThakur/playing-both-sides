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
