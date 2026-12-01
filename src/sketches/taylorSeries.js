import { createStage } from '../lib/stage2d.js';
import { caption } from '../lib/bit.js';

// Taylor Series: Polynomials That Hug a Curve. Take a smooth curve and one point on it. A polynomial (a sum of powers
// of x, like 1 + x + x²/2) can be built to match the curve's height there, then its slope, then how it bends, then how
// the bend itself changes, and so on: one more matching per extra term. Each extra term makes the polynomial hug the
// curve over a wider stretch, but only a stretch: far from the point it can be wildly wrong, and for some curves
// there is an edge it never gets past. The sketch cycles through six views (or pins one with the "show" slider):
//   match the derivatives   sin x around x = 1: height, slope, bend, bend-of-the-bend, one at a time
//   sine                    sin x around 0: x − x³/6 + x⁵/120 − …, one odd power at a time
//   cosine                  cos x around 0: 1 − x²/2 + x⁴/24 − …
//   e to the x              eˣ around 0: 1 + x + x²/2 + x³/6 + …, and the partial sums that close in on e
//   the edge                1/(1 + x²) around 0: it hugs inside |x| < 1 and blows up outside, however many terms
//   how far, how many       sin x's error against the number of terms, at three distances from the centre
// see docs/wiki/sketches/taylorSeries.md · docs/wiki/taylor-series.md

// ---- the functions (exported so tests/taylor.test.mjs can check every number the pages quote) --------------------
// see docs/wiki/taylor-series.md ("Four curves to approximate")
// Each curve is f (its height) and c(k, a): the k-th Taylor coefficient around the point a, which is the k-th
// derivative at a divided by k! (k factorial: 1 × 2 × 3 × … × k). The derivatives are worked out by hand.
export const fact = (k) => { let p = 1; for (let i = 2; i <= k; i++) p *= i; return p; };

// sin differentiates round a loop of four: sin → cos → −sin → −cos → sin
export const SIN = { f: Math.sin, c: (k, a = 0) => [Math.sin(a), Math.cos(a), -Math.sin(a), -Math.cos(a)][k % 4] / fact(k) };
// cos: cos → −sin → −cos → sin → cos
export const COS = { f: Math.cos, c: (k, a = 0) => [Math.cos(a), -Math.sin(a), -Math.cos(a), Math.sin(a)][k % 4] / fact(k) };
// eˣ is its own derivative, so every derivative at a is eᵃ
export const EXP = { f: Math.exp, c: (k, a = 0) => Math.exp(a) / fact(k) };
// 1/(1 + x²) around 0 is the geometric series 1 − x² + x⁴ − x⁶ + …  (checked against the derivatives in the tests)
export const RAT = { f: (x) => 1 / (1 + x * x), c: (k) => (k % 2 ? 0 : k % 4 ? -1 : 1) };

// The Taylor polynomial of degree n around a, evaluated at x: the sum of c(k) (x − a)ᵏ for k = 0 … n.
export const poly = (fn, a, n, x) => { let s = 0, p = 1; for (let k = 0; k <= n; k++) { s += fn.c(k, a) * p; p *= x - a; } return s; };
// How far the polynomial is from the curve at x.
export const err = (fn, a, n, x) => Math.abs(poly(fn, a, n, x) - fn.f(x));
// "Close enough": within 0.05 of the curve, about the thickness of the lines on screen.
export const TOL = 0.05;
// The stretch around a where a polynomial P stays within TOL of the curve f, scanning outward each way until it first
// strays. Returns how far it reaches to the left and to the right of a.
export function reachOf(P, f, a, reach, steps = 600) {
  const dx = reach / steps; let lo = 0, hi = 0;
  while (hi < reach && Math.abs(P(a + hi + dx) - f(a + hi + dx)) <= TOL) hi += dx;
  while (lo < reach && Math.abs(P(a - lo - dx) - f(a - lo - dx)) <= TOL) lo += dx;
  return [lo, hi];
}
// The most the error can be: the next derivative is at most 1 in size for sin and cos, so |error| ≤ |x − a|ⁿ⁺¹ / (n+1)!
// (Lagrange's bound). For sin and cos only.
export const lagrange = (n, d) => Math.abs(d) ** (n + 1) / fact(n + 1);

