// SIGNAL / ORIGIN: the charts' two lines for each system.
//   observed(): the measurements as the papers describe them (redrawn; see each system's `approx` note)
//   model:      what the story's structures would produce, computed from the same objects the 3D scene draws.
// When the story is built well, the two lines agree. see docs/wiki/transits-and-light-curves.md
import { makeDisk, fluxThrough, smallDip, limbU, sedModel, shkadovAccel, rng, YEAR } from './physics.js';

const clamp01 = (x) => Math.min(1, Math.max(0, x));
export const builtShare = (era, [a, b]) => clamp01((era - a) / Math.max(1e-9, b - a));

// ---- Tabby's Star: clumps of collectors with trailing tails ---------------------------------------------------------
// A clump is a chain of overlapping circles (units: the star's radius): a dense head and a fading tail behind it,
// moving across the star at the clump's orbital speed. Its `cover` is tuned so its deepest point matches the dip.
export function makeSwarm(sys) {
  const u = limbU(sys.star.T)[1];
  const disk = makeDisk(64, u);
  const speed = 1.62;   // star radii per day: a 2.98 AU orbit (period 1574 days) around a 1.43-Sun-mass star
  const clumps = sys.chart.dips.map((d, i) => {
    const K = 7, head = Math.max(0.14, 0.8 * Math.sqrt(d.depth) + 0.08);
    const tail = d.width * d.skew * speed * 0.45;
    const parts = Array.from({ length: K }, (_, k) => ({ dx: -(k / (K - 1)) * tail, r: head * (1 - 0.45 * (k / K)), fall: Math.exp(-k / (1.2 + d.skew)) }));
    return { i, ...d, head, parts, cover: 0.5 };
  });
  const occl = (c, t, scale = 1) => {
    const x = (t - c.t) * speed + c.head * 0.6;
    return c.parts.map((p) => ({ x: x + p.dx, y: c.b, r: p.r, cover: Math.min(0.98, c.cover * p.fall * scale) }));
  };
  // find each clump's cover by halving the range until its deepest dip matches the measured depth
  for (const c of clumps) {
    const deepest = () => {
      let m = 1;
      for (let t = c.t - 3; t <= c.t + 4; t += 0.05) m = Math.min(m, fluxThrough(disk, occl(c, t)));
      return 1 - m;
    };
    let lo = 0, hi = 1;
    for (let k = 0; k < 18; k++) { c.cover = (lo + hi) / 2; if (deepest() < c.depth) lo = c.cover; else hi = c.cover; }
    // shift the clump in time so its deepest point lands on the measured dip time
    let best = c.t, m = 1;
    for (let t = c.t - 3; t <= c.t + 4; t += 0.05) { const f = fluxThrough(disk, occl(c, t)); if (f < m) { m = f; best = t; } }
    c.shift = best - c.t;
  }
  const flux = (t, scale = 1) => {
    const near = clumps.filter((c) => Math.abs(t + c.shift - c.t) < 8);
    if (!near.length) return 1;
    return fluxThrough(disk, near.flatMap((c) => occl(c, t + c.shift, scale)));
  };
  return { clumps, speed, flux, period: 1574 };
}

// The redrawn observation: each dip as a lopsided bell (fast front, slow tail), plus a little measurement noise.
export function observedTabby(sys) {
  const r = rng(8462852), out = [];
  const { from, to, step, dips } = sys.chart;
  for (let t = from; t <= to; t += step) {
    let f = 1;
    for (const d of dips) {
      const dt = t - d.t, s = dt < 0 ? d.width / (1 + d.skew) : (d.width * d.skew) / (1 + d.skew);
      f -= d.depth * Math.exp(-0.5 * (dt / s) ** 2);
    }
    // Kepler had gaps (the telescope turned to send data home); leave a few out
    if ((t > 1100 && t < 1112) || (t > 540 && t < 548)) continue;
    out.push([t, f + (r() - 0.5) * 0.0012]);
  }
  return out;
}

