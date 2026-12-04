# Playing Both Sides: master spec (v2, riso poster edition)

Working title: **Playing Both Sides**. Tagline: "Two AIs. One questionable human."

Read this whole file before writing code. Do not ask questions. Where the spec is silent, make a reasonable call and record it in `NOTES.md`.

Build plan in two main stages, then one later stage:

1. **Stage 1: everything except motion.** All slides as finished, static posters: real content, real layouts, real print look. Navigation, scoreboard, share card and record mode scaffolding work, with plain cuts between slides.
2. **Stage 2: motion and final design.** Pigment fields, reveals, transitions, number rolls, stamps, polish.
3. **Stage 3 (later): plug-in mode** for other people's exports.

---

## 1. What this is

A swipeable, vertical reel (12 slides, about 61 seconds when recorded) comparing one person's year with ChatGPT and Claude as a head-to-head scoreboard. Spotify Wrapped pacing, but every slide is its own animated risograph poster, like pages of an independent print publication.

- It ships first as a screen recording posted on X, so it must look excellent recorded at 1080x1920.
- Tone: funny, affectionate roast. Never mean to either AI. A point means "this one got more of you", not "this one is better".
- **No on-screen disclosure.** The numbers in `wrapped.json` are illustrative. `meta.disclosure` stays in the data, but at the user's request (stage 2, pass 2) it is not shown on any slide, the share card or the OG image. Never present the numbers as audited usage.

## 2. Hard constraints

- Static site: Vite + TypeScript. Plain DOM or React, pick one and keep it simple. GSAP for timelines. WebGL (raw or a tiny helper) for pigment fields in stage 2. No backend, no API calls, no analytics, no runtime fetches except Google Fonts.
- Mobile first. The stage is 9:16. On desktop, center it and scale to fit the viewport height, with the page background set to paper color.
- Every number and every user-specific line of copy comes from `src/data/wrapped.json`. Slide components may carry fallback copy, never hardcoded stats.
- Deployable to Vercel as is. Works offline after first load.
- Safe-area aware: the viewport uses `viewport-fit=cover` so slide color reaches the screen edges, but the stage itself sits inside the device's safe-area insets, so nothing is clipped by a notch, rounded corners or the home indicator. No horizontal scroll at any width.
- Navigation is manual: no auto-advance. A slide stays until the user moves.
  - Swipe left for next, swipe right for back (about 40 px or a fast flick). The slide follows the finger and settles with a short transition (a quick fade under reduced motion).
  - Tap the right two thirds for next, the left third for back. Right arrow or Space for next, left arrow for back.
  - Taps on controls (quote blur toggles, Save card, Replay) never navigate.
  - A step indicator across the top, one segment per slide: segments for passed slides and the current slide are filled. It does not fill over time.
  - No pause control (nothing advances on its own, so there is nothing to pause).
  - Slide 01 shows a small "Swipe left" hint (a solid pill in the clear middle area) until the first interaction.
- Record mode: `?record=1` is the one exception to manual navigation. It hides every UI hint, starts after 1.5 seconds, plays all slides at their durations with no taps, holds the last frame. Clean enough to screen record with nothing to crop.
- `prefers-reduced-motion`: replace movement with short fades.
- Single theme by design. Set background, text and all colors from tokens. No dark mode.
- **Layer-ready structure (matters for stage 2):** in stage 1, build every ink layer, shape, numeral and text line as its own element with a stable `data-anim` name (for example `data-anim="num-chatgpt"`). Split headlines into line or word spans. Stage 2 must be able to animate everything without rebuilding any layout.
- Keep a `references/` folder in the repo with the user's riso reference images and look at them before designing each slide. Take their qualities (overprint, halftone silhouettes, oversized type, imperfect registration). Do not copy their posters, text or artwork.

## 3. Visual direction (design reset v2: Electric Pop, Wrapped layout)

