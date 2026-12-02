---
summary: Recording the world in separate snapshots, and how anything faster than half the snapshot rate gets disguised as something slower; with the proof, rebuilding a wave from its samples, what extra samples per pixel buy, and every constant of the Wagon-Wheel sketch.
added: 2026-11-30
tags: math
---

# Sampling and aliasing: what snapshots miss

**In one sentence:** anything recorded as separate snapshots (video frames, audio samples, pixels) can only
faithfully capture changes slower than half the snapshot rate; anything faster is *aliased*, showing up
disguised as something slower.

**Picture it:** checking a clock only once every 55 minutes. Each time you look, the minute hand has moved a
little *backwards* (55 minutes forward looks like 5 minutes back), so you'd conclude the clock runs backwards,
slowly. Look every 60 minutes and the hand never seems to move at all. You're not wrong about what you saw; you
saw too rarely to tell the truth from its disguise.

**Why sketches need it:** every animation on this site is a series of frames, every sound a series of samples,
every picture a grid of pixels. Aliasing is why fast-spinning things look wrong on video, why fine stripes
shimmer on screens (moiré), and why shaders and audio code take care to stay under the limit.

**Where you'll see it:** [The Wagon-Wheel Effect](sketches/wagonWheel.md) (`wagonWheel.js`, the example on this
page). [Generative Synth](sketches/generativeSynth.md) and the other sound sketches produce audio as samples.
[Perturbation Dive](sketches/perturbationDive.md) takes four samples inside every pixel to smooth its edges.

**How this page is laid out:** in levels, each one deeper; stop wherever you like. Level 1 is the limit and the
disguise, worked with a wheel and a sound wave. Level 2 is why the disguise happens and why below the limit
nothing is lost (the maths). Level 3 is measurements: the wheel's frozen moments, rebuilding a wave from its
samples, and what extra samples per pixel buy. Level 4 is every constant in `wagonWheel.js`. Every number was
worked out by running code (the sketch's own functions where possible), and `tests/sampling.test.mjs` checks them
again on every change.

## Level 1: the limit, and the disguise

### The Nyquist limit

Taking F snapshots a second, a pattern repeating f times a second is recorded faithfully only if f is less than
F/2, the **Nyquist limit** (Harry Nyquist, 1928; proved in general by Claude Shannon, 1949). Above it, the
recording shows a different, slower pattern, the *alias*, at f minus the nearest whole multiple of F. At exactly
a multiple of F, the pattern looks frozen.

- CDs take 44,100 samples a second, so they can record sounds up to 22,050 Hz, a little above the highest pitch
  people hear.
- Films at 24 frames a second can show a spoked wheel faithfully only while fewer than 12 spokes pass a point
  each second.
- The cure is to remove anything too fast *before* sampling: microphones' electronics filter out sound above the
  limit, and graphics blur detail finer than a pixel (anti-aliasing).

### A wheel, worked

The Wagon-Wheel sketch films a wheel with 8 identical spokes using a camera that takes F = 6 snapshots a second.
The wheel looks the same after every eighth of a turn, so all the camera can tell is how far the nearest spoke
moved between snapshots. If the wheel turns at 0.5 turns a second, spokes pass a fixed point s = 8 × 0.5 = 4 times
a second. The nearest whole multiple of 6 to 4 is 6, so the camera shows 4 − 6 = −2 spokes a second: −2 ÷ 8 =
**−0.25 turns a second, backwards**. The real wheel turns forwards; the film says backwards, at half the speed.

| Real speed (turns a second) | 0.2 | 0.5 | 0.7 | 0.75 | 0.9 | 1.2 | 1.5 | 1.6 |
|---|---|---|---|---|---|---|---|---|
| Filmed speed | 0.2 | −0.25 | −0.05 | 0 (frozen) | 0.15 | −0.3 | 0 (frozen) | 0.1 |

Only the first is the truth. The limit, half the snapshot rate, is 3 spokes a second, which is 3 ÷ 8 = 0.375 turns
a second; anything faster comes out as some speed between −0.375 and +0.375.

### A sound wave, worked

Sound works the same way. Take 10 samples a second of a wave that goes up and down 7 times a second (7 hertz,
above the limit of 5) and of one that does 3 times a second:

| Sample number | 0 | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|---|
| 7 Hz wave | 0 | −0.9511 | 0.5878 | 0.5878 | −0.9511 | 0 |
| 3 Hz wave | 0 | 0.9511 | −0.5878 | −0.5878 | 0.9511 | 0 |
| 13 Hz wave | 0 | 0.9511 | −0.5878 | −0.5878 | 0.9511 | 0 |

The 7 Hz samples are the 3 Hz samples upside down, and the 13 Hz samples are the 3 Hz samples exactly. From the
samples alone, there is no way to tell which wave was played. A player rebuilding the sound will play 3 Hz.

## Level 2: why it works (the maths)

### Why the disguise is perfect

A wave going up and down f times a second has the value sin(2π f t) at time t. Sampled F times a second, sample
number n is taken at t = n/F, so it reads sin(2π f n / F).

- **Add F to f:** sin(2π (f + F) n / F) = sin(2π f n / F + 2π n). Adding 2π n is n whole turns, which changes
  nothing. So f and f + F give *identical* samples: 3 Hz and 13 Hz above.
- **Replace f by F − f:** sin(2π (F − f) n / F) = sin(2π n − 2π f n / F) = −sin(2π f n / F). The same samples,
  upside down: 7 Hz and 3 Hz above (7 = 10 − 3).

Combining the two, every frequency, however high, gives the same samples as one between 0 and F/2 (sometimes
upside down). That folded frequency, f minus the nearest whole multiple of F, is the alias, and the formula is the
one the sketch uses for its wheel.

### Why below the limit nothing is lost

Shannon's theorem says more: if the original contains nothing at or above F/2, the samples don't only *suggest*
the wave, they pin it down completely, and the whole wave between the samples can be rebuilt exactly. The recipe:
put a copy of the *sinc* curve, sin(πx) ÷ (πx), centred on each sample and scaled by it, and add them all up. Each
sinc curve is 1 at its own sample and 0 at every other one, so the sum passes through every sample; and the sum
contains nothing faster than F/2, so of all the waves through those samples it is the only one allowed. Level 3
tries it.

### Why pixels alias, and what extra samples do

A pixel is a snapshot in space: one colour for a small square of the picture. Taking that colour from the single
point at the pixel's centre is sampling once per pixel, so any pattern finer than two pixels per repeat (a
frequency above 0.5 cycles per pixel) is aliased: it shows up as a coarser false pattern, the *moiré* seen on
striped shirts on television. The honest colour of a pixel is the *average* over its whole square. Taking several
samples inside the pixel and averaging them estimates that average; it doesn't remove the limit, but it blurs
away most of what lies beyond it.

