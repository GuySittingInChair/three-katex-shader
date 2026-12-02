---
summary: A 60-second dive 30 powers of ten into the Mandelbrot set on a graphics chip that keeps only 7 digits, made possible by perturbation (each pixel tracks only its tiny difference from one exact reference path), towards a point where the set repeats itself every 1.906× zoom and 122.4° turn.
added: 2026-12-02
tags: math, fractals, shaders
---

# Perturbation Dive: in plain English

File: `src/sketches/perturbationDive.js` · Mode: shader · Category: Fractals

## What you see

The Mandelbrot set, in glowing filaments and soft colour, zooming in continuously. For 60 seconds it dives, the
picture shrinking by a power of ten every two seconds or so; it holds at the bottom for 6 seconds; then it rises
back up in 10. The equation panel shows the reference path, the rule each pixel follows, the screen's width (down to
3.2 × 10⁻³⁰), how many steps each pixel is allowed, the repeat factor 1.906 at 122°, and how wide the screen would be
if the whole set were the size of the observable universe: at the bottom, a grain of sand.

## The idea behind it

Graphics chips keep about 7 significant digits per number. That runs out at a zoom width of about 10⁻⁵ near
here: neighbouring pixels round to the same point, and the picture turns into flat blocks (measured: at 3.2 × 10⁻⁷,
plain 32-bit arithmetic gets 87 pixels of a 400-pixel row right). The trick, *perturbation*, computes one reference
path exactly, before drawing, and has every pixel track only its tiny difference from it, a number that 32-bit
arithmetic holds with all 7 digits even at 10⁻³⁰ (measured: 400 of 400 right). The full story, with the maths, is
in [Complex numbers and escape-time fractals](../complex-numbers-and-fractals.md).

## Where the data comes from

Nowhere: every pixel is worked out from the rule z → z² + c, each frame.

## How it's built

- **Complex numbers** as pairs of numbers (`vec2` in the shader, two-element arrays in JavaScript), and the
  escape-time rule. → [Complex numbers and escape-time fractals](../complex-numbers-and-fractals.md)
- **One fragment shader** colours every pixel. → [Shaders: two questions](../shaders.md)
- **The reference path is handed to the shader as a tiny picture**, 8 pixels by 1, one complex number per pixel.
  → [Textures](../textures.md)
- **Four samples per pixel** for smooth edges. → [Sampling and aliasing](../sampling-and-aliasing.md)
- **A cosine palette** for the colours. → [Cosine palette](../cosine-palette.md)

## A tour of the file

**The reference path.** `orbit(c, n)` follows z → z² + c from 0 for n steps, in JavaScript's 64-bit numbers, and
also keeps how fast each step changes as c changes (`dz`), which Newton's method needs:

```js
    z = [z[0] * z[0] - z[1] * z[1] + c[0], 2 * z[0] * z[1] + c[1]];
```

That line is one complex squaring plus c, written out: (x + yi)² = (x² − y²) + 2xyi.

**The target.** `misiurewicz` polishes the guess with Newton's method until the path lands exactly on its 2-step
loop after 5 steps:

```js
export const C0 = misiurewicz([-1.2555819767538616, 0.4020388592658135]);
```

**The repeat factor.**

```js
export const LAMBDA = cmul([2 * REF[K][0], 2 * REF[K][1]], [2 * REF[K + 1][0], 2 * REF[K + 1][1]]);
```

2Z₅ × 2Z₆: how much the loop's two steps stretch and turn a small difference. Its size is 1.906 and its angle 122.4°:
zoom by that much and turn by that angle, and the picture repeats.

**The dive.** `motion` turns the time into a depth `E` (0 to 30 powers of ten, eased in and out) and a screen width
`W0 × 10^−E`.

**Each pixel**, in the shader's `sampleAt`: its offset from the screen centre, turned and scaled, is its δc; then
the loop follows the perturbation rule, wraps the reference index from 7 back to 5, stops when the pixel escapes,
and rebases when the reference stops being a good guide:

```js
        d = 2.0 * cmul(Z, d) + cmul(d, d) + dc;
```

**Colour.** A smooth escape count picks a colour from the palette; an estimate of the distance to the set adds the
white glow along the filaments; a light direction gives a slight embossed look.

## Numbers worth knowing

- **30 powers of ten:** the depth of the dive; the screen ends 3.2 × 10⁻³⁰ wide.
- **About 7 digits:** what the graphics chip keeps per number; plain arithmetic fails near a width of 10⁻⁵.
- **87 vs 400:** pixels right, out of a 400-pixel row at width 3.2 × 10⁻⁷, without and with perturbation.
- **1.906 and 122.4°:** zoom and turn that bring the same picture back; 107 repeats make the whole dive.
- **484:** steps allowed per pixel at the bottom (141 at the top).
- **A grain of sand:** the screen, if the set were as wide as the observable universe.

## Words on this page

[complex number](../glossary.md#complex-number) · [Mandelbrot set](../glossary.md#mandelbrot-set) ·
[perturbation](../glossary.md#perturbation) · [Misiurewicz point](../glossary.md#misiurewicz-point) ·
[escape time](../glossary.md#escape-time)
