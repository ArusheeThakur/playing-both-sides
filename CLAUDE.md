# Playing Both Sides

Notes for this project are in ./NOTES.md. Ignore any CLAUDE.md or NOTES.md in parent folders.

## Before doing anything
- Read SPEC.md in full, look at every image in references/riso/, read src/data/wrapped.json and NOTES.md.
- STAGE_PROMPTS.md holds the stage plan. Work on one stage at a time and do not start the next stage until asked.

## Rules
- Do not ask questions about design or implementation; make reasonable calls and record them in NOTES.md. Still confirm before anything outward-facing that was not already agreed (new repos, new hosting, sharing).
- Every number and user-specific line of copy comes from src/data/wrapped.json. Never hardcode stats or the score result.
- Numbers are illustrative, but do not show meta.disclosure anywhere (user decision, stage 2 pass 2).
- src/data/research/ (the ChatGPT handoff file) is gitignored. Never commit it, never import it into app code, never bundle it. Use paraphrases only, no verbatim user quotes.
- No backend, analytics or runtime fetches except Google Fonts.
- When a stage is done: run the app, screenshot every slide at 430x932, look at them critically, fix what looks wrong, then summarize what changed.
- Commit small and often, push after every stage (pushing to main redeploys GitHub Pages at https://arusheethakur.github.io/playing-both-sides/).
- End commit messages with the Co-Authored-By line for Claude.
