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

## Stage 2, pass 1: motion
The static build is tagged `static-v1` (pushed) for rollback. SPEC section 6 was rewritten first; section 5's record durations were updated.

### Decisions
- `src/engine/motion.ts` builds one paused GSAP timeline per slide from classes and `data-anim` hooks. It uses one shared ease (`power3.out`; CSS twin `--ease: cubic-bezier(.22,1,.36,1)`) and four durations (fast .35, base .6, count 1.0, settle .26). The stamp's `back.out` overshoot is the one exception.
- Every tween is `fromTo` and ends by clearing its inline props, so the CSS layout is always the resting frame. The stamp's rest rotation (3deg) and its overprint offset (3px) live in CSS.
- Lifecycle in `Reel`:
  - A never-visited slide that peeks in during a swipe is primed: its pre-entrance state shows, so you see only its background.
  - The first visit plays the entrance.
  - Leaving a slide, or rebuilding on resize, jumps any running or primed entrance to its end and drops it.
  - Revisits show the resting frame.
  - Replay clears the visit history.
- Scoring: on a point slide's first visit the scoreboard silently shows the score before that round. When the stamp lands, `award(i)` ticks it up with "+1" and announces, but only if the user is still on slide `i`. Leaving early skips the announcement; the next slide's scoreboard already includes the point, so points are never doubled or lost.
- The brief said "round slides 03 to 08"; with First words gone, the point slides are 02 to 07, so those get the stamp. The brief also said "11 slides" for record mode; the reel has 12.
- The stamp ("Point" in a 2px box over a red-orange `--both` offset layer) sits in its own row under the winner's label. A hidden placeholder keeps row duos aligned. Pinning it to the side of the label covered text on 02 and 06. Slide 02's stacked numbers dropped from 96 to 84 px to fit the extra row at 9:16.
- 03 gained a 12-month tally (initials plus a ChatGPT or Claude chip, `--both` for a tie) and "ChatGPT · 10 months / Claude · 2 months" labels; the stamp goes on the winner's label. The tally is `aria-hidden` because the sentence already says it. On lime, ChatGPT chips are outlined rings, which matches every other ChatGPT chip on lime.
- Numbers count up via `data-value` and `data-digits` on `.num`, with their final width locked while counting. ChatGPT starts first, Claude 250 ms later.
- 12: the scores count, the winner gets the stamp, the loser rests at 75% opacity (dimmed pink is about 3.5:1 on black, fine for large type), then the verdict and caption, then Save and Replay.
- 10: the blur transition uses the shared ease. The ChatGPT caption is hidden while its quote is blurred and fades in 0.3 s after the reveal (CSS `:has`). In record mode the quotes stay blurred, so the caption stays hidden.
- 01: the "Swipe left" hint text pulses opacity (2.2 s loop) until the first interaction; no pulse under reduced motion.
- Reduced motion: opacity-only tweens in the same order. No count-up (numbers fade in with their final values), no transforms. The swipe settles instantly.
- Swipes may now start on quotes and buttons. A drag never also clicks the control it ends on. A plain tap still belongs to the control.
- A gesture made while the previous swipe is still settling completes that swipe first instead of cancelling it.
- The tap highlight is turned off (it drew a grey box on quote taps); keyboard focus rings are unchanged.
- Record mode: 5 s per slide, 6 s on the winner, about 61 s after the 1.5 s hold. The step indicator is hidden along with hints and buttons; the scoreboard stays as part of the story.
- `reel.busy` is exposed for tests to wait for resting frames.
- Bundle: JS 117 KB, 44.8 KB gzip (was 15.3 KB gzip); GSAP core is about 29 KB gzip of that. No GSAP plugins.

### Tested
- Rules checker on resting frames at 390x844 and 1080x1920: only the known slide 10 word count flags.
- Touch emulation:
  - 11 flicks 60 ms or 120 ms apart land exactly on slide 12, and 11 back land on 01. After a fast pass no slide has leftover inline animation state or a number off its final value.
  - The fast pass made zero "Point" announcements, and going back made none.
  - At normal pace the scores step 1-0, 2-0, 3-0, 3-1, 4-1, 4-2, with exactly six announcements even after swiping back and forth.
  - A swipe starting on a quote navigates without toggling it. All earlier navigation checks still pass.
- Reduced motion: no transforms during entrances, fully usable.
- 4x CPU throttle, 390x844 at DPR 3: about 60 fps through swipes and entrances, 0 to 1 frames over 34 ms out of about 1750, in two runs.
- Record mode at 1080x1920: slide changes every 5 s, 12 slides, no chrome, clean last frame.
- Mid-animation frames reviewed: 02 count-up and stamp, 03 tally fill, 12 sequence, 10 reveal.

