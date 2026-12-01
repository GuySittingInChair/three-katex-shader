import { createStage } from '../lib/stage2d.js';
import { caption } from '../lib/bit.js';

// Linear Programming: The Best Corner. A "linear program" asks: of all the choices that obey a list of straight-line limits,
// which one earns the most? A bakery makes x trays of bread and y trays of cakes; the oven, the flour, the market and one
// cake tin limit it, and bread earns 5 a tray, cakes 4. Each limit is an inequality (6x + 4y ≤ 24 ...); together they
// cut out a flat shape, the "feasible region". The best choice is always at a corner of that shape, and the simplex
// method finds it by walking from corner to corner, never downhill, using a table of numbers to decide each step.
// The sketch cycles through six views (or pins one with the "show" slider):
//   the region        the limits drawn one at a time, each one cutting away a side, until a six-cornered shape is left
//   slide the profit line   5x + 4y = P is a line; slide it up until it just touches the region: the last touch is a corner
//   the simplex walk  start at (0, 0), walk to (4, 0), then to (3, 1.5), and stop: no neighbouring corner earns more
//   the table         the same walk done on a table of exact fractions: pick a column, pick a row, pivot
//   no best answer    limits that cannot all hold (infeasible), and a region with no far end (unbounded)
//   what an hour is worth   move the oven limit and the best profit moves 0.75 per hour: the "shadow price"
// see docs/wiki/sketches/linearProgramming.md · docs/wiki/linear-programming.md

// ---- exact fractions (a small copy of the ones in linearSystems.js, so this file stands on its own) ---------------------
// see docs/wiki/linear-systems.md ("Why fractions, not decimals")
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
export const fr = (n, d = 1) => { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d) || 1; return { n: n / g, d: d / g }; };
const fsub = (a, b) => fr(a.n * b.d - b.n * a.d, a.d * b.d);
const fmul = (a, b) => fr(a.n * b.n, a.d * b.d);
const fdiv = (a, b) => fr(a.n * b.d, a.d * b.n);
export const fnum = (a) => a.n / a.d;
export const fstr = (a) => (a.d === 1 ? `${a.n}` : `${a.n}/${a.d}`).replace('-', '−');

// ---- the problem -----------------------------------------------------------------------------------------------------
// see docs/wiki/linear-programming.md ("Inequalities and the feasible region")
// A limit "a·x + b·y ≤ c" is stored as { a, b, c }. x = trays of bread, y = trays of cakes.
export const LIMITS = [
  { name: 'oven', a: 6, b: 4, c: 24, text: 'oven: 6x + 4y ≤ 24' },      // oven hours: bread uses 6 per tray, cakes 4; 24 available
  { name: 'flour', a: 1, b: 2, c: 6, text: 'flour: x + 2y ≤ 6' },       // flour: 1 and 2 per tray; 6 bags
  { name: 'market', a: -1, b: 1, c: 1, text: 'market: −x + y ≤ 1' },    // cakes can outsell bread by at most 1 tray
  { name: 'tin', a: 0, b: 1, c: 2, text: 'tin: y ≤ 2' },               // there are only two cake tins
];
export const NONNEG = [{ a: -1, b: 0, c: 0 }, { a: 0, b: -1, c: 0 }];   // x ≥ 0 and y ≥ 0 (you cannot bake a negative tray)
export const PROFIT = [5, 4];                                             // profit per tray: 5 for bread, 4 for cakes
export const BEST = { x: 3, y: 1.5, profit: 21 };                         // the answer, checked in tests/linearProgramming.test.mjs

// Cut a convex shape (a list of corner points) down to the side where a·x + b·y ≤ c. Where the line crosses an edge, a new corner appears.
export function clipPoly(P, a, b, c) {
  const out = [], f = (p) => a * p[0] + b * p[1] - c, eps = 1e-12;
  for (let i = 0; i < P.length; i++) {
    const p = P[i], q = P[(i + 1) % P.length], fp = f(p), fq = f(q);
    if (fp <= eps) out.push(p);
    if ((fp < -eps && fq > eps) || (fp > eps && fq < -eps)) { const t = fp / (fp - fq); out.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]); }
  }
  return out;
}
const BOX = 30;
// The feasible region: start from a huge square and cut it with every limit in turn.
export function feasiblePoly(limits) {
  let P = [[-BOX, -BOX], [BOX, -BOX], [BOX, BOX], [-BOX, BOX]];
  for (const L of [...NONNEG, ...limits]) P = clipPoly(P, L.a, L.b, L.c);
  return P.filter((p, i) => i === 0 || Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) > 1e-9);
}
export const area = (P) => Math.abs(P.reduce((s, p, i) => s + p[0] * P[(i + 1) % P.length][1] - P[(i + 1) % P.length][0] * p[1], 0)) / 2;
export const bestCorner = (P, obj = PROFIT) => P.reduce((best, p) => (obj[0] * p[0] + obj[1] * p[1] > obj[0] * best[0] + obj[1] * best[1] ? p : best));

