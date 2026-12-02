import { createStage } from '../lib/stage2d.js';
import { caption } from '../lib/bit.js';

// Euler Characteristic and Genus: V − E + F. Take any surface and cut it into flat pieces (a "mesh"). Count the corners
// (vertices, V), the straight edges (E) and the flat faces (F). Then V − E + F is a single whole number, the Euler
// characteristic, χ. Cube: 8 − 12 + 6 = 2. Tetrahedron: 4 − 6 + 4 = 2. Cut the mesh finer, push it into any other shape
// that is still a ball's skin: still 2. Make the surface a doughnut: 0. A surface with g holes: 2 − 2g.
// The number belongs to the surface, not to the particular mesh. That is what makes it a topology idea.
// The sketch cycles through seven views (or pins one with the "show" slider):
//   count the pieces      the five Platonic solids, with V, E and F counted out loud: always V − E + F = 2
//   finer and rounder     an icosahedron cut finer twice and inflated toward a sphere: the counts change, V − E + F does not,
//                         and the total "bend" at the corners (angle deficit) stays 4π = 2π × 2
//   holes                 a flat tray of blocks with 0, 1, 2, 3 holes through it, built face by face: V − E + F = 2 − 2g
//   a smooth doughnut     a torus cut into m × n quadrilaterals, three different grids: V − E + F = 0 each time
//   when the rule breaks  a bowl (a cube missing its lid: 1), and a face with a hole in it (the count is off by one until one edge is added)
//   each hole costs two   a table for g = 0 … 5, with the counts measured from the meshes
//   add a handle          the tray bends and stretches (the counts cannot change) while handles are added one by one: a glowing marker
//                         slides down the line χ = 2 − 2g, and the new corners, edges and faces are counted. The "handles" slider lets
//                         you set g yourself (it takes over the screen), and χ follows at once.
// see docs/wiki/sketches/eulerCharacteristic.md · docs/wiki/euler-characteristic.md

// ---- meshes ---------------------------------------------------------------------------------------------------------
// see docs/wiki/euler-characteristic.md ("Counting V, E and F")
// A mesh is { V: [[x, y, z], …], F: [[i, j, k, …], …] }: a list of corner points, and each face as the list of corners
// it passes through in order. Edges are not stored: they are read off the faces (two corners next to each other in a face).
// A face with a hole in it carries its inner loop as `.hole`.
const TAU = Math.PI * 2;
const loopsOf = (f) => (f.hole ? [f, f.hole] : [f]);
const ekey = (a, b) => (a < b ? `${a},${b}` : `${b},${a}`);

// Every edge, with how many faces use it (a closed surface has every edge in exactly two faces).
export function edgeTable(mesh) {
  const m = new Map();
  for (const f of mesh.F) for (const lp of loopsOf(f)) {
    for (let i = 0; i < lp.length; i++) {
      const a = lp[i], b = lp[(i + 1) % lp.length];
      if (a !== b) m.set(ekey(a, b), (m.get(ekey(a, b)) || 0) + 1);
    }
  }
  return m;
}
// The three counts, and the number V − E + F.
export function counts(mesh) {
  const used = new Set();
  for (const f of mesh.F) for (const lp of loopsOf(f)) for (const i of lp) used.add(i);
  const V = used.size, E = edgeTable(mesh).size, F = mesh.F.length;
  return { V, E, F, chi: V - E + F };
}
// "Closed" means no edge of the surface is a rim: every edge is shared by exactly two faces.
export const isClosed = (mesh) => [...edgeTable(mesh).values()].every((n) => n === 2);
// Is the neighbourhood of every corner a single flat-ish disc (the faces around a corner form one ring)? Needed for "surface".
export function cornersAreDiscs(mesh) {
  const around = new Map();
  mesh.F.forEach((f, fi) => f.forEach((v, k) => { if (!around.has(v)) around.set(v, []); around.get(v).push([fi, f[(k + f.length - 1) % f.length], f[(k + 1) % f.length]]); }));
  for (const [v, list] of around) {
    // faces around v are linked when they share an edge that ends at v; one ring = one connected group, each neighbour used twice
    const use = new Map();
    for (const [, a, b] of list) { use.set(a, (use.get(a) || 0) + 1); use.set(b, (use.get(b) || 0) + 1); }
    if ([...use.values()].some((n) => n !== 2)) return false;
    const seen = new Set([0]); let grew = true;
    while (grew) { grew = false; list.forEach(([, a, b], i) => { if (seen.has(i)) return; if (list.some(([, c, d], j) => seen.has(j) && (c === a || c === b || d === a || d === b))) { seen.add(i); grew = true; } }); }
    if (seen.size !== list.length) return false;
  }
  return true;
}
// The "bend" at the corners. At each corner, add up the angles of the faces that meet there. A flat sheet would give 2π (a full
// turn); a pointy corner gives less. The shortfall, 2π minus that sum, is the corner's bend. Added over all corners it is always
// 2π × (V − E + F) when every face is a flat polygon (see docs/wiki/euler-characteristic.md, "Why the corners add up").
export function bendAt(mesh, pos = mesh.V) {
  const out = new Map();
  for (const f of mesh.F) {
    const n = f.length;
    for (let i = 0; i < n; i++) {
      const p = pos[f[i]], a = pos[f[(i + n - 1) % n]], b = pos[f[(i + 1) % n]];
      const u = [a[0] - p[0], a[1] - p[1], a[2] - p[2]], w = [b[0] - p[0], b[1] - p[1], b[2] - p[2]];
      const c = (u[0] * w[0] + u[1] * w[1] + u[2] * w[2]) / (Math.hypot(...u) * Math.hypot(...w));
      out.set(f[i], (out.get(f[i]) ?? TAU) - Math.acos(Math.max(-1, Math.min(1, c))));
    }
  }
  return out;
}
export const bendTotal = (mesh, pos = mesh.V) => [...bendAt(mesh, pos).values()].reduce((s, v) => s + v, 0);

