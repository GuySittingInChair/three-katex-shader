---
summary: The Lorenz system is three linked equations from a 1963 toy model of air heated from below. With the classic numbers its point wanders for ever on a double-looped butterfly, never settling and never repeating, and a blob of starting points is stretched one way and squashed another.
added: 2026-12-02
tags: math, physics
---

# The Lorenz system: a butterfly from three equations

**In one sentence:** the Lorenz system is three equations, found by the meteorologist Edward Lorenz in 1963, that
describe a point moving through space; with his numbers the point loops round two centres for ever, never settling and
never repeating its path, and two copies that start a hair apart end up far apart.

**Picture it:** a shallow pan of water heated from below. With very gentle heat nothing moves. With more heat the
water starts to roll, hot water rising on one side and cooler water sinking on the other. With strong heat the roll
turns erratic: it turns one way for a while, then flips the other way, at times that are hard to predict. Lorenz
boiled this down to three numbers that change in time. Very roughly, *x* is how fast the roll turns (and which way), *y* is how much warmer
the rising water is than the sinking water, and *z* is how far the temperature is from a smooth even slope. The three numbers
are one point in a 3D space, and as time goes on the point moves. Draw its path and you get a shape like a pair of wings.

**Why sketches need it:** it is the standard example of chaos that runs continuously, not in yearly steps like the
[logistic map](logistic-map.md). It is also the example in which stretching in one direction and squashing in another can be told apart, which
the Lyapunov exponent measures one direction at a time.

**Where you'll see it:** [Lyapunov Exponents](sketches/lyapunovExponents.md) (the cloud of futures and "how far ahead"
views) and the site's Lorenz Attractor sketch (a 3D view of the butterfly with a **rho** slider; it has no walkthrough yet).

## The three equations, in words

The equations say how fast each of the three numbers is changing, as a rule based on where the point is now. (A
rule for "how fast something changes" is called a *differential equation*; the speed of change is a
[derivative](derivative.md).) In words:

- *x* changes at a speed of σ × (*y* − *x*): *x* is pulled toward *y*, and σ says how strongly.
- *y* changes at a speed of *x* × (ρ − *z*) − *y*.
- *z* changes at a speed of *x* × *y* − β × *z*.

Lorenz's numbers, still the ones everybody uses, are σ = 10, ρ = 28 and β = 8 ⁄ 3 (about 2.67). They are not units of
anything you could measure with a ruler; they are the settings of the model. Time in the model is counted in "time units", not seconds.

## Following the arrows on a computer

A computer cannot follow the rule continuously. It does it in small hops: at the point's current position, work out which way and how
fast it is heading, move along that way for a short time (the sketch mostly uses 0.02 time units), and repeat. To
keep the hops accurate it uses the **Runge–Kutta method** (RK4): it measures the heading four times, at the start, twice
at the middle and once at the end of the hop, and blends the four. In `src/sketches/lyapunovExponents.js`:

```js
const a1 = SIGMA * (y - x), b1 = x * (RHO - z) - y, c1 = x * y - BETA * z;
```

- This is the first of the four measurements. `a1` is how fast *x* is changing (σ × (*y* − *x*)), `b1` is how fast *y* is
  changing, and `c1` is how fast *z* is. It is the three bullets above, typed as code.
- `SIGMA`, `RHO` and `BETA` are the three settings, defined as `10`, `28` and `8 / 3` at the top of the file.

and after all four measurements have been made:

```js
s[0] = x + (dt / 6) * (a1 + 2 * a2 + 2 * a3 + a4);
```

- `s[0]` is *x*, being updated in place. `dt` is the hop length. The four measurements are blended as one part
  first, two parts each of the two middle ones and one part last, divided by 6, which is the usual RK4 recipe.
  The matching lines for *y* (`s[1]`) and *z* (`s[2]`) come next.

The test file checks the arithmetic: halving the hop (0.01 to 0.005) moves the point after one time unit by under 0.0001.

## Resting points, and why 28 matters

The point stops moving when all three speeds are zero. That happens at three places, the **resting points** (called fixed points in
maths): (0, 0, 0), and two mirror-image ones at *x* = *y* = ±√(β × (ρ − 1)) and *z* = ρ − 1. With the classic numbers, β × (ρ − 1) =
8⁄3 × 27 = 72, the square root of 72 is 8.485, and the resting points are (8.485, 8.485, 27) and (−8.485, −8.485, 27).
Check the second equation: 8.485 × (28 − 27) − 8.485 = 0. Check the third: 8.485 × 8.485 − 8⁄3 × 27 = 72 − 72 = 0.

