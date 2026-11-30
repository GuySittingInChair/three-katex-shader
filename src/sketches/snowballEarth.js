import { createStage } from '../lib/stage2d.js';
import { caption } from '../lib/bit.js';

// Snowball Earth: the simplest climate model that has a tipping point. The whole planet is one temperature T.
// Sunlight in: a quarter of the solar constant S = 1361 W/m² (a sphere has four times the area of its shadow),
// minus the share α reflected straight back. Heat out: σT⁴ (Stefan–Boltzmann), reduced by the greenhouse
// effect, here a fraction G of it trapped. So
//     C dT/dt = (S/4)(1 − α(T)) − (1 − G) σ T⁴
// The twist (Budyko and Sellers, 1969): α depends on T. Ice reflects far more sunlight than ocean, so a colder
// planet with more ice reflects more and gets colder still. Here α goes smoothly from 0.30 (no ice) above 280 K
// to 0.62 (ice to the equator) below 250 K.
// With G = 0.39 the warm answer is 15 °C, close to Earth's real average; but the same G also allows a frozen
// −26 °C planet. Turn the greenhouse down past G ≈ 0.29 and the warm climate vanishes: the planet falls into the
// snowball. To get out, the greenhouse must go all the way up past G ≈ 0.43, and then it jumps to a hot +20 °C.
// The path down and the path back are different: hysteresis. Geologists think Earth really did freeze over, about
// 700 and 650 million years ago, and escaped as volcanoes built up carbon dioxide.
// Time is sped up: one second here is roughly ten years for an ocean surface layer to warm or cool.
// Checked in Node: the fold points are at G = 0.291 and 0.431.
// see docs/wiki/sketches/snowballEarth.md · docs/wiki/climate-energy-balance.md

const S0 = 1361, SIGMA = 5.670e-8;
const C = 1.3;                         // heat capacity in sketch units: about 0.4 s to settle near 288 K
const CYCLE = 64;                      // seconds for the greenhouse to go down, up and back

// How much sunlight the planet reflects at temperature T (kelvin).
export function albedo(T) {
  const x = Math.min(1, Math.max(0, (T - 250) / 30)), s = x * x * (3 - 2 * x);
  return 0.62 - 0.32 * s;
}
// Energy in minus energy out, in watts per square metre.
export const imbalance = (T, G) => (S0 / 4) * (1 - albedo(T)) - (1 - G) * SIGMA * T ** 4;
// Every temperature where the planet is in balance for a given greenhouse strength (found by scanning).
export function equilibria(G) {
  const out = [];
  let prev = imbalance(150, G);
  for (let T = 150.25; T < 380; T += 0.25) {
    const v = imbalance(T, G);
    if (Math.sign(v) !== Math.sign(prev)) out.push({ T, stable: v < prev });   // falling through zero: stable
    prev = v;
  }
  return out;
}
// The greenhouse strength over one cycle: today, down past the freeze, up past the thaw, back to today.
export function greenhouse(t) {
  const u = (t % CYCLE) / CYCLE;
  const keys = [[0, 0.39], [0.08, 0.39], [0.35, 0.25], [0.45, 0.25], [0.75, 0.47], [0.85, 0.47], [1, 0.39]];
  for (let i = 1; i < keys.length; i++) if (u <= keys[i][0]) { const [u0, g0] = keys[i - 1], [u1, g1] = keys[i]; return g0 + ((u - u0) / (u1 - u0)) * (g1 - g0); }
  return 0.39;
}

const LIVE = { G: 0.39, T: 288, alpha: 0.3, dir: 0 };
const CURVE = (() => { const pts = []; for (let G = 0.2; G <= 0.52; G += 0.0025) for (const e of equilibria(G)) pts.push({ G, ...e }); return pts; })();

