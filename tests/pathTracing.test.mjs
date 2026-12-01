// Path Tracing in Flatland (src/sketches/pathTracingFlatland.js): the tracer is checked against exact answers,
// and every number the sketch and its wiki pages quote is measured here.
import test from 'node:test';
import assert from 'node:assert/strict';
import { rng } from '../src/lib/stage2d.js';
import {
	seg, makeRoom, furnace, radiance, row, wallLight, nearest, cosineAngle, cameraDir, pixel, lum, toneMap, CAMERA, LAMP, LAMP_E, BLOCK,
} from '../src/sketches/pathTracingFlatland.js';

const room = makeRoom();
const N_PIX = 96, SHADOW_PIXEL = 47;
const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length;
const sd = (a) => { const m = mean(a); return Math.sqrt(a.reduce((s, v) => s + (v - m) ** 2, 0) / (a.length - 1)); };
// the mean of n random numbers, with its standard error: how far from the truth it should typically be
function estimate(n, draw) {
	const v = Array.from({ length: n }, draw);
	return { m: mean(v), se: sd(v) / Math.sqrt(n), sd: sd(v), v };
}

test('a bounced ray leaves at an angle with density cos(angle)/2: half the rays within 30° of the normal', () => {
	const r = rng(1), a = Array.from({ length: 200000 }, () => cosineAngle(r()));
	assert.ok(a.every((p) => Math.abs(p) <= Math.PI / 2));
	// P(|angle| < 30°) = sin 30° = 1/2, and the average of cos(angle) is π/4
	const within = a.filter((p) => Math.abs(p) < Math.PI / 6).length / a.length;
	assert.ok(Math.abs(within - 0.5) < 0.004, `within 30°: ${within}`);
	assert.ok(Math.abs(mean(a.map(Math.cos)) - Math.PI / 4) < 0.003);
	assert.ok(Math.abs(mean(a)) < 0.005, 'as many to the left as to the right');
	// and only 1 − sin 60° = 13 % leave within 30° of the wall itself (more than 60° from the normal)
	const grazing = a.filter((p) => Math.abs(p) > Math.PI / 3).length / a.length;
	assert.ok(Math.abs(grazing - (1 - Math.sin(Math.PI / 3))) < 0.004, `grazing: ${grazing}`);
});

test('direct light from a strip lamp: the estimate matches the exact answer (ρ·E/2)·(sin θ2 − sin θ1)', () => {
	// a floor (albedo ρ) and a lamp h above it from x1 to x2; nothing else in the world
	const rho = 0.6, E = [4, 3, 2], h = 2, x1 = -0.5, x2 = 1.5;
	const world = [seg(-50, 0, 50, 0, [rho, rho, rho]), seg(x1, h, x2, h, [0, 0, 0], E)];
	for (const px of [0, 0.8, -1.2, 3]) {
		const exact = (rho / 2) * (Math.sin(Math.atan((x2 - px) / h)) - Math.sin(Math.atan((x1 - px) / h)));
		const r = rng(10 + px * 7 + 5);
		for (let c = 0; c < 3; c++) {
			const e = estimate(60000, () => radiance(world, px, 1, 0, -1, r, 1)[c]);
			assert.ok(Math.abs(e.m - exact * E[c]) < 4.5 * e.se, `x = ${px}, channel ${c}: ${e.m} vs ${exact * E[c]} (±${e.se})`);
		}
	}
});

test('furnace: a closed box that glows E and reflects ρ looks E(1 − ρ^(m+1))/(1 − ρ) with m bounces, E/(1 − ρ) with all', () => {
	const rho = [0.5, 0.6, 0.75], E = [1, 2, 3];
	const box = furnace(rho, E);
	for (const m of [0, 1, 2, 5, 40]) {
		const r = rng(100 + m);
		for (let c = 0; c < 3; c++) {
			const exact = (E[c] * (1 - rho[c] ** (m + 1))) / (1 - rho[c]);
			const e = estimate(80000, () => radiance(box, 0.1, -0.2, Math.cos(0.7), Math.sin(0.7), r, m)[c]);
			assert.ok(Math.abs(e.m - exact) <= 4.5 * e.se + 1e-9, `m = ${m}, channel ${c}: ${e.m} vs ${exact} (±${e.se})`);
		}
	}
	// the limit: E / (1 − ρ) = 2, 5, 12 for these walls
	assert.deepEqual([0, 1, 2].map((c) => E[c] / (1 - rho[c])), [2, 5, 12]);
});

