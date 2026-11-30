---
summary: A deep-sea wave cut open: every bit of water goes round in a circle, and long waves outrun short ones.
added: 2026-11-30
---

# Ocean Waves, Side On: in plain English

File: `src/sketches/oceanWaves.js` · Mode: 3d (drawn on the [2D stage](../stage-2d.md)) · Category: Waves

**What you see:** the sea cut open like an aquarium seen side-on, at dusk. The surface rolls from left to right.
Below it, rows of glowing dots each trace a small faint circle; the circles get smaller row by row, and half a
wavelength down they have nearly vanished. A rubber duck rides the surface, bobbing round a dashed circle of its
own. A 10-metre bar gives the size.

**The idea behind it:** a wave on the sea is not water travelling across the ocean. Watch any one dot: it goes
round its circle and comes back to where it started, once every wave. What travels is the *pattern*, the place
where the dots happen to be at the top of their circles. The duck shows the same thing: it moves forward on
each crest, back in each trough, and stays where it is. This picture of a wave was worked out by Franz Gerstner
in 1802 (see [Ocean waves: why the water goes round](../ocean-waves.md)).

Two things follow from gravity being the only thing that pulls the water back level:
- **The circles shrink with depth,** by the same factor for every equal step down. Half a wavelength down,
  they are 4% of the size at the surface. A submarine 100 metres down hardly feels a storm.
- **Long waves are faster.** In deep water, a wave of length λ travels at √(gλ/2π): 60-metre waves at 9.7
  metres a second, 200-metre swell at 17.7. That is why, after a distant storm, the long smooth swell arrives on
  a beach first and the choppier short waves later. Waves whose speed depends on their length are called
  *dispersive*.

**Where the data comes from:** no data: the formulas for a Gerstner wave and for deep-water waves, with g = 9.81
m/s², the strength of gravity at the Earth's surface.

**How it's built:**
- `gerstner()` says where the water that rests at a spot (x₀ across, z₀ deep) is at any time.
- The surface is the water that rests at z₀ = 0, worked out at 600 points across the whole screen and joined
  up; the sea below it is filled with a deepening blue.
- Six rows of dots, from the surface down to half a wavelength, show the circles.
- The duck rides the bit of water that rests 1.1 wavelengths from the left, tilted to follow the slope of the
  surface under it.
- The picture is to scale in both directions, so the wave's shape is its true shape.

## The equation

- **x = x₀ − A e^(kz₀) sin(kx₀ − ωt), z = z₀ + A e^(kz₀) cos(kx₀ − ωt):** where a bit of water is. The sine and
  cosine together make a circle; A e^(kz₀) is its radius, which shrinks as z₀ goes deeper (more negative).
  k = 2π/λ says how tightly the waves are packed.
- **ω² = gk ⇒ c = √(gλ/2π):** the deep-water rule linking how fast the water circles (ω) to the wavelength, and
  the speed of the waves that follows from it.
- **λ, T, kA:** the wavelength, the time between crests (the period), and the steepness.

## A tour of the file

The whole wave, in `gerstner()`:

```js
const k = (2 * Math.PI) / lambda, w = Math.sqrt(G * k), A = kA / k;
const r = A * Math.exp(k * z0), ph = k * x0 - w * t;
return { x: x0 - r * Math.sin(ph), z: z0 + r * Math.cos(ph), r };
```

- The first line turns the wavelength into k, uses ω² = gk for ω (`w`), and turns the steepness slider into the
  surface circle's radius A.
- `r` is the radius at depth z0: `Math.exp(k * z0)` is less than 1 below the surface, because z0 is negative.
- `ph` is where on its circle this bit of water is now. Bits further along (bigger x0) are further behind, and
  that delay, spread out across the sea, is the wave.

The duck's tilt:

```js
const tilt = Math.atan2(-(dq.z - dp.z), dq.x - dp.x), size = Math.max(14, Math.min(30, s * 3));
```

- `dp` is the duck's bit of water and `dq` the bit half a metre further along; the angle between them is the
  slope of the surface, and the duck leans with it.

## Numbers worth knowing

Checked by running `gerstner()` and `waveSpeed()` in Node:

- **9.68 m/s:** the speed of 60-metre waves, and the crest really does move that fast across the picture
  (measured: 9.68 metres a second).
- **6.2 seconds:** between crests for 60-metre waves; a dot is back exactly where it started after that long.
- **17.7 m/s, 11.3 s:** the same for 200-metre ocean swell.
- **4.3%:** the size of the circles half a wavelength down (e^(−π)), compared with the surface.
- **1/7:** real waves break when they are about a seventh as high as they are long (Michell, 1893), which is a
  steepness kA of about 0.44. Gerstner's formula keeps going to kA = 1, where the crest becomes a sharp point.

**Try this:** move the **wavelength** slider to **200**: the wave is longer and the equation says 17.7 m/s and
11.3 s between crests, but the picture is rescaled to fit two wavelengths, so it looks the same shape, only
slower to roll past. Then move **steepness** past **0.44**: the caption warns that a real wave would have broken;
at **0.95** the crests are sharp spikes and the troughs wide and flat.

**Words on this page:** [wavelength](../glossary.md#wavelength), [dispersion](../glossary.md#dispersion),
[Gerstner wave](../glossary.md#gerstner-wave), [deep-water wave](../glossary.md#deep-water-wave)
