import { createStage, rng } from '../lib/stage2d.js';
import { caption } from '../lib/bit.js';

// Path Tracing in Flatland: global illumination in a room that has only two dimensions.
// A path tracer finds how bright something is by sending rays backwards from the camera, bouncing them off the
// walls in random directions, and averaging what each random walk finds. Light that has bounced (a shadow
// that isn't black, a white floor turning red beside a red wall) comes out of the average for free.
// The room is flat so you can SEE every ray, but the rules are the ones a 3D path tracer follows.
//   1. one path   a ray leaves the camera and bounces at random, losing a quarter of its light at each wall
//   2. averaging  many paths for the same pixel: the average settles down, the error shrinking like 1 / √N
//   3. the image  the whole one-pixel-tall picture, from 1 path per pixel to 512 (noise clearing)
//   4. bounces    the same image allowed 1, 2, 3, 4, 6, 16 bounces: shadow fills in, colour bleeds in
// see docs/wiki/sketches/pathTracingFlatland.md · docs/wiki/path-tracing.md · docs/wiki/monte-carlo.md

// ---- the room ------------------------------------------------------------------------------------------------------
// see docs/wiki/path-tracing.md ("The room")
// A wall is a straight segment from (ax, ay) to (bx, by) with an albedo (how much of each colour of light it
// bounces back; the rest it soaks up) and, for a lamp, an emission (how much light of each colour it gives out).
export const seg = (ax, ay, bx, by, alb, emit = null) => ({ ax, ay, bx, by, alb, emit });

const WHITE = [0.75, 0.75, 0.75], RED = [0.78, 0.12, 0.1], GREEN = [0.12, 0.6, 0.15];
export const LAMP_E = [10, 9.2, 7.5];       // the lamp's emission (red, green, blue), in "light units"
export const LAMP = [0.35, 0.85];           // the lamp is on the right wall, from this height to that
export const BLOCK = { x0: 0.25, x1: 0.6, top: -0.3 };   // a box standing on the floor
export const CAMERA = { x: 0, y: 0.97, fov: (80 * Math.PI) / 180 };   // a pinhole just under the ceiling, looking down

// The walls of the room (it runs from -1 to 1 both ways, y up).
export function makeRoom() {
	const { x0, x1, top } = BLOCK;
	return [
		seg(-1, -1, 1, -1, WHITE),                  // floor
		seg(-1, -1, -1, 1, RED),                    // left wall
		seg(-1, 1, 1, 1, WHITE),                    // ceiling
		seg(1, -1, 1, LAMP[0], GREEN),              // right wall below the lamp
		seg(1, LAMP[0], 1, LAMP[1], [0, 0, 0], LAMP_E),   // the lamp itself (it gives light and keeps none back)
		seg(1, LAMP[1], 1, 1, GREEN),               // right wall above the lamp
		seg(x0, -1, x1, -1, WHITE), seg(x1, -1, x1, top, WHITE), seg(x1, top, x0, top, WHITE), seg(x0, top, x0, -1, WHITE),   // the box
	];
}

// A closed box where every wall both glows (emit) and reflects (alb): the "furnace" the tests use.
export const furnace = (alb, emit) => [
	seg(-1, -1, 1, -1, alb, emit), seg(1, -1, 1, 1, alb, emit), seg(1, 1, -1, 1, alb, emit), seg(-1, 1, -1, -1, alb, emit),
];

// ---- one ray, one path -----------------------------------------------------------------------------------------------
// see docs/wiki/path-tracing.md ("Following one path")
// The angle a bounced ray leaves at, measured from the wall's normal, from a random number u between 0 and 1. Rays
// leave more often near the normal (straight out of the wall) than along it, in proportion to cos(angle): that is how
// a matt wall scatters light, and it makes every bounce keep exactly the wall's albedo, never more.
export const cosineAngle = (u) => Math.asin(2 * u - 1);

