// Neural networks (docs/wiki/neural-networks.md, src/lib/tinyNet.js, src/sketches/neuralSpirals.js): the hand-worked network,
// backpropagation against direct measurement, Adam's first step, and training runs of the real 337-number network from the
// sketch's own starting seeds, all worked out again and looked for on the pages.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createNet, forward, trainStep, twoSpirals, accuracy } from '../src/lib/tinyNet.js';

const page = readFileSync(new URL('../docs/wiki/neural-networks.md', import.meta.url), 'utf8');
const walk = readFileSync(new URL('../docs/wiki/sketches/neuralSpirals.md', import.meta.url), 'utf8');
const onPage = (text, p = page) => assert.ok(p.includes(text), `the page should say "${text}"`);
const r = (x, d = 4) => Number(x.toFixed(d));
const sig = (z) => 1 / (1 + Math.exp(-z));
const POINTS = twoSpirals();

test('level 1: one neuron, and the four-number network forwards, backwards and nudged', () => {
	assert.equal(r(Math.tanh(1.5 * 0.5 + -2 * -0.2 + 0.25)), 0.8854); onPage('tanh(1.4) = 0.8854');
	const fwd = ([w1, b1, w2, b2]) => { const a = w1 + b1, h = Math.tanh(a), z = w2 * h + b2, yh = sig(z); return { a, h, z, yh, L: -Math.log(yh) }; };
	const p = [0.5, 0, -1, 0.2], F = fwd(p);
	assert.deepEqual([F.a, r(F.h), r(F.z), r(F.yh), r(F.L)], [0.5, 0.4621, -0.2621, 0.4348, 0.8328]);
	for (const row of ['| hidden neuron | h = tanh(a) | 0.4621 |', '| output total | z = w₂ × h + b₂ = −1 × 0.4621 + 0.2 | −0.2621 |', '| answer | ŷ = σ(z) | 0.4348 |', '| loss | −ln(ŷ) | 0.8328 |']) onPage(row);
	const dz = F.yh - 1, dw2 = dz * F.h, dh = dz * p[2], da = dh * (1 - F.h ** 2);
	assert.deepEqual([r(dz), r(dw2), r(dh), r(1 - F.h ** 2), r(da)], [-0.5652, -0.2612, 0.5652, 0.7864, 0.4445]);
	onPage('| slope for w₂ | dz × h | −0.2612 |'); onPage('| through tanh | da = dh × (1 − h²) = 0.5652 × 0.7864 | 0.4445 |');
	// the direct measurement of the same slopes
	const e = 1e-6, num = (k) => { const a = [...p], b = [...p]; a[k] += e; b[k] -= e; return (fwd(a).L - fwd(b).L) / (2 * e); };
	assert.equal(r(num(0)), 0.4445); assert.equal(r(num(2)), -0.2612);
	let q = [p[0] - 0.5 * da, p[1] - 0.5 * da, p[2] - 0.5 * dw2, p[3] - 0.5 * dz];
	assert.deepEqual(q.map((x) => r(x)), [0.2778, -0.2222, -0.8694, 0.4826]); assert.deepEqual([r(fwd(q).yh), r(fwd(q).L)], [0.6069, 0.4994]);
	onPage('ŷ = 0.6069, loss 0.4994');
	const out = {};
	for (let s = 2; s <= 20; s++) { const G = fwd(q), d = G.yh - 1, a = d * q[2] * (1 - G.h ** 2); q = [q[0] - 0.5 * a, q[1] - 0.5 * a, q[2] - 0.5 * d * G.h, q[3] - 0.5 * d]; if (s === 5 || s === 20) out[s] = [r(fwd(q).yh), r(fwd(q).L)]; }
	assert.deepEqual(out, { 5: [0.8433, 0.1704], 20: [0.9522, 0.049] }); onPage('it says 84% (loss 0.1704); after 20, 95% (loss 0.049)');
});

