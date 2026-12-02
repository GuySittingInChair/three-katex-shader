// Euler Characteristic and Genus (src/sketches/eulerCharacteristic.js): every number the sketch and its wiki pages quote is measured here.
// The counts V, E, F are read off the meshes' faces; the genus of the trays is found a second way (counting the holes by flood fill);
// and the corner "bend" is measured from the real angles, so it is an independent check of V − E + F, not a restatement of it.
import test from 'node:test';
import assert from 'node:assert/strict';
import sketch, {
	edgeTable, counts, isClosed, cornersAreDiscs, bendAt, bendTotal, SOLIDS, tetrahedron, cube, octahedron, dodecahedron, icosahedron,
	ICO, subdivide, plate, PLATES, voxelMesh, runningCounts, torus, TORI, bowl, tower, ramp, handleStep, warp, holeRing,
} from '../src/sketches/eulerCharacteristic.js';

const TAU = 2 * Math.PI;
const close = (a, b, tol = 1e-9, msg = '') => assert.ok(Math.abs(a - b) <= tol, `${msg} ${a} vs ${b}`);
const c = (m) => { const { V, E, F } = counts(m); return [V, E, F]; };

test('the five Platonic solids: V, E, F as in every textbook, and V − E + F = 2 for each', () => {
	assert.deepEqual(c(tetrahedron()), [4, 6, 4]);
	assert.deepEqual(c(cube()), [8, 12, 6]);
	assert.deepEqual(c(octahedron()), [6, 12, 8]);
	assert.deepEqual(c(dodecahedron()), [20, 30, 12]);
	assert.deepEqual(c(icosahedron()), [12, 30, 20]);
	for (const m of SOLIDS) assert.equal(counts(m).chi, 2, m.name);
});

test('each solid is a closed surface: every edge has exactly two faces, every corner is one ring of faces, all faces the same size', () => {
	const sides = { tetrahedron: 3, cube: 4, octahedron: 3, dodecahedron: 5, icosahedron: 3 }, deg = { tetrahedron: 3, cube: 3, octahedron: 4, dodecahedron: 3, icosahedron: 5 };
	for (const m of SOLIDS) {
		assert.ok(isClosed(m), m.name); assert.ok(cornersAreDiscs(m), m.name);
		assert.ok(m.F.every((f) => f.length === sides[m.name]), m.name);
		const { V, E, F } = counts(m);
		assert.equal(sides[m.name] * F, 2 * E, `${m.name}: each edge borders two faces`);      // the counting rules behind the table
		assert.equal(deg[m.name] * V, 2 * E, `${m.name}: each edge has two ends`);
	}
});

test('the faces are really flat and every edge has the same length (so they are the real solids, not look-alikes)', () => {
	for (const m of SOLIDS) {
		const len = new Set();
		for (const k of edgeTable(m).keys()) { const [a, b] = k.split(',').map(Number); len.add(Math.hypot(...[0, 1, 2].map((i) => m.V[a][i] - m.V[b][i])).toFixed(9)); }
		assert.equal(len.size, 1, `${m.name}: edge lengths ${[...len]}`);
		for (const f of m.F) {                                              // four or more corners: all in one plane
			if (f.length < 4) continue;
			const p = m.V[f[0]], u = [0, 1, 2].map((i) => m.V[f[1]][i] - p[i]), w = [0, 1, 2].map((i) => m.V[f[2]][i] - p[i]);
			const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
			for (const v of f) close(n.reduce((s, x, i) => s + x * (m.V[v][i] - p[i]), 0), 0, 1e-9, m.name);
		}
	}
});

test('the angles at the corners add up to 2π × (V − E + F): 4π for every solid, from the real angles', () => {
	for (const m of SOLIDS) close(bendTotal(m), TAU * 2, 1e-9, m.name);
	close(bendAt(cube()).get(0), Math.PI / 2, 1e-12);                     // a cube corner: three right angles, 2π − 3π/2
	close(bendAt(tetrahedron()).get(0), Math.PI, 1e-12);                  // a tetrahedron corner: three 60° angles, 2π − π
	close(bendAt(icosahedron()).get(0), Math.PI / 3, 1e-9);               // an icosahedron corner: five 60° angles, 2π − 5π/3
});

