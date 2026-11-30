---
summary: The same thousand ballots counted five common ways, often electing different winners.
added: 2026-11-30
---

# Same Votes, Different Winner: in plain English

File: `src/sketches/votingRules.js` · Mode: 3d (drawn on the [2D stage](../stage-2d.md)) · Category: Society

**What you see:** a square map of opinions, one issue left to right and another bottom to top, sprinkled with
1,001 small dots: the voters. Five lettered circles, A to E, are the candidates, drifting slowly across the map.
Each voter is coloured by the candidate nearest to them, their first choice. A bar underneath shows each
candidate's share of first choices. The equation box lists five ways of counting the votes and the winner under
each. As the candidates drift, the winners change, and often the five rules disagree.

**The idea behind it:** every voter ranks the candidates from nearest to farthest on the map: a full list of
preferences, the same ballots for every rule. Then the ballots are counted five ways, all used in real
elections or proposed by famous mathematicians (see [Voting systems](../voting-systems.md)):

- **Plurality:** whoever has the most first choices wins. Used for UK and US elections.
- **Two rounds:** the top two by first choices face each other; each ballot counts for whichever of the two it
  ranks higher. French presidential elections work like this.
- **Instant runoff:** knock out whoever has the fewest first choices; their ballots pass to each voter's next
  choice; repeat until someone has more than half. Used for Australia's House of Representatives.
- **Borda:** with five candidates, a first choice is worth 4 points, a second 3, down to 0 for last. Proposed
  by Jean-Charles de Borda in 1770.
- **Condorcet:** the candidate who would beat every other one in a head-to-head vote, if there is one. Proposed
  by the Marquis de Condorcet in 1785. Sometimes there isn't: A beats B, B beats C and C beats A, a *cycle*.

They disagree because they reward different things. Plurality rewards a big loyal base, even if everyone else
ranks that candidate last. Borda and Condorcet reward being acceptable to most people, even as few people's
first choice. In 1951 Kenneth Arrow proved that no rule based on rankings can meet a short list of conditions
that all sound like fairness at once, which is why there is no "correct" counting rule to settle it.

**Where the data comes from:** made up. The voters form two camps and a broad middle, a shape common in
opinion surveys; a new electorate is drawn every 60 seconds.

**How it's built:**
- Each voter's ballot: the five candidates sorted by distance from the voter.
- `count()` runs all five rules on the same ballots, every frame.
- The candidates move on slow looping paths, so the map passes through many situations.
- There are 1,001 voters, an odd number, so a head-to-head vote can't tie.

## The equation

- **The table:** each rule and its current winner, in the winner's colour.
- **The caption:** how many different winners the five rules picked right now.

## A tour of the file

Two rounds, in `count()`:

```js
const twoRound = headToHead(B, a, b) * 2 > B.length ? a : b;
```

- `a` and `b` are the two candidates with the most first choices. `headToHead(B, a, b)` counts the voters who
  rank a above b. More than half, and a wins.

Instant runoff:

```js
if (g[top] * 2 > B.length || alive.size === 1) { irv = top; break; }
...
alive.delete(low);
```

- If the leader among the candidates still standing has more than half the first choices, they win. If not, the
  candidate with the fewest (`low`) is removed, and the count is redone with each ballot's highest-ranked
  candidate still standing.

Borda:

```js
for (const bal of B) bal.forEach((j, rank) => (borda[j] += NC - 1 - rank));
```

- `rank` is 0 for a first choice, so each candidate gets 4, 3, 2, 1 or 0 points from every ballot.

## Numbers worth knowing

Measured with the sketch's own code in Node, over ten electorates and 600 moments:

- **32%:** the share of moments when all five rules agree. 52% of the time there are two different winners, 16%
  three, and once there were four.
- **2 in 600:** moments with no Condorcet winner (a cycle). Cycles are possible with these voters but rare.
- **57%, 41%, 15%:** how often plurality, instant runoff and Borda picked someone other than the Condorcet
  winner, when there was one.
- A hand-made check: 40 voters rank A > C > B, 35 rank B > C > A, 25 rank C > B > A and one C > A > B. Plurality
  elects A, two rounds and instant runoff elect B, Borda and Condorcet elect C. The sketch's `count()` agrees.

**Try this:** in `makeVoters`, change `const c = camps[r() < 0.3 ? 0 : r() < 0.6 ? 1 : 2];` to
`const c = camps[2];`, so everyone comes from the one broad middle. Measured the same way, the five rules then
agree 66% of the time instead of 32%: divided electorates are where the choice of rule matters most.

**Words on this page:** [plurality voting](../glossary.md#plurality-voting), [instant-runoff
voting](../glossary.md#instant-runoff-voting), [Borda count](../glossary.md#borda-count), [Condorcet
winner](../glossary.md#condorcet-winner), [Arrow's impossibility theorem](../glossary.md#arrow-s-impossibility-theorem)
