---
summary: A Taylor series swaps a smooth curve for a polynomial that matches its height, slope, bend and so on at one point. More terms hug the curve over a wider stretch, but only a stretch: some curves have an edge no polynomial gets past.
added: 2026-12-01
tags: math
---

# Taylor series: a curve as a sum of powers

**In one sentence:** a Taylor series writes a smooth curve as a long sum of simple pieces (a constant, then
a multiple of x, then of x × x, then of x × x × x, and so on) chosen so that the sum copies the curve more and
more closely around one chosen point.

**Picture it:** you are copying a hill's outline onto a sheet of paper, standing at one spot. First you draw a
flat line at your own height. That is right where you stand and wrong soon after. Then you tilt the line to
match the slope under your feet. Better, for a short way. Then you bend it to match how the slope is changing.
Better again. Each thing you match (height, then slope, then bend, then how the bend changes) is one more
piece, and each piece lets your drawing follow the real hill a little further from where you stand. Stop at any
point and you have a **Taylor polynomial**. Never stop and you have the **Taylor series**.

**Why sketches need it:** it is how computers get numbers out of curves. A calculator has no table of sines. It
has a short polynomial that is nearly the same as `sin x`, and polynomials need only multiplying and adding. It
is also how physicists make hard problems easy: for a small swing, `sin x` can be replaced by `x` and a
pendulum becomes simple. And it is a lesson about trust: a copy can be excellent in one place and terrible in
another, and you need to know which.

**Where you'll see it:** [Taylor Series: Polynomials That Hug a Curve](sketches/taylorSeries.md) is the sketch
about the idea. It builds directly on [Derivatives](derivative.md), because every piece of a Taylor polynomial
comes from a derivative. The [sine and cosine](sine-and-cosine.md) page covers the two waves it turns into
polynomials.

## The words

A **polynomial** is a sum of whole-number powers of x, each with a number in front. `1 + x + x²/2` is one. A
**power** means multiplying a number by itself: x² is x × x and x³ is x × x × x. The number in front of a power
is its **coefficient**. The biggest power present is the polynomial's **degree**, so `1 + x + x²/2` has degree 2.

Polynomials are the friendliest curves there are. To find the height of one you only multiply and add. That is
why we want to swap hard curves for them.

A **factorial**, written with an exclamation mark, is the product of every whole number up to that one: 4! is
1 × 2 × 3 × 4 = 24. They grow very fast: 5! = 120, 6! = 720, 7! = 5,040. The sketch has the line:

```js
export const fact = (k) => { let p = 1; for (let i = 2; i <= k; i++) p *= i; return p; };
```

- `p` starts at 1 and is multiplied by 2, then 3, and so on up to `k`. For `k = 5`: 1 × 2 × 3 × 4 × 5 = 120.
  (`fact(0)` and `fact(1)` both give 1, which is the rule for 0! and 1!.)

## The recipe: match one derivative at a time

Pick the point you will stand at, called the **centre**, and write it `a`. A **derivative** is how fast
something changes (see [Derivatives](derivative.md)). The first derivative of a curve is its slope. The second
derivative is how fast the *slope* is changing: the bend. The third is how fast the bend is changing. And so on.

The recipe says: the piece of the polynomial for the k-th power has the coefficient

> the k-th derivative of the curve at the centre, divided by k!

That is the whole formula. In words: for each power, measure how the curve behaves at the centre in that way,
and divide by the factorial (the factorial is there because the k-th derivative of x to the power k is k!, so
dividing cancels it and leaves the polynomial's k-th derivative equal to the curve's). The pieces are
`coefficient × (x − a)` to that power, and `(x − a)` just means "how far you are from the centre". The
sketch keeps each curve together with the function `c(k, a)` that gives this coefficient. For the sine wave:

```js
export const SIN = { f: Math.sin, c: (k, a = 0) => [Math.sin(a), Math.cos(a), -Math.sin(a), -Math.cos(a)][k % 4] / fact(k) };
```

