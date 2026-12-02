// Sampling and aliasing (docs/wiki/sampling-and-aliasing.md, src/sketches/wagonWheel.js): the wheel's filmed speeds and frozen
// moments, the 3/7/13 Hz samples, rebuilding a wave by the sinc recipe, and one vs four samples per pixel on stripes, all worked out
// again and looked for on the page.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { wheelSpeed, seenSpeed } from '../src/sketches/wagonWheel.js';

const page = readFileSync(new URL('../docs/wiki/sampling-and-aliasing.md', import.meta.url), 'utf8');
const onPage = (text) => assert.ok(page.includes(text), `the page should say "${text}"`);
const r = (x, d) => Number(x.toFixed(d));

test('level 1: the wheel, filmed', () => {
	assert.equal(seenSpeed(0.5), -0.25); onPage('**−0.25 turns a second, backwards**');
	const speeds = [0.2, 0.5, 0.7, 0.75, 0.9, 1.2, 1.5, 1.6];
	assert.deepEqual(speeds.map((v) => r(seenSpeed(v), 3) || 0), [0.2, -0.25, -0.05, 0, 0.15, -0.3, 0, 0.1]);
	onPage('| Filmed speed | 0.2 | −0.25 | −0.05 | 0 (frozen) | 0.15 | −0.3 | 0 (frozen) | 0.1 |');
	assert.equal(seenSpeed(0.375), -0.375); onPage('so the camera shows −0.375');
	for (let v = 0; v < 3; v += 0.01) assert.ok(Math.abs(seenSpeed(v)) <= 0.375 + 1e-12);
});

test('level 1 and 2: 7 Hz and 13 Hz sampled 10 times a second look like 3 Hz', () => {
	const row = (f) => Array.from({ length: 6 }, (_, n) => r(Math.sin((2 * Math.PI * f * n) / 10), 4) || 0);
	assert.deepEqual(row(7), [0, -0.9511, 0.5878, 0.5878, -0.9511, 0]);
	assert.deepEqual(row(3), [0, 0.9511, -0.5878, -0.5878, 0.9511, 0]);
	assert.deepEqual(row(13), row(3));
	onPage('| 7 Hz wave | 0 | −0.9511 | 0.5878 | 0.5878 | −0.9511 | 0 |'); onPage('| 13 Hz wave | 0 | 0.9511 | −0.5878 | −0.5878 | 0.9511 | 0 |');
	for (let n = 0; n < 50; n++) assert.ok(Math.abs(Math.sin((2 * Math.PI * 7 * n) / 10) + Math.sin((2 * Math.PI * 3 * n) / 10)) < 1e-9);
});

test('level 3: frozen moments, and rebuilding a wave', () => {
	const frozen = [];
	for (let i = 0; i <= 48000; i++) { const t = i / 1000, v = wheelSpeed(t); if (v > 0.1 && Math.abs(seenSpeed(v)) < 1e-9) frozen.push(t); }
	assert.deepEqual(frozen, [11.25, 22.5, 25.5, 36.75]); onPage('frozen at 11.25 s and\n22.5 s'); onPage('at 25.5 s and\n36.75 s');
	assert.equal((0.375 / 1.6) * 24, 5.625); onPage('5.625 seconds in');
	const sinc = (x) => (x === 0 ? 1 : Math.sin(Math.PI * x) / (Math.PI * x));
	const worst = (N) => Math.max(...[0.05, 0.123, 0.37, 0.71].map((t) => { let y = 0; for (let n = -N; n <= N; n++) y += Math.sin((2 * Math.PI * 3 * n) / 10) * sinc(t * 10 - n); return Math.abs(y - Math.sin(2 * Math.PI * 3 * t)); }));
	assert.deepEqual([10, 100, 1000].map((N) => Number(worst(N).toPrecision(3))), [0.0433, 0.00438, 0.000438]);
	onPage('| Largest error | 0.0433 | 0.00438 | 0.000438 |');
});

test('level 3: one vs four samples per pixel on stripes', () => {
	const stripe = (x, k) => (Math.sin(2 * Math.PI * k * x) >= 0 ? 1 : 0);
	const cover = (i, k) => { let s = 0; for (let j = 0; j < 4000; j++) s += stripe(i + (j + 0.5) / 4000, k); return s / 4000; };
	const errs = [0.3, 0.45, 0.7, 1.3].map((k) => {
		let e1 = 0, e4 = 0;
		for (let i = 0; i < 200; i++) { const c = cover(i, k); e1 += Math.abs(stripe(i + 0.5, k) - c); e4 += Math.abs([-0.25, 0.125, 0.25, -0.125].reduce((s, o) => s + stripe(i + 0.5 + o, k), 0) / 4 - c); }
		return [r(e1 / 200, 3), r(e4 / 200, 3)];
	});
	assert.deepEqual(errs, [[0.133, 0.033], [0.222, 0.094], [0.343, 0.1], [0.585, 0.084]]);
	onPage('| Average error, 1 sample | 0.133 | 0.222 | 0.343 | 0.585 |'); onPage('| Average error, 4 samples | 0.033 | 0.094 | 0.1 | 0.084 |');
	const ratios = errs.map(([a, b]) => a / b);
	assert.equal(Math.min(...ratios).toFixed(1), '2.4'); assert.equal(Math.round(Math.max(...ratios)), 7);
	const one = (k) => Array.from({ length: 20 }, (_, i) => stripe(i + 0.5, k)).join('');
	assert.equal(one(0.3), '11011001001101100100'); assert.equal(one(0.7), one(0.3)); assert.equal(one(1.3), '00100110110010011011');
	onPage('- 0.7 stripes per pixel: 11011001001101100100'); onPage('- 1.3 stripes per pixel: 00100110110010011011');
});
