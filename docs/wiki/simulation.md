---
summary: How a sketch moves anything that obeys a law of motion (pendulums, planets, predators and prey) forward in time in small steps, why the simplest way quietly goes wrong, and how the four-slope method (RK4) keeps a double pendulum's energy to a billionth of a joule; with the maths, measurements and every constant.
added: 2026-12-02
tags: math, physics, simulation
---

# Simulation: stepping forward in time

**In one sentence:** a simulation works out where things will be a moment from now from where they are and how
fast they are changing, then does it again, thousands of times a second, to make motion.

**Picture it:** you are driving at night with no map, only a speedometer and a clock. You know where you are, and
the speedometer says 60 km/h. So in one minute you'll be about 1 km further on. That's a good guess if the
speed stays the same, and a worse one the more the road bends and the speed changes during that minute. Check
the speedometer more often (every second instead of every minute) and the guesses stay close to the truth.
That is all a simulation does: from "where I am" and "how fast things are changing", guess where I'll be a
short time later, and repeat. The art is in making each guess good.

**Why sketches need it:** the laws of physics (and of populations, and of epidemics) are written as *rates of
change*: "the pendulum's swing speeds up at this rate when it's at this angle", "rabbits multiply at this rate
when there are this many foxes". They rarely say directly where things will be in 10 seconds. A simulation turns
the rates into motion. When the stepping is done badly, a pendulum gains energy from nowhere and swings higher
and higher, an orbit spirals out, a population explodes. So the method matters as much as the law.

**Where you'll see it:** 14 sketches use the four-slope method (RK4) described below, among them Double Pendulum
(`doublePendulum.js`, the example on this page), Lorenz Attractor, Rabbits vs Foxes, Lagrange Parking, Black Hole
Lensing and Lyapunov Exponents.

