import { createStage } from '../lib/stage2d.js';
import { caption } from '../lib/bit.js';

// Derivatives: Slope at a Moment. A derivative is how fast something is changing right now. Take a graph of
// something against time (distance, say). Over a stretch of time the "average rate" is the slope of the straight
// line joining two points on the graph. Squeeze the stretch smaller and smaller and that line settles on the
// "tangent": the line that just touches the curve. Its slope is the derivative, the rate at one instant.
// The sketch cycles through six views (or pins one with the "show" slider):
//   average to instant   a dropped ball: the average speed over a shrinking gap closes in on 9.8 m/s
//   zoom in              any smooth curve, magnified, becomes a straight line: the tangent
//   slope slides         a wave and the slope of its tangent, drawn as a second graph underneath
//   speedometer          a car's distance against time; the slope is the speedometer, the average is not
//   growth               a population that grows, then levels off: it grows fastest in the middle
//   a corner             |x| has no slope at 0: the two sides disagree, so there is no derivative there
// see docs/wiki/sketches/derivativeSlope.md · docs/wiki/derivative.md

// ---- the functions (exported so tests/derivative.test.mjs can check every number the pages quote) -----------------
// see docs/wiki/derivative.md ("Four things to differentiate")
// Each is a pair: f (the quantity) and d (its derivative, worked out by hand with the usual rules).
const clamp01 = (v) => Math.min(1, Math.max(0, v));

// A ball dropped from rest falls 4.9 t² metres in t seconds (the 4.9 is half of gravity's 9.8 m/s² near the Earth's
// surface, with the air ignored). Its speed is the derivative: 9.8 t.
export const BALL = { f: (t) => 4.9 * t * t, d: (t) => 9.8 * t };

// The sine wave. Its derivative is the cosine: the wave's own shape, shifted a quarter of the way along.
export const WAVE = { f: Math.sin, d: Math.cos };

// A car that sets off, speeds up, and eases to a stop: 600 m in 40 s. u is how far through the trip it is (0 to 1),
// and 3u² − 2u³ is the smooth "ease in, ease out" curve.
export const CAR = {
  L: 600, T: 40,
  f: (t) => 600 * (3 * clamp01(t / 40) ** 2 - 2 * clamp01(t / 40) ** 3),
  d: (t) => (t <= 0 || t >= 40 ? 0 : (6 * 600 * (t / 40) * (1 - t / 40)) / 40),
};

// A population in a dish with room for K = 1000 (a thousand cells) and a growth rate r = 0.5 per hour when it is small
// (a model, not measurements). The "logistic" curve. Its derivative is r P (1 − P / K): growth is proportional to how
// many there are, braked as the dish fills.
export const BUG = {
  K: 1000, r: 0.5, P0: 10,
  f: (t) => 1000 / (1 + ((1000 - 10) / 10) * Math.exp(-0.5 * t)),
  d: (t) => { const P = BUG.f(t); return 0.5 * P * (1 - P / 1000); },
};

// The gap between two points of a graph, and the slope of the straight line through them: the average rate of change.
export const secant = (f, x, h) => (f(x + h) - f(x)) / h;

// ---- timing ------------------------------------------------------------------------------------------------------
const VIEWS = ['average to instant', 'zoom in', 'slope slides', 'speedometer', 'growth', 'a corner'];
const SHOW = ['cycle through all six', ...VIEWS];
const EPISODE = 20;               // seconds per view
const BALL_T0 = 1;                // the instant we ask about, in seconds
const H_START = 1.5, H_END = 0.001;   // the gap starts 1.5 s wide and shrinks to a thousandth of a second
const ZOOM_X0 = 1, W_START = 3, W_END = 0.003;   // the zoom window starts 6 wide and ends 0.006 wide: 1000 times closer
const CORNER_H = [1.5, 0.01];

const LIVE = { view: 0, a: 0, b: 0, c: 0, d: 0 };
const ease = (s) => s * s * (3 - 2 * s);
// how far a shrinking number has got: a geometric slide from `from` to `to`, finished with 20 % of the view to spare
const shrink = (s, from, to) => from * (to / from) ** ease(clamp01((s - 0.06) / 0.74));
export const gapAt = (s) => shrink(s, H_START, H_END);
export const windowAt = (s) => shrink(s, W_START, W_END);

const CYAN = '#6ee7ff', GOLD = '#ffd54a', PINK = '#ff7ab8', MINT = '#7dffb0', RED = '#ff6b6b', DIM = 'rgba(200,210,230,0.55)';

