---
summary: A deck of 52 cards riffle-shuffled again and again, with the exact distance from random after each shuffle: seven is the answer.
added: 2026-11-30
---

# Seven Shuffles: in plain English

File: `src/sketches/sevenShuffles.js` · Mode: 3d (drawn on the [2D stage](../stage-2d.md)) · Category:
Probability

**What you see:** a row of 52 coloured bars, a deck of cards seen edge-on. A brand-new deck is a smooth rainbow,
because each bar is coloured by where its card sat in the fresh deck. Every couple of seconds the deck is cut in
two, the halves pull apart, and they riffle back together. The rainbow breaks up into noise. Below, ten bars
show how far the deck is from truly random after 1, 2, … 10 shuffles; the one for the current shuffle is
yellow.

**The idea behind it:** every way the 52 cards can be ordered is a *[permutation](../permutations.md)*, and
there are an unimaginable number of them: about 8 followed by 67 zeros. A perfectly random deck is one where
every order is equally likely. The question is how many real shuffles it takes to get there.

In 1992 the mathematicians Dave Bayer and Persi Diaconis answered it exactly. Their trick: after k shuffles, the
chance of any particular order depends on only one thing about it, its number of **rising sequences**. A rising
sequence is a run of cards 1, 2, 3, … that appear left to right in the right order, even with other cards in
between. A fresh deck is one long rising sequence. One riffle can make at most two, because each half keeps its
own order. Two riffles, at most four; k riffles, at most 2ᵏ. A properly random deck has about 26 of them on
average, so after four shuffles (at most 16) the deck is still recognisably the old one, however mixed it looks.

Their sum says how far the deck is from random, on a scale from 1 (you could tell it apart every time) to 0
(perfect). It stays at 1.000 for four shuffles, then drops: 0.924, 0.614, **0.334 after seven**, 0.167, 0.085.
That is the famous "seven shuffles".

**Where the data comes from:** no data. The shuffles are made up by a random number generator with a fixed
[seed](../glossary.md#seed), and the distance from random is worked out exactly, not by simulation.

**How it's built:**
- Each shuffle follows the Gilbert–Shannon–Reeds model of a riffle, the one Bayer and Diaconis used: cut the deck
  where 52 coin flips say, then drop cards from the two halves, each half's chance of dropping next being its
  share of the cards still held.
- The distance from random is added up exactly using the *Eulerian numbers*, which count how many orders have
  each number of rising sequences.
- All ten shuffles of a deck are made at the start, from the seed; the animation then plays them back.
- The pictures are drawn on the [2D stage](../stage-2d.md).

## The equation

- **P_k(π):** the chance of one particular order π after k shuffles. r is its number of rising sequences, n is
  52. The big bracket is a *binomial coefficient*, "how many ways to choose n things from 2ᵏ + n − r", and
  2ⁿᵏ counts every possible outcome of k riffles.
- **k and r:** how many shuffles so far, and how many rising runs the deck on screen has right now.
- **‖P_k − random‖:** how far the deck is from perfectly random, from 1 down to 0.

## A tour of the file

The riffle, in `riffle()`. First the cut, where 52 fair coin flips land:

```js
for (let i = 0; i < deck.length; i++) if (r() < 0.5) cut++;
```

- `r()` is a random number between 0 and 1, so `r() < 0.5` is a coin flip. The cut is the number of heads,
  which is usually close to 26 and rarely far from it, the way real people cut a deck roughly in half.

Then the drop:

```js
const nl = left.length - a, nr = right.length - b;
if (r() < nl / (nl + nr)) { out.push(left[a++]); from.push(0); } else { out.push(right[b++]); from.push(1); }
```

- `nl` and `nr` are how many cards are still in the left and right hands.
- The next card falls from the left hand with chance `nl / (nl + nr)`: the fuller hand is more likely to drop
  one. Within each hand the cards keep their order, which is why rising sequences can only double per shuffle.

Counting rising sequences, in `risingSequences()`:

```js
for (let c = 0; c + 1 < deck.length; c++) if (pos[c + 1] < pos[c]) r++;
```

- `pos[c]` is where card c sits. Every time the next card (c + 1) lies to the *left* of card c, a new rising run
  has to start, so the count goes up by one.

The exact distance, in `distanceFromRandom()`:

```js
const ratio = Math.exp(logChoose(2 ** k + n - r, n) - n * k * Math.log(2) + logFact);   // P_k ÷ (1/n!)
tv += E[r - 1] * Math.exp(-logFact) * Math.abs(ratio - 1);
```

- The first line is P_k for an order with r rising runs, divided by the chance it would have in a random deck
  (1 in 52!). The numbers are far too big to handle directly (52! has 68 digits), so the sum is done in
  logarithms: adding logarithms is the same as multiplying the numbers.
- The second line adds up how far off that is, for all `E[r - 1]` orders with r runs at once. `E` holds the
  Eulerian numbers.

## Numbers worth knowing

All worked out by the sketch's own code, and matching Bayer and Diaconis's published table:

- **1.000, 1.000, 1.000, 1.000:** after one to four shuffles the deck is still completely distinguishable from
  random: there are at most 2, 4, 8, 16 rising runs, and a random deck nearly always has more.
- **0.924, 0.614, 0.334, 0.167, 0.085, 0.043:** shuffles five to ten. Each shuffle after the seventh roughly
  halves what is left.
- **26.3:** the average number of rising runs after ten shuffles, measured over 2,000 shuffled decks. A
  perfectly random deck averages 26.5 (half of 53).
- **2ᵏ:** the most rising runs possible after k shuffles. In 20,000 simulated shuffles it was never exceeded.

**Try this:** change `const N = 52;` to `const N = 13;`, one suit. The chart is recomputed for a 13-card deck:
0.992 after two shuffles, 0.356 after four, 0.175 after five. A small deck needs fewer shuffles, but not many
fewer, because the shuffle has less to do yet the coin-flip cut is as clumsy as ever. (Numbers from the sketch's
own `distanceFromRandom`.)

**Words on this page:** [permutation](../glossary.md#permutation), [riffle shuffle](../glossary.md#riffle-shuffle),
[rising sequence](../glossary.md#rising-sequence), [total variation distance](../glossary.md#total-variation-distance),
[seed](../glossary.md#seed)
