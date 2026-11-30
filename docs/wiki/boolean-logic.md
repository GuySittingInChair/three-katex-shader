---
summary: True and false as 1 and 0, the gates that combine them, and how one gate, NAND, can build all the others.
added: 2026-11-30
tags: math
---

# Boolean logic: thinking in 1s and 0s

**In one sentence:** Boolean logic is arithmetic with only two values, true and false (written 1 and 0), and a
few ways of combining them (AND, OR, NOT), and it is the language every computer chip is built in.

**Picture it:** two light switches wired to one bulb. Wire them one after the other and the bulb lights only if
switch A *and* switch B are on. Wire them side by side and it lights if A *or* B is on. A switch that is on
until you press it is a NOT. Every calculation a computer does is a vast arrangement of switches like these,
called *logic gates*.

**Why sketches need it:** everything on this site, every colour, every number, every frame, is worked out by
billions of these switches. Seeing a handful of gates add two numbers shows there is no magic underneath: only
1s and 0s, and rules for combining them.

**Where you'll see it:** [Everything from NAND](sketches/nandAdder.md), a circuit that adds, built from nine
NAND gates. [Conway's Game of Life](sketches/gameOfLife.md) is a rule of the same kind (alive or dead, by
counting neighbours), and can itself be used to build logic gates.

## The gates

Each gate is described completely by a **truth table**, listing the output for every possible input:

| A | B | A AND B | A OR B | A XOR B | A NAND B |
|---|---|---|---|---|---|
| 0 | 0 | 0 | 0 | 0 | 1 |
| 0 | 1 | 0 | 1 | 1 | 1 |
| 1 | 0 | 0 | 1 | 1 | 1 |
| 1 | 1 | 1 | 1 | 0 | 0 |

- **AND:** 1 only if both are 1. **OR:** 1 if either is. **NOT** (one input): flips it.
- **XOR**, *exclusive or*: 1 if exactly one is 1. It is addition without the carry: 1 + 1 = 0, carry 1.
- **NAND**, *not and*: AND, then flipped.

NAND is **universal**: every other gate can be built from NANDs alone. NOT A is A NAND A; A AND B is NOT (A
NAND B); A OR B is (NOT A) NAND (NOT B). Charles Sanders Peirce noticed this around 1880 and Henry Sheffer
published it in 1913. A NAND is also one of the cheapest gates to make from transistors, so real chips use it
heavily.

The algebra is named after George Boole, whose *Laws of Thought* (1854) treated logic as arithmetic. Claude
Shannon showed in 1937 that switching circuits follow Boole's algebra, which made digital computers possible.

## What it looks like in the code

From `src/sketches/nandAdder.js`, the gate:

```js
export const nand = (a, b) => (a && b ? 0 : 1);
```

- If a and b are both 1, the answer is 0; in every other case, 1.

And the whole adder, worked out to the final answer in `settle()`:

```js
for (const [name, x, y] of GATES) v[name] = nand(v[x], v[y]);
```

- The gates are listed in order, so each one's inputs are already known when it is reached; one pass through
  the list computes the circuit.

## Try this

- Check NOT for yourself in the truth table above: A NAND A means both inputs equal. Row 0, 0 gives 1; row 1, 1
  gives 0. That is NOT A.

**Related:** [Everything from NAND](sketches/nandAdder.md) · [Reading JavaScript 3: decisions and
loops](js-decisions-and-loops.md) · [Infinity: why some are bigger than others](infinity.md)
