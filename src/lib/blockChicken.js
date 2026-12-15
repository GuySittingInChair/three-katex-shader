/* PLAN ─ Blocky chickens that eat the corn (for Bristol Specimen's MLG aimbot)
 * WHAT: Little chickens built out of boxes, with pixel-art feathers, that wander in when corn kernels lie on
 *       the floor. Each one picks a kernel nobody else has claimed, walks to it (legs swinging, head bobbing),
 *       walks round the stool rather than through it, pecks, and eats it. When nothing is left to eat they
 *       wander off and go.
 * SOURCES:
 *   [S1] Walking chickens bob their heads: the head holds still while the body walks under it, then thrusts
 *        forward to catch up (Dunlap & Mowrer, "Head movements and eye functions of birds", J. Comp. Psychol.
 *        1930). Drawn here as a sawtooth: the head drifts back, then snaps forward, once a step.
 *   [S2] Steering: turn toward the goal at a limited rate, pushed sideways round an obstacle and away from
 *        neighbours (Reynolds, "Steering Behaviors For Autonomous Characters", GDC 1999).
 *   [S3] Size: a chick a couple of weeks old stands about 6–7 cm tall; one "pixel" of the model is 0.4 cm, so
 *        the 16-pixel-tall model is about 6.4 cm (chosen: little beside a 15 cm specimen).
 * STEPS:
 *   1. Settings: size, speeds, colours.
 *   2. The pixel textures: feathers, beak and legs as tiny 8 × 8 pictures, drawn blocky.
 *   3. One chicken: boxes for body, head, beak, wattle, eyes, wings and legs, each turning about its joint.
 *   4. The flock: arrive, choose a kernel, walk to it, peck, eat, leave.
 * NAMES:
 *   PX            centimetres per pixel of the model [S3]
 *   SPEED         walking speed, cm/s
 *   TURN          fastest turn, radians a second [S2]
 *   REACH         distance from a kernel at which a chicken stops to peck, cm
 *   MAX_HENS      most chickens at once
 *   pixelTexture  function: a blocky 8 × 8 texture of one colour with lighter and darker specks
 *   makeChicken   function: one chicken model, with its joints by name
 *   createFlock   function: the chickens; returns { update, clear, dispose, busy, count }
 */

// ── STEP 1: Settings ──
// DECLARE PX: 0.4 cm a pixel [S3]
const PX = 0.4;
// DECLARE SPEED: 12 cm/s (chosen: a brisk chick's trot, crosses the scene in a few seconds)
const SPEED = 12;
// DECLARE TURN: at most 5 radians a second (chosen: turns round in about 0.6 s) [S2]
const TURN = 5;
// DECLARE REACH: stop 3.1 cm from the kernel's centre, about where the beak ends up (chosen from the model: the beak is 7.5 pixels = 3 cm in front)
const REACH = 3.1;
// DECLARE MAX_HENS: at most 4 chickens (chosen: a small flock that doesn't hide the specimen)
const MAX_HENS = 4;

// ── STEP 2: The pixel textures ──
// FUNCTION pixelTexture(THREE, base, seed) → an 8 × 8 texture of colour base with random lighter and darker specks, kept blocky
function pixelTexture(THREE, base, seed) {
  // DECLARE cv: an 8 × 8 picture
  const cv = document.createElement('canvas');
  // SET its width
  cv.width = 8;
  // SET its height
  cv.height = 8;
  // DECLARE g: its pen
  const g = cv.getContext('2d');
  // DECLARE c: the base colour
  const c = new THREE.Color(base);
  // DECLARE s: a little random-number seed for the specks
  let s = seed;
  // LOOP over each pixel
  for (let i = 0; i < 64; i++) {
    // SET s: the next random number (a simple multiply-and-wrap)
    s = (s * 16807) % 2147483647;
    // DECLARE shade: the pixel's brightness, 88% to 104% of the base (chosen: subtle speckle)
    const shade = 0.88 + ((s % 1000) / 1000) * 0.16;
    // SET the pen to that shade
    g.fillStyle = `rgb(${Math.min(255, c.r * 255 * shade)},${Math.min(255, c.g * 255 * shade)},${Math.min(255, c.b * 255 * shade)})`;
    // DRAW the pixel
    g.fillRect(i % 8, Math.floor(i / 8), 1, 1);
  }
  // DECLARE tex: the picture as a texture
  const tex = new THREE.CanvasTexture(cv);
  // SET it to stay blocky when enlarged
  tex.magFilter = THREE.NearestFilter;
  // SET it to stay blocky when shrunk
  tex.minFilter = THREE.NearestFilter;
  // SET its colours as sRGB, like the rest of the scene
  tex.colorSpace = THREE.SRGBColorSpace;
  // RETURN the texture
  return tex;
}