// The five Platonic solids: every face the same flat shape, every corner the same.
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const norm3 = (p) => { const l = Math.hypot(...p); return [p[0] / l, p[1] / l, p[2] / l]; };
export function tetrahedron() {
  const V = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]];
  return { name: 'tetrahedron', V, F: [[0, 1, 2], [0, 3, 1], [0, 2, 3], [1, 3, 2]] };
}
export function cube() {
  const V = Array.from({ length: 8 }, (_, i) => [(i & 1) * 2 - 1, ((i >> 1) & 1) * 2 - 1, ((i >> 2) & 1) * 2 - 1]);
  return { name: 'cube', V, F: [[0, 1, 3, 2], [4, 5, 7, 6], [0, 1, 5, 4], [2, 3, 7, 6], [0, 2, 6, 4], [1, 3, 7, 5]] };
}
export function octahedron() {
  const V = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], F = [];
  for (const x of [0, 1]) for (const y of [2, 3]) for (const z of [4, 5]) F.push([x, y, z]);
  return { name: 'octahedron', V, F };
}
const PHI = (1 + Math.sqrt(5)) / 2;
export function icosahedron() {
  const V = [];
  for (const a of [-1, 1]) for (const b of [-PHI, PHI]) V.push([0, a, b], [a, b, 0], [b, 0, a]);
  const near = (i, j) => Math.abs(Math.hypot(...sub(V[i], V[j])) - 2) < 1e-9, F = [];       // an edge of this icosahedron is 2 long
  for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) for (let k = j + 1; k < 12; k++) if (near(i, j) && near(j, k) && near(i, k)) F.push([i, j, k]);
  return { name: 'icosahedron', V, F };
}
// The dodecahedron is the icosahedron's partner: one corner in the middle of each icosahedron face, one face around each icosahedron corner.
export function dodecahedron() {
  const I = icosahedron();
  const V = I.F.map((f) => norm3([0, 1, 2].map((c) => f.reduce((s, i) => s + I.V[i][c], 0))));
  const F = I.V.map((v, vi) => {
    const mine = I.F.map((f, fi) => (f.includes(vi) ? fi : -1)).filter((x) => x >= 0), n = norm3(v);
    const u1 = norm3(Math.abs(n[0]) < 0.9 ? [0, n[2], -n[1]] : [-n[2], 0, n[0]]), u2 = [n[1] * u1[2] - n[2] * u1[1], n[2] * u1[0] - n[0] * u1[2], n[0] * u1[1] - n[1] * u1[0]];
    const ang = (fi) => Math.atan2(V[fi][0] * u2[0] + V[fi][1] * u2[1] + V[fi][2] * u2[2], V[fi][0] * u1[0] + V[fi][1] * u1[1] + V[fi][2] * u1[2]);
    return mine.sort((a, b) => ang(a) - ang(b));
  });
  return { name: 'dodecahedron', V, F };
}
export const SOLIDS = [tetrahedron(), cube(), octahedron(), dodecahedron(), icosahedron()];

// Cut every triangle into four (new corners at the middle of every edge). `raw` is the flat result; `V` pushes every corner out to the unit sphere.
export function subdivide(mesh) {
  const raw = mesh.raw.map((p) => p.slice()), mid = new Map(), F = [];
  const m = (a, b) => {
    const k = ekey(a, b);
    if (!mid.has(k)) { raw.push([0, 1, 2].map((c) => (raw[a][c] + raw[b][c]) / 2)); mid.set(k, raw.length - 1); }
    return mid.get(k);
  };
  for (const [a, b, c] of mesh.F) { const ab = m(a, b), bc = m(b, c), ca = m(c, a); F.push([a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]); }
  return { name: mesh.name, raw, V: raw.map(norm3), F };
}
const ico0 = icosahedron();
export const ICO = [{ name: 'icosahedron', raw: ico0.V.map(norm3), V: ico0.V.map(norm3), F: ico0.F }];
ICO.push(subdivide(ICO[0]));
ICO.push(subdivide(ICO[1]));

// A tray of blocks, with g square holes through it: (2g + 1) blocks long (at least 3), 3 wide, 1 thick. Only the outside skin is kept.
export function voxelMesh(cells) {
  const has = new Set(cells.map((c) => c.join(','))), vid = new Map(), V = [], F = [];
  const corner = (p) => { const k = p.join(','); if (!vid.has(k)) { vid.set(k, V.length); V.push(p); } return vid.get(k); };
  for (const c of cells) for (let a = 0; a < 3; a++) for (const s of [-1, 1]) {
    const n = c.slice(); n[a] += s;
    if (has.has(n.join(','))) continue;                       // a block next door: this side is inside, not skin
    const b = (a + 1) % 3, d = (a + 2) % 3, at = c[a] + (s > 0 ? 1 : 0);
    F.push([[0, 0], [1, 0], [1, 1], [0, 1]].map(([i, j]) => { const p = [0, 0, 0]; p[a] = at; p[b] = c[b] + i; p[d] = c[d] + j; return corner(p); }));
  }
  return { V, F };
}
export function plate(g) {
  const W = Math.max(3, 2 * g + 1), cells = [];
  for (let i = 0; i < W; i++) for (let j = 0; j < 3; j++) if (!(j === 1 && i % 2 === 1 && i < 2 * g + 1)) cells.push([i, j, 0]);
  const mesh = voxelMesh(cells);
  const cx = mesh.V.reduce((s, p) => s + p[0], 0) / mesh.V.length;
  mesh.F.sort((p, q) => mesh.V[p[0]][0] + mesh.V[p[2]][0] - mesh.V[q[0]][0] - mesh.V[q[2]][0] || mesh.V[p[0]][1] - mesh.V[q[0]][1]);   // build left to right
  mesh.V = mesh.V.map((p) => [p[0] - cx, p[1] - 1.5, p[2] - 0.5]);
  mesh.name = `${g} hole${g === 1 ? '' : 's'}`;
  return mesh;
}
export const PLATES = [0, 1, 2, 3, 4, 5].map(plate);
// Running counts while the faces of a mesh are added one by one: [{V, E, F}] after 0, 1, 2 … faces.
export function runningCounts(mesh) {
  const vs = new Set(), es = new Set(), out = [{ V: 0, E: 0, F: 0 }];
  mesh.F.forEach((f, i) => {
    f.forEach((v, k) => { vs.add(v); es.add(ekey(v, f[(k + 1) % f.length])); });
    out.push({ V: vs.size, E: es.size, F: i + 1 });
  });
  return out;
}
const RUN = PLATES.map(runningCounts);

