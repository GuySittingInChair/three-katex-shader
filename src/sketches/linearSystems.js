import { createStage } from '../lib/stage2d.js';
import { caption } from '../lib/bit.js';

// Solving Linear Systems: Where the Lines Meet. A "linear system" is a few equations that all have to be true at once,
// like x + 2y = 5 and 3x − y = 1. Each equation draws a straight line; a solution is a point on every line.
// Gaussian elimination solves a system by rewriting it with "row operations" (swap two equations, or take away a
// multiple of one equation from another) until the answer can be read off. Row operations never change the
// solutions, and the sketch shows why: the new line always passes through the same meeting point.
// The sketch cycles through six views (or pins one with the "show" slider):
//   two lines            one solution: row 2 is turned into "0x − 7y = −14" and the meeting point never moves
//   the same, as arrows  the column picture: add 1 × one arrow and 2 × another to reach the target arrow
//   parallel lines       no solution: elimination ends in the impossible "0 = −3"
//   the same line twice  infinitely many solutions: elimination ends in "0 = 0", one equation too many
//   three unknowns       elimination step by step on a table of numbers, then solving from the bottom up
//   fit a curve          a real use: the one parabola through three points is the answer to a 3-equation system
// see docs/wiki/sketches/linearSystems.md · docs/wiki/linear-systems.md

// ---- exact arithmetic (exported so tests/linearSystems.test.mjs can check every step) ---------------------------
// see docs/wiki/linear-systems.md ("Why fractions, not decimals")
// A fraction is { n, d } (top and bottom, in lowest terms, bottom always above 0). Doing the sums with whole numbers
// means every zero the elimination makes is exactly zero, not "0.0000000001".
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
export const fr = (n, d = 1) => { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d) || 1; return { n: n / g, d: d / g }; };
export const fadd = (a, b) => fr(a.n * b.d + b.n * a.d, a.d * b.d);
export const fsub = (a, b) => fr(a.n * b.d - b.n * a.d, a.d * b.d);
export const fmul = (a, b) => fr(a.n * b.n, a.d * b.d);
export const fdiv = (a, b) => fr(a.n * b.d, a.d * b.n);
export const fzero = (a) => a.n === 0;
export const fnum = (a) => a.n / a.d;
export const fstr = (a) => (a.d === 1 ? `${a.n}` : `${a.n}/${a.d}`).replace('-', '−');
const flatex = (a) => (a.d === 1 ? `${a.n}` : `\\tfrac{${a.n}}{${a.d}}`);
export const toFractions = (rows) => rows.map((r) => r.map((v) => fr(v)));
const copy = (M) => M.map((r) => r.slice());

// ---- Gaussian elimination -----------------------------------------------------------------------------------------
// see docs/wiki/linear-systems.md ("Row operations" and "Gaussian elimination")
// M is an "augmented matrix": one row per equation, the numbers in front of the unknowns, then the right-hand side.
// forward() works down the columns. In each column it finds a row with a non-zero number to be the "pivot" (swapping
// rows if the top one has a zero), then takes a multiple of the pivot row off every row below, so that column is
// zero below the pivot. It records every move as a step, so the sketch can replay them.
export function forward(M0) {
  const M = copy(M0), rows = M.length, cols = M[0].length - 1;
  const steps = [{ op: 'the system, as a table of numbers', M: copy(M), pivotRow: -1, row: -1 }];
  const pivots = [];
  let r = 0;
  for (let c = 0; c < cols && r < rows; c++) {
    let p = r;
    while (p < rows && fzero(M[p][c])) p++;
    if (p === rows) continue;                                  // nothing to use in this column: move on to the next
    if (p !== r) { [M[r], M[p]] = [M[p], M[r]]; steps.push({ op: `swap row ${r + 1} and row ${p + 1}`, M: copy(M), pivotRow: r, row: p }); }
    for (let i = r + 1; i < rows; i++) {
      if (fzero(M[i][c])) continue;
      const k = fdiv(M[i][c], M[r][c]);                        // how many copies of the pivot row cancel this entry
      M[i] = M[i].map((v, j) => fsub(v, fmul(k, M[r][j])));
      const mag = fr(Math.abs(k.n), k.d);
      const times = mag.n === 1 && mag.d === 1 ? '' : `${fstr(mag)} × `;
      steps.push({ op: `row ${i + 1} ← row ${i + 1} ${k.n < 0 ? '+' : '−'} ${times}row ${r + 1}`, M: copy(M), pivotRow: r, row: i });
    }
    pivots.push([r, c]);
    r++;
  }
  return { M, steps, pivots };
}

