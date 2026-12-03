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
a bar, a bump) and the camera flies to the structure that causes it in the story. Below the chart, four tabs:
**What we measured** (the real facts and the leading natural explanation), **The story** (the alien
civilization's history, and where that story strains against the data), **Who are they?** (what they think
with, what their power is for, how hot it is where they build, what they build with, how they coordinate, and
numbers worked out from their power), and **Other possibilities** (rival explanations for the same
measurements, each with the observation that would tell it apart).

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

### 4. Who are they? the numbers

Owner's ruling (2 December 2026): a civilization using billions of times humanity's power cannot be described
with a 1 kg brain and a favourite soup. So the tab works its numbers out from the power, live, in
`src/games/signalOrigin/index.js` and `physics.js`.

How hot it is where they build. From `src/games/signalOrigin/physics.js`:

```js
export const darkTempK = (L, au) => (278.6 * L ** 0.25) / Math.sqrt(au);
```

A dark object near a star soaks up light on one side and gives off heat from all over, and settles where the
two balance. At Earth's distance from the Sun that is 278.6 K, about 5 °C. `L` is the star's brightness in Suns
and `au` the distance in Earth–Sun distances. Twice as far, it is cooler by √2 (about 1.41 times); a star 16
times brighter heats it twice as much (16 to the power ¼ is 2). For Tabby's Star, 4.7 times brighter than the
Sun, the mining world at 1.6 times Earth's distance comes out at about 52 °C, the collector swarm at about
−36 °C, and the computers far out at 60 times Earth's distance at about −220 °C. Przybylski's lifting stations,
unshielded, would reach about 1,552 °C: hence the shields.

How much thinking the power buys, from `src/games/signalOrigin/physics.js`:

```js
export const J_PER_OP = 1e-18;
```

A computer spends energy on every operation. Today's spend about a trillionth of a joule each (10⁻¹²); the
stories assume mature computers at 10⁻¹⁸, still about 300 times above the bare physical limit at room
temperature (the *Landauer limit*: erasing one bit of information must cost at least a tiny amount of heat).
A human brain does very roughly 10¹⁶ operations a second (estimates range a thousandfold either way). So the
watts a civilization spends on computers, divided by 10⁻¹⁸, divided by 10¹⁶, is how many human brains' worth
of thinking it has. Tabby's Ashkari spend 60 % of 5.4 × 10²⁵ watts on computers: about 3 × 10²⁷ human brains'
worth, or 3 × 10¹⁵ each for their trillion minds. That is why the minds are described as grown, not copied.

The Kardashev number measures power at one star only, so the tab also shows the whole civilization's power
across all its stars (Przybylski's colonists, at 36 stars, come to about 2.08; Ostra's group of 40, about
2.13), and how long light takes to cross their space: 14 hours for the Ashkari, 30 years for Przybylski's.
Light delay is why no one "runs" an interstellar civilization: orders would arrive decades old.

### 5. The traffic

From `src/games/signalOrigin/structures.js`:

```js
const TRAFFIC_N = 24000;
```

