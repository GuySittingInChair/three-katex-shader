---
summary: Why a star's edge looks darker and redder than its middle, and the one-line rule SIGNAL / ORIGIN uses to draw it.
added: 2026-11-30
tags: astronomy
---

# Limb darkening: why a star's edge is dimmer

**In one sentence:** a star looks darker and redder near its edge (its "limb") than in its middle, because
at the edge you see shallower, cooler gas.

**Picture it:** looking into a misty forest. Straight ahead, between the trunks, you can see a long way in.
Look off to the side at a slant and the mist piles up quickly, so you only see the nearest trees. A star has no
surface, only gas that gets thicker and hotter the deeper you go. In the middle of the disc you look straight
down and see deep, hot, bright gas. At the edge you look in at a slant, the gas piles up sooner, and you only
see the higher, cooler layers. Cooler gas is dimmer and redder (see [Blackbody colour](blackbody-colour.md)).

**Why sketches need it:** a star drawn with an even brightness looks like a flat coin. Limb darkening is what
makes a star look round. It also changes the shape of a transit dip: a shadow near the edge blocks less light
than the same shadow in the middle (see [Transits and light curves](transits-and-light-curves.md)).

**Where you'll see it:** [SIGNAL / ORIGIN](signal-origin.md): every star, and every dip calculated in its
charts.

## The rule

The simplest version, the "linear law", says: brightness = 1 − u × (1 − μ). In words:

- **μ** (the Greek letter mu) measures how straight on you are looking: 1 in the very middle of the disc,
  falling to 0 at the edge.
- **u** says how strongly the star darkens: 0 means no darkening at all, 1 means the edge goes black.
- In the middle, μ = 1, so brightness = 1. At the edge, μ = 0, so brightness = 1 − u.

For the Sun in green light u is about 0.6, so its edge is about 40 % as bright as its middle. Blue light
darkens more than red, which is why the edge also looks redder.

From `src/games/signalOrigin/physics.js`:

```js
export function limbU(T) {
  // cooler stars darken more; clamp to the range the tables cover
  const t = Math.min(1, Math.max(0, (T - 3000) / 5000));       // 0 at 3000 K, 1 at 8000 K
  const green = 0.78 - 0.3 * t;                                // ≈ 0.6 at the Sun's 5772 K
  return [green - 0.12, green, green + 0.14];                  // red, green, blue
}
export const limbIntensity = (mu, u) => 1 - u * (1 - mu);
```

- Line 3: turns the temperature into a number from 0 (a 3,000 K red dwarf) to 1 (an 8,000 K star).
- Line 4: the darkening in green light: 0.78 for the coolest stars, falling to 0.48 for the hottest. For the
  Sun it comes out at 0.61. These are rough fits to published tables (Claret, 2000), not the tables themselves.
- Line 5: red darkens a little less than green, blue a little more.
- Line 7: the linear law itself.

In the star's shader (the small program the graphics card runs for every pixel; see [Shaders](shaders.md)),
from `src/games/signalOrigin/star.js`:

```glsl
float mu = clamp(dot(n, normalize(vView)), 0.0, 1.0);
// limb darkening: brightness = 1 - u (1 - mu), one u per colour, bigger for blue
vec3 limb = 1.0 - uU * (1.0 - mu);
```

- Line 1: μ for this pixel: how directly the surface faces the camera (the `dot` of the surface's direction
  and the direction to the camera, which is 1 when they line up and 0 when they are at right angles).
- Line 3: the same rule, done for red, green and blue at once.

## Try this

- In `src/games/signalOrigin/star.js`, change `uU: { value: new THREE.Vector3(...u) },` to
  `uU: { value: new THREE.Vector3(0, 0, 0) },`. Every star turns into a flat, evenly lit disc, like a coin.
  The dips in the charts do not change: they are calculated from `limbU` in `physics.js`, not from the picture.

**Related:** [Blackbody colour](blackbody-colour.md) · [Transits and light curves](transits-and-light-curves.md)
· [Shaders](shaders.md) · [SIGNAL / ORIGIN](signal-origin.md)
