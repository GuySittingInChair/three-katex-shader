---
summary: The derivative is how fast something is changing at one instant: the slope of the line that touches its graph at that point. Average rates, zooming in, and why a corner has none.
added: 2026-12-01
tags: math
---

# Derivatives: how fast something changes right now

**In one sentence:** the derivative of something that changes is its rate of change at a single instant: how
fast it is going up or down right now, which on a graph is the steepness of the curve at that point.

**Picture it:** you are in a car and look at the speedometer. It says 50 km/h. That number is not how far you
have travelled in the whole trip divided by the whole trip. It is how fast you are going *this very moment*.
But how can a moment have a speed? In a moment, no time passes, and you go no distance. The trick behind the
derivative is to measure the speed over a short stretch (the last second, say), then a shorter stretch (a
hundredth of a second), then a shorter one, and watch what number those answers settle on. The number they
settle on is the speed at that instant. That is the whole idea of this page.

**Why sketches need it:** almost every sketch on this site that moves is driven by rates of change. A
planet's speed is the rate its position changes; its pull on other things changes that speed. A population
grows at a rate that depends on how big it already is. A rule like "the thing changes by this much each
moment" is called a *differential equation*, and a derivative is the "how much it changes each moment" part.
Without the derivative you can describe what a sketch looks like at one instant, but not how it moves.

**Where you'll see it:** [Derivatives: Slope at a Moment](sketches/derivativeSlope.md) is the sketch about the
idea itself. Velocity (which way and how fast something is heading, a derivative of position) turns up in
[Boids Flock](sketches/boidsFlock.md) and in nearly every simulation. The slope of a wave is what the
[sine and cosine](sine-and-cosine.md) page's pair of curves are about.

## Reading a graph

A **graph** is a drawing of one number against another. Here the sideways direction is time, and the up
direction is something that changes with time: the distance a ball has fallen, the number of cells in a dish.
Each moment in time has one point on the curve, at the height of the thing at that moment.

The **slope** of a straight line is how steep it is, and you get it by *rise over run*: how far the line goes
up, divided by how far it goes along. A line that goes up 10 metres while going along 2 seconds has a slope of
10 ÷ 2 = 5 metres per second. The unit of a slope is always "the up-unit per the along-unit", which is exactly
the unit of a *rate*. That is why a slope on a distance-against-time graph is a speed.

A slope can be above zero (the line rises as you go right), below zero (it falls), or zero (it is flat).

A curve is not straight, so it does not have one slope. It has a different steepness at each point. The
derivative is how to say exactly what "the steepness of a curve at a point" means.

## Average rate, then instant rate

This is the heart of it, and the sketch's first view shows it. A ball is dropped. In physics, a ball dropped
from rest has fallen about 4.9 × t × t metres after t seconds, where the 4.9 is half of the pull of gravity
(9.8 metres per second, every second) and the air is ignored. In code, from `src/sketches/derivativeSlope.js`:

```js
export const BALL = { f: (t) => 4.9 * t * t, d: (t) => 9.8 * t };
```

- `f` is how far it has fallen after `t` seconds. After 1 second: 4.9 metres. After 2 seconds: 4.9 × 4 = 19.6
  metres.
- `d` is the derivative: its speed. We'll come back to where 9.8 × t comes from.

**Average speed.** Between 1 second and 2 seconds the ball fell from 4.9 to 19.6 metres, a gap of 14.7 metres in
1 second: an average of 14.7 metres per second. On the graph, you join the two points with a straight line and
read off its slope. A straight line joining two points of a curve is called a **secant**, from the Latin for
"cutting", because it cuts through the curve. Its slope is the **average rate of change** over the stretch.
The code is the rise over the run:

```js
export const secant = (f, x, h) => (f(x + h) - f(x)) / h;
```

- `f(x + h) - f(x)` is the rise: how much `f` changed between time `x` and a time `h` later.
- `/ h` divides by the run, the length of the stretch.

**Shrink the stretch.** Keep the first point at 1 second, and move the second point closer. For this ball, with
a gap `h`, the answers are:

| gap h | average speed from 1 s to 1 s + h |
|---|---|
| 1 s | 14.7 m/s |
| 0.5 s | 12.25 m/s |
| 0.1 s | 10.29 m/s |
| 0.01 s | 9.849 m/s |
| 0.001 s | 9.8049 m/s |

The numbers are heading for 9.8. You can see why from a little algebra (the arithmetic of letters standing for
numbers). The rise is 4.9 × (1 + h)² − 4.9. Multiplying out (1 + h)², which is 1 + 2h + h², the rise is
4.9 × (2h + h²), and dividing by h leaves **9.8 + 4.9 × h**. Check it against the table: for h = 0.5 that is
9.8 + 2.45 = 12.25. As h gets tiny, the 4.9 × h part vanishes and 9.8 is left. Nine point eight is the speed
at exactly 1 second: about 35 kilometres an hour.

That "what the average settles on as the gap shrinks to nothing" has a name: a **limit**. The derivative is
written out as a limit:

> f′(x) = the limit, as h shrinks to 0, of (f(x + h) − f(x)) ÷ h