// What one more handle does: the corners, edges and faces it adds (negative when a handle is taken away), and what that does to V − E + F.
// It is read from two real meshes, g and g − 1 holes, so it is a measurement, not the formula repeated.
export function handleStep(g, from = Math.max(0, g - 1)) {
  const a = counts(PLATES[g]), b = counts(PLATES[from]);
  return { dV: a.V - b.V, dE: a.E - b.E, dF: a.F - b.F, dChi: a.chi - b.chi, ...a };
}
// Bend and stretch the tray smoothly (a ripple along its length, a squeeze across it, a stretch along it). `ph` is the phase (time) and
// `amt` how much, 0 … 1. Every corner moves, none is added or removed, no face is torn: so V, E, F cannot change, and the sketch shows that.
export function warp(p, ph, amt) {
  return [p[0] * (1 + 0.18 * amt * Math.sin(ph * 0.7)), p[1] * (1 - 0.22 * amt * Math.sin(ph * 0.7 + 0.8)), p[2] + amt * 1.1 * Math.sin(0.55 * p[0] + ph)];
}
// The square hole number i (0-based) of the tray with g holes: a ring of points round its middle, in the tray's own coordinates.
export function holeRing(g, i, n = 28) {
  const W = Math.max(3, 2 * g + 1), x = 2 * i + 1.5 - W / 2;
  return Array.from({ length: n }, (_, k) => [x + 0.62 * Math.cos((k / n) * TAU), 0.62 * Math.sin((k / n) * TAU), 0.5]);   // z = 0.5: level with the tray's top face
}

// A doughnut skin cut into m rings of n pieces each; wrap-around indices make the last ring meet the first.
export function torus(m, n, R = 1, r = 0.42) {
  const V = [], F = [], id = (i, j) => (i % m) * n + (j % n);
  for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) {
    const u = (i / m) * TAU, v = (j / n) * TAU;
    V.push([(R + r * Math.cos(v)) * Math.cos(u), r * Math.sin(v), (R + r * Math.cos(v)) * Math.sin(u)]);
  }
  for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) F.push([id(i, j), id(i + 1, j), id(i + 1, j + 1), id(i, j + 1)]);
  return { V, F, name: `${m} × ${n}` };
}
export const TORI = [[8, 5], [16, 8], [32, 14]].map(([m, n]) => torus(m, n));

// The three "when it breaks" shapes. A cube with its lid taken off (a bowl). A cube with a small block standing on its lid, where the lid
// is now a flat ring: a face with a hole in it. And the same, with one extra edge from the ring's outer corner to its inner one.
export function bowl() {
  const c = cube(); return { name: 'cube without its lid', V: c.V.map(up), F: c.F.filter((_, i) => i !== 1), lid: -1 };
}
const up = (p) => [p[0], p[2], p[1]];                  // these two shapes are built with z as "up"; the drawing's up is y
export function tower(withEdge) {
  const c = cube(), V = c.V.map((p) => p.slice());
  const ring = [[-1, -1], [1, -1], [1, 1], [-1, 1]];                                     // lid corners, in order round (cube corners 4, 5, 7, 6)
  const small = ring.map(([x, y]) => [x * 0.4, y * 0.4, 1]), top = ring.map(([x, y]) => [x * 0.4, y * 0.4, 1.8]);
  small.forEach((p) => V.push(p)); top.forEach((p) => V.push(p));                        // 8..11 foot, 12..15 top
  const foot = [8, 9, 10, 11], roof = [12, 13, 14, 15], F = c.F.filter((_, i) => i !== 1).map((f) => f.slice());
  for (let k = 0; k < 4; k++) F.push([foot[k], foot[(k + 1) % 4], roof[(k + 1) % 4], roof[k]]);
  F.push(roof.slice());
  let ringFace;
  if (!withEdge) { ringFace = [4, 5, 7, 6]; ringFace.hole = foot.slice().reverse(); }
  else ringFace = [4, 5, 7, 6, 4, 8, 11, 10, 9, 8];                                      // out round, along the new edge, in round (the other way), back along it
  F.push(ringFace);
  return { name: withEdge ? 'ring face cut by one edge' : 'a face with a hole in it', V: V.map(up), F, lid: F.length - 1 };
}

// ---- timing ---------------------------------------------------------------------------------------------------------
const VIEWS = ['count the pieces', 'finer and rounder', 'holes', 'a smooth doughnut', 'when the rule breaks', 'each hole costs two', 'add a handle'];
const SHOW = ['cycle through all seven', ...VIEWS];
const EPISODE = 24;               // seconds per view
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const ease = (s) => s * s * (3 - 2 * s);
export const ramp = (s, a, b) => ease(clamp01((s - a) / (b - a)));
const slot = (s, n) => { const k = Math.min(n - 1, Math.floor(s * n)); return { k, u: s * n - k }; };   // which of n equal parts, and how far through it

const CYAN = '#6ee7ff', GOLD = '#ffd54a', PINK = '#ff7ab8', MINT = '#7dffb0', RED = '#ff6b6b', DIM = 'rgba(200,210,230,0.55)', WHITE = 'rgba(235,240,250,0.92)';
const LIVE = { view: 0, V: 0, E: 0, F: 0, chi: 0, extra: 0, g: 0, wrong: false };
const HANDLES = ['auto: handles are added one by one', ...PLATES.map((m, g) => `g = ${g}${g === 0 ? ' (no handle)' : g === 1 ? ' (one handle)' : ' handles'}`)];
const sgn = (n) => String(n).replace('-', '−');

