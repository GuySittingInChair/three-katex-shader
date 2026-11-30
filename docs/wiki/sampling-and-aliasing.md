---
summary: Recording the world in separate snapshots, and how anything faster than half the snapshot rate gets disguised as something slower.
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

**Where you'll see it:** [The Wagon-Wheel Effect](sketches/wagonWheel.md). [Generative Synth](sketches/generativeSynth.md)
and the other sound sketches produce audio as samples.

## The Nyquist limit

Taking F snapshots a second, a pattern repeating f times a second is recorded faithfully only if f is less than
F/2, the **Nyquist limit** (Harry Nyquist, 1928; proved in general by Claude Shannon, 1949). Above it, the
recording shows a different, slower pattern, the *alias*, at f minus the nearest whole multiple of F. At exactly
a multiple of F, the pattern looks frozen.

- CDs take 44,100 samples a second, so they can record sounds up to 22,050 Hz, a little above the highest pitch people hear.
- Films at 24 frames a second can show a spoked wheel faithfully only while fewer than 12 spokes pass a point
  each second.
- The cure is to remove anything too fast *before* sampling: microphones' electronics filter out sound above the
  limit, and graphics blur detail finer than a pixel (anti-aliasing).

## What it looks like in the code

From `src/sketches/wagonWheel.js`, the alias formula:

```js
return (s - F * Math.round(s / F)) / SPOKES;
```

- `s` is how many spokes pass a point each second. Subtracting the nearest whole multiple of the snapshot rate
  `F` leaves what the camera can show, between −F/2 and +F/2; dividing by the number of spokes turns it back into
  turns a second.

## Try this

- Next time you watch a video of a car or a helicopter, watch the wheels or rotor as it speeds up: they slow,
  stop, and run backwards at particular speeds. Each stop is a speed where the spokes or blades move exactly one
  spacing (or a whole number of spacings) per frame.

**Related:** [The Wagon-Wheel Effect](sketches/wagonWheel.md) · [Sine and cosine: the wave-makers](sine-and-cosine.md)
· [The frame loop: setup, update, dispose](frame-loop.md)
