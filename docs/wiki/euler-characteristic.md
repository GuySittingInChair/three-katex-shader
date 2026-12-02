---
summary: Cut any surface into flat pieces, count corners, edges and faces, and V − E + F is one fixed number for that kind of surface: 2 for a ball's skin, 0 for a doughnut, 2 − 2g for a surface with g holes. Finer meshes, other shapes and other cuts never change it.
added: 2026-12-02
tags: math
---

# Euler characteristic and genus: a number that survives every cut

**In one sentence:** the Euler characteristic is the number you get by cutting a surface into flat pieces and
computing (corners) − (edges) + (faces); it is the same however you cut, so it tells you something about the
surface itself, and for a closed surface it is 2 minus twice the number of holes (the genus).

**Picture it:** a football (a soccer ball) is stitched from 12 black pentagons and 20 white hexagons. Count the
stitched corners where three patches meet: 60. Count the seams: 90. Count the patches: 32. Now do 60 − 90 + 32
and you get 2. A different ball, stitched from 6 square panels, has 8 corners, 12 seams and 6 patches: 8 − 12 + 6 is
also 2. A ball made from thousands of tiny triangles is still 2. Next, picture a ring-shaped doughnut covered in
a grid of patches. Whatever the grid, you get 0. The count does not care how you stitched the surface. It cares
what kind of surface it is. That is the whole idea, and the rest of this page shows why and where it stops being true.

**Why sketches need it:** [Euler Characteristic and Genus](sketches/eulerCharacteristic.md) is the sketch about it.
Most 3D pictures on this site are *meshes*: surfaces made of flat pieces (see [Meshes, geometry and
materials](mesh-geometry-material.md) for how the graphics chip draws them). This sketch asks a different question
of a mesh: not "what does it look like?" but "what is it, in a way that survives bending and re-cutting?".

**Where you'll see it:** in checking that a 3D model has no accidental holes or stray faces (a modelling
program can compute the count in an instant); in the study of surfaces in mathematics (called *topology*, the study
of what stays the same when a shape is stretched without tearing); in the way a coffee mug and a doughnut are "the
same shape" to a topologist; and in a deep link between corners that bend and holes that go through (the last section).

## Counting V, E and F

Three words first.

- A **vertex** (plural **vertices**, written **V**) is a corner: a point where edges meet.
- An **edge** (**E**) is a straight line between two vertices.
- A **face** (**F**) is a flat piece bounded by edges: a triangle, a square, a pentagon.

A **mesh** is a surface made of faces glued along edges. A **polyhedron** is a solid whose skin is such a mesh, like a
cube. The sketch keeps a mesh as two lists: the corner points, and for each face the corners it passes through in order.
Edges are not stored. They are read off the faces. Here is the code that does it, from `eulerCharacteristic.js`:

```js
export function edgeTable(mesh) {
  const m = new Map();
  for (const f of mesh.F) for (const lp of loopsOf(f)) {
    for (let i = 0; i < lp.length; i++) {
      const a = lp[i], b = lp[(i + 1) % lp.length];
      if (a !== b) m.set(ekey(a, b), (m.get(ekey(a, b)) || 0) + 1);
    }
  }
  return m;
}
```

- `mesh.F` is the list of faces. Each face is a list of corner numbers, so `lp[i]` and `lp[(i + 1) % lp.length]` are two
  corners next to each other round the face: one edge. The `%` brings the last corner back round to the first, closing
  the loop.
- `ekey(a, b)` writes the pair the same way whichever order you give it, so the edge from corner 3 to corner 5 and the
  edge from 5 to 3 are one edge, not two.
- The `Map` also counts how many faces use each edge. In a closed surface every edge is used by exactly two faces: one
  on each side, like a fold in paper with a face on each side.

Then the three counts and the answer:

```js
  const V = used.size, E = edgeTable(mesh).size, F = mesh.F.length;
  return { V, E, F, chi: V - E + F };
```

- `used.size` is how many different corners any face touches. `edgeTable(mesh).size` is how many different edges there are.
  `mesh.F.length` is how many faces. `chi` (the Greek letter χ, said "kai") is the Euler characteristic.

**The five Platonic solids.** These are the five solids whose faces are all the same flat shape and whose corners all
look alike. The sketch's first view counts them out loud, and the tests check each row against the shapes' real
geometry:

| Solid | Faces are | V | E | F | V − E + F |
|---|---|---|---|---|---|
| tetrahedron | 4 triangles | 4 | 6 | 4 | 2 |
| cube | 6 squares | 8 | 12 | 6 | 2 |
| octahedron | 8 triangles | 6 | 12 | 8 | 2 |
| dodecahedron | 12 pentagons | 20 | 30 | 12 | 2 |
| icosahedron | 20 triangles | 12 | 30 | 20 | 2 |

Check one by hand. A cube has 6 faces with 4 sides each. That is 24 face-sides, but every edge is shared by two faces,
so there are 24 ÷ 2 = 12 edges. Each corner has 3 edges meeting there and each edge has 2 ends, so the corners number
12 × 2 ÷ 3 = 8. Then 8 − 12 + 6 = 2.

The same two counting rules work for all five. If every face has p sides and every corner has q edges, then
E = pF ÷ 2 and V = 2E ÷ q. The tests check these for each solid.

## Why 2? Cut, add, and the count stays put

The surprising thing is that nothing about the count depends on the shape's size, angles or even how many pieces it has.
Here is why, in three small moves.

1. **Add a corner in the middle of an edge.** It cuts one edge into two: V goes up by 1 and E goes up by 1. V − E + F
   does not change.
2. **Draw a new edge across a face from corner to corner.** It cuts one face into two: E goes up by 1 and F goes up by 1.
   Again V − E + F does not change.
3. **Put a new corner in the middle of a face and join it to each of the face's corners.** For a four-sided face that is
   V + 1, E + 4, F + 3 (one face becomes four), and 1 − 4 + 3 = 0.

So re-cutting a surface never changes the count. The sketch's second view applies this idea at scale: the icosahedron's
20 triangles are each cut into 4, twice.

| Mesh | V | E | F | V − E + F |
|---|---|---|---|---|
| icosahedron | 12 | 30 | 20 | 2 |
| every triangle cut into 4 | 42 | 120 | 80 | 2 |
| cut into 4 again | 162 | 480 | 320 | 2 |

Each time, V, E and F change a great deal, and the answer does not. The test file also checks a case with the cube: put a new
corner in the middle of each of its six faces and join it to the four corners of the face. That gives 14 corners, 36
edges and 24 faces, and 14 − 36 + 24 = 2.

This is why the number belongs to the *surface* and not to the mesh. A property of a shape that survives all stretching
and re-cutting, without tearing or gluing, is called a **topological invariant**. (*Topology* is the maths of such
properties; *invariant* means "does not change".)

## Finer meshes, smoother surfaces

A real ball is smooth. It has no corners and no flat faces. How can a count of corners say anything about it?

The answer is that the smooth ball can be cut into flat-faced pieces as finely as you like, and the count is the same
for every cut. So the number is not a property of the pieces. It is a property of the smooth surface they approximate.
The sketch's second view shows the stages: the icosahedron, then 80 triangles, then 320, each pushed out onto a sphere. Going
smoother means more pieces. The 2 stays.

The same holds for a doughnut. The fourth view cuts the surface of a smooth doughnut (a *torus*) into rings of four-sided
pieces on grids of 8 × 5, 16 × 8 and 32 × 14 pieces. For a grid with m rings of n pieces, the sketch builds the mesh with
wrap-around numbers, so the last ring meets the first:

```js
  for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) F.push([id(i, j), id(i + 1, j), id(i + 1, j + 1), id(i, j + 1)]);
```

- `id(i, j)` finds the corner number for ring `i`, position `j`, wrapping round with `%` (so ring `m` is ring 0 again).
  Each face is the four corners of one grid square.

Counting is easy to do on paper. Every corner has 4 edges, and each edge has 2 ends, so E = 2V. Every corner is in 4
faces, and each face has 4 corners, so F = V. Then V − 2V + V = 0. The three grids give 40 − 80 + 40, 128 − 256 + 128 and
448 − 896 + 448: all 0. (This argument needs at least 3 rings of at least 3 pieces; with fewer, the same edge could be
counted twice. The tests check every grid from 3 × 3 up to 20 × 20.)

A careful note, because the sketch is about to move from a drawing of pieces to the idea of a smooth surface. Two
statements are true and different. (1) For a mesh, the count V − E + F is a number you compute. (2) For a smooth surface,
the Euler characteristic is *defined* using any such mesh, and a theorem (a proven fact) says every mesh gives the same
number. The sketch only ever computes (1). It trusts (2) as a known theorem and shows it working on three families of
meshes; it does not prove it. The three small moves above are the heart of the proof for simple cases, not the whole proof.

## Holes and genus

