// Folding a Crystal (src/sketches/foldingCrystal.js): the Miura-ori geometry and the rock-salt crystal.
import test from 'node:test';
import assert from 'node:assert/strict';
import { miuraSizes, miuraVertex, creases, naclIons, NACL_A, RADIUS } from '../src/sketches/foldingCrystal.js';

const sub = (p, q) => p.map((v, k) => v - q[k]);
const len = (v) => Math.hypot(...v);
const dot = (u, v) => u.reduce((s, x, k) => s + x * v[k], 0);
const cross = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
const deg = (r) => (r * 180) / Math.PI;
const A = (65 * Math.PI) / 180;

test('Miura-ori: every panel stays a flat parallelogram with sides 1 and 1 at every fold', () => {
	for (const alpha of [A, (45 * Math.PI) / 180, (80 * Math.PI) / 180]) for (let th = 0; th <= 1.5; th += 0.1) {
		const s = miuraSizes(1, 1, alpha, th);
		for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) {
			const p = miuraVertex(i, j, s), q = miuraVertex(i + 1, j, s), r = miuraVertex(i + 1, j + 1, s), u = miuraVertex(i, j + 1, s);
			assert.ok(Math.abs(len(sub(q, p)) - 1) < 1e-9 && Math.abs(len(sub(u, p)) - 1) < 1e-9, 'sides stay 1');
			assert.ok(len(sub(sub(r, q), sub(u, p))) < 1e-9, 'opposite sides equal and parallel: flat parallelogram');
			// the corner angle never changes: the paper doesn't stretch
			const ang = Math.acos(dot(sub(q, p), sub(u, p)));
			assert.ok(Math.abs(Math.min(ang, Math.PI - ang) - Math.min(alpha, Math.PI - alpha)) < 1e-9);
		}
	}
});

test('Miura-ori: flat at theta = 0; neighbouring columns are mirror images', () => {
	const s = miuraSizes(1, 1, A, 0);
	for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) assert.equal(miuraVertex(i, j, s)[2], 0);
	// reflecting across the straight crease x = 2S takes column 1 onto column 2, folded or flat
	for (const th of [0, 0.7, 1.3]) {
		const f = miuraSizes(1, 1, A, th);
		for (let j = 0; j < 5; j++) for (const [i, k] of [[1, 3], [0, 4]]) {
			const p = miuraVertex(i, j, f), m = miuraVertex(k, j, f);
			assert.ok(len(sub([4 * f.S - p[0], p[1], p[2]], m)) < 1e-9, `corner (${i},${j}) mirrors onto (${k},${j})`);
		}
	}
});

test('flat folding rules: Kawasaki (opposite angles add to 180°) and Maekawa (mountains − valleys = ±2)', () => {
	const s = miuraSizes(1, 1, A, 0);
	for (const [i, j] of [[1, 1], [2, 3], [3, 2]]) {
		const o = miuraVertex(i, j, s);
		const dirs = [[i + 1, j], [i, j + 1], [i - 1, j], [i, j - 1]].map(([a, b]) => sub(miuraVertex(a, b, s), o));
		const ang = dirs.map((d, k) => Math.acos(dot(d, dirs[(k + 1) % 4]) / (len(d) * len(dirs[(k + 1) % 4]))));
		assert.ok(Math.abs(ang.reduce((x, y) => x + y) - 2 * Math.PI) < 1e-9, 'angles go all the way round');
		assert.ok(Math.abs(deg(ang[0] + ang[2]) - 180) < 1e-9 && Math.abs(deg(ang[1] + ang[3]) - 180) < 1e-9);
	}
	const cs = creases(8, 8, 1, 1, A);
	for (let i = 1; i < 8; i++) for (let j = 1; j < 8; j++) {
		const at = cs.filter((c) => (c.from[0] === i && c.from[1] === j) || (c.to[0] === i && c.to[1] === j));
		assert.equal(at.length, 4);
		const M = at.filter((c) => c.m).length;
		assert.equal(Math.abs(M - (4 - M)), 2, `vertex (${i},${j})`);
	}
	// the straight creases change from mountain to valley at every row, as the zigzag turns
	const st = cs.filter((c) => !c.zig && c.from[0] === 3).map((c) => c.m);
	assert.ok(st.every((m, k) => k === 0 || m !== st[k - 1]));
});

