---
summary: Linear programming finds the best choice among all choices that obey a list of straight-line limits. The limits carve out a flat shape, the best choice is always at a corner, and the simplex method walks from corner to corner, uphill only, until it cannot improve.
added: 2026-12-01
tags: math
---

# Linear programming: the best choice under straight-line limits

**In one sentence:** linear programming is choosing the best option from everything that fits inside a list of
limits, when every limit and the thing you are trying to make large (or small) are straight-line rules; the limits
cut out a flat shape, the best choice is always at one of its corners, and the simplex method finds it by
walking from corner to corner.

**Picture it:** you run a small bakery. You can bake trays of bread and trays of cakes. Bread earns more per
tray, but it also eats more oven time, so you cannot bake bread all day. Flour runs out. The shop only
sells so many cakes. Every one of those limits rules out some plans. What is left is a set of plans that
*could* be done, and among them you want the one that earns most. Now imagine laying every possible plan out
on a map, bread along the bottom and cakes up the side. The limits fence off an area of the map. You want the
spot inside the fence that earns most. Picture a hill that slopes the same way everywhere, like a plain tilted
ramp: the highest spot inside any fence is always at a corner of the fence, never in the middle of a field.
That is the whole idea, and the rest of this page shows why.

**Why sketches need it:** [Linear Programming: The Best Corner](sketches/linearProgramming.md) is the sketch about it.
It follows on from [Linear systems](linear-systems.md): there, equations that must all hold *exactly* gave a
meeting point of lines; here, rules that only have to hold *at most* give a whole region, and the lines that
bound it still meet at its corners. The same table-and-pivot moves from elimination come back in the simplex
method below.

**Where you'll see it:** the idea is used wherever somebody has a budget of something (time, money, flour,
trucks, hours of staff) and wants the best use of it. Typical textbook cases are: which foods meet a person's
nutrition needs at the lowest cost; how to send goods from several warehouses to several shops at the lowest
shipping bill; how to timetable staff so every shift is covered with the fewest people; and how to blend raw
ingredients into a product at least cost. The sketch uses the bakery. The simplex method, described below, is
usually credited to George Dantzig.

## Inequalities and the feasible region

The previous page had equations such as `x + 2y = 5`, where the two sides must be *equal*. A limit is different: it
says one side must be **at most** the other. That is an **inequality**, written with the sign `≤`, which reads
"is less than or equal to". The bakery has four limits. Let `x` be the number of trays of bread and `y` the
number of trays of cakes. From `src/sketches/linearProgramming.js`:

```js
  { name: 'oven', a: 6, b: 4, c: 24, text: 'oven: 6x + 4y ≤ 24' },      // oven hours: bread uses 6 per tray, cakes 4; 24 available
  { name: 'flour', a: 1, b: 2, c: 6, text: 'flour: x + 2y ≤ 6' },       // flour: 1 and 2 per tray; 6 bags
  { name: 'market', a: -1, b: 1, c: 1, text: 'market: −x + y ≤ 1' },    // cakes can outsell bread by at most 1 tray
  { name: 'tin', a: 0, b: 1, c: 2, text: 'tin: y ≤ 2' },               // there are only two cake tins
```

- Each limit has the form `a·x + b·y ≤ c`: the three numbers `a`, `b` and `c` are stored, and `text` is the
  words shown on screen.
- The oven line reads: each tray of bread uses 6 hours of oven, each tray of cakes uses 4, and there are 24
  hours. So `6x + 4y` must not go above 24. Try 3 trays of bread and 1 of cakes: 6 × 3 + 4 × 1 = 22, which is
  at most 24, so it fits.
- The market line reads: cakes can be at most one tray more than bread. Written as `−x + y ≤ 1`, which says
  the same: 1 tray of bread and 2 of cakes gives −1 + 2 = 1, the most it allows.
- `y ≤ 2` has no `x` in it (`a` is 0): it is a flat ceiling at 2 trays of cakes, whatever the bread.
- Besides these, `x ≥ 0` and `y ≥ 0`: you cannot bake a negative number of trays.