A **handle** is a loop you can put your finger through, like the one on a mug. The **genus** of a closed surface is how
many handles (holes) it has. The word is about the surface, so a coffee mug has genus 1: the hole in the handle is the one
hole. A ball has genus 0. A doughnut has genus 1. A pretzel with three holes has genus 3.

The rule for a closed surface with g holes is:

> χ = 2 − 2g.

In words: start from 2, and take away 2 for every hole. Ball: 2. Doughnut: 0. Two holes: −2. Three: −4.

The sketch's third view (and the seventh, below) tests this on something blocky, so every face can be counted exactly. It builds a flat tray of
cubes, one block thick and three blocks across, as long as it needs to be, with square holes cut through it. The first tray is
3 × 3 blocks with no hole; the second takes out the middle block and leaves a ring of 8; the next ones are longer, with
a hole at every second block:

| Holes | V | E | F | V − E + F | 2 − 2g |
|---|---|---|---|---|---|
| 0 | 32 | 60 | 30 | 2 | 2 |
| 1 | 32 | 64 | 32 | 0 | 0 |
| 2 | 48 | 100 | 50 | −2 | −2 |
| 3 | 64 | 136 | 68 | −4 | −4 |
| 4 | 80 | 172 | 86 | −6 | −6 |
| 5 | 96 | 208 | 104 | −8 | −8 |

Check the first row by hand. The tray is 3 × 3 blocks, 1 block thick. The top and bottom are each a 3 × 3 grid of squares:
2 × 9 = 18 faces. The outer wall is 12 squares. So F = 30. Each of the top and bottom grids has 4 × 4 = 16 corners, so
V = 32. Each of the two grids has 24 edges, and 12 vertical edges join the rims: E = 48 + 12 = 60. Then 32 − 60 + 30 = 2.

The tests do not take "the tray has g holes" on trust. They count the holes a second way: they flood the empty squares
around the tray with a fill, and every empty patch that cannot reach the outside is a hole. That count is 0, 1, 2, 3, 4, 5, and
V − E + F matched 2 − 2g for each. Holes through a surface and the number V − E + F were found separately and agree.

The drop from one tray to the next is always exactly 2. The numbers show it. Going from one hole to two, then two to three,
and so on, each extra hole adds 16 corners, 36 edges and 18 faces, and 16 − 36 + 18 = −2 (check the table: 32 → 48 corners,
64 → 100 edges, 32 → 50 faces). The first hole is a little different: it adds 0 corners, 4 edges and 2 faces, and 0 − 4 + 2 is also
−2. Showing that this must happen for every surface is part of the *classification of surfaces* (a theorem that sorts every
closed, two-sided surface by its genus). The sketch measures it on six trays; it does not prove it.

**Two things the rule does not cover.**

- It is for *orientable* closed surfaces: ones with two sides, like a ball or a doughnut, where you can paint one side
  red and the other blue. A Möbius strip has one side, and surfaces like the Klein bottle and the projective plane have a
  different rule (for them the number is 2 minus the number of "cross-caps", so the projective plane gives 1 and the Klein bottle 0).
  The sketch does not draw them.
- It needs a closed surface (no rim). See the next section.

## Add a handle, watch χ fall

**Picture it:** a lump of modelling clay shaped like a ball. Poke your thumb in at one spot, push the clay through to the
other side, and pull a hole open. You now have a doughnut. Do it again somewhere else and you have a two-hole pretzel. Each time,
you have added one **handle** (a loop you could put a finger through). The sketch's seventh view does exactly this, and it
keeps one number on screen the whole time: χ.

In the sketch, a handle is added every four seconds or so. A glowing marker sits on a line with six ticks, one for each
number of holes g = 0 to 5, and under each tick is the matching χ: 2, 0, −2, −4, −6, −8. Each time a handle is added, the marker slides one tick to
the right, and a pink "−2" floats over the stretch it crosses. Under the line are the numbers the meshes really have, so you can
check the line against a count: 32 − 60 + 30 = 2 for the tray with no hole, 32 − 64 + 32 = 0 for one hole.

The "handles" slider in Params puts you in charge. Pick g = 3 and the sketch fades to the three-hole tray, the marker slides to
the g = 3 tick, and the equation changes to χ = 2 − 2 · 3 = −4 with the counted 64 − 136 + 68 = −4 next to it. Pick g = 0 again and
the marker slides back. If you jump from g = 1 to g = 5, the pink number says −8: four handles, two each.

**Why exactly 2 per handle?** Here is a way to see it that needs only the counting rules from earlier. Start with any closed surface.

