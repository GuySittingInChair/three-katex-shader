---
summary: A permutation is one way of putting things in order; shuffling, sorting and symmetry are all about them.
added: 2026-11-30
tags: math
---

# Permutations: every way to put things in order

**In one sentence:** a permutation is one particular ordering of a set of things (or, the same thing seen as an
action, a rule saying where each thing moves to), and there are n × (n − 1) × … × 2 × 1 of them for n things,
a number written n! and called "n factorial".

**Picture it:** three books on a shelf, A, B and C. They can stand ABC, ACB, BAC, BCA, CAB or CBA: six ways,
which is 3 × 2 × 1. For the first slot you have 3 choices, then 2 left for the second, then 1 for the last. Add a
fourth book and there are 24 ways; ten books, 3,628,800. A deck of 52 cards has 52! orders, a number 68 digits
long: shuffle a deck properly and the order in your hands has almost certainly never existed before.

Permutations can also be *done*, one after another. "Swap the first two" followed by "move the last to the
front" is itself a permutation. Doing permutations in a row, undoing them, and doing nothing at all behave like
a small arithmetic of their own: that arithmetic is a *group*, the central object of the branch of mathematics
called abstract algebra. The symmetries of a shape (turning a square a quarter turn, flipping it over) are
permutations of its corners, which is how groups describe symmetry.

**Why sketches need it:** shuffling, sorting, scrambling a puzzle, and the symmetries of tilings and crystals
are all permutations. Questions like "how mixed up is this?" or "how many moves to get back?" are questions about
them.

**Where you'll see it:** [Seven Shuffles](sketches/sevenShuffles.md), where a deck's order is a permutation and
each riffle shuffle applies a random one. [Wave Function Collapse](sketches/waveFunctionCollapse.md) and
[Pathfinding Race](sketches/pathfindingRace.md) search through orders and choices in a similar spirit.

## Measuring how mixed up an order is

A useful count is the number of **rising sequences**: runs of the cards 1, 2, 3, … that appear left to right in
order, perhaps with other cards between them. A sorted deck has 1. A random deck of 52 has about 26.5 on
average. One riffle shuffle at most doubles the count, because each half of the deck keeps its own order. That
single fact is the heart of the result in Seven Shuffles.

## What it looks like in the code

From `src/sketches/sevenShuffles.js`, counting rising sequences:

```js
const pos = new Array(deck.length);
deck.forEach((card, i) => (pos[card] = i));
let r = 1;
for (let c = 0; c + 1 < deck.length; c++) if (pos[c + 1] < pos[c]) r++;
```

- The first two lines turn the deck around: `deck[i]` says which card is in place i; `pos[card]` says which
  place a card is in. That turned-around permutation is the *inverse*: it undoes the first.
- Then, card by card: if the next card is to the left of this one, a new rising run starts.

## Try this

- In `sevenShuffles.js`, the deck starts sorted: `Array.from({ length: N }, (_, i) => i)`. Change it to
  `Array.from({ length: N }, (_, i) => N - 1 - i)`, a deck in reverse order. Before any shuffle the readout now
  says 52 rising runs (every card is a run on its own), the most there can be. The first shuffle brings it down
  to 51 (in 1,000 tries of the sketch's own `riffle`, every time), and only later shuffles bring it towards a
  random deck's 26 or so. The distance
  chart doesn't change: it is worked out for a sorted start, and the exact numbers would be different for this
  one.

**Related:** [Seven Shuffles](sketches/sevenShuffles.md) · [Randomness and seeds](randomness.md) ·
[Infinity: why some are bigger than others](infinity.md)