// The same corners found a different way (used by the tests as a cross-check): every pair of boundary lines, keeping the meeting points that obey all the limits.
export function cornersByPairs(limits) {
  const all = [...NONNEG, ...limits], out = [];
  for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
    const p = all[i], q = all[j], det = p.a * q.b - p.b * q.a;
    if (Math.abs(det) < 1e-12) continue;
    const x = (p.c * q.b - p.b * q.c) / det, y = (p.a * q.c - p.c * q.a) / det;
    if (all.every((L) => L.a * x + L.b * y <= L.c + 1e-9) && !out.some((o) => Math.hypot(o[0] - x, o[1] - y) < 1e-9)) out.push([x, y]);
  }
  return out;
}

// Where the line a·x + b·y = c cuts through the shape: the two end points of the part of the line that is inside (null if it misses).
export function chordInside(P, a, b, c) {
  const pts = [], f = (p) => a * p[0] + b * p[1] - c, eps = 1e-9;
  for (let i = 0; i < P.length; i++) {
    const p = P[i], q = P[(i + 1) % P.length], fp = f(p), fq = f(q);
    if (Math.abs(fp) <= eps) pts.push(p);
    else if ((fp < 0 && fq > eps) || (fp > 0 && fq < -eps)) { const t = fp / (fp - fq); pts.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]); }
  }
  if (!pts.length) return null;
  const along = (p) => -b * p[0] + a * p[1];
  pts.sort((u, v) => along(u) - along(v));
  return [pts[0], pts[pts.length - 1]];
}

// ---- the simplex method, on a table of exact fractions ---------------------------------------------------------------
// see docs/wiki/linear-programming.md ("The simplex method" and "Reading the table")
// Maximise c·x subject to A x ≤ b, x ≥ 0 (every b ≥ 0, so the origin is a corner to start from).
// Each limit gets a "slack" number: how much of it is still unused. The table has one row per limit, then a bottom row for the profit.
// One step: pick the column with the most negative bottom number (the best earner per unit), pick the row with the smallest
// ratio (right side ÷ number in that column, positive numbers only: the first limit you hit), and pivot (make that column a 1
// in that row and 0 elsewhere). Stop when the bottom row has no negative number.
export function simplex(c, A, b) {
  const m = A.length, n = c.length, W = n + m;
  let T = A.map((row, i) => [...row.map((v) => fr(v)), ...Array.from({ length: m }, (_, j) => fr(i === j ? 1 : 0)), fr(b[i])]);
  T.push([...c.map((v) => fr(-v)), ...Array(m).fill(fr(0)), fr(0)]);
  let basis = Array.from({ length: m }, (_, i) => n + i);
  const read = () => {
    const x = Array(n).fill(fr(0));
    basis.forEach((v, i) => { if (v < n) x[v] = T[i][W]; });
    return { x, profit: T[m][W] };
  };
  const steps = [{ T: T.map((r) => r.slice()), basis: basis.slice(), enter: -1, leave: -1, ...read() }];
  let status = 'optimal';
  for (let guard = 0; guard < 50; guard++) {
    let enter = -1, low = 0;
    for (let j = 0; j < W; j++) if (fnum(T[m][j]) < low) { low = fnum(T[m][j]); enter = j; }
    if (enter < 0) break;
    let leave = -1, bestRatio = Infinity;
    for (let i = 0; i < m; i++) {
      if (fnum(T[i][enter]) <= 0) continue;
      const r = fnum(fdiv(T[i][W], T[i][enter]));
      if (r < bestRatio) { bestRatio = r; leave = i; }
    }
    steps[steps.length - 1].enter = enter; steps[steps.length - 1].leave = leave;
    if (leave < 0) { status = 'unbounded'; break; }
    const pv = T[leave][enter];
    T[leave] = T[leave].map((v) => fdiv(v, pv));
    T = T.map((row, i) => (i === leave || fzeroF(row[enter]) ? row : row.map((v, j) => fsub(v, fmul(row[enter], T[leave][j])))));
    basis[leave] = enter;
    steps.push({ T: T.map((r) => r.slice()), basis: basis.slice(), enter: -1, leave: -1, ...read() });
  }
  return { status, steps };
}
const fzeroF = (a) => a.n === 0;

export const SIMPLEX = simplex(PROFIT, LIMITS.map((L) => [L.a, L.b]), LIMITS.map((L) => L.c));
// the two cases of view 5
export const INFEASIBLE = [{ a: 1, b: 1, c: 2 }, { a: -1, b: -1, c: -4 }];     // x + y ≤ 2 and x + y ≥ 4
export const UNBOUNDED = [{ a: 1, b: -1, c: 2 }, { a: -1, b: 1, c: 2 }];       // x − y ≤ 2 and y − x ≤ 2: a diagonal strip
export const UNBOUNDED_OBJ = [1, 1];                                              // maximise x + y
export const UNB_RESULT = simplex(UNBOUNDED_OBJ, UNBOUNDED.map((L) => [L.a, L.b]), UNBOUNDED.map((L) => L.c));

