/* PLAN ─ The mess a shot makes (for Bristol Specimen's MLG aimbot)
 * WHAT: When the aimbot shoots a kernel, the shot blows a crater in the stool round it, and the stool that was
 *       in the crater flies out as lumps. Each lump flies under gravity and air drag. When it hits the floor,
 *       the stool's own firmness decides what happens: soft stool yields and splats flat (wetter types splat
 *       thinner), firm stool bounces and rolls. Nothing is made up out of nothing: the lumps add up to the
 *       crater's volume.
 * SOURCES:
 *   [S1] Gravity g = 981 cm/s² (standard gravity, in the sketch's centimetre units).
 *   [S2] Air drag on a sphere: deceleration = 3 ρ_air C_d v² / (8 ρ r), from drag force ½ ρ_air C_d (πr²) v²
 *        divided by mass (4/3)πr³ρ; ρ_air = 0.0012 g/cm³ (air at 20 °C), C_d = 0.47 (a sphere at these speeds).
 *   [S3] Yield on impact: a soft solid hitting the floor at speed v has kinetic energy ½ρv² per unit volume. It
 *        flows (sticks and splats) when that is more than its yield stress τ_y; otherwise it stays solid and
 *        bounces. If it flows, the energy is spent as plastic work τ_y × strain, so the strain is ½ρv²/τ_y and
 *        its height shrinks to e^(−strain) of its size (true strain = ln(old/new height)). A simple model,
 *        labelled as one; it gives the right trend (wetter = flatter splats).
 *   [S4] A pile can't stand taller than 2τ_y/(ρg), the same slump limit the sketch uses (bakeExit's hmax).
 *   [S5] Volume of a paraboloid-shaped dent, radius a and depth D: ½πa²D (Archimedes).
 *   [S6] Squashing keeps volume: a sphere squashed to height ratio s spreads by 1/√s sideways (s × 1/√s × 1/√s = 1).
 * STEPS:
 *   1. Settings: crater size, how many lumps, how fast they fly.
 *   2. Landing: whether a lump splats or bounces, and how flat it gets.
 *   3. The crater: dent the stool's skin round the hit.
 *   4. The lumps: make them, fly them, land them.
 *   5. The whole mess: blast, update, clear and dispose.
 * NAMES:
 *   G             gravity, cm/s² [S1]
 *   RHO_AIR       air density, g/cm³ [S2]
 *   CD            drag coefficient of a sphere [S2]
 *   CRATER_R      crater radius, cm
 *   CRATER_D      crater depth, cm
 *   LUMPS         lumps per shot
 *   LUMP_MAX      most lumps kept at once
 *   BOUNCE        share of downward speed kept in a bounce
 *   impact        function: what a lump does when it hits the floor (exported for the tests)
 *   dent          function: pushes the stool's skin in round a hit; returns the crater's volume
 *   lumpGeometry  function: a lumpy ball, carrying the attributes the stool's paint needs
 *   createMess    function: makes the mess; returns { blast, update, clear, dispose }
 */

// ── STEP 1: Settings ──
// USE mergeVertices: joins a ball's corners so it shades smoothly
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
// DECLARE G: gravity in cm/s² [S1]
const G = 981;
// DECLARE RHO_AIR: air density, 0.0012 g/cm³ [S2]
const RHO_AIR = 0.0012;
// DECLARE CD: drag coefficient of a sphere, 0.47 [S2]
const CD = 0.47;
// DECLARE CRATER_R: crater radius 1.6 cm (chosen: a little wider than the log is thick, so a shot really blows a bite out)
const CRATER_R = 1.6;
// DECLARE CRATER_D: crater depth 1.0 cm (chosen: about two-thirds of the log's radius, so it dents without cutting through)
const CRATER_D = 1.0;
// DECLARE LUMPS: 26 lumps a shot (chosen: enough to look like a spray, few enough for a phone)
const LUMPS = 26;
// DECLARE LUMP_MAX: keep at most 420 lumps (chosen: about 16 shots' worth; older ones go first)
const LUMP_MAX = 420;
// DECLARE BOUNCE: a firm lump keeps 35% of its downward speed when it bounces (chosen: a dull, clay-like bounce)
const BOUNCE = 0.35;