export default {
  name: 'Derivatives: Slope at a Moment',
  description:
    'A derivative is how fast something changes at one instant. A dropped ball’s average speed over a shrinking ' +
    'gap closes in on 9.8 m/s; zoom in on any smooth curve and it turns into its tangent line; the tangent’s ' +
    'slope, drawn as a second graph, is the derivative; a car’s speedometer is not its average speed; a ' +
    'population grows fastest in the middle; and a corner has no slope at all.',
  tags: ['derivative', 'derivatives', 'rate of change', 'slope', 'tangent', 'tangent line', 'secant', 'limit', 'velocity', 'speed', 'growth rate', 'logistic', 'calculus', 'average rate of change'],
  category: 'Calculus',
  mode: '3d',

  // which view, and how far through it (0 to 1)
  motion(t, params) {
    const pinned = Math.round(params?.show ?? 0);
    const ep = Math.floor(t / EPISODE);
    return { view: pinned ? pinned - 1 : ep % VIEWS.length, s: (t % EPISODE) / EPISODE, ep };
  },

  latex: (params, hl) => {
    const L = LIVE, v = VIEWS[L.view];
    const line = {
      'average to instant': `\\frac{s(t_0+h)-s(t_0)}{h} = ${hl(L.a, 3)}\\ \\text{m/s} \\\\ h = ${hl(L.b, 3)}\\ \\text{s} \\\\ ${caption('Average speed over the gap h. As h shrinks it closes in on 9.8.')}`,
      'zoom in': `f'(x_0) = \\lim_{h \\to 0} \\frac{f(x_0+h)-f(x_0)}{h} \\\\ \\text{zoom} \\times ${hl(L.a, 0)} \\\\ ${caption(`Gap between curve and tangent: ${L.b < 0.01 ? L.b.toExponential(1) : L.b.toFixed(3)} of the window’s width.`)}`,
      'slope slides': `\\frac{d}{dx}\\sin x = \\cos x \\\\ x_0 = ${hl(L.a, 2)} \\quad \\text{slope} = ${hl(L.b, 2)} \\\\ ${caption(L.b > 0.05 ? 'Slope above zero: the wave is rising.' : L.b < -0.05 ? 'Slope below zero: the wave is falling.' : 'Slope zero: flat at the top or bottom.')}`,
      speedometer: `v = \\frac{ds}{dt} = ${hl(L.a, 1)}\\ \\text{m/s} \\\\ \\text{average} = \\frac{600\\ \\text{m}}{40\\ \\text{s}} = 15\\ \\text{m/s} \\\\ ${caption('Speedometer: slope now. Average: whole trip.')}`,
      growth: `\\frac{dP}{dt} = rP\\left(1-\\frac{P}{K}\\right) = ${hl(L.a, 1)}\\ \\text{per hour} \\\\ P = ${hl(L.b, 0)} \\\\ ${caption(Math.abs(L.b - 500) < 25 ? 'Half full: the steepest the curve ever gets.' : L.b < 500 ? 'Still early: more cells, faster growth.' : 'Crowded: the dish slows it down.')}`,
      'a corner': `\\frac{|0+h|-|0|}{h} = ${hl(L.a, 0)}\\ (h>0) \\quad ${hl(L.b, 0)}\\ (h<0) \\\\ ${caption('The two sides disagree, however small h gets. No slope at the corner.')}`,
    }[v];
    return `\\begin{aligned}&${line.split(' \\\\ ').join(' \\\\ & ')}\\end{aligned}`;
  },

  params: {
    show: { value: 0, min: 0, max: SHOW.length - 1, step: 1, options: SHOW },
    speed: { value: 1, min: 0, max: 3 },
  },

  setup(ctx) {
    return { stage: createStage(ctx, { glow: 0.7 }) };
  },

  update(ctx, state) {
    const st = state.stage, { g } = st.begin(ctx);
    const m = ctx.motion, a = st.area;
    LIVE.view = m.view;
    const { head, body } = split(a);
    const fn = [averageToInstant, zoomIn, slopeSlides, speedometer, growth, corner][m.view];
    fn(g, st, head, body, m.s);
    st.end();
  },

  dispose(ctx, state) {
    state.stage.dispose();
  },
};

