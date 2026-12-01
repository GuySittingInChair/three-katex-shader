import { createStage } from '../lib/stage2d.js';
import { caption } from '../lib/bit.js';

// Pascal's Triangle: start with a 1, and make every new number by adding the two numbers above it. The numbers
// that come out are the binomial coefficients C(n, k), "n choose k": the number of ways to choose k things from
// n. The sketch cycles through six things hiding in the triangle (or pins one, with the "show" slider):
//   build      the adding rule, number by number
//   routes     C(n, k) counts the routes down to a cell, each step down-left or down-right: drawn one by one
//   row sums   row n adds up to 2ⁿ
//   Fibonacci  the shallow diagonals add up to 1, 1, 2, 3, 5, 8, 13, …
//   primes     in a prime-numbered row, every number except the 1s divides exactly by that prime
//   remainders colour each number by its remainder after dividing by 2 (or 3, 5, 7): Sierpiński's triangle
// see docs/wiki/sketches/pascalTriangle.md · docs/wiki/binomial-coefficients.md

// ---- the numbers (exported so tests/pascal.test.mjs can check every one the page quotes) -------------------------
// see docs/wiki/binomial-coefficients.md

// n choose k, worked out the way you would by hand: multiply and divide one step at a time, which stays a whole
// number at every step (n·(n−1)/2 is always whole, and so on)
export function binom(n, k) {
  if (k < 0 || k > n) return 0;
  k = Math.min(k, n - k);
  let c = 1;
  for (let i = 1; i <= k; i++) c = (c * (n - k + i)) / i;
  return Math.round(c);
}

// The first R rows, built by the adding rule alone. With `mod`, keep only the remainder after dividing by mod:
// adding remainders gives the right remainder, so even row 127 (whose middle number has 38 digits) is easy.
export function pascalRows(R, mod = 0) {
  const rows = [[1]];
  for (let n = 1; n < R; n++) {
    const up = rows[n - 1], row = [1];
    for (let k = 1; k < n; k++) row.push(mod ? (up[k - 1] + up[k]) % mod : up[k - 1] + up[k]);
    row.push(1);
    rows.push(row);
  }
  return rows;
}

// Every route from the top to cell (n, k): n steps, each L (down-left) or R (down-right), with exactly k of them R.
export function routes(n, k) {
  const out = [];
  const go = (path, rights) => {
    if (path.length === n) { if (rights === k) out.push(path); return; }
    if (rights < k) go(path + 'R', rights + 1);
    if (path.length - rights < n - k) go(path + 'L', rights);
  };
  go('', 0);
  return out;
}

// The d-th shallow diagonal: start at the left edge of row d and go up one row and right one place each time.
// Its cells are C(d, 0), C(d−1, 1), C(d−2, 2), …; they add up to the Fibonacci number F(d+1).
export function shallowDiagonal(d) {
  const cells = [];
  for (let k = 0; k <= d - k; k++) cells.push([d - k, k]);
  return { cells, sum: cells.reduce((s, [n, k]) => s + binom(n, k), 0) };
}

const PRIMES = [2, 3, 5, 7, 11];

// ---- timing -----------------------------------------------------------------------------------------------------
const VIEWS = ['build', 'routes', 'row sums', 'Fibonacci', 'primes', 'remainders'];
const SHOW = ['cycle through all six', ...VIEWS];
const EPISODE = 18;            // seconds per view
const ROWS = 13;               // rows 0 to 12 in the numbered views
const ROUTE_TARGETS = [[4, 2], [6, 2], [7, 3]];   // 6, 15 and 35 routes

const LIVE = { view: 0, n: 0, k: 0, value: 1, extra: 0, mod: 2, rows: 8 };
const ease = (s) => s * s * (3 - 2 * s);