// What the best profit is if the oven offers c hours instead of 24 (found by cutting the region again and taking its best corner).
export function bestWithOven(c) {
  const lims = LIMITS.map((L) => (L.name === 'oven' ? { ...L, c } : L));
  const P = feasiblePoly(lims);
  if (P.length < 3) return null;
  const p = bestCorner(P);
  return { x: p[0], y: p[1], profit: PROFIT[0] * p[0] + PROFIT[1] * p[1] };
}
export const OVEN_PRICE = 0.75;      // extra profit per extra oven hour, while the best corner stays where oven meets flour (20 ≤ hours ≤ 36)

// ---- timing --------------------------------------------------------------------------------------------------------
const VIEWS = ['the region', 'slide the profit line', 'the simplex walk', 'the table', 'no best answer', 'what an hour is worth'];
const SHOW = ['cycle through all six', ...VIEWS];
const EPISODE = 22;               // seconds per view
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const ease = (s) => s * s * (3 - 2 * s);
export const ramp = (s, a, b) => ease(clamp01((s - a) / (b - a)));

const CYAN = '#6ee7ff', GOLD = '#ffd54a', PINK = '#ff7ab8', MINT = '#7dffb0', RED = '#ff6b6b', DIM = 'rgba(200,210,230,0.55)', WHITE = 'rgba(235,240,250,0.92)';
const LIMIT_COLORS = ['#ff9f5a', '#c9a0ff', '#7dffb0', '#6ee7ff'];
const LIVE = { view: 0, v: 0, w: 0, shown: 0 };

export default {
  name: 'Linear Programming: The Best Corner',
  description:
    'A bakery with limited oven, flour, market and cake tins. Each limit is an inequality that cuts away half the plane, ' +
    'leaving a six-cornered region; a sliding profit line shows the best choice is a corner; the simplex method walks ' +
    'corner to corner, uphill only, on a table of exact fractions; limits with no answer (infeasible, unbounded); and ' +
    'what one more oven hour is worth (the shadow price, 0.75).',
  tags: ['linear programming', 'simplex method', 'simplex', 'feasible region', 'inequalities', 'optimization', 'optimisation', 'constraints', 'objective function', 'shadow price', 'duality', 'operations research', 'tableau', 'pivot'],
  category: 'Optimization',
  mode: '3d',

  motion(t, params) {
    const pinned = Math.round(params?.show ?? 0);
    const ep = Math.floor(t / EPISODE);
    return { view: pinned ? pinned - 1 : ep % VIEWS.length, s: (t % EPISODE) / EPISODE, ep };
  },

  latex: (params, hl) => {
    const L = LIVE;
    switch (VIEWS[L.view]) {
      case 'the region':
        return `\\begin{aligned} 6x+4y &\\le 24 \\\\ x+2y &\\le 6 \\\\ -x+y &\\le 1 \\\\ y &\\le 2 \\\\ x,\\,y &\\ge 0 \\end{aligned} \\\\ ${caption(`${L.shown} of the 4 limits drawn`)}`;
      case 'slide the profit line':
        return `\\text{profit} = 5x + 4y = ${hl(L.v, 1)} \\\\ ${caption('Best touching point: the corner (3, 1.5), profit 21.')}`;
      case 'the simplex walk':
        return `\\text{corner } (${hl(L.v, 1)},\\, ${hl(L.w, 1)}) \\\\ \\text{profit } 5x+4y = ${hl(5 * L.v + 4 * L.w, 1)} \\\\ ${caption('Only ever to a neighbouring corner that earns more.')}`;
      case 'the table':
        return `\\text{profit now } ${hl(L.v, 0)} \\\\ ${caption('Read the corner from the table: columns that are a single 1 give the values.')}`;
      case 'no best answer':
        return L.v ? `\\text{maximise } x + y \\ \\text{ with } \\ x - y \\le 2,\\ y - x \\le 2 \\\\ ${caption('No limit stops the profit growing.')}` : `x + y \\le 2 \\ \\text{ and } \\ x + y \\ge 4 \\\\ ${caption('No point can obey both.')}`;
      default:
        return `\\text{oven hours } ${hl(L.v, 1)} \\\\ \\text{best profit } ${hl(L.w, 2)} \\\\ ${caption('Each extra hour adds 0.75 while the best corner stays put.')}`;
    }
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
    [regionView, sweepView, walkView, tableView, noBestView, priceView][m.view](g, st, head, body, m.s);
    st.end();
  },

  dispose(ctx, state) {
    state.stage.dispose();
  },
};

// ---- drawing helpers (the same ones as linearSystems.js) -------------------------------------------------------------
// drawn on the 2D stage (see docs/wiki/stage-2d.md)
function split(a) {
  const hh = a.h * 0.19;
  return { head: { x: a.x, y: a.y, w: a.w, h: hh }, body: { x: a.x, y: a.y + hh, w: a.w, h: a.h - hh } };
}
function words(g, st, head, lines) {
  g.textAlign = 'left'; g.textBaseline = 'top';
  lines.forEach(([text, color, weight], i) => {
    let px = i === 0 ? 17 : 15;
    g.font = st.font(px, weight || '');
    const wide = g.measureText(text).width;
    // too long for the screen: shrink to fit, with a margin (font sizes round up, and the equation box starts a few pixels inside the area)
    if (wide > head.w * 0.94) { px *= (head.w * 0.94) / wide; g.font = st.font(px, weight || ''); }
    g.fillStyle = color;
    g.fillText(text, head.x, head.y + i * 24 * Math.max(0.75, Math.min(1.4, st.h / 800)));
  });
}
const num = (v) => `${+v.toFixed(2)}`.replace('-', '−');