// ---- drawing helpers ----------------------------------------------------------------------------------------------
// drawn on the 2D stage (see docs/wiki/stage-2d.md)
// The clear area is cut into a strip of words at the top and the graphs below.
function split(a) {
  const hh = a.h * 0.17;
  return { head: { x: a.x, y: a.y, w: a.w, h: hh }, body: { x: a.x, y: a.y + hh, w: a.w, h: a.h - hh } };
}
function words(g, st, head, lines) {
  g.textAlign = 'left'; g.textBaseline = 'top';
  lines.forEach(([text, color, weight], i) => {
    let px = i === 0 ? 17 : 15;
    g.font = st.font(px, weight || '');
    const wide = g.measureText(text).width;
    if (wide > head.w) { px *= head.w / wide; g.font = st.font(px, weight || ''); }   // too long for the screen: shrink to fit
    g.fillStyle = color;
    g.fillText(text, head.x, head.y + i * 24 * Math.max(0.75, Math.min(1.4, st.h / 800)));
  });
}

// A graph box: returns X(x) and Y(y), which turn numbers on the graph into pixels. xr and yr are [low, high].
// see docs/wiki/derivative.md ("Reading a graph")
function frame(g, st, box, xr, yr, { xticks = [], yticks = [], xlabel = '', ylabel = '', fmt = String } = {}) {
  const px = 38 * Math.max(0.75, Math.min(1.4, st.h / 800)), py = 14;
  const bx = box.x + px, by = box.y + 4, bw = box.w - px - 6, bh = box.h - py - 18;
  const X = (x) => bx + ((x - xr[0]) / (xr[1] - xr[0])) * bw;
  const Y = (y) => by + bh - ((y - yr[0]) / (yr[1] - yr[0])) * bh;
  g.strokeStyle = 'rgba(160,175,205,0.28)'; g.lineWidth = 1;
  g.strokeRect(bx, by, bw, bh);
  g.font = st.font(12); g.fillStyle = DIM;
  g.textAlign = 'center'; g.textBaseline = 'top';
  for (const t of xticks) { if (!(xlabel && t === xticks[xticks.length - 1])) g.fillText(fmt(t), X(t), by + bh + 3); g.beginPath(); g.moveTo(X(t), by + bh); g.lineTo(X(t), by + bh + 3); g.stroke(); }
  g.textAlign = 'right'; g.textBaseline = 'middle';
  for (const t of yticks) { g.fillText(fmt(t), bx - 5, Y(t)); g.strokeStyle = 'rgba(160,175,205,0.12)'; g.beginPath(); g.moveTo(bx, Y(t)); g.lineTo(bx + bw, Y(t)); g.stroke(); }
  g.textAlign = 'right'; g.textBaseline = 'top'; g.fillText(xlabel, bx + bw, by + bh + 3 + 0);
  g.textAlign = 'left'; g.textBaseline = 'top'; g.fillText(ylabel, bx + 6, by + 3);
  return { X, Y, bx, by, bw, bh, clip() { g.save(); g.beginPath(); g.rect(bx, by, bw, bh); g.clip(); }, unclip() { g.restore(); } };
}
// a curve y = f(x) from xa to xb
function curve(g, ax, f, xa, xb, color, w = 3, n = 260) {
  g.strokeStyle = color; g.lineWidth = w; g.lineJoin = 'round'; g.beginPath();
  for (let i = 0; i <= n; i++) { const x = xa + ((xb - xa) * i) / n; if (i) g.lineTo(ax.X(x), ax.Y(f(x))); else g.moveTo(ax.X(x), ax.Y(f(x))); }
  g.stroke();
}
// the straight line through (x0, y0) with slope m (slope in the graph's own units), from xa to xb
function line(g, ax, x0, y0, m, xa, xb, color, w = 2, dash = null) {
  g.strokeStyle = color; g.lineWidth = w; g.setLineDash(dash || []);
  g.beginPath(); g.moveTo(ax.X(xa), ax.Y(y0 + m * (xa - x0))); g.lineTo(ax.X(xb), ax.Y(y0 + m * (xb - x0))); g.stroke(); g.setLineDash([]);
}
function dot(g, x, y, r, color) {
  g.fillStyle = color; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#04050a'; g.lineWidth = 1.5; g.stroke();
}
function label(g, st, text, x, y, color, align = 'left', px = 13) {
  g.font = st.font(px, '600'); g.fillStyle = color; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(text, x, y);
}
const fixed = (v, d = 1) => v.toFixed(d);

