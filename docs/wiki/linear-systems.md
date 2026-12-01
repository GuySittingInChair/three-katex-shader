---
summary: A linear system is several straight-line equations that must all be true at once. Gaussian elimination solves one by rewriting it until the answer shows, and it also tells you when there is no answer or too many.
added: 2026-12-01
tags: math
---

# Linear systems: equations that must all be true at once

**In one sentence:** a linear system is a handful of equations, each one a straight line (or its flat cousin in
more dimensions), that all have to hold together; to solve it you rewrite the equations, in ways that can
never change the answer, until the answer can be read straight off.

**Picture it:** two friends tell you where they will meet. One says "I will be somewhere on the footpath that
runs from the north gate to the south pond." The other says "I will be somewhere on the lane from the east
gate to the west gate." Neither sentence alone tells you where to stand. Together they do: the one spot that is
on the footpath *and* on the lane, where the two cross. A linear system is that: each equation is one path,
and the answer is where the paths cross. Sometimes the paths cross once. Sometimes they run side by side and
never meet. Sometimes they are the same path, described twice. Those three cases are the whole story, and the
sketch shows each one.

**Why sketches need it:** whenever a sketch has to find numbers that satisfy several conditions at once, it is
solving a linear system. [Taylor Series](taylor-series.md) chooses its polynomial's numbers so that its height,
slope and bend match a curve's; the sketch on this page finds the one parabola through three points; and a
program that fits a smooth curve through a list of points, or finds the currents in an electrical circuit,
ends up at a system like these, only with more equations. Elimination, the method below, is the same however
many equations there are. (For a very large system, computers use the same idea with more care about rounding.)