## Stage 2, pass 2: artwork, share preview and QA
The motion build is tagged `motion-v1` (pushed) for rollback. SPEC was updated first (sections 2, 5, 6, 8, 9 and new 9a).

### Decisions
- Palette stays Electric Pop (lime, pink, black, cream), and the archetype names stay as they are (ChatGPT "The Chaotic Visionary", Claude "The Relentless Perfectionist"); the user chose both when asked. The brief's "Tropical Voltage" palette and its archetype names are not used.
- No hand-drawn art; everything is generated in code. The old SVG illustrations (`public/art/`, `src/engine/art.ts`), the global paper texture and the rough filters are gone. The safe zone is clean, with no texture or grain.
- `src/engine/pigment.ts` draws each band from a seed:
  - Shapes are discs, blobs, stripes, halftone dot screens and rings. Each slide has its own seed and shape vocabulary, so slides differ but read as one family.
  - Shapes multiply inside the isolated band (lime × pink prints red-orange) and carry an ink-grain mask plus per-ink misregistration.
  - Lime and pink are never printed on their own background. Black and cream are small accents.
  - The first two shapes on black and cream backgrounds are a lime × pink overprint pair.
  - On round slides the winner's ink is weighted ×1.8 and sized ×1.22. When the winner's ink matches the background, its shapes print as black halftone screens so the emphasis still shows.
- Band art enters with the text (same ease, an x shift of 28 px). Idle drift is a GSAP yoyo on each shape's inner SVG: a few px and up to 2 degrees, 10 to 20 s loops, out of phase. It plays only on the active slide. Reduced motion means static bands.
- No WebGL; DOM and SVG keep the bundle and battery cost low.
- Marks (`src/engine/marks.ts`) are SVG strings: a spark starburst for the Chaotic Visionary and two overprinting circles with a register ring for the Relentless Perfectionist. The fill is the AI's ink with a misregistered key outline. The same SVG is used on slide 11 and on the share card.
- Share preview:
  - Title "Playing Both Sides", description "Two AIs. One questionable human.".
  - OG and Twitter tags use absolute URLs, built from `VITE_SITE_ORIGIN` (default `https://arusheethakur.github.io`) and the Vite base.
  - The image is a 1200x630 riso PNG drawn by `src/engine/ogcard.ts`. It is not bundled; `npm run og` renders it on the dev server and also writes `favicon-32.png` and `apple-touch-icon.png`. There is also an SVG favicon.
  - Re-run `npm run og` whenever the data changes.
- The disclosure ("Unofficial. Numbers are illustrative.") is no longer shown anywhere: not on slide 01, the share card or the OG image. "Unofficial" was also dropped from the share card and OG kicker, which now read "2026 AI WRAPPED". The user asked for this. `meta.disclosure` stays in the data, and the CLAUDE.md rule was updated to match.
- Slide 12 no longer shows the caption "More of you, not better.", also at the user's request.
- Safe areas: `#app` sits inside `env(safe-area-inset-*)` (via `--sa-*` variables) and the stage fits that box. The page background follows the current slide, so the inset strips match.
- Performance:
  - The share card used to be drawn and PNG-encoded at boot, which cost about 0.8 s of main thread at 4x CPU.
  - It is now drawn in idle time after the viewer first interacts, or on the first Save, and cached for the page load. It is never drawn in record mode.

### Tested
- 390x844 and 430x932 with touch emulation:
  - Fast flick passes land on 12 and back on 01 with no stuck animation state.
  - Zero announcements during the fast pass. Exactly six awards at normal pace, even after going there and back.
  - No horizontal scroll.
  - Drift runs only on the active slide.
  - With 47/34 px simulated insets, nothing sits outside the safe area.
  - Reduced motion: no drift.
- Rules checker (type floor 16/12 px, AA contrast, word count, zone overlap) at 390x844, 430x932 and 1080x1920: only the known slide 10 word count flags. Screenshots of every slide were reviewed.
- Record mode at 1080x1920: ready at 2.5 s, then slides change every 5 s from 01 to 12, ending at about 63 s. No chrome visible, no errors.
- 4x CPU, DPR 3: 59.9 fps average, 1 frame over 34 ms out of 1749.
- Lighthouse mobile on the production build (three runs): performance 91 to 92, accessibility 100, best practices 100, SEO 100. FCP 1.5 s, LCP 3.4 s (web fonts on simulated slow 4G), TBT 0 ms, CLS under 0.01.
- OG tags checked validator-style on `dist/index.html`: nothing missing, all URLs absolute, no leftover placeholder.