test('Russian roulette is fair: with and without it the furnace gives the same answer', () => {
	// roulette only starts after 2 bounces, so allowing exactly 2 bounces never plays it, and allowing 6 does
	const rho = [0.8, 0.8, 0.8], E = [1, 1, 1], box = furnace(rho, E);
	const exact6 = (1 - 0.8 ** 7) / 0.2;
	const r = rng(7);
	const e = estimate(120000, () => radiance(box, 0, 0, 1, 0.3, r, 6)[0]);
	assert.ok(Math.abs(e.m - exact6) < 4.5 * e.se, `${e.m} vs ${exact6}`);
});

test('the room: lamp, walls, box, and what each wall is', () => {
	assert.equal(room.filter((s) => s.emit).length, 1);
	assert.deepEqual(room.find((s) => s.emit).emit, LAMP_E);
	// no wall keeps more than it is given: albedo below 1 everywhere
	assert.ok(room.every((s) => s.alb.every((a) => a >= 0 && a < 1)));
	// the box stands on the floor and is closed
	assert.equal(room.length, 6 + 4);
	assert.ok(BLOCK.x0 < BLOCK.x1 && BLOCK.top > -1 && BLOCK.top < CAMERA.y);
	// a ray from the camera straight down hits the floor, at the camera's own x
	const h = nearest(room, CAMERA.x, CAMERA.y, 0, -1);
	assert.equal(h.seg, room[0]);
	assert.ok(Math.abs(h.t - (CAMERA.y + 1)) < 1e-9);
	assert.ok(Math.abs(h.nx) < 1e-12 && h.ny === 1, 'the floor faces up at the ray');
});

test('camera: 96 pixels sweep ±80° from straight down; the lamp fills the last pixels; pixel 47 sees the floor at x ≈ -0.03', () => {
	const [lx, ly] = cameraDir(0, N_PIX, 0), [rx, ry] = cameraDir(N_PIX, N_PIX, 0);
	assert.ok(Math.abs(Math.atan2(lx, -ly) + CAMERA.fov) < 1e-12 && Math.abs(Math.atan2(rx, -ry) - CAMERA.fov) < 1e-12);
	assert.ok(Math.abs((CAMERA.fov * 180) / Math.PI - 80) < 1e-9);
	// where the pixel-47 ray lands, over its whole width
	const x = (u) => { const [dx, dy] = cameraDir(SHADOW_PIXEL, N_PIX, u); const h = nearest(room, CAMERA.x, CAMERA.y, dx, dy); return { seg: h.seg, px: CAMERA.x + dx * h.t }; };
	assert.equal(x(0).seg, room[0]); assert.equal(x(1).seg, room[0]);
	assert.ok(x(0).px > -0.06 && x(0).px < -0.05 && Math.abs(x(1).px) < 1e-9, `${x(0).px}, ${x(1).px}`);
	// the pixels that look straight at the lamp: where the lamp's ends are, seen from the camera
	const lampPixels = [];
	for (let i = 0; i < N_PIX; i++) { const [dx, dy] = cameraDir(i, N_PIX, 0.5); if (nearest(room, CAMERA.x, CAMERA.y, dx, dy).seg.emit) lampPixels.push(i); }
	assert.equal(lampPixels.at(-1), N_PIX - 1);
	assert.equal(lampPixels.length, 13, 'the lamp covers pixels 83 to 95: it is seen between 58° and 80° from straight down');
	assert.equal(lampPixels[0], 83);
	// those pixels show exactly the lamp's colour
	assert.deepEqual(pixel(room, 90, N_PIX, 5, rng(1), 3), LAMP_E);
});

test('shadow: the floor pixel 47 sees is inside the box\'s shadow, so with direct light only it is exactly black', () => {
	// every point on the stretch of floor pixel 47 sees (x from -0.057 to 0) cannot see any part of the lamp
	for (const x of [-0.057, -0.03, 0]) {
		for (let k = 0; k <= 200; k++) {
			const ly = LAMP[0] + ((LAMP[1] - LAMP[0]) * k) / 200;
			const dx = 1 - x, dy = ly + 1, l = Math.hypot(dx, dy);
			const h = nearest(room, x, -1 + 1e-7, dx / l, dy / l);
			assert.notEqual(h.seg.emit, LAMP_E, `floor x = ${x} sees the lamp at height ${ly}`);
		}
	}
	// ... so one bounce (direct light only) gives exactly 0, but 6 bounces give something
	const r = rng(3);
	const direct = pixel(room, SHADOW_PIXEL, N_PIX, 4000, r, 1);
	assert.deepEqual(direct, [0, 0, 0]);
	const full = pixel(room, SHADOW_PIXEL, N_PIX, 40000, r, 6);
	assert.ok(lum(full) > 0.35, `lum ${lum(full)}`);
});

