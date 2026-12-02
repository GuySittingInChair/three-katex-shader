// Simulation (docs/wiki/simulation.md, docs/wiki/sketches/doublePendulum.md, src/sketches/doublePendulum.js): the spring worked by
// hand, Euler's 1% per step, semi-implicit Euler's conserved quantity, RK4's order, and the Double Pendulum's own energy, timings and
// arithmetic horizon, all worked out again with the sketch's exported functions and looked for on the pages.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { deriv, rk4, energy, START, EPS, STEP, PER } from '../src/sketches/doublePendulum.js';

const page = readFileSync(new URL('../docs/wiki/simulation.md', import.meta.url), 'utf8');
const walk = readFileSync(new URL('../docs/wiki/sketches/doublePendulum.md', import.meta.url), 'utf8');
const onPage = (text, p = page) => assert.ok(p.includes(text), `the page should say "${text}"`);
const fx = (x, d) => x.toFixed(d);

// ---- the spring: x' = v, v' = −x, exact x = cos t ----
const f = ([x, v]) => [v, -x];
const euler = (s, h) => { const d = f(s); return [s[0] + h * d[0], s[1] + h * d[1]]; };
const semi = ([x, v], h) => { const v1 = v - h * x; return [x + h * v1, v1]; };
const rk4s = (s, h) => { const ad = (a, k, c) => [a[0] + c * k[0], a[1] + c * k[1]]; const k1 = f(s), k2 = f(ad(s, k1, h / 2)), k3 = f(ad(s, k2, h / 2)), k4 = f(ad(s, k3, h)); return [0, 1].map((i) => s[i] + (h / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i])); };
const E = ([x, v]) => x * x + v * v;   // energy, up to a factor ½: start = 1
const run = (step, n, h = 0.1, s = [1, 0]) => { const all = [s]; for (let i = 0; i < n; i++) all.push((s = step(s, h))); return all; };

test('level 1: two Euler steps by hand, one RK4 step by hand', () => {
	const e = run(euler, 2);
	assert.deepEqual(e.map((s) => s.map((x) => Number(fx(x, 6)))), [[1, 0], [1, -0.1], [0.99, -0.2]]);
	assert.deepEqual([fx(Math.cos(0.2), 5), fx(-Math.sin(0.2), 5)], ['0.98007', '-0.19867']);
	onPage('| step 2 (t = 0.2) | 0.99 | −0.2 |'); onPage('| exact at t = 0.2 | 0.98007 | −0.19867 |');
	const r = rk4s([1, 0], 0.1);
	assert.equal(fx(r[0], 9), '0.995004167'); assert.equal(fx(Math.cos(0.1), 9), '0.995004165');
	onPage('= 0.995004167'); onPage('cos 0.1, is 0.995004165');
	// the four looks, as tabulated
	onPage('= (1, −0.05) | (−0.05, −1) |'); onPage('= (0.9975, −0.05) | (−0.05, −0.9975) |'); onPage('= (0.995, −0.09975) | (−0.09975, −0.995) |');
});

test('level 1: one swing (63 steps) and ten swings (630) with each method', () => {
	const row = (step) => { const s = run(step, 63).at(-1); return [fx(s[0], 6), Math.abs(s[0] - Math.cos(6.3)), fx(E(s), 6)]; };
	const [eu, se, rk] = [row(euler), row(semi), row(rk4s)];
	assert.deepEqual([eu[0], se[0], rk[0]], ['1.368106', '0.998838', '0.999858']);
	assert.deepEqual([fx(eu[1], 3), fx(se[1], 5), eu[2], se[2], rk[2]], ['0.368', '0.00102', '1.871744', '0.998056', '0.999999']);
	assert.equal(Number(rk[1].toPrecision(3)), 3.49e-7);
	assert.equal(fx(Math.cos(6.3), 6), '0.999859');
	onPage('| Euler | 1.368106 | 0.368 | 1.871744 |'); onPage('| Semi-implicit Euler | 0.998838 | 0.00102 | 0.998056 |'); onPage('| RK4 (four slopes) | 0.999858 | 0.000000349 | 0.999999 |');
	const ten = (step) => run(step, 630).at(-1);
	assert.equal(fx(ten(euler)[0], 2), '22.95'); assert.equal(Math.round(E(ten(euler))), 528);
	assert.ok(Math.abs(ten(semi)[0] - Math.cos(63)) < 0.015); assert.ok(Math.abs(ten(rk4s)[0] - Math.cos(63)) < 0.0000045);
	onPage("Euler's weight is at 22.95"); onPage('528 times the energy'); onPage('within 0.015'); onPage('within 0.0000045');
});

