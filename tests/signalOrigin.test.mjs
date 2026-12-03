// SIGNAL / ORIGIN (/games/signal-origin): the physics and the data behind the charts.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as P from '../src/games/signalOrigin/physics.js';
import { SYSTEMS, INFO } from '../src/games/signalOrigin/systems.js';
import { makeSwarm, observedTabby, makeRafts, observedSED, sedCurve, driftKmS, hotspots } from '../src/games/signalOrigin/models.js';

test('blackbody colours: red dwarfs orange, the Sun near white, hot stars bluish', () => {
  const [r1, g1, b1] = P.blackbodyRGB(3200);
  assert.ok(r1 === 1 && g1 < 0.65 && b1 < 0.35, `3200 K ${[r1, g1, b1]}`);
  const sun = P.blackbodyRGB(5772);
  assert.ok(sun.every((v) => v > 0.75), `Sun ${sun}`);
  const [r3, , b3] = P.blackbodyRGB(10000);
  assert.ok(b3 === 1 && r3 < 0.8, 'hot stars bluish');
});

test('limb darkening: the Sun’s edge in green light is about 40 % as bright as its centre', () => {
  const u = P.limbU(5772);
  assert.ok(Math.abs(P.limbIntensity(0, u[1]) - 0.4) < 0.05);
  assert.ok(u[2] > u[1] && u[1] > u[0], 'stronger in blue than red');
});

test('transits: a disc covering a tenth of the star’s face blocks about a tenth of its light', () => {
  const disk = P.makeDisk(120, 0.6);
  const r = Math.sqrt(0.1);
  const centre = 1 - P.fluxThrough(disk, [{ x: 0, y: 0, r, cover: 1 }]);
  const edge = 1 - P.fluxThrough(disk, [{ x: 0.75, y: 0, r: 0.2, cover: 1 }]);
  assert.ok(centre > 0.1 && centre < 0.14, `centre ${centre}`);           // more than 10 %: the middle is brighter
  assert.ok(edge < 0.04 * 1.0, `edge ${edge}`);                             // the dimmer edge loses less
  // the small-shadow shortcut agrees with the grid for something big enough for the grid to see
  const big = 1 - P.fluxThrough(disk, [{ x: 0, y: 0, r: 0.15, cover: 1 }]);
  assert.ok(Math.abs(P.smallDip(0, 0, 0.15, 1, 0.6) - big) / big < 0.08);
});

test('numbers quoted on the page come out of the physics', () => {
  assert.ok(Math.abs(P.kardashev(1.9e13) - 0.73) < 0.01, 'humanity ≈ 0.73');
  assert.ok(Math.abs(P.kardashev(P.L_SUN) - 2.06) < 0.01, 'the Sun ≈ 2.06');
  const tabbyArea = P.starAreaKm2(1.58) * 0.22;
  assert.ok(Math.abs(tabbyArea / P.EARTH_AREA_KM2 - 1640) < 60, 'about 1,600 Earths of film');
  assert.ok(Math.abs(2 * P.asteroidKm(P.sheetMassKg(tabbyArea)) - 12) < 0.6, 'one ~12 km asteroid');
  assert.ok(Math.abs(P.orbitAU(1574, 1.43) - 2.98) < 0.02, 'swarm orbit 2.98 AU');
  assert.ok(Math.abs(P.shkadovAccel(1, 1) * 1e6 * P.YEAR - 10) < 0.5, 'Shkadov on the Sun: ~10 m/s per Myr');
  assert.ok(Math.abs(P.shkadovAccel(0.27, 0.78) * 1e6 * P.YEAR - 3.5) < 0.1, 'Ostra: ~3.5 m/s per Myr');
  assert.ok(Math.abs(P.shellTemp(0.03, 3) - 95) < 2, 'cloak at 3 AU ≈ 95 K');
  assert.ok(Math.abs(P.peakMicrons(95) - 30) < 1.5, 'glows at ~30 micrometres');
  assert.ok(Math.abs(P.shellRadiusAU(0.017, 300) / P.shellRadiusAU(1, 300) - 0.13) < 0.01, 'red dwarf room-temperature distance ≈ 1/8');
  assert.ok(Math.abs(P.periodDays(1, 1) - 365.25) < 0.01);
});