Design reset v2 replaces the earlier riso poster direction. The riso feel (halftone, overprint, slight misregistration) now lives only in the artwork bands. Information sits in a clean, centered safe zone, Spotify Wrapped style.

### Palette: Electric Pop (CSS variables)

| Token | Hex | Role |
|---|---|---|
| `--lime` | `#D0FF00` | ChatGPT |
| `--pink` | `#FF38A8` | Claude |
| `--black` | `#171717` | type, backgrounds |
| `--cream` | `#FFF8EC` | paper, backgrounds |
| `--both` | `#D03800` | lime multiplied with pink; the "both" color, artwork only |

No other inks. Wherever both AIs appear, ChatGPT is lime and Claude is pink, and the AI's name is always in the text too (color is never the only signal). Where lime and pink overprint they multiply into hot red-orange (`#D03800`), which stands for "both". It is used in artwork only, never as a text background.

### Text color rules (WCAG AA)

- On lime: black text only.
- On pink: black text only.
- On black: lime, pink or cream text.
- On cream: black text only, except pink for display type at 32px or larger.
- Never lime text on cream or pink.

### Layout

- The stage is 390 layout px wide (one layout px = one CSS px on a 390px-wide phone). On phones taller than 9:16 it grows taller to fill the screen; on wider screens it is 390x693, centered and scaled to fit.
- Three horizontal zones on every slide:
  - **Top band (0 to 20% of the height).** Artwork that bleeds off the top edge. The progress bars and the scoreboard sit on top of it; each scoreboard side has a solid knockout in the slide color, so it stays readable when shapes run behind it.
  - **Safe zone (20% to 80%).** All information: headline, hero number or statement, caption, centered. Solid, stable slide background with no texture or grain at all. Nothing overlaps, animates or is textured behind text or numbers.
  - **Bottom band (80% to 100%).** Artwork that bleeds off the bottom edge.
- Expressive riso artwork lives only in the top and bottom bands. All artwork is generated in code; there are no hand-drawn illustrations or image assets in the reel. Limited decoration may touch the side edges but never enters the safe zone. Only artwork may bleed off the edges.
- **No sliced shapes.** Band art is never clipped by a straight line inside the slide. Big shapes bleed off the outer screen edge on purpose (top shapes off the top, bottom shapes off the bottom), and their inner edge ends with the shape's own outline, at least 14 px clear of the safe zone. Some bands also fade out through a halftone dissolve (dots shrinking to nothing toward the safe zone). A shape crosses a left or right edge only when it clearly continues off-screen (at least about a third of it); otherwise it sits fully inside. On devices with safe-area insets the slide color and the artwork continue into the inset strips, so the art runs to the physical screen edge rather than stopping at the inset line.
- Side margins at least 24px (we use 28px). Same margins and the same type system on every slide.
- The scoreboard sits in the top band: "ChatGPT" and "Claude" spelled out, numerals 20px or larger.

### Hierarchy

- No graphs or charts. Large typographic statistics instead ("12,847 vs 7,900"; "Claude won April and October. ChatGPT took the other ten."; two role titles instead of category bars).
- One message or comparison per slide, under 25 words. Captions short and funny.
- No unnecessary labels, borders, containers, vertical metadata or decorative text. At most one 12px footer line, never overlapping anything. No disclosure line is shown.

### Type

- Fraunces (black weight, high optical size) for headlines and statements; Fraunces semibold for captions.
- Anton for hero numerals.
- IBM Plex Mono, uppercase, for 12px labels.
- Floors at 390px width: supporting text at least 16px, labels at least 12px. Every word fully visible, never cropped.
- Tabular numerals for all figures.

### Variety

