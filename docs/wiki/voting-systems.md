---
summary: Different ways of counting the same ballots, why they can elect different winners, and Arrow's theorem; with a nine-voter election counted five ways by hand, voting cycles, the median voter theorem, spoilers, and measurements of how often the sketch's five rules agree.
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

**Where you'll see it:** [Same Votes, Different Winner](sketches/votingRules.md) (`votingRules.js`, the example on
this page), which counts 1,001 ballots five ways at once. [Schelling's Neighbourhood](sketches/schellingSegregation.md)
and [Prisoner's Dilemma Turf War](sketches/prisonersTurfWar.md) are other models of people deciding together.

**How this page is laid out:** in levels, each one deeper; stop wherever you like. Level 1 is the rules, and a
nine-voter election counted five ways by hand. Level 2 is the maths: voting cycles, when they can't happen (the
median voter theorem), spoilers, and Arrow's theorem. Level 3 is measurements of the sketch's 1,001-voter
elections. Level 4 is every constant in `votingRules.js`. Every number was worked out by running the sketch's own
counting code, and `tests/votingSystems.test.mjs` checks them again on every change.

## Level 1: the rules, and one election counted five ways

### The common rules

- **Plurality** ("first past the post"): most first choices wins. Simple, but a candidate most voters rank last
  can win if the others split the vote.
- **Two-round** and **instant runoff**: eliminate the weakest and look again. Less vote-splitting, but a
  broadly liked candidate who is few people's first choice can be knocked out early.
- **Borda count:** points for every position on every ballot. Rewards broad acceptability; open to tactical
  voting (ranking a rival last on purpose).
- **Condorcet methods:** elect whoever beats every other candidate head to head. Appealing, but sometimes
  nobody does: preferences can go round in a circle (A beats B, B beats C, C beats A), a *Condorcet cycle*,
  even when every single voter's own ranking is perfectly sensible.

### Nine voters, three candidates, three winners

| Voters | First | Second | Third |
|---|---|---|---|
| 4 | A | B | C |
| 3 | C | B | A |
| 2 | B | C | A |

- **Plurality.** First choices: A 4, C 3, B 2. **A wins.**
- **Two rounds.** The top two by first choices, A and C, go head to head. A is above C on the 4 ballots of the first
  group; C is above A on the other 3 + 2 = 5. **C wins**, 5 to 4.
- **Instant runoff.** Nobody has more than half (5) of the first choices. Drop the fewest, B (2); those two ballots
  move to their next choice, C. Now C has 3 + 2 = 5, A has 4. **C wins.**
- **Borda.** 2 points for a first choice, 1 for second, 0 for third. A: 4 × 2 = 8. B: 4 × 1 + 3 × 1 + 2 × 2 = 11.
  C: 3 × 2 + 2 × 1 = 8. **B wins.**
- **Condorcet.** B against A: B is above A for 3 + 2 = 5 voters, A above B for 4. B against C: B above C for 4 + 2 = 6,
  C above B for 3. B beats both. **B wins.**

Three different winners from the same nine ballots, with every count done correctly. B is nobody's hated choice and
beats everyone one to one, but is the first choice of only two voters, so the rules that start from first choices
never see B's strength.

## Level 2: why it works (the maths)

### Cycles: when "the majority prefers" goes round in a circle

Three voters: one ranks A > B > C, one B > C > A, one C > A > B. Head to head, A beats B (voters 1 and 3), B beats C
(voters 1 and 2), and C beats A (voters 2 and 3), each 2 to 1. Every voter is perfectly consistent, but the majority
is not: it prefers A to B to C to A. There is no Condorcet winner. The Marquis de Condorcet described this in 1785.

### When cycles can't happen: the median voter

Suppose opinions lie along a single line (left to right) and everyone ranks candidates by closeness. Then line the
voters up and find the middle one, the *median voter*. The candidate closest to the median voter beats every other
candidate head to head: whoever the rival is, the median voter and everyone on the far side of the median from the
rival prefer the closer candidate, and that is at least half. So with one-dimensional opinions there is always a
Condorcet winner, and it is the candidate nearest the middle (Duncan Black, 1948). Measured on the sketch's voters,
keeping only their left–right positions: 60 moments out of 60, the Condorcet winner was the candidate nearest the
median voter.

With two issues (the sketch's map has two), there is no "middle" that works in every direction, and cycles become
possible, though rare (level 3).

### Spoilers

In the nine-voter election, suppose C withdraws. The 3 C-first voters now have B first, so first choices are A 4,
B 5: **plurality now elects B**. C, who doesn't win under plurality either way, changes who does: a *spoiler*.
A fair-sounding principle says that shouldn't happen: whether A or B wins should depend only on how voters rank A
against B, not on whether some third candidate runs. This is called *independence of irrelevant alternatives*, and
plurality breaks it.

### Arrow's theorem

In 1951 the economist Kenneth Arrow proved that when there are three or more candidates, no rule based only on
voters' rankings can satisfy all of these at once:

1. **Unanimity:** if everyone prefers A to B, the result puts A above B.
2. **Independence of irrelevant alternatives:** the result between A and B depends only on how voters rank A against
   B (the spoiler principle above).
3. **No dictator:** no single voter's ranking always decides the outcome.

(together with two background conditions: voters may hold any ranking, and the result is itself a consistent
ranking). Every real rule gives up one of these somewhere: plurality and instant runoff give up the second, as the
spoiler shows; Borda gives it up too; Condorcet methods give up producing a consistent ranking, because of cycles.
Arrow won the Nobel Prize in economics in 1972. A later theorem (Allan Gibbard, 1973, and Mark Satterthwaite, 1975)
adds that every such rule with three or more candidates can sometimes reward a voter for ranking dishonestly.

### How many possible ballots?

With five candidates, a ballot is an ordering of five names: 5 × 4 × 3 × 2 × 1 = 120 possible ballots (see
[Permutations](permutations.md)), and 10 head-to-head pairs to check for a Condorcet winner.

## Level 3: measured on the sketch

The sketch's electorate is 1,001 voters on a two-issue map; five candidates drift slowly; a new electorate is made
every 60 seconds. Over its first 20 electorates, checked once a second (1,200 moments):

| Different winners among the five rules | 1 (all agree) | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| Moments | 436 | 600 | 161 | 3 | 0 |

- **All five rules agree 36.3% of the time**: about a third, as the caption suggests. Half the time there are two
  different winners, and 3 moments in 1,200 had four.
- **Cycles are rare:** in 2 of the 1,200 moments there was no Condorcet winner. With voters spread over a map, a
  majority cycle needs a delicate balance.
- **How often each rule picks the Condorcet winner** (when there is one): Borda 87.2%, two-round 66.9%, instant
  runoff 65.5%, plurality 45.5%. The rules that look only at first choices miss the broadly liked candidate most
  often, as in the nine-voter election.

## Level 4: the code, every constant

From `src/sketches/votingRules.js`.

```js
const NV = 1001;              // voters (odd, so head-to-heads can't tie)
const NC = 5;                 // candidates
const ERA = 60;               // seconds per electorate
```

- 1,001 voters: an odd number, so in a head-to-head one candidate always has a majority. Five candidates give 120
  possible ballots. Each electorate lasts a minute.

```js
  const camps = [{ x: -0.45, y: (r() - 0.5) * 0.6, s: 0.22 }, { x: 0.45, y: (r() - 0.5) * 0.6, s: 0.22 }, { x: 0, y: 0, s: 0.45 }];
```

- Two camps, at −0.45 and +0.45 on the left–right issue (each at a random height on the second issue), each spread
  0.22, and a broad middle spread 0.45. A voter joins the first camp with chance 30%; otherwise a second random draw sends
  it to the second camp with chance 60%, so 70% × 60% = 42%; the middle gets the remaining 28%.

```js
  return voters.map((v) => cands.map((c, j) => [(v.x - c.x) ** 2 + (v.y - c.y) ** 2, j]).sort((a, b) => a[0] - b[0]).map((x) => x[1]));
```

- Every voter ranks the candidates from nearest to farthest on the map: the *spatial model* of voting.

```js
  for (const bal of B) bal.forEach((j, rank) => (borda[j] += NC - 1 - rank));
```

- Borda points: 4 for first place, then 3, 2, 1 and 0.

```js
for (let y = 0; y < NC; y++) if (y !== x && headToHead(B, x, y) * 2 < B.length) { wins = false; break; }
```

- The Condorcet check: for candidate x, check every other candidate y; if fewer than half of the voters prefer x to
  y, x is not the Condorcet winner.

## Try this

- In Same Votes, Different Winner, watch for the caption "Every rule agrees". It shows about a third of the time.
  Note where the candidates stand when it does, and compare with a moment when the rules split three ways.
- Watch the plurality row against the Condorcet row: when they differ, look for a candidate sitting in the middle of
  the voters with few first choices, squeezed between two others.

**Related:** [Same Votes, Different Winner](sketches/votingRules.md) · [Agent-based
models](agent-based-models.md) · [Permutations](permutations.md) (a ballot is a permutation of the candidates)
