import { createStage, palette, rng } from '../lib/stage2d.js';
import { caption } from '../lib/bit.js';

// Lyapunov Exponents: How Fast Neighbours Part. Start two copies of a system a hair apart and let both run. If the gap between
// them grows like e^(λt), λ is the Lyapunov exponent: λ > 0 is chaos (the gap doubles, triples … every so often), λ < 0 is
// settling down (the gap shrinks). The sketch cycles through five views (or pins one with the "show" slider):
//   two neighbours      the logistic map x → 4x(1 − x): 60 pairs of starting values 0.0001 apart; the average gap grows ×2 a step
//                       (λ = ln 2 = 0.693). Then the same rule at r = 2.8, where the gap shrinks (λ = ln 0.8 = −0.223).
//   the stretch factor  λ is the average of ln|slope| along the orbit: slope = how much one step stretches a tiny gap
//   the map of λ        λ against the knob r, with the orbit's shape under it: negative (settles), crossing zero at r ≈ 3.57, positive
//   a cloud of futures  the Lorenz system: 150 starting points a hair apart stretch into a thread and fill the butterfly (λ ≈ 0.9)
//   how far ahead       the time until an error of 1 → T ≈ ln(1/δ₀)/λ: ten times better measurement buys only 2.5 more time units
// Every number on screen is measured from a run (tests/lyapunovExponents.test.mjs also checks them against exact values).
// see docs/wiki/sketches/lyapunovExponents.md · docs/wiki/lyapunov-exponents.md

// ---- the logistic map -------------------------------------------------------------------------------------------------
// see docs/wiki/logistic-map.md
// One step of the rule, and its slope. The slope is what one step does to a tiny gap: a gap δ becomes about slope × δ.
export const logistic = (r, x) => r * x * (1 - x);
export const slope = (r, x) => r * (1 - 2 * x);
// ln|v|: the natural log of the size of a stretch (see docs/wiki/exponential-growth-and-logs.md). The floor keeps a slope of exactly 0 from giving −∞.
const lnAbs = (v) => Math.log(Math.max(Math.abs(v), 1e-300));

// λ for the logistic map at knob r: run the rule, and average ln|slope| over every step (after letting the start wash out).
export function lyapunovMap(r, n = 24000, burn = 3000, x0 = 0.3) {   // 24000 divides evenly by cycle lengths 1, 2, 3, 4, 6, 8: no part-cycle left over
  let x = x0;
  for (let i = 0; i < burn; i++) x = logistic(r, x);
  let sum = 0;
  for (let i = 0; i < n; i++) { sum += lnAbs(slope(r, x)); x = logistic(r, x); }
  return sum / n;
}
// Exact answers to check against (see tests): at r = 4 the map is the tent map in disguise, λ = ln 2; a steady value x* = 1 − 1/r has
// slope 2 − r; a two-cycle has slope product 4 + 2r − r², shared over two steps.
export const exactChaotic = Math.LN2;
export const exactSteady = (r) => Math.log(Math.abs(2 - r));
export const exactTwoCycle = (r) => 0.5 * Math.log(Math.abs(4 + 2 * r - r * r));

// Many pairs of neighbours. Pair i starts at x and x + d0 (or x − d0 near 1, so it stays inside 0..1). At r = 4 the starts are spread
// the way the orbit itself spreads (x = sin²(πθ/2), so θ is spread evenly); otherwise they cover 0.05 … 0.95. θ is the golden-ratio
// sequence, 0.5 + i × 0.618… (mod 1): well spread for any number of pairs. (Evenly spaced θ were tried first and were worse: with 60 pairs,
// some landed exactly on the fold at x = 1/2 after 3 steps, their gaps collapsed, and the average then depended on the starting gap.)
// `lines[i][n]` is ln(gap) of pair i after n steps; `mean[n]` is their average.
export const GOLDEN = (Math.sqrt(5) - 1) / 2;
export function pairs(r, d0, N, steps) {
  const lines = [], mean = new Array(steps + 1).fill(0);
  for (let i = 0; i < N; i++) {
    const th = (0.5 + i * GOLDEN) % 1;
    let x = r === 4 ? Math.sin((Math.PI / 2) * th) ** 2 : 0.05 + 0.9 * th, y = x < 0.5 ? x + d0 : x - d0;
    const ln = [];
    for (let n = 0; n <= steps; n++) {
      const v = Math.log(Math.max(Math.abs(y - x), 1e-17));
      ln.push(v); mean[n] += v / N;
      x = logistic(r, x); y = logistic(r, y);
    }
    lines.push(ln);
  }
  return { lines, mean };
}
// The average slope of a line between step a and step b.
export const rate = (line, a, b) => (line[b] - line[a]) / (b - a);

// One orbit, step by step: where it is, the slope there, ln|slope|, and the running average of ln|slope| so far.
export function stretchRun(r, x0, n) {
  const xs = [x0], ls = [], avg = []; let x = x0, sum = 0;
  for (let i = 0; i < n; i++) {
    ls.push(lnAbs(slope(r, x))); sum += ls[i]; avg.push(sum / (i + 1));
    x = logistic(r, x); xs.push(x);
  }
  return { xs, ls, avg };
}

