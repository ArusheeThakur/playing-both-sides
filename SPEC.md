# Playing Both Sides: master spec (v2, riso poster edition)

Working title: **Playing Both Sides**. Tagline: "Two AIs. One questionable human."

Read this whole file before writing code. Do not ask questions. Where the spec is silent, make a reasonable call and record it in `NOTES.md`.

Build plan in two main stages, then one later stage:

1. **Stage 1: everything except motion.** All 13 slides as finished, static posters: real content, real layouts, real print look. Navigation, scoreboard, share card and record mode scaffolding work, with plain cuts between slides.
2. **Stage 2: motion and final design.** Pigment fields, reveals, transitions, number rolls, stamps, polish.
3. **Stage 3 (later): plug-in mode** for other people's exports.

---

## 1. What this is

A 60 second, swipeable, vertical reel comparing one person's year with ChatGPT and Claude as a head-to-head scoreboard. Spotify Wrapped pacing, but every slide is its own animated risograph poster, like pages of an independent print publication.

- It ships first as a screen recording posted on X, so it must look excellent recorded at 1080x1920.
- Tone: funny, affectionate roast. Never mean to either AI. A point means "this one got more of you", not "this one is better".
- **Disclosure is required.** The numbers in `wrapped.json` are illustrative and the whole thing is an unofficial creative retrospective. Show the disclosure line from `meta.disclosure` in small mono type on slide 01 and on the share card. Never present the numbers as audited usage.

## 2. Hard constraints

- Static site: Vite + TypeScript. Plain DOM or React, pick one and keep it simple. GSAP for timelines. WebGL (raw or a tiny helper) for pigment fields in stage 2. No backend, no API calls, no analytics, no runtime fetches except Google Fonts.
- Mobile first. The stage is 9:16. On desktop, center it and scale to fit the viewport height, with the page background set to paper color.
- Every number and every user-specific line of copy comes from `src/data/wrapped.json`. Slide components may carry fallback copy, never hardcoded stats.
- Deployable to Vercel as is. Works offline after first load.
- Navigation: tap right two thirds for next, left third for back, press and hold to pause, left and right arrow keys, space to pause. Progress bars across the top, one segment per slide.
- Record mode: `?record=1` hides every UI hint, starts after 1.5 seconds, plays all 13 slides at their durations with no taps, holds the last frame. Clean enough to screen record with nothing to crop.
- `prefers-reduced-motion`: replace movement with short fades.
- Single theme by design. Set background, text and all colors from tokens. No dark mode.
- **Layer-ready structure (matters for stage 2):** in stage 1, build every ink layer, shape, illustration, numeral and text line as its own element with a stable `data-anim` name (for example `data-anim="num-chatgpt"`). Split headlines into line or word spans. Stage 2 must be able to animate everything without rebuilding any layout.
- Keep a `references/` folder in the repo with the user's riso reference images and look at them before designing each slide. Take their qualities (overprint, halftone silhouettes, oversized type, imperfect registration). Do not copy their posters, text or artwork.

## 3. Visual direction: risograph poster, not an app

Use the riso references as the primary direction. Create an animated editorial graphic design experience inspired by authentic risograph printing, experimental typography and contemporary independent print design. Treat every slide as a unique animated poster rather than an application interface.

### Look

- Authentic uncoated paper texture.
- Rich, saturated riso ink colors, two or three inks per composition.
- Visible overprinting with multiply-blended intersections.
- Fine halftone textures and organic grain.
- Slightly imperfect print registration.
- Oversized, expressive typography: a bold grotesk combined with an expressive editorial serif.
- Asymmetric compositions and intentional cropping: type bleeds off edges, shapes are cut by the frame.
- Duotone illustrations, halftone silhouettes of objects, and symbolic imagery where it fits.
- Grainy gradient fields that look like spreading pigment (static in stage 1, moving in stage 2).

### Avoid

Conventional dashboard layouts, generic Figma template looks, glassmorphism cards, excessive rounded containers, glossy 3D objects, repetitive layouts, flat and overly clean vector graphics, and generic gradient blobs. No emoji. No drop shadows. No photographs of real people.

### Ink palette (CSS variables)

| Token | Hex | Notes |
|---|---|---|
| `--paper` | `#EFE9DC` | uncoated stock, with grain |
| `--ink-teal` | `#0C8F8B` | ChatGPT through-line |
| `--ink-orange` | `#FF6A3D` | Claude through-line |
| `--ink-pink` | `#FF48B0` | fluorescent accent, stamps |
| `--ink-blue` | `#2F55D4` | cobalt |
| `--ink-yellow` | `#FFC72C` | warm field color |
| `--ink-purple` | `#8E6BD8` | lavender |
| `--ink-green` | `#2FB35A` | grass |
| `--ink-red` | `#E8412B` | tomato |
| `--ink-black` | `#1B1B1F` | type and rules |

Rules: each slide picks two or three inks. Wherever a slide shows both AIs, ChatGPT is teal and Claude is orange so the through-line stays readable. Overlaps multiply, and teal over orange makes a dark olive that stands for "both". If a combination turns muddy, adjust the ink, not the principle.

