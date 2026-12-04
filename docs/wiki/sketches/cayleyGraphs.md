---
summary: Pictures of groups: a dot for every element, an arrow for every basic move; the even shuffles of five things make a football.
added: 2026-11-30
---

# Cayley Graphs: in plain English

File: `src/sketches/cayleyGraphs.js` · Mode: 3d (drawn on the [2D stage](../stage-2d.md)) · Category:
Algebraic Art

**What you see:** a slowly turning network of white dots joined by orange and blue lines, some with arrowheads.
Every 24 seconds it becomes a different shape: a ring of 12 dots, a hexagonal drum of 12, a rounder shape of 24,
and finally a ball of 60 dots made of pentagons and hexagons, the pattern on a football. One dot is marked e. A
green token sets off from e along the lines, following a word like *xyxyxy* shown in the equation, and always
arrives back at e.

**The idea behind it:** a *group* is a collection of moves that can be done one after another and undone (see
[Groups: the mathematics of symmetry](../groups.md)). The turns of a clock face form one; so do the ways to turn
and flip a hexagon and land it back in its outline; so do all the ways to shuffle five cards. Groups are how
mathematics describes symmetry.

In 1878 Arthur Cayley found a way to draw one. Pick a few moves that, combined, give every move in the group:
the *generators*. Draw a dot for every move in the group and, from each dot, an arrow for each generator, leading
to the move you get by doing that generator next. The result is the group's portrait:

- **Z₁₂**, turning a clock by one hour: 12 dots in a ring.
- **D₆**, turning a hexagon by a sixth (r) or flipping it over (f): 12 dots on two hexagons, a drum.
- **S₄**, every shuffle of 4 things: 24 dots.
- **A₅**, the *even* shuffles of 5 things (those made of an even number of swaps): 60 dots. With these two
  generators its picture is a truncated icosahedron: 12 pentagons, 20 hexagons, the football. A₅ is also the
  group of rotations of an icosahedron.

Every closed loop in the picture is a *relation*: a word in the generators that does nothing overall, like
x⁵ = e ("do x five times and you're back to the start", the pentagons) or (xy)³ = e (the hexagons). A few
relations pin down the whole group, and the token walks them.

**Where the data comes from:** no data. Each group is built from permutations, rearrangements of a few
objects, written as cycles: (0 1 2 3 4) sends 0 to 1, 1 to 2, … 4 to 0; (0 1)(2 3) swaps 0 with 1 and 2 with 3.

**How it's built:**
- `cayley` starts from the identity e (the move that does nothing) and keeps applying generators until no new
  arrangements appear: that is the whole group, and the list of arrows comes with it.
- The dots are placed by a *spring layout* in 3D: every arrow is a spring pulling its two dots together, every
  pair of dots pushes apart, and after 700 small steps it settles into a balanced shape. Nobody tells it to make
  a football.
- `walk` follows a word from e, one generator per step.
- An arrowhead means the generator isn't its own undo; a flip, done twice, is nothing, so its lines have no
  arrows.

## The equation

- **G = ⟨generators | relations⟩:** the group's *presentation*: its generators and the relations that hold
  between them.
- **|G|:** how many elements the group has.
- **walk:** the word being walked; the green part is done.

## A tour of the file

Finding every element, in `cayley()`:

```js
const y = mul(els[i], g);
```

- Take an element already found, do a generator after it, and see what arrangement you get. If it is new, it is
  added to the list and will be extended in turn. When nothing new turns up, the list is the whole group.

The arrows:

```js
const edges = group.gens.map((g) => els.map((x) => index.get(key(mul(x, g)))));   // edges[k][i]: where generator k takes element i
```

- For each generator, and each element, the number of the element it leads to.

Walking a word, in `walk()`:

```js
for (const ch of word) {
  // ADD the element that letter's generator takes the last element to
  path.push(C.edges[group.letters.indexOf(ch)][path[path.length - 1]]);
}
```

- For each letter, follow that generator's arrow from wherever the token is now.
- The line starting `// ADD` is the file's own English for the line under it. This sketch is written in
  [Plain Steps](../plain-steps.md): every line of code has a line like that above it, so you can read the whole
  file in English.

## Numbers worth knowing

Checked with the sketch's own code in Node:

- **12, 12, 24, 60:** the sizes of the four groups, found by the search.
- **90:** lines in the A₅ picture, the edge count of a truncated icosahedron (60 corners, 90 edges, 32 faces).
- **Every relation closes:** all ten words walked return to e, and none passes through e early.
- **5:** the number of different double swaps that, paired with x = (0 1 2 3 4), make (xy)³ = e and so the
  football; the sketch uses (0 1)(2 3).

**Try this:** change A₅'s second generator from `cyc(5, [0, 1], [2, 3])` to `cyc(5, [0, 1])`, a single swap. A
single swap is an *odd* shuffle, so now the two generators make every shuffle of five things, S₅: 120 elements,
and xy now has order 4 rather than 3. The relation (xy)³ = e no longer closes; the token's third walk ends
somewhere else. (Measured with the sketch's own `cayley` and `walk`.)

**Words on this page:** [group](../glossary.md#group), [generator](../glossary.md#generator), [Cayley
graph](../glossary.md#cayley-graph), [relation](../glossary.md#relation), [permutation](../glossary.md#permutation)