- `f` is the curve itself: `Math.sin`.
- `c(k, a)` is the coefficient for the k-th power around the centre `a` (it is 0 if you give none).
- The sine's derivatives go round a loop of four: sin, cos, −sin, −cos, then sin again (the slope of the wave is
  the cosine, the slope of the cosine is minus the sine, and so on; see
  [Derivatives](derivative.md#the-slope-as-a-graph-of-its-own)). The list `[sin a, cos a, -sin a, -cos a]` holds
  one trip round the loop, and `k % 4` picks the entry (`%` gives the remainder after dividing by 4, so
  k = 0, 1, 2, 3, 4, 5, … picks entries 0, 1, 2, 3, 0, 1, …).
- `/ fact(k)` is the division by k!.

**Worked example: sine around 0.** At 0, sin 0 = 0 and cos 0 = 1, so the loop reads 0, 1, 0, −1, 0, 1, 0, −1 …
Divide each by k!:

| power k | derivative at 0 | ÷ k! | coefficient |
|---|---|---|---|
| 0 | 0 | ÷ 1 | 0 |
| 1 | 1 | ÷ 1 | 1 |
| 2 | 0 | ÷ 2 | 0 |
| 3 | −1 | ÷ 6 | −1/6 |
| 4 | 0 | ÷ 24 | 0 |
| 5 | 1 | ÷ 120 | 1/120 |

So `sin x = x − x³/6 + x⁵/120 − x⁷/5040 + …`. Only odd powers appear, because the sine wave is a mirror image
of itself through the centre (sin(−x) = −sin x), and odd powers have exactly that property. The cosine is its
own mirror (cos(−x) = cos x), so only even powers appear: `1 − x²/2 + x⁴/24 − …`. The test file checks these
coefficients, not by trusting the formula but by measuring the polynomial against the curve (see "What the tests
check" below).

**Worked example: sine around 1, one piece at a time.** The sketch's first view stands at x = 1 and adds
height, slope, bend and bend-of-the-bend one at a time:

| power k | what it matches | value | coefficient (÷ k!) |
|---|---|---|---|
| 0 | height: sin 1 | 0.841 | 0.841 |
| 1 | slope: cos 1 | 0.540 | 0.540 |
| 2 | bend: −sin 1 | −0.841 | −0.421 (÷ 2) |
| 3 | bend of the bend: −cos 1 | −0.540 | −0.090 (÷ 6) |

So the degree-3 polynomial there is `0.841 + 0.540(x − 1) − 0.421(x − 1)² − 0.090(x − 1)³`, which are the words
the sketch writes along the top.

## The other curves

```js
export const EXP = { f: Math.exp, c: (k, a = 0) => Math.exp(a) / fact(k) };
```

- `Math.exp` is eˣ (e is about 2.71828). It is the one curve that is its own derivative: its slope at every point
  equals its height. So every derivative at the centre `a` is just eᵃ, and the coefficient is that divided by
  k!. Around 0, eᵃ = 1, giving `1 + x + x²/2 + x³/6 + x⁴/24 + …`.

```js
export const RAT = { f: (x) => 1 / (1 + x * x), c: (k) => (k % 2 ? 0 : k % 4 ? -1 : 1) };
```

- The fourth curve, `1 / (1 + x²)`, is a smooth hill. Around 0 its series is `1 − x² + x⁴ − x⁶ + …`: the
  powers alternate in sign. In the code, `k % 2` is 1 (true) for odd k, which gives 0 (no odd powers);
  for even k, `k % 4` is 2 (true) for k = 2, 6, 10, … giving −1, and 0 (false) for k = 0, 4, 8, … giving +1.
  This one is not worked out from derivatives (they get messy) but from a famous shortcut: the sum
  1 − u + u² − u³ + … equals 1 / (1 + u), and putting u = x² gives it. The test file checks it anyway.

## Adding one term at a time

The sketch draws the Taylor polynomial of a given degree n with this one-line sum:

```js
export const poly = (fn, a, n, x) => { let s = 0, p = 1; for (let k = 0; k <= n; k++) { s += fn.c(k, a) * p; p *= x - a; } return s; };
```

- `s` is the running total, starting at 0. `p` is `(x − a)` to the power k, starting at 1 (k = 0).
- For each k from 0 up to the degree `n`: add `c(k, a) × p` to the total, then multiply `p` by `(x − a)` to get
  the next power.
- At the end, `s` is the polynomial's height at `x`.

The animation shows a degree, then the next. One thing a viewer might fear: if the picture slid smoothly from
one polynomial to the next, you would see shapes that are not Taylor polynomials at all. So the sketch does
this honestly. At each step the new term is faded in, from nothing to its full size, while the earlier terms
stay put. In the middle of the fade the pink curve is exactly "the previous polynomial plus a fraction of the new
term":

```js
const P = (x) => (prev === null ? lam * poly(fn, a, n, x) : (1 - lam) * poly(fn, a, prev, x) + lam * poly(fn, a, n, x));
```

- `lam` goes from 0 to 1 while the new term arrives. `(1 − lam)` times the previous polynomial plus `lam` times
  the new one is the same as the previous polynomial plus `lam` times what the new degree adds. At `lam = 0` it
  is the old curve; at `lam = 1` it is the new one.

And the timing is the same for every degree:

```js
const u = clamp01((s - 0.04) / 0.88) * count, i = Math.min(count - 1, Math.floor(u)), p = u - i;
```

- `s` is how far through the 20 seconds of the view the sketch is, from 0 to 1. The first 4 % and the last
  8 % are spent still. The 88 % between is cut into `count` equal slices, so every degree gets the same time.
  `i` is which slice we are in, and `p` how far through that slice.
- The sketch does not speed up when the going gets easy or slow down when it gets hard. That is deliberate:
  a picture that hurried through the later terms would make the fit look as if it improved faster than it does.

## How good, and where

"The polynomial hugs the curve" is not a number. The sketch makes it one. It draws the polynomial in pink and
paints it bright green wherever it is within **0.05** of the true curve, about the thickness of the lines on the
screen (0.05 is one hundred-and-twentieth of the height of the sine view's picture, which runs from −3 to 3). The
green stretch is also marked on the bottom edge:

```js
export const TOL = 0.05;
```

```js
while (hi < reach && Math.abs(P(a + hi + dx) - f(a + hi + dx)) <= TOL) hi += dx;
while (lo < reach && Math.abs(P(a - lo - dx) - f(a - lo - dx)) <= TOL) lo += dx;
```

- Starting at the centre, take one small step outwards (`dx`) at a time, for as long as the polynomial `P` and
  the curve `f` are still within `TOL` of each other. `hi` is how far that gets you to the right; `lo` is the
  same to the left. The first time they come apart, the scan stops. A polynomial may touch the curve again
  far away by luck; the sketch ignores that, because nothing guarantees it.

What this measures, for sine around 0 (the sketch's second view; the numbers are checked in `tests/taylor.test.mjs`):

| highest power | stays within 0.05 for |
|---|---|
| 1 (just `x`) | x from −0.65 to 0.65 |
| 3 | −1.42 to 1.42 |
| 5 | −2.22 to 2.22 |
| 15 | −6.04 to 6.04 |

The "small-angle" rule that physicists use, `sin x ≈ x`, is the degree-1 line in this table. At 0.2 radians
(about 11.5 degrees) the rule is off by 0.0013, which is 0.67 % of the true value: good enough for most
purposes. At 1.5 radians it is off by a lot (1.5 against a true 0.997).

Each extra odd power buys a wider stretch, and the gain is steady: going from power 1 to 3 to 5 to 7 and on up
to 15, the stretch grows by between 0.74 and 0.80 on each side every time. That steady widening is the picture
to hold on to: **more terms widen the trusted stretch, they do not make
the polynomial right everywhere.**

## Never right everywhere: far from the centre

The sketch's last view charts the actual error against the highest power, at three distances from the centre of
the sine wave: x = 1, 3 and 6. The chart has a *log scale*, where each step up means ten times as big, because
the errors range from about 35 to about 0.000000000001.

| highest power | error at x = 1 | at x = 3 | at x = 6 |
|---|---|---|---|
| 1 | 0.16 | 2.9 | 6.3 |
| 3 | 0.0081 | 1.6 | 29.7 |
| 5 | 0.00020 | 0.38 | 35.1 |
| 7 | 0.0000027 | 0.050 | 20.5 |
| 15 | 0.0000000000000028 (computer rounding) | 0.00000035 | 0.043 |
| 21 | below the chart's floor | 0.0000000000036 | 0.000029 |

Look at the x = 6 column. The true value is sin 6 = −0.279. The polynomial with highest power 1 says 6 (error
6.3). With power 3 it says −30 (error 29.7). With power 5 it says about 35 (error 35.1, the worst).
Only after that does it begin to improve, and it needs power 15 to be within 0.05. Adding terms made the answer
*worse* for the first three steps. If you watched only x = 1, you would conclude that every term helps. You
would be right at x = 1 and badly wrong at x = 6. This is what the committee's brief called "the domain of
validity", and the sketch shows it rather than saying it.

There is a rule that bounds the error, called the **Lagrange bound** (after the mathematician Joseph-Louis
Lagrange). For the sine and cosine, whose derivatives are never bigger than 1:

```js
export const lagrange = (n, d) => Math.abs(d) ** (n + 1) / fact(n + 1);
```

- This is the distance `d` from the centre, to the power n + 1, divided by (n + 1)!. In words: the error can
  never be bigger than "the next term, taken at full size". The top of the dotted lines on the chart is
  this bound; the solid lines, the real errors, always stay under it (the tests check every point on the chart).
- Why it explains x = 6: the bound is `6^(n+1) / (n+1)!`. For n = 5 it is 6⁶ / 720 = 64.8: the polynomial is
  allowed to be wrong by that much. The factorial only wins over the power once n + 1 is bigger than 6. After
  that it wins quickly, and the bound falls like a stone. The bound is a ceiling, not a prediction: the real error at power 5 (35.1) is
  under it (64.8).

## The edge: some curves have a limit

`1 / (1 + x²)` is the fourth view. It is a gentle hill, smooth everywhere. Yet its polynomials give out at a
sharp edge:

| highest power | at x = 0.5 (true value 0.8) | at x = 1.5 (true value 0.3077) |
|---|---|---|
| 2 | 0.75 | −1.25 |
| 4 | 0.8125 | 3.8125 |
| 10 | 0.7998 | −39.6 |
| 20 | 0.80000019 | 2,302 |

At x = 0.5 each extra term brings the answer closer to 0.8. At x = 1.5 each extra term sends it further away.
The trusted stretch creeps towards x = ±1 (0.50 with power 2, 0.89 with power 20, and still below 1 with power
100) and never reaches it. The picture marks x = ±1 with gold dashed lines.

Why 1? Nothing on the real number line is wrong with the curve at 1, as the picture shows. The reason is hidden.
`1 + x²` equals 0 when x is `i` or `−i`, where `i` is the **imaginary number**, the number whose square is −1
(see [complex number](glossary.md#complex-number)). Those two spots are at distance 1 from the centre, once you let x be a complex
number, and a Taylor series cannot reach past the nearest trouble spot. The size of the safe stretch is called the
**radius of convergence**. For sine, cosine and eˣ there is no trouble spot anywhere, so the radius is infinite, and
every term helps eventually at every x. For `1 / (1 + x²)` the radius is exactly 1.

"Converge" means "close in on a number". A series **converges** at a point if its partial sums (the answers you
get from stopping after 1 term, 2 terms, 3 …) close in on one number there. It **diverges** if they do not. The
series for `1 / (1 + x²)` converges for every x with |x| below 1 and diverges for every x with |x| above 1.

## What it looks like in the code

The picture is drawn by a short function that, for each view, does the same few things. In order: work out
the polynomial `P` for the current degree; scan for the trusted stretch; draw `P` in faint pink everywhere,
draw the true curve in cyan, and draw `P` again in bright green over just the trusted stretch:

```js
curve(g, ax, P, xr[0], xr[1], 'rgba(255,122,184,0.85)', 2.5);
curve(g, ax, P, a - lo, a + hi, MINT, 4.5);
```

- The first call draws the polynomial from the left edge of the picture (`xr[0]`) to the right edge (`xr[1]`)
  in pink, 2.5 pixels thick. The second draws the *same* polynomial in mint green, thicker (4.5 pixels), but only
  from `a - lo` to `a + hi`, the trusted stretch.
- A polynomial that has run off to a huge value (like power 3 at x = 3.5) simply leaves the picture: the drawing
  is clipped to the graph box. That is honest too: the picture does not rescale to hide a failure.

## What the tests check

`tests/taylor.test.mjs` checks every number on this page. The most important test is for the coefficients. It
does not trust the formula: if the coefficients up to degree n are right, the error at a distance h from the
centre is roughly proportional to h to the power m, where m is the next power that has a non-zero coefficient.
Halve h and the error drops by 2 to the power m. A wrong coefficient at or below degree n would make the error
shrink more slowly, so the test would see the wrong ratio. It runs this for the sine, cosine, eˣ and
`1 / (1 + x²)`, at several centres and every degree from 0 to 6. It also checks that the error never beats the
Lagrange ceiling, that the error at x = 6 peaks at power 5, that the trusted stretch widens with every added term,
that for `1 / (1 + x²)` the stretch never reaches 1, and that every degree is shown for the same time.

## Try this

- Open the sketch and set **show** to **e to the x**. Watch the line under the title: at x = 1 the polynomials give
  1, 2, 2.5, 2.667, 2.708, 2.717, 2.718…, closing in on e = 2.71828. After degree 9 it reads 2.7182815, off by about
  three in ten million. Each term helps.
- Set **show** to **the edge** and watch the green stretch creep towards the gold lines. It stops short at 0.89 even at
  power 20.
- Set **show** to **how far, how many** and watch the red line (x = 6) climb for three steps before it falls.
- In `taylorSeries.js` change `TOL` from `0.05` to `0.5`. "Close enough" is now ten times looser, and the green stretch
  for the sine at degree 1 widens from about ±0.65 to about ±1.5. (You can check: x − sin x = 0.5 at x = 1.497.)
- In `SPECS`, change the sine's `a: 0` to `a: 1`. The sketch then builds the polynomials around x = 1 instead; the green
  stretch is centred there.

## Related

- [Taylor Series: Polynomials That Hug a Curve](sketches/taylorSeries.md): the walkthrough for the sketch.
- [Derivatives: how fast something changes right now](derivative.md): where every coefficient comes from.
- [Sine and cosine: the wave-makers](sine-and-cosine.md): the two waves the series rebuild.
- [Binomial coefficients and Pascal's triangle](binomial-coefficients.md): the other place factorials turn up.
- [The 2D stage](stage-2d.md): the drawing board the sketch uses.
- [Glossary](glossary.md): Taylor series, Taylor polynomial, polynomial, power, coefficient, degree, convergence,
  radius of convergence, Lagrange bound.