test('level 2: Euler × (1 + h²) a step, semi-implicit keeps x² + v² − hxv, the wobble, the orders', () => {
	for (const s of [[1, 0], [0.3, 0.8], [-2, 1.5]]) assert.ok(Math.abs(E(euler(s, 0.1)) - 1.01 * E(s)) < 1e-12);
	assert.equal(fx(1.01 ** 63, 3), '1.872'); assert.equal(fx(1.01 ** 630, 1), '527.8');
	onPage('1.01⁶³ = 1.872'); onPage('1.01⁶³⁰ = 527.8');
	const Q = ([x, v]) => x * x + v * v - 0.1 * x * v;
	const path = run(semi, 500, 0.1, [0.3, 0.8]);
	assert.ok(path.every((s) => Math.abs(Q(s) - 0.706) < 1e-10)); onPage('0.7060000000 to ten decimal places');
	const swing = run(semi, 630).map(E);
	assert.deepEqual([fx(Math.min(...swing), 4), fx(Math.max(...swing), 4)], ['0.9524', '1.0526']);
	assert.deepEqual([fx(1 / 1.05, 4), fx(1 / 0.95, 4)], ['0.9524', '1.0526']); onPage('1 ÷ (1 + h/2) = 0.9524 and 1 ÷ (1 − h/2) = 1.0526');
	const errAt1 = (step, h) => Math.abs(run(step, Math.round(1 / h), h).at(-1)[0] - Math.cos(1));
	assert.deepEqual([fx(errAt1(euler, 0.1), 4), fx(errAt1(euler, 0.05), 4), fx(errAt1(euler, 0.1) / errAt1(euler, 0.05), 2)], ['0.0305', '0.0144', '2.12']);
	assert.equal(fx(errAt1(rk4s, 0.1) / errAt1(rk4s, 0.05), 1), '15.5');
	assert.equal(Number(errAt1(rk4s, 0.1).toPrecision(3)), 6.61e-7); assert.equal(Number(errAt1(rk4s, 0.05).toPrecision(3)), 4.26e-8);
	onPage('ratio of 2.12'); onPage('0.000000661 with h = 0.1, 0.0000000426'); onPage('a ratio of 15.5');
	// RK4's energy factor per step, exactly 1 − h⁶/72 + h⁸/576 for the spring
	for (const s of [[1, 0], [0.3, 0.8]]) assert.ok(Math.abs(E(rk4s(s, 0.1)) / E(s) - (1 - 0.1 ** 6 / 72 + 0.1 ** 8 / 576)) < 1e-14);
	assert.equal(Number((0.1 ** 6 / 72).toPrecision(3)), 1.39e-8); onPage('h⁶/72 is 0.0000000139');
});

// ---- the Double Pendulum ----
const wrap = (a) => a - 2 * Math.PI * Math.round(a / (2 * Math.PI));
const gapOf = (a, b) => Math.hypot(wrap(a[0] - b[0]), wrap(a[1] - b[1]));
const swing = (h, T, off = 0, step = rk4) => { let s = [START[0], START[1] + off, 0, 0]; const out = [s]; const n = Math.round(T / h); for (let i = 0; i < n; i++) out.push((s = step(s, h))); return out; };

