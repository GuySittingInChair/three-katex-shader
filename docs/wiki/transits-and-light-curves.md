---
summary: How a shadow crossing a star makes a dip in its brightness, how deep the dip is, and how SIGNAL / ORIGIN works dips out from 3D objects.
added: 2026-11-30
tags: astronomy
---

# Transits and light curves: shadows crossing a star

**In one sentence:** when something passes between us and a star, it blocks some of the star's light, and the
share of light it blocks tells us how big it is compared with the star.

**Picture it:** a moth flying in front of a distant streetlight. You can't see the moth, but you notice the
light flicker. A big moth makes a bigger flicker; a moth that flies past once makes one flicker; a moth
circling the lamp makes a flicker every lap. Astronomers do this with stars: the Kepler space telescope
watched about 150,000 stars for four years, measuring each one's brightness every 30 minutes, and found
thousands of planets from their flickers.

**Why sketches need it:** a **light curve** is a chart of a star's brightness over time. A crossing is called a
**transit**, and its flicker a **dip**. Most of what we know about Tabby's Star and the Random Transiter is in
their light curves, and the alien stories on [SIGNAL / ORIGIN](signal-origin.md) only work if their
structures cast dips of the right depths.

**Where you'll see it:** [SIGNAL / ORIGIN](signal-origin.md): Tabby's Star (dips up to 22 %) and the Random
Transiter (dips of 0.02 %).

## How deep is a dip?

The simple rule: dip depth = (the shadow's area) ÷ (the star's disc area). An object a tenth as wide as the
star blocks a hundredth of its light, because area grows with width × width.

- **Jupiter** crossing the Sun: about 1 %.
- **Earth** crossing the Sun: about 0.008 %, less than one part in ten thousand.
- **Tabby's Star's deepest dip:** about 22 %. A planet would have to be about half as wide as the star.

Two things make real dips more complicated:
- **The star's edge is dimmer** ([limb darkening](limb-darkening.md)), so a shadow near the edge blocks less
  light than the same shadow in the middle.
- **The shadow may not be solid.** A cloud of panels with gaps between them, or a loosely woven raft, blocks
  only part of the light behind it.

## How the page works out a dip

The star's face is cut into a grid of little squares, each with its brightness from the limb-darkening rule.
Shadows are circles. For every square, the page multiplies together how much light each shadow over it lets
through. From `src/games/signalOrigin/physics.js`:

```js
for (let k = 0; k < cells.length; k += 3) {
  const x = cells[k], y = cells[k + 1];
  let pass = 1;
  for (const o of occluders) {
    const dx = x - o.x, dy = y - o.y;
    if (dx * dx + dy * dy < o.r * o.r) pass *= 1 - o.cover;
  }
  blocked += cells[k + 2] * (1 - pass);
}
return 1 - blocked / total;
```

- Line 1: go through every square of the grid (each square is stored as three numbers: x, y, brightness).
- Line 3: start by assuming all of this square's light gets through.
- Lines 4–6: for each shadow circle, if this square is inside it (closer to its middle than its radius), let
  through only the share it doesn't block. `cover` is 1 for something solid, less for something with gaps.
- Line 8: add up the light lost from this square.
- Line 10: the share of the star's light that still reaches us.

Tiny shadows, like the Random Transiter's rafts, are smaller than one grid square, so for them the page uses
a shortcut: the shadow's share of the disc's area, times how bright the star is behind it.

## The tuning step: making the story match the data

For Tabby's Star, each clump of collectors is a chain of overlapping circles: a dense head and a thinning tail.
The page doesn't guess how much of the light each clump blocks; it searches for it. From
`src/games/signalOrigin/models.js`:

```js
let lo = 0, hi = 1;
for (let k = 0; k < 18; k++) { c.cover = (lo + hi) / 2; if (deepest() < c.depth) lo = c.cover; else hi = c.cover; }
```

- Line 1: the answer is somewhere between 0 (blocks nothing) and 1 (solid).
- Line 2: try the middle value; if the dip comes out too shallow, the answer is in the upper half, otherwise
  the lower half. Halving 18 times pins it to within about four millionths. This kind of search is called
  **bisection**.

The orange line on the chart is then calculated from those clumps, and it lands on the measured dips.

## Try this

- In `src/games/signalOrigin/systems.js`, find `{ t: 792, depth: 0.16, ...` and change `0.16` to `0.08`.
  The day-792 dip shrinks to half its depth in both the blue dots and the orange line, because the tuning
  step finds a thinner clump to match. The clump in 3D does not change size; it lets more light through.

**Related:** [Limb darkening](limb-darkening.md) · [Technosignatures](technosignatures.md) · [Six Thousand Worlds](sketches/exoplanets.md) · [SIGNAL / ORIGIN](signal-origin.md)
