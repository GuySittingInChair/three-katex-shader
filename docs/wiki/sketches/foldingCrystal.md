---
summary: Miura-ori, a fold pattern built like a crystal, folds in one motion and shrinks both ways; then table salt, a real crystal with the same unit-cell-and-mirrors structure.
added: 2026-12-01
tags: math
---

# Folding a Crystal: in plain English

File: `src/sketches/foldingCrystal.js` · Mode: 3d · Category: Geometry

## What you see

Three views, one after another (about a minute in all); drag to turn the camera.

1. **The pattern** (16 seconds): a sheet of paper creased into a grid of slanted parallelograms, in two paper
   colours by column. Red lines are mountain folds, blue lines valley folds. A gold outline marks one 2 × 2 block
   of panels, the unit cell. One green panel lights up, then its neighbour across the straight crease: the
   mirror image of the first.
2. **Folding** (22 seconds): the sheet folds up in one smooth motion, every panel staying flat, until it is a tall
   zigzag block standing on about an eighth of the floor it started on (the dashed outline is the flat sheet), then
   unfolds again. Green arrows show the repeat in each direction. The equation shows the fold angle θ, the repeat
   in each direction (2S across, 2L along), and the folded area as a share of the flat area.
3. **The crystal** (22 seconds): table salt. A gold cube holds the first unit cell of purple sodium and green
   chloride ions; cell after cell fills in until there are 27 in a 3 × 3 × 3 block, and a pale mirror plane
   appears along the diagonal. The block turns slowly.

## The idea behind it

On the subject map this sketch is a **bridge**: origami and crystal lattices sit in different subjects (geometry,
and chemistry), but both build on the same idea, symmetry and reflection. The sketch shows them doing the same
thing.

A **crystal** is one small block of atoms, the unit cell, repeated in every direction. A **Miura-ori** sheet is
one small block of folded panels repeated across the sheet. In both, mirrors hold the pattern together: each
column of panels is the mirror image of the next, and salt looks the same in 9 different mirrors. The concept
page [Lattices and mirrors](../lattices-and-mirrors.md) explains both, and why Miura-ori folds the way it does.

Miura-ori was designed by Koryo Miura for folding solar panels into rockets. It has two unusual properties the
sketch shows:
- **One motion.** The whole sheet has a single way to fold: pulling one corner folds every panel at once. That
  is why it can be opened by pulling on two corners.
- **It shrinks both ways at once.** Most materials squeezed one way get wider the other way. Miura-ori gets
  smaller in both directions together (it is *auxetic*). The folded sheet always covers cos θ of its flat area.

## Where the data comes from

The salt numbers are standard measurements: the cube that repeats is 5.64 Å (ångströms, ten-billionths of a
metre) on each side, and the sizes of the ions (sodium 1.02 Å, chloride 1.81 Å) are Robert Shannon's table of
ionic radii (1976). The ions are drawn at half size, or the inside of the crystal would be hidden. Everything
about the folding is geometry, worked out in the file, with formulas from Mark Schenk and Simon Guest's 2013
paper on folded sheets.

## How it's built

- `miuraSizes` and `miuraVertex` place every corner of the sheet for a given fold angle. The concept page
  explains them.
- `creases` decides which creases are mountains and which are valleys by looking at the folded shape.
- `naclIons` lists every ion in the salt block.
- `makeSheet` draws the paper: two triangles per panel, a mesh whose corners are moved every frame (see [Mesh,
  geometry and material](../mesh-geometry-material.md)), plus the crease lines, the unit cell, the arrows and the
  dashed outline.
- `makeCrystal` draws the ions as two [instanced](../instancing.md) meshes, one for each kind.

## A tour of the file

**How far the sheet is folded.** In `update()`:

```js
const theta = view === 'pattern' ? 0.06 : 1.45 * ease(Math.sin(Math.PI * m.s) ** 1.2);
```

- In the pattern view the sheet is folded only a tiny bit (0.06 radians, about 3°), so the creases show without
  hiding the flat pattern.
- In the folding view, `m.s` runs from 0 to 1 through the view, and `Math.sin(Math.PI * m.s)` rises from 0 to 1
  and back, so the sheet folds and unfolds. 1.45 radians is about 83°; 90° would be folded completely flat, and
  the panels would lie on top of each other.

**Mountain or valley.** In `creases()`:

```js
const ridge = (A, B, at) => A.n.reduce((x, v, k) => x + v * (B.c[k] - at[k]), 0) < 0;
```

- `A.n` is the direction straight out of panel A's top side, `B.c` the middle of panel B, `at` a point on the
  crease between them. The sum is how far panel B's middle sits above panel A's surface, extended past the
  crease. Below it (less than 0) means the two panels slope down away from the crease, like a roof: a mountain.
  The tests check that every corner then has 3 of one kind and 1 of the other (Maekawa's theorem).

**Which ion goes where.** In `naclIons()`, every whole-number point gets sodium if its three numbers add up to
an even number, chloride if odd, so neighbours always differ. The concept page quotes and explains the line.

**The mirror.** In `makeCrystal()`:

```js
mirror.rotation.set(Math.PI / 2, 0, Math.PI / 4, 'ZYX');   // stood upright, then turned to the diagonal x = y
```

- The plane starts lying flat. The first number stands it upright (a quarter turn, π/2); the last turns it an
  eighth of a turn (π/4) to lie along the diagonal, where swapping the x and y directions leaves every ion on
  an ion of the same kind.

## Numbers worth knowing

All checked in `tests/foldingCrystal.test.mjs`:

- **12 %:** how much of the flat floor the sheet covers at 83° (cos 83° = 0.12), whatever the panel angle.
- **2 cos α:** the repeat along the zigzags when the sheet is folded completely flat. With α = 65° that is 0.85
  panel lengths: the sheet ends as a stack of narrow strips, not a single point.
- **4 + 4:** sodium and chloride ions in each cube of salt.
- **2.82 Å:** the distance from each ion to its 6 nearest neighbours, half the cube's side.
- **48 and 9:** the ways to turn and flip the salt crystal into itself around an ion, and how many of those are
  mirrors.

## Try this

- Open **Params** and set **show** to **folding** to stay on it, then move **angle** (the panels' sharp corner
  angle, 65° to start) to **45**, then to **80**. At 45° the sheet folds into long thin strips, at 80° into short
  wide ones, but the equation's area reading is the same at the same θ, because the area depends only on θ.
- Set **show** to **crystal** and drag to look along one edge of the cube: the ions line up in straight rows,
  sodium and chloride alternating, like the chessboard the code describes.

## Words on this page

[unit cell](../glossary.md#unit-cell) · [crystal lattice](../glossary.md#crystal-lattice) ·
[mirror plane](../glossary.md#mirror-plane) · [Miura-ori](../glossary.md#miura-ori) ·
[mountain and valley folds](../glossary.md#mountain-and-valley-folds) ·
[Kawasaki's theorem](../glossary.md#kawasaki-s-theorem) · [Maekawa's theorem](../glossary.md#maekawa-s-theorem) ·
[auxetic](../glossary.md#auxetic) · [ångström](../glossary.md#angstrom) · [ion](../glossary.md#ion) ·
[crystal](../glossary.md#crystal)