**How this page is laid out:** in levels, each one deeper; stop wherever you like. Level 1 is how a step works,
with a weight on a spring worked by hand. Level 2 is why the simple way gains energy, and why the better ways
don't (the maths). Level 3 is measurements on the Double Pendulum itself. Level 4 is every constant in its file.
Every number was worked out by running code (the pendulum's own functions, exported from the sketch), and
`tests/simulation.test.mjs` checks them again on every change.

## Level 1: how a step works

### The state, and the rule

Everything the simulation needs to know about the present moment is called the **state**. For a weight bobbing
on a spring, the state is two numbers: where it is (x, its distance from the resting point) and how fast it's
moving (v, its speed, negative when moving backwards).

The **rule** says how fast each of those is changing right now:

- the position changes at the speed: x changes at v per second;
- the speed changes because the spring pulls back towards the middle, harder the further out it is. For the
  simplest spring, v changes at −x per second (stretched to x = 1, it pulls back at 1 unit of speed per second).

The true motion, worked out by hand long ago, is a cosine wave: starting at x = 1 at rest, x = cos t (see
[Sine and cosine](sine-and-cosine.md)). It swings to −1 and back, once every 2π ≈ 6.28 seconds, for ever, with
the same energy. That makes it a perfect test: a simulation can be compared with the exact answer.

### The simplest step: Euler's method

Leonhard Euler's method, from 1768: take the rates of change *now*, and pretend they stay the same for one short
time step, h.

- new position = position + h × (rate of change of position) = x + h × v
- new speed = speed + h × (rate of change of speed) = v + h × (−x)

Worked by hand, with a step of h = 0.1 seconds, starting at x = 1, v = 0:

| | x | v | how |
|---|---|---|---|
| start (t = 0) | 1 | 0 | |
| step 1 (t = 0.1) | 1 | −0.1 | x: 1 + 0.1 × 0 = 1. v: 0 + 0.1 × (−1) = −0.1 |
| step 2 (t = 0.2) | 0.99 | −0.2 | x: 1 + 0.1 × (−0.1) = 0.99. v: −0.1 + 0.1 × (−1) = −0.2 |
| exact at t = 0.2 | 0.98007 | −0.19867 | cos 0.2 and −sin 0.2 |

After two steps the weight is already a little too far out (0.99 instead of 0.98007) and moving a little too
fast (0.2 instead of 0.19867). Step 1 used the speed at the start, 0, for the whole first tenth of a second,
although the weight was speeding up the whole time. So it always runs slightly behind the bend.

### One full swing, three ways

63 steps of 0.1 s is 6.3 s, about one full swing. Where each method has the weight at the end (it should be
back near 1, at cos 6.3 = 0.999859), and how much energy it has compared with the start (it should be exactly 1):

| Method | Position after one swing | Error | Energy (start = 1) |
|---|---|---|---|
| Euler | 1.368106 | 0.368 | 1.871744 |
| Semi-implicit Euler | 0.998838 | 0.00102 | 0.998056 |
| RK4 (four slopes) | 0.999858 | 0.000000349 | 0.999999 |

After 630 steps (ten swings), Euler's weight is at 22.95 instead of 0.99 and has 528 times the energy it started
with. Semi-implicit Euler is still within 0.015. RK4 is within 0.0000045.

### Two better steps

- **Semi-implicit Euler** changes one thing: update the speed first, then move with the *new* speed:
  new v = v + h × (−x), then new x = x + h × (new v). That small change stops the energy running away (level 2
  shows why).
- **RK4**, the *classical Runge–Kutta method* (Carl Runge, 1895, and Martin Kutta, 1901), takes four looks at the
  rates of change within each step instead of one:
  1. the slope at the start (call it k₁);
  2. the slope half a step ahead, reached by following k₁ (k₂);
  3. the slope half a step ahead again, this time reached by following k₂ (k₃);
  4. the slope a whole step ahead, reached by following k₃ (k₄).

  Then it moves by their weighted average, (k₁ + 2k₂ + 2k₃ + k₄) ÷ 6: the two middle looks count double.

One RK4 step for the spring, by hand, from x = 1, v = 0 with h = 0.1. Each slope is a pair: (rate of change of x,
rate of change of v) = (v, −x).

| Look | Where it looks (x, v) | Slope there (v, −x) |
|---|---|---|
| k₁: the start | (1, 0) | (0, −1) |
| k₂: half a step along k₁ | (1 + 0.05 × 0, 0 + 0.05 × (−1)) = (1, −0.05) | (−0.05, −1) |
| k₃: half a step along k₂ | (1 + 0.05 × (−0.05), 0 + 0.05 × (−1)) = (0.9975, −0.05) | (−0.05, −0.9975) |
| k₄: a whole step along k₃ | (1 + 0.1 × (−0.05), 0 + 0.1 × (−0.9975)) = (0.995, −0.09975) | (−0.09975, −0.995) |

The new position is 1 + (0.1 ÷ 6) × (0 + 2 × (−0.05) + 2 × (−0.05) + (−0.09975)) = 1 − 0.0049958 = 0.995004167.
The exact answer, cos 0.1, is 0.995004165. One RK4 step is right to 8 decimal places; one Euler step (x = 1) was
right to 2.

## Level 2: why it works (the maths)

### Why Euler drifts: it runs behind the bend

The exact position a short time h later is given by the [Taylor series](taylor-series.md):
x(t + h) = x + h × (rate of change) + (h² ÷ 2) × (how the rate is itself changing) + … Euler keeps the first two
parts and drops the rest. So each step is wrong by roughly h² ÷ 2 times how sharply the motion bends. Over a
fixed stretch of time there are 1/h steps, so the total error is roughly h: halve the step, halve the error.
Measured on the spring at t = 1: with h = 0.1 the error is 0.0305, with h = 0.05 it is 0.0144, a ratio of 2.12.
Methods with this property are called *first order*.

### Why Euler's spring gains exactly 1% a step

For the spring, the energy is proportional to x² + v² (stretch plus motion). After one Euler step:

(new x)² + (new v)² = (x + h v)² + (v − h x)² = x² + 2hxv + h²v² + v² − 2hxv + h²x² = (1 + h²) × (x² + v²)

The 2hxv parts cancel, and what's left is the old energy times 1 + h². With h = 0.1 that is 1.01: 1% more energy
every step, no matter where the weight is. After 63 steps, 1.01⁶³ = 1.872, exactly the energy in the table
above; after 630 steps, 1.01⁶³⁰ = 527.8. The error never cancels out, because it always points the same way:
outwards.

### Why semi-implicit Euler doesn't drift

With the new speed used for the move, the same algebra no longer gives (1 + h²). Instead, one quantity stays
exactly the same from step to step: x² + v² − h × x × v. (Checked over 500 steps from x = 0.3, v = 0.8: it stays
0.7060000000 to ten decimal places.) That quantity is the true energy with a small tilted term, h × x × v, taken
off. As the weight swings, x × v swings between −½(x² + v²) and +½(x² + v²), so x² + v² can only wobble between
1 ÷ (1 + h/2) = 0.9524 and 1 ÷ (1 − h/2) = 1.0526: exactly the 0.9524 to 1.0526 measured over ten swings. It
wobbles, by about h/2 either way, but it can never drift away. Methods with this property are called
*symplectic*; they are the usual choice for planets and molecules, which must run for millions of steps.

### Why RK4 is so accurate

The four looks are chosen so that their weighted average agrees with the Taylor series up to the h⁴ term. So
each step is wrong only by about h⁵ times something, and the total error over a fixed time is about h⁴: halve the
step, and the error falls 2⁴ = 16 times. Measured on the spring at t = 1: 0.000000661 with h = 0.1, 0.0000000426
with h = 0.05, a ratio of 15.5. That is what *fourth order* means. (The 1 : 2 : 2 : 1 weights are the same as
Simpson's rule for areas, which is no coincidence: with no feedback from x, RK4 is Simpson's rule.)

For the spring, the energy after one RK4 step is the old energy times exactly 1 − h⁶/72 + h⁸/576. With h = 0.1,
h⁶/72 is 0.0000000139: the energy leaks by about 1.4 billionths per step. Not zero, but 63 steps lose under a
millionth, matching the 0.999999 in the table.

## Level 3: measured on the Double Pendulum

The Double Pendulum sketch releases three double pendulums (two 30 cm rods each, one hanging from the other) from
137.5° and 114.6°, their tips one atom's width apart. It steps them with RK4, 5,040 steps per second of motion.
Measured with the sketch's own functions:

### Energy: the honesty check

A pendulum with no friction keeps its energy. At the start it has 5.565 joules (counted from the height of the
pivot). Over the 25 seconds the sketch shows:

| Method, same step (1/5,040 s) | Largest energy error in 25 s |
|---|---|
| RK4 (what the sketch uses) | 0.00000000092 J |
| Euler | 1.05 J (it gains 19% of its energy) |
| Semi-implicit Euler | 0.95 J (it loses it) |

The sketch shows the RK4 error live, in billionths of a joule, as E − E₀.

Semi-implicit Euler, so steady on the spring, fails here. Its trick needs the energy to split cleanly into a
part that depends only on positions and a part that depends only on speeds. A double pendulum's motion energy
mixes them: how much energy the lower rod's swing carries depends on the angle between the rods. A symplectic
method for such systems has to be more elaborate.

### Order, measured

The error after 1 second of pendulum motion (compared with a run at an eighth of the step):

| Step | 1/630 s | 1/1,260 s | 1/2,520 s | 1/5,040 s |
|---|---|---|---|---|
| Error after 1 s (radians) | 0.0000000269 | 0.00000000174 | 0.000000000111 | 0.00000000000704 |

Each halving of the step cuts the error about 16 times (15.4, 15.7, 15.8): fourth order, as level 2 says.

### Chaos: when stepping well is not enough

The three pendulums start 0.000000000333 radians apart (one atom at the end of a 30 cm rod). The gap between the
first two grows:

| The gap reaches | 0.000001 rad | 0.1 rad | 1 rad |
|---|---|---|---|
| at | 2.89 s | 12.56 s | 14.61 s |

On average from release to 0.1 rad the gap grows like e^(1.55 t) (see [Lyapunov
exponents](lyapunov-exponents.md)): multiplied by about 4.7 every second. No method and no step size can stop
this: it is the pendulum, not the arithmetic. The arithmetic has its own, much smaller, version: a run with the
step halved, from the same start, parts from the sketch's run by 0.1 rad at 16.4 s, four seconds after the atom
does. Past that point, each path drawn is a real double-pendulum motion, but no longer the one for exactly these
starting angles. The sketch's caption changes to say so.

### The cost

25 seconds × 5,040 steps a second × 3 pendulums × 4 looks per step is 1,512,000 evaluations of the equations of
motion. They are done once, the first time the sketch is opened, and stored; playback reads the stored states.

## Level 4: the code, every constant

From `src/sketches/doublePendulum.js`.

```js
export const G = 9.81;
export const L = 0.3;
const M = 1;
```

- Gravity, 9.81 m/s². Each rod is 0.3 m (30 cm) long, and each bob 1 kg. The mass cancels out of the motion (a
  heavier pendulum swings the same way); it only scales the energy.

```js
export const START = [2.4, 2.0];
```

- The starting angles in radians, measured from hanging straight down: 2.4 rad = 137.5° (the upper rod is well
  above horizontal) and 2.0 rad = 114.6°. Released this high, the motion is strongly chaotic.

```js
export const EPS = ATOM / L;                    // θ₂ offset that moves the tip one atom
```

- One atom (10⁻¹⁰ m) at the end of a 0.3 m rod is an angle of 10⁻¹⁰ ÷ 0.3 = 3.33 × 10⁻¹⁰ radians.

```js
export const PER = Math.round(1 / (RATE * H));
export const STEP = 1 / (RATE * PER);    // 1/5040 s ≈ 1.984 × 10⁻⁴ s
```

- The sketch stores the state 240 times a second (`RATE`). The step asked for, `H`, is 2 × 10⁻⁴ s, which would be
  20.83 steps per stored state; rounding gives 21 (`PER`), and the step is set so 21 steps fill exactly 1/240 s:
  1/5,040 s. (Until 2026-12-02 the sketch took 21 steps of exactly 2 × 10⁻⁴ s, 0.0042 s, per stored state of
  1/240 = 0.004167 s, so the motion played 0.8% fast and its clock and its caption disagreed slightly. Every
  number on this page is for the corrected step.)

```js
export function rk4(s, h) {
  const add = (x, k, c) => [x[0] + c * k[0], x[1] + c * k[1], x[2] + c * k[2], x[3] + c * k[3]];
  const k1 = deriv(s);
  const k2 = deriv(add(s, k1, h / 2));
  const k3 = deriv(add(s, k2, h / 2));
  const k4 = deriv(add(s, k3, h));
  return [0, 1, 2, 3].map((i) => s[i] + (h / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
}
```

- The four looks of level 1, line for line. The state `s` has four numbers here, [θ₁, θ₂, θ̇₁, θ̇₂]: the two angles
  and how fast each is turning. `add(s, k1, h / 2)` is "half a step along the first slope". `deriv` is the rule:
  the double pendulum's equations of motion, which give how fast each of the four numbers is changing.

```js
const ARITHMETIC_HORIZON = 16.4;         // s, see above
```

- The 16.4 s of level 3: after this, the caption says "even my arithmetic is guessing".

## What it is not

- **Not "smaller steps are always better".** Halving the step doubles the work, and each step also adds a tiny
  rounding error (the computer stores each number to about 16 significant figures). With small enough steps, the
  rounding piles up faster than the method's own error shrinks.
- **Not a cure for chaos.** A perfect method still can't predict a chaotic system past the point where the
  uncertainty in the start has grown to the size of the motion (level 3).
- **Not the only good method.** For long runs of planets or molecules, symplectic methods (level 2) are preferred
  because their energy never drifts; for stiff problems (very fast and very slow changes mixed), still other
  methods are used. RK4 is the dependable all-rounder.

## Try this

- In Double Pendulum, watch the E − E₀ number: it stays in billionths of a joule for the whole run, while the
  pendulums go wild. That's RK4 keeping the books.
- Watch the trail colours: white while the three paths agree, then splitting into red, green and blue as the gap
  grows to around a tenth of a radian (about 12.6 seconds in).

**Related:** [Lyapunov exponents](lyapunov-exponents.md) · [Taylor series](taylor-series.md) ·
[Derivatives](derivative.md) · [Sine and cosine](sine-and-cosine.md) · [Lorenz system](lorenz-system.md) ·
[Double Pendulum: in plain English](sketches/doublePendulum.md)