- Slide backgrounds rotate between lime, pink, black and cream; no two neighboring slides share a background.
- **Pigment fields (bands only).** Every band is a generated riso pigment field: overprinted flat shapes (circles, blobs, stripes, halftone dot screens, rings) in the Electric Pop inks. Shapes multiply with each other inside an isolated band, so lime over pink makes the red-orange "both" color, while composing normally onto any background. Ink grain (a patchy noise mask on the shapes) and slight per-ink misregistration (1 to 3 px) give the print feel. Grain lives on the ink only, never on the background.
- Each slide has its own composition (seeded generator plus a per-slide recipe), and the set reads as one family: same inks, same shape vocabulary, same grain.
- **Winner emphasis.** On point slides (02 to 07) and the winner slide, the winner's ink is more present in the bands: more shapes and slightly larger ones. When the winner's ink matches the slide background (lime on lime, pink on pink), its shapes are printed as black halftone screens, so the emphasis stays visible.
- Inks never used on their own background: no lime shapes on lime, no pink shapes on pink, except as part of an overprint.

### Accessibility

- Real HTML text. The scoreboard announces changes through `aria-live`.
- Visible focus on every control (quote blur toggles, Save, Replay).
- Arrow keys navigate. Each slide is labelled "Slide n of N".
- `prefers-reduced-motion` respected.

### Avoid

Dashboard layouts, charts, glassmorphism, rounded containers, drop shadows, emoji, photographs of real people, generic gradient blobs, any texture behind text.

## 4. Scoreboard

A strip near the top, under the step indicator: ChatGPT (lime) left, Claude (pink) right, each named, with a score. It appears on slide 01 at 0 to 0 and updates on point slides with an ink stamp. The stamp and the slide's entrance run once, when the slide becomes active, never on a timer. The score shown is always the running total up to the current slide; going back never awards a point again, and the stamp and "Point to ..." announcement only play on the first visit. Ties award both a point. Final verdict: higher score wins, equal scores read "It's complicated."

Scores are computed from `wrapped.json`. A point round is decided by the field named here. If a field is null on either side, that round awards no point.

