---
summary: Three double pendulums released together, their tips one atom apart: identical for about 12 seconds, then chaos pulls them apart (the gap reaches 0.1 radian at 12.56 s). Stepped with RK4 at 5,040 steps a second, energy kept to a billionth of a joule; LED trails added like light, white while the paths agree.
added: 2026-12-02
tags: physics, chaos, simulation
---

# Double Pendulum: in plain English

File: `src/sketches/doublePendulum.js` · Mode: 3d · Category: Chaos

## What you see

A small lab stand in a dim room. From its axle hang three double pendulums side by side: each is two flat
aluminium bars, the second hanging from the end of the first, with a coloured LED (red, green, blue) at the tip.
All three are lifted high and let go at the same moment. The LEDs leave glowing trails, like a long-exposure
photograph.

For the first several seconds the three pendulums move as one, and the three trails lie on top of each other and
add up to white. Then, at around 12 seconds, the trail starts to split into colours, and within a couple of
seconds the three pendulums are doing completely different things. After 25 seconds the motion rewinds to the
start (in 4 seconds), holds for 1 second, and the release happens again.

The equation panel shows the angles, the clock, the energy error E − E₀ in billionths of a joule, the gap between
the first two pendulums (as a power of ten, in radians), and how far apart their tips are, in atom widths.

## The idea behind it

Each pendulum starts one atom's width (10⁻¹⁰ m) away from the next. That's far less than anyone could ever
measure or set up, so for all practical purposes they start in the same place. A double pendulum is *chaotic*:
a tiny difference grows exponentially, roughly 4.7 times bigger every second (see [Lyapunov
exponents](../lyapunov-exponents.md)). After about 12 seconds an atom has grown into a tenth of a radian, and the
pendulums part.

The sketch makes a second point. The motion is computed, not recorded, so how do you know the parting is the
pendulum's and not the computer's? Two checks: the energy, which should never change, stays constant to a billionth
of a joule; and a run with steps half as long agrees with this one until 16.4 seconds, four seconds after the
atoms have parted. The caption changes at that point to own up.

## Where the data comes from

Nowhere: every number comes from the equations of motion of an ideal double pendulum (light rods, equal 1 kg
bobs, 30 cm rods, no friction), stepped forward in time. How the stepping works, and why it can be trusted, is the
subject of [Simulation: stepping forward in time](../simulation.md).

## How it's built

- **Stepping forward in time** with the classical Runge–Kutta method, RK4: four looks at the rates of change per
  step, 5,040 steps per second of motion. → [Simulation](../simulation.md)
- **Computed once, then played back.** The first time the sketch opens, all 25 seconds of all three pendulums are
  worked out and stored, 240 states per second. Each frame then reads the stored states, smoothing between them.
- **The 3D scene**: a lab environment, metal bars and bearings, LEDs with small point lights. → [Lights](../lights.md),
  [Mesh, geometry, material](../mesh-geometry-material.md)
- **Trails that add like light**: each trail segment is drawn with additive blending, so overlapping red, green
  and blue make white. → [Colour 2: blending, adding, dimming and gain](../colour-blending-and-gain.md)
- **The live equation** in the panel, with the numbers changing as it runs. → [Motion and LaTeX](../motion-and-latex.md)

## A tour of the file

**The constants.** At the top:

```js
export const G = 9.81;
export const L = 0.3;
const M = 1;
```

Gravity, the 30 cm rod length, and the 1 kg bobs.

```js
export const START = [2.4, 2.0];
const ATOM = 1e-10;
export const EPS = ATOM / L;                    // θ₂ offset that moves the tip one atom
```

The release angles, 2.4 and 2.0 radians (137.5° and 114.6° from hanging down), and the starting offset: the second
pendulum's lower rod starts 3.33 × 10⁻¹⁰ radians further round, which moves its tip one atom.

**The step size.**

```js
export const PER = Math.round(1 / (RATE * H));
export const STEP = 1 / (RATE * PER);    // 1/5040 s ≈ 1.984 × 10⁻⁴ s
```

21 steps of 1/5,040 s fill each stored state, 1/240 s, exactly. (This was fixed on 2026-12-02: the steps used to
be 2 × 10⁻⁴ s each, so 21 of them were 0.0042 s, and the motion ran 0.8% faster than the clock on screen.)

**One step.** `rk4` takes four looks at how the state is changing and moves by their weighted average:

```js
  const k1 = deriv(s);
  const k2 = deriv(add(s, k1, h / 2));
  const k3 = deriv(add(s, k2, h / 2));
  const k4 = deriv(add(s, k3, h));
  return [0, 1, 2, 3].map((i) => s[i] + (h / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
```

The state `s` is four numbers: the two angles and how fast each is turning. `deriv` holds the equations of
motion.

**Working it all out once.** In `integrate`:

```js
      for (let j = 0; j < PER; j++) s = rk4(s, STEP);
```

21 steps between each stored state; 25 seconds × 240 stored states, for each of the three pendulums.

**Between stored states.** `stateAt` blends the two nearest stored states with a cubic curve that uses their
speeds too (cubic Hermite interpolation), so the motion stays smooth at any frame rate. The energy shown in the
panel uses `sampleAt` instead, an exact stored state, so the smoothing doesn't add an error of its own to the
check.

**The caption's turning points.** In `latex`:

```js
              : m.time < ARITHMETIC_HORIZON
                ? 'They are no longer on speaking terms.'
                : 'From here even my arithmetic is guessing. A real pendulum\'s would be too.';
```

Up to 16.4 s, the computed motion is the true motion for these starting angles; after it, the caption says so.

**Trails.** In `update`, each tip's last few seconds (the **trail** slider) are drawn as short segments, brighter
towards the present: `col.copy(COLORS[p]).multiplyScalar(((k + 1) / n) ** 1.5)`.

## Numbers worth knowing

- **2.89 s, 12.56 s, 14.61 s:** when the gap between the first two pendulums reaches 0.000001, 0.1 and 1 radian.
- **e^(1.55 t):** how fast the gap grows on average, from release to 0.1 radian: about 4.7 times per second.
- **5.565 J:** each pendulum's energy (counted from the height of the axle); RK4 keeps it to within 0.00000000092 J
  over the 25 seconds. Plain Euler steps of the same size would gain 1.05 J.
- **16.4 s:** when a run with half-length steps parts from this one by 0.1 radian: the limit of the arithmetic.
- **1,512,000:** evaluations of the equations of motion, done once when the sketch first opens.

## Words on this page

[chaos](../glossary.md#chaos) · [Lyapunov exponent](../glossary.md#lyapunov-exponent) ·
[RK4](../glossary.md#rk4) · [Euler's method](../glossary.md#euler-s-method) · [simulation state](../glossary.md#simulation-state)