export default {
  name: "Pascal's Triangle",
  description:
    "Pascal's triangle: every number is the sum of the two above it. The binomial coefficients that come out " +
    'count routes, add up to powers of two, hide the Fibonacci numbers along their shallow diagonals, divide ' +
    "by the row number when it is prime, and, coloured by remainder, draw Sierpiński's triangle.",
  tags: ["pascal's triangle", 'binomial coefficients', 'binomial coefficient', 'combinations', 'n choose k', 'fibonacci', 'sierpinski', 'primes', 'number theory', 'counting'],
  category: 'Number Theory',
  mode: '3d',

  // which view, and how far through it (0 to 1)
  motion(t, params) {
    const pinned = Math.round(params?.show ?? 0);
    const ep = Math.floor(t / EPISODE);
    return { view: pinned ? pinned - 1 : ep % VIEWS.length, s: (t % EPISODE) / EPISODE, ep };
  },

  latex: (params, hl) => {
    const L = LIVE, v = VIEWS[L.view];
    const rule = '\\binom{n}{k} = \\binom{n-1}{k-1} + \\binom{n-1}{k}';
    const line = {
      build: `${rule} \\\\ \\binom{${L.n}}{${L.k}} = ${hl(L.value, 0)} \\\\ ${caption('Each number: the two above it, added.')}`,
      routes: `\\binom{${L.n}}{${L.k}} = \\frac{${L.n}!}{${L.k}!\\,${L.n - L.k}!} = ${hl(L.value, 0)} \\\\ \\text{route } ${hl(L.extra, 0)} \\text{ of } ${L.value} \\\\ ${caption(`${L.n} steps down, ${L.k} of them to the right.`)}`,
      'row sums': `\\sum_{k=0}^{n} \\binom{n}{k} = 2^n \\\\ \\text{row } ${L.n}: ${hl(L.value, 0)} = 2^{${L.n}} \\\\ ${caption('Each step down doubles the routes.')}`,
      Fibonacci: `\\binom{d}{0} + \\binom{d-1}{1} + \\binom{d-2}{2} + \\cdots = F_{d+1} \\\\ d = ${L.n}: ${hl(L.value, 0)} \\\\ ${caption('1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233')}`,
      primes: `p \\text{ prime} \\Rightarrow p \\mid \\binom{p}{k} \\ \\ (0 < k < p) \\\\ \\text{row } ${L.n}: ${L.extra ? `\\text{all divide by } ${L.n}` : '\\text{not all divide by } ' + L.n} \\\\ ${caption(L.extra ? 'A prime row: nothing inside it is safe.' : 'Not prime: the rule fails.')}`,
      remainders: `\\binom{n}{k} \\bmod ${L.mod} \\\\ ${hl(L.rows, 0)} \\text{ rows} \\\\ ${caption(L.mod === 2 ? 'Odd numbers lit: Sierpiński’s triangle.' : `Lit: not divisible by ${L.mod}.`)}`,
    }[v];
    // every line starts at the alignment mark &, so the lines line up on the left
    return `\\begin{aligned}&${line.split(' \\\\ ').join(' \\\\ & ')}\\end{aligned}`;
  },

  params: {
    show: { value: 0, min: 0, max: SHOW.length - 1, step: 1, options: SHOW },
    modulus: { value: 2, min: 2, max: 7, step: 1 },
    speed: { value: 1, min: 0, max: 3 },
  },

  setup(ctx) {
    return { stage: createStage(ctx, { glow: 0.7 }), rows: pascalRows(ROWS) };
  },

  update(ctx, state) {
    const { g } = state.stage.begin(ctx);
    const m = ctx.motion, a = state.stage.area, st = state.stage;
    const view = VIEWS[m.view];
    LIVE.view = m.view;
    if (view === 'remainders') remainders(g, a, st, m, Math.round(ctx.params.modulus));
    else numbered(g, a, st, m, view, state.rows);
    st.end();
  },

  dispose(ctx, state) {
    state.stage.dispose();
  },
};

