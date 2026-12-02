---
summary: Complex numbers as arrows that turn when you multiply them, the one-line rule z → z² + c behind the Mandelbrot and Julia sets, why "past 2 means gone", smooth colours, and how a graphics chip that keeps only 7 digits dives 30 powers of ten deep (perturbation); with the maths, measurements and every constant of Perturbation Dive.
added: 2026-12-02
tags: math, shaders, fractals
---

# Complex numbers and escape-time fractals

**In one sentence:** a complex number is a point on a flat map, written as two numbers, and the Mandelbrot set is
the map of which starting points stay close to home when you repeat one simple rule, "square it and add the
start", over and over.

**Picture it:** think of a complex number as an arrow from the centre of a map: so far east, so far north.
Adding two arrows is walking one and then the other. Multiplying them does something surprising: the lengths
multiply and the directions *add*. An arrow pointing a little north of east, squared, turns twice as far round
and gets longer (or shorter, if it was shorter than 1). Repeat "square, then add a fixed arrow" and the point
dances around the map. For some fixed arrows it dances forever in a small area; for others it flies off to
infinity. Colour every starting point by how quickly it flew off, and the boundary between the two kinds is the
most famous picture in mathematics.

**Why sketches need it:** 43 of the site's sketches are fractals, and most of them are this idea or a relative of
it: Julia sets, the Mandelbrot set, burning ships, and their 3D cousins (see [Ray marching](raymarching.md) for how
those are drawn). Complex numbers also turn up anywhere things rotate and scale at once: waves, signals, quantum
mechanics. Inside a [shader](shaders.md), a complex number is a `vec2`, a pair of numbers.

**Where you'll see it:** Perturbation Dive (`perturbationDive.js`, the example on this page), Radian628's Julia
Hybrid (`radian628Julia.js`), Audio-Reactive Julia, Fractal Lab and many more in the Fractals category.

**How this page is laid out:** in levels, each one deeper; stop wherever you like. Level 1 is complex numbers and
the escape-time rule, worked by hand. Level 2 is the maths: why 2 is the point of no return, where the smooth
colours come from, and the perturbation trick. Level 3 is measurements: what happens to a deep zoom with and
without the trick. Level 4 is every constant in `perturbationDive.js`. Every number was worked out by running the
sketch's own functions, and `tests/fractals.test.mjs` checks them again on every change.

## Level 1: complex numbers, and the rule

### Two numbers that act as one

A complex number has two parts: how far across (the *real part*) and how far up (the *imaginary part*). It's
written like 3 + 2i: 3 across, 2 up. The letter i marks the "up" part. The one new rule is what happens when you
multiply up by up: **i × i = −1**. In map terms: i is the arrow pointing straight north (length 1, a quarter turn
from east); multiplying by it turns any arrow a quarter turn anticlockwise; doing that twice turns it half way
round, to point west, which is −1.

Multiplying two complex numbers, written out:

(a + bi) × (c + di) = ac + adi + bci + bd i² = (ac − bd) + (ad + bc)i

In a shader, with the two parts stored as `.x` and `.y`, that is the `cMul` function in Radian628's Julia Hybrid:

```js
    vec2 cMul(vec2 a, vec2 b) {
      return vec2(a.x * b.x - a.y * b.y, a.x * b.y + a.y * b.x);
    }
```

**Worked example.** Square 1 + i (one across, one up: an arrow at 45°, of length √2 = 1.414):

(1 + i) × (1 + i) = (1 × 1 − 1 × 1) + (1 × 1 + 1 × 1)i = 0 + 2i

The answer, 2i, points straight up: 90°, twice 45°. Its length is 2, which is 1.414 × 1.414. **Multiplying
multiplies the lengths and adds the angles.** That is the whole secret of the pictures below: squaring doubles the
angle and squares the length, so a point inside distance 1 shrinks towards the middle and a point outside it is
flung away, and everything in between twists.

### The escape-time rule

Pick a point c on the map. Start at z = 0 and repeat:

**z → z² + c** (square the current point, then add c)

and watch whether z stays near the middle or runs away. Six starting points, worked out (each pair is (across, up)):