test('every system has both halves, and lore of 150–250 words', () => {
  assert.equal(SYSTEMS.length, 7);
  assert.equal(SYSTEMS.filter((s) => !s.real).length, 1, 'one invented star');
  for (const s of SYSTEMS) {
    assert.ok(s.observed.facts.length >= 3 && s.observed.natural && s.observed.approx, s.id);
    const words = s.story.lore.join(' ').split(/\s+/).length;
    assert.ok(words >= 150 && words <= 250, `${s.id}: ${words} words`);
    assert.ok(s.story.breaks && s.story.phases.length >= 3, s.id);
    const c = s.story.civ;
    for (const k of ['origin', 'kind', 'agents', 'minds', 'bodies', 'purpose', 'heat', 'materials', 'hold', 'coord']) assert.ok(c[k], `${s.id} civ.${k}`);
    // what the power is for adds up to all of it; heat is checked at real distances; reach and population are numbers
    assert.ok(Math.abs(c.budget.reduce((a, [f]) => a + f, 0) - 1) < 1e-9, `${s.id}: budget sums to 1`);
    assert.ok(c.heatAt.length >= 1 && c.heatAt.every(([w, au]) => w && au > 0), `${s.id}: heatAt`);
    assert.ok(c.population > 0 && c.reach_ly > 0 && c.stars >= 1 && c.objects.length >= 2, `${s.id}: numbers`);
    assert.ok(s.story.alts.length >= 2 && s.story.alts.every((a) => a.title && a.idea && a.test), `${s.id}: rival explanations`);
    for (const st of s.story.structures) if (st.info) assert.ok(INFO[st.info], `${s.id}: INFO.${st.info}`);
    assert.ok(s.story.now <= s.story.span);
    for (const h of hotspots(s)) if (h.focus !== 'star') assert.ok(s.story.structures.some((x) => x.type === h.focus), `${s.id}: hotspot → ${h.focus}`);
  }
});

test('Tabby’s Star: the swarm’s clumps cast the measured dips', () => {
  const sys = SYSTEMS.find((s) => s.id === 'tabby');
  const sw = makeSwarm(sys);
  for (const c of sw.clumps) {
    let m = 1;
    for (let t = c.t - 6; t < c.t + 8; t += 0.05) m = Math.min(m, sw.flux(t));
    assert.ok(Math.abs(1 - m - c.depth) < 0.01, `dip ${c.t}: model ${1 - m} vs ${c.depth}`);
  }
  // a half-built swarm casts shallower dips
  let half = 1;
  for (let t = 785; t < 800; t += 0.05) half = Math.min(half, sw.flux(t, 0.5));
  assert.ok(1 - half < 0.16 * 0.75);
  const obs = observedTabby(sys);
  const deepest = Math.min(...obs.map(([, f]) => f));
  assert.ok(deepest < 0.8 && deepest > 0.77, `deepest observed ${deepest}`);
});

test('the Random Transiter: each raft makes its dip, at a random time', () => {
  const sys = SYSTEMS.find((s) => s.id === 'random');
  const { rafts, flux } = makeRafts(sys);
  assert.equal(rafts.length, 28);
  for (const k of rafts.slice(0, 6)) {
    let m = 1;
    for (let t = k.t - k.dur; t < k.t + k.dur; t += k.dur / 200) m = Math.min(m, flux(t));
    assert.ok(Math.abs(1 - m - k.depth) / k.depth < 0.05, `raft at ${k.t}`);
    assert.ok(k.cover > 0 && k.cover < 1, 'a raft blocks part of the light behind it');
  }
  const gaps = rafts.slice(1).map((k, i) => k.t - rafts[i].t);
  assert.ok(Math.max(...gaps) > 3 * Math.min(...gaps), 'no regular spacing');
});

test('Hephaistos: the shell’s heat makes a bump in the infrared and nowhere else', () => {
  for (const id of ['heph1', 'heph2']) {
    const sys = SYSTEMS.find((s) => s.id === id);
    const withShell = sedCurve(sys, sys.chart.cover), bare = sedCurve(sys, 0);
    assert.ok(withShell(12) > 2 * bare(12), `${id}: 12 µm excess`);
    assert.ok(withShell(0.7) <= bare(0.7), `${id}: visible light slightly dimmer`);
    assert.equal(observedSED(sys).length, 8);
  }
});

test('Ostra: ~0.7 km/s gained over 200 million years', () => {
  const sys = SYSTEMS.find((s) => s.id === 'engine');
  assert.ok(Math.abs(driftKmS(sys, 2e8) - 0.69) < 0.03);
  assert.equal(driftKmS(sys, 1e6), 0, 'no push before the mirror is finished');
});
