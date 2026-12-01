---
summary: A dropped ball's average speed closing in on its speed at one instant, a curve zoomed into a straight line, a slope drawn as its own graph, a car's speedometer against its average, a population growing fastest in the middle, and a corner with no slope.
added: 2026-12-01
tags: math
---

# Derivatives: Slope at a Moment: in plain English

File: `src/sketches/derivativeSlope.js` · Mode: 3d (drawn on the [2D stage](../stage-2d.md)) · Category: Calculus

## What you see

A graph on the left of the screen, and in the corner an equation with a live number highlighted in gold.
Every 20 seconds the sketch moves to another view of the same idea, the **derivative**: how fast something is
changing at one instant. The **show** slider in Params pins a view.

1. **Average to instant.** A ball has been dropped. The cyan curve is the distance it has fallen, against time.
   A gold dot sits at 1 second. A pink dot, a short time later, joins it with a pink straight line, and the
   words above read out the *average speed* over that gap. The gap starts at 1.5 seconds and shrinks to a
   thousandth of a second. The pink line swings round until it lies along the dashed gold line, and the average
   speed settles on 9.8 metres per second, the speed at exactly 1 second.
2. **Zoom in.** A window onto the wave `y = sin x` around one point. It begins 6 wide and shrinks until it is
   0.006 wide, a thousand times closer. The curve starts clearly bent, and ends indistinguishable from its
   gold dashed tangent line.
3. **Slope slides.** The full wave above, and below it a second graph. A dot slides along the wave; the
   tangent is drawn there (green when the wave is rising, red when falling, gold when flat), and the lower
   graph plots the slope at each point, leaving a trail. The trail turns out to be a second wave.
4. **Speedometer.** A car's distance against time over a 40-second trip, with the slope graph below. A pink
   dashed line marks the *average* speed over the whole trip (the straight line from start to finish above, a flat
   line below). The gold tangent is the speedometer, which is not the same thing.
5. **Growth.** The number of cells in a dish, against time, in the same two-graph layout. The cells grow
   slowly, then fast, then slowly again as the dish fills, and the lower graph shows the growth rate peaking in
   the middle, not at the end.
6. **A corner.** The V-shaped curve `|x|`. Two dashed lines, pink (from the right) and blue (from the left),
   show that the slope is +1 from one side and −1 from the other however close you look, so at the point of the V
   there is no slope at all.

The equation in the corner changes with the view and shows the live numbers.

## The idea behind it

You know what an *average* speed is: distance divided by time. 100 kilometres in 2 hours is 50 kilometres an
hour. On a graph of distance against time, that is the **slope** (the steepness) of the straight line from
the start to the end.

But a speedometer does not show an average. It shows how fast you are going now. The idea of the derivative
is to get that "now" speed from averages: take the average over a short stretch, make the stretch shorter and
shorter, and see what the averages settle on. The number they settle on is the derivative. The straight line they
turn into, which touches the curve at one point and has the curve's slope there, is the **tangent**.

The sketch shows this three ways: shrinking the gap (view 1), zooming into the curve (view 2), and collecting
all the slopes into a graph of their own (view 3). Views 4 and 5 use real-world pictures, a car and a
population, and view 6 shows a case where the idea breaks down. The concept page [Derivatives: how fast
something changes right now](../derivative.md) goes through each in more detail.

## Where the data comes from

There is no data. Every curve is a formula, and every number is worked out from it:

- **The ball** is real physics: a ball dropped from rest falls 4.9 × t × t metres in t seconds near the Earth's
  surface, with the air ignored. (The 4.9 is half of 9.8, gravity's pull in metres per second, every second.)
  Real falling objects are slowed a little by the air.
- **The car** is invented: 600 metres in 40 seconds, with a smooth start and stop. It is a plausible
  trip, not a recording.
- **The population** is a *model*: a dish with room for 1,000 cells, starting at 10, growing at 0.5 per hour when
  it is small. These are made-up round numbers, not measurements of any real kind of cell.
- **The wave and the V** are mathematical shapes.

`tests/derivative.test.mjs` checks every derivative against a slope measured numerically from the curve itself,
and checks every number this page quotes.

## How it's built

- Six small formulas at the top of the file, exported so the tests can check them: `BALL`, `WAVE`, `CAR`, `BUG`
  (each with its curve `f` and its hand-worked derivative `d`), and `secant`.
- `motion(t)` picks which of the six views to show and how far through it the sketch is; the **show** slider
  pins one.
- `averageToInstant`, `zoomIn`, `corner` each draw a single graph; `twin` draws the two-graph layout that
  `slopeSlides`, `speedometer` and `growth` share, each giving it their own curve.
- The drawing helpers `frame`, `curve`, `line` and `dot` draw the axes, a curve, a straight line and a dot.
- Everything is drawn with the browser's 2D drawing tools on the [2D stage](../stage-2d.md). The equation in
  the corner is a [LaTeX equation](../motion-and-latex.md) with the live numbers filled in.

## A tour of the file

**The shared idea: two points and a slope.** From the top of the file:

```js
export const secant = (f, x, h) => (f(x + h) - f(x)) / h;
```

- `f` is any curve (a function you can ask "how high are you at this time?"), `x` is the time you care about,
  and `h` is the gap.
- `f(x + h) - f(x)` is how much higher the curve is `h` later. Dividing by `h` gives the rise over the run:
  the average speed over the gap. For `h = 1` and the ball, that is (19.6 − 4.9) ÷ 1 = 14.7.

**The ball.**

```js
export const BALL = { f: (t) => 4.9 * t * t, d: (t) => 9.8 * t };
```

- `f` is how far it has fallen. `d` is the derivative, which you can check against the first view: at `t = 1`,
  `d` gives 9.8, and the pink line's slope settles on it.

**Shrinking the gap.**

```js
const shrink = (s, from, to) => from * (to / from) ** ease(clamp01((s - 0.06) / 0.74));
```

- `s` goes from 0 to 1 over the 20 seconds of the view. `(s - 0.06) / 0.74` waits for 6 % of the time and
  finishes at 80 %, so the end of the view is spent holding still on the answer. `clamp01` keeps it between 0
  and 1, and `ease` makes the start and end gentle.
- `from * (to / from) ** …` shrinks the gap by the *same share* each moment, not the same amount. That is
  what you want here: the interesting changes happen at 1, 0.1, 0.01 and 0.001 seconds, and a straight-line
  shrink from 1.5 would spend two-thirds of its time between 1.5 and 0.5. For the ball, the gap shrinks 1.5 s → 0.001 s.

**Drawing a tangent.**

```js
g.beginPath(); g.moveTo(ax.X(xa), ax.Y(y0 + m * (xa - x0))); g.lineTo(ax.X(xb), ax.Y(y0 + m * (xb - x0))); g.stroke(); g.setLineDash([]);
```

- A straight line through the point (`x0`, `y0`) with slope `m` has height `y0 + m * (x − x0)` at any `x`. This
  works out the height at the left end (`xa`) and the right end (`xb`), turns both into screen positions with
  `ax.X` and `ax.Y`, and draws between them; `setLineDash([])` then switches dashes off again. The secant in view 1, the tangent everywhere, and the average-speed
  dashes in view 4 all use this one function.

**The zoom window.**

```js
const hw = w * (bh / bw);                          // half the window's height in graph units
```

- `w` is half the window's width. Multiplying by the box's height-over-width gives half its height, so the
  picture has the same scale in both directions and a slope on screen is the true slope.

```js
const gap = Math.abs(f(x0 + w) - (y0 + k * w));
const share = gap / (2 * w), zoom = (2 * W_START) / (2 * w);
```

- `y0 + k * w` is the height of the tangent line at the window's right edge (`k` is the slope there). `gap` is
  how far the curve is from it. `share` is that gap as a fraction of the window's width: about 0.54 at the start,
  about 0.00063 (0.063 %) at the end.

**The two-graph layout.** From `twin()`:

```js
const y0 = spec.f(x0), m = spec.d(x0);
```

- `x0` is where the dot is along the sideways axis, creeping from the left to the right of the graph. `y0` is
  the curve's height there and `m` is its slope there (the derivative). The dot on the top graph is at
  (`x0`, `y0`) and the dot on the lower graph is at (`x0`, `m`): the top is the curve, the bottom is its slope.
  The trail is the derivative curve drawn from the left edge up to `x0`.

**The car.**

```js
d: (t) => (t <= 0 || t >= 40 ? 0 : (6 * 600 * (t / 40) * (1 - t / 40)) / 40),
```

- Before the start and after the stop the car is still, so the speed is 0. In between, with `u = t / 40` as how
  far through the trip it is, the speed is 6 × 600 × u × (1 − u) ÷ 40: zero at both ends, biggest at `u = 0.5`.

**The population.**

```js
d: (t) => { const P = BUG.f(t); return 0.5 * P * (1 - P / 1000); },
```

- `P` is the number of cells now. Growth per hour is half of `P`, braked by `(1 - P / 1000)`, which falls from
  nearly 1 (an empty dish) to 0 (a full one). It is biggest when `P` is 500: 0.5 × 500 × 0.5 = 125.

**Fitting words to the screen.** From `words()`:

```js
if (wide > head.w) { px *= head.w / wide; g.font = st.font(px, weight || ''); }
```

- `wide` is how wide the line of words would be. If it is wider than the space it has, the type is made
  smaller in the same proportion, so it fits on a phone.

## Numbers worth knowing

All checked in `tests/derivative.test.mjs`:

- **9.8 + 4.9 × h:** the average speed of the ball from 1 s to 1 s + h. For h = 1, 0.5, 0.1, 0.01 and 0.001:
  14.7, 12.25, 10.29, 9.849 and 9.8049 metres per second.
- **0.540:** the slope of `sin x` at x = 1 (it is `cos 1`).
- **1,000 times:** the zoom, from a window 6 wide to one 0.006 wide.
- **15 m/s (54 km/h):** the car's average speed over the trip; **22.5 m/s (81 km/h):** the highest the
  speedometer reaches, at 20 seconds. The speedometer reads 15 at about 8.45 s and 31.55 s.
- **9.19 hours, 500 cells, 125 cells per hour:** when the population is half full and growing fastest. At the start
  it grows at 4.95 cells per hour; at 24 hours it is at 999.4 cells and growing at 0.3 cells per hour.
- **+1 and −1:** the two slopes at the corner of `|x|`, for every gap size.

## Try this

- Open **Params** and set **show** to **average to instant**. Watch the pink words above the graph: the
  average speed falls from 17.15 m/s (gap 1.5 s: 9.8 + 4.9 × 1.5) to 9.805.
- Set **speed** to **0.3** to see the gap shrink slowly, or **3** to see it quickly.
- Pin **speedometer**. When the gold tangent is parallel to the pink dashed line, the speedometer is reading
  exactly 15 m/s. That happens twice.
- Change `H_END` from `0.001` to `0.1`. The pink line stops short of the gold one, and the average settles on
  10.29 instead of 9.8: a gap of 0.1 s is not yet small enough to be the speed at an instant.
- Pin **a corner**. Change `CORNER_H` from `[1.5, 0.01]` to `[1.5, 0.0001]`. The dots creep almost to the
  tip, and the slopes still read +1 and −1.

## Words on this page

[derivative](../glossary.md#derivative) · [rate of change](../glossary.md#rate-of-change) ·
[slope](../glossary.md#slope) · [secant](../glossary.md#secant) · [tangent](../glossary.md#tangent) ·
[limit](../glossary.md#limit) · [logistic growth](../glossary.md#logistic-growth) ·
[model](../glossary.md#model) · [velocity](../glossary.md#velocity)
