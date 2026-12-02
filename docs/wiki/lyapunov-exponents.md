---
summary: A Lyapunov exponent says how fast two almost identical starts drift apart: the gap is multiplied by about e^λ each step. Above zero is chaos, below zero is settling. It is the average of the log of a slope, and it sets how far ahead anything chaotic can be predicted.
added: 2026-12-02
tags: math, physics
---

# Lyapunov exponents: how fast neighbours part

**In one sentence:** a Lyapunov exponent (written λ, the Greek letter lambda) is the number that says how fast two
nearly identical starting points drift apart as a system runs: if the gap between them is multiplied by about
e^λ every step, then λ above zero means chaos, λ below zero means everything settles down, and λ near zero is the edge between them.

**Picture it:** a baker pulls a lump of taffy to twice its length, folds it back on itself, and pulls again. Two
raisins that started side by side are twice as far apart after the first pull, four times after the second, eight times after the third. Because of the
folding, the taffy never gets any bigger; but the raisins keep getting separated until they could be anywhere in the lump. That
stretch-and-fold is what a chaotic system does to its states, and the Lyapunov exponent is the *rate of stretching*. Here "doubles each pull" is
a rate of ln 2 = 0.693 per pull (see [exponential growth and logarithms](exponential-growth-and-logs.md) if "ln"
is new). A different mixture, where each pull shrinks the gap, would have a negative rate, and the raisins would end up together.

The idea is named after Aleksandr Lyapunov, a Russian mathematician who studied how stable motions are in the 1890s.

**Why sketches need it:** "chaos" is a word. Lyapunov exponents make it a number you can measure, compare and check: 0.693
for one system, 0.9 for another, negative for a system that settles. The same number says how long a forecast can be trusted, which is
the answer to "why can't we measure better and forecast further?" (see below).

**Where you'll see it:** [Lyapunov Exponents](sketches/lyapunovExponents.md) is the sketch about it. The same exponent is behind
the [Bifurcation Diagram](sketches/bifurcationDiagram.md) (its fog of chaos is where the exponent is positive), the site's Lorenz Attractor, and the Double
Pendulum, whose notes in the expert guide quote a growth rate of about 1.6 per second for a pair of pendulums started an atom's width apart.

## Two neighbours

Take two starting values very close together, say 0.2 and 0.2001, and run the same rule on both: here the
[logistic map](logistic-map.md) at r = 4, "next = 4 × this × (1 − this)". Write δ (delta) for the gap between them. Then:

| Step | First value | Second value | Gap |
|---|---|---|---|
| 0 | 0.2000 | 0.2001 | 0.0001 |
| 1 | 0.6400 | 0.6402 | 0.00024 |
| 3 | 0.2890 | 0.2899 | 0.00091 |
| 5 | 0.5854 | 0.5815 | 0.0039 |
| 8 | 0.4020 | 0.3708 | 0.031 |
| 10 | 0.1478 | 0.2492 | 0.101 |
| 12 | 0.9999 | 0.7533 | 0.247 |
| 13 | 0.0002 | 0.7434 | 0.743 |

For 10 steps the two values stay together, then in 3 more steps they go from a tenth apart to three quarters apart. Which of the two starts you used now
changes the forecast completely. The gap grew about 7,400 times in 13 steps. If every step multiplies the gap by the same factor
*f*, then after *n* steps the gap is 0.0001 × f^n, and *f* has to be about 2 (since 2^13 = 8,192). Written with e: the gap is δ₀ × e^(λn), where δ₀ is the starting gap and
the **Lyapunov exponent** λ is the rate, here ln 2 = 0.693. Turned round, that gives a way to measure it: λ ≈ ln(δ_n ÷ δ₀) ÷ n.

**Try it on the table.** After 10 steps: ln(0.1013 ÷ 0.0001) ÷ 10 = ln(1,013) ÷ 10 = 6.92 ÷ 10 = 0.692. After 5 steps: 0.735. After 8: 0.718.
After 12: 0.651. One pair wobbles by about ±0.05 around the true 0.693. (The gap is not even growing at every step: from
step 5 to step 6 it shrinks, from 0.0039 to 0.0026.) That is why the sketch uses 60 pairs and averages the logarithm of their gaps. The bright line in the
sketch's first view has a slope of 0.688 per step over its shaded stretch, against the exact 0.693.