| c | z after steps 1, 2, 3, 4, … | What happens |
|---|---|---|
| −1 | −1, 0, −1, 0, −1, … | stays: it loops between two points forever |
| 1 | 1, 2, 5, 26, 677, 458,330, … | escapes, fast |
| i | i, −1 + i, −i, −1 + i, −i, … | stays: it loops |
| 0.25 | 0.25, 0.3125, 0.3477, 0.3709, 0.3875, … | stays: creeps up towards 0.5 and never passes it |
| 0.3 | 0.3, 0.39, 0.4521, 0.5044, 0.5544, … | escapes, slowly (past 2 at step 12) |
| 0.5 | 0.5, 0.75, 1.0625, 1.6289, 3.1533, 10.44, … | escapes: past 2 at step 5 |

The **Mandelbrot set** is all the points c whose z stays near the middle forever (−1, i and 0.25 are in it; 1, 0.3
and 0.5 are not). The picture colours each point outside the set by how many steps its z took to escape: the
*escape time*. Points that escape slowly, like 0.3, lie close to the set's edge, so the colours crowd into bands
that outline the edge in ever finer detail.

A **Julia set** uses the same rule the other way round: fix c, and let the starting z vary across the screen.
Radian628's Julia Hybrid does that, with c set by its sliders (−0.55 + 0.58i to start).

## Level 2: why it works (the maths)

### Why 2 is the point of no return

The sketches stop as soon as z gets far enough out, and call that "escaped". Is that safe: could a point that got
that far still come back? No, and 2 is the distance that proves it. Suppose c is within 2 of the middle (every
point of the set is) and z has got further out than 2. Squaring makes the length |z|², and adding c can pull it
back by at most |c|, which is at most 2. So the new length is at least |z|² − 2. Since |z| > 2, that is more than
|z| (because |z|² − |z| − 2 = (|z| − 2)(|z| + 1) is more than 0). So each step lands further out than the last, by
a gap that keeps growing: once past 2, gone for good. (And if c itself is further out than 2, z passes 2 at the
very first step.) The sketches use a much larger cut-off, 4 or 10⁶ on the squared length, for smoother colours
(next section); any number past 2 gives the same verdict.

### Smooth colours: counting steps in fractions

Counting whole steps gives stripes of flat colour. Near c = 0.3, with the sketch's cut-off (a squared length of
10⁶, so a length of 1,000), five nearby points take 16, 14, 13, 13 and 12 steps (c = 0.30, 0.31, 0.32, 0.33, 0.34):
the count jumps and sticks. The sketches use a *smooth* count instead:

ν = n + 1 − log₂(log |z|)

In words: once z is far out, each step roughly squares its length, so log |z| doubles every step, and log₂ of it
goes up by exactly 1 per step. The term log₂(log |z|) measures how far *past* the cut-off this point's z had
already flown when it was caught: a point caught barely over the line had a later "true" escape, one caught far over
it an earlier one. Subtracting it turns the whole-step count into a smooth one. For the same five points (cut-off
10⁶ on the squared length), ν = 13.289, 12.087, 11.156, 10.407 and 9.789: it falls smoothly where n jumped. And it
hardly depends on the cut-off: with 4 instead of 10⁶, ν for c = 0.30 is 13.348 instead of 13.289, although the whole
step count there is 12 instead of 16.

### Running out of digits

A graphics chip stores each number in 32 bits, about 7 significant digits. Near −1.25558 (where the sketch dives)
the gap between two numbers the chip can store is about 0.0000001. Zoom in until the screen is narrower than that,
and neighbouring pixels' c values round to the *same* number: they all get the same colour. Level 3 measures it.
Even 64-bit numbers (about 16 digits) give up near a width of 10⁻¹³. The sketch goes to 10⁻³⁰.

### The perturbation trick

Instead of iterating every pixel's own c, iterate one carefully chosen point c₀ exactly (in JavaScript, with
64-bit numbers, before anything is drawn), and call its path Z₀, Z₁, Z₂, … Then for each pixel, with c = c₀ + δc
(δ, "delta", means "a small difference"), track only how far its own path z is from the reference: δₙ = zₙ − Zₙ.
The rule for δ comes from subtracting one rule from the other:

z_{n+1} = (Zₙ + δₙ)² + c₀ + δc = Zₙ² + 2Zₙδₙ + δₙ² + c₀ + δc, and Z_{n+1} = Zₙ² + c₀, so

**δ_{n+1} = 2Zₙδₙ + δₙ² + δc**

Nothing has been approximated: it is the same rule, rearranged. What changed is the *sizes*. δc is about the size of
the screen, 10⁻³⁰ at the bottom of the dive, and 32-bit numbers can hold sizes down to 10⁻³⁸ with their full 7
digits. Only Z needed many digits, and Z is computed once, outside the chip. Each pixel's own arithmetic stays
small and accurate.

One snag: if a pixel's z comes closer to 0 than its δ is big, the reference is a poor guide from then on. The fix
(*rebasing*, Zhuoran, 2021) is to restart: start the reference over at Z₀ = 0, and carry the pixel's whole z as its
new δ.

### The point it dives to, and why the picture repeats

The sketch dives towards c₀ ≈ −1.25558 + 0.40204i, a *Misiurewicz point*: a c whose path from 0 doesn't escape and
doesn't settle down slowly, but lands exactly on a loop after a few steps. Its path (each pair is across, up):

| n | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|---|
| across | 0 | −1.25558 | 0.15927 | −1.59933 | 1.25879 | 0.25879 | −1.25879 | 0.25879 |
| up | 0 | 0.40204 | −0.60755 | 0.20851 | −0.26492 | −0.26492 | 0.26492 | −0.26492 |

Z₇ = Z₅: from step 5 on, it alternates between two points forever (the computed difference is 4.7 × 10⁻¹⁵, the
size of 64-bit rounding). So the reference table needs only eight entries, and the sketch's loop wraps from 7 back
to 5 forever: the reference never runs out, however deep the dive.

Near such a point, the set repeats itself (Tan Lei, 1990). The repeat factor is the loop's *multiplier*: how much the
loop's two steps together stretch and turn a small difference. Each step z → z² + c multiplies a small difference by
2z (the slope, see [Derivatives](derivative.md)), so two steps multiply it by 2Z₅ × 2Z₆ = 4Z₅Z₆ ≈ **1.906, turned
by 122.4°**. Zoom in 1.906 times and turn 122.4°, and you see the same picture again. Going 30 powers of ten deep is
107 of those repeats. The **co-rotate** switch turns the camera with them, and deep down the picture stands still
while the numbers fall.

## Level 3: measured

### With and without the trick

400 pixels across one row of the screen, near the dive's target, at four zoom widths. The true escape counts come
from 64-bit arithmetic (good to about 10⁻¹³). The other two columns emulate the graphics chip's 32-bit numbers,
rounding after every operation:

| Screen width | Different c values 32 bits can tell apart | Plain 32-bit: pixels right | Perturbation, 32-bit: pixels right |
|---|---|---|---|
| 3.2 × 10⁻³ | 400 of 400 | 398 | 400 |
| 3.2 × 10⁻⁵ | 269 of 400 | 351 | 400 |
| 3.2 × 10⁻⁷ | 3 of 400 | 87 | 400 |
| 3.2 × 10⁻⁹ | 1 of 400 | 74 | 400 |

At a width of 3.2 × 10⁻⁷ the chip can only tell 3 values of c apart across the whole row, so the plain method
paints three flat blocks and gets 87 pixels right, by luck. With perturbation, all 400 match the true picture,
using exactly the same 32-bit numbers. The sketch keeps going for another 17 powers of ten past where 64-bit
numbers would fail.

### How many steps a pixel needs

Deeper means more steps before a pixel's escape is decided. The sketch's allowance grows by the same amount for
each power of ten (because each 1.906× zoom costs the same two extra steps of the loop):

| Depth (powers of ten zoomed) | 0 | 10 | 20 | 30 |
|---|---|---|---|---|
| Steps allowed per pixel | 141 | 255 | 370 | 484 |