// The first wall a ray meets: { t: how far along, seg, nx, ny: the wall's normal (pointing back at the ray) }.
// (One object is reused for every answer, so copy what you need before asking again.)
const HIT = { t: 0, seg: null, nx: 0, ny: 0 };
export function nearest(scene, ox, oy, dx, dy) {
	let bt = Infinity, best = null, bex = 0, bey = 0;
	for (const s of scene) {
		const ex = s.bx - s.ax, ey = s.by - s.ay;
		const den = dx * ey - dy * ex;
		if (Math.abs(den) < 1e-12) continue;             // the ray runs parallel to this wall
		const qx = s.ax - ox, qy = s.ay - oy;
		const t = (qx * ey - qy * ex) / den;             // how far along the ray
		const u = (qx * dy - qy * dx) / den;             // how far along the wall, 0 to 1
		if (t > 1e-9 && t < bt && u >= 0 && u <= 1) { bt = t; best = s; bex = ex; bey = ey; }
	}
	if (!best) return null;
	const l = Math.hypot(bex, bey);
	let nx = -bey / l, ny = bex / l;
	if (nx * dx + ny * dy > 0) { nx = -nx; ny = -ny; }   // the side of the wall the ray came from
	HIT.t = bt; HIT.seg = best; HIT.nx = nx; HIT.ny = ny;
	return HIT;
}

// The light that comes back along one random path that starts at (ox, oy) heading (dx, dy): [red, green, blue].
// It may bounce up to maxBounces times after the first wall it meets. If `path` is an array, the points visited
// are pushed into it as [x, y, how much of the light is left] and path.fate says how the path ended.
export function radiance(scene, ox, oy, dx, dy, rand, maxBounces, path = null) {
	let r = 0, g = 0, b = 0, tr = 1, tg = 1, tb = 1, left = 1;   // tr, tg, tb: the weight each colour carries; left: the share of light the walls have not yet soaked up
	if (path) { path.push([ox, oy, 1]); path.fate = 'cut'; }
	for (let k = 0; ; k++) {
		const h = nearest(scene, ox, oy, dx, dy);
		if (!h) { if (path) path.fate = 'lost'; break; }
		const s = h.seg, px = ox + dx * h.t, py = oy + dy * h.t, nx = h.nx, ny = h.ny;
		if (path) path.push([px, py, left]);
		if (s.emit) { r += tr * s.emit[0]; g += tg * s.emit[1]; b += tb * s.emit[2]; if (path) path.fate = 'lamp'; }
		if (k >= maxBounces) break;
		tr *= s.alb[0]; tg *= s.alb[1]; tb *= s.alb[2];   // a wall keeps some of the light: the rest goes on
		left *= Math.max(s.alb[0], s.alb[1], s.alb[2]);
		const top = Math.max(tr, tg, tb);
		if (top === 0) break;
		if (k >= 2) {   // Russian roulette: a faint path usually stops here; the survivors are brightened to make up
			if (rand() >= Math.min(0.95, top)) { if (path) path.fate = 'died'; break; }
			const q = Math.min(0.95, top); tr /= q; tg /= q; tb /= q;
		}
		// the new direction: an angle phi from the wall's normal, more often near the normal than along the wall
		const phi = cosineAngle(rand()), c = Math.cos(phi), sn = Math.sin(phi);
		dx = nx * c - ny * sn; dy = ny * c + nx * sn;
		ox = px + nx * 1e-7; oy = py + ny * 1e-7;
	}
	return [r, g, b];
}