// ---- the Lorenz system ------------------------------------------------------------------------------------------------
// see docs/wiki/lorenz-system.md
export const SIGMA = 10, RHO = 28, BETA = 8 / 3;
// One step of the Lorenz equations, by the fourth-order Runge–Kutta method, changing s = [x, y, z] in place.
export function lorenzStep(s, dt) {
  const x = s[0], y = s[1], z = s[2], h = dt / 2;
  const a1 = SIGMA * (y - x), b1 = x * (RHO - z) - y, c1 = x * y - BETA * z;
  const x2 = x + h * a1, y2 = y + h * b1, z2 = z + h * c1;
  const a2 = SIGMA * (y2 - x2), b2 = x2 * (RHO - z2) - y2, c2 = x2 * y2 - BETA * z2;
  const x3 = x + h * a2, y3 = y + h * b2, z3 = z + h * c2;
  const a3 = SIGMA * (y3 - x3), b3 = x3 * (RHO - z3) - y3, c3 = x3 * y3 - BETA * z3;
  const x4 = x + dt * a3, y4 = y + dt * b3, z4 = z + dt * c3;
  const a4 = SIGMA * (y4 - x4), b4 = x4 * (RHO - z4) - y4, c4 = x4 * y4 - BETA * z4;
  s[0] = x + (dt / 6) * (a1 + 2 * a2 + 2 * a3 + a4);
  s[1] = y + (dt / 6) * (b1 + 2 * b2 + 2 * b3 + b4);
  s[2] = z + (dt / 6) * (c1 + 2 * c2 + 2 * c3 + c4);
  return s;
}
// A point on the attractor (the butterfly): start anywhere and run until the start has been forgotten.
let attractorMemo = null;
export function onAttractor() {
  if (!attractorMemo) { const s = [1, 1, 1]; for (let i = 0; i < 4000; i++) lorenzStep(s, 0.005); attractorMemo = s; }
  return attractorMemo.slice();
}
// The size of a cloud of points: the typical distance from the cloud's middle (root mean square).
export function spreadOf(P) {
  let cx = 0, cy = 0, cz = 0;
  for (const p of P) { cx += p[0]; cy += p[1]; cz += p[2]; }
  cx /= P.length; cy /= P.length; cz /= P.length;
  let q = 0;
  for (const p of P) q += (p[0] - cx) ** 2 + (p[1] - cy) ** 2 + (p[2] - cz) ** 2;
  return Math.sqrt(q / P.length);
}
// M points scattered evenly through a ball of radius r0 round `centre`.
export function ball(centre, M, r0, rnd) {
  const P = [];
  while (P.length < M) {
    const d = [rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1];
    if (Math.hypot(...d) <= 1) P.push([centre[0] + r0 * d[0], centre[1] + r0 * d[1], centre[2] + r0 * d[2]]);
  }
  return P;
}
// Several clouds, each started on a different part of the butterfly, each a ball of radius r0. For each, ln(size) at t = 0, 1, … T.
// `mean[t]` is the average over clouds. (Single clouds wobble: how fast a cloud stretches depends on where on the butterfly it is.)
export function cloudStats({ C = 16, M = 30, r0 = 1e-4, dt = 0.02, T = 20, seed = 7 } = {}) {
  const rnd = rng(seed), s = onAttractor(), lines = [], per = Math.round(1 / dt), mean = new Array(T + 1).fill(0);
  for (let c = 0; c < C; c++) {
    for (let i = 0; i < 750; i++) lorenzStep(s, dt);           // move on 15 time units, to a new part of the butterfly
    const P = ball(s, M, r0, rnd), ln = [];
    for (let i = 0; i <= T * per; i++) {
      if (i % per === 0) { const v = Math.log(spreadOf(P)); ln.push(v); mean[i / per] += v / C; }
      for (const p of P) lorenzStep(p, dt);
    }
    lines.push(ln);
  }
  return { lines, mean, r0, T };
}
// One cloud to draw: a frame every 2 steps (0.04 time units) of every point, plus the size at each frame.
export function cloudFilm({ M = 150, r0 = 1e-4, dt = 0.02, T = 20, seed = 11 } = {}) {
  const rnd = rng(seed), s = onAttractor(), per = 2;
  for (let i = 0; i < 300; i++) lorenzStep(s, dt);
  const P = ball(s, M, r0, rnd), off = P.map((p) => (p[0] - s[0]) / r0), frames = [], size = [];
  for (let i = 0; i <= Math.round(T / dt); i++) {
    if (i % per === 0) { frames.push(P.map((p) => p.slice())); size.push(spreadOf(P)); }
    for (const p of P) lorenzStep(p, dt);
  }
  return { frames, size, off, dtFrame: per * dt, T, r0 };
}
// The outline of the butterfly: one long path, for a faint backdrop.
export function butterflyPath(T = 60, dt = 0.02) {
  const s = onAttractor(), out = [];
  for (let i = 0; i < T / dt; i++) { lorenzStep(s, dt); out.push([s[0], s[2]]); }
  return out;
}
// Time for two neighbours d0 apart to be 1 apart, averaged over `starts` different places on the butterfly. Both obey the same rule.
export function horizon(d0, { starts = 30, dt = 0.02, tMax = 80 } = {}) {
  let total = 0;
  const a = onAttractor();
  for (let j = 0; j < starts; j++) {
    for (let i = 0; i < 500; i++) lorenzStep(a, dt);            // move on 10 time units: a new place on the butterfly each time
    const b = [a[0] + d0, a[1], a[2]];
    let t = 0; const c = a.slice();
    while (t < tMax) { lorenzStep(c, dt); lorenzStep(b, dt); t += dt; if (Math.hypot(b[0] - c[0], b[1] - c[1], b[2] - c[2]) >= 1) break; }
    total += t;
  }
  return total / starts;
}
// All three Lyapunov exponents of the Lorenz system, by following three tiny arrows along the path, keeping them at right angles and
// at unit length (Gram–Schmidt), and averaging the log of how much each was stretched. Used by the tests; the sketch quotes the results.
export function lorenzSpectrum(T = 1000, dt = 0.01, every = 10) {
  const s = onAttractor();
  let u = [...s, 1, 0, 0, 0, 1, 0, 0, 0, 1];
  const field = (w) => {
    const [x, y, z] = w, J = [[-SIGMA, SIGMA, 0], [RHO - z, -1, -x], [y, x, -BETA]];
    const out = [SIGMA * (y - x), x * (RHO - z) - y, x * y - BETA * z];
    for (let c = 0; c < 3; c++) { const v = w.slice(3 + 3 * c, 6 + 3 * c); for (let i = 0; i < 3; i++) out.push(J[i][0] * v[0] + J[i][1] * v[1] + J[i][2] * v[2]); }
    return out;
  };
  const lin = (a, b, k) => a.map((v, i) => v + k * b[i]);
  const step = (w) => {
    const k1 = field(w), k2 = field(lin(w, k1, dt / 2)), k3 = field(lin(w, k2, dt / 2)), k4 = field(lin(w, k3, dt));
    return w.map((v, i) => v + (dt / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]));
  };
  const sums = [0, 0, 0], n = Math.round(T / dt);
  for (let i = 1; i <= n; i++) {
    u = step(u);
    if (i % every) continue;
    const Q = [];
    for (let c = 0; c < 3; c++) {
      let w = u.slice(3 + 3 * c, 6 + 3 * c);
      for (const q of Q) { const d = w[0] * q[0] + w[1] * q[1] + w[2] * q[2]; w = lin(w, q, -d); }
      const len = Math.hypot(...w); sums[c] += Math.log(len); Q.push(w.map((v) => v / len));
    }
    u = [...u.slice(0, 3), ...Q[0], ...Q[1], ...Q[2]];
  }
  return sums.map((v) => v / T);
}
// The long-run values (checked by tests/lyapunovExponents.test.mjs: runs of 1000 and 20000 time units agree to within 0.01).
export const LORENZ_L1 = 0.906, LORENZ_L3 = -14.57;

// ---- data the views draw -----------------------------------------------------------------------------------------------
const TAU = Math.PI * 2;
const CASES1 = [
  { r: 4, d0: 1e-4, win: [0, 8], exact: exactChaotic, name: 'r = 4' },
  { r: 2.8, d0: 1e-4, win: [10, 20], exact: exactSteady(2.8), name: 'r = 2.8' },
];
const STEPS1 = 30;
const PAIRS = CASES1.map((c) => ({ ...c, ...pairs(c.r, c.d0, 60, STEPS1) }));
// the two orbits drawn on top: start 0.2 and 0.2001
const orbit = (r, x0, n) => { const o = [x0]; for (let i = 0; i < n; i++) o.push(logistic(r, o[i])); return o; };
const ORBITS = CASES1.map((c) => ({ a: orbit(c.r, 0.2, STEPS1), b: orbit(c.r, 0.2 + c.d0, STEPS1) }));