// Finds out what a system's answer looks like, then the answer itself.
//   rank = how many equations are really independent (the pivots); rankAug = the same, counting the right-hand side.
//   rankAug > rank: some row reads 0 = (something not 0): no solution (inconsistent).
//   otherwise rank = number of unknowns: exactly one solution; fewer: infinitely many (dependent).
export function solve(M0) {
  const { M, steps, pivots } = forward(M0);
  const cols = M[0].length - 1;
  const rank = pivots.length;
  const rankAug = M.filter((row) => row.some((v) => !fzero(v))).length;
  const free = [...Array(cols).keys()].filter((c) => !pivots.some(([, pc]) => pc === c));
  if (rankAug > rank) return { kind: 'none', rank, rankAug, steps, M, pivots, free };
  // back-substitution: from the last pivot row up, each unknown is (right side − the ones already known) ÷ its number
  const back = (vals, homogeneous) => {
    const x = Array(cols).fill(fr(0));
    free.forEach((c, i) => { x[c] = vals[i]; });
    for (let k = pivots.length - 1; k >= 0; k--) {
      const [r, c] = pivots[k];
      let s = homogeneous ? fr(0) : M[r][cols];
      for (let j = c + 1; j < cols; j++) s = fsub(s, fmul(M[r][j], x[j]));
      x[c] = fdiv(s, M[r][c]);
    }
    return x;
  };
  const x = back(free.map(() => fr(0)), false);
  const dirs = free.map((_, i) => back(free.map((__, j) => (i === j ? fr(1) : fr(0))), true));
  return { kind: free.length ? 'many' : 'unique', rank, rankAug, steps, M, pivots, free, x, dirs };
}

// ---- the systems in the sketch ------------------------------------------------------------------------------------
export const TWO = [[1, 2, 5], [3, -1, 1]];            // x + 2y = 5, 3x − y = 1: meet at (1, 2)
export const PARALLEL = [[1, 2, 5], [2, 4, 7]];        // the second line is the first one's slope, in the wrong place
export const SAME = [[1, 2, 5], [2, 4, 10]];           // the second equation is the first, doubled
export const THREE = [[1, 1, 1, 6], [2, -1, 1, 3], [1, 2, -1, 2]];   // x + y + z = 6 …: (1, 2, 3)
export const POINTS = [[-1, 6], [1, 2], [2, 3]];       // three points to fit a parabola through
// y = a x² + b x + c through each point: a·x² + b·x + c = y, a row of the table is [x², x, 1 | y]
export const FIT = POINTS.map(([x, y]) => [x * x, x, 1, y]);

export const SOLVED = {
  two: solve(toFractions(TWO)), parallel: solve(toFractions(PARALLEL)), same: solve(toFractions(SAME)),
  three: solve(toFractions(THREE)), fit: solve(toFractions(FIT)),
};

// "row 2 minus k times row 1" on plain numbers: the one row operation the first three views animate.
// (k grows from 0 to its full size, so the sketch can show the second line turning into its final form.)
export const rowMinus = (R2, R1, k) => R2.map((v, i) => v - k * R1[i]);
const FULL_K = { two: 3, parallel: 2, same: 2 };       // the full row operation: row 2 − 3 × row 1, or − 2 × row 1

// A line a·x + b·y = c, as the point on it nearest the origin and a direction along it (null if a = b = 0: no line at all).
export function lineOf(a, b, c) {
  const n2 = a * a + b * b;
  if (n2 < 1e-12) return null;
  const n = Math.sqrt(n2);
  return { p: [(a * c) / n2, (b * c) / n2], d: [-b / n, a / n] };
}

// Where two lines a1 x + b1 y = c1 and a2 x + b2 y = c2 meet (Cramer's rule), or null if they are parallel.
export function meet(L1, L2) {
  const det = L1[0] * L2[1] - L1[1] * L2[0];
  if (Math.abs(det) < 1e-12) return null;
  return [(L1[2] * L2[1] - L1[1] * L2[2]) / det, (L1[0] * L2[2] - L1[2] * L2[0]) / det];
}

// The column picture: x copies of one arrow plus y copies of another, added tip to tail.
export const COLS = { a1: [1, 3], a2: [2, -1], b: [5, 1] };
export const combine = (x, y) => [x * COLS.a1[0] + y * COLS.a2[0], x * COLS.a1[1] + y * COLS.a2[1]];

