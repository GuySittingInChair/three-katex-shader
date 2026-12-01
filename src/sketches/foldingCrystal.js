import * as THREE from 'three';
import { caption } from '../lib/bit.js';

// Folding a Crystal: Miura-ori and rock salt, two lattices built by repeating one cell, both held together by
// mirrors. A bridge on the subject map between origami and crystal lattices, through symmetry and reflection.
//   1. the pattern  Miura-ori's crease pattern (Koryo Miura, 1970s): parallelograms in columns; each column is
//                   the mirror image of the next, and one 2 × 2 block (the unit cell) repeated makes the sheet
//   2. folding      the sheet folds with one motion. Every panel stays flat and rigid; the repeat (the lattice)
//                   shrinks in both directions at once, which ordinary materials don't do
//   3. the crystal  table salt: a cube of 4 sodium and 4 chloride ions repeated in three directions, with mirror
//                   planes that map the crystal onto itself
// see docs/wiki/sketches/foldingCrystal.md · docs/wiki/lattices-and-mirrors.md

// ---- Miura-ori geometry (exported so tests/foldingCrystal.test.mjs can check it) ---------------------------------
// see docs/wiki/lattices-and-mirrors.md ("Miura-ori")
// Panels are parallelograms with sides a and b and a corner angle alpha (the sector angle). theta is how far the
// sheet is folded: 0 flat, π/2 folded flat. The four sizes below (Schenk & Guest, 2013) say where every corner is:
//   S  half the repeat across the zigzags     L  half the repeat along them
//   H  the height of the folded sheet          V  how far each zigzag juts out
export function miuraSizes(a, b, alpha, theta) {
	const t = Math.tan(alpha), c = Math.cos(theta), q = Math.sqrt(1 + c * c * t * t);
	return { S: (b * c * t) / q, L: a * Math.sqrt(1 - Math.sin(theta) ** 2 * Math.sin(alpha) ** 2), H: a * Math.sin(theta) * Math.sin(alpha), V: b / q };
}
// corner (i, j) of the sheet: columns i go across (x), rows j go along (y). Odd columns jut out by V, odd rows
// are lifted by H; that is all it takes, and every panel stays a flat parallelogram with sides a and b.
export function miuraVertex(i, j, s) {
	return [i * s.S, j * s.L + (i % 2 ? s.V : 0), j % 2 ? s.H : 0];
}

// Mountain or valley for every inner crease, read off the folded shape: extend one panel's surface past the
// crease; if the panel on the other side bends down below it (a ridge, seen from above), the crease is a
// mountain, else a valley. → [{ from: [i, j], to: [i, j], m, zig }]
export function creases(nx, ny, a, b, alpha, theta = 0.4) {
	const s = miuraSizes(a, b, alpha, theta), P = (i, j) => miuraVertex(i, j, s);
	const sub = (p, q) => p.map((v, k) => v - q[k]);
	const panel = (i, j) => {
		const p = P(i, j), q = P(i + 1, j), u = P(i, j + 1), e1 = sub(q, p), e2 = sub(u, p);
		let n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
		if (n[2] < 0) n = n.map((v) => -v);   // every panel's "up" side
		const r = P(i + 1, j + 1);
		return { n, c: [0, 1, 2].map((k) => (p[k] + q[k] + r[k] + u[k]) / 4) };
	};
	const ridge = (A, B, at) => A.n.reduce((x, v, k) => x + v * (B.c[k] - at[k]), 0) < 0;
	const out = [];
	for (let j = 1; j < ny; j++) for (let i = 0; i < nx; i++)            // the zigzag creases, between rows
		out.push({ from: [i, j], to: [i + 1, j], m: ridge(panel(i, j - 1), panel(i, j), P(i, j)), zig: true });
	for (let i = 1; i < nx; i++) for (let j = 0; j < ny; j++)            // the straight creases, between columns
		out.push({ from: [i, j], to: [i, j + 1], m: ridge(panel(i - 1, j), panel(i, j), P(i, j)), zig: false });
	return out;
}