// ---- the views ----------------------------------------------------------------------------------------------------
const VIEWS = ['match the derivatives', 'sine', 'cosine', 'e to the x', 'the edge', 'how far, how many'];
const SHOW = ['cycle through all six', ...VIEWS];
const EPISODE = 20;               // seconds per view
const CHART_X = [1, 3, 6];        // the three distances from the centre in the last view
const CHART_N = [1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21];   // the highest power, for the last view
export const SPECS = {
  'match the derivatives': { fn: SIN, name: 'sin', a: 1, degrees: [0, 1, 2, 3], xr: [-2, 4], yr: [-1.7, 1.7], xticks: [-2, -1, 0, 1, 2, 3, 4], yticks: [-1, 0, 1] },
  sine: { fn: SIN, name: 'sin', a: 0, degrees: [1, 3, 5, 7, 9, 11, 13, 15], xr: [-7, 7], yr: [-3, 3], xticks: [-6, -3, 0, 3, 6], yticks: [-2, 0, 2] },
  cosine: { fn: COS, name: 'cos', a: 0, degrees: [0, 2, 4, 6, 8, 10, 12, 14], xr: [-7, 7], yr: [-3, 3], xticks: [-6, -3, 0, 3, 6], yticks: [-2, 0, 2] },
  'e to the x': { fn: EXP, name: 'eˣ', a: 0, degrees: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], xr: [-4, 2], yr: [-1, 8], xticks: [-4, -2, 0, 2], yticks: [0, 2, 4, 6, 8] },
  'the edge': { fn: RAT, name: '1/(1+x²)', a: 0, degrees: [2, 4, 6, 8, 10, 12, 14, 16, 18, 20], xr: [-2, 2], yr: [-1, 3], xticks: [-2, -1, 0, 1, 2], yticks: [0, 1, 2] },
};
// The live numbers the equation in the corner shows.
const LIVE = { view: 0, a: 0, b: 0, c: 0, d: 0 };
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const ease = (s) => s * s * (3 - 2 * s);
// Which degree we are on, and how far the newest term has faded in (0 → 1). The polynomial drawn is
// (1 − lam) × the previous degree's + lam × this degree's, which is the previous polynomial plus lam times the new term(s).
// A degree is held the same length of time as every other, so the pace of the picture does not
// hide how slowly or quickly the fit improves.
export function stepAt(s, count) {
  const u = clamp01((s - 0.04) / 0.88) * count, i = Math.min(count - 1, Math.floor(u)), p = u - i;
  return { i, lam: ease(clamp01(p / 0.4)) };
}

const CYAN = '#6ee7ff', GOLD = '#ffd54a', PINK = '#ff7ab8', MINT = '#7dffb0', RED = '#ff6b6b', DIM = 'rgba(200,210,230,0.55)';
const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
const sup = (k) => String(k).split('').map((d) => SUP[d]).join('');

