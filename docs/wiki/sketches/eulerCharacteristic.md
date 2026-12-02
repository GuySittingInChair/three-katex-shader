---
summary: Count the corners, edges and faces of a mesh: V − E + F is 2 for every cube, tetrahedron, octahedron, dodecahedron, icosahedron and finer sphere-like mesh, 0 for a doughnut, and 2 − 2g for a surface with g holes. The corner angles add up to the same number, and a bowl or a ring-shaped face shows where the rule stops.
added: 2026-12-02
tags: math
---

# Euler Characteristic and Genus: V − E + F: in plain English

File: `src/sketches/eulerCharacteristic.js` · Mode: 3d (drawn on the [2D stage](../stage-2d.md)) · Category: Topology

## What you see

A solid shape turning slowly on the left, a small table underneath it, words above it, and in the corner an equation
with the live numbers in gold. Every 24 seconds the sketch moves to a new view of one story: counting the pieces a surface is
cut into. The **show** slider in Params pins one view. The **handles** slider is the other control: set it to a number of
handles and the sketch jumps to the last view and shows exactly that surface.

1. **Count the pieces.** The five Platonic solids (solids with identical flat faces) one after another, about five seconds
   each. For each, gold dots light up one at a time (the corners, V), then blue lines (the edges, E), then the faces (F) brighten.
   Last comes the answer, V − E + F, which is 2 every time. The table keeps the finished rows.
2. **Finer and rounder.** An icosahedron (20 triangles), then every triangle cut into four (80), then again (320). Each
   mesh is pushed out from flat-sided toward a sphere. The table shows the counts changing and V − E + F staying 2. The size of
   each gold dot shows the "bend" at that corner, and the equation shows the total bend divided by 2π: it stays at 2.
3. **Holes.** A flat tray of blocks with 0, 1, 2, then 3 holes through it, built one face at a time. A running count of
   corners, edges and faces is shown underneath. Part way through, V − E + F is some random number. Once the last face is in,
   it is exactly 2 − 2g.
4. **A smooth doughnut.** A doughnut surface cut into four-sided pieces on three grids (8 × 5, 16 × 8, 32 × 14). The counts
   change a lot. V − E + F is 0 each time.
5. **When the rule breaks.** A cube with its lid taken off (V − E + F = 1), a cube with a block on the lid, where the lid is
   now a ring with a hole in it (16 − 24 + 11 = 3, in red, not 2), and the same shape with one extra edge added to the ring
   (16 − 25 + 11 = 2, in green).
