// Linear Programming (src/sketches/linearProgramming.js): every number the sketch and its wiki pages quote is measured here.
// The region is checked two ways (cutting a shape, and meeting every pair of lines), the answer against a brute-force search of
// many feasible points, the simplex walk against the corners, and the shadow price against a fresh solve.
import test from 'node:test';
import assert from 'node:assert/strict';
import {
	fnum, fstr, LIMITS, NONNEG, PROFIT, BEST, clipPoly, feasiblePoly, area, bestCorner, cornersByPairs, chordInside,
	simplex, SIMPLEX, INFEASIBLE, UNBOUNDED, UNB_RESULT, bestWithOven, OVEN_PRICE,
} from '../src/sketches/linearProgramming.js';

const close = (a, b, tol = 1e-9, msg = '') => assert.ok(Math.abs(a - b) <= tol, `${msg} ${a} vs ${b}`);
const profit = (p) => PROFIT[0] * p[0] + PROFIT[1] * p[1];
const sortPts = (P) => P.map((p) => [Math.round(p[0] * 1e6) / 1e6 + 0, Math.round(p[1] * 1e6) / 1e6 + 0]).sort((u, v) => u[0] - v[0] || u[1] - v[1]);

test('the region has exactly the six corners (0,0) (4,0) (3,1.5) (2,2) (1,2) (0,1) and area 6', () => {
	const P = feasiblePoly(LIMITS);
	assert.deepEqual(sortPts(P), sortPts([[0, 0], [4, 0], [3, 1.5], [2, 2], [1, 2], [0, 1]]));
	close(area(P), 6, 1e-9);
});

test('cutting the shape and meeting every pair of lines find the same corners', () => {
	assert.deepEqual(sortPts(cornersByPairs(LIMITS)), sortPts(feasiblePoly(LIMITS)));
});

test('every corner obeys every limit, and each limit is touched by at least one corner', () => {
	const P = feasiblePoly(LIMITS);
	for (const p of P) for (const L of [...NONNEG, ...LIMITS]) assert.ok(L.a * p[0] + L.b * p[1] <= L.c + 1e-9);
	for (const L of LIMITS) assert.ok(P.some((p) => Math.abs(L.a * p[0] + L.b * p[1] - L.c) < 1e-9), L.name);
});

test('the best corner is (3, 1.5) with profit 21; profits at the corners, sorted by x, are 0, 4, 13, 18, 21, 20', () => {
	const P = feasiblePoly(LIMITS), b = bestCorner(P);
	close(b[0], BEST.x); close(b[1], BEST.y); close(profit(b), BEST.profit);
	assert.deepEqual(sortPts(P).map(profit), [0, 4, 13, 18, 21, 20]);   // (0,0) (0,1) (1,2) (2,2) (3,1.5) (4,0)
});

test('no feasible point does better than 21 (200,000 random points in the bounding box)', () => {
	let best = 0, n = 0, seed = 12345;
	const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32);
	for (let i = 0; i < 200000; i++) {
		const x = rnd() * 4, y = rnd() * 2;
		if (![...NONNEG, ...LIMITS].every((L) => L.a * x + L.b * y <= L.c)) continue;
		n++; best = Math.max(best, PROFIT[0] * x + PROFIT[1] * y);
	}
	assert.ok(n > 80000, `only ${n} feasible points`);
	assert.ok(best <= 21 + 1e-12 && best > 20.9, `best ${best}`);
});

test('clipping: the region shrinks as each limit is added, and the profit-21 line touches it only at (3, 1.5)', () => {
	let P = [[-30, -30], [30, -30], [30, 30], [-30, 30]], last = Infinity;
	for (const L of NONNEG) P = clipPoly(P, L.a, L.b, L.c);
	for (const L of LIMITS) { P = clipPoly(P, L.a, L.b, L.c); const A = area(P); assert.ok(A < last); last = A; }
	assert.ok(chordInside(P, 5, 4, 21).every((p) => Math.hypot(p[0] - 3, p[1] - 1.5) < 1e-9));
});

test('the profit line cuts the region for profit up to 21 and misses it beyond', () => {
	const P = feasiblePoly(LIMITS);
	for (const v of [0, 5, 10, 15, 20, 20.99, 21]) assert.ok(chordInside(P, 5, 4, v), `profit ${v}`);
	for (const v of [21.01, 22, 22.4]) assert.equal(chordInside(P, 5, 4, v), null, `profit ${v}`);
	const c20 = chordInside(P, 5, 4, 20);
	assert.ok(c20.some((p) => Math.hypot(p[0] - 4, p[1]) < 1e-9));
});

test('the simplex walk: (0,0) → (4,0) → (3, 3/2), profits 0 → 20 → 21, two pivots, optimal', () => {
	assert.equal(SIMPLEX.status, 'optimal');
	assert.deepEqual(SIMPLEX.steps.map((s) => s.x.map(fstr)), [['0', '0'], ['4', '0'], ['3', '3/2']]);
	assert.deepEqual(SIMPLEX.steps.map((s) => fstr(s.profit)), ['0', '20', '21']);
	assert.deepEqual(SIMPLEX.steps.slice(0, 2).map((s) => [s.enter, s.leave]), [[0, 0], [1, 1]]);   // x enters, oven leaves; then y enters, flour leaves
});

