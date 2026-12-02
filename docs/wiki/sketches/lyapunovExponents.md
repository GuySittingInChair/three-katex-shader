---
summary: Two copies of a system started a hair apart: the gap doubles every step in the logistic map (λ = ln 2 = 0.693) and shrinks in a settled one (−0.223); λ is the average log of the slope, turns positive at r ≈ 3.57, and sets how far ahead a Lorenz-butterfly forecast can reach. Ten times better data buys only 2.5 more time units.
added: 2026-12-02
tags: math, physics
---

# Lyapunov Exponents: How Fast Neighbours Part: in plain English

File: `src/sketches/lyapunovExponents.js` · Mode: 3d (drawn on the [2D stage](../stage-2d.md)) · Category: Chaos

## What you see

Words at the top, a chart or a picture below them, and in the corner an equation with live numbers in gold. Every 24 seconds the sketch moves on to
a new view of one story: *how fast do two almost identical starts drift apart?* The **show** slider in Params pins one view. The **knob** slider
chooses a value of r for the third view. The five views:

1. **Two neighbours.** The top chart shows two orbits of the [logistic map](../logistic-map.md) (a one-line rule for a population) at r = 4, started
   at 0.2 (cyan) and 0.2001 (pink). They ride together for about ten steps, then split. The bottom chart is a log chart of the gap between
   neighbours: 60 pairs, each 0.0001 apart at the start, as faint lines, and their average as a bright green line. The average climbs
   in a straight line, doubling the gap about every step, then flattens when the gap is the size of the whole range. A dashed gold line marks
   the exact rate. The slope of the bright line over the shaded stretch (steps 0 to 8) is shown: 0.688 per step, against the exact ln 2 = 0.693. After 12 seconds the same
   picture is drawn for r = 2.8, where the two values fall together and the line slopes **down**: −0.224 per step, exact ln 0.8 = −0.223.
2. **The stretch factor.** One orbit, three times (r = 4, r = 2.8, r = 3.2). A small picture on the left shows the rule's curve with a glowing tangent line (the
   slope) at the population's present value, and says "a gap is stretched ×1.92" or "squeezed to ×0.08". Below it, one bar per step: pink up for
   stretching, blue down for squeezing, and a green line, the average of the bars so far, creeping toward a dashed gold line, the long-run value.
3. **The map of λ.** The value of λ for every r from 2.5 to 4, as a curve: blue below zero (the population settles), pink above (chaos). Under it is the
   picture of where the population ends up for each r (the bifurcation diagram). A glowing dot sweeps along the curve, with a white line down through both pictures (or sits where you put it with **knob**), and the headline gives r and λ.
4. **A cloud of futures.** The Lorenz butterfly, with a cloud of 150 starting points inside a ball 0.0002 across. A gold ring marks the cloud, too small to
   see. On the right a zoomed box keeps the cloud filling it, and says how wide the box is. Along the bottom, a log chart of the cloud's size against time: 16 other clouds as faint lines, their average as a bright line, a dashed gold line
   for the Lyapunov growth, and this cloud as a white line. The cloud becomes a thread, then fills the whole butterfly.
5. **How far ahead.** A bar for each starting error from 10⁻² to 10⁻¹²: how long until the error reaches 1. Each row is 100 times
   better than the one above and buys about 5 more time units. A cyan tick shows what the formula predicts.

## The idea behind it

Chaos is hard to pin down in words, so mathematicians measure it. Start two copies of a system a hair apart and watch the gap. If it grows by about the same factor every step, that factor is e^λ, and λ is
the **Lyapunov exponent**. λ above 0: the gap grows, neighbours part, the system is chaotic (if it also stays in a bounded space). λ below 0: the gap shrinks and
the system settles. The concept page [Lyapunov exponents: how fast neighbours part](../lyapunov-exponents.md) explains it with worked numbers, including why λ is
the average of the log of the *slope* of the rule, and the pages on the [logistic map](../logistic-map.md), the [Lorenz system](../lorenz-system.md) and
[exponential growth and logarithms](../exponential-growth-and-logs.md) cover the pieces. This page is a tour of the code.

The sketch is built so that **no number on screen is typed in**. Each is measured from a run, and `tests/lyapunovExponents.test.mjs` checks them against exact answers or a second method.

## Where the data comes from

There is no outside data. Every picture is made from two rules:

- the **logistic map**, `x → r × x × (1 − x)`, the pond-population rule;
- the **Lorenz system**, three equations for a point moving through space, with the settings σ = 10, ρ = 28, β = 8⁄3 that Lorenz used in 1963.

Where an exact answer exists, the test file uses it: at r = 2.8 the answer is ln 0.8, at r = 3.2 it is ½ ln 0.16, at r = 4 it is ln 2 (the angle doubles every step: see the logistic map page),
and for the Lorenz system the three exponents must add to −(σ + 1 + β) = −13.667. Where there is none, a **second, independent method** checks the first. The first method averages the log of the slope; the second runs two neighbours
and every time they drift apart, pulls them back to the original distance, adding up the logs of the pull-backs. For the Lorenz exponents a third check follows three tiny arrows along a path, keeps them at right angles, and
averages the log of how much each stretched. They agree: 0.902 (1,000 time units) and 0.908 (20,000) for the largest exponent, 0 for the second, −14.57 for the third, summing to −13.667.

Other things the tests check: the period-doubling points r = 3, 1 + √6 = 3.4495 and 3.5441 (found by trying values of r until a cycle's slope product reaches −1) and the pile-up point 3.5699; that
the Lorenz butterfly stays in a box; that halving the step size changes a path by under 0.0001 over one time unit; that the average cloud size grows between 0.7 and 1.05 per time unit over
several windows; and that the measured prediction horizon matches ln(1 ÷ δ₀) ÷ λ to within 2.5 time units at every starting error.

## How it's built

- Everything is drawn on the [2D stage](../stage-2d.md): a flat canvas redrawn every frame, shown through a soft glow. The sketch has no 3D objects. The equation in the corner is a
  [live LaTeX equation](../motion-and-latex.md).
- Two **models**: `logistic` and `lorenzStep`. Around them, **measurements**: `lyapunovMap`, `pairs`, `stretchRun`, `cloudStats`, `cloudFilm`, `horizon`, `lorenzSpectrum`.
- Five **views**: `neighboursView`, `stretchView`, `mapView`, `cloudView`, `horizonView`, picked by a 24-second timer.
- The Lorenz data takes about a tenth of a second to make. It is made once, in `setup`, and kept (`lorenzData()`, `horizonData()`, `sweepData()`).

## A tour of the file

**Which view, and how far through it.** From `motion`:

```js
    return { view: pinned ? pinned - 1 : ep % VIEWS.length, s: (t % EPISODE) / EPISODE, ep, t, pin: R_OPTIONS[Math.round(params?.knob ?? 0)] ?? 0 };
```

- `t` is the time in seconds. `EPISODE` is 24, so `ep` (the whole number of 24-second stretches so far) counts which view we are on; `ep % VIEWS.length`
  wraps round after five. `s` is how far through the present view we are, 0 to 1. If the **show** slider is not 0, that view is pinned instead.
- `pin` is the r chosen by the **knob** slider (0 means "sweep automatically").
- Change `EPISODE` to 48 and every view lasts twice as long.

Then `update` picks the drawing function from a list by number:

```js
    [neighboursView, stretchView, mapView, cloudView, horizonView][m.view](g, st, head, body, m.s, m);
```

**The measurement at the centre.** From `lyapunovMap`:

```js
  for (let i = 0; i < n; i++) { sum += lnAbs(slope(r, x)); x = logistic(r, x); }
  return sum / n;
```

- Visit 24,000 places along the path; at each, add up the log of the size of the slope; then divide by the number of places. That is λ, as the average of ln|slope|. `slope` is
  `r * (1 - 2 * x)`, and `lnAbs` is the natural log of the absolute value (the size without its sign).

**How many steps are showing, in view 1.** From `neighboursView`:

```js
  const n = Math.min(STEPS1, Math.floor(STEPS1 * clamp01((u - 0.05) / 0.72) + 1e-9));
```

- `u` is how far through this half of the view we are (each of r = 4 and r = 2.8 gets 12 seconds). `(u - 0.05) / 0.72` is 0 up to 5 % of the way (0.6 s), then rises to 1 at 77 % (9.2 s);
  `clamp01` keeps it between 0 and 1. Multiply by `STEPS1` (30) and round down: the step count rises from 0 to 30 over about 8.6 seconds, about 3.5 steps a second.
- Change `0.72` to `0.36` and all 30 steps appear twice as fast (in 4.3 seconds).

The slope shown comes from one line:

```js
  const [wa, wb] = C.win, got = n >= wb, lam = got ? rate(C.mean, wa, wb) : NaN;
```

- `C.win` is the window the slope is measured over: steps 0 to 8 for r = 4 (before the gap has filled the picture), steps 10 to 20 for r = 2.8 (after the start has settled). `got` is true when
  enough steps are showing. `rate` is "rise over run" of the average line between those two steps (`(line[b] - line[a]) / (b - a)`). Until then the readout says "measuring…".

**The sixty neighbours.** From `pairs`:

```js
    let x = r === 4 ? Math.sin((Math.PI / 2) * th) ** 2 : 0.05 + 0.9 * th, y = x < 0.5 ? x + d0 : x - d0;
```

- `x` and `y` are the two members of a pair, `d0` apart (0.0001). `th` runs through the golden-ratio sequence, so the pairs are spread through the range without bunching or repeating.
  At r = 4 the sine formula puts the starts where the orbit itself spends its time (the angle-doubling trick on the logistic map page). `y` goes above `x`, or below it when `x` is in the upper half, so `y` never leaves the range 0 to 1.

**The running average.** From `stretchRun`:

```js
    ls.push(lnAbs(slope(r, x))); sum += ls[i]; avg.push(sum / (i + 1));
```

- `ls` is the list of bars (each step's ln|slope|), `sum` the total so far, and `avg` the running average: the total so far divided by the number of steps so far. The green line is `avg`.

**The sweep.** From `mapView`:

```js
  const r = m.pin ? m.pin : R0 + (R1 - R0) * clamp01((s - 0.04) / 0.86);
  const lam = lyapunovMap(r, 4800, 600);       // 4800 is a whole number of cycles of length 1, 2, 3, 4, 5, 6, 8
```

- If a value of r has been pinned with **knob**, use it; otherwise r rises from `R0` (2.5) to `R1` (4), starting after 4 % of the 24 seconds and arriving after 90 %. The value of λ at that r is measured afresh every frame
  by running the rule 4,800 times (after 600 steps to forget the start). The comment on the line is the reason for the number: if a cycle of length 3 were cut off part-way
  round, the average would be a little off.

**Cloud size.** From `spreadOf`:

```js
  for (const p of P) q += (p[0] - cx) ** 2 + (p[1] - cy) ** 2 + (p[2] - cz) ** 2;
  return Math.sqrt(q / P.length);
```

- `P` is the list of points in the cloud and `(cx, cy, cz)` is their middle. For each point add the square of its distance from the middle, then divide by the number of points and take the square root. That is the typical distance of a
  point from the middle, which is what the chart plots, as a logarithm. For a ball of radius 0.0001 it works out to 0.0001 × √(3 ⁄ 5) = 0.0000775, which is the 8×10⁻⁵ at time 0.

**Moving to a new part of the butterfly.** In `cloudStats`:

```js
    for (let i = 0; i < 750; i++) lorenzStep(s, dt);           // move on 15 time units, to a new part of the butterfly
```

- Each of the 16 clouds starts at a different place. `s` is a single point that keeps running along the path; 750 hops of `dt` = 0.02 is 15 time units, enough to be somewhere unrelated to the last cloud.
  The average of the 16 is smoother than any one, because the rate at which a cloud stretches depends on where it is on the butterfly.

**The zoom.** From `cloudView`:

```js
  const half = Math.max(2.4 * size, 1e-9), mxs = Rr.w / (2 * half), mzs = Rr.h / (2 * half), sc = Math.min(mxs, mzs);
```

- `size` is the cloud's present size. The zoomed box shows a region 2 × 2.4 × `size` across, so it always holds the cloud; `sc` is how many screen pixels one unit of the model takes up in it
  (the smaller of what fits sideways and what fits up and down). The `1e-9` floor stops a division by zero. Change `2.4` to `1.2` and the box is half as wide, so the outer points of the cloud fall outside it
  and are cut off.

**The three exponents.** In `lorenzSpectrum` (used by the tests):

```js
      for (const q of Q) { const d = w[0] * q[0] + w[1] * q[1] + w[2] * q[2]; w = lin(w, q, -d); }
      const len = Math.hypot(...w); sums[c] += Math.log(len); Q.push(w.map((v) => v / len));
```

- There are three tiny arrows, one for each direction. After each stretch of the path they have all become longer and tilted toward each other. For each arrow in turn: take away the part of it that
  lies along the arrows already done (`d` is how much, `lin(w, q, -d)` subtracts it), measure what is left (`len`), add its log to that arrow's total (`sums[c]`), and shorten it back to length 1 (`v / len`). The log of how much each was stretched, averaged over the whole run, is its
  exponent. The first arrow's is the biggest (0.9), the third is hugely negative (−14.57).

**The horizon.** From `horizonData`:

```js
  if (!horizonMemo) horizonMemo = HORIZON_KS.map((k) => ({ k, d0: 10 ** -k, measured: horizon(10 ** -k), formula: Math.log(10 ** k) / LORENZ_L1 }));
```

- For each `k` in 2, 4, … 12, `d0` is 10 to the power minus `k` (the starting error), `measured` is the average time `horizon` finds for two neighbours that far apart to reach distance 1, and `formula` is
  ln(10^k) ÷ λ, which is ln(1 ÷ d0) ÷ λ. It is worked out once and remembered, so the 30 runs for each of six errors do not slow the animation.

## Numbers worth knowing

- **ln 2 = 0.693:** the exact Lyapunov exponent of the logistic map at r = 4. The sketch measures 0.688 with 60 pairs over 8 steps; with 5,000 pairs the test gets 0.693 to within 0.005.
- **ln 0.8 = −0.223** at r = 2.8, **½ ln 0.16 = −0.916** at r = 3.2, **−0.873** at r = 3.5, **−0.370** at r = 3.83, about **0.5** at r = 3.9.
- **3, 3.4495, 3.5441, … 3.5699:** where the cycle doubles, and where the doubling piles up. Chaos begins there; the curve of λ crosses 0 there.
- **0.9 per time unit:** the largest Lyapunov exponent of the Lorenz system (0.902 over 1,000 time units and 0.908 over 20,000; the sketch uses 0.906). The other two are 0 and −14.57. All three add to −13.667.
- **8×10⁻⁵ to about 14:** the cloud's size from time 0 to when it has filled the butterfly (about 15 time units later). In one time unit a gap grows by e^0.906 = 2.47.
- **5.08 more time units per hundredfold better measurement,** 2.54 per tenfold, and 1 ÷ λ = 1.10 time units for each factor of e. In the runs: 3.5, 8.5, 14.2, 19.2, 24.3, 29.2 time units for errors 10⁻² to 10⁻¹²; the formula gives 5.1 to 30.5.
- **How it was wrong first.** The sixty neighbours were first started at evenly spaced points. With exactly 60 of them, several pairs landed on x = 0.5 after three steps, where the slope is zero, and their gaps collapsed. The average then changed with the starting gap (0.69 at a gap of 10⁻⁴, 0.54 at 10⁻¹⁰), which a real exponent must not do. The golden-ratio spread fixed it: 0.69 to 0.66 over the same range. A test keeps the old, evenly spaced version and checks that it drifts, so the reason stays on record.
- **r = 3.83 does not work in the stretch view.** Started at 0.2 it needs more than 300 steps to land on its three-year cycle: the running average was −0.16 after the 80 steps the view shows and −0.31 after 300, against the true −0.37. The second view uses r = 2.8 and r = 3.2, which settle within a few steps. The map view, which measures after the start has worn off, shows 3.83 correctly.

## Words on this page

[Lyapunov exponent](../glossary.md#lyapunov-exponent) · [chaos](../glossary.md#chaos) ·
[sensitive dependence on initial conditions](../glossary.md#sensitive-dependence-on-initial-conditions) ·
[butterfly effect](../glossary.md#butterfly-effect) · [logistic map](../glossary.md#logistic-map) ·
[Lorenz system](../glossary.md#lorenz-system) · [attractor](../glossary.md#attractor) ·
[period doubling](../glossary.md#period-doubling) · [periodic window](../glossary.md#periodic-window) ·
[cycle](../glossary.md#cycle) · [fixed point](../glossary.md#fixed-point) · [orbit](../glossary.md#orbit) ·
[prediction horizon](../glossary.md#prediction-horizon) · [exponential growth](../glossary.md#exponential-growth) ·
[factor](../glossary.md#factor) · [growth rate](../glossary.md#growth-rate) · [e](../glossary.md#e) ·
[natural logarithm](../glossary.md#natural-logarithm) · [logarithmic scale](../glossary.md#logarithmic-scale) ·
[slope](../glossary.md#slope) · [tangent](../glossary.md#tangent) · [derivative](../glossary.md#derivative) ·
[differential equation](../glossary.md#differential-equation) · [RK4](../glossary.md#rk4)
