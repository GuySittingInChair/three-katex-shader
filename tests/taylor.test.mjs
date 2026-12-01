// Taylor Series: Polynomials That Hug a Curve (src/sketches/taylorSeries.js): the hand-worked coefficients are checked
// against the curves themselves, and every number the sketch and its wiki pages quote is measured here.
import test from 'node:test';
import assert from 'node:assert/strict';
import { SIN, COS, EXP, RAT, fact, poly, err, reachOf, lagrange, TOL, SPECS, stepAt } from '../src/sketches/taylorSeries.js';

const close = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg ?? ''} ${a} vs ${b}`);
const reach = (fn, a, n, r = 14) => reachOf((x) => poly(fn, a, n, x), fn.f, a, r);

test('factorials', () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6, 7].map(fact), [1, 1, 2, 6, 24, 120, 720, 5040]);
});

test('each hand-worked coefficient is right: the error of the degree-n polynomial shrinks like h^m, m = the next power with a coefficient', () => {
  // If the coefficients up to degree n are right, the error at distance h from the centre is about c_m h^m, where m is
  // the first power above n that has a non-zero coefficient. Halving h should divide the error by 2^m. A wrong
  // coefficient at or below n would leave an error that shrinks more slowly.
  for (const [name, fn, centres] of [['sin', SIN, [0, 1, 2.5]], ['cos', COS, [0, 0.7, 2]], ['exp', EXP, [0, -1, 1.5]], ['rat', RAT, [0]]]) {
    for (const a of centres) {
      for (let n = 0; n <= 6; n++) {
        let m = n + 1; while (Math.abs(fn.c(m, a)) < 1e-12) m++;
        const h = 0.1, e1 = err(fn, a, n, a + h), e2 = err(fn, a, n, a + h / 2);
        const ratio = e1 / e2;
        close(ratio, 2 ** m, 2 ** m * 0.08, `${name} a=${a} n=${n} (m=${m})`);
      }
    }
  }
});

test('the first coefficients of sin at 1 are sin 1, cos 1, −sin 1 / 2, −cos 1 / 6', () => {
  close(SIN.c(0, 1), 0.84147, 5e-6); close(SIN.c(1, 1), 0.54030, 5e-6);
  close(SIN.c(2, 1), -0.42074, 5e-6); close(SIN.c(3, 1), -0.09005, 5e-6);
  // slope and bend against a numerical derivative of sin
  const h = 1e-4, d1 = (Math.sin(1 + h) - Math.sin(1 - h)) / (2 * h), d2 = (Math.sin(1 + h) - 2 * Math.sin(1) + Math.sin(1 - h)) / (h * h);
  close(SIN.c(1, 1), d1, 1e-7); close(SIN.c(2, 1), d2 / 2, 1e-6);
});

test('the series at 0 are the ones in the textbooks: x − x³/6 + x⁵/120, 1 − x²/2 + x⁴/24, 1 + x + x²/2 + x³/6, 1 − x² + x⁴', () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5].map((k) => SIN.c(k) + 0), [0, 1, 0, -1 / 6, 0, 1 / 120]);
  assert.deepEqual([0, 1, 2, 3, 4].map((k) => COS.c(k) + 0), [1, 0, -1 / 2, 0, 1 / 24]);
  assert.deepEqual([0, 1, 2, 3, 4].map((k) => EXP.c(k)), [1, 1, 1 / 2, 1 / 6, 1 / 24]);
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map((k) => RAT.c(k)), [1, 0, -1, 0, 1, 0, -1]);
});

test('e: the partial sums at x = 1 close in on 2.71828', () => {
  const want = [1, 2, 2.5, 2.6667, 2.7083, 2.7167, 2.7181, 2.71825, 2.718279, 2.7182815];
  want.forEach((w, n) => close(poly(EXP, 0, n, 1), w, 5e-5, `degree ${n}`));   // each is the value rounded as written
  close(poly(EXP, 0, 4, 1), 2.708333, 1e-6); close(poly(EXP, 0, 9, 1), 2.7182815, 1e-7);
  close(err(EXP, 0, 9, 1), 3.0e-7, 1e-8);
  for (let n = 1; n < 12; n++) assert.ok(err(EXP, 0, n, 1) < err(EXP, 0, n - 1, 1));   // every term helps at x = 1
});

test('sin: what 1, 3, 5 terms give at x = 1, and why sin x ≈ x is good for small angles', () => {
  close(poly(SIN, 0, 1, 1), 1, 1e-12); close(poly(SIN, 0, 3, 1), 0.83333, 1e-5); close(poly(SIN, 0, 5, 1), 0.841667, 1e-6);
  close(Math.sin(1), 0.841471, 1e-6);
  // 0.2 radians is 11.5 degrees: x is off by 0.0013, which is 0.67 % of sin x
  close(0.2 * (180 / Math.PI), 11.46, 0.005);
  close(0.2 - Math.sin(0.2), 0.001331, 1e-6); close((0.2 - Math.sin(0.2)) / Math.sin(0.2), 0.0067, 5e-5);
  // and the cubic term, x³/6, accounts for nearly all of it
  close(0.2 ** 3 / 6, 0.001333, 1e-6);
});

test('the trusted stretch (within 0.05) grows with every term, for sin, cos, e^x and 1/(1+x²)', () => {
  for (const [name, spec] of Object.entries(SPECS)) {
    let before = -1;
    for (const n of spec.degrees) {
      const [lo, hi] = reach(spec.fn, spec.a, n, spec.xr[1] - spec.xr[0]); const w = lo + hi;
      assert.ok(w > before, `${name} degree ${n}: ${w} vs ${before}`);
      before = w;
    }
  }
});

test('the trusted stretch: the numbers the pages quote', () => {
  const half = (fn, n) => reach(fn, 0, n).map((v) => +v.toFixed(2));
  assert.deepEqual(half(SIN, 1), [0.65, 0.65]); assert.deepEqual(half(SIN, 3), [1.42, 1.42]);
  assert.deepEqual(half(SIN, 5), [2.22, 2.22]); assert.deepEqual(half(SIN, 15), [6.04, 6.04]);
  assert.deepEqual(half(COS, 0), [0.3, 0.3]); assert.deepEqual(half(COS, 2), [1.05, 1.05]); assert.deepEqual(half(COS, 14), [5.67, 5.67]);
  assert.deepEqual(reach(EXP, 0, 1, 6).map((v) => +v.toFixed(2)), [0.33, 0.3]); assert.deepEqual(reach(EXP, 0, 9, 6).map((v) => +v.toFixed(2)), [3.45, 3.24]);
  // sin x ≈ x − x³/6 hugs to within 0.05 out to about 1.4: the 0.05 is one tenth of a thickness of the picture's grid
  close(1.42 ** 5 / 120, 0.05, 0.01);
  // the sketch's first view: sin around 1, trusted out about 1.15 to the left and 1.06 to the right at degree 3
  assert.deepEqual(reach(SIN, 1, 3, 6).map((v) => +v.toFixed(2)), [1.15, 1.06]);
  assert.deepEqual(reach(SIN, 1, 1, 6).map((v) => +v.toFixed(2)), [0.36, 0.33]);
});

test('sine: each extra odd power widens the trusted stretch by 0.74 to 0.80 on each side (as the concept page says)', () => {
  const w = [1, 3, 5, 7, 9, 11, 13, 15].map((n) => reach(SIN, 0, n, 14)[1]);
  for (let q = 1; q < w.length; q++) { const d = w[q] - w[q - 1]; assert.ok(d > 0.735 && d < 0.805, `step ${q}: ${d}`); }
  close(1.5 - Math.sin(1.5), 0.5025, 5e-5);       // the small-angle rule at 1.5 radians
  close(Math.sin(1.5), 0.9975, 5e-5);
  // the first view's four steps (sin around 1), as quoted on the walkthrough
  assert.deepEqual([0, 1, 2, 3].map((n) => reach(SIN, 1, n, 6).map((v) => +v.toFixed(2))), [[0.08, 0.1], [0.36, 0.33], [0.76, 0.98], [1.15, 1.06]]);
});

test('1/(1+x²): inside |x| < 1 more terms always help; outside they always hurt', () => {
  for (const x of [0.5, 0.8]) for (let n = 2; n <= 24; n += 2) assert.ok(err(RAT, 0, n, x) < err(RAT, 0, n - 2, x), `x=${x} n=${n}`);
  for (const x of [1.1, 1.5, 2]) for (let n = 2; n <= 20; n += 2) assert.ok(err(RAT, 0, n, x) > err(RAT, 0, n - 2, x), `x=${x} n=${n}`);
  close(poly(RAT, 0, 20, 0.5), 0.8, 1e-5); close(RAT.f(0.5), 0.8, 1e-12);
  close(poly(RAT, 0, 2, 1.5), -1.25, 1e-12); close(poly(RAT, 0, 10, 1.5), -39.614, 5e-4); close(poly(RAT, 0, 20, 1.5), 2302.41, 5e-3);
  close(RAT.f(1.5), 0.3077, 5e-5);
  // the trusted stretch creeps towards 1 and never passes it (for any number of terms)
  let last = 0;
  for (const n of [2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 40, 100]) { const [, hi] = reach(RAT, 0, n, 4); assert.ok(hi < 1 && hi > last, `n=${n}: ${hi}`); last = hi; }
  assert.deepEqual(reach(RAT, 0, 20, 4).map((v) => +v.toFixed(2)), [0.89, 0.89]);
  assert.deepEqual(reach(RAT, 0, 2, 4).map((v) => +v.toFixed(2)), [0.5, 0.5]);
  // the curve itself is smooth everywhere on the real line (1 + x² is never below 1), so the edge at 1 is not on the
  // picture: it comes from 1 + x² = 0 at x = ±i, which is distance 1 from the centre once x is allowed to be complex.
  assert.ok([...Array(81)].every((_, j) => 1 + ((j - 40) / 10) ** 2 >= 1));
});

test('error chart: the guaranteed ceiling really is a ceiling, and far out the error gets worse before it gets better', () => {
  for (const x of [1, 3, 6]) for (let n = 1; n <= 21; n += 2) assert.ok(err(SIN, 0, n, x) <= lagrange(n, x) * (1 + 1e-9) + 1e-14, `x=${x} n=${n}`);
  const at = (x) => [1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21].map((n) => err(SIN, 0, n, x));
  const e6 = at(6), top = e6.indexOf(Math.max(...e6));
  assert.equal(top, 2);       // highest power 5 is the worst for x = 6
  close(e6[0], 6.279, 5e-4); close(e6[1], 29.7, 0.05); close(e6[2], 35.1, 0.05); close(e6[3], 20.5, 0.05);
  close(e6[7], 0.043, 5e-4); close(e6[10], 2.9e-5, 5e-7);
  close(Math.sin(6), -0.2794, 5e-5); close(poly(SIN, 0, 7, 6), -20.743, 5e-4);
  // x = 1 and x = 3 only ever improve
  for (const x of [1, 3]) { const e = at(x).slice(0, 8); for (let q = 1; q < e.length; q++) assert.ok(e[q] < e[q - 1]); }
  const e3 = at(3); close(e3[0], 2.86, 5e-3); close(e3[3], 0.05, 5e-4);
  const e1 = at(1); close(e1[0], 0.159, 5e-4); close(e1[2], 1.96e-4, 5e-6); close(e1[6], 7.6e-13, 5e-14);
  // lagrange bound for sin at x = 6 with n = 5: 6^6 / 720 = 64.8
  close(lagrange(5, 6), 64.8, 1e-9);
});

test('timing: every degree is held for the same time, and the new term has finished arriving before the next begins', () => {
  const count = 8, seen = new Map();
  for (let q = 0; q <= 10000; q++) { const { i, lam } = stepAt(q / 10000, count); seen.set(i, (seen.get(i) || 0) + 1); assert.ok(lam >= 0 && lam <= 1); }
  const counts = [...seen.values()];
  assert.equal(seen.size, count);
  // the first and last steps have the lead-in and hold-out time added; the middle steps are all the same length
  const mid = counts.slice(1, -1); assert.ok(Math.max(...mid) - Math.min(...mid) <= 2, String(mid));
  assert.deepEqual(stepAt(0, 8), { i: 0, lam: 0 });
  assert.equal(stepAt(1, 8).i, 7); assert.equal(stepAt(1, 8).lam, 1);
  assert.equal(stepAt(0.04 + 0.88 * (3.45 / 8), 8).i, 3); assert.equal(stepAt(0.04 + 0.88 * (3.45 / 8), 8).lam, 1);
});

test('the sketch’s views: five curves and the chart, six in all, and TOL is 0.05', () => {
  assert.equal(Object.keys(SPECS).length, 5);
  assert.equal(TOL, 0.05);
  assert.deepEqual(SPECS.sine.degrees, [1, 3, 5, 7, 9, 11, 13, 15]);
});
