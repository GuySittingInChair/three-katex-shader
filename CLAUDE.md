# Notes for Claude

## The beginner wiki (`docs/wiki/`)

The owner is not a programmer and has no math or physics background. `docs/wiki/` explains the project in
plain English for them; `docs/wiki/README.md` is the index and `docs/wiki/_survey.md` the map of what's in
the project (sketch list, techniques, topics, data sources). `docs/guide.md` and its "annotated" sections
are the expert field guide shown in the Explain panel: keep them, the wiki sits alongside.

**Standing rule: whenever you create or change a sketch:**
1. Write or update its walkthrough, `docs/wiki/sketches/<id>.md` (id = file name without `.js`).
2. If it uses a technique, topic, data source or term that has no wiki page yet, write that page, then add
   it to `glossary.md` and `README.md`. Update `_survey.md` (its sketch table and technique list).
3. In the sketch's code, put a short plain-English comment above each major block, naming the relevant
   wiki page by file name, e.g. `// see docs/wiki/shaders.md`.
4. End your reply with a list of the wiki pages you added or changed.

**Plain Steps (owner's ruling, 2026-12-03).** Every new sketch or tool, and any sketch you change substantially,
is written in Plain Steps (`docs/wiki/plain-steps.md`; model files: `src/sketches/cayleyGraphs.js` and
`tools/plainSteps.mjs`): a `/* PLAN */` block (WHAT, SOURCES with `[S1]` tags, numbered STEPS, NAMES), a
`// ── STEP n: title ──` header per step, and a `// VERB …` English line above every line of code, one statement
per line. Write the plan and the English lines first, then the code under each. Every top-level number says where
it comes from (`[Sn]` or `(chosen: why)`). `node tools/plainSteps.mjs <file>` must pass (tests check every file
that has a PLAN block). When converting an existing sketch, prove the drawing is unchanged (record its drawing
calls at fixed times before and after) and update any wiki quotes of the old lines.

**How to write every page:**
- Reader: a curious adult with no programming, math or physics background. Never make them feel slow.
- Short sentences, everyday words. Explain every technical term in plain words the first time it appears
  on a page, even if another page already does.
- Picture before detail: every concept opens with an everyday analogy.
- Never show an equation without first saying what it means in words.
- Quote real lines from a named sketch file (as many as the explanation needs) and explain them line by
  line. Never invent code examples. Small worked examples with numbers (six points on a line, a 3 × 3
  table) are welcome when every number in them is computed by code and checked by a test.
- Say what changing something would do ("change 0.9 to 0.5 and the map shrinks to half the screen
  width"). Check that claim against the code (arithmetic, units, which way a number works) before
  writing it.
- Numbers people can picture ("about the width of the full Moon", not "0.52°" alone).
- No word limit. Length comes from substance, never padding. Small spaces (hover cards, search, previews,
  RSS) use the page's `summary:` line, not the page itself.
- Don't cap the length or number of anything (pages, quotes, batches, list items) without asking the owner.
- Never write "simply", "just", "obviously" or "trivially".
- Concept pages: `# Name`, **In one sentence**, **Picture it**, **Why sketches need it**, **Where you'll
  see it**, then the levels below, then **What it looks like in the code**, **Try this**, **Related**.
- Walkthroughs: `# <Sketch name>: in plain English`, **What you see**, **The idea behind it**, **Where the
  data comes from**, **How it's built** (linking concept pages), **A tour of the file** (setup → update,
  quoting key lines), **Numbers worth knowing**, **Words on this page** (glossary links).

**Depth: every concept page goes all the way down (owner's ruling, 2026-12-02).** The plain opening is
level 0, not the whole page. Pages that stopped at describing a method or naming constants left the owner
unable to understand what they read. After the opening, continue in levels, each a `##` heading, so a
reader can stop where they like (model page: `clustering.md`):
1. **How it works**: the method step by step, with a small worked example whose every number is shown.
2. **Why it works (the maths)**: the derivation or proof behind each claim, written out step by step, with
   the worked example's numbers plugged in. Never "it can be shown".
3. **Reading the numbers (statistics)**: what the outputs mean, how to tell a good answer from a misleading
   one, and real numbers measured on the sketch's own data (averages, spreads, how often it fails).
4. **The code, every constant**: each constant and helper in the sketch: what it is, why it has that
   value, what changing it does.
Each number in the levels is computed by running code (the sketch's own exported functions where possible)
and checked by `tests/<topic>.test.mjs`, which also looks for the number on the page. Never from memory.
The plain-English rules above apply at every level: depth is never a reason to skip a step or leave a
term unexplained. Deepening the existing short pages (most are 500 to 700 words) is ongoing work.
**Owner's rulings on sketches:**
- Anti-Aircraft Contraception: the sperm must never reach the egg. Its homing sign
  (`-(terminal ? 4 : 3) * Vc` in `simulate()`) is flipped on purpose; never "fix" it. (Intercept's was fixed.)

**Still to write** (see the *(planned)* items in `README.md`): drawing in 2D, animation and timing, math,
simulation, maps and the sky, science explainers, space and science data, equations and LaTeX, asking
Claude for help, and the walkthroughs for the remaining sketches. The current plan and its order live in `ROADMAP.md`.