export default {
  name: 'Euler Characteristic and Genus: V − E + F',
  description:
    'Count the corners, edges and faces of a mesh and V − E + F is always the same number for the same kind of surface: 2 for ' +
    'every cube, tetrahedron, octahedron, dodecahedron, icosahedron or finer sphere-like mesh, 0 for a doughnut, 2 − 2g for a surface ' +
    'with g holes (the genus). Add handles one by one, or pick g with the handles slider, and watch χ fall by 2 each time while the surface bends and the counts stay put. The corner angles add up to 2π times it. A bowl gives 1, and a face with a hole in it breaks the count.',
  tags: ['euler characteristic', 'genus', 'topology', 'polyhedra', 'meshes', 'surface', 'torus', 'platonic solids', 'vertices edges faces', 'gauss bonnet', 'angle defect', 'invariant', 'holes', 'handles'],
  category: 'Topology',
  mode: '3d',

  motion(t, params) {
    const pinned = Math.round(params?.show ?? 0), h = Math.round(params?.handles ?? 0);
    const ep = Math.floor(t / EPISODE), steer = h > 0 ? Math.min(PLATES.length - 1, h - 1) : null;
    // the "handles" slider, when set, takes over the whole screen: you choose g, the sketch shows what χ does
    return { view: steer != null ? VIEWS.length - 1 : pinned ? pinned - 1 : ep % VIEWS.length, s: (t % EPISODE) / EPISODE, ep, yaw: 0.6 + t * 0.35, steer, t };
  },

  latex: (params, hl) => {
    const L = LIVE;
    switch (VIEWS[L.view]) {
      case 'count the pieces':
        return `V - E + F = ${hl(L.V, 0)} - ${hl(L.E, 0)} + ${hl(L.F, 0)} = ${hl(L.chi, 0)} \\\\ ${caption('Every solid whose skin is a ball gives 2.')}`;
      case 'finer and rounder':
        return `V - E + F = ${hl(L.V, 0)} - ${hl(L.E, 0)} + ${hl(L.F, 0)} = ${hl(L.chi, 0)} \\\\ \\dfrac{\\text{total bend}}{2\\pi} = ${hl(L.extra, 3)} \\\\ ${caption('More pieces, rounder: the counts change, 2 does not.')}`;
      case 'holes':
        return `V - E + F = ${hl(L.V, 0)} - ${hl(L.E, 0)} + ${hl(L.F, 0)} = ${hl(L.chi, 0)} \\\\ 2 - 2g = 2 - 2\\cdot ${L.g} = ${hl(2 - 2 * L.g, 0)} \\\\ ${caption('Counts so far: they settle when every face is in.')}`;
      case 'a smooth doughnut':
        return `V - E + F = ${hl(L.V, 0)} - ${hl(L.E, 0)} + ${hl(L.F, 0)} = ${hl(L.chi, 0)} \\\\ ${caption('Any grid on a doughnut gives 0.')}`;
      case 'when the rule breaks':
        return `V - E + F = ${hl(L.V, 0)} - ${hl(L.E, 0)} + ${hl(L.F, 0)} = ${hl(L.chi, 0)} \\\\ ${caption(L.wrong ? 'A ring-shaped face is not a flat patch: the count is off.' : L.extra === 1 ? 'Open surface: a rim, so not 2.' : 'Every face is a disc again: 2.')}`;
      case 'add a handle':
        return `\\chi = 2 - 2g = 2 - 2\\cdot ${hl(L.g, 0)} = ${hl(2 - 2 * L.g, 0)} \\\\ V - E + F = ${hl(L.V, 0)} - ${hl(L.E, 0)} + ${hl(L.F, 0)} = ${hl(L.chi, 0)} \\\\ ${caption('Counted pieces and the formula agree. Bending changes neither.')}`;
      default:
        return `\\chi = 2 - 2g \\\\ g = ${hl(L.g, 0)}: \\ \\chi = ${hl(L.chi, 0)} \\\\ ${caption('Each hole takes 2 away.')}`;
    }
  },

  params: {
    show: { value: 0, min: 0, max: SHOW.length - 1, step: 1, options: SHOW },
    handles: { value: 0, min: 0, max: HANDLES.length - 1, step: 1, options: HANDLES },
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
    [countView, finerView, holesView, torusView, breakView, tableView, handleView][m.view](g, st, head, body, m.s, m.yaw, m);
    st.end();
  },

  dispose(ctx, state) {
    state.stage.dispose();
  },
};

// ---- drawing helpers ------------------------------------------------------------------------------------------------
// drawn on the 2D stage (see docs/wiki/stage-2d.md)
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
    // too long for the screen: shrink to fit, with a margin (font sizes round up, and the equation box starts a few pixels inside the area)
    if (wide > head.w * 0.94) { px *= (head.w * 0.94) / wide; g.font = st.font(px, weight || ''); }
    g.fillStyle = color;
    g.fillText(text, head.x, head.y + i * 24 * Math.max(0.75, Math.min(1.4, st.h / 800)));
  });
  g.textBaseline = 'alphabetic';
}
function fit(g, st, text, x, y, maxW, px, color, align = 'left', weight = '600') {
  g.font = st.font(px, weight);
  const w = g.measureText(text).width;
  if (w > maxW) g.font = st.font(px * (maxW / w), weight);
  g.fillStyle = color; g.textAlign = align; g.fillText(text, x, y);
}

// The mesh centre and radius (so every shape fills its box the same way).
const boxOf = (mesh) => {
  if (!mesh._box) {
    const c = [0, 1, 2].map((k) => (Math.max(...mesh.V.map((p) => p[k])) + Math.min(...mesh.V.map((p) => p[k]))) / 2);
    mesh._box = { c, r: Math.max(...mesh.V.map((p) => Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]))) };
  }
  return mesh._box;
};
const edgesOfMesh = (mesh) => (mesh._edges ||= [...edgeTable(mesh).keys()].map((k) => k.split(',').map(Number)));

// Draw a mesh turned by `yaw` (round the up axis) and tipped by `pitch`, seen straight on (no perspective), scaled to a circle of radius R.
// Faces are drawn far to near so near ones cover far ones. `hi` = { v, e, f }: how many vertices, edges and faces to light up (the rest stay dim).
function drawMesh(g, mesh, o) {
  const pos = o.pos || mesh.V, { c, r } = o.box || boxOf(mesh), cy = Math.cos(o.yaw), sy = Math.sin(o.yaw), cp = Math.cos(o.pitch), sp = Math.sin(o.pitch);
  const proj = (p) => {
    const x = (p[0] - c[0]) / r, y = (p[1] - c[1]) / r, z = (p[2] - c[2]) / r;
    const x1 = x * cy + z * sy, z1 = -x * sy + z * cy, y2 = y * cp - z1 * sp, z2 = y * sp + z1 * cp;
    return [o.cx + x1 * o.R, o.cy - y2 * o.R, z2];
  };
  const P = pos.map(proj);
  if (o.alpha != null) g.globalAlpha = o.alpha;                 // o.alpha: draw faded (used to cross-fade two meshes)
  const hi = o.hi || { v: 1e9, e: 1e9, f: 1e9 }, rgb = o.rgb || [110, 231, 255];
  const order = mesh.F.map((f, i) => ({ f, i, z: f.reduce((s, v) => s + P[v][2], 0) / f.length })).sort((a, b) => a.z - b.z);
  for (const { f, i } of order) {
    const lit = i < hi.f, special = o.mark === i;
    // brightness from the way the face points (two-sided), so the shape reads as solid
    const A = P[f[0]], B = P[f[1]], C = P[f[2]], n = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]);
    const lum = 0.55 + 0.45 * Math.min(1, Math.abs(n) / (o.R * o.R * 0.05 / Math.max(1, Math.sqrt(mesh.F.length / 12))));
    g.beginPath();
    for (const lp of loopsOf(f)) lp.forEach((v, k) => (k ? g.lineTo(P[v][0], P[v][1]) : g.moveTo(P[v][0], P[v][1]))), g.closePath();
    const fa = (o.fill ?? 0.2) * (lit ? lum * 1.4 : 0.35);
    g.fillStyle = special ? 'rgba(255,122,184,0.5)' : `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${fa})`;
    g.fill('evenodd');
    if (!o.noOutline) { g.strokeStyle = special ? PINK : `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${lit ? 0.55 : 0.18})`; g.lineWidth = o.line ?? 1.4; g.lineJoin = 'round'; g.stroke(); }
  }
  if (o.hi) {                                                  // edges being counted, bright, on top
    const E = edgesOfMesh(mesh);
    g.strokeStyle = CYAN; g.lineWidth = 2.6; g.lineCap = 'round';
    for (let k = 0; k < Math.min(hi.e, E.length); k++) { g.beginPath(); g.moveTo(P[E[k][0]][0], P[E[k][0]][1]); g.lineTo(P[E[k][1]][0], P[E[k][1]][1]); g.stroke(); }
    g.lineCap = 'butt';
  }
  if (o.dots) {
    const used = [...new Set(mesh.F.flatMap((f) => loopsOf(f).flat()))].sort((a, b) => a - b);
    used.forEach((v, k) => {
      const rr = o.dotR ? o.dotR(v) : o.dots, on = k < hi.v;
      g.fillStyle = on ? GOLD : 'rgba(255,213,74,0.25)'; g.beginPath(); g.arc(P[v][0], P[v][1], on ? rr : rr * 0.6, 0, TAU); g.fill();
    });
  }
  for (const lp of o.loops || []) {                            // glowing rings: { pts: [[x, y, z] …], color, width, blur }
    g.beginPath(); lp.pts.forEach((p, k) => { const q = proj(p); if (k) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]); }); g.closePath();
    g.strokeStyle = lp.color; g.lineWidth = lp.width; g.shadowColor = lp.color; g.shadowBlur = lp.blur; g.stroke(); g.shadowBlur = 0;
  }
  g.globalAlpha = 1;
}