| Slide | Metric | Point goes to |
|---|---|---|
| 02 Certified Yapper | `totals.prompts` | higher |
| 03 The Loyalty Crisis | months won across `monthly_prompts` | more months |
| 04 Neither of Us Sleeps | `late_night_percent` | higher |
| 05 The Unpaid Employees | categories won across `usage_categories_percent` (higher share of that platform's mix wins; equal is a tie) | more categories |
| 06 Two Different Personalities | `feedback.politeness_rate_percent` | higher |
| 07 Final_Final_v27 | `feedback.revision_rate_percent` | higher |

With the current data this comes out ChatGPT 4, Claude 2. The user may edit the numbers, so never hardcode the result.

Slides 01, 08, 09, 10, 11 and 12 award nothing.

## 5. The 12 slides

Navigation is manual (section 2): a slide stays until the user moves. The durations below apply only to record mode (about 61 seconds in total). Backgrounds rotate so no two neighbors match. Copy below is final unless the data changes; numbers and user lines always come from `wrapped.json`. Numbers display without a "~" prefix; the disclosure covers them. Band artwork on every slide is a generated pigment field (section 3); slide 11's bottom band also carries the two archetype marks (section 8).

| # | Title | Background | Record dur |
|---|---|---|---|
| 01 | Playing Both Sides | black | 5s |
| 02 | Certified Yapper | cream | 5s |
| 03 | The Loyalty Crisis | lime | 5s |
| 04 | Neither of Us Sleeps | black | 5s |
| 05 | The Unpaid Employees | pink | 5s |
| 06 | Two Different Personalities | cream | 5s |
| 07 | Final_Final_v27 | lime | 5s |
| 08 | The Cheating Receipts | black | 5s |
| 09 | The AI Rebound | pink | 5s |
| 10 | You Really Typed This | cream | 5s |
| 11 | The Annual Performance Review | lime | 5s |
| 12 | And the Winner Is... | black | 6s |

**01 Playing Both Sides.** Title "Playing" (lime) "Both" (pink) "Sides" (cream), centered. Caption: "Two AIs. One questionable human." Scoreboard at 0 to 0. A small "Swipe left" hint in a solid pill at the bottom of the clear safe zone, until the first interaction.

**02 Certified Yapper.** "12,847 vs 7,900" as stacked hero numerals (ChatGPT black, Claude pink on cream), each named. Caption: "Somewhere, a GPU remembers your name." Point.

**03 The Loyalty Crisis.** A typographic sentence built from `monthly_prompts`, for example "Claude won April and October. ChatGPT took the other ten." No caption. Point.

**04 Neither of Us Sleeps.** "28% vs 9%" side by side, labelled "ChatGPT after dark" and "Claude after dark". Caption: "Circadian rhythm has left the chat." Point.

**05 The Unpaid Employees.** Each AI's `role`: "Chief Brainstorming Officer" (ChatGPT) and "Chief Taste Officer" (Claude). Caption: "Salary: zero. Hours: all of them." Point (categories won).

**06 Two Different Personalities.** ChatGPT's nickname for you ("Girlypop") against how every Claude chat starts ("okayyy so..."). Caption carries the politeness point without numbers: "ChatGPT got more pleases." Point.

**07 Final_Final_v27.** Revision rates side by side, named, with a small "Revision rate" label under them. Caption: "You and the word “final” have a complicated relationship." Point.

**08 The Cheating Receipts.** "186" same-hour switches as the hero. Caption: "Fastest betrayal: 43 seconds."

**09 The AI Rebound.** "94" second opinions as the hero. Caption: "The first opinion wasn't enough."

**10 You Really Typed This.** The two `unexpected_prompt` quotes, blurred by default, each labelled "You really typed this to ChatGPT/Claude"; tap or press to reveal, never navigates. The ChatGPT quote carries its `caption` ("Asking AI to stop looking like AI.") beneath. One hint: "Tap to reveal."

**11 The Annual Performance Review.** "ChatGPT says you're The Chaotic Visionary." / "Claude says you're The Relentless Perfectionist."

**12 And the Winner Is...** Final score as hero numerals, the verdict line ("ChatGPT got more of you.") Save card and Replay buttons (hidden in record mode) never navigate.

## 6. Motion (stage 2)

The static build is tagged `static-v1` for rollback.

### Rules
- Readability first. Text and numbers sit on solid backgrounds and never move under a texture. Motion only changes how things arrive, never where they end up: every element's resting position is its static layout position.
- Everything plays once, when a slide first becomes active, and ends fully visible. Revisiting a slide shows its resting frame at once: no replay, no second point. Leaving a slide mid-entrance jumps that slide to its resting frame.
- A slide that peeks in during a swipe shows its pre-entrance state (background and empty bands), then plays its entrance once the swipe settles. Band art is the exception to "plays once": see Band art motion.
- GSAP core only, driven by the existing `data-anim` hooks and classes. One shared ease (`power3.out`, CSS `cubic-bezier(.22,1,.36,1)`) and four durations: fast 0.35 s, base 0.6 s, count 1.0 s, settle 0.26 s. The point stamp alone uses a slight overshoot (`back.out`).
- `prefers-reduced-motion`: no movement or scaling, no count-up. Elements fade in (0.3 s) in the same order, and the stamp and scoreboard still update in sequence.
- Navigation is unchanged: swipe follows the finger and settles with the shared ease; taps, arrows and Space work as before.

### Building blocks (every slide)
- Headline lines rise in behind a soft mask (each line slides up out of a clip that moves with it), staggered about 80 ms.
- Other safe-zone blocks fade up about 12 px, staggered about 80 ms.
- Big numbers count up from 0 to their final value over about 1 s, ChatGPT first and Claude about 250 ms later. Number boxes are locked to their final width while counting, so nothing reflows.

### Per slide
- 01: title words reveal like headline lines; caption fades in. The "Swipe left" hint pulses gently (opacity) until the first interaction; no pulse under reduced motion.
- Point slides 02 to 07: once the numbers land (or the content settles, on 05 and 06), a small "Point" stamp thumps onto the winner's side: from 1.6x to 1x with slight overshoot, ending at a 3 degree rotation, its riso overprint layer sliding to a 3 px offset. Then the header scoreboard ticks up with "+1" and announces through `aria-live`.
- 03 The Loyalty Crisis: a 12-month tally (month initials with a ChatGPT or Claude chip each) fills in month by month, about 50 ms apart, with "ChatGPT · n months" and "Claude · n months" labels beneath; the stamp lands on the winner's label.
- 10 You Really Typed This: quotes start blurred and unblur on tap with a short ease. The ChatGPT caption appears only after its quote is revealed, fading in once the reveal finishes.
- 12 And the Winner Is...: the scores count up, the winner's side gets the stamp, and the losing side dims to 75% opacity (still meets contrast). Then the verdict fades in, and Save card and Replay fade in last.

### Band art motion
- Entrance, on every activation: when a slide becomes active its band shapes slide in from off-screen (top shapes from above the screen, bottom shapes from below) and settle with the shared ease and base duration, staggered about 40 ms, alongside the text entrance. A peeking slide's bands wait off-screen.
- Exit: when a swipe commits, the outgoing slide's shapes leave the way they came (top up, bottom down) during the settle, while the new slide's shapes come in. Tap and key navigation are plain cuts, so only the entrance shows.
- Swipe parallax: while dragging, the bands of the slide under the finger move at 70% of the text's speed, and ease back with the settle.
- Idle drift: each shape floats a few pixels on its own slow loop (12 to 24 seconds, varied per shape), with a very slight rotation and scale breathing. Halftone screens also shift phase slowly (less than one dot cell), so the texture shimmers. Drift runs only on the active slide and is paused on every other slide.
- Point slides and the winner slide: after the stamp lands, the winner's pigment grows slightly (6%) and the loser's shrinks a touch (5%). Growth is anchored at each shape's inner edge, so shapes grow toward the screen edge and never into the safe zone. Revisits show the grown state at once.
- Only transform and opacity animate. Shape placement, entrance and the winner scale live on the shape's outer layer; drift lives on its inner SVG; the halftone phase on a group inside the shape's clip.
- Reduced motion: bands are static. No entrance, exit, parallax, drift or winner growth.
- No WebGL: SVG plus CSS transforms driven by GSAP stay smooth on a 4x throttled CPU, so the shader route is not needed.

### Record mode
`?record=1` autoplays all 12 slides in about 61 seconds: 5 seconds each, 6 seconds on the winner slide, after a 1.5 second hold. It shows no UI chrome (no step indicator, hints or buttons). The scoreboard stays, because it is part of the story. Built for a 1080x1920 (9:16) screen recording.

### Later passes
Halftone dissolves between slides (as a transition) are deferred; the bands already use static halftone dissolves at their inner edge. Anything added stays inside the top and bottom bands and never moves behind text.

## 7. Data

The data file is `src/data/wrapped.json` (provided). Build a TypeScript type, a validator, and graceful degradation for any null field (editorial fallback copy, no point awarded).

- `meta.data_status` is `illustrative_mock_statistics`. Treat all numbers as illustrative.
- Both platforms share the same shape. Approximate values keep their flag in the data, but numbers display without a "~" prefix.
- A ChatGPT handoff file with editorial copy (`chatgpt-handoff.json`) goes in `src/data/research/`. It is a research file, not a runtime dependency.
  - Its `slides[].public_copy` lines may be used as flavor copy on the ChatGPT side where they fit .
  - Its `coverage`, `evidence`, `timeline`, timestamps and editorial notes must never ship in the public bundle or the share card. Build the public payload from an allowlist.
  - Use paraphrases only. Never show verbatim user quotes unless an approved excerpt file exists.
- Any slide that shows personal-looking content has a blur toggle, defaulting to blurred where noted.

## 8. Archetypes and marks (slide 11)

| id | Title | Tagline | Achievements |
|---|---|---|---|
| `chaotic-visionary` | The Chaotic Visionary | Ten ideas before breakfast. Three of them are brilliant. | Idea Factory, Scope Creep Enabler, One Last Thing |
| `relentless-perfectionist` | The Relentless Perfectionist | It was perfect. And then you changed it. Twice. | Final_v27, Revision Royalty, Pixel Inspector |
| `chaotic-creative-director` | The Chaotic Creative Director | Came with an idea. Left with a visual system and a release checklist. | Scope Creep Enabler, Brainstorming Bestie, One Last Thing |
| `art-director` | The Art Director | Asks for options. Picks by taste. Calls out the cringe. | Pick One Already, Cringe Detector, Vibe Check Veteran |
| `architect` | The Architect | Came for an answer. Left with an entire system. | Scope Creep CEO, Certified Builder, One More Feature |
| `chaos-gremlin` | The Chaos Gremlin | Your conversation history is a genre of its own. | Plot Twist Pro, No Context Needed, Side Quest Royalty |
| `perfectionist` | The Perfectionist | It was perfect. And then you changed it. | Final_v27, Revision Royalty, Pixel Inspector |
| `investigator` | The Investigator | Trust is earned. Sources are mandatory. | Citation Police, Fact Checker, Source or It Didn't Happen |
| `visionary` | The Visionary | Your hypothetical scenarios have hypothetical scenarios. | Idea Factory, What If Champion, Future Architect |
| `philosopher` | The Philosopher | Somehow, everything became a question about existence. | Midnight Scholar, Deep Thinker, Professional Why-Asker |
| `delegator` | The Delegator | Why do it yourself when you can provide detailed instructions? | AI's Manager, Efficiency Expert, Prompt and Relax |
| `speedrunner` | The Speedrunner | Less explanation. More answers. Immediately. | TL;DR Enthusiast, Zero Fluff, Straight to Business |

The two archetypes used now are set in the data file. Scoring comes in stage 3.

No hand-drawn illustrations. Each archetype has a simple graphic **mark** built in code from shapes, printed in its AI's color with a misregistered key outline (black on light backgrounds, cream on black):

- **Chaotic Visionary:** a spark-like starburst (alternating long and short rays, a few loose spark dots).
- **Relentless Perfectionist:** a clean overlapping-circle mark (two exact circles overprinting, with a fine register ring).
- Other archetypes fall back to a plain ring mark. Marks must never resemble a real brand logo.

Marks appear in the bottom band of slide 11 (one per AI, under its side) and next to each archetype title on the share card.

## 9. Share card

Slide 12 builds a 1080x1350 PNG (4:5) with the title, final scoreboard, both archetypes with their marks, and two headline stats. A Save button downloads it. Replay restarts. Both hidden in record mode. Optional: long press on any slide to save that slide as a 1080x1920 PNG.

## 9a. Share preview

- Open Graph and Twitter card tags in `index.html`: title "Playing Both Sides", description "Two AIs. One questionable human.", type website, `summary_large_image`.
- All preview URLs are absolute, built from the Pages origin and base path at build time (`VITE_SITE_ORIGIN` plus Vite `base`).
- `og-image.png` (1200x630) is generated in code in the same riso style: pigment shapes, the title, a "4 vs 2" style scoreboard taken from the data. Regenerate it with `npm run og` (needs the dev server and a local Chrome) whenever the data changes.
- Favicon: `favicon.svg` plus a 32 px PNG and a 180 px Apple touch icon generated from it.

## 10. Privacy

Everything runs locally in the browser. No uploads, no analytics, no logging of data. Research and evidence data never ships. Quote and first-words slides offer blur.

## 11. Out of scope for v1

Accounts, sharing links, server storage, live API data, languages other than English.