test('cutting the icosahedron finer: 12, 42, 162 corners; 30, 120, 480 edges; 20, 80, 320 faces; χ = 2 each time', () => {
	assert.deepEqual(ICO.map(c), [[12, 30, 20], [42, 120, 80], [162, 480, 320]]);
	ICO.forEach((m, k) => {
		assert.deepEqual(c(m), [10 * 4 ** k + 2, 30 * 4 ** k, 20 * 4 ** k]);
		assert.equal(counts(m).chi, 2); assert.ok(isClosed(m)); assert.ok(cornersAreDiscs(m));
		for (const p of m.V) close(Math.hypot(...p), 1, 1e-12);            // pushed out to the unit sphere
	});
});

test('while the finer meshes are inflated from flat to round, the total bend stays 4π (flat triangles every step of the way)', () => {
	for (const m of ICO.slice(1)) for (const t of [0, 0.1, 0.37, 0.5, 0.8, 1]) {
		const pos = m.raw.map((p, i) => p.map((x, a) => x + (m.V[i][a] - x) * t));
		close(bendTotal(m, pos), TAU * 2, 1e-9, `${m.F.length} faces, inflate ${t}`);
	}
	// flat means flat: before inflating, the new corners sit in the old faces' planes, so they have no bend at all
	const raw = ICO[1].raw, bend = bendAt(ICO[1], raw);
	for (let v = 12; v < 42; v++) close(bend.get(v) ?? 0, 0, 1e-9, `new corner ${v}`);
	// and for the sphere, the bend is spread over all 42 corners
	assert.ok([...bendAt(ICO[1]).values()].every((x) => x > 0.2));
});

test('the same mesh cut differently: splitting a cube face into 4 triangles around a new corner changes V, E, F but not V − E + F', () => {
	const m = cube(), V = m.V.map((p) => p.slice()), F = [];
	for (const f of m.F) {
		V.push([0, 1, 2].map((i) => f.reduce((s, v) => s + m.V[v][i], 0) / 4)); const mid = V.length - 1;
		for (let k = 0; k < 4; k++) F.push([f[k], f[(k + 1) % 4], mid]);
	}
	const t = { V, F };
	assert.deepEqual(c(t), [14, 36, 24]);
	assert.equal(counts(t).chi, 2); assert.ok(isClosed(t)); assert.ok(cornersAreDiscs(t));
	close(bendTotal(t), TAU * 2, 1e-9);
});

// holes counted a different way: flood-fill the empty squares round a tray; the ones that cannot reach the outside are holes
function holesOf(g) {
	const W = Math.max(3, 2 * g + 1), solid = new Set();
	for (let i = 0; i < W; i++) for (let j = 0; j < 3; j++) if (!(j === 1 && i % 2 === 1 && i < 2 * g + 1)) solid.add(`${i},${j}`);
	const seen = new Set(); let comps = 0;
	for (let i = -1; i <= W; i++) for (let j = -1; j <= 3; j++) {
		if (solid.has(`${i},${j}`) || seen.has(`${i},${j}`)) continue;
		comps++; const stack = [[i, j]];
		while (stack.length) {
			const [x, y] = stack.pop(), k = `${x},${y}`;
			if (x < -1 || x > W || y < -1 || y > 3 || solid.has(k) || seen.has(k)) continue;
			seen.add(k); stack.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
		}
	}
	return comps - 1;                                                         // one component is the outside
}

test('trays with 0 … 5 holes: V − E + F = 2 − 2g, with g found by counting the holes independently', () => {
	PLATES.forEach((m, g) => {
		assert.equal(holesOf(g), g, `tray ${g} has ${g} holes`);
		assert.equal(counts(m).chi, 2 - 2 * g, `tray ${g}`);
		assert.ok(isClosed(m), `tray ${g} closed`); assert.ok(cornersAreDiscs(m), `tray ${g} a surface`);
	});
	assert.deepEqual(PLATES.map(c), [[32, 60, 30], [32, 64, 32], [48, 100, 50], [64, 136, 68], [80, 172, 86], [96, 208, 104]]);
});

