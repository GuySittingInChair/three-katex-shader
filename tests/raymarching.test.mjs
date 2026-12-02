// Ray marching (docs/wiki/raymarching.md, src/sketches/metaballs.js): the Metaballs shader translated line for line into JavaScript,
// every number the wiki page quotes worked out again and looked for on the page. The first test reads the shader's source, so if a
// constant in the sketch changes, this file says the translation no longer matches.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import sketch from '../src/sketches/metaballs.js';

const page = readFileSync(new URL('../docs/wiki/raymarching.md', import.meta.url), 'utf8');
const onPage = (text) => assert.ok(page.includes(text), `the page should say "${text}"`);
const r3 = (x) => Math.round(x * 1000) / 1000;

// ---- the shader, in JavaScript ----------------------------------------------------------------------------------------------------
const len = (v) => Math.hypot(...v), sub = (a, b) => a.map((x, i) => x - b[i]), add = (a, b) => a.map((x, i) => x + b[i]);
const mul = (a, s) => a.map((x) => x * s), norm = (v) => mul(v, 1 / len(v));
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), mix = (a, b, h) => a * (1 - h) + b * h;
const sdSphere = (p, c, r) => len(sub(p, c)) - r;
const smin = (a, b, k) => { const h = clamp(0.5 + 0.5 * (b - a) / k, 0, 1); return mix(b, a, h) - k * h * (1 - h); };
const ballPos = (t, f, ph, R) => mul([Math.cos(t * f + ph), Math.sin(t * f * 0.7 + ph), Math.sin(t * f * 1.3)], R);
const map = (p, t, k = 0.4) => smin(smin(smin(sdSphere(p, ballPos(t, 1, 0, 0.9), 0.55), sdSphere(p, ballPos(t, 1.3, 2.1, 0.9), 0.5), k),
	sdSphere(p, ballPos(t, 0.8, 4.2, 0.9), 0.45), k), sdSphere(p, ballPos(t, 1.6, 1.0, 0.7), 0.4), k);
function march(ro, rd, sdf) {
	let dist = 0;
	const trail = [];
	for (let i = 0; i < 90; i++) {
		const d = sdf(add(ro, mul(rd, dist)));
		trail.push(r3(d));
		if (d < 0.001) return { hit: true, steps: i + 1, dist, trail };
		dist += d;
		if (dist > 12) return { hit: false, steps: i + 1, dist, trail, why: 'far' };
	}
	return { hit: false, steps: 90, dist, trail, why: 'steps' };
}
const EYE = [0, 0, 4];
function frame(t, W = 192, H = 108) {
	const s = { n: W * H, hits: 0, capped: 0, total: 0, bins: [0, 0, 0, 0, 0], lo: Infinity, hi: 0 };
	for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
		const r = march(EYE, norm([((i + 0.5) / W - 0.5) * 2 * (W / H), ((j + 0.5) / H - 0.5) * 2, -1.6]), (p) => map(p, t));
		s.total += r.steps;
		if (r.hit) { s.hits++; s.lo = Math.min(s.lo, r.dist); s.hi = Math.max(s.hi, r.dist); } else if (r.why === 'steps') s.capped++;
		s.bins[r.steps <= 10 ? 0 : r.steps <= 20 ? 1 : r.steps <= 40 ? 2 : r.steps < 90 ? 3 : 4]++;
	}
	return s;
}

test('the translation matches the shader: its formulas and constants', () => {
	const src = sketch.fragmentShader.replace(/\s+/g, ' ');
	for (const piece of ['return length(p - center) - r;', 'float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);', 'return mix(b, a, h) - k * h * (1.0 - h);',
		'radius * vec3(cos(t * freq + phase), sin(t * freq * 0.7 + phase), sin(t * freq * 1.3))',
		'ballPos(t, 1.0, 0.0, 0.9)', 'ballPos(t, 1.3, 2.1, 0.9)', 'ballPos(t, 0.8, 4.2, 0.9)', 'ballPos(t, 1.6, 1.0, 0.7)',
		'sdSphere(p, p0, 0.55)', 'sdSphere(p, p1, 0.5)', 'sdSphere(p, p2, 0.45)', 'sdSphere(p, p3, 0.4)',
		'vec3 ro = vec3(0.0, 0.0, 4.0);', 'vec3 rd = normalize(vec3(uv, -1.6));', 'for (int i = 0; i < 90; i++)', 'if (d < 0.001) { hit = true; break; }',
		'if (dist > 12.0) break;', 'vec2 eps = vec2(0.001, 0.0);', 'color *= 1.0 - dist * 0.03;']) assert.ok(src.includes(piece), `metaballs.js should contain: ${piece}`);
	assert.equal(sketch.params.blend.value, 0.4);
});

