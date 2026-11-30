import { createStage, rng } from '../lib/stage2d.js';
import { caption } from '../lib/bit.js';

// Cayley Graphs: pictures of groups (Arthur Cayley, 1878). A group is a set of moves that can be combined and
// undone, like the ways of shuffling five things or turning a hexagon. Pick a few moves that generate all the
// others (the *generators*). Draw a dot for every element of the group and, from each dot, an arrow for each
// generator, to the element you get by doing that generator next. The picture is the group's shape.
// Every element here is a permutation (a rearrangement of a few objects), and the generators are given as
// cycles: (0 1 2 3 4) moves 0 to 1, 1 to 2, … and 4 back to 0.
//   Z12  one 12-step turn                         12 elements: a ring
//   D6   a sixth of a turn and a flip of a hexagon 12 elements: a hexagonal prism
//   S4   all shuffles of 4 things                 24 elements
//   A5   the even shuffles of 5 things            60 elements: the shape of a football (a truncated icosahedron)
// A token walks the *relations*, words in the generators that bring you back where you started, such as a⁵ = e:
// every closed loop in the picture is one. The dots are placed by a spring layout in 3D: edges pull, dots push.
// Checked in Node: the four groups have 12, 12, 24 and 60 elements, and the relations shown all return to e.
// see docs/wiki/sketches/cayleyGraphs.md · docs/wiki/groups.md

const PER = 24;               // seconds per group
const LETTER = 0.55;          // seconds per step of the walk

const mul = (p, q) => p.map((_, i) => q[p[i]]);   // do p, then q
const ident = (n) => [...Array(n).keys()];
const cyc = (n, ...cycles) => { const p = ident(n); for (const c of cycles) for (let i = 0; i < c.length; i++) p[c[i]] = c[(i + 1) % c.length]; return p; };

export const GROUPS = [
  { name: 'Z_{12}', n: 12, gens: [cyc(12, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11])], letters: ['a'], relations: ['aaaaaaaaaaaa'], pres: '\\langle a \\mid a^{12} = e \\rangle' },
  { name: 'D_6', n: 6, gens: [cyc(6, [0, 1, 2, 3, 4, 5]), cyc(6, [1, 5], [2, 4])], letters: ['r', 'f'], relations: ['rrrrrr', 'ff', 'rfrf'], pres: '\\langle r, f \\mid r^6 = f^2 = (rf)^2 = e \\rangle' },
  { name: 'S_4', n: 4, gens: [cyc(4, [0, 1, 2, 3]), cyc(4, [0, 1])], letters: ['a', 'b'], relations: ['aaaa', 'bb', 'ababab'], pres: '\\langle a, b \\mid a^4 = b^2 = (ab)^3 = e \\rangle' },
  { name: 'A_5', n: 5, gens: [cyc(5, [0, 1, 2, 3, 4]), cyc(5, [0, 1], [2, 3])], letters: ['x', 'y'], relations: ['xxxxx', 'yy', 'xyxyxy'], pres: '\\langle x, y \\mid x^5 = y^2 = (xy)^3 = e \\rangle' },
];
const COLORS = ['#ff8a3d', '#4dd2ff'];

// Every element, reached from the identity by applying generators (breadth-first), and the arrows.
export function cayley(group) {
  const key = (p) => p.join(','), els = [ident(group.n)], index = new Map([[key(els[0]), 0]]);
  for (let i = 0; i < els.length; i++) for (const g of group.gens) {
    const y = mul(els[i], g);
    if (!index.has(key(y))) { index.set(key(y), els.length); els.push(y); }
  }
  const edges = group.gens.map((g) => els.map((x) => index.get(key(mul(x, g)))));   // edges[k][i]: where generator k takes element i
  return { els, edges };
}
// Where a word leads from the identity: the list of elements visited.
export function walk(C, group, word) {
  const path = [0];
  for (const ch of word) path.push(C.edges[group.letters.indexOf(ch)][path[path.length - 1]]);
  return path;
}

