---
summary: Simulating a crowd by giving each individual a few simple rules, then watching what the crowd does that no rule mentions.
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

## What makes a model agent-based

1. **Many individuals,** each with its own state (where it is, which group, how it feels).
2. **Local rules:** each looks only at its surroundings, never at the whole picture.
3. **Repetition:** everyone applies the rules, again and again.
4. **Watching the whole:** a measurement of the crowd (how segregated the town is, how tightly the birds flock)
   that no individual knows or cares about.

The lesson people most often take from these models, starting with Thomas Schelling's in 1971, is that you
can't read the individuals' wishes off the crowd's pattern. A strongly segregated map came from households who
were happy in a mixed street.

## What it looks like in the code

From `src/sketches/schellingSegregation.js`, an agent's whole rule:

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