const STEPS2 = 80;
const CASES2 = [
  { r: 4, text: 'full chaos', long: exactChaotic },
  { r: 2.8, text: 'a steady population', long: exactSteady(2.8) },
  { r: 3.2, text: 'a two-year cycle', long: exactTwoCycle(3.2) },
].map((c) => ({ ...c, ...stretchRun(c.r, 0.2, STEPS2) }));

// λ against r, 2.5 … 4, and the orbit's shape under it
const R0 = 2.5, R1 = 4;
let sweepMemo = null;
export function sweepData() {
  if (!sweepMemo) {
    sweepMemo = {
      curve: Array.from({ length: 601 }, (_, i) => { const r = R0 + ((R1 - R0) * i) / 600; return { r, l: lyapunovMap(r, 3000, 500) }; }),
      strip: Array.from({ length: 300 }, (_, i) => {
        const r = R0 + ((R1 - R0) * (i + 0.5)) / 300; let x = 0.3;
        for (let k = 0; k < 500; k++) x = logistic(r, x);
        const pts = []; for (let k = 0; k < 40; k++) { x = logistic(r, x); pts.push(x); }
        return { r, pts };
      }),
    };
  }
  return sweepMemo;
}
export const R_CHAOS = 3.5699456;           // where the period doublings pile up (a known number: see docs/wiki/logistic-map.md)
const R_OPTIONS = [0, 2.8, 3.2, 3.5, 3.83, 3.9, 4];
const R_LABELS = ['sweep r automatically', 'r = 2.8 (settles)', 'r = 3.2 (two-year cycle)', 'r = 3.5 (four-year cycle)', 'r = 3.83 (three-year window)', 'r = 3.9 (chaos)', 'r = 4 (full chaos)'];

// The Lorenz data is worked out once, the first time it is needed (about a quarter of a second).
let lorenzMemo = null;
export function lorenzData() {
  if (!lorenzMemo) lorenzMemo = { stats: cloudStats(), film: cloudFilm(), shape: butterflyPath() };
  return lorenzMemo;
}
export const HORIZON_KS = [2, 4, 6, 8, 10, 12];
let horizonMemo = null;
export function horizonData() {
  if (!horizonMemo) horizonMemo = HORIZON_KS.map((k) => ({ k, d0: 10 ** -k, measured: horizon(10 ** -k), formula: Math.log(10 ** k) / LORENZ_L1 }));
  return horizonMemo;
}

// see docs/wiki/motion-and-latex.md (the equation in the corner is built from LIVE, which each view fills in)
// ---- timing and shared state --------------------------------------------------------------------------------------------
const VIEWS = ['two neighbours', 'the stretch factor', 'the map of λ', 'a cloud of futures', 'how far ahead'];
const SHOW = ['cycle through all five', ...VIEWS];
const EPISODE = 24;
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const lerp = (a, b, e) => a + (b - a) * e;
export const ramp = (s, a, b) => { const k = clamp01((s - a) / (b - a)); return k * k * (3 - 2 * k); };
const CYAN = '#6ee7ff', GOLD = '#ffd54a', PINK = '#ff7ab8', MINT = '#7dffb0', RED = '#ff6b6b', DIM = 'rgba(200,210,230,0.55)', WHITE = 'rgba(235,240,250,0.92)';
const LIVE = { view: 0, r: 4, lam: NaN, exact: NaN, avg: NaN, long: NaN, lnSize: NaN, t: 0, T: NaN, d0k: 0, step: 0 };
const sgn = (n) => String(n).replace('-', '−');
const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
// a size in plain words: 0.013, or 3×10⁻⁴ when tiny
export function sci(v) {
  if (!Number.isFinite(v) || v === 0) return '0';
  if (v >= 0.01) return v >= 100 ? String(Math.round(v)) : String(Number(v.toPrecision(2)));
  const e = Math.floor(Math.log10(v)), m = v / 10 ** e;
  const mm = Math.round(m) === 10 ? '1' : String(Math.round(m)), ee = Math.round(m) === 10 ? e + 1 : e;
  return `${mm}×10${[...String(ee)].map((c) => SUP[c]).join('')}`;
}
const powTen = (k) => `10${[...`-${k}`].map((c) => SUP[c]).join('')}`;
const num = (hl, v, d) => (Number.isFinite(v) ? hl(v, d) : '\\ldots');