// ---- the numbered views: rows 0–12 as circles ------------------------------------------------------------------
// drawn on the 2D stage (see docs/wiki/stage-2d.md)
// where cell (n, k) sits: rows go down, and each row is centred, so a cell sits halfway between the two above it
function grid(a, R) {
  const cw = Math.min(a.w / (R + 0.5), (a.h / (R + 0.6)) / 0.88);
  const ch = cw * 0.88;
  const top = a.y + (a.h - ch * (R - 1)) / 2;
  return { cw, ch, at: (n, k) => [a.x + a.w / 2 + (k - n / 2) * cw, top + n * ch] };
}
const DIM = 'rgba(150,165,190,0.35)', TEXT = 'rgba(225,232,245,0.92)', GOLD = '#ffd54a', MINT = '#7dffb0', ROSE = '#ff7aa8';

function cell(g, st, x, y, r, value, { fill = 'rgba(90,120,170,0.16)', ring = DIM, text = TEXT, glow = 0 } = {}) {
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2);
  g.fillStyle = fill; g.fill();
  g.lineWidth = glow ? 2.2 : 1; g.strokeStyle = ring; g.stroke();
  const digits = String(value).length;
  g.font = st.font(Math.min(r * 0.95, (r * 2.1) / Math.max(1.6, digits * 0.62)), glow ? '700' : '500');
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = text; g.fillText(String(value), x, y + 1);
}

