// Lyapunov Exponents (src/sketches/lyapunovExponents.js): every number the sketch and its wiki pages quote is checked here, against exact
// answers where there are any (the logistic map at r = 2.8, 3.2, 4; the Lorenz exponents' sum) and against a second, independent method
// where there are not (two neighbours kept a small distance apart by pulling them back, versus averaging the slope).
import test from 'node:test';
import assert from 'node:assert/strict';
import sketch, {
	logistic, slope, lyapunovMap, exactChaotic, exactSteady, exactTwoCycle, pairs, rate, stretchRun, sweepData, R_CHAOS,
	SIGMA, RHO, BETA, lorenzStep, onAttractor, spreadOf, ball, cloudStats, cloudFilm, horizon, horizonData, HORIZON_KS, lorenzSpectrum,
	LORENZ_L1, LORENZ_L3, sci,
} from '../src/sketches/lyapunovExponents.js';
import { rng } from '../src/lib/stage2d.js';

const close = (a, b, tol, msg = '') => assert.ok(Math.abs(a - b) <= tol, `${msg} ${a} vs ${b} (tolerance ${tol})`);

// ---- the logistic map ----------------------------------------------------------------------------------------------------
test('logistic map: λ at r = 2.8, 3.2 and 4 matches the exact values ln 0.8, ½ ln 0.16 and ln 2', () => {
	close(exactSteady(2.8), Math.log(0.8), 1e-15);                  // steady value 1 − 1/r has slope 2 − r = −0.8
	close(exactTwoCycle(3.2), 0.5 * Math.log(0.16), 1e-12);          // 4 + 2r − r² = 0.16 at r = 3.2
	close(lyapunovMap(2.8), exactSteady(2.8), 1e-5);
	close(lyapunovMap(3.2), exactTwoCycle(3.2), 1e-5);
	close(lyapunovMap(4, 1e6), exactChaotic, 2e-3);                  // ln 2 = 0.6931…, from a million steps of one orbit
	close(lyapunovMap(2.5), Math.log(0.5), 1e-5);
	assert.equal(slope(4, 0.5), 0);                                  // the slope vanishes at the top of the hill
	close(logistic(4, 0.25), 0.75, 1e-15);
});
test('the two-cycle formula is right: the cycle values really have slope product 4 + 2r − r²', () => {
	const r = 3.2; let x = 0.3; for (let i = 0; i < 2000; i++) x = logistic(r, x);
	const y = logistic(r, x);
	close(slope(r, x) * slope(r, y), 4 + 2 * r - r * r, 1e-9);
	close(logistic(r, y), x, 1e-9);                                  // it really is a cycle of length 2
});
test('r = 4: a second method agrees: two neighbours pulled back to 1e-9 apart after every step, averaging the stretch', () => {
	let x = 0.3, y = x + 1e-9, sum = 0; const N = 1e6, d0 = 1e-9;
	for (let i = 0; i < 1000; i++) x = logistic(4, x); y = x + d0;
	for (let i = 0; i < N; i++) {
		x = logistic(4, x); y = logistic(4, y);
		const d = y - x; sum += Math.log(Math.abs(d) / d0);
		y = x + d0 * Math.sign(d || 1);
	}
	close(sum / N, Math.LN2, 5e-3);
});
test('period-3 window: λ at r = 3.83 is negative, and equals (1/3) ln of the slope product round the 3-cycle', () => {
	const r = 3.83; let x = 0.3; for (let i = 0; i < 5000; i++) x = logistic(r, x);
	const cyc = [x, logistic(r, x), logistic(r, logistic(r, x))];
	close(logistic(r, cyc[2]), x, 1e-9, 'a 3-cycle');
	assert.ok(new Set(cyc.map((v) => v.toFixed(6))).size === 3);
	const l = (Math.log(Math.abs(slope(r, cyc[0]))) + Math.log(Math.abs(slope(r, cyc[1]))) + Math.log(Math.abs(slope(r, cyc[2])))) / 3;
	close(lyapunovMap(r), l, 1e-6);                                  // (24000 steps is a whole number of 3-cycles, so no part-cycle is left over)
	assert.ok(l < -0.3 && l > -0.45, `λ(3.83) = ${l}`);
	close(1 + Math.sqrt(8), 3.8284, 5e-5);                           // where the 3-window opens
	assert.ok(lyapunovMap(3.9) > 0.4 && lyapunovMap(3.9) < 0.6);
});
test('r = 4 exactly: x_n = sin²(2ⁿ·a) when x_0 = sin²(a), so the angle doubles every step and λ = ln 2', () => {
	for (const a of [0.3, 0.7, 1.1]) {
		let x = Math.sin(a) ** 2;
		for (let n = 1; n <= 12; n++) { x = logistic(4, x); close(x, Math.sin(2 ** n * a) ** 2, 1e-9 * 2 ** n, `a = ${a}, n = ${n}`); }
	}
	// a start 1e-6 off in angle is 1e-6 · 2ⁿ off at step n: the gap doubles exactly, until it is the size of the interval
	close(Math.log(2 ** 10), 10 * Math.LN2, 1e-12);
});
test('the period doublings: r = 3 (slope −1 at the steady value), 1 + √6 = 3.4495, about 3.5441, piling up at 3.5699 (Feigenbaum ratio 4.669)', () => {
	close(2 - 3, -1, 0);                                               // slope at x* = 1 − 1/r is 2 − r: −1 at r = 3
	close(4 + 2 * (1 + Math.sqrt(6)) - (1 + Math.sqrt(6)) ** 2, -1, 1e-12);   // two-cycle slope product −1 at r = 1 + √6
	// the 4-cycle's multiplier (product of the slopes round the cycle), with the cycle point polished by Newton's method
	const cycleMultiplier = (r, p) => {
		let x = 0.3; for (let i = 0; i < 4000; i++) x = logistic(r, x);
		for (let it = 0; it < 50; it++) {
			let y = x, D = 1; for (let i = 0; i < p; i++) { D *= slope(r, y); y = logistic(r, y); }
			x -= (y - x) / (D - 1);
		}
		let m = 1, y = x; for (let i = 0; i < p; i++) { m *= slope(r, y); y = logistic(r, y); }
		close(y, x, 1e-10, `a ${p}-cycle at r = ${r}`);
		return m;
	};
	let lo = 3.5, hi = 3.545;                                          // the 4-cycle's multiplier runs from 0 (at r ≈ 3.4986) down to −1
	for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; if (cycleMultiplier(mid, 4) > -1) lo = mid; else hi = mid; }
	const r1 = 3, r2 = 1 + Math.sqrt(6), r3 = lo, delta = 4.669201609;
	close(r3 + (r3 - r2) / (delta - 1), R_CHAOS, 2e-4, 'extrapolating the pile-up');
	assert.ok((r2 - r1) / (r3 - r2) > 4.5 && (r2 - r1) / (r3 - r2) < 4.9);     // each interval about 4.7 times shorter
});
test('chaos begins near r = 3.57: λ < 0 before, ≈ 0 at the edge, > 0 after; dives at r = 2 and 1 + √5', () => {
	assert.ok(lyapunovMap(3.55) < -0.05, String(lyapunovMap(3.55)));
	close(lyapunovMap(R_CHAOS, 200000), 0, 0.02);
	assert.ok(lyapunovMap(3.6) > 0.1, String(lyapunovMap(3.6)));
	assert.ok(lyapunovMap(2, 2000) < -10);                           // x* = 1/2, slope exactly 0
	assert.ok(lyapunovMap(1 + Math.sqrt(5), 2000) < -5);             // the superstable two-cycle
	close(R_CHAOS, 3.5699456, 1e-7);
	for (const r of [2.6, 2.8, 2.95, 3.1, 3.3, 3.4]) assert.ok(lyapunovMap(r) < 0, `r = ${r}`);
});
test('the curve in the sketch is the same function: every sweep point equals lyapunovMap, and the strip stays inside 0..1', () => {
	const { curve, strip } = sweepData();
	assert.equal(curve.length, 601); close(curve[0].r, 2.5, 1e-12); close(curve[600].r, 4, 1e-12);
	for (const i of [0, 100, 300, 450, 600]) close(curve[i].l, lyapunovMap(curve[i].r, 3000, 500), 1e-12);
	assert.ok(curve.every(({ l }) => Number.isFinite(l)));
	assert.ok(curve.filter(({ r }) => r > 3.7).filter(({ l }) => l > 0).length > 0.7 * curve.filter(({ r }) => r > 3.7).length);
	assert.ok(strip.every(({ pts }) => pts.every((v) => v >= 0 && v <= 1)));
});
test('60 pairs of neighbours: the average gap grows by e^(ln 2) a step at r = 4 and shrinks by 0.8 a step at r = 2.8', () => {
	const A = pairs(4, 1e-4, 60, 30), B = pairs(2.8, 1e-4, 60, 30);
	close(A.mean[0], Math.log(1e-4), 1e-6);
	close(rate(A.mean, 0, 8), Math.LN2, 0.02);                       // the window the sketch uses: 0 … 8 (measured 0.688)
	close(rate(B.mean, 10, 20), Math.log(0.8), 0.01);                // 10 … 20
	assert.ok(A.mean[8] < Math.log(0.05), 'still well below 1 at step 8, so not yet saturated');
	assert.ok(A.mean[20] > Math.log(0.05) && A.mean[30] < Math.log(1), 'and saturated (a gap cannot pass the size of the interval)');
	assert.ok(A.lines.every((l) => l.every(Number.isFinite)) && B.lines.every((l) => l.every(Number.isFinite)));
	assert.equal(A.lines.length, 60);
	// "after about 13 steps the gap is as big as the picture": 1e-4 × 2^n = 1 at n = log2(1e4)
	close(Math.log2(1e4), 13.29, 0.01);
});
test('the pairs method does not depend much on the starting gap, and with many pairs it is ln 2 almost exactly', () => {
	for (const d0 of [1e-4, 1e-6, 1e-8]) close(rate(pairs(4, d0, 60, 12).mean, 0, 8), Math.LN2, 0.04, `d0 = ${d0}`);    // measured 0.688, 0.685, 0.676
	close(rate(pairs(4, 1e-8, 5000, 12).mean, 0, 8), Math.LN2, 0.005);
	// the evenly spaced starts it replaced: some pairs land exactly on x = 1/2 after 3 steps (slope 0), and the answer drifts with d0
	const even = (d0) => { const mean = new Array(9).fill(0); for (let i = 0; i < 60; i++) { let x = Math.sin((Math.PI / 2) * ((i + 0.5) / 60)) ** 2, y = x < 0.5 ? x + d0 : x - d0; for (let n = 0; n <= 8; n++) { mean[n] += Math.log(Math.max(Math.abs(y - x), 1e-17)) / 60; x = logistic(4, x); y = logistic(4, y); } } return rate(mean, 0, 8); };
	assert.ok(even(1e-4) - even(1e-10) > 0.1, 'the evenly spaced version drifts');
});
test('the stretch view: running average of ln|slope| heads for λ', () => {
	const a = stretchRun(3.2, 0.2, 80), b = stretchRun(2.8, 0.2, 80), c = stretchRun(4, 0.2, 80);
	close(a.avg[79], exactTwoCycle(3.2), 0.02);
	close(b.avg[79], exactSteady(2.8), 0.02);
	// (from a start that is not on the cycle, r = 3.83 takes more than 300 steps to settle, which is why the sketch shows r = 2.8 and 3.2 here)
	assert.ok(stretchRun(3.83, 0.2, 80).avg[79] > lyapunovMap(3.83) + 0.1);
	assert.ok(Math.abs(c.avg[79] - Math.LN2) < 0.25, `r = 4 after 80 steps: ${c.avg[79]}`);   // one short orbit wobbles; it is the long run that is ln 2
	close(a.avg[79], a.ls.reduce((s, v) => s + v, 0) / 80, 1e-12);
	assert.equal(a.xs.length, 81); assert.equal(a.ls.length, 80);
	close(Math.exp(a.ls[0]), Math.abs(slope(3.2, 0.2)), 1e-12);
});

