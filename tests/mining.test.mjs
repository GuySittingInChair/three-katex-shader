// Checks for the /mining page: the money arithmetic (src/core/mining.js) and the data file it reads.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DEFAULTS, rigWeek, bestRig, tenYears, buyAndRun, available } from '../src/core/mining.js';

const data = JSON.parse(readFileSync(new URL('../public/data/mining/mining.json', import.meta.url)));
const fam = (id) => ({ ...data.families[id], weeksDates: data.weeks });
const week = (date) => data.weeks.findIndex((w) => w >= date);

test('one machine, one week: share of coins, electricity, profit', () => {
  // A made-up network: 100 units of speed, 50 coins a day at $10, 10 blocks a day.
  const f = { id: 'x', hash: [100], coins: [50], price: [10], blocks: [10], usdPerUnit: [50 * 10 / 100] };
  const rig = { hash: 1, watts: 1000, algos: ['x'], from: '2000-01-01' };
  const r = rigWeek(f, rig, 0, { ...DEFAULTS, kwh: 0.1, poolFee: 0, fill: false, smart: false });
  assert.equal(r.units, 1);
  assert.equal(r.coins, 0.5); // 1% of 50 coins
  assert.equal(r.revenue, 5); // 0.5 coins × $10
  assert.ok(Math.abs(r.power - 2.4) < 1e-12); // 1 kW × 24 h × $0.10
  assert.ok(Math.abs(r.profit - 2.6) < 1e-12);
  assert.equal(r.soloDays, 10); // 1% of 10 blocks a day = one block every 10 days
  // Filling the 1,440 W outlet with 1,000 W machines still fits only one; 300 W machines fit four.
  assert.equal(rigWeek(f, { ...rig, watts: 300 }, 0, { ...DEFAULTS, poolFee: 0 }).units, 4);
  // Switched off when losing: electricity at $1/kWh costs $24 > $5 earned.
  const off = rigWeek(f, rig, 0, { ...DEFAULTS, kwh: 1, fill: false, smart: true });
  assert.equal(off.on, false);
  assert.equal(off.profit, 0);
});

test('data file: ten years of weeks, eight kinds of mining, every machine fits one outlet', () => {
  assert.equal(data.weeks.length, 522);
  assert.equal(Object.keys(data.families).length, 8);
  for (const f of Object.values(data.families)) {
    for (const k of ['price', 'hash', 'coins', 'blocks', 'usdPerUnit']) assert.equal(f[k].length, 522, `${f.id}.${k}`);
    assert.ok(f.lastPrice > 0, f.id);
  }
  for (const r of data.rigs) {
    assert.ok(r.watts <= data.meta.outletWatts, `${r.name} draws ${r.watts} W`);
    for (const a of r.algos) assert.ok(data.families[a], `${r.name}: ${a}`);
  }
  // Ethereum mining ended on 2022-09-15: no mining data after that week.
  assert.equal(data.families.eth.usdPerUnit[week('2022-10-01')], null);
  assert.notEqual(data.families.eth.price[week('2022-10-01')], null); // its price goes on
});

test('units match well-known earnings (early January 2018)', () => {
  const i = week('2018-01-01');
  const s9 = rigWeek(fam('btc'), data.rigs.find((r) => r.id === 's9'), i, { ...DEFAULTS, poolFee: 0, fill: false, smart: false });
  const d3 = rigWeek(fam('dash'), data.rigs.find((r) => r.id === 'd3'), i, { ...DEFAULTS, poolFee: 0, fill: false, smart: false });
  // An Antminer S9 earned roughly $25–45 a day then; a D3 roughly $15–30.
  assert.ok(s9.revenue > 25 && s9.revenue < 45, `S9 ${s9.revenue}`);
  assert.ok(d3.revenue > 15 && d3.revenue < 30, `D3 ${d3.revenue}`);
});

test('best machine, ten-year totals and buy-and-run hang together', () => {
  const f = fam('btc');
  const i = week('2025-06-01');
  const b = bestRig(f, data.rigs, data.weeks, i, DEFAULTS);
  assert.ok(available(b.rig, data.weeks[i]));
  const t = tenYears(f, data.rigs, data.weeks, DEFAULTS);
  assert.ok(Math.abs(t.revenue - t.power - t.profit) < 1e-6);
  const run = buyAndRun(f, data.rigs.find((r) => r.id === 's9'), 0, DEFAULTS);
  assert.equal(run.sold.length, data.weeks.length);
  assert.equal(run.sold[0] < 0, true); // starts in the hole by the machine's price
});

test('best week to sell (hindsight) and buying the coin instead', () => {
  // Hindsight can never do worse than keeping until now: "now" is one of the weeks it looks at.
  for (const id of Object.keys(data.families)) {
    const t = tenYears(fam(id), data.rigs, data.weeks, DEFAULTS);
    assert.ok(t.peak.value >= t.heldProfit - 1e-6, id);
  }
  // Buy-instead: spending only the machine's price on day one (no electricity at all) is plain buy-and-hold.
  const f = fam('btc');
  const rig = { ...data.rigs.find((r) => r.id === 's9'), watts: 1323 };
  const run = buyAndRun(f, rig, 0, { ...DEFAULTS, kwh: 0, fill: false });
  const plain = (rig.price / f.price[0]) * f.price.at(-1) - rig.price;
  assert.ok(Math.abs(run.instead.at(-1) - plain) < 1e-6 * Math.abs(plain));
  assert.ok(run.peak.value >= run.held.at(-1));
});