export default {
  name: 'Lyapunov Exponents: How Fast Neighbours Part',
  description:
    'Start two copies of a system a hair apart and watch the gap. If it grows like e^(λt), λ is the Lyapunov exponent: positive means chaos, negative means settling. ' +
    'The logistic map at r = 4 doubles every gap each step (λ = ln 2 = 0.693) and at r = 2.8 shrinks it (λ = ln 0.8 = −0.223). λ is the average of ln|slope|, and it turns positive at r ≈ 3.57. ' +
    'A cloud of starting points on the Lorenz butterfly stretches into a thread (λ ≈ 0.9 per time unit), which is why making a measurement 10 times better buys only 2.5 more time units of forecast.',
  tags: ['lyapunov exponent', 'lyapunov exponents', 'chaos', 'sensitive dependence', 'butterfly effect', 'logistic map', 'lorenz', 'predictability', 'dynamical systems', 'forecast horizon', 'divergence', 'stability'],
  category: 'Chaos',
  mode: '3d',

  motion(t, params) {
    const pinned = Math.round(params?.show ?? 0), ep = Math.floor(t / EPISODE);
    return { view: pinned ? pinned - 1 : ep % VIEWS.length, s: (t % EPISODE) / EPISODE, ep, t, pin: R_OPTIONS[Math.round(params?.knob ?? 0)] ?? 0 };
  },

  latex: (params, hl) => {
    const L = LIVE;
    switch (VIEWS[L.view]) {
      case 'two neighbours':
        return `\\delta_n \\approx \\delta_0\\, e^{\\lambda n}, \\quad x_{n+1} = ${hl(L.r, 1)}\\, x_n (1 - x_n) \\\\ \\lambda_{\\text{measured}} = ${num(hl, L.lam, 3)}, \\quad \\lambda_{\\text{exact}} = ${hl(L.exact, 3)} \\\\ ${caption(L.exact > 0 ? 'Each step multiplies the gap by about 2.' : 'Each step multiplies the gap by about 0.8.')}`;
      case 'the stretch factor':
        return `\\lambda = \\text{average of } \\ln\\lvert f'(x_n)\\rvert, \\quad f'(x) = r(1 - 2x) \\\\ \\text{so far: } ${num(hl, L.avg, 3)} \\ \\to\\ ${hl(L.long, 3)} \\\\ ${caption('Slope above 1 stretches a gap, below 1 squeezes it.')}`;
      case 'the map of λ':
        return `\\lambda(r) = \\lim_{N\\to\\infty} \\tfrac{1}{N}\\sum \\ln\\lvert r(1 - 2x_n)\\rvert \\\\ r = ${hl(L.r, 3)}: \\ \\lambda = ${hl(L.lam, 3)} \\\\ ${caption(L.lam > 0.005 ? 'Positive: neighbours part. Chaos.' : L.lam < -0.005 ? 'Negative: neighbours come together. It settles.' : 'About zero: on the edge.')}`;
      case 'a cloud of futures':
        return `\\delta(t) \\approx \\delta_0\\, e^{\\lambda t}, \\quad \\lambda \\approx ${hl(LORENZ_L1, 2)} \\\\ t = ${hl(L.t, 1)}: \\ \\ln(\\text{size}) = ${hl(L.lnSize, 1)} \\\\ ${caption('Lorenz system: the cloud stretches, then fills the butterfly.')}`;
      default:
        return `T \\approx \\frac{1}{\\lambda}\\ln\\frac{1}{\\delta_0}, \\quad \\frac{1}{\\lambda} = ${hl(1 / LORENZ_L1, 2)} \\\\ \\delta_0 = 10^{-${hl(L.d0k, 0)}}: \\ T = ${num(hl, L.T, 1)} \\\\ ${caption('Ten times better data buys about 2.5 more time units.')}`;
    }
  },

  params: {
    show: { value: 0, min: 0, max: SHOW.length - 1, step: 1, options: SHOW },
    knob: { value: 0, min: 0, max: R_LABELS.length - 1, step: 1, options: R_LABELS },
    speed: { value: 1, min: 0, max: 3 },
  },

  setup(ctx) {
    lorenzData(); horizonData(); sweepData();
    return { stage: createStage(ctx, { glow: 0.7 }) };
  },

  update(ctx, state) {
    const st = state.stage, { g } = st.begin(ctx);
    const m = ctx.motion, a = st.area;
    LIVE.view = m.view;
    const { head, body } = split(a);
    [neighboursView, stretchView, mapView, cloudView, horizonView][m.view](g, st, head, body, m.s, m);
    st.end();
  },

  dispose(ctx, state) {
    state.stage.dispose();
  },
};

// ---- drawing helpers ------------------------------------------------------------------------------------------------------
// drawn on the 2D stage (see docs/wiki/stage-2d.md)
function split(a) {
  const hh = a.h * 0.17;
  return { head: { x: a.x, y: a.y, w: a.w, h: hh }, body: { x: a.x, y: a.y + hh, w: a.w, h: a.h - hh } };
}
// Words at the top, line by line. A line too long for the screen is shrunk a little to fit; if it would have to shrink a lot (a phone),
// it is wrapped onto a second line instead, so it stays readable.
function words(g, st, head, lines) {
  g.textAlign = 'left'; g.textBaseline = 'top';
  const maxW = head.w * 0.94, k = Math.max(0.75, Math.min(1.4, st.h / 800));
  let y = head.y;
  lines.forEach(([text, color, weight], i) => {
    let px = i === 0 ? 17 : 15;
    g.font = st.font(px, weight || '');
    const wide = g.measureText(text).width;
    g.fillStyle = color;
    if (wide <= maxW) { g.fillText(text, head.x, y); y += px * 1.45 * k; return; }
    if (maxW / wide >= 0.8) { px *= maxW / wide; g.font = st.font(px, weight || ''); g.fillText(text, head.x, y); y += px * 1.45 * k; return; }
    px *= 0.82; g.font = st.font(px, weight || '');
    let row = '';
    for (const w of text.split(' ')) {
      const tryRow = row ? `${row} ${w}` : w;
      if (g.measureText(tryRow).width > maxW && row) { g.fillText(row, head.x, y); y += px * 1.3 * k; row = w; } else row = tryRow;
    }
    g.fillText(row, head.x, y); y += px * 1.45 * k;
  });
  g.textBaseline = 'alphabetic';
}
function fit(g, st, text, x, y, maxW, px, color, align = 'left', weight = '600') {
  g.font = st.font(px, weight);
  const w = g.measureText(text).width;
  if (w > maxW) g.font = st.font(px * (maxW / w), weight);
  g.fillStyle = color; g.textAlign = align; g.fillText(text, x, y);
}
// A chart frame: returns X(value), Y(value) that turn data values into pixels, and draws the axes and tick labels.
// opts: { x: [lo, hi], y: [lo, hi], xt: [[value, label] …], yt: [[value, label] …], px }
function chart(g, st, box, o) {
  const X = (v) => box.x + ((v - o.x[0]) / (o.x[1] - o.x[0])) * box.w, Y = (v) => box.y + box.h - ((v - o.y[0]) / (o.y[1] - o.y[0])) * box.h;
  g.lineWidth = 1; g.strokeStyle = 'rgba(200,210,230,0.18)'; g.font = st.font(o.px, '600'); g.fillStyle = DIM;
  g.textAlign = 'right'; g.textBaseline = 'middle';
  for (const [v, label] of o.yt || []) { g.beginPath(); g.moveTo(box.x, Y(v)); g.lineTo(box.x + box.w, Y(v)); g.stroke(); g.fillText(label, box.x - 4, Y(v)); }
  g.textAlign = 'center'; g.textBaseline = 'top';
  for (const [v, label] of o.xt || []) { g.beginPath(); g.moveTo(X(v), box.y); g.lineTo(X(v), box.y + box.h); g.stroke(); g.fillText(label, X(v), box.y + box.h + 3); }
  g.strokeStyle = 'rgba(200,210,230,0.45)'; g.beginPath(); g.moveTo(box.x, box.y); g.lineTo(box.x, box.y + box.h); g.lineTo(box.x + box.w, box.y + box.h); g.stroke();
  g.textBaseline = 'alphabetic';
  if (o.title) fit(g, st, o.title, box.x + 4, box.y - o.px * 0.9, box.w - 4, o.px, DIM);
  return { X, Y };
}
const polyline = (g, pts, color, width, glow = 0) => {
  if (pts.length < 2) return;
  g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.strokeStyle = color; g.lineWidth = width; g.lineJoin = 'round'; g.shadowColor = color; g.shadowBlur = glow; g.stroke(); g.shadowBlur = 0;
};
const dashed = (g, x0, y0, x1, y1, color, width = 1.6) => { g.setLineDash([6, 5]); polyline(g, [[x0, y0], [x1, y1]], color, width); g.setLineDash([]); };
const dot = (g, x, y, r, color, glow = 12) => { g.fillStyle = color; g.shadowColor = color; g.shadowBlur = glow; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.shadowBlur = 0; };
// gap values the log charts label: 1, 0.01, 0.0001 …
const gapTicks = (lo) => { const out = []; for (let i = 0; -i * 2 * Math.LN10 >= lo; i++) out.push([-i * 2 * Math.LN10, i === 0 ? '1' : String(10 ** (-2 * i))]); return out; };