// ── STEP 2: Landing ──
// FUNCTION impact(d, vDown, tauPa, rho) → { sticks, s }: whether a lump of size d cm hitting at vDown cm/s splats, and its new height ÷ old [S3][S4]
export function impact(d, vDown, tauPa, rho) {
  // DECLARE tau: yield stress in the centimetre units (1 Pa = 10 dyn/cm²)
  const tau = tauPa * 10;
  // DECLARE energy: kinetic energy per unit volume, ½ρv² (dyn/cm²)
  const energy = 0.5 * rho * vDown * vDown;
  // IF the energy is less than the yield stress, it stays solid: it bounces, unchanged
  if (energy <= tau) {
    // RETURN bounces, same height
    return { sticks: false, s: 1 };
  }
  // DECLARE strain: the plastic strain the energy can pay for [S3]
  const strain = energy / tau;
  // DECLARE hmax: the tallest it could stand anyway [S4]
  const hmax = (2 * tau) / (rho * G);
  // DECLARE h: the new height: shrunk by e^(−strain), no taller than the slump limit, no thinner than 15% (chosen: stool is sticky and
  // holds together, so a splat stays a blob about 2.6× as wide, not a thin film)
  const h = Math.max(0.15 * d, Math.min(d * Math.exp(-strain), hmax));
  // RETURN sticks, with its height ratio
  return { sticks: true, s: Math.min(1, h / d) };
}

// ── STEP 3: The crater ──
// FUNCTION dent(view, hit) → the crater's volume, cm³: pushes the skin in round the hit, deepest in the middle [S5]
function dent(view, hit) {
  // DECLARE local: the hit point in the specimen's own coordinates
  const local = view.group.worldToLocal(hit.clone());
  // LOOP over each piece of the stool
  for (const mesh of view.meshes) {
    // DECLARE g: its shape
    const g = mesh.geometry;
    // DECLARE pos: its corner positions, x y z after one another
    const pos = g.attributes.position.array;
    // DECLARE nor: its corner normals (which way the skin faces)
    const nor = g.attributes.normal.array;
    // DECLARE cav: its "socket" shade, which the paint draws darker and wetter
    const cav = g.attributes.aCav;
    // LOOP over each corner
    for (let i = 0; i < pos.length / 3; i++) {
      // DECLARE d: the corner's distance from the hit
      const d = Math.hypot(pos[3 * i] - local.x, pos[3 * i + 1] - local.y, pos[3 * i + 2] - local.z);
      // IF it is outside the crater, leave it
      if (d >= CRATER_R) {
        // SKIP to the next corner
        continue;
      }
      // DECLARE depth: how far to push it in: full depth at the middle, none at the rim (a paraboloid)
      const depth = CRATER_D * (1 - (d / CRATER_R) ** 2);
      // LOOP over x, y and z
      for (let c = 0; c < 3; c++) {
        // DECLARE j: where this coordinate sits in the list
        const j = 3 * i + c;
        // SET the corner moved inward, against the way the skin faces
        pos[j] -= nor[j] * depth;
      }
      // IF the piece has the socket shade, darken the inside of the crater
      if (cav) {
        // CALL the shade: wettest at the middle
        cav.setX(i, Math.max(cav.getX(i), 1 - d / CRATER_R));
      }
    }
    // SET the positions as changed
    g.attributes.position.needsUpdate = true;
    // IF there is a socket shade, mark it changed
    if (cav) {
      // SET the shade as changed
      cav.needsUpdate = true;
    }
    // CALL work out the new normals, so the crater is lit right
    g.computeVertexNormals();
  }
  // RETURN the crater's volume [S5]
  return 0.5 * Math.PI * CRATER_R * CRATER_R * CRATER_D;
}

// ── STEP 4: The lumps ──
// FUNCTION lumpGeometry(THREE, r, at, rnd) → a lumpy ball of radius r, painted as stool from around point "at"
function lumpGeometry(THREE, r, at, rnd) {
  // DECLARE g: a ball of 162 corners, joined so it shades smoothly
  const g = mergeVertices(new THREE.IcosahedronGeometry(r, 2));
  // DECLARE pos: its corner positions
  const pos = g.attributes.position;
  // DECLARE waves: three random bumps (direction and phase) for this lump
  const waves = [0, 1, 2].map(() => [rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 6.28]);
  // DECLARE ref: where each corner samples the stool's paint
  const ref = new THREE.BufferAttribute(new Float32Array(pos.count * 3), 3);
  // LOOP over each corner
  for (let i = 0; i < pos.count; i++) {
    // DECLARE x: the corner's position, as a direction
    const x = new THREE.Vector3(pos.getX(i), pos.getY(i), pos.getZ(i));
    // DECLARE bump: up to ±22% of the radius, from the three bumps (chosen: lumpy, not spiky)
    const bump = waves.reduce((a, [p, q, s, ph]) => a + Math.sin((p * x.x + q * x.y + s * x.z) * (4 / r) + ph), 0) * 0.073;
    // CALL push the corner out or in by the bump
    x.multiplyScalar(1 + bump);
    // CALL store the moved corner
    pos.setXYZ(i, x.x, x.y, x.z);
    // CALL set where it samples the paint: near where it came from, so it matches the stool
    ref.setXYZ(i, at.x + x.x, at.y + x.y, at.z + x.z);
  }
  // CALL give it the paint's sample points
  g.setAttribute('aRef', ref);
  // CALL give it no cracks
  g.setAttribute('aCrack', new THREE.BufferAttribute(new Float32Array(pos.count), 1));
  // CALL give it a little socket shade all over (freshly broken stool is wetter)
  g.setAttribute('aCav', new THREE.BufferAttribute(new Float32Array(pos.count).fill(0.35), 1));
  // CALL work out its normals
  g.computeVertexNormals();
  // RETURN the lump's shape
  return g;
}