// ---- the camera --------------------------------------------------------------------------------------------------------
// see docs/wiki/path-tracing.md ("The camera")
// Pixel i of n looks along an angle that sweeps from -fov to +fov, measured from straight down; u (0 to 1) is where in the
// pixel the ray goes.
export function cameraDir(i, n, u = 0.5) {
	const a = (((i + u) / n) * 2 - 1) * CAMERA.fov;
	return [Math.sin(a), -Math.cos(a)];
}
export const lum = (c) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
// One pixel: the average of `spp` paths.
export function pixel(scene, i, n, spp, rand, maxBounces) {
	let r = 0, g = 0, b = 0;
	for (let k = 0; k < spp; k++) {
		const [dx, dy] = cameraDir(i, n, rand());
		const c = radiance(scene, CAMERA.x, CAMERA.y, dx, dy, rand, maxBounces);
		r += c[0]; g += c[1]; b += c[2];
	}
	return [r / spp, g / spp, b / spp];
}
// A whole row of n pixels: [r, g, b, r, g, b, …].
export function row(scene, n, spp, rand, maxBounces) {
	const out = new Float32Array(n * 3);
	for (let i = 0; i < n; i++) out.set(pixel(scene, i, n, spp, rand, maxBounces), i * 3);
	return out;
}
// The average brightness of a row of pixels, leaving out the ones that look straight at the lamp (they would drown out
// everything else: the lamp is about 17 times brighter than the walls).
let LAMP_MASK = null;
export function wallLight(data, n) {
	if (!LAMP_MASK || LAMP_MASK.length !== n) {
		const scene = makeRoom();
		LAMP_MASK = Array.from({ length: n }, (_, i) => { const [dx, dy] = cameraDir(i, n, 0.5); return !!nearest(scene, CAMERA.x, CAMERA.y, dx, dy).seg.emit; });
	}
	let sum = 0, count = 0;
	for (let i = 0; i < n; i++) if (!LAMP_MASK[i]) { sum += lum([data[i * 3], data[i * 3 + 1], data[i * 3 + 2]]); count++; }
	return sum / count;
}
// Turn light (any size) into a screen colour (0 to 255): bright things level off, then gamma, as screens expect.
export const toneMap = (v, exposure) => Math.round(255 * (1 - Math.exp(-exposure * Math.max(0, v))) ** (1 / 2.2));

// ---- timing ------------------------------------------------------------------------------------------------------------
const VIEWS = ['path', 'average', 'image', 'bounces'];
const SHOW = ['cycle through all four', 'one path', 'averaging', 'the image', 'more bounces'];
const LENGTH = [24, 24, 26, 22];            // seconds per view
const NPIX = 96;                            // pixels in the one-pixel-tall picture
const PIXEL = 47;                           // the pixel that looks at the floor at x ≈ -0.03, inside the box's shadow
const NSAMPLES = 4096;                      // paths for the averaging view
const BOUNCE_ROWS = [1, 2, 3, 4, 6, 16];    // bounce limits compared in the last view
const ROW_SPP = 256;                        // paths per pixel for those rows
const ease = (s) => s * s * (3 - 2 * s);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const LIVE = { view: 0, k: 0, thru: 1, fate: 'cut', contrib: 0, N: 1, mean: 0, ref: 0, se: 0, spp: 1, err: 0, bounce: 1, rowLum: 0, limit: 6 };

