// Pascal's Triangle (src/sketches/pascalTriangle.js): every number the sketch and its wiki pages quote.
import test from 'node:test';
import assert from 'node:assert/strict';
import { binom, pascalRows, routes, shallowDiagonal } from '../src/sketches/pascalTriangle.js';

const fact = (n) => (n <= 1 ? 1 : n * fact(n - 1));

test('the adding rule gives n!/(k!(n−k)!) everywhere', () => {
  const rows = pascalRows(21);
  for (let n = 0; n <= 20; n++) for (let k = 0; k <= n; k++) {
    assert.equal(rows[n][k], binom(n, k));
    assert.equal(rows[n][k], fact(n) / (fact(k) * fact(n - k)), `C(${n},${k})`);
  }
  assert.deepEqual(rows[4], [1, 4, 6, 4, 1]);
  assert.equal(binom(12, 6), 924, 'the biggest number on screen');
  assert.equal(binom(20, 10), 184756);
  assert.equal(binom(52, 5), 2598960, 'five-card poker hands');
});

test('routes: C(n, k) counts the routes down to a cell', () => {
  for (const [n, k, want] of [[4, 2, 6], [6, 2, 15], [7, 3, 35]]) {
    const r = routes(n, k);
    assert.equal(r.length, want);
    assert.equal(new Set(r).size, want, 'all different');
    for (const p of r) assert.equal([...p].filter((c) => c === 'R').length, k);
  }
});

test('row n adds up to 2ⁿ', () => {
  pascalRows(13).forEach((row, n) => assert.equal(row.reduce((a, b) => a + b, 0), 2 ** n));
});

test('shallow diagonals add up to the Fibonacci numbers', () => {
  const fib = [1, 1];
  while (fib.length < 13) fib.push(fib.at(-1) + fib.at(-2));
  for (let d = 0; d < 13; d++) assert.equal(shallowDiagonal(d).sum, fib[d], `d = ${d}`);
  assert.deepEqual(fib, [1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233]);
});

test('prime rows: every inner number divides by the row number; other rows fail', () => {
  const rows = pascalRows(13);
  const inner = (n) => rows[n].slice(1, -1);
  for (const p of [2, 3, 5, 7, 11]) assert.ok(inner(p).every((x) => x % p === 0), `row ${p}`);
  for (const n of [4, 6, 8, 9, 10, 12]) assert.ok(!inner(n).every((x) => x % n === 0), `row ${n}`);
  assert.deepEqual(inner(7), [7, 21, 35, 35, 21, 7]);
  assert.deepEqual(inner(9).map((x) => x % 9), [0, 0, 3, 0, 0, 3, 0, 0], '84 and 126 are not multiples of 9');
});

test('remainders: worked out by adding remainders, they match the real numbers', () => {
  // exact rows with BigInt (no rounding however big the numbers get), then their remainders
  const exact = [[1n]];
  for (let n = 1; n < 128; n++) { const up = exact[n - 1]; exact.push([1n, ...up.slice(1).map((x, k) => up[k] + x), 1n]); }
  assert.equal(exact[127][63].toString().length, 38, 'the middle of row 127 has 38 digits');
  for (const mod of [2, 3, 5, 7]) {
    const r = pascalRows(128, mod);
    for (let n = 0; n < 128; n++) for (let k = 0; k <= n; k++) assert.equal(r[n][k], Number(exact[n][k] % BigInt(mod)), `C(${n},${k}) mod ${mod}`);
  }
  // odd numbers: 2 to the power of (number of 1s in n written in binary) per row; 3^k in the first 2^k rows
  const odd = pascalRows(128, 2);
  odd.forEach((row, n) => assert.equal(row.filter((x) => x).length, 2 ** n.toString(2).split('').filter((c) => c === '1').length));
  const total64 = odd.slice(0, 64).flat().filter((x) => x).length;
  assert.equal(total64, 3 ** 6);
  assert.equal(odd.slice(0, 128).flat().filter((x) => x).length, 3 ** 7);
  assert.equal((64 * 65) / 2, 2080);
  // not divisible by 3: 6^k of them in the first 3^k rows (216 of 378 in 27 rows, 1,296 of 3,321 in 81)
  const three = pascalRows(81, 3);
  assert.equal(three.slice(0, 27).flat().filter((x) => x).length, 216);
  assert.equal(three.flat().filter((x) => x).length, 1296);
});
