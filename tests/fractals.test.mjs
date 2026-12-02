// Complex numbers and escape-time fractals (docs/wiki/complex-numbers-and-fractals.md, src/sketches/perturbationDive.js): the worked
// examples, the escape proof's numbers, smooth colouring, the Misiurewicz target and its repeat factor, and the 32-bit precision
// experiment (plain iteration vs perturbation, emulating the graphics chip with Math.fround), all looked for on the pages.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { C0, REF, LAM_ABS, LAM_ARG, CYCLE_ERR } from '../src/sketches/perturbationDive.js';

const page = readFileSync(new URL('../docs/wiki/complex-numbers-and-fractals.md', import.meta.url), 'utf8');
const walk = readFileSync(new URL('../docs/wiki/sketches/perturbationDive.md', import.meta.url), 'utf8');
const onPage = (text, p = page) => assert.ok(p.includes(text), `the page should say "${text}"`);
const f = Math.fround;
const sq = ([x, y], c) => [x * x - y * y + c[0], 2 * x * y + c[1]];
const path = (c, n) => { let z = [0, 0]; const out = []; for (let i = 0; i < n; i++) out.push((z = sq(z, c))); return out; };
const iters = (w) => Math.min(1400, Math.round(140 + 1.6 * 2 * Math.log(4 / w) / Math.log(LAM_ABS)));

test('level 1: (1 + i)² = 2i, and six starting points', () => {
	assert.deepEqual(sq([1, 1], [0, 0]), [0, 2]);
	onPage('= 0 + 2i');
	const show = (c, n) => path(c, n).map(([x, y]) => (y === 0 ? +x.toFixed(4) : `${x},${y}`));
	assert.deepEqual(show([-1, 0], 5), [-1, 0, -1, 0, -1]);
	assert.deepEqual(show([1, 0], 6), [1, 2, 5, 26, 677, 458330]); onPage('| 1 | 1, 2, 5, 26, 677, 458,330, … |');
	assert.deepEqual(show([0, 1], 5), ['0,1', '-1,1', '0,-1', '-1,1', '0,-1']);
	assert.deepEqual(show([0.25, 0], 5), [0.25, 0.3125, 0.3477, 0.3709, 0.3875]); onPage('0.25, 0.3125, 0.3477, 0.3709, 0.3875');
	assert.deepEqual(show([0.3, 0], 5), [0.3, 0.39, 0.4521, 0.5044, 0.5544]); onPage('0.3, 0.39, 0.4521, 0.5044, 0.5544');
	assert.deepEqual(show([0.5, 0], 6), [0.5, 0.75, 1.0625, 1.6289, 3.1533, 10.4435]); onPage('0.5, 0.75, 1.0625, 1.6289, 3.1533, 10.44');
	const pastTwo = (c) => path([c, 0], 100).findIndex(([x]) => Math.abs(x) > 2) + 1;
	assert.equal(pastTwo(0.3), 12); onPage('past 2 at step 12');
	assert.equal(pastTwo(0.5), 5); onPage('past 2 at step 5');
	assert.ok(path([0.25, 0], 10000).every(([x]) => x < 0.5));
});

test('level 2: once past 2, gone; the smooth count', () => {
	// (|z| − 2)(|z| + 1) > 0 for |z| > 2: each step is further out
	for (const r of [2.001, 2.5, 10]) assert.ok(r * r - 2 > r);
	const count = (c, B) => { let z = [0, 0]; for (let n = 1; n < 500; n++) { z = sq(z, [c, 0]); const r = Math.hypot(...z); if (r * r > B) return [n, n + 1 - Math.log2(Math.log(r))]; } };
	const cs = [0.3, 0.31, 0.32, 0.33, 0.34];
	assert.deepEqual(cs.map((c) => count(c, 1e6)[0]), [16, 14, 13, 13, 12]); onPage('take 16, 14, 13, 13 and 12 steps');
	assert.deepEqual(cs.map((c) => count(c, 1e6)[1].toFixed(3)), ['13.289', '12.087', '11.156', '10.407', '9.789']); onPage('ν = 13.289, 12.087, 11.156, 10.407 and 9.789');
	assert.deepEqual(count(0.3, 4).map((x) => +x.toFixed(3)), [12, 13.348]); onPage('ν for c = 0.30 is 13.348 instead of 13.289');
	assert.equal(f(1.25 + 2 ** -23) - 1.25, 2 ** -23); assert.equal(Number((2 ** -23).toPrecision(2)), 1.2e-7);
});

