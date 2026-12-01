---
summary: How one small cell repeated in every direction builds a crystal or a folded sheet, and how mirrors hold both together: rock salt and Miura-ori.
added: 2026-12-01
tags: math
---

# Lattices and mirrors: crystals and folded paper

**In one sentence:** a crystal is one small block of atoms, the **unit cell**, repeated over and over in every
direction, and a well-folded sheet of paper can be built the same way; in both, mirrors keep the pattern the
same on either side.

**Picture it:** a tiled bathroom floor. Every tile is the same, and you could describe the whole floor by
saying "this tile, then move one tile-width right, or one tile-width up, and put another". The tile is the unit
cell; the two moves are the **lattice**. Now hold a mirror upright on a line through the middle of a row of
tiles: if the tiles are symmetric, the reflection in the mirror looks exactly like the floor behind it. That
line is a **mirror line** (in 3D, a **mirror plane**).

**Why sketches need it:** crystals, honeycombs, wallpaper, tiled floors and the folds in a satellite's solar
panel are all "one cell, repeated", and the repeat is what makes them easy to describe, to build and to
compute: you only ever have to work out one cell.

**Where you'll see it:** [Folding a Crystal](sketches/foldingCrystal.md), which shows both: a folded sheet
(Miura-ori) and table salt (rock salt).

## Rock salt: a crystal

Table salt is sodium chloride: positive sodium ions (sodium atoms that have given away an electron) and
negative chloride ions (chlorine atoms that have taken one). In the solid they sit on a grid of cubes, sodium
and chloride alternating in every direction, like a 3D chessboard. The cube that repeats is 5.64 ångströms on
each side. An **ångström** (Å) is a ten-billionth of a metre; about 1.8 million of these cubes would fit side by
side across one millimetre.

In code, the sketch puts an ion on every whole-number point of a grid in steps of half a cube, and decides which
kind by whether the three numbers add up to an even or an odd number. From `src/sketches/foldingCrystal.js`:

```js
for (let x = 0; x <= 2 * n; x++) for (let y = 0; y <= 2 * n; y++) for (let z = 0; z <= 2 * n; z++) out.push({ x, y, z, el: (x + y + z) % 2 ? 'Cl' : 'Na' });
```

- Three loops visit every point of an n × n × n block of cubes (`2 * n` half-steps along each side).
- `(x + y + z) % 2` is the remainder after dividing the sum by 2: 0 for even (sodium, Na), 1 for odd
  (chloride, Cl). Step one place in any direction and the sum changes by 1, so neighbours are always the other
  kind: the chessboard.

Facts this gives, all checked in `tests/foldingCrystal.test.mjs`:
- **4 + 4:** each cube holds 4 sodium and 4 chloride ions. Ions on the cube's corners, edges and faces are shared
  with the neighbouring cubes, so they count as 1/8, 1/4 and 1/2.
- **6 neighbours:** every ion has 6 nearest neighbours, all of the other kind, 2.82 Å away (half a cube side).
  That is close to the sum of the two ions' sizes (1.02 Å + 1.81 Å = 2.83 Å): they touch.
- **48 symmetries, 9 mirrors:** there are 48 ways to swap and flip the three directions that leave the crystal
  looking the same around an ion. 9 of them are mirrors: 3 planes square to the cube's faces and 6 along its
  diagonals.

## Miura-ori: a folded lattice

Miura-ori is a fold pattern designed by the astrophysicist Koryo Miura for packing large flat panels into
rockets (it flew on the Japanese Space Flyer Unit satellite in 1995). The crease pattern is a grid of
parallelograms. Its unit cell is a block of 2 × 2 panels, and each column of panels is the mirror image of the
column next to it: across every straight crease there is a mirror line.

Folded, every panel stays flat and every corner angle stays the same (paper doesn't stretch), but the sheet
rises into a zigzag landscape. The repeat is still there in 3D, and so are the mirrors: the folded sheet is a
crystal made of paper. The sketch places every corner of the folded sheet with one line. From
`src/sketches/foldingCrystal.js`:

```js
return [i * s.S, j * s.L + (i % 2 ? s.V : 0), j % 2 ? s.H : 0];
```

- Corner (i, j) sits `i` steps of `S` across and `j` steps of `L` along.
- `i % 2 ? s.V : 0`: odd columns are pushed along by `V`, which makes the zigzag.
- `j % 2 ? s.H : 0`: odd rows are lifted by `H`, the height of the fold.
- The four sizes S, L, H and V change as the sheet folds (formulas from Schenk and Guest, 2013). The tests check
  that every panel keeps its side lengths and angles at every stage: the paper never stretches.

**Two rules every flat-folding corner obeys.** Where four creases meet:
- **Kawasaki's theorem:** going round the corner, the angles taken alternately add up to 180°. In Miura-ori they
  are α, 180° − α, α, 180° − α, where α (alpha) is the panels' sharp corner angle.
- **Maekawa's theorem:** the number of mountain folds (creases that point up at you) and valley folds (creases
  that point away) differ by exactly 2. Every Miura corner has 3 of one and 1 of the other.

**It shrinks both ways at once.** Squash a rubber eraser from the ends and it bulges out at the sides. Most
materials do that: squeeze one way, they grow the other way. Miura-ori does the opposite: as it folds, it gets
shorter in both directions together. Materials that do this are called **auxetic** (they have a negative
**Poisson's ratio**, the number that says how much a material bulges sideways when squeezed). For Miura-ori there
is a neat rule: the folded sheet covers cos θ of its flat area, where θ (theta) is the fold, from 0° (flat) to
90° (folded flat), whatever the panel angle. At 83° that is 12 %.

## Try this

- In [Folding a Crystal](sketches/foldingCrystal.md), set **angle** to **45** and watch the folding view, then
  set it to **80**. At 45° the sheet folds into long narrow strips (at 83°: 0.24 × 1.42 per unit cell); at 80°
  into short wide ones (1.13 × 0.42). The area is 12 % of flat both times: only θ decides it.

**Related:** [Groups: the mathematics of symmetry](groups.md) · [Folding a Crystal](sketches/foldingCrystal.md)
· [Instancing](instancing.md)
