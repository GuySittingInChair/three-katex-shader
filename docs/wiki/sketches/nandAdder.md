---
summary: Nine copies of one tiny logic gate, NAND, wired into a circuit that adds; signals ripple through it gate by gate.
added: 2026-11-30
---

# Everything from NAND: in plain English

File: `src/sketches/nandAdder.js` · Mode: 3d (drawn on the [2D stage](../stage-2d.md)) · Category: Logic

**What you see:** a circuit diagram of nine D-shaped gates joined by wires. Three inputs on the left, A, B and
Cin, are each 0 or 1; wires carrying a 1 glow green. Every couple of seconds the inputs change, and the change
travels through the circuit from left to right, one gate at a time, until the two outputs on the right, S and
Cout, settle. The equation box shows the whole *truth table*, with the current row in yellow. Below the circuit,
four boxes stand for four copies of the circuit chained together, adding two numbers between 0 and 15.

**The idea behind it:** computers work with *bits*, values that are 0 or 1, and *logic gates*, tiny circuits
that combine bits (see [Boolean logic](../boolean-logic.md)). The NAND gate ("not and") outputs 0 only when both
its inputs are 1; otherwise 1. Remarkably, every other gate can be built out of NANDs alone. A NAND with both
inputs joined is a NOT; a NAND followed by a NOT is an AND; and so on. So in principle a whole computer could be
made from this one gate, many millions of times over.

This circuit is a **full adder**: it adds three bits, A + B + a carry from the column to its right (Cin), the way
you add one column of a sum by hand. The answer is two bits: S, the digit that stays in this column, and Cout,
the carry into the next. 1 + 1 + 0 is "0, carry 1", written 10 in binary, which is 2. Four full adders in a row,
each passing its carry left, add two 4-bit numbers: that's the chain at the bottom.

Real gates take a moment to respond. Here each gate answers what its inputs were one *tick* earlier, so a change
ripples through. On two of the eight changes, the output S flips the wrong way for a tick before settling: a
*hazard*. Chip designers deal with these by waiting until every signal has had time to settle, which is one of
the things that limits how fast a processor's clock can tick.

**Where the data comes from:** no data: the eight possible inputs, in order, and two counters for the 4-bit sum.

**How it's built:**
- `GATES` lists the nine gates and which two wires feed each one.
- `ripple` steps the circuit tick by tick: every gate takes the NAND of its inputs as they were one tick before.
- `settle` works out the final answer directly, for the truth table and the 4-bit chain.
- The picture is drawn on the [2D stage](../stage-2d.md); a wire glows green while it carries a 1.

## The equation

- **A·B with a bar over it = 0 only if A = B = 1:** NAND. The dot means AND; the bar means NOT.
- **S = A ⊕ B ⊕ Cin:** S is the *exclusive or* (⊕) of the three: 1 when an odd number of them are 1.
- **Cout = AB + Cin(A ⊕ B):** carry when A and B are both 1, or when exactly one of them is and the carry in is
  1. Here + means OR.
- **The table:** every input and its answer; the yellow row is the one the circuit is working on.

## A tour of the file

The gate itself:

```js
export const nand = (a, b) => (a && b ? 0 : 1);
```

- "If a and b are both 1, answer 0; otherwise 1." That is the whole of NAND.

One of the nine wirings, from `GATES`:

```js
['n4', 'n2', 'n3'],           // n4 = A XOR B
```

- Gate n4 takes its inputs from gates n2 and n3. Gates n1 to n4 together make an XOR of A and B, a standard
  four-NAND recipe.

The ripple, in `ripple()`:

```js
for (const [name, x, y] of GATES) v[name] = nand(prev[x], prev[y]);
```

- Each gate's new value is the NAND of its two inputs' values one tick ago (`prev`). Because every gate looks
  one tick into the past, a change can only travel one gate per tick, which is what makes the ripple visible,
  and what lets a hazard happen.

## Numbers worth knowing

Checked with the sketch's own code in Node:

- **8 of 8:** rows of the truth table the circuit gets right.
- **256 of 256:** pairs of 4-bit numbers (0 to 15 each) the four-adder chain adds correctly.
- **6 gates:** the longest path from an input to S. In the eight changes shown, S settles within 5 ticks and
  Cout within 2.
- **2 hazards:** on the changes 001 → 010 and 101 → 110, S flips twice before settling.
- **36:** NAND gates in the 4-bit adder. A modern processor has tens of billions of transistors.

**Try this:** in `GATES`, change `['Cout', 'n5', 'n1'],` to `['Cout', 'n5', 'n4'],`, a plausible-looking
mistake. The carry is now wrong on two rows of the truth table: 000 and 001 both give Cout = 1, so 0 + 0 + 0
comes out as 2. One wire in the wrong place, and the adder can't add. Put it back afterwards.

**Words on this page:** [logic gate](../glossary.md#logic-gate), [NAND gate](../glossary.md#nand-gate),
[truth table](../glossary.md#truth-table), [full adder](../glossary.md#full-adder), [bit](../glossary.md#bit),
[hazard (logic)](../glossary.md#hazard)
