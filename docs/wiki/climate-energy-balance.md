---
summary: A planet's temperature as a balance of sunlight in and heat out, and how reflective ice can make it tip.
added: 2026-11-30
tags: science
---

# Climate: the energy balance

**In one sentence:** a planet warms or cools until the energy it absorbs from sunlight equals the energy it
radiates away as heat, and that one balance already explains Earth's average temperature, the greenhouse effect
and climate tipping points.

**Picture it:** a bath with the tap running and the plug half out. The water level rises until water drains out
as fast as it pours in, then holds steady. Turn the tap up, or push the plug in further, and it settles at a new
level. For a planet, the tap is sunlight, and the drain is heat radiated to space. The greenhouse effect is the
plug: it slows the drain, so the level, the temperature, settles higher.

**Why sketches need it:** it is the starting point of every climate model, from a line on a napkin to the
supercomputer models behind climate reports, and it shows in a few lines why feedbacks (things that amplify a
change) matter so much.

**Where you'll see it:** [Snowball Earth](sketches/snowballEarth.md). [The Sun](sketches/sunCycle.md) shows the
source of the energy.

## The balance

- **In:** the Sun delivers 1,361 watts on every square metre facing it at Earth's distance. Averaged over the
  whole spinning globe (four times the area of its shadow) that is about 340, and Earth reflects about 30% of it
  straight back (its *albedo*), leaving about 238.
- **Out:** a warm body radiates heat in proportion to the fourth power of its temperature (the
  *Stefan–Boltzmann law*, σT⁴). Without an atmosphere, Earth would balance at about −18 °C.
- **Greenhouse:** water vapour, carbon dioxide and other gases absorb some of the outgoing heat and send part of
  it back down. Trapping about 39% of it lifts the balance to about +15 °C, Earth's real average.

## Feedbacks and tipping points

A *feedback* is a change that causes more of itself. Ice is the classic one: a colder planet has more ice, ice
reflects sunlight, so the planet cools further. Strong enough, a feedback creates two stable climates for the
same conditions and a cliff edge between them, a *tipping point*: push past it and the climate falls to the
other state, and pushing back by the same amount doesn't return it. That lag is *hysteresis*. Simple models of
exactly this kind (Budyko and Sellers, 1969) first suggested that Earth could freeze over entirely, which
geology later suggested it did, more than 600 million years ago.

## What it looks like in the code

From `src/sketches/snowballEarth.js`, the whole balance:

```js
export const imbalance = (T, G) => (S0 / 4) * (1 - albedo(T)) - (1 - G) * SIGMA * T ** 4;
```

- Sunlight absorbed (a quarter of the solar constant, times the share not reflected) minus the heat that gets
  out (Stefan–Boltzmann, times the share the greenhouse lets through). Where this is zero, the planet is in
  balance.

## Try this

- Work out the "no greenhouse" temperature by hand: 238 watts per square metre out means σT⁴ = 238, so T⁴ = 238
  ÷ 0.0000000567 ≈ 4.2 billion, and T ≈ 255 K, which is −18 °C. The real Earth is 33 °C warmer: that difference
  is the greenhouse effect.

**Related:** [Snowball Earth](sketches/snowballEarth.md) · [Ocean waves: why the water goes round](ocean-waves.md)
· [Parallax: measuring the distance to the stars](parallax-and-distance.md)
