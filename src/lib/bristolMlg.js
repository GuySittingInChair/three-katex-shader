/* PLAN ─ MLG pro certified epic aimbot (for Bristol Specimen)
 * WHAT: A joke mode for the Bristol Specimen sketch. Switch it on and an "aimbot" takes over: a red crosshair
 *       snaps onto each corn kernel in turn and shoots it out (it really pulls the kernel, with the sketch's own
 *       pluck), with a hitmarker, a click, floating meme text, a kill feed and a score. Every third shot the
 *       camera spins a full turn first ("360 NO SCOPE"). When the last kernel is out, air horns play, pixel
 *       sunglasses drop onto the specimen, and a fresh one is made so it can go again.
 *       Each shot also blows a crater in the stool and sprays it across the floor (src/lib/bristolMess.js), and
 *       blocky chickens come and eat the kernels that land (src/lib/blockChicken.js). The celebration waits
 *       until they have eaten everything.
 * SOURCES:
 *   [S1] Screen position of a 3D point: project it with the camera to -1…1 on each axis, then scale to the
 *        canvas's box on the page (three.js Vector3.project; the same sum the sketch uses for its labels).
 *   [S2] Turning the camera round the thing it looks at: rotate the camera's offset from that point about the
 *        vertical axis (three.js Vector3.applyAxisAngle), so the distance stays the same.
 *   [S3] Sounds are made on the spot with the Web Audio API (oscillators, filtered noise, gain envelopes):
 *        no sound files. They go through the site's audio engine and only play while the site's Sound button
 *        is on, the same rule as every sketch's own sound (src/lib/spaceSound.js, docs/wiki/sketch-sound.md).
 *   [S4] "Ease out back": a move that overshoots a little and settles, 1 + c3(u−1)³ + c1(u−1)², c1 = 1.70158,
 *        c3 = c1 + 1 (Robert Penner's easing equations, 2001). It makes the crosshair "snap" like an aimbot.
 * STEPS:
 *   1. Settings: timings, words and the sunglasses picture.
 *   2. The overlay: crosshair, hitmarker, score, kill feed and banner, drawn in HTML over the canvas.
 *   3. Sounds: shot, hitmarker click and air horn.
 *   4. The aimbot: pick the nearest kernel, spin (sometimes), snap, fire, and celebrate when all are out.
 *   5. On, off and cleaning up: switching the mode on and off, and removing it when the sketch closes.
 * NAMES:
 *   SPIN_S        seconds for one full camera turn
 *   SNAP_S        seconds for the crosshair to snap onto a kernel
 *   GAP_S         seconds of pause after a shot
 *   GG_S          seconds of celebration before a fresh specimen (at least; longer while chickens are still eating)
 *   GG_MAX        the longest the celebration waits for the chickens, seconds
 *   COMBO_S       seconds between kills that still count as a combo
 *   SHOUTS        words for an ordinary shot
 *   STREAKS       words for a combo of 2 or more
 *   SHADES        the pixel sunglasses, one string per row (X black, W white)
 *   makeOverlay   function: the HTML pieces drawn over the canvas
 *   makeSounds    function: the shot, hitmarker and air-horn sounds (silent unless Sound is on)
 *   createMlg     function: makes the mode; returns { isOn, toggle, update, dispose }
 */

// ── STEP 1: Settings ──
// USE Tone: the site's audio engine, whose sound context the sounds play through
import * as Tone from 'tone';
// USE isSoundOn: whether the site's Sound button is on
import { isSoundOn } from '../core/audioEngine.js';
// USE createMess: the crater and the flying, splatting stool
import { createMess } from './bristolMess.js';
// USE createFlock: the chickens that eat the corn
import { createFlock } from './blockChicken.js';