// ---- the Lorenz system -----------------------------------------------------------------------------------------------------
test('Lorenz: the three fixed points do not move; RK4 is accurate (halving the step changes 1 time unit by under 1e-4)', () => {
	const c = Math.sqrt(BETA * (RHO - 1));
	for (const p of [[0, 0, 0], [c, c, RHO - 1], [-c, -c, RHO - 1]]) { const q = lorenzStep(p.slice(), 0.01); for (let i = 0; i < 3; i++) close(q[i], p[i], 1e-12); }
	const a = [1, 1, 1], b = [1, 1, 1];
	for (let i = 0; i < 100; i++) lorenzStep(a, 0.01);
	for (let i = 0; i < 200; i++) lorenzStep(b, 0.005);
	for (let i = 0; i < 3; i++) close(a[i], b[i], 1e-4);          // measured: 4.5e-5 (chaos magnifies small steps; dt = 0.02 is used for statistics only)
	assert.deepEqual([SIGMA, RHO], [10, 28]); close(BETA, 8 / 3, 1e-15);
});
test('Lorenz: the butterfly is bounded, so a gap cannot grow forever (x within ±25, z within 0..55)', () => {
	const s = onAttractor(); let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
	for (let i = 0; i < 20000; i++) { lorenzStep(s, 0.02); for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], s[k]); hi[k] = Math.max(hi[k], s[k]); } }
	assert.ok(lo[0] > -25 && hi[0] < 25 && lo[2] > 0 && hi[2] < 55, `${lo} ${hi}`);
});
test('Lorenz: all three Lyapunov exponents. About +0.9, 0 and −14.57, and they add up to −(σ + 1 + β) = −13.667', () => {
	const [l1, l2, l3] = lorenzSpectrum(2000, 0.01, 10);
	close(l1, LORENZ_L1, 0.02, 'λ1');            // longer runs: 0.902 (T = 1000), 0.908 (T = 20000); the sketch says "about 0.9" / 0.906
	close(l2, 0, 0.02, 'λ2');                    // motion along the path neither grows nor shrinks
	close(l3, LORENZ_L3, 0.05, 'λ3');
	close(l1 + l2 + l3, -(SIGMA + 1 + BETA), 0.01, 'sum');   // the volume shrinks at the rate −(σ + 1 + β): an exact identity
	close(SIGMA + 1 + BETA, 13.6667, 1e-4);
});
test('Lorenz: a second method for λ1. Two neighbours 1e-8 apart, pulled back to 1e-8 every 0.2 time units', () => {
	const a = onAttractor(), d0 = 1e-8; let b = [a[0] + d0, a[1], a[2]], sum = 0; const dt = 0.01, T = 2000;
	for (let i = 1; i <= T / dt; i++) {
		lorenzStep(a, dt); lorenzStep(b, dt);
		if (i % 20 === 0) { const d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); sum += Math.log(d / d0); b = a.map((v, k) => v + ((b[k] - v) * d0) / d); }
	}
	close(sum / T, LORENZ_L1, 0.02);
});
test('cloud of futures: 16 clouds start 0.0002 wide; their average size grows at about λ1 and then saturates at the size of the butterfly', () => {
	const st = cloudStats();
	assert.equal(st.lines.length, 16); assert.equal(st.mean.length, 21);
	close(st.mean[0], Math.log(1e-4 * Math.sqrt(3 / 5)), 0.15, 'a ball of radius r0 has RMS size r0·√(3/5)');
	for (const [a, b] of [[0, 6], [1, 8], [2, 10], [0, 10]]) { const k = rate(st.mean, a, b); assert.ok(k > 0.7 && k < 1.05, `window ${a}–${b}: ${k}`); }
	assert.ok(st.mean[20] > Math.log(5) && st.mean[20] < Math.log(25), `saturation size ${Math.exp(st.mean[20])}`);
	assert.ok(st.lines.every((l) => l.every(Number.isFinite)));
	const fine = cloudStats({ dt: 0.01, C: 8 });                     // a smaller step gives the same story
	{ const k = rate(fine.mean, 0, 10); assert.ok(k > 0.7 && k < 1.05, `dt = 0.01: ${k}`); }
});
test('cloud film: 150 points, a frame every 0.04, spread starts at r0·√(3/5), and the sizes follow the cloud', () => {
	const f = cloudFilm();
	assert.equal(f.frames.length, 501); assert.equal(f.frames[0].length, 150); close(f.dtFrame, 0.04, 1e-12);
	close(f.size[0], 1e-4 * Math.sqrt(3 / 5), 1e-5 * 1.5);
	close(f.size[250], spreadOf(f.frames[250]), 1e-12);
	assert.ok(f.size[500] > 3 && f.size[500] < 30);
	// the points keep their order: the colour each point carries (its starting x offset) stays with it
	assert.equal(f.off.length, 150); assert.ok(f.off.every((v) => Math.abs(v) <= 1));
	const rnd = rng(1), P = ball([0, 0, 0], 500, 2, rnd);
	assert.ok(P.every((p) => Math.hypot(...p) <= 2 + 1e-12));
	close(spreadOf(P), 2 * Math.sqrt(3 / 5), 0.1);
});
test('how far ahead: the time until a gap of δ₀ reaches 1 follows ln(1/δ₀) / λ1 to within about 2 time units; each ×100 buys about 5', () => {
	const rows = horizonData();
	assert.deepEqual(rows.map((r) => r.k), HORIZON_KS);
	rows.forEach((r, i) => {
		close(r.measured, r.formula, 2.5, `δ₀ = 1e-${r.k}`);
		if (i) assert.ok(r.measured > rows[i - 1].measured);
	});
	const steps = rows.slice(1).map((r, i) => r.measured - rows[i].measured);
	for (const d of steps) assert.ok(d > 4 && d < 6.3, `step ${d}`);
	close(steps.reduce((s, v) => s + v, 0) / steps.length, Math.log(100) / LORENZ_L1, 0.5);
	close(Math.LN10 / LORENZ_L1, 2.54, 0.01); close(1 / LORENZ_L1, 1.104, 0.001);
	close(horizon(1e-6, { starts: 10 }), rows[2].measured, 1.5);     // another set of places on the butterfly gives about the same
});

