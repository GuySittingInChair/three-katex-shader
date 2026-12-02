---
summary: Exponential growth is multiplying by the same number again and again; a logarithm counts how many times you multiplied. On a chart of logarithms, steady multiplying is a straight line, and its steepness is the growth rate.
added: 2026-12-02
tags: math
---

# Exponential growth and logarithms: the maths of "times, times, times"

**In one sentence:** exponential growth is what you get when something is multiplied by the same number again and
again; a logarithm answers "how many times did we multiply?"; and on a chart that plots logarithms, steady
multiplying turns into a straight line whose steepness is the growth rate.

**Picture it:** take a sheet of paper 0.1 millimetre thick and fold it in half. It is now 0.2 millimetres thick.
Fold again: 0.4. Every fold multiplies the thickness by 2. After 10 folds the stack is 0.1 × 1,024 = 102.4
millimetres, about the length of your hand. After 20 folds it is 0.1 millimetres × 1,048,576, about 105 metres: the length
of a football pitch. (No real sheet of paper can be folded 20 times. The point is the arithmetic.) Growth by
repeated multiplying starts slowly and ends absurdly. It also has no steady "speed": how much it grows in a step
depends on how big it already is. The one steady thing is the **factor**, here "times 2 per fold".

**Why sketches need it:** in [Lyapunov Exponents](sketches/lyapunovExponents.md), two starting points a hair apart
drift further apart by multiplication: the gap is multiplied by roughly the same factor at every step. How fast
that happens is the whole story of chaos, and the number that measures it, the Lyapunov exponent, is a logarithm.
The charts also need it: a gap that goes from 0.0001 to 1 has grown 10,000 times, and only a logarithmic chart
can draw the start and the finish on one screen.

**Where you'll see it:** the gap charts in [Lyapunov Exponents](sketches/lyapunovExponents.md); the
"logarithmic scale" in [Six Thousand Worlds](sketches/exoplanets.md), where planet sizes from tiny to huge share one
axis; and anywhere a sketch says "per step" or "per second" about something that multiplies.

## Multiplying again and again

Start with a number, multiply by a **factor**, multiply the result by the same factor, and so on. After *n*
multiplications you have the start times the factor, *n* times over. In symbols that is start × factor^n, which
is read "factor to the power n".

- Factor 2, 10 times: 2 × 2 × 2 … ten twos, which is 1,024.
- A factor below 1 shrinks things. Factor 0.8 is "take away a fifth". After 10 steps of × 0.8 a gap is 0.8 to the
  power 10 = 0.107 of its old size: about a tenth.
- Factor 1 changes nothing. That is the border between growing and shrinking, and it matters in the Lyapunov
  story.

## The number e and the natural logarithm

Saying "times 2 each step" works, but it has an awkward side: to find the factor for ten steps you multiply
ten times, and to compare two growth rates you compare factors, not amounts. Mathematicians prefer a rate that
**adds** over time instead of multiplying. They get one by writing every factor as a power of a special
number called **e**, which is about 2.718. (It is a fixed constant, like π. Where it comes from does not matter
here; only what it is used for.)

The **natural logarithm**, written ln, is the question "what power of e gives me this number?":

- e to the power 0 is 1, so ln 1 = 0.
- e to the power 0.693 is 2 (to three figures), so ln 2 = 0.693. A rate of 0.693 per step means "doubles each step".
- e to the power 2.303 is 10, so ln 10 = 2.303.
- e to the power −0.693 is a half, so ln 0.5 = −0.693. Numbers below 1 have negative logarithms: negative means shrinking.

Here are some factors and their logarithms:

| Each step multiplies by | Its ln | In words |
|---|---|---|
| 10 | 2.303 | grows fast |
| 2 | 0.693 | doubles |
| 1.5 | 0.405 | grows by half |
| 1 | 0 | stays the same |
| 0.8 | −0.223 | shrinks by a fifth |
| 0.5 | −0.693 | halves |
| 0.1 | −2.303 | shrinks tenfold |

Two facts make logarithms useful:

1. **Rates add.** If one step has rate 0.693, ten steps have rate 10 × 0.693 = 6.93, and e to the power 6.93 is 1,024, the same as
   multiplying by 2 ten times.
2. **A logarithm turns multiplying into adding.** ln(2 × 3) = ln 6 = 1.792, and ln 2 + ln 3 = 0.693 + 1.099 = 1.792.
   So to see what a long chain of different stretches does overall, add up their logarithms. Then divide by
   the number of steps to get the typical stretch per step. This is exactly how the Lyapunov exponent is worked out.

