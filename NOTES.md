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

## Design reset v2: Electric Pop, Wrapped layout
Replaces the Stage 1 riso look. SPEC.md sections 3 and 5 are rewritten; section 6 opens with the motion plan (not built). Stage 1 decisions above about inks, paper tickets, tags and the slide 13 preview no longer apply.

### Decisions
- Palette tokens only: lime #D0FF00 (ChatGPT), pink #FF38A8 (Claude), black #171717, cream #FFF8EC, plus --both #D03800 (lime multiplied by pink). Every side color is paired with the AI's name in text.
- Stage is now 390 layout px wide (9:16 base 390x693, grows to fill taller phones, cap 900). Zones: top band 0 to 20%, safe zone 20 to 80% (solid bg, centered column, 28px margins), bottom band 80 to 100%.
- Art bands use `isolation: isolate` so inks multiply into each other (lime over pink gives the red-orange) without multiplying into a black background.
- Grain overlay is about 2% effective opacity.
- Scoreboard sits in the top band: names spelled out in 12px mono, Anton numerals 26px, aria-live announcements, a visible pause button that reads "Paused" when paused.
- Text colors follow the rules in SPEC 3: black on lime, pink and cream; lime, pink or cream on black; pink on cream only for display type at 32px or larger.
- Backgrounds rotate black, cream, black, lime, black, pink, cream, lime, black, pink, cream, lime, black. No neighbors match.
- Durations 5 to 7 s, about 76 s total.
- Slide 01 disclosure footer runs to three 12px lines; it is the one exception to "one footer line", since the disclosure must appear in full.
- Slide 11 has no headline: the two quotes are 24 words of user data, so the side labels ("You really typed this to ChatGPT/Claude") carry the framing to stay under 25 words.
- Slides 05 and 08 drop per-stat labels and explain the numbers in the caption, to keep the duo on one line at 390.
- Slide 13 no longer shows a share card preview; Save card still downloads the 1080x1350 card. The card is redrawn in the new palette.
- `src/data/copy.ts` (handoff flavor lookup) was removed because no slide uses it now. `handoff-public.json` and its extract script stay for later.
- Favicon redrawn in lime, pink and the overprint color.

### Tested
- A rules checker (Playwright, scratchpad) screenshots every slide at 390x844 and 1080x1920 and checks font floors (16px text, 12px labels), 24px side margins, safe-zone bounds, text overlap, WCAG contrast against the nearest opaque background, band bounds and word count. 0 failures at both sizes after fixes. Contact sheets reviewed by eye.
- Interactions: arrows, taps, space, hold to pause, pause button, quote buttons (aria-pressed, Enter on a focused button toggles without navigating), Replay, Save download. No console errors.
- Record mode at 1080x1920: slide changes match durations, no UI hints visible.

### Known issues / open
- Offline service worker and long-press save are still open (see Stage 1).
- Motion is stage 2.

## Manual navigation, copy trim, slide removal
SPEC.md updated first (sections 1, 2, 3 accessibility, 4, 5, 6 and 8).

### Decisions
- No auto-advance outside `?record=1`. Swipe (40 px, or a flick faster than about 0.45 px/ms over the last 100 ms), tap zones, Right arrow or Space for next, Left arrow for back. The slide follows the finger with the neighbor peeking in; it settles in 260 ms (instantly under reduced motion). The ends rubber-band. `#app` uses `touch-action: none` so the browser does not claim horizontal pans.
- Pause control and press-and-hold removed. The `?pause=1` dev flag is gone; `?slide=N` stays.
- The step indicator fills segments up to and including the current slide.
- Scoreboard: always shows the running total for the current slide. The "+1" stamp and the "Point to ..." announcement appear only on a slide's first visit; revisits announce just the score. Replay clears the visit history. Slides get `is-entered` on first activation and the stage fires a `slide:enter` event (`{ index, id, first }`) for stage 2 motion.
- Slide 01 hint reads "← Swipe left", a small black pill at the bottom of the bottom band. It hides after the first pointer or key interaction and in record mode.
- "First words" removed (slide, `first_words` data, type, validator, SPEC). Slides renumbered 01 to 12; point rounds now sit on 02 to 07 and still total ChatGPT 4, Claude 2. The brief said "11 slides", but removing one of 13 leaves 12, and every other slide in the copy list was kept.
- Certified Yapper moved from black to cream, because without slide 02 it would have sat next to the black title slide. On cream the ChatGPT number is black (no lime text on cream) and Claude stays pink.
- `meta.disclosure` is now "Unofficial. Numbers are illustrative."; slide 01's footer is one line.
- "~" is no longer displayed anywhere (slides and share card). `approximate` flags stay in the data and the validator.
- Roles come from each platform's `role` field ("Chief Brainstorming Officer", "Chief Taste Officer"). The biggest-category title is only a fallback.
- Slide 10 quotes come from `unexpected_prompt.text`; a new optional `unexpected_prompt.caption` field holds "Asking AI to stop looking like AI." It sits under the ChatGPT quote, unblurred. Per-quote labels "You really typed this to ChatGPT/Claude" are kept (the second brief asked to keep them); the only hint is "Tap to reveal." The quotes fit in three lines each at 26px, so no size step was needed.
- Slide 10 has 33 words in its safe zone, above the 25-word rule. That is the exact copy requested (two quotes plus a caption), so it is a deliberate exception.
- Archetypes: new catalog entries `chaotic-visionary` ("The Chaotic Visionary") and `relentless-perfectionist` ("The Relentless Perfectionist"), with new taglines. The "The" prefix matches the rest of the catalog. Their placeholder art is copied from the previous two.

### Tested
- Rules checker at 390x844 and 1080x1920: only the slide 10 word count flags. Screenshots reviewed.
- Touch emulation (Playwright, hasTouch, CDP touch events): drag follows the finger (current slide at -100 px, next at +290 px), swipe left and right, a slow 25 px drag snaps back, a 30 px flick in 30 ms advances, both ends hold, tap zones work, quote taps reveal without advancing, Save downloads without advancing, Replay returns to 01, the hint hides after the first touch, no auto-advance after 7 s, no re-award on revisit. No console errors.
- Record mode: 12 slides at their durations, about 71 s, no UI visible.
