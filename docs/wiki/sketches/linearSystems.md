---
summary: Two lines crossing and a row operation that turns one without moving the meeting point, the same answer as arrows, parallel lines (no solution), one line twice (infinitely many), three unknowns solved on a table of numbers, and the parabola through three points.
added: 2026-12-01
tags: math
---

# Solving Linear Systems: Where the Lines Meet: in plain English

File: `src/sketches/linearSystems.js` · Mode: 3d (drawn on the [2D stage](../stage-2d.md)) · Category: Linear Algebra

## What you see

A picture on the left, words above it, and in the corner a table of numbers or a few equations with the live
numbers highlighted in gold. Every 20 seconds the sketch moves to another view of the same subject, a **linear
system**: several equations that must all be true at once. The **show** slider in Params pins a view.

1. **Two lines.** The equations `x + 2y = 5` (blue line) and `3x − y = 1` (pink line) cross at one point, a gold
   dot labelled `(1, 2)`. Then the sketch takes away 3 times the first equation from the second, a little at a
   time. The pink line swings round, always through the gold dot, until it is flat: `0x − 7y = −14`, which is
   `y = 2`. The words read out the pink equation as it changes.
2. **The same, as arrows.** The same numbers read by columns: how many copies of the arrow `(1, 3)` (blue) and
   of the arrow `(2, −1)` (pink) add up to the gold target arrow `(5, 1)`? The blue arrow grows to 1 copy, then the
   pink one, tip to tail, to 2 copies, and it lands on the target.
3. **Parallel lines.** `x + 2y = 5` and `2x + 4y = 7`: same slope, side by side. Take away 2 times row 1 and the
   pink line slides away until its row reads `0 0 | −3`, and there is no line left. The words turn red: no
   solution.
4. **The same line twice.** `x + 2y = 5` and `2x + 4y = 10`. The pink line lies right under the blue one and
   fades out as its row becomes `0 0 | 0`. A gold dot slides along the line, and the words check its coordinates in both
   equations: every point of the line is a solution.
5. **Three unknowns.** A table with three rows. Each row operation is applied in turn, with the changed row in
   pink and the row used in gold, until the bottom-left is a staircase of zeros. Then three green lines solve
   from the bottom up: `z = 3`, `y = 2`, `x = 1`.
6. **Fit a curve.** Three gold points appear, each with its equation in the words above. Then a cyan parabola is
   drawn through all of them, and the three unknowns are read out: `y = x² − 2x + 3`.

## The idea behind it

Each equation with two unknowns draws a straight line. A solution of the whole system is a point that is on
every line. The method for finding it, **Gaussian elimination**, rewrites the equations by two moves (swap two
equations, or take a multiple of one away from another) which can never change the set of solutions. Use the
moves to make zeros until the answer can be read off.

The sketch's most important picture is view 1: the row operation *changes the pink line but not the point where the lines meet*.
That is the reason elimination is allowed. The next three views show the three things that can happen to a
system: one solution, none, or infinitely many. The concept page [Linear systems: equations that must all be true at
once](../linear-systems.md) goes through each.

## Where the data comes from

There is no data. Every system is a small invented example, chosen so the answers are whole numbers and every number can be checked by hand:

- `x + 2y = 5` and `3x − y = 1` meet at (1, 2).
- `x + y + z = 6`, `2x − y + z = 3`, `x + 2y − z = 2` have the answer (1, 2, 3).
- The three points (−1, 6), (1, 2) and (2, 3) were picked so that the parabola through them has whole-number
  coefficients: a = 1, b = −2, c = 3.

`tests/linearSystems.test.mjs` puts every answer back in its equations, solves 600 random systems exactly (200
each of two, three and four unknowns) and puts each answer back in, and measures every number this page quotes.

## How it's built

- **Exact fractions** (`fr`, `fadd`, `fsub`, `fmul`, `fdiv`), so every zero that elimination makes is exactly zero.
- **`forward()`** does the row operations and records each one as a step.
- **`solve()`** looks at the result and decides which of the three cases it is, then back-substitutes for the
  answer.
- The example systems (`TWO`, `PARALLEL`, `SAME`, `THREE`, `FIT`) are solved once when the file loads and kept in `SOLVED`.
- `twoLines`, `asArrows`, `parallel`, `sameLine`, `threeUnknowns` and `fitCurve` each draw one view.
- Everything is drawn on the [2D stage](../stage-2d.md). The corner equation is a
  [LaTeX equation](../motion-and-latex.md) with the live numbers filled in.

## A tour of the file

**Exact fractions.** From the top of the file:

```js
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
export const fr = (n, d = 1) => { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d) || 1; return { n: n / g, d: d / g }; };
```

- A fraction is stored as a top number `n` and a bottom number `d`. `fr(−7, 3)` is `{ n: −7, d: 3 }`.
- `gcd` is the "greatest common divisor": the biggest whole number that goes into both. It keeps every fraction in
  lowest terms, so `fr(6, 4)` becomes `{ n: 3, d: 2 }`.

**One row operation.**

```js
export const rowMinus = (R2, R1, k) => R2.map((v, i) => v - k * R1[i]);
```

- Row 2 minus `k` times row 1, one number at a time. Views 1, 3 and 4 call it with `k` growing from 0 to its full
  size (3, 2 and 2). For view 1 at `k = 3`: `[3, −1, 1]` minus 3 × `[1, 2, 5]` is `[0, −7, −14]`.

**Timing the operation.**

```js
export const OP_FROM = 0.25, OP_TO = 0.62;
```