At ρ = 28 these resting points are all unstable: a point nearby is pushed away, and the path keeps swinging from near one of the
two mirror-image points to near the other, which is the two wings of the butterfly. With lower ρ they win. For σ = 10 and β = 8⁄3,
between ρ = 1 and ρ = 24.74 the two mirror-image points attract (24.74 = σ(σ + β + 3) ÷ (σ − β − 1), worked out and checked
against a run), and everything spirals into one of them. In a run with ρ = 15 the path from (1, 2, 3) ends at (6.110, 6.110, 14), where 6.110 is √(8⁄3 × 14), and two copies 0.000001 apart are about 0.00000000001 apart
by time 40: the gap **shrinks**, so the exponent is negative. At ρ = 28 the same gap grows. That is the switch from settled to chaotic, in a single number.

## Staying in a box, squeezing, stretching

The path never leaves a box. In a test run of 400 time units, *x* stayed between −25 and 25 and *z* between 0 and 55. A gap between two neighbours can
therefore grow only until it is about as big as the butterfly (about 40 across). The cloud chart in the sketch flattens at that size, for exactly
that reason.

Inside the box there is a surprise. Take a small ball of starting points. Each time unit it is

- stretched along one direction by a factor of about e^0.906 = 2.47;
- left the same length along the direction of the path;
- squashed along the third direction by a factor of about e^−14.57 = 0.0000005, which is one two-millionth.

Those three numbers, +0.906, 0 and −14.57, are the **three Lyapunov exponents** of the system, one per direction (see
[Lyapunov exponents](lyapunov-exponents.md)). The volume of the ball is the three lengths multiplied, so its rate is the three exponents added: 0.906 + 0 − 14.57 = −13.67.
That matches something that can be worked out without a computer: in the three equations each number's own pull-back is −σ, −1 and −β, which add to
−(σ + 1 + β) = −(10 + 1 + 8⁄3) = −13.667. Any blob of starting points shrinks in volume by a factor of
e^−13.667 = 0.0000012 each time unit, while it is stretched in one direction. Squashed almost to nothing across, stretched along: it becomes a thread, then a thin sheet laid in the wings. That is why the butterfly
looks like a few thin, layered surfaces.

The sketch does not take these three numbers on trust: `tests/lyapunovExponents.test.mjs` follows three tiny arrows along a path for 2,000 time units,
keeps them at right angles to each other, averages how much each is stretched, and checks all three exponents and that they sum
to −13.667. In a longer check (1,000 and 20,000 time units) the largest exponent came out as 0.902 and 0.908, so the sketch calls it "about 0.9" (and
uses 0.906 in its formulas).

## What it looks like in the code

The settings, at the top of the Lorenz part of `src/sketches/lyapunovExponents.js`:

```js
export const SIGMA = 10, RHO = 28, BETA = 8 / 3;
```

- `8 / 3` is the exact fraction (2.6667…); the computer divides rather than rounds it to 2.67.

A point on the butterfly is made by starting anywhere and letting the path run until the start has been forgotten:

```js
  if (!attractorMemo) { const s = [1, 1, 1]; for (let i = 0; i < 4000; i++) lorenzStep(s, 0.005); attractorMemo = s; }
```

- `attractorMemo` remembers the answer so it is worked out once. 4,000 hops of 0.005 is 20 time units, enough for the path to join the
  butterfly. (The very first part of any path, before it has found the wings, is not on the butterfly. That is why the sketch skips it.)

## Try this

- With a calculator: 8⁄3 × 27 = 72, and the square root of 72 is 8.485.
- Open the site's Lorenz Attractor sketch and set **rho** to 15. Below 24.74 the moving points should spiral into
  one of the two resting points and stay there (I checked this by calculation, not by watching that sketch). Set it back to 28 and they
  wander.
- In [Lyapunov Exponents](sketches/lyapunovExponents.md) view 4, watch the glowing ring in the whole-butterfly picture: at the start the whole cloud of 150
  starting points is hidden inside it, too small to see. The zoomed box on the right shows it growing.

## Related

- [Lyapunov exponents: how fast neighbours part](lyapunov-exponents.md)
- [The logistic map](logistic-map.md): the same story with yearly steps
- [Derivatives: how fast something changes right now](derivative.md)
- [Exponential growth and logarithms](exponential-growth-and-logs.md)
