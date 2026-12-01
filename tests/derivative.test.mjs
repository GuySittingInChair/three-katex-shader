// Derivatives: Slope at a Moment (src/sketches/derivativeSlope.js): the hand-worked derivatives are checked against
// a numerical slope, and every number the sketch and its wiki pages quote is measured here.
import test from 'node:test';
import assert from 'node:assert/strict';
import { BALL, WAVE, CAR, BUG, secant, gapAt, windowAt } from '../src/sketches/derivativeSlope.js';

const close = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg ?? ''} ${a} vs ${b}`);
// a very narrow central slope: (f(x+h) − f(x−h)) / 2h, which needs no formula
const numeric = (f, x, h = 1e-5) => (f(x + h) - f(x - h)) / (2 * h);

test('each hand-worked derivative matches a numerical slope of its own function', () => {
	for (const [name, fn, xs] of [
		['ball', BALL, [0.2, 1, 1.5, 2.4]], ['wave', WAVE, [0, 0.7, 2, 4, 6]],
		['car', CAR, [1, 10, 20, 31, 39]], ['bug', BUG, [0, 3, 9.19, 15, 22]],
	]) for (const x of xs) close(fn.d(x), numeric(fn.f, x), 1e-4 * Math.max(1, Math.abs(fn.d(x))), `${name} at ${x}`);
});

test('ball: average speed from 1 s over a gap h is 9.8 + 4.9 h, closing in on 9.8 m/s', () => {
	assert.equal(BALL.f(1), 4.9);
	for (const [h, m] of [[1, 14.7], [0.5, 12.25], [0.1, 10.29], [0.01, 9.849], [0.001, 9.8049]]) close(secant(BALL.f, 1, h), m, 1e-9, `h = ${h}`);
	close(BALL.d(1), 9.8, 1e-12);
	// for a falling ball the average over [1, 2] is the speed at the middle, 1.5 s: 14.7 m/s
	close(secant(BALL.f, 1, 1), BALL.d(1.5), 1e-12);
	// the sketch's gap shrinks from 1.5 s to a thousandth of a second
	close(gapAt(0), 1.5, 1e-12); close(gapAt(1), 0.001, 1e-12);
	close(secant(BALL.f, 1, 1.5), 9.8 + 4.9 * 1.5, 1e-9);   // 17.15 m/s at the start
});

test('zoom: the window shrinks 1000 times, and the curve leaves its tangent by less and less', () => {
	close(windowAt(0), 3, 1e-12); close(windowAt(1), 0.003, 1e-12);
	const gapShare = (w) => Math.abs(Math.sin(1 + w) - (Math.sin(1) + Math.cos(1) * w)) / (2 * w);
	close(Math.cos(1), 0.5403, 5e-5, 'slope at x = 1');
	close(gapShare(3), 0.537, 0.003);                           // zoomed out: over half the width
	close(gapShare(0.003), 0.00063, 5e-5);                      // zoomed in: under a tenth of a percent
	assert.ok(gapShare(3) / gapShare(0.003) > 700);
});

test('sine: slope is cosine, zero at the top and bottom, and positive while rising', () => {
	close(WAVE.d(Math.PI / 2), 0, 1e-12); close(WAVE.d(1.5 * Math.PI), 0, 1e-12);
	assert.ok(WAVE.d(0.3) > 0 && WAVE.f(0.3) < WAVE.f(0.4));   // rising where the slope is positive
	assert.ok(WAVE.d(4) < 0 && WAVE.f(4) > WAVE.f(4.1));       // falling where it is negative
	close(WAVE.d(0), 1, 1e-12);                                  // steepest at 0 (45°)
});

test('car: 600 m in 40 s is 15 m/s on average (54 km/h) but the speedometer peaks at 22.5 m/s (81 km/h) at 20 s', () => {
	assert.equal(CAR.f(0), 0); assert.equal(CAR.f(40), 600); close(CAR.f(20), 300, 1e-9);
	close((CAR.f(40) - CAR.f(0)) / 40, 15, 1e-12); close(15 * 3.6, 54, 1e-9);
	close(CAR.d(20), 22.5, 1e-12); close(22.5 * 3.6, 81, 1e-9);
	assert.equal(CAR.d(0), 0); assert.equal(CAR.d(40), 0);
	let top = 0, at = 0;
	for (let t = 0; t <= 40; t += 0.01) if (CAR.d(t) > top) { top = CAR.d(t); at = t; }
	close(top, 22.5, 1e-9); close(at, 20, 0.011);
	// the speedometer passes the average, 15 m/s, at 20 (1 − 1/√3) ≈ 8.45 s
	const t1 = 20 * (1 - 1 / Math.sqrt(3));
	close(CAR.d(t1), 15, 1e-9); close(t1, 8.453, 5e-4);
});

test('population: grows fastest at half full (9.19 h, 500 cells, 125 per hour), slowly at both ends', () => {
	close(BUG.f(0), 10, 1e-9);
	const tHalf = Math.log(99) / 0.5;
	close(tHalf, 9.19, 0.005);
	close(BUG.f(tHalf), 500, 1e-9); close(BUG.d(tHalf), 125, 1e-9);
	close(BUG.d(0), 4.95, 1e-9);                              // 0.5 × 10 × 0.99
	let top = 0, at = 0;
	for (let t = 0; t <= 24; t += 0.001) if (BUG.d(t) > top) { top = BUG.d(t); at = t; }
	close(top, 125, 1e-3); close(at, tHalf, 0.002);
	assert.ok(BUG.f(24) > 999 && BUG.f(24) < 1000, `${BUG.f(24)}`);
	assert.ok(BUG.d(24) < 0.4, `${BUG.d(24)}`);               // almost stopped at the end
	close(BUG.f(24), 999.4, 0.05); close(BUG.d(24), 0.3, 0.05);
	// doubling the rate halves the time to half full (4.6 h) and doubles the peak (250 per hour): r K / 4
	close(Math.log(99) / 1, 4.595, 0.001); close((1 * 1000) / 4, 250, 1e-12);
	// the moon version in the wiki's "Try this": half of 1.6 is 0.8
	close(secant((t) => 0.8 * t * t, 1, 1e-6), 1.6, 1e-5);
});

test('corner: |x| has secant slopes +1 from the right and −1 from the left for every h', () => {
	for (const h of [1.5, 0.5, 0.01, 1e-6]) { close(secant(Math.abs, 0, h), 1, 1e-9); close(secant(Math.abs, 0, -h), -1, 1e-9); }
	close(secant(Math.abs, 1, 0.001), 1, 1e-9);   // away from the corner there is a perfectly good slope
});
