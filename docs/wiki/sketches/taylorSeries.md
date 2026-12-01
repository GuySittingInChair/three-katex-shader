---
summary: Sine, cosine and eˣ rebuilt as polynomials one term at a time, a curve (1/(1+x²)) that no polynomial can follow past x = 1, and a chart of how the error shrinks, or first grows, as terms are added.
added: 2026-12-01
tags: math
---

# Taylor Series: Polynomials That Hug a Curve: in plain English

File: `src/sketches/taylorSeries.js` · Mode: 3d (drawn on the [2D stage](../stage-2d.md)) · Category: Calculus

## What you see

A graph at the left of the screen, a line of pink words above it, and an equation in the corner with a live
number highlighted in gold. A smooth blue curve sits on the graph. A pink curve, a *polynomial*, is built up beside it one
piece at a time. Where the pink curve is within a hair of the blue one (0.05, about the thickness of the lines) it is
painted bright green, and the same stretch is marked by a green bar along the bottom edge. A gold dot marks the
**centre**: the one point the polynomial is built around.

Every 20 seconds the sketch moves to another view. The **show** slider in Params pins one.

1. **Match the derivatives.** The curve is `sin x`, the centre is x = 1. First a flat pink line appears at sin 1
   (the height). Then it tilts to the curve's slope there. Then it bends. Then the bend itself changes. Four steps,
   about four seconds each. You can see the green stretch widen at each step.
2. **Sine.** The same curve around x = 0, with eight steps: `x`, then `x − x³/6`, then `… + x⁵/120`, and so on up to
   the 15th power. The pink curve starts as a straight line and grows more and more wiggles, each hugging the wave a little
   further out.
3. **Cosine.** The same with `1 − x²/2 + x⁴/24 − …`, from the flat line `1` up to the 14th power.
4. **e to the x.** The growth curve eˣ, from the flat line `1` to the 9th power. The words show what the polynomial
   gives at x = 1 at every step: 1, 2, 2.5, 2.667, … closing in on e = 2.71828.
5. **The edge.** A smooth hill, `1 / (1 + x²)`. The polynomials hug it well inside two gold dashed lines at x = −1
   and x = 1 and fly off to huge values outside them, however many terms are added. The green stretch creeps towards
   the gold lines and never crosses.
6. **How far, how many.** No curve now, but a chart. Three coloured lines show the actual error of the sine
   polynomial against the number of terms, at three distances from the centre: x = 1 (green), 3 (gold), 6 (red). The
   dotted lines are a guaranteed ceiling. The green and gold lines fall at once. The red one *rises* for the
   first three steps, then falls.

The equation in the corner changes with the view and shows the live numbers.

## The idea behind it

Polynomials are the easy curves: you can find their height with nothing but multiplying and adding. Most other
curves (sine, eˣ) are not. A Taylor series is the trade: swap the hard curve for an easy polynomial that matches it closely
*near one point*. The recipe is to match the curve's height, then its slope, then its bend, then how the bend changes,
and so on, one derivative per term. [Taylor series: a curve as a sum of powers](../taylor-series.md) explains the
recipe from the beginning, and [Derivatives](../derivative.md) explains where the slope and bend come from.

The sketch is built around three questions a careful reader would ask:

- *Do more terms really fit better?* Near the centre, yes: views 1 to 4 show the green stretch widen with every
  term.
- *Does the fit get better everywhere?* No. View 6 shows that at x = 6 the sine's polynomial with 3 terms (highest
  power 5) is off by 35, which is worse than with one term (6.3). Far from the centre you have to add many terms before
  they begin to help.
- *Is there always a finite limit on how far it reaches?* Not always, but sometimes. View 5 shows a polynomial that
  can never get past x = 1, although the curve is smooth there. Sine, cosine and eˣ have no such limit.

## Where the data comes from

