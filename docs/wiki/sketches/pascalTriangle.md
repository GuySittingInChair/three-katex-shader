---
summary: A triangle of numbers where each is the sum of the two above it; the same numbers count routes, double every row, hide the Fibonacci numbers and draw Sierpiński's triangle.
added: 2026-12-01
tags: math
---

# Pascal's Triangle: in plain English

File: `src/sketches/pascalTriangle.js` · Mode: 3d (drawn on the [2D stage](../stage-2d.md)) · Category: Number Theory

## What you see

A triangle of numbered circles: a 1 at the top, then 1 1, then 1 2 1, then 1 3 3 1, down to row 12, whose
middle number is 924. Every 18 seconds the sketch moves on to another thing hiding in the same numbers:

1. **Build:** the triangle fills in one number at a time. The newest number glows gold, and two green arrows
   come down to it from the two numbers it was made from.
2. **Routes:** one number glows gold, and green lines are drawn from the top down to it, one route after
   another, each step going down-left or down-right. The count goes up until it equals the gold number.
3. **Row sums:** each row in turn lights up, with its total written at its right end: 1, 2, 4, 8, 16, …
4. **Fibonacci:** a pink line runs up and to the right through the triangle at a shallow slant. The numbers
   on it add up to the number on the left: 1, 1, 2, 3, 5, 8, 13, …
5. **Primes:** one row at a time, rows 2 to 12. In a prime-numbered row every number except the 1s at the
   ends glows gold: each divides exactly by the row number. In the other rows, the numbers that don't divide
   exactly turn red.
6. **Remainders:** the numbers shrink to small triangles and the rows multiply, from 8 to 128. Every odd
   number is lit and every even number dark, and the lit ones draw a triangle with triangular holes, the same
   pattern again at every size: Sierpiński's triangle.

The equation in the corner says what each view is showing, with the live number highlighted.

## The idea behind it

There is one rule: **each number is the sum of the two numbers above it**, and the edges are all 1. The
numbers that come out are the **binomial coefficients**: the number in row n, place k (both counted from 0) is
"n choose k", written as n and k stacked in brackets. It is the number of ways to choose k things from n. Row 4
is 1 4 6 4 1 because there are 6 ways to choose 2 things from 4. The page [Binomial coefficients and Pascal's
triangle](../binomial-coefficients.md) explains why the adding rule and the choosing are the same thing.

Each view is a fact that follows from that:

- **Routes.** To reach a cell in row n you take n steps down, and you must choose which k of them go right.
  So the number of routes is n choose k. Every route into a cell arrives from one of the two cells above it,
  which is why the adding rule works.
- **Row sums.** Every route of n steps is some mix of lefts and rights, and each step has 2 choices, so there
  are 2 × 2 × … = 2ⁿ routes into row n in total.
- **Fibonacci.** The numbers on each shallow diagonal add up to a Fibonacci number, where each Fibonacci
  number is the sum of the two before it. Edouard Lucas pointed this out in 1876.
- **Primes.** Row p, when p is prime, has p! on top of its fraction (see the concept page), and nothing
  underneath can cancel the p, so every inner number divides by p. Row 9 fails: 84 and 126 don't divide by 9.
- **Remainders.** Adding two odd numbers gives an even one, so the pattern of odd and even obeys the adding
  rule too, and that rule copies the top of the triangle twice side by side, every time the rows double.

The triangle is named after Blaise Pascal, who wrote about it in 1654, but it is much older: Jia Xian in China
(about 1050), Omar Khayyam in Persia and Pingala's commentators in India all knew it.

## Where the data comes from

No data. Every number is worked out by the adding rule, and `tests/pascal.test.mjs` checks each one against
n!/(k!(n−k)!) and against exact whole-number arithmetic.

## How it's built

- `binom`, `pascalRows`, `routes` and `shallowDiagonal` are the mathematics: four small functions at the top of
  the file, exported so the tests can check them.
- `motion(t)` picks which of the six views to show and how far through it the sketch is; the **show** slider
  pins one view.
- `numbered()` draws the first five views: 13 rows of circles, and whatever the view lights up.
- `remainders()` draws the sixth: up to 128 rows of tiny triangles, coloured by remainder.
- Everything is drawn with the browser's 2D drawing tools on the [2D stage](../stage-2d.md).

## A tour of the file

**Building the rows.** From `pascalRows()`:

```js
for (let k = 1; k < n; k++) row.push(mod ? (up[k - 1] + up[k]) % mod : up[k - 1] + up[k]);
row.push(1);
```

- Line 1: for each place inside the row, add the two numbers above it in the previous row (`up`). If a
  modulus is given (`mod`), keep only the remainder after dividing by it (`%` is the remainder).
- Line 2: every row ends with a 1 (it also starts with one, set right before this loop).

Keeping only the remainder is what lets the sketch draw 128 rows: the middle number of row 127 has 38
digits, far too many for the computer's ordinary numbers, but its remainder after dividing by 2 is only ever 0
or 1, and adding remainders gives the right remainder.

**n choose k without the triangle.** From `binom()`:

```js
for (let i = 1; i <= k; i++) c = (c * (n - k + i)) / i;
```

- This builds n!/(k!(n−k)!) one step at a time: multiply by the next number on top, divide by the next number
  underneath. After each step the answer is itself a binomial coefficient, so it stays a whole number. For n = 6,
  k = 2: 1 × 5 ÷ 1 = 5, then 5 × 6 ÷ 2 = 15.

**Every route to a cell.** From `routes()`:

```js
if (rights < k) go(path + 'R', rights + 1);
if (path.length - rights < n - k) go(path + 'L', rights);
```

- A route is a string of letters, R for down-right and L for down-left. `go` extends a route one step at a
  time, as long as it hasn't used up its k rights (line 1) or its n − k lefts (line 2). Every route that gets
  to n steps is kept. For row 7, place 3 there are 35 routes.

**The shallow diagonal.** From `shallowDiagonal()`:

```js
for (let k = 0; k <= d - k; k++) cells.push([d - k, k]);
```

- Start at the left end of row d, then go up a row and right a place, until the row runs out: cells (d, 0),
  (d − 1, 1), (d − 2, 2), and so on. For d = 8 the cells hold 1, 7, 15, 10 and 1, which add up to 34.

**Where each cell sits.** From `grid()`:

```js
return { cw, ch, at: (n, k) => [a.x + a.w / 2 + (k - n / 2) * cw, top + n * ch] };
```

- `k - n / 2` centres each row: in row 4, place 2 is exactly in the middle. Each cell sits half a cell
  across from the cells above it, so it lands between the two numbers it is made from.

**Growing the remainder view.** From `remainders()`:

```js
const R = Math.round(8 * 2 ** (4 * ease(Math.min(1, m.s * 1.1))));
```

- `m.s` goes from 0 to 1 through the view. The number of rows goes from 8 × 2⁰ = 8 to 8 × 2⁴ = 128, doubling
  smoothly, so you can watch the pattern copy itself at each doubling.

## Numbers worth knowing

All checked in `tests/pascal.test.mjs`:

- **924:** the biggest number on screen, the middle of row 12.
- **2,598,960:** 52 choose 5, the number of different five-card poker hands.
- **729 of 2,080:** the odd numbers in the first 64 rows, about 35 %. In the first 128 rows: 2,187 of 8,256,
  about 26 %. The share keeps falling as you add rows, but the pattern never changes shape.
- **2 to the power of (the number of 1s in n written in binary):** how many odd numbers row n has. Row 12 is
  1100 in binary, two 1s, so 4 odd numbers: 1, 495, 495, 1.
- **38 digits:** the middle number of row 127.

## Try this

- Open **Params** and set **show** to **primes** to stay on that view; it steps through rows 2 to 12.
- Set **show** to **remainders**, then set **modulus** to **3**. Now the lit cells are the numbers that do
  *not* divide by 3, and the holes are triangles of all sizes again, but the pattern repeats every time the
  rows triple instead of double. In the first 27 rows, 216 of the 378 numbers are lit; in the first 81 rows,
  1,296 of 3,321 (6 times as many each time the rows triple).
- Set **speed** to **0.5** in the routes view to watch each route being drawn.

## Words on this page

[Pascal's triangle](../glossary.md#pascal-s-triangle) · [binomial coefficient](../glossary.md#binomial-coefficient)
· [factorial](../glossary.md#factorial) · [Fibonacci numbers](../glossary.md#fibonacci-numbers) ·
[remainder](../glossary.md#remainder) · [Sierpiński triangle](../glossary.md#sierpinski-triangle) ·
[prime number](../glossary.md#prime-number) · [fractal](../glossary.md#fractal)