// A table: a header row and rows of cells, each column with its own right edge (as a fraction of the width).
function table(g, st, box, header, rows, edges, px) {
  const lh = px * 1.55, x0 = box.x, w = box.w;
  g.textBaseline = 'middle';
  const cell = (text, j, y, color, weight) => {
    g.font = st.font(px, weight); g.fillStyle = color;
    if (j === 0) { g.textAlign = 'left'; g.fillText(text, x0, y); } else { g.textAlign = 'right'; g.fillText(text, x0 + edges[j] * w, y); }
  };
  header.forEach((h, j) => cell(h, j, box.y + lh * 0.5, DIM, '600'));
  g.strokeStyle = 'rgba(200,210,230,0.3)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, box.y + lh); g.lineTo(x0 + w, box.y + lh); g.stroke();
  rows.forEach((r, i) => r.cells.forEach((t, j) => cell(t, j, box.y + lh * (i + 1.5), r.color, r.bold ? '800' : '600')));
  g.textBaseline = 'alphabetic';
  return lh;
}
const shapeBox = (body, tableRows) => {     // the part of the body for the drawing, above a table of `tableRows` rows
  const lines = tableRows + 1.2, px = Math.min(18, body.w / 22), th = px * 1.55 * lines;
  return { draw: { x: body.x, y: body.y, w: body.w, h: body.h - th }, tab: { x: body.x + body.w * 0.04, y: body.y + body.h - th, w: body.w * 0.92, h: th }, px };
};

// ---- view 1: count the pieces -----------------------------------------------------------------------------------------
// see docs/wiki/euler-characteristic.md ("Counting V, E and F")
// Each solid is counted in three beats: gold dots (corners), blue edges, pink faces. The number V − E + F appears last.
// The table underneath keeps the finished rows, so you can see all five give 2.
function countView(g, st, head, body, s, yaw) {
  const { k, u } = slot(s, SOLIDS.length), mesh = SOLIDS[k], cnt = counts(mesh);
  const n = (total, a, b) => Math.floor(total * ramp(u, a, b) + 1e-9);
  const hi = { v: n(cnt.V, 0.04, 0.3), e: n(cnt.E, 0.32, 0.6), f: n(cnt.F, 0.62, 0.86) };
  const done = u > 0.88;
  LIVE.V = hi.v; LIVE.E = hi.e; LIVE.F = hi.f; LIVE.chi = hi.v - hi.e + hi.f;
  const bx = shapeBox(body, SOLIDS.length);
  drawMesh(g, mesh, { cx: bx.draw.x + bx.draw.w / 2, cy: bx.draw.y + bx.draw.h / 2, R: Math.min(bx.draw.w, bx.draw.h) * 0.4, yaw: yaw + k, pitch: 0.45, hi, dots: 4.5, fill: 0.16 });
  const rows = SOLIDS.map((m, i) => {
    const c = counts(m), cur = i === k, shown = i < k || (cur && done);
    return { cells: [m.name, shown || (cur && hi.v > 0) ? String(cur && !done ? hi.v : c.V) : '', shown || (cur && hi.e > 0) ? String(cur && !done ? hi.e : c.E) : '', shown || (cur && hi.f > 0) ? String(cur && !done ? hi.f : c.F) : '', shown ? String(c.chi) : ''], color: cur ? GOLD : shown ? WHITE : 'rgba(200,210,230,0.3)', bold: cur };
  });
  table(g, st, bx.tab, ['solid', 'V', 'E', 'F', 'V − E + F'], rows, [0, 0.52, 0.64, 0.76, 1], bx.px);
  const phase = u < 0.32 ? 0 : u < 0.62 ? 1 : u < 0.88 ? 2 : 3;
  words(g, st, head, [
    [[`${mesh.name}: first count the corners (vertices), ${cnt.V} of them`, `now the edges, ${cnt.E} of them: each is a straight line between two corners`, `now the flat faces, ${cnt.F} of them`, `${cnt.V} − ${cnt.E} + ${cnt.F} = ${cnt.chi}`][phase], phase === 3 ? MINT : GOLD, '700'],
    [k === 0 && phase < 3 ? 'five solids with very different counts: watch what V − E + F does' : phase === 3 ? 'the counts differ, the answer does not' : 'dots: corners (V), blue lines: edges (E), brighter faces: faces (F)', DIM],
  ]);
}