// A square-scaled picture of the plane. cx, cy: the point at the middle; halfW, halfH: the least we want to see either way, in
// units (the picture widens if the screen is wide, so a unit looks the same sideways and up). Returns X(x) and Y(y): units to pixels.
function plane(g, st, body, cx, cy, halfW, halfH) {
  const pad = 8, bx = body.x + pad, by = body.y + 2, bw = body.w - 2 * pad, bh = body.h - 4;
  const hw = Math.max(halfW, (halfH * bw) / bh), sc = bw / (2 * hw), hh = bh / (2 * sc);
  const X = (x) => bx + bw / 2 + (x - cx) * sc, Y = (y) => by + bh / 2 - (y - cy) * sc;
  g.save(); g.beginPath(); g.rect(bx, by, bw, bh); g.clip();
  g.font = st.font(11); g.fillStyle = DIM; g.textBaseline = 'top';
  for (let x = Math.ceil(cx - hw); x <= cx + hw; x++) {
    g.strokeStyle = x === 0 ? 'rgba(160,175,205,0.45)' : 'rgba(160,175,205,0.12)'; g.lineWidth = 1;
    g.beginPath(); g.moveTo(X(x), by); g.lineTo(X(x), by + bh); g.stroke();
    g.textAlign = 'center'; g.fillText(String(x).replace('-', '−'), X(x), by + bh - 15);
  }
  g.textAlign = 'left'; g.textBaseline = 'middle';
  for (let y = Math.ceil(cy - hh); y <= cy + hh; y++) {
    g.strokeStyle = y === 0 ? 'rgba(160,175,205,0.45)' : 'rgba(160,175,205,0.12)';
    g.beginPath(); g.moveTo(bx, Y(y)); g.lineTo(bx + bw, Y(y)); g.stroke();
    g.fillText(String(y).replace('-', '−'), bx + 4, Y(y));
  }
  g.restore();
  g.strokeStyle = 'rgba(160,175,205,0.28)'; g.lineWidth = 1; g.strokeRect(bx, by, bw, bh);
  return { X, Y, sc, bx, by, bw, bh, clip() { g.save(); g.beginPath(); g.rect(bx, by, bw, bh); g.clip(); }, unclip() { g.restore(); } };
}
// the line a·x + b·y = c, long enough to run off every edge
function drawLine(g, ax, a, b, c, color, w = 3, dash = null, alpha = 1) {
  const n2 = a * a + b * b;
  if (n2 < 1e-12 || alpha <= 0) return;
  const n = Math.sqrt(n2), p = [(a * c) / n2, (b * c) / n2], d = [-b / n, a / n];
  g.globalAlpha = alpha; g.strokeStyle = color; g.lineWidth = w; g.setLineDash(dash || []);
  g.beginPath(); g.moveTo(ax.X(p[0] - 80 * d[0]), ax.Y(p[1] - 80 * d[1])); g.lineTo(ax.X(p[0] + 80 * d[0]), ax.Y(p[1] + 80 * d[1])); g.stroke();
  g.setLineDash([]); g.globalAlpha = 1;
}
function dot(g, x, y, r, color) {
  g.fillStyle = color; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#04050a'; g.lineWidth = 1.5; g.stroke();
}
function label(g, st, text, x, y, color, align = 'left', px = 13) {
  g.font = st.font(px, '600'); g.fillStyle = color; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(text, x, y);
}
// fill a shape (a list of corner points in units) with a colour
function fillPoly(g, ax, P, fill, stroke, w = 2) {
  if (P.length < 3) return;
  g.beginPath(); P.forEach((p, i) => (i ? g.lineTo(ax.X(p[0]), ax.Y(p[1])) : g.moveTo(ax.X(p[0]), ax.Y(p[1])))); g.closePath();
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = w; g.lineJoin = 'round'; g.stroke(); }
}
const pt = (p) => `(${num(p[0])}, ${num(p[1])})`;
// where on each limit's line the little name tag goes (a point on the line, then which way to push the text)
const TAGS = { oven: [3.6, 0.6, 'left'], flour: [4.7, 0.65, 'left'], market: [0.5, 1.5, 'right'], tin: [4.7, 2, 'left'] };
function tag(g, st, ax, L, i, color = null) {
  const [x, y, al] = TAGS[L.name];
  label(g, st, L.name, ax.X(x) + (al === 'left' ? 8 : -8), ax.Y(y) + (L.name === 'tin' ? -12 : -10), color || LIMIT_COLORS[i], al, 12);
}
// the picture most views share: the region, filled
const REGION = feasiblePoly(LIMITS);
const VIEW_PLANE = [2.3, 1.5, 3.5, 2.0];

