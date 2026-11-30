---
summary: Traders shouting random prices still find the market price and make nearly all the possible gains, as long as nobody trades at a loss.
added: 2026-11-30
---

# Zero-Intelligence Traders: in plain English

File: `src/sketches/zeroIntelligenceMarket.js` · Mode: 3d (drawn on the [2D stage](../stage-2d.md)) · Category:
Society

**What you see:** on the left, two staircases: a blue one stepping down (what each of twelve buyers would pay at
most) and a red one stepping up (what each of twelve sellers paid for the thing they're selling). They cross in
a yellow band, the market price. On the right, a dot appears for every trade, at the price it happened at; a
yellow line marks the market price. As buyers and sellers trade, their steps fade. Three trading periods run with
one set of rules, then the same traders run three periods without the most basic rule, and some dots turn red.

**The idea behind it:** a market where anyone can shout a price to buy (a *bid*) or to sell (an *ask*), and a
trade happens the moment a bid meets an ask, is a *double auction*: the way stock exchanges work. Economics
predicts such a market ends up trading at the price where the two staircases cross, P* (see [Supply and
demand](../supply-and-demand.md)), with exactly the trades that make the most total gain.

In 1993 Dhananjay Gode and Shyam Sunder asked how much of that comes from clever traders. They replaced the
traders with computer programs that shout *random* prices: no memory, no strategy, no learning. "Zero
intelligence". Their only rule: a buyer never bids more than the thing is worth to them, and a seller never asks
less than it cost. Those random traders made nearly all the gain the market could make, about as much as the
human traders in their experiments. Remove the rule, letting traders shout any price, and the same random
traders did far worse.

The lesson: a lot of what makes markets work is in the *rules of the market*, not in the brains of the people
in it. And a single guard (never trade at a loss) does a surprising amount of the work.

**Where the data comes from:** made up. Each market draws twelve values and twelve costs at random between 20
and 190. Every trader buys or sells one unit (in Gode and Sunder's experiments, traders had several).

**How it's built:**
- The *competitive* answer is worked out first: line up the values from highest to lowest and the costs from
  lowest to highest; the market should trade every unit where the value is at least the cost (Q* of them), at a
  price in the band where the staircases cross.
- Then 600 random shouts: each one picks a random trader and a random price. The best bid and best ask are kept;
  a shout that crosses the other side trades at the standing price, then the slate is wiped.
- The share of the possible gain actually made: the total of (value − cost) over the trades that happened,
  divided by the most possible. It can go below zero when people trade at a loss.

## The equation

- **D(P*) = S(P*):** at the competitive price, the number of buyers willing to pay it matches the number of
  sellers willing to take it. Q* is that number of trades; P* the middle of the crossing band.
- **bid ~ U(1, vᵢ), ask ~ U(cⱼ, 200):** a buyer's bid is a random whole number from 1 up to their value; a
  seller's ask, from their cost up to 200. ("U" means *uniformly random*: every number equally likely.) Without
  the rule, both run from 1 to 200.
- **trades, average price, gain made:** live, for the current period.

## A tour of the file

A buyer's shout, in `tradePeriod()`:

```js
const p = 1 + Math.floor(r() * (constrained ? mk.values[who] : TOP));   // never above your value, if constrained
```

- A random whole number from 1 up to the buyer's value, or up to 200 when there is no rule.

```js
if (ask && p >= ask.price) { trades.push({ b: who, s: ask.who, price: ask.price, at: d }); buyerLeft[who] = false; sellerLeft[ask.who] = false; bid = ask = null; }
```

- If there's a standing ask and this bid is at least as high, they trade at the ask's price. Both traders are
  done (one unit each), and the standing bid and ask are cleared.

The score:

```js
export const efficiency = (mk, trades) => trades.reduce((s, t) => s + mk.values[t.b] - mk.costs[t.s], 0) / mk.maxGain;
```

- Each trade creates (buyer's value − seller's cost) of gain, whatever the price: the price only decides who
  gets it. Add them up and divide by the most possible.

## Numbers worth knowing

Measured with the sketch's own code in Node, 500 markets, one period each:

- **95%:** the average share of the possible gain made by the random traders with the rule. In one market in ten
  it was 88% or less.
- **0:** trades at a loss with the rule (it makes them impossible).
- **About 25:** how far trade prices land from P*, on average, on the 1 to 200 scale. Without the rule, about 59.
- **−16%:** the average gain without the rule. About 10 of the 12 trades in a period lose someone money, and
  the losses outweigh the gains: the market destroys value.

**Try this:** change `const DRAWS = 600;` to `const DRAWS = 100;`. With fewer shouts per period, fewer
profitable trades get found: measured the same way, the random traders with the rule make 48% of the possible
gain after 50 shouts, 74% after 100, 89% after 200 and 95% after 600.

**Words on this page:** [supply and demand](../glossary.md#supply-and-demand), [equilibrium
price](../glossary.md#equilibrium-price), [double auction](../glossary.md#double-auction), [economic
surplus](../glossary.md#economic-surplus)
