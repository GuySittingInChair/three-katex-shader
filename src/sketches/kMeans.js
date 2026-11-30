import { createStage, rng } from '../lib/stage2d.js';
import { caption } from '../lib/bit.js';

// k-Means, Step by Step: the most used way of sorting points into groups (Stuart Lloyd, 1957, published 1982;
// named k-means by James MacQueen, 1967). Pick k centres, then repeat two steps:
//     assign: every point joins its nearest centre,      c_i = argmin_j |x_i − μ_j|²
//     update: every centre moves to the middle of its points, μ_j = mean of its points
// Neither step can make the total squared distance J = Σ |x_i − μ_c(i)|² go up, so it always stops: for these data
// sets after 8 rounds in the middle case, 30 at the most. But where it stops depends on where the centres started: some starts get stuck with two
// centres sharing one blob and one centre straddling two. The usual fix is to run it several times and keep the
// lowest J, which the sketch does: five starts per data set, the best one remembered.
// Checked in Node (the sketch's own code, 200 data sets, five starts each): J never went up in any step, and in
// 144 of the 200 sets at least one start settled more than 2% worse than the best start.
// see docs/wiki/sketches/kMeans.md · docs/wiki/clustering.md

const NP = 240;               // points
const STEP = 0.45;            // seconds per half-step (assign, then update)
const RUN = 11;               // seconds per start
const SHOWN = 18;             // half-steps shown one by one; a longer run then jumps to its end (the last moves are tiny)
const STARTS = 5;             // starts per data set
const GRID = 80;              // the background regions are worked out on an 80 × 80 grid
const COLORS = ['#ff6b6b', '#4dabf7', '#51cf66', '#fcc419', '#cc5de8', '#ff922b', '#22b8cf', '#f06595'];

// Data: 4 blobs of different sizes, scattered with a normal (bell-curve) spread.
export function makeData(seed) {
  const r = rng(seed), pts = [];
  const gauss = () => Math.sqrt(-2 * Math.log(r() + 1e-12)) * Math.cos(2 * Math.PI * r());
  const blobs = Array.from({ length: 4 }, () => ({ x: (r() - 0.5) * 1.3, y: (r() - 0.5) * 1.3, s: 0.07 + r() * 0.12 }));
  for (let i = 0; i < NP; i++) {
    const b = blobs[i % 4];
    pts.push({ x: b.x + gauss() * b.s, y: b.y + gauss() * b.s });
  }
  return pts;
}

// The nearest centre to a point.
export function nearest(p, centres) {
  let best = 0, bd = Infinity;
  centres.forEach((c, j) => { const d = (p.x - c.x) ** 2 + (p.y - c.y) ** 2; if (d < bd) { bd = d; best = j; } });
  return best;
}
// J: the total squared distance from every point to its own centre.
export const cost = (pts, centres, owner) => pts.reduce((s, p, i) => s + (p.x - centres[owner[i]].x) ** 2 + (p.y - centres[owner[i]].y) ** 2, 0);

// A whole run from k random points as starting centres: the list of states after every half-step.
export function runKMeans(pts, k, seed) {
  const r = rng(seed);
  let centres = [];
  const used = new Set();
  while (centres.length < k) { const i = Math.floor(r() * pts.length); if (!used.has(i)) { used.add(i); centres.push({ ...pts[i] }); } }
  const states = [{ centres: centres.map((c) => ({ ...c })), owner: pts.map(() => -1), J: null }];
  for (let round = 0; round < 30; round++) {
    const owner = pts.map((p) => nearest(p, centres));                            // assign
    states.push({ centres: centres.map((c) => ({ ...c })), owner, J: cost(pts, centres, owner) });
    const next = centres.map((c, j) => {                                         // update
      const mine = pts.filter((_, i) => owner[i] === j);
      return mine.length ? { x: mine.reduce((s, p) => s + p.x, 0) / mine.length, y: mine.reduce((s, p) => s + p.y, 0) / mine.length } : c;
    });
    const moved = next.some((c, j) => Math.abs(c.x - centres[j].x) + Math.abs(c.y - centres[j].y) > 1e-9);
    centres = next;
    states.push({ centres: centres.map((c) => ({ ...c })), owner, J: cost(pts, centres, owner) });
    if (!moved) break;
  }
  return states;
}

const LIVE = { k: 4, J: null, round: 0, start: 1, best: null, done: false, skipped: false };