test('level 2: the Misiurewicz target, its loop and its repeat factor', () => {
	assert.ok(CYCLE_ERR < 1e-14); onPage('4.7 × 10⁻¹⁵');
	const across = REF.map((z) => z[0].toFixed(5)), up = REF.map((z) => z[1].toFixed(5));
	const dash = (a) => a.map((x) => (x === '0.00000' ? '0' : x.replace('-', '−')));
	onPage(`| across | ${dash(across).join(' | ')} |`); onPage(`| up | ${dash(up).join(' | ')} |`);
	assert.equal(LAM_ABS.toFixed(3), '1.906'); assert.equal(((LAM_ARG * 180) / Math.PI).toFixed(1), '122.4'); onPage('**1.906, turned\nby 122.4°**');
	assert.equal((30 * Math.log(10) / Math.log(LAM_ABS)).toFixed(0), '107'); onPage('107 of those repeats');
	// the delta rule is the plain rule rearranged
	const Z = [0.3, -0.2], d = [1e-3, 2e-3], c0 = [-0.7, 0.1], dc = [3e-4, -1e-4];
	const full = sq([Z[0] + d[0], Z[1] + d[1]], [c0[0] + dc[0], c0[1] + dc[1]]), ref = sq(Z, c0);
	const delta = [2 * (Z[0] * d[0] - Z[1] * d[1]) + d[0] * d[0] - d[1] * d[1] + dc[0], 2 * (Z[0] * d[1] + Z[1] * d[0]) + 2 * d[0] * d[1] + dc[1]];
	assert.ok(Math.abs(full[0] - ref[0] - delta[0]) < 1e-15 && Math.abs(full[1] - ref[1] - delta[1]) < 1e-15);
});

// escape count with plain iteration, rounding after every operation with r
function plain(c, N, r) { let x = 0, y = 0; c = [r(c[0]), r(c[1])]; for (let n = 1; n <= N; n++) { const nx = r(r(r(x * x) - r(y * y)) + c[0]); y = r(r(2 * r(x * y)) + c[1]); x = nx; if (r(x * x + y * y) > 1e6) return n; } return 0; }
// the shader's perturbation loop, in 32-bit arithmetic
function pert(dc, N) {
	const R = REF.map((z) => [f(z[0]), f(z[1])]); dc = [f(dc[0]), f(dc[1])]; let d = [0, 0], m = 0;
	const mul = (a, b) => [f(f(a[0] * b[0]) - f(a[1] * b[1])), f(f(a[0] * b[1]) + f(a[1] * b[0]))];
	for (let i = 0; i < N; i++) {
		const t = mul(R[m], d), dd = mul(d, d);
		d = [f(f(f(2 * t[0]) + dd[0]) + dc[0]), f(f(f(2 * t[1]) + dd[1]) + dc[1])];
		if (++m === 7) m = 5;
		const z = [f(R[m][0] + d[0]), f(R[m][1] + d[1])], zz = f(z[0] * z[0] + z[1] * z[1]);
		if (zz > 1e6) return i + 1;
		if (zz < f(d[0] * d[0] + d[1] * d[1])) { d = z; m = 0; }
	}
	return 0;
}

test('level 3: 32-bit plain iteration falls apart; 32-bit perturbation matches 64-bit, pixel for pixel', () => {
	const rows = [];
	for (const w of [3.2e-3, 3.2e-5, 3.2e-7, 3.2e-9]) {
		const N = iters(w), px = Array.from({ length: 400 }, (_, k) => { const dx = (k - 200) * (w / 400), dy = w * 0.13; return { dc: [dx, dy], c: [C0[0] + dx, C0[1] + dy] }; });
		const truth = px.map((p) => plain(p.c, N, (x) => x));
		const right = (a) => a.filter((x, i) => x === truth[i]).length;
		rows.push([new Set(px.map((p) => `${f(p.c[0])},${f(p.c[1])}`)).size, right(px.map((p) => plain(p.c, N, f))), right(px.map((p) => pert(p.dc, N)))]);
	}
	assert.deepEqual(rows, [[400, 398, 400], [269, 351, 400], [3, 87, 400], [1, 74, 400]]);
	onPage('| 3.2 × 10⁻³ | 400 of 400 | 398 | 400 |'); onPage('| 3.2 × 10⁻⁵ | 269 of 400 | 351 | 400 |');
	onPage('| 3.2 × 10⁻⁷ | 3 of 400 | 87 | 400 |'); onPage('| 3.2 × 10⁻⁹ | 1 of 400 | 74 | 400 |');
});

test('level 3 and 4: steps allowed, cost, and the universe-sized set', () => {
	assert.deepEqual([0, 10, 20, 30].map((E) => iters(3.2 * 10 ** -E)), [141, 255, 370, 484]); onPage('| Steps allowed per pixel | 141 | 255 | 370 | 484 |');
	assert.equal(4 * 484 * 3, 5808); onPage('about 5,800 for every pixel');
	assert.equal((8.8e26 * (3.2e-30 / 3.2)).toExponential(1), '8.8e-4'); onPage('8.8 × 10⁻⁴ m wide');
	assert.equal(30 - 13, 17); onPage('another 17 powers of ten');
	onPage('1.906', walk); onPage('87', walk);
});
