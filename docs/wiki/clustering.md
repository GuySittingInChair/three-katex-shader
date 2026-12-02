---
summary: Finding groups in data that nobody labelled, and the most used way to do it, k-means, all the way from the picture to the proof, the statistics and every constant in the sketch.
added: 2026-11-30
tags: math
---

# Clustering: finding groups nobody labelled

**In one sentence:** clustering is sorting things into groups of similar things when nobody has told you what
the groups are, or even how many there should be.

**Picture it:** tipping out a jar of mixed buttons and sorting them on the table. Nobody hands you a list of
button types; you push similar ones together until the piles look right. Whether the piles end up by colour, by
size or by number of holes depends on what you decided "similar" means.

**Why sketches need it:** it is one of the basic jobs of machine learning, called *unsupervised* because there
are no right answers to learn from. Shops group customers by what they buy, biologists group cells by which
genes are switched on, astronomers find galaxy clusters in sky surveys, and image editors pick a picture's few
main colours, all by clustering.

**Where you'll see it:** [k-Means, Step by Step](sketches/kMeans.md). `lloydRelaxation.js` uses the same
two-step loop for a different purpose, spreading points evenly over an area: k-means is the version of Lloyd's
algorithm for a finite set of points.

**How this page is laid out:** it goes down in levels. The first section is enough to follow the sketch. Each
later one goes a level deeper: why the method works (the maths), how to read its numbers (the statistics), and
every constant in the sketch's code. Stop wherever you like. Every number below was worked out by running the
sketch's own code, and `tests/clustering.test.mjs` checks them again on every change.

## Level 1: how k-means works

The most used method, from 1957 (Stuart Lloyd, at Bell Labs) and named by James MacQueen in 1967:

1. Choose k, the number of groups, and drop k centres somewhere.
2. **Assign:** every point joins its nearest centre.
3. **Update:** every centre moves to the average position of its points (the *centroid*).
4. Repeat 2 and 3 until nothing changes.

To judge how good a grouping is, k-means uses one number, called **J**: for every point, take its distance to its
own centre, square it, and add all of these up. Small J means every point sits close to its centre. Squaring
does two things: it makes every distance count as positive, and it makes far-off points count much more than
near ones (a point twice as far adds four times as much).

### A worked example you can check by hand

Six points on a line, at 1, 2, 3, 10, 11 and 12: two clumps of three, easy for a person to see. Ask for k = 2,
and drop the two centres, badly, on the first two points: centre A at 1 and centre B at 2.

| Step | Centre A | Centre B | Who belongs to whom | J |
|---|---|---|---|---|
| Start | 1 | 2 | nobody yet | |
| Assign | 1 | 2 | A: 1. B: 2, 3, 10, 11, 12 | 246 |
| Update | 1 | 7.6 | (same) | 89.2 |
| Assign | 1 | 7.6 | A: 1, 2, 3. B: 10, 11, 12 | 41.68 |
| Update | 2 | 11 | (same) | 4 |
| Assign | 2 | 11 | nothing changes | 4 |

Line by line:

- **First assign.** The point at 1 is nearest A. Every other point is nearer B (2 is on B; 3 is 1 from B and 2
  from A; and so on). J adds the squared distances to the owning centre: 0 for the point at 1, then for B's
  points 0 + 1 + 64 + 81 + 100 = 246.
- **First update.** A keeps its one point, so stays at 1. B moves to the average of 2, 3, 10, 11 and 12, which
  is 38 ÷ 5 = 7.6. J drops to 89.2 even though nobody changed groups: B now sits in the middle of its points.
- **Second assign.** Now 2 and 3 are nearer A (3 is 2 from A but 4.6 from B), so they switch. J falls to 41.68.
- **Second update.** A moves to the average of 1, 2, 3, which is 2. B moves to the average of 10, 11, 12, which
  is 11. J is now 4: each clump has two points 1 away from its centre (1 + 1 + 1 + 1).
- **Third assign.** Nobody switches, so nothing will ever move again. Done in two rounds.

Notice that J went down at every single step: 246, 89.2, 41.68, 4. That is not luck, as level 2 shows.

## Level 2: why it works (the maths)

Three claims sit behind the method: the update step puts each centre in the best place, neither step can make J
go up, and so the loop must stop. Here is each one, in full.

### Why the average is the best place for a centre

Take one group: the points 1, 2 and 3. Where should its centre go so that the sum of squared distances is as
small as possible? Try a few places:

| Centre at | Squared distances | Sum |
|---|---|---|
| 1 | 0 + 1 + 4 | 5 |
| 2 (the average) | 1 + 0 + 1 | 2 |
| 2.5 | 2.25 + 0.25 + 0.25 | 2.75 |
| 3 | 4 + 1 + 0 | 5 |

The average wins. That is always true, and here is why. Call the centre c, the points x₁ to xₙ and their average
m. Each distance from a point to c can be split into two legs: from the point to the average, then from the
average to c. In symbols, (xᵢ − c) = (xᵢ − m) + (m − c). Square it and add up over all the points:

Σ (xᵢ − c)² = Σ (xᵢ − m)² + 2 (m − c) × Σ (xᵢ − m) + n (m − c)²

The middle part is zero, because the distances above and below the average cancel out exactly: that is what
"average" means. So:

**sum of squares about c = sum of squares about the average + n × (distance from c to the average)²**

The first part does not depend on c at all. The second part is never negative, and is zero only when c is the
average. So the average is the unique best place. Check it against the table: c = 2.5 is 0.5 from the average,
so the sum should be 2 + 3 × 0.5² = 2.75. It is.

In two or three dimensions the same split works on each direction (across and up) separately, so the best centre
is the average across and the average up: the centroid.

### Why J can never go up

- **The assign step** changes only which centre each point belongs to. Each point moves to its nearest centre, so
  its squared distance either stays the same or shrinks. No point's share of J can grow, so J cannot grow.
- **The update step** changes only where the centres are. By the result above, moving each centre to the average
  of its points gives the smallest possible sum for that group. Every group's share of J shrinks or stays, so J
  cannot grow.

### Why it must stop

There are only so many ways to split the points into k groups. For our six points into two groups there are
exactly 31. For the sketch's 240 points into four groups the number has 144 digits, unimaginably large, but
still a fixed, finite number. Each round that changes anything lowers J, and the centres are fully decided by the
grouping, so a grouping once left can never come back (it would bring the same, higher J back with it). A walk
that never repeats a place, through a finite number of places, must end. In practice it ends far sooner than
the count suggests: in the sketch, 8 rounds is typical (see level 3).

### Why it can still settle in the wrong place

"J never goes up" only promises that each step is no worse than the last. It does not promise the best grouping
of all. The loop stops at a grouping where no single assign or update helps: a *local minimum*, like a ball
that rolls downhill into the nearest hollow, not necessarily the deepest valley. Level 3 shows how often this
happens on the sketch's data.

### Choosing better starts: k-means++

The sketch starts from k randomly chosen points. A cleverer rule, *k-means++* (David Arthur and Sergei
Vassilvitskii, 2007), picks the first centre at random, then picks each next one with a chance proportional to
its squared distance from the nearest centre chosen so far. On our line, after a first centre at 1, the squared
distances are 0, 1, 4, 81, 100 and 121, adding up to 307. The far clump holds 81 + 100 + 121 = 302 of those 307,
so the second centre lands in the far clump 98.4% of the time. Starts that share one clump become rare.

## Level 3: reading the numbers (statistics)

k-means always returns an answer. These are the tools for telling a useful answer from a misleading one,
measured on the sketch's own first data set (240 points made from four blobs, seed 77, five starts per k).

### J on its own means little; compare it

The sketch's square runs from −1 to 1 in both directions, 2 units across. With k = 4 the best of five starts
gives J = 7.152. Spread over 240 points that is an average squared distance of 0.0298, a typical distance from a
point to its centre of about 0.17: under a tenth of the square's width. Whether that is "good" only shows by
comparison.

### Variance explained

With k = 1 there is one centre, at the average of all the points, and J measures how spread out the whole data
set is: here 95.57. The fraction of that spread that the grouping accounts for is

**1 − J(with k groups) ÷ J(with one group)**

For k = 4: 1 − 7.152 ÷ 95.57 = 0.925, so the four groups account for 92.5% of the spread. The rest is the
scatter of points inside their groups.

### The elbow: how many groups?

Best J out of five starts, for each k, on the same data:

| k | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|
| best J | 95.57 | 34.00 | 9.21 | 7.15 | 5.82 | 5.08 | 4.84 | 3.83 |

J always falls as k grows (with 240 centres, one per point, it would be 0), so "lowest J" can't choose k. The
*elbow* rule looks for where the falls stop being large: from 1 to 2 groups J drops by 61.6, from 2 to 3 by
24.8, then from 3 to 4 by only 2.06, and after that by a little each time. The elbow is at **k = 3**.

But the data were made from four blobs. What happened? Two of the four blobs are 0.12 apart, and each has a
spread (a standard deviation) of about 0.16: they overlap into one lump. The elbow is right about the data, not
about the recipe that made it. This is the main lesson of clustering statistics: the method reports the
structure that the points show, and a hidden cause that left no visible gap cannot be recovered.

### Local minima, measured

On this data set, with k = 4, the five starts end at J = 8.967, 7.183, 7.152, 8.272 and 8.272. Three of the five
settled more than 2% worse than the best (8.967 is 25% worse), each stuck in a local minimum. With k = 2 the
starts end at either 34.00 or 55.29: three of the five starts found only the worse hollow.

Across the sketch's first 200 data sets (k = 4, five starts each, 1,000 runs in all):

- J went up in **0** steps, as level 2 promised.
- In **144 of the 200** data sets, at least one start settled more than 2% worse than that set's best start.
  Restarting is not optional.
- Runs took a median of **8 rounds**. Only 1 run of the 1,000 reached the sketch's cap of 30 rounds.

### What k-means quietly assumes