### Type

- Bold grotesk for display numerals and shouting words: Anton or Archivo (condensed, black weight).
- Expressive editorial serif for headlines and attitude: Abril Fatface, DM Serif Display or Fraunces at black weight and high optical size. Pick one and keep it.
- IBM Plex Mono, uppercase, wide tracking, for tiny poster metadata: slide number, "2 INKS: TEAL + ORANGE", dates, disclosure, data labels.
- Tabular numerals for all figures. At most two display families per slide.

### Print rendering techniques

Stage 1 (static):
- Paper: a subtle fibrous texture plus an SVG `feTurbulence` grain overlay, multiplied.
- Ink layers: each ink is a separate layer with `mix-blend-mode: multiply`.
- Registration: each ink layer sits 1 to 3 px off the others, with a different small offset per slide.
- Halftone: dot screens built from radial gradients, SVG patterns or canvas, with dot size ramps for any gradient. No smooth gradients.
- Ink density: solid fills are slightly patchy, driven by a noise mask. Edges get light roughness through `feDisplacementMap`.
- Poster metadata strip on every slide in Plex Mono, like the small print on a real poster.

Stage 2 (motion): see section 6.

## 4. Scoreboard

A strip near the top, under the progress bars: ChatGPT (teal) left, Claude (orange) right, each with a score and tally marks. It appears on slide 01 at 0 to 0 and updates on point slides with an ink stamp. Ties award both a point. Final verdict: higher score wins, equal scores read "It's complicated."

Scores are computed from `wrapped.json`. A point round is decided by the field named here. If a field is null on either side, that round awards no point.