// ---- view 1: a dropped ball, the gap shrinking -------------------------------------------------------------------
// see docs/wiki/derivative.md ("Average rate, then instant rate")
// The ball has fallen 4.9 m at 1 s. Join that point to the point h seconds later with a straight line: its slope is the
// average speed over those h seconds. Shrink h and the line turns, and its slope settles on the speed at 1 s.
function averageToInstant(g, st, head, body, s) {
  const h = gapAt(s), t0 = BALL_T0, y0 = BALL.f(t0), m = secant(BALL.f, t0, h), v0 = BALL.d(t0);
  LIVE.a = m; LIVE.b = h;
  words(g, st, head, [
    [`average speed from ${fixed(t0, 0)} s to ${fixed(t0 + h, h < 0.01 ? 4 : 3)} s: ${fixed(m, 3)} m/s`, PINK, '700'],
    [`speed at exactly ${fixed(t0, 0)} s (the tangent): ${fixed(v0, 1)} m/s`, GOLD],
  ]);
  const ax = frame(g, st, body, [0, 2.6], [0, 35], { xticks: [0, 1, 2], yticks: [0, 10, 20, 30], xlabel: 'time (s)', ylabel: 'distance fallen (m)' });
  ax.clip();
  line(g, ax, t0, y0, v0, 0, 2.6, 'rgba(255,213,74,0.7)', 2, [7, 6]);       // the tangent: the answer the pink line is heading for
  line(g, ax, t0, y0, m, 0, 2.6, PINK, 2.5);                                 // the secant
  ax.unclip();
  curve(g, ax, BALL.f, 0, 2.6, CYAN, 3);
  dot(g, ax.X(t0), ax.Y(y0), 5, GOLD);
  dot(g, ax.X(t0 + h), ax.Y(BALL.f(t0 + h)), 5, PINK);
  g.textBaseline = 'alphabetic';
}

// ---- view 2: zoom in until the curve is a line -------------------------------------------------------------------
// see docs/wiki/derivative.md ("Zooming in")
// The window is centred on one point of sin x, and is as tall as it is wide in real units, so the slope you see is the
// true slope. As the window narrows the curve and its tangent line become the same thing.
function zoomIn(g, st, head, body, s) {
  const w = windowAt(s), x0 = ZOOM_X0, f = WAVE.f, y0 = f(x0), k = WAVE.d(x0);
  const pad = 8, bx = body.x + pad, by = body.y + 2, bw = body.w - 2 * pad, bh = body.h - 4;
  const hw = w * (bh / bw);                          // half the window's height in graph units
  const X = (x) => bx + ((x - (x0 - w)) / (2 * w)) * bw, Y = (y) => by + bh / 2 - ((y - y0) / (2 * hw)) * bh;
  const ax = { X, Y };
  const gap = Math.abs(f(x0 + w) - (y0 + k * w));
  const share = gap / (2 * w), zoom = (2 * W_START) / (2 * w);
  LIVE.a = zoom; LIVE.b = share;
  words(g, st, head, [
    [`curve y = sin x near x = ${fixed(x0, 0)}, slope there: ${fixed(k, 3)}`, GOLD, '700'],
    [`window ${w >= 0.1 ? fixed(2 * w, 2) : (2 * w).toPrecision(2)} wide (zoom ×${Math.round(zoom)}); curve vs tangent gap: ${(share * 100).toPrecision(2)} % of the width`, DIM],
  ]);
  g.strokeStyle = 'rgba(160,175,205,0.28)'; g.lineWidth = 1; g.strokeRect(bx, by, bw, bh);
  g.save(); g.beginPath(); g.rect(bx, by, bw, bh); g.clip();
  line(g, ax, x0, y0, k, x0 - w, x0 + w, GOLD, 2, [7, 6]);
  curve(g, ax, f, x0 - w, x0 + w, CYAN, 3);
  g.restore();
  dot(g, X(x0), Y(y0), 5, GOLD);
}

