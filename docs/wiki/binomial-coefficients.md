---
summary: "n choose k": how many ways there are to pick k things from n, why Pascal's adding rule gives the same numbers, and the patterns hiding in them.
added: 2026-12-01
tags: math
---

# Binomial coefficients and Pascal's triangle

**In one sentence:** a binomial coefficient, "n choose k", is the number of ways to choose k things from n,
and Pascal's triangle is all of them laid out in rows, each one the sum of the two above it.

**Picture it:** an ice-cream shop with 5 flavours, and you may have 2 scoops of different flavours. How many
different cones can you order? Chocolate–vanilla, chocolate–mint, … if you list them all you find 10. That
10 is "5 choose 2". Now picture a sixth flavour arriving. Every cone you can order now either has the new
flavour or it doesn't. Without it, you are choosing 2 of the old 5: 10 ways. With it, you choose 1 more from
the old 5: 5 ways. So 6 choose 2 = 10 + 5 = 15. That is Pascal's adding rule, and it is the whole reason the
triangle works.

**Why sketches need it:** counting choices is everywhere: coin flips and the [Galton
board](sketches/galtonBoard.md)'s bell curve, card hands and [shuffles](sketches/sevenShuffles.md), routes on a
grid, and the coefficients you get when you multiply out (a + b)ⁿ, which is where the name "binomial" (two
terms) comes from: (a + b)³ = a³ + 3a²b + 3ab² + b³, and 1 3 3 1 is row 3.

**Where you'll see it:** [Pascal's Triangle](sketches/pascalTriangle.md), and in disguise in the [Galton
board](sketches/galtonBoard.md), whose ball counts follow one row of the triangle.

## Two ways to work it out

**1. By formula.** First, a **factorial**: n! ("n factorial") means 1 × 2 × 3 × … × n, the number of ways to put
n things in order. 4! = 24. Then n choose k is n! divided by k! and by (n − k)!. In words: put all n things in
order, call the first k "chosen", then stop caring about the order inside the chosen group (divide by k!) and
inside the rest (divide by (n − k)!). For 5 choose 2: 120 ÷ (2 × 6) = 10.

In code the sketch does this one step at a time, so the numbers never get bigger than they need to. From
`src/sketches/pascalTriangle.js`:

```js
for (let i = 1; i <= k; i++) c = (c * (n - k + i)) / i;
```

- Each pass multiplies by one more number from the top of the fraction and divides by one more from the
  bottom. For 5 choose 2: 1 × 4 ÷ 1 = 4, then 4 × 5 ÷ 2 = 10.

**2. By adding.** Start with a 1. Every row starts and ends with 1, and every other number is the sum of the
two above it. From the same file:

```js
for (let k = 1; k < n; k++) row.push(mod ? (up[k - 1] + up[k]) % mod : up[k - 1] + up[k]);
```

- `up` is the row above; `up[k - 1] + up[k]` is the pair above place k. (The `mod` part keeps only the
  remainder; see below.) The tests check that both methods agree for every number in the first 21 rows.

## Patterns hiding in it

- **Each row adds up to a power of 2**: 1, 2, 4, 8, 16. Choosing any number of things from n means saying yes
  or no to each one: 2 × 2 × … × 2 = 2ⁿ ways.
- **Each row reads the same forwards and backwards**: choosing 2 to take is the same as choosing 3 to leave.
- **Shallow diagonals add up to the Fibonacci numbers**, 1, 1, 2, 3, 5, 8, 13, …, where each is the sum of the
  two before.
- **Prime rows**: in row 5 (1 5 10 10 5 1) and every other prime row, every number except the end 1s divides
  exactly by the row number. The p on top of p! has nothing underneath to cancel it.

## Remainders and Sierpiński's triangle

The **remainder** is what is left over after dividing: 17 ÷ 5 is 3, remainder 2. Remainders obey the adding
rule too (odd + odd = even, odd + even = odd), so you can build the triangle using remainders alone, and it
never needs big numbers. Colour each number by whether it is odd, and the odd ones draw **Sierpiński's
triangle** (Wacław Sierpiński, 1915): a triangle with a triangular hole in the middle, the same three smaller
triangles around it, and so on at every size, a [fractal](glossary.md#fractal). Use remainders after dividing by
3, 5 or 7 and you get other triangle-of-triangles patterns that repeat every time the rows triple, or grow
five or seven times.

## Try this

- In [Pascal's Triangle](sketches/pascalTriangle.md), set **show** to **remainders** and **modulus** to **5**.
  The pattern now repeats every time the rows grow five times, at 5 and 25 and 125 rows, and the dark holes
  (numbers that divide by 5) are triangles again.

**Related:** [Permutations: every way to put things in order](permutations.md) · [Random numbers](randomness.md)
· [Pascal's Triangle](sketches/pascalTriangle.md) · [Galton Board](sketches/galtonBoard.md)
