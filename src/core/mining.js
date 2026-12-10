/* PLAN ─ Mining money
 * WHAT: The arithmetic behind the /mining page. Given the weekly network data (tools/mining/build.mjs) and a
 *       machine, works out how many coins it earned per day, what they were worth, what the electricity cost,
 *       and the profit; picks the best machine you could have bought on any date; adds up ten years; and plays
 *       out "buy this machine on this date and run it until now".
 * SOURCES:
 *   [S1] A machine's share of the coins = its speed ÷ the whole network's speed. This holds on average for
 *        proof-of-work coins: each try at finding a block is equally likely to win, so the coins paid each day
 *        split in proportion to tries per second. (Bitcoin whitepaper, Nakamoto 2008, section 11.)
 *   [S2] Electricity cost = watts × 24 hours ÷ 1,000 = kilowatt-hours per day, × price per kilowatt-hour.
 *   [S3] One 120-volt, 15-amp outlet may run 1,440 watts all day (US electrical code, 80% of 1,800 W).
 *   [S4] Pool fee: a mining pool shares the coins out steadily and keeps a cut, typically 1–3% (chosen default 2%).
 *   [S6] "Sell at the best week" looks back from today: it is the single week when all the coins mined so far,
 *        sold at that week's price, minus everything spent so far, came to the most. Nobody knows that week at
 *        the time, so the page labels it hindsight: an upper limit, not a plan.
 *   [S5] Expected days for one machine to find a block alone ("solo mining") = network speed ÷ (machine speed ×
 *        blocks per day): from [S1], the machine wins that share of each day's blocks.
 * STEPS:
 *   1. Settings: the defaults the page starts with.
 *   2. One machine, one week: coins, dollars, electricity, profit.
 *   3. Best machine: the most profitable machine you could buy that week.
 *   4. Ten years: totals for each kind of mining.
 *   5. Buy and run: one machine from a chosen week to now, against selling at the best week (hindsight) and
 *      against spending the same dollars buying the coin instead.
 * NAMES:
 *   DEFAULTS      the page's starting settings
 *   available     function: whether a machine could be bought and used on a date
 *   rigWeek       function: one machine's numbers for one week, per day
 *   bestRig       function: the most profitable available machine for a kind of mining in a week
 *   tenYears      function: ten-year totals for one kind of mining, including the best week to have sold everything
 *   priceAt       function: a coin's price in a week (its newest price once the weekly data ends)
 *   buyAndRun     function: week-by-week running totals for one machine bought on a chosen week
 */

// ── STEP 1: Settings ──
// DECLARE DEFAULTS: electricity 16 ¢/kWh (chosen: close to the US home average in 2023–24), pool fee 2% [S4], fill the outlet, switch off when losing
export const DEFAULTS = { kwh: 0.16, poolFee: 0.02, fill: true, smart: true, outletWatts: 1440 };

// ── STEP 2: One machine, one week ──
// FUNCTION available(rig, date) → true when the machine was out by that date and still able to mine it
export function available(rig, date) {
  // RETURN released on or before the date, and (if it has an end date) not past it
  return rig.from <= date && (!rig.to || date <= rig.to);
}

// FUNCTION rigWeek(fam, rig, i, opts) → per day in week i: units running, coins, dollars, electricity, profit; null if no data
export function rigWeek(fam, rig, i, opts = DEFAULTS) {
  // DECLARE perUnit: dollars one unit of speed earned per day that week (both coins for Litecoin + Dogecoin)
  const perUnit = fam.usdPerUnit[i];
  // IF there is no data that week (coin not started, or mining over), there is nothing to work out
  if (perUnit == null) {
    // RETURN nothing
    return null;
  }
  // DECLARE units: how many machines run: as many as fit on one outlet, or one [S3]
  const units = opts.fill ? Math.max(1, Math.floor(opts.outletWatts / rig.watts)) : 1;
  // DECLARE speed: total speed of all the machines, in the network's unit
  const speed = rig.hash * units;
  // DECLARE keep: the share left after the pool's cut [S4]
  const keep = 1 - opts.poolFee;
  // DECLARE share: the machines' share of the whole network [S1]
  const share = speed / fam.hash[i];
  // DECLARE coins: coins earned per day = share × coins paid per day × what the pool leaves you
  const coins = share * fam.coins[i] * keep;
  // DECLARE coins2: the second coin (Dogecoin) per day, from its own network's speed, or 0
  const coins2 = fam.coins2 && fam.coins2[i] != null ? (speed / fam.hash2[i]) * fam.coins2[i] * keep : 0;
  // DECLARE extra: dollars per day from the second coin
  const extra = fam.usdPerUnit2 && fam.usdPerUnit2[i] != null ? fam.usdPerUnit2[i] * speed * keep : 0;
  // DECLARE revenue: dollars per day from the first coin plus the second
  const revenue = perUnit * speed * keep + extra;
  // DECLARE watts: total power drawn
  const watts = rig.watts * units;
  // DECLARE power: electricity cost per day [S2]
  const power = (watts * 24 / 1000) * opts.kwh;
  // DECLARE on: whether the machines run: always, or only when they earn more than they burn (smart)
  const on = !opts.smart || revenue > power;
  // DECLARE soloDays: expected days for all the machines to find a block alone [S5]
  const soloDays = fam.hash[i] / speed / fam.blocks[i];
  // RETURN the week's numbers per day (zero when switched off)
  return { units, watts, on, coins: on ? coins : 0, coins2: on ? coins2 : 0, revenue: on ? revenue : 0, power: on ? power : 0, profit: on ? revenue - power : 0, soloDays };
}