export default {
  name: 'Snowball Earth',
  description:
    'A planet with one number for its temperature, sunlight in and heat out, and one twist: ice reflects sunlight. ' +
    'Turn the greenhouse effect down and the warm climate suddenly collapses into a snowball. Turn it back up and ' +
    'nothing happens, until far past where it froze. A tipping point, and no easy way back.',
  tags: ['climate', 'greenhouse', 'albedo', 'tipping point', 'hysteresis', 'energy balance', 'snowball earth', 'earth science', 'bifurcation'],
  category: 'Physics',
  mode: '3d',

  motion(t) {
    return { t, G: greenhouse(t), cycle: Math.floor(t / CYCLE) };
  },

  latex: (params, hl) => {
    const T = LIVE.T, c = T - 273.15;
    const line = c > 5 ? (LIVE.dir < 0 && LIVE.G < 0.33 ? 'Cooling, but still warm. For now.' : 'Warm and stable.')
      : c < -15 ? (LIVE.dir > 0 && LIVE.G > 0.39 ? 'More greenhouse than ever before, and still frozen.' : 'A snowball. Ice to the equator.')
      : LIVE.dir < 0 ? 'Tipping: more ice, more sunlight reflected, more ice.' : 'Thawing: less ice, more sunlight absorbed, less ice.';
    return (
      '\\begin{aligned}' +
      'C\\,\\frac{dT}{dt} &= \\frac{S}{4}\\big(1 - \\alpha(T)\\big) - (1 - G)\\,\\sigma T^4 \\\\' +
      `G &= ${hl(LIVE.G, 3)} \\quad \\text{(greenhouse)} \\\\` +
      `T &= ${hl(c, 1)}\\,^{\\circ}\\text{C}, \\quad \\alpha = ${hl(LIVE.alpha, 2)} \\\\` +
      `& ${caption(line)}` +
      '\\end{aligned}'
    );
  },

  params: {
    speed: { value: 1, min: 0, max: 3 },
  },

  setup(ctx) {
    return { stage: createStage(ctx, { glow: 0.8 }), T: 288.2, lastT: 0, trail: [], cycle: 0 };
  },

  update(ctx, state) {
    const { g } = state.stage.begin(ctx);
    const m = ctx.motion;
    // step the temperature forward in small pieces (it settles in under a second)
    const dt = Math.max(0, Math.min(0.1, m.t - state.lastT));
    if (m.t < state.lastT || m.cycle !== state.cycle) { state.T = 288.2; state.trail = []; state.cycle = m.cycle; }
    for (let k = 0; k < 20; k++) state.T += ((dt / 20) * imbalance(state.T, m.G)) / C;
    LIVE.dir = Math.sign(m.G - LIVE.G) || LIVE.dir;
    state.lastT = m.t; LIVE.G = m.G; LIVE.T = state.T; LIVE.alpha = albedo(state.T);
    state.trail.push([m.G, state.T]); if (state.trail.length > 900) state.trail.shift();

    const a = state.stage.area;
    // the planet: polar ice caps covering the share of the surface that the albedo implies
    const ice = Math.min(1, Math.max(0, (LIVE.alpha - 0.3) / 0.32)), R = Math.min(a.w * 0.2, a.h * 0.22);
    const px = a.x + R + 6, py = a.y + R + 6;
    g.fillStyle = '#1d5fa8'; g.beginPath(); g.arc(px, py, R, 0, Math.PI * 2); g.fill();
    const capY = R * (1 - ice);                   // caps reach down to sin(latitude) = 1 − ice: their area is that share
    g.save(); g.beginPath(); g.arc(px, py, R, 0, Math.PI * 2); g.clip();
    g.fillStyle = '#eaf6ff';
    g.fillRect(px - R, py - R, 2 * R, R - capY); g.fillRect(px - R, py + capY, 2 * R, R - capY);
    g.restore();
    g.strokeStyle = 'rgba(200,220,255,0.5)'; g.lineWidth = 1.5; g.beginPath(); g.arc(px, py, R, 0, Math.PI * 2); g.stroke();
    g.font = state.stage.font(12); g.fillStyle = 'rgba(210,220,240,0.8)'; g.textAlign = 'left';
    g.fillText(`ice covers ${Math.round(ice * 100)}% of the surface`, px + R + 14, py);

    // the map of every balance point: temperature against greenhouse strength
    const gx = a.x, gy = a.y + 2 * R + 40, gw = a.w, gh = a.h - 2 * R - 70;
    const GX = (G) => gx + ((G - 0.2) / 0.32) * gw, TY = (T) => gy + gh - ((T - 220) / 120) * gh;
    g.strokeStyle = 'rgba(200,210,230,0.25)'; g.lineWidth = 1; g.strokeRect(gx, gy, gw, gh);
    for (const p of CURVE) { g.fillStyle = p.stable ? 'rgba(255,213,74,0.9)' : 'rgba(255,213,74,0.3)'; g.fillRect(GX(p.G) - 1.2, TY(p.T) - 1.2, 2.4, 2.4); }
    g.strokeStyle = 'rgba(125,255,176,0.75)'; g.lineWidth = 2; g.beginPath();
    state.trail.forEach(([G, T], i) => (i ? g.lineTo(GX(G), TY(T)) : g.moveTo(GX(G), TY(T))));
    g.stroke();
    g.fillStyle = '#7dffb0'; g.beginPath(); g.arc(GX(m.G), TY(state.T), 6, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(210,220,240,0.75)';
    g.fillText('temperature (−53 °C to +67 °C) against greenhouse strength G (0.20 to 0.52)', gx, gy - 8);
    g.fillText('gold: balance points (faint: unstable)   green: the planet', gx, gy + gh + 16);
    state.stage.end();
  },

  dispose(ctx, state) {
    state.stage.dispose();
  },
};