// ---- view 1: the region ----------------------------------------------------------------------------------------------
// see docs/wiki/linear-programming.md ("Inequalities and the feasible region")
// Each limit is "a·x + b·y ≤ c". Its boundary is a line; the limit keeps one side of that line and throws the other away.
// The shape that survives every limit is the feasible region. Here, clipPoly() does the cutting, one limit at a time.
function regionView(g, st, head, body, s) {
  const ax = plane(g, st, body, ...VIEW_PLANE);
  const shown = s < 0.08 ? 0 : Math.min(4, Math.floor((s - 0.08) / 0.17) + 1);       // a new limit every 17 % of the view
  LIVE.shown = shown;
  let P = [[-BOX, -BOX], [BOX, -BOX], [BOX, BOX], [-BOX, BOX]];
  for (const L of NONNEG) P = clipPoly(P, L.a, L.b, L.c);
  for (let i = 0; i < shown; i++) P = clipPoly(P, LIMITS[i].a, LIMITS[i].b, LIMITS[i].c);
  const done = shown === 4 && s > 0.78;
  ax.clip();
  fillPoly(g, ax, P, 'rgba(110,231,255,0.20)', done ? CYAN : 'rgba(110,231,255,0.55)', 2.5);
  for (let i = 0; i < shown; i++) drawLine(g, ax, LIMITS[i].a, LIMITS[i].b, LIMITS[i].c, LIMIT_COLORS[i], i === shown - 1 ? 3.5 : 2, null, i === shown - 1 ? 1 : 0.8);
  ax.unclip();
  for (let i = 0; i < shown; i++) tag(g, st, ax, LIMITS[i], i);
  if (done) {
    P.forEach((p) => { dot(g, ax.X(p[0]), ax.Y(p[1]), 5, GOLD); });
    const near = (p, x, y) => Math.hypot(p[0] - x, p[1] - y) < 1e-6;
    [[0, 0, 'right', 14, 14], [4, 0, 'left', 9, 14], [3, 1.5, 'left', 10, -2], [2, 2, 'left', 9, -14], [1, 2, 'right', -9, -14], [0, 1, 'right', -9, 0]].forEach(([x, y, al, dx, dy]) => {
      if (P.some((p) => near(p, x, y))) label(g, st, `(${x}, ${y})`, ax.X(x) + dx, ax.Y(y) + dy, GOLD, al, 12);
    });
  }
  const f = shown === 0 ? [
    'x trays of bread, y trays of cakes: what can the bakery make at all?', DIM,
  ] : shown < 4 ? [
    `limit ${shown}: ${LIMITS[shown - 1].text}. Everything on the far side is thrown away.`, LIMIT_COLORS[shown - 1],
  ] : done ? [
    `what is left is the feasible region: every choice that obeys every limit. It has ${P.length} corners.`, GOLD,
  ] : [`limit 4: ${LIMITS[3].text}. Everything above it is thrown away.`, LIMIT_COLORS[3]];
  words(g, st, head, [
    [f[0], f[1] === DIM ? GOLD : f[1], '700'],
    [shown === 0 ? 'also x ≥ 0 and y ≥ 0: the blue quarter of the plane is where we start' : 'blue: the choices still allowed. Each new limit shaves a side off.', DIM],
  ]);
  g.textBaseline = 'alphabetic';
}

// ---- view 2: slide the profit line -----------------------------------------------------------------------------------
// see docs/wiki/linear-programming.md ("Why the best choice is a corner")
// "Profit = 5x + 4y = P" is a straight line for each P. Bigger P moves the line up and to the right. The best choice is the
// biggest P at which the line still touches the region, and the last point it touches is a corner.
function sweepView(g, st, head, body, s) {
  const ax = plane(g, st, body, ...VIEW_PLANE);
  const P = 21 * ramp(s, 0.1, 0.62) + (s > 0.8 ? 1.4 * ramp(s, 0.8, 0.9) : 0);   // slide up to 21, rest, then push on to 22.4
  LIVE.v = P;
  const chord = chordInside(REGION, 5, 4, P), over = !chord && P > 21;
  ax.clip();
  fillPoly(g, ax, REGION, 'rgba(110,231,255,0.16)', CYAN, 2.5);
  drawLine(g, ax, 5, 4, P, over ? RED : GOLD, 2, [7, 6], 0.9);
  if (chord) { g.strokeStyle = GOLD; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(ax.X(chord[0][0]), ax.Y(chord[0][1])); g.lineTo(ax.X(chord[1][0]), ax.Y(chord[1][1])); g.stroke(); g.lineCap = 'butt'; }
  ax.unclip();
  if (chord && P > 20.9) { dot(g, ax.X(3), ax.Y(1.5), 7, GOLD); label(g, st, '(3, 1.5)', ax.X(3) + 11, ax.Y(1.5) - 14, GOLD); }
  const a0 = [ax.X(0.35), ax.Y(0.1)];                                                // an arrow showing which way profit grows
  g.strokeStyle = DIM; g.fillStyle = DIM; g.lineWidth = 2; g.beginPath(); g.moveTo(...a0); g.lineTo(a0[0] + 5 * 0.1 * ax.sc * 2, a0[1] - 4 * 0.1 * ax.sc * 2); g.stroke();
  { const hx = a0[0] + ax.sc, hy = a0[1] - 0.8 * ax.sc; g.beginPath(); g.moveTo(hx, hy); g.lineTo(hx - 11, hy + 3); g.lineTo(hx - 4, hy + 10); g.closePath(); g.fill(); }
  label(g, st, 'more profit →', a0[0] + 6, a0[1] + 12, DIM, 'left', 11);
  words(g, st, head, [
    [over ? `profit ${num(P)}: no point of the region is on this line. 21 was the most.` : chord && P > 20.9 ? 'profit 21: the line only just touches, at the corner (3, 1.5). That is the best.' : `profit 5x + 4y = ${num(P)}: the bright part of the line is the choices that earn that much`, over ? RED : GOLD, '700'],
    [P < 1 ? 'every choice that earns the same profit lies on one straight line' : 'slide the line up: a bigger profit is a line further up and to the right', DIM],
  ]);
  g.textBaseline = 'alphabetic';
}