### Not fixed (known)
- Slide 10 has 33 words in the safe zone, over the 25-word rule, because it is the user's exact copy.
- The reel has 12 slides; the brief mentions 11.
- LCP (about 3.4 s on Lighthouse's slow 4G) is bound by about 170 KB of Google Fonts (two Fraunces files). Italic is needed for the quotes, so it was not subset.
- The OG image is a committed PNG; it does not update itself when `wrapped.json` changes.

## Artwork fix and motion
The pass 2 state is tagged `artwork-v1` (pushed). SPEC sections 2, 5 and 6 were updated first.

### Decisions
- Cut-off fix:
  - Bands no longer clip their art. The top band now runs from the screen top to 20%, with the scoreboard over it. The bottom band runs from 80% to the bottom.
  - Big shapes are centred on the physical screen edge, so they clearly run off it. Every shape's inner edge ends on its own outline at least 14 px (`GAP`) short of the safe zone. That clearance covers drift, rotation, scale breathing and misregistration; winner growth is anchored at the inner edge, so it adds nothing toward the safe zone.
  - Small accents float fully inside the band.
  - A shape crosses a side edge only when about a third or more of it is off-screen; otherwise it sits fully inside, with room to grow.
  - Each slide has one band with a halftone dissolve: a full-width dot screen whose dots shrink to nothing toward the safe zone (one SVG pattern row per dot size, a few dozen nodes).
- Safe-area insets:
  - `#app` now fills the screen and is padded by the insets. The stage still fits inside them, so text and UI stay clear of the notch.
  - The stage and slides clip only sideways (`overflow-x: clip`). Slide color (`.slide::before`) and band art continue into the inset strips, so art runs to the physical screen edge instead of stopping at a straight inset line.
  - `fitStage` publishes `--bleed-t` and `--bleed-b`, and the reel rebuilds when they change. Shapes are placed for the actual bleed, so they never just graze the physical edge.
- Scoreboard: each side sits on a solid knockout in the slide color (rounded, hugging its content). It's invisible on plain background and keeps the score readable when art runs behind. Mid-swipe the knockouts go clear, because they would otherwise show the old slide's color over the new one. Unfilled progress segments are opaque (mixed with the slide color) for the same reason.
- The "Swipe left" hint moved into the clear middle area: a solid black pill with a cream outline at the foot of the safe zone, absolutely placed so the title stays centred. Its pulse now dips only to 70% opacity, which still passes AA.
- Motion:
  - Band art enters on every activation, not just the first visit. Each shape slides in from just past its own screen edge (top shapes from above, bottom shapes from below) with the shared ease and base duration, staggered 40 ms in random order.
  - A peeking slide's art waits off-screen. A committed swipe starts the new art entering and the old art exiting (`power2.in`, over the 0.26 s settle) at the same moment.
  - Tap and key navigation stay plain cuts, so only the entrance shows there; the outgoing slide is hidden at once.
  - Swipe parallax: the dragged slide's bands move at 70% of the text's speed, then ease back with the settle.
  - Winner growth: after the stamp lands, the winner's pigment scales to 1.06 and the loser's to 0.95. Revisits show it grown at once; Replay resets it. This also applies to slide 12, using the overall winner.
  - Drift: 12 to 24 s position and rotation loops with a separate scale breath (±1.2%). Halftone screens shift phase inside their clip (an oversized `g.ht`). The dissolve slides sideways by half a cell. Everything runs only on the active slide.
  - Layers: placement, entrance and winner scale sit on `.pg`; drift on its SVG; shimmer on `.ht`. Misregistration moved from the CSS `translate` property to margins on band shapes, because GSAP folds `translate` into its own transform and the entrance tween would have wiped it.
  - Reduced motion: bands are fully static (no entrance, exit, parallax, drift or growth).
- The brief says record mode plays "all 11 slides"; the reel has 12, which take about 61 s.

### Tested
- New `slice` check: at 390x844 and 430x932, with no insets and with 47/34 and 59/34 px insets, every slide at rest has no shape entering the safe zone. No shape grazes a screen edge: any shape crossing an edge is at least 15% beyond it. 0 issues in all four configurations.
- Rules checker at 390x844 and 430x932: only the known slide 10 word count flags.
- Touch QA:
  - The fast pass lands correctly.
  - Every slide's text is at rest immediately after a jump, and its band shapes are back at y = 0 with a rest scale within 1.1 s.
  - No parallax left over after a swipe.
  - Six awards; no horizontal scroll.
  - Drift runs only on the active slide.
  - Reduced motion: nothing drifts.
- Mid-animation frames: the entrance at 260 ms; a drag at -150 px, where the bands sit at -105 px (70%) and the peeking slide's art is parked; and mid-settle, with the old art leaving and the new art arriving.
