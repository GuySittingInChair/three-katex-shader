// The splat rule behind the MLG aimbot's flying stool (src/lib/bristolMess.js):
// a lump sticks and flattens when ½ρv² beats its yield stress, else it bounces.
import test from 'node:test';
import assert from 'node:assert/strict';
import { impact } from '../src/lib/bristolMess.js';

const RHO = 1.07 * (1 - 0.03); // the sketch's default density, g/cm³
const tau = (water) => 1500 * Math.exp(-(water - 0.76) / 0.015); // the sketch's yieldStress, Pa

test('a soft type 5 lump splats flat at a normal landing speed', () => {
  const r = impact(0.6, 250, tau(0.8), RHO);
  assert.equal(r.sticks, true);
  assert.ok(r.s <= 0.15 + 1e-9, `height ratio ${r.s}`); // as thin as a splat gets
});

test('a hard type 1 lump bounces, unchanged', () => {
  const r = impact(0.6, 400, tau(0.66), RHO);
  assert.deepEqual(r, { sticks: false, s: 1 });
});

test('wetter stool splats thinner at the same speed', () => {
  const s4 = impact(0.6, 200, tau(0.76), RHO).s;
  const s5 = impact(0.6, 200, tau(0.8), RHO).s;
  assert.ok(s5 < s4, `${s5} < ${s4}`);
});

test('a type 4 lump splats only above its yield speed, √(2τ/ρ)', () => {
  const vYield = Math.sqrt((2 * tau(0.76) * 10) / RHO); // cm/s
  assert.equal(impact(0.6, vYield * 0.99, tau(0.76), RHO).sticks, false);
  assert.equal(impact(0.6, vYield * 1.01, tau(0.76), RHO).sticks, true);
});