There is no data. Every curve is a formula, and every number is worked out from it by the code. The facts used are
standard ones: the derivatives of sine, cosine and eˣ, and the series
1 − u + u² − u³ + … = 1 / (1 + u) for the fourth curve. `tests/taylor.test.mjs` checks them: it measures each
polynomial against its curve at closer and closer distances and checks that the error shrinks at exactly the rate that
correct coefficients give, then checks every number this page quotes.

## How it's built

- Four small curve objects at the top, exported so the tests can use them: `SIN`, `COS`, `EXP` and `RAT`. Each has the curve
  `f` and its Taylor coefficient `c(k, a)`.
- `poly` adds up the polynomial. `err` measures how far it is from the curve. `reachOf` scans outwards from the centre
  for the green stretch. `lagrange` is the ceiling on the error of the sine and cosine.
- `SPECS` holds the settings of the five curve views (which curve, the centre, which degrees, the picture's
  limits). `approx` draws any of them. `errorChart` draws view 6.
- `stepAt` says which degree we are on and how far the newest term has faded in.
- `motion` picks the view and how far through it the sketch is. The **show** slider pins a view.
- The drawing helpers `frame`, `curve` and `dot` draw the axes, a curve and a dot, as on the
  [Derivatives](derivativeSlope.md) sketch. The equation in the corner is a [LaTeX equation](../motion-and-latex.md)
  with the live numbers filled in.

## A tour of the file

**One setting per view.**

```js
sine: { fn: SIN, name: 'sin', a: 0, degrees: [1, 3, 5, 7, 9, 11, 13, 15], xr: [-7, 7], yr: [-3, 3], xticks: [-6, -3, 0, 3, 6], yticks: [-2, 0, 2] },
```

- `fn` is the curve; `a` is the centre; `degrees` is the list of highest powers to step through. For the sine it jumps by 2,
  because the even powers have coefficient 0 and would change nothing.
- `xr` and `yr` are the left–right and bottom–top limits of the picture: x from −7 to 7, height from −3 to 3. The
  limits do not move while the polynomials change, so a failing polynomial just runs off the edge.
- `xticks` and `yticks` are where the little marks and numbers go on the axes.

**The polynomial as drawn.** (Full explanation on the [concept page](../taylor-series.md); here is the line that
makes the new term fade in.)

```js
const P = (x) => (prev === null ? lam * poly(fn, a, n, x) : (1 - lam) * poly(fn, a, prev, x) + lam * poly(fn, a, n, x));
```

- `prev` is the degree before this one (none on the first step). `lam` is how far the new term has arrived, 0 to 1.
  The first step fades up from nothing; every later step blends the previous polynomial into the new one.
- Blending the previous polynomial with the new one is the same as adding `lam` times the new terms. At no moment is a
  curve drawn that is not a Taylor polynomial plus a part of the next term.

**Every degree gets the same time.**

```js
const u = clamp01((s - 0.04) / 0.88) * count, i = Math.min(count - 1, Math.floor(u)), p = u - i;
return { i, lam: ease(clamp01(p / 0.4)) };
```

- `s` is how far through the view's 20 seconds we are. `(s − 0.04) / 0.88` leaves 4 % at the start and 8 % at the
  end for holding still, then stretches the middle to 0 … 1. Multiply by `count` (the number of degrees) and the whole
  part, `i`, is which degree, and the rest, `p`, is how far through it.
- `p / 0.4` makes the new term arrive in the first 40 % of its slot and then hold. `ease` softens the start and end
  of the fade. It never changes which degree is on show, or how long.
- So the sketch spends the same time on every degree. It does not rush the later ones or hold the early ones: the
  rate at which the fit improves is the rate at which the data say it improves.

**Measuring the green stretch.**

```js
const dx = reach / steps; let lo = 0, hi = 0;
while (hi < reach && Math.abs(P(a + hi + dx) - f(a + hi + dx)) <= TOL) hi += dx;
while (lo < reach && Math.abs(P(a - lo - dx) - f(a - lo - dx)) <= TOL) lo += dx;
```