| Slide | Metric | Point goes to |
|---|---|---|
| 03 Certified Yapper | `totals.prompts` | higher |
| 04 The Loyalty Crisis | months won across `monthly_prompts` | more months |
| 05 Neither of Us Sleeps | `late_night_percent` | higher |
| 06 The Unpaid Employees | categories won across `usage_categories_percent` (higher share of that platform's mix wins; equal is a tie) | more categories |
| 07 Two Different Personalities | `feedback.politeness_rate_percent` | higher |
| 08 Final_Final_v27 | `feedback.revision_rate_percent` | higher |

With the current data this comes out ChatGPT 4, Claude 2. The user may edit the numbers, so never hardcode the result.

Slides 01, 02, 09, 10, 11 and 12 award nothing.

## 5. The 13 slides (about 60 seconds)

Every slide is its own poster. Give each a different composition, a different ink pair and its own focal device. The notes below are direction, not pixel specs. Use the riso references for the feel.

| # | Title | Dur |
|---|---|---|
| 01 | Playing Both Sides | 3s |
| 02 | First Words | 3s |
| 03 | Certified Yapper | 4s |
| 04 | The Loyalty Crisis | 5s |
| 05 | Neither of Us Sleeps | 4s |
| 06 | The Unpaid Employees | 7s |
| 07 | Two Different Personalities | 5s |
| 08 | Final_Final_v27 | 4s |
| 09 | The Cheating Receipts | 4s |
| 10 | The AI Rebound | 5s |
| 11 | You Really Typed That | 5s |
| 12 | The Annual Performance Review | 6s |
| 13 | And the Winner Is... | 5s |

**01 Playing Both Sides.** Inks: teal, orange, pink accent. A magazine-cover title: "Playing" in teal serif cropped by the left edge, "Both" in orange grotesk overprinting it, "Sides" bleeding off the bottom. A halftone half-sun overlaps both. Tiny mono footer carries the disclosure. Scoreboard appears at 0 to 0.

**02 First Words.** Inks: pink field, blue type, black rules. A cold open: the first message to each AI as a pull quote in huge serif, one cropped top, one cropped bottom, with date stamps in mono. A halftone speech-bubble silhouette sits behind. Uses `first_words`; falls back to `fallback_copy` when text is null. Tap to blur.

**03 Certified Yapper.** Inks: teal and orange. Two enormous condensed numerals, `totals.prompts`, offset and overprinting, one bleeding off the top right and one off the bottom left. Conversations and word counts as tiny mono captions. A halftone speech-mouth silhouette behind. Line: "Somewhere, a GPU remembers your name." Point.

**04 The Loyalty Crisis.** Inks: teal, orange, pink marks. The chart is the poster: a full-bleed overprinting area chart of the twelve months, with month names set vertically in mono along one edge. Every crossover gets a pink ring. A serif headline, cropped, reads "The allegiances shifted." Point.

**05 Neither of Us Sleeps.** Inks: blue night field, pink, small teal and orange tags. A giant clock face cropped by the corner, drawn as a 24 hour halftone sunburst. The late-night percentages are huge serif numerals. Peak hours as small labels. Line: "Circadian rhythm has left the chat." Point.

**06 The Unpaid Employees.** Inks: yellow field, teal, orange. A classifieds-style "job listing" poster: the nine categories as stacked ink bands split between the two inks. Beat two: the bands regroup into the division of labor columns (ideation, execution, refinement). Point.

**07 Two Different Personalities.** Inks: teal and orange, olive at the seam. A split poster printed in opposite inks, with type colliding at the seam. ChatGPT's side leads with its nickname in huge serif; Claude's side with its signature phrase in grotesk. Counts for "lol", "okay" and politeness run as tiny mono lists. Point on politeness rate.

**08 Final_Final_v27.** Inks: purple, orange. A tower of file names: final, final_final, final_final_v2 and on up to v27, each line larger and darker, so overprint accumulates as versions pile up. Revision rates sit in a corner. Line: "You and the word final have a complicated relationship." Point.

**09 The Cheating Receipts.** Inks: black, pink stamp, a little blue. A long thermal receipt strip, slightly rotated and cropped, listing the same-hour switches and fastest switch. A pink "PAID IN FULL" style stamp at an angle. Uses `shared.same_hour_switches` and `shared.fastest_switch_seconds`.

**10 The AI Rebound.** Inks: teal and orange with their olive overlap. A huge two-circle Venn cropped by the frame. The overlap carries the shared topics and the counts for same problem, second opinions and shared projects. Line: "The first opinion wasn't enough."

**11 You Really Typed That.** Inks: pink, blue, black. Two paste-up quote cards stuck on a poster wall, each with a halftone silhouette of its subject (a little robot, a vending machine). Tap a card to blur. Defaults to blurred.

**12 The Annual Performance Review.** Inks: teal and orange, with one extra accent each. Two magazine-cover portraits side by side: each AI's archetype for the user, its role title, and its achievements as printed stickers. Duotone illustration slots (section 8).

**13 And the Winner Is...** Inks: yellow, pink, black with the side colors. The scoreboard becomes the poster: final tally, verdict, then the share card. Replay and Save buttons, hidden in record mode.

## 6. Motion (stage 2)

Treat every slide as an animated poster.

- Slowly drifting ink fields: a WebGL fragment shader that domain-warps noise and passes it through a halftone screen, drawn per ink and multiplied. Render at reduced resolution, cap the frame cost, and fall back to canvas or CSS on weak devices.
- Organic gradient deformation: fields slowly stretch and bleed into each other like spreading pigment.
- Overlapping shapes that create new colors as they cross.
- Independently animated typographic elements: lines, words and numerals each move on their own timing.
- Halftone imagery reveals: silhouettes appear as dots growing from nothing.
- Seamless transitions between posters: ink fields and shapes from one slide carry into the next, using a halftone dissolve and a color bleed, never a plain crossfade.
- Animated numbers and data visualizations: odometer-style number roll (600 to 900 ms, ease-out-expo), charts that draw themselves.
- Ink-stamp scoreboard updates: scale 1.4 to 1, rotate about -4 degrees, a small bounce, a pink ink ring that spreads out.
- Overprint slap: two ink layers land 80 ms apart, misregistered by about 6 px, then settle.
- Every slide has three beats: entrance, one mid-slide event, and a clear resting frame that works as a screenshot.

## 7. Data

The data file is `src/data/wrapped.json` (provided). Build a TypeScript type, a validator, and graceful degradation for any null field (editorial fallback copy, no point awarded).

- `meta.data_status` is `illustrative_mock_statistics`. Treat all numbers as illustrative and show the disclosure.
- Both platforms share the same shape. Show a small "~" before approximate values.
- A ChatGPT handoff file with editorial copy (`chatgpt-handoff.json`) goes in `src/data/research/`. It is a research file, not a runtime dependency.
  - Its `slides[].public_copy` lines may be used as flavor copy on the ChatGPT side where they fit (for example the first words headline and the "full art direction brief, then four words" line).
  - Its `coverage`, `evidence`, `timeline`, timestamps and editorial notes must never ship in the public bundle or the share card. Build the public payload from an allowlist.
  - Use paraphrases only. Never show verbatim user quotes unless an approved excerpt file exists.
- Any slide that shows personal-looking content has a blur toggle, defaulting to blurred where noted.

## 8. Archetypes and illustrations (slide 12)

| id | Title | Tagline | Achievements |
|---|---|---|---|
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

The user is an illustrator and her own art is the signature of this project. Drop-in assets: `public/art/archetypes/<id>.svg` and optional `public/art/spots/<slide-id>.svg`. Render every illustration as ink: use it as a `mask-image` over a flat ink block, multiplied onto the paper, so her line art becomes riso print in the right color. Until her art arrives, generate simple geometric placeholder SVGs (shapes only, no clip art) so the layouts are real.

## 9. Share card

Slide 13 builds a 1080x1350 PNG (4:5) with the title, final scoreboard, both archetypes with their illustrations, two headline stats, and the disclosure line. A Save button downloads it. Replay restarts. Both hidden in record mode. Optional: long press on any slide to save that slide as a 1080x1920 PNG.

## 10. Privacy

Everything runs locally in the browser. No uploads, no analytics, no logging of data. Research and evidence data never ships. Quote and first-words slides offer blur.

## 11. Out of scope for v1

Accounts, sharing links, server storage, live API data, languages other than English.