// ---- timing -------------------------------------------------------------------------------------------------------
const VIEWS = ['two lines', 'the same, as arrows', 'parallel lines', 'the same line twice', 'three unknowns', 'fit a curve'];
const SHOW = ['cycle through all six', ...VIEWS];
const EPISODE = 20;               // seconds per view
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const ease = (s) => s * s * (3 - 2 * s);
export const ramp = (s, a, b) => ease(clamp01((s - a) / (b - a)));
// the row operation happens between 25 % and 62 % of the way through a view
export const OP_FROM = 0.25, OP_TO = 0.62;

const CYAN = '#6ee7ff', GOLD = '#ffd54a', PINK = '#ff7ab8', MINT = '#7dffb0', RED = '#ff6b6b', DIM = 'rgba(200,210,230,0.55)', WHITE = 'rgba(235,240,250,0.92)';
const LIVE = { view: 0, a: 0, b: 0, c: 0, k: 0, step: 0, fit: 0 };

export default {
  name: 'Solving Linear Systems: Where the Lines Meet',
  description:
    'Equations that must all be true at once. Two lines cross at one point, and taking one equation away from another ' +
    'turns a line without moving that point; the same answer seen as arrows to add up; parallel lines that give ' +
    '0 = −3 (no solution); one line written twice (0 = 0, infinitely many); three unknowns solved on a table of numbers, ' +
    'bottom up; and the one curve y = ax² + bx + c through three points, found by solving.',
  tags: ['linear system', 'linear systems', 'system of equations', 'simultaneous equations', 'gaussian elimination', 'row reduction', 'row operations', 'rank', 'consistent', 'inconsistent', 'linear algebra', 'back substitution', 'curve fitting'],
  category: 'Linear Algebra',
  mode: '3d',

  motion(t, params) {
    const pinned = Math.round(params?.show ?? 0);
    const ep = Math.floor(t / EPISODE);
    return { view: pinned ? pinned - 1 : ep % VIEWS.length, s: (t % EPISODE) / EPISODE, ep };
  },

  latex: (params, hl) => {
    const L = LIVE, v = VIEWS[L.view];
    const sys = (rows) => `\\begin{aligned}${rows.join(' \\\\ ')}\\end{aligned}`;
    const aug = (rows, cols) => `\\left[\\begin{array}{${'c'.repeat(cols)}|c}${rows.join(' \\\\ ')}\\end{array}\\right]`;
    switch (v) {
      case 'two lines':
        return `${aug([`1&2&5`, `${hl(L.a, 2)}&${hl(L.b, 2)}&${hl(L.c, 2)}`], 2)} \\\\ \\text{row 2} \\leftarrow \\text{row 2} - ${hl(L.k, 2)} \\cdot \\text{row 1} \\\\ ${caption('The meeting point (1, 2) never moves.')}`;
      case 'the same, as arrows':
        return `${hl(L.a, 2)}\\begin{bmatrix}1\\\\3\\end{bmatrix} + ${hl(L.b, 2)}\\begin{bmatrix}2\\\\-1\\end{bmatrix} = \\begin{bmatrix}${hl(L.c, 2)}\\\\${hl(L.k, 2)}\\end{bmatrix} \\\\ ${caption('Target: (5, 1). Same answer as the lines.')}`;
      case 'parallel lines':
        return `${aug([`1&2&5`, `${hl(L.a, 2)}&${hl(L.b, 2)}&${hl(L.c, 2)}`], 2)} \\\\ \\text{row 2} - ${hl(L.k, 2)} \\cdot \\text{row 1} \\\\ ${caption(L.k > 1.99 ? 'Last row: 0 = −3. No solution.' : 'Same slope, so they never meet.')}`;
      case 'the same line twice':
        return `${aug([`1&2&5`, `${hl(L.a, 2)}&${hl(L.b, 2)}&${hl(L.c, 2)}`], 2)} \\\\ \\text{row 2} - ${hl(L.k, 2)} \\cdot \\text{row 1} \\\\ ${caption(L.k > 1.99 ? 'Last row: 0 = 0. Infinitely many solutions.' : 'The second equation is the first, doubled.')}`;
      case 'three unknowns': {
        const st = SOLVED.three.steps[L.step];
        return `${aug(st.M.map((r) => r.map(flatex).join('&')), 3)} \\\\ ${caption(st.op)}`;
      }
      default:
        return sys([`a - b + c &= 6`, `a + b + c &= 2`, `4a + 2b + c &= 3`]) + ` \\\\ ${L.fit ? `y = ${L.a === 1 ? '' : hl(L.a, 0)}x^2${L.b < 0 ? '-' : '+'} ${hl(Math.abs(L.b), 0)}x + ${hl(L.c, 0)}` : ''} \\\\ ${caption('Three points, three unknowns a, b, c.')}`;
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
    [twoLines, asArrows, parallel, sameLine, threeUnknowns, fitCurve][m.view](g, st, head, body, m.s);
    st.end();
  },

  dispose(ctx, state) {
    state.stage.dispose();
  },
};

// ---- drawing helpers ----------------------------------------------------------------------------------------------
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
// "3x − 1y = 1" from three numbers, to two decimals
const eqn = (a, b, c) => `${num(a)}x ${b < 0 ? '−' : '+'} ${num(Math.abs(b))}y = ${num(c)}`;

// A square-scaled picture of the plane: one unit looks the same sideways and up, so a slope on screen is the true slope.
// cx, cy: the point at the middle; halfW: half the width, in units. Returns X(x) and Y(y), which turn units into pixels.
function plane(g, st, body, cx, cy, halfW) {
  const pad = 8, bx = body.x + pad, by = body.y + 2, bw = body.w - 2 * pad, bh = body.h - 4;
  const sc = bw / (2 * halfW), halfH = bh / (2 * sc);
  const X = (x) => bx + bw / 2 + (x - cx) * sc, Y = (y) => by + bh / 2 - (y - cy) * sc;
  g.save(); g.beginPath(); g.rect(bx, by, bw, bh); g.clip();
  g.font = st.font(11); g.fillStyle = DIM; g.textBaseline = 'top';
  for (let x = Math.ceil(cx - halfW); x <= cx + halfW; x++) {
    g.strokeStyle = x === 0 ? 'rgba(160,175,205,0.45)' : 'rgba(160,175,205,0.12)'; g.lineWidth = 1;
    g.beginPath(); g.moveTo(X(x), by); g.lineTo(X(x), by + bh); g.stroke();
    g.textAlign = 'center'; g.fillText(String(x).replace('-', '−'), X(x), by + bh - 15);
  }
  g.textAlign = 'left'; g.textBaseline = 'middle';
  for (let y = Math.ceil(cy - halfH); y <= cy + halfH; y++) {
    g.strokeStyle = y === 0 ? 'rgba(160,175,205,0.45)' : 'rgba(160,175,205,0.12)';
    g.beginPath(); g.moveTo(bx, Y(y)); g.lineTo(bx + bw, Y(y)); g.stroke();
    g.fillText(String(y).replace('-', '−'), bx + 4, Y(y));
  }
  g.restore();
  g.strokeStyle = 'rgba(160,175,205,0.28)'; g.lineWidth = 1; g.strokeRect(bx, by, bw, bh);
  return { X, Y, sc, bx, by, bw, bh, clip() { g.save(); g.beginPath(); g.rect(bx, by, bw, bh); g.clip(); }, unclip() { g.restore(); } };
}
// the line a·x + b·y = c, drawn long enough to run off every edge (the plane's clip cuts it)
function drawLine(g, ax, a, b, c, color, w = 3, dash = null, alpha = 1) {
  const L = lineOf(a, b, c);
  if (!L || alpha <= 0) return;
  g.globalAlpha = alpha; g.strokeStyle = color; g.lineWidth = w; g.setLineDash(dash || []);
  g.beginPath(); g.moveTo(ax.X(L.p[0] - 80 * L.d[0]), ax.Y(L.p[1] - 80 * L.d[1])); g.lineTo(ax.X(L.p[0] + 80 * L.d[0]), ax.Y(L.p[1] + 80 * L.d[1])); g.stroke();
  g.setLineDash([]); g.globalAlpha = 1;
}
function dot(g, x, y, r, color) {
  g.fillStyle = color; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#04050a'; g.lineWidth = 1.5; g.stroke();
}
function label(g, st, text, x, y, color, align = 'left', px = 13) {
  g.font = st.font(px, '600'); g.fillStyle = color; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(text, x, y);
}
function arrow(g, x0, y0, x1, y1, color, w = 3.5) {
  const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy);
  if (len < 2) return;
  const ux = dx / len, uy = dy / len, hd = Math.min(12, len * 0.4);
  g.strokeStyle = color; g.fillStyle = color; g.lineWidth = w; g.lineCap = 'round';
  g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1 - ux * hd * 0.6, y1 - uy * hd * 0.6); g.stroke();
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(x1 - ux * hd - uy * hd * 0.5, y1 - uy * hd + ux * hd * 0.5); g.lineTo(x1 - ux * hd + uy * hd * 0.5, y1 - uy * hd - ux * hd * 0.5); g.closePath(); g.fill();
  g.lineCap = 'butt';
}

