// SIGNAL / ORIGIN: the alien structures. Each builder returns
//   { group, update(days, era, dt), focus(index) → { target, dist, view }, setIR(on) }
// `days` is the watch clock (orbits move at their real speeds), `era` the construction slider in years.
// Distances are squeezed so everything fits on screen: the star is 1 unit wide (radius), and an orbit's display
// radius is set by hand. Sizes of clumps and rafts are true to the star's size, except where noted.
// see docs/wiki/instancing.md (thousands of copies of one shape in one draw)
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { builtShare } from './models.js';
import { rng, hohmannDays } from './physics.js';

import { loadModels, modelGeometry, irMaterials } from './models3d.js';
const TAU = Math.PI * 2;
const tmpM = new THREE.Matrix4(), tmpQ = new THREE.Quaternion(), tmpS = new THREE.Vector3(), tmpP = new THREE.Vector3();
const ORIGIN = new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0);

// Earth is along +z. A point on a circular orbit of radius r, tilted so that at angle 0 it sits in front of the
// star at height b (in star radii): the same geometry the light-curve model uses, so dips and 3D agree.
export function tiltedOrbit(r, b, angle, out = new THREE.Vector3()) {
  const tilt = Math.asin(Math.max(-0.99, Math.min(0.99, b / r)));
  const x = r * Math.sin(angle), z0 = r * Math.cos(angle);
  return out.set(x, z0 * Math.sin(tilt), z0 * Math.cos(tilt));
}

function irSwap(mat, irColor) {
  const base = { color: mat.color.clone(), emissive: mat.emissive.clone(), ei: mat.emissiveIntensity };
  return (on) => {
    if (on) { mat.color.set(0x050505); mat.emissive.set(irColor); mat.emissiveIntensity = 1.4; }
    else { mat.color.copy(base.color); mat.emissive.copy(base.emissive); mat.emissiveIntensity = base.ei; }
  };
}

// Swap an InstancedMesh's stand-in shape for a Blender model, keeping every copy where it is. Returns the new
// infrared switch (see irMaterials in models3d.js).
function swapIn(mesh, model, size) {
  mesh.geometry.dispose();
  mesh.geometry = modelGeometry(model, size);
  mesh.material = model.materials;
  const store = [];
  return (on) => irMaterials(model.materials, on, store);
}

// ---- collector swarm (Tabby's Star) -----------------------------------------------------------------------------
function swarm(spec, ctx) {
  const { clumps, period } = ctx.models.swarm;
  const R = 6;
  const PER = 700, LOOSE = 1800;
  const geo = new THREE.PlaneGeometry(0.038, 0.038);
  const mat = new THREE.MeshStandardMaterial({ color: 0x9fb4d4, metalness: 0.35, roughness: 0.35, side: THREE.DoubleSide, emissive: 0x0a1020 });
  const n = clumps.length * PER + LOOSE;
  const mesh = new THREE.InstancedMesh(geo, mat, n);
  mesh.userData.info = 'collector';
  const r = rng(77);
  // each panel: which clump, where in it (along the orbit, across, up), and a spin
  const parts = [];
  for (const c of clumps) {
    const tail = c.parts[c.parts.length - 1].dx;   // negative: the tail trails behind
    for (let k = 0; k < PER; k++) {
      const along = Math.pow(r(), 1.6) * tail;      // most panels in the head
      const spread = c.head * (1 - 0.4 * (along / tail || 0));
      const a = r() * TAU, rr = Math.sqrt(r()) * spread;
      parts.push({ c, along: along + c.head * 0.6, dx: rr * Math.cos(a), dy: rr * Math.sin(a), spin: r() * TAU });
    }
  }
  // the thin, spread-out part of the swarm, all around the orbit
  for (let k = 0; k < LOOSE; k++) parts.push({ c: null, angle: r() * TAU, dr: (r() - 0.5) * 1.2, dy: (r() - 0.5) * 0.8, spin: r() * TAU });
  const group = new THREE.Group();
  group.add(mesh);
  // the orbit, faint
  const ring = new THREE.Mesh(new THREE.TorusGeometry(R, 0.004, 4, 256), new THREE.MeshBasicMaterial({ color: 0x3b5b86, transparent: true, opacity: 0.35 }));
  ring.rotation.x = Math.PI / 2;
  group.add(ring);
  const look = new THREE.Object3D();
  const posOf = (p, days, out) => {
    if (p.c) {
      // in the model, the clump's head is at x = (days + shift - t) * speed (star radii) when it crosses the star;
      // in 3D the same clump goes round the squeezed orbit once per real period
      const ang = (TAU * (days + p.c.shift - p.c.t)) / period + p.along / R;
      tiltedOrbit(R + p.dx * 0.6, p.c.b + p.dy, ang, out);
    } else {
      out.set(Math.sin(p.angle + (TAU * days) / period) * (R + p.dr), p.dy, Math.cos(p.angle + (TAU * days) / period) * (R + p.dr));
    }
    return out;
  };
  return {
    group,
    update(days, era) {
      const share = builtShare(era, spec.era);
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        const show = p.c ? (i % PER) / PER < share : (p.angle / TAU) < share;
        posOf(p, days, tmpP);
        look.position.copy(tmpP);
        look.lookAt(ORIGIN);                      // collectors face the star
        look.rotateZ(p.spin);
        tmpS.setScalar(show ? 1 : 0);
        tmpM.compose(tmpP, look.quaternion, tmpS);
        mesh.setMatrixAt(i, tmpM);
      }
      mesh.instanceMatrix.needsUpdate = true;
    },
    focus(index = 0) {
      const c = clumps[index];
      return { time: c.t - c.shift, view: 'earth', target: new THREE.Vector3(0, 0, 0), dist: 13, note: `Clump ${index + 1}: ${(c.depth * 100).toFixed(c.depth < 0.01 ? 1 : 0)} % dip` };
    },
    setIR: irSwap(mat, 0x6a2a10),
    useModel(ms) { return swapIn(mesh, ms.collector, 0.046); },
    pick: mesh,
  };
}