## Level 3: measured

### The wheel's frozen moments

In the sketch the wheel speeds up from 0 to 1.6 turns a second over 24 seconds and slows down again over the next
24 (a 48-second loop). It passes the limit, 0.375 turns a second, 5.625 seconds in. It looks frozen at 11.25 s and
22.5 s on the way up (0.75 and 1.5 turns a second: exactly one and two spokes per snapshot) and at 25.5 s and
36.75 s on the way down.

### Rebuilding a wave from its samples

The 3 Hz wave from level 1, sampled 10 times a second, rebuilt by the sinc recipe at four in-between times
(0.05 s, 0.123 s, 0.37 s and 0.71 s), using the samples from n − N to n + N around them:

| Samples used either side (N) | 10 | 100 | 1,000 |
|---|---|---|---|
| Largest error | 0.0433 | 0.00438 | 0.000438 |

Ten times more samples, ten times less error: the rebuilt wave closes in on the true one. (Perfect needs the
samples going on for ever in both directions; real audio players use a short window of samples and accept a tiny
error.)

### What four samples per pixel buy

Black-and-white stripes across a row of 200 pixels, at four stripe frequencies. For each pixel the true colour is
the share of its square that is white; the error is how far a pixel's computed colour is from it, averaged along
the row. "Four samples" uses the four positions Perturbation Dive uses (offsets of −0.25, +0.125, +0.25 and −0.125
of a pixel across).

| Stripes per pixel | 0.3 | 0.45 | 0.7 | 1.3 |
|---|---|---|---|---|
| Average error, 1 sample | 0.133 | 0.222 | 0.343 | 0.585 |
| Average error, 4 samples | 0.033 | 0.094 | 0.1 | 0.084 |

And the disguise, in pixels: the first 20 pixels of the one-sample picture (1 = white, 0 = black):

- 0.3 stripes per pixel: 11011001001101100100
- 0.7 stripes per pixel: 11011001001101100100
- 1.3 stripes per pixel: 00100110110010011011

0.7 stripes per pixel, above the limit of 0.5, comes out *identical* to 0.3 (0.7 = 1 − 0.3), and 1.3 comes out as
0.3 with black and white swapped. On screen, all three look like the same coarse pattern: moiré. Four samples per
pixel cut the error between 2.4 times (at 0.45) and 7 times (at 1.3).

## Level 4: the code, every constant

From `src/sketches/wagonWheel.js`.

```js
const SPOKES = 8;
const F = 6;                  // camera snapshots a second
```

- 8 spokes, so the wheel repeats every eighth of a turn. The camera takes 6 snapshots a second, which puts the limit
  at 3 spokes a second, 0.375 turns a second: slow enough to see the whole show (frozen, backwards, forwards) at
  speeds the screen itself can draw honestly at 60 frames a second.

```js
const PERIOD = 48;            // seconds for the wheel to speed up and slow down again
const TOP = 1.6;              // fastest, in turns a second
```

- The speed rises evenly to 1.6 turns a second and falls back over 48 seconds. 1.6 is a little past 1.5, the second
  frozen speed, so the loop shows two freezes each way.

```js
return (s - F * Math.round(s / F)) / SPOKES;
```

- The alias formula. `s` is how many spokes pass a point each second. Subtracting the nearest whole multiple of the
  snapshot rate `F` leaves what the camera can show, between −F/2 and +F/2; dividing by the number of spokes turns
  it back into turns a second. Exactly at the limit (s = 3) the rounding goes up, so the camera shows −0.375: at the
  limit, forwards and backwards look the same.

```js
    const shot = Math.floor(t * F) / F;                    // the time of the camera's latest snapshot
```

- The camera's view holds each snapshot until the next one: the time is rounded down to the last multiple of 1/6
  of a second.

## Try this

- Next time you watch a video of a car or a helicopter, watch the wheels or rotor as it speeds up: they slow,
  stop, and run backwards at particular speeds. Each stop is a speed where the spokes or blades move exactly one
  spacing (or a whole number of spacings) per frame.
- In The Wagon-Wheel Effect, watch the filmed wheel around 11 seconds into the loop: it slows, stops, and turns
  back, while the real wheel beside it keeps speeding up.

**Related:** [The Wagon-Wheel Effect](sketches/wagonWheel.md) · [Sine and cosine: the wave-makers](sine-and-cosine.md)
· [The frame loop: setup, update, dispose](frame-loop.md) · [Complex numbers and escape-time
fractals](complex-numbers-and-fractals.md) · [Ray marching](raymarching.md)