- `s` runs from 0 to 1 through each 20-second view. The row operation happens between 25 % (5 seconds) and 62 %
  (12.4 seconds) of the view. Before it you see the starting lines; after it, the result held still for you to read.
  `ramp(s, OP_FROM, OP_TO)` turns `s` into a number from 0 to 1 with a gentle start and end, and `k = 3 × that`.

**Elimination.** From `forward()`:

```js
if (p === rows) continue;                                  // nothing to use in this column: move on to the next
if (p !== r) { [M[r], M[p]] = [M[p], M[r]]; steps.push({ op: `swap row ${r + 1} and row ${p + 1}`, M: copy(M), pivotRow: r, row: p }); }
```

- `p` is the first row, from row `r` down, that has a non-zero number in column `c`. If there is none, this column has no pivot and we move on.
- If it is not row `r` itself, the two rows are swapped (and the swap is recorded as a step). None of the six views needs a
  swap, but the test file checks that a system such as `y = 2, x + y = 3` (which starts with a zero) still works.

```js
const k = fdiv(M[i][c], M[r][c]);                        // how many copies of the pivot row cancel this entry
M[i] = M[i].map((v, j) => fsub(v, fmul(k, M[r][j])));
```

- `k` is the entry to cancel divided by the pivot. The second line takes `k` copies of the pivot row away from row `i`.
  In the three-unknowns view, the first time round, `M[i][c]` is 2 and `M[r][c]` is 1, so `k` is 2: that is "row 2 − 2 × row 1".

**Deciding the case.** From `solve()`:

```js
const rank = pivots.length;
const rankAug = M.filter((row) => row.some((v) => !fzero(v))).length;
```

- `rank` counts the pivots. `rankAug` counts the rows that are not all zeros, with the right-hand side included.
- For `PARALLEL` the table ends in a row `0 0 | −3`. It has no pivot but is not all zeros, so `rank` is 1 and `rankAug` is 2: no
  solution. For `SAME` the last row is `0 0 | 0`, which is all zeros, so both are 1: solutions exist, and
  because 1 is fewer than the 2 unknowns, there are infinitely many.

**The curve fit.**

```js
export const FIT = POINTS.map(([x, y]) => [x * x, x, 1, y]);
```

- Each point `[x, y]` becomes the row `[x², x, 1 | y]`: the equation `a·x² + b·x + c = y`. For `(2, 3)` that is `[4, 2, 1, 3]`.

**Which points are showing.**

```js
const shown = Math.min(3, Math.floor(s / 0.1));                                    // points appear one by one
const draw = ramp(s, 0.5, 0.88);                                                   // then the curve is drawn left to right
```

- A new point appears every 10 % of the view (every 2 seconds), up to three. From 50 % on, `draw` grows from 0 to 1 and the curve is
  drawn that fraction of the way across.

**The free dot in view 4.**

```js
const sol = SOLVED.same, slide = 1.5 + 2 * Math.sin(s * Math.PI * 4);               // the free choice: y = slide
```

- `slide` is the free choice of `y`, swinging smoothly between −0.5 and 3.5. The sketch finds `x` from `y` using what `solve()`
  worked out (`x = 5 − 2y`), and the words then check both equations at that point.

## Numbers worth knowing

All checked in `tests/linearSystems.test.mjs`:

- **(1, 2):** where `x + 2y = 5` and `3x − y = 1` cross. Row 2 − 3 × row 1 is `0 −7 | −14`.
- **(5, 1) = 1 × (1, 3) + 2 × (2, −1):** the arrow picture of the same answer.
- **`0 0 | −3`:** where `x + 2y = 5` and `2x + 4y = 7` end up. Rank 1 on the left, rank 2 with the right-hand side.
- **`0 0 | 0`:** where `x + 2y = 5` and `2x + 4y = 10` end up. Solutions are `(5 − 2k, k)` for any `k`.
- **−7/3:** the bottom-row number in the three-unknowns view; z = 3, y = 2, x = 1.
- **3 row operations:** the three-unknowns example needs exactly three.
- **y = x² − 2x + 3:** the parabola through (−1, 6), (1, 2), (2, 3); its lowest point is (1, 2).

## Try this

- Set **show** to **two lines**. The words above change as the pink line turns: for example, `row 2 is now 0x − 7y = −14: y = 2, then x = 5 − 2 × 2 = 1` at the end.
- Set **speed** to **0.3** to watch the pink line turn slowly, or **3** to see all six views in a short time.
- Set **show** to **three unknowns** and watch which row is pink (changed a moment ago) and which is gold (the one being used).
- `solve` is exported from the file, so you can call it on a system of your own from a small script (the
  test file shows how): the answer comes back as exact fractions, with the case (`'unique'`, `'none'` or `'many'`) named.
- The words above each view are fixed text for that view's own system, so editing a number in the file changes
  the drawing but not the sentences. If you do, read the picture, not the words.

## Words on this page

[linear equation](../glossary.md#linear-equation) · [linear system](../glossary.md#linear-system) ·
[unknown](../glossary.md#unknown) · [augmented matrix](../glossary.md#augmented-matrix) ·
[row operation](../glossary.md#row-operation) · [pivot](../glossary.md#pivot) ·
[Gaussian elimination](../glossary.md#gaussian-elimination) · [back-substitution](../glossary.md#back-substitution) ·
[rank](../glossary.md#rank) · [consistent](../glossary.md#consistent) · [inconsistent](../glossary.md#inconsistent) ·
[dependent](../glossary.md#dependent) · [parabola](../glossary.md#parabola) · [slope](../glossary.md#slope) ·
[vector](../glossary.md#vector)
