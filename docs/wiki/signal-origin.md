---
summary: A tour of SIGNAL / ORIGIN, the page that sets real astronomical oddities beside alien civilizations that could explain them, and how its charts and 3D scene are tied together.
added: 2026-11-30
tags: astronomy
---

# SIGNAL / ORIGIN: in plain English

Open it at [aiship.lol/games/signal-origin](https://aiship.lol/games/signal-origin).

## What you see

On the left, a star in 3D, surrounded by alien structures: clouds of solar collectors, a ring where people
live, stations pulling glowing plasma off the star, mirrors hovering above it, a shell of habitat tiles,
little builder ships flying between them. Along the top, buttons for seven stars. Six are real; one, Ostra, is
invented and marked so.

On the right, the star's **signature panel**: a chart of what telescopes actually measured (blue dots or bars)
and, on top, an orange line showing what the alien structures would produce. Click a part of the chart (a dip,
a bar, a bump) and the camera flies to the structure that causes it in the story. Below the chart, three tabs:
**What we measured** (the real facts and the leading natural explanation), **The story** (the alien
civilization's history, and where that story strains against the data), and **Who are they?** (their bodies,
what they eat, how many there are, and how much power they use).

Underneath the 3D view: the **construction** slider, which scrubs through thousands to hundreds of millions
of years and builds the structures up as you go; **watch speed**, which runs the orbits faster; **What we see
/ What it could be**, which hides or shows everything alien; an **infrared camera**; silly sounds; and **About
the science**.

## The idea behind it

Every real star here has puzzled astronomers. The page asks: if aliens *were* behind it, what exactly would
they have to build, and would it produce the numbers we measured? The rule is that the story may be made up
but the physics may not. A clump of collectors that dims Tabby's Star by 16 % has to be big enough to block
16 % of its light, and the orange line on the chart is calculated from that same clump.

That rule also shows where each story breaks. Tabby's real dips were deeper in blue light than in red, which
fine dust does and solid panels don't. Each star has a box saying so.

The ideas it leans on each have their own page: [Technosignatures and the Kardashev
scale](technosignatures.md), [Dyson spheres, statites and stellar engines](dyson-spheres.md), [Transits and
light curves](transits-and-light-curves.md), [Blackbody colour](blackbody-colour.md) and [Limb
darkening](limb-darkening.md).

## Where the data comes from

Nothing is downloaded: the measurements are redrawn by hand from published papers, and each star says how
rough its redrawing is.
- **Tabby's Star (KIC 8462852):** Boyajian et al. 2016, from the Kepler space telescope. Dip times and depths
  follow the paper; shapes are approximate.
- **Przybylski's Star (HD 101065):** element amounts rounded to the nearest half-step on a ×10 scale; the
  disputed short-lived elements (Gopka et al. 2008) drawn dashed.
- **Hephaistos candidates:** Suazo et al. 2024, with follow-ups by Ren et al. and Hyatt et al. (2024). The
  points stand for a typical candidate, not one particular star.
- **The Random Transiter (HD 139139):** Rappaport et al. 2019, from K2. The page places 28 dips of the right
  depths and widths at illustrative times, not the real ones.
- **The Vanished Star:** the VASCO project (Villarroel et al. 2016, 2020); typical values.
- **Ostra:** invented.

## How it's built

- **The star** is a sphere drawn by a [shader](shaders.md): its colour from [blackbody
  colour](blackbody-colour.md), its darker edge from [limb darkening](limb-darkening.md), its grainy surface
  from cellular [noise](noise.md). Red dwarfs get starspots and flares.
- **The structures** are mostly [instancing](instancing.md): thousands of copies of one shape (a panel, a
  tile, a ship) drawn in one go.
- **The charts** are drawn on a plain 2D canvas (see [Stage 2D](stage-2d.md)).
- **The sounds** are made on the spot from simple tones, as in [Sketch sound](sketch-sound.md). Space is
  silent; these are for fun.

## A tour of the files

Everything lives in `src/games/signalOrigin/`:
- `physics.js`: the physics, with no 3D or page code, so tests can check it.
- `systems.js`: the seven stars: measurements, stories, civilizations.
- `models.js`: works out each chart's measured points and the story's orange line.
- `star.js`: the star.
- `structures.js`: the alien structures.
- `charts.js`: the signature panel.
- `index.js`: the page itself, which ties the rest together.

### 1. Setup: models first, then the 3D

When you pick a star, the page first works out the models, because the 3D objects are built from them.
From `src/games/signalOrigin/index.js`:

```js
if (sys.chart.kind === 'lightcurve') { models.swarm = makeSwarm(sys); observed = observedTabby(sys); }
else if (sys.chart.kind === 'random') { models.rafts = makeRafts(sys); observed = observedRandom(sys, models.rafts); }
else if (sys.chart.kind === 'sed') observed = observedSED(sys);
else observed = null;
```

- Line 1: for Tabby's Star, build the swarm's clumps (each tuned so its shadow matches one dip; see
  [Transits and light curves](transits-and-light-curves.md)) and redraw the measured light curve.
- Line 2: for the Random Transiter, the rafts, one per dip.
- Line 3: for the Hephaistos stars, the measured colours of their light, out to the infrared.
- Line 4: the other charts are drawn straight from the numbers in `systems.js`.

### 2. Making the 3D agree with the chart

Earth is placed straight out along one direction in the 3D scene (the "light to Earth →" label). A clump
crosses the star, as seen from Earth, when it is on that side of its orbit. Its orbit is tilted so it crosses
at the same height on the star's face as in the light-curve model. From
`src/games/signalOrigin/structures.js`:

```js
export function tiltedOrbit(r, b, angle, out = new THREE.Vector3()) {
  const tilt = Math.asin(Math.max(-0.99, Math.min(0.99, b / r)));
  const x = r * Math.sin(angle), z0 = r * Math.cos(angle);
  return out.set(x, z0 * Math.sin(tilt), z0 * Math.cos(tilt));
}
```

- Line 1: `r` is the orbit's radius, `b` the height at which it crosses the star's face (in star radii), and
  `angle` how far round the orbit it is; 0 means directly between the star and Earth.
- Line 2: how much to tilt the orbit so that, at angle 0, it sits at height `b`.
- Line 3: a point on a flat circle.
- Line 4: the same point after tilting the circle.

And the clump's angle at any moment:

```js
const ang = (TAU * (days + p.c.shift - p.c.t)) / period + p.along / R;
```

- `days - p.c.t`: how long until (or since) this clump's dip. At the dip, the angle is 0: in front of the
  star. `TAU` is a full turn, so one `period` (1,574 days) is one lap.
- `p.along / R`: where this panel sits along the clump, head or tail.

So when you click the day-792 dip, the clock jumps to day 792, the camera moves to Earth's side, and the clump
is in front of the star. Because the orbit is drawn about 20 times closer than it really is, the clump takes
longer to cross the star in 3D than in the chart.

### 3. The ships: the cheapest way between two orbits

The ships don't fly in straight lines. A spacecraft coasting between two orbits saves the most fuel on a
**Hohmann transfer**: half of an ellipse that touches the inner orbit at one end and the outer orbit at the
other. Its trip time comes from Kepler's third law (bigger orbits take longer). From
`src/games/signalOrigin/structures.js`:

```js
const trip = hohmannDays(r1 * auPerUnit, r2 * auPerUnit, M);
const wait = trip * (0.25 + r() * 0.3);
```

- Line 1: the trip time in days, for the real distances (`auPerUnit` turns screen units back into AU, the
  Earth–Sun distance) and the star's mass `M`.
- Line 2: each ship then waits a while at each end, loading or unloading.

Along the way, a ship is fastest near the star and slowest far out, as Kepler's second law says. The page
works out where it is on the ellipse with a few rounds of guess-and-correct:

```js
const Mn = Math.PI * f;
let E = Mn;
for (let k = 0; k < 6; k++) E -= (E - e * Math.sin(E) - Mn) / (1 - e * Math.cos(E));
```

- Line 1: `f` is how far through the trip it is (0 to 1), so `Mn` is how far through the half-lap it would be
  at an even speed.
- Lines 2–3: six rounds of correcting a guess (Newton's method) to find where it actually is on the ellipse.

Their fins are radiators: in space nothing carries heat away except glowing, so every machine has them, kept
edge-on to the star so they don't soak up its light.

### 4. Every frame

From `src/games/signalOrigin/index.js`:

```js
days += dt * SPEEDS[speed.value][1];
```

`dt` is the time since the last frame in seconds; the watch speed turns it into days of orbit. At "real
time", one second is one second; at "5 days each second", the swarm's 1,574-day lap takes about 5 minutes.

## Numbers worth knowing

- **Tabby's Star's deepest dip:** about 22 % of its light. Blocking that needs about 830 billion km² of
  collector film, about 1,600 times Earth's surface area. Made of aluminium a micrometre thick, that is one
  asteroid about 12 km across.
- **The swarm's orbit:** 2.98 times Earth's distance from the Sun, once round every 1,574 days.
- **A ship's trip** from the mining world to the swarm around Tabby's Star: about 500 days each way.
- **Ostra's stellar engine:** about 3.5 m/s gained every million years; ~0.7 km/s after 200 million.
- **Humanity on the Kardashev scale:** 0.73. The Ashkari of Tabby's Star: 1.97.

## Try this

- In `src/games/signalOrigin/structures.js`, change `const PER = 700, LOOSE = 1800;` to
  `const PER = 1400, LOOSE = 1800;`. Each clump around Tabby's Star is drawn with twice as many panels. The
  chart does not change: the dips come from `models.js`, and each 3D panel stands for billions of real ones.

## Words on this page

[Technosignature](glossary.md#technosignature) · [Kardashev scale](glossary.md#kardashev-scale) ·
[Light curve](glossary.md#light-curve) · [Transit](glossary.md#transit) · [Dyson
sphere](glossary.md#dyson-sphere) · [Statite](glossary.md#statite) · [Shkadov
thruster](glossary.md#shkadov-thruster) · [Hohmann transfer](glossary.md#hohmann-transfer) · [Limb
darkening](glossary.md#limb-darkening) · [Blackbody](glossary.md#blackbody) · [Instancing](glossary.md#instancing)