Four samples per pixel at 484 steps, three complex multiplications a step: about 5,800 for every pixel, 60 times
a second.

### How deep is 30 powers of ten?

If the whole Mandelbrot set were as wide as the observable universe (8.8 × 10²⁶ m), the screen at the bottom of the
dive would be 8.8 × 10⁻⁴ m wide: under a millimetre, a grain of sand. The caption says so.

## Level 4: the code, every constant

From `src/sketches/perturbationDive.js`.

```js
const K = 5;
const P = 2;
```

- The target's path lands on its loop after K = 5 steps, and the loop is P = 2 steps long (Z₇ = Z₅).

```js
export const C0 = misiurewicz([-1.2555819767538616, 0.4020388592658135]);
```

- The target, polished by Newton's method (a "refine a guess" loop) every time the sketch loads, until the step is
  smaller than 10⁻¹⁷. The guess is already the answer to 16 digits; the polishing makes the loop exact.

```js
const DIVE = 60;          // seconds going down
const HOLD = 6;
const E_MAX = 30;         // decades
const W0 = 3.2;           // starting width
```

- 60 seconds down, 6 held at the bottom, and the rest of the 76-second loop (10 s) back up. The screen starts 3.2
  wide, enough for the whole set, and ends 3.2 × 10⁻³⁰ wide.

```js
      iters: Math.min(1400, Math.round(140 + 1.6 * P * Math.log(4 / width) / Math.log(LAM_ABS))),
```

- The step allowance of level 3: 140, plus 1.6 × 2 steps for every 1.906× zoom. Capped at 1,400, the shader's own
  loop limit.

```js
        d = 2.0 * cmul(Z, d) + cmul(d, d) + dc;
        m++;
        if (m == ${K + P}) m = ${K};
```

- The perturbation rule, line for line, then the reference index stepping on, wrapping from 7 back to 5: the loop.

```js
        if (dot(z, z) > 1e6) { escaped = true; break; }
        if (dot(z, z) < dot(d, d)) { d = z; m = 0; }   // rebase
```

- Escape when the squared length passes 10⁶ (length 1,000: far past 2, for accurate smooth colours). Rebase when
  the pixel's z is closer to 0 than its δ is long.

```js
      float nu = float(n) + 1.0 - log2(log(r));
      float de = r * log(r) / length(D);                // distance to the set, in pixels
```

- The smooth count ν of level 2, and an estimate of each pixel's distance to the set. Pixels very close to the set
  (small `de`) are mixed towards warm white: the glowing filaments.

```js
      vec3 col = sampleAt(p + vec2(-0.25, -0.125)) + sampleAt(p + vec2(0.125, -0.25))
               + sampleAt(p + vec2(0.25, 0.125)) + sampleAt(p + vec2(-0.125, 0.25));
```

- Four samples inside each pixel, at a slightly rotated square of positions, averaged: it smooths jagged edges
  (see [Sampling and aliasing](sampling-and-aliasing.md)).

## What it is not

- **Not random.** Every pixel's colour is fixed by its c; the same zoom gives the same picture every time.
- **Not drawn from stored pictures.** Nothing at the bottom of the dive was prepared in advance: each frame is
  worked out from the rule.
- **Not approximate.** Perturbation is the exact rule rearranged; the measurements above show it reproducing the
  64-bit picture pixel for pixel where 64-bit numbers still work.

## Try this

- In Perturbation Dive, switch **co-rotate** on and watch the bottom half of the dive: the picture stops turning
  and stops changing, while the width shrinks by a power of ten every couple of seconds.
- In Radian628's Julia Hybrid, set **warpAmt** to 0 for a plain Julia set, then move **cReal** and **cImag** a
  little at a time: the set breaks into dust when c leaves the Mandelbrot set.

**Related:** [Shaders: two questions](shaders.md) · [GLSL basics](glsl-basics.md) · [Derivatives](derivative.md) ·
[Ray marching](raymarching.md) · [Sampling and aliasing](sampling-and-aliasing.md) · [Lyapunov
exponents](lyapunov-exponents.md)