test('level 2: backpropagation in tinyNet.js agrees with the direct measurement; Adam\'s first step', () => {
	const net = createNet(16, 3), H = 16;
	assert.equal(net.params.reduce((s, k) => s + net[k].length, 0), 337);
	const lossOf = () => POINTS.reduce((s, p) => { const y = forward(net, p.x, p.y); return s - (p.c ? Math.log(y + 1e-12) : Math.log(1 - y + 1e-12)); }, 0) / POINTS.length;
	// the gradient, computed line for line as trainStep computes it (trainStep applies it at once, through Adam)
	const g = { W1: new Float64Array(2 * H), W2: new Float64Array(H * H), w3: new Float64Array(H) };
	const keep = { h1: new Float64Array(H), h2: new Float64Array(H) }, d2 = new Float64Array(H), d1 = new Float64Array(H);
	for (const p of POINTS) {
		const dz = forward(net, p.x, p.y, keep) - p.c;
		for (let i = 0; i < H; i++) { g.w3[i] += dz * keep.h2[i]; d2[i] = dz * net.w3[i] * (1 - keep.h2[i] ** 2); }
		d1.fill(0);
		for (let i = 0; i < H; i++) for (let j = 0; j < H; j++) { g.W2[i * H + j] += d2[i] * keep.h1[j]; d1[j] += d2[i] * net.W2[i * H + j]; }
		for (let j = 0; j < H; j++) { const d = d1[j] * (1 - keep.h1[j] ** 2); g.W1[2 * j] += d * p.x; g.W1[2 * j + 1] += d * p.y; }
	}
	for (const [k, i] of [['W1', 0], ['W1', 7], ['W2', 17], ['w3', 5]]) {
		const e = 1e-6, w = net[k][i];
		net[k][i] = w + e; const a = lossOf(); net[k][i] = w - e; const b = lossOf(); net[k][i] = w;
		assert.equal(Number((g[k][i] / POINTS.length).toPrecision(6)), Number(((a - b) / (2 * e)).toPrecision(6)), `${k}[${i}]`);
	}
	assert.equal(Number((g.W1[0] / POINTS.length).toPrecision(6)), -0.00211129); onPage('−0.00211129');
	const m = (0.1 * 0.3) / 0.1, v = (0.001 * 0.09) / 0.001;
	assert.ok(Math.abs(m / Math.sqrt(v) - 1) < 1e-12); onPage('the step is the learning rate × 0.3 ÷ √0.09 =\nexactly 1 learning rate');
	// tinyNet's Adam: after one step from fresh moments, every weight with a non-zero slope has moved by the learning rate
	const n2 = createNet(16, 3), before = Float64Array.from(n2.W2);
	trainStep(n2, POINTS, 0.02);
	const moved = [...n2.W2].map((w, i) => Math.abs(w - before[i])).filter((d) => d > 1e-6);
	assert.ok(moved.length > 200 && moved.every((d) => Math.abs(d - 0.02) < 2e-4));   // within 1%: the 1e-8 in the denominator trims the smallest slopes
});

test('level 3: five episodes from the sketch\'s seeds, unseen points, size and learning rate', () => {
	const fresh = twoSpirals(100, 1.6, 99);
	const rows = [11, 12, 13, 14, 15].map((seed) => {
		const net = createNet(16, seed), L = {};
		let first = null;
		for (let s = 1; s <= 1000; s++) { const l = trainStep(net, POINTS, 0.02); if ([1, 100, 300, 1000].includes(s)) L[s] = r(l, 3); if (first == null && accuracy(net, POINTS) === 1) first = s; }
		assert.equal(accuracy(net, fresh), 1, `seed ${seed} on unseen points`);
		return [seed, L[1], L[100], L[300], L[1000], first];
	});
	assert.deepEqual(rows, [[11, 0.682, 0.615, 0.061, 0.002, 334], [12, 0.711, 0.644, 0.374, 0.003, 480], [13, 0.722, 0.609, 0.017, 0.001, 219], [14, 0.666, 0.538, 0.092, 0.002, 388], [15, 0.693, 0.594, 0.05, 0.002, 322]]);
	for (const [s, a, b, c, d, f] of rows) onPage(`| ${s} | ${a} | ${b} | ${c} | ${d} | ${f} |`);
	onPage('between step 219 and 480: 11 to 24 seconds'); onPage('220 to 480 steps', walk);
	const small = [11, 12, 13].map((sd) => { const n = createNet(2, sd); for (let s = 0; s < 3000; s++) trainStep(n, POINTS, 0.02); return accuracy(n, POINTS); });
	assert.deepEqual(small, [0.63, 0.565, 0.485]); onPage('48.5% to 63% right');
	const firstAll = (lr, seeds) => seeds.map((sd) => { const n = createNet(16, sd); for (let s = 1; s <= 4000; s++) { trainStep(n, POINTS, lr); if (accuracy(n, POINTS) === 1) return s; } return null; });
	assert.deepEqual(firstAll(0.1, [11, 12, 13, 14, 15]), [77, 115, 123, 111, 133]); onPage('at 0.1, every point right after 77 to 133 steps');
	assert.deepEqual(firstAll(0.002, [11, 12, 13, 14, 15]), [1401, 1440, 1358, 1009, 1383]); onPage('at 0.002, 1,009 to 1,440');
	onPage('77 to 123 steps', walk);
	assert.equal(2 * 16 + 16 * 16 + 16, 304); assert.equal(72 * 72 * 304, 1575936); onPage('about 1.6\nmillion multiplications');
});