// DECLARE SPIN_S: one full camera turn takes 0.7 s (chosen: fast enough to be silly, slow enough to see)
const SPIN_S = 0.7;
// DECLARE SNAP_S: the crosshair takes 0.14 s to snap onto a kernel (chosen: reads as "instant" but you can still follow it)
const SNAP_S = 0.14;
// DECLARE GAP_S: 0.3 s between one shot and looking for the next (chosen: lets the hitmarker and words show)
const GAP_S = 0.3;
// DECLARE GG_S: the celebration lasts 4 s before a fresh specimen is made (chosen: long enough for the horns)
const GG_S = 4;
// DECLARE GG_MAX: the celebration waits at most 30 s for the chickens (chosen: a stuck chicken can't stop the show)
const GG_MAX = 30;
// DECLARE COMBO_S: kills less than 1.5 s apart count as one combo (chosen: covers a spin plus a shot)
const COMBO_S = 1.5;
// DECLARE SHOUTS: words for an ordinary shot
const SHOUTS = ['HEADSHOT', 'QUICKSCOPED', 'GET REKT', 'CORN DIFF', 'SKILL ISSUE', '1v1 ME BRO', 'REKT', '+100'];
// DECLARE STREAKS: words for a combo, by how many kills in a row (2, 3, 4, 5, 6, 7 and more)
const STREAKS = ['', '', 'DOUBLE KILL', 'OH BABY A TRIPLE', 'QUAD FEED', 'WOMBO COMBO', 'UNSTOPPABLE', 'MOM GET THE CAMERA'];
// DECLARE SHADES: the pixel sunglasses, 24 × 4 pixels
const SHADES = [
  // ITEM the top bar
  'XXXXXXXXXXXXXXXXXXXXXXXX',
  // ITEM the lenses, with a white glint
  '..XWXXXXXX....XWXXXXXX..',
  // ITEM the lenses, glint one pixel lower and to the right
  '..XXWXXXXX....XXWXXXXX..',
  // ITEM the bottom of the lenses
  '...XXXXXX......XXXXXX...',
];

// ── STEP 2: The overlay ──
// FUNCTION makeOverlay() → the HTML pieces drawn over the canvas
function makeOverlay() {
  // DECLARE root: a box over the whole window that lets clicks through
  const root = document.createElement('div');
  // SET its class, used by the style below
  root.className = 'mlg';
  // DECLARE px: the sunglasses as SVG squares, 10 px each
  const px = SHADES.flatMap((row, y) => [...row].map((c, x) => (c === '.' ? '' : `<rect x="${x * 10}" y="${y * 10}" width="10" height="10" fill="${c === 'W' ? '#fff' : '#000'}"/>`))).join('');
  // SET its contents: style, crosshair, hitmarker, badge, kill feed, banner, sunglasses and a layer for words
  root.innerHTML = `<style>
    .mlg{position:fixed;inset:0;pointer-events:none;z-index:40;font-family:Impact,'Arial Black',sans-serif;overflow:hidden}
    .mlg-x,.mlg-hit,.mlg-shades,.mlg-pop{position:absolute;left:0;top:0;transform:translate(-50%,-50%)}
    .mlg-hit{opacity:0}
    .mlg-badge{position:absolute;left:50%;bottom:96px;transform:translateX(-50%);text-align:center;color:#fff;font-size:22px;letter-spacing:1px;
      text-shadow:2px 2px 0 #000,-2px -2px 0 #000,2px -2px 0 #000,-2px 2px 0 #000;animation:mlg-hue 1.2s linear infinite}
    .mlg-badge small{display:block;font-size:15px;color:#7fff00}
    .mlg-feed{position:absolute;right:16px;bottom:150px;display:flex;flex-direction:column;gap:4px;align-items:flex-end}
    .mlg-feed div{background:rgba(0,0,0,.65);color:#fff;font:600 13px system-ui,sans-serif;padding:4px 8px;border-left:3px solid #ff2d2d}
    .mlg-feed b{color:#7fc8ff}
    .mlg-pop{color:#fff;font-size:44px;white-space:nowrap;text-shadow:3px 3px 0 #000,-3px -3px 0 #000,3px -3px 0 #000,-3px 3px 0 #000;animation:mlg-hue .5s linear infinite}
    .mlg-gg{position:absolute;left:50%;top:24%;transform:translate(-50%,-50%) rotate(-6deg);font-size:min(16vw,150px);color:#fff;display:none;white-space:nowrap;
      text-shadow:6px 6px 0 #000,-4px -4px 0 #000;animation:mlg-hue .4s linear infinite}
    .mlg-shades{display:none}
    @keyframes mlg-hue{0%{color:#ff2d2d}20%{color:#ffd400}40%{color:#7fff00}60%{color:#00e5ff}80%{color:#ff4dff}100%{color:#ff2d2d}}
  </style>
  <svg class="mlg-x" width="72" height="72" viewBox="-36 -36 72 72"><circle r="22" fill="none" stroke="#ff2d2d" stroke-width="3"/><path d="M-34 0H-10M10 0H34M0 -34V-10M0 10V34" stroke="#ff2d2d" stroke-width="3"/><circle r="2.5" fill="#ff2d2d"/></svg>
  <svg class="mlg-hit" width="44" height="44" viewBox="-22 -22 44 44"><path d="M-18 -18L-6 -6M18 -18L6 -6M-18 18L-6 6M18 18L6 6" stroke="#fff" stroke-width="4" stroke-linecap="square"/></svg>
  <div class="mlg-badge">☑ MLG PRO CERTIFIED EPIC AIMBOT v4.20<small data-o="score">WALLHACK: ON · SCORE 0</small></div>
  <div class="mlg-feed"></div>
  <div class="mlg-gg">GG EZ</div>
  <svg class="mlg-shades" width="360" height="60" viewBox="0 0 240 40">${px}</svg>`;
  // DECLARE q: finds one piece inside the overlay
  const q = (s) => root.querySelector(s);
  // RETURN the pieces by name
  return { root, cross: q('.mlg-x'), hit: q('.mlg-hit'), score: q('[data-o="score"]'), feed: q('.mlg-feed'), gg: q('.mlg-gg'), shades: q('.mlg-shades') };
}