test('each step goes to a neighbouring corner (they share a boundary line), uphill, and each stop is a corner of the region', () => {
	const corners = SIMPLEX.steps.map((s) => s.x.map(fnum)), all = [...NONNEG, ...LIMITS], P = feasiblePoly(LIMITS);
	corners.forEach((c) => assert.ok(P.some((p) => Math.hypot(p[0] - c[0], p[1] - c[1]) < 1e-9)));
	for (let i = 1; i < corners.length; i++) {
		const a = corners[i - 1], b = corners[i];
		const shared = all.filter((L) => Math.abs(L.a * a[0] + L.b * a[1] - L.c) < 1e-9 && Math.abs(L.a * b[0] + L.b * b[1] - L.c) < 1e-9);
		assert.ok(shared.length >= 1, `no shared line between ${a} and ${b}`);
		assert.ok(profit(b) > profit(a));
	}
});

test('the table: bottom row −5 −4 at the start, −2/3 after pivot 1, none negative at the end; slack columns 3/4, 1/2, 0, 0', () => {
	const last = SIMPLEX.steps[SIMPLEX.steps.length - 1], bottom = last.T[4];
	assert.ok(bottom.every((v) => fnum(v) >= 0));
	assert.deepEqual(bottom.slice(2, 6).map(fstr), ['3/4', '1/2', '0', '0']);
	assert.equal(fstr(bottom[6]), '21');
	assert.deepEqual(SIMPLEX.steps[0].T[4].map(fstr), ['−5', '−4', '0', '0', '0', '0', '0']);
	assert.equal(fstr(SIMPLEX.steps[1].T[4][1]), '−2/3');
	assert.equal(fstr(SIMPLEX.steps[1].T[1][6]), '2'); assert.equal(fstr(SIMPLEX.steps[1].T[1][1]), '4/3');   // ratio 2 ÷ 4/3 = 3/2
});

test('prices: 3/4 per oven hour and 1/2 per bag of flour explain the profit exactly', () => {
	assert.equal(24 * 0.75 + 6 * 0.5, 21);
	assert.equal(6 * 0.75 + 1 * 0.5, 5); assert.equal(4 * 0.75 + 2 * 0.5, 4);
});

test('shadow price: 25 oven hours give 21.75; the slope 0.75 holds from 20 to 36 hours and changes below 20', () => {
	close(bestWithOven(25).profit, 21.75);
	for (let c = 20; c <= 36; c += 0.5) close(bestWithOven(c).profit, 0.75 * c + 3, 1e-9, `c = ${c}`);
	assert.ok(Math.abs(bestWithOven(19).profit - (0.75 * 19 + 3)) > 0.01);
	assert.equal(OVEN_PRICE, 0.75);
	for (const c of [36, 37, 50]) { const b = bestWithOven(c); close(b.x, 6); close(b.y, 0); close(b.profit, 30); }   // past 36 hours flour is the limit: no gain
	for (const c of [24, 30]) { const b = bestWithOven(c); close(b.x, (c - 12) / 4); close(b.y, (36 - c) / 8); }
});

test('no best answer: contradictory limits leave an empty region; the strip is unbounded', () => {
	assert.equal(feasiblePoly(INFEASIBLE).length, 0);
	assert.equal(cornersByPairs(INFEASIBLE).length, 0);
	assert.equal(UNB_RESULT.status, 'unbounded');
	assert.deepEqual(UNB_RESULT.steps.map((s) => s.x.map(fstr)), [['0', '0'], ['2', '0']]);
	for (const t of [1, 10, 1e6]) assert.ok(UNBOUNDED.every((L) => L.a * t + L.b * t <= L.c));
});

test('random problems: simplex agrees with trying every corner (300 two-variable problems)', () => {
	let seed = 7;
	const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32);
	for (let i = 0; i < 300; i++) {
		const lims = Array.from({ length: 3 + Math.floor(rnd() * 3) }, () => ({ a: Math.floor(rnd() * 7) - 1, b: Math.floor(rnd() * 7) - 1, c: 1 + Math.floor(rnd() * 12) }));
		lims.push({ a: 1, b: 1, c: 20 });                                           // a cap on x + y so the region is bounded
		const c = [1 + Math.floor(rnd() * 6), 1 + Math.floor(rnd() * 6)];
		const r = simplex(c, lims.map((L) => [L.a, L.b]), lims.map((L) => L.c));
		const best = Math.max(...cornersByPairs(lims).map((p) => c[0] * p[0] + c[1] * p[1]));
		assert.equal(r.status, 'optimal');
		close(fnum(r.steps[r.steps.length - 1].profit), best, 1e-9, `problem ${i}`);
	}
});
