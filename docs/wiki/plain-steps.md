---
summary: Plain Steps is how code on this site is written so it can be read in English: a plan at the top, then a line of English starting with a fixed verb above every line of code, checked by a program.
added: 2026-12-03
tags: code
---

# Plain Steps: code you can read in English

**In one sentence:** a file written in Plain Steps opens with a plan (what it does, where its facts come from,
its steps in order, every name it uses), and then every single line of code has a line of English directly above
it that starts with one of fifteen fixed verbs, so the English alone tells you everything the code does.

**Picture it:** a recipe where every instruction is written twice: once in plain words ("ADD two eggs") and once
in the kitchen's shorthand. You can follow the plain words without knowing the shorthand, and anyone checking the
dish can hold each shorthand line up against its plain words and see whether they match. If a line of shorthand
has no plain words above it, that is a mistake you can spot without understanding the shorthand at all.

**Why sketches need it:** most code comments say what a whole block is for and leave the lines themselves
unexplained. That is fine for a programmer and useless for anyone else. With Plain Steps, a reader who doesn't
program can read the whole file as a story, point at a step and say "change this", and check that the code does
what the English says. A computer program (the checker) can also read it, which is what lets a small local AI
model work on the code one English line at a time.

**Where you'll see it:** [Cayley Graphs](sketches/cayleyGraphs.md) (`src/sketches/cayleyGraphs.js`) is the first
sketch written this way, and the checker itself, `tools/plainSteps.mjs`, is written in its own format.

## How it works

A Plain Steps file has four parts.

**1. The plan**, a comment block at the very top that starts with `/* PLAN`. It has four headings:

- **WHAT:** what the file does, in a few sentences.
- **SOURCES:** where every fact and number comes from, each with a tag like `[S1]`. A paper, a data file, a
  standard formula, or "computed below and checked in this test".
- **STEPS:** the steps in the order the code does them, numbered. Each step has a short title before a colon.
- **NAMES:** every name the file makes at its top level (each setting and each function), with what it means.

**2. Step headers.** Each step of the plan appears once in the code, in order, as a line like
`// ── STEP 6: Laying it out ──`. Everything under it, down to the next header, belongs to that step. So "change
step 6" points at one exact stretch of the file.

**3. An English line above every line of code**, starting with a verb in capitals. There are fifteen verbs, and
each one may only stand above one kind of code:

| Verb | Means | Stands above |
|---|---|---|
| USE | bring in something from another file | `import` |
| DECLARE | make a new name | `const`, `let`, `var`, `export default` |
| FUNCTION | define a function (a reusable recipe) | `function`, a method, or a name holding `=>` |
| SET | change a name that already exists | `x = …`, `x += …`, `x++` |
| ADD | put something into a list | `.push(`, `.add(`, `.set(` |
| LOOP | repeat | `for`, `while`, `.forEach(` |
| IF | choose | `if`, `else if`, `switch` |
| ELSE | the other choice | `} else {` (written at the end of that line) |
| CALL | run a function for what it does | a line that is a call, like `lines.sort(…)` |
| DRAW | a call that paints on the screen | `g.lineTo(…)`, `g.fill()` |
| RETURN | hand back a value | `return` |
| SKIP | go on to the next round of a loop | `continue` |
| STOP | leave a loop, or stop with an error | `break`, `throw` |
| TRY | try something that may fail | `try`, `catch`, `finally` |
| ITEM | one entry of a list or a labelled box | an entry inside `[ ]` or `{ }` |

**4. One statement per line.** No packing two instructions onto one line with a `;`, and no `if (x) y();` with
the whole choice on one line: the body goes on its own lines, inside `{ }`, so each line gets its own English.

One more rule: a setting made at the top of the file that holds a number (other than 0, 1 or 2) must say in its
English line where that number comes from, either a source tag like `[S3]` or `(chosen: why)`. A number that was
picked by eye is allowed, but it has to admit it.

## Why it works

Each rule makes something checkable that otherwise needs a programmer's judgement.

- **The plan is a promise.** Because the steps are numbered and each one has a header in the code, a missing or
  extra step shows up immediately. Because every top-level name is listed, nothing appears from nowhere.