// ── STEP 3: Sounds ──
// FUNCTION makeSounds() → { shot, hit, horn, cluck, close }: plays the sounds [S3]
function makeSounds() {
  // DECLARE ac: the audio context, once Sound is on and the browser has allowed it
  let ac = null;
  // DECLARE master: overall volume, 0.4 (chosen: loud enough to be funny, not to hurt)
  let master = null;
  // FUNCTION ready() → true when sound may play: the Sound button is on and the browser has started audio
  const ready = () => {
    // IF Sound is off, or the browser hasn't started audio yet, stay silent
    if (!isSoundOn() || Tone.getContext().state !== 'running') {
      // RETURN no
      return false;
    }
    // IF this is the first sound, take the site's audio context and make the volume control
    if (!ac) {
      // SET ac: the site's audio context
      ac = Tone.getContext().rawContext;
      // SET master: a volume control
      master = ac.createGain();
      // SET the overall volume
      master.gain.value = 0.4;
      // CALL connect it to the site's output (so recordings hear it too)
      Tone.connect(master, Tone.getDestination());
    }
    // RETURN yes
    return true;
  };
  // FUNCTION env(t, peak, len) → a gain that jumps to peak at time t and fades to silence over len seconds
  const env = (t, peak, len) => {
    // DECLARE g: the gain node
    const g = ac.createGain();
    // CALL start silent
    g.gain.setValueAtTime(0.0001, t);
    // CALL rise to the peak in 5 ms
    g.gain.exponentialRampToValueAtTime(peak, t + 0.005);
    // CALL fade away over len seconds
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    // CALL send it to the overall volume
    g.connect(master);
    // RETURN the gain node
    return g;
  };
  // FUNCTION shot() → a sniper crack: a burst of filtered noise and a low thump
  const shot = () => {
    // IF sound may not play, stay silent
    if (!ready()) {
      // RETURN nothing
      return;
    }
    // DECLARE t: now, on the audio clock
    const t = ac.currentTime;
    // DECLARE buf: a quarter second of random noise
    const buf = ac.createBuffer(1, Math.floor(ac.sampleRate * 0.25), ac.sampleRate);
    // DECLARE d: its samples
    const d = buf.getChannelData(0);
    // LOOP over each sample
    for (let i = 0; i < d.length; i++) {
      // SET it to a random value between −1 and 1
      d[i] = Math.random() * 2 - 1;
    }
    // DECLARE src: plays the noise
    const src = ac.createBufferSource();
    // SET its sound to the noise
    src.buffer = buf;
    // DECLARE lp: cuts the hiss above 2,000 Hz so it cracks rather than hisses
    const lp = ac.createBiquadFilter();
    // SET the cut-off frequency
    lp.frequency.value = 2000;
    // CALL noise → filter → fading gain
    src.connect(lp).connect(env(t, 0.9, 0.22));
    // CALL play it
    src.start(t);
    // DECLARE thump: a low tone that drops from 120 Hz to 40 Hz
    const thump = ac.createOscillator();
    // CALL start at 120 Hz
    thump.frequency.setValueAtTime(120, t);
    // CALL fall to 40 Hz in 0.15 s
    thump.frequency.exponentialRampToValueAtTime(40, t + 0.15);
    // CALL tone → fading gain
    thump.connect(env(t, 0.8, 0.18));
    // CALL play it
    thump.start(t);
    // CALL stop it after 0.2 s
    thump.stop(t + 0.2);
  };
  // FUNCTION hit() → the hitmarker tick: two very short high square-wave blips
  const hit = () => {
    // IF sound may not play, stay silent
    if (!ready()) {
      // RETURN nothing
      return;
    }
    // LOOP over the two blips: 2,400 Hz now and 1,800 Hz 30 ms later
    for (const [f, dt] of [[2400, 0], [1800, 0.03]]) {
      // DECLARE o: a square-wave tone
      const o = ac.createOscillator();
      // SET its shape to square (buzzy)
      o.type = 'square';
      // SET its pitch
      o.frequency.value = f;
      // CALL tone → a 40 ms gain
      o.connect(env(ac.currentTime + dt, 0.25, 0.04));
      // CALL play it
      o.start(ac.currentTime + dt);
      // CALL stop it after 50 ms
      o.stop(ac.currentTime + dt + 0.05);
    }
  };
  // FUNCTION horn() → an air horn: BWAAA bwa bwa BWAAAAA, three detuned buzzy tones per blast
  const horn = () => {
    // IF sound may not play, stay silent
    if (!ready()) {
      // RETURN nothing
      return;
    }
    // LOOP over the blasts: [start, length] in seconds (chosen rhythm)
    for (const [at, len] of [[0, 0.22], [0.3, 0.1], [0.46, 0.1], [0.62, 0.9]]) {
      // DECLARE t: when this blast starts
      const t = ac.currentTime + at;
      // DECLARE g: the blast's volume, held then faded at the end
      const g = env(t, 0.22, len + 0.08);
      // DECLARE lp: softens the top end so it sounds like a horn, not a buzzer
      const lp = ac.createBiquadFilter();
      // SET the cut-off frequency to 2,600 Hz
      lp.frequency.value = 2600;
      // CALL filter → blast volume
      lp.connect(g);
      // LOOP over three slightly mistuned pitches (a horn chord near A flat)
      for (const f of [415, 622, 831]) {
        // DECLARE o: a sawtooth tone (bright, brassy)
        const o = ac.createOscillator();
        // SET its shape
        o.type = 'sawtooth';
        // SET its pitch, mistuned by up to ±0.5% so the three beat against each other
        o.frequency.value = f * (1 + (Math.random() - 0.5) * 0.01);
        // CALL tone → filter
        o.connect(lp);
        // CALL play it
        o.start(t);
        // CALL stop it when the blast ends
        o.stop(t + len + 0.1);
      }
    }
  };
  // FUNCTION cluck() → a chicken's "bok": a short buzzy note that drops in pitch, twice
  const cluck = () => {
    // IF sound may not play, stay silent
    if (!ready()) {
      // RETURN nothing
      return;
    }
    // LOOP over the two "boks", 0.12 s apart (chosen rhythm)
    for (const at of [0, 0.12]) {
      // DECLARE t: when this one starts
      const t = ac.currentTime + at;
      // DECLARE o: a square-wave tone (buzzy, like a cluck)
      const o = ac.createOscillator();
      // SET its shape
      o.type = 'square';
      // CALL start at 700 Hz
      o.frequency.setValueAtTime(700, t);
      // CALL drop to 380 Hz in 0.07 s
      o.frequency.exponentialRampToValueAtTime(380, t + 0.07);
      // CALL tone → a quiet, short gain
      o.connect(env(t, 0.12, 0.08));
      // CALL play it
      o.start(t);
      // CALL stop it after 0.09 s
      o.stop(t + 0.09);
    }
  };
  // FUNCTION close() → unplugs the volume control (the site's audio context stays open for other sketches)
  const close = () => {
    // CALL unplug it, if there is one
    master?.disconnect();
  };
  // RETURN the sounds
  return { shot, hit, horn, cluck, close };
}

