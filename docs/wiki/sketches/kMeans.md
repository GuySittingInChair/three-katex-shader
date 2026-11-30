---
summary: Sorting 240 points into k groups by repeating two steps: join the nearest centre, move each centre to the middle.
added: 2026-11-30
---

# k-Means, Step by Step: in plain English

File: `src/sketches/kMeans.js` · Mode: 3d (drawn on the [2D stage](../stage-2d.md)) · Category: Machine Learning

**What you see:** a square scattered with 240 grey dots, in four loose clumps. Four coloured centres (ringed
in white) drop onto random dots. Every dot takes the colour of its nearest centre, and the square's background
splits into faint coloured regions, one per centre. Then the centres glide to the middle of their dots, the
dots change colour again, and so on, until nothing moves. Then it starts over with new random centres, five times
per set of dots, and bars under the square compare how good each attempt was.

**The idea behind it:** this is **k-means**, the most used way of sorting things into groups when nobody has
said what the groups are (*clustering*, see [Clustering: finding groups nobody labelled](../clustering.md)). You
choose how many groups, k. Then two steps, over and over:

1. **Assign:** every point joins its nearest centre.
2. **Update:** every centre moves to the middle (the average position) of its points.

Neither step can make the grouping worse, by one measure: J, the total of every point's squared distance to its
own centre. Joining a nearer centre lowers a point's distance; and the middle of a group is the single spot
with the smallest total squared distance to its members. Since J can only go down, and there are only so many
ways to split the points, it always stops.

But it stops at the *nearest* good answer, not always the best. If two centres start in one clump, they may
split it between them while a third centre straddles two other clumps, and neither step can fix that: a
*local minimum*. The cure used in practice is to start several times and keep the lowest J. The yellow bar
under the square marks the best start so far.

**Where the data comes from:** made up: four blobs of points with random centres and sizes, scattered with a
bell-curve spread.

**How it's built:**
- `runKMeans` runs a whole attempt in advance and keeps every half-step, so the animation can play it back.
- Starting centres are k different points picked at random (the oldest way, *Forgy initialisation*).
- The coloured regions are each centre's area of the square: the [Voronoi cells](../voronoi.md) of the centres,
  worked out on an 80 × 80 grid.
- Long attempts show their first 18 half-steps, then jump to the end, where the remaining moves are tiny (the
  caption says so when it happens).

## The equation

- **cᵢ = argminⱼ ‖xᵢ − μⱼ‖²:** point i's group is whichever centre μⱼ is nearest ("argmin" means "the j that
  makes this smallest").
- **μⱼ = mean of group j:** the update step.
- **J:** the total squared distance. Live, with the best finished attempt so far beside it.

## A tour of the file

The two steps, in `runKMeans()`:

```js
const owner = pts.map((p) => nearest(p, centres));                            // assign
```

- For every point, the number of its nearest centre.

```js
return mine.length ? { x: mine.reduce((s, p) => s + p.x, 0) / mine.length, y: mine.reduce((s, p) => s + p.y, 0) / mine.length } : c;
```

- A centre's new position: the average x and average y of its points (`mine`). A centre with no points stays
  where it is.

```js
const moved = next.some((c, j) => Math.abs(c.x - centres[j].x) + Math.abs(c.y - centres[j].y) > 1e-9);
```

- Stop when no centre moved at all (by more than a billionth).

## Numbers worth knowing

Measured with the sketch's own code in Node, 200 sets of points, five starts each:

- **0:** the number of steps, in all those runs, where J went up.
- **8 rounds:** how long an attempt takes in the middle case; the longest took 30.
- **144 of 200:** sets where at least one of the five starts settled more than 2% worse than the best one. Local
  minima are common; restarts are not optional.

**Try this:** move the **k** slider. With the best of five starts, averaged over 50 sets of points, J is 23.2
for k = 2, 11.1 for 3, 7.0 for 4, then 5.9, 5.2, 4.6, 4.1 for 5 to 8. It keeps falling (more centres always fit
closer), but the big drops stop at 4, the true number of blobs. Looking for that bend, the *elbow*, is a common
way of choosing k.

**Words on this page:** [k-means](../glossary.md#k-means), [clustering](../glossary.md#clustering), [local
minimum](../glossary.md#local-minimum), [centroid](../glossary.md#centroid)