export default {
  name: 'Taylor Series: Polynomials That Hug a Curve',
  description:
    'Match a curve’s height, then its slope, then its bend, one more derivative at a time, and a plain polynomial ' +
    'starts to hug it. Watch sin x, cos x and eˣ turn into polynomials term by term; see 1/(1+x²) refuse to be ' +
    'hugged past x = 1 however many terms you add; and see how many terms it takes to be right far from the centre.',
  tags: ['taylor series', 'taylor polynomial', 'taylor expansion', 'maclaurin', 'maclaurin series', 'power series', 'polynomial', 'approximation', 'convergence', 'radius of convergence', 'derivative', 'factorial', 'calculus', 'series'],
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
      'match the derivatives': `\\sin x \\approx \\sum_{k=0}^{n} \\frac{f^{(k)}(1)}{k!}(x-1)^k \\\\ n = ${hl(L.a, 0)} \\quad c_n = ${hl(L.b, 3)} \\\\ ${caption('One more derivative matched with each term.')}`,
      sine: `\\sin x = x - \\frac{x^3}{3!} + \\frac{x^5}{5!} - \\cdots \\\\ \\text{highest power } ${hl(L.a, 0)} \\\\ ${caption(`Within 0.05 for |x| < ${L.b.toFixed(2)}.`)}`,
      cosine: `\\cos x = 1 - \\frac{x^2}{2!} + \\frac{x^4}{4!} - \\cdots \\\\ \\text{highest power } ${hl(L.a, 0)} \\\\ ${caption(`Within 0.05 for |x| < ${L.b.toFixed(2)}.`)}`,
      'e to the x': `e^x = 1 + x + \\frac{x^2}{2!} + \\frac{x^3}{3!} + \\cdots \\\\ \\text{degree } ${hl(L.a, 0)}: \\ e \\approx ${hl(L.b, 5)} \\\\ ${caption('e = 2.71828… The sum at x = 1 closes in fast.')}`,
      'the edge': `\\frac{1}{1+x^2} = 1 - x^2 + x^4 - \\cdots \\\\ \\text{highest power } ${hl(L.a, 0)} \\\\ ${caption(`Good out to |x| = ${L.b.toFixed(2)}. Never past 1.`)}`,
      'how far, how many': `\\left|\\sin x - p_n(x)\\right| \\le \\frac{|x|^{n+1}}{(n+1)!} \\\\ n = ${hl(L.a, 0)} \\quad \\text{error at } x=6: ${hl(L.b, 3)} \\\\ ${caption('Far from the centre, more terms make it worse before they make it better.')}`,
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
    const name = VIEWS[m.view];
    if (name === 'how far, how many') errorChart(g, st, head, body, m.s);
    else approx(g, st, head, body, m.s, SPECS[name], name);
    st.end();
  },

  dispose(ctx, state) {
    state.stage.dispose();
  },
};

// ---- drawing helpers ----------------------------------------------------------------------------------------------
// drawn on the 2D stage (see docs/wiki/stage-2d.md)
// The clear area is cut into a strip of words at the top and the graph below.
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
function frame(g, st, box, xr, yr, { xticks = [], yticks = [], xlabel = '', ylabel = '', ylog = false } = {}) {
  const px = 38 * Math.max(0.75, Math.min(1.4, st.h / 800)), py = 14;
  const bx = box.x + px, by = box.y + 4, bw = box.w - px - 6, bh = box.h - py - 18;
  const X = (x) => bx + ((x - xr[0]) / (xr[1] - xr[0])) * bw;
  const Y = (y) => by + bh - ((y - yr[0]) / (yr[1] - yr[0])) * bh;
  const fmt = (t) => (t < 0 ? '−' : '') + String(Math.abs(t));
  g.strokeStyle = 'rgba(160,175,205,0.28)'; g.lineWidth = 1;
  g.strokeRect(bx, by, bw, bh);
  g.font = st.font(12); g.fillStyle = DIM;
  g.textAlign = 'center'; g.textBaseline = 'top';
  for (const t of xticks) { g.fillText(fmt(t), X(t), by + bh + 3); g.beginPath(); g.moveTo(X(t), by + bh); g.lineTo(X(t), by + bh + 3); g.stroke(); }
  g.textAlign = 'right'; g.textBaseline = 'middle';
  for (const t of yticks) { g.fillText(ylog ? `1e${t}` : fmt(t), bx - 5, Y(t)); g.strokeStyle = 'rgba(160,175,205,0.12)'; g.beginPath(); g.moveTo(bx, Y(t)); g.lineTo(bx + bw, Y(t)); g.stroke(); }
  g.textAlign = 'right'; g.textBaseline = 'bottom'; g.fillText(xlabel, bx + bw, by + bh - 4);
  g.textAlign = 'left'; g.textBaseline = 'top'; g.fillText(ylabel, bx + 6, by + 3);
  return { X, Y, bx, by, bw, bh, clip() { g.save(); g.beginPath(); g.rect(bx, by, bw, bh); g.clip(); }, unclip() { g.restore(); } };
}
// a curve y = f(x) from xa to xb; the part that leaves the picture is cut off by the clip, which is why a polynomial
// that has run off to a huge value just disappears off the top or bottom
function curve(g, ax, f, xa, xb, color, w = 3, n = 400) {
  g.strokeStyle = color; g.lineWidth = w; g.lineJoin = 'round'; g.beginPath();
  for (let i = 0; i <= n; i++) { const x = xa + ((xb - xa) * i) / n; if (i) g.lineTo(ax.X(x), ax.Y(f(x))); else g.moveTo(ax.X(x), ax.Y(f(x))); }
  g.stroke();
}
function dot(g, x, y, r, color) {
  g.fillStyle = color; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#04050a'; g.lineWidth = 1.5; g.stroke();
}
const fixed = (v, d = 1) => v.toFixed(d).replace('-', '−');
// a number to two figures, in plain writing (0.0002) unless it is tiny (3.6e-12)
const nice = (v) => (v === 0 ? '0' : Math.abs(v) < 1e-6 ? v.toExponential(1) : String(Number(v.toPrecision(2))));