// ---- view 1: two lines, one meeting point -------------------------------------------------------------------------
// see docs/wiki/linear-systems.md ("A line for each equation" and "Row operations")
// Line 1 (cyan) is x + 2y = 5. Line 2 (pink) starts as 3x − y = 1. The row operation "row 2 − k × row 1" is applied a
// little at a time, k growing from 0 to 3: line 2 swings round, but always through (1, 2), until it reads 0x − 7y = −14
// (the flat line y = 2). Every equation of the form "row 2 − k × row 1" is true at (1, 2), so every line it draws passes there.
function twoLines(g, st, head, body, s) {
  const ax = plane(g, st, body, 1.5, 1.5, 4.2);
  const p = ramp(s, OP_FROM, OP_TO), k = FULL_K.two * p;
  const [a, b, c] = rowMinus(TWO[1], TWO[0], k);
  LIVE.a = a; LIVE.b = b; LIVE.c = c; LIVE.k = k;
  const done = s > 0.7, X = SOLVED.two.x.map(fnum);
  words(g, st, head, [
    [s < OP_FROM ? 'two equations, two lines: a solution is a point on both' : done ? `row 2 is now ${num(a)}x ${b < 0 ? '−' : '+'} ${num(Math.abs(b))}y = ${num(c)}: y = ${num(c / b)}, then x = 5 − 2 × ${num(c / b)} = ${num(X[0])}` : `taking away ${num(k)} × row 1 from row 2`, GOLD, '700'],
    [s < OP_FROM ? `x + 2y = 5 (blue)    3x − y = 1 (pink)` : `x + 2y = 5 (blue)    ${eqn(a, b, c)} (pink)`, DIM],
  ]);
  ax.clip();
  drawLine(g, ax, ...TWO[1], 'rgba(255,122,184,0.3)', 2, [6, 6]);                   // where line 2 started
  drawLine(g, ax, ...TWO[0], CYAN, 3);
  drawLine(g, ax, a, b, c, PINK, 3);
  ax.unclip();
  dot(g, ax.X(X[0]), ax.Y(X[1]), 6, GOLD);
  label(g, st, `(${X[0]}, ${X[1]})`, ax.X(X[0]) + 11, ax.Y(X[1]) - 14, GOLD);
  g.textBaseline = 'alphabetic';
}

