---
summary: Learning what to do from rewards alone, by trying things, keeping score, and passing good news backwards; worked by hand on a three-square corridor, with the Bellman equation behind it, why it learns the best route even while acting randomly, and measurements over 40 of the sketch's mazes.
added: 2026-11-30
tags: math
---

# Reinforcement learning: learning from rewards

**In one sentence:** reinforcement learning is learning to act by trial and error, from rewards and penalties
alone, without ever being shown the right answer.

**Picture it:** teaching a dog a trick with treats. You can't explain what you want; you can only reward it when
it gets it right. The dog tries things, notices which ones lead to treats, and does more of those. And it learns
not only the final action but the run-up: sitting leads to the treat, so walking over to you leads to sitting,
so coming when called is good too. The reward's value spreads back to the steps before it.

**Why sketches need it:** it is how machines learn to play games, control robots and plan, wherever the right
move isn't known in advance but success can be scored. The program that beat the world Go champion in 2016
(AlphaGo) and the systems that learned dozens of Atari games from the screen alone (2013) are built on it.

**Where you'll see it:** [Learning by Trial](sketches/qLearning.md) (`qLearning.js`, the example on this page), a
robot learning a maze by Q-learning. [Silly Walks, Evolved](sketches/sillyWalksEvolved.md) learns by a different
method (evolution) from a similar kind of score.

**How this page is laid out:** in levels, each one deeper; stop wherever you like. Level 1 is the pieces and a
three-square corridor learned by hand. Level 2 is the maths: what the values are converging to, why discounting
makes short routes win, and why it can learn the best route while acting at random. Level 3 is measurements over 40
of the sketch's mazes. Level 4 is every constant in `qLearning.js`. Every number was worked out by running the
sketch's own functions, and `tests/reinforcementLearning.test.mjs` checks them again on every change.

## Level 1: the pieces, and a corridor by hand

### The pieces

- **States:** where the learner is (a square of the maze).
- **Actions:** what it can do there (move up, down, left, right).
- **Rewards:** a number after each action (+1 at the goal, −1 in a pit, a small cost per step).
- **A value for every state and action**, its guess of the total reward that action leads to. Q-learning (Chris
  Watkins, 1989) keeps these in a table, Q, and after every step nudges one entry towards *the reward
  received plus the best value of where it landed*. That is how good news from the goal travels backwards.
- **Discounting** (γ, "gamma"): a reward later counts a little less than one now, which also makes shorter routes
  win.
- **Exploration versus exploitation:** always taking the best-known action can miss a better one never tried;
  trying random actions (a share ε, "epsilon", of the time) costs reward now but can find more later.

### The update, in words

After moving from square s by action a, getting reward r and landing on square s′:

new Q(s, a) = old Q(s, a) + α × (r + γ × best Q at s′ − old Q(s, a))

The part in brackets is the *surprise*: what actually happened (the reward, plus the discounted value of the best thing
it can do next) minus what it expected. The entry moves a share α ("alpha", the learning rate) of the way towards
what happened. With the sketch's settings, α = 0.5 (half way) and γ = 0.95.

### A corridor, learned by hand

Three squares in a row, A, B, C, then the goal. Each move right costs 0.01, except the move into the goal, which
earns +1. To keep the example short, the only move is "right", and all the Q values start at 0:

| After episode | Q(A, right) | Q(B, right) | Q(C, right) |
|---|---|---|---|
| 1 | −0.005 | −0.005 | 0.5 |
| 2 | −0.0099 | 0.23 | 0.75 |
| 3 | 0.0993 | 0.4662 | 0.875 |
| 4 | 0.2661 | 0.6437 | 0.9375 |

Episode 1, step by step:

- **A → B:** reward −0.01; the best value at B is still 0. Surprise: −0.01 + 0.95 × 0 − 0 = −0.01. Move half way:
  Q(A, right) = −0.005.
- **B → C:** the same: Q(B, right) = −0.005.
- **C → goal:** reward +1, and the episode ends (nothing comes after the goal). Surprise: 1 − 0 = 1. Half way:
  Q(C, right) = 0.5.