function numbered(g, a, st, m, view, rows) {
  const R = ROWS, { cw, at } = grid(a, R), r = cw * 0.42;
  const s = m.s;
  // what is lit in this view, and what the equation should show
  let lit = () => null;
  const extras = [];
  if (view === 'build') {
    // reveal the cells one at a time, row by row; the newest one shows the two it came from
    const total = (R * (R + 1)) / 2, shown = Math.min(total, Math.floor(ease(Math.min(1, s * 1.15)) * total) + 1);
    let idx = 0, last = [0, 0];
    const order = new Map();
    for (let n = 0; n < R; n++) for (let k = 0; k <= n; k++) { order.set(`${n},${k}`, idx); if (idx < shown) last = [n, k]; idx++; }
    const [ln, lk] = last;
    LIVE.n = ln; LIVE.k = lk; LIVE.value = rows[ln][lk];
    lit = (n, k) => {
      const i = order.get(`${n},${k}`);
      if (i >= shown) return 'hidden';
      if (n === ln && k === lk) return { fill: 'rgba(255,213,74,0.28)', ring: GOLD, glow: 1 };
      if (n === ln - 1 && (k === lk - 1 || k === lk) && lk > 0 && lk < ln) return { fill: 'rgba(125,255,176,0.2)', ring: MINT };
      return null;
    };
    if (lk > 0 && lk < ln) extras.push(() => {
      const [x, y] = at(ln, lk);
      for (const kk of [lk - 1, lk]) { const [px, py] = at(ln - 1, kk); arrow(g, px, py, x, y, r, MINT); }
    });
  } else if (view === 'routes') {
    // one target per pass; its routes drawn one after another, each from the top down
    const [tn, tk] = ROUTE_TARGETS[m.ep % ROUTE_TARGETS.length];
    const all = routes(tn, tk), u = Math.min(0.999, s * 1.08) * all.length, i = Math.floor(u), f = u - i;
    LIVE.n = tn; LIVE.k = tk; LIVE.value = all.length; LIVE.extra = i + 1;
    lit = (n, k) => (n === tn && k === tk ? { fill: 'rgba(255,213,74,0.3)', ring: GOLD, glow: 1 } : n > tn ? { fill: 'rgba(90,120,170,0.05)', ring: 'rgba(150,165,190,0.12)', text: 'rgba(225,232,245,0.25)' } : null);
    extras.push(() => {
      // the routes already counted, faint; the current one bright, drawn as far as it has got
      for (let j = 0; j <= i; j++) {
        const pts = routePoints(all[j], at);
        const upto = j < i ? pts.length - 1 : f * (pts.length - 1) * 1.25;
        polyline(g, pts, Math.min(pts.length - 1, upto), j < i ? 'rgba(125,255,176,0.18)' : MINT, j < i ? 2 : 4);
      }
    });
  } else if (view === 'row sums') {
    const n = Math.min(R - 1, Math.floor(s * R));
    const sum = rows[n].reduce((x, y) => x + y, 0);
    LIVE.n = n; LIVE.value = sum;
    lit = (nn) => (nn === n ? { fill: 'rgba(255,213,74,0.25)', ring: GOLD, glow: 1 } : nn < n ? { fill: 'rgba(125,255,176,0.08)', ring: 'rgba(125,255,176,0.35)' } : null);
    extras.push(() => {
      // each finished row's total, at its right end
      for (let nn = 0; nn <= n; nn++) {
        const [x, y] = at(nn, nn);
        g.font = st.font(Math.min(18, r * 0.8), nn === n ? '700' : '400'); g.textAlign = 'left'; g.textBaseline = 'middle';
        g.fillStyle = nn === n ? GOLD : 'rgba(125,255,176,0.75)';
        g.fillText(`= ${2 ** nn}`, x + r + 8, y);
      }
    });
  } else if (view === 'Fibonacci') {
    const d = Math.min(R - 1, Math.floor(s * R));
    const { cells, sum } = shallowDiagonal(d);
    LIVE.n = d; LIVE.value = sum;
    const on = new Set(cells.map(([n, k]) => `${n},${k}`));
    const done = new Set();
    for (let dd = 0; dd < d; dd++) for (const [n, k] of shallowDiagonal(dd).cells) done.add(`${n},${k}`);
    lit = (n, k) => (on.has(`${n},${k}`) ? { fill: 'rgba(255,122,168,0.3)', ring: ROSE, glow: 1 } : null);
    extras.push(() => {
      // the diagonal as a line, and its sum at its lower-left end
      const pts = cells.map(([n, k]) => at(n, k));
      polyline(g, pts, pts.length - 1, 'rgba(255,122,168,0.6)', 3);
      for (let dd = 0; dd <= d; dd++) {
        const [x, y] = at(dd, 0);
        g.font = st.font(Math.min(18, r * 0.8), dd === d ? '700' : '400'); g.textAlign = 'right'; g.textBaseline = 'middle';
        g.fillStyle = dd === d ? ROSE : 'rgba(255,122,168,0.55)';
        g.fillText(`${shallowDiagonal(dd).sum} =`, x - r - 8, y);
      }
    });
  } else if (view === 'primes') {
    // rows 2 to 12 in turn; inner numbers that divide exactly by the row number glow
    const n = 2 + Math.min(10, Math.floor(s * 11));
    const prime = PRIMES.includes(n);
    LIVE.n = n; LIVE.extra = rows[n].slice(1, -1).every((x) => x % n === 0) ? 1 : 0;
    lit = (nn, k) => {
      if (nn !== n) return { fill: 'rgba(90,120,170,0.06)', ring: 'rgba(150,165,190,0.15)', text: 'rgba(225,232,245,0.3)' };
      if (k === 0 || k === n) return null;
      return rows[n][k] % n === 0 ? { fill: prime ? 'rgba(255,213,74,0.3)' : 'rgba(125,255,176,0.22)', ring: prime ? GOLD : MINT, glow: 1 } : { fill: 'rgba(255,90,90,0.18)', ring: '#ff6b6b' };
    };
    extras.push(() => {
      const [x, y] = at(n, n);
      g.font = st.font(Math.min(18, r * 0.8), '700'); g.textAlign = 'left'; g.textBaseline = 'middle';
      g.fillStyle = prime ? GOLD : 'rgba(225,232,245,0.7)';
      g.fillText(prime ? `${n} is prime` : `${n} = ${factor(n)}`, x + r + 8, y);
    });
  }
  // every cell, then whatever this view adds on top
  for (let n = 0; n < R; n++) for (let k = 0; k <= n; k++) {
    const style = lit(n, k);
    if (style === 'hidden') continue;
    const [x, y] = at(n, k);
    cell(g, st, x, y, r, rows[n][k], style ?? {});
  }
  for (const e of extras) e();
}