export default {
  name: 'k-Means, Step by Step',
  description:
    'Sorting 240 points into k groups with nothing but two alternating steps: every point joins its nearest ' +
    'centre, every centre moves to the middle of its points. It always settles, usually in a few rounds, but ' +
    'not always in the best place: so it starts five times and keeps the best.',
  tags: ['k means', 'clustering', 'machine learning', 'unsupervised learning', 'lloyd', 'local minimum', 'centroid'],
  category: 'Machine Learning',
  mode: '3d',

  motion(t) {
    const perData = STARTS * RUN, data = Math.floor(t / perData), start = Math.floor((t % perData) / RUN);
    return { data, start, half: Math.floor((t % RUN) / STEP), frac: ((t % RUN) / STEP) % 1 };
  },

  latex: (params, hl) => {
    const line = LIVE.round === 0 ? `Start ${LIVE.start} of ${STARTS}: ${LIVE.k} centres dropped on random points.`
      : !LIVE.done ? 'Join the nearest centre. Move to the middle. Repeat.'
      : LIVE.skipped ? 'Skipped ahead through the last tiny moves to where it settles.'
      : LIVE.best != null && LIVE.J > LIVE.best * 1.02 ? 'Settled, but worse than an earlier start: a local minimum.'
      : 'Settled. Nothing moves, and J can only stay put.';
    return (
      '\\begin{aligned}' +
      'c_i &= \\arg\\min_j \\, \\lVert x_i - \\mu_j \\rVert^2 \\\\' +
      '\\mu_j &= \\tfrac{1}{|C_j|} \\textstyle\\sum_{i \\in C_j} x_i \\\\' +
      `J &= \\textstyle\\sum_i \\lVert x_i - \\mu_{c_i} \\rVert^2 = ${LIVE.J == null ? '\\,?' : hl(LIVE.J, 2)}` +
      (LIVE.best != null ? `\\quad \\text{best so far } ${hl(LIVE.best, 2)}` : '') + ' \\\\' +
      `k = ${hl(LIVE.k, 0)},\\ \\ \\text{round } ${hl(LIVE.round, 0)} \\ \\ & ${caption(line)}` +
      '\\end{aligned}'
    );
  },

  params: {
    speed: { value: 1, min: 0, max: 3 },
    k: { value: 4, min: 2, max: 8, step: 1 },
  },

  setup(ctx) {
    const img = document.createElement('canvas');
    img.width = img.height = GRID;
    const ig = img.getContext('2d');
    return { stage: createStage(ctx, { glow: 0.7 }), img, ig, imgData: ig.createImageData(GRID, GRID), key: '', runs: [], pts: null, dataKey: -1 };
  },

  update(ctx, state) {
    const { g } = state.stage.begin(ctx);
    const m = ctx.motion, k = Math.round(ctx.params.k ?? 4);
    if (m.data !== state.dataKey || state.k !== k) {
      state.dataKey = m.data; state.k = k;
      state.pts = makeData(77 + m.data);
      state.runs = Array.from({ length: STARTS }, (_, s) => runKMeans(state.pts, k, 9000 + 31 * m.data + s));
    }
    const states = state.runs[m.start], i = m.half < SHOWN ? Math.min(states.length - 1, m.half) : states.length - 1, S = states[i];
    const prev = states[Math.max(0, i - 1)], moving = i % 2 === 0 && i > 0 && i < states.length;
    const t = Math.min(1, m.frac * 1.6), e = t * t * (3 - 2 * t);
    const centres = S.centres.map((c, j) => (moving ? { x: prev.centres[j].x + (c.x - prev.centres[j].x) * e, y: prev.centres[j].y + (c.y - prev.centres[j].y) * e } : c));
    const finished = state.runs.slice(0, m.start).map((r) => r[r.length - 1].J);
    LIVE.k = k; LIVE.J = S.J; LIVE.round = Math.ceil(i / 2); LIVE.start = m.start + 1;
    LIVE.done = i === states.length - 1; LIVE.skipped = m.half >= SHOWN && states.length > SHOWN; LIVE.best = finished.length ? Math.min(...finished) : null;

    const sq = state.stage.square(20);
    const P = (x, y) => [sq.x + ((x + 1) / 2) * sq.s, sq.y + ((1 - y) / 2) * sq.s];

    // each centre's region (which centre is nearest), faint
    const px = state.imgData.data;
    for (let jy = 0; jy < GRID; jy++) for (let ix = 0; ix < GRID; ix++) {
      const j = nearest({ x: (ix / (GRID - 1)) * 2 - 1, y: 1 - (jy / (GRID - 1)) * 2 }, centres);
      const c = COLORS[j % COLORS.length], o = 4 * (jy * GRID + ix);
      px[o] = parseInt(c.slice(1, 3), 16) * 0.16; px[o + 1] = parseInt(c.slice(3, 5), 16) * 0.16; px[o + 2] = parseInt(c.slice(5, 7), 16) * 0.16; px[o + 3] = 255;
    }
    state.ig.putImageData(state.imgData, 0, 0);
    g.imageSmoothingEnabled = false;
    g.drawImage(state.img, sq.x, sq.y, sq.s, sq.s);

    // points, coloured by their centre (grey before the first assignment)
    state.pts.forEach((p, n) => {
      const [x, y] = P(p.x, p.y);
      g.fillStyle = S.owner[n] < 0 ? 'rgba(220,225,235,0.8)' : COLORS[S.owner[n] % COLORS.length];
      g.beginPath(); g.arc(x, y, Math.max(2.2, sq.s / 190), 0, Math.PI * 2); g.fill();
    });
    // centres: a ringed cross
    centres.forEach((c, j) => {
      const [x, y] = P(c.x, c.y), r = Math.max(7, sq.s / 60);
      g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke();
      g.fillStyle = COLORS[j % COLORS.length]; g.beginPath(); g.arc(x, y, r - 2, 0, Math.PI * 2); g.fill();
    });
    // J for each finished start, as small bars under the square
    g.font = state.stage.font(11); g.fillStyle = 'rgba(210,220,240,0.75)'; g.textAlign = 'left';
    g.fillText('J at the end of each start (lower is better)', sq.x, sq.y + sq.s + 18);
    const all = state.runs.map((r) => r[r.length - 1].J), top = Math.max(...all);
    finished.forEach((J, s) => {
      const w = (J / top) * sq.s * 0.5;
      g.fillStyle = J === Math.min(...finished) ? '#ffd54a' : 'rgba(122,162,255,0.7)';
      g.fillRect(sq.x, sq.y + sq.s + 26 + s * 9, w, 6);
    });
    state.stage.end();
  },

  dispose(ctx, state) {
    state.stage.dispose();
  },
};
