// Clustering (docs/wiki/clustering.md, src/sketches/kMeans.js): every number the wiki page quotes is worked out again here, with the
// sketch's own functions, and looked for on the page. If the sketch or the page changes, this says which number no longer matches.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { makeData, runKMeans, cost, nearest } from '../src/sketches/kMeans.js';
import { rng } from '../src/lib/stage2d.js';

const page = readFileSync(new URL('../docs/wiki/clustering.md', import.meta.url), 'utf8');
const onPage = (text) => assert.ok(page.includes(text), `the page should say "${text}"`);
const r = (x, d) => Number(x.toFixed(d));
const avg = (a) => a.reduce((s, x) => s + x, 0) / a.length;
const best = (pts, k, seed0 = 9000, step = 1) => Math.min(...Array.from({ length: 5 }, (_, s) => runKMeans(pts, k, seed0 + step * s).at(-1).J));

test('level 1: the worked example on a line (1, 2, 3, 10, 11, 12; centres start at 1 and 2)', () => {
	const P = [1, 2, 3, 10, 11, 12].map((x) => ({ x, y: 0 }));
	let c = [{ x: 1, y: 0 }, { x: 2, y: 0 }];
	const Js = [];
	for (let i = 0; i < 3; i++) {
		const o = P.map((p) => nearest(p, c));
		Js.push(r(cost(P, c, o), 2));
		c = c.map((_, j) => ({ x: avg(P.filter((__, n) => o[n] === j).map((p) => p.x)), y: 0 }));
		Js.push(r(cost(P, c, o), 2));
	}
	assert.deepEqual(Js, [246, 89.2, 41.68, 4, 4, 4]);
	assert.deepEqual(c.map((q) => q.x), [2, 11]);
	for (const row of ['| Assign | 1 | 2 | A: 1. B: 2, 3, 10, 11, 12 | 246 |', '| Update | 1 | 7.6 | (same) | 89.2 |', '| Assign | 1 | 7.6 | A: 1, 2, 3. B: 10, 11, 12 | 41.68 |', '| Update | 2 | 11 | (same) | 4 |']) onPage(row);
});

test('level 2: the average is the best centre, the sum of squares splits, k-means++ odds, the number of groupings', () => {
	const ss = (c) => [1, 2, 3].reduce((s, x) => s + (x - c) ** 2, 0);
	assert.deepEqual([1, 2, 2.5, 3].map(ss), [5, 2, 2.75, 5]);
	assert.equal(ss(2.5), ss(2) + 3 * 0.5 ** 2);
	onPage('so the sum should be 2 + 3 × 0.5² = 2.75');
	const D = [1, 2, 3, 10, 11, 12].map((x) => (x - 1) ** 2);
	assert.deepEqual(D, [0, 1, 4, 81, 100, 121]);
	assert.equal(D.reduce((a, b) => a + b), 307);
	assert.equal(r(302 / 307 * 100, 1), 98.4);
	onPage('98.4% of the time');
	const S = (n, k) => { const m = Array.from({ length: n + 1 }, () => Array(k + 1).fill(0n)); m[0][0] = 1n; for (let i = 1; i <= n; i++) for (let j = 1; j <= k; j++) m[i][j] = BigInt(j) * m[i - 1][j] + m[i - 1][j - 1]; return m[n][k]; };
	assert.equal(S(6, 2), 31n);
	assert.equal(S(240, 4).toString().length, 144);
	onPage('there are\nexactly 31'); onPage('has 144 digits');
});