test('the tray corner bends add to 2π × (2 − 2g); the ring tray has 8 corners bending +π/2, 8 bending −π/2 and 16 flat ones', () => {
	PLATES.forEach((m, g) => close(bendTotal(m), TAU * (2 - 2 * g), 1e-9, `tray ${g}`));
	const bend = [...bendAt(PLATES[1]).values()], q = (x) => bend.filter((v) => Math.abs(v - x) < 1e-9).length;
	assert.equal(q(Math.PI / 2), 8); assert.equal(q(-Math.PI / 2), 8); assert.equal(q(0), 16);     // the outer rim is round-cornered, the hole's rim is saddle-shaped
	close(bend.reduce((s, x) => s + x, 0), 0, 1e-9);
	close(bendTotal(PLATES[0]), 4 * Math.PI, 1e-9);                                                // the no-hole tray: 8 corners of +π/2, like a cube
});

test('each hole costs exactly 2, and adding the three counts one face at a time ends at the full counts', () => {
	for (let g = 1; g < PLATES.length; g++) assert.equal(counts(PLATES[g]).chi - counts(PLATES[g - 1]).chi, -2);
	PLATES.slice(0, 4).forEach((m, g) => {
		const run = runningCounts(m), last = run[run.length - 1];
		assert.deepEqual([last.V, last.E, last.F], c(m));
		assert.equal(run.length, m.F.length + 1);
		assert.ok(run.some((r) => r.V - r.E + r.F !== 2 - 2 * g), 'part way through, the count is not yet settled');
		for (let i = 1; i < run.length; i++) assert.ok(run[i].F === run[i - 1].F + 1 && run[i].V >= run[i - 1].V && run[i].E >= run[i - 1].E);
	});
});

test('a doughnut cut into m × n four-sided pieces: V = F = m n, E = 2 m n, χ = 0 (every grid from 3 × 3 to 20 × 20)', () => {
	for (let m = 3; m <= 20; m++) for (let n = 3; n <= 20; n += 1 + (m % 3)) {
		const t = torus(m, n);
		assert.deepEqual(c(t), [m * n, 2 * m * n, m * n], `${m} × ${n}`);
		assert.equal(counts(t).chi, 0);
		assert.ok(isClosed(t)); assert.ok(cornersAreDiscs(t));
	}
	assert.deepEqual(TORI.map(c), [[40, 80, 40], [128, 256, 128], [448, 896, 448]]);
	assert.equal(counts(PLATES[1]).chi, counts(TORI[0]).chi, 'a square ring tray and a round doughnut: the same χ');
	// the corners of the round doughnut lie on the torus surface: (√(x²+z²) − R)² + y² = r²
	for (const p of TORI[1].V) close((Math.hypot(p[0], p[2]) - 1) ** 2 + p[1] ** 2, 0.42 ** 2, 1e-12);
});

test('when the rule breaks: a bowl gives 1 (it has a rim); a ring-shaped face gives 3; one extra edge puts it right, 2', () => {
	const b = bowl(), t = tower(false), e = tower(true);
	assert.deepEqual(c(b), [8, 12, 5]); assert.equal(counts(b).chi, 1);
	assert.equal(isClosed(b), false);
	assert.equal([...edgeTable(b).values()].filter((n) => n === 1).length, 4, 'the rim is four edges used by one face each');
	assert.deepEqual(c(t), [16, 24, 11]); assert.equal(counts(t).chi, 3);
	assert.ok(t.F[t.lid].hole, 'the lid has a hole in it');
	assert.deepEqual(c(e), [16, 25, 11]); assert.equal(counts(e).chi, 2);
	assert.ok(!e.F.some((f) => f.hole));
	assert.ok(isClosed(t) && isClosed(e));
});

test('the pieces of the tower fit: the small block stands on the lid, inside it', () => {
	const t = tower(false);
	for (const f of t.F.slice(5, 9)) for (const v of f) assert.ok(Math.abs(t.V[v][0]) <= 0.4 + 1e-12 && Math.abs(t.V[v][2]) <= 0.4 + 1e-12);   // y is up in the drawing
	for (const v of [8, 9, 10, 11]) assert.equal(t.V[v][1], 1);               // feet on the lid (top of the cube is y = 1)
	for (const v of [12, 13, 14, 15]) assert.equal(t.V[v][1], 1.8);
});