// ── STEP 3: One chicken ──
// FUNCTION makeChicken(THREE, mats) → { root, body, head, wingL, wingR, legL, legR }: one chicken, standing on y = 0, facing +z
function makeChicken(THREE, mats) {
  // FUNCTION box(w, h, d, mat, x, y, z) → a box w × h × d pixels, centred at (x, y, z) pixels
  const box = (w, h, d, mat, x, y, z) => {
    // DECLARE m: the box
    const m = new THREE.Mesh(new THREE.BoxGeometry(w * PX, h * PX, d * PX), mat);
    // CALL place it
    m.position.set(x * PX, y * PX, z * PX);
    // SET it casts a shadow
    m.castShadow = true;
    // RETURN the box
    return m;
  };
  // FUNCTION joint(x, y, z) → an empty turning point at (x, y, z) pixels
  const joint = (x, y, z) => {
    // DECLARE j: the turning point
    const j = new THREE.Group();
    // CALL place it
    j.position.set(x * PX, y * PX, z * PX);
    // RETURN it
    return j;
  };
  // DECLARE root: the whole chicken, standing on the floor
  const root = new THREE.Group();
  // DECLARE body: the body's group (it bobs as it walks)
  const body = joint(0, 0, 0);
  // CALL add the body to the chicken
  root.add(body);
  // CALL the body box: 6 wide, 6 tall, 8 long, sitting on 5-pixel legs
  body.add(box(6, 6, 8, mats.white, 0, 8, 0));
  // CALL a stubby tail, 4 × 3 × 2, at the back and up
  body.add(box(4, 3, 2, mats.white, 0, 10, -4.5));
  // DECLARE head: the neck joint, at the top front of the body
  const head = joint(0, 10, 3);
  // CALL add the head to the body
  body.add(head);
  // CALL the head box: 4 wide, 6 tall, 3 deep
  head.add(box(4, 6, 3, mats.white, 0, 2, 1));
  // CALL the beak: 4 × 2 × 2, sticking out in front
  head.add(box(4, 2, 2, mats.orange, 0, 2.5, 3.5));
  // CALL the wattle: 2 × 2 × 1, red, under the beak
  head.add(box(2, 2, 1, mats.red, 0, 0.5, 3));
  // CALL the left eye: one black pixel on the side of the head
  head.add(box(0.2, 1, 1, mats.black, 2.05, 3.5, 1.5));
  // CALL the right eye
  head.add(box(0.2, 1, 1, mats.black, -2.05, 3.5, 1.5));
  // DECLARE wingL: the left shoulder joint
  const wingL = joint(3, 10, 0);
  // CALL the left wing: 1 × 4 × 6, hanging from the shoulder
  wingL.add(box(1, 4, 6, mats.white, 0.5, -2, 0));
  // DECLARE wingR: the right shoulder joint
  const wingR = joint(-3, 10, 0);
  // CALL the right wing
  wingR.add(box(1, 4, 6, mats.white, -0.5, -2, 0));
  // CALL add both wings to the body
  body.add(wingL, wingR);
  // DECLARE legL: the left hip joint, under the body
  const legL = joint(1.5, 5, 0);
  // CALL the left leg: 1 × 5 × 1, down from the hip
  legL.add(box(1, 5, 1, mats.orange, 0, -2.5, 0));
  // CALL the left foot: 3 × 1 × 3 at the bottom
  legL.add(box(3, 0.5, 3, mats.orange, 0, -4.75, 0.5));
  // DECLARE legR: the right hip joint
  const legR = joint(-1.5, 5, 0);
  // CALL the right leg
  legR.add(box(1, 5, 1, mats.orange, 0, -2.5, 0));
  // CALL the right foot
  legR.add(box(3, 0.5, 3, mats.orange, 0, -4.75, 0.5));
  // CALL add both legs to the chicken (not the body, so they don't bob)
  root.add(legL, legR);
  // RETURN the chicken and its joints
  return { root, body, head, wingL, wingR, legL, legR };
}

