import { createStage, rng } from '../lib/stage2d.js';
import { caption } from '../lib/bit.js';

// Schelling's Neighbourhood: Thomas Schelling's model of segregation (1969, 1971). Two groups of households
// on a grid, with a few empty homes. A household is happy if at least a share τ of its neighbours (the 8
// around it, empty homes not counted) are like it; an unhappy one moves to a random empty home. Nobody wants
// to live apart: with τ = 1/3 everyone is content as a minority of a third. Yet the town sorts itself into
// large single-colour districts.
// Checked in Node (50 × 50, 45% each group, 10% empty, 20 runs each): the average share of like neighbours
// starts at 50%. With τ = 0.25 it ends at 58%; τ = 0.34, 77% (everyone happy after 11 to 16 rounds; tests/agentBasedModels.test.mjs); τ = 0.5,
// 87%; τ = 0.6, 97% (slowly); τ = 0.8, nobody can be satisfied, everyone keeps moving and it stays at 51%.
// see docs/wiki/sketches/schellingSegregation.md · docs/wiki/agent-based-models.md

const N = 50;                 // homes per side
const RATE = 3;               // rounds a second
const EPISODE = 40;           // seconds before a new, mixed town

// A new town: every home is group 1 or 2 (45% each) or empty (0), in random places.
export function newTown(seed) {
  const r = rng(seed), town = new Uint8Array(N * N);
  for (let i = 0; i < N * N; i++) { const u = r(); town[i] = u < 0.45 ? 1 : u < 0.9 ? 2 : 0; }
  return town;
}

// How many of a home's neighbours are like it, and how many neighbours it has (the grid wraps at the edges).
export function neighbours(town, i) {
  const x = i % N, y = (i - x) / N;
  let like = 0, all = 0;
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    if (!dx && !dy) continue;
    const j = ((y + dy + N) % N) * N + ((x + dx + N) % N);
    if (town[j]) { all++; if (town[j] === town[i]) like++; }
  }
  return { like, all };
}
export const happy = (town, i, tau) => { const { like, all } = neighbours(town, i); return all === 0 || like / all >= tau; };

// One round: every unhappy household, in a random order, moves to a random empty home.
export function round(town, tau, r) {
  const empty = [], unhappy = [];
  for (let i = 0; i < N * N; i++) {
    if (!town[i]) empty.push(i);
    else if (!happy(town, i, tau)) unhappy.push(i);
  }
  for (let k = unhappy.length - 1; k > 0; k--) { const j = Math.floor(r() * (k + 1)); [unhappy[k], unhappy[j]] = [unhappy[j], unhappy[k]]; }
  for (const i of unhappy) {
    const e = Math.floor(r() * empty.length), to = empty[e];
    town[to] = town[i]; town[i] = 0; empty[e] = i;          // the home they left is now the empty one
  }
  return unhappy.length;
}

// The average share of like neighbours, over every household that has neighbours.
export function likeShare(town) {
  let s = 0, n = 0;
  for (let i = 0; i < N * N; i++) if (town[i]) { const { like, all } = neighbours(town, i); if (all) { s += like / all; n++; } }
  return s / n;
}

const LIVE = { tau: 0.34, share: 0.5, unhappy: 0, rounds: 0 };

export default {
  name: "Schelling's Neighbourhood",
  description:
    'Two groups of households in a town. Each is happy as long as a third of its neighbours are like it, and ' +
    'moves at random if not. Nobody asks to live apart, yet the town sorts itself into big single-colour ' +
    'districts within a few rounds. Thomas Schelling, 1971.',
  tags: ['schelling', 'segregation model', 'agent-based', 'emergence', 'economics', 'social systems', 'tipping point'],
  category: 'Emergence',
  mode: '3d',

  motion(t) {
    return { episode: Math.floor(t / EPISODE), rounds: Math.floor((t % EPISODE) * RATE) };
  },

  latex: (params, hl) => {
    const tau = LIVE.tau;
    const line = LIVE.rounds === 0 ? 'A mixed town. Half your neighbours are like you, on average.'
      : LIVE.unhappy > 0 ? `${LIVE.unhappy} households would rather move. So they do.`
      : LIVE.share > 0.7 ? 'Everyone content. Nobody asked for this.'
      : 'Everyone content, and still mixed.';
    return (
      '\\begin{aligned}' +
      '\\text{happy} &\\iff \\frac{\\text{like neighbours}}{\\text{neighbours}} \\ge \\tau \\qquad ' + `\\tau = ${hl(tau, 2)} \\\\` +
      `\\text{round } ${hl(LIVE.rounds, 0)}:\\ \\text{unhappy} &= ${hl(LIVE.unhappy, 0)} \\\\` +
      `\\text{like neighbours, on average} &= ${hl(LIVE.share * 100, 0)}\\% \\\\` +
      `& ${caption(line)}` +
      '\\end{aligned}'
    );
  },

  params: {
    speed: { value: 1, min: 0, max: 3 },
    tau: { value: 0.34, min: 0, max: 0.9, step: 0.01 },
  },

  setup(ctx) {
    const img = document.createElement('canvas');
    img.width = img.height = N;
    const ig = img.getContext('2d');
    return { stage: createStage(ctx, { glow: 0.5 }), img, ig, data: ig.createImageData(N, N), episode: -1, town: null, r: null, done: 0 };
  },

  update(ctx, state) {
    const { g } = state.stage.begin(ctx);
    const m = ctx.motion, tau = ctx.params.tau ?? 0.34;
    if (m.episode !== state.episode || m.rounds < state.done) {
      state.episode = m.episode; state.town = newTown(21 + m.episode); state.r = rng(500 + m.episode); state.done = 0;
    }
    while (state.done < m.rounds) { round(state.town, tau, state.r); state.done++; }
    const town = state.town;
    let unhappy = 0;
    for (let i = 0; i < N * N; i++) if (town[i] && !happy(town, i, tau)) unhappy++;
    LIVE.tau = tau; LIVE.rounds = state.done; LIVE.unhappy = unhappy; LIVE.share = likeShare(town);

    // homes: teal and coral households, dim where unhappy, dark where empty
    const px = state.data.data;
    for (let i = 0; i < N * N; i++) {
      const c = town[i] === 1 ? [60, 220, 200] : town[i] === 2 ? [255, 120, 100] : [14, 16, 24];
      const k = town[i] && !happy(town, i, tau) ? 0.45 : 1;
      px[4 * i] = c[0] * k; px[4 * i + 1] = c[1] * k; px[4 * i + 2] = c[2] * k; px[4 * i + 3] = 255;
    }
    state.ig.putImageData(state.data, 0, 0);
    const sq = state.stage.square(16);
    g.imageSmoothingEnabled = false;
    g.drawImage(state.img, sq.x, sq.y, sq.s, sq.s);
    g.font = state.stage.font(12); g.fillStyle = 'rgba(210,220,240,0.75)'; g.textAlign = 'left';
    g.fillText('bright: happy   dim: wants to move   dark: empty home', sq.x, sq.y + sq.s + 18);
    state.stage.end();
  },

  dispose(ctx, state) {
    state.stage.dispose();
  },
};