// ---- view 2: finer and rounder ----------------------------------------------------------------------------------------
// see docs/wiki/euler-characteristic.md ("Finer meshes, smoother surfaces" and "Why the corners add up")
// The icosahedron (20 triangles) is cut into 4× as many triangles, twice. Each time its corners are then pushed out onto a
// sphere. The counts change completely; V − E + F stays 2, and so does the total bend at the corners, 4π.
function finerView(g, st, head, body, s, yaw) {
  const { k, u } = slot(s, 3), mesh = ICO[k], cnt = counts(mesh);
  const inflate = ramp(u, 0.2, 0.7);
  const pos = mesh.raw.map((p, i) => p.map((c, a) => c + (mesh.V[i][a] - c) * inflate));
  const bend = bendAt(mesh, pos), total = [...bend.values()].reduce((q, v) => q + v, 0);
  LIVE.V = cnt.V; LIVE.E = cnt.E; LIVE.F = cnt.F; LIVE.chi = cnt.chi; LIVE.extra = total / TAU;
  const bx = shapeBox(body, 3);
  drawMesh(g, mesh, { pos, cx: bx.draw.x + bx.draw.w / 2, cy: bx.draw.y + bx.draw.h / 2, R: Math.min(bx.draw.w, bx.draw.h) * 0.42, yaw, pitch: 0.4, dots: 1.5, dotR: (v) => 1.2 + 7 * Math.sqrt(Math.max(0, bend.get(v) ?? 0)), fill: 0.14, line: k === 2 ? 0.8 : 1.3 });
  const rows = ICO.map((m, i) => { const c = counts(m); return { cells: [i === 0 ? 'icosahedron' : `cut ${i}× finer`, String(c.V), String(c.E), String(c.F), String(c.chi)], color: i === k ? GOLD : i < k ? WHITE : 'rgba(200,210,230,0.3)', bold: i === k }; });
  table(g, st, bx.tab, ['mesh', 'V', 'E', 'F', 'V − E + F'], rows, [0, 0.52, 0.64, 0.76, 1], bx.px);
  words(g, st, head, [
    [k === 0 ? 'the icosahedron: 12 corners, 30 edges, 20 triangles' : `cut every triangle into 4: ${cnt.V} corners, ${cnt.E} edges, ${cnt.F} triangles. Then round it off`, GOLD, '700'],
    [`dot size = bend at that corner. All the bend: ${(total / TAU).toFixed(3)} × 2π, a sphere's 4π`, DIM],
  ]);
}

// ---- view 3: holes ----------------------------------------------------------------------------------------------------
// see docs/wiki/euler-characteristic.md ("Holes and genus")
// A tray of blocks with g square holes. Its skin is built face by face, left to right, with the running counts of corners, edges
// and faces. Part-way through, V − E + F is anything; once every face is in, it is exactly 2 − 2g.
function holesView(g, st, head, body, s, yaw) {
  const { k, u } = slot(s, 4), mesh = PLATES[k], run = RUN[k], total = mesh.F.length;
  const nf = Math.round(total * ramp(u, 0.05, 0.62)), c = run[nf], full = nf === total;
  LIVE.V = c.V; LIVE.E = c.E; LIVE.F = c.F; LIVE.chi = c.V - c.E + c.F; LIVE.g = k;
  const bx = shapeBox(body, 0.4), R = Math.min(bx.draw.w * 0.5, bx.draw.h * 0.55);
  const part = { ...mesh, F: mesh.F.slice(0, nf), _box: boxOf(mesh), _edges: null };
  drawMesh(g, part, { cx: bx.draw.x + bx.draw.w / 2, cy: bx.draw.y + bx.draw.h * 0.5, R, yaw: 0.55 * Math.sin(yaw * 0.6) + 0.15, pitch: 0.75, fill: 0.3, dots: 0 });
  const w = body.w;
  g.textAlign = 'center';
  const fullLine = `${c.V} − ${c.E} + ${c.F} = ${sgn(c.V - c.E + c.F)}`;
  fit(g, st, fullLine, body.x + w / 2, body.y + body.h - bx.px * 2.4, w * 0.9, Math.min(26, w / 14), full ? MINT : GOLD, 'center', '800');
  fit(g, st, full ? `${k} hole${k === 1 ? '' : 's'}: 2 − 2 × ${k} = ${sgn(2 - 2 * k)}` : `${nf} of ${total} faces in place: the count is not settled yet`, body.x + w / 2, body.y + body.h - bx.px * 0.6, w * 0.9, Math.min(17, w / 22), full ? MINT : DIM, 'center', '700');
  words(g, st, head, [
    [k === 0 ? 'a tray of blocks with no hole: the skin is a ball, so V − E + F = 2' : `a tray with ${k} hole${k === 1 ? '' : 's'} through it (genus ${k})`, GOLD, '700'],
    [full ? `every face is in: ${c.V} − ${c.E} + ${c.F} = ${sgn(c.V - c.E + c.F)}, exactly 2 − 2g` : 'building the skin one face at a time, counting corners, edges and faces as they appear', DIM],
  ]);
}

// ---- view 4: a smooth doughnut ---------------------------------------------------------------------------------------
// see docs/wiki/euler-characteristic.md ("Finer meshes, smoother surfaces")
// The same doughnut skin cut three ways, from coarse to fine. The mesh is made of curved-looking quadrilaterals; V = E/2 = F = m × n.
function torusView(g, st, head, body, s, yaw) {
  const { k } = slot(s, 3), mesh = TORI[k], c = counts(mesh);
  LIVE.V = c.V; LIVE.E = c.E; LIVE.F = c.F; LIVE.chi = c.chi;
  const bx = shapeBox(body, 3);
  drawMesh(g, mesh, { cx: bx.draw.x + bx.draw.w / 2, cy: bx.draw.y + bx.draw.h / 2, R: Math.min(bx.draw.w * 0.5, bx.draw.h * 0.9) * 0.62, yaw, pitch: 0.95, fill: 0.2, line: k === 2 ? 0.8 : 1.3, rgb: [255, 150, 200] });
  const rows = TORI.map((m, i) => { const q = counts(m); return { cells: [`${m.name} grid`, String(q.V), String(q.E), String(q.F), String(q.chi)], color: i === k ? GOLD : i < k ? WHITE : 'rgba(200,210,230,0.3)', bold: i === k }; });
  table(g, st, bx.tab, ['mesh', 'V', 'E', 'F', 'V − E + F'], rows, [0, 0.52, 0.64, 0.76, 1], bx.px);
  words(g, st, head, [
    [`${mesh.name} grid on a doughnut: ${c.V} corners, ${c.E} edges, ${c.F} four-sided faces`, GOLD, '700'],
    ['every corner has 4 edges, so E = 2V. Every corner is in 4 faces, so F = V. Then V − 2V + V = 0', DIM],
  ]);
}