// ── STEP 3: Best machine ──
// FUNCTION bestRig(fam, rigs, weeks, i, opts) → { rig, r } for the machine with the highest profit in week i, or null
export function bestRig(fam, rigs, weeks, i, opts = DEFAULTS) {
  // DECLARE best: the best so far
  let best = null;
  // LOOP over every machine
  for (const rig of rigs) {
    // IF it mines another kind of coin, or wasn't available that week, skip it
    if (!rig.algos.includes(fam.id) || !available(rig, weeks[i])) {
      // SKIP to the next machine
      continue;
    }
    // DECLARE r: its numbers that week
    const r = rigWeek(fam, rig, i, { ...opts, smart: false });
    // IF there are no numbers that week, skip it
    if (!r) {
      // SKIP to the next machine
      continue;
    }
    // DECLARE score: profit when it makes money; when it loses, dollars earned per dollar of power, pushed below every profit (so the most efficient loser wins, not the smallest)
    const score = r.profit > 0 ? r.profit : r.revenue / r.power - 1e9;
    // IF it beats the best so far, keep it
    if (!best || score > best.score) {
      // SET best: this machine
      best = { rig, raw: r, score };
    }
  }
  // IF no machine was available, say so
  if (!best) {
    // RETURN nothing
    return null;
  }
  // RETURN the best machine with its numbers after the switch-off rule
  return { rig: best.rig, r: rigWeek(fam, best.rig, i, opts) };
}

// ── STEP 4: Ten years ──
// FUNCTION priceAt(fam, key, i) → the price list key ('price' or 'price2') at week i, else the newest known price, else 0
export function priceAt(fam, key, i) {
  // DECLARE list: the weekly prices
  const list = fam[key];
  // IF the family has no such coin, its price is 0
  if (!list) {
    // RETURN 0
    return 0;
  }
  // IF the week has a price, use it
  if (list[i] != null) {
    // RETURN that week's price
    return list[i];
  }
  // RETURN the newest price after the data ends, 0 before the coin existed
  return i >= list.length - 1 || list.slice(0, i).some((v) => v != null) ? (key === 'price' ? fam.lastPrice : fam.lastPrice2) || 0 : 0;
}

// FUNCTION tenYears(fam, rigs, weeks, opts) → totals with the best machine each week: coins, dollars, electricity, profit, coins' value today
export function tenYears(fam, rigs, weeks, opts = DEFAULTS) {
  // DECLARE t: running totals
  const t = { coins: 0, coins2: 0, revenue: 0, power: 0, profit: 0, weeksOn: 0, weeksData: 0 };
  // SET t.peak: the best week to stop and sell everything (hindsight) [S6]; starts with nothing
  t.peak = { value: -Infinity, week: null };
  // LOOP over every week
  for (let i = 0; i < weeks.length; i++) {
    // DECLARE b: the best machine that week
    const b = bestRig(fam, rigs, weeks, i, opts);
    // IF there was a machine and data, add its week
    if (b && b.r) {
      // SET t.weeksData: one more week with data
      t.weeksData++;
      // IF the machine ran, count the week as on
      if (b.r.on) {
        // SET t.weeksOn: one more week running
        t.weeksOn++;
      }
      // LOOP over the measures to add: each is per day, so × 7 for the week
      for (const k of ['coins', 'coins2', 'revenue', 'power', 'profit']) {
        // SET t[k]: add the week
        t[k] += b.r[k] * 7;
      }
    }
    // DECLARE value: selling every coin mined so far at this week's price, minus all electricity so far [S6]
    const value = t.coins * priceAt(fam, 'price', i) + t.coins2 * priceAt(fam, 'price2', i) - t.power;
    // IF any coins have been mined and this beats the best week so far, remember it
    if (t.coins > 0 && value > t.peak.value) {
      // SET t.peak: this week
      t.peak = { value, week: i };
    }
  }
  // SET t.heldValue: what all the coins would be worth today if never sold
  t.heldValue = t.coins * fam.lastPrice + t.coins2 * (fam.lastPrice2 || 0);
  // SET t.heldProfit: that value minus the electricity
  t.heldProfit = t.heldValue - t.power;
  // RETURN the totals
  return t;
}