// ---- rock salt (sodium chloride) -----------------------------------------------------------------------------------
// see docs/wiki/lattices-and-mirrors.md ("Rock salt")
export const NACL_A = 5.64;          // the side of the cube that repeats, in ångströms (1 Å = a ten-billionth of a metre)
export const RADIUS = { Na: 1.02, Cl: 1.81 };   // ionic radii (Shannon, 1976), Å
// Every ion in an n × n × n block of cubes, in units of half a cube side: whole-number points (x, y, z), sodium
// where x + y + z is even and chloride where it is odd. The unit cell is the cube from 0 to 2.
export function naclIons(n) {
	const out = [];
	for (let x = 0; x <= 2 * n; x++) for (let y = 0; y <= 2 * n; y++) for (let z = 0; z <= 2 * n; z++) out.push({ x, y, z, el: (x + y + z) % 2 ? 'Cl' : 'Na' });
	return out;
}

// ---- timing ------------------------------------------------------------------------------------------------------------
const VIEWS = ['pattern', 'folding', 'crystal'];
const SHOW = ['cycle through all three', ...VIEWS];
const LENGTH = [16, 22, 22];               // seconds per view
const NX = 8, NY = 8;                      // panels across and along
const ease = (s) => s * s * (3 - 2 * s);
const LIVE = { view: 0, theta: 0, S: 0, L: 0, S0: 1, L0: 1, cells: 1 };

export default {
	name: 'Folding a Crystal',
	description:
		'Miura-ori, the fold used for satellite solar panels: a crease pattern of mirrored parallelogram columns, one ' +
		'unit cell repeated like a crystal lattice. It folds in one motion and shrinks both ways at once. Then table ' +
		'salt: a crystal structure whose unit cell of 4 sodium and 4 chloride ions repeats, with mirror planes.',
	tags: ['origami', 'miura-ori', 'crease pattern', 'flat folding', 'crystal lattice', 'unit cell', 'crystal structure', 'rock salt', 'symmetry', 'reflection', 'mirror'],
	category: 'Geometry',
	mode: '3d',
	controls: 'orbit',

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
		const lines = {
			pattern: '\\text{unit cell: } 2 \\times 2 \\text{ panels} \\\\ \\text{neighbouring columns: mirror images} \\\\ ' +
				'\\alpha_1 + \\alpha_3 = \\alpha_2 + \\alpha_4 = 180^\\circ \\\\ ' + caption('Kawasaki: what every flat-folding corner needs.'),
			folding: `\\theta = ${hl(L.theta, 0)}^\\circ \\\\ 2S = ${hl(2 * L.S, 2)} \\quad 2L = ${hl(2 * L.L, 2)} \\\\ ` +
				`\\text{area } ${hl((100 * L.S * L.L) / (L.S0 * L.L0), 0)}\\% \\text{ of flat} \\\\ ` + caption('Squeeze one way and it shrinks the other way too.'),
			crystal: `a = ${NACL_A}\\ \\text{\\AA} \\quad \\text{Na–Cl} = \\tfrac{a}{2} = ${NACL_A / 2}\\ \\text{\\AA} \\\\ ` +
				`${hl(L.cells, 0)} \\text{ unit cells} \\\\ \\text{mirror } x \\leftrightarrow y \\\\ ` + caption('Four sodium, four chloride, repeated forever.'),
		};
		// every line starts at the alignment mark &, so the lines line up on the left
		return `\\begin{aligned}&${lines[VIEWS[L.view]].split(' \\\\ ').join(' \\\\ & ')}\\end{aligned}`;
	},

	params: {
		show: { value: 0, min: 0, max: SHOW.length - 1, step: 1, options: SHOW },
		angle: { value: 65, min: 45, max: 80, step: 1 },     // the panels' sector angle alpha, degrees
		speed: { value: 1, min: 0, max: 3 },
	},

	setup(ctx) {
		ctx.camera.position.set(0, -6.2, 7.4);
		ctx.controls?.target.set(0, 0, 0);
		const root = new THREE.Group();
		ctx.scene.add(root);
		const key = new THREE.DirectionalLight(0xffffff, 3.2); key.position.set(4, -6, 10);
		const fill = new THREE.HemisphereLight(0xdfe8ff, 0x605040, 2.0);
		ctx.scene.add(key, fill);
		return { root, key, fill, sheet: makeSheet(root), crystal: makeCrystal(root) };
	},

	update(ctx, state) {
		const m = ctx.motion, view = VIEWS[m.view];
		LIVE.view = m.view;
		const alpha = (ctx.params.angle * Math.PI) / 180;
		state.sheet.group.visible = view !== 'crystal';
		state.crystal.group.visible = view === 'crystal';
		if (view === 'crystal') state.crystal.update(m.s, ctx.time);
		else {
			// pattern: flat, with a hint of fold so the mountains and valleys read; folding: flat → nearly flat-folded → flat
			const theta = view === 'pattern' ? 0.06 : 1.45 * ease(Math.sin(Math.PI * m.s) ** 1.2);
			state.sheet.update(alpha, theta, view, m.s);
		}
	},

	dispose(ctx, state) {
		ctx.scene.remove(state.root, state.key, state.fill);
		state.root.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); });
	},
};

