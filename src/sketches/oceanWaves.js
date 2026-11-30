import { createStage } from '../lib/stage2d.js';
import { caption } from '../lib/bit.js';

// Ocean Waves, Side On: a deep-water wave as Franz Gerstner described it (1802). Every bit of water goes round
// in a circle; the wave is only the pattern of where each bit is on its circle. A bit that rests at (x0, z0),
// z0 below the surface (negative), is at
//     x = x0 − A e^(k z0) sin(k x0 − ω t),   z = z0 + A e^(k z0) cos(k x0 − ω t)
// k = 2π/λ is how tightly the waves are packed and A the radius of the surface circles. The circles shrink
// with depth by e^(k z0): half a wavelength down they are 4% of the size at the top (e^(−π) = 0.043).
// In deep water the frequency follows from gravity alone, ω² = g k, so a wave of length λ travels at
//     c = ω/k = √(g λ / 2π)
// (60 m waves at 9.7 m/s, 200 m swell at 17.7 m/s): long waves outrun short ones.
// kA is the steepness. Gerstner's shape grows a sharp crest at kA = 1; real waves break well before, at a
// height of about a seventh of their length (H/λ ≈ 1/7, kA ≈ 0.44, Michell 1893).
// A rubber duck sits on the surface: it bobs round in a circle and goes nowhere.
// see docs/wiki/sketches/oceanWaves.md · docs/wiki/ocean-waves.md

const G = 9.81;
const LAYERS = 6;             // rows of water shown, down to half a wavelength

// Where the water that rests at (x0, z0) is at time t.
export function gerstner(x0, z0, t, lambda, kA) {
  const k = (2 * Math.PI) / lambda, w = Math.sqrt(G * k), A = kA / k;
  const r = A * Math.exp(k * z0), ph = k * x0 - w * t;
  return { x: x0 - r * Math.sin(ph), z: z0 + r * Math.cos(ph), r };
}
export const waveSpeed = (lambda) => Math.sqrt((G * lambda) / (2 * Math.PI));

const LIVE = { lambda: 60, kA: 0.3 };