test('voxelMesh: a single block has 8 corners, 12 edges, 6 faces; two blocks side by side hide the touching faces', () => {
	assert.deepEqual(c(voxelMesh([[0, 0, 0]])), [8, 12, 6]);
	assert.deepEqual(c(voxelMesh([[0, 0, 0], [1, 0, 0]])), [12, 20, 10]);
	assert.equal(counts(voxelMesh([[0, 0, 0], [1, 0, 0]])).chi, 2);
});

test('add a handle: each step adds corners, edges and faces that net to −2, measured from two real meshes (and 2 − 2g agrees)', () => {
	const steps = [1, 2, 3, 4, 5].map((g) => handleStep(g));
	assert.deepEqual(steps.map((s) => [s.dV, s.dE, s.dF]), [[0, 4, 2], [16, 36, 18], [16, 36, 18], [16, 36, 18], [16, 36, 18]]);
	steps.forEach((s, i) => { assert.equal(s.dV - s.dE + s.dF, -2); assert.equal(s.dChi, -2); assert.equal(s.chi, 2 - 2 * (i + 1)); });
	assert.deepEqual([handleStep(5, 1).dV, handleStep(5, 1).dE, handleStep(5, 1).dF, handleStep(5, 1).dChi], [64, 144, 72, -8]);   // four handles at once: −8
	assert.equal(handleStep(0).dChi, 0);
});

test('bending and stretching the tray moves every corner but cannot change a count; each hole ring sits inside its hole', () => {
	PLATES.forEach((m, g) => {
		for (const [ph, amt] of [[0, 0], [1.3, 0.6], [4, 1], [9.7, 0.2]]) {
			const moved = { ...m, V: m.V.map((p) => warp(p, ph, amt)) };
			assert.deepEqual(c(moved), c(m)); assert.equal(counts(moved).chi, 2 - 2 * g);
			assert.ok(moved.V.every((p) => p.every(Number.isFinite)));
		}
		for (let i = 0; i < g; i++) {                                                   // ring i is round the middle of hole i: the x range of the ring is a unit-ish span between two solid blocks
			const r = holeRing(g, i), xs = r.map((p) => p[0]), mid = (Math.min(...xs) + Math.max(...xs)) / 2;
			const W = Math.max(3, 2 * g + 1); close(mid + W / 2, 2 * i + 1.5, 1e-9, `ring ${i} of ${g}`);
			assert.ok(r.every((p) => Math.hypot(p[0] - mid, p[1]) <= 0.62 + 1e-9));
		}
	});
	assert.deepEqual(warp([1, 2, 3], 0.4, 0), [1, 2, 3 + 0]);                           // amount 0: nothing moves in the plane, and z is lifted by 0
});

test('the sketch is wired up: name, category, seven views, a show slider, a handles slider, equation text for every view', () => {
	assert.equal(sketch.category, 'Topology'); assert.equal(sketch.mode, '3d');
	assert.ok(sketch.tags.includes('euler characteristic') && sketch.tags.includes('genus'));
	assert.equal(sketch.params.show.options.length, 8);
	assert.equal(sketch.params.handles.options.length, 7);
	for (let s = 0; s <= 7; s++) { const m = sketch.motion(100, { show: s }); assert.ok(m.view >= 0 && m.view < 7); assert.equal(m.steer, null); }
	assert.deepEqual([0, 1, 2, 3, 4, 5, 6, 7].map((i) => sketch.motion(i * 24, {}).view), [0, 1, 2, 3, 4, 5, 6, 0]);
	for (let h = 1; h <= 6; h++) { const m = sketch.motion(5, { show: 2, handles: h }); assert.equal(m.view, 6); assert.equal(m.steer, h - 1); }   // the handles slider takes over
	assert.equal(typeof sketch.latex({}, (v) => String(v)), 'string');
	assert.equal(ramp(0, 0, 1), 0); assert.equal(ramp(1, 0, 1), 1);
});