// ---- builder ships, on Hohmann transfers between two orbits ----------------------------------------------------------
// see docs/wiki/signal-origin.md ("Why the ships move the way they do")
function shipGeometry() {
  const body = new THREE.BoxGeometry(0.05, 0.035, 0.16);
  const finL = new THREE.BoxGeometry(0.16, 0.004, 0.1); finL.translate(0.105, 0, -0.02);
  const finR = finL.clone(); finR.translate(-0.21, 0, 0);
  const dish = new THREE.ConeGeometry(0.035, 0.03, 12, 1, true); dish.rotateX(-Math.PI / 2); dish.translate(0, 0, 0.095);
  const tank = new THREE.SphereGeometry(0.025, 10, 8); tank.translate(0, 0, -0.1);
  return mergeGeometries([body, finL, finR, dish, tank].map((g) => g.toNonIndexed()));
}
function ships(spec, ctx) {
  const n = spec.count;
  const mat = new THREE.MeshStandardMaterial({ color: 0xcfc6b8, metalness: 0.4, roughness: 0.5, emissive: 0x1a0d05 });
  const mesh = new THREE.InstancedMesh(shipGeometry(), mat, n);
  mesh.userData.info = 'ship';
  const r = rng(ctx.seed + 5);
  const [inner, outer] = ctx.routes;
  const auPerUnit = ctx.auPerUnit, M = ctx.sys.star.M;
  // each ship: its route's two radii, the angle it leaves from, its trip time (real Hohmann days) and how long it
  // waits at each end loading or unloading
  const list = Array.from({ length: n }, () => {
    const r1 = inner + (r() - 0.5) * 0.3, r2 = outer + (r() - 0.5) * 0.6;
    const trip = hohmannDays(r1 * auPerUnit, r2 * auPerUnit, M);
    const wait = trip * (0.25 + r() * 0.3);
    return { r1, r2, a0: r() * TAU, trip, wait, cycle: 2 * (trip + wait), phase: r(), tilt: (r() - 0.5) * 0.2, docked: -1 };
  });
  const group = new THREE.Group();
  group.add(mesh);
  // a few routes drawn faintly, so the ships' paths are readable
  const lines = new THREE.Group();
  for (const s of list.slice(0, 6)) {
    const pts = [];
    for (let k = 0; k <= 64; k++) pts.push(transferPoint(s, k / 64, new THREE.Vector3()));
    lines.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x6a7f99, transparent: true, opacity: 0.22 })));
  }
  group.add(lines);
  const prev = new THREE.Vector3(), cur = new THREE.Vector3();
  const obj = new THREE.Object3D();
  return {
    group,
    update(days, era, dt, events) {
      const share = builtShare(era, spec.era);
      lines.visible = share > 0;
      list.forEach((s, i) => {
        const on = i / n < share * 1.2 && share > 0;
        const t = (((days / s.cycle + s.phase) % 1) + 1) % 1 * s.cycle;
        // which leg of the round trip, and how far along it
        let dock = -1, f = 1, back = false;
        if (t < s.trip) f = t / s.trip;
        else if (t < s.trip + s.wait) dock = 1;
        else if (t < 2 * s.trip + s.wait) { f = (t - s.trip - s.wait) / s.trip; back = true; }
        else { back = true; dock = 0; }
        shipAt(s, f, back, cur);
        if (on && dock !== -1 && s.docked !== dock) events.push({ kind: 'dock', pos: cur.clone() });
        s.docked = dock;
        // point the nose along the path; "up" points away from the star, which keeps the radiator fins edge-on
        // to it (so they don't soak up its light): that is how real spacecraft with radiators fly
        if (dock === -1) shipAt(s, Math.min(1, f + 0.01), back, prev); else prev.copy(cur).add(tmpS.set(-cur.z, 0, cur.x).multiplyScalar(0.01));
        obj.position.copy(cur);
        obj.up.copy(cur).normalize();
        obj.lookAt(prev.distanceToSquared(cur) > 1e-10 ? prev : tmpP.copy(cur).add(UP));
        obj.scale.setScalar(on ? 0.6 : 0);
        obj.updateMatrix();
        mesh.setMatrixAt(i, obj.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    },
    focus(i = 0) {
      const s = list[i % n];
      const at = new THREE.Vector3();
      return { follow: () => { mesh.getMatrixAt(i % n, tmpM); return at.setFromMatrixPosition(tmpM); }, dist: 0.9, note: `A builder ship: ${Math.round(s.trip)} days each way` };
    },
    setIR: irSwap(mat, 0xff7a2a),
    useModel(ms) { return swapIn(mesh, ms.hauler, 0.34); },
    pick: mesh,
    list,
  };
}
// half of an ellipse touching both orbits, timed by Kepler's law (fast near the star, slow far out)
function transferPoint(s, f, out) {
  const a = (s.r1 + s.r2) / 2, e = (s.r2 - s.r1) / (s.r2 + s.r1);
  // solve Kepler's equation M = E − e sin E for the eccentric anomaly E (a few Newton steps)
  const Mn = Math.PI * f;
  let E = Mn;
  for (let k = 0; k < 6; k++) E -= (E - e * Math.sin(E) - Mn) / (1 - e * Math.cos(E));
  const nu = 2 * Math.atan2(Math.sqrt(1 + e) * Math.sin(E / 2), Math.sqrt(1 - e) * Math.cos(E / 2));
  const rr = a * (1 - e * Math.cos(E));
  const ang = s.a0 + nu;
  return out.set(Math.cos(ang) * rr, Math.sin(ang) * rr * s.tilt, Math.sin(ang) * rr);
}
function shipAt(s, f, back, out) {
  if (!back) return transferPoint(s, f, out);
  // coming home: the other half of the same ellipse, from the far end back to the start
  transferPoint(s, f, out);
  const ang = Math.atan2(out.z, out.x) + Math.PI, rr = Math.hypot(out.x, out.z);
  const rIn = s.r1 + s.r2 - rr;
  return out.set(Math.cos(ang) * rIn, out.y, Math.sin(ang) * rIn);
}

// ---- mining world with a mass driver --------------------------------------------------------------------------------
function factory(spec, ctx) {
  const group = new THREE.Group();
  const R = spec.at;
  const tex = rockTexture(ctx.seed);
  const planet = new THREE.Mesh(new THREE.SphereGeometry(0.16, 48, 32), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95, metalness: 0.05 }));
  planet.userData.info = 'mine';
  group.add(planet);
  // the mass driver: a straight track on the surface, and ingots flying off its end
  const track = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.012, 0.32), new THREE.MeshStandardMaterial({ color: 0x9aa7b5, emissive: 0x223344, metalness: 0.8, roughness: 0.3 }));
  track.position.set(0, 0.16, 0); planet.add(track);
  const N = 60;
  const pellets = new THREE.InstancedMesh(new THREE.BoxGeometry(0.012, 0.012, 0.02), new THREE.MeshBasicMaterial({ color: 0xffd9a0 }), N);
  group.add(pellets);
  const scars = new THREE.Mesh(new THREE.SphereGeometry(0.162, 48, 32), new THREE.MeshBasicMaterial({ color: 0xff8844, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
  planet.add(scars);
  let lastShot = 0;
  const period = ctx.periodAt(R);
  return {
    group,
    update(days, era, dt, events) {
      const share = builtShare(era, spec.era);
      const ang = (TAU * days) / period;
      planet.position.set(Math.cos(ang) * R, 0, Math.sin(ang) * R);
      planet.rotation.y = ang * 3;
      scars.material.opacity = 0.12 * Math.min(1, share * 3);
      const active = era >= spec.era[0];
      track.visible = active;
      // one ingot every ~0.4 watch-days while mining runs; they fly outward along the planet's motion
      const rate = 2.5;
      if (active && Math.floor(days * rate) !== lastShot) { if (Math.random() < 0.3) events.push({ kind: 'pew', pos: planet.position.clone() }); lastShot = Math.floor(days * rate); }
      for (let i = 0; i < N; i++) {
        const age = ((days * rate - i) / N) % 1;
        const d = active ? age : 0;
        const dir = new THREE.Vector3(-Math.sin(ang), 0.15, Math.cos(ang)).normalize();
        tmpP.copy(planet.position).addScaledVector(dir, 0.18 + d * 2.2).addScaledVector(tmpS.set(Math.cos(ang), 0, Math.sin(ang)), d * d * 0.8);
        tmpM.compose(tmpP, tmpQ.identity(), tmpS.setScalar(active && age > 0.01 ? 1 : 0));
        pellets.setMatrixAt(i, tmpM);
      }
      pellets.instanceMatrix.needsUpdate = true;
    },
    focus() { return { follow: () => planet.position, dist: 1.1, note: 'The mining world' }; },
    setIR(on) { scars.material.color.set(on ? 0xffaa55 : 0xff8844); },
    pick: planet,
  };
}
function dotTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 32;
  const g = c.getContext('2d');
  const r = g.createRadialGradient(16, 16, 0, 16, 16, 16);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.4, 'rgba(255,255,255,0.5)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 32, 32);
  return new THREE.CanvasTexture(c);
}
function rockTexture(seed) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128;
  const g = c.getContext('2d'); const r = rng(seed);
  g.fillStyle = '#6d6259'; g.fillRect(0, 0, 256, 128);
  for (let k = 0; k < 260; k++) {
    const x = r() * 256, y = r() * 128, s = 1 + r() ** 3 * 14;
    g.fillStyle = `rgba(${r() < 0.5 ? '40,34,30' : '150,138,124'},${0.25 + r() * 0.3})`;
    g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill();
  }
  // strip-mined terraces: lighter bands where the crust has been taken
  g.fillStyle = 'rgba(190,170,140,0.35)';
  for (let k = 0; k < 6; k++) g.fillRect(0, 30 + k * 12, 256, 4);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// ---- ring habitat ----------------------------------------------------------------------------------------------------
function ring(spec, ctx) {
  const group = new THREE.Group();
  const R = spec.at;
  const mat = new THREE.MeshStandardMaterial({ color: 0x9c958a, metalness: 0.5, roughness: 0.45, emissive: 0x0d1a0a });
  const lit = new THREE.MeshBasicMaterial({ color: 0x9fe08a, transparent: true, opacity: 0.6 });
  let mesh = null, inner = null, built = -1;
  const rebuild = (share) => {
    if (mesh) { group.remove(mesh, inner); mesh.geometry.dispose(); inner.geometry.dispose(); }
    const arc = Math.max(0.001, share) * TAU;
    mesh = new THREE.Mesh(new THREE.TorusGeometry(R, 0.05, 10, 360, arc), mat);
    inner = new THREE.Mesh(new THREE.TorusGeometry(R - 0.045, 0.012, 6, 360, arc), lit);
    mesh.rotation.x = inner.rotation.x = Math.PI / 2;
    mesh.userData.info = 'habitat';
    group.add(mesh, inner);
  };
  const tilt = new THREE.Group();
  group.rotation.z = 0.12;
  return {
    group,
    update(days, era) {
      const share = builtShare(era, spec.era);
      const q = Math.round(share * 64) / 64;
      if (q !== built) { built = q; rebuild(q); }
      group.visible = q > 0;
      group.rotation.y = (TAU * days) / ctx.periodAt(R);
    },
    focus() { return { target: new THREE.Vector3(R * 0.7, 0.4, R * 0.7), dist: 1.6, note: 'The ring habitat' }; },
    setIR: (on) => { irSwap(mat, 0xd65a20)(on); lit.opacity = on ? 0.1 : 0.6; },
    get pick() { return mesh; },
    tilt,
  };
}

// ---- star lifting ---------------------------------------------------------------------------------------------------
function lifter(spec, ctx) {
  const group = new THREE.Group();
  const STATIONS = 16;
  let modelled = false;
  const st = new THREE.InstancedMesh(new THREE.TorusGeometry(0.06, 0.018, 8, 20), new THREE.MeshStandardMaterial({ color: 0xb8c4d6, metalness: 0.8, roughness: 0.3, emissive: 0x112244 }), STATIONS);
  st.userData.info = 'lifter';
  group.add(st);
  const band = new THREE.Mesh(new THREE.TorusGeometry(1.32, 0.006, 6, 200), new THREE.MeshBasicMaterial({ color: 0x66aaff, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending }));
  band.rotation.x = Math.PI / 2; group.add(band);
  // plasma boiling off the poles, glowing pink-red like hydrogen does (656 nm, the H-alpha line)
  const P = 1600;
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(P * 3), seeds = new Float32Array(P * 3);
  const r = rng(101);
  for (let i = 0; i < P; i++) seeds.set([r(), r() * TAU, r() < 0.5 ? 1 : -1], i * 3);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({ map: dotTexture(), color: 0xff5a7a, size: 0.06, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false });
  const plasma = new THREE.Points(geo, mat);
  plasma.userData.info = 'lifter';
  group.add(plasma);
  let pulse = 0;
  return {
    group,
    update(days, era, dt, events) {
      const share = builtShare(era, spec.era);
      const active = era >= spec.era[0];
      group.visible = active;
      for (let i = 0; i < STATIONS; i++) {
        const on = i / STATIONS < share;
        const a = (i / STATIONS) * TAU + days * 0.6;
        tmpP.set(Math.cos(a) * 1.32, 0, Math.sin(a) * 1.32);
        // the model faces the star, heat shield first; the old stand-in ring sat side-on
        tmpQ.setFromAxisAngle(UP, modelled ? Math.PI / 2 - a : -a);
        tmpM.compose(tmpP, tmpQ, tmpS.setScalar(on ? 1 : 0));
        st.setMatrixAt(i, tmpM);
      }
      st.instanceMatrix.needsUpdate = true;
      // each particle rises from near a pole, spreads into a cone and fades out towards the collectors
      for (let i = 0; i < P; i++) {
        const [s, a, side] = seeds.subarray(i * 3, i * 3 + 3);
        const f = (s + days * 0.35) % 1;
        const rad = 0.05 + f * 0.9 * (0.3 + s * 0.7);
        const h = 1 + f * 2.4;
        pos[i * 3] = Math.cos(a + f) * rad; pos[i * 3 + 1] = side * h; pos[i * 3 + 2] = Math.sin(a + f) * rad;
      }
      geo.attributes.position.needsUpdate = true;
      mat.opacity = 0.75 * share;
      pulse += dt;
      if (share > 0 && pulse > 2.2) { pulse = 0; events.push({ kind: 'wub' }); }
    },
    focus() { return { target: new THREE.Vector3(0, 1.3, 0), dist: 6.5, dir: new THREE.Vector3(1, 0.25, 0.7), note: 'Star-lifting: plasma pulled off the poles' }; },
    setIR(on) { mat.color.set(on ? 0xffb060 : 0xff5a7a); },
    useModel(ms) { modelled = true; const ir = swapIn(st, ms.lifter, 0.2); return (on) => { ir(on); mat.color.set(on ? 0xffb060 : 0xff5a7a); }; },
    pick: st,
  };
}

// ---- isotope injector (Przybylski) --------------------------------------------------------------------------------------
function injector(spec, ctx) {
  const group = new THREE.Group();
  const R = 2.6;
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 1.1, 16), new THREE.MeshStandardMaterial({ color: 0xa0a8b0, metalness: 0.85, roughness: 0.3, emissive: 0x0b2015 }));
  body.userData.info = 'injector';
  const rings = new THREE.InstancedMesh(new THREE.TorusGeometry(0.07, 0.012, 6, 16), new THREE.MeshStandardMaterial({ color: 0x77ffaa, emissive: 0x115533 }), 8);
  for (let k = 0; k < 8; k++) { tmpM.compose(tmpP.set(0, -0.5 + k / 7, 0), tmpQ.setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2), tmpS.setScalar(1)); rings.setMatrixAt(k, tmpM); }
  const rig = new THREE.Group(); rig.add(body, rings);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1, 6), new THREE.MeshBasicMaterial({ color: 0x9dffc0, transparent: true, opacity: 0, blending: THREE.AdditiveBlending }));
  group.add(rig, beam);
  let fire = 0, next = 3;
  return {
    group,
    update(days, era, dt, events) {
      const active = era >= spec.era[0];
      group.visible = active;
      const ang = days * 0.08;
      rig.position.set(Math.cos(ang) * R, 0.35, Math.sin(ang) * R);
      rig.lookAt(ORIGIN); rig.rotateX(Math.PI / 2);
      next -= dt;
      if (active && next <= 0) {
        next = 4 + Math.random() * 4; fire = 1;
        events.push({ kind: 'zap', hit: rig.position.clone().normalize() });
      }
      fire = Math.max(0, fire - dt * 1.5);
      const from = rig.position.clone().multiplyScalar(0.8), to = rig.position.clone().normalize();
      beam.position.copy(from).add(to).multiplyScalar(0.5);
      beam.scale.y = from.distanceTo(to);
      beam.lookAt(to); beam.rotateX(Math.PI / 2);
      beam.material.opacity = fire;
    },
    focus() { return { follow: () => rig.position, dist: 2.2, note: 'The injector: firing reactor waste into the star' }; },
    setIR() {},
    pick: body,
  };
}