export default {
	name: 'Path Tracing in Flatland',
	description:
		'Global illumination in a room with only two dimensions, so every ray can be seen. Rays leave the camera, ' +
		'bounce at random off red, green and white walls, and the average of many random paths finds the light: ' +
		'shadows that are not black, colour bleeding off the walls. A Monte Carlo estimate, the error shrinking like 1/√N.',
	tags: ['path tracing', 'global illumination', 'monte carlo', 'rendering equation', 'ray tracing', 'cornell box', 'russian roulette', 'diffuse', 'light', 'rendering', 'noise'],
	category: 'Ray Tracing',
	mode: '3d',

	motion(t, params) {
		const pinned = Math.round(params?.show ?? 0);
		if (pinned) { const L = LENGTH[pinned - 1]; return { view: pinned - 1, s: (t % L) / L }; }
		const cycle = LENGTH.reduce((x, y) => x + y, 0);
		let u = t % cycle, v = 0;
		while (u >= LENGTH[v]) u -= LENGTH[v++];
		return { view: v, s: u / LENGTH[v] };
	},

	latex: (params, hl) => {
		const L = LIVE;
		const lines = [
			`L_\\text{path} = L_\\text{lamp} \\cdot \\rho \\cdot \\rho \\cdots \\\\ \\text{bounces so far: } ${hl(L.k, 0)} \\\\ ` +
				`\\text{light left: } ${hl(L.thru * 100, 0)}\\% \\\\ \\text{this path brings back } ${hl(L.contrib, 2)} \\\\ ` +
				caption(L.fate === 'lamp' ? 'It found the lamp.' : L.fate === 'died' || L.fate === 'cut' ? 'No lamp: it brings back nothing.' : 'Following it…'),
			`\\bar L_N = \\tfrac1N \\textstyle\\sum_{i=1}^{N} L_i \\\\ N = ${hl(L.N, 0)} \\quad \\bar L_N = ${hl(L.mean, 2)} \\\\ ` +
				`\\text{true value } ${hl(L.ref, 2)} \\\\ \\text{typical error } \\sigma/\\sqrt{N} = ${hl(L.se, 3)} \\\\ ` + caption('Four times the paths, half the error.'),
			`\\text{paths per pixel} = ${hl(L.spp, 0)} \\\\ \\text{error vs a 2048-path picture: } ${hl(L.err * 100, 0)}\\% \\\\ ` + caption('Noise means too few paths so far.'),
			`\\text{bounces allowed: } ${hl(L.bounce, 0)} \\\\ \\text{average brightness } ${hl(L.rowLum, 2)} \\\\ ` + caption(L.bounce === 1 ? 'Direct light only: shadows are black.' : 'Every bounce adds a little less.'),
		];
		return `\\begin{aligned}&${lines[L.view].split(' \\\\ ').join(' \\\\ & ')}\\end{aligned}`;
	},

	params: {
		show: { value: 0, min: 0, max: SHOW.length - 1, step: 1, options: SHOW },
		bounces: { value: 6, min: 1, max: 16, step: 1 },
		exposure: { value: 0.35, min: 0.1, max: 1 },
		speed: { value: 1, min: 0, max: 3 },
	},

	setup(ctx) {
		return {
			stage: createStage(ctx, { glow: 0.55 }), scene: makeRoom(),
			paths: new Map(), batch: null, image: null, rows: new Map(), rand: rng(2024),
		};
	},

	update(ctx, state) {
		const { g } = state.stage.begin(ctx);
		const m = ctx.motion, view = VIEWS[m.view], sec = m.s * LENGTH[m.view];
		const limit = Math.round(ctx.params.bounces), expo = ctx.params.exposure;
		LIVE.view = m.view; LIVE.limit = limit;
		const a = state.stage.area;
		const S = Math.min(a.w, a.h * 0.66);                             // the room is a square, S pixels wide
		const room = { x: a.x + (a.w - S) / 2, y: a.y, s: S };
		const X = (x) => room.x + ((x + 1) / 2) * S, Y = (y) => room.y + ((1 - y) / 2) * S;
		const below = { x: room.x, y: room.y + S + 0.06 * S, w: S, h: a.y + a.h - (room.y + S + 0.06 * S) };
		drawRoom(g, X, Y, S, expo);

		if (view === 'path') pathView(g, state, X, Y, below, sec, limit);
		else if (view === 'average') averageView(g, state, X, Y, below, sec, limit);
		else if (view === 'image') imageView(g, state, X, Y, below, m.s, limit, expo);
		else bounceView(g, state, X, Y, below, m.s, expo);
		state.stage.end();
	},

	dispose(ctx, state) { state.stage.dispose(); },
};

// ---- drawing ------------------------------------------------------------------------------------------------------------
// see docs/wiki/stage-2d.md
const css = (c, k = 1) => `rgb(${Math.round(255 * c[0] * k)},${Math.round(255 * c[1] * k)},${Math.round(255 * c[2] * k)})`;
function drawRoom(g, X, Y, S, expo) {
	g.save();
	g.fillStyle = '#0b0d14'; g.fillRect(X(-1), Y(1), S, S);
	// the box
	g.fillStyle = css(WHITE, 0.55);
	g.fillRect(X(BLOCK.x0), Y(BLOCK.top), X(BLOCK.x1) - X(BLOCK.x0), Y(-1) - Y(BLOCK.top));
	// the walls, in their colours; the lamp bright
	g.lineCap = 'butt';
	for (const s of makeRoom().slice(0, 6)) {
		g.strokeStyle = s.emit ? '#fff3c4' : css(s.alb, 1.0); g.lineWidth = s.emit ? Math.max(5, S * 0.018) : Math.max(3, S * 0.008);
		g.beginPath(); g.moveTo(X(s.ax), Y(s.ay)); g.lineTo(X(s.bx), Y(s.by)); g.stroke();
	}
	// the camera: a dot and the edges of what it sees
	g.strokeStyle = 'rgba(160,170,190,0.35)'; g.setLineDash([4, 5]); g.lineWidth = 1;
	for (const sgn of [-1, 1]) {
		const dx = Math.sin(sgn * CAMERA.fov), dy = -Math.cos(sgn * CAMERA.fov);
		g.beginPath(); g.moveTo(X(CAMERA.x), Y(CAMERA.y)); g.lineTo(X(CAMERA.x + dx * 1.6), Y(CAMERA.y + dy * 1.6)); g.stroke();
	}
	g.setLineDash([]);
	g.fillStyle = '#e8ecf5'; g.beginPath(); g.arc(X(CAMERA.x), Y(CAMERA.y), Math.max(3, S * 0.012), 0, Math.PI * 2); g.fill();
	g.restore();
}