// ── STEP 4: The flock ──
// FUNCTION createFlock({ THREE, scene, onEat }) → { update, clear, dispose, busy, count }
export function createFlock({ THREE, scene, onEat }) {
  // DECLARE mats: the materials, made once and shared by every chicken
  const mats = {
    // ITEM white feathers
    white: new THREE.MeshStandardMaterial({ map: pixelTexture(THREE, 0xf4f1ea, 7), roughness: 0.95 }),
    // ITEM orange beak and legs
    orange: new THREE.MeshStandardMaterial({ map: pixelTexture(THREE, 0xe8a33d, 11), roughness: 0.8 }),
    // ITEM red wattle
    red: new THREE.MeshStandardMaterial({ map: pixelTexture(THREE, 0xc8282d, 13), roughness: 0.8 }),
    // ITEM black eyes
    black: new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.4 }),
  };
  // DECLARE hens: every chicken in the scene
  let hens = [];
  // DECLARE wait: seconds until another chicken may arrive
  let wait = 0;

  // FUNCTION food(kernels) → the kernels lying on the floor, not yet eaten
  const food = (kernels) => kernels.filter((k) => (k.state === 'out' || k.state === 'settle') && k.mesh.visible);
  // FUNCTION removeHen(h) → takes a chicken out of the scene
  const removeHen = (h) => {
    // CALL take it out of the scene
    scene.remove(h.m.root);
    // CALL go over its boxes, freeing their shapes
    h.m.root.traverse((o) => o.geometry?.dispose());
  };

  // FUNCTION update(dt, kernels, centre, radius) → one frame: arrivals, steering, walking, pecking; the stool is a circle (centre, radius) to walk round
  const update = (dt, kernels, centre, radius) => {
    // DECLARE grub: the kernels on the floor
    const grub = food(kernels);
    // DECLARE free: kernels no chicken has claimed
    const free = grub.filter((k) => !hens.some((h) => h.k === k));
    // SET wait: count down
    wait -= dt;
    // IF there is unclaimed food, room for another chicken, and the wait is over, one arrives
    if (free.length && hens.length < MAX_HENS && wait <= 0) {
      // DECLARE a: a random direction to come from
      const a = Math.random() * Math.PI * 2;
      // DECLARE m: the new chicken
      const m = makeChicken(THREE, mats);
      // CALL start it 60 cm out, on the floor (chosen: off the edge of the usual view)
      m.root.position.set(centre.x + Math.cos(a) * 60, 0, centre.z + Math.sin(a) * 60);
      // CALL put it in the scene
      scene.add(m.root);
      // ADD it to the flock, facing the stool, with no target yet
      hens.push({ m, heading: Math.atan2(-Math.cos(a), -Math.sin(a)), k: null, state: 'walk', t: 0, step: Math.random() * 6 });
      // SET wait: the next one comes 1.2 s later (chosen: they arrive one by one)
      wait = 1.2;
    }
    // LOOP over each chicken
    for (const h of hens) {
      // DECLARE p: where it stands
      const p = h.m.root.position;
      // IF it has no kernel, or its kernel was eaten by someone else, choose the nearest free one
      if (h.state === 'walk' && (!h.k || !grub.includes(h.k))) {
        // DECLARE mine: kernels free for this chicken
        const mine = grub.filter((k) => !hens.some((o) => o !== h && o.k === k));
        // SET k: the nearest of them, or none
        h.k = mine.length ? mine.reduce((a, b) => (a.mesh.position.distanceToSquared(p) < b.mesh.position.distanceToSquared(p) ? a : b)) : null;
      }
      // DECLARE goal: where it is heading: its kernel, or (with none) away from the stool to leave
      const goal = h.k ? h.k.mesh.position : new THREE.Vector3(p.x + (p.x - centre.x), 0, p.z + (p.z - centre.z));
      // DECLARE to: the way to the goal, on the floor
      const to = new THREE.Vector3(goal.x - p.x, 0, goal.z - p.z);
      // DECLARE dist: how far the goal is
      const dist = to.length();
      // IF walking and it has reached its kernel, start pecking
      if (h.state === 'walk' && h.k && dist < REACH) {
        // SET state: pecking
        h.state = 'peck';
        // SET t: the pecking starts now
        h.t = 0;
      }
      // IF walking, steer and step
      if (h.state === 'walk') {
        // DECLARE want: the way it wants to go [S2]
        const want = to.clone().normalize();
        // DECLARE off: its offset from the stool's centre
        const off = new THREE.Vector3(p.x - centre.x, 0, p.z - centre.z);
        // DECLARE near: how far inside the stool's circle plus a 4 cm margin it is (0 when clear)
        const near = Math.max(0, radius + 4 - off.length());
        // IF it is close to the stool, push it outward and round [S2]
        if (near > 0) {
          // CALL push outward and sideways (round the stool, the way it is already turning)
          want.addScaledVector(off.normalize(), near * 0.5).addScaledVector(new THREE.Vector3(-off.z, 0, off.x), near * 0.3 * Math.sign(off.x * want.z - off.z * want.x || 1));
        }
        // LOOP over the other chickens, to keep 5 cm apart [S2]
        for (const o of hens) {
          // DECLARE gap: the way from the other chicken to this one
          const gap = new THREE.Vector3(p.x - o.m.root.position.x, 0, p.z - o.m.root.position.z);
          // IF it is another chicken and closer than 5 cm, push away
          if (o !== h && gap.length() < 5 && gap.length() > 0) {
            // CALL push away, harder the closer it is
            want.addScaledVector(gap.normalize(), (5 - gap.length()) * 0.3);
          }
        }
        // DECLARE aim: the heading it wants
        const aim = Math.atan2(want.x, want.z);
        // DECLARE turn: the difference, wrapped to −π…π
        const turn = Math.atan2(Math.sin(aim - h.heading), Math.cos(aim - h.heading));
        // SET heading: turned toward the aim, no faster than TURN [S2]
        h.heading += Math.max(-TURN * dt, Math.min(TURN * dt, turn));
        // DECLARE go: walking speed, slowed while turning hard (chosen: so it doesn't skid round corners)
        const go = SPEED * Math.max(0.3, Math.cos(turn));
        // SET step forward in x
        p.x += Math.sin(h.heading) * go * dt;
        // SET step forward in z
        p.z += Math.cos(h.heading) * go * dt;
        // SET step: the walk cycle, one step about every 0.2 s at full speed (chosen)
        h.step += (go / SPEED) * dt * 5 * Math.PI;
      }
      // IF pecking: three pecks in 1.2 s, eating the kernel on the second
      if (h.state === 'peck') {
        // SET t: time pecking
        h.t += dt;
        // DECLARE aim: face the kernel
        const aim = Math.atan2(to.x, to.z);
        // SET heading: turn to it
        h.heading += Math.atan2(Math.sin(aim - h.heading), Math.cos(aim - h.heading)) * Math.min(1, dt * 10);
        // IF it is the second peck and the kernel is still there, eat it
        if (h.t > 0.55 && h.k && h.k.mesh.visible) {
          // SET the kernel eaten
          h.k.state = 'eaten';
          // SET it gone from view
          h.k.mesh.visible = false;
          // CALL tell the aimbot (for words and a cluck)
          onEat(h.k, p);
        }
        // IF the pecking is over, walk on
        if (h.t > 1.2) {
          // SET state: walking
          h.state = 'walk';
          // SET k: no kernel
          h.k = null;
        }
      }
      // DECLARE m: the chicken's model
      const m = h.m;
      // SET its heading
      m.root.rotation.y = h.heading;
      // DECLARE swing: the legs' swing, ±0.6 rad, only while walking
      const swing = h.state === 'walk' ? Math.sin(h.step) * 0.6 : 0;
      // SET the left leg's swing
      m.legL.rotation.x = swing;
      // SET the right leg's swing, opposite
      m.legR.rotation.x = -swing;
      // SET the body's bob: up a little at each step
      m.body.position.y = Math.abs(Math.sin(h.step)) * 0.25 * PX;
      // DECLARE peck: how far down the head is, 0–1: three quick dips while pecking
      const peck = h.state === 'peck' ? Math.max(0, Math.sin(h.t * Math.PI * 2.5)) : 0;
      // SET the body tipped forward for a peck
      m.body.rotation.x = peck * 0.55;
      // SET the head tipped further down for a peck
      m.head.rotation.x = peck * 0.9;
      // SET the head bob while walking: drifts back, then snaps forward, once a step [S1]
      m.head.position.z = (3 + (h.state === 'walk' ? 0.8 - 1.6 * ((h.step / Math.PI) % 1) : 0)) * PX;
      // SET the wings: a small flap while walking, a big one while eating
      m.wingL.rotation.z = -(h.state === 'peck' ? 0.5 + 0.4 * Math.sin(h.t * 30) : 0.08 * Math.abs(Math.sin(h.step)));
      // SET the right wing, mirrored
      m.wingR.rotation.z = -m.wingL.rotation.z;
    }
    // LOOP over chickens that have nothing to eat and have walked 75 cm out (chosen: past the edge of the usual view)
    for (const h of hens.filter((h) => !h.k && h.m.root.position.distanceTo(new THREE.Vector3(centre.x, 0, centre.z)) > 75)) {
      // CALL take it away
      removeHen(h);
    }
    // SET hens: the ones still here
    hens = hens.filter((h) => h.m.root.parent);
  };

  // FUNCTION clear() → removes every chicken
  const clear = () => {
    // LOOP over each chicken
    hens.forEach(removeHen);
    // SET hens: none
    hens = [];
  };
  // FUNCTION dispose() → removes the chickens and frees the materials and textures
  const dispose = () => {
    // CALL remove the chickens
    clear();
    // LOOP over the materials
    for (const mat of Object.values(mats)) {
      // CALL free its texture, if it has one
      mat.map?.dispose();
      // CALL free the material
      mat.dispose();
    }
  };
  // RETURN the flock's controls; busy means there is still corn on the floor or a chicken eating
  return { update, clear, dispose, busy: (kernels) => food(kernels).length > 0, count: () => hens.length };
}