// ---- view 1: two neighbours --------------------------------------------------------------------------------------------------
// see docs/wiki/lyapunov-exponents.md ("Two neighbours")
// Top: two orbits of the logistic map from 0.2 and 0.2001, drawn step by step: they ride together, then part. Bottom: 60 pairs of
// neighbours, each 0.0001 apart at the start, the log of the gap against the step (faint lines), and their average (bright). A gap
// that grows by a fixed factor every step makes a straight line on a log chart, and the line's steepness is λ.
function neighboursView(g, st, head, body, s) {
  const k = s < 0.5 ? 0 : 1, u = (s - 0.5 * k) / 0.5, C = PAIRS[k], O = ORBITS[k];
  const n = Math.min(STEPS1, Math.floor(STEPS1 * clamp01((u - 0.05) / 0.72) + 1e-9));
  const [wa, wb] = C.win, got = n >= wb, lam = got ? rate(C.mean, wa, wb) : NaN;
  LIVE.r = C.r; LIVE.lam = lam; LIVE.exact = C.exact;
  const px = Math.min(14, body.w / 28), pad = px * 5.6, w = body.w - pad - 4;
  const topBox = { x: body.x + pad, y: body.y + px * 2, w, h: body.h * 0.29 };
  const botBox = { x: body.x + pad, y: body.y + body.h * 0.46, w, h: body.h * 0.43 };
  // top: the two orbits
  const T = chart(g, st, topBox, { x: [0, STEPS1], y: [0, 1], xt: [], yt: [[0, '0'], [1, '1']], px, title: 'value of x at each step (two starts, 0.2 and 0.2001)' });
  const pa = O.a.slice(0, n + 1).map((v, i) => [T.X(i), T.Y(v)]), pb = O.b.slice(0, n + 1).map((v, i) => [T.X(i), T.Y(v)]);
  polyline(g, pa, CYAN, 1.8, 6); polyline(g, pb, PINK, 1.8, 6);
  pa.forEach(([x, y]) => dot(g, x, y, 2.4, CYAN, 4)); pb.forEach(([x, y]) => dot(g, x, y, 2.4, PINK, 4));
  // bottom: the gaps
  const yLo = -17.5, yHi = 0.5;
  const B = chart(g, st, botBox, { x: [0, STEPS1], y: [yLo, yHi], xt: [0, 5, 10, 15, 20, 25, 30].map((v) => [v, String(v)]), yt: gapTicks(yLo), px, title: 'gap between the two neighbours (log scale)' });
  g.fillStyle = DIM; g.textAlign = 'right'; g.fillText('step', botBox.x + botBox.w, botBox.y + botBox.h + px * 2.1);
  // the window where the slope is measured
  g.fillStyle = 'rgba(255,213,74,0.08)'; g.fillRect(B.X(wa), botBox.y, B.X(wb) - B.X(wa), botBox.h);
  // the guide: ln d0 + λ_exact × n, until the gap is as big as the picture
  const lnd0 = Math.log(C.d0), nEnd = C.exact > 0 ? Math.min(STEPS1, (0 - lnd0) / C.exact) : STEPS1;
  for (const ln of C.lines) polyline(g, ln.slice(0, n + 1).map((v, i) => [B.X(i), B.Y(Math.max(yLo, v))]), 'rgba(110,231,255,0.2)', 1);
  polyline(g, C.mean.slice(0, n + 1).map((v, i) => [B.X(i), B.Y(Math.max(yLo, v))]), MINT, 3.2, 12);
  dashed(g, B.X(0), B.Y(lnd0), B.X(nEnd), B.Y(lnd0 + C.exact * nEnd), GOLD, 2);
  if (n > 0) dot(g, B.X(n), B.Y(C.mean[n]), 5, '#fff', 14);
  fit(g, st, got ? `bright line's slope over the shaded stretch: ${sgn(lam.toFixed(3))} per step   (exact ${sgn(C.exact.toFixed(3))})` : 'measuring the slope of the bright line over the shaded stretch…', body.x + body.w / 2, body.y + body.h - px * 0.4, body.w * 0.94, px * 1.1, got ? MINT : DIM, 'center', '700');
  const gap = Math.abs(O.b[n] - O.a[n]);
  words(g, st, head, [
    [C.r === 4 ? `the rule x → 4x(1 − x), from 0.2 and 0.2001. Step ${n}: they are ${sci(gap)} apart` : `the same rule with a gentler knob, r = 2.8. Step ${n}: they are ${sci(gap)} apart`, GOLD, '700'],
    [C.r === 4 ? 'each step multiplies the gap by about 2 (exactly: e^0.693). After about 13 steps it is as big as the picture' : 'each step multiplies the gap by about 0.8 (e^−0.223): the two starts fall together', DIM],
  ]);
}

