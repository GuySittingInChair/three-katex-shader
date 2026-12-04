// Cayley Graphs: the facts its PLAN cites as [S2] (docs/wiki/sketches/cayleyGraphs.md).
import test from 'node:test';
import assert from 'node:assert/strict';
import { GROUPS, cayley, walk } from '../src/sketches/cayleyGraphs.js';

test('the four groups have 12, 12, 24 and 60 elements', () => {
  assert.deepEqual(GROUPS.map((G) => cayley(G).els.length), [12, 12, 24, 60]);
});

test('every relation leads back to where it started', () => {
  for (const G of GROUPS) {
    const C = cayley(G);
    for (const w of G.relations) assert.equal(walk(C, G, w).at(-1), 0, `${G.name}: ${w}`);
  }
});

test('the A5 picture is a football: 60 dots, each with exactly 3 lines', () => {
  const G = GROUPS[3], C = cayley(G), lines = new Set();
  C.edges.forEach((e) => e.forEach((j, i) => lines.add([Math.min(i, j), Math.max(i, j)].join('-'))));
  const deg = Array(60).fill(0);
  for (const l of lines) for (const v of l.split('-')) deg[+v]++;
  assert.equal(lines.size, 90);
  assert.ok(deg.every((d) => d === 3));
});