// the path for sample number `i` of pixel PIXEL, the same every time (it is seeded by i)
function samplePath(i, limit) {
	const path = [], rand = rng(9000 + i);
	const [dx, dy] = cameraDir(PIXEL, NPIX, rand());
	const c = radiance(makeRoomCached(), CAMERA.x, CAMERA.y, dx, dy, rand, limit, path);
	return { path, c };
}
let ROOM = null;
const makeRoomCached = () => ROOM || (ROOM = makeRoom());

function strokePath(g, X, Y, S, path, upTo, alpha, hot) {
	// path segments up to fractional index upTo; each segment dimmer as the light left shrinks
	g.lineWidth = Math.max(1.5, S * 0.005); g.lineCap = 'round';
	const n = Math.min(path.length - 1, Math.ceil(upTo));
	for (let j = 0; j < n; j++) {
		const p = path[j], q = path[j + 1], f = Math.min(1, upTo - j);
		const x = p[0] + (q[0] - p[0]) * f, y = p[1] + (q[1] - p[1]) * f;
		const light = hot ? 0.35 + 0.65 * q[2] : 0.5;
		g.strokeStyle = hot && path.fate === 'lamp' ? `rgba(255,${Math.round(190 + 60 * light)},${Math.round(90 * light)},${alpha})` : `rgba(150,190,255,${alpha * light + 0.05})`;
		g.beginPath(); g.moveTo(X(p[0]), Y(p[1])); g.lineTo(X(x), Y(y)); g.stroke();
		if (f >= 1 && j > 0) { g.fillStyle = `rgba(230,235,245,${alpha})`; g.beginPath(); g.arc(X(p[0]), Y(p[1]), Math.max(2, S * 0.007), 0, Math.PI * 2); g.fill(); }
	}
}