// ---- views 3, 4 and 5: a curve above, its slope traced below ------------------------------------------------------
// see docs/wiki/derivative.md ("The slope as a graph of its own")
// Two graphs share one sideways axis. A point slides along the top curve; the tangent there is drawn, and its slope is
// plotted as a dot in the lower graph, which leaves a trail: the derivative's own graph.
function twin(g, st, body, spec, s) {
  const gapH = 12, hTop = (body.h - gapH) * 0.55, hBot = body.h - gapH - hTop;
  const top = { x: body.x, y: body.y, w: body.w, h: hTop }, bot = { x: body.x, y: body.y + hTop + gapH, w: body.w, h: hBot };
  const xs = spec.xr, x0 = xs[0] + (xs[1] - xs[0]) * clamp01((s - 0.04) / 0.9);
  const A = frame(g, st, top, xs, spec.yr, { xticks: spec.xticks, yticks: spec.yticks, ylabel: spec.ylabel, fmt: spec.fmt });
  const B = frame(g, st, bot, xs, spec.dr, { xticks: spec.xticks, yticks: spec.dticks, xlabel: spec.xlabel, ylabel: spec.dlabel, fmt: spec.fmt });
  const y0 = spec.f(x0), m = spec.d(x0);
  const col = spec.tangentColor ? spec.tangentColor(m) : GOLD;
  A.clip(); spec.extraTop?.(g, A, x0); line(g, A, x0, y0, m, x0 - 0.14 * (xs[1] - xs[0]), x0 + 0.14 * (xs[1] - xs[0]), col, 3); A.unclip();
  curve(g, A, spec.f, xs[0], xs[1], CYAN, 3);
  B.clip(); spec.extraBottom?.(g, B, x0); B.unclip();
  g.globalAlpha = 0.28; curve(g, B, spec.d, xs[0], xs[1], MINT, 2); g.globalAlpha = 1;
  curve(g, B, spec.d, xs[0], Math.max(xs[0] + 1e-6, x0), MINT, 3.5);
  g.strokeStyle = 'rgba(255,213,74,0.35)'; g.lineWidth = 1; g.setLineDash([4, 5]);
  g.beginPath(); g.moveTo(A.X(x0), A.Y(y0)); g.lineTo(B.X(x0), B.Y(m)); g.stroke(); g.setLineDash([]);
  dot(g, A.X(x0), A.Y(y0), 5, col); dot(g, B.X(x0), B.Y(m), 5, col);
  g.textBaseline = 'alphabetic';
  return { x0, y0, m, A, B };
}

// view 3: sin x and cos x.
// see docs/wiki/derivative.md ("The slope as a graph of its own")
function slopeSlides(g, st, head, body, s) {
  const PI = Math.PI;
  const fmt = (v) => (v === 0 ? '0' : v === PI ? 'π' : v === 2 * PI ? '2π' : v === PI / 2 ? 'π/2' : v === 1.5 * PI ? '3π/2' : String(v));
  const spec = {
    f: WAVE.f, d: WAVE.d, xr: [0, 2 * PI], yr: [-1.3, 1.3], dr: [-1.3, 1.3],
    xticks: [0, PI / 2, PI, 1.5 * PI, 2 * PI], yticks: [-1, 0, 1], dticks: [-1, 0, 1], fmt,
    ylabel: 'height  y = sin x', dlabel: 'slope  = cos x', xlabel: '',
    tangentColor: (m) => (Math.abs(m) < 0.05 ? GOLD : m > 0 ? MINT : RED),
  };
  const r = twin(g, st, body, spec, s);
  LIVE.a = r.x0; LIVE.b = r.m;
  const state = Math.abs(r.m) < 0.05 ? ['flat: slope 0', GOLD] : r.m > 0 ? ['rising: slope above 0', MINT] : ['falling: slope below 0', RED];
  words(g, st, head, [[`x = ${fixed(r.x0, 2)}: slope ${fixed(r.m, 2)}, ${state[0]}`, state[1], '700'], ['the lower graph is the slope of the upper one, point by point', DIM]]);
}

// view 4: the car.
// see docs/wiki/derivative.md ("Four things to differentiate")
function speedometer(g, st, head, body, s) {
  const spec = {
    f: CAR.f, d: CAR.d, xr: [0, CAR.T], yr: [0, 640], dr: [0, 26],
    xticks: [0, 10, 20, 30, 40], yticks: [0, 200, 400, 600], dticks: [0, 10, 20],
    ylabel: 'distance (m)', dlabel: 'speed (m/s)', xlabel: 'time (s)',
    extraTop: (g2, A) => line(g2, A, 0, 0, CAR.L / CAR.T, 0, CAR.T, PINK, 2, [7, 6]),                 // the average: one straight line for the whole trip
    extraBottom: (g2, B) => line(g2, B, 0, CAR.L / CAR.T, 0, 0, CAR.T, PINK, 2, [7, 6]),
  };
  const r = twin(g, st, body, spec, s);
  LIVE.a = r.m;
  words(g, st, head, [
    [`speedometer now: ${fixed(r.m, 1)} m/s (${fixed(r.m * 3.6, 0)} km/h): the slope of the curve`, GOLD, '700'],
    [`average over the whole trip: 15 m/s (54 km/h): the slope of the pink line`, PINK],
  ]);
}