// ── STEP 5: Buy and run ──
// FUNCTION buyAndRun(fam, rig, start, opts) → per week from start: money in hand if coins are sold each week, value if kept; plus payback week
export function buyAndRun(fam, rig, start, opts = DEFAULTS) {
  // DECLARE units: how many machines (one outlet's worth, or one) [S3]
  const units = opts.fill ? Math.max(1, Math.floor(opts.outletWatts / rig.watts)) : 1;
  // DECLARE cost: what the machines cost up front (rough launch price)
  const cost = rig.price * units;
  // DECLARE sold: money in hand, selling the coins every week (starts at minus the cost)
  let sold = -cost;
  // DECLARE coins and coins2: coins kept, for the "never sold" line
  let coins = 0;
  // DECLARE coins2: Dogecoin kept
  let coins2 = 0;
  // DECLARE power: electricity paid so far
  let power = 0;
  // DECLARE bought: coins bought instead, spending the machine's price up front and each week's electricity on the coin
  let bought = 0;
  // DECLARE waiting: dollars set aside to buy coins but not spent yet (weeks with no price)
  let waiting = cost;
  // DECLARE out: one record per week
  const out = { cost, units, sold: [], held: [], instead: [], payback: null, peak: { value: -Infinity, week: null }, coins: 0, coins2: 0, bought: 0 };
  // LOOP over the weeks from the start
  for (let i = start; i < fam.usdPerUnit.length; i++) {
    // DECLARE r: the machine's numbers that week (null once its coin can't be mined with it)
    const r = available(rig, fam.weeksDates[i]) ? rigWeek(fam, rig, i, opts) : null;
    // IF it ran that week, add the week's money
    if (r) {
      // SET sold: add a week of profit
      sold += r.profit * 7;
      // SET coins: add a week of coins
      coins += r.coins * 7;
      // SET coins2: add a week of the second coin
      coins2 += r.coins2 * 7;
      // SET power: add a week of electricity
      power += r.power * 7;
    }
    // DECLARE price: that week's coin price (the newest one once the data ends)
    const price = priceAt(fam, 'price', i);
    // DECLARE price2: the second coin's price that week
    const price2 = priceAt(fam, 'price2', i);
    // IF the machine ran, the same week's electricity money goes to buying coins instead
    if (r) {
      // SET waiting: add the week's electricity money
      waiting += r.power * 7;
    }
    // IF the coin has a price this week, spend what is waiting
    if (price > 0) {
      // SET bought: add the coins those dollars buy
      bought += waiting / price;
      // SET waiting: all spent
      waiting = 0;
    }
    // ADD the "bought instead" value = coins bought × this week's price + unspent dollars − everything spent
    out.instead.push(bought * price + waiting - cost - power);
    // ADD money in hand if sold weekly
    out.sold.push(sold);
    // ADD value if never sold = coins × that week's price − electricity − cost
    out.held.push(coins * price + coins2 * price2 - power - cost);
    // IF keeping the coins and selling them all this week beats every earlier week, remember it (hindsight) [S6]
    if (out.held.at(-1) > out.peak.value) {
      // SET out.peak: this week
      out.peak = { value: out.held.at(-1), week: i };
    }
    // IF this is the first week the money in hand reached zero, that's the payback week
    if (out.payback == null && sold >= 0) {
      // SET out.payback: this week's number
      out.payback = i;
    }
  }
  // SET out.coins: coins kept at the end
  out.coins = coins;
  // SET out.coins2: second coin kept at the end
  out.coins2 = coins2;
  // SET out.bought: coins bought instead, at the end
  out.bought = bought;
  // RETURN the weekly lists
  return out;
}