6. **Each hole costs two.** A table for trays with 0 to 5 holes, one row at a time, with a bar for each answer: 2, 0, −2, −4, −6, −8.
7. **Add a handle.** The tray ripples, squeezes and stretches all the time, and handles are added one by one, about four seconds each.
   Each new hole is ringed in pink light that pulses; the old ones keep a cyan ring. Under the tray is a line with six ticks, g = 0 to 5,
   and the matching χ under each: 2, 0, −2, −4, −6, −8. A white glowing marker with a green trail slides to the new tick as the new tray fades
   in, and a pink "−2" floats above the stretch it crosses. The top line of words says what the new handle added ("+16 corners,
   +36 edges, +18 faces, so V − E + F changes by 16 − 36 + 18 = −2"). The bottom line gives the counted V − E + F and the formula 2 − 2g side by side. In the
   corner the equation χ = 2 − 2g shows both with the live numbers. With the **handles** slider set, nothing is automatic: you choose g, the
   marker slides there in under a second, and you can go up (add handles) or down (take them away).

## The idea behind it

Cut a surface into flat pieces. Count the corners (V), the straight edges (E) and the faces (F). V − E + F is a whole
number, the **Euler characteristic**, written χ. For every closed surface (no rim) with g holes, it is 2 − 2g. A ball: 2. A doughnut: 0. A
pretzel with three holes: −4. It does not matter how you cut: finer, rounder, or in a different pattern, the number is the same. A number
that survives all re-cutting is a property of the surface itself, which is what a topologist (someone who studies shapes
by what stays the same under stretching) wants.

The concept page [Euler characteristic and genus: a number that survives every cut](../euler-characteristic.md) explains
each step with worked examples, including why re-cutting cannot change the count and how the bend at the corners adds up to
the same number. This page is the tour of the code.

The last view makes the link between the number and the holes something you can steer. Add a handle to the surface and χ drops by
exactly 2; bend and stretch the surface as much as you like and χ does not move. Those two facts together are why mathematicians can
sort closed two-sided surfaces by genus: χ = 2 − 2g gives g back from χ.

## Where the data comes from

There is no outside data. Every shape is built in the file from a few lines of arithmetic:

- the **tetrahedron, cube and octahedron** are typed in as coordinates and lists of corners;
- the **icosahedron** is twelve points made with the golden ratio (about 1.618); its 20 faces are found by looking for every
  three points that are all one edge-length apart;
- the **dodecahedron** is built from the icosahedron: one corner in the middle of each icosahedron face (20 of them), one
  face round each icosahedron corner (12 of them);
- the **trays** are made from blocks on a grid, keeping only the outside skin;
- the **doughnut** uses the usual formula for the surface of a ring.

`tests/eulerCharacteristic.test.mjs` checks all the numbers on this page. It counts V, E and F for each solid and checks them
against the textbook values; checks that every edge is shared by exactly two faces, that faces are flat and that every edge of a
solid is the same length; measures the real angles at every corner and checks they add up to 2π × (V − E + F); cuts the icosahedron
finer and inflates it, checking the bend at each of six stages; finds the number of holes in each tray a second way (flooding the empty
squares from outside and counting the ones the flood cannot reach); and checks every doughnut grid from 3 × 3 to 20 × 20.

## How it's built

- **A mesh** is two lists: corner points, and faces as lists of corner numbers. Edges are not stored: `edgeTable()` reads them off
  the faces. `counts()` returns V, E, F and `chi`.
- **`isClosed()`** checks that every edge has two faces; **`cornersAreDiscs()`** that the faces around each corner make one ring.
- **`bendAt()` / `bendTotal()`** measure the angle shortfall at each corner from the real corner positions.
- **`subdivide()`** cuts every triangle into four. **`voxelMesh()`** and **`plate(g)`** build the trays. **`torus(m, n)`**
  builds the doughnut grid. **`bowl()`** and **`tower()`** build the two shapes that break the rule.
- **`drawMesh()`** turns a mesh, squashes it flat onto the screen, and draws its faces from far to near. It is the one place
  3D becomes 2D. The seven views `countView`, `finerView`, `holesView`, `torusView`, `breakView`, `tableView` and `handleView` call it. All
  of it is drawn on the [2D stage](../stage-2d.md), with no 3D objects at all. The equation is a [LaTeX
  equation](../motion-and-latex.md) with live numbers.

## A tour of the file

**Counting.** The key function:

```js
  const V = used.size, E = edgeTable(mesh).size, F = mesh.F.length;
  return { V, E, F, chi: V - E + F };
```

- `used` is the set of corner numbers that some face touches. `edgeTable(mesh).size` is the number of different edges. `F` is
  the number of faces. `chi` is the answer. Nothing here knows what shape it is counting: a cube and a doughnut go through
  the same three lines.

**Reading the edges off the faces.** Inside `edgeTable`:

```js
      const a = lp[i], b = lp[(i + 1) % lp.length];
      if (a !== b) m.set(ekey(a, b), (m.get(ekey(a, b)) || 0) + 1);
```

- `lp` is one face, a list of corner numbers. `a` and `b` are two corners side by side round the face; the `%` makes the last
  one join back to the first. `ekey(a, b)` gives the same label for the pair either way round, so an edge shared by two faces is
  recorded once, with a count of 2. For a cube, `edgeTable` ends up with 12 entries, each with a count of 2.

**The three beats of counting.** From `countView`:

```js
  const n = (total, a, b) => Math.floor(total * ramp(u, a, b) + 1e-9);
  const hi = { v: n(cnt.V, 0.04, 0.3), e: n(cnt.E, 0.32, 0.6), f: n(cnt.F, 0.62, 0.86) };
```

- `u` runs from 0 to 1 while one solid is on screen (4.8 seconds, since five solids share 24 seconds). `ramp(u, a, b)` goes
  smoothly from 0 to 1 between `a` and `b`. So the corner count rises from 0 to all of them between 4 % and 30 % of the
  solid's time (0.2 to 1.4 seconds), the edge count between 32 % and 60 % (1.5 to 2.9 seconds), and the face count between 62 % and 86 %
  (3.0 to 4.1 seconds). `Math.floor` turns the smooth rise into whole numbers: you see 1, 2, 3 … not 2.7.
- The `+ 1e-9` guards against a tiny rounding error making a full count come out one short.
- Change `0.3` to `0.6` and the corners take twice as long to count, and overlap the edge count that starts at 0.32.

**Bend.** The corner shortfall, in `bendAt`:

```js
      out.set(f[i], (out.get(f[i]) ?? TAU) - Math.acos(Math.max(-1, Math.min(1, c))));
```

- `TAU` is 2π, a full turn in radians. Every time a face touches this corner, its angle there (`Math.acos` of the angle's cosine,
  which comes from the two edges leaving the corner) is subtracted. When all faces have been counted, what is left is the
  corner's bend. `Math.max(-1, Math.min(1, c))` stops a rounding error from pushing the cosine slightly outside what `acos`
  allows.

**Inflating.** From `finerView`:

```js
  const inflate = ramp(u, 0.2, 0.7);
  const pos = mesh.raw.map((p, i) => p.map((c, a) => c + (mesh.V[i][a] - c) * inflate));
```

- Each mesh has two sets of corner positions: `raw` (flat-sided, the new corners sitting in the old faces) and `V` (pushed out
  onto a sphere). `inflate` slides from 0 to 1 between 20 % and 70 % of the 8 seconds each mesh is shown (1.6 to 5.6 seconds); each
  corner moves that fraction of the way from `raw` to `V`. The bend is measured on `pos` every frame, so the live total is
  real, not looked up. It is 2.000 × 2π at every moment, while the dots' sizes change.

**Building the trays.** In `plate(g)`:

```js
  for (let i = 0; i < W; i++) for (let j = 0; j < 3; j++) if (!(j === 1 && i % 2 === 1 && i < 2 * g + 1)) cells.push([i, j, 0]);
```

- The tray is `W` blocks long and 3 across. A block is skipped when it is in the middle row (`j === 1`), at an odd position
  (`i % 2 === 1`), and among the first `2g + 1` (`i < 2 * g + 1`): that makes `g` holes, one at each of positions 1, 3, 5 …
  So `plate(2)` is 5 long with holes at positions 1 and 3.

And the skin, in `voxelMesh`:

```js
    if (has.has(n.join(','))) continue;                       // a block next door: this side is inside, not skin
```

- For every block and each of its six sides, look at the block next door. If there is one, the side is inside the tray, so it is
  not part of the surface and is skipped. What is left is the outside skin, including the walls of the holes.

**The running count.** From `holesView`:

```js
  const nf = Math.round(total * ramp(u, 0.05, 0.62)), c = run[nf], full = nf === total;
```

- `nf` is how many faces are in place, rising from 0 to all of them between 5 % and 62 % of this tray's 6 seconds (0.3 to 3.7
  seconds). `run[nf]` is the corner, edge and face count of the first `nf` faces (worked out ahead of time by `runningCounts`).
  The faces are sorted left to right, so the skin grows across the tray. Before `full`, the count under the tray is gold and the grey line below it says
  the count is not settled. After it, both turn green.