## Powers of ten: what 10⁻⁴ means

The little raised number counts how many times to divide. 10² is 100, 10⁻² is 1 ÷ 100 = 0.01, and 10⁻⁴ is 1 ÷ 10,000 =
0.0001, written in a sketch as 10⁻⁴ or sometimes 1×10⁻⁴. The "×10" beside a number like 8×10⁻⁵ means 8 hundred-thousandths:
0.00008.

## Log charts: steady multiplying is a straight line

On an ordinary chart, equal steps up mean equal amounts added. On a **logarithmic chart** equal steps up mean equal
*factors*. The gridlines in the Lyapunov sketch's gap chart are labelled 1, 0.01, 0.0001, 0.000001: each line is
100 times smaller than the one above, and they are drawn the same distance apart.

On such a chart a quantity multiplied by the same factor every step moves up by the same distance every step. That
is a straight line. A steeper line means a bigger factor; a line sloping down means shrinking; a flat line means a
factor of 1. In the sketch the height is the natural logarithm of the gap, so the slope of the line, read in "up per
step along", is the growth rate directly, in the units of the table above.

Example: the gap starts at 0.0001 and the sketch says the rate is 0.693 per step. To reach 1 the gap must grow
by a factor of 10,000; ln 10,000 = 9.21; at 0.693 per step that takes 9.21 ÷ 0.693 = 13.3 steps. In the sketch's first view the
bright line does reach the top after about 13 steps, and then it flattens, because a gap between two numbers that
both live between 0 and 1 cannot be bigger than 1. A straight line that suddenly goes flat is a quantity that
has run out of room.

## What it looks like in the code

From `src/sketches/lyapunovExponents.js`, the one line that takes a logarithm:

```js
const lnAbs = (v) => Math.log(Math.max(Math.abs(v), 1e-300));
```

- `Math.log` is the **natural** logarithm (ln) in JavaScript, even though other languages use "log" for something else.
- `Math.abs` drops a minus sign. A stretch of −3 means "three times as far apart, with the two points swapped
  sides"; for distances only the size matters, so the sign goes.
- `Math.max(…, 1e-300)` stops the answer from ever being the logarithm of zero, which would be minus infinity and
  would ruin an average. The number 1e-300 is 10⁻³⁰⁰, far smaller than anything the sketch meets. Its logarithm is
  −690.8, which is large and negative but still an ordinary number.

The guide line in the first view comes from these two lines:

```js
const lnd0 = Math.log(C.d0), nEnd = C.exact > 0 ? Math.min(STEPS1, (0 - lnd0) / C.exact) : STEPS1;
...
dashed(g, B.X(0), B.Y(lnd0), B.X(nEnd), B.Y(lnd0 + C.exact * nEnd), GOLD, 2);
```

- `C.d0` is the starting gap, 0.0001, and `lnd0` is its logarithm, −9.21. `C.exact` is the exact growth rate
  (0.693 for the first case).
- `nEnd` is how many steps the line should run. For growth (`C.exact > 0`) the line stops when the gap reaches 1, whose
  logarithm is 0: that is `(0 - lnd0) / C.exact` = 9.21 ÷ 0.693 = 13.3 steps. `Math.min(STEPS1, …)` stops it at the edge of the
  chart (30 steps) if it would run longer. For shrinking there is no top to hit, so it runs the whole chart.
- The `dashed(...)` call draws a straight line from (step 0, height `lnd0`) to (step `nEnd`, height
  `lnd0 + C.exact * nEnd`). That is the rule "height now = starting height + rate × steps".
- `B.X` and `B.Y` turn a step number and a height into screen pixels.

## Try this

- Open your browser's console (usually the F12 key) and type `Math.log(2)`. It answers 0.6931471805599453. Type
  `Math.exp(0.6931471805599453 * 10)`: that is e to the power 6.93, and it answers 1,024, give or take a rounding error in the
  last digit.
- On paper: 0.8 multiplied by itself 10 times. You should get 0.107.
- In the sketch's first view, the bright line starts on the 0.0001 gridline and climbs to the line labelled 1. That is two
  gridlines up, each a hundredfold, and each worth a logarithm of 4.61 (ln 100): 2 × 4.61 = 9.21, the same
  ln 10,000 as above.

## Related

- [Lyapunov exponents: how fast neighbours part](lyapunov-exponents.md), which uses all of this.
- [Derivatives: how fast something changes right now](derivative.md): growth "per step" is the stepwise cousin of a rate of change.
- [The logistic map](logistic-map.md): a rule where growth is checked by crowding.