// The polynomial's own words: its last four terms. Around 0 the terms are written as powers and factorials; around any
// other point as numbers.
function polyWords(fn, a, n) {
  const terms = [];
  for (let k = 0; k <= n; k++) {
    const c = fn.c(k, a);
    if (Math.abs(c) < 1e-12) continue;
    const power = k === 0 ? '' : (a !== 0 ? `(x − ${a})` : 'x') + (k > 1 ? sup(k) : '');
    let body;
    if (a !== 0) body = k === 0 ? Math.abs(c).toFixed(3) : `${Math.abs(c).toFixed(3)}${power}`;
    else if (fn === RAT) body = k === 0 ? '1' : power;
    else body = k === 0 ? '1' : k === 1 ? 'x' : `${power}/${fact(k)}`;
    terms.push([c < 0 ? '−' : '+', body]);
  }
  const text = terms.slice(-4).map(([sgn, b], i) => (i === 0 ? (sgn === '−' ? '−' : '') + b : ` ${sgn} ${b}`)).join('');
  return `${terms.length > 4 ? '… ' : ''}${text}`;
}

// ---- views 1 to 5: the curve and its polynomial, one more term at a time -------------------------------------------
// see docs/wiki/taylor-series.md ("Adding one term at a time")
// The true curve is cyan. The polynomial is pink, and bright green where it is within TOL of the curve, which is the
// stretch you can trust. Past that stretch it can still be close by luck, but nothing guarantees it.
function approx(g, st, head, body, s, spec, view) {
  const { fn, a, degrees, xr, yr } = spec;
  const { i, lam } = stepAt(s, degrees.length);
  const n = degrees[i], prev = i ? degrees[i - 1] : null;
  const P = (x) => (prev === null ? lam * poly(fn, a, n, x) : (1 - lam) * poly(fn, a, prev, x) + lam * poly(fn, a, n, x));
  // the stretch to trust, measured on the polynomial as drawn
  const reach = xr[1] - xr[0];
  const [lo, hi] = reachOf(P, fn.f, a, reach);
  const whole = lo + hi >= 0.98 * reach;
  const ax = frame(g, st, body, xr, yr, { xticks: spec.xticks, yticks: spec.yticks, ylabel: `${spec.name} (blue) and its polynomial (pink)` });
  ax.clip();
  // the edge: the polynomial for 1/(1 + x²) can never be trusted past |x| = 1
  if (view === 'the edge') {
    g.strokeStyle = 'rgba(255,213,74,0.55)'; g.lineWidth = 1.5; g.setLineDash([5, 5]);
    for (const e of [-1, 1]) { g.beginPath(); g.moveTo(ax.X(e), ax.by); g.lineTo(ax.X(e), ax.by + ax.bh); g.stroke(); }
    g.setLineDash([]);
  }
  curve(g, ax, P, xr[0], xr[1], 'rgba(255,122,184,0.85)', 2.5);
  curve(g, ax, P, a - lo, a + hi, MINT, 4.5);
  ax.unclip();
  curve(g, ax, fn.f, xr[0], xr[1], CYAN, 3);
  // the trusted stretch, marked on the bottom edge
  g.strokeStyle = MINT; g.lineWidth = 4; g.beginPath(); g.moveTo(ax.X(a - lo), ax.by + ax.bh - 2); g.lineTo(ax.X(a + hi), ax.by + ax.bh - 2); g.stroke();
  dot(g, ax.X(a), ax.Y(fn.f(a)), 5, GOLD);

  const half = (lo + hi) / 2;
  const matching = ['height', 'slope', 'bend', 'bend of the bend'][n];
  let line1, line2;
  if (view === 'match the derivatives') {
    line1 = `degree ${n}: ${polyWords(fn, a, n)}`;
    line2 = `now matching sin at x = 1 in its ${matching}${n === 0 ? ': a flat line' : ''}; green = within ${TOL} of the curve`;
    LIVE.a = n; LIVE.b = fn.c(n, a);
  } else if (view === 'e to the x') {
    const at1 = poly(fn, 0, n, 1);
    line1 = `degree ${n}: ${polyWords(fn, a, n)}`;
    line2 = `at x = 1 it gives ${fixed(at1, 5)} (e = 2.71828…); green = within ${TOL} of the curve: ${whole ? 'the whole picture' : `|x| from −${fixed(lo, 2)} to ${fixed(hi, 2)}`}`;
    LIVE.a = n; LIVE.b = at1;
  } else {
    line1 = `highest power ${n}: ${polyWords(fn, a, n)}`;
    line2 = `green = within ${TOL} of the curve: ${whole ? 'the whole picture' : `from ${fixed(a - lo, 2)} to ${fixed(a + hi, 2)}`}${view === 'the edge' ? ' (gold lines: x = ±1)' : ''}`;
    LIVE.a = n; LIVE.b = view === 'the edge' ? Math.min(lo, hi) : half;
  }
  words(g, st, head, [[line1, PINK, '700'], [line2, DIM]]);
  g.textBaseline = 'alphabetic';
}