test('the step: 21 steps of 1/5,040 s fill each 1/240 s sample exactly', () => {
	assert.equal(PER, 21); assert.ok(Math.abs(STEP - 1 / 5040) < 1e-18); assert.ok(Math.abs(PER * STEP - 1 / 240) < 1e-15);
	assert.equal(fx(21 * 2e-4 * 240, 3), '1.008'); onPage('the motion played 0.8% fast');
	assert.equal(fx((2.4 * 180) / Math.PI, 1), '137.5'); assert.equal(fx((2.0 * 180) / Math.PI, 1), '114.6'); onPage('2.4 rad = 137.5°');
	assert.equal(EPS.toExponential(2), '3.33e-10'); onPage('3.33 × 10⁻¹⁰ radians');
	assert.equal(25 * 5040 * 3 * 4, 1512000); onPage('1,512,000 evaluations');
});

test('the Double Pendulum: energy, parting times, order, arithmetic horizon', () => {
	const A = swing(STEP, 25), B = swing(STEP, 25, EPS), E0 = energy(A[0]);
	assert.equal(fx(E0, 3), '5.565'); onPage('5.565 joules'); onPage('5.565 J', walk);
	const dmax = A.reduce((m, s) => Math.max(m, Math.abs(energy(s) - E0)), 0);
	assert.ok(dmax < 1e-9); assert.equal(Number(dmax.toPrecision(2)), 9.2e-10); onPage('| RK4 (what the sketch uses) | 0.00000000092 J |');
	const first = (th) => (A.findIndex((s, i) => gapOf(s, B[i]) >= th) * STEP).toFixed(2);
	assert.deepEqual([first(1e-6), first(0.1), first(1)], ['2.89', '12.56', '14.61']);
	onPage('| at | 2.89 s | 12.56 s | 14.61 s |'); onPage('2.89 s, 12.56 s, 14.61 s', walk);
	assert.equal(fx(Math.log(0.1 / EPS) / 12.56, 2), '1.55'); assert.equal(fx(Math.exp(1.55), 1), '4.7'); onPage('e^(1.55 t)');
	const C = swing(STEP / 2, 25);
	const hz = A.findIndex((s, i) => gapOf(s, C[2 * i]) >= 0.1) * STEP;
	assert.equal(fx(hz, 1), '16.4'); onPage('parts from the sketch\'s run by 0.1 rad at 16.4 s');
	// order: error at 1 s against a run at an eighth of the step
	const at = (h) => swing(h, 1).at(-1), ref = at(STEP / 8);
	const errs = [8, 4, 2, 1].map((k) => gapOf(at(STEP * k), ref));
	assert.deepEqual(errs.map((e) => Number(e.toPrecision(3))), [2.69e-8, 1.74e-9, 1.11e-10, 7.04e-12]);
	assert.deepEqual([errs[0] / errs[1], errs[1] / errs[2], errs[2] / errs[3]].map((r) => fx(r, 1)), ['15.4', '15.7', '15.8']);
	onPage('| Error after 1 s (radians) | 0.0000000269 | 0.00000000174 | 0.000000000111 | 0.00000000000704 |');
	// the simpler methods on the same pendulum
	const eu = (s, h) => { const d = deriv(s); return s.map((x, i) => x + h * d[i]); };
	const se = (s, h) => { const d = deriv(s); const w1 = s[2] + h * d[2], w2 = s[3] + h * d[3]; return [s[0] + h * w1, s[1] + h * w2, w1, w2]; };
	const drift = (step) => { const R = swing(STEP, 25, 0, step); return [R.reduce((m, s) => Math.max(m, Math.abs(energy(s) - E0)), 0), energy(R.at(-1)) - E0]; };
	const [de, ds] = [drift(eu), drift(se)];
	assert.deepEqual([fx(de[0], 2), fx(ds[0], 2)], ['1.05', '0.95']); assert.ok(de[1] > 0 && ds[1] < 0);
	assert.equal(Math.round((de[0] / E0) * 100), 19);
	onPage('| Euler | 1.05 J (it gains 19% of its energy) |'); onPage('| Semi-implicit Euler | 0.95 J (it loses it) |');
});
