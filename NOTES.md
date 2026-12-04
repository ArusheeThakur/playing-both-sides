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

## Stage 1: everything except motion

Built: all 13 slides as static posters, reel engine, scoreboard, share card, record mode, layer-ready markup.

### Structure
- `src/data/`: `types.ts`, `validate.ts` (validator and null-safe normalizer, builds the allowlisted public payload), `score.ts` (point rounds from SPEC section 4), `archetypes.ts` (SPEC section 8 catalog), `copy.ts` (handoff flavor copy lookup).
- `src/engine/`: `stage.ts` (9:16 scaling), `reel.ts` (registry, timers, nav, record mode, blur toggles), `print.ts` (SVG filters, registration, canvas halftone), `scoreboard.ts`, `sharecard.ts`, `dom.ts`.
- `src/slides/sNN.ts` + `sNN.css`: one module per poster.

### Decisions
- Stage is 540 layout px wide. On viewports taller than 9:16 (phones) the stage grows taller to fill the screen (full bleed, capped at 1240); otherwise it is 540x960, centered and scaled. Compositions use height-relative positions so they hold at both 960 (recording) and about 1170 (430x932 phone).
- Plain DOM, no framework.
- Handoff copy: `scripts/extract-handoff-copy.mjs` copies only allowlisted fields (title, year, disclosure, `slides[].title`, `slides[].public_copy`) into `src/data/handoff-public.json`, which is committed. The research file itself is never imported. Re-run the script by hand if the handoff changes. Handoff slide order differs from ours, so copy is matched by title. Used: slide 02 caption ("Before opening new project chats...") and slide 07 flavor line ("Bestie energy. Very specific feedback.").
- A small Vite plugin strips `platforms.*.anchors` (editorial notes) from `wrapped.json` in the bundle.
- "~" marks approximate values: any platform whose `data_status` does not start with `measured` is treated as approximate, so every stat currently shows "~". Rates and counts both.
- Round 04 (months) and round 06 (categories): an equal month or category counts for both sides. Null on either side skips that item. With the current data this gives ChatGPT 4, Claude 2, matching the spec.
- Black ink is used on every slide for the Plex Mono metadata strip and small rules, in addition to the slide's 2 or 3 inks.
- Small teal and orange square tags mark ChatGPT and Claude on slides whose inks are not teal/orange (02, 05, 06, 08, 09, 11), to keep the through-line.
- Scoreboard is two pasted paper tickets (so it stays legible on any ink field). The point slide's winner gets a static pink ring and "+1". Slide 13 hides the strip because the scoreboard becomes the poster.
- Record mode keeps progress bars and the scoreboard (they are part of the reel) and hides hints, the pause flag, and the Save/Replay buttons. It holds on bare paper for 1.5 s, then plays. Slide 11 stays blurred in record mode, per the data.
- Dev helpers: `?slide=N` opens a slide, `?pause=1` starts paused. `window.reel` is exposed for testing.
- Fonts: Anton, Fraunces 900 at opsz 144, IBM Plex Mono.
- Slide 09 stamp reads "CAUGHT · ~186 times" (data-driven); if same-hour switches are null it reads "PENDING · Unverified".
- Slide 07 shows "Girlypop" (ChatGPT nickname) against "okayyy so..." (Claude signature phrase) and makes the politeness rate the focal numbers, since that is the point round.
- Archetype art: placeholder geometric SVGs in `public/art/archetypes/` for the two archetypes in use, plus `_placeholder.svg` as the fallback for any id without art. Drop in `<id>.svg` (black on transparent) to replace. Rendered as a mask over a flat ink block.
- Share card (1080x1350) is drawn on a canvas; Save downloads `playing-both-sides-2026.png`. A rotated preview sits on slide 13.

### Tested
- Screenshots of all 13 slides at 430x932 and at 1080x1920, reviewed and fixed (overlaps, dead space, crops).
- Scripted checks: arrow keys, tap right two thirds / left third, space pause, press and hold pause without navigating, blur toggles on 02 and 11 (11 defaults blurred) without navigating, Replay, Save download. No console errors.
- Record mode at 1080x1920: slides change at their exact durations (60 s total after the 1.5 s hold), last frame held, no UI hints visible.
- Build output scanned: no anchors, coverage, evidence, timeline or handoff file contents.

### Known issues / open
- "Works offline after first load" (SPEC section 2) is not done yet: needs a small service worker. Planned for stage 2 polish.
- Long press to save a single slide (optional, SPEC section 9) not built.
- Ink edge roughness uses SVG filters on large layers; fine for static, may need cost checks once stage 2 animates them.
- The scoreboard stamp and all "beats" are static; motion is stage 2.
