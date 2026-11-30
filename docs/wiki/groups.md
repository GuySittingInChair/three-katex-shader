---
summary: A group is a set of moves you can combine and undo; groups are how mathematics describes symmetry.
added: 2026-11-30
tags: math
---

# Groups: the mathematics of symmetry

**In one sentence:** a group is a collection of moves (turns, flips, shuffles) where any two moves done one after
the other make another move in the collection, there is a "do nothing" move, and every move can be undone.

**Picture it:** a square tile sitting in a square hole. You can lift it out and put it back in eight ways: turned
by 0, 90, 180 or 270 degrees, each either face up or flipped. Do any two of those one after the other and the
result is again one of the eight. "Leave it alone" is one of them. And each can be undone by another. Those eight
moves form a group: the *symmetry group of the square*. Every symmetric object, from a snowflake to a crystal to
a football, has one.

**Why sketches need it:** symmetry is everywhere in the site's pictures (kaleidoscopes, tilings, fractals
folded on themselves), and groups are the precise language for it. They also run deeper: in physics, every
conservation law comes with a symmetry (see `noetherDance.js`), and particle physics is organised by
groups.

**Where you'll see it:** [Cayley Graphs](sketches/cayleyGraphs.md), pictures of four groups. [Seven
Shuffles](sketches/sevenShuffles.md) (the shuffles of a deck form a group, see
[Permutations](permutations.md)), and `kleinianNecklace.js` and [Hyperbolic Tiling](sketches/hyperbolicTiling.md)
draw infinite groups of circle and tiling moves.

## The four rules

A group is a set of things (call them moves) with a way of combining two of them, written ab ("do a, then b"):

1. **Closed:** ab is always in the group.
2. **Associative:** (ab)c = a(bc), so a list of moves needs no brackets.
3. **Identity:** there is a move e, "do nothing", with ae = ea = a.
4. **Inverses:** every a has an undo a⁻¹, with aa⁻¹ = e.

Order can matter: turning then flipping a square is not the same as flipping then turning. Groups where order
never matters (like turning a clock) are called *abelian*, after Niels Abel.

## Generators, relations and pictures

Often a few moves, the **generators**, are enough to make every move by combining them. A square's eight
symmetries come from one quarter turn r and one flip f. **Relations** are the rules they obey, like r⁴ = e (four
quarter turns do nothing) and f² = e. Arthur Cayley's 1878 idea was to draw the group: a dot for every move, an
arrow for every generator. Relations become loops in the picture.

## What it looks like in the code

From `src/sketches/cayleyGraphs.js`, combining two moves when each is a permutation (a list saying where each
object goes):

```js
const mul = (p, q) => p.map((_, i) => q[p[i]]);   // do p, then q
```

- For each position i: p sends it to `p[i]`, then q sends that to `q[p[i]]`. The result is a new permutation,
  which is rule 1 (closed) in action.

## Try this

- Take a square of paper with its corners numbered. Do "quarter turn, then flip over left-to-right",
  then try "flip, then quarter turn". Write down where corner 1 ends up each time: it differs. The group of the
  square is not abelian.

**Related:** [Cayley Graphs](sketches/cayleyGraphs.md) · [Permutations: every way to put things in
order](permutations.md) · [Infinity: why some are bigger than others](infinity.md)