// ---- view 1: one path at a time -----------------------------------------------------------------------------------
// see docs/wiki/path-tracing.md ("Following one path")
const PATH_SEC = 1.5;
function pathView(g, state, X, Y, below, sec, limit) {
	const S = Math.abs(X(1) - X(-1));
	const idx = Math.floor(sec / PATH_SEC), u = (sec % PATH_SEC) / PATH_SEC;
	const get = (i) => { const key = `${i}:${limit}`; if (!state.paths.has(key)) { state.paths.set(key, samplePath(i, limit)); if (state.paths.size > 400) state.paths.delete(state.paths.keys().next().value); } return state.paths.get(key); };
	// the last few paths, faded, then the current one, growing
	for (let i = Math.max(0, idx - 3); i < idx; i++) { const p = get(i).path; strokePath(g, X, Y, S, p, p.length - 1, 0.18, true); }
	const cur = get(idx), n = cur.path.length - 1, reveal = Math.min(1, u / 0.7) * n;
	strokePath(g, X, Y, S, cur.path, reveal, 0.95, true);
	const done = reveal >= n - 1e-6;
	LIVE.k = Math.max(0, Math.min(n, Math.floor(reveal + 1e-6)) - 1);
	LIVE.thru = cur.path[Math.min(n, Math.floor(reveal + 1e-6))][2];
	LIVE.fate = done ? cur.path.fate : 'going';
	LIVE.contrib = done ? lum(cur.c) : 0;
	if (done && cur.path.fate === 'lamp') {
		const q = cur.path[n]; g.fillStyle = `rgba(255,230,150,${0.8 * (1 - (u - 0.7) / 0.3)})`; g.beginPath(); g.arc(X(q[0]), Y(q[1]), S * 0.04 * (0.5 + (u - 0.7) / 0.3), 0, Math.PI * 2); g.fill();
	}
	// bars: what each of the last 16 paths brought back
	const bw = below.w / 16, top = below.y + below.h * 0.12, hh = below.h * 0.7, base = top + hh, vmax = 8;
	g.fillStyle = 'rgba(200,210,230,0.55)'; g.font = `${Math.max(11, Math.round(S * 0.034))}px system-ui, sans-serif`; g.textAlign = 'left';
	g.fillText('light each path brought back', below.x, below.y + below.h * 0.04);
	g.strokeStyle = 'rgba(160,170,190,0.4)'; g.beginPath(); g.moveTo(below.x, base); g.lineTo(below.x + below.w, base); g.stroke();
	let sum = 0, cnt = 0;
	for (let i = 0; i <= idx; i++) { const c = lum(get(i).c); if (i < idx || done) { sum += c; cnt++; } }
	for (let i = Math.max(0, idx - 15), slot = 0; i <= idx; i++, slot++) {
		if (i === idx && !done) continue;
		const c = lum(get(i).c), h = Math.min(1, c / vmax) * hh;
		g.fillStyle = c > 0 ? 'rgba(255,214,120,0.9)' : 'rgba(110,120,140,0.7)';
		g.fillRect(below.x + slot * bw + bw * 0.15, base - Math.max(2, h), bw * 0.7, Math.max(2, h));
	}
	LIVE.mean = cnt ? sum / cnt : 0;
	if (cnt) { const y = base - Math.min(1, LIVE.mean / vmax) * hh; g.strokeStyle = '#7dffb0'; g.setLineDash([6, 4]); g.beginPath(); g.moveTo(below.x, y); g.lineTo(below.x + below.w, y); g.stroke(); g.setLineDash([]); g.fillStyle = '#7dffb0'; g.fillText('average so far', below.x + below.w * 0.62, y - 6); }
}