test('level 1: four rays at one ball', () => {
	const ball = (p) => sdSphere(p, [0, 0, 0], 1);
	const rays = [[0, 0, -1], norm([0.2, 0, -1.6]), norm([0.4, 0, -1.6]), norm([0.5, 0, -1.6])].map((d) => march(EYE, d, ball));
	assert.deepEqual(rays.map((r) => [r.hit, r.steps, r3(r.dist)]), [[true, 2, 3], [true, 5, 3.101], [true, 17, 3.634], [false, 12, r3(rays[3].dist)]]);
	assert.deepEqual(rays[0].trail, [3, 0]);
	assert.deepEqual(rays[1].trail, [3, 0.089, 0.011, 0.001, 0]);
	assert.deepEqual(rays[2].trail.slice(0, 8), [3, 0.31, 0.125, 0.067, 0.041, 0.027, 0.018, 0.013]);
	assert.deepEqual(rays[3].trail.slice(0, 8), [3, 0.447, 0.25, 0.199, 0.196, 0.224, 0.292, 0.431]);
	assert.ok(rays[3].dist > 12);
	onPage('| Straight at the centre | 2 | 3, 0 | hit, after walking 3 |');
	onPage('| A little to the side | 5 | 3, 0.089, 0.011, 0.001, 0 | hit, after walking 3.101 |');
	onPage('| Grazing the edge | 17 | 3, 0.31, 0.125, 0.067, 0.041, 0.027, 0.018, 0.013, … | hit, after walking 3.634 |');
	onPage('| Narrowly missing | 12 | 3, 0.447, 0.25, 0.199, 0.196, 0.224, 0.292, 0.431, … | missed: walked past 12 |');
	// closest pass of each ray to the centre: the eye is on the axis, so it is 4 × sin(angle off the axis)
	const pass = (d) => r3(4 * Math.hypot(d[0], d[1]));
	assert.equal(pass(norm([0.4, 0, -1.6])), 0.97); onPage('It comes within 0.97 of the centre');
	assert.equal(pass(norm([0.5, 0, -1.6])), 1.193); onPage("closest pass is 1.193 from the centre, 0.193 outside");
	assert.equal(1920 * 1080, 2073600); onPage('2,073,600 rays');
});

test('level 2: the smooth minimum table, and how far from a true distance the blend is', () => {
	const rows = [[0, 0.5], [0, 0.4], [0, 0.2], [0.3, 0.1], [1, 1], [0, 0]].map(([a, b]) => r3(smin(a, b, 0.4)));
	assert.deepEqual(rows, [0, 0, -0.025, 0.075, 0.9, -0.1]);
	for (const row of ['| 0 | 0.5 | 0 | 0 |', '| 0 | 0.4 | 0 | 0 |', '| 0 | 0.2 | 0 | −0.025 |', '| 0.3 | 0.1 | 0.1 | 0.075 |', '| 1 | 1 | 1 | 0.9 |', '| 0 | 0 | 0 | −0.1 |']) onPage(row);
	// smin never exceeds min, for any a, b
	for (let a = -1; a <= 1; a += 0.05) for (let b = -1; b <= 1; b += 0.05) assert.ok(smin(a, b, 0.4) <= Math.min(a, b) + 1e-12);
	// the slope of the field (its gradient's length): 1 for a true distance, less between the blended balls
	const e = 0.001, grad = (f, p) => len([0, 1, 2].map((k) => { const a = [...p], b = [...p]; a[k] += e; b[k] -= e; return (f(a) - f(b)) / (2 * e); }));
	assert.equal(r3(grad((p) => sdSphere(p, [0, 0, 0], 1), [0.3, 1.2, 0.5])), 1); onPage('(measured on the ball: 1.000)');
	assert.equal(r3(grad((p) => map(p, 0), [0.45, 0.4, 0.2])), 0.696); onPage('field changes by 0.696');
});

test('level 3: the cost of real frames, at times 0 and 5', () => {
	const a = frame(0), b = frame(5);
	assert.equal(a.n, 20736);
	assert.deepEqual([r3(a.hits / a.n), r3(b.hits / b.n)], [0.069, 0.057]); onPage('| Rays that hit a blob | 6.9% | 5.7% |');
	assert.deepEqual([(a.total / a.n).toFixed(2), (b.total / b.n).toFixed(2)], ['6.30', '6.63']); onPage('| Average steps per ray | 6.30 | 6.63 |');
	assert.deepEqual([a.capped, b.capped], [1, 2]); onPage('| Rays that used all 90 steps | 1 | 2 |');
	assert.deepEqual(a.bins, [19319, 1217, 174, 25, 1]); onPage('| Rays | 19,319 | 1,217 | 174 | 25 | 1 |');
	assert.equal(Math.round((1 - a.hits / a.n) * 100), 93); onPage('93% of the rays miss');
	assert.equal(Math.round(2073600 * 6.3 / 1e6), 13); onPage('about 13 million calls');
	const lo = Math.min(a.lo, b.lo), hi = Math.max(a.hi, b.hi);
	assert.deepEqual([lo.toFixed(2), hi.toFixed(2), (lo * 3).toFixed(1), (hi * 3).toFixed(1)], ['2.83', '4.81', '8.5', '14.4']);
	onPage('between 2.83 and 4.81, so the balls dim by between 8.5% and 14.4%');
});

test('level 4: the field of view and how far the balls reach', () => {
	const deg = (x) => (x * 180) / Math.PI;
	assert.equal(Math.round(deg(2 * Math.atan(1 / 1.6))), 64); onPage('64° from top to bottom');
	assert.equal(Math.round(deg(2 * Math.atan(16 / 9 / 1.6))), 96); onPage('96° from side to side');
	assert.equal(Math.round(deg(2 * Math.atan(1 / 3.2))), 35); onPage('about 35°');
	assert.equal(r3(0.9 * Math.sqrt(3)), 1.559); onPage('up to 1.56 from the centre');
	assert.equal(Math.round((0.9 * Math.sqrt(3) + 0.55) * 10) / 10, 2.1); onPage('about\n  2.1 from it');
});