// A 3D spring layout, done once per group.
function layout(C, seed) {
  const r = rng(seed), N = C.els.length;
  const P = Array.from({ length: N }, () => [r() - 0.5, r() - 0.5, r() - 0.5]);
  const pairs = [];
  C.edges.forEach((e) => e.forEach((j, i) => { if (i !== j) pairs.push([i, j]); }));
  for (let it = 0; it < 700; it++) {
    const F = P.map(() => [0, 0, 0]), cool = 0.05 * (1 - it / 700) + 0.005;
    for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
      const d = [0, 1, 2].map((k) => P[i][k] - P[j][k]), d2 = d[0] ** 2 + d[1] ** 2 + d[2] ** 2 + 1e-4;
      for (let k = 0; k < 3; k++) { F[i][k] += (0.02 * d[k]) / d2; F[j][k] -= (0.02 * d[k]) / d2; }
    }
    for (const [i, j] of pairs) {
      const d = [0, 1, 2].map((k) => P[j][k] - P[i][k]), len = Math.hypot(...d) + 1e-9, pull = (len - 0.25) * 0.5;
      for (let k = 0; k < 3; k++) { F[i][k] += (pull * d[k]) / len; F[j][k] -= (pull * d[k]) / len; }
    }
    for (let i = 0; i < N; i++) for (let k = 0; k < 3; k++) P[i][k] += Math.max(-cool, Math.min(cool, F[i][k]));
  }
  const c = [0, 1, 2].map((k) => P.reduce((s, p) => s + p[k], 0) / N);
  const R = Math.max(...P.map((p) => Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2])));
  return P.map((p) => p.map((v, k) => (v - c[k]) / R));
}

const LIVE = { g: 0, word: '', done: 0, at: 0 };