// ---- the Random Transiter: rafts, each a loosely woven disc --------------------------------------------------------
export function makeRafts(sys) {
  const r = rng(139139), u = limbU(sys.star.T)[1];
  const { from, to, count } = sys.chart;
  const rafts = Array.from({ length: count }, (_, i) => {
    const t = from + 1 + r() * (to - from - 2);
    const depth = 1e-4 + r() * 1.5e-4, dur = 0.04 + r() * 0.18, b = (r() - 0.5) * 1.4, rad = 0.03;
    const chord = 2 * Math.sqrt(1 - b * b);
    // how much of the light behind it a raft blocks, chosen so its deepest point makes this dip
    const cover = (depth * (1 - u / 3)) / (rad * rad * (1 - u * (1 - Math.sqrt(1 - b * b))));
    return { i, t, depth, dur, b, rad, cover, speed: chord / dur };
  }).sort((a, b) => a.t - b.t);
  const flux = (t, scale = 1) => {
    let f = 1;
    for (const k of rafts) if (Math.abs(t - k.t) < k.dur) f -= scale * smallDip((t - k.t) * k.speed, k.b, k.rad, k.cover, u);
    return f;
  };
  return { rafts, flux };
}
export function observedRandom(sys, rafts) {
  const r = rng(2017), out = [];
  for (let t = sys.chart.from; t <= sys.chart.to; t += 1 / 48) {   // K2 measured every 30 minutes
    let f = 1;
    for (const k of rafts.rafts) f -= k.depth * Math.exp(-0.5 * ((t - k.t) / (k.dur / 3)) ** 2);
    out.push([t, f + (r() - 0.5) * 7e-5]);
  }
  return out;
}

// ---- infrared excess: the star plus a warm shell ---------------------------------------------------------------------
// see docs/wiki/dyson-spheres.md
export const BANDS = [['Gaia G', 0.62], ['J', 1.24], ['H', 1.66], ['Ks', 2.16], ['W1', 3.4], ['W2', 4.6], ['W3', 12], ['W4', 22]];
export function observedSED(sys) {
  const r = rng(sys.star.T);
  return BANDS.map(([name, um]) => {
    const v = sedModel(um * 1e-6, sys.star.T, sys.chart.Tw, sys.chart.cover);
    const err = um > 10 ? 0.12 : 0.04;   // WISE's long bands are much less certain
    return { name, um, v: v * (1 + (r() - 0.5) * err), err: v * err };
  });
}
export const sedCurve = (sys, cover) => (um) => sedModel(um * 1e-6, sys.star.T, sys.chart.Tw, cover);

// ---- the stellar engine: speed gained since the mirror was finished -------------------------------------------------
export function driftKmS(sys, years) {
  const start = sys.story.structures.find((s) => s.type === 'mirror').era[1];
  const a = shkadovAccel(sys.star.L, sys.star.M, 0.5);
  return Math.max(0, years - start) * YEAR * a / 1000;
}

// ---- chart hotspots: which part of the chart points at which structure -----------------------------------------------
export function hotspots(sys) {
  const c = sys.chart;
  if (c.kind === 'lightcurve') return c.dips.map((d, i) => ({ at: d.t, w: Math.max(8, d.width * 6), focus: 'swarm', index: i, time: d.t,
    label: `Dip on day ${d.t}: ${(d.depth * 100).toFixed(d.depth < 0.01 ? 1 : 0)} % of the light gone` }));
  if (c.kind === 'random') return [];   // filled in by the page from the rafts (each dip is one raft)
  if (c.kind === 'abundance') return c.bars.map(([el, , name, claimed], i) => ({ index: i,
    focus: claimed ? 'injector' : el === 'Fe' || el === 'Ca' ? 'lifter' : 'lifter',
    label: claimed ? `${name}: claimed, disputed. In the story: fired in by the injector` : el === 'Fe' || el === 'Ca'
      ? `${name}: far less than in the Sun. In the story: skimmed off by the lifters` : `${name}: about ${Math.round(10 ** c.bars[i][1]).toLocaleString('en')} times the Sun's share` }));
  if (c.kind === 'sed') return [{ from: 8, to: 30, focus: 'shell', ir: true, label: 'The infrared bump: heat leaving the shell' },
    { from: 0.4, to: 3, focus: 'star', label: 'The star’s own light' }];
  if (c.kind === 'plates') return [{ from: 1940, to: 1960, focus: 'star', label: '1950: the star is there' },
    { from: 1975, to: 2025, focus: 'cloak', ir: true, label: 'Every survey since: nothing. In the story: the cloak' }];
  if (c.kind === 'drift') return [{ from: 0, to: c.myr, focus: 'mirror', label: 'The slow speed-up: the mirror’s push' }];
  return [];
}