// ---- view 2: the same system as arrows ----------------------------------------------------------------------------
// see docs/wiki/linear-systems.md ("The same system as arrows")
// Read x + 2y = 5, 3x − y = 1 by columns: how much of the arrow (1, 3) and how much of the arrow (2, −1) add up to the
// target arrow (5, 1)? The answer, 1 and 2, is the same pair of numbers as the meeting point of the lines.
function asArrows(g, st, head, body, s) {
  const ax = plane(g, st, body, 2.8, 1.2, 4.4);
  const [x, y] = SOLVED.two.x.map(fnum);
  const xs = x * ramp(s, 0.2, 0.5), ys = y * ramp(s, 0.5, 0.85);
  const [rx, ry] = combine(xs, ys);
  LIVE.a = xs; LIVE.b = ys; LIVE.c = rx; LIVE.k = ry;
  const O = [ax.X(0), ax.Y(0)], P = (v) => [ax.X(v[0]), ax.Y(v[1])];
  const a1 = COLS.a1, a2 = COLS.a2, tip1 = [xs * a1[0], xs * a1[1]];
  words(g, st, head, [
    [s < 0.2 ? 'the same equations, read as arrows: which mix of two arrows reaches the gold one?' : `${num(xs)} × (1, 3) + ${num(ys)} × (2, −1) = (${num(rx)}, ${num(ry)})`, GOLD, '700'],
    [s < 0.85 ? 'blue arrow: (1, 3)    pink arrow: (2, −1)    gold arrow: the target (5, 1)' : 'it reaches (5, 1): 1 and 2 again, the same answer as the meeting point', s < 0.85 ? DIM : MINT],
  ]);
  ax.clip();
  g.globalAlpha = 0.28;                                                              // the full-size arrows, faint, at the origin
  arrow(g, ...O, ...P(a1), CYAN, 2); arrow(g, ...O, ...P(a2), PINK, 2);
  g.globalAlpha = 1;
  ax.unclip();
  arrow(g, ...O, ...P(COLS.b), 'rgba(255,213,74,0.55)', 3);
  arrow(g, ...O, ...P(tip1), CYAN, 4);
  arrow(g, ...P(tip1), ...P([tip1[0] + ys * a2[0], tip1[1] + ys * a2[1]]), PINK, 4);
  dot(g, ...O, 4, WHITE);
  g.textBaseline = 'alphabetic';
}

