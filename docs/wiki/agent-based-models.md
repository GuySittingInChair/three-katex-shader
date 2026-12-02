---
summary: Simulating a crowd by giving each individual a few simple rules, then watching what the crowd does that no rule mentions; worked through Schelling's segregation model, with why a fifth of a random town starts unhappy, how moving cascades, and measurements at five tolerance levels.
added: 2026-11-30
tags: science
---

# Agent-based models: simple rules, surprising crowds

**In one sentence:** an agent-based model simulates a crowd of individuals (the *agents*), each following a few
simple rules about what it sees around it, to find out what the crowd as a whole does, which is often something
none of the rules says.

**Picture it:** a busy pavement. Nobody plans the lanes, yet people walking the same way end up in streams, each
person only stepping to avoid whoever is in front. No one wanted lanes; the lanes come out of everyone's small
decisions. An agent-based model is a way of running that pavement on a computer, with rules you choose, and
watching the lanes (or the flock, the traffic jam, the city map) appear.

**Why sketches need it:** some of the most interesting patterns in nature and society are *emergent*: they
belong to the crowd, not to anyone in it. Equations about averages often miss them; simulating individuals
shows them directly, and lets you test what happens if one rule changes.

**Where you'll see it:**
- [Schelling's Neighbourhood](sketches/schellingSegregation.md): households who only mind being a small
  minority still sort a town into districts.
- [Boids Flock](sketches/boidsFlock.md) and [Hawks and Boids](sketches/hawksAndBoids.md): birds following three
  rules about their neighbours make a flock.
- [Slime Mould Rail Planner](sketches/physarumRail.md): thousands of tiny followers of scent trails build a
  transport network.
- [Prisoner's Dilemma Turf War](sketches/prisonersTurfWar.md): players copying their most successful
  neighbour.

**How this page is laid out:** in levels, each one deeper; stop wherever you like. Level 1 is what makes a model
agent-based, and Schelling's rule for one household, worked. Level 2 is the maths: why a random town starts half
mixed with a fifth of it unhappy, and why moving spreads. Level 3 is measurements over 20 of the sketch's towns at
five tolerance levels. Level 4 is every constant in `schellingSegregation.js`. Every number was worked out by
running the sketch's own functions, and `tests/agentBasedModels.test.mjs` checks them again on every change.

## Level 1: the idea, and one household

### What makes a model agent-based

1. **Many individuals,** each with its own state (where it is, which group, how it feels).
2. **Local rules:** each looks only at its surroundings, never at the whole picture.
3. **Repetition:** everyone applies the rules, again and again.
4. **Watching the whole:** a measurement of the crowd (how segregated the town is, how tightly the birds flock)
   that no individual knows or cares about.

The lesson people most often take from these models, starting with Thomas Schelling's in 1971, is that you
can't read the individuals' wishes off the crowd's pattern. A strongly segregated map came from households who
were happy in a mixed street.

### Schelling's rule, for one household

Thomas Schelling's town is a 50 × 50 grid of homes: 45% belong to one group (shown red), 45% to the other (blue),
and 10% are empty. Each home has 8 neighbouring homes (the grid wraps round at the edges, so even corner homes have
8). A household is **happy** if, among its neighbours that are occupied, the share like itself is at least τ ("tau",
the tolerance setting, 0.34 to start). An unhappy household moves to a random empty home.

Worked: a red household whose 8 neighbouring homes hold 3 reds, 4 blues and 1 empty home. It has 7 neighbours, 3 of
them like it: 3 ÷ 7 = 0.43, at least 0.34, so it is **happy**, even though it is outnumbered 4 to 3. Swap one red
neighbour for a blue: 2 ÷ 7 = 0.29, below 0.34: **unhappy**, and it moves.

How many like neighbours a household needs, by how many neighbours it has, at τ = 0.34:

| Neighbours | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|
| Like neighbours needed | 1 | 1 | 2 | 2 | 2 | 3 | 3 | 3 |

At exactly one third it would be 1 of 3 and 2 of 6; 0.34 is a hair above a third, so with 3 or 6 neighbours a
household needs 2 of 3 or 3 of 6. Everywhere else, being outnumbered nearly two to one is fine.

## Level 2: why it works (the maths)

### A random town: half alike, and a fifth unhappy

In a freshly shuffled town each occupied neighbouring home is red or blue with equal chance (45% each, out of the
90% occupied), so on average half a household's neighbours are like it: the starting share of 50% measured in level
3. But averages hide the unlucky. The number of a household's 8 neighbouring homes that are occupied, and how many of
those are like it, are matters of chance (each home occupied with chance 0.9; each occupant alike with chance 0.5).
Adding up the chances of every combination that falls below the table above gives **20.8%**: about a fifth of the
town starts unhappy at τ = 0.34. Measured on the sketch's 20 towns: on average 467 of their 2,248 households are unhappy at the start,
20.8%.

### Why moving spreads

When an unhappy red household leaves a mostly blue patch, that patch becomes bluer, and any remaining red neighbour
there loses a like neighbour: some of them tip from happy to unhappy and leave too. Where it arrives, it adds a red,
which can tip a blue neighbour. Each move nudges the neighbours of both homes, and the nudges push the same way:
red patches get redder, blue patches bluer. That feedback is why the town ends far more sorted than anyone asked for:
every household would accept being outnumbered two to one, yet the average household ends up with three quarters of
its neighbours like it.

### When nobody can be satisfied

At τ = 0.8, a household needs at least 80% of its neighbours like it, which means 7 of 8, or all of fewer. Even in a
fully sorted town, every household along the border between two districts fails that. And since movers go to *random*
empty homes, not to good ones, they mostly land somewhere equally bad. The town churns forever and never sorts: in
level 3 its average stays at about 51%, the same as a random town.

## Level 3: measured

20 of the sketch's towns (seeds 21 to 40, the towns of its first 20 episodes), run for 120 rounds each (the length of
one 40-second episode at 3 rounds a second), at five tolerance levels:

| τ | Like neighbours at the start | at the end | Unhappy in round 1 | Everyone happy (runs out of 20) | ... after (median rounds) |
|---|---|---|---|---|---|
| 0.25 | 50% | 58% | 138 | 20 | 8 |
| 0.34 | 50% | 77% | 467 | 20 | 14 |
| 0.5 | 50% | 87% | 933 | 20 | 19 |
| 0.6 | 50% | 97% | 1,549 | 13 | 89 |
| 0.8 | 50% | 51% | 2,106 | 0 | (never) |

What to read from it:

- **A small tolerance makes a large pattern.** At τ = 0.34, each household asks only not to be outnumbered more than
  two to one; the town ends at 77% alike, in big single-colour districts, within 11 to 16 rounds.
- **More demand, more division, then collapse.** Up to 0.6 the end gets more divided; past some point the demands
  can't be met by anyone near a border, and the sorting stops working altogether (0.8).
- **Slow, but it gets there.** At 0.6, 1,549 households (more than two thirds) are unhappy at the start, and still
  13 of the 20 towns reach a state where everyone is content, after a median of 89 rounds.

## Level 4: the code, every constant

From `src/sketches/schellingSegregation.js`.

```js
const N = 50;                 // homes per side
const RATE = 3;               // rounds a second
const EPISODE = 40;           // seconds before a new, mixed town
```

- 50 × 50 = 2,500 homes. 3 rounds a second for 40 seconds: 120 rounds per town, enough for τ = 0.34 to settle (11 to
  16 rounds) with time left to look at the result.

```js
  for (let i = 0; i < N * N; i++) { const u = r(); town[i] = u < 0.45 ? 1 : u < 0.9 ? 2 : 0; }
```

- Each home: group 1 with chance 45%, group 2 with chance 45%, empty with chance 10%. The empty homes are what lets
  anyone move; with fewer, movers would have fewer places to go.

```js
    const j = ((y + dy + N) % N) * N + ((x + dx + N) % N);
```

- The wrap-around: a neighbour off the right edge is taken from the left edge, so every home has 8 neighbouring
  homes and no edge is special.

An agent's whole rule:

```js
export const happy = (town, i, tau) => { const { like, all } = neighbours(town, i); return all === 0 || like / all >= tau; };
```

- An agent counts its neighbours (`all`) and how many are like it (`like`); it is happy if the share is at least
  `tau`. It knows nothing about the rest of the town.

And the crowd-level measurement, which no agent uses:

```js
for (let i = 0; i < N * N; i++) if (town[i]) { const { like, all } = neighbours(town, i); if (all) { s += like / all; n++; } }
```

- The average share of like neighbours, over everyone. It starts at about 50% and, with tau at a third, climbs
  to about 77%.

## Try this

- In Schelling's Neighbourhood, set **tau** to 0.5 and watch the districts grow larger and solid (about 87% like
  neighbours, measured over 20 towns). Each household only asks not to be outnumbered; the town ends up
  almost entirely divided.

**Related:** [Schelling's Neighbourhood](sketches/schellingSegregation.md) · [Boids
Flock](sketches/boidsFlock.md) · [Adaptive landscapes](adaptive-landscape.md)