In words: the derivative at x is the number that the average rate over a gap h settles on as the gap shrinks.
The little tick in f′ (said "f prime") means "the derivative of f". Another way of writing it is df/dx, said
"dee f by dee x": a tiny change in f divided by the tiny change in x that caused it. The line that the secant
turns into is the **tangent**, from the Latin for "touching": the straight line that touches the curve at that
one point and has the same slope as the curve does there. In the sketch, the dashed gold line is the tangent,
and the pink line (the secant) swings round to lie on top of it.

Two honest notes. First, h never actually *is* zero (dividing by zero is not allowed); the limit is about
where the answers are heading. Second, the answer for a falling ball is exactly the speed a stopwatch would
measure at 1 second, which is why it is called the *instantaneous* rate of change.

**The surprise in the table:** the average from 1 s to 2 s (14.7) is exactly the instant speed halfway
between, at 1.5 s (9.8 × 1.5 = 14.7). That is a fact about any curve of the form "a number times t times t".
It is not true of every curve.

## Zooming in

There is a second way to see why a tangent line makes sense, and it is the sketch's second view. Look at a
smooth curve through a magnifying glass. Zoom in far enough and the curve stops looking bent. It looks like a
straight line, and that line is the tangent. The sketch zooms into the wave `y = sin x` at x = 1, where the slope is
about 0.540.

From the sketch, the window is made as tall as it is wide in real units, so the slope you see on screen is the
true slope:

```js
const hw = w * (bh / bw);                          // half the window's height in graph units
```

- `w` is half the window's width, in graph units. `bh / bw` is the box's height divided by its width, so
  `hw` is half the window's height. The window shows the same number of graph units sideways and up for each
  pixel, so a slope of 1 looks like a diagonal at 45 degrees.

The window starts 6 wide and ends 0.006 wide, a thousand times closer. At the start the gap between the curve
and the tangent line, at the edge of the window, is a bit over half (0.54) of the window's width. At the end it is
0.063 % of the window's width: you cannot see it. The gap shrinks faster than the window does, which is
exactly what "the tangent is a very good straight-line copy of the curve, close up" means.

This is also why the derivative is useful for guessing: close to a point, a curve behaves like its tangent.

## The slope as a graph of its own

Every point on a curve has its own slope. Write them down as you go along and you get a second curve: the
**derivative function**, a graph of the slope against the same sideways axis. The sketch's third view draws
it live. A dot slides along the wave `y = sin x`; the tangent there is drawn, coloured green while the wave rises
and red while it falls; and the lower graph plots the slope as a trail behind the dot.

What you see in that lower graph:

- At x = 0 the wave rises at its steepest: the slope is 1 (up 1 for every 1 along).
- At the top of the first hill, x = π ÷ 2 (about 1.57), the tangent is flat: slope 0.
- Going down the far side the slope is negative, and it is steepest downhill (−1) at x = π (about 3.14).
- At the bottom of the valley, x = 3π ÷ 2 (about 4.71), the slope is 0 again.

The slope graph is the wave shifted a quarter of a wave along: it is the cosine. This is the fact that the
derivative of `sin x` is `cos x`. In the code, the sine and its derivative are kept together as a pair:

```js
export const WAVE = { f: Math.sin, d: Math.cos };
```

A flat tangent (slope zero) happens at the tops and bottoms of hills. That is why finding where the slope is
zero is the standard way to find where something is greatest or least.

## Four things to differentiate

Each of these has a function `f` and its hand-worked derivative `d`. The tests check each `d` against a slope
measured numerically from `f`, so a typing slip would be caught.

**A falling ball**, above: `f = 4.9 t²`, `d = 9.8 t`. The rule for a "t times t" shape is that the derivative
of a × t² is 2 × a × t.