Only the square next to the goal learned anything good. In episode 2, B → C sees C's new value: surprise =
−0.01 + 0.95 × 0.5 − (−0.005) = 0.47, half of it added: Q(B, right) = −0.005 + 0.235 = 0.23. **The good news moves
back one square per episode.** A first turns positive in episode 3. Given enough episodes, the values settle at
0.883, 0.94 and 1 (level 2 shows why).

## Level 2: why it works (the maths)

### What the values are heading for

Suppose the table were already right. Then each entry would equal what it predicts: the reward of that move plus the
discounted value of the best move from where it lands. Written out, for every square and move:

Q*(s, a) = r + γ × best Q*(s′)

This is the *Bellman equation* (Richard Bellman, 1957). The update nudges each entry towards the right-hand side
using the current guesses; when nothing is surprising any more, every entry satisfies the equation, and the table
is right.

For the corridor it can be solved by hand from the goal backwards. C's move earns 1 and ends: 1. B's move costs 0.01
and lands on C: −0.01 + 0.95 × 1 = 0.94. A's: −0.01 + 0.95 × 0.94 = 0.883. Exactly where the table above is
heading.

### Why shorter routes win

The value of a square d moves from the goal, on the shortest route, follows the same pattern: each extra move
subtracts 0.01 and multiplies the rest by 0.95.

| Moves to the goal | 1 | 2 | 4 | 8 | 12 | 16 | 24 |
|---|---|---|---|---|---|---|---|
| Value, γ = 0.95 | 1 | 0.94 | 0.8288 | 0.638 | 0.4826 | 0.3559 | 0.1688 |

A route of 16 moves is worth 0.3559 from the start; one of 18 is worth 0.3017. So wherever two routes split, the
square on the shorter one has the higher value, and the arrows point along it. Both the step cost and the discount
push the same way; either alone would be enough to prefer shorter routes.

With a small γ the far squares lose almost all their value. At γ = 0.5 the value is 0.49 two moves away, 0.0119 six
moves away, and negative from seven moves on (−0.0041), because the step costs outweigh what is left of the
goal's reward. The values are still in the right order (closer is still better), so the robot still learns the
shortest route; but far from the goal the differences are tiny and the picture goes dark.

### Learning the best route while acting randomly

The update uses the *best* value at the landing square, whatever the robot actually does next. So the table learns
the values of the best route even when the robot itself keeps wandering off it: the random moves only decide which
entries get updated, not what they are updated towards. Methods with this property are called *off-policy*. It
is why, in level 3, a robot exploring half the time still ends up with arrows along the shortest route.

### When is it guaranteed to work?

Christopher Watkins and Peter Dayan proved in 1992 that Q-learning ends with the right table if every square and
move keeps being tried (exploration does that) and the nudges eventually shrink. In a world where every move
always has the same result, like this maze, a fixed α also works, even α = 1, which replaces the old value outright.
Too small an α is safe but slow (level 3).

## Level 3: measured on the sketch's mazes

The sketch makes a new 9 × 9 maze every 120 seconds (seed 60, 61, 62, …) and runs the robot 60 moves a second:
7,200 moves per maze. The measurements below run the sketch's own code on its first 40 mazes.

### How it learns

- **The first attempt is a blind wander:** a median of 67 moves before the robot falls in a pit or reaches the goal
  (from 5 to the 200-move limit).
- **The shortest route appears in the arrows** after a median of 31 attempts (from 19 to 175), at the default
  settings. In all 40 mazes, the arrows show a shortest route by the end of the 120 seconds.
- **At the end, the robot itself** reaches the goal in 97.8% of its last 50 attempts, taking 18 moves on average
  (the shortest route is 16 moves in 38 of the 40 mazes, 18 in the other 2): the extra moves and the rare pit are its 10% of random exploring.

The first five mazes in detail (the shortest route was 16 moves in all five):

