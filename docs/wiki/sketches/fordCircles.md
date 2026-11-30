---
summary: A circle above every fraction, zoomed ten million times into one number; the big circles near it are always its best fractions.
added: 2026-11-30
---

# Ford Circles: in plain English

File: `src/sketches/fordCircles.js` · Mode: 3d (drawn on the [2D stage](../stage-2d.md)) · Category: Number
Theory

**What you see:** a horizontal line, the number line, with circles standing on it, from huge ones to specks,
packed so that they touch but never overlap. A green dashed line marks one number, and the view zooms in on it,
ten million times over half a minute. However far it zooms, the picture looks the same: a few big circles and
swarms of smaller ones in the gaps. Some circles are outlined in gold; their labels, like 34/55, are the
fractions they belong to. Then it moves on to the next number.

**The idea behind it:** in 1938 the mathematician Lester Ford drew a circle above every
[fraction](../rational-numbers.md) p/q (in lowest terms, so 2/4 counts as 1/2), touching the number line at
p/q, with diameter 1/q². So 1/2 gets a circle a quarter wide; 1/3 a ninth; 1/100 a ten-thousandth. Fractions
with small bottoms get big circles.

Three surprising things are true:
- **No two circles overlap.** Ever.
- **Two circles touch exactly when |ps − qr| = 1** (for p/q and r/s). 1/2 and 2/3 touch, since 1·3 − 2·2 = −1.
- **The biggest circle in the gap between two touching ones** belongs to (p+r)/(q+s): add the tops, add the
  bottoms. Between 1/2 and 2/3 sits 3/5.

That makes the circles a map of how well numbers can be approximated by fractions. Zoom in on a number that
isn't a fraction and the next big circle close to it is always its next *best approximation*: the fraction
that gets closer than any other with a bottom that size. Those are the *convergents* of its continued fraction
(see [Fractions and best approximations](../rational-numbers.md)). For the golden ratio they are ratios of
Fibonacci numbers: 1/2, 2/3, 3/5, 5/8, 8/13 … the gold circles in the first zoom.

**Where the data comes from:** no data. The four numbers zoomed into are φ − 1 (the golden ratio's fractional
part, 0.618…), √2 − 1, π − 3 and e − 2.

**How it's built:**
- Each frame works out which fractions could be visible: every bottom q up to the square root of the zoom (any
  bigger and the circle is under a pixel), and for each q every top p that lands in the view.
- Fractions not in lowest terms are skipped, using the greatest common divisor.
- The target's convergents are worked out from its continued fraction; those circles are drawn in gold.
- The zoom is smooth on a logarithmic scale: each second multiplies it by about the same amount.

## The equation

- **circle at p/q: diameter 1/q²; touching ⟺ |ps − qr| = 1:** the construction and its key fact.
- **The target = [0; a₁, a₂, …]:** its continued fraction. The golden ratio's is all 1s, the slowest possible.
- **zoom ×…: p/q is off by …/q²:** the current biggest gold fraction near the target, and how far it misses,
  measured in units of 1/q². For the golden ratio this settles at 0.447, which is 1/√5.

## A tour of the file

The continued fraction and convergents, in `convergents()`:

```js
y = 1 / frac;
const a = Math.floor(y);
terms.push(a);
[p0, p1] = [p1, a * p1 + p0];
[q0, q1] = [q1, a * q1 + q0];
```

- Take the part after the decimal point, turn it upside down (`1 / frac`), and the whole-number part of that is
  the next term `a`. Repeating that peels the number apart.
- The last two lines build the next best fraction from the previous two: new top = a × last top + the one
  before, and the same for the bottom. For the golden ratio every `a` is 1, so each top and bottom is the sum of
  the previous two: Fibonacci numbers.

Which circles to draw, in `update()`:

```js
const qMax = Math.min(200000, Math.floor(Math.sqrt(k)));
```

- `k` is pixels per unit of the number line. A circle with bottom q is k/q² pixels across, so beyond q = √k it
  is smaller than a pixel and isn't drawn.

```js
const pLo = Math.ceil((left - r) * q), pHi = Math.floor((left + W + r) * q);
```

- For one bottom q, the tops p whose circles could reach into the view: from the left edge to the right edge,
  widened by the circle's radius `r`.

## Numbers worth knowing

Checked by running the sketch's own `convergents()` in Node:

- **0/1, 1/1, 1/2, 2/3, 3/5, 5/8, 8/13, 13/21, 21/34, 34/55:** the golden ratio's best fractions.
- **0.4472:** how far those miss, times q², in the long run: exactly 1/√5. Hurwitz proved in 1891 that every
  irrational number has infinitely many fractions closer than 1/(√5 q²), and the golden ratio is the number
  that barely manages it.
- **π − 3 = [0; 7, 15, 1, 292, …]:** its best fractions are 1/7, 15/106, 16/113: so π ≈ 22/7 and 355/113. The
  big 292 is why 355/113 is so good (right to six decimal places).
- **10⁷:** the zoom. At the end, the view is about a ten-millionth of the number line wide.

**Try this:** add a fifth number to `TARGETS`, for example
`{ name: '\\sqrt{3} - 1', x: Math.sqrt(3) - 1 },` on a new line after the `e - 2` one. Its continued fraction is
[0; 1, 2, 1, 2, …] and its gold circles are 1/1, 2/3, 3/4, 8/11, 11/15, 30/41: a pattern repeating every two
steps. The continued fraction of the square root of any whole number that isn't itself a square repeats like
this (Lagrange proved it in 1770).

**Words on this page:** [Ford circle](../glossary.md#ford-circle), [continued fraction](../glossary.md#continued-fraction),
[convergent](../glossary.md#convergent), [golden ratio](../glossary.md#golden-ratio)
