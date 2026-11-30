---
summary: Why a market settles on a price where supply meets demand, and what "the most possible gain" means.
added: 2026-11-30
tags: society
---

# Supply and demand: where the price comes from

**In one sentence:** in a market, the price tends towards the level where the number of things people want to
buy at that price equals the number people want to sell, and trading at that price makes the largest total gain
for everyone together.

**Picture it:** a market stall selling the last twelve loaves of bread at closing time, to a queue of people who
each have a different idea of what a loaf is worth to them. Price them at £5 and only two people buy; at 20p,
everyone wants one but there aren't enough. Somewhere in between, the number who'll pay roughly matches the
loaves left. Line up the buyers from keenest to least keen and you have the **demand curve**, stepping down;
line up the sellers from cheapest to dearest and you have the **supply curve**, stepping up. Where they cross is
the **equilibrium**: price P*, quantity Q*.

**Why sketches need it:** prices organise a huge amount of the world, and the idea behind them is a surprisingly
simple piece of mathematics: two sorted lists and the point where they cross.

**Where you'll see it:** [Zero-Intelligence Traders](sketches/zeroIntelligenceMarket.md), where random traders
find their way close to that crossing. [Schelling's Neighbourhood](sketches/schellingSegregation.md) is another
model where many individual choices add up to one pattern.

## The gain from trade

If a buyer values something at £8 and a seller paid £3 for it, a trade between them creates £5 of gain, however
it is split: at a price of £4 the buyer gains £4 and the seller £1; at £7, the other way round. The price only
divides the gain; the *trade* creates it. Economists call the total the **surplus**.

The most total surplus a market can make comes from exactly the Q* trades left of the crossing: the keenest
buyers with the cheapest sellers. Any extra trade would pair a buyer who values the thing less than it cost the
seller, and destroy gain. A market's **efficiency** is the share of that maximum it actually achieves.

## Why markets get close

Adam Smith (1776) called it an "invisible hand". Experiments since Vernon Smith's in the 1960s (Nobel Prize,
2002) found human traders in a double auction reach the equilibrium quickly. Gode and Sunder (1993) showed even
random traders get close, provided nobody may trade at a loss. The market's rules, keeping the best bid and the
best ask and trading when they meet, carry much of the load.

## What it looks like in the code

From `src/sketches/zeroIntelligenceMarket.js`, in `makeMarket()`, finding the crossing:

```js
while (q < N && values[q] >= costs[q]) q++;
```

- `values` is sorted from highest to lowest and `costs` from lowest to highest. Walk along both while the next
  buyer still values a unit at least as much as the next seller paid for it: each such pair is a trade worth
  making. Where that stops is Q*.

## Try this

- In Zero-Intelligence Traders, compare the "gain made" figure at the end of a period with the rule ("never trade
  at a loss") and without it. With the rule it is above 90% in about five markets out of six; without it, it falls below zero in about half
  (measured over 500 markets with the sketch's own code).

**Related:** [Zero-Intelligence Traders](sketches/zeroIntelligenceMarket.md) · [Agent-based
models](agent-based-models.md) · [Voting systems](voting-systems.md)