**A car on a trip** (the sketch's fourth view). It sets off, speeds up, and eases to a stop, covering 600
metres in 40 seconds. The distance curve is a smooth S-shape:

```js
f: (t) => 600 * (3 * clamp01(t / 40) ** 2 - 2 * clamp01(t / 40) ** 3),
d: (t) => (t <= 0 || t >= 40 ? 0 : (6 * 600 * (t / 40) * (1 - t / 40)) / 40),
```

- `clamp01` keeps a number between 0 and 1, so before the start the car sits at 0 and after the end at 600.
- `t / 40` is how far through the trip it is, from 0 to 1. Call it u. The shape 3u² − 2u³ rises smoothly from 0
  to 1 and is flat at both ends, so the car starts and stops gently.
- The derivative of that shape is 6u(1 − u), shrunk by the 40 seconds the trip takes: that is the `d` line. It is 0
  at both ends and largest in the middle.

The numbers: the **average** speed over the trip is 600 ÷ 40 = 15 metres per second, which is 54 kilometres
an hour. But the speedometer, which reads the slope at the moment, reaches 6 × 600 × 0.25 ÷ 40 = 22.5
metres per second, which is 81 kilometres an hour, at 20 seconds. Along the way the speedometer reads exactly
the average (15 m/s) twice, at about 8.45 seconds and again at about 31.55 seconds. The sketch draws the
average as a pink dashed line: in the upper graph it is the straight line from start to finish, in the lower
graph it is a flat line at 15. The curve and the slope are two different things from the average, and the
gold tangent is always the one that matches the speedometer.

**A population** (the fifth view). A dish with room for 1,000 cells, starting with 10, growing at a rate of 0.5
per hour when there is plenty of room. This is a *model*, an invented but realistic recipe, not measurements
of real cells. The curve is called the *logistic* curve (first proposed by the Belgian mathematician
Pierre-François Verhulst in 1838):

```js
d: (t) => { const P = BUG.f(t); return 0.5 * P * (1 - P / 1000); },
```

- `P` is the number of cells now.
- The growth per hour is 0.5 × P × (1 − P ÷ 1000). When there are few cells, (1 − P ÷ 1000) is close to 1 and
  growth is about "half of P per hour": the more cells, the faster they multiply. When the dish is nearly full,
  (1 − P ÷ 1000) is close to 0 and growth stops.

So the speed of growth is not highest at the end, when there are the most cells. It is highest in the middle,
when the dish is half full: 500 cells, growing by 0.5 × 500 × 0.5 = 125 cells per hour, at 9.19 hours. At the
very start the growth is only 0.5 × 10 × 0.99 = 4.95 cells per hour, and at 24 hours almost nothing: the
population is 999.4 and growing by less than half a cell per hour. The steepest point of the S-curve is its middle,
and the lower graph's hump peaks there.

**The wave**, above: `sin x` and `cos x`.

## When there is no derivative

Some curves have points where you cannot draw one tangent. The sketch's sixth view shows the standard
example, the shape `|x|` (the *absolute value*: x with its minus sign dropped, so the curve is a V). At the point of
the V, x = 0:

- from the right, the average rate over any gap is (h − 0) ÷ h = 1;
- from the left, it is (h − 0) ÷ (−h) = −1.

The two sides give different answers, and shrinking the gap changes nothing: they are the same 1 and −1 for
a gap of 1.5 and for a gap of a millionth. The limit does not exist, so at the corner there is no derivative.
Everywhere else on the V (x = 1, say) there is a perfectly good slope.

The rule to take from it: a derivative needs a smooth point. Zoom into the sine wave at any point and it turns into
a line. Zoom into the corner of the V and it is a corner forever.

## What it looks like in the code

Nothing in the browser calculates derivatives for you; each function here comes with its derivative worked out
by hand. The drawing code then does what the pictures above do. To draw a tangent line it needs a point and a
slope, and the line `y = y0 + m × (x − x0)` goes through (x0, y0) with slope m:

```js
g.beginPath(); g.moveTo(ax.X(xa), ax.Y(y0 + m * (xa - x0))); g.lineTo(ax.X(xb), ax.Y(y0 + m * (xb - x0))); g.stroke(); g.setLineDash([]);
```

- `y0 + m * (xa - x0)` is the height of the line at the left end `xa`: start at `y0`, and for every step `xa − x0`
  along, go `m` times as far up. The same at the right end `xb`.
- `ax.X` and `ax.Y` turn numbers on the graph into pixels on the screen.
- `moveTo` puts the pen at the left end, `lineTo` draws to the right end, and `stroke` inks it. The last call
  switches off dashes, which the line may have been drawn with (the dashed gold tangent), so the next thing
  drawn is solid.

## Try this

- Open the sketch, set **show** to **average to instant**, and watch the pink line's slope in the top corner
  settle onto 9.8 as the gap shrinks to 0.001.
- On the same view, change the 4.9 in `BALL` to 0.8 and the 9.8 to 1.6. That is a ball falling on the Moon,
  where gravity is about 1.6 metres per second, every second (6 times weaker), and half of 1.6 is 0.8. The ball
  falls more slowly and the pink line now settles on 1.6 m/s. (The rule: if `f` is `a * t * t`, then `d` is
  `2 * a * t`. Change one without the other and the pink line will no longer settle on the gold one.)
- On **speedometer**, find the two moments when the gold tangent is parallel to the pink dashed line: those
  are the two times the speedometer reads 15 m/s.
- On **growth**, change the 0.5 in `BUG` to 1 in all three places it appears (`r: 0.5`, the `Math.exp(-0.5 * t)`
  in `f`, and the `0.5 * P` in `d`). The dish reaches half full at 4.6 hours instead of 9.2, and the peak rate
  doubles to 250 cells per hour (the rate times 1,000 cells, divided by 4).

## Related

- [Derivatives: Slope at a Moment](sketches/derivativeSlope.md): the walkthrough for the sketch.
- [Taylor series: a curve as a sum of powers](taylor-series.md): what you get by matching the slope, then the bend,
  then the next derivative, and so on.
- [Sine and cosine: the wave-makers](sine-and-cosine.md): the pair of curves where one is the slope of the other.
- [Bifurcation Diagram](sketches/bifurcationDiagram.md): a step-by-step cousin of the population curve here (the
  logistic *map*), where growth is counted in jumps, not by a smooth rate.
- [The 2D stage](stage-2d.md): the drawing board the sketch uses.
- [Glossary](glossary.md): derivative, slope, secant, tangent, limit.