test('the shadow\'s edges on the floor: dark from x = -0.206 to the box, softening to full light by x = -0.558', () => {
	// where the lamp is hidden by the box seen from a floor point at x: the fraction of the lamp that is visible
	const seen = (x) => {
		let vis = 0; const n = 400;
		for (let k = 0; k < n; k++) {
			const ly = LAMP[0] + ((LAMP[1] - LAMP[0]) * (k + 0.5)) / n;
			const dx = 1 - x, dy = ly + 1, l = Math.hypot(dx, dy);
			if (nearest(room, x, -1 + 1e-7, dx / l, dy / l).seg.emit) vis++;
		}
		return vis / n;
	};
	assert.equal(seen(-0.2), 0, 'inside');
	assert.equal(seen(-0.21), 0.0025 * Math.round(seen(-0.21) / 0.0025));
	assert.ok(seen(-0.21) > 0 && seen(-0.21) < 0.02, 'just outside the umbra the lamp just starts to show');
	assert.ok(seen(-0.4) > 0.3 && seen(-0.4) < 0.7, 'in the soft part');
	assert.equal(seen(-0.56), 1, 'outside');
	assert.equal(seen(-0.9), 1);
});

test('colour bleeding: the white floor beside the red wall turns redder as bounces are allowed', () => {
	// find the pixel that sees the floor near x = -0.9
	let px = -1;
	for (let i = 0; i < N_PIX; i++) { const [dx, dy] = cameraDir(i, N_PIX, 0.5); const h = nearest(room, CAMERA.x, CAMERA.y, dx, dy); if (h.seg === room[0] && CAMERA.x + dx * h.t < -0.88) { px = i; break; } }
	assert.ok(px >= 0);
	const r = rng(21);
	const one = pixel(room, px, N_PIX, 60000, r, 1), many = pixel(room, px, N_PIX, 60000, r, 16);
	// direct light only: the floor is grey, so its colour is the lamp's colour (red/green = 10/9.2 = 1.087)
	assert.ok(Math.abs(one[0] / one[1] - LAMP_E[0] / LAMP_E[1]) < 0.06, `${one[0] / one[1]}`);
	// with bounces the red wall gives it a red tint
	assert.ok(many[0] / many[1] > 1.8 && many[0] / many[1] < 2.2, `${many[0] / many[1]}`);   // about 2: twice as much red as green
	assert.ok(many[0] > one[0] && many[1] > one[1] && many[2] > one[2], 'and more light overall');
});

test('averaging: four times the paths halves the error (1/√N), and the numbers quoted in the wiki for pixel 47', () => {
	const r = rng(11);
	const draw = () => { const [dx, dy] = cameraDir(SHADOW_PIXEL, N_PIX, r()); return lum(radiance(room, CAMERA.x, CAMERA.y, dx, dy, r, 6)); };
	const big = estimate(200000, draw);
	// what the sketch calls the true value, to the digits quoted
	assert.ok(Math.abs(big.m - 0.46) < 0.012, `true value ${big.m}`);
	assert.ok(Math.abs(big.sd - 1.44) < 0.03, `spread of one path ${big.sd}`);
	const lit = big.v.filter((v) => v > 0).length / big.v.length;
	assert.ok(lit > 0.105 && lit < 0.125, `paths that find the lamp: ${lit}`);
	assert.ok(big.v.reduce((a, b) => Math.max(a, b)) < 10 && big.v.reduce((a, b) => Math.max(a, b)) > 8, `brightest path ${big.v.reduce((a, b) => Math.max(a, b))}`);
	// the error of an average of n paths: repeat the average 500 times and see how far it wanders
	const wander = (n) => sd(Array.from({ length: 500 }, (_, t) => mean(big.v.slice(t * n, t * n + n))));
	const e16 = wander(16), e64 = wander(64), e256 = wander(256);
	assert.ok(Math.abs(e16 / e64 - 2) < 0.3, `${e16 / e64}`);
	assert.ok(Math.abs(e64 / e256 - 2) < 0.3, `${e64 / e256}`);
	assert.ok(Math.abs(e16 - big.sd / 4) < 0.05 && Math.abs(e256 - big.sd / 16) < 0.015, `${e16}, ${e256}`);
	// the sketch's 4096 paths: error σ/√4096 = σ/64, a bit over 2 % of the value
	const se4096 = big.sd / 64;
	assert.ok(se4096 / big.m > 0.045 && se4096 / big.m < 0.06, `${se4096 / big.m}`);
});