- `dx` is a small step (a six-hundredth of the picture's width). `hi` and `lo` are how far we have gone to the right and
  left of the centre `a`. As long as the pink curve `P` is within `TOL` (0.05) of the true curve `f` one more step out,
  take the step. The first time it is not, stop.
- The stretch is measured on the curve *as drawn*, partway through a fade, so the green bar moves smoothly as a term
  arrives.

**The edge view.**

```js
if (view === 'the edge') {
```

- Only this view draws the two gold dashed lines at x = ±1. It is the only curve for which the sketch knows where the
  limit is, and it draws it before the curves so they go over it. (For `1 / (1 + x²)` the limit is 1 because
  `1 + x²` is zero at x = ±i, one step from the centre in the complex plane. See the concept page.)

**The chart's floor.**

```js
const FLOOR = 1e-13;
```

- The chart is on a log scale, which has no place for zero. The sine polynomials at x = 1 get so accurate that the computer's
  own rounding (about a ten-trillionth) is bigger than the error. Below `FLOOR` the chart draws at the floor instead of pretending the
  error is smaller than a computer can measure.

```js
for (let q = 0; q <= i; q++) { const y = ax.Y(Math.log10(Math.max(FLOOR, err(SIN, 0, CHART_N[q], x)))); ...
```

- For each of the first `i + 1` highest powers (`CHART_N[q]`, which is 1, 3, 5, … 21), work out the true error at distance `x`,
  take its logarithm to base 10 (the "how many zeros" scale: 0.001 is −3), and plot it. The line grows one point per slot of
  time, so you see the red line climb before you see it fall.

## Numbers worth knowing

All checked in `tests/taylor.test.mjs`:

- **−1/6 and 1/120:** the second and third coefficients of sin around 0 (`x − x³/6 + x⁵/120`).
- **Sine, within 0.05 of the curve:** out to ±0.65 with power 1, ±1.42 with power 3, ±2.22 with power 5, ±6.04 with
  power 15.
- **e at x = 1:** the polynomials give 1, 2, 2.5, 2.667, 2.708, 2.717, 2.7181 … and 2.7182815 with power 9 (e is
  2.7182818…).
- **1/(1 + x²):** at x = 0.5 the power-20 polynomial gives 0.8000002 (true 0.8). At x = 1.5 it gives 2,302 (true 0.31).
  The green stretch reaches only ±0.89 at power 20, and never reaches 1.
- **The error of sin x at x = 6:** 6.3, 29.7, 35.1, 20.5 for highest powers 1, 3, 5, 7. Only at power 15 is it within
  0.05 (error 0.043).
- **Small angles:** at 0.2 radians (11.5 degrees) `sin x ≈ x` is off by 0.0013, which is 0.67 %.

## Try this

- Set **show** to **match the derivatives** and watch the green bar widen at each of the four steps (about 0.1 each side, then 0.35,
  then 0.76 to the left and 0.98 to the right, then about 1.1 each side).
- Set **speed** to **0.3** to watch each term fade in slowly.
- Pin **how far, how many** and watch the red line.
- Change `TOL` from `0.05` to `0.5`. "Close enough" is much looser: the sine's degree-1 line is trusted to about ±1.5
  instead of ±0.65.
- On **the edge**, change `xr: [-2, 2]` to `xr: [-4, 4]` (and add 3 and 4 to `xticks`). With a wider picture, the explosion
  outside x = ±1 is easier to see, still cut off at the top and bottom of the picture.

## Words on this page

[Taylor series](../glossary.md#taylor-series) · [Taylor polynomial](../glossary.md#taylor-polynomial) ·
[polynomial](../glossary.md#polynomial) · [power](../glossary.md#power) ·
[coefficient](../glossary.md#coefficient) · [degree](../glossary.md#degree) ·
[factorial](../glossary.md#factorial) · [convergence](../glossary.md#convergence) ·
[radius of convergence](../glossary.md#radius-of-convergence) · [Lagrange bound](../glossary.md#lagrange-bound) ·
[derivative](../glossary.md#derivative) · [complex number](../glossary.md#complex-number) ·
[logarithmic scale](../glossary.md#logarithmic-scale)
