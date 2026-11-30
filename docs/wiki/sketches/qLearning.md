---
summary: A robot told only "+1 at the goal, −1 in a pit" learns the shortest way through a maze by trial and error (Q-learning).
added: 2026-11-30
---

# Learning by Trial: in plain English

File: `src/sketches/qLearning.js` · Mode: 3d (drawn on the [2D stage](../stage-2d.md)) · Category: Machine Learning

**What you see:** a 9 × 9 maze with grey walls, a green goal in the top-right corner and two red pits. A blue
robot starts in the bottom-left corner and wanders. Each square slowly fills with gold and an arrow: the gold
says how good the robot now thinks that square is, the arrow which way it would go from there. Gold first
appears next to the goal and spreads backwards along the corridors, until a gold path of arrows runs from the
start to the goal and the robot walks it. Every two minutes it gets a new maze and starts knowing nothing.

**The idea behind it:** this is [reinforcement learning](../reinforcement-learning.md): learning what to do from
rewards alone, without ever being shown the right answer. The robot is told only three things: +1 when it
reaches the goal, −1 when it falls into a pit, and −0.01 for every other move (a small cost, so shorter is
better). It doesn't know where anything is, or even what a wall is.

It keeps a table, Q, with one number for every square and every move: its current guess of how much reward
that move leads to in the end. After every move it nudges that one number towards what actually happened: the
reward it got, plus (slightly discounted) the best number it has for the square it landed on. That second part
is the trick. The good news from the goal is passed back one square at a time: first the squares next to the
goal learn they're good, then the squares next to those, and so on back to the start. Chris Watkins described
this method, *Q-learning*, in 1989; it is the ancestor of the game-playing AIs that learned Atari games in 2013.

Mostly the robot takes its best-looking move. A share ε of the time it picks a random one instead, to try things
it might be wrong about: the balance between *exploring* and *exploiting* what it already knows.

**Where the data comes from:** no data: a made-up maze, about one square in five a wall, always with a way
through. The shortest route is found separately by breadth-first search, to judge the robot against.

**How it's built:**
- `makeWorld` builds a maze and checks it can be solved; `shortest` finds the true shortest route.
- `learnStep` is one move: choose, move, nudge one number in Q.
- An attempt (an *episode*) ends at the goal, in a pit, or after 200 moves; then the robot goes back to the
  start. Q is kept between attempts: that's the learning.
- The robot makes 60 moves a second. The gold is each square's best Q value; the arrow is its best move.

## The equation

- **Q(s, a) ← Q(s, a) + α [r + γ max Q(s′, a′) − Q(s, a)]:** the nudge. s is the square, a the move, r the
  reward, s′ the square it landed on. The bracket is the *surprise*: how much better or worse things turned out
  than Q expected. α (alpha) is the size of the nudge; γ (gamma), how much a reward later counts compared with
  one now.
- **α, γ, ε:** the three sliders.
- **episode, best route:** how many attempts so far, and how long the route would be if the robot always took
  its best move, against the true shortest.

## A tour of the file

Choosing a move, in `learnStep()`:

```js
const a = L.r() < eps ? Math.floor(L.r() * 4) : bestMove(L.Q, L.s, L.r);
```

- With chance `eps`, a random move (one of 4); otherwise the move with the highest Q from this square.

The nudge:

```js
const future = end ? 0 : Math.max(L.Q[s2 * 4], L.Q[s2 * 4 + 1], L.Q[s2 * 4 + 2], L.Q[s2 * 4 + 3]);
L.Q[L.s * 4 + a] += alpha * (r + gamma * future - L.Q[L.s * 4 + a]);
```

- `future` is the best Q from the square it landed on: what it expects to get from there on. At the goal or in
  a pit there is no "from there on", so it is 0.
- The second line is the equation, word for word: move Q a share `alpha` of the way towards (reward now +
  `gamma` × best future).

## Numbers worth knowing

Measured with the sketch's own code in Node, 40 mazes, at the sketch's 60 moves a second:

- **40 of 40:** mazes where the robot's best route became the true shortest route within the two minutes.
- **40 seconds:** the middle case for getting there (about 35 attempts).
- **No exploring is fine here:** with ε = 0 it did as well (40 of 40, 39 seconds). Every move costs a little, so
  moves it hasn't tried yet (still at 0) look better than ones it has, and it explores anyway. That built-in
  curiosity is called *optimism in the face of uncertainty*.

**Try this:** drag **alpha** down to **0.05**. Each nudge is now a tenth as big, and news from the goal crawls
back so slowly that the shortest route was found in only 1 maze of 40 within the two minutes. Or set **gamma**
to **0.5**: rewards a few moves away now count for very little, and it takes longer (a middle case of 50
seconds instead of 40), because the goal's pull fades before it reaches the start.

**Words on this page:** [reinforcement learning](../glossary.md#reinforcement-learning),
[Q-learning](../glossary.md#q-learning), [reward](../glossary.md#reward), [exploration and
exploitation](../glossary.md#exploration-and-exploitation), [breadth-first
search](../glossary.md#breadth-first-search)