// ---- view 2: the stretch factor --------------------------------------------------------------------------------------------------
// see docs/wiki/lyapunov-exponents.md ("Where the number comes from")
// One orbit. At each step the slope of the rule at that spot is how much a tiny gap is multiplied; its log goes in a bar (up: stretch,
// down: squeeze). The running average of those bars is the Lyapunov exponent. The little picture at the left shows the rule's curve
// and the tangent line (slope) at the orbit's present position.
function stretchView(g, st, head, body, s) {
  const k = Math.min(CASES2.length - 1, Math.floor(s * CASES2.length)), u = s * CASES2.length - k, C = CASES2[k];
  const n = Math.min(STEPS2, Math.floor(STEPS2 * clamp01((u - 0.04) / 0.8) + 1e-9));
  const x = C.xs[n], sl = slope(C.r, x), lnS = lnAbs(sl), avg = n > 0 ? C.avg[n - 1] : NaN;
  LIVE.r = C.r; LIVE.avg = avg; LIVE.long = C.long;
  const px = Math.min(14, body.w / 28), insetS = Math.min(body.w * 0.4, body.h * 0.4);
  const ins = { x: body.x + px * 1.5, y: body.y + px * 1.2, w: insetS, h: insetS };
  // the rule's curve and its tangent
  g.strokeStyle = 'rgba(200,210,230,0.45)'; g.lineWidth = 1; g.strokeRect(ins.x, ins.y, ins.w, ins.h);
  const IX = (v) => ins.x + v * ins.w, IY = (v) => ins.y + ins.h - v * ins.h;
  dashed(g, IX(0), IY(0), IX(1), IY(1), 'rgba(200,210,230,0.3)', 1);
  polyline(g, Array.from({ length: 61 }, (_, i) => [IX(i / 60), IY(logistic(C.r, i / 60))]), CYAN, 2.2, 6);
  g.save(); g.beginPath(); g.rect(ins.x, ins.y, ins.w, ins.h); g.clip();
  const y0 = logistic(C.r, x);
  polyline(g, [[IX(x - 0.3), IY(y0 - 0.3 * sl)], [IX(x + 0.3), IY(y0 + 0.3 * sl)]], Math.abs(sl) > 1 ? PINK : MINT, 2.6, 10);
  g.restore();
  dot(g, IX(x), IY(y0), 5, '#fff', 14);
  g.font = st.font(px, '600'); g.fillStyle = DIM; g.textAlign = 'center'; g.fillText('the rule: x → r·x(1 − x)', ins.x + ins.w / 2, ins.y + ins.h + px * 1.3);
  // the numbers beside it
  const tx = ins.x + ins.w + px * 1.2, tw = body.x + body.w - tx;
  g.textAlign = 'left';
  fit(g, st, `step ${n}:  x = ${x.toFixed(3)}`, tx, ins.y + px * 1.1, tw, px * 1.15, WHITE);
  fit(g, st, `slope = ${sgn(sl.toFixed(2))}`, tx, ins.y + px * 2.9, tw, px * 1.15, Math.abs(sl) > 1 ? PINK : MINT);
  fit(g, st, Math.abs(sl) > 1 ? `a gap is stretched ×${Math.abs(sl).toFixed(2)}` : `a gap is squeezed to ×${Math.abs(sl).toFixed(2)}`, tx, ins.y + px * 4.7, tw, px * 1.05, Math.abs(sl) > 1 ? PINK : MINT);
  fit(g, st, `ln ${Math.abs(sl).toFixed(2)} = ${sgn(lnS.toFixed(2))}`, tx, ins.y + px * 6.4, tw, px * 1.05, GOLD, 'left', '700');
  // the bars and their running average
  const box = { x: body.x + px * 2.6, y: ins.y + ins.h + px * 4.6, w: body.w - px * 3, h: body.y + body.h - (ins.y + ins.h + px * 4.6) - px * 2.4 };
  const yLo = -3, yHi = 1.6;
  const B = chart(g, st, box, { x: [0, STEPS2], y: [yLo, yHi], xt: [0, 20, 40, 60, 80].map((v) => [v, String(v)]), yt: [[-2, '−2'], [0, '0'], [1, '1']], px, title: 'ln of the stretch at each step, and its running average' });
  const bw = Math.max(1, box.w / STEPS2 - 1);
  for (let i = 0; i < n; i++) {
    const v = Math.max(yLo, Math.min(yHi, C.ls[i]));
    g.fillStyle = C.ls[i] > 0 ? 'rgba(255,122,184,0.55)' : 'rgba(110,231,255,0.55)';
    g.fillRect(B.X(i) + 0.5, Math.min(B.Y(0), B.Y(v)), bw, Math.abs(B.Y(v) - B.Y(0)));
  }
  dashed(g, B.X(0), B.Y(C.long), B.X(STEPS2), B.Y(C.long), GOLD);
  g.fillStyle = GOLD; g.textAlign = 'right'; g.fillText(`long-run value ${sgn(C.long.toFixed(3))}`, box.x + box.w - 2, B.Y(C.long) + (C.long > 0 ? -5 : px * 1.3));
  polyline(g, C.avg.slice(0, n).map((v, i) => [B.X(i + 0.5), B.Y(v)]), MINT, 3, 10);
  if (n > 0) dot(g, B.X(n - 0.5), B.Y(C.avg[n - 1]), 5, '#fff', 12);
  g.textAlign = 'right'; g.fillStyle = DIM; g.fillText('step', box.x + box.w, box.y + box.h + px * 2.1);
  words(g, st, head, [
    [`r = ${C.r}, ${C.text}: the slope is the stretch a tiny gap gets in one step`, GOLD, '700'],
    [n > 0 ? `average of ln(stretch) over ${n} step${n === 1 ? '' : 's'}: ${sgn(avg.toFixed(3))}, heading for ${sgn(C.long.toFixed(3))}` : 'pink bars: stretching. blue bars: squeezing. The average of the bars is λ', DIM],
  ]);
}