// ---- views 3 and 4: parallel lines, and one line twice ------------------------------------------------------------
// see docs/wiki/linear-systems.md ("When there is no solution" and "When there are too many")
// Both start with the first equation x + 2y = 5, and a second whose x and y numbers are exactly double. Take 2 × row 1
// from row 2 and the x and y numbers both become 0. What is left on the right decides it: −3 (no solution) or 0
// (nothing new, so one whole line of solutions).
function parallel(g, st, head, body, s) {
  const ax = plane(g, st, body, 1.5, 1.5, 4.6);
  const p = ramp(s, OP_FROM, OP_TO), k = FULL_K.parallel * p;
  const [a, b, c] = rowMinus(PARALLEL[1], PARALLEL[0], k);
  LIVE.a = a; LIVE.b = b; LIVE.c = c; LIVE.k = k;
  const end = p > 0.999;
  words(g, st, head, [
    [s < OP_FROM ? 'two lines with the same slope: side by side, they never meet' : end ? 'row 2 − 2 × row 1 is 0x + 0y = −3, which is false: no solution' : `taking away ${num(k)} × row 1 from row 2`, end ? RED : GOLD, '700'],
    [end ? 'inconsistent: no point is on both lines. (Rank 1 for the left side, 2 with the right side.)' : `x + 2y = 5 (blue)    ${s < OP_FROM ? '2x + 4y = 7' : eqn(a, b, c)} (pink)`, end ? RED : DIM],
  ]);
  ax.clip();
  drawLine(g, ax, ...PARALLEL[1], 'rgba(255,122,184,0.3)', 2, [6, 6]);
  drawLine(g, ax, ...PARALLEL[0], CYAN, 3);
  drawLine(g, ax, a, b, c, PINK, 3, null, end ? 0 : 1);
  ax.unclip();
  g.textBaseline = 'alphabetic';
}

function sameLine(g, st, head, body, s) {
  const ax = plane(g, st, body, 1.5, 1.5, 4.6);
  const p = ramp(s, OP_FROM, OP_TO), k = FULL_K.same * p;
  const [a, b, c] = rowMinus(SAME[1], SAME[0], k);
  LIVE.a = a; LIVE.b = b; LIVE.c = c; LIVE.k = k;
  const end = p > 0.999;
  const sol = SOLVED.same, slide = 1.5 + 2 * Math.sin(s * Math.PI * 4);               // the free choice: y = slide
  const pt = [fnum(sol.x[0]) + fnum(sol.dirs[0][0]) * slide, fnum(sol.x[1]) + fnum(sol.dirs[0][1]) * slide];
  words(g, st, head, [
    [s < OP_FROM ? 'the second equation is the first, doubled: one line, drawn twice' : end ? 'row 2 − 2 × row 1 is 0 = 0: true, but it says nothing new' : `taking away ${num(k)} × row 1 from row 2`, end ? MINT : GOLD, '700'],
    [`dependent: every point on the line works. Try (${num(pt[0])}, ${num(pt[1])}): x + 2y = ${num(pt[0] + 2 * pt[1])}, 2x + 4y = ${num(2 * pt[0] + 4 * pt[1])}`, MINT],
  ]);
  ax.clip();
  drawLine(g, ax, a, b, c, PINK, 7, null, end ? 0.0 : Math.max(0, 1 - p) * 0.9 + 0.1);
  drawLine(g, ax, ...SAME[0], CYAN, 3);
  ax.unclip();
  if (s > 0.1) dot(g, ax.X(pt[0]), ax.Y(pt[1]), 6, GOLD);
  g.textBaseline = 'alphabetic';
}

