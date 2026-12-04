# Stage prompts for Codex

Repo setup before Stage 1:

- Put `SPEC.md` in the repo root.
- Put the riso reference screenshots in `references/riso/`.
- Put `wrapped.json` in `src/data/` and the ChatGPT handoff file in `src/data/research/chatgpt-handoff.json`.
- Add the user's illustrations to `public/art/` whenever they exist.

Paste one stage at a time and review each before moving on. Each prompt starts with this shared preamble:

> You are building "Playing Both Sides", a 60 second vertical wrapped reel that compares a person's year with ChatGPT and Claude, where every slide is its own risograph poster. Read `SPEC.md` in full, look at every image in `references/riso/`, and read `src/data/wrapped.json` before doing anything. Do not ask questions; make reasonable calls and record them in `NOTES.md`. When the stage is done, run the app, take a screenshot of every slide at 430x932, look at them critically, fix what looks wrong, and only then summarize what changed.

---

## Stage 0: repo and hosting (do this first)

Goal: a GitHub repo with automatic deploys to GitHub Pages, so every later stage goes live on push.

Do:

1. Create a new public GitHub repo named `playing-both-sides` with the GitHub CLI. If the CLI is not signed in, stop and print the exact commands I should run myself, then continue once I have.
2. Scaffold the Vite + TypeScript project, initialize git, and add a `.gitignore` covering `node_modules`, `dist` and `src/data/research/`. The research folder holds the ChatGPT handoff file and must never be committed or bundled.
3. Make the Vite `base` configurable through an environment variable, defaulting to `/playing-both-sides/` for Pages, so the same code also deploys to Vercel at the root.
4. Add a GitHub Actions workflow that builds and deploys to Pages on every push to `main`, using the official checkout, setup-node, upload-pages-artifact and deploy-pages actions. Set the Pages source to GitHub Actions.
5. Push a placeholder page, wait for the deploy, and confirm the live URL loads, fonts load and `?record=1` works on the live site.
6. Check that nothing from `src/data/research/` appears in `git ls-files` or in the built `dist` folder.
7. From now on, commit small and often, and push after every stage so the live site stays current.

Done when: the live Pages URL shows the placeholder, pushes redeploy it automatically, and the research file is confirmed absent from the repo and the build.

---

## Stage 1: everything except motion

Goal: all 13 slides as finished, static posters. We will judge content and layout here, so nothing should be a placeholder box. Only motion is left for stage 2.

Build:

1. Project setup: Vite + TypeScript, GSAP installed (unused until stage 2), Google Fonts for the bold grotesk, the editorial serif and IBM Plex Mono. Folders: `src/data`, `src/slides`, `src/engine`, `src/styles`, `public/art`.
2. Design tokens from SPEC section 3: the ink palette, paper, type scale. Static print rendering: paper texture and grain, multiply ink layers, per-slide registration offsets, halftone helper, patchy ink density, edge roughness, and the Plex Mono poster metadata strip on every slide.
3. The stage: 9:16, centered and scaled on desktop, full bleed on mobile.
4. Reel engine: slide registry, per-slide durations, progress bars, tap right two thirds for next, left third for back, press and hold to pause, arrow keys and space. Transitions are plain cuts for now.
5. Data layer: TypeScript type, validator, null-safe fallbacks, the allowlisted public payload, and the point-round logic from SPEC section 4. The scoreboard is computed from data.
6. All 13 slides exactly as described in SPEC section 5. Each is a distinct poster composition with its own ink pair, focal device and illustration or silhouette. Use the references for feel. Fill every slide from `wrapped.json`; show "~" for approximate values and the disclosure line on slide 01.
7. Scoreboard component in its final visual design (static stamp states are fine).
8. Slide 12 with placeholder duotone SVG art in the right ink, and slide 13 with the full share card build and Save and Replay buttons.
9. Record mode scaffolding: `?record=1` plays all slides on their timers with no UI.
10. Layer-ready markup: every ink layer, shape, illustration, numeral and text line is its own element with a stable `data-anim` name, and headlines are split into line spans.

Done when: any slide could be screenshotted and posted as a poster, no two layouts look alike, overprint and halftone are clearly visible, numbers and copy match the data file, the scoreboard tallies correctly, and the full reel plays in about 60 seconds in record mode with simple cuts.

---

## Stage 2: motion and final design

Goal: bring every poster to life and finish the look, without changing any layout.

Build everything in SPEC section 6:

1. Pigment fields: a WebGL shader per slide that domain-warps noise through a halftone screen, one pass per ink, multiplied, slowly drifting and deforming. Reduced resolution, a frame budget, and a CSS or canvas fallback.
2. Per-slide choreography using the `data-anim` hooks: independent typographic motion, overprint slaps, halftone imagery reveals, charts that draw themselves, number rolls, and the three beats per slide (entrance, mid-slide event, resting frame).
3. Transitions: replace the cuts with halftone dissolves and color bleeds that carry shapes and ink fields from one poster into the next.
4. Ink-stamp scoreboard updates: scale, rotation, bounce and a spreading pink ring.
5. Final design pass: grain intensity, registration drift, ink density, type rhythm, the first two seconds of slide 01 and the final reveal on slide 13. Make sure no slide feels like an app screen.
6. Performance: hold 60 fps on a recent phone in record mode. Respect `prefers-reduced-motion`.
7. Record mode: confirm a clean 60 second screen recording at 1080x1920 with no UI.

Done when: every slide has an entrance, a mid-slide event and a good resting frame, transitions feel like turning pages of a print publication, the ink stamps feel great, and a full recording could go straight on X.

---

## Stage 3 (later): plug-in mode

Goal: other people can drop in their own exports and get their own reel, entirely in the browser.

Build:

1. A start screen, "Make yours", with two drop zones for ChatGPT and Claude exports, each optional. Everything is read in memory and nothing is uploaded.
2. Inspect the real export files before writing parsers. Do not assume the formats. Handle zip files (for example with fflate) and the conversations JSON inside them. Extract user messages with timestamps, conversation counts and message counts.
3. Compute locally every metric in `wrapped.json`: totals, monthly counts, peak hour, late night percent, longest conversation and streak, phrase counts, politeness, revision and correction rates, category shares (keyword fallback), and division of labor.
4. Archetype scoring from the computed metrics, plus an optional "Deeper read" step: a copyable prompt the user runs in ChatGPT or Claude that returns a small JSON for categories, archetype, overlap topics and an unexpected prompt, pasted back and validated.
5. Controls before sharing: blur or skip for every slide that shows personal content.
6. Single platform case: with one export, play a solo year in AI and skip head-to-head slides gracefully.
7. Honest estimates: label approximate numbers, and keep the illustrative disclosure unless every number came from a real export.

Done when: dropping real exports produces a full reel with real numbers, nothing leaves the browser, and a bad or partial file fails with a helpful message.