// ---- the sheet --------------------------------------------------------------------------------------------------------
// see docs/wiki/mesh-geometry-material.md
const MOUNTAIN = new THREE.Color('#ff6b6b'), VALLEY = new THREE.Color('#5aa9ff');
function makeSheet(root) {
	const group = new THREE.Group();
	root.add(group);
	// two triangles per panel, every panel its own corners so it can be shaded flat; columns alternate two paper
	// colours, so the mirror-image pairs are easy to see
	const tris = NX * NY * 6;
	const geo = new THREE.BufferGeometry();
	geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(tris * 3), 3));
	const col = new Float32Array(tris * 3);
	const paper = [new THREE.Color('#f2e6cf'), new THREE.Color('#d9c6a3')];
	for (let p = 0; p < NX * NY; p++) {
		const c = paper[Math.floor(p / NY) % 2];
		for (let v = 0; v < 6; v++) col.set([c.r, c.g, c.b], (p * 6 + v) * 3);
	}
	geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
	const mat = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.8, flatShading: true, emissive: 0x2a241a });
	const mesh = new THREE.Mesh(geo, mat);
	group.add(mesh);
	// crease lines, coloured mountain or valley
	const lineGeo = new THREE.BufferGeometry();
	const nCrease = (NY - 1) * NX + (NX - 1) * NY;
	lineGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(nCrease * 6), 3));
	lineGeo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(nCrease * 6), 3));
	const lines = new THREE.LineSegments(lineGeo, new THREE.LineBasicMaterial({ vertexColors: true }));
	group.add(lines);
	// the unit cell's outline, the two lattice arrows, and a mirror plane
	const cell = new THREE.LineLoop(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(12 * 3), 3)), new THREE.LineBasicMaterial({ color: 0xffd54a }));
	group.add(cell);
	const arrowX = new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), new THREE.Vector3(), 1, 0x7dffb0, 0.3, 0.18);
	const arrowY = new THREE.ArrowHelper(new THREE.Vector3(0, 1, 0), new THREE.Vector3(), 1, 0x7dffb0, 0.3, 0.18);
	group.add(arrowX, arrowY);
	const mirror = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0x9ad8ff, transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false }));
	group.add(mirror);
	// the flat sheet's outline, so the folding view shows how far it has shrunk
	const footprint = new THREE.LineLoop(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(12), 3)), new THREE.LineDashedMaterial({ color: 0x8899aa, dashSize: 0.15, gapSize: 0.1 }));
	group.add(footprint);
	const flash = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(36), 3)), new THREE.MeshBasicMaterial({ color: 0x7dffb0, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false }));
	group.add(flash);
	let lastAlpha = -1, mv = null;

	return {
		group,
		update(alpha, theta, view, s) {
			const sz = miuraSizes(1, 1, alpha, theta), flat = miuraSizes(1, 1, alpha, 0);
			LIVE.theta = (theta * 180) / Math.PI; LIVE.S = sz.S; LIVE.L = sz.L; LIVE.S0 = flat.S; LIVE.L0 = flat.L;
			// centre the sheet on the origin
			const cx = (NX * sz.S) / 2, cy = (NY * sz.L + sz.V) / 2, cz = sz.H / 2;
			const P = (i, j) => { const v = miuraVertex(i, j, sz); return [v[0] - cx, v[1] - cy, v[2] - cz]; };
			const pos = geo.attributes.position.array;
			let k = 0;
			for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) {
				for (const [di, dj] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) { pos.set(P(i + di, j + dj), k); k += 3; }
			}
			geo.attributes.position.needsUpdate = true;
			geo.computeVertexNormals();
			geo.computeBoundingSphere();
			if (alpha !== lastAlpha) { mv = creases(NX, NY, 1, 1, alpha); lastAlpha = alpha; }
			const lp = lineGeo.attributes.position.array, lc = lineGeo.attributes.color.array;
			mv.forEach((c, n) => {
				// lifted a hair off the paper on the side you see, so the lines aren't hidden in it
				const a = P(...c.from), b = P(...c.to);
				lp.set([a[0], a[1], a[2] + 0.01, b[0], b[1], b[2] + 0.01], n * 6);
				const col = c.m ? MOUNTAIN : VALLEY;
				lc.set([col.r, col.g, col.b, col.r, col.g, col.b], n * 6);
			});
			lineGeo.attributes.position.needsUpdate = lineGeo.attributes.color.needsUpdate = true;
			// unit cell: panels (2,2)–(3,3), traced round its edge
			const ring = [[2, 2], [3, 2], [4, 2], [4, 3], [4, 4], [3, 4], [2, 4], [2, 3]].map(([i, j]) => P(i, j));
			const cp = cell.geometry.attributes.position.array;
			ring.forEach((p, n) => cp.set([p[0], p[1], p[2] + 0.02], n * 3));
			cell.geometry.setDrawRange(0, ring.length);
			cell.geometry.attributes.position.needsUpdate = true;
			// lattice arrows: from a corner to the same corner one repeat over
			const o = P(2, 2), ox = P(4, 2), oy = P(2, 4);
			arrowX.position.set(o[0], o[1], o[2] + 0.05); arrowY.position.set(o[0], o[1], o[2] + 0.05);
			arrowX.setLength(Math.max(0.05, ox[0] - o[0]), 0.3, 0.18); arrowY.setLength(Math.max(0.05, oy[1] - o[1]), 0.3, 0.18);
			arrowX.visible = arrowY.visible = footprint.visible = view === 'folding';
			const fw = (NX * flat.S) / 2, fh = (NY * flat.L + flat.V) / 2, fz = -sz.H / 2;
			footprint.geometry.attributes.position.array.set([-fw, -fh, fz, fw, -fh, fz, fw, fh, fz, -fw, fh, fz]);
			footprint.geometry.attributes.position.needsUpdate = true;
			footprint.computeLineDistances();
			cell.visible = true;
			// pattern view: a mirror plane through a straight crease; one panel lights up, then its mirror image
			mirror.visible = flash.visible = view === 'pattern';
			if (view === 'pattern') {
				const mx = P(4, 0)[0];
				mirror.position.set(mx, 0, 0); mirror.rotation.set(0, Math.PI / 2, 0); mirror.scale.set(2.2, NY * sz.L + 1, 1);
				const pick = s < 0.5 ? 3 : 4;      // the panel left of the mirror, then the one right of it
				const j = 5, f = flash.geometry.attributes.position.array;
				const corners = [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]].map(([di, dj]) => P(pick + di, j + dj));
				corners.forEach((p, n) => f.set([p[0], p[1], p[2] + 0.015], n * 3));
				flash.geometry.attributes.position.needsUpdate = true;
				flash.material.opacity = 0.25 + 0.35 * Math.abs(Math.sin(s * Math.PI * 4));
			}
		},
	};
}