// ---- view 5: three unknowns, on a table of numbers ----------------------------------------------------------------
// see docs/wiki/linear-systems.md ("Three unknowns" and "Solving from the bottom up")
// Three planes in space would be hard to read, so this view works on the table of numbers instead: the same moves.
// Each row operation zeroes one number below a pivot, until the table is a staircase and the bottom row gives z.
function threeUnknowns(g, st, head, body, s) {
  const S = SOLVED.three, n = S.steps.length - 1;                                  // the number of row operations (3)
  const idx = s < 0.08 ? 0 : Math.min(n, 1 + Math.floor((s - 0.08) / 0.16));
  LIVE.step = idx;
  const step = S.steps[idx];
  const sol = S.x.map(fstr);
  words(g, st, head, [
    [idx === 0 ? 'three equations, three unknowns x, y, z, as a table: one row each' : step.op, GOLD, '700'],
    [idx < n ? 'each move zeroes one number below a pivot: a staircase of zeros' : s < 0.6 ? 'a staircase: now solve from the bottom up' : 'solve from the bottom up: the last row has only z', DIM],
  ]);
  const box = { x: body.x, y: body.y + body.h * 0.02, w: body.w, h: body.h * 0.5 };
  drawMatrix(g, st, box, step.M, { row: step.row, pivotRow: step.pivotRow });
  // the moves so far, small, under the table
  g.textAlign = 'center'; g.textBaseline = 'middle';
  S.steps.slice(1).forEach((q, i) => {
    g.font = st.font(13, i + 1 === idx ? '700' : ''); g.fillStyle = i + 1 === idx ? GOLD : i + 1 < idx ? WHITE : 'rgba(200,210,230,0.25)';
    g.fillText(`${i + 1}. ${q.op}`, body.x + body.w / 2, body.y + body.h * 0.55 + i * 22 * Math.max(0.75, Math.min(1.4, st.h / 800)));
  });
  // reading off the answer, last row first
  const back = [
    [0.60, `z: row 3 says (−7/3) z = −7, so z = ${sol[2]}`],
    [0.72, `y: row 2 says −3y − z = −9, so −3y = −9 + ${sol[2]}, y = ${sol[1]}`],
    [0.84, `x: row 1 says x + y + z = 6, so x = 6 − ${sol[1]} − ${sol[2]} = ${sol[0]}`],
  ];
  back.forEach(([at, text], i) => {
    if (s < at) return;
    const alpha = clamp01((s - at) / 0.05);
    g.globalAlpha = alpha; g.textAlign = 'center'; g.textBaseline = 'middle';
    let px = 15; g.font = st.font(px, '600');
    const w = g.measureText(text).width; if (w > body.w) { px *= body.w / w; g.font = st.font(px, '600'); }
    g.fillStyle = MINT; g.fillText(text, body.x + body.w / 2, body.y + body.h * 0.55 + (n + 1 + i) * 22 * Math.max(0.75, Math.min(1.4, st.h / 800)) + 10);
    g.globalAlpha = 1;
  });
  g.textBaseline = 'alphabetic';
}

// A table of numbers in square brackets, with a dashed bar before the last column (the right-hand sides).
// row: the row just changed (pink); pivotRow: the row being used to change it (gold).
function drawMatrix(g, st, box, M, { row = -1, pivotRow = -1 } = {}) {
  const rows = M.length, cols = M[0].length, strs = M.map((r) => r.map(fstr));
  let px = 30;
  const measure = () => {
    g.font = st.font(px, '600');
    let cw = 0;
    for (const r of strs) for (const t of r) cw = Math.max(cw, g.measureText(t).width);
    return cw + px * 0.9;
  };
  let cw = measure();
  const gap = () => px * 0.55;
  if (cols * cw + gap() > box.w * 0.9) { px *= (box.w * 0.9) / (cols * cw + gap()); cw = measure(); }
  const lh = px * 1.55, W = cols * cw + gap(), H = rows * lh;
  const x0 = box.x + (box.w - W) / 2, y0 = box.y + (box.h - H) / 2;
  g.textAlign = 'right'; g.textBaseline = 'middle';
  strs.forEach((r, i) => {
    g.fillStyle = i === row ? PINK : i === pivotRow ? GOLD : WHITE;
    r.forEach((t, j) => g.fillText(t, x0 + (j + 1) * cw - px * 0.3 + (j === cols - 1 ? gap() : 0), y0 + i * lh + lh / 2));
  });
  g.strokeStyle = 'rgba(200,210,230,0.7)'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(x0 + 6, y0 - 2); g.lineTo(x0 - 4, y0 - 2); g.lineTo(x0 - 4, y0 + H + 2); g.lineTo(x0 + 6, y0 + H + 2); g.stroke();
  g.beginPath(); g.moveTo(x0 + W - 6, y0 - 2); g.lineTo(x0 + W + 4, y0 - 2); g.lineTo(x0 + W + 4, y0 + H + 2); g.lineTo(x0 + W - 6, y0 + H + 2); g.stroke();
  g.setLineDash([4, 4]); g.beginPath(); g.moveTo(x0 + (cols - 1) * cw + gap() / 2 + px * 0.1, y0); g.lineTo(x0 + (cols - 1) * cw + gap() / 2 + px * 0.1, y0 + H); g.stroke(); g.setLineDash([]);
}

