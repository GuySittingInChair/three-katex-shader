---
summary: A made-up planet's geology drawn by one shader: drifting plates, dark faults, cracks, pressure pulses and worn strata.
added: 2026-11-29
---

# The Fractured Atlas: in plain English

File: `src/sketches/fracturedAtlas.js` · Mode: shader · Category: Procedural Textures

**What you see:** a map of rock seen from above, like a geologist's atlas of a planet that doesn't exist. The
ground is broken into plates, roughly 40 of them across the screen, with dark seams between them. The plates
creep about, swelling and shrinking. Fine cracks fork off the seams, worn channels run across the plates, and
faint pulses of light travel along the edges. Four colour schemes: deep-sea teal, oxidised copper, glacier
blue-white and ember red.

**The idea behind it:** none of this is simulated. It is a picture built from a few kinds of shaped randomness,
layered on top of each other until it reads as geology:

- **Plates** are [Voronoi cells](../voronoi.md): scatter dots, give every spot to its nearest dot.
- **The faults** between them are the spots where the nearest two dots are about equally far.
- **Bent coastlines** come from [domain warping](../glossary.md#domain-warping): before asking "which plate am I
  on?", each spot is pushed sideways by slow [noise](../noise.md), so the straight Voronoi edges come out
  wiggly.
- **Cracks** are [ridged noise](../glossary.md#ridged-noise): noise folded so its middle values become sharp
  lines.
- **Strata** are heights cut into steps, like the contour bands on a hiking map.

**Where the data comes from:** nowhere; it is all made up. The sketch is adapted from a shader called *Vesper —
The Fractured Atlas* that the owner brought in.

**How it's built:** one [shader](../shaders.md) (a program the graphics chip runs for every pixel at once). Its
sliders reach it as [uniforms](../uniforms.md).

## What changed from the original

- **The speed slider works.** The original read its time from a number called `uClock` that nothing ever set,
  so the picture stood still. Now the sketch's motion clock drives it, which also means pausing, scrubbing and
  recording work.
- **All 8 detail levels are used.** The noise loop stopped at 6 layers even when the *detail* slider said 7 or 8.
- **The equation is shorter per line**, so it fits a phone, and it names the palette and shows the time.

## The equation

In words, top to bottom: bend the page; find the nearest and second-nearest plate centres; their difference B
is 0 on a fault; stress is strongest near faults and pulses in time; cracks are ridged noise, kept near faults;
the colour comes from all of those together.

- **q = x + a F₁ + b F₂**: the bent position. x is where the pixel really is; F₁ and F₂ are the two slow noise
  pushes (currents, then a finer shear); a and b come from the *warp* slider.
- **V₁, V₂**: distance to the nearest and second-nearest plate centre.
- **B = V₂ − V₁**: how far from a fault. 0 on one.
- **e^(−kB)**: a number that is 1 on a fault and fades fast as you move away from it. Multiplying anything by it
  keeps that thing near the faults.
- The last line: the palette's name and how many seconds the plates have been drifting.

## A tour of the file

Time comes from the sketch's motion clock, which already runs faster or slower with the *speed* slider:

```js
motion(t) {
  return { clock: t };
},
```

and every frame it, and every slider, is handed to the shader:

```js
u.uClock.value = ctx.motion?.clock ?? ctx.time;
for (const k of KNOBS) u[uName(k)].value = ctx.params[k];
```

- `KNOBS` is the list of slider names; `uName` turns `warp` into `uWarp`, the name the shader uses.

**1. Bend the page.** Two layers of slow noise push each spot sideways:

```glsl
vec2 q = p + current * uWarp * 1.65;
```

- `p` is the pixel's position, `current` a push made of two noise readings (one for left-right, one for
  up-down), and `uWarp` the *warp* slider. At 0 nothing is pushed.

**2. Find the plates.** See [Voronoi cells](../voronoi.md) for how `plates()` works inside.

```glsl
vec2 ds = plates(q * 1.12, cellId, local);
float boundary = ds.y - ds.x;
```

- `ds` holds the two distances, nearest (`ds.x`) and second-nearest (`ds.y`); `boundary` is B.
- `cellId` comes back too: which plate this pixel is on, so each plate can get its own tint and its own pulse.

**3. Pressure pulses** run round each plate's edge:

```glsl
float pressureBand = exp(-boundary * (13.0 + 18.0 * uPressure));
```

- `exp(-boundary * …)` is the e^(−kB) of the equation: 1 on a fault, fading inward. With *pressure* at its
  default 0.65, k is about 25, so the glow has faded to a third by B = 0.04, a thin line.

**4. Cracks and branches.**

```glsl
float cracks = smoothstep(0.48, 0.88, fractureRidge) * crackMask * uFracture;
```

- `fractureRidge` is ridged noise: sharp lines where the noise passes its middle value.
- `smoothstep(0.48, 0.88, …)` keeps only the sharpest part of those lines (see
  [smoothstep](../glossary.md#smoothstep)).
- `crackMask` is another e^(−kB), so cracks gather near faults and die out in the middle of plates.

**5. Strata.** A height is made from everything so far, then cut into steps:

```glsl
float banded = floor(elevation * 11.0) / 10.0;
```

- `floor` rounds down, so a smooth height from 0 to 1 becomes 11 flat steps: layers of rock rather than a
  smooth slope. The step number then picks a colour from the palette.

**6. Light.** The sketch reads the noise a tiny distance left, right, above and below the pixel, works out which
way the ground tilts (its [normal](../glossary.md#normal)) and lights it from the upper left. Then a darker rim
([vignette](../glossary.md#vignette)) and a film-like speckle (*grain*).

## Numbers worth knowing

- **About 40 plates** on a wide screen at the default *scale* of 2.2: the screen's height spans about 4.9 plate
  squares. Scale doubles the number of squares across, so doubling it to 4.4 gives about four times as many
  plates, each a quarter the size.
- **9 dots checked per pixel** for the plates, however many plates there are.
- **About 15 noise stacks per pixel**, each 5 layers deep at the default *detail* (75 noise readings), every frame.
  At *detail* 8 that becomes 120: finer, and slower on a weak phone.
- **11 strata**, and 17 thin contour lines across the full height range.

## Words on this page

[Voronoi cells](../glossary.md#voronoi-cells), [domain warping](../glossary.md#domain-warping), [noise](../glossary.md#noise), [fbm](../glossary.md#fbm), [octave](../glossary.md#octave), [ridged noise](../glossary.md#ridged-noise), [strata](../glossary.md#strata), [hash](../glossary.md#hash), [uniform](../glossary.md#uniform), [smoothstep](../glossary.md#smoothstep), [normal](../glossary.md#normal), [vignette](../glossary.md#vignette)