Each inequality **cuts the plane in two** along a straight line. Replace the `≤` by `=` and you get the
boundary line: `6x + 4y = 24` is a line that runs through `(4, 0)` and `(0, 6)`. The inequality keeps the side
of that line that contains the plans that fit. To tell which side, test one point. `(0, 0)` (bake nothing) gives
6 × 0 + 4 × 0 = 0, which is at most 24, so the side with the origin is the one kept.

Put all the limits together. A plan is **feasible** ("could be done") if it obeys every limit. The set of all
feasible plans is the **feasible region**. For the bakery it is a flat six-sided shape with corners at
`(0, 0)`, `(4, 0)`, `(3, 1.5)`, `(2, 2)`, `(1, 2)` and `(0, 1)`. Its area is 6 square units on the sketch's map.
The sketch builds it by cutting a huge square once for each limit:

```js
    const p = P[i], q = P[(i + 1) % P.length], fp = f(p), fq = f(q);
    if (fp <= eps) out.push(p);
    if ((fp < -eps && fq > eps) || (fp > eps && fq < -eps)) { const t = fp / (fp - fq); out.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]); }
```

- This is the inside of `clipPoly`, which cuts a shape down to one side of a line. `P` is the list of corners of
  the shape, `p` and `q` are two corners that are neighbours, and `f` says how far a point is past the line
  (negative: kept side; positive: thrown away).
- `fp` and `fq` are that distance for `p` and `q`. A corner on the kept side is kept (`fp <= eps`, where `eps`
  is a tiny number that stands for "zero, allowing for rounding").
- If one end is kept and the other thrown away, the edge crosses the line. Then `t` is how far along the edge
  the crossing is, as a fraction from 0 to 1, and the next line adds the crossing as a **new corner**.
- That is why the region has corners where one limit's line meets another's: each cut makes new ones.

Two corners are special. `(3, 1.5)` is where the oven and flour lines meet: 6 × 3 + 4 × 1.5 = 24 and
3 + 2 × 1.5 = 6. At a corner, two limits are *used up exactly*. The tests in `tests/linearProgramming.test.mjs`
check that the six corners are exactly these, by two different methods (cutting, and meeting every pair of
lines and keeping the points that obey everything).

In three unknowns the region is a solid with flat faces, like a cut gemstone. In more unknowns you cannot draw
it, but the same words still apply: flat sides, straight edges, corners.

## Why the best choice is a corner

Say profit is 5 for a tray of bread and 4 for a tray of cakes. The profit of a plan is `5x + 4y`. This is the
**objective**: the thing we want to make as large as possible. For one particular profit, say 10, all the
plans that earn exactly 10 satisfy `5x + 4y = 10`, which is a straight line. For profit 15 it is another
straight line, parallel to the first and a bit further up and to the right. **Bigger profit means sliding this
line further out.**

So the question becomes: slide the line outwards as far as you can while it still touches the feasible
region. The last place it touches is the best plan. Think of a ruler sliding across a table with a shape drawn
on it; the last point of the shape that the ruler leaves behind is a corner, or, if the ruler is exactly
parallel to a side, a whole side (which includes two corners). In the sketch the line touches the region for
every profit up to 21, and misses it for anything above (the tests check 21 touches and 21.01 does not). At 21
it touches at one point only: `(3, 1.5)`, which is 3 trays of bread and one and a half of cakes.

Here is the same argument without the picture. Stand at a spot in the middle of the region. You can move a
little in any direction. Because profit is a straight-line rule, moving in one direction raises it, and moving
the opposite way lowers it by the same amount (or, if you move along a line of equal profit, changes nothing).
So there is always a direction that does at least as well, and you can keep going until a limit stops you,
which is an edge. On an edge you can do the same along the edge, until another limit stops you: a corner. That is why you
never need to look anywhere but at the corners. For the bakery, the six corners earn:

| Corner | Profit 5x + 4y |
|---|---|
| (0, 0) | 0 |
| (4, 0) | 20 |
| (3, 1.5) | 21 |
| (2, 2) | 18 |
| (1, 2) | 13 |
| (0, 1) | 4 |

The best is 21. The tests also throw 200,000 random feasible plans at the problem and none beats 21. With six
corners you could check them all. With a hundred limits and a hundred unknowns the number of corners can be
astronomically large, so it matters to have a method that does not look at all of them.

## The simplex method

The **simplex method** walks. It starts at a corner it can find easily (for the bakery, the corner where
nothing is baked, `(0, 0)`, profit 0), and repeats two steps:

1. Look at the edges leaving this corner. If some edge leads to a corner that earns more, pick one.
2. Walk along it to the next corner.

When no edge from the current corner leads uphill, stop. Because of the shape of the problem (a flat region
and a straight-line profit) there are no false peaks: if every neighbour earns less, then nothing anywhere in
the region earns more. This is why the walk can stop without having seen the other corners.

The bakery's walk:

- From `(0, 0)` the two edges go along the bottom (more bread) and up the left side (more cakes). Bread earns 5
  a tray, cakes 4, so take the bread edge. It ends at `(4, 0)`: after 4 trays the oven is full
  (6 × 4 = 24 hours), even though flour would last to 6 trays. Profit: 20.
- From `(4, 0)` the edges go back along the bottom and up the oven line. Up the oven line, each step
  gives up 1 tray of bread (−5) for 1.5 trays of cakes (+6): a net gain of 1. It ends at `(3, 1.5)`, where flour
  runs out too. Profit: 21.
- From `(3, 1.5)` the two neighbours are `(4, 0)`, which earns 20, and `(2, 2)`, which earns 18. Both are lower.
  Stop. The answer is 3 trays of bread, 1.5 trays of cakes, profit 21.

Two moves took it to the top, and it never visited the other three corners.

## Reading the table

A computer does not look at a picture. It uses a table of numbers, with the same row operations as in
[Linear systems](linear-systems.md). To turn each `≤` into an equation, give every limit a **slack**: a
number saying how much of that limit is still unused. Call them `s1` (oven hours left), `s2` (flour left),
`s3` (market room left) and `s4` (tin room left). Then the oven limit is `6x + 4y + s1 = 24`, which is a plain
equation, and the unused amounts cannot go negative.

The table has one row for each limit, then a bottom row for the profit. The bottom row starts as `−5` and `−4`
(the profit per tray, with a minus sign) and zeros. In the sketch the first table is:

| | x | y | s1 | s2 | s3 | s4 | right side |
|---|---|---|---|---|---|---|---|
| s1 (oven) | 6 | 4 | 1 | 0 | 0 | 0 | 24 |
| s2 (flour) | 1 | 2 | 0 | 1 | 0 | 0 | 6 |
| s3 (market) | −1 | 1 | 0 | 0 | 1 | 0 | 1 |
| s4 (tin) | 0 | 1 | 0 | 0 | 0 | 1 | 2 |
| profit | −5 | −4 | 0 | 0 | 0 | 0 | 0 |

**How to read a corner off the table.** Look for columns that are a single 1 with zeros elsewhere. Each such
column's unknown equals the number on the right side of its 1's row. Here `s1`, `s2`, `s3`, `s4` are such
columns, so `s1 = 24`, `s2 = 6`, `s3 = 1`, `s4 = 2`: nothing is used. The other columns (`x` and `y`) are 0.
That is the corner `(0, 0)`, with profit 0 (bottom right).

**One step of the method** has three parts. Each part is a few lines in `simplex()`:

*Pick the column.* Choose the most negative number in the bottom row. Its column is the one that, if it grew,
would raise profit fastest per unit. Here it is −5, the `x` column:

```js
    for (let j = 0; j < W; j++) if (fnum(T[m][j]) < low) { low = fnum(T[m][j]); enter = j; }
```