// ---- the crystal -------------------------------------------------------------------------------------------------------
// see docs/wiki/instancing.md
const ANG = 0.27;   // screen units per ångström
function makeCrystal(root) {
	const group = new THREE.Group();
	root.add(group);
	const N = 3;
	const ions = naclIons(N);
	const half = (NACL_A / 2) * ANG;
	const make = (el, color) => {
		const list = ions.filter((p) => p.el === el);
		// ions drawn at half their real size, so the inside of the crystal can be seen
		const mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(RADIUS[el] * ANG * 0.5, 20, 14), new THREE.MeshStandardMaterial({ color, roughness: 0.35, metalness: 0.05, emissive: color, emissiveIntensity: 0.25 }), list.length);
		group.add(mesh);
		return { mesh, list };
	};
	const na = make('Na', '#b18cff'), cl = make('Cl', '#57e08a');
	// the cube edges of the unit cell, and a mirror plane along the diagonal x = y
	const box = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(2 * half, 2 * half, 2 * half)), new THREE.LineBasicMaterial({ color: 0xffd54a, linewidth: 2 }));
	group.add(box);
	const mirror = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0x9ad8ff, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false }));
	group.add(mirror);
	const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1), zero = new THREE.Vector3(0, 0, 0);
	const c = N * half;   // the middle of the block
	return {
		group,
		update(s, time) {
			// first the one unit cell (cube 0..2 in half-steps), then the rest of the block fills in cell by cell
			const cellsShown = Math.max(1, Math.min(N ** 3, Math.round(1 + ease(Math.min(1, Math.max(0, (s - 0.3) / 0.4))) * (N ** 3 - 1))));
			LIVE.cells = cellsShown;
			const order = [];   // cells sorted by distance from the first one
			for (let x = 0; x < N; x++) for (let y = 0; y < N; y++) for (let z = 0; z < N; z++) order.push([x, y, z]);
			order.sort((u, v) => u[0] + u[1] + u[2] - (v[0] + v[1] + v[2]));
			const inShown = (p) => { for (const [x, y, z] of order.slice(0, cellsShown)) if (p.x >= 2 * x && p.x <= 2 * x + 2 && p.y >= 2 * y && p.y <= 2 * y + 2 && p.z >= 2 * z && p.z <= 2 * z + 2) return true; return false; };
			for (const { mesh, list } of [na, cl]) {
				list.forEach((p, i) => {
					m4.compose(new THREE.Vector3(p.x * half - c, p.y * half - c, p.z * half - c), q, inShown(p) ? one : zero);
					mesh.setMatrixAt(i, m4);
				});
				mesh.instanceMatrix.needsUpdate = true;
			}
			box.position.set(half - c, half - c, half - c);
			// the mirror plane appears once the block is complete; x ↔ y swaps leave every ion on an ion of the same kind
			mirror.visible = s > 0.72;
			mirror.position.set(0, 0, 0);
			mirror.rotation.set(Math.PI / 2, 0, Math.PI / 4, 'ZYX');   // stood upright, then turned to the diagonal x = y
			mirror.scale.set(2 * c * Math.SQRT2 + 0.6, 2 * c + 0.6, 1);
			group.rotation.z = time * 0.08;
		},
	};
}