test('level 3: J, variance explained and the elbow on the sketch\'s first data set', () => {
	const pts = makeData(77);
	const Js = [1, 2, 3, 4, 5, 6, 7, 8].map((k) => best(pts, k));
	assert.deepEqual(Js.map((J) => r(J, 2)), [95.57, 34, 9.21, 7.15, 5.82, 5.08, 4.84, 3.83]);
	onPage('| best J | 95.57 | 34.00 | 9.21 | 7.15 | 5.82 | 5.08 | 4.84 | 3.83 |');
	assert.equal(r(Js[3], 3), 7.152); onPage('J = 7.152');
	assert.equal(r(Js[3] / 240, 4), 0.0298); onPage('0.0298');
	assert.equal(r(Math.sqrt(Js[3] / 240), 2), 0.17);
	assert.equal(r(1 - Js[3] / Js[0], 3), 0.925); onPage('1 − 7.152 ÷ 95.57 = 0.925');
	assert.deepEqual([Js[0] - Js[1], Js[1] - Js[2], Js[2] - Js[3]].map((d) => r(d, 1)), [61.6, 24.8, 2.1]);
	assert.equal(r(Js[2] - Js[3], 2), 2.06);
	onPage('by 61.6'); onPage('by\n24.8'); onPage('by only 2.06');
	// two blobs overlap: centres 0.12 apart, spreads about 0.16
	const g = rng(77);
	const blobs = Array.from({ length: 4 }, () => ({ x: (g() - 0.5) * 1.3, y: (g() - 0.5) * 1.3, s: 0.07 + g() * 0.12 }));
	assert.equal(r(Math.hypot(blobs[0].x - blobs[1].x, blobs[0].y - blobs[1].y), 2), 0.12);
	assert.equal(r((blobs[0].s + blobs[1].s) / 2, 2), 0.16);
});

test('level 3: local minima on the first data set, and across 200 data sets', () => {
	const pts = makeData(77);
	assert.deepEqual(Array.from({ length: 5 }, (_, s) => r(runKMeans(pts, 4, 9000 + s).at(-1).J, 3)), [8.967, 7.183, 7.152, 8.272, 8.272]);
	onPage('J = 8.967, 7.183, 7.152, 8.272 and 8.272');
	assert.equal(Math.round((8.967 / 7.152 - 1) * 100), 25);
	assert.deepEqual(Array.from({ length: 5 }, (_, s) => r(runKMeans(pts, 2, 9000 + s).at(-1).J, 2)), [55.29, 34, 55.29, 55.29, 34]);
	let worse = 0, rises = 0, capped = 0;
	const rounds = [];
	for (let d = 0; d < 200; d++) {
		const p = makeData(77 + d);
		const runs = Array.from({ length: 5 }, (_, s) => runKMeans(p, 4, 9000 + 31 * d + s));   // the seeds the sketch uses
		const fin = runs.map((x) => x.at(-1).J), b = Math.min(...fin);
		if (fin.some((J) => J > b * 1.02)) worse++;
		for (const x of runs) {
			rounds.push((x.length - 1) / 2);
			if ((x.length - 1) / 2 >= 30) capped++;
			for (let i = 2; i < x.length; i++) if (x[i].J > x[i - 1].J + 1e-12) rises++;
		}
	}
	rounds.sort((a, b) => a - b);
	assert.equal(rises, 0); assert.equal(worse, 144); assert.equal(rounds[500], 8); assert.equal(capped, 1);
	onPage('J went up in **0** steps'); onPage('In **144 of the 200**'); onPage('median of **8 rounds**'); onPage('Only 1 run of the 1,000');
});

test('level 4: the constants as the page describes them', () => {
	const src = readFileSync(new URL('../src/sketches/kMeans.js', import.meta.url), 'utf8');
	const num = (name) => Number(src.match(new RegExp(`const ${name} = ([\\d.]+)`))[1]);
	assert.equal(num('NP') / 4, 60); onPage('each blob gets exactly 60');
	assert.equal(Math.floor(num('RUN') / num('STEP')), 24); onPage('(11 ÷ 0.45 =\n  24.4)');
	assert.equal(num('SHOWN') / 2, 9);
	assert.equal(num('STARTS') * num('RUN'), 55); onPage('5 × 11 = 55 s');
	assert.equal(num('GRID') ** 2 * 4, 25600); onPage('80 × 80 = 6,400 spots');
	assert.equal(r(-0.5 * 1.3, 2), -0.65);
	assert.equal(r(0.07 + 0.12, 2), 0.19);
});
