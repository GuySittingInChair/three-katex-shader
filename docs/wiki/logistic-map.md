---
summary: The logistic map is a one-line rule for a population that breeds but crowds itself. Turning one dial, r, takes it from a steady value to a two-year cycle, a four-year cycle, and then chaos, and at r = 4 the chaos can be worked out exactly.
added: 2026-12-02
tags: math
---

# The logistic map: one rule, one dial, every kind of behaviour

**In one sentence:** the logistic map is the rule "next year's population = r × this year's × (the room left)", and
by turning the single dial r you can make the population settle, flip between two values, cycle through four, or
never repeat at all.

**Picture it:** a pond that can hold at most 100 fish. Call the number of fish, as a share of that limit, *x*, so *x*
runs from 0 (empty) to 1 (full). Each year the fish breed, so next year's number is bigger in proportion to this
year's: that is the "× r" part, and r is the breeding dial. But a crowded pond starves them: the share of room left is
(1 − x), and when the pond is nearly full, (1 − x) is nearly zero and breeding stops. Put the two together and next
year's population is r × x × (1 − x). A pond of 20 fish is x = 0.2. With r = 4, the next year it is 4 × 0.2 × 0.8 = 0.64,
so 64 fish.

**Why sketches need it:** it is the simplest rule in which order turns into chaos, so it is the best place to
meet the Lyapunov exponent. The rule is one line of code; its slope has a simple formula, so the exponent can be
worked out exactly in places and checked against a long run; and the dial r makes a whole family of behaviours to
compare. [Lyapunov Exponents](sketches/lyapunovExponents.md) uses it in three of its five views.

**Where you'll see it:** [Bifurcation Diagram](sketches/bifurcationDiagram.md), which draws where the population ends up for
every r at once, and [Lyapunov Exponents](sketches/lyapunovExponents.md), which measures how fast two nearly equal
starting populations part, for each r.

## One year at a time