// ---- view 5: when the rule breaks -------------------------------------------------------------------------------------
// see docs/wiki/euler-characteristic.md ("What the rule needs")
// V − E + F = 2 is for a closed ball-skin cut into discs. A bowl has a rim, so it gives 1. A face with a hole in it is not a disc,
// so the count comes out 3. One extra edge from the ring's outer corner to its inner corner turns that face back into a disc: 2.
const BREAKS = [bowl(), tower(false), tower(true)];
function breakView(g, st, head, body, s, yaw) {
  const k = s < 0.3 ? 0 : s < 0.66 ? 1 : 2, mesh = BREAKS[k], c = counts(mesh);
  LIVE.V = c.V; LIVE.E = c.E; LIVE.F = c.F; LIVE.chi = c.chi; LIVE.extra = k === 0 ? 1 : 0; LIVE.wrong = k === 1;
  const bx = shapeBox(body, 3);
  drawMesh(g, mesh, { cx: bx.draw.x + bx.draw.w / 2, cy: bx.draw.y + bx.draw.h / 2, R: Math.min(bx.draw.w, bx.draw.h) * 0.4, yaw, pitch: 0.55, mark: k === 0 ? -9 : mesh.lid, dots: 4, fill: 0.2, rgb: k === 1 ? [255, 160, 130] : [110, 231, 255] });
  const rows = BREAKS.map((m, i) => { const q = counts(m); return { cells: [['bowl (no lid)', 'ring-shaped lid', 'ring cut by an edge'][i], String(q.V), String(q.E), String(q.F), String(q.chi)], color: i === k ? (i === 1 ? RED : i === 0 ? GOLD : MINT) : i < k ? WHITE : 'rgba(200,210,230,0.3)', bold: i === k }; });
  table(g, st, bx.tab, ['shape', 'V', 'E', 'F', 'V − E + F'], rows, [0, 0.52, 0.64, 0.76, 1], bx.px);
  words(g, st, head, [
    [['a cube with no lid has a rim, so V − E + F = 1, not 2', 'a block on the lid makes the lid a ring (a face with a hole): 16 − 24 + 11 = 3, not 2', 'one extra edge turns the ring back into a flat patch: 16 − 25 + 11 = 2'][k], k === 1 ? RED : k === 2 ? MINT : GOLD, '700'],
    [['the rule is for closed surfaces. The bowl has an edge only one face uses: it is a disc, χ = 1', 'the count needs every face to be a flat patch with no hole in it (a disc). A ring is not one', 'the shape is the same ball-skin as before; only the way it is cut into faces changed'][k], DIM],
  ]);
}

// ---- view 6: each hole costs two ---------------------------------------------------------------------------------------
// see docs/wiki/euler-characteristic.md ("Holes and genus")
// The same trays as view 3, up to five holes, measured. Each row is counted from its mesh; the bar shows χ, to the left of the line
// when it is below zero.
function tableView(g, st, head, body, s) {
  const shown = Math.min(PLATES.length, Math.floor(s / 0.12) + 1), cur = shown - 1;
  const c = counts(PLATES[cur]);
  LIVE.g = cur; LIVE.chi = c.chi; LIVE.V = c.V; LIVE.E = c.E; LIVE.F = c.F;
  const px = Math.min(22, body.w / 20), lh = px * 1.7, x0 = body.x + body.w * 0.03, w = body.w * 0.94, y0 = body.y + lh * 0.3;
  const cols = [0.05, 0.19, 0.33, 0.47, 0.6];          // right edges (fractions of the width) of g, V, E, F, χ; the bars use the rest
  g.textBaseline = 'middle';
  const put = (t, j, y, color, weight) => { g.font = st.font(px, weight); g.fillStyle = color; g.textAlign = 'right'; g.fillText(t, x0 + cols[j] * w, y); };
  ['g', 'V', 'E', 'F', 'χ'].forEach((h, j) => put(h, j, y0, DIM, '600'));
  g.textAlign = 'left'; g.font = st.font(px * 0.8, '600'); g.fillStyle = DIM; g.fillText('= 2 − 2g', x0 + 0.62 * w, y0);
  g.strokeStyle = 'rgba(200,210,230,0.3)'; g.beginPath(); g.moveTo(x0, y0 + lh * 0.55); g.lineTo(x0 + w, y0 + lh * 0.55); g.stroke();
  const zero = x0 + 0.93 * w, unit = 0.022 * w;          // one unit of χ is 0.022 of the width: χ = 2 reaches right, χ = −8 reaches 0.18 of the width left
  PLATES.forEach((m, i) => {
    if (i >= shown) return;
    const q = counts(m), y = y0 + lh * (i + 1.1), col = i === cur ? GOLD : WHITE;
    [String(i), String(q.V), String(q.E), String(q.F), sgn(q.chi)].forEach((t, j) => put(t, j, y, j === 4 ? (i === cur ? MINT : PINK) : col, i === cur ? '800' : '600'));
    g.fillStyle = q.chi >= 0 ? 'rgba(125,255,176,0.55)' : 'rgba(255,122,184,0.55)';
    const bw = q.chi * unit; g.fillRect(Math.min(zero, zero + bw), y - lh * 0.28, Math.abs(bw), lh * 0.56);
    g.fillStyle = DIM; g.textAlign = 'left'; g.font = st.font(px * 0.75, '600'); g.fillText(`= ${sgn(2 - 2 * i)}`, x0 + 0.62 * w, y);
  });
  g.strokeStyle = 'rgba(200,210,230,0.45)'; g.beginPath(); g.moveTo(zero, y0 + lh * 0.7); g.lineTo(zero, y0 + lh * (PLATES.length + 0.9)); g.stroke();
  g.textBaseline = 'alphabetic';
  fit(g, st, 'each new hole takes exactly 2 off V − E + F', body.x + body.w / 2, body.y + body.h - px * 0.6, body.w * 0.9, px * 0.95, MINT, 'center', '700');
  words(g, st, head, [
    [`${cur} hole${cur === 1 ? '' : 's'} (genus ${cur}): ${c.V} − ${c.E} + ${c.F} = ${sgn(c.chi)}`, GOLD, '700'],
    ['χ = 2 − 2g. Genus g counts the holes: sphere 0, doughnut 1, pretzel 3', DIM],
  ]);
}

