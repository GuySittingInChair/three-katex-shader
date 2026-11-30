import { createStage, rng } from '../lib/stage2d.js';
import { caption } from '../lib/bit.js';

// Learning by Trial: Q-learning (Chris Watkins, 1989), the simplest form of reinforcement learning. A robot in a
// grid world gets +1 for reaching the goal, −1 for falling into a pit, and a small −0.01 for every other move. It
// knows nothing else: not where the goal is, not what walls are. It keeps a table Q(s, a), its current guess of
// how good each move a is from each square s, and after every move nudges one entry towards what just happened:
//     Q(s, a) ← Q(s, a) + α [ r + γ max_a′ Q(s′, a′) − Q(s, a) ]
// r is the reward it got, s′ the square it landed on, γ how much it cares about the future, α how big the nudge.
// Mostly it takes the move with the best Q; a fraction ε of the time it tries a random one, to explore.
// The arrows show its best move from every square, the brightness how good it thinks that square is. Good news
// spreads backwards from the goal, one square per visit.
// see docs/wiki/sketches/qLearning.md · docs/wiki/reinforcement-learning.md

const N = 9;                              // the grid is 9 × 9
const MOVES = [[1, 0], [0, 1], [-1, 0], [0, -1]];  // right, down, left, up
const RATE = 60;                          // moves a second
const WORLD = 120;                        // seconds per world
const MAX_STEPS = 200;                    // an episode gives up after this many moves

// A world: walls, two pits, a start in one corner and a goal in the other, always with a way through.
export function makeWorld(seed) {
  const r = rng(seed);
  for (;;) {
    const cell = new Array(N * N).fill(0);           // 0 open, 1 wall, 2 pit, 3 goal
    for (let i = 0; i < N * N; i++) if (r() < 0.2) cell[i] = 1;
    const start = (N - 1) * N, goal = N - 1;           // bottom-left, top-right
    cell[start] = 0; cell[goal] = 3;
    for (let k = 0; k < 2; k++) { const i = 1 + Math.floor(r() * (N * N - 2)); if (i !== start && cell[i] === 0) cell[i] = 2; }
    const dist = shortest(cell, start);
    if (dist[goal] < Infinity) return { cell, start, goal, best: dist[goal] };
  }
}
// The fewest moves from a square to every other, avoiding walls and pits (breadth-first search).
export function shortest(cell, from) {
  const d = new Array(N * N).fill(Infinity), q = [from];
  d[from] = 0;
  while (q.length) {
    const s = q.shift(), x = s % N, y = (s - x) / N;
    for (const [dx, dy] of MOVES) {
      const nx = x + dx, ny = y + dy, t = ny * N + nx;
      if (nx < 0 || ny < 0 || nx >= N || ny >= N || cell[t] === 1 || cell[t] === 2 || d[t] < Infinity) continue;
      d[t] = d[s] + 1; q.push(t);
    }
  }
  return d;
}
// One move: bumping into a wall or the edge leaves you where you were.
export function step(world, s, a) {
  const x = s % N, y = (s - x) / N, nx = x + MOVES[a][0], ny = y + MOVES[a][1], t = ny * N + nx;
  if (nx < 0 || ny < 0 || nx >= N || ny >= N || world.cell[t] === 1) return { s2: s, r: -0.01, end: false };
  if (world.cell[t] === 3) return { s2: t, r: 1, end: true };
  if (world.cell[t] === 2) return { s2: t, r: -1, end: true };
  return { s2: t, r: -0.01, end: false };
}
const bestMove = (Q, s, r) => {
  let best = [0];
  for (let a = 1; a < 4; a++) { if (Q[s * 4 + a] > Q[s * 4 + best[0]]) best = [a]; else if (Q[s * 4 + a] === Q[s * 4 + best[0]]) best.push(a); }
  return best[Math.floor(r() * best.length)];      // ties broken at random
};

