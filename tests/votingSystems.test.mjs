// Voting systems (docs/wiki/voting-systems.md, src/sketches/votingRules.js): the nine-voter election counted by hand and by the
// sketch's own count(), the cycle, the spoiler, the median voter theorem on the sketch's voters, and how often the five rules agree
// over the sketch's first 20 electorates, all worked out again and looked for on the page.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { makeVoters, candidates, ballots, count } from '../src/sketches/votingRules.js';
import { rng } from '../src/lib/stage2d.js';

const page = readFileSync(new URL('../docs/wiki/voting-systems.md', import.meta.url), 'utf8');
const onPage = (text) => assert.ok(page.includes(text), `the page should say "${text}"`);
const [A, B, C] = [0, 1, 2];
// the nine voters, with two candidates (D, E) nobody chose added at the bottom, as the sketch counts five
const NINE = [...Array(4).fill([A, B, C, 3, 4]), ...Array(3).fill([C, B, A, 3, 4]), ...Array(2).fill([B, C, A, 3, 4])];
const prefers = (bs, x, y) => bs.filter((b) => b.indexOf(x) < b.indexOf(y)).length;

test('level 1: nine voters, five counts, three winners', () => {
	const res = count(NINE);
	assert.deepEqual([res.plurality, res.twoRound, res.irv, res.borda, res.condorcet], [A, C, C, B, B]);
	assert.deepEqual(res.firsts.slice(0, 3), [4, 2, 3]);
	assert.equal(prefers(NINE, C, A), 5); assert.equal(prefers(NINE, B, A), 5); assert.equal(prefers(NINE, B, C), 6);
	const borda3 = [A, B, C].map((x) => NINE.reduce((s, b) => s + (2 - b.indexOf(x)), 0));
	assert.deepEqual(borda3, [8, 11, 8]); onPage('A: 4 × 2 = 8. B: 4 × 1 + 3 × 1 + 2 × 2 = 11.');
	for (const t of ['**A wins.**', '**C wins**, 5 to 4', 'Now C has 3 + 2 = 5, A has 4. **C wins.**', 'B beats both. **B wins.**']) onPage(t);
});

test('level 2: a cycle, a spoiler, and the median voter', () => {
	const cyc = [[A, B, C], [B, C, A], [C, A, B]];
	assert.deepEqual([prefers(cyc, A, B), prefers(cyc, B, C), prefers(cyc, C, A)], [2, 2, 2]);
	// C withdraws: the C-first voters move to B
	const noC = NINE.map((b) => b.filter((x) => x !== C));
	const firsts = [A, B].map((x) => noC.filter((b) => b[0] === x).length);
	assert.deepEqual(firsts, [4, 5]); onPage('first choices are A 4,\nB 5: **plurality now elects B**');
	let ok = 0, n = 0;
	for (let era = 0; era < 5; era++) {
		const xs = makeVoters(40 + era).map((v) => v.x).sort((a, b) => a - b), med = xs[500];
		for (let s = 0; s < 60; s += 5) {
			const cx = candidates(s + 200 * era).map((c) => c.x);
			let cw = -1;
			for (let a = 0; a < 5 && cw < 0; a++) if ([0, 1, 2, 3, 4].every((b) => b === a || xs.filter((x) => Math.abs(x - cx[a]) < Math.abs(x - cx[b])).length * 2 > xs.length)) cw = a;
			const near = cx.map((c, j) => [Math.abs(c - med), j]).sort((p, q) => p[0] - q[0])[0][1];
			n++; if (cw === near) ok++;
		}
	}
	assert.deepEqual([ok, n], [60, 60]); onPage('60 moments out of 60');
	assert.equal(5 * 4 * 3 * 2 * 1, 120); onPage('120 possible ballots');
});

test('level 3: the sketch\'s first 20 electorates, once a second', () => {
	const dist = [0, 0, 0, 0, 0, 0], agree = { plurality: 0, twoRound: 0, irv: 0, borda: 0 };
	let cycles = 0, withC = 0;
	for (let era = 0; era < 20; era++) {
		const V = makeVoters(40 + era);
		for (let s = 0; s < 60; s++) {
			const r = count(ballots(V, candidates(s + 200 * era)));
			dist[new Set([r.plurality, r.twoRound, r.irv, r.borda, r.condorcet].filter((j) => j >= 0)).size]++;
			if (r.condorcet < 0) cycles++; else { withC++; for (const k of Object.keys(agree)) if (r[k] === r.condorcet) agree[k]++; }
		}
	}
	assert.deepEqual(dist.slice(1), [436, 600, 161, 3, 0]); onPage('| Moments | 436 | 600 | 161 | 3 | 0 |');
	assert.equal((436 / 1200 * 100).toFixed(1), '36.3'); onPage('All five rules agree 36.3% of the time');
	assert.equal(cycles, 2); onPage('in 2 of the 1,200 moments there was no Condorcet winner');
	const pct = (k) => ((agree[k] / withC) * 100).toFixed(1);
	assert.deepEqual(['borda', 'twoRound', 'irv', 'plurality'].map(pct), ['87.2', '66.9', '65.5', '45.5']); onPage('Borda 87.2%, two-round 66.9%, instant\n  runoff 65.5%, plurality 45.5%');
});

test('level 4: the camps\' shares', () => {
	// the draw in makeVoters: r() < 0.3 → first camp; else a fresh r() < 0.6 → second camp; else the middle
	const r = rng(123), n = 200000, tally = [0, 0, 0];
	for (let i = 0; i < n; i++) tally[r() < 0.3 ? 0 : r() < 0.6 ? 1 : 2]++;
	assert.deepEqual(tally.map((t) => Math.round((t / n) * 100)), [30, 42, 28]); onPage('70% × 60% = 42%; the middle gets the remaining 28%');
});