// ── STEP 4: The aimbot ──
// FUNCTION createMlg({ THREE, scene, camera, controls, canvas, w, pluck, fresh, ready }) → { isOn, toggle, update, dispose }
export function createMlg({ THREE, scene, camera, controls, canvas, w, pluck, fresh, ready }) {
  // DECLARE m: the mode's state: on or off, what it is doing, its target, timers and score
  const m = { on: false, phase: 'hunt', t: 0, k: null, from: null, at: { x: 0, y: 0 }, shots: 0, score: 0, combo: 0, lastKill: -99, clock: 0, spun: false, pops: [], killed: 0 };
  // DECLARE ui: the overlay (made when first switched on)
  let ui = null;
  // DECLARE snd: the sounds (made when first switched on)
  let snd = null;
  // DECLARE tmp: a spare vector, reused every frame
  const tmp = new THREE.Vector3();
  // DECLARE up: the vertical axis the camera spins round
  const up = new THREE.Vector3(0, 1, 0);
  // DECLARE mess: the craters and flying stool
  const mess = createMess({ THREE, scene });
  // DECLARE flock: the chickens; when one eats a kernel, cluck and say so
  const flock = createFlock({ THREE, scene, onEat: (k, p) => ate(k, p) });
  // DECLARE seen: the specimen the mess belongs to (a new specimen clears it)
  let seen = null;

  // FUNCTION screenOf(p) → where a 3D point is on the page, in pixels [S1]
  const screenOf = (p) => {
    // DECLARE r: the canvas's box on the page
    const r = canvas.getBoundingClientRect();
    // DECLARE v: the point projected to −1…1
    const v = tmp.copy(p).project(camera);
    // RETURN the point in page pixels
    return { x: r.left + ((v.x + 1) / 2) * r.width, y: r.top + ((1 - v.y) / 2) * r.height };
  };
  // FUNCTION kernelAt(k) → a kernel's position in the world
  const kernelAt = (k) => k.mesh.getWorldPosition(new THREE.Vector3());
  // FUNCTION place(node, p) → moves an overlay piece's centre to page point p
  const place = (node, p) => {
    // SET its left edge
    node.style.left = `${p.x}px`;
    // SET its top edge
    node.style.top = `${p.y}px`;
  };
  // FUNCTION pop(text, p, size) → floating words that rise and fade over 1.2 s
  const pop = (text, p, size) => {
    // DECLARE d: the words' box
    const d = document.createElement('div');
    // SET its class
    d.className = 'mlg-pop';
    // SET its words
    d.textContent = text;
    // SET its size in pixels
    d.style.fontSize = `${size}px`;
    // CALL put it on the overlay
    ui.root.appendChild(d);
    // ADD it to the list of words on screen, with where and when it started and a random tilt
    m.pops.push({ d, x: p.x + (Math.random() - 0.5) * 60, y: p.y, born: m.clock, tilt: (Math.random() - 0.5) * 24 });
  };
  // FUNCTION feed(text) → adds a line to the kill feed, keeping the newest 5
  const feed = (text) => {
    // DECLARE line: the new line
    const line = document.createElement('div');
    // SET its contents
    line.innerHTML = text;
    // CALL put it at the top
    ui.feed.prepend(line);
    // LOOP while there are more than 5 lines
    while (ui.feed.children.length > 5) {
      // CALL drop the oldest
      ui.feed.lastChild.remove();
    }
  };
  // FUNCTION live() → the kernels still in the specimen and visible
  const live = () => (w.kernels || []).filter((k) => k.state === 'in' && k.mesh.visible);

  // FUNCTION ate(k, p) → a chicken ate kernel k standing at p: cluck, words and a kill-feed line
  const ate = (k, p) => {
    // CALL cluck
    snd?.cluck();
    // IF the overlay is showing, say so
    if (m.on) {
      // CALL the words, over the chicken's head
      pop(Math.random() < 0.5 ? 'NOM NOM' : 'BOK BOK', screenOf(p.clone().setY(12)), 34);
      // CALL a kill-feed line
      feed(`<b>chicken</b> ate Kernel ${k.index}${k.hull ? ' (hull)' : ''}`);
    }
  };

  // FUNCTION fire() → shoots the target: sound, hitmarker, pull the kernel, score, words
  const fire = () => {
    // DECLARE k: the kernel being shot
    const k = m.k;
    // DECLARE p: where it is on screen
    const p = screenOf(kernelAt(k));
    // CALL play the shot
    snd.shot();
    // CALL play the hitmarker tick
    snd.hit();
    // CALL blow a crater where the kernel is and spray the stool (before the kernel moves)
    mess.blast(w.live, kernelAt(k), k.n.clone());
    // CALL pull the kernel out (the sketch's own pluck)
    pluck(k);
    // SET combo: one more if this kill came soon after the last, else start again at 1
    m.combo = m.clock - m.lastKill < COMBO_S ? m.combo + 1 : 1;
    // SET lastKill: now
    m.lastKill = m.clock;
    // SET killed: one more this specimen
    m.killed += 1;
    // SET score: 100 a kill, times the combo, doubled for a spin
    m.score += 100 * m.combo * (m.spun ? 2 : 1);
    // CALL put the hitmarker on the kernel
    place(ui.hit, p);
    // SET the hitmarker to show (it fades in update)
    ui.hit.style.opacity = '1';
    // CALL the main words: 360 NO SCOPE after a spin, else a random shout
    pop(m.spun ? '360 NO SCOPE' : SHOUTS[Math.floor(Math.random() * SHOUTS.length)], { x: p.x, y: p.y - 50 }, m.spun ? 60 : 40);
    // IF this is a combo of 2 or more, shout its name too
    if (m.combo >= 2) {
      // CALL the combo words, a little lower
      pop(STREAKS[Math.min(m.combo, STREAKS.length - 1)], { x: p.x, y: p.y + 40 }, 36 + 4 * m.combo);
    }
    // CALL a kill-feed line
    feed(`<b>xX_aiship_Xx</b> ⌖ Kernel ${k.index}${k.hull ? ' (hull)' : ''}${m.spun ? ' · 360' : ''}`);
    // SET the score line
    ui.score.textContent = `WALLHACK: ON · SCORE ${m.score} · COMBO ×${m.combo}`;
  };

  // FUNCTION update(dt) → one frame of the aimbot
  const update = (dt) => {
    // IF the specimen changed (a fresh one, or none), clear the mess and send the chickens away
    if (w.live !== seen) {
      // CALL clear the lumps
      mess.clear();
      // CALL clear the chickens
      flock.clear();
      // SET seen: this specimen
      seen = w.live;
    }
    // IF there is a specimen, the mess and the chickens carry on (even with the aimbot off)
    if (w.live) {
      // DECLARE box: the specimen's outline
      const box = w.live.spec.box.clone().translate(w.live.group.position);
      // DECLARE size: its width, height and depth
      const size = box.getSize(new THREE.Vector3());
      // CALL fly and land the lumps
      mess.update(dt, w.live);
      // CALL walk and feed the chickens, keeping them round the stool's outline
      flock.update(dt, w.kernels || [], box.getCenter(new THREE.Vector3()), Math.max(size.x, size.z) / 2);
    }
    // IF the mode is off, there is nothing more to do
    if (!m.on) {
      // RETURN nothing
      return;
    }
    // SET clock: the mode's own time
    m.clock += dt;
    // SET t: time spent in this phase
    m.t += dt;
    // DECLARE ks: the kernels still in
    const ks = live();
    // IF hunting and the specimen is ready (landed, not paused)
    if (m.phase === 'hunt' && ready()) {
      // IF kernels are left, lock on to the one nearest the crosshair
      if (ks.length) {
        // DECLARE dist: how far a kernel is from the crosshair on screen
        const dist = (k) => Math.hypot(screenOf(kernelAt(k)).x - m.at.x, screenOf(kernelAt(k)).y - m.at.y);
        // SET k: the nearest kernel
        m.k = ks.reduce((a, b) => (dist(b) < dist(a) ? b : a));
        // SET shots: one more
        m.shots += 1;
        // SET spun: every third shot is a 360
        m.spun = m.shots % 3 === 0;
        // SET phase: spin first, or snap straight on
        m.phase = m.spun ? 'spin' : 'snap';
        // SET t: the phase starts now
        m.t = 0;
        // SET from: where the crosshair starts its snap
        m.from = { ...m.at };
      } else if (m.killed > 0) { // IF none are left but some were shot: kernel is out and some were shot: celebrate
        // SET phase: celebrate
        m.phase = 'gg';
        // SET t: the celebration starts now
        m.t = 0;
        // CALL play the air horn
        snd.horn();
        // SET the banner to show
        ui.gg.style.display = 'block';
        // SET the sunglasses to show
        ui.shades.style.display = 'block';
        // CALL a kill-feed line
        feed(`<b>xX_aiship_Xx</b> cleared the specimen. <b>GG</b>`);
      }
    }
    // IF spinning: turn the camera round the specimen, one full turn in SPIN_S seconds [S2]
    if (m.phase === 'spin') {
      // DECLARE step: this frame's share of the turn (the last frame takes only what is left)
      const step = (2 * Math.PI * Math.min(dt, Math.max(0, SPIN_S - (m.t - dt)))) / SPIN_S;
      // DECLARE off: the camera's offset from the point it looks at, turned by step
      const off = camera.position.clone().sub(controls.target).applyAxisAngle(up, step);
      // CALL move the camera to the turned offset
      camera.position.copy(controls.target).add(off);
      // IF the turn is done, snap next
      if (m.t >= SPIN_S) {
        // SET phase: snap
        m.phase = 'snap';
        // SET t: the snap starts now
        m.t = 0;
      }
    }
    // IF snapping: slide the crosshair onto the kernel with a little overshoot [S4]
    if (m.phase === 'snap') {
      // DECLARE u: how far through the snap, 0 to 1
      const u = Math.min(1, m.t / SNAP_S);
      // DECLARE e: ease out back: overshoots by about 10% and settles
      const e = 1 + 2.70158 * (u - 1) ** 3 + 1.70158 * (u - 1) ** 2;
      // DECLARE to: where the kernel is now
      const to = screenOf(kernelAt(m.k));
      // SET at: the crosshair's place, between where it started and the kernel
      m.at = { x: m.from.x + (to.x - m.from.x) * e, y: m.from.y + (to.y - m.from.y) * e };
      // IF the snap is done, shoot
      if (u >= 1) {
        // CALL shoot
        fire();
        // SET phase: wait a moment
        m.phase = 'wait';
        // SET t: the wait starts now
        m.t = 0;
      }
    } else if (m.phase === 'wait') { // IF waiting after a shot: keep the crosshair on the kernel as it flies out
      // IF the kernel is still around, follow it
      if (m.k && m.k.mesh.visible) {
        // SET at: the kernel's place on screen
        m.at = screenOf(kernelAt(m.k));
      }
      // IF the wait is over, hunt again
      if (m.t >= GAP_S) {
        // SET phase: hunt
        m.phase = 'hunt';
      }
    } else if (m.phase === 'gg') { // IF celebrating: the sunglasses drop onto the specimen
      // DECLARE c: the specimen's centre on screen
      const c = screenOf(controls.target);
      // DECLARE u: how far the sunglasses have dropped, 0 to 1 over the first 1.2 s
      const u = Math.min(1, m.t / 1.2);
      // CALL place the sunglasses: from the top of the window down to just above the specimen's centre
      place(ui.shades, { x: c.x, y: -40 + (c.y - 30 + 40) * u });
      // SET at: the crosshair circles the specimen while it celebrates
      m.at = { x: c.x + Math.cos(m.clock * 6) * 120, y: c.y + Math.sin(m.clock * 6) * 60 };
      // IF the celebration is over (and the chickens have eaten, or it has waited long enough), make a fresh specimen and hunt again
      if ((m.t >= GG_S && !flock.busy(w.kernels || [])) || m.t >= GG_MAX) {
        // SET the banner hidden
        ui.gg.style.display = 'none';
        // SET the sunglasses hidden
        ui.shades.style.display = 'none';
        // SET killed: none on the new specimen yet
        m.killed = 0;
        // SET phase: hunt
        m.phase = 'hunt';
        // CALL make a fresh specimen (the sketch's own)
        fresh();
      }
    }
    // CALL place the crosshair
    place(ui.cross, m.at);
    // SET the hitmarker's fade: about 0.2 s
    ui.hit.style.opacity = String(Math.max(0, Number(ui.hit.style.opacity || 0) - dt * 5));
    // LOOP over the floating words, newest last, moving them up and fading them
    for (const p of m.pops) {
      // DECLARE age: seconds since it appeared
      const age = m.clock - p.born;
      // CALL move it: rising 80 px a second
      place(p.d, { x: p.x, y: p.y - age * 80 });
      // SET its tilt and a pop-in growth over the first 0.1 s
      p.d.style.transform = `translate(-50%,-50%) rotate(${p.tilt}deg) scale(${Math.min(1, 0.4 + age * 6)})`;
      // SET its fade over the last half second
      p.d.style.opacity = String(Math.min(1, (1.2 - age) * 2));
    }
    // LOOP over the words that are older than 1.2 s
    for (const p of m.pops.filter((p) => m.clock - p.born > 1.2)) {
      // CALL take them off the page
      p.d.remove();
    }
    // SET pops: only the words still showing
    m.pops = m.pops.filter((p) => m.clock - p.born <= 1.2);
  };

  // ── STEP 5: On, off and cleaning up ──
  // FUNCTION toggle() → switches the mode on or off
  const toggle = () => {
    // SET on: the opposite of before
    m.on = !m.on;
    // IF it is now on, make what it needs and start hunting from the middle of the canvas
    if (m.on) {
      // SET ui: the overlay, made once
      ui = ui || makeOverlay();
      // SET snd: the sounds, made once
      snd = snd || makeSounds();
      // CALL put the overlay on the page
      document.body.appendChild(ui.root);
      // DECLARE r: the canvas's box on the page
      const r = canvas.getBoundingClientRect();
      // SET at: the crosshair starts in the middle
      m.at = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      // SET phase: hunt
      m.phase = 'hunt';
      // CALL a first kill-feed line
      feed('<b>xX_aiship_Xx</b> has joined the game');
    } else { // ELSE it is now off: take the overlay away
      // CALL take the overlay off the page
      ui.root.remove();
    }
  };
  // FUNCTION dispose() → removes the overlay and shuts the sounds down
  const dispose = () => {
    // CALL take the overlay off the page
    ui?.root.remove();
    // CALL remove the lumps
    mess.dispose();
    // CALL remove the chickens and free their materials
    flock.dispose();
    // CALL shut the audio engine down
    snd?.close();
  };
  // RETURN the mode's controls
  return { isOn: () => m.on, toggle, update, dispose };
}