Because J adds up squared straight-line distances, k-means prefers groups that are **round** (the same spread
in every direction) and of **similar size**. Statisticians put it this way: k-means is the limiting case of a
*Gaussian mixture model*, which describes data as several bell-shaped clouds, when every cloud is forced to be
round and the same width and every point must belong wholly to one cloud. When the real groups are long and
thin, of very different sizes, or wrapped round each other like the two spirals in
[Neural Spirals](sketches/neuralSpirals.md), it can draw confident, wrong borders. Other methods drop these
assumptions: Gaussian mixtures allow stretched clouds, and density-based methods such as DBSCAN follow
crowded regions of any shape.

### The cost of a round

Each assign step measures every point against every centre: 240 × 4 = 960 distances for the sketch's points.
The update step reads every point once more. So a round costs about (points × centres) work, which is why
k-means is still used on millions of points.

## Level 4: the code, every constant

From `src/sketches/kMeans.js`.

```js
const NP = 240;               // points
```

- 240 points, dealt out in turn to 4 blobs (`blobs[i % 4]`), so each blob gets exactly 60.

```js
const STEP = 0.45;            // seconds per half-step (assign, then update)
const RUN = 11;               // seconds per start
const SHOWN = 18;             // half-steps shown one by one; a longer run then jumps to its end (the last moves are tiny)
const STARTS = 5;             // starts per data set
```

- Each assign and each update is shown for 0.45 s. One start lasts 11 s, room for 24 half-steps (11 ÷ 0.45 =
  24.4). Only the first 18 half-steps, 9 rounds, are played one by one; a longer run jumps to its end. Since the
  median run takes 8 rounds, most runs are shown in full.
- Five starts per data set, so a data set stays on screen for 5 × 11 = 55 s before new points are made.

```js
const GRID = 80;              // the background regions are worked out on an 80 × 80 grid
```

- The faint coloured regions show which centre is nearest each spot. Working that out for 80 × 80 = 6,400 spots
  against 4 centres is 25,600 distance checks per frame: cheap enough for phones. Smoothing is switched off
  when it is stretched to fill the square, so the regions show as crisp blocks.

```js
  const gauss = () => Math.sqrt(-2 * Math.log(r() + 1e-12)) * Math.cos(2 * Math.PI * r());
  const blobs = Array.from({ length: 4 }, () => ({ x: (r() - 0.5) * 1.3, y: (r() - 0.5) * 1.3, s: 0.07 + r() * 0.12 }));
```

- `gauss` turns two even random numbers into one bell-curve (normal) one: the *Box–Muller* method. The tiny
  `1e-12` stops it ever taking the logarithm of 0, which would be minus infinity.
- Each blob's centre lands anywhere between −0.65 and 0.65 across and up ((0 − 0.5) × 1.3 to (1 − 0.5) × 1.3),
  leaving a margin inside the square. Its spread `s` is between 0.07 and 0.19. Nothing stops two blobs landing
  close together, which is how the first data set ends up with two overlapping blobs (level 3).

```js
  for (let round = 0; round < 30; round++) {
```

- The cap of 30 rounds is a safety net, not part of the method: 1 run in 1,000 reached it.

```js
    const moved = next.some((c, j) => Math.abs(c.x - centres[j].x) + Math.abs(c.y - centres[j].y) > 1e-9);
```

- "Nothing changes" is tested as "no centre moved more than 0.000000001". Computers round decimals, so an
  exact "moved by 0" test could keep going for ever over rounding noise.

```js
      return mine.length ? { x: mine.reduce((s, p) => s + p.x, 0) / mine.length, y: mine.reduce((s, p) => s + p.y, 0) / mine.length } : c;
```

- The update step: the average across and the average up, the centroid. A centre that has lost all its points
  stays where it is instead of dividing by zero.

```js
      : LIVE.best != null && LIVE.J > LIVE.best * 1.02 ? 'Settled, but worse than an earlier start: a local minimum.'
```

- The caption calls a finish a local minimum when its J is more than 2% above the best earlier start. The 2%
  ignores near-ties, where two starts reach the same grouping with tiny rounding differences.

## What it looks like in the code

From `src/sketches/kMeans.js`, in `runKMeans()`:

```js
const owner = pts.map((p) => nearest(p, centres));                            // assign
```

- Step 2: for each point, the number of its nearest centre.

## Try this

- In k-Means, Step by Step, set **k** to 3 when the data has four clumps. Two clumps have to share a centre,
  which usually settles between them, in empty space: a reminder that the method finds the k groups you asked for,
  whether or not the data has them.
- Watch the yellow and blue bars under the square: one bar per finished start, the yellow one the best. When a
  bar is clearly longer than the yellow one, that start got stuck in a local minimum.
- Set k to 8. J keeps falling, but with eight centres and four clumps, some clumps must be shared between
  centres: a lower J, and no new insight about the data.

**Related:** [k-Means, Step by Step](sketches/kMeans.md) · [Voronoi cells: everyone's nearest](voronoi.md) ·
[Neural networks: a formula that tunes itself](neural-networks.md) · [Randomness](randomness.md)