- **The verb is a claim about the line.** "DECLARE" claims the line makes a new name. The checker looks at the
  line: if it doesn't start with `const`, `let` or `var`, the English and the code disagree, and one of them is
  wrong. A reader who can't read the code can still trust that every line's English at least names the right
  kind of thing.
- **One statement per line** means one English line can't hide two instructions. In the old version of Cayley
  Graphs, one line set the colour, the transparency and the line width at once, under a single comment about
  "edges". Now those are three lines with three English lines.
- **Sources on numbers** stop numbers from looking more certain than they are. "24 seconds (chosen)" and "the
  60 dots come from the group's size [S2]" are different kinds of fact, and the file now says which is which.

## Reading the numbers

The checker reports problems, one per line of code, with the line's number. On Cayley Graphs today it reports
none. Counted from the file by `tests/plainSteps.test.mjs`:

- **605** lines in `cayleyGraphs.js`, of which **231** are English lines starting with a verb.
- The commonest verb is DECLARE (**77** lines: Cayley Graphs makes a lot of named in-between values), then
  ITEM (**35**: the settings boxes and the four groups), SET (**30**), LOOP (**24**) and DRAW (**21**).

When the sketch was rewritten into this format, every drawing call it makes was recorded at eight moments
spread over all four groups, before and after, and the two recordings were identical: the rewrite changed how
the file reads, not what it draws.

## The checker, rule by rule

Run it from a terminal: `node tools/plainSteps.mjs src/sketches/cayleyGraphs.js`. Each message means:

- **no /\* PLAN … \*/ block at the top**: the file isn't written in Plain Steps at all.
- **the plan has no WHAT / SOURCES / STEPS / NAMES**: one of the four headings is missing or empty.
- **expected "// ── STEP n: … ──"**: a step header is out of order, or its title differs from the plan's.
- **no header for STEP n**: a step in the plan never appears in the code.
- **code before the first STEP header**: every line of code must belong to a step.
- **no English line above**: a line of code has no `// VERB …` line directly above it. A blank line between
  them breaks the link.
- **"VERB" doesn't match this code**: the English line's verb is the wrong kind for the code under it.
- **"name" isn't in the plan's NAMES**: a top-level setting or function was made without being listed.
- **say where name's number comes from**: a top-level number has no `[S…]` or `(chosen: …)`.
- **[Sn] isn't in the plan's SOURCES**: an English line cites a source the plan doesn't list.
- **one statement per line** and **put the body of if/for/while on its own lines**: split the line.

Lines that carry on a statement from the line above (the middle of a long sum, or the inside of a long string)
don't need their own English line; the English line above the statement's first line covers them.

## What it looks like in the code

From `src/sketches/cayleyGraphs.js`, collecting every line of the picture so the far ones can be drawn first:

```js
// LOOP over each generator k, with e[i] = where k takes element i
C.edges.forEach((e, k) => {
  // LOOP over each element i, and j = where generator k takes it
  e.forEach((j, i) => {
    // IF this line isn't already in the list from its other end (a move that is its own undo makes one line, not two)
    if (i < j || e[j] !== i) {
      // ADD the line, with its depth (the middle of its two ends)
      lines.push([i, j, k, (Q[i][2] + Q[j][2]) / 2]);
    }
  });
});
```

- Line 1 and line 3 are two loops, one inside the other: every move, and for each move every dot.
- Line 5 is the choice: skip a line already counted from its other end.
- Line 7 is the only line that does anything: it adds one line of the picture to the list.
- Read only the lines starting with a verb, top to bottom, and you have the whole recipe in English.

## Try this

- Open Cayley Graphs, press **Code**, and read only the English lines. Then pick one (say "DECLARE SPIN: turning
  speed = 0.25 radians per second") and change its number in the code: 0.5 turns the shape twice as fast.
- Delete one English line in your own copy and run the checker: it names the line that lost its English.

## Related

- [Decisions and loops](js-decisions-and-loops.md): what IF and LOOP lines do in JavaScript.
- [Values, names and comments](js-values-and-variables.md): what DECLARE and SET do, and what a comment is.
- [Functions and arrows](js-functions.md): what FUNCTION lines make.
- [Clickable code and symbols](clickable-code.md): the Code panel, where the English lines are shown.
- [Cayley Graphs: in plain English](sketches/cayleyGraphs.md): the first sketch written this way.
