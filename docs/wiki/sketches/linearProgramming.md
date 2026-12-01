---
summary: A bakery with limited oven, flour, market and cake tins. Each limit cuts away half the map, leaving a six-cornered region; a sliding profit line shows the best choice is a corner; the simplex method walks corner to corner on a table of exact fractions; limits with no answer; and what an extra oven hour is worth.
added: 2026-12-01
tags: math
---

# Linear Programming: The Best Corner: in plain English

File: `src/sketches/linearProgramming.js` · Mode: 3d (drawn on the [2D stage](../stage-2d.md)) · Category: Optimization

## What you see

A map on the left, words above it, and in the corner a few equations with the live numbers in gold. Every 22
seconds the sketch moves to a new view of one story: a bakery that bakes `x` trays of bread and `y` trays of
cakes. The **show** slider in Params pins one view.

1. **The region.** Four limits arrive one at a time, each as a coloured line with its name: the oven
   (`6x + 4y ≤ 24`), the flour (`x + 2y ≤ 6`), the market (`−x + y ≤ 1`) and the cake tin (`y ≤ 2`). Each one shaves a
   side off the blue shape, which starts as the whole top-right quarter of the map. At the end the six corners light up
   in gold with their coordinates: `(0, 0)`, `(4, 0)`, `(3, 1.5)`, `(2, 2)`, `(1, 2)`, `(0, 1)`.
2. **Slide the profit line.** A dashed gold line stands for every plan that earns the same profit,
   `5x + 4y = P`. It starts at 0 and slides up and to the right. The part of it inside the blue region is drawn
   bright. At `P = 21` the bright part has shrunk to one point, the corner `(3, 1.5)`. Then it goes on to about 22.4
   and turns red: no plan earns that much.
3. **The simplex walk.** A gold dot starts at `(0, 0)`, walks along the bottom edge to `(4, 0)` (profit 20), then up
   the oven edge to `(3, 1.5)` (profit 21), and stops. The words say why each step was chosen.
4. **The table.** The same two steps done on a table of exact fractions. The gold cell is the pivot. After the
   second pivot, the bottom row has no negative numbers and the words turn green.
5. **No best answer.** First, two limits that contradict each other (`x + y ≤ 2` with `x + y ≥ 4`: their kept
   sides never overlap). Then a diagonal strip (`x − y ≤ 2` and `y − x ≤ 2`) that never ends, with a profit line
   climbing it for ever.
6. **What an hour is worth.** The oven limit slides from 24 hours to 30. The region reshapes, the best corner moves,
   and the words show the extra profit divided by the extra hours: 0.75 every time.

## The idea behind it

A linear program has three parts. The **limits** (inequalities) cut out a flat region of possible plans. The
**objective** (the profit, a straight-line rule) says how good each plan is. The **best plan** is at a corner of
the region. That is why a method that only walks from corner to corner, and only uphill, can find it.

The concept page [Linear programming: the best choice under straight-line limits](../linear-programming.md) explains each
step with pictures in words. This page is the tour of the code.

## Where the data comes from

There is no data. The bakery is an invented example, with numbers picked so that the corners are easy to
check by hand: `6x + 4y ≤ 24` and `x + 2y ≤ 6` meet at exactly `(3, 1.5)` (6 × 3 + 4 × 1.5 = 24, 3 + 2 × 1.5 = 6).
`tests/linearProgramming.test.mjs` finds the corners by two methods, throws 200,000 random plans at the answer,
re-solves 300 random small problems by trying every corner and compares with the simplex result, and checks the
price of an oven hour by solving again for every half hour from 20 to 36.

## How it's built

- **Exact fractions** (`fr`, `fnum`, `fstr`), a small copy of the ones in [Solving Linear
  Systems](linearSystems.md), so the table's zeros are real zeros.
- **`LIMITS`** holds the four limits. **`clipPoly`** cuts a shape down to one side of a line and **`feasiblePoly`**
  uses it to build the region.
- **`simplex()`** runs the table method and records each step.
- **`chordInside`** finds the part of a profit line that lies inside the region.
- **`bestWithOven`** finds the best corner for a different number of oven hours.
- `regionView`, `sweepView`, `walkView`, `tableView`, `noBestView` and `priceView` each draw one view on the
  [2D stage](../stage-2d.md). The corner equation is a [LaTeX equation](../motion-and-latex.md) with live numbers.

## A tour of the file

**Timing.** The first view reveals one limit at a time:

```js
const shown = s < 0.08 ? 0 : Math.min(4, Math.floor((s - 0.08) / 0.17) + 1);       // a new limit every 17 % of the view
```

- `s` runs from 0 to 1 through each 22-second view. Before 8 % (1.8 seconds) no limit is shown. After that,
  `Math.floor((s - 0.08) / 0.17) + 1` counts up one every 17 % of the view (every 3.7 seconds): limit 1 at 1.8 s, limit
  2 at 5.5 s, limit 3 at 9.2 s and limit 4 at 13 s. `Math.min(4, …)` stops the count at four.
- Change `0.17` to `0.1` and the limits arrive every 2.2 seconds (the first at 1.8, the fourth at 8.4).

**Cutting the region.** From `regionView`:

```js
  for (const L of NONNEG) P = clipPoly(P, L.a, L.b, L.c);
  for (let i = 0; i < shown; i++) P = clipPoly(P, LIMITS[i].a, LIMITS[i].b, LIMITS[i].c);
```

- `P` starts as a huge square. The first line cuts it down to `x ≥ 0` and `y ≥ 0`, the top-right quarter of the
  map. The second cuts it once more for each limit that has arrived. The blue shape on screen is `P` each frame.