// A learner: the Q table, where the robot is, and what it has done so far.
export function learner(world, seed) {
  return { Q: new Float64Array(N * N * 4), s: world.start, steps: 0, episode: 0, lengths: [], r: rng(seed) };
}
// One move of Q-learning.
export function learnStep(L, world, { alpha = 0.5, gamma = 0.95, eps = 0.1 } = {}) {
  const a = L.r() < eps ? Math.floor(L.r() * 4) : bestMove(L.Q, L.s, L.r);
  const { s2, r, end } = step(world, L.s, a);
  const future = end ? 0 : Math.max(L.Q[s2 * 4], L.Q[s2 * 4 + 1], L.Q[s2 * 4 + 2], L.Q[s2 * 4 + 3]);
  L.Q[L.s * 4 + a] += alpha * (r + gamma * future - L.Q[L.s * 4 + a]);
  L.steps++;
  L.s = s2;
  if (end || L.steps >= MAX_STEPS) { L.lengths.push({ steps: L.steps, goal: world.cell[s2] === 3 }); L.episode++; L.steps = 0; L.s = world.start; return true; }
  return false;
}
// The route the robot would take now if it always chose its best move (no exploring): its length, or null.
export function greedyRoute(L, world) {
  let s = world.start;
  const seen = new Set();
  for (let n = 1; n <= N * N; n++) {
    const a = [0, 1, 2, 3].reduce((b, x) => (L.Q[s * 4 + x] > L.Q[s * 4 + b] ? x : b), 0);
    const r = step(world, s, a);
    if (r.end) return world.cell[r.s2] === 3 ? n : null;
    if (seen.has(r.s2)) return null;
    seen.add(r.s2); s = r.s2;
  }
  return null;
}

const LIVE = { episode: 0, route: null, best: 0, alpha: 0.5, gamma: 0.95, eps: 0.1, last: null };