**It cannot go on for ever.** Both values live between 0 and 1, so their gap cannot pass 1. After about 13 steps
the average stops growing: the bright line flattens at a typical gap of about 0.25, roughly the distance between two unrelated numbers between 0 and 1. Lyapunov exponents describe the early, small-gap stage: "how fast do *tiny* differences grow?" The proper
definition takes the gap smaller and smaller, and the time longer and longer.

## Where the number comes from: the slope

For a rule that takes one number and gives back another, a tiny gap between two inputs becomes a tiny gap between the outputs, and
the ratio is the **slope** of the rule at that spot (see [derivatives](derivative.md)): a slope of 3 turns a gap of 0.001 into about 0.003; a slope of
0.2 turns it into 0.0002; a negative slope turns it round (the two points swap sides) and the distance only cares about its size. So
one step multiplies the gap by |slope|, and *n* steps by the product of the |slope| at each spot visited. Take the logarithm and the product becomes a
sum, so:

**λ is the average, over the path, of ln|slope|.**

For the logistic map the slope at *x* is r × (1 − 2x). The first four steps of the r = 4 path from 0.2 (the table above):

| x | slope = 4 × (1 − 2x) | ln of its size |
|---|---|---|
| 0.2000 | 2.4 | 0.875 |
| 0.6400 | −1.12 | 0.113 |
| 0.9216 | −3.373 | 1.216 |
| 0.2890 | 1.688 | 0.523 |

Their average is (0.875 + 0.113 + 1.216 + 0.523) ÷ 4 = 0.682, close to ln 2 = 0.693 (partly luck: over 80 steps of the path the average is 0.659, over a million it is 0.693).
The second view of the sketch plots exactly this: each step's ln|slope| as a bar (pink if it stretches, blue if it squeezes), and the average so far as a glowing line that
creeps toward its long-run value. A small picture on the left shows the rule's curve and the slope as a tangent line at the present spot.

Two cases worked out exactly, with no computer:

- **r = 2.8, a steady population.** The population settles at 0.6429, where the slope is 2 − r = −0.8. Every step multiplies a gap by 0.8, so λ = ln 0.8 = **−0.223**.
  The sketch's two-neighbour view at r = 2.8 shows exactly this: the average line sloping down at −0.224 per step.
