// Agent-based models (docs/wiki/agent-based-models.md, src/sketches/schellingSegregation.js): one household's rule worked, the
// like-neighbours table, the chance of starting unhappy, and 20 of the sketch's towns at five tolerance levels, with its own seeds.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { newTown, round, likeShare, happy } from '../src/sketches/schellingSegregation.js';
import { rng } from '../src/lib/stage2d.js';

const page = readFileSync(new URL('../docs/wiki/agent-based-models.md', import.meta.url), 'utf8');
const onPage = (text) => assert.ok(page.includes(text), `the page should say "${text}"`);

test('level 1: one household, and the table of like neighbours needed', () => {
	assert.ok(3 / 7 >= 0.34 && 2 / 7 < 0.34); onPage('3 ÷ 7 = 0.43'); onPage('2 ÷ 7 = 0.29');
	// the sketch's rule on a real neighbourhood: a red home with 3 red, 4 blue, 1 empty around it (on a 50 × 50 grid)
	const town = new Uint8Array(2500), at = 51 * 1, around = [0, 1, 2, 50, 52, 100, 101, 102].map((d) => d);   // the 8 homes round index 51
	town[51] = 1; [1, 1, 1, 2, 2, 2, 2, 0].forEach((g, k) => { town[around[k]] = g; });
	assert.equal(happy(town, at, 0.34), true);
	town[around[0]] = 2; assert.equal(happy(town, at, 0.34), false);
	const need = [1, 2, 3, 4, 5, 6, 7, 8].map((a) => Math.ceil(0.34 * a - 1e-12));
	assert.deepEqual(need, [1, 1, 2, 2, 2, 3, 3, 3]); onPage('| Like neighbours needed | 1 | 1 | 2 | 2 | 2 | 3 | 3 | 3 |');
});

test('level 2: the chance of starting unhappy, by formula and measured', () => {
	const C = (n, k) => { let x = 1; for (let i = 1; i <= k; i++) x = (x * (n - k + i)) / i; return x; };
	let p = 0;
	for (let a = 1; a <= 8; a++) for (let l = 0; l <= a; l++) if (l / a < 0.34) p += C(8, a) * 0.9 ** a * 0.1 ** (8 - a) * C(a, l) * 0.5 ** a;
	assert.equal((p * 100).toFixed(1), '20.8'); onPage('gives **20.8%**');
	let u = 0, h = 0;
	for (let k = 0; k < 20; k++) { const t = newTown(21 + k); for (let i = 0; i < 2500; i++) if (t[i]) { h++; if (!happy(t, i, 0.34)) u++; } }
	assert.deepEqual([Math.round(u / 20), Math.round(h / 20), ((u / h) * 100).toFixed(1)], [467, 2248, '20.8']); onPage('on average 467 of their 2,248 households');
});

test('level 3: 20 of the sketch\'s towns at five tolerance levels', () => {
	const rows = [0.25, 0.34, 0.5, 0.6, 0.8].map((tau) => {
		let s0 = 0, s1 = 0, u1 = 0;
		const done = [];
		for (let k = 0; k < 20; k++) {
			const town = newTown(21 + k), r = rng(500 + k);
			s0 += likeShare(town);
			let at = null;
			for (let i = 1; i <= 120; i++) { const u = round(town, tau, r); if (i === 1) u1 += u; if (u === 0 && at == null) at = i; }
			s1 += likeShare(town);
			if (at != null) done.push(at);
		}
		done.sort((a, b) => a - b);
		return [tau, Math.round((s0 / 20) * 100), Math.round((s1 / 20) * 100), Math.round(u1 / 20), done.length, done.length ? done[Math.floor(done.length / 2)] : null, done[0], done.at(-1)];
	});
	assert.deepEqual(rows.map((x) => x.slice(0, 6)), [[0.25, 50, 58, 138, 20, 8], [0.34, 50, 77, 467, 20, 14], [0.5, 50, 87, 933, 20, 19], [0.6, 50, 97, 1549, 13, 89], [0.8, 50, 51, 2106, 0, null]]);
	assert.deepEqual([rows[1][6], rows[1][7]], [11, 16]); onPage('within 11 to 16 rounds');
	for (const [tau, a, b, u, n, m] of rows) onPage(`| ${tau} | ${a}% | ${b}% | ${u.toLocaleString('en-GB')} | ${n} | ${m ?? '(never)'} |`);
});