export default {
  name: 'Ocean Waves, Side On',
  description:
    'A deep-sea wave cut open. Every bit of water goes round in a circle, smaller the deeper it is; the wave is ' +
    'just the pattern of where each bit is on its circle. Long waves travel faster than short ones, because ' +
    'gravity sets the pace. The duck goes round and round and gets nowhere.',
  tags: ['ocean waves', 'gerstner', 'trochoid', 'dispersion', 'deep water waves', 'waves', 'earth science', 'rubber duck'],
  category: 'Waves',
  mode: '3d',

  // time comes through motion(), so the speed slider, pausing and recording all drive it
  motion(t) {
    return { t };
  },

  latex: (params, hl) => {
    const { lambda, kA } = LIVE;
    const c = waveSpeed(lambda), T = lambda / c;
    const line = kA > 0.9 ? 'The crest is a spike. Gerstner allows it; the sea does not.'
      : kA > 0.44 ? 'Steeper than a seventh of its length: a real wave would have broken by now.'
      : `The duck goes round in circles. The wave goes ${c.toFixed(1)} metres every second.`;
    return (
      '\\begin{aligned}' +
      'x &= x_0 - A e^{k z_0} \\sin(k x_0 - \\omega t) \\\\' +
      'z &= z_0 + A e^{k z_0} \\cos(k x_0 - \\omega t) \\\\' +
      `\\omega^2 = g k \\;\\Rightarrow\\; c &= \\sqrt{g\\lambda/2\\pi} = ${hl(c, 1)}\\ \\text{m/s} \\\\` +
      `\\lambda = ${hl(lambda, 0)}\\ \\text{m},\\ \\ T &= ${hl(T, 1)}\\ \\text{s},\\ \\ kA = ${hl(kA, 2)} \\\\` +
      `& ${caption(line)}` +
      '\\end{aligned}'
    );
  },

  params: {
    speed: { value: 1, min: 0, max: 3 },
    wavelength: { value: 60, min: 8, max: 200, step: 1 },
    steepness: { value: 0.3, min: 0.02, max: 0.95, step: 0.01 },
  },

  setup(ctx) {
    return { stage: createStage(ctx, { glow: 0.8 }) };
  },

  update(ctx, state) {
    const { g, w, h } = state.stage.begin(ctx);
    const lambda = ctx.params.wavelength ?? 60, kA = ctx.params.steepness ?? 0.3, t = ctx.motion.t;
    LIVE.lambda = lambda; LIVE.kA = kA;
    const a = state.stage.area;
    const span = 2.2 * lambda;                              // metres across the view
    const s = a.w / span;                                   // pixels per metre (same both ways: true shape)
    const sea = a.y + a.h * 0.38;                           // where the calm surface would be
    const X = (x) => a.x + x * s, Z = (z) => sea - z * s;

    // sky and deep water
    const sky = g.createLinearGradient(0, 0, 0, sea);
    sky.addColorStop(0, '#05070f'); sky.addColorStop(1, '#2a1830');
    g.fillStyle = sky; g.fillRect(0, 0, w, h);                  // the water is drawn over it, troughs included

    // the surface: the water that rests at z0 = 0, for x0 across the view and a little beyond
    // (across the whole screen, not only the clear area: the sea doesn't stop where the equation starts)
    const surf = [], xFrom = -a.x / s - lambda / 4, xTo = (w - a.x) / s + lambda / 4;
    for (let i = 0; i <= 600; i++) { const p = gerstner(xFrom + (i / 600) * (xTo - xFrom), 0, t, lambda, kA); surf.push([X(p.x), Z(p.z)]); }
    const water = g.createLinearGradient(0, sea - lambda * kA / (2 * Math.PI) * s, 0, h);
    water.addColorStop(0, '#0e5d8a'); water.addColorStop(0.35, '#08304f'); water.addColorStop(1, '#020812');
    g.beginPath(); g.moveTo(surf[0][0], h);
    for (const [x, y] of surf) g.lineTo(x, y);
    g.lineTo(surf[surf.length - 1][0], h); g.closePath();
    g.fillStyle = water; g.fill();
    g.beginPath(); surf.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.strokeStyle = '#9fe8ff'; g.lineWidth = 2; g.stroke();

    // bits of water below: each on its own circle, smaller with depth
    const gap = span / 22;
    for (let L = 0; L < LAYERS; L++) {
      const z0 = -(L / (LAYERS - 1)) * lambda / 2;
      for (let x0 = Math.ceil(xFrom / gap) * gap; x0 <= xTo; x0 += gap) {
        const p = gerstner(x0, z0, t, lambda, kA);
        g.strokeStyle = 'rgba(160,220,255,0.18)'; g.lineWidth = 1;
        g.beginPath(); g.arc(X(x0), Z(z0), Math.max(0.5, p.r * s), 0, Math.PI * 2); g.stroke();
        g.fillStyle = L === 0 ? '#e9fbff' : `rgba(190,235,255,${0.9 - L * 0.12})`;
        g.beginPath(); g.arc(X(p.x), Z(p.z), Math.max(1.5, 3 - L * 0.3), 0, Math.PI * 2); g.fill();
      }
    }

    // the duck: rides the bit of water that rests at x0 = 1.1 λ, tilted with the surface
    const dp = gerstner(1.1 * lambda, 0, t, lambda, kA), dq = gerstner(1.1 * lambda + 0.5, 0, t, lambda, kA);
    const tilt = Math.atan2(-(dq.z - dp.z), dq.x - dp.x), size = Math.max(14, Math.min(30, s * 3));
    g.save(); g.translate(X(dp.x), Z(dp.z) - size * 0.35); g.rotate(tilt);
    g.fillStyle = '#ffd23f';
    g.beginPath(); g.ellipse(0, 0, size, size * 0.55, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(size * 0.65, -size * 0.65, size * 0.42, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#ff8a1f'; g.beginPath(); g.moveTo(size * 1.0, -size * 0.7); g.lineTo(size * 1.45, -size * 0.58); g.lineTo(size * 1.0, -size * 0.5); g.fill();
    g.fillStyle = '#111'; g.beginPath(); g.arc(size * 0.78, -size * 0.78, size * 0.07, 0, Math.PI * 2); g.fill();
    g.restore();
    g.strokeStyle = 'rgba(255,210,63,0.35)'; g.setLineDash([3, 4]);
    g.beginPath(); g.arc(X(1.1 * lambda), Z(0), dp.r * s, 0, Math.PI * 2); g.stroke(); g.setLineDash([]);

    // a 10-metre scale bar
    const bar = 10 * s, by = a.y + a.h * 0.98;
    g.strokeStyle = 'rgba(220,230,245,0.8)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(a.x, by); g.lineTo(a.x + bar, by); g.stroke();
    g.font = state.stage.font(11); g.fillStyle = 'rgba(220,230,245,0.8)'; g.textAlign = 'left';
    g.fillText('10 m', a.x + bar + 6, by + 4);
    state.stage.end();
  },

  dispose(ctx, state) {
    state.stage.dispose();
  },
};