// ── STEP 5: The whole mess ──
// FUNCTION createMess({ THREE, scene }) → { blast, update, clear, dispose, count }
export function createMess({ THREE, scene }) {
  // DECLARE lumps: every lump in the scene
  let lumps = [];
  // DECLARE seed: a counter that makes each lump's random numbers different
  let seed = 1;
  // FUNCTION rnd() → a random number 0–1
  const rnd = () => Math.random();

  // FUNCTION remove(l) → takes one lump out of the scene and frees its shape
  const remove = (l) => {
    // CALL take it out of the scene
    scene.remove(l.mesh);
    // CALL free its shape
    l.mesh.geometry.dispose();
  };

  // FUNCTION blast(view, hit, n) → dents the stool at hit (facing n) and sprays the crater's volume as lumps
  const blast = (view, hit, n) => {
    // DECLARE volume: the crater's volume, which the lumps must add up to
    const volume = dent(view, hit);
    // DECLARE sizes: random lump sizes, many small and a few big (u⁴ spreads them over 0.15 to 0.6 cm; chosen to look like a spray)
    const sizes = Array.from({ length: LUMPS }, () => 0.15 + 0.45 * rnd() ** 4);
    // DECLARE total: their volume before scaling
    const total = sizes.reduce((a, r) => a + (4 / 3) * Math.PI * r ** 3, 0);
    // DECLARE k: the scale that makes them add up to the crater's volume
    const k = Math.cbrt(volume / total);
    // LOOP over each lump size
    for (const r0 of sizes) {
      // DECLARE r: its radius after scaling
      const r = r0 * k;
      // DECLARE dir: out of the crater, spread in a wide cone and tipped a little upward
      const dir = n.clone().add(new THREE.Vector3(rnd() - 0.5, rnd() - 0.5 + 0.3, rnd() - 0.5).multiplyScalar(1.4)).normalize();
      // DECLARE speed: 90–320 cm/s, small lumps faster (chosen: they land up to about a metre away)
      const speed = Math.min(450, (90 + 230 * rnd()) * (0.35 / r) ** 0.25);
      // DECLARE mesh: the lump, painted with the stool's own paint
      const mesh = new THREE.Mesh(lumpGeometry(THREE, r, hit, rnd), view.mat);
      // CALL start it just outside the crater
      mesh.position.copy(hit).addScaledVector(dir, r);
      // SET it casts a shadow
      mesh.castShadow = true;
      // SET it receives shadows
      mesh.receiveShadow = true;
      // CALL put it in the scene
      scene.add(mesh);
      // ADD it to the lumps, flying, with its speed, spin and size
      lumps.push({ mesh, r, vel: dir.multiplyScalar(speed), spin: new THREE.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).multiplyScalar(40), state: 'fly', squash: null, id: seed++ });
    }
    // LOOP while there are too many lumps
    while (lumps.length > LUMP_MAX) {
      // CALL remove the oldest
      remove(lumps.shift());
    }
  };

  // FUNCTION update(dt, view) → moves every lump one frame on
  const update = (dt, view) => {
    // IF there is no specimen, there is nothing to do
    if (!view) {
      // RETURN nothing
      return;
    }
    // DECLARE tauPa: the specimen's yield stress, Pa
    const tauPa = view.spec.exit.tau;
    // DECLARE rho: the specimen's density, g/cm³
    const rho = view.spec.exit.rho;
    // DECLARE steps: four small steps a frame (chosen: fast lumps don't pass through the floor)
    const steps = 4;
    // DECLARE h: the size of one small step, seconds
    const h = dt / steps;
    // LOOP over each lump
    for (const l of lumps) {
      // IF the lump is squashing into a splat, play that out over 0.08 s
      if (l.squash) {
        // SET the squash's clock
        l.squash.t = Math.min(1, l.squash.t + dt / 0.08);
        // DECLARE u: how far through, eased
        const u = 1 - (1 - l.squash.t) ** 3;
        // DECLARE sy: the height scale now, from 1 to the final ratio
        const sy = 1 + (l.squash.s - 1) * u;
        // DECLARE e: the stretch along the slide now
        const e = 1 + (l.squash.e - 1) * u;
        // CALL scale it: flattened, spread sideways to keep its volume, stretched along its slide [S6]
        l.mesh.scale.set(Math.sqrt(e / sy), sy, 1 / Math.sqrt(e * sy));
        // SET its height: resting on the floor
        l.mesh.position.y = l.r * sy;
        // IF the squash is done, stop updating it
        if (l.squash.t >= 1) {
          // SET it as a finished splat
          l.squash = null;
        }
      }
      // IF it has stopped (a splat or at rest), nothing moves
      if (l.state !== 'fly' && l.state !== 'roll') {
        // SKIP to the next lump
        continue;
      }
      // DECLARE drag: its drag per (speed²), from its size and density [S2]
      const drag = (3 * RHO_AIR * CD) / (8 * rho * l.r);
      // LOOP over the small steps
      for (let s = 0; s < steps; s++) {
        // DECLARE v: its speed
        const v = l.vel.length();
        // CALL slow it by air drag, against its motion [S2]
        l.vel.multiplyScalar(Math.max(0, 1 - drag * v * h));
        // SET pull it down by gravity [S1]
        l.vel.y -= G * h;
        // CALL move it
        l.mesh.position.addScaledVector(l.vel, h);
        // IF it has reached the floor
        if (l.mesh.position.y < l.r) {
          // SET it on the floor
          l.mesh.position.y = l.r;
          // DECLARE hit: what the stool does at this landing speed [S3]
          const hit = impact(2 * l.r, Math.max(0, -l.vel.y), tauPa, rho);
          // IF it splats
          if (hit.sticks && l.state === 'fly') {
            // DECLARE slide: its sideways speed as it lands
            const slide = Math.hypot(l.vel.x, l.vel.z);
            // CALL turn it to face along its slide
            l.mesh.rotation.set(0, Math.atan2(l.vel.x, l.vel.z) + Math.PI / 2, 0);
            // SET the squash: to its height ratio, stretched up to 2.5× along the slide (chosen: 300 cm/s doubles it)
            l.squash = { t: 0, s: hit.s, e: Math.min(2.5, 1 + slide / 300) };
            // SET it as a splat
            l.state = 'splat';
            // STOP the small steps: it has landed
            break;
          }
          // SET bounce: keep BOUNCE of its downward speed, upward
          l.vel.y = Math.abs(l.vel.y) * BOUNCE;
          // SET lose 30% of its sideways speed to the floor (chosen: a rough floor)
          l.vel.x *= 0.7;
          // SET the same for z
          l.vel.z *= 0.7;
          // CALL slow its spin
          l.spin.multiplyScalar(0.6);
          // SET it rolling once it barely leaves the floor
          l.state = l.vel.y < 20 ? 'roll' : 'fly';
        }
      }
      // DECLARE w: how fast it spins
      const w = l.spin.length();
      // IF it is spinning, turn it
      if (w > 0.01) {
        // CALL turn it a little about its spin axis
        l.mesh.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(l.spin.clone().normalize(), w * dt));
      }
      // IF it is rolling, slow it to a stop by rolling friction
      if (l.state === 'roll') {
        // CALL slow it by 4 per second (chosen: rolls a few centimetres)
        l.vel.multiplyScalar(Math.max(0, 1 - 4 * dt));
        // CALL set its spin to match its rolling
        l.spin.set(l.vel.z / l.r, 0, -l.vel.x / l.r);
        // IF it has nearly stopped, leave it at rest
        if (l.vel.length() < 1) {
          // SET it at rest
          l.state = 'rest';
        }
      }
    }
  };

  // FUNCTION clear() → removes every lump
  const clear = () => {
    // LOOP over each lump
    lumps.forEach(remove);
    // SET lumps: none
    lumps = [];
  };

  // RETURN the mess's controls
  return { blast, update, clear, dispose: clear, count: () => lumps.length };
}