// ---- view 2: averaging many paths -----------------------------------------------------------------------------------
// see docs/wiki/monte-carlo.md
// Every sample of the pixel, worked out once per bounce limit: its light, the running average, and the "true" value
// (a long run of its own, 100 000 paths).
function sampleSet(state, limit) {
	const key = `set${limit}`;
	if (state.rows.has(key)) return state.rows.get(key);
	const rgb = new Float32Array(NSAMPLES * 3), l = new Float32Array(NSAMPLES), run = new Float64Array(NSAMPLES);
	const paths = [];
	let acc = 0;
	for (let i = 0; i < NSAMPLES; i++) {
		const p = i < 64 ? [] : null, rand = rng(9000 + i);
		const [dx, dy] = cameraDir(PIXEL, NPIX, rand());
		const c = radiance(makeRoomCached(), CAMERA.x, CAMERA.y, dx, dy, rand, limit, p);
		rgb.set(c, i * 3); l[i] = lum(c); acc += l[i]; run[i] = acc / (i + 1);
		if (p) paths.push(p);
	}
	const mean = acc / NSAMPLES;
	let v = 0; for (let i = 0; i < NSAMPLES; i++) v += (l[i] - mean) ** 2;
	const sigma = Math.sqrt(v / (NSAMPLES - 1));
	const r2 = rng(777); let ref = 0; const R = 100000;
	for (let i = 0; i < R; i++) { const [dx, dy] = cameraDir(PIXEL, NPIX, r2()); ref += lum(radiance(makeRoomCached(), CAMERA.x, CAMERA.y, dx, dy, r2, limit)); }
	const set = { l, run, paths, sigma, ref: ref / R };
	state.rows.set(key, set);
	return set;
}
function averageView(g, state, X, Y, below, sec, limit) {
	const S = Math.abs(X(1) - X(-1));
	const set = sampleSet(state, limit);
	const N = Math.round(clamp(2 ** (Math.log2(NSAMPLES) * ease(clamp(sec / (LENGTH[1] * 0.8), 0, 1))), 1, NSAMPLES));
	LIVE.N = N; LIVE.mean = set.run[N - 1]; LIVE.ref = set.ref; LIVE.se = set.sigma / Math.sqrt(N);
	// up to 64 of the paths, faint
	for (let i = 0; i < Math.min(N, 64); i++) strokePath(g, X, Y, S, set.paths[i], set.paths[i].length - 1, 0.16, true);
	// the plot: running average against the number of paths N (log scale), with the typical-error funnel round the truth
	const px = below.x + below.w * 0.08, pw = below.w * 0.9, py = below.y + below.h * 0.1, ph = below.h * 0.72;
	const xN = (n) => px + (Math.log2(n) / Math.log2(NSAMPLES)) * pw;
	const spread = Math.max(set.sigma, 0.05), lo = Math.max(0, set.ref - 1.6 * spread), hi = set.ref + 1.6 * spread, yV = (v) => py + ph - ((clamp(v, lo, hi) - lo) / (hi - lo)) * ph;
	g.fillStyle = 'rgba(120,200,255,0.16)';
	g.beginPath();
	for (let n = 1; n <= NSAMPLES; n *= 1.12) g.lineTo(xN(n), yV(set.ref + set.sigma / Math.sqrt(n)));
	for (let n = NSAMPLES; n >= 1; n /= 1.12) g.lineTo(xN(n), yV(set.ref - set.sigma / Math.sqrt(n)));
	g.fill();
	g.strokeStyle = '#7dffb0'; g.lineWidth = 1.5; g.setLineDash([6, 4]); g.beginPath(); g.moveTo(px, yV(set.ref)); g.lineTo(px + pw, yV(set.ref)); g.stroke(); g.setLineDash([]);
	g.strokeStyle = '#ffd54a'; g.lineWidth = 2; g.beginPath();
	for (let n = 1; n <= N; n++) { const x = xN(n), y = yV(set.run[n - 1]); if (n === 1) g.moveTo(x, y); else g.lineTo(x, y); }
	g.stroke();
	g.fillStyle = 'rgba(200,210,230,0.7)'; g.font = `${Math.max(11, Math.round(S * 0.034))}px system-ui, sans-serif`; g.textAlign = 'center';
	for (const n of [1, 10, 100, 1000]) g.fillText(String(n), xN(n), py + ph + S * 0.05);
	g.textAlign = 'left'; g.fillText('number of paths N (log scale): the average (gold) settles on the truth (green)', below.x, below.y + below.h * 0.04);
}

