---
summary: Finding groups in data that nobody labelled, and the most used way to do it, k-means.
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

## k-means

The most used method, from 1957 (Stuart Lloyd, at Bell Labs) and named by James MacQueen in 1967:

1. Choose k, the number of groups, and drop k centres somewhere.
2. **Assign:** every point joins its nearest centre.
3. **Update:** every centre moves to the average position of its points (the *centroid*).
4. Repeat 2 and 3 until nothing changes.

It always finishes, because neither step can increase the total squared distance from points to their centres.
Two weaknesses:

- **You must pick k.** A common guide is the *elbow*: run it for several k and look for where adding a centre
  stops helping much.
- **It can get stuck.** A poor start can settle in a *local minimum*, a grouping no single step can improve but
  which isn't the best. In practice it is run several times from different starts, keeping the best; better
  starting rules (such as *k-means++*, 2007) make bad starts rarer.

It also assumes groups are round blobs of similar size. Long thin groups, or groups wrapped round each other
like the two spirals in [Neural Spirals](sketches/neuralSpirals.md), need other methods.

## What it looks like in the code

From `src/sketches/kMeans.js`, in `runKMeans()`:

```js
const owner = pts.map((p) => nearest(p, centres));                            // assign
```

- Step 2: for each point, the number of its nearest centre.

```js
return mine.length ? { x: mine.reduce((s, p) => s + p.x, 0) / mine.length, y: mine.reduce((s, p) => s + p.y, 0) / mine.length } : c;
```

- Step 3: a centre moves to the average of its points' positions, the centroid.

## Try this

- In k-Means, Step by Step, set **k** to 3 when the data has four clumps. Two clumps have to share a centre,
  which usually settles between them, in empty space: a reminder that the method finds the k groups you asked for,
  whether or not the data has them.

**Related:** [k-Means, Step by Step](sketches/kMeans.md) · [Voronoi cells: everyone's nearest](voronoi.md) ·
[Neural networks: a formula that tunes itself](neural-networks.md)
