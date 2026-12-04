# Playing Both Sides: master spec (v2, riso poster edition)

Working title: **Playing Both Sides**. Tagline: "Two AIs. One questionable human."

Read this whole file before writing code. Do not ask questions. Where the spec is silent, make a reasonable call and record it in `NOTES.md`.

Build plan in two main stages, then one later stage:

1. **Stage 1: everything except motion.** All 13 slides as finished, static posters: real content, real layouts, real print look. Navigation, scoreboard, share card and record mode scaffolding work, with plain cuts between slides.
2. **Stage 2: motion and final design.** Pigment fields, reveals, transitions, number rolls, stamps, polish.
3. **Stage 3 (later): plug-in mode** for other people's exports.

---

## 1. What this is

An about 76 second, swipeable, vertical reel comparing one person's year with ChatGPT and Claude as a head-to-head scoreboard. Spotify Wrapped pacing, but every slide is its own animated risograph poster, like pages of an independent print publication.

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
  - **Top band (0 to 20% of the height).** Progress bars and the scoreboard at the very top, then artwork below them.
  - **Safe zone (20% to 80%).** All information: headline, hero number or statement, caption, centered. Solid, stable slide background. Nothing overlaps, animates or is textured behind text or numbers. At most a barely visible uniform paper grain (2% or less) across the whole stage.
  - **Bottom band (80% to 100%).** Artwork. Slide 01 also holds the disclosure footer here, on a clean solid strip.
- Expressive riso artwork (halftone shapes, overprints, illustrations, big decorative forms) lives only in the top and bottom bands. Limited decoration may touch the side edges but never enters the safe zone. Only artwork may bleed off the edges.
- Side margins at least 24px (we use 28px). Same margins and the same type system on every slide.
- The scoreboard sits in the top band: "ChatGPT" and "Claude" spelled out, numerals 20px or larger.

### Hierarchy

- No graphs or charts. Large typographic statistics instead ("12,847 vs 7,900"; "Claude won April and October. ChatGPT took the other ten."; two role titles instead of category bars).
- One message or comparison per slide, under 25 words. Captions short and funny.
- No unnecessary labels, borders, containers, vertical metadata or decorative text. At most one 12px footer line, never overlapping anything. The disclosure appears only on slide 01 and the share card.

### Type

- Fraunces (black weight, high optical size) for headlines and statements; Fraunces semibold for captions.
- Anton for hero numerals.
- IBM Plex Mono, uppercase, for 12px labels.
- Floors at 390px width: supporting text at least 16px, labels at least 12px. Every word fully visible, never cropped.
- Tabular numerals for all figures.

### Variety

- Slide backgrounds rotate between lime, pink, black and cream; no two neighboring slides share a background.
- Each slide has its own artwork composition in its top and bottom bands, keeping halftone, overprint and slight misregistration.

### Accessibility

- Real HTML text. The scoreboard announces changes through `aria-live`.
- Visible focus on every control (pause/play, quote blur toggles, Save, Replay).
- A visible pause state: the pause button turns into a play button labelled "Paused".
- `prefers-reduced-motion` respected.

### Avoid

Dashboard layouts, charts, glassmorphism, rounded containers, drop shadows, emoji, photographs of real people, generic gradient blobs, any texture behind text.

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

## 5. The 13 slides (about 76 seconds)

Every slide is at least 5 seconds, longer when it carries more words. Backgrounds rotate so no two neighbors match. Copy below is direction; numbers and user lines always come from `wrapped.json`.

| # | Title | Background | Dur |
|---|---|---|---|
| 01 | Playing Both Sides | black | 6s |
| 02 | First Words | cream | 6s |
| 03 | Certified Yapper | black | 5s |
| 04 | The Loyalty Crisis | lime | 6s |
| 05 | Neither of Us Sleeps | black | 5s |
| 06 | The Unpaid Employees | pink | 6s |
| 07 | Two Different Personalities | cream | 6s |
| 08 | Final_Final_v27 | lime | 6s |
| 09 | The Cheating Receipts | black | 5s |
| 10 | The AI Rebound | pink | 6s |
| 11 | You Really Typed That | cream | 7s |
| 12 | The Annual Performance Review | lime | 7s |
| 13 | And the Winner Is... | black | 6s |

**01 Playing Both Sides.** Title "Playing" (lime) "Both" (pink) "Sides" (cream), centered. Caption: "Two AIs. One questionable human." Disclosure as the footer. Scoreboard at 0 to 0. Art: an overprinted sun (lime disc, pink halftone) above; overlapping half-discs below.

**02 First Words.** The first message to each AI as two short centered quotes, each with "To ChatGPT" / "To Claude" and the date. Falls back to `fallback_copy` when text is null. Tap or press a quote to blur it. Art: speech bubbles.

**03 Certified Yapper.** "12,847 vs 7,900" as stacked hero numerals (ChatGPT lime, Claude pink), each named. Caption: "Somewhere, a GPU remembers your name." Point.

**04 The Loyalty Crisis.** A typographic sentence built from `monthly_prompts`, for example "Claude won April and October. ChatGPT took the other ten." Caption: "Allegiances: flexible." Point.

**05 Neither of Us Sleeps.** "28% vs 9%" of prompts after dark, side by side, named. Caption: "Circadian rhythm has left the chat." Art: moon and stars above, a halftone clock sunburst below. Point.

**06 The Unpaid Employees.** Two role titles from each AI's biggest usage category, for example "ChatGPT: Head of Brainstorming" and "Claude: Head of Product Design". Caption: "Salary: zero. Hours: all of them." Point (categories won).

**07 Two Different Personalities.** ChatGPT's nickname for you ("Girlypop") against how every Claude chat starts ("okayyy so..."). Caption carries the politeness point: "ChatGPT got slightly more pleases." with both rates. Point.

**08 Final_Final_v27.** Revision rates side by side, named. Caption: "You and the word final have a complicated relationship." Point.

**09 The Cheating Receipts.** "186" same-hour switches as the hero, "Fastest switch: 43 seconds" beneath. Art: a torn receipt edge, barcode and stamp.

**10 The AI Rebound.** "94 second opinions" as the hero, the shared topics as one line. Caption: "The first opinion wasn't enough." Art: overprinted Venn circles.

**11 You Really Typed That.** The two unexpected prompts as quotes, blurred by default; tap or press to reveal. Art: a halftone robot and vending machine.

**12 The Annual Performance Review.** "ChatGPT says you're The Chaotic Creative Director." / "Claude says you're The Art Director." Art: the archetype illustrations in the bottom band (section 8).

**13 And the Winner Is...** Final score as hero numerals, the verdict line, then Save card and Replay buttons (hidden in record mode). Caption: "A point means more of you, not better."

## 6. Motion (stage 2)

**Motion plan under design reset v2 (overrides anything below that conflicts):** expressive motion only in the top and bottom artwork bands, plus limited motion at the side edges. Nothing moves behind text or numbers in the safe zone; the safe zone background stays still. Numbers may count up in place. Transitions between slides may wipe or bleed through the bands but must leave each slide's safe zone clean and readable at rest. Pigment fields and halftone reveals apply to band artwork only. Respect `prefers-reduced-motion` with short fades.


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