// ---- small things ------------------------------------------------------------------------------------------------------------
test('sci() writes sizes in plain words', () => {
	assert.equal(sci(0.013), '0.013'); assert.equal(sci(0.58), '0.58'); assert.equal(sci(93), '93'); assert.equal(sci(8e-5), '8×10⁻⁵');
	assert.equal(sci(1e-4), '1×10⁻⁴'); assert.equal(sci(0.00096), '1×10⁻³'); assert.equal(sci(0), '0'); assert.equal(sci(19.4), '19');
});
test('the sketch: five views of 24 s each, pinned by "show"; "knob" pins r', () => {
	assert.equal(sketch.motion(0, {}).view, 0); assert.equal(sketch.motion(24, {}).view, 1); assert.equal(sketch.motion(24 * 5, {}).view, 0);
	assert.equal(sketch.motion(100, { show: 3 }).view, 2);
	close(sketch.motion(1, { knob: 4 }).pin, 3.83, 1e-12); assert.equal(sketch.motion(1, { knob: 0 }).pin, 0);
	assert.equal(sketch.params.show.max, 5); assert.equal(sketch.params.knob.options.length, 7);
	const hl = (v, d = 3) => `<${Number(v).toFixed(d)}>`;
	const tex = sketch.latex({}, hl);
	assert.ok(typeof tex === 'string' && tex.includes('\\lambda'));
	assert.equal(sketch.category, 'Chaos'); assert.ok(sketch.tags.includes('lyapunov exponent'));
});