A real industrial system would be as busy as Earth's sky. 24,000 small craft are drawn as dots: haulers (warm
white) and drones (cyan) orbiting near the work sites, tankers (orange) easing back and forth between the inner
and outer sites, and relays (green, blinking) around the edge. Each moves at the real orbital speed for its
distance (Kepler's law: further out, slower). They appear as the construction slider builds the system up. The
positions are worked out on the graphics card, one small program run for every dot at once, so tens of
thousands cost little. Change 24000 to 6000 and the sky is a quarter as busy.

### 6. The models

Owner's ruling (2 December 2026): the scene looked like a child's toy, so the spacecraft and structures are now
modelled in Blender, the free 3D modelling program, and loaded into the page. They are built by a script, not by
hand, so they can be remade and improved at any time:

```python
MODELS = dict(hauler=hauler, tanker=tanker, relay=relay, statite=statite, lifter=lifter, collector=collector)
```

That line, in `tools/signalOrigin/make_models.py`, lists the six. Each is put together the way real spacecraft
are: a lattice beam (a *truss*) as the backbone; tanks; an engine bell with a glowing throat; foil blankets (the
crinkly gold or silver wrap on real probes, which keeps their insides at a steady temperature); thruster clusters
for turning; and big black radiator wings with heat-pipe ribs, because in space the only way to get rid of heat is
to glow it away. Every part gets one honest material: how much it is like metal, how rough or shiny, what colour,
and whether it glows. That set of three or four numbers per surface is called *physically based* material, and the
web page uses the same numbers to light the models.

- **hauler** (about 70 m): six gold-wrapped cargo pods, two tanks, an engine, two 16 by 30 m radiators.
- **tanker** (about 90 m): four 14 m spherical tanks on a truss.
- **relay** (about 17 m across its solar wings): four laser terminals that glow green.
- **statite** (80 m across): a mirror thinner than foil, stiffened by twelve ribs.
- **lifter**: a 60 m superconducting magnet ring, a mirror shield facing the star, sixteen radiator fins.
- **collector**: a 20 m hexagon of dark solar film in a frame.

Run `blender-gpu -b --factory-startup -P tools/signalOrigin/make_models.py -- --preview` to rebuild them; it
writes `public/games/signal-origin/*.glb` (*glTF*, the standard file format for 3D models on the web) and, with
`--preview`, a test render of each into `tools/signalOrigin/preview/`.

On the page, `src/games/signalOrigin/models3d.js` loads them. The scene starts with simple stand-in shapes and
swaps the models in when they arrive, so it never waits. Three more things make them look real:
- **Reflections.** Metal and foil need something to reflect. The page builds a dim sky for them to mirror, near
  black with a faint band where a galaxy's stars would be. (A studio sky was tried first: every mirror showed
  square ceiling lights.)
- **Glow (bloom),** kept for things far brighter than white, like the star and engine throats.
- **Up close, real craft.** The 24,000 traffic dots stay small and fade out near the camera, and 400 modelled
  haulers, tankers and relays fly the same kinds of orbits, so zooming in shows ships, not blobs.

One fix worth knowing: the models first had every surface smoothed, which bent the light on flat faces (a mirror's
face against its rim) and made big square glares. Now only gentle curves are smoothed (`shade_auto_smooth` at
35°) and hard edges stay sharp.

### 7. Every frame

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
- **Thinking per Ashkari mind:** about 3 × 10¹⁵ human brains' worth (60 % of their power, at 10⁻¹⁸ joules per
  operation and 10¹⁶ operations a second per human brain).
- **The hottest place anyone builds:** Przybylski's lifting stations, about 1,552 °C unshielded and about 50 °C
  behind mirrors that turn back 99.9 % of the light.

## Try this

- In `src/games/signalOrigin/structures.js`, change `const PER = 700, LOOSE = 1800;` to
  `const PER = 1400, LOOSE = 1800;`. Each clump around Tabby's Star is drawn with twice as many panels. The
  chart does not change: the dips come from `models.js`, and each 3D panel stands for billions of real ones.

## Words on this page

[Technosignature](glossary.md#technosignature) · [Kardashev scale](glossary.md#kardashev-scale) ·
[Light curve](glossary.md#light-curve) · [Transit](glossary.md#transit) · [Dyson
sphere](glossary.md#dyson-sphere) · [Statite](glossary.md#statite) · [Shkadov
thruster](glossary.md#shkadov-thruster) · [Hohmann transfer](glossary.md#hohmann-transfer) · [Limb
darkening](glossary.md#limb-darkening) · [Blackbody](glossary.md#blackbody) · [Instancing](glossary.md#instancing) ·
[Landauer limit](glossary.md#landauer-limit) · [Light delay](glossary.md#light-delay) · [glTF](glossary.md#gltf) · [Physically based material](glossary.md#physically-based-material) ·
[Truss](glossary.md#truss) · [Bloom](glossary.md#bloom)
