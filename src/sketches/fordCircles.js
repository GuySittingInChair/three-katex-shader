import { createStage } from '../lib/stage2d.js';
import { caption } from '../lib/bit.js';

// Ford Circles (Lester Ford, 1938): above every fraction p/q in lowest terms, stand a circle of diameter 1/q²
// on the number line. No two of them overlap; two touch exactly when |ps − qr| = 1, and the biggest circle
// squeezed between two touching ones belongs to (p+r)/(q+s), the fraction made by adding tops and bottoms.
// The sketch zooms ten million times into one number. Wherever you look the picture repeats, and the next
// big circle near the target is always the next of its best approximations: the convergents of its continued
// fraction. For the golden ratio those are ratios of Fibonacci numbers (1/1, 1/2, 2/3, 3/5, 5/8, …), which
// close in more slowly than for any other number.
// see docs/wiki/sketches/fordCircles.md · docs/wiki/rational-numbers.md

const TARGETS = [
  { name: '\\varphi - 1', x: (Math.sqrt(5) - 1) / 2 },
  { name: '\\sqrt{2} - 1', x: Math.SQRT2 - 1 },
  { name: '\\pi - 3', x: Math.PI - 3 },
  { name: 'e - 2', x: Math.E - 2 },
];
const EPISODE = 32;           // seconds per zoom
const DEPTH = 7;              // zoom in by 10^7

const gcd = (a, b) => { while (b) [a, b] = [b, a % b]; return a; };

// The continued fraction x = a0 + 1/(a1 + 1/(a2 + …)) and its convergents p/q, the best approximations.
export function convergents(x, n = 12) {
  const terms = [], fracs = [];
  let p0 = 1, q0 = 0, p1 = Math.floor(x), q1 = 1, y = x;
  terms.push(p1); fracs.push([p1, 1]);
  for (let i = 1; i < n; i++) {
    const frac = y - Math.floor(y);
    if (frac < 1e-12) break;
    y = 1 / frac;
    const a = Math.floor(y);
    terms.push(a);
    [p0, p1] = [p1, a * p1 + p0];
    [q0, q1] = [q1, a * q1 + q0];
    fracs.push([p1, q1]);
  }
  return { terms, fracs };
}

const LIVE = { target: 0, zoom: 1, best: [0, 1] };
const ease = (s) => s * s * (3 - 2 * s);

export default {
  name: 'Ford Circles',
  description:
    'Above every fraction p/q stands a circle 1/q² across. They never overlap, and two touch exactly when ' +
    '|ps − qr| = 1. Zooming ten million times into one number, the picture keeps repeating, and the next big ' +
    'circle is always the next best fraction for it: for the golden ratio, Fibonacci over Fibonacci.',
  tags: ['ford circles', 'farey', 'fractions', 'continued fraction', 'rational approximation', 'golden ratio', 'fibonacci', 'number theory', 'zoom'],
  category: 'Number Theory',
  mode: '3d',

  motion(t) {
    const ep = Math.floor(t / EPISODE), s = (t % EPISODE) / EPISODE;
    return { target: ep % TARGETS.length, depth: DEPTH * ease(Math.min(1, s * 1.08)) };
  },

  latex: (params, hl) => {
    const T = TARGETS[LIVE.target], { terms } = convergents(T.x, 9);
    const [p, q] = LIVE.best;
    const err = Math.abs(T.x - p / q);
    return (
      '\\begin{aligned}' +
      '\\text{circle at } \\tfrac{p}{q}:&\\ \\ \\text{diameter } \\tfrac{1}{q^2} \\qquad \\text{touching} \\iff |ps - qr| = 1 \\\\' +
      `${T.name} &= [${terms[0]};\\,${terms.slice(1).join(',')},\\dots] \\\\` +
      `\\text{zoom } \\times${hl(LIVE.zoom, 0)}:\\ \\ \\tfrac{${p}}{${q}}\\ &\\text{ is off by } ${hl(err * q * q, 3)}\\,/q^2 \\\\` +
      `& ${caption(LIVE.target === 0 ? 'Fibonacci over Fibonacci: the hardest number to approximate.' : 'Each new big circle: a better fraction.')}` +
      '\\end{aligned}'
    );
  },

  params: {
    speed: { value: 1, min: 0, max: 3 },
  },

  setup(ctx) {
    return { stage: createStage(ctx, { glow: 0.9 }) };
  },

  update(ctx, state) {
    const { g } = state.stage.begin(ctx);
    const m = ctx.motion, a = state.stage.area;
    const T = TARGETS[m.target], x0 = T.x;
    const W = 1.3 * 10 ** -m.depth;                 // width of the view, in number-line units
    const k = a.w / W;                              // pixels per unit
    const base = a.y + a.h * 0.96;                  // the number line
    const left = x0 - W / 2;
    const sx = (x) => a.x + (x - left) * k;
    const { fracs } = convergents(x0, 30);
    const isConv = new Set(fracs.map(([p, q]) => `${p}/${q}`));
    LIVE.target = m.target; LIVE.zoom = 1.3 / W;

    // every p/q whose circle is at least a pixel across and could reach into the view
    const qMax = Math.min(200000, Math.floor(Math.sqrt(k)));
    let best = fracs[0];
    for (let q = 1; q <= qMax; q++) {
      const d = 1 / (q * q), r = d / 2, rPx = r * k;
      if (rPx > 4 * a.w * 50) continue;              // so big it is a flat edge far off the top: skip
      const pLo = Math.ceil((left - r) * q), pHi = Math.floor((left + W + r) * q);
      for (let p = pLo; p <= pHi; p++) {
        if (gcd(Math.abs(p), q) !== 1) continue;
        const cx = sx(p / q), cy = base - rPx;
        if (cy + rPx < a.y - a.h || cx + rPx < a.x - 40 || cx - rPx > a.x + a.w + 40) continue;
        const conv = isConv.has(`${p}/${q}`);
        const hue = (200 + 40 * Math.log2(q)) % 360;
        g.beginPath(); g.arc(cx, cy, rPx, 0, Math.PI * 2);
        g.fillStyle = `hsla(${hue}, 80%, 55%, ${conv ? 0.22 : 0.1})`; g.fill();
        g.lineWidth = conv ? 2.2 : 1; g.strokeStyle = conv ? '#ffd54a' : `hsla(${hue}, 85%, 70%, 0.8)`; g.stroke();
        if (conv && rPx > 12 && q > best[1]) best = [p, q];
        if (rPx > 22) {
          g.font = state.stage.font(Math.min(20, rPx / 3)); g.textAlign = 'center';
          g.fillStyle = conv ? '#ffe9a6' : 'rgba(225,232,245,0.85)';
          g.fillText(`${p}/${q}`, cx, cy + Math.min(6, rPx / 6));
        }
      }
    }
    LIVE.best = best;

    // the number line and the target
    g.strokeStyle = 'rgba(200,210,230,0.6)'; g.lineWidth = 1;
    g.beginPath(); g.moveTo(a.x, base); g.lineTo(a.x + a.w, base); g.stroke();
    g.strokeStyle = 'rgba(125,255,176,0.8)'; g.setLineDash([4, 5]);
    g.beginPath(); g.moveTo(sx(x0), base + 6); g.lineTo(sx(x0), a.y); g.stroke(); g.setLineDash([]);
    state.stage.end();
  },

  dispose(ctx, state) {
    state.stage.dispose();
  },
};