- **r = 3.2, a two-year cycle.** The population alternates between 0.5130 and 0.7995. The slopes there are −0.0835 and −1.9165. The first step squeezes a gap
  to 0.08 of its size, the next stretches it 1.92 times; together the pair of steps multiplies it by 0.0835 × 1.9165 = 0.16, so per step λ = ½ ln 0.16 = **−0.916**.
  (The bars in the sketch's second view alternate between a pink bar, +0.65, and a long blue bar, −2.49, and their average is −0.916.) The squeeze wins. A stretch of 1.92 does not make this chaos: the average must be above zero.

## The map of λ

Do this for every value of the dial r from 2.5 to 4 and you get a curve. The sketch's third view draws it, with the orbit's own picture
(the bifurcation diagram) underneath so you can see where each part comes from:

| r | λ | What the population does |
|---|---|---|
| 2.5 | −0.693 | settles to one value |
| 2.8 | −0.223 | settles to one value |
| 3.2 | −0.916 | two-year cycle |
| 3.5 | −0.873 | four-year cycle |
| 3.5699 | about 0 | the edge of chaos |
| 3.6 | +0.18 | chaos |
| 3.83 | −0.370 | three-year cycle: a calm window inside the chaos |
| 3.9 | about +0.5 | chaos |
| 4 | +0.693 | full chaos, exactly ln 2 |

(Values from running the rule; the 3.9 row is 0.494 over 24,000 steps and 0.497 in the sketch's shorter run: chaotic averages move in the third digit.)

Things to see on the curve. It stays below zero up to about 3.57, and touches zero at each point where the cycle doubles (r = 3, 3.4495, 3.5441 …). It dives
steeply downward at a few points, such as r = 1 + √5 = 3.236 and again near r = 3.50, where the orbit passes through x = 0.5, the top of the rule's hill, where the slope is exactly 0 and
so ln|slope| is minus infinity (the sketch clips the curve at the bottom of its box). Past 3.57 it is mostly above zero, with dips below zero where the periodic windows are, such as the three-year cycle near 3.83.

## What the sign says

- **λ < 0**: neighbours come together; whatever the start, the system ends in the same steady value or cycle. The more negative, the faster.
- **λ = 0**: the border. Neighbours neither converge nor separate, as at the moment a cycle doubles.
- **λ > 0**: neighbours separate. If the system also stays inside a bounded region (so things cannot fly apart for ever) and does not settle, that is **chaos**: motion that follows fixed rules, with no dice, but cannot be predicted for long.

Positive λ on its own is not chaos. Two rockets flying apart have a gap that grows without any folding back. In the baker's picture it is the *folding* that keeps the
whole lump bounded while the stretching keeps separating the raisins.

## A cloud of futures

In a system with several numbers there is a separate stretching rate for each direction, and so several exponents. The sketch's fourth view uses the
[Lorenz system](lorenz-system.md), three numbers changing continuously in time. It releases 150 starting points in a ball 0.0002 across, all at once, and runs them. What happens:

- At time 0 the cloud is far too small to see. (The sketch rings it in gold, and a zoomed box on the right shows it filling the box.)
- Its size (the typical distance from its middle) goes 0.00008, 0.0005 at time 2, 0.004 at time 4, 0.018 at time 6, 0.13 at time 8, 0.76 at time 10, 5.9 at time 12, 9.7 at time 14. These are averages over 16 clouds started in different parts of the butterfly;
  from time 0 to time 10 they grow about ten thousand times, which is 0.92 per time unit.
- The cloud turns into a thread stretched along the butterfly's path, then fills the whole butterfly, whose size is about 14 in the same units, and stops growing. Where the point is has become unknowable.

The long-run value for the largest exponent of this system is about **0.9** per time unit (my runs: 0.902 over 1,000 time units and 0.908 over 20,000; the sketch
uses 0.906, a value between the two). Shorter stretches of the 16-cloud average climb at rates from 0.84 to 0.92, the dashed gold line shows e^(0.906 t), and no single cloud follows it exactly:
the white line, one cloud, wobbles above and below. Stretching depends on where on the butterfly the cloud is. **λ is a long-run average of a rate that varies from place to place**,
which is why the sketch averages over clouds. The three exponents are +0.906, 0 and −14.57, and they add up to −13.667; the [Lorenz page](lorenz-system.md) explains what that means.

## How far ahead can you see?

Now the practical question. Suppose you measure the start with an error δ₀, and you can tolerate an error of Δ in the forecast. The error grows as δ₀ × e^(λt), which reaches Δ when
t = (1 ÷ λ) × ln(Δ ÷ δ₀). That is the **prediction horizon**. The sketch's last view measures it on the Lorenz system, with Δ = 1, averaging 30 starting places:

| Starting error | Time until it reaches 1 (measured) | Formula (ln(1 ÷ δ₀) ÷ 0.906) |
|---|---|---|
| 10⁻² | 3.5 | 5.1 |
| 10⁻⁴ | 8.5 | 10.2 |
| 10⁻⁶ | 14.2 | 15.2 |
| 10⁻⁸ | 19.2 | 20.3 |
| 10⁻¹⁰ | 24.3 | 25.4 |
| 10⁻¹² | 29.2 | 30.5 |

The formula is a good guide, within about 1.7 time units of the runs here. (It is a first estimate; where exactly the cloud starts, and
which direction it is nudged, move it a little.) The important line is the step between rows. Each row is a measurement **100 times** better than the one above, and each buys about 5 more time
units (4.9 to 5.6 measured; ln 100 ÷ 0.906 = 5.08 by the formula). So **a measurement ten times better buys only ln 10 ÷ 0.906 = 2.5 more time units**, and a million times better
buys 15. Another way to say it: 1 ÷ λ = 1.10 time units is the time for a gap to grow by a factor of e, about 2.7. That is the answer to "why not measure better?": better measuring helps, but only as the
logarithm of the improvement. Weather works this way in spirit, which is why Lorenz asked, in a famous 1972 talk, whether a butterfly's flap in Brazil could set off a tornado in Texas.

## What λ does not tell you

- **It is an average.** Short stretches of a run stretch faster or slower; see the cloud above.
- **It describes tiny gaps.** Once a gap is the size of the whole picture, it stops growing, as in the first view.
- **The computer's answer is not the real one for ever.** The computer works to about 16 digits and makes tiny rounding errors on every step, and chaos magnifies them as it does any other error. After the prediction horizon, the path on screen is a
  genuine path of the rule, but not the exact one for that start. (The Double Pendulum's notes in the expert guide check this, by running twice with different step sizes.) Averages such as λ are
  still trustworthy; that is why the tests check them against exact answers and against a second method.
- **A positive value needs room to grow into.** The Lorenz butterfly is bounded; its size (about 40 across) caps how big a gap can get.

## What it looks like in the code

From `src/sketches/lyapunovExponents.js`, the whole measurement of λ for the logistic map:

```js
  for (let i = 0; i < n; i++) { sum += lnAbs(slope(r, x)); x = logistic(r, x); }
  return sum / n;
```

- Before this, the function runs the rule for `burn` steps (3,000) so the start is forgotten, and sets `sum` to 0. Then, `n` times (24,000):
  `slope(r, x)` is r × (1 − 2x), the slope at the present spot; `lnAbs` is the natural logarithm of its size; the result is added to `sum`; and `x` moves on one year.
- `sum / n` is the average: λ. The number 24,000 is a multiple of 1, 2, 3, 4, 6 and 8, so a cycle of any of those lengths is always counted in whole laps.

The exact answers it is checked against are one line each:

```js
export const exactSteady = (r) => Math.log(Math.abs(2 - r));
export const exactTwoCycle = (r) => 0.5 * Math.log(Math.abs(4 + 2 * r - r * r));
```

- The first is ln|2 − r|: the slope at the steady value. At r = 2.8 it is ln 0.8 = −0.223.
- The second is half the log of 4 + 2r − r², the product of the two slopes round a two-year cycle (at r = 3.2 that is 4 + 6.4 − 10.24 = 0.16; half its log is −0.916).

The "many neighbours" of the first view:

```js
    let x = r === 4 ? Math.sin((Math.PI / 2) * th) ** 2 : 0.05 + 0.9 * th, y = x < 0.5 ? x + d0 : x - d0;
```

- `x` is the first of a pair and `y` the second, `d0` away: above `x` normally, below it if `x` is in the upper half (so `y` stays below 1). `th` is a number
  between 0 and 1 from the golden-ratio sequence (not evenly spaced: see the sketch's walkthrough, "Numbers worth knowing"). At r = 4 it is turned into a start with `Math.sin(...) ** 2` so that the starts are spread the way the orbit itself would visit.

The prediction horizon, in the loop that times a pair of Lorenz neighbours:

```js
    while (t < tMax) { lorenzStep(c, dt); lorenzStep(b, dt); t += dt; if (Math.hypot(b[0] - c[0], b[1] - c[1], b[2] - c[2]) >= 1) break; }
```

- `c` and `b` are the two neighbours. Each pass moves both on by `dt` (0.02 time units) and adds `dt` to the clock `t`. `Math.hypot(...)` is their distance
  apart in 3D (square root of the three differences squared and added). The loop stops (`break`) when that reaches 1, or when `t` reaches `tMax` (80). The clock is the answer.

## Try this

- In Params, set **show** to **the map of λ** and step the **knob** through its values. The equation's "λ" and the headline should read: r = 2.8 gives −0.223, r = 3.2 gives −0.916, r = 3.5 gives −0.873, r = 3.83 gives −0.370, r = 4 gives 0.693. At 3.9 you
  get about 0.5.
- In the code, in `CASES1`, change `d0: 1e-4` to `d0: 1e-8` for the first case, and change `const yLo = -17.5` in `neighboursView` to `-20` so the start fits on the chart. The bright line now starts at 10⁻⁸ and takes about 26 steps to reach the top
  (log₂ of 10⁸ is 26.6), not 13. Its slope over the first 8 steps is 0.676, near 0.693. The words on the screen ("after about 13 steps") are fixed text and would now be wrong.
- Change `const EPISODE = 24;` to `48` and every view stays twice as long.
- On paper: what is λ for a rule whose slope is 1 everywhere? Every step multiplies the gap by 1, ln 1 = 0, and the answer is 0: neighbours stay exactly as far apart for ever.

## Related

- [The logistic map](logistic-map.md): the rule used for the first three views.
- [The Lorenz system](lorenz-system.md): the three-number system used for the last two.
- [Exponential growth and logarithms](exponential-growth-and-logs.md): the arithmetic of "multiplied every step".
- [Derivatives: how fast something changes right now](derivative.md): the slope that sets each step's stretch.
- [Bifurcation Diagram](sketches/bifurcationDiagram.md): where in r the chaos begins.