test('folding shrinks the repeat in both directions at once (a negative Poisson ratio)', () => {
	let prev = miuraSizes(1, 1, A, 0);
	for (let th = 0.05; th < 1.5; th += 0.05) {
		const s = miuraSizes(1, 1, A, th);
		assert.ok(s.S < prev.S && s.L < prev.L, `theta ${th.toFixed(2)}`);
		prev = s;
	}
	// numbers quoted on the wiki page: alpha = 65°, folded to theta = 1.45 rad (83°)
	const flat = miuraSizes(1, 1, A, 0), f = miuraSizes(1, 1, A, 1.45);
	const area = (f.S * f.L) / (flat.S * flat.L);
	assert.ok(Math.abs(area - 0.12) < 0.002, `area ${area}`);
	assert.ok(Math.abs(flat.S - Math.sin(A)) < 1e-12 && Math.abs(flat.L - 1) < 1e-12);
});

test('the folded sheet covers cos θ of its flat area, whatever the panel angle', () => {
	for (const d of [45, 65, 80]) for (const th of [0.3, 0.9, 1.45]) {
		const A2 = (d * Math.PI) / 180, f = miuraSizes(1, 1, A2, 0), s = miuraSizes(1, 1, A2, th);
		assert.ok(Math.abs((s.S * s.L) / (f.S * f.L) - Math.cos(th)) < 1e-12, `alpha ${d}, theta ${th}`);
	}
	// fully folded (90°), the repeat along the zigzags is still 2 cos α: the sheet ends as a stack of strips
	const z = miuraSizes(1, 1, A, Math.PI / 2);
	assert.ok(z.S < 1e-12 && Math.abs(2 * z.L - 2 * Math.cos(A)) < 1e-12);
});

test('rock salt: 4 + 4 ions per cell, 6 neighbours each, and 9 mirror planes among 48 symmetries', () => {
	const ions = naclIons(2), key = (p) => `${p.x},${p.y},${p.z}`;
	const at = new Map(ions.map((p) => [key(p), p.el]));
	// ions per cell: corners count 1/8, edges 1/4, faces 1/2, the middle 1
	let na = 0, cl = 0;
	for (const p of naclIons(1)) { const share = [p.x, p.y, p.z].reduce((s, v) => s * (v === 1 ? 1 : 0.5), 1); p.el === 'Na' ? (na += share) : (cl += share); }
	assert.equal(na, 4); assert.equal(cl, 4);
	// the middle ion of the block: its 6 nearest are the other kind, half a cube side away
	const mid = ions.find((p) => p.x === 2 && p.y === 2 && p.z === 2);
	const near = ions.filter((p) => Math.hypot(p.x - 2, p.y - 2, p.z - 2) === 1);
	assert.equal(near.length, 6);
	assert.ok(near.every((p) => p.el !== mid.el));
	assert.equal(NACL_A / 2, 2.82);
	assert.ok(Math.abs(RADIUS.Na + RADIUS.Cl - NACL_A / 2) < 0.02, 'the two ions touch');
	// the 48 ways to swap and flip x, y, z about the middle ion; every one maps the crystal onto itself
	const perms = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
	let symmetries = 0, mirrors = 0;
	for (const pm of perms) for (let sg = 0; sg < 8; sg++) {
		const f = (p) => { const v = [p.x - 2, p.y - 2, p.z - 2]; const w = pm.map((k, n) => ((sg >> n) & 1 ? -1 : 1) * v[k]); return { x: w[0] + 2, y: w[1] + 2, z: w[2] + 2 }; };
		const ok = ions.every((p) => { const q = f(p); return !at.has(key(q)) || at.get(key(q)) === p.el; });
		if (!ok) continue;
		symmetries++;
		// a mirror: doing it twice gets you back, and it flips exactly one direction (it fixes a whole plane)
		const M = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(([x, y, z]) => { const q = f({ x: x + 2, y: y + 2, z: z + 2 }); return [q.x - 2, q.y - 2, q.z - 2]; });
		const trace = M[0][0] + M[1][1] + M[2][2];
		const twice = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].every((e) => { const q = f(f({ x: e[0] + 2, y: e[1] + 2, z: e[2] + 2 })); return q.x - 2 === e[0] && q.y - 2 === e[1] && q.z - 2 === e[2]; });
		if (twice && trace === 1) mirrors++;
	}
	assert.equal(symmetries, 48);
	assert.equal(mirrors, 9);
});
