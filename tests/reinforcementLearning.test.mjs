// Reinforcement learning (docs/wiki/reinforcement-learning.md, src/sketches/qLearning.js): the corridor learned by hand, the Bellman
// values, discounting, and measurements over the sketch's first 40 mazes with its own seeds, all worked out again and looked for on
// the page.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { makeWorld, learner, learnStep, greedyRoute } from '../src/sketches/qLearning.js';

const page = readFileSync(new URL('../docs/wiki/reinforcement-learning.md', import.meta.url), 'utf8');
const onPage = (text) => assert.ok(page.includes(text), `the page should say "${text}"`);
const r = (x, d = 4) => Number(x.toFixed(d));
const V = (d, g = 0.95) => { let v = 1; for (let k = 1; k < d; k++) v = -0.01 + g * v; return v; };

test('level 1: the corridor, four episodes by hand', () => {
	const Q = [0, 0, 0], rows = [];
	for (let ep = 1; ep <= 4; ep++) {
		for (let s = 0; s < 3; s++) { const end = s === 2; Q[s] += 0.5 * ((end ? 1 : -0.01) + 0.95 * (end ? 0 : Q[s + 1]) - Q[s]); }
		rows.push(Q.map((q) => r(q)));
	}
	assert.deepEqual(rows, [[-0.005, -0.005, 0.5], [-0.0099, 0.23, 0.75], [0.0993, 0.4662, 0.875], [0.2661, 0.6437, 0.9375]]);
	for (const [k, row] of rows.entries()) onPage(`| ${k + 1} | ${row.map((x) => String(x).replace('-', '−')).join(' | ')} |`);
	assert.equal(r(-0.01 + 0.95 * 0.5 + 0.005, 2), 0.47); onPage('= 0.47');
	assert.deepEqual([3, 2, 1].map((d) => r(V(d), 3)), [0.883, 0.94, 1]); onPage('0.883, 0.94 and 1');
});

test('level 2: values by distance, and at γ = 0.5', () => {
	assert.deepEqual([1, 2, 4, 8, 12, 16, 24].map((d) => r(V(d))), [1, 0.94, 0.8288, 0.638, 0.4826, 0.3559, 0.1688]);
	onPage('| Value, γ = 0.95 | 1 | 0.94 | 0.8288 | 0.638 | 0.4826 | 0.3559 | 0.1688 |');
	assert.equal(r(V(18)), 0.3017); onPage('one of 18 is worth 0.3017');
	assert.deepEqual([2, 6, 7].map((d) => r(V(d, 0.5))), [0.49, 0.0119, -0.0041]); onPage('0.0119 six\nmoves away, and negative from seven moves on (−0.0041)');
	for (const g of [0.5, 0.8, 0.95, 0.99]) for (let d = 1; d < 30; d++) assert.ok(V(d, g) > V(d + 1, g), 'closer is always better');
});

// the sketch's first 40 mazes, with its own seeds
const mazes = (opts = {}) => Array.from({ length: 40 }, (_, w) => {
	const world = makeWorld(60 + w), L = learner(world, 900 + w);
	let at = null;
	for (let m = 1; m <= 7200; m++) { learnStep(L, world, opts); if (!at && greedyRoute(L, world) === world.best) at = { episode: L.episode, move: m }; }
	return { world, L, at, final: greedyRoute(L, world) === world.best, pits: L.lengths.filter((e) => !e.goal && e.steps < 200).length };
});

test('level 3: how it learns at the default settings', () => {
	const runs = mazes();
	const bests = runs.map((x) => x.world.best);
	assert.equal(bests.filter((b) => b === 16).length, 38); assert.equal(bests.filter((b) => b === 18).length, 2); onPage('16 moves in 38 of the 40 mazes, 18 in the other 2');
	const firsts = runs.map((x) => x.L.lengths[0].steps).sort((a, b) => a - b);
	assert.deepEqual([firsts[20], firsts[0], firsts[39]], [67, 5, 200]); onPage('a median of 67 moves');
	const found = runs.map((x) => x.at.episode).sort((a, b) => a - b);
	assert.deepEqual([found[20], found[0], found[39]], [31, 19, 175]); onPage('a median of 31 attempts (from 19 to 175)');
	assert.ok(runs.every((x) => x.final));
	const late = runs.map((x) => x.L.lengths.slice(-50));
	const goals = late.flat().filter((e) => e.goal);
	assert.equal(r((goals.length / (50 * 40)) * 100, 1), 97.8); onPage('97.8% of its last 50 attempts');
	const avg = runs.map((x) => { const g = x.L.lengths.slice(-50).filter((e) => e.goal); return g.reduce((s, e) => s + e.steps, 0) / g.length; }).sort((a, b) => a - b);
	assert.equal(Math.round(avg[20]), 18); onPage('taking 18 moves on average');
	const pits = runs.reduce((s, x) => s + x.pits, 0) / runs.reduce((s, x) => s + x.L.episode, 0);
	assert.equal(r(pits * 100, 1), 4); onPage('4.0% of attempts end in a pit');
	const five = runs.slice(0, 5).map((x, w) => [60 + w, x.at.episode, x.at.move, x.L.episode, x.L.lengths.filter((e) => e.goal).length, x.pits]);
	assert.deepEqual(five, [[60, 31, 1906, 336, 322, 12], [61, 41, 2780, 290, 280, 8], [62, 30, 2256, 302, 280, 21], [63, 29, 2765, 270, 253, 13], [64, 22, 1684, 319, 315, 3]]);
	for (const [s, a, m, e, g, p] of five) onPage(`| ${s} | ${a} | ${m.toLocaleString('en-GB')} | ${e} | ${g} | ${p} |`);
});

test('level 3: what the settings do', () => {
	const explore = mazes({ eps: 0.5 });
	assert.ok(explore.every((x) => x.final));
	assert.equal(r((explore.reduce((s, x) => s + x.pits, 0) / explore.reduce((s, x) => s + x.L.episode, 0)) * 100, 1), 22.3); onPage('22.3% of attempts end in a pit');
	for (const gamma of [0.5, 0.8, 0.99]) assert.ok(mazes({ gamma }).every((x) => x.final), `gamma ${gamma}`);
	const fast = mazes({ alpha: 1 });
	assert.ok(fast.every((x) => x.final)); assert.equal(fast.map((x) => x.at.episode).sort((a, b) => a - b)[20], 28); onPage('median 28 attempts');
	const slow = mazes({ alpha: 0.05 });
	assert.equal(slow.filter((x) => x.final).length, 0); assert.equal(slow.filter((x) => x.at).length, 3); onPage('only 3 mazes ever showed it');
});
