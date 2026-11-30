---
summary: Why some endless collections are bigger than others, and how you can tell without counting to the end.
added: 2026-11-30
tags: math
---

# Infinity: why some are bigger than others

**In one sentence:** two collections are the same size if you can pair their members off one-to-one with nobody
left over, and by that test the endless strings of 0s and 1s are more numerous than the counting numbers
1, 2, 3, … even though both go on for ever.

**Picture it:** a dance hall. You don't need to count the dancers to know there are as many men as women: if
everyone is in a couple and nobody is left standing, the two groups are the same size. Now imagine a dance hall
that never ends. Pairing still works as a test, even though counting doesn't.

Some pairings are surprising. The counting numbers and the even numbers can be paired off: 1 with 2, 2 with 4,
3 with 6, and so on, with nobody left over. So there are "as many" even numbers as counting numbers, although
the evens are only half of them. The mathematician David Hilbert told this as a story about a hotel with
endless rooms, every one full: a new guest arrives, everyone moves from room n to room n + 1, and room 1 is free.

**Why sketches need it:** most of the site's mathematics quietly leans on infinity: a fractal's detail goes on
for ever, a series adds up endlessly many terms, a number like π has endless digits. Knowing that infinities
come in different sizes is what makes sense of statements like "almost every number is irrational" or "there
are more points on a line than fractions on it".

**Where you'll see it:** [Cantor's Diagonal](sketches/cantorDiagonal.md) shows the proof that one infinity is
bigger. The zoom in [Ford Circles](sketches/fordCircles.md) passes endless fractions, yet the number it zooms into
isn't one of them. [Hilbert's Infinite Noodle](sketches/hilbertNoodle.md) draws a line that, taken to the
limit, fills a whole square.

## Countable and uncountable

A collection you can pair off with the counting numbers, so that you could write it as a list, first, second,
third, …, with every member somewhere on the list, is called **countable**. The even numbers are countable. So,
surprisingly, are all the fractions: write them in a grid by top and bottom, and walk it in diagonals.

Georg Cantor showed in 1891 that the endless strings of 0s and 1s are **uncountable**: no list can hold them
all. Given any list, make a new string whose first digit is the opposite of the first string's first digit,
whose second is the opposite of the second's second, and so on down the diagonal. The new string differs from
every string on the list somewhere, so it isn't on the list. Every number between 0 and 1 can be written as such
a string (in binary), so there are uncountably many numbers between 0 and 1: more than there are fractions.

## What it looks like in the code

From `src/sketches/cantorDiagonal.js`, the whole diagonal argument:

```js
return (k) => 1 - row(k)(k);
```

- `row(k)` is the list's k-th string and `row(k)(k)` its k-th digit. `1 - …` turns a 1 into 0 and a 0 into 1.
  The result is a new string, defined one digit at a time, which differs from row k at digit k.

And Hilbert's hotel, when the sketch "adds the missing string to the list":

```js
row = (i) => (i === 0 ? d : prev(i - 1));
```

- The new string goes in place 0 and every old string moves down one place. Nobody falls off the end, because
  there is no end. (And the diagonal of the new list finds yet another missing string.)

## Try this

- In `cantorDiagonal.js`, change `1 - row(k)(k)` to `row(k)(k)`. Now d copies the diagonal instead of flipping
  it, and the red circles mark places where d and the row are the *same*: the argument stops working, because
  the new string could well be on the list. The flip is the whole trick.

**Related:** [Cantor's Diagonal](sketches/cantorDiagonal.md) · [Fractions and best
approximations](rational-numbers.md) · [Hilbert's Infinite Noodle](sketches/hilbertNoodle.md)