- `W` is the number of columns before the right side, `m` the number of limits, so `T[m]` is the bottom row.
  `low` starts at 0, so only numbers below zero count; the loop remembers the lowest and its column in `enter`.
  If none is below zero, `enter` stays at −1 and the method stops: nothing improves the profit.

*Pick the row.* For each limit that the growing column would use up, divide its right side by the number in
that column. The smallest answer says which limit gets used up first:

```js
      const r = fnum(fdiv(T[i][W], T[i][enter]));
      if (r < bestRatio) { bestRatio = r; leave = i; }
```

- For the `x` column: oven 24 ÷ 6 = 4, flour 6 ÷ 1 = 6. The market row has −1 in this column (more bread
  makes *more* room there, not less) and the tin row has 0, so neither limits bread. Smallest is 4, the oven
  row. This is the "walk until a limit stops you" step, and 4 is how far to walk: `x` goes to 4.
- The sketch only looks at rows where the number is above zero. If there are none at all, nothing stops the
  walk: see the next section.

*Pivot.* Rewrite the rows so the chosen column is 1 in the chosen row and 0 everywhere else, exactly as in
elimination:

```js
    if (leave < 0) { status = 'unbounded'; break; }
    const pv = T[leave][enter];
    T[leave] = T[leave].map((v) => fdiv(v, pv));
```

- The first line is the "no limit in the way" case. Otherwise `pv` is the number at the crossing of the chosen
  row and column (the **pivot**, 6 in the first step), and the row is divided by it so the pivot becomes 1.
  The lines after it (not quoted) take multiples of that row away from every other row, bottom row included.

After the first pivot, the corner reads `x = 4, y = 0`: profit 20. The bottom row's `y` entry is now −2/3, which
says that one more tray of cakes, with the right amount of bread given up, adds 2/3 to profit per unit.
The `y` column is chosen. Ratios: flour 2 ÷ 4/3 = 3/2, market 5 ÷ 5/3 = 3, tin 2 ÷ 1 = 2. Smallest is 3/2, the
flour row. After the second pivot the corner is `x = 3, y = 3/2` and the bottom row is `0, 0, 3/4, 1/2, 0, 0 | 21`:
no negative numbers. Done.

The numbers are exact fractions, as in [Linear systems](linear-systems.md), so a zero is an exact zero and the
test "is this negative?" never goes wrong through rounding.

The table's two steps match the walk on the map exactly: pivot 1 is the walk `(0, 0)` to `(4, 0)`, pivot 2 is
`(4, 0)` to `(3, 1.5)`. Each pivot moves to a neighbouring corner, never a distant one. The tests check this: both
steps share a boundary line with the corner before, and profit rises each time (0, then 20, then 21).

## When there is no best answer

Two things can go wrong, and both are shown in the sketch.

**Infeasible.** The limits contradict each other, so no plan obeys them all. Take `x + y ≤ 2` together with
`x + y ≥ 4`. A plan cannot have `x + y` both at most 2 and at least 4. The feasible region is empty, and
asking for the "best" plan in an empty set makes no sense. In the picture the two kept sides are on opposite sides
of a gap. A real solver detects this with a first stage, not shown in the sketch, which looks for any feasible
corner to start from.

**Unbounded.** The region has no far end in the direction profit grows. Take `x − y ≤ 2` and `y − x ≤ 2`: a
diagonal strip that goes on for ever. Trying to maximise `x + y`, every plan `(t, t)` fits, and its profit
`2t` has no ceiling. The simplex method notices in the "pick the row" step: it picked a column that raises
profit, but no row has a positive number in it, so nothing ever stops the walk. In the sketch, the first pivot
reaches `(2, 0)` and the second step finds exactly that.
A real business is never unbounded; if a solver says so, a limit has been left out.

## What one more hour is worth

The method gives more than the best plan. The bottom row of the final table, `0, 0, 3/4, 1/2, 0, 0 | 21`,
carries the **shadow prices** of the limits: what one more unit of each limit would be worth.