**Sliding the profit line.**

```js
  const P = 21 * ramp(s, 0.1, 0.62) + (s > 0.8 ? 1.4 * ramp(s, 0.8, 0.9) : 0);   // slide up to 21, rest, then push on to 22.4
```

- `ramp(s, a, b)` goes smoothly from 0 to 1 between `a` and `b`. So the profit grows from 0 to 21 between 10 %
  and 62 % of the view (2.2 to 13.6 seconds), rests, and from 80 % grows by another 1.4 to 22.4. Change the `21` to `10`
  and the line stops at profit 10, well short of the corner; the words would still talk about 21.

```js
  const chord = chordInside(REGION, 5, 4, P), over = !chord && P > 21;
```

- `chordInside` returns the two ends of the part of the line `5x + 4y = P` that lies in the region, or nothing if
  the line misses. A line at profit 21 touches only the corner, so both ends are `(3, 1.5)`. `over` is true when
  the line has missed because it went past 21; that turns it red.

**The walk.**

```js
  const leg1 = ramp(s, 0.2, 0.42), leg2 = ramp(s, 0.58, 0.8);
```

- Leg 1 (to `(4, 0)`) happens between 20 % and 42 % of the view (4.4 to 9.2 seconds); leg 2 (to `(3, 1.5)`) between 58 % and
  80 % (12.8 to 17.6 seconds). In between the dot rests and the words ask which way is up.
- The corners themselves are not typed in: they come from `SIMPLEX`, the steps the table method recorded.

**The table method.** The first part of one step, from `simplex()`:

```js
    for (let j = 0; j < W; j++) if (fnum(T[m][j]) < low) { low = fnum(T[m][j]); enter = j; }
```

- `T[m]` is the bottom row. `low` starts at 0, so only negative numbers count. The loop keeps the most negative
  and remembers which column it is in (`enter`). For the bakery: −5 beats −4, so `enter` is the `x` column.

```js
      const r = fnum(fdiv(T[i][W], T[i][enter]));
      if (r < bestRatio) { bestRatio = r; leave = i; }
```

- For each row with a positive number in that column: right side ÷ number. 24 ÷ 6 = 4 for the oven row, 6 ÷ 1 = 6 for
  flour. The smaller wins, so `leave` is the oven row and `x` can grow to 4, where the oven is full.

```js
    if (leave < 0) { status = 'unbounded'; break; }
```

- If no row has a positive number, nothing stops the growth: the answer is "unbounded". The strip in view 5 ends this way.

**The oven price.**

```js
export const OVEN_PRICE = 0.75;
```

- The extra profit for each extra oven hour. It is a fixed number here, and the test file checks it against a fresh
  solve at each half hour from 20 to 36. In the view, the number on screen is calculated afresh each frame:

```js
  const c = 24 + 6 * ramp(s, 0.15, 0.7);
```

- The oven limit slides from 24 to 30 between 15 % and 70 % of the view (3.3 to 15.4 seconds). Change the `6` to
  `20` and it would slide to 44 hours: past 36 the price drops to 0, and the words saying "per hour" would show a
  falling number.

## Numbers worth knowing

All checked in `tests/linearProgramming.test.mjs`:

- **6 corners and an area of 6:** `(0, 0)`, `(4, 0)`, `(3, 1.5)`, `(2, 2)`, `(1, 2)`, `(0, 1)`.
- **Profits at the corners:** 0, 20, 21, 18, 13, 4. The best is 21, at `(3, 1.5)`.
- **2 pivots:** 0 → 20 → 21, along `(0, 0)` → `(4, 0)` → `(3, 1.5)`.
- **−2/3:** the `y` entry of the bottom row after the first pivot; it is why `y` comes in next. The ratios there are 3/2, 3 and 2,
  and 3/2 (flour) is the smallest.
- **3/4 and 1/2:** the prices of an oven hour and a bag of flour. 24 × 3/4 + 6 × 1/2 = 21, the profit.
- **0.75 × hours + 3:** the best profit for any oven limit from 20 to 36 hours.
- **30:** the best profit for 36 hours or more of oven (6 trays of bread, no cakes): flour is the limit.
- **Unbounded in one pivot:** the strip's walk goes from `(0, 0)` to `(2, 0)`, and then has no wall.

## Try this

- Set **show** to **the region** and watch the blue shape lose a side as each limit arrives. Count the corners
  at the end: six.
- Set **speed** to **0.3** to slow the walk, or **3** to see all six views quickly.
- Set **show** to **the table** and compare each step with the map: pivot 1 is the walk to `(4, 0)`.
- `simplex`, `bestWithOven`, `feasiblePoly` and the rest are exported, so a small script can call them. For
  example `bestWithOven(36)` gives 6 trays of bread, no cakes and profit 30; so does `bestWithOven(37)`.
- The words on screen are fixed text for this one bakery. If you edit a number in `LIMITS` the drawing follows, but
  not the sentences. Read the picture, not the words.

## Words on this page

[linear programming](../glossary.md#linear-programming) · [inequality](../glossary.md#inequality) ·
[constraint](../glossary.md#constraint) · [feasible region](../glossary.md#feasible-region) ·
[objective](../glossary.md#objective) · [simplex method](../glossary.md#simplex-method) ·
[slack](../glossary.md#slack) · [pivot](../glossary.md#pivot) · [shadow price](../glossary.md#shadow-price) ·
[infeasible](../glossary.md#infeasible) · [unbounded](../glossary.md#unbounded) ·
[linear system](../glossary.md#linear-system)