export default {
  name: 'Cayley Graphs',
  description:
    'Pictures of groups: a dot for every move in the group, an arrow for each basic move. A ring for turning a ' +
    'clock, a prism for a hexagon\'s turns and flips, and for the even shuffles of five things, a football. A ' +
    'token walks loops like x⁵ = e, the rules that make each group what it is.',
  tags: ['group theory', 'cayley graph', 'cayley graphs', 'symmetry', 'permutations', 'abstract algebra', 'icosahedral', 'graph'],
  category: 'Algebraic Art',
  mode: '3d',

  motion(t) {
    const g = Math.floor(t / PER) % GROUPS.length, tg = t % PER;
    return { g, tg, t };
  },

  latex: (params, hl) => {
    const G = GROUPS[LIVE.g], w = LIVE.word, n = Math.min(LIVE.done, w.length);
    const shown = w.slice(0, n), rest = w.slice(n);
    const back = n === w.length && w.length;
    return (
      '\\begin{aligned}' +
      `G &= ${G.name} = ${G.pres} \\\\` +
      `|G| &= ${hl(LIVE.size, 0)} \\text{ elements} \\\\` +
      `\\text{walk} &: \\ \\textcolor{#7dffb0}{${shown || '\\,'}}\\textcolor{#5d6573}{${rest}} \\\\` +
      `& ${caption(back ? 'Back where it started: a relation, a loop in the picture.' : 'Each step: do one more basic move.')}` +
      '\\end{aligned}'
    );
  },

  params: {
    speed: { value: 1, min: 0, max: 3 },
  },

  setup(ctx) {
    return { stage: createStage(ctx, { glow: 0.85 }), gi: -1, C: null, P: null };
  },

  update(ctx, state) {
    const { g } = state.stage.begin(ctx);
    const m = ctx.motion, G = GROUPS[m.g];
    if (m.g !== state.gi) { state.gi = m.g; state.C = cayley(G); state.P = layout(state.C, 5 + m.g); }
    const { C, P } = state;
    // the walk: each relation in turn, from the identity
    const words = G.relations, per = words.map((w) => (w.length + 3) * LETTER), total = per.reduce((s, x) => s + x, 0);
    let tw = m.tg % total, wi = 0;
    while (tw > per[wi]) { tw -= per[wi]; wi++; }
    const word = words[wi], done = Math.min(word.length, Math.floor(tw / LETTER)), frac = Math.min(1, (tw / LETTER) % 1 * 1.5);
    const path = walk(C, G, word);
    LIVE.g = m.g; LIVE.word = word; LIVE.done = done; LIVE.size = C.els.length;

    // turn the shape slowly and project it
    const a = state.stage.area, sq = state.stage.square(10), R = sq.s * 0.42, cx = sq.x + sq.s / 2, cy = sq.y + sq.s / 2;
    const th = m.t * 0.25, ph = 0.35;
    const proj = (p) => {
      const x = p[0] * Math.cos(th) + p[2] * Math.sin(th), z0 = -p[0] * Math.sin(th) + p[2] * Math.cos(th);
      const y = p[1] * Math.cos(ph) - z0 * Math.sin(ph), z = p[1] * Math.sin(ph) + z0 * Math.cos(ph);
      return [cx + x * R, cy + y * R, z];
    };
    const Q = P.map(proj);
    void a;
    // edges, farthest first; a generator that isn't its own undo gets a small arrowhead
    const lines = [];
    C.edges.forEach((e, k) => e.forEach((j, i) => { if (i < j || e[j] !== i) lines.push([i, j, k, (Q[i][2] + Q[j][2]) / 2]); }));
    lines.sort((u, v) => u[3] - v[3]);
    for (const [i, j, k, z] of lines) {
      const fog = 0.35 + 0.65 * (z + 1) / 2;
      g.strokeStyle = COLORS[k]; g.globalAlpha = 0.25 + 0.6 * fog; g.lineWidth = 1 + 1.6 * fog;
      g.beginPath(); g.moveTo(Q[i][0], Q[i][1]); g.lineTo(Q[j][0], Q[j][1]); g.stroke();
      if (C.edges[k][j] !== i) {
        const mx = (Q[i][0] * 0.4 + Q[j][0] * 0.6), my = (Q[i][1] * 0.4 + Q[j][1] * 0.6), ang = Math.atan2(Q[j][1] - Q[i][1], Q[j][0] - Q[i][0]), s = 5 + 3 * fog;
        g.fillStyle = COLORS[k]; g.beginPath(); g.moveTo(mx + s * Math.cos(ang), my + s * Math.sin(ang));
        g.lineTo(mx + s * Math.cos(ang + 2.5), my + s * Math.sin(ang + 2.5)); g.lineTo(mx + s * Math.cos(ang - 2.5), my + s * Math.sin(ang - 2.5)); g.fill();
      }
    }
    g.globalAlpha = 1;
    // the walk so far
    g.strokeStyle = '#7dffb0'; g.lineWidth = 4; g.beginPath();
    for (let s = 0; s < done; s++) { const p0 = Q[path[s]], p1 = Q[path[s + 1]]; if (!s) g.moveTo(p0[0], p0[1]); g.lineTo(p1[0], p1[1]); }
    g.stroke();
    // dots, the identity marked e
    Q.forEach((q, i) => {
      g.fillStyle = i === 0 ? '#ffffff' : `rgba(220,230,245,${0.35 + 0.55 * (q[2] + 1) / 2})`;
      g.beginPath(); g.arc(q[0], q[1], i === 0 ? 6 : 3.2, 0, Math.PI * 2); g.fill();
    });
    g.font = state.stage.font(13, '700'); g.fillStyle = '#ffffff'; g.textAlign = 'left';
    g.fillText('e', Q[0][0] + 9, Q[0][1] - 7);
    // the token, gliding along its current step
    const from = Q[path[done]], to = Q[path[Math.min(path.length - 1, done + 1)]], e = done < word.length ? frac * frac * (3 - 2 * frac) : 0;
    g.fillStyle = '#7dffb0'; g.beginPath(); g.arc(from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e, 8, 0, Math.PI * 2); g.fill();
    // a key for the colours
    g.font = state.stage.font(12); g.textAlign = 'left';
    G.letters.forEach((l, k) => { g.fillStyle = COLORS[k]; g.fillText(`${l} = (${cycleText(G.gens[k])})`, sq.x, sq.y + sq.s + 16 + k * 16); });
    state.stage.end();
  },

  dispose(ctx, state) {
    state.stage.dispose();
  },
};

// A permutation written as cycles, e.g. "0 1 2 3 4" or "0 1)(2 3".
function cycleText(p) {
  const seen = new Set(), out = [];
  for (let i = 0; i < p.length; i++) {
    if (seen.has(i) || p[i] === i) continue;
    const c = [];
    for (let j = i; !seen.has(j); j = p[j]) { seen.add(j); c.push(j); }
    out.push(c.join(' '));
  }
  return out.join(')(');
}