Each year is one use of the rule. With r = 4 and a start of 0.2, here are the first few years (the sketch's own numbers):

| Year | Population | How it was worked out |
|---|---|---|
| 0 | 0.2000 | the start |
| 1 | 0.6400 | 4 × 0.2 × 0.8 |
| 2 | 0.9216 | 4 × 0.64 × 0.36 |
| 3 | 0.2890 | 4 × 0.9216 × 0.0784 |
| 4 | 0.8219 | 4 × 0.289 × 0.711 |
| 5 | 0.5854 | |
| 6 | 0.9708 | |
| 7 | 0.1133 | |

The list goes up and down with no pattern. It is not random: every number is fixed by the one before. But there is no year
at which it settles, and no year at which it starts repeating.

## Turning the dial

The same start (0.2), the same rule, and five settings of r (these are measured by running the rule):

| r | What the population does | Values after the start has worn off |
|---|---|---|
| 2.8 | creeps to one steady value: 0.448, 0.692, 0.596, 0.674, 0.615 … 0.6429 | 0.642857 (= 1 − 1 ÷ 2.8) |
| 3.2 | two-year cycle: boom, bust, boom, bust | 0.7995 and 0.5130 |
| 3.5 | four-year cycle | 0.3828, 0.8269, 0.5009, 0.8750 |
| 3.83 | three-year cycle | 0.9574, 0.1561, 0.5047 |
| 4 | never settles, never repeats | anywhere between 0 and 1 |

A **steady value** is one the rule maps to itself. At r = 2.8 the steady value is 1 − 1 ÷ r = 0.642857…: check it by
hand, 2.8 × 0.642857 × 0.357143 = 0.642857. The population is pulled toward it, which is why 0.2 creeps up and
settles. A **cycle** is a list of values the population visits again and again, in order.

The **period doubling**. As r rises from 2.8, the steady value splits into a two-year cycle (the first split is at
r = 3 exactly), the two-year cycle splits into a four-year cycle (at r = 1 + √6 = 3.4495), that into eight (at 3.5441), and so
on. Each split comes sooner than the last: the stretch from 3 to 3.4495 is 0.4495 wide, the next is 0.0946 wide, and each
is about 4.7 times shorter than the one before. They pile up at r = 3.5699 (rounded), and past that point the population
never repeats. That is the edge of chaos. (The first two split points are worked out in `tests/lyapunovExponents.test.mjs`
from the exact slopes; the third, 3.5440903, is found by trying values of r until the four-year cycle's slope product reaches −1,
and the 4.7 ratio and the 3.5699 pile-up point follow from them.)

**Windows.** Past 3.57 the picture is not chaos everywhere. At r = 1 + √8 = 3.8284 a three-year cycle suddenly appears, a calm
**window** with the population back to repeating (r = 3.83 above). Then it doubles to a six-year cycle, and so on, back to chaos.

## Why r = 4 can be solved exactly

At r = 4 there is a way to see exactly what the rule does. Think of the population as the square of a sine wave: x = sin²(a), where *a* is an
angle. (Sine is the wave-maker on [its own page](sine-and-cosine.md); here all that matters is that sin² of an angle is a number
between 0 and 1, and every population has one angle.) Then the rule gives
4 × sin²(a) × (1 − sin²(a)) = 4 × sin²(a) × cos²(a) = sin²(2a). So **one year of the rule doubles the angle**.

Check with 0.2. The angle with sin² = 0.2 is a = 0.4636 (in radians, a way of measuring angles). Doubled: 0.9273, and
sin(0.9273) = 0.8, squared 0.64. Doubled again: 1.8546, sin = 0.96, squared 0.9216. These are the numbers in the table above.

So at r = 4 a tiny error in the starting angle doubles every year. That is exactly "the gap doubles each step", and the rate is
ln 2 = 0.693 (see [exponential growth and logarithms](exponential-growth-and-logs.md)). This is why the Lyapunov exponent at r = 4 is known exactly, and why it is the check
for the sketch's measurements.

## What it looks like in the code

From `src/sketches/lyapunovExponents.js`, the whole rule:

```js
export const logistic = (r, x) => r * x * (1 - x);
```

- `r` is the dial, `x` is this year's population, and the answer is next year's. `r * x * (1 - x)` is the sentence from the top of
  this page.

An orbit (the list of populations year by year) is built by feeding each answer back in:

```js
const orbit = (r, x0, n) => { const o = [x0]; for (let i = 0; i < n; i++) o.push(logistic(r, o[i])); return o; };
```

- `o` is the list so far, starting with the first population `x0`. The loop runs `n` times; each time it works out the next
  population from the last item in the list (`o[i]`) and adds it to the end (`o.push`). With `r` = 4, `x0` = 0.2 and `n` = 4 it produces
  0.2, 0.64, 0.9216, 0.289, 0.8219.
- The sketch draws two of these orbits, from 0.2 and from 0.2001, in its first view.

## Try this

- Open **Params** in the sketch and set **knob** to **r = 2.8 (settles)**; the "where the orbit lives" strip at the bottom of the map view shows
  one dot per r. At 2.8 it sits about 0.64 of the way up (0.6429). Set it to **r = 3.2** and you should see two dots, 0.7995 and 0.513; at
  **r = 3.5** four.
- By hand with a calculator: start at 0.2 with r = 3.2. You should get 0.512, then 0.7995, then 0.5129, then 0.7995: the cycle is already
  there by year 3.
- Try r = 4 and a start of 0.5. The first year gives 4 × 0.5 × 0.5 = 1, the second gives 4 × 1 × 0 = 0, and it stays at 0 for ever.
  Almost every start is chaotic at r = 4, but a few special ones, such as 0.5, are not. That is one reason the sketch
  spreads 60 different starting points across the range instead of trusting a single one.

## Related

- [Lyapunov exponents: how fast neighbours part](lyapunov-exponents.md), the measurement this rule is best for.
- [Bifurcation Diagram](sketches/bifurcationDiagram.md): the family picture.
- [Exponential growth and logarithms](exponential-growth-and-logs.md): the maths of "the gap doubles".
- [The Lorenz system](lorenz-system.md): chaos in a rule that runs continuously instead of in yearly steps.
