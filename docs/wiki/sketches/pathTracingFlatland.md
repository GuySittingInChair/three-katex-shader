---
summary: Global illumination in a flat, two-dimensional room: rays bounce at random off red, green and white walls, and the average of many random paths finds shadows that are not black and colour that bleeds.
added: 2026-12-01
tags: math
---

# Path Tracing in Flatland: in plain English

File: `src/sketches/pathTracingFlatland.js` · Mode: 3d (drawn on the [2D stage](../stage-2d.md)) · Category: Ray Tracing

## What you see

A square room seen from the side: a red wall on the left, a green wall on the right, white floor and ceiling,
a grey box standing on the floor, and a bright panel (the lamp) on the right wall. A white dot close under the
ceiling is the camera. Four views follow one another, about a minute and a half in all.

1. **One path** (24 seconds). A ray leaves the camera, looking at one spot on the floor, in the shadow of the
   box. It bounces off the walls, fainter each time, until it finds the lamp (and the lamp flashes) or
   runs out. A new path starts every second and a half. Below the room, a bar chart shows how much light each
   of the last 16 paths brought back: most are flat grey (nothing), a few are tall and gold. A green dashed line
   is the average so far.
2. **Averaging** (24 seconds). Up to 64 paths for the same spot pile up in the room. Below, a chart has the number
   of paths *N* along the bottom (on a scale where each step is ten times more) and the average along the side.
   The gold line is the average so far. It lurches wildly at first, then settles on the green dashed line,
   the true value. A blue funnel round it shows the typical error, narrowing as *N* grows.
3. **The image** (26 seconds). The camera's whole picture, which is a single row of 96 coloured pixels (the
   room is flat, so the picture is one pixel tall). Row 1 uses one path per pixel: a grainy mess. Each row
   below has twice as many paths: 2, 4, 8, up to 512. The grain fades.
4. **More bounces** (22 seconds). The finished picture again, in six rows, each allowing more bounces: 1, 2, 3,
   4, 6, 16. Row 1 (direct light only) has black patches on the green wall and in the box's shadow. As bounces
   are allowed the black fills in and the floor beside the red wall turns red.

The numbers in the top right follow along: the light left on the path, the average and the typical error, the
paths per pixel, the bounces and the average brightness.

## The idea behind it

A shadow is not black, and a white floor next to a red wall is a little red. Both are caused by **light that has
bounced**. The older answer in computer graphics was to light each spot only by the lamps that can see it, so
anything in a lamp's shadow came out black. It looks flat and fake.

**Path tracing** is the other answer. To find the brightness of one pixel, follow a ray backwards from the
camera, and at every wall pick *one random direction* to bounce in. If the ray ever lands on the lamp, it brings
back the lamp's light, dimmed by every wall it touched along the way. If not, it brings back nothing. One path is
a poor guess; the average of many paths is right, and nothing about the method knows or cares what shape the
room is. That averaging of random tries is a [Monte Carlo](../monte-carlo.md) estimate.