- The `s1` column says 3/4: each extra oven hour adds 0.75 to profit.
- The `s2` column says 1/2: each extra bag of flour adds 0.5.
- The market and tin limits show 0: they are not used up at the best corner (the best plan has cakes 1.5, and
  the tin allows 2), so more room there is worth nothing.

The sketch checks the first claim by moving the oven limit. It re-cuts the region and re-finds the best corner for each
setting. Using `bestWithOven`:

```js
export const OVEN_PRICE = 0.75;
```

For 25 oven hours the best profit is 21.75 (21 + 0.75). For 30 it is 25.5. In general it is `0.75 × hours + 3`
for any number of oven hours from 20 to 36: a straight line with slope 0.75. The tests check every half hour in
that range. The three prices also add up: the oven and flour at their prices, 24 × 3/4 + 6 × 1/2 = 21, which is
exactly the profit. And a tray of bread uses 6 oven hours and 1 bag of flour, worth 6 × 3/4 + 1 × 1/2 = 5 at those prices:
exactly the 5 it earns. A tray of cakes: 4 × 3/4 + 2 × 1/2 = 4, exactly its earnings. The prices
are the values that make the resources add up to the profit.

Outside that range the price changes. Past 36 hours, flour is the limit and more oven time is worth nothing (the
best profit stays 30). The price of 0.75 is only for small changes that leave the same two limits binding.

## What linear programming does and does not cover

- **It needs everything to be a straight-line rule.** If a plan's profit depends on `x²` or on `x × y`, or
  a limit is curved, it is not a linear program. The simplex method does not apply to it as it stands. Other
  methods do.
- **Fractions are allowed.** The best bakery plan has 1.5 trays of cakes. If the answer must be whole numbers
  (whole lorries, whole people), the problem becomes harder; it is called integer programming and the corner
  argument above no longer holds.
- **More than two unknowns** works the same way, with the table. The simplex method walks the corners of a
  region you cannot draw.
- **Machine learning.** Training a neural network does not use linear programming; it uses a different method
  that adjusts numbers a little at a time (gradient descent). Some smaller fitting problems can be written as linear programs (for example fitting a line by making the
  total *absolute* error as small as possible), but "linear programming trains AI" would be an overstatement.
- **Simplex is not the only method.** Others exist; this page and sketch cover the walk because it is the
  one that can be drawn.

## What it looks like in the code

All in `src/sketches/linearProgramming.js`. The limits are `{ a, b, c }` records. `clipPoly` and
`feasiblePoly` build the region. `simplex(c, A, b)` runs the table on exact fractions and records every
step so the sketch can replay them. `chordInside` finds the part of the profit line that is inside the
region, which is the bright stretch in the second view. `bestWithOven(c)` re-finds the best corner for a
different oven limit. The sketch draws on the [2D stage](stage-2d.md).

## Try this

- Open [Linear Programming: The Best Corner](sketches/linearProgramming.md) and set **show** to **slide the
  profit line**. Watch the bright stretch of the line shrink to nothing as the profit reaches 21.
- Set **show** to **what an hour is worth** and watch "per hour" stay at 0.75 as the oven limit goes from 24 to 30.
- By hand: pick any plan that fits, say 2 trays of bread and 1 of cakes. Check all four limits (12 + 4 = 16 ≤ 24;
  2 + 2 = 4 ≤ 6; −2 + 1 = −1 ≤ 1; 1 ≤ 2). Its profit is 5 × 2 + 4 × 1 = 14. The best is 21.
- From a small script you can call `bestWithOven(36)` (the best plan is 6 trays of bread and no cakes, profit 30)
  and `bestWithOven(37)` (still 30).

## Related

[Linear systems](linear-systems.md) · [Derivatives](derivative.md), for the other kind of "best": the top of a smooth
hill, found where the slope is zero (a straight-line profit has no such hilltop, which is why the best is at a
corner) · [The 2D stage](stage-2d.md) · [Linear Programming: The Best Corner](sketches/linearProgramming.md)
