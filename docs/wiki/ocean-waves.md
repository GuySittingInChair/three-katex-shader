---
summary: Why the water in a sea wave goes round in circles instead of travelling, and why long waves outrun short ones.
added: 2026-11-30
tags: science
---

# Ocean waves: why the water goes round

**In one sentence:** in a wave on deep water each bit of water moves in a circle and ends up where it started,
the circles shrink quickly with depth, and the waves travel at a speed set by gravity and their length alone,
longer ones faster.

**Picture it:** a stadium crowd doing a Mexican wave. The wave races round the stadium, but nobody leaves their
seat: each person stands up and sits down a moment after their neighbour. The sea does the same thing, except
each bit of water, instead of standing up and sitting down, goes round in a small circle: forward and up at a
crest, back and down in a trough. A floating duck goes round with it and gets nowhere.

**Why sketches need it:** it is the simplest honest model of the sea: no splashing, no wind, only gravity pulling
the surface level and the water's inertia carrying it past level. That is enough to explain the shape of a
crest, how deep the motion reaches, and the order in which waves from a storm arrive at a coast.

**Where you'll see it:** [Ocean Waves, Side On](sketches/oceanWaves.md), the sea cut open with the circles
showing. `rippleWaves.js` and `chladniPlate.js` show waves of other kinds.

## Three facts, from one rule

The rule: water is pulled back level by gravity, and in deep water (deeper than about half a wavelength) the
bottom is too far down to matter. Out of that come:

1. **Circles that shrink with depth.** Each step of a wavelength ÷ 2π further down, the circles are about a
   third the size (they shrink by a factor of e, 2.718). Half a wavelength down they are 4% of the surface size,
   which is why the bottom of a deep ocean is calm during a storm.
2. **Long waves are faster.** The speed is √(gλ/2π), with g = 9.81 m/s² (gravity) and λ the wavelength:
   10-metre waves 4 m/s, 60-metre waves 9.7 m/s, 200-metre swell 17.7 m/s. Waves whose speed depends on their
   length are *dispersive*: a storm's waves sort themselves out on the way, longest first.
3. **Sharp crests, flat troughs.** Going round a circle forward at the top and back at the bottom bunches the
   surface at the crests and stretches it in the troughs. The steeper the wave, the sharper the crest. Real
   waves break when they reach about a seventh as tall as they are long.

The circle picture was published by Franz Gerstner in 1802; such waves are called *Gerstner* or *trochoidal*
waves (a trochoid is the curve a point on a rolling wheel traces). Graphics programmers use the same formula,
with several waves added together, to make the sea in films and games.

## What it looks like in the code

From `src/sketches/oceanWaves.js`, in `gerstner()`:

```js
const r = A * Math.exp(k * z0), ph = k * x0 - w * t;
return { x: x0 - r * Math.sin(ph), z: z0 + r * Math.cos(ph), r };
```

- `r` is the size of this bit of water's circle: the surface size `A`, shrunk by `Math.exp(k * z0)`. `z0` is
  negative below the surface, so that factor is less than 1.
- `ph` (the phase) says where on its circle the bit is: further along the sea means further behind, and time
  `t` moves everyone round together.
- The sine and cosine of the same angle trace a circle: that is the whole motion.

The speed rule, in `waveSpeed()`:

```js
export const waveSpeed = (lambda) => Math.sqrt((G * lambda) / (2 * Math.PI));
```

- c = √(gλ/2π). Four times the wavelength, twice the speed.

## Try this

- In Ocean Waves, Side On, set the **wavelength** to 15 and then 60: the equation reads 4.8 m/s, then 9.7 m/s.
  Four times the length, twice the speed.

**Related:** [Ocean Waves, Side On](sketches/oceanWaves.md) · [Sine and cosine: the wave-makers](sine-and-cosine.md)
· [Noise: randomness that looks natural](noise.md)