1. Pick two faces of the mesh that are far apart and have the same number of sides, n, and take them out. Now F is 2 less, and there are two round holes in the surface,
   each edged by a loop of n corners and n edges (the old edges of the face you took out are still there).
2. Join the two loops with a short **tube** (a piece of pipe, like a cardboard roll) made of one ring of n four-sided faces.
   Its ends are the two loops, so it needs no new corners. It needs n new edges (the ones running along the pipe) and
   it adds n faces.
3. Add up the changes: V changes by 0, E by +n, F by −2 + n. So V − E + F changes by 0 − n + (−2 + n) = −2. The n cancels.

Try n = 4 and you get 0 corners, +4 edges and +2 faces: exactly the step from the no-hole tray to the one-hole tray in the sketch
(32, 60, 30 to 32, 64, 32).

So the new surface has χ equal to the old one minus 2. The n cancelled, so the size of the faces you pick does not matter, and it holds whatever
surface you start with. That is why the markers on the line are evenly spaced and every step is the same size.

The tray gives an independent check. Going from no hole to one hole adds 0 corners, 4 edges and 2 faces: 0 − 4 + 2 = −2. Each further
hole adds 16 corners, 36 edges and 18 faces: 16 − 36 + 18 = −2. Different counts each time, the same −2. The tests read these step sizes
off the real meshes (`handleStep`), so the numbers on the screen are measurements.

**Bending changes nothing.** While the handles are added, the tray keeps rippling, squeezing and stretching. The function
`warp()` moves every corner a little each moment. No corner is added, none is removed, no face is torn: so V, E and F cannot change, and
the counts under the line do not move. That is what "topological invariant" means in practice: you may squash, stretch and bend the surface
as much as you like, and χ stays put. The only way to move χ is to change the number of holes, by cutting and gluing, which is what
adding a handle is.

**Surface classification.** Mathematicians have sorted all closed, connected, two-sided surfaces completely: such a surface is
a ball with g handles, and nothing else. (This is the *classification of surfaces*, a standard theorem. The sketch does not prove it.) It
follows that χ alone tells you which surface you have: g = (2 − χ) ÷ 2. If somebody hands you a surface and says "its χ is −4", it is a
ball with 3 handles, however crumpled it is. For surfaces with only one side, such as the Klein bottle, χ is not enough on its own: it is 0
for the Klein bottle and 0 for the doughnut, and they are different surfaces. That is why the rule needs "two-sided" (orientable).

## What the rule needs

V − E + F = 2 for a ball needs three things to be true: the surface must have no rim, be one connected piece, and have
every face a flat *disc* (a patch with no hole in it that you could flatten like a coin). The fifth view breaks two of
these on purpose, and the third is explained after them.

- **A rim.** Take a cube and remove its lid. The count is 8 − 12 + 5 = 1. The four edges round the opening are each used
  by one face instead of two: that is a rim. An open bowl is a disc, and 1 is the right answer for a disc. So this is not an
  error: it is a different kind of surface.
- **A face with a hole in it.** Stand a small block on the lid so that the lid becomes a flat ring (a square with a square
  cut out of the middle). Count: 16 corners, 24 edges and 11 faces, which gives 16 − 24 + 11 = 3. But the surface is still a
  ball's skin, so the answer should be 2. The ring-shaped face is not a disc: it has a hole in it, so it is not the kind of
  face the counting rule assumes. Add one edge between the outer rim and the block's foot, and the ring is now a patch with
  no hole in it. That is 16 − 25 + 11 = 2.
- **More than one piece.** Two separate balls give 2 + 2 = 4, because the count adds up over the pieces. The rule "2 for
  a ball" is about one connected piece. The sketch does not draw this case.

The sketch draws the first two. The tests check the numbers (8, 12, 5; 16, 24, 11; 16, 25, 11), that the bowl has exactly four
edges used once, and that the ring-shaped lid really has a hole in it.

## Why the corners add up

There is a second way to arrive at the same number, and it ties the *shape* of a surface to the *number of holes* in it.

Look at one corner of a cube. Three squares meet there. Each has a right angle (a quarter turn, 90°) at that corner, so the
three angles add up to 270°. On a flat sheet, the angles round a point add up to a full turn, 360°. The cube corner is short
by 90°. Call this shortfall the corner's **bend** (the usual name is *angle defect*). A sharper corner bends more.

Add the bends of all 8 corners of the cube: 8 × 90° = 720°, which is two full turns, 2 × 360°. The same sum for a tetrahedron:
four corners, each with three 60° angles, so 360° − 180° = 180° each, and 4 × 180° = 720°. Again two full turns. For any
closed surface made of flat faces:

> the total bend = 360° × (V − E + F), that is, 2π × χ with angles in radians.

(A *radian* is another way to measure angles: a full turn is 2π radians, about 6.28. The sketch uses radians in its code.)

Why it works, in words. Each face with n sides has angles that add to (n − 2) half-turns: a triangle 1, a square 2, a
pentagon 3. Add that up over all faces, and the total is (the sum of all the face sides) − 2 × (number of faces) half-turns.
Every edge is a side of two faces, so the sum of the face sides is 2E. The angles in all faces thus add to (2E − 2F) half-turns.
Each corner would use a full turn (2 half-turns) if the surface were flat there, so the bends total 2V − (2E − 2F) half-turns,
which is 2 × (V − E + F) half-turns, which is (V − E + F) full turns. The sum of bends is the Euler characteristic, counted in full turns, and
it comes from the counts alone. The sketch's tests measure the real angles in the real meshes with `acos` and confirm it for
the five solids (720°), the finer icosahedron meshes, and the trays.

The sketch's second view makes this visible. Each dot's size shows the bend at that corner. As the cut-finer mesh is
inflated from flat toward a sphere, bend moves from the old corners to the new ones, and the live total, shown as "total
bend ÷ 2π", stays exactly 2.

For a smooth surface, bend is spread everywhere instead of sitting at corners. It is called *curvature*. The same fact becomes
the **Gauss–Bonnet theorem**: the curvature added up over a closed surface is 2π × χ. A ball curves the same way everywhere
and the total is 4π. A doughnut curves outward on its outer rim and inward (like a saddle) round its hole, and the two cancel to 0.
The sketch's ring tray shows the same cancellation with corners: 8 convex corners each bend +90°, 8 saddle corners round the
hole each bend −90°, and 16 flat corners bend nothing: 8 × 90° − 8 × 90° = 0. (Gauss–Bonnet is a theorem the sketch does not
prove; the corner version above is the exact, checkable stepping-stone.)

A short note on history, which the sketch does not depend on: the formula V − E + F = 2 for solids is named for Leonhard
Euler, who wrote about it in the 1750s, and a version of the corner-angle fact is credited to René Descartes about a century
earlier. These dates are from memory of standard accounts and were not re-checked for this page.

## What it looks like in the code

- `counts(mesh)` returns V, E, F and `chi`. `edgeTable(mesh)` finds the edges and how many faces use each.
- `isClosed(mesh)` checks that every edge is used by exactly two faces (no rim). `cornersAreDiscs(mesh)` checks that the
  faces round each corner form one ring (a real surface, not two cones touching at a point).
- `bendAt(mesh)` and `bendTotal(mesh)` measure the angle shortfall at each corner from the real positions.
- `handleStep(g)` reads off what the g-th handle adds to V, E and F by comparing two real trays; `warp()` bends and stretches the
  tray without touching its counts; `holeRing()` gives the ring of light round a hole.
- `subdivide(mesh)` cuts every triangle into four; `torus(m, n)` builds the doughnut grid; `plate(g)` builds the
  tray with `g` holes; `bowl()` and `tower()` build the two shapes where the rule changes.

## Try this

- Pick any solid in the first view and count its corners yourself before the dots do. Check with E: if every face has p sides,
  E = pF ÷ 2.
- Draw a map of a country with a few regions on paper, in one connected piece. Count the regions (F) and count the outside
  as one more region. Count the border segments (E) and the points where borders meet (V). You should get V − E + F = 2, because
  a map on a flat sheet is a map on a ball, with the outside as one more region.
- Set **show** to **holes** and watch the running count. Part way through the build it is not 2 − 2g. Only when the last face is in
  does it settle.
- Open Params and set **handles** to **g = 2 handles**, then to **g = 5 handles**: the marker slides along the line, and the pink number
  says −6 (three new handles, two each). Check the χ under the g = 5 tick against the counted 96 − 208 + 104.
- In the code, change `[8, 5]` in `TORI` to `[8, 4]` (any grid of at least 3 × 3 works): the doughnut is cut differently and
  V − E + F is still 0.

## Related

[Meshes, geometry and materials](mesh-geometry-material.md) · [Lattices and mirrors](lattices-and-mirrors.md) (more about
solids and symmetry) · [Linear programming](linear-programming.md) (another place where corners of a flat shape decide
the answer) · [The Euler Characteristic sketch walkthrough](sketches/eulerCharacteristic.md) ·
[Stereographic projection](sketches/stereographicMobius.md) (another view of surfaces)