// ---- view 3: the map of λ ----------------------------------------------------------------------------------------------------------
// see docs/wiki/lyapunov-exponents.md ("The map of λ") and docs/wiki/logistic-map.md
// λ for every r from 2.5 to 4. Above zero (pink): chaos. Below (blue): the orbit settles. Under it, the orbit's own picture, the
// bifurcation diagram, so you can see where each stretch of the curve comes from.
function mapView(g, st, head, body, s, m) {
  const { curve: SWEEP, strip: STRIP } = sweepData();
  const r = m.pin ? m.pin : R0 + (R1 - R0) * clamp01((s - 0.04) / 0.86);
  const lam = lyapunovMap(r, 4800, 600);       // 4800 is a whole number of cycles of length 1, 2, 3, 4, 5, 6, 8
  LIVE.r = r; LIVE.lam = lam;
  const px = Math.min(14, body.w / 28), pad = px * 2.6;
  const top = { x: body.x + pad, y: body.y + px * 2, w: body.w - pad - 4, h: body.h * 0.48 };
  const bot = { x: top.x, y: top.y + top.h + px * 3, w: top.w, h: body.y + body.h - (top.y + top.h + px * 3) - px * 1.8 };
  const yLo = -1.5, yHi = 1.0;
  const A = chart(g, st, top, { x: [R0, R1], y: [yLo, yHi], xt: [], yt: [[-1, '−1'], [0, '0'], [0.693, '0.69']], px, title: 'λ against r (it dives off the bottom where the slope is exactly 0)' });
  const cw = top.w / 600 + 0.6;
  for (const { r: rr, l } of SWEEP) {
    const lc = Math.max(yLo, Math.min(yHi, l)), x = A.X(rr), y0 = A.Y(0), y1 = A.Y(lc);
    g.fillStyle = l > 0 ? 'rgba(255,122,184,0.35)' : 'rgba(110,231,255,0.28)';
    g.fillRect(x, Math.min(y0, y1), cw, Math.abs(y1 - y0));
  }
  polyline(g, SWEEP.map(({ r: rr, l }) => [A.X(rr), A.Y(Math.max(yLo, Math.min(yHi, l)))]), WHITE, 1.4);
  g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(top.x, A.Y(0)); g.lineTo(top.x + top.w, A.Y(0)); g.stroke();
  // landmarks
  dashed(g, A.X(R_CHAOS), top.y, A.X(R_CHAOS), top.y + top.h, 'rgba(255,213,74,0.6)', 1.2);
  g.fillStyle = GOLD; g.textAlign = 'right'; g.fillText('chaos begins ≈ 3.57', A.X(R_CHAOS) - 4, top.y + px * 1.2);
  g.textAlign = 'right'; g.fillStyle = PINK; g.fillText('ln 2 at r = 4', top.x + top.w - 2, A.Y(Math.LN2) - 4);
  g.fillStyle = CYAN; g.textAlign = 'left'; g.fillText('settles', top.x + 6, A.Y(-0.4));
  // the orbit strip
  g.fillStyle = DIM; g.textAlign = 'left'; g.fillText('where the orbit lives (long-run values of x)', bot.x + 4, bot.y - px * 0.9);
  g.strokeStyle = 'rgba(200,210,230,0.45)'; g.strokeRect(bot.x, bot.y, bot.w, bot.h);
  g.fillStyle = 'rgba(190,225,255,0.55)'; g.beginPath();
  const colW = bot.w / STRIP.length;
  for (const { r: rr, pts } of STRIP) for (const v of pts) g.rect(bot.x + ((rr - R0) / (R1 - R0)) * bot.w - colW / 2, bot.y + bot.h - v * bot.h, Math.max(1, colW), 1.3);
  g.fill();
  g.textAlign = 'center'; g.textBaseline = 'top'; g.fillStyle = DIM;
  for (const v of [2.5, 3, 3.5, 4]) g.fillText(String(v), A.X(v), bot.y + bot.h + 3);
  g.textBaseline = 'alphabetic'; g.textAlign = 'right'; g.fillText('r', bot.x + bot.w, bot.y + bot.h + px * 2.9);
  // the marker
  const mx = A.X(r);
  g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(mx, top.y); g.lineTo(mx, bot.y + bot.h); g.stroke();
  dot(g, mx, A.Y(Math.max(yLo, Math.min(yHi, lam))), 6, lam > 0 ? PINK : CYAN, 16);
  words(g, st, head, [
    [`r = ${r.toFixed(3)}: λ = ${sgn(lam.toFixed(3))}. ${lam > 0.01 ? 'Neighbours part: chaos' : lam < -0.01 ? 'Neighbours come together: it settles' : 'On the edge between the two'}`, lam > 0.01 ? PINK : lam < -0.01 ? CYAN : GOLD, '700'],
    ['one value, then 2, 4, 8 … (λ < 0, touching 0 at each split); from about 3.57 mostly chaos, with calm windows (3.83: three values)', DIM],
  ]);
}

// ---- view 4: a cloud of futures --------------------------------------------------------------------------------------------------------
// see docs/wiki/lorenz-system.md and docs/wiki/lyapunov-exponents.md ("A cloud of futures")
// 150 starting points inside a ball 0.0002 wide on the Lorenz butterfly, all run forward. Left: the whole butterfly with the cloud
// (too small to see at first). Right: a microscope that keeps the cloud filling its box. Bottom: log of the cloud's size against time:
// faint lines are 16 other clouds from other parts of the butterfly, bright line their average, dashed gold e^(0.906 t).
function cloudView(g, st, head, body, s) {
  const { stats, film, shape } = lorenzData();
  const tShow = film.T * clamp01((s - 0.04) / 0.76), fi = tShow / film.dtFrame, i0 = Math.min(film.frames.length - 2, Math.floor(fi)), f = fi - i0;
  const A = film.frames[i0], Bf = film.frames[i0 + 1];
  const P = A.map((p, i) => [lerp(p[0], Bf[i][0], f), lerp(p[1], Bf[i][1], f), lerp(p[2], Bf[i][2], f)]);
  const size = Math.exp(lerp(Math.log(film.size[i0]), Math.log(film.size[i0 + 1]), f));
  const c = [0, 1, 2].map((a) => P.reduce((q, p) => q + p[a], 0) / P.length);
  LIVE.t = tShow; LIVE.lnSize = Math.log(size);
  const px = Math.min(14, body.w / 28), gap = px * 0.8;
  const panelH = body.h * 0.46, panelW = (body.w - gap) / 2;
  const L = { x: body.x, y: body.y + px * 1.6, w: panelW, h: panelH - px * 1.6 }, Rr = { x: body.x + panelW + gap, y: L.y, w: panelW, h: L.h };
  // left: the butterfly, x across and z up
  g.strokeStyle = 'rgba(200,210,230,0.3)'; g.lineWidth = 1; g.strokeRect(L.x, L.y, L.w, L.h); g.strokeRect(Rr.x, Rr.y, Rr.w, Rr.h);
  const sx = L.w / 46, sz = L.h / 52, LX = (v) => L.x + L.w / 2 + v * sx, LZ = (v) => L.y + L.h - 2 - v * sz;
  g.beginPath(); shape.forEach(([x, z], i) => (i ? g.lineTo(LX(x), LZ(z)) : g.moveTo(LX(x), LZ(z)))); g.strokeStyle = 'rgba(150,170,220,0.2)'; g.lineWidth = 1; g.stroke();
  P.forEach((p, i) => { g.fillStyle = palette(0.12 + 0.76 * (film.off[i] * 0.5 + 0.5)); g.fillRect(LX(p[0]) - 1, LZ(p[2]) - 1, 2.2, 2.2); });
  if (size < 0.3) { g.strokeStyle = GOLD; g.lineWidth = 1.4; g.shadowColor = GOLD; g.shadowBlur = 10; g.beginPath(); g.arc(LX(c[0]), LZ(c[2]), 9, 0, TAU); g.stroke(); g.shadowBlur = 0; }
  fit(g, st, 'the whole butterfly', L.x + 3, L.y - 4, L.w - 4, px, DIM);
  // right: the microscope
  const half = Math.max(2.4 * size, 1e-9), mxs = Rr.w / (2 * half), mzs = Rr.h / (2 * half), sc = Math.min(mxs, mzs);
  g.save(); g.beginPath(); g.rect(Rr.x, Rr.y, Rr.w, Rr.h); g.clip();
  P.forEach((p, i) => { g.fillStyle = palette(0.12 + 0.76 * (film.off[i] * 0.5 + 0.5)); g.shadowColor = g.fillStyle; g.shadowBlur = 4; g.beginPath(); g.arc(Rr.x + Rr.w / 2 + (p[0] - c[0]) * sc, Rr.y + Rr.h / 2 - (p[2] - c[2]) * sc, 2.4, 0, TAU); g.fill(); });
  g.shadowBlur = 0; g.restore();
  g.fillStyle = DIM; fit(g, st, `zoomed: box ${sci(2 * half)} wide`, Rr.x + 3, Rr.y - 4, Rr.w - 4, px, DIM);
  // bottom: log size against time
  const box = { x: body.x + px * 4.8, y: L.y + L.h + px * 3, w: body.w - px * 5.2, h: body.y + body.h - (L.y + L.h + px * 3) - px * 2.2 };
  const yLo = Math.log(film.r0) - 1.2, yHi = 4;
  const C = chart(g, st, box, { x: [0, film.T], y: [yLo, yHi], xt: [0, 5, 10, 15, 20].map((v) => [v, String(v)]), yt: [[-4 * Math.LN10, '0.0001'], [-2 * Math.LN10, '0.01'], [0, '1'], [Math.LN10, '10']], px, title: 'size of the cloud (log scale) against time' });
  g.textAlign = 'right'; g.fillText('time', box.x + box.w, box.y + box.h + px * 2.1);
  const ln0 = stats.mean[0];
  dashed(g, C.X(0), C.Y(ln0), C.X((yHi - ln0) / LORENZ_L1), C.Y(yHi), GOLD);
  const tN = Math.floor(tShow);
  for (const ln of stats.lines) polyline(g, ln.slice(0, tN + 1).map((v, i) => [C.X(i), C.Y(v)]), 'rgba(110,231,255,0.18)', 1);
  const mean = stats.mean.slice(0, tN + 1).map((v, i) => [C.X(i), C.Y(v)]);
  if (tN < film.T) mean.push([C.X(tShow), C.Y(lerp(stats.mean[tN], stats.mean[tN + 1], tShow - tN))]);
  polyline(g, mean, MINT, 3.2, 12);
  polyline(g, film.size.slice(0, i0 + 1).map((v, i) => [C.X(i * film.dtFrame), C.Y(Math.log(v))]).concat([[C.X(tShow), C.Y(Math.log(size))]]), 'rgba(255,255,255,0.8)', 1.6);
  dot(g, C.X(tShow), C.Y(Math.log(size)), 5, '#fff', 14);
  g.fillStyle = WHITE; g.textAlign = 'right'; g.fillText('white: the cloud above', box.x + box.w - 2, box.y + box.h - px * 0.6);
  words(g, st, head, [
    [tShow < 0.3 ? 'a cloud of 150 starting points, all inside a ball 0.0002 wide on the Lorenz butterfly' : `t = ${tShow.toFixed(1)}: the cloud's size (typical distance from its middle) is ${sci(size)} (it began at ${sci(film.size[0])})`, GOLD, '700'],
    [size < 0.003 ? 'the zoomed box keeps shrinking round the cloud. Dashed gold: e^(0.9 t), the Lyapunov growth' : size < 3 ? 'now a thread stretched along the butterfly. Green: the average of 16 clouds; dashed gold: e^(0.9 t)' : 'the cloud is spread over the butterfly: nobody can say where the point is now', DIM],
  ]);
}