**Where you'll see it:** [Solving Linear Systems: Where the Lines Meet](sketches/linearSystems.md) is the
sketch about this idea. The fitted parabola in its last view is a use of it. The ideas of
[slope](glossary.md#slope) and of a [vector](glossary.md#vector) (an arrow, stored as numbers) from
[Derivatives](derivative.md) and [Boids Flock](sketches/boidsFlock.md) come back here.

## A line for each equation

Take the equation `x + 2y = 5`. It has two **unknowns**, `x` and `y`: numbers we do not know yet. A pair of
numbers is a *solution* of the equation if putting them in makes it true. `x = 5, y = 0` works, because
5 + 2 × 0 = 5. So does `x = 1, y = 2`, because 1 + 2 × 2 = 5, and `x = −1, y = 3`, because −1 + 6 = 5. There
are endlessly many. Draw each solution as a dot, with `x` going sideways and `y` going up, and the dots all
lie along one straight line. That is why such an equation is called a **linear equation**: its picture is a
line. (The rule is that each unknown appears on its own, multiplied by a plain number, and the terms are
added. `x + 2y = 5` is linear. `xy = 5` and `x² + y = 5` are not.)

Now add a second equation: `3x − y = 1`. It has its own line. A pair that makes *both* true has to be a point
on both lines, which is where they cross. Try `x = 1, y = 2` in the second: 3 × 1 − 2 = 1. It works. So
`(1, 2)` is on both lines, and it is the answer. A set of equations that must all hold at once is a **linear
system**, and a **solution** of the system is a point on every line.

You can read the answer off a picture when you can draw it, but then you only get a rough value, and with
three or more unknowns you cannot draw it at all. So we need a method that works with the numbers.

## Row operations

Write the system as a table of numbers. Each row is one equation: the number in front of `x`, the number in
front of `y`, and, after a bar, the number on the right of the equals sign.

```
 1   2 | 5        means   x + 2y = 5
 3  −1 | 1                3x −  y = 1
```

A table of numbers like this is called a **matrix** (the plural is *matrices*). With the right-hand sides
included it is an **augmented matrix**. (The word *matrix* is also used for the block of 16 numbers a 3D
sketch uses to move and turn things, described in [Drawing in 3D](glossary.md#matrix). Same kind of object, a
grid of numbers, used for a different job. Here it is a tidy way to write equations.)

A **row operation** is a change to the table that rewrites the equations without changing the answer. There
are three kinds, and elimination needs only two of them:

1. **Swap two rows.** Writing the equations in a different order changes nothing.
2. **Take a multiple of one row away from another.** If `A = B` and `C = D`, then `A − 3C = B − 3D`: you took
   equal amounts away from both sides. (The third kind, multiplying one row by a non-zero number, is the same
   idea and is not needed here.)

Here is the second kind on our system. Take 3 times row 1 away from row 2:

```
 row 2:             3  −1 |  1
 3 × row 1:         3   6 | 15
 row 2 − 3 × row 1: 0  −7 | −14
```

Check each column: 3 − 3 = 0; −1 − 6 = −7; 1 − 15 = −14. The new row says `0x − 7y = −14`, which is `y = 2`.
Put that back in row 1: `x + 2 × 2 = 5`, so `x = 1`. We have the answer, `(1, 2)`, and it matches what we found
by trying.

**Why this can never change the answer.** Suppose a point is on both of the original lines. It makes row 1
true and row 2 true, so it makes "row 2 − 3 × row 1" true too, since you took equal amounts off both sides. So
the new row's line goes through the same point. Going the other way, you can undo the operation by adding
3 × row 1 back, so the new system has no solutions that the old one lacked. Same solutions, in both directions.

You can watch this in the sketch's first view. The pink line is row 2, and the sketch applies the operation a
little at a time: take away 0.3 × row 1, then 0.6 ×, then 0.9 ×, up to 3 ×. The pink line swings round, but
every position of it goes through `(1, 2)`. The gold dot never moves. At 3 ×, the line has become flat,
`y = 2`. In the code, the operation is one line:

```js
export const rowMinus = (R2, R1, k) => R2.map((v, i) => v - k * R1[i]);
```

- `R1` and `R2` are two rows of numbers, such as `[1, 2, 5]` and `[3, -1, 1]`.
- `R2.map((v, i) => …)` goes through the second row one number at a time. `v` is the number and `i` is
  which place it is in.
- `v - k * R1[i]` takes `k` times the matching number from row 1 away from it.

So `rowMinus([3, -1, 1], [1, 2, 5], 3)` gives `[0, -7, -14]`. Change the `3` to `1.5` and you get
`[1.5, −4, −6.5]`, a line that is part of the way round (and still through `(1, 2)`: 1.5 − 8 = −6.5, and
−4 × 2 = −8, so 1.5 × 1 + (−4) × 2 = −6.5 ✓).

## Gaussian elimination

**Gaussian elimination** is a plan for choosing the row operations: use them to make zeros, working from the
left. In the first column, pick a row whose number is not zero. That row is the **pivot** row, and its number
is the pivot. If the top row has a zero there, swap one in. Then take the right multiple of the pivot row away
from every row below it so that the first column is zero underneath. Move one column right, one row down, and
do it again. The result has a staircase of zeros in its lower left, so the last row talks about only one
unknown, the one before it about two, and so on.

The sketch does this in `forward()`. Two of its lines do the heart of it:

```js
const k = fdiv(M[i][c], M[r][c]);                        // how many copies of the pivot row cancel this entry
M[i] = M[i].map((v, j) => fsub(v, fmul(k, M[r][j])));
```

- `M[r][c]` is the pivot (row `r`, column `c`), and `M[i][c]` is the number under it that we want to turn into zero.
- `k` is their ratio. For our two lines it is 3 ÷ 1 = 3: three copies of the pivot row cancel the 3.
- The second line takes `k` times the pivot row away from row `i`, number by number. (`fsub`, `fmul` and
  `fdiv` subtract, multiply and divide fractions: see "Why fractions" below.)

Because `k` is exactly the ratio of the two numbers, the number under the pivot becomes exactly zero.

## Solving from the bottom up

Once the table is a staircase, the last non-empty row has one unknown only, so you can solve it. Then the row
above it has that unknown and one more, and you already know the first, so you can solve for the second. And so on up.
This is called **back-substitution**: put the unknowns you have found back into the rows above.

The sketch's **three unknowns** view does it on this system:

```
 x +  y +  z = 6
2x −  y +  z = 3
 x + 2y −  z = 2
```

(You can check that `x = 1, y = 2, z = 3` is the answer: 1 + 2 + 3 = 6; 2 − 2 + 3 = 3; 1 + 4 − 3 = 2.) The
elimination takes three row operations:

| Step | Move | Table afterwards (rows) |
|---|---|---|
| start | | `1 1 1 \| 6` · `2 −1 1 \| 3` · `1 2 −1 \| 2` |
| 1 | row 2 − 2 × row 1 | `1 1 1 \| 6` · `0 −3 −1 \| −9` · `1 2 −1 \| 2` |
| 2 | row 3 − row 1 | `1 1 1 \| 6` · `0 −3 −1 \| −9` · `0 1 −2 \| −4` |
| 3 | row 3 + 1/3 × row 2 | `1 1 1 \| 6` · `0 −3 −1 \| −9` · `0 0 −7/3 \| −7` |

Check step 3 by hand: row 3 is `0 1 −2 | −4` and a third of row 2 is `0 −1 −1/3 | −3`; adding gives
`0 0 −7/3 | −7`. (−2 − 1/3 = −7/3 and −4 − 3 = −7.)

Now from the bottom: row 3 says (−7/3) × z = −7, so z = −7 ÷ (−7/3) = 3. Row 2 says −3y − z = −9, so
−3y = −9 + 3 = −6 and y = 2. Row 1 says x + y + z = 6, so x = 6 − 2 − 3 = 1. The sketch reveals these three
lines one by one after the table is done.

## The same system as arrows

There is a second way to read `x + 2y = 5, 3x − y = 1`. Look at the columns instead of the rows. The numbers
in front of `x` are `(1, 3)`, those in front of `y` are `(2, −1)`, and the right-hand sides are `(5, 1)`. The
system asks: *how many copies of the arrow (1, 3), plus how many copies of the arrow (2, −1), add up to the arrow
(5, 1)?* An **arrow** here is two numbers, how far across and how far up (it is a *vector*). To add arrows,
place the second where the first ends.

```js
export const COLS = { a1: [1, 3], a2: [2, -1], b: [5, 1] };
export const combine = (x, y) => [x * COLS.a1[0] + y * COLS.a2[0], x * COLS.a1[1] + y * COLS.a2[1]];
```

- `COLS` holds the three arrows.
- `combine(x, y)` makes `x` copies of the first arrow plus `y` copies of the second, one number at a time.

`combine(1, 2)` is `1 × (1, 3) + 2 × (2, −1)` = `(1 + 4, 3 − 2)` = `(5, 1)`. It reaches the target. And
the pair `1, 2` is exactly the meeting point `(1, 2)` of the lines. Two different pictures, one answer: the
sketch's second view builds the answer in front of you, growing the blue arrow to 1 copy, then the pink arrow
to 2 copies.

## When there is no solution

Change the second equation to `2x + 4y = 7`. Its numbers `2, 4` are exactly double the first's `1, 2`, so
its line has the same slope as `x + 2y = 5`: the two lines are parallel. Parallel lines that are not the same line
never meet. Let elimination show it. Take 2 × row 1 away from row 2:

```
 row 2:             2  4 |  7
 2 × row 1:         2  4 | 10
 row 2 − 2 × row 1: 0  0 | −3
```

The last row says `0x + 0y = −3`, which is `0 = −3`. That is false for every `x` and `y`. A false row means
the system has **no solution**, and a system like that is called **inconsistent** (its equations contradict
each other).

In the sketch's third view the pink line is row 2 with the operation applied a little at a time. It stays
parallel to the blue line the whole way, and slides farther and farther away, until at the end its numbers
are all zero and there is no line to draw. At every stage in between, the numbers in front of `x` and `y`
in the pink row are in the same 1 : 2 proportion as the blue row's, so the two lines are parallel and
never meet. The test file checks this at 20 stages.

## When there are too many

Now change the second equation to `2x + 4y = 10`, which is the first equation doubled. Take 2 × row 1 away:

```
 row 2 − 2 × row 1: 0  0 | 0
```

The last row says `0 = 0`. That is true, but it tells you nothing new. The second equation was a copy of the
first in disguise, so you really have one equation and two unknowns. There is a whole line of solutions:
choose `y` as you like (call it `k`), and `x` has to be `5 − 2k`. For `k = 0` that is `(5, 0)`, for `k = 1` it
is `(3, 1)`, for `k = 2` it is `(1, 2)`. You can check each in both equations: for `(3, 1)`, 3 + 2 = 5 and
6 + 4 = 10. The unknown you can choose freely (here `y`) is a *free variable*. A system with too many solutions
is called **dependent**, because one equation depends on the others.

In the sketch's fourth view a gold dot slides along the line and the words check its coordinates in both
equations, live. They always agree, because every point of the line is a solution.

A line has endless points, but a linear system never has exactly *two* solutions, or exactly seven. If two
different points both solve it, the whole straight line through them does too. So the number of solutions is
always none, one, or infinitely many.

## Rank: counting what is new

All three cases can be told apart by counting how many rows are left with something in them after
elimination. That count is the **rank**: how many of the equations really say something new. The sketch
works out two ranks, the rank of the left-hand numbers and the rank counting the right-hand side too:

```js
const rank = pivots.length;
const rankAug = M.filter((row) => row.some((v) => !fzero(v))).length;
```

- `pivots.length` counts the pivots found: the rows that say something new about the unknowns.
- The second line counts the rows that are not all zeros, *including* the right-hand side. A row like
  `0 0 | −3` is not all zeros, so it counts here but is not a pivot.

| What happens | Name | Rank of the left side vs. with the right side | What the last row looks like | Picture (two unknowns) |
|---|---|---|---|---|
| One solution | consistent, and the equations are independent | equal, and equal to the number of unknowns | every unknown has a pivot | lines cross at one point |
| No solution | **inconsistent** | right-hand side count is bigger | `0 0 \| −3` (a non-zero number) | parallel lines |
| Infinitely many | **consistent** and **dependent** | equal, but fewer than the number of unknowns | `0 0 \| 0` | the same line twice |

**Consistent** means "has at least one solution". So "consistent" and "inconsistent" are the two answers to
"is there a solution?", and "dependent" is a further question about the consistent ones: is the solution
unique, or are there choices? In the code:

```js
if (rankAug > rank) return { kind: 'none', rank, rankAug, steps, M, pivots, free };
```

If the count with the right-hand side is bigger, some row is `0 = something not zero`, and the answer is `'none'`.

## Why fractions, not decimals

Step 3 above made a `−7/3`. As a decimal that is −2.3333…, which never stops. A computer storing that has to
cut it off, and a later step that should give exactly zero can give a tiny leftover such as
0.0000000000000004. Then you cannot tell "really zero" from "nearly zero", and that is the difference between
an inconsistent system and a consistent one.

So the sketch keeps every number as a fraction, a pair of whole numbers:

```js
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
export const fr = (n, d = 1) => { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d) || 1; return { n: n / g, d: d / g }; };
```

- `gcd` finds the biggest whole number that divides both of two numbers (6 and 4 give 2). It works by the old
  trick of replacing `(a, b)` by `(b, the remainder of a ÷ b)` until the remainder is 0.
- `fr(n, d)` makes the fraction `n / d`: it moves any minus sign to the top, divides both numbers by their `gcd`
  to get lowest terms (`fr(2, −4)` becomes `{ n: −1, d: 2 }`), and stores top `n` and bottom `d`.

Every sum is then made with whole numbers, and zero is exactly zero. (The lines and arrows in the picture are
drawn with ordinary decimals, since a pixel does not need to be exact.)

## A real use: the curve through three points

A **parabola** is the cup-shaped curve of `y = ax² + bx + c`, for three numbers `a`, `b` and `c`. Suppose we
want the parabola through the points `(−1, 6)`, `(1, 2)` and `(2, 3)`. We do not know `a`, `b`, `c`: they are our unknowns. A
point is on the curve when its `x` and `y` make the equation true, so each point gives one equation:

| Point | Put `x` and `y` in | Equation in a, b, c |
|---|---|---|
| (−1, 6) | a × (−1)² + b × (−1) + c = 6 | a − b + c = 6 |
| (1, 2) | a × 1² + b × 1 + c = 2 | a + b + c = 2 |
| (2, 3) | a × 2² + b × 2 + c = 3 | 4a + 2b + c = 3 |

The curve is not a straight line, yet this is a linear system: `a`, `b` and `c` each appear on their own,
times a plain number. (The squares are of the *given* `x`, which is a known number like 1 or 4.) In the code,
each row of the table is made from a point in one line:

```js
export const FIT = POINTS.map(([x, y]) => [x * x, x, 1, y]);
```

- `POINTS` is the list of three points.
- For each `[x, y]`, the row is `[x², x, 1 | y]`: the numbers in front of `a`, `b` and `c`, then the right-hand side.

For `(2, 3)` that gives `[4, 2, 1, 3]`, which is the third equation. Elimination gives `a = 1, b = −2, c = 3`, so
the parabola is `y = x² − 2x + 3`. Check: at x = −1, 1 + 2 + 3 = 6 ✓; at x = 1, 1 − 2 + 3 = 2 ✓; at x = 2, 4 − 4 + 3 = 3 ✓.
Its lowest point is at x = 1 (where it reads 2), which is the middle point.

Three points with three different `x` values always give a system with exactly one solution, so one
parabola, and never none or many. (Two points with the *same* `x` and different `y` could not both be on any
curve of the form `y = …`, so that case is ruled out.) The sketch's last view reveals the points one by one,
each with its equation, and then draws the solved curve.

## What the pictures do and do not say

- **The lines picture is exact for two unknowns.** The sketch draws both axes at the same scale, so a slope on
  screen is the true slope and parallel lines look parallel.
- **Row operations change the lines, not the answer.** The pink line turns round the meeting point. It is not
  the case that "the lines move toward the solution": the solution was there all along, and the new
  equation is an easier way to say the same thing.
- **For three unknowns the lines become flat sheets, called planes,** and the answer is where three planes
  meet. That is harder to draw clearly, so the "three unknowns" view works on the table of numbers instead.
  The moves are the same.
- **This is not the "matrix as a transformation" picture.** A matrix can also be read as a machine that
  stretches and turns the whole plane, and solving `Ax = b` then means "which point does the machine send to
  `b`?". That is a true and useful picture, but a different one, and the sketch does not use it. The table
  here is only a tidy way of writing equations.

## What it looks like in the code

All of it is in `src/sketches/linearSystems.js`. The exact-fraction helpers (`fr`, `fadd`, …) sit at the top,
then `forward()` (the row operations, recorded step by step), then `solve()` (works out which case it is and
finds the answer or answers), then six small drawing functions, one per view.

## Try this

- Open **Params** and set **show** to **two lines**. Watch the pink line swing: it always passes through the
  gold dot.
- Set **show** to **parallel lines**, then to **the same line twice**. The only difference between the two
  systems is one number: the 7 became a 10. Solving the 10 version (the test file shows how to call `solve`) reports `'many'`,
  with the table ending `0 0 | 0`.
- Try `[[1, 2, 5], [2, 4, 11]]` in `solve`. Now twice the first equation's right side (2 × 5 = 10) does not match 11,
  and the system is inconsistent: the table ends in `0 0 | 1`, which says 0 = 1.
- Try `THREE` with the last number of the third row changed from `2` to `3`. The elimination ends on
  `0 0 −7/3 | −6`, so z = −6 ÷ (−7/3) = 18/7, and then y = 15/7 and x = 9/7. Check in the third equation:
  9/7 + 30/7 − 18/7 = 21/7 = 3 ✓. The answers are fractions, which is the reason for keeping them exact.
- Try `POINTS` with `[2, 3]` changed to `[2, 5]`. The parabola changes to a = 5/3, b = −2, c = 7/3. Check the new
  point: 5/3 × 4 − 2 × 2 + 7/3 = 20/3 − 4 + 7/3 = 9 − 4 = 5 ✓.

## Related

[Derivatives](derivative.md) (slope) · [Taylor series](taylor-series.md) (numbers chosen to match a curve) ·
[Solving Linear Systems: in plain English](sketches/linearSystems.md) · [Glossary](glossary.md)