// view 5: the population.
// see docs/wiki/derivative.md ("Four things to differentiate")
function growth(g, st, head, body, s) {
  const T_HALF = Math.log((BUG.K - BUG.P0) / BUG.P0) / BUG.r;   // when P = K / 2: about 9.2 h
  const spec = {
    f: BUG.f, d: BUG.d, xr: [0, 24], yr: [0, 1100], dr: [0, 140],
    xticks: [0, 6, 12, 18, 24], yticks: [0, 500, 1000], dticks: [0, 50, 100],
    ylabel: 'cells in the dish', dlabel: 'growth (cells per hour)', xlabel: 'time (hours)',
    extraTop: (g2, A) => line(g2, A, 0, BUG.K, 0, 0, 24, 'rgba(255,255,255,0.3)', 1.5, [4, 5]),
    extraBottom: (g2, B) => { g2.strokeStyle = 'rgba(255,213,74,0.4)'; g2.lineWidth = 1; g2.setLineDash([4, 5]); g2.beginPath(); g2.moveTo(B.X(T_HALF), B.Y(0)); g2.lineTo(B.X(T_HALF), B.Y(140)); g2.stroke(); g2.setLineDash([]); },
  };
  const r = twin(g, st, body, spec, s);
  LIVE.a = r.m; LIVE.b = r.y0;
  words(g, st, head, [
    [`${Math.round(r.y0)} cells, growing by ${fixed(r.m, 1)} cells per hour right now`, GOLD, '700'],
    [`fastest when half full (${fixed(T_HALF, 1)} h, ${BUG.r * BUG.K / 4} cells per hour), not at the end`, DIM],
  ]);
}

// ---- view 6: a corner -------------------------------------------------------------------------------------------
// see docs/wiki/derivative.md ("When there is no derivative")
// From the right the secant slope is always +1; from the left it is always −1. Squeezing h changes nothing, so the
// limit that defines the derivative does not exist at 0.
function corner(g, st, head, body, s) {
  const h = shrink(s, CORNER_H[0], CORNER_H[1]), f = Math.abs;
  const R = secant(f, 0, h), Lm = secant(f, 0, -h);
  LIVE.a = R; LIVE.b = Lm;
  words(g, st, head, [
    [`from the right: slope ${fixed(R, 0)}.  From the left: slope ${fixed(Lm, 0)}.`, GOLD, '700'],
    [`they never agree, however small the gap (h = ${h >= 0.1 ? fixed(h, 2) : fixed(h, 3)}), so there is no tangent at 0`, DIM],
  ]);
  const pad = 8, bx = body.x + pad, by = body.y + 2, bw = body.w - 2 * pad, bh = body.h - 4;
  const sc = Math.min(bw / 4, bh / 2.2);         // the same scale both ways: a slope of 1 looks like 45°
  const X = (x) => bx + bw / 2 + x * sc, Y = (y) => by + bh * 0.82 - y * sc, ax = { X, Y };
  g.save(); g.beginPath(); g.rect(bx, by, bw, bh); g.clip();
  line(g, ax, 0, 0, R, -2, 2, 'rgba(255,122,184,0.8)', 2, [7, 6]);
  line(g, ax, 0, 0, Lm, -2, 2, 'rgba(110,200,255,0.8)', 2, [7, 6]);
  curve(g, ax, f, -2, 2, CYAN, 3.5);
  g.restore();
  g.strokeStyle = 'rgba(160,175,205,0.28)'; g.lineWidth = 1; g.strokeRect(bx, by, bw, bh);
  label(g, st, 'slope +1', X(1.05), Y(1.05) - 22, PINK, 'left');
  label(g, st, 'slope −1', X(-1.05), Y(1.05) - 22, CYAN, 'right');
  dot(g, X(0), Y(0), 5, GOLD);
  dot(g, X(h), Y(f(h)), 5, PINK);
  dot(g, X(-h), Y(f(-h)), 5, CYAN);
  g.textBaseline = 'alphabetic';
}
