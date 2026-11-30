---
summary: A one-number climate with reflective ice: turn the greenhouse down and it suddenly freezes over, and doesn't thaw until far past where it froze.
added: 2026-11-30
---

# Snowball Earth: in plain English

File: `src/sketches/snowballEarth.js` · Mode: 3d (drawn on the [2D stage](../stage-2d.md)) · Category: Physics

**What you see:** a planet, blue with white polar caps, and below it a chart. On the chart, a gold curve shaped
like a sideways S shows every temperature at which the planet could sit in balance, for each strength of the
greenhouse effect G. A green dot is the planet itself. As G is turned slowly down, the dot slides left along the
warm upper branch, the ice caps grow a little, then at the end of the branch the dot plunges to the frozen lower
branch and the caps close over the whole planet. Turning G back up, the dot stays frozen far past where it fell,
then leaps up to a hot climate. Then G comes back to today's value, and the planet with it.

**The idea behind it:** the simplest possible climate (see [Climate: the energy balance](../climate-energy-balance.md)):
the whole planet has one temperature T. Sunlight comes in; the planet reflects a share of it straight back (its
*albedo*); the rest warms it. Heat goes out as infrared light, more the warmer it is, and the greenhouse effect
traps a share G of that. The planet settles where energy in equals energy out.

The twist, found by Mikhail Budyko and William Sellers independently in 1969: ice is white. A colder planet has
more ice, reflects more sunlight, and so gets colder still. That loop gives the climate *two* stable states for
the same G, a warm one and a frozen one, and a cliff edge at each end:

- turn G down past about 0.29 and the warm state no longer exists: the planet *tips* into the snowball;
- once frozen, it reflects so much sunlight that G must rise past about 0.43 before the ice can melt.

Between those two numbers, which state you're in depends on where you came from: *hysteresis*. Geologists think
Earth really froze over at least twice, about 717 and 650 million years ago, and escaped as volcanic carbon
dioxide built up in an atmosphere with no rain or plants to remove it.

**Where the data comes from:** real constants: the Sun's brightness at Earth (the solar constant, 1,361 watts
per square metre) and the Stefan–Boltzmann constant. The albedo ranges (0.30 with no ice, close to Earth's
real 0.30, and 0.62 with ice everywhere) and the temperatures where ice spreads are typical textbook choices.
G = 0.39 gives 15 °C, about Earth's real average.

**How it's built:**
- `imbalance` is energy in minus energy out; the temperature changes in proportion to it each moment.
- `equilibria` scans temperatures from −123 °C to +107 °C for every place the imbalance crosses zero, and notes
  whether each crossing is stable (a nudge dies away) or unstable (a nudge grows). Those make the gold curve.
- G follows a fixed cycle: today, down to 0.25, up to 0.47, back to today, over 64 seconds.
- The ice caps cover the share of the planet's surface implied by the albedo.
- Time is sped up: one second is roughly ten years for the ocean's surface layer to warm or cool.

## The equation

- **C dT/dt = (S/4)(1 − α(T)) − (1 − G)σT⁴:** how fast the temperature changes. S/4 is the sunlight per square
  metre averaged over the whole globe (a ball has four times the area of its shadow); α(T) the albedo, which
  depends on temperature; σT⁴ the heat a warm body radiates (the Stefan–Boltzmann law); (1 − G) the share that
  escapes the greenhouse. C is how much heat it takes to warm the planet by a degree.
- **G, T, α:** live.

## A tour of the file

The ice, in `albedo()`:

```js
return 0.62 - 0.32 * s;
```

- `s` runs smoothly from 0 (250 K, −23 °C, ice everywhere) to 1 (280 K, +7 °C, no ice). So the albedo runs from
  0.62 down to 0.30.

The balance:

```js
export const imbalance = (T, G) => (S0 / 4) * (1 - albedo(T)) - (1 - G) * SIGMA * T ** 4;
```

- Sunlight absorbed minus heat escaping, in watts per square metre. Positive: warming. Negative: cooling.

Stepping the temperature:

```js
for (let k = 0; k < 20; k++) state.T += ((dt / 20) * imbalance(state.T, m.G)) / C;
```

- Twenty small steps per frame, each changing T by the imbalance times the step, divided by the heat capacity.

## Numbers worth knowing

Checked with the sketch's own code in Node:

- **15.1 °C:** the warm balance at G = 0.39. At that same G, a frozen −25.6 °C balance is also stable, and an
  unstable −12.9 °C one sits between them, the ridge between two valleys.
- **G = 0.291:** below this the warm climate doesn't exist. **G = 0.431:** below this the snowball does. Between
  them, both do.
- **+21 °C:** where the planet lands when it thaws (at G = 0.44): the ice is gone and the greenhouse is now much
  stronger than when it froze.
- **About 717 and 650 million years ago:** the Sturtian and Marinoan glaciations, Earth's best-known snowball
  episodes.

**Try this:** in `albedo()`, change `0.62 - 0.32 * s` to `0.70 - 0.40 * s`: whiter ice. The trap gets deeper: the
snowball now only thaws above G = 0.547, and the cycle only goes up to 0.47, so the planet stays frozen to the
end. Or make ice darker, `0.40 - 0.10 * s`: the two branches merge, there is no cliff at all, and the planet
cools and warms smoothly. (Fold points measured with the same scan as the sketch.)

**Words on this page:** [albedo](../glossary.md#albedo), [greenhouse effect](../glossary.md#greenhouse-effect),
[Stefan–Boltzmann law](../glossary.md#stefan-boltzmann-law), [tipping point](../glossary.md#tipping-point),
[hysteresis](../glossary.md#hysteresis)
