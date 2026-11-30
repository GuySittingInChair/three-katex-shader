---
summary: A list that claims to hold every endless string of 0s and 1s, and the string down its diagonal that it always misses.
added: 2026-11-30
---

# Cantor's Diagonal: in plain English

File: `src/sketches/cantorDiagonal.js` · Mode: 3d (drawn on the [2D stage](../stage-2d.md)) · Category: Logic

**What you see:** a numbered list of rows of 0s and 1s, each row trailing off into "…" because it goes on for
ever, and the list itself trailing off below. A yellow square walks down the diagonal: row 1's first digit, row
2's second, row 3's third. Under the list, a green row called **d** grows one digit at a time, each one the
opposite of the yellow digit above it. Then red circles appear down the diagonal, one per row: the places where
each row and d disagree. Finally d floats up to the top of the list, every row moves down one place, and the
whole thing starts again.

**The idea behind it:** this is Georg Cantor's proof, from 1891, that [some infinities are bigger than
others](../infinity.md). The counting numbers 1, 2, 3, … go on for ever. So do endless strings of 0s and 1s.
Are there "as many" strings as counting numbers? If there were, you could write the strings in a numbered
list: string number 1, string number 2, and so on, with every string somewhere on it.

Cantor showed that any such list misses one. Build a new string d digit by digit: its first digit is the
opposite of row 1's first digit; its second digit, the opposite of row 2's second digit; its k-th digit, the
opposite of row k's k-th digit. Now d can't be row 1, because they differ in the first digit. It can't be row
2, because they differ in the second. It can't be row k for any k: they differ in digit k. So d isn't on the
list, and that was supposed to be impossible. The list didn't have them all, whichever list it was.

The last part of the loop is the usual reply: "fine, add d to the list". The sketch does exactly that, putting
d at the top and moving everyone down a place (the way Hilbert's imaginary hotel with endless rooms always has
space for one more guest). Then it walks the new diagonal and finds a new missing string. Adding strings never
helps, because the argument works on any list.

**Where the data comes from:** no data. The rows below the found strings are 0s and 1s from a random number
generator with a fixed [seed](../glossary.md#seed), so the same row always shows the same digits.

**How it's built:**
- The list is not stored. It is a *function*: ask it for row i and it hands back another function, which, asked
  for digit j, returns 0 or 1. That is how it can go on for ever: only the digits on screen are ever worked out.
- The diagonal string d is also a function, built from the list.
- Each round: twelve diagonal digits (0.75 seconds each), the check, then the move down. After five rounds a
  fresh list is handed over.

## The equation

- **row k = 0.a_k1 a_k2 a_k3 …:** row k's digits. a_kk is the one on the diagonal.
- **d_k = 1 − a_kk:** d's k-th digit flips the diagonal digit (1 − 1 = 0, 1 − 0 = 1). The yellow numbers show
  the digit being worked on.
- **d ≠ row k for every k ⇒ |{0,1}^ℕ| > |ℕ|:** "d is on no row, so there are more endless 0-1 strings than
  counting numbers". ℕ is the counting numbers, {0,1}^ℕ is all the endless 0-1 strings, and the bars mean "how
  many".

## A tour of the file

The diagonal, in `diagonal()`:

```js
return (k) => 1 - row(k)(k);
```

- `row(k)` is the k-th string; `row(k)(k)` is its k-th digit, the diagonal one. `1 - …` flips it. That one line
  is the whole of Cantor's construction.

Adding d to the top, in `listFor()`:

```js
const prev = row, d = diagonal(prev);
row = (i) => (i === 0 ? d : prev(i - 1));
```

- The new list's row 0 is d; its row i is the old list's row i − 1. Everyone moves down one, and nobody is lost,
  because there is always a next row.

The checking circles, in `update()`:

```js
if (m.phase !== 'build' && m.tr / STEP - ROWS > i * (2.5 / ROWS)) {
```

- During the check, one more row gets its red circle every 2.5 ÷ 12 of a step. The circle sits on digit i of
  row i, exactly where that row and d differ.

## Numbers worth knowing

- **Every row, every round:** checked in Node: in five rounds of adding d to the top, d differed from rows 1 to
  17 at their diagonal digit every time, and each new top row was exactly the previous round's d.
- **Two infinities:** the counting numbers are called *countable*: you can list them. The endless 0-1 strings
  are *uncountable*. Each string is also a number between 0 and 1 written in binary, so there are uncountably
  many numbers between 0 and 1.
- **1891:** the year Cantor published the diagonal argument. The same idea later powered Gödel's
  incompleteness theorems and Turing's proof that some questions about programs can't be answered by any
  program.

**Try this:** change `const STEP = 0.75;` to `const STEP = 0.25;` and the diagonal is built three times as fast,
and so is the check (both are measured in steps). Or change `const ROWS = 12;` to `const ROWS = 6;`: a shorter
list on screen, but the argument is exactly as strong, because it never needed to see the whole list.

**Words on this page:** [Cantor's diagonal argument](../glossary.md#cantor-s-diagonal-argument),
[uncountable](../glossary.md#uncountable), [seed](../glossary.md#seed)
