---
summary: Different ways of counting the same ballots, why they can elect different winners, and Arrow's theorem.
added: 2026-11-30
tags: society
---

# Voting systems: same ballots, different counts

**In one sentence:** a voting system is a rule for turning everyone's preferences into one winner, and
different reasonable rules, applied to exactly the same ballots, can pick different winners.

**Picture it:** five friends choosing a film. Two love the horror film and would hate anything else. Three
rank the comedy first or second and the horror film last. "Most first choices" picks the horror film; "least
hated" picks the comedy. Nobody counted wrong. They asked different questions.

**Why sketches need it:** it shows mathematics deciding real things. Countries argue about voting rules exactly
because the rule can change the result, and the reasons are mathematical, not political.

**Where you'll see it:** [Same Votes, Different Winner](sketches/votingRules.md), which counts 1,001 ballots
five ways at once. [Schelling's Neighbourhood](sketches/schellingSegregation.md) and [Prisoner's Dilemma Turf
War](sketches/prisonersTurfWar.md) are other models of people deciding together.

## The common rules

- **Plurality** ("first past the post"): most first choices wins. Simple, but a candidate most voters rank last
  can win if the others split the vote.
- **Two-round** and **instant runoff**: eliminate the weakest and look again. Less vote-splitting, but a
  broadly liked candidate who is few people's first choice can be knocked out early.
- **Borda count:** points for every position on every ballot. Rewards broad acceptability; open to tactical
  voting (ranking a rival last on purpose).
- **Condorcet methods:** elect whoever beats every other candidate head to head. Appealing, but sometimes
  nobody does: preferences can go round in a circle (A beats B, B beats C, C beats A), a *Condorcet cycle*,
  even when every single voter's own ranking is perfectly sensible.

## Arrow's theorem

In 1951 the economist Kenneth Arrow proved that when there are three or more candidates, no rule based only on
voters' rankings can satisfy all of these at once: if everyone prefers A to B, the result puts A above B; the
result between A and B depends only on how voters rank A against B (not on some third candidate); and no single
voter's ranking always decides the outcome (no dictator). Every real rule gives up one of these somewhere. He
won the Nobel Prize in economics in 1972.

## What it looks like in the code

From `src/sketches/votingRules.js`, the Condorcet check in `count()`:

```js
for (let y = 0; y < NC; y++) if (y !== x && headToHead(B, x, y) * 2 < B.length) { wins = false; break; }
```

- For candidate x, check every other candidate y: if fewer than half of the voters prefer x to y, x is not the
  Condorcet winner.

## Try this

- In Same Votes, Different Winner, watch for the caption "Every rule agrees". It shows about a third of the time.
  Note where the candidates stand when it does, and compare with a moment when the rules split three ways.

**Related:** [Same Votes, Different Winner](sketches/votingRules.md) · [Agent-based
models](agent-based-models.md) · [Permutations](permutations.md) (a ballot is a permutation of the candidates)