// ---- view 3: the simplex walk ----------------------------------------------------------------------------------------
// see docs/wiki/linear-programming.md ("The simplex method")
// Start at the corner (0, 0): make nothing. Look at the edges leaving it, take the one that raises profit fastest, and walk
// along it until a limit stops you: that is the next corner. Repeat. When no edge from your corner goes uphill, you are done.
const WALK = SIMPLEX.steps.map((q) => [fnum(q.x[0]), fnum(q.x[1])]);                 // the corners the table visits: (0,0), (4,0), (3,1.5)
function walkView(g, st, head, body, s) {
  const ax = plane(g, st, body, ...VIEW_PLANE);
  const leg1 = ramp(s, 0.2, 0.42), leg2 = ramp(s, 0.58, 0.8);
  const at = leg2 > 0 ? [WALK[1][0] + (WALK[2][0] - WALK[1][0]) * leg2, WALK[1][1] + (WALK[2][1] - WALK[1][1]) * leg2]
    : [WALK[0][0] + (WALK[1][0] - WALK[0][0]) * leg1, WALK[0][1] + (WALK[1][1] - WALK[0][1]) * leg1];
  const profit = 5 * at[0] + 4 * at[1];
  LIVE.v = at[0]; LIVE.w = at[1];
  ax.clip();
  fillPoly(g, ax, REGION, 'rgba(110,231,255,0.14)', 'rgba(110,231,255,0.7)', 2.5);
  drawLine(g, ax, 5, 4, profit, GOLD, 1.5, [6, 6], 0.6);                              // the profit line through where we stand
  g.strokeStyle = GOLD; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(ax.X(0), ax.Y(0));
  const trail = leg2 > 0 ? [WALK[1], at] : [at];
  trail.forEach((p) => g.lineTo(ax.X(p[0]), ax.Y(p[1]))); g.stroke(); g.lineCap = 'butt';
  ax.unclip();
  REGION.forEach((p) => dot(g, ax.X(p[0]), ax.Y(p[1]), 4, 'rgba(200,210,230,0.7)'));
  dot(g, ax.X(at[0]), ax.Y(at[1]), 8, GOLD);
  label(g, st, `profit ${num(profit)}`, ax.X(at[0]) + 12, ax.Y(at[1]) - 16, GOLD, 'left', 14);
  const phase = s < 0.2 ? 0 : s < 0.5 ? 1 : s < 0.58 ? 2 : s < 0.82 ? 3 : 4;
  words(g, st, head, [
    [['start at the corner (0, 0): bake nothing, profit 0', 'bread earns 5 a tray, cakes 4, so go along the bread edge, until the oven runs out', 'the corner (4, 0): 4 trays of bread, profit 20. Next, which way is up?', 'up the oven edge: each step gives up some bread for more cake, a net gain', 'the corner (3, 1.5): profit 21. No neighbouring corner earns more: stop.'][phase], phase === 4 ? MINT : GOLD, '700'],
    [['the simplex method only walks from a corner to a neighbouring corner, and only uphill', 'bread edge: profit goes up 5 per tray; it stops at x = 4 because 6 × 4 = 24 oven hours', 'from here the flour limit is far off (x = 6); the oven limit is the wall we hit', 'between (4, 0) and (3, 1.5), profit goes from 20 to 21', 'the two neighbours of (3, 1.5) earn 20 and 18: both lower, so (3, 1.5) is the best corner'][phase], DIM],
  ]);
  g.textBaseline = 'alphabetic';
}