// ---- view 6: the error against the number of terms, at three distances ----------------------------------------------
// see docs/wiki/taylor-series.md ("How far, how many")
// A chart with a log scale: each step up is ten times bigger. For each distance x from the centre the dots are the
// real error of the polynomial with that highest power. The dotted lines are the guaranteed ceiling |x|^(n+1) / (n+1)!.
const FLOOR = 1e-13;     // below this a computer's own rounding is bigger than the error, so the chart stops
function errorChart(g, st, head, body, s) {
  const { i, lam } = stepAt(s, CHART_N.length);
  const ax = frame(g, st, body, [0, 22], [-13, 3], { xticks: [1, 5, 9, 13, 17, 21], yticks: [-12, -9, -6, -3, 0, 3], xlabel: 'highest power in the polynomial', ylabel: 'error (each step up is ×10)', ylog: true });
  const cols = [MINT, GOLD, RED];
  ax.clip();
  CHART_X.forEach((x, j) => {
    // the ceiling
    g.strokeStyle = cols[j]; g.globalAlpha = 0.6; g.lineWidth = 1.5; g.setLineDash([2, 5]); g.beginPath();
    CHART_N.forEach((n, q) => { const y = ax.Y(Math.log10(Math.max(FLOOR, lagrange(n, x)))); if (q) g.lineTo(ax.X(n), y); else g.moveTo(ax.X(n), y); });
    g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
    // the real error, up to the degree we have reached
    g.strokeStyle = cols[j]; g.lineWidth = 3; g.beginPath();
    for (let q = 0; q <= i; q++) { const y = ax.Y(Math.log10(Math.max(FLOOR, err(SIN, 0, CHART_N[q], x)))); if (q) g.lineTo(ax.X(CHART_N[q]), y); else g.moveTo(ax.X(CHART_N[q]), y); }
    g.stroke();
    for (let q = 0; q <= i; q++) dot(g, ax.X(CHART_N[q]), ax.Y(Math.log10(Math.max(FLOOR, err(SIN, 0, CHART_N[q], x)))), q === i ? 5 : 3, cols[j]);
  });
  ax.unclip();
  const n = CHART_N[i];
  const e = CHART_X.map((x) => err(SIN, 0, n, x));
  CHART_X.forEach((x, j) => label(g, st, `x = ${x}`, ax.X(1) + j * 62 * Math.max(0.75, Math.min(1.4, st.h / 800)), ax.Y(1.6), cols[j]));
  LIVE.a = n; LIVE.b = e[2];
  words(g, st, head, [
    [`highest power ${n}: error ${nice(e[0])} at x = 1, ${nice(e[1])} at x = 3, ${nice(e[2])} at x = 6`, GOLD, '700'],
    ['solid: real error · dotted: guaranteed ceiling', DIM],
  ]);
  g.textBaseline = 'alphabetic';
}
function label(g, st, text, x, y, color) {
  g.font = st.font(12, '600'); g.fillStyle = color; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(text, x, y);
}