export default {
  name: 'Learning by Trial',
  description:
    'A robot in a maze with a goal and two pits, told nothing except "+1" at the goal and "−1" in a pit. It ' +
    'wanders, keeps score of every move from every square, and slowly the good news spreads backwards from the ' +
    'goal until it walks the shortest route. Q-learning, the root of game-playing AIs.',
  tags: ['reinforcement learning', 'q learning', 'reward', 'machine learning', 'markov decision process', 'exploration', 'gridworld'],
  category: 'Machine Learning',
  mode: '3d',

  motion(t) {
    return { world: Math.floor(t / WORLD), moves: Math.floor((t % WORLD) * RATE) };
  },

  latex: (params, hl) => {
    const line = LIVE.episode < 3 ? 'Wandering. It has no idea where anything is.'
      : LIVE.route == null ? 'Learning. Its best guesses do not yet lead to the goal.'
      : LIVE.route > LIVE.best ? `Found a way: ${LIVE.route} moves. The shortest is ${LIVE.best}.`
      : `Shortest route found: ${LIVE.best} moves. Still exploring ${Math.round(LIVE.eps * 100)}% of the time.`;
    return (
      '\\begin{aligned}' +
      'Q(s,a) &\\leftarrow Q(s,a) + \\alpha\\big[r + \\gamma \\max_{a\'} Q(s\',a\') - Q(s,a)\\big] \\\\' +
      `\\alpha &= ${hl(LIVE.alpha, 2)},\\ \\ \\gamma = ${hl(LIVE.gamma, 2)},\\ \\ \\varepsilon = ${hl(LIVE.eps, 2)} \\\\` +
      `\\text{episode } ${hl(LIVE.episode, 0)} &: \\ \\text{best route } ${LIVE.route == null ? '\\text{none yet}' : hl(LIVE.route, 0)} \\ (\\text{shortest } ${LIVE.best}) \\\\` +
      `& ${caption(line)}` +
      '\\end{aligned}'
    );
  },

  params: {
    speed: { value: 1, min: 0, max: 5 },
    alpha: { value: 0.5, min: 0.05, max: 1, step: 0.05 },
    gamma: { value: 0.95, min: 0.5, max: 0.99, step: 0.01 },
    epsilon: { value: 0.1, min: 0, max: 0.5, step: 0.01 },
  },

  setup(ctx) {
    return { stage: createStage(ctx, { glow: 0.7 }), worldKey: -1, world: null, L: null, done: 0, trail: [] };
  },

  update(ctx, state) {
    const { g } = state.stage.begin(ctx);
    const m = ctx.motion, p = ctx.params;
    const opts = { alpha: p.alpha ?? 0.5, gamma: p.gamma ?? 0.95, eps: p.epsilon ?? 0.1 };
    if (m.world !== state.worldKey || m.moves < state.done) {
      state.worldKey = m.world; state.world = makeWorld(60 + m.world); state.L = learner(state.world, 900 + m.world);
      state.done = 0; state.trail = [];
    }
    const W = state.world, L = state.L;
    for (let n = 0; state.done < m.moves && n < 400; n++, state.done++) {
      state.trail.push(L.s);
      if (learnStep(L, W, opts)) state.trail = [];
    }
    if (state.trail.length > 40) state.trail.splice(0, state.trail.length - 40);
    LIVE.episode = L.episode; LIVE.route = greedyRoute(L, W); LIVE.best = W.best;
    LIVE.alpha = opts.alpha; LIVE.gamma = opts.gamma; LIVE.eps = opts.eps;

    const sq = state.stage.square(30), c = sq.s / N;
    const X = (i) => sq.x + (i % N) * c, Y = (i) => sq.y + Math.floor(i / N) * c;
    for (let i = 0; i < N * N; i++) {
      const v = Math.max(...[0, 1, 2, 3].map((a) => L.Q[i * 4 + a])), kind = W.cell[i];
      if (kind === 1) { g.fillStyle = '#2a2f3a'; g.fillRect(X(i) + 1, Y(i) + 1, c - 2, c - 2); continue; }
      if (kind === 2) { g.fillStyle = '#ff4d4d'; g.fillRect(X(i) + 1, Y(i) + 1, c - 2, c - 2); continue; }
      if (kind === 3) { g.fillStyle = '#7dffb0'; g.fillRect(X(i) + 1, Y(i) + 1, c - 2, c - 2); continue; }
      // how good it thinks this square is: dark (bad or unknown) to bright gold (close to the goal)
      const k = Math.max(0, Math.min(1, v));
      g.fillStyle = `rgba(255,200,60,${0.06 + 0.6 * k})`; g.fillRect(X(i) + 1, Y(i) + 1, c - 2, c - 2);
      // its best move from here
      if (v !== 0) {
        const a = [0, 1, 2, 3].reduce((b, x) => (L.Q[i * 4 + x] > L.Q[i * 4 + b] ? x : b), 0), [dx, dy] = MOVES[a];
        const cx = X(i) + c / 2, cy = Y(i) + c / 2, len = c * 0.3;
        g.strokeStyle = 'rgba(20,24,32,0.85)'; g.lineWidth = 2;
        g.beginPath(); g.moveTo(cx - dx * len, cy - dy * len); g.lineTo(cx + dx * len, cy + dy * len);
        g.lineTo(cx + dx * len * 0.4 - dy * len * 0.5, cy + dy * len * 0.4 + dx * len * 0.5);
        g.moveTo(cx + dx * len, cy + dy * len); g.lineTo(cx + dx * len * 0.4 + dy * len * 0.5, cy + dy * len * 0.4 - dx * len * 0.5);
        g.stroke();
      }
    }
    // the robot and its recent trail
    g.strokeStyle = 'rgba(122,162,255,0.5)'; g.lineWidth = 3; g.beginPath();
    state.trail.forEach((s, k) => { const x = X(s) + c / 2, y = Y(s) + c / 2; k ? g.lineTo(x, y) : g.moveTo(x, y); });
    g.stroke();
    g.fillStyle = '#7aa2ff'; g.beginPath(); g.arc(X(L.s) + c / 2, Y(L.s) + c / 2, c * 0.28, 0, Math.PI * 2); g.fill();
    g.font = state.stage.font(12); g.fillStyle = 'rgba(210,220,240,0.75)'; g.textAlign = 'left';
    g.fillText('green: goal (+1)   red: pit (−1)   grey: wall   gold: how good it thinks a square is', sq.x, sq.y + sq.s + 18);
    state.stage.end();
  },

  dispose(ctx, state) {
    state.stage.dispose();
  },
};