// ---- view 4: the table -----------------------------------------------------------------------------------------------
// see docs/wiki/linear-programming.md ("Reading the table")
// The same walk, done with numbers only. The table is exact fractions, so every zero is a real zero.
function tableView(g, st, head, body, s) {
  const S = SIMPLEX.steps, k = s < 0.34 ? 0 : s < 0.67 ? 1 : 2, step = S[k];
  LIVE.v = fnum(step.profit);
  const names = ['x', 'y', 's1', 's2', 's3', 's4'];
  const showPivot = (k < 2) && (s - (k === 0 ? 0 : 0.34)) > 0.1;
  const x = step.x.map(fstr), pc = step.enter, pr = step.leave;
  const T = step.T, m = T.length - 1;
  const text = [
    [`the start: all four limits unused (s1 … s4 are the unused amounts). Corner (0, 0), profit 0`, `bottom row: −5 and −4 are what one more tray of bread or cakes adds to profit. Most negative: −5, the x column`],
    [`after pivot 1: corner (${x[0]}, ${x[1]}), profit ${fstr(step.profit)}`, pr < 0 ? '' : `bottom row's most negative number is now ${fstr(T[m][1])} (column y). Smallest ratio: ${fstr(T[pr][6])} ÷ ${fstr(T[pr][1])} = ${fstr(fdiv(T[pr][6], T[pr][1]))}, the flour row`],
    [`after pivot 2: corner (${x[0]}, ${x[1]}), profit ${fstr(step.profit)}`, 'no negative number left in the bottom row: no move improves the profit. Done'],
  ][k];
  words(g, st, head, [[text[0], k === 2 ? MINT : GOLD, '700'], [text[1], DIM]]);
  // the table: header, one row per limit, a bottom row for the profit
  const W = 7, cols = ['x', 'y', 's1', 's2', 's3', 's4', ''], rowNames = step.basis.map((b) => names[b]).concat(['profit']);
  const px = Math.min(22, body.w / 15), lh = px * 1.6;
  const cw = Math.min(body.w * 0.9 / (W + 1), px * 4.6), x0 = body.x + (body.w - cw * (W + 1)) / 2, y0 = body.y + lh * 0.4;
  g.textBaseline = 'middle'; g.font = st.font(px * 0.75, '600'); g.fillStyle = DIM; g.textAlign = 'right';
  cols.forEach((c, j) => g.fillText(j === W - 1 ? '=' : c, x0 + (j + 2) * cw - px * 0.2, y0 + lh * 0.4));
  T.forEach((row, i) => {
    const y = y0 + lh * (i + 1.2);
    g.font = st.font(px * 0.8, '600'); g.fillStyle = i === m ? GOLD : DIM; g.textAlign = 'left';
    g.fillText(i === m ? 'profit' : rowNames[i], x0, y);
    row.forEach((v, j) => {
      const hot = showPivot && ((i === pr && j === pc) );
      if (hot) { g.fillStyle = 'rgba(255,213,74,0.25)'; g.fillRect(x0 + (j + 1) * cw + cw * 0.04, y - lh * 0.45, cw * 0.92, lh * 0.9); }
      const colHot = showPivot && j === pc && i === m, rowHot = showPivot && i === pr;
      g.font = st.font(px, hot ? '800' : '600'); g.textAlign = 'right';
      g.fillStyle = hot ? GOLD : colHot ? PINK : rowHot ? WHITE : fnum(v) === 0 ? 'rgba(200,210,230,0.3)' : WHITE;
      g.fillText(fstr(v), x0 + (j + 2) * cw - px * 0.2, y);
    });
  });
  g.strokeStyle = 'rgba(200,210,230,0.35)'; g.lineWidth = 1; g.setLineDash([4, 4]);
  g.beginPath(); g.moveTo(x0 + (W) * cw + cw * 0.04 - cw * 0.0, y0 + lh * 0.7); g.lineTo(x0 + W * cw + cw * 0.04, y0 + lh * (m + 1.7)); g.stroke();
  g.beginPath(); g.moveTo(x0 + cw, y0 + lh * (m + 1.2) - lh * 0.5); g.lineTo(x0 + (W + 1) * cw, y0 + lh * (m + 1.2) - lh * 0.5); g.stroke(); g.setLineDash([]);
  // how to read a corner off the table
  const yy = y0 + lh * (m + 3);
  g.textAlign = 'center'; g.font = st.font(Math.max(12, px * 0.8), '600'); g.fillStyle = MINT;
  const rd = `a column that is a single 1 gives its value from the right side: x = ${x[0]}, y = ${x[1]}; the other columns are 0`;
  let fs = Math.max(12, px * 0.8); const w = g.measureText(rd).width; if (w > body.w) { fs *= body.w / w; g.font = st.font(fs, '600'); }
  g.fillText(rd, body.x + body.w / 2, yy);
  g.textBaseline = 'alphabetic';
}