const factor = (n) => { const f = []; for (let p = 2; n > 1; p++) while (n % p === 0) { f.push(p); n /= p; } return f.join(' × '); };

// a route as points: start at the top, each letter moves down one row, R also one place right
function routePoints(path, at) {
  const pts = [at(0, 0)];
  let k = 0;
  [...path].forEach((c, i) => { if (c === 'R') k++; pts.push(at(i + 1, k)); });
  return pts;
}
function polyline(g, pts, upto, color, w) {
  if (upto <= 0) return;
  g.strokeStyle = color; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(...pts[0]);
  const whole = Math.floor(upto);
  for (let i = 1; i <= whole; i++) g.lineTo(...pts[i]);
  const f = upto - whole;
  if (f > 0 && pts[whole + 1]) g.lineTo(pts[whole][0] + (pts[whole + 1][0] - pts[whole][0]) * f, pts[whole][1] + (pts[whole + 1][1] - pts[whole][1]) * f);
  g.stroke();
}
function arrow(g, x0, y0, x1, y1, r, color) {
  const dx = x1 - x0, dy = y1 - y0, d = Math.hypot(dx, dy), ux = dx / d, uy = dy / d;
  const sx = x0 + ux * r, sy = y0 + uy * r, ex = x1 - ux * (r + 2), ey = y1 - uy * (r + 2);
  g.strokeStyle = color; g.fillStyle = color; g.lineWidth = 2;
  g.beginPath(); g.moveTo(sx, sy); g.lineTo(ex, ey); g.stroke();
  g.beginPath(); g.moveTo(ex, ey); g.lineTo(ex - ux * 8 - uy * 4, ey - uy * 8 + ux * 4); g.lineTo(ex - ux * 8 + uy * 4, ey - uy * 8 - ux * 4); g.fill();
}

// ---- remainders: hundreds of rows, each number a small triangle coloured by its remainder ---------------------
// see docs/wiki/binomial-coefficients.md ("Remainders and Sierpiński's triangle")
// The rows grow from 8 to 128 over the view: the same pattern keeps reappearing at twice the size (self-similarity).
function remainders(g, a, st, m, mod) {
  const R = Math.round(8 * 2 ** (4 * ease(Math.min(1, m.s * 1.1))));
  LIVE.mod = mod; LIVE.rows = R;
  const rows = pascalRows(R, mod);
  const w = Math.min(a.w / R, (a.h / R) / 0.88), h = w * 0.88;
  const top = a.y + (a.h - h * R) / 2, cx = a.x + a.w / 2;
  for (let n = 0; n < R; n++) for (let k = 0; k <= n; k++) {
    const v = rows[n][k];
    const x = cx + (k - n / 2) * w, y = top + n * h;
    // 0 (divides exactly) stays dark; each other remainder gets its own colour
    g.fillStyle = v === 0 ? 'rgba(60,70,95,0.18)' : `hsl(${(40 + (v - 1) * (300 / Math.max(1, mod - 1))) % 360}, 85%, ${mod === 2 ? 62 : 58}%)`;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + w / 2, y + h); g.lineTo(x - w / 2, y + h); g.closePath(); g.fill();
  }
  if (R <= 16) {   // small enough to read: the remainders themselves
    g.font = st.font(Math.min(18, w * 0.32), '600'); g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let n = 0; n < R; n++) for (let k = 0; k <= n; k++) {
      g.fillStyle = rows[n][k] ? 'rgba(10,12,20,0.85)' : 'rgba(225,232,245,0.5)';
      g.fillText(String(rows[n][k]), cx + (k - n / 2) * w, top + n * h + h * 0.62);
    }
  }
}