| Maze (seed) | Attempt when the arrows first show the shortest route | Move number | Attempts in 120 s | Reached the goal | Fell in a pit |
|---|---|---|---|---|---|
| 60 | 31 | 1,906 | 336 | 322 | 12 |
| 61 | 41 | 2,780 | 290 | 280 | 8 |
| 62 | 30 | 2,256 | 302 | 280 | 21 |
| 63 | 29 | 2,765 | 270 | 253 | 13 |
| 64 | 22 | 1,684 | 319 | 315 | 3 |

(Attempts that neither reached the goal nor fell in a pit ran out of moves at the 200-move limit.)

### What the settings do

Over the same 40 mazes, changing one setting at a time:

| Setting | Arrows show a shortest route at the end | Notes |
|---|---|---|
| default (α 0.5, γ 0.95, ε 0.1) | 40 of 40 | 4.0% of attempts end in a pit |
| ε = 0.5 (explore half the time) | 40 of 40 | 22.3% of attempts end in a pit |
| γ = 0.5, 0.8 or 0.99 | 40 of 40 each | the order of the values is all that matters |
| α = 1 | 40 of 40 | median 28 attempts to find it, slightly faster |
| α = 0.05 | 0 of 40 | far too slow: only 3 mazes ever showed it, around attempt 76 |

The lesson in the ε row is the off-policy point of level 2: exploring more costs the robot dearly (more than five times as
many falls), but what it *learns* is every bit as good.

## Level 4: the code, every constant

From `src/sketches/qLearning.js`.

```js
const N = 9;                              // the grid is 9 × 9
```

- 81 squares, 4 moves each: a table of 324 values. Small enough to show every square's arrow.

```js
    for (let i = 0; i < N * N; i++) if (r() < 0.2) cell[i] = 1;
```

- Each square has a 20% chance of being a wall. Then up to two pits are placed (a pit that would land on a wall or
  the start is skipped, so some mazes have one), and the maze is thrown away and remade until the goal can be
  reached.

```js
  if (nx < 0 || ny < 0 || nx >= N || ny >= N || world.cell[t] === 1) return { s2: s, r: -0.01, end: false };
  if (world.cell[t] === 3) return { s2: t, r: 1, end: true };
  if (world.cell[t] === 2) return { s2: t, r: -1, end: true };
```

- The rewards: bumping a wall costs a move (−0.01) and goes nowhere; the goal is +1, a pit −1, both ending the
  attempt.

```js
L.Q[L.s * 4 + a] += alpha * (r + gamma * future - L.Q[L.s * 4 + a]);
```

- The whole of Q-learning: the update of level 1. `future` is the best value at the landing square, or 0 if the
  attempt ended.

```js
const RATE = 60;                          // moves a second
const WORLD = 120;                        // seconds per world
const MAX_STEPS = 200;                    // an episode gives up after this many moves
```

- 60 moves a second for 120 seconds is 7,200 moves per maze: about 300 attempts, enough to find the shortest route
  with a wide margin (level 3). The 200-move limit stops a lost robot from wandering for ever.

```js
  return best[Math.floor(r() * best.length)];      // ties broken at random
```

- At the start every value is 0, so every move ties. Breaking ties at random (not always "right") makes the first
  attempts a fair random wander.

## Try this

- In Learning by Trial, set **epsilon** to **0.5**: the robot takes a random move half the time. Its arrows still
  find the shortest route (Q-learning learns the best route even while acting randomly), but the robot itself
  stumbles about: 22% of its attempts end in a pit, against 4% at the default 0.1 (measured over 40 mazes; the
  shortest route was still found in all 40).
- Set **alpha** to its lowest, 0.05: each nudge moves a value only 5% of the way, and two minutes are not enough: in
  the measurements above the arrows showed a shortest route in only 3 of 40 mazes, and lost it again.
- Set **gamma** to 0.5: the squares far from the goal go dark (their values drop below zero), but the arrows still
  point along the shortest route.

**Related:** [Learning by Trial](sketches/qLearning.md) · [Neural networks: a formula that tunes
itself](neural-networks.md) · [Adaptive landscapes](adaptive-landscape.md) · [Exponential growth and
logarithms](exponential-growth-and-logs.md)