The sketch answers a question people often ask: *what is the difference between ray tracing and path tracing?*
Path tracing is a kind of ray tracing. What differs is what the ray does when it hits something: classic ray
tracing sends rays to the lamps (and perhaps a mirror's reflection), while path tracing keeps bouncing at
random and so catches every bounce of light. The last view puts the two side by side: row 1, direct light
only, is what the older approach sees. [Path tracing](../path-tracing.md) explains in full.

The room is flat so that every ray can be seen. The rules are the ones a 3D path tracer follows (a few
formulas change shape; the concept page says which).

## Where the data comes from

Nothing is measured. The room, its colours and the lamp are made up:

- **Albedos** (how much light each wall bounces back): white 0.75; red wall `[0.78, 0.12, 0.1]`; green wall
  `[0.12, 0.6, 0.15]`. The lamp gives out `[10, 9.2, 7.5]` (a warm white) and keeps none of the light that lands on it.
- The red wall on one side, green on the other, white elsewhere and a lamp copies the idea of the **Cornell
  box**, the test room made at Cornell University in 1984.
- The method is James Kajiya's (*The Rendering Equation*, 1986); classic ray tracing is Turner Whitted's
  (1980).
- The weights `0.2126, 0.7152, 0.0722`, used to turn red, green and blue into one brightness, are the standard
  ones for how bright the three colours look to the eye (the ITU's Rec. 709 television standard).
- The random numbers come from a seeded generator (`rng`, see [Random numbers](../randomness.md)), so the same
  paths come up every time.

## How it's built

- The room is a list of straight wall pieces; `makeRoom` builds it. ([Path tracing: the room](../path-tracing.md))
- `radiance` follows one random path and returns the light it brings back. `nearest` finds what a ray hits,
  and `cosineAngle` picks the bounce direction. ([Path tracing: following one path](../path-tracing.md))
- `pixel` averages many paths for one pixel; `row` does it for all 96. ([Monte Carlo](../monte-carlo.md))
- The four views (`pathView`, `averageView`, `imageView`, `bounceView`) draw with the browser's flat drawing
  tools on the [2D stage](../stage-2d.md).

## A tour of the file

**The pixel it watches.** In the first two views the sketch follows one pixel, chosen so that it sees the
floor in the box's shadow:

```js
const PIXEL = 47;
```

   Pixel 47 of 96 looks at the floor between x = -0.057 and x = 0, to the left of the box. From there you
   cannot see any part of the lamp: the box is in the way. The tests check every ray from that stretch of floor
   to the lamp. With direct light only, the pixel is exactly black. With 6 bounces it is not.

**One path at a time.** In `samplePath`:

```js
const path = [], rand = rng(9000 + i);
```

   Each path is made from its own seed, `9000 + i`, so path number `i` is the same wherever and whenever it
   is asked for. `path` collects every point the ray visits, and the drawing code draws it.

**What it adds up to.** In `sampleSet`, for the averaging view, every sample is recorded and the running average
is kept as it goes:

```js
rgb.set(c, i * 3); l[i] = lum(c); acc += l[i]; run[i] = acc / (i + 1);
```

- `c` is one path's light (red, green, blue). `lum(c)` turns it into one brightness. `acc` is the running
  total; dividing it by `i + 1`, the number of paths so far, gives the average after *i + 1* paths. That is
  the gold line.
- The same function also runs 100,000 more paths of its own and keeps their average as the "true value" (the
  green dashed line). It is slightly off its own true value, by about 0.005, 1% of the value.

**How *N* grows.** In `averageView`:

```js
const N = Math.round(clamp(2 ** (Math.log2(NSAMPLES) * ease(clamp(sec / (LENGTH[1] * 0.8), 0, 1))), 1, NSAMPLES));
```

- `NSAMPLES` is 4096, which is 2 multiplied by itself 12 times, so `Math.log2(NSAMPLES)` is 12. The inside part
  slides smoothly from 0 to 1 over the first 80% of the view (about 19 seconds), and `2 ** (12 × that)` rises
  from 1 to 4096. So *N* doubles at an even rate, which is why the chart's bottom scale is logarithmic:
  each doubling takes the same time and the same width.
- Change `0.8` to `0.4` and *N* would reach 4096 in about 10 seconds, then sit there.

**Building the picture, row by row.** In `imageView`:

```js
if ((im.count & (im.count - 1)) === 0) im.rows.push({ spp: im.count, data: Float32Array.from(im.sum, (v) => v / im.count) });
```

- `im.count` is how many paths per pixel have been added so far. `im.count & (im.count - 1)` is zero only
  when the count is a power of two (1, 2, 4, 8, …: written in binary, a power of two is a single 1 followed by
  zeros, and subtracting 1 turns that 1 into 0 and the zeros into 1s, so the two have nothing in common).
- When it is, the sketch takes a snapshot: the sum of everything so far, divided by `im.count`, which is the
  average. That is one row of the waterfall: rows for 1, 2, 4, 8, 16, 32, 64, 128, 256 and 512 paths. The sum
  carries on growing, so each row is the one above it plus new paths.

**Bounces side by side.** In `bounceView`:

```js
const BOUNCE_ROWS = [1, 2, 3, 4, 6, 16];
```

   Six rows, each made with up to that many bounces and 256 paths per pixel. Each row is added every 12% of the
   view (about 2.6 seconds). The **bounces** slider does not affect this view.

**Leaving out the lamp when averaging.** The "average brightness" shown in the last view leaves out the 13 pixels
that look straight at the lamp, because the lamp is about 17 times brighter than the average of the rest and
would hide what the bounces add. The function is `wallLight`:

```js
for (let i = 0; i < n; i++) if (!LAMP_MASK[i]) { sum += lum([data[i * 3], data[i * 3 + 1], data[i * 3 + 2]]); count++; }
```

   It adds up every pixel except those on the lamp's mask and divides by how many it counted.

## Numbers worth knowing

All checked in `tests/pathTracing.test.mjs`:

- **0.46:** the true brightness of the shadow pixel with 6 bounces, from a run of 200,000 paths. Its red, green
  and blue are about 0.88, 0.36 and 0.27: red-tinted, from the red wall.
- **0:** the same pixel with direct light only (1 bounce). Exactly black.
- **About 12%:** the share of paths that find the lamp (11.5%). The other 88% bring back nothing; the rest bring
  back up to about 9.
- **1.44:** how far a single path typically is from the average, the spread σ. Dividing by √N gives the typical
  error of the average: 0.36 with 16 paths, 0.18 with 64, 0.09 with 256, 0.0225 with 4,096 (about 5% of 0.46). The
  tests measure the wobble of 500 averages at each size and find the same ratios: 4× the paths, half the error.
- **About 3,900 and 98,000:** paths needed for a 5% and a 1% error in this pixel.
- **42% and 58%:** at 16 bounces, direct light makes up 42% of the average brightness of the walls and floor
  (0.235 of 0.561); the other 58% is bounced light. By 6 bounces the picture has 0.548, within about 2% of the
  16-bounce value, and by 3 bounces 0.461 (82%).
- **0.75, 0.56, 0.42:** the light a path keeps after 1, 2 and 3 bounces off white walls.
- **2:** at the floor near the red wall (x ≈ -0.88), the red-to-green ratio goes from 1.09 (direct light, the
  lamp's own colour) to about 2.0 once bounces are allowed.
- **96 pixels, 1.67° each, 160° in all:** about three times the width of the full Moon per pixel.
- **The method is exact when it can be checked:** the tests compare it to the exact answer for a lamp over a
  floor (within the expected random error), and for a closed glowing box where the answer is the sum
  E + ρE + ρ²E + … = E ÷ (1 − ρ), with and without Russian roulette.

## Try this

- Open **Params** and set **show** to **averaging**, then drag **bounces** from 6 down to 1. At 1 the shadow
  pixel gets no direct light: the line goes flat. At 2 it is 0.24 (not black: light has bounced once), at 3 it is
  0.33 and at 6 it is 0.46. (A brief pause on each change: the sketch is re-running 100,000 paths.)
- Set **show** to **the image** and **bounces** to 16. More bounces add a little more light, but the grain at
  the top rows stays: only more paths remove grain.
- Set **exposure** to 0.1 and the dim parts nearly vanish; at 1 everything turns pale, but the floor and walls
  keep their colours.
- Set **show** to **one path** and wait for a gold path (one that finds the lamp). Count the white walls it
  bounced off on the way: each one leaves 0.75 of the light, so two white walls leave 0.75 × 0.75 = 56%. The
  panel's "light left" shows the same number when the ray reaches the lamp. (Bouncing off the red or green wall
  leaves a different share: 0.78 or 0.6 of the strongest colour.)

## Words on this page

[path tracing](../glossary.md#path-tracing) · [ray tracing](../glossary.md#ray-tracing) ·
[global illumination](../glossary.md#global-illumination) · [Monte Carlo method](../glossary.md#monte-carlo-method) ·
[albedo](../glossary.md#albedo) · [radiance](../glossary.md#radiance) · [Monte Carlo sample](../glossary.md#monte-carlo-sample) ·
[standard error](../glossary.md#standard-error) · [Russian roulette](../glossary.md#russian-roulette) ·
[Cornell box](../glossary.md#cornell-box) · [direct light](../glossary.md#direct-light) ·
[indirect light](../glossary.md#indirect-light)
