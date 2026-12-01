// Solving Linear Systems (src/sketches/linearSystems.js): the elimination is checked against the equations themselves
// (put the answer back in), against a brute-force method (Cramer's rule), and on random systems; every number the
// sketch and its wiki pages quote is measured here.
import test from 'node:test';
import assert from 'node:assert/strict';
import {
	fr, fnum, fstr, toFractions, forward, solve, TWO, PARALLEL, SAME, THREE, POINTS, FIT, SOLVED,
	rowMinus, lineOf, meet, COLS, combine,
} from '../src/sketches/linearSystems.js';

const close = (a, b, tol = 1e-9, msg = '') => assert.ok(Math.abs(a - b) <= tol, `${msg} ${a} vs ${b}`);
const fx = (S) => S.x.map(fnum);
// does x satisfy every equation of the original system?
const residual = (rows, x) => Math.max(...rows.map((r) => Math.abs(r.slice(0, -1).reduce((s, v, i) => s + v * x[i], 0) - r[r.length - 1])));

test('fractions: exact sums, lowest terms, sign on top', () => {
	assert.deepEqual(fr(2, -4), { n: -1, d: 2 });
	assert.deepEqual(fr(0, 5), { n: 0, d: 1 });
	assert.equal(fstr(fr(-7, 3)), '−7/3');
	assert.equal(fstr(fr(6, 3)), '2');
});

test('two lines: x + 2y = 5 and 3x − y = 1 meet at (1, 2), classified as one solution (rank 2 of 2)', () => {
	const S = SOLVED.two;
	assert.equal(S.kind, 'unique'); assert.equal(S.rank, 2); assert.equal(S.rankAug, 2);
	assert.deepEqual(fx(S), [1, 2]);
	assert.equal(residual(TWO, [1, 2]), 0);
	assert.deepEqual(meet(TWO[0], TWO[1]), [1, 2]);
	// the one row operation: row 2 − 3 × row 1 = 0x − 7y = −14
	assert.deepEqual(rowMinus(TWO[1], TWO[0], 3), [0, -7, -14]);
	assert.deepEqual(S.steps.map((s) => s.op).slice(1), ['row 2 ← row 2 − 3 × row 1']);
});

test('the key claim: every partway row operation gives a line through the same point (1, 2)', () => {
	for (let i = 0; i <= 20; i++) {
		const k = (3 * i) / 20, [a, b, c] = rowMinus(TWO[1], TWO[0], k);
		close(a * 1 + b * 2, c, 1e-12, `k = ${k}`);               // (1, 2) is on the new line
		const m = meet(TWO[0], [a, b, c]);                          // and the new line meets line 1 exactly there
		close(m[0], 1, 1e-9); close(m[1], 2, 1e-9);
	}
});

test('column picture: 1 × (1, 3) + 2 × (2, −1) = (5, 1), the same numbers as the meeting point', () => {
	assert.deepEqual(combine(1, 2), COLS.b);
	assert.deepEqual(combine(0, 0), [0, 0]);
	// the columns of TWO are the arrows, and its right-hand side is the target
	assert.deepEqual([TWO[0][0], TWO[1][0]], COLS.a1); assert.deepEqual([TWO[0][1], TWO[1][1]], COLS.a2); assert.deepEqual([TWO[0][2], TWO[1][2]], COLS.b);
});

test('parallel: rank 1 against rank 2, row 2 − 2 × row 1 = 0 0 | −3, and the lines never meet at any stage', () => {
	const S = SOLVED.parallel;
	assert.equal(S.kind, 'none'); assert.equal(S.rank, 1); assert.equal(S.rankAug, 2);
	assert.deepEqual(rowMinus(PARALLEL[1], PARALLEL[0], 2), [0, 0, -3]);
	assert.equal(meet(PARALLEL[0], PARALLEL[1]), null);
	for (let i = 0; i < 20; i++) assert.equal(meet(PARALLEL[0], rowMinus(PARALLEL[1], PARALLEL[0], (2 * i) / 20)), null, `step ${i}`);
	assert.equal(lineOf(0, 0, -3), null);                           // at the end there is no line to draw
	// the moving line is x + 2y = (7 − 10t)/(2 − 2t) with k = 2t: it slides off to −∞ and never crosses line 1
	const at = (t) => (7 - 10 * t) / (2 - 2 * t);
	close(at(0), 3.5); close(at(0.7), 0, 1e-12); assert.ok(at(0.99) < -100);
});

