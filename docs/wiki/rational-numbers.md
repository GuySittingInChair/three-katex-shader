---
summary: Fractions, the numbers between them, and how to find the best fraction for any number using a continued fraction.
added: 2026-11-30
tags: math
---

# Fractions and best approximations

**In one sentence:** every number can be approached by fractions, and a *continued fraction*, a way of peeling a
number apart one whole number at a time, finds its *best* fractions: closer than any other fraction with a
bottom that small.

**Picture it:** a dial that can only be set to fractions, but any fraction you like. You want to hit π. 3/1 is
close. 22/7 is much closer, and its bottom is only 7. 333/106 is closer still, and 355/113 is so close it is
right to six decimal places, with a bottom of only 113. Some numbers let you get close cheaply like that; others
make every fraction work hard.

**Why sketches need it:** fractions turn up wherever things repeat in step: gears, musical intervals, orbits in
resonance (two moons going round 1 : 2), the spirals of a sunflower. And numbers that are badly approximated by
fractions avoid lining up, which is why the golden angle spreads sunflower seeds so evenly.

**Where you'll see it:** [Ford Circles](sketches/fordCircles.md), which draws a circle above every fraction and
zooms into four famous numbers. `sunflowerPhyllotaxis.js` uses the golden angle. The Kirkwood gaps in the
asteroid belt (`asteroidBelt.js`) are where orbits would be in simple fraction ratios with Jupiter's.

## Continued fractions

Take a number, say 0.618… (the golden ratio minus 1). Write down its whole-number part (0), keep what's left,
turn it upside down (1 ÷ 0.618… = 1.618…), and repeat: whole part 1, left over 0.618…, upside down 1.618…, whole
part 1, … The whole parts, written [0; 1, 1, 1, …], are its continued fraction. For π − 3 they are
[0; 7, 15, 1, 292, …].

Stopping after a few terms and folding back up gives the **convergents**, the best fractions. For π − 3 they are
1/7, 15/106, 16/113 (so π ≈ 22/7 and 355/113). The bigger a term, the bigger the jump in accuracy at that step:
the 292 is why 355/113 is so good. The golden ratio's terms are all 1, the smallest possible, so its fractions
improve as slowly as any number's can. Its convergents are ratios of Fibonacci numbers (1/2, 2/3, 3/5, 5/8 …),
and how far they miss, times the bottom squared, settles at 1/√5 = 0.447: the most any number can force (Hurwitz,
1891).

## The fraction between two fractions

Between 1/2 and 2/3, which fraction has the smallest bottom? Add the tops and add the bottoms: 3/5. That sum,
called the *mediant*, always lies between them, and when the two are neighbours in the sense |ps − qr| = 1 it is
the simplest fraction between them. Repeating this from 0/1 and 1/1 produces every fraction exactly once (the
Stern–Brocot tree), and listing all fractions with bottoms up to some size in order gives a *Farey sequence*.

## What it looks like in the code

From `src/sketches/fordCircles.js`, peeling a number into its continued fraction and building the best
fractions:

```js
y = 1 / frac;
const a = Math.floor(y);
terms.push(a);
[p0, p1] = [p1, a * p1 + p0];
[q0, q1] = [q1, a * q1 + q0];
```

- `frac` is what's left after removing the whole part; `1 / frac` turns it upside down; `Math.floor` takes the
  next whole part `a`.
- The last two lines are the folding back up: each new best fraction's top is `a` times the last top plus the
  one before; the same for the bottom.

And skipping fractions not in lowest terms, when drawing the circles:

```js
if (gcd(Math.abs(p), q) !== 1) continue;
```

- `gcd` is the greatest common divisor: if top and bottom share a factor (like 2/4), the fraction is already
  drawn as a simpler one (1/2), so it is skipped.

## Try this

- In `fordCircles.js`, change `const DEPTH = 7;` to `const DEPTH = 3;`. Each zoom now stops at a thousand times,
  where the golden ratio's gold circles are still big enough to label: 21/34 is about 470 pixels across on a
  laptop screen, 34/55 about 180, 55/89 about 70. Each is roughly 2.6 times smaller than the one before, the
  golden ratio squared, because each Fibonacci bottom is about 1.6 times the last and the size goes with
  1/q².

**Related:** [Ford Circles](sketches/fordCircles.md) · [Infinity: why some are bigger than
others](infinity.md) · [Sine and cosine](sine-and-cosine.md)
