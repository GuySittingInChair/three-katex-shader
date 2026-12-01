---
summary: Finding a hard answer by averaging many random tries, and why four times as many tries only halves the error; the idea behind path tracing.
added: 2026-12-01
tags: math
---

# Monte Carlo: finding answers by averaging random tries

**In one sentence:** when an exact answer is too hard to work out, you can get a good estimate by trying
the problem many times with random choices and averaging the results; the more tries, the closer you get, but
slowly (four times as many tries cuts the typical error in half).

**Picture it:** you want to know the average height of everyone in a city of a million people. You cannot measure
all of them. So you stop 100 people at random in the street and average their heights. Stop another 100 and
you get a slightly different answer. Stop 10,000 and the answer barely moves between tries. Each person you
stop is a **sample**; the average of the samples is the **estimate**. Nobody has to be clever about *which*
people to stop. They only have to be picked fairly.

The name comes from the Monte Carlo casino. The method was worked out in the 1940s by mathematicians and
physicists at Los Alamos (Stanislaw Ulam, John von Neumann and Nicholas Metropolis among them), who needed
answers about neutrons bouncing around inside bombs and reactors that no pencil-and-paper sum could give.

**Why sketches need it:** the brightness of one spot on a wall depends on light that came straight from the lamp,
light that bounced off the floor first, light that bounced off the floor, then the ceiling, then the red wall,
and so on without end. Adding up every possible route is impossible. Following a few random routes and averaging
them is easy, and it gets closer to the truth the more you follow. That is how [Path Tracing in
Flatland](sketches/pathTracingFlatland.md) finds the light in its room. See [Path tracing](path-tracing.md) for
the light side of the story.

**Where you'll see it:** [Path Tracing in Flatland](sketches/pathTracingFlatland.md). Other sketches roll dice
too, but this is the one where the dice are *averaged* to find a number. (The subject map also files Earworm
SIR and Ising Mood Ring under Monte Carlo, because they run on random choices; see [Where the ideas come
from](_sources.md).)

## The three things to know

**1. It is fair, not accurate.** One sample can be wildly wrong. The *average* of many samples is what
you trust. In the sketch's shadow pixel, a single path brings back either 0 (most of the time: about 88% of paths) or
a bright number up to about 9. The true answer is about 0.46, a number almost no single path ever returns.

**2. The error shrinks like 1/√N.** (Read "√N" as "the square root of N", the number that, multiplied by
itself, gives N. √4 = 2, √100 = 10, √4096 = 64.) If one sample typically misses by an amount *σ* (the Greek
letter sigma, the "spread" of the samples, how far a typical one sits from the average), then the average of
*N* samples typically misses by σ/√N. This is called the **standard error**.

In words: to halve the error you need four times as many samples; for a tenth of the error, a hundred times
as many. That is the price of the method, and it is why noisy pictures are slow to clean up.

The shadow pixel has σ = 1.44 and an average of 0.46. So:

| paths averaged (N) | typical error (σ/√N) | as a share of 0.46 |
|---|---|---|
| 1 | 1.44 | 313% |
| 16 | 0.36 | 78% |
| 64 | 0.18 | 39% |
| 256 | 0.09 | 20% |
| 4,096 | 0.0225 | 4.9% |
| about 98,000 | 0.0046 | 1% |

Put the other way round: about 3,900 paths give a 5% error, and about 98,000 are needed for 1%.

**3. Nobody needs to know the answer's shape.** The method works whatever the room looks like, because
it never has to solve for the whole room: it only has to follow one path at a time. That is why path
tracing handles any scene at all.

## What it looks like in the code

The whole method is these lines, from `src/sketches/pathTracingFlatland.js`:

```js
for (let k = 0; k < spp; k++) {
	const [dx, dy] = cameraDir(i, n, rand());
	const c = radiance(scene, CAMERA.x, CAMERA.y, dx, dy, rand, maxBounces);
	r += c[0]; g += c[1]; b += c[2];
}
return [r / spp, g / spp, b / spp];
```

- `for (let k = 0; k < spp; k++)` repeats the lines inside `spp` times (see [Decisions and
  loops](js-decisions-and-loops.md)). `spp` means *samples per pixel*: how many random tries to average.
- `cameraDir(i, n, rand())` picks a direction for pixel number `i` out of `n`; `rand()` is a random number
  between 0 and 1 that wobbles the direction a little inside the pixel.
- `radiance(...)` follows one whole random path and says how much light it brought back, as three numbers:
  red, green and blue. That is one *sample*.
- `r += c[0]; ...` adds that sample into three running totals.
- The last line divides each total by `spp`: the average. That average is the pixel's brightness.

## Try this

- Open **Params**, set **show** to **averaging**, and watch the gold line. It lurches at first, then settles
  towards the green line. The blue funnel is the typical error σ/√N: it narrows slowly, and the gold line
  stays inside it most of the time.
- Set **show** to **the image**. Row 1 is one path per pixel, row 2 is two, and so on up to 512. Each row has
  twice the paths of the one above, and the grain in the top rows fades much more slowly than you
  might hope: 1/√N again.
- Move **bounces** to **1** while on **averaging**. The shadow pixel then gets no direct light at all, so
  every single path brings back exactly 0 and there is nothing to average: the line stays flat. Put **bounces**
  back up and the paths that find the lamp by bouncing bring the pixel to life.

## Related

- [Path tracing: light that bounces](path-tracing.md): the method this was written for.
- [Random numbers, and seeds that make them repeatable](randomness.md): where the dice come from.
- [Path Tracing in Flatland: in plain English](sketches/pathTracingFlatland.md)

## Words on this page

[Monte Carlo method](glossary.md#monte-carlo-method) · [Monte Carlo sample](glossary.md#monte-carlo-sample) ·
[standard error](glossary.md#standard-error) · [random](glossary.md#random)