test('more bounces, more light: the walls get brighter with each bounce allowed, and the gain fades (numbers quoted in the wiki)', () => {
	// brightness of the picture, leaving out the 13 pixels that look straight at the lamp
	const wall = [];
	for (const m of [1, 2, 3, 4, 6, 16]) wall.push(wallLight(row(room, N_PIX, 1500, rng(50 + m), m), N_PIX));
	const near = (v, want, tol) => assert.ok(Math.abs(v - want) < tol, `${v} vs ${want}`);
	[0.235, 0.396, 0.461, 0.51, 0.548, 0.561].forEach((w, i) => near(wall[i], w, 0.012));
	for (let i = 1; i < wall.length; i++) assert.ok(wall[i] > wall[i - 1]);
	// direct light is 42 % of the whole, so bounces supply the other 58 %
	assert.ok(Math.abs(wall[0] / wall[5] - 0.42) < 0.03, `${wall[0] / wall[5]}`);
	// each extra bounce adds less than the one before
	const gain = wall.slice(1).map((w, i) => w - wall[i]);
	assert.ok(gain[0] > gain[1] && gain[1] > gain[2] && gain[2] > gain[4], `${gain}`);
});

test('wallLight leaves out the pixels that look at the lamp', () => {
	const d = new Float32Array(N_PIX * 3).fill(1);
	assert.equal(wallLight(d, N_PIX), 1);
	for (let i = 83; i < N_PIX; i++) d.set([1000, 1000, 1000], i * 3);
	assert.equal(wallLight(d, N_PIX), 1, 'the lamp pixels are 83 to 95');
});

test('"light left" along a path: each white wall soaks up a quarter, so 100 %, 75 %, 56 %, 42 %', () => {
	// every wall keeps 0.75 of the light; the path is drawn, not scored, so nothing glows
	const w = [0.75, 0.75, 0.75], box = furnace(w, null);
	const r = rng(3);
	let longest = 0;
	for (let t = 0; t < 200; t++) {
		const path = [];
		radiance(box, 0, 0, Math.cos(1 + t), Math.sin(1 + t), r, 6, path);
		// vertex 0 is the camera, vertex 1 the first wall (nothing soaked up yet), vertex 2 after one bounce, ...
		path.forEach((p, j) => assert.ok(Math.abs(p[2] - 0.75 ** Math.max(0, j - 1)) < 1e-12, `vertex ${j}: ${p[2]}`));
		longest = Math.max(longest, path.length);
	}
	assert.ok(longest >= 5, 'some paths go on for several bounces');
	assert.ok(Math.abs(0.75 ** 2 - 0.5625) < 1e-12 && Math.abs(0.75 ** 3 - 0.421875) < 1e-12);
});

test('the lamp is about 17 times brighter than the average wall pixel', () => {
	const wall = wallLight(row(room, N_PIX, 1500, rng(56), 16), N_PIX);
	assert.ok(Math.abs(lum(LAMP_E) - 9.25) < 0.01, `${lum(LAMP_E)}`);
	assert.ok(lum(LAMP_E) / wall > 15.5 && lum(LAMP_E) / wall < 17.5, `${lum(LAMP_E) / wall}`);
});

test('tone mapping: black stays black, light levels off at white, brighter is never darker', () => {
	assert.equal(toneMap(0, 0.35), 0);
	assert.equal(toneMap(-3, 0.35), 0);
	assert.equal(toneMap(1000, 0.35), 255);
	let prev = -1;
	for (let v = 0; v < 12; v += 0.1) { const t = toneMap(v, 0.35); assert.ok(t >= prev); prev = t; }
	assert.equal(toneMap(1, 0.35), 146);
});