// ---- view 5: no best answer ------------------------------------------------------------------------------------------
// see docs/wiki/linear-programming.md ("When there is no best answer")
// Two things can go wrong. Infeasible: the limits contradict each other, so the region is empty. Unbounded: the region has no far
// end in the direction profit grows, so there is no "best". (A real business is never unbounded: a limit has been forgotten.)
function noBestView(g, st, head, body, s) {
  const second = s >= 0.5, t = second ? (s - 0.5) / 0.5 : s / 0.5;
  LIVE.v = second ? 1 : 0;
  const ax = plane(g, st, body, 3, 3, 4, 3.2);
  ax.clip();
  if (!second) {
    const a = ramp(t, 0.1, 0.4), b = ramp(t, 0.4, 0.7);
    const BIG = [[-BOX, -BOX], [BOX, -BOX], [BOX, BOX], [-BOX, BOX]];
    if (a > 0) { fillPoly(g, ax, clipPoly(BIG, 1, 1, 2), `rgba(110,231,255,${0.2 * a})`, null); drawLine(g, ax, 1, 1, 2, CYAN, 3, null, a); }
    if (b > 0) { fillPoly(g, ax, clipPoly(BIG, -1, -1, -4), `rgba(255,122,184,${0.2 * b})`, null); drawLine(g, ax, 1, 1, 4, PINK, 3, null, b); }
  } else {
    const pts = clipPoly(clipPoly(clipPoly(clipPoly([[-BOX, -BOX], [BOX, -BOX], [BOX, BOX], [-BOX, BOX]], -1, 0, 0), 0, -1, 0), 1, -1, 2), -1, 1, 2);
    fillPoly(g, ax, pts, 'rgba(110,231,255,0.18)', CYAN, 2.5);
    const P = 2 + 14 * ramp(t, 0.35, 1);
    drawLine(g, ax, 1, 1, P, GOLD, 2, [7, 6], t > 0.3 ? 0.9 : 0);
    g.strokeStyle = GOLD; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(ax.X(0), ax.Y(0)); g.lineTo(ax.X(2), ax.Y(0)); g.stroke(); g.lineCap = 'butt';
  }
  ax.unclip();
  if (second) { dot(g, ax.X(0), ax.Y(0), 6, GOLD); dot(g, ax.X(2), ax.Y(0), 6, GOLD); }
  const L1 = second ? [
    t < 0.35 ? 'unbounded: x − y ≤ 2 and y − x ≤ 2 leave a diagonal strip with no far end' : 'maximise x + y: slide the profit line up the strip. It never has to stop', t < 0.35 ? GOLD : RED,
  ] : [t < 0.4 ? 'infeasible: first limit, x + y ≤ 2' : t < 0.7 ? 'second limit, x + y ≥ 4 (the same as −x − y ≤ −4)' : 'no point obeys both limits: the feasible region is empty, so there is no best choice', t < 0.7 ? GOLD : RED];
  words(g, st, head, [
    [L1[0], L1[1], '700'],
    [second ? 'the simplex method notices: after one pivot, the column that should rise has no limit in the way' : 'real solvers detect this with an extra opening stage (not shown here)', DIM],
  ]);
  g.textBaseline = 'alphabetic';
}

// ---- view 6: what an hour is worth -----------------------------------------------------------------------------------
// see docs/wiki/linear-programming.md ("What one more hour is worth")
// Move the oven limit from 24 hours to 30 and re-find the best corner each time. Profit rises along a straight line of slope
// 0.75 per hour: the "shadow price" of oven time. It stays 0.75 as long as the best corner stays where the oven and flour lines meet.
function priceView(g, st, head, body, s) {
  const ax = plane(g, st, body, ...VIEW_PLANE);
  const c = 24 + 6 * ramp(s, 0.15, 0.7);
  const b = bestWithOven(c), gain = b.profit - 21;
  LIVE.v = c; LIVE.w = b.profit;
  const lims = LIMITS.map((L) => (L.name === 'oven' ? { ...L, c } : L));
  const P = feasiblePoly(lims);
  ax.clip();
  drawLine(g, ax, 6, 4, 24, 'rgba(255,159,90,0.35)', 2, [6, 6]);
  fillPoly(g, ax, P, 'rgba(110,231,255,0.15)', 'rgba(110,231,255,0.7)', 2.5);
  drawLine(g, ax, 6, 4, c, LIMIT_COLORS[0], 3.5);
  drawLine(g, ax, 5, 4, b.profit, GOLD, 1.5, [6, 6], 0.7);
  ax.unclip();
  dot(g, ax.X(b.x), ax.Y(b.y), 7, GOLD);
  label(g, st, `(${num(b.x)}, ${num(b.y)})`, ax.X(b.x) + 11, ax.Y(b.y) - 14, GOLD);
  label(g, st, 'oven', ax.X((c - 11.6) / 6) + 10, ax.Y(2.9), LIMIT_COLORS[0], 'left', 12);
  words(g, st, head, [
    [`oven hours ${num(c)}: best profit ${num(b.profit)} at (${num(b.x)}, ${num(b.y)})`, GOLD, '700'],
    [c - 24 < 0.05 ? 'start: 24 hours, best profit 21. What would more oven time be worth?' : `${num(c - 24)} more hours: profit up by ${num(gain)}, which is ${num(gain / (c - 24))} per hour, whatever the amount`, c - 24 < 0.05 ? DIM : MINT],
  ]);
  g.textBaseline = 'alphabetic';
}