// ---- view 7: add a handle ----------------------------------------------------------------------------------------------
// see docs/wiki/euler-characteristic.md ("Add a handle, watch χ fall")
// The tray with g holes bends and stretches the whole time (the counts do not care), and handles are added one by one. Above: the
// surface, each hole ringed in light. Middle: the line χ = 2 − 2g, with one tick per g; a glowing marker slides to the new tick.
// Below: what the new handle added to V, E and F, and what that did to V − E + F. Auto mode steps g = 0 … 5; the "handles" slider
// (m.steer) sets g, and the marker follows at once (it eases for under a second).
const FX = { cur: null, prev: 0, t0: 0 };
const lerp = (a, b, e) => a + (b - a) * e;
const plus = (n) => (n >= 0 ? `+${n}` : sgn(n));
function handleView(g, st, head, body, s, yaw, m) {
  let cur, prev, e;
  if (m.steer == null) { FX.cur = null; const { k, u } = slot(s, PLATES.length); cur = k; prev = Math.max(0, k - 1); e = k === 0 ? 1 : ramp(u, 0.04, 0.3); }
  else {
    if (FX.cur === null) { FX.cur = m.steer; FX.prev = m.steer; FX.t0 = -1e9; }
    else if (FX.cur !== m.steer) { FX.prev = FX.cur; FX.cur = m.steer; FX.t0 = m.t; }
    if (m.t < FX.t0) FX.t0 = m.t - 10;                               // the clock went back: do not replay an old slide
    cur = FX.cur; prev = FX.prev; e = ramp(m.t - FX.t0, 0, 0.9);
  }
  const shown = e < 0.5 ? prev : cur, c = counts(PLATES[shown]), step = handleStep(cur, prev), n = Math.abs(cur - prev);
  LIVE.g = shown; LIVE.V = c.V; LIVE.E = c.E; LIVE.F = c.F; LIVE.chi = c.chi;
  const w = body.w, ph = yaw * 1.3, amt = 0.6 + 0.4 * Math.sin(yaw * 0.5);
  // the surface: the old tray fades out as the new one fades in, both in one scale that eases from one size to the other
  const a = boxOf(PLATES[prev]), b = boxOf(PLATES[cur]), box = { c: b.c, r: lerp(a.r, b.r, e) };
  const area = { x: body.x, y: body.y, w, h: body.h * 0.56 }, R = Math.min(area.w * 0.46, area.h * 1.15);
  const draw = (gg, alpha) => {
    const mesh = PLATES[gg], pos = mesh.V.map((p) => warp(p, ph, amt)), loops = [];
    for (let i = 0; i < gg; i++) {
      const fresh = i === gg - 1 && cur > prev && gg === cur, pulse = fresh ? 0.5 + 0.5 * Math.sin(yaw * 5) : 0;
      loops.push({ pts: holeRing(gg, i).map((p) => warp(p, ph, amt)), color: fresh ? PINK : CYAN, width: fresh ? 3 + 2 * pulse : 1.8, blur: fresh ? 12 + 14 * pulse : 8 });
    }
    drawMesh(g, mesh, { pos, box, alpha, loops, cx: area.x + area.w / 2, cy: area.y + area.h * 0.52, R, yaw: 0.5 * Math.sin(yaw * 0.6) + 0.15, pitch: 0.8, fill: 0.3, dots: 0, rgb: gg === cur ? [110, 231, 255] : [255, 150, 200] });
  };
  if (e < 1 && prev !== cur) { draw(prev, 1 - e); draw(cur, e); } else draw(cur, 1);
  // the line χ = 2 − 2g: tick k stands for g = k, whose χ is 2 − 2k. The marker sits between ticks while it slides.
  const gx0 = body.x + w * 0.07, gx1 = body.x + w * 0.93, gy = body.y + body.h * 0.7, tick = (k) => gx0 + ((gx1 - gx0) * k) / (PLATES.length - 1);
  const mx = lerp(tick(prev), tick(cur), e), px = Math.min(17, w / 30);
  g.lineCap = 'round'; g.strokeStyle = 'rgba(200,210,230,0.3)'; g.lineWidth = 2; g.beginPath(); g.moveTo(gx0, gy); g.lineTo(gx1, gy); g.stroke();
  g.strokeStyle = MINT; g.lineWidth = 4; g.shadowColor = MINT; g.shadowBlur = 14; g.beginPath(); g.moveTo(gx0, gy); g.lineTo(mx, gy); g.stroke(); g.shadowBlur = 0;
  g.textAlign = 'center';
  PLATES.forEach((_, k) => {
    const x = tick(k), on = x <= mx + 1;
    g.fillStyle = on ? MINT : 'rgba(200,210,230,0.45)'; g.beginPath(); g.arc(x, gy, on ? 5 : 4, 0, TAU); g.fill();
    g.font = st.font(px, '700'); g.fillStyle = k === cur ? GOLD : DIM; g.fillText(`g = ${k}`, x, gy - px * 1.3);
    g.fillStyle = k === cur ? GOLD : WHITE; g.fillText(`χ = ${sgn(2 - 2 * k)}`, x, gy + px * 2.1);
  });
  if (cur !== prev && e > 0 && e < 1) {                                // the step, floating over the stretch the marker is crossing
    g.font = st.font(px * 1.2, '800'); g.fillStyle = PINK; g.fillText(cur > prev ? sgn(-2 * (cur - prev)) : `+${2 * (prev - cur)}`, (tick(prev) + tick(cur)) / 2, gy - px * 3);
  }
  g.fillStyle = '#fff'; g.shadowColor = GOLD; g.shadowBlur = 22; g.beginPath(); g.arc(mx, gy, 8, 0, TAU); g.fill(); g.shadowBlur = 0;
  g.lineCap = 'butt';
  fit(g, st, `${c.V} − ${c.E} + ${c.F} = ${sgn(c.chi)}   and   2 − 2 × ${shown} = ${sgn(2 - 2 * shown)}`, body.x + w / 2, body.y + body.h - px * 0.7, w * 0.92, Math.min(24, w / 16), MINT, 'center', '800');
  const first = shown === 0 && cur === 0;
  words(g, st, head, [
    [first ? 'a tray with no hole: a ball-skin, genus 0, V − E + F = 2'
      : cur > prev && e >= 0.5 ? `add ${n === 1 ? `handle ${cur}` : `${n} handles`}: ${plus(step.dV)} corners, ${plus(step.dE)} edges, ${plus(step.dF)} faces, so V − E + F changes by ${step.dV} − ${step.dE} + ${step.dF} = ${sgn(step.dChi)}`
      : cur < prev && e >= 0.5 ? `take ${n === 1 ? "a handle" : `${n} handles`} away (${shown} left): V − E + F goes back up by ${2 * n}`
      : `genus ${shown}: ${shown} handle${shown === 1 ? '' : 's'}`, GOLD, '700'],
    ['the surface keeps bending and stretching, and no count moves. Only a new hole moves χ, and always by 2', DIM],
  ]);
}