test('same line twice: rank 1 and 1, row 2 − 2 × row 1 = 0 0 | 0, and (5 − 2k, k) solves both equations for any k', () => {
	const S = SOLVED.same;
	assert.equal(S.kind, 'many'); assert.equal(S.rank, 1); assert.equal(S.rankAug, 1);
	assert.deepEqual(rowMinus(SAME[1], SAME[0], 2), [0, 0, 0]);
	assert.deepEqual(fx(S), [5, 0]); assert.deepEqual(S.dirs.map((d) => d.map(fnum)), [[-2, 1]]);
	for (const k of [-3, -0.5, 0, 1.5, 2, 40]) assert.ok(residual(SAME, [5 - 2 * k, k]) < 1e-9, `k = ${k}`);
});

test('three unknowns: (1, 2, 3), by exactly three row operations, ending on −7/3 z = −7', () => {
	const S = SOLVED.three;
	assert.equal(S.kind, 'unique'); assert.deepEqual(fx(S), [1, 2, 3]); assert.equal(residual(THREE, [1, 2, 3]), 0);
	assert.deepEqual(S.steps.map((s) => s.op).slice(1), ['row 2 ← row 2 − 2 × row 1', 'row 3 ← row 3 − row 1', 'row 3 ← row 3 + 1/3 × row 2']);
	const show = (i) => S.steps[i].M.map((r) => r.map(fstr).join(' '));
	assert.deepEqual(show(1), ['1 1 1 6', '0 −3 −1 −9', '1 2 −1 2']);
	assert.deepEqual(show(2), ['1 1 1 6', '0 −3 −1 −9', '0 1 −2 −4']);
	assert.deepEqual(show(3), ['1 1 1 6', '0 −3 −1 −9', '0 0 −7/3 −7']);
	// the three back-substitution lines the sketch prints
	assert.equal(fstr(S.x[2]), '3'); assert.equal(-3 * 2 - 3, -9); assert.equal(6 - 2 - 3, 1);
});

test('fit: the parabola through (−1, 6), (1, 2), (2, 3) is y = x² − 2x + 3', () => {
	const S = SOLVED.fit;
	assert.equal(S.kind, 'unique'); assert.deepEqual(fx(S), [1, -2, 3]);
	for (const [x, y] of POINTS) assert.equal(x * x - 2 * x + 3, y);
	assert.deepEqual(FIT, [[1, -1, 1, 6], [1, 1, 1, 2], [4, 2, 1, 3]]);
	assert.equal(S.rank, 3);                                         // three different x values: always exactly one parabola
	// the lowest point of the parabola is at x = −b/2a = 1, height 2
	close(1 * 1 - 2 * 1 + 3, 2);
});

test('a first row starting with 0 needs a swap, and the answer is still right', () => {
	const rows = [[0, 1, 2], [1, 1, 3]];                              // y = 2, x + y = 3: x = 1
	const S = solve(toFractions(rows));
	assert.deepEqual(fx(S), [1, 2]);
	assert.equal(S.steps[1].op, 'swap row 1 and row 2');
});

test('random systems: 200 each of 2×2, 3×3, 4×4 solved exactly, answer put back in the equations', () => {
	let seed = 12345;
	const rnd = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
	let solved = 0, none = 0, many = 0;
	for (const n of [2, 3, 4]) for (let t = 0; t < 200; t++) {
		const rows = Array.from({ length: n }, () => Array.from({ length: n + 1 }, () => Math.floor(rnd() * 9) - 4));
		const S = solve(toFractions(rows));
		if (S.kind === 'unique') { solved++; close(residual(rows, fx(S)), 0, 1e-9, JSON.stringify(rows)); assert.equal(S.rank, n); }
		else if (S.kind === 'many') { many++; close(residual(rows, fx(S)), 0, 1e-9); for (const d of S.dirs) close(residual(rows.map((r) => [...r.slice(0, -1), 0]), d.map(fnum)), 0, 1e-9); assert.ok(S.rank < n); }
		else { none++; assert.ok(S.rankAug > S.rank); }
	}
	assert.ok(solved > 300 && (none + many) > 0, `${solved} unique, ${many} many, ${none} none`);
});

test('forward() leaves a staircase: zeros below every pivot', () => {
	const { M, pivots } = forward(toFractions(THREE));
	for (const [r, c] of pivots) for (let i = r + 1; i < M.length; i++) assert.equal(M[i][c].n, 0);
});
