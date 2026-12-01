---
summary: Why a star's temperature alone decides its colour, and how SIGNAL / ORIGIN calculates that colour instead of picking it.
added: 2026-11-30
tags: astronomy
---

# Blackbody colour: a star's colour comes from its temperature

**In one sentence:** anything hot glows, and the colour of that glow depends only on how hot it is, so a star's
colour can be calculated from its temperature.

**Picture it:** a poker left in a fire. At first it glows a dull red, then orange, then yellow-white as it gets
hotter. You could tell how hot it is from across the room by its colour alone. Stars work the same way. A
"blackbody" is the physicist's name for a perfect glower: something that gives off light only because it is
hot, not because it reflects anything. Stars are close to perfect blackbodies.

**Why sketches need it:** if you pick a star's colour by eye, it tends to come out wrong: red dwarfs drawn
tomato-red, the Sun drawn yellow. Calculated properly, red dwarfs are orange and the Sun is very nearly white
(it looks yellow from the ground because the air scatters some of its blue away, which is also why the sky is
blue).

**Where you'll see it:** [SIGNAL / ORIGIN](signal-origin.md), where every star's colour, and the colour of
its light on the structures around it, comes from this calculation. The faint background stars use it too.

## Two steps: how much of each colour, then what the eye makes of it

**Step 1, Planck's law** (Max Planck, 1900): for a surface at a given temperature, how much light it gives
off at each wavelength. A wavelength is the length of one light wave: about 400 billionths of a metre
(nanometres) for violet, 700 for deep red. Hotter surfaces give off more light at every wavelength, and their
peak moves towards blue.

From `src/games/signalOrigin/physics.js`:

```js
export function planck(lam, T) {
  return (2 * H * C * C) / lam ** 5 / Math.expm1((H * C) / (lam * KB * T));
}
```

- Line 1: `lam` is the wavelength in metres, `T` the temperature in kelvin (degrees above absolute zero;
  the Sun's surface is about 5,772 K).
- Line 2: Planck's formula. `H`, `C` and `KB` are three fixed numbers of nature (Planck's constant, the
  speed of light, Boltzmann's constant). You don't need to follow the formula: what matters is that its
  answer depends only on the wavelength and the temperature.

**Step 2, the eye's response.** Your eye has three kinds of colour sensor, roughly for red, green and blue,
each sensitive to a spread of wavelengths. In 1931 the CIE (an international lighting commission) measured
those spreads; the page uses a fit to their curves made of a few bell shapes (Wyman, Sloan and Shirley,
2013). Adding up Planck's light across the visible wavelengths, weighted by each sensor, gives the colour the
eye sees:

```js
export function blackbodyRGB(T) {
  let X = 0, Y = 0, Z = 0;
  for (let nm = 380; nm <= 780; nm += 5) {
    const p = planck(nm * 1e-9, T), [x, y, z] = cie(nm);
    X += p * x; Y += p * y; Z += p * z;
  }
```

- Line 3: walk across the visible band, from 380 nm (violet) to 780 nm (deep red), in steps of 5 nm.
- Line 4: at each step, how much light the star gives off there (`p`) and how strongly each of the three
  sensors responds to that wavelength (`x`, `y`, `z`).
- Line 5: add each sensor's share to its running total.

After the loop, a fixed recipe turns those three totals into the red, green and blue of a screen, and the
brightest of the three is set to 1, so only the colour is kept, not the brightness.

## What the numbers come out as

| Star | Temperature | Screen colour (out of 255) |
|---|---|---|
| A red dwarf (Hephaistos candidate 1) | 3,300 K | 255, 138, 55: orange |
| Ostra (invented) | 4,800 K | 255, 197, 148: pale orange |
| A star a little hotter than the Sun | 6,000 K | 255, 230, 223: warm white |
| Tabby's Star | 6,750 K | 243, 234, 255: white with a hint of blue |

## Try this

- In `src/games/signalOrigin/systems.js`, find Hephaistos candidate 1's line `star: { T: 3300, ...` and
  change `3300` to `6000`. The star turns warm white (255, 230, 223 instead of 255, 138, 55), and the light
  falling on its shell turns white with it, because the structures are lit by the star's own colour.

**Related:** [Limb darkening](limb-darkening.md) · [RGB: how screens make colour](rgb.md) · [Colour
scales](colour-scales.md) · [SIGNAL / ORIGIN](signal-origin.md)