**The ring-shaped lid.** In `tower()`:

```js
  if (!withEdge) { ringFace = [4, 5, 7, 6]; ringFace.hole = foot.slice().reverse(); }
  else ringFace = [4, 5, 7, 6, 4, 8, 11, 10, 9, 8];                                      // out round, along the new edge, in round (the other way), back along it
```

- Without the extra edge, the lid is a single face with an outer loop (the four lid corners 4, 5, 7, 6) and a hole: the inner loop
  is the foot of the small block. That is a face that is not a disc. With the extra edge, the lid is one loop that goes round the outside,
  walks in along the new edge from corner 4 to corner 8, goes round the inside the other way, and comes back out along the same edge. That
  is one patch with no hole. The count of edges goes up by one (the new edge), and V − E + F goes from 3 to 2.

**Drawing far to near.** From `drawMesh`:

```js
  const order = mesh.F.map((f, i) => ({ f, i, z: f.reduce((s, v) => s + P[v][2], 0) / f.length })).sort((a, b) => a.z - b.z);
```

- For each face, `z` is the average depth of its corners after turning the shape. Sorting from lowest to highest `z` draws
  far faces first and near faces over them, as when you paint a scene from the back forward. It is not perfect for every shape,
  but it is good for these.

**The handle view.** The part that links the equation to the picture is the line of ticks. From `handleView`:

```js
  const gx0 = body.x + w * 0.07, gx1 = body.x + w * 0.93, gy = body.y + body.h * 0.7, tick = (k) => gx0 + ((gx1 - gx0) * k) / (PLATES.length - 1);
  const mx = lerp(tick(prev), tick(cur), e), px = Math.min(17, w / 30);
```

- `gx0` and `gx1` are the left and right ends of the line: 7 percent and 93 percent of the width of the picture. `tick(k)` is where the tick for
  g = k goes: a fraction k ÷ 5 of the way along, so the six ticks are evenly spaced, each 17.2 percent of the width from the next (0.86 ÷ 5).
  Evenly spaced is the equation: every handle moves χ by the same amount, 2.
- `mx` is where the marker is. It starts at the old tick (`prev`) and ends at the new one (`cur`), and `e` (from 0 to 1) says how far along it is.
  When `e` is 0 the marker is on the old tick; at 1, on the new one. Change `0.93` to `0.5` in the first line and the line, and the
  marker, only reach half way across: the picture is squeezed, but each step is still the same size.

**Who is in charge.** The choice between automatic and your own is made by one line in `motion()`:

```js
    return { view: steer != null ? VIEWS.length - 1 : pinned ? pinned - 1 : ep % VIEWS.length, s: (t % EPISODE) / EPISODE, ep, yaw: 0.6 + t * 0.35, steer, t };
```

- `steer` is the handles slider's setting (or `null` if it is on "auto"). If it is set, the view is always the last one (`VIEWS.length - 1`).
  If not, the usual rules apply: the **show** slider if set, otherwise the 24-second cycle. Inside `handleView` the next line starts the two cases:

```js
  if (m.steer == null) { FX.cur = null; const { k, u } = slot(s, PLATES.length); cur = k; prev = Math.max(0, k - 1); e = k === 0 ? 1 : ramp(u, 0.04, 0.3); }
```

- On "auto", the g being shown follows the slot of the view (six slots of 4 seconds), and the slide `e` runs from 4 percent to 30 percent of the slot
  (0.16 s to 1.2 s) so the marker has time to get there and rest. With the slider set, `handleView` remembers the last g, and when it
  changes it starts a slide that lasts 0.9 seconds.

**Why the counts do not move while it bends.** From the top of the file:

```js
export function warp(p, ph, amt) {
  return [p[0] * (1 + 0.18 * amt * Math.sin(ph * 0.7)), p[1] * (1 - 0.22 * amt * Math.sin(ph * 0.7 + 0.8)), p[2] + amt * 1.1 * Math.sin(0.55 * p[0] + ph)];
```

- `p` is a corner `[x, y, z]`: x runs along the tray, y across it and z through its thickness. `ph` is a moving phase (time) and `amt` how much
  to bend, 0 to 1. The x of every corner is stretched by up to 18 percent (`0.18`), the y squeezed by up to 22 percent, and z is lifted by up to 1.1 blocks (`amt * 1.1`) in a ripple
  that moves along the tray. At full strength the ripple is a bit more than the tray is thick (one block). Nothing here adds or removes a corner, so the lists
  that `counts()` reads do not change: the picture bends and the numbers stay. The tests move every corner of every tray several ways and
  count again.

**What one handle adds.** From the top of the file:

```js
export function handleStep(g, from = Math.max(0, g - 1)) {
  const a = counts(PLATES[g]), b = counts(PLATES[from]);
  return { dV: a.V - b.V, dE: a.E - b.E, dF: a.F - b.F, dChi: a.chi - b.chi, ...a };
```

