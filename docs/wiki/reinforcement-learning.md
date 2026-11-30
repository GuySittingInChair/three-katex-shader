---
summary: Learning what to do from rewards alone, by trying things, keeping score, and passing good news backwards.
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

**Where you'll see it:** [Learning by Trial](sketches/qLearning.md), a robot learning a maze by Q-learning.
[Silly Walks, Evolved](sketches/sillyWalksEvolved.md) learns by a different method (evolution) from a similar
kind of score.

## The pieces

- **States:** where the learner is (a square of the maze).
- **Actions:** what it can do there (move up, down, left, right).
- **Rewards:** a number after each action (+1 at the goal, −1 in a pit, a small cost per step).
- **A value for every state and action**, its guess of the total reward that action leads to. Q-learning (Chris
  Watkins, 1989) keeps these in a table, Q, and after every step nudges one entry towards *the reward
  received plus the best value of where it landed*. That is how good news from the goal travels backwards.
- **Discounting** (γ): a reward later counts a little less than one now, which also makes shorter routes win.
- **Exploration versus exploitation:** always taking the best-known action can miss a better one never tried;
  trying random actions (a share ε of the time) costs reward now but can find more later.

## What it looks like in the code

From `src/sketches/qLearning.js`, the whole of Q-learning's update:

```js
L.Q[L.s * 4 + a] += alpha * (r + gamma * future - L.Q[L.s * 4 + a]);
```

- `r + gamma * future` is the new evidence: the reward now, plus the discounted best value from the next square.
  The entry moves a share `alpha` of the way from its old value towards that.

## Try this

- In Learning by Trial, set **epsilon** to **0.5**: the robot takes a random move half the time. Its arrows still
  find the shortest route (Q-learning learns the best route even while acting randomly), but the robot itself
  stumbles about: 22% of its attempts end in a pit, against 4% at the default 0.1 (measured over 40 mazes; the
  shortest route was still found in all 40).

**Related:** [Learning by Trial](sketches/qLearning.md) · [Neural networks: a formula that tunes
itself](neural-networks.md) · [Adaptive landscapes](adaptive-landscape.md)