// ---- statites: mirrors that hover on light pressure --------------------------------------------------------------------
function statites(spec, ctx) {
  const n = spec.count;
  const mat = new THREE.MeshStandardMaterial({ color: 0xe8eef5, metalness: 0.3, roughness: 0.25, side: THREE.DoubleSide, emissive: 0x2a2d33 });
  const mesh = new THREE.InstancedMesh(new THREE.CircleGeometry(0.16, 6), mat, n);
  mesh.userData.info = 'statite';
  const r = rng(ctx.seed + 9);
  const spots = Array.from({ length: n }, (_, i) => {
    const pole = i % 2 ? 1 : -1, a = r() * TAU, lat = 0.35 + r() * 0.5, d = 1.9 + r() * 0.9;
    return new THREE.Vector3(Math.cos(a) * Math.cos(lat), pole * Math.sin(lat) + pole * 0.3, Math.sin(a) * Math.cos(lat)).normalize().multiplyScalar(d);
  });
  const obj = new THREE.Object3D();
  const group = new THREE.Group(); group.add(mesh);
  return {
    group,
    update(days, era) {
      const share = builtShare(era, spec.era);
      spots.forEach((p, i) => {
        obj.position.copy(p); obj.lookAt(ORIGIN);   // a statite does not orbit: it stays put, facing the star
        obj.scale.setScalar(i / n < share ? 1 : 0); obj.updateMatrix(); mesh.setMatrixAt(i, obj.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    },
    focus() { return { target: spots[0].clone(), dist: 1.4, note: 'A statite: it hovers, it does not orbit' }; },
    setIR: irSwap(mat, 0x803010),
    useModel(ms) { return swapIn(mesh, ms.statite, 0.36); },
    pick: mesh,
  };
}

// ---- habitat shell, a partial Dyson sphere (Hephaistos) -------------------------------------------------------------------
// see docs/wiki/dyson-spheres.md
function shell(spec, ctx) {
  const R = 3;
  const N = 2600;
  // how many tiles of this size cover `cover` of the sphere
  const tileR = 0.075;
  const want = Math.round((spec.cover * 4 * Math.PI * R * R) / (Math.PI * tileR * tileR));
  const n = Math.min(N, want);
  const mat = new THREE.MeshStandardMaterial({ color: 0x3a4250, metalness: 0.6, roughness: 0.4, side: THREE.DoubleSide, emissive: 0x050608 });
  const mesh = new THREE.InstancedMesh(new THREE.CircleGeometry(tileR, 6), mat, n);
  mesh.userData.info = 'shell';
  const r = rng(ctx.seed + 3);
  // tiles gather in bands (each band is a set of towns sharing an orbit plane), so the shell looks lived-in
  const bands = Array.from({ length: 9 }, () => ({ axis: new THREE.Vector3(r() - 0.5, r() * 2 - 1, r() - 0.5).normalize(), speed: 0.05 + r() * 0.08 }));
  const tiles = Array.from({ length: n }, () => {
    const b = bands[Math.floor(r() * bands.length)];
    return { b, a: r() * TAU, w: (r() - 0.5) * 0.5 };
  });
  const obj = new THREE.Object3D();
  const group = new THREE.Group(); group.add(mesh);
  const q = new THREE.Quaternion();
  return {
    group,
    update(days, era) {
      const share = builtShare(era, spec.era);
      tiles.forEach((t, i) => {
        q.setFromUnitVectors(UP, t.b.axis);
        const a = t.a + days * t.b.speed;
        obj.position.set(Math.cos(a) * Math.cos(t.w), Math.sin(t.w), Math.sin(a) * Math.cos(t.w)).multiplyScalar(R).applyQuaternion(q);
        obj.lookAt(ORIGIN);
        obj.scale.setScalar(i / n < share ? 1 : 0);
        obj.updateMatrix(); mesh.setMatrixAt(i, obj.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    },
    focus() { return { target: new THREE.Vector3(0, 0, 0), dist: 7.5, ir: true, note: `${Math.round(spec.cover * 100)} % of the sky around the star covered` }; },
    setIR: irSwap(mat, spec.Tw > 400 ? 0xff8a3a : 0xd8502a),
    pick: mesh,
  };
}

// ---- self-copying seeders ---------------------------------------------------------------------------------------------------
function seeders(spec, ctx) {
  const n = spec.count;
  const mat = new THREE.MeshStandardMaterial({ color: 0x9be0c8, metalness: 0.5, roughness: 0.4, emissive: 0x06261c });
  const mesh = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.035), mat, n);
  mesh.userData.info = 'seeder';
  const r = rng(ctx.seed + 11);
  const orb = Array.from({ length: n }, () => ({ R: 1.5 + r() * 1.3, a: r() * TAU, inc: (r() - 0.5) * 0.6, node: r() * TAU }));
  const group = new THREE.Group(); group.add(mesh);
  // an asteroid being eaten
  const rock = new THREE.Mesh(new THREE.IcosahedronGeometry(0.12, 1), new THREE.MeshStandardMaterial({ color: 0x6b5f55, roughness: 1, flatShading: true }));
  rock.userData.info = 'seeder';
  group.add(rock);
  return {
    group,
    update(days, era) {
      // copies double every few centuries: the count grows like a doubling curve, not a straight line
      const share = builtShare(era, spec.era);
      const visible = Math.max(1, Math.round(n * Math.pow(2, -12 * (1 - share))));
      orb.forEach((o, i) => {
        const a = o.a + (TAU * days) / ctx.periodAt(o.R);
        tmpP.set(Math.cos(a) * o.R, Math.sin(a) * o.R * o.inc, Math.sin(a) * o.R).applyAxisAngle(UP, o.node);
        tmpQ.setFromEuler(new THREE.Euler(days, a, 0));
        tmpM.compose(tmpP, tmpQ, tmpS.setScalar(i < visible ? 1 : 0));
        mesh.setMatrixAt(i, tmpM);
      });
      mesh.instanceMatrix.needsUpdate = true;
      const ra = (TAU * days) / ctx.periodAt(2.4);
      rock.position.set(Math.cos(ra) * 2.4, 0.1, Math.sin(ra) * 2.4);
      rock.scale.setScalar(1 - 0.7 * share);
      rock.rotation.set(days * 0.3, days * 0.2, 0);
    },
    focus() { return { follow: () => rock.position, dist: 1.2, note: 'Seed machines eating an asteroid' }; },
    setIR: irSwap(mat, 0xff8a3a),
    pick: mesh,
  };
}

// ---- free rafts (the Random Transiter) ------------------------------------------------------------------------------------
function rafts(spec, ctx) {
  const list = ctx.models.rafts.rafts;
  const DRAW = 4;   // rafts are drawn 4 times bigger than they are, or they would be specks
  const tex = raftTexture();
  const group = new THREE.Group();
  const meshes = list.map((k, i) => {
    const m = new THREE.Mesh(new THREE.CircleGeometry(k.rad * DRAW, 32), new THREE.MeshStandardMaterial({ map: tex, transparent: true, side: THREE.DoubleSide, metalness: 0.3, roughness: 0.6, emissive: 0x0b1a08 }));
    m.userData.info = 'raft'; m.userData.index = i;
    const r = rng(500 + i);
    // a period over 90 days, so in the 87 days K2 watched each raft crossed only once
    k.P = 90 + r() * 160; k.Rorb = 2.2 + r() * 4.5;
    group.add(m);
    return m;
  });
  return {
    group,
    update(days, era) {
      const share = builtShare(era, spec.era);
      meshes.forEach((m, i) => {
        const k = list[i];
        tiltedOrbit(k.Rorb, k.b, (TAU * (days - k.t)) / k.P, m.position);
        m.lookAt(ORIGIN);
        m.visible = i / meshes.length < share;
      });
    },
    focus(i = 0) { const k = list[i]; return { time: k.t, view: 'earth', target: new THREE.Vector3(0, 0, 0), dist: 13, note: `Raft ${i + 1} crossing the star` }; },
    setIR(on) { for (const m of meshes) m.material.emissive.set(on ? 0x8a3a14 : 0x0b1a08); },
    get pick() { return group; },
  };
}
function raftTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  g.strokeStyle = 'rgba(190,220,160,0.9)'; g.lineWidth = 2;
  for (let k = 0; k < 128; k += 9) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k, 128); g.stroke(); g.beginPath(); g.moveTo(0, k); g.lineTo(128, k); g.stroke(); }
  g.fillStyle = 'rgba(80,150,70,0.8)';
  for (let k = 0; k < 40; k++) g.fillRect((k * 37) % 120, (k * 53) % 120, 7, 7);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// ---- the cloak (the Vanished Star) ----------------------------------------------------------------------------------------
function cloak(spec, ctx) {
  const group = new THREE.Group();
  const R = 7.5;
  const mat = new THREE.MeshStandardMaterial({ color: 0x0c0d10, metalness: 0.2, roughness: 0.9, side: THREE.DoubleSide, emissive: 0x000000 });
  const web = new THREE.LineBasicMaterial({ color: 0x2a3140, transparent: true, opacity: 0.5 });
  let mesh = null, lines = null, built = -1;
  const rebuild = (share) => {
    if (mesh) { group.remove(mesh, lines); mesh.geometry.dispose(); lines.geometry.dispose(); }
    const g = new THREE.SphereGeometry(R, 48, 32, 0, TAU, 0, Math.PI * Math.max(0.001, share));
    mesh = new THREE.Mesh(g, mat); mesh.userData.info = 'cloak';
    lines = new THREE.LineSegments(new THREE.WireframeGeometry(new THREE.SphereGeometry(R * 1.002, 24, 16, 0, TAU, 0, Math.PI * Math.max(0.001, share))), web);
    group.add(mesh, lines);
  };
  group.rotation.x = 0.5;
  return {
    group,
    update(days, era) {
      const share = builtShare(era, spec.era);
      const q = Math.round(share * 48) / 48;
      if (q !== built) { built = q; rebuild(q); }
      group.visible = q > 0;
      group.rotation.y = days * 0.002;
    },
    focus() { return { target: new THREE.Vector3(0, 0, 0), dist: 27, ir: true, note: 'The cloak hides the light, not the heat' }; },
    setIR(on) { mat.emissive.set(on ? 0x5a1a08 : 0x000000); mat.emissiveIntensity = on ? 0.9 : 0; web.color.set(on ? 0x9a3a18 : 0x2a3140); },
    get pick() { return mesh; },
  };
}

// ---- Shkadov mirror (the invented star) -----------------------------------------------------------------------------------
function mirror(spec, ctx) {
  const group = new THREE.Group();
  const R = 3.2;
  const mat = new THREE.MeshStandardMaterial({ color: 0xf2f4f8, metalness: 0.3, roughness: 0.2, side: THREE.DoubleSide, emissive: 0x2b2a26 });
  let mesh = null, built = -1;
  const rebuild = (share) => {
    if (mesh) { group.remove(mesh); mesh.geometry.dispose(); }
    // a bowl: the part of a sphere within ~60° of the −x direction
    const g = new THREE.SphereGeometry(R, 64, 32, 0, TAU, 0, (Math.PI / 3) * Math.max(0.01, share));
    g.rotateZ(Math.PI / 2);
    mesh = new THREE.Mesh(g, mat); mesh.userData.info = 'mirror';
    group.add(mesh);
  };
  // the bounced light leaving on the open side, and an arrow for the way the star moves
  const beamMat = new THREE.MeshBasicMaterial({ color: 0xfff2c0, transparent: true, opacity: 0.03, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const beam = new THREE.Mesh(new THREE.ConeGeometry(3.4, 9, 48, 1, true), beamMat);
  beam.rotation.z = Math.PI / 2; beam.position.x = 5.6;
  const arrow = new THREE.ArrowHelper(new THREE.Vector3(-1, 0, 0), new THREE.Vector3(-R - 0.3, 0, 0), 1.6, 0x88ccff, 0.35, 0.18);
  group.add(beam, arrow);
  return {
    group,
    update(days, era) {
      const share = builtShare(era, spec.era);
      const q = Math.round(share * 40) / 40;
      if (q !== built) { built = q; rebuild(q); }
      group.visible = q > 0;
      beam.visible = arrow.visible = share >= 1;
      beamMat.opacity = 0.022 + 0.01 * Math.sin(days * 0.5);
    },
    focus() { return { target: new THREE.Vector3(-1.5, 0, 0), dist: 9, note: 'The mirror pushes light one way; star and mirror drift the other' }; },
    setIR(on) { mat.emissive.set(on ? 0x6a2a10 : 0x2b2a26); },
    get pick() { return mesh; },
  };
}

// ---- traffic: the everyday craft of a busy system --------------------------------------------------------------------
// A real industrial system would be swarming with small craft the way Earth's sky has planes and drones. Four kinds,
// as points (cheap enough for tens of thousands): haulers (warm white) and drones (cyan) orbiting near the work
// sites, tankers (orange) streaming back and forth between the inner and outer sites, and relays (green, blinking)
// in a lattice around the edge, passing messages by laser. Everything moves at its real orbital speed for its
// distance (Kepler's law), worked out on the graphics card. see docs/wiki/signal-origin.md ("The traffic")
const TRAFFIC_N = 24000;
const KIND_RGB = [[1, 0.92, 0.8], [0.5, 0.85, 1], [1, 0.6, 0.25], [0.55, 1, 0.6]];
function traffic(spec, ctx) {
  const r = rng(ctx.seed + 11), n = TRAFFIC_N;
  const [inner, outer] = ctx.routes;
  const A = (k) => new Float32Array(n * k);
  const pos = A(3), r1 = A(1), r2 = A(1), a0 = A(1), w = A(1), trip = A(1), tilt = A(1), kind = A(1), idx = A(1);
  for (let i = 0; i < n; i++) {
    const u = r(), k = u < 0.4 ? 0 : u < 0.75 ? 1 : u < 0.93 ? 2 : 3;
    let ra, rb;
    if (k === 2) { ra = inner * (0.9 + 0.2 * r()); rb = outer * (0.9 + 0.2 * r()); }          // tankers: between sites
    else if (k === 3) { ra = rb = outer * (1.25 + 0.1 * r()); }                                // relays: the outer edge
    else { const at = r() < 0.5 ? inner : outer; ra = rb = at * (0.85 + 0.3 * r()); }           // near a work site
    r1[i] = ra; r2[i] = rb; a0[i] = r() * Math.PI * 2; idx[i] = (i + 0.5) / n; kind[i] = k;
    w[i] = (Math.PI * 2) / ctx.periodAt((ra + rb) / 2);                                        // radians per day
    trip[i] = k === 2 ? 2 * ctx.periodAt((ra + rb) / 2) * (0.5 + r()) : 0;                     // days per round trip
    tilt[i] = (r() - 0.5) * (k === 3 ? 0.6 : 0.12);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  for (const [name, arr] of Object.entries({ aR1: r1, aR2: r2, aA0: a0, aW: w, aTrip: trip, aTilt: tilt, aKind: kind, aIdx: idx })) g.setAttribute(name, new THREE.BufferAttribute(arr, 1));
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uDays: { value: 0 }, uShare: { value: 0 }, uIR: { value: 0 }, uColors: { value: KIND_RGB.map((c) => new THREE.Vector3(...c)) } },
    vertexShader: `
      attribute float aR1, aR2, aA0, aW, aTrip, aTilt, aKind, aIdx;
      uniform float uDays, uShare; uniform vec3 uColors[4];
      varying vec3 vCol; varying float vOn;
      void main() {
        // tankers ease out and back between their two radii; everyone else keeps one radius
        float f = aTrip > 0.0 ? 0.5 - 0.5 * cos(6.2831853 * fract(uDays / aTrip + aIdx * 7.0)) : 0.0;
        float rr = mix(aR1, aR2, f), ang = aA0 + aW * uDays;
        vec3 p = vec3(cos(ang) * rr, sin(ang) * rr * aTilt, sin(ang) * rr);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        vOn = aIdx < uShare ? 1.0 : 0.0;
        int k = int(aKind + 0.5);
        vCol = uColors[k];
        if (k == 3) vCol *= 0.35 + 0.65 * step(0.85, fract(uDays * 0.37 + aIdx * 13.0));   // relays blink
        // small and capped, and fading out close to the camera, where the Blender-modelled craft take over
        float dist = -mv.z;
        vOn *= smoothstep(0.35, 1.2, dist);
        gl_PointSize = vOn * min(2.6, (k == 2 ? 1.3 : 0.9) * (30.0 / max(1.0, dist)));
      }`,
    fragmentShader: `
      uniform float uIR; varying vec3 vCol; varying float vOn;
      void main() {
        if (vOn < 0.5) discard;
        float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard;
        vec3 c = mix(vCol, vec3(1.0, 0.45, 0.15), uIR);
        gl_FragColor = vec4(c, (1.0 - 2.0 * d) * 0.45);
      }`,
  });
  const pts = new THREE.Points(g, mat);
  pts.frustumCulled = false;
  const group = new THREE.Group(); group.add(pts);
  // Up close the dots become real craft: a few hundred haulers, tankers and relays drawn with the Blender models,
  // on the same kinds of orbits (worked out here on the processor, since there are only a few hundred).
  const NEAR = { hauler: 160, tanker: 90, relay: 150 };
  const near = [];
  const obj = new THREE.Object3D(), p = new THREE.Vector3(), ahead = new THREE.Vector3();
  const place = (c, days, out) => {
    const f = c.trip > 0 ? 0.5 - 0.5 * Math.cos(TAU * (((days / c.trip + c.idx * 7) % 1) + 1)) : 0;
    const rr = c.r1 + (c.r2 - c.r1) * f, ang = c.a0 + c.w * days;
    return out.set(Math.cos(ang) * rr, Math.sin(ang) * rr * c.tilt, Math.sin(ang) * rr);
  };
  let irNear = () => {};
  return {
    group,
    update(days, era) {
      const share = builtShare(era, spec.era);
      mat.uniforms.uDays.value = days % 1e6;
      mat.uniforms.uShare.value = share;
      for (const { mesh, list } of near) {
        list.forEach((c, i) => {
          place(c, days, p); place(c, days + 0.5, ahead);
          obj.position.copy(p); obj.up.copy(p).normalize();   // fins edge-on to the star, nose along the path
          obj.lookAt(ahead.distanceToSquared(p) > 1e-12 ? ahead : ahead.add(UP));
          obj.scale.setScalar(c.idx < share ? 1 : 0); obj.updateMatrix(); mesh.setMatrixAt(i, obj.matrix);
        });
        mesh.instanceMatrix.needsUpdate = true;
      }
    },
    setIR(on) { mat.uniforms.uIR.value = on ? 1 : 0; irNear(on); },
    useModel(ms) {
      const rn = rng(ctx.seed + 23), irs = [];
      for (const [name, count] of Object.entries(NEAR)) {
        const m = ms[name], mesh = new THREE.InstancedMesh(modelGeometry(m, name === 'relay' ? 0.05 : name === 'tanker' ? 0.2 : 0.16), m.materials, count);
        mesh.frustumCulled = false; mesh.userData.info = 'ship';
        const list = Array.from({ length: count }, () => {
          const tank = name === 'tanker', rel = name === 'relay';
          const ra = tank ? inner * (0.9 + 0.2 * rn()) : rel ? outer * (1.25 + 0.1 * rn()) : (rn() < 0.5 ? inner : outer) * (0.85 + 0.3 * rn());
          const rb = tank ? outer * (0.9 + 0.2 * rn()) : ra;
          return { r1: ra, r2: rb, a0: rn() * TAU, w: TAU / ctx.periodAt((ra + rb) / 2), trip: tank ? 2 * ctx.periodAt((ra + rb) / 2) * (0.5 + rn()) : 0,
            tilt: (rn() - 0.5) * (rel ? 0.6 : 0.12), idx: rn() };
        });
        near.push({ mesh, list }); group.add(mesh);
        const store = []; irs.push((on) => irMaterials(m.materials, on, store));
      }
      irNear = (on) => irs.forEach((f) => f(on));
      return null;   // (the dots' own infrared switch stays as it is)
    },
  };
}

const BUILDERS = { swarm, ships, factory, ring, lifter, injector, statites, shell, seeders, rafts, cloak, mirror, traffic };

export function buildStructures(sys, models) {
  const kinds = sys.story.structures.map((s) => s.type);
  // the two orbits the ships run between: from the mine (or the star) out to the main work site
  const at = (t) => sys.story.structures.find((s) => s.type === t);
  const inner = at('factory')?.at ?? 1.6;
  const outer = kinds.includes('swarm') ? 6 : kinds.includes('shell') ? 3 : kinds.includes('cloak') ? 7 : kinds.includes('rafts') ? 4.5 : kinds.includes('mirror') ? 3 : 2.6;
  // AU per display unit: the swarm's 6 units stand for its 2.98 AU orbit; elsewhere a rough choice per star
  const auPerUnit = kinds.includes('swarm') ? 2.98 / 6 : kinds.includes('shell') ? (sys.chart.Tw ? Math.sqrt(sys.star.L) * 1.72 * (300 / sys.chart.Tw) ** 2 / 3 : 0.1) : kinds.includes('cloak') ? 3 / 7.5 : 0.08;
  const ctx = {
    sys, models, seed: sys.id.length * 97, routes: [inner, outer], auPerUnit,
    periodAt: (rUnits) => Math.sqrt((rUnits * auPerUnit) ** 3 / sys.star.M) * 365.25,
  };
  const built = sys.story.structures.map((spec) => ({ spec, ...BUILDERS[spec.type](spec, ctx) }));
  // everyday traffic builds up over the whole story
  const tspec = { type: 'traffic', era: [0, sys.story.span] };
  built.push({ spec: tspec, ...traffic(tspec, ctx) });
  // the Blender models arrive a moment later and replace the stand-ins (see models3d.js)
  loadModels().then((ms) => {
    if (!ms) return;
    for (const b of built) { const ir = b.useModel?.(ms); if (ir) b.setIR = ir; }
  });
  return built;
}