- `handleStep(g)` counts two real trays, the one with `g` holes and the one with one fewer (or the one with `from` holes, if you give it), and subtracts. For g = 1 it
  gives 0 corners, 4 edges, 2 faces; for any g from 2 to 5 it gives 16, 36 and 18; and `dChi` is −2 each time. These are what the words at the top of
  the screen show, so they are measured, not typed in.

## Numbers worth knowing

All checked in `tests/eulerCharacteristic.test.mjs`:

- **V, E, F:** tetrahedron 4, 6, 4; cube 8, 12, 6; octahedron 6, 12, 8; dodecahedron 20, 30, 12; icosahedron 12, 30, 20.
  Each gives 2.
- **Finer icosahedra:** 12, 42, 162 corners; 30, 120, 480 edges; 20, 80, 320 faces. Each gives 2.
- **Handle steps:** 0 to 1 hole adds (0, 4, 2); each step from 1 to 2, 2 to 3, 3 to 4, 4 to 5 adds (16, 36, 18); every single step changes V − E + F by −2. Going from 1 hole to 5 at once changes it by −8.
- **Trays with 0 to 5 holes:** (32, 60, 30), (32, 64, 32), (48, 100, 50), (64, 136, 68), (80, 172, 86), (96, 208, 104), giving 2, 0, −2,
  −4, −6, −8, which is 2 − 2g each time. Each hole after the first adds 16 corners, 36 edges and 18 faces.
- **Doughnut grids:** 8 × 5 is 40, 80, 40; 16 × 8 is 128, 256, 128; 32 × 14 is 448, 896, 448; all give 0. (E is 2V and F is V.)
- **The bowl:** 8, 12, 5, giving 1. **The ring-shaped lid:** 16, 24, 11, giving 3. **With one extra edge:** 16, 25, 11, giving 2.
- **Total bend:** 4π (two full turns) for every solid and every finer mesh, at every stage of inflation. A cube corner bends 90°
  (π/2), a tetrahedron corner 180° (π), an icosahedron corner 60° (π/3). The ring tray (one hole) has 8 corners at +90°, 8 at
  −90° and 16 flat ones, which total 0.

## Try this

- Set **handles** to **g = 3 handles**, then to **g = 0 (no handle)**: the marker slides back along the line and the pink number turns into +6.
- Set **show** to **count the pieces** and say each count out loud before the dots finish.
- Set **show** to **holes**, and **speed** to **0.3**, to watch the running count wander before it settles.
- Set **show** to **when the rule breaks** and look for the pink ring-shaped lid in the second shape: the top of the big cube
  with a hole where the small block stands.
- `counts`, `bendTotal`, `plate`, `torus` and the rest are exported, so a small script can call them. For example,
  `counts(torus(5, 7))` gives 35 corners, 70 edges, 35 faces.
- The words on screen are fixed text for the shapes in the file. If you edit the shapes in `TORI`, the drawing and the table
  follow, but the sentence about "8 × 5" in a heading would not. Read the picture and the table, not the sentence.

## Words on this page

[Euler characteristic](../glossary.md#euler-characteristic) · [genus](../glossary.md#genus) ·
[topology](../glossary.md#topology) · [topological invariant](../glossary.md#topological-invariant) ·
[vertex](../glossary.md#vertex) · [mesh edge](../glossary.md#mesh-edge) · [mesh face](../glossary.md#mesh-face) ·
[mesh](../glossary.md#mesh) · [polyhedron](../glossary.md#polyhedron) · [Platonic solid](../glossary.md#platonic-solid) ·
[torus](../glossary.md#torus) · [closed surface](../glossary.md#closed-surface) · [disc](../glossary.md#disc) ·
[orientable](../glossary.md#orientable) · [angle defect](../glossary.md#angle-defect) ·
[Gauss–Bonnet theorem](../glossary.md#gauss-bonnet-theorem) · [radians](../glossary.md#radians) ·
[handle](../glossary.md#handle) · [classification of surfaces](../glossary.md#classification-of-surfaces)
