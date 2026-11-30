---
summary: Two groups of households, each content as a third-minority, still sort themselves into single-colour districts (Schelling, 1971).
added: 2026-11-30
---

# Schelling's Neighbourhood: in plain English

File: `src/sketches/schellingSegregation.js` · Mode: 3d (drawn on the [2D stage](../stage-2d.md)) · Category:
Emergence

**What you see:** a square town of 50 × 50 homes. Teal and coral squares are households from two groups; dark
squares are empty homes. At the start the colours are sprinkled at random. Dim squares are households that
want to move. Three times a second, every unhappy household moves to a random empty home. Within a few seconds
the sprinkle clumps into large teal and coral districts, and then everything goes still: everyone is content.

**The idea behind it:** in 1969 and 1971 the economist Thomas Schelling asked what happens when people have only
a mild preference about their neighbours. Here each household's rule is: "I'm happy as long as at least a third
of my neighbours are like me." That is a tolerant rule. Nobody minds being outnumbered two to one, and nobody is
trying to live apart.

Yet the town segregates anyway. A household in a mostly-other patch moves out. That makes its old patch slightly
more one-sided, which pushes the next like-minded household over its threshold, and so on. Each move is
reasonable on its own; the pattern none of them wanted appears from all of them together. Schelling's point was
that a strongly divided map does not prove strongly divided wishes. This is an [agent-based
model](../agent-based-models.md): simple rules for each individual, and a crowd behaving in a way none of the
rules mentions.

He first did it by hand, with coins on a chessboard. (He shared the 2005 Nobel Prize in economics, for his work
on conflict and cooperation.)

**Where the data comes from:** no data. A made-up town, filled at random with a fixed [seed](../glossary.md#seed).

**How it's built:**
- The town wraps at the edges (leave the right side and you come in on the left), so every home has 8
  neighbours.
- Empty homes are not counted as neighbours: "a third of my neighbours" means a third of the households around
  me.
- Each round, the unhappy households are found first, put in a random order, and each moves to a random empty
  home. The home it leaves becomes empty.
- Every 40 seconds a new mixed town is drawn.

## The equation

- **happy ⟺ like neighbours ÷ neighbours ≥ τ:** the whole rule. τ (tau) is the threshold, a third to start.
- **round, unhappy:** how many rounds have run, and how many households want to move right now.
- **like neighbours, on average:** over every household, the share of its neighbours that are like it. In a
  random town that is about 50%.

## A tour of the file

The rule, in `happy()`:

```js
export const happy = (town, i, tau) => { const { like, all } = neighbours(town, i); return all === 0 || like / all >= tau; };
```

- `like` and `all` are how many neighbours are like this household and how many neighbours it has. A household
  with no neighbours at all is happy (nobody to mind).

Moving, in `round()`:

```js
const e = Math.floor(r() * empty.length), to = empty[e];
town[to] = town[i]; town[i] = 0; empty[e] = i;          // the home they left is now the empty one
```

- Pick a random empty home, move the household into it, and mark its old home empty (0). The list of empty
  homes is updated in place, so the next mover can pick the home this one left.

## Numbers worth knowing

Measured by running the sketch's own code in Node, 20 towns for each setting, starting from about 50% like
neighbours:

- **τ = 1/3 → 77%:** everyone ends up happy after about 12 rounds (4 seconds), with three quarters of their
  neighbours like them.
- **τ = 1/4 → 58%:** even a quarter is enough for some clumping.
- **τ = 1/2 → 87%:** wanting to be in a half-and-half neighbourhood or better gives a town of near-solid
  districts.
- **τ = 0.6 → 97%,** slowly: in 7 of 20 towns some households were still moving after 120 rounds.
- **τ = 0.8:** almost nobody can ever be satisfied. Everyone keeps moving, and the town stays about as mixed as
  it began (51%).

**Try this:** move the **tau** slider. Drop it to **0.25** and the districts are small and ragged. Raise it to
**0.5** and they become large and solid. Push it to **0.8** and the town never settles: almost every square stays
dim and the colours keep churning, because no arrangement can satisfy everyone.

**Words on this page:** [agent-based model](../glossary.md#agent-based-model), [emergence](../glossary.md#emergence),
[Schelling model](../glossary.md#schelling-model), [seed](../glossary.md#seed)