// ---- view 6: a use, fitting a curve --------------------------------------------------------------------------------
// see docs/wiki/linear-systems.md ("A real use: the curve through three points")
// A parabola y = a x² + b x + c has three unknowns. Each point it must pass through is one equation in a, b, c, and
// those equations are linear in a, b, c even though the curve is not a line. Solving the system gives the parabola.
function fitCurve(g, st, head, body, s) {
  const [a, b, c] = SOLVED.fit.x.map(fnum);
  const pad = 8, bx = body.x + pad, by = body.y + 2, bw = body.w - 2 * pad, bh = body.h - 4;
  const xr = [-2, 3.4], yr = [-0.5, 11];
  const X = (x) => bx + ((x - xr[0]) / (xr[1] - xr[0])) * bw, Y = (y) => by + bh - ((y - yr[0]) / (yr[1] - yr[0])) * bh;
  g.save(); g.beginPath(); g.rect(bx, by, bw, bh); g.clip();
  g.font = st.font(11); g.fillStyle = DIM;
  for (let x = Math.ceil(xr[0]); x <= xr[1]; x++) { g.strokeStyle = x === 0 ? 'rgba(160,175,205,0.45)' : 'rgba(160,175,205,0.12)'; g.lineWidth = 1; g.beginPath(); g.moveTo(X(x), by); g.lineTo(X(x), by + bh); g.stroke(); g.textAlign = 'center'; g.textBaseline = 'top'; g.fillText(String(x).replace('-', '−'), X(x), by + bh - 15); }
  for (let y = 0; y <= yr[1]; y += 2) { g.strokeStyle = 'rgba(160,175,205,0.12)'; g.beginPath(); g.moveTo(bx, Y(y)); g.lineTo(bx + bw, Y(y)); g.stroke(); g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(String(y), bx + 4, Y(y)); }
  g.restore();
  g.strokeStyle = 'rgba(160,175,205,0.28)'; g.strokeRect(bx, by, bw, bh);
  const shown = Math.min(3, Math.floor(s / 0.1));                                    // points appear one by one
  const draw = ramp(s, 0.5, 0.88);                                                   // then the curve is drawn left to right
  const solved = s >= 0.5;
  LIVE.fit = solved ? 1 : 0; LIVE.a = a; LIVE.b = b; LIVE.c = c;
  if (draw > 0) {
    g.save(); g.beginPath(); g.rect(bx, by, bw, bh); g.clip();
    g.strokeStyle = CYAN; g.lineWidth = 3.5; g.lineJoin = 'round'; g.beginPath();
    const xEnd = xr[0] + (xr[1] - xr[0]) * draw;
    for (let i = 0; i <= 120; i++) { const x = xr[0] + ((xEnd - xr[0]) * i) / 120, y = a * x * x + b * x + c; if (i) g.lineTo(X(x), Y(y)); else g.moveTo(X(x), Y(y)); }
    g.stroke(); g.restore();
  }
  POINTS.forEach(([x, y], i) => {
    if (i >= shown) return;
    dot(g, X(x), Y(y), 7, GOLD);
    label(g, st, `(${String(x).replace('-', '−')}, ${y})`, X(x) + 11, Y(y) - 14, GOLD);
  });
  const eqs = POINTS.map(([x, y]) => `${x * x === 1 ? '' : x * x}a ${x < 0 ? '−' : '+'} ${Math.abs(x) === 1 ? '' : Math.abs(x)}b + c = ${y}`);
  words(g, st, head, [
    [!shown ? 'which parabola y = ax² + bx + c goes through three given points?' : solved ? `solving gives a = ${num(a)}, b = ${num(b)}, c = ${num(c)}: y = x² − 2x + 3` : `point ${shown}: ${POINTS[shown - 1].map((v) => String(v).replace('-', '−')).join(', ')} gives the equation ${eqs[shown - 1]}`, GOLD, '700'],
    [solved ? 'three points, three equations, one answer: it passes through all three' : 'each point is one equation in the three unknowns a, b, c', solved ? MINT : DIM],
  ]);
  g.textBaseline = 'alphabetic';
}