// ---- view 5: how far ahead -------------------------------------------------------------------------------------------------------------
// see docs/wiki/lyapunov-exponents.md ("How far ahead can you see?")
// Time until two neighbours (δ₀ apart at the start) are 1 apart, on the Lorenz butterfly. Gold bar: measured (average of 30 starts).
// Cyan tick: the formula ln(1/δ₀)/λ. Every extra factor of 100 in accuracy buys about the same extra time.
function horizonView(g, st, head, body, s) {
  const rows = horizonData(), shown = Math.min(rows.length, Math.floor(rows.length * clamp01((s - 0.03) / 0.82)) + 1);
  const cur = rows[shown - 1], grow = ramp(s * rows.length - (shown - 1), 0, 0.7);
  LIVE.d0k = cur.k; LIVE.T = cur.measured;
  const px = Math.min(15, body.w / 26), lh = Math.min(body.h * 0.105, px * 3.6), x0 = body.x + px * 7.2, wMax = body.w - px * 7.6;
  const scale = wMax / 33, y0 = body.y + px * 2.2;
  g.textBaseline = 'middle'; g.font = st.font(px, '600'); g.fillStyle = DIM; g.textAlign = 'left';
  g.fillText('starting error δ₀', body.x, body.y + px * 0.8);
  g.textAlign = 'right'; g.fillText('time until the error reaches 1', body.x + body.w, body.y + px * 0.8);
  g.strokeStyle = 'rgba(200,210,230,0.18)'; g.lineWidth = 1;
  for (const v of [0, 10, 20, 30]) { g.beginPath(); g.moveTo(x0 + v * scale, y0 - lh * 0.3); g.lineTo(x0 + v * scale, y0 + lh * (rows.length - 0.3)); g.stroke(); g.fillStyle = DIM; g.textAlign = 'center'; g.fillText(String(v), x0 + v * scale, y0 + lh * (rows.length + 0.1)); }
  rows.forEach((row, i) => {
    if (i >= shown) return;
    const y = y0 + lh * (i + 0.5), now = i === shown - 1, len = row.measured * (now ? grow : 1);
    g.fillStyle = now ? GOLD : WHITE; g.textAlign = 'right'; g.font = st.font(px, now ? '800' : '600'); g.fillText(powTen(row.k), x0 - px * 0.6, y);
    g.fillStyle = now ? 'rgba(255,213,74,0.85)' : 'rgba(255,213,74,0.55)'; g.fillRect(x0, y - lh * 0.28, len * scale, lh * 0.56);
    if (!now || grow > 0.95) {
      g.strokeStyle = CYAN; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x0 + row.formula * scale, y - lh * 0.4); g.lineTo(x0 + row.formula * scale, y + lh * 0.4); g.stroke();
      g.fillStyle = now ? GOLD : WHITE; g.textAlign = 'left'; g.font = st.font(px, now ? '800' : '600'); g.fillText(row.measured.toFixed(1), x0 + Math.max(row.measured, row.formula) * scale + px * 0.6, y);
    }
  });
  g.textBaseline = 'alphabetic';
  const step = shown > 1 ? rows[shown - 1].measured - rows[shown - 2].measured : NaN;
  g.font = st.font(px, '600'); g.textAlign = 'left'; g.fillStyle = CYAN; g.fillText('| cyan tick: ln(1/δ₀) ÷ λ', x0, y0 + lh * (rows.length + 1.5));
  fit(g, st, shown > 1 ? `each step down the list is 100 times better, and buys ${step.toFixed(1)} more time (formula: ${(Math.log(100) / LORENZ_L1).toFixed(1)})` : 'one starting error at a time…', body.x + body.w / 2, body.y + body.h - px * 0.4, body.w * 0.95, px * 1.05, MINT, 'center', '700');
  words(g, st, head, [
    [`error ${powTen(cur.k)} at the start: it reaches 1 after about ${cur.measured.toFixed(1)} time units`, GOLD, '700'],
    [`1 ÷ λ = ${(1 / LORENZ_L1).toFixed(2)} time units is the time to grow ×e (about 2.7). 10 times better measurement buys only ${(Math.LN10 / LORENZ_L1).toFixed(1)} more`, DIM],
  ]);
}