// ---- views 3 and 4: the picture, built up and then built from more bounces ---------------------------------------------------------
// see docs/wiki/path-tracing.md ("The image")
function drawRow(g, data, x, y, w, h, expo) {
	const cw = w / NPIX;
	for (let i = 0; i < NPIX; i++) {
		g.fillStyle = `rgb(${toneMap(data[i * 3], expo)},${toneMap(data[i * 3 + 1], expo)},${toneMap(data[i * 3 + 2], expo)})`;
		g.fillRect(x + i * cw, y, Math.ceil(cw) + 0.5, h);
	}
}
const meanLum = (data) => wallLight(data, NPIX);
function imageView(g, state, X, Y, below, s, limit, expo) {
	const S = Math.abs(X(1) - X(-1));
	const SNAP = 10;   // rows: 1, 2, 4, … 512 paths per pixel
	if (!state.image || state.image.limit !== limit) state.image = { limit, sum: new Float64Array(NPIX * 3), count: 0, rows: [], rand: rng(31), ref: null };
	const im = state.image, want = Math.min(512, Math.max(1, Math.round(2 ** (9 * ease(clamp(s / 0.85, 0, 1))))));
	// the truth for the error reading: the 512-path picture
	while (im.count < want) {
		const rand = im.rand;
		for (let i = 0; i < NPIX; i++) { const c = pixel(makeRoomCached(), i, NPIX, 1, rand, limit); im.sum[i * 3] += c[0]; im.sum[i * 3 + 1] += c[1]; im.sum[i * 3 + 2] += c[2]; }
		im.count++;
		if ((im.count & (im.count - 1)) === 0) im.rows.push({ spp: im.count, data: Float32Array.from(im.sum, (v) => v / im.count) });
	}
	const rowH = Math.min(below.h / SNAP, below.h * 0.1), x = below.x;
	g.font = `${Math.max(11, Math.round(S * 0.032))}px system-ui, sans-serif`; g.textAlign = 'right'; g.textBaseline = 'middle';
	const labelW = S * 0.14;
	im.rows.forEach((r, j) => {
		drawRow(g, r.data, x + labelW, below.y + j * rowH, below.w - labelW, rowH - 2, expo);
		g.fillStyle = 'rgba(200,210,230,0.75)'; g.fillText(String(r.spp), x + labelW - 8, below.y + j * rowH + rowH / 2);
	});
	g.textBaseline = 'alphabetic';
	const cur = im.rows[im.rows.length - 1];
	LIVE.spp = cur.spp;
	// error against a long run of the same picture (cached once per bounce limit)
	if (!im.ref) { const r = rng(5), sum = new Float64Array(NPIX * 3); const N = 2048; for (let i = 0; i < NPIX; i++) { const c = pixel(makeRoomCached(), i, NPIX, N, r, limit); sum.set(c, i * 3); } im.ref = sum; }
	let num = 0, den = 0;
	for (let i = 0; i < NPIX * 3; i++) { num += (cur.data[i] - im.ref[i]) ** 2; den += im.ref[i] ** 2; }
	LIVE.err = Math.sqrt(num / den);
	g.fillStyle = 'rgba(200,210,230,0.55)'; g.textAlign = 'left'; g.fillText('paths per pixel →', below.x, below.y - S * 0.015);
	LIVE.rowLum = meanLum(cur.data);
	// the room: where each pixel looks, as a handful of faint rays
	for (let k = 0; k < 14; k++) {
		const rr = rng(Math.floor(s * 40) * 31 + k), i = Math.floor(rr() * NPIX), p = [];
		const [dx, dy] = cameraDir(i, NPIX, rr());
		radiance(makeRoomCached(), CAMERA.x, CAMERA.y, dx, dy, rr, limit, p);
		strokePath(g, X, Y, S, p, p.length - 1, 0.14, true);
	}
}
function bounceView(g, state, X, Y, below, s, expo) {
	const S = Math.abs(X(1) - X(-1));
	const rowH = Math.min(below.h / BOUNCE_ROWS.length, below.h * 0.17);
	const shown = Math.min(BOUNCE_ROWS.length, Math.floor(s / 0.12) + 1);
	g.font = `${Math.max(11, Math.round(S * 0.032))}px system-ui, sans-serif`; g.textAlign = 'right'; g.textBaseline = 'middle';
	const labelW = S * 0.14;
	for (let j = 0; j < shown; j++) {
		const lim = BOUNCE_ROWS[j], key = `row${lim}`;
		if (!state.rows.has(key)) state.rows.set(key, row(makeRoomCached(), NPIX, ROW_SPP, rng(100 + lim), lim));   // one row per frame at most
		const data = state.rows.get(key);
		drawRow(g, data, below.x + labelW, below.y + j * rowH, below.w - labelW, rowH - 2, expo);
		g.fillStyle = j === shown - 1 ? '#ffd54a' : 'rgba(200,210,230,0.75)'; g.fillText(String(lim), below.x + labelW - 8, below.y + j * rowH + rowH / 2);
		if (j === shown - 1) { LIVE.bounce = lim; LIVE.rowLum = meanLum(data); }
	}
	g.textBaseline = 'alphabetic';
	g.textAlign = 'left'; g.fillStyle = 'rgba(200,210,230,0.55)'; g.fillText('bounces allowed ↓ (1 = direct light only)', below.x, below.y - S * 0.015);
	// the room, with a few paths of the latest bounce limit, so you can see how far they wander
	const lim = BOUNCE_ROWS[shown - 1];
	for (let k = 0; k < 10; k++) {
		const rr = rng(Math.floor(s * 30) * 17 + k), p = [], [dx, dy] = cameraDir(Math.floor(rr() * NPIX), NPIX, rr());
		radiance(makeRoomCached(), CAMERA.x, CAMERA.y, dx, dy, rr, lim, p);
		strokePath(g, X, Y, S, p, p.length - 1, 0.2, true);
	}
}
