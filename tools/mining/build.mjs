/* PLAN ─ Mining data builder
 * WHAT: Downloads ten years of daily network data for eight kinds of cryptocurrency mining (coin price, the
 *       whole network's hashing speed, and the coins paid to miners each day), averages it into weeks, works
 *       out how many dollars one unit of hashing speed earned per day, and writes it, together with a table
 *       of mining machines that run on one ordinary 120-volt household outlet, to public/data/mining/mining.json.
 *       The /mining page reads that file and does the rest (electricity, profit) in the visitor's browser.
 * SOURCES:
 *   [S1] Coin Metrics Community API, https://community-api.coinmetrics.io/v4 (free, no key; Community Network
 *        Data, licence CC BY-NC 4.0). Metrics used: PriceUSD, HashRate, IssTotNtv (new coins made per day),
 *        FeeTotNtv (fees paid to miners per day), BlkCnt (blocks per day).
 *   [S2] The units of Coin Metrics' HashRate differ by coin. Checked 2026-12-10 against well-known values:
 *        Bitcoin 1.88 million TH/s on 2016-12-10 (= 1.9 EH/s); Ethereum 823 TH/s on 2021-12-01 (about 1 PH/s);
 *        Monero 2.66 billion on 2021-12-01 (2.7 GH/s, so plain H/s); Zcash 6.7 on 2021-12-01 (6.7 GSol/s);
 *        Dash 1.9 million on 2018-01-01, which only matches an Antminer D3 earning about $20 a day if it is
 *        GH/s. So: TH/s for BTC, BCH, ETH, ETC, LTC, DOGE; H/s for XMR; GSol/s for ZEC; GH/s for DASH.
 *   [S3] A household outlet in the US: 120 volts on a 15-amp circuit = 1,800 watts at most; the US electrical
 *        code (NEC 210.19/210.20) limits a load that runs for 3 hours or more to 80% of that: 1,440 watts.
 *   [S4] Machine specs (hashing speed and watts at the wall) are the makers' published figures; GPU and CPU
 *        figures are typical tuned results reported by miners. Launch prices are rough (makers changed prices
 *        often and resale prices swung widely), so the page calls them rough.
 *   [S5] Litecoin and Dogecoin have been "merge-mined" since 2014-09: one Scrypt machine earns both at once.
 *   [S6] Ethereum stopped mining (switched to proof of stake) on 2022-09-15, the day Coin Metrics' HashRate ends.
 *   [S7] Monero switched from CryptoNight (GPU-friendly) to RandomX (CPU-friendly) on 2019-11-30.
 * STEPS:
 *   1. Tools: file writing.
 *   2. Settings: dates, the outlet limit, and the coins.
 *   3. The machines: every rig that fits on one outlet.
 *   4. Downloading: fetch every page of daily data for a coin.
 *   5. Weeks: average the days into weeks and work out dollars per unit of hashing speed.
 *   6. Running it: download all coins, check them, write the file.
 * NAMES:
 *   writeFileSync, mkdirSync   file helpers (from node:fs)
 *   API          the Coin Metrics address
 *   END          the last day of data
 *   DAYS         how many days back from END to include
 *   OUTLET_W     watts one household outlet can run all day
 *   FAMILIES     the eight kinds of mining, the coins each earns, and the unit of speed
 *   RIGS         the machines that fit on one outlet
 *   fetchCoin    function: every day of data for one coin, oldest first
 *   toWeeks      function: weekly averages for one coin
 *   main         function: runs the whole build
 */

// ── STEP 1: Tools ──
// USE writeFileSync and mkdirSync to save the result
import { writeFileSync, mkdirSync } from 'node:fs';

// ── STEP 2: Settings ──
// DECLARE API: where the daily data comes from [S1]
const API = 'https://community-api.coinmetrics.io/v4/timeseries/asset-metrics';
// DECLARE END: the last full day of data (chosen: the day before this file was built)
const END = process.argv[2] || '2026-12-09';
// DECLARE DAYS: 10 years of days = 3,654 (chosen: the owner asked for the last ten years; 52 weeks × 10 + 2 weeks)
const DAYS = 3654;
// DECLARE OUTLET_W: watts one outlet can run all day = 1,440 [S3]
const OUTLET_W = 1440;
// DECLARE FAMILIES: the eight kinds of mining (one per machine type and coin) [S2] [S5] [S6] [S7]
const FAMILIES = [
  // ITEM Bitcoin: SHA-256 machines, speed in TH/s
  { id: 'btc', name: 'Bitcoin', algo: 'SHA-256', unit: 'TH/s', coins: ['btc'], symbol: 'BTC' },
  // ITEM Bitcoin Cash: the same SHA-256 machines can point at it instead
  { id: 'bch', name: 'Bitcoin Cash', algo: 'SHA-256', unit: 'TH/s', coins: ['bch'], symbol: 'BCH' },
  // ITEM Litecoin + Dogecoin: Scrypt machines earn both at once
  { id: 'ltc', name: 'Litecoin + Dogecoin', algo: 'Scrypt', unit: 'TH/s', coins: ['ltc', 'doge'], symbol: 'LTC', symbol2: 'DOGE' },
  // ITEM Ethereum: graphics cards (Ethash) until mining ended in 2022
  { id: 'eth', name: 'Ethereum', algo: 'Ethash', unit: 'TH/s', coins: ['eth'], symbol: 'ETH' },
  // ITEM Ethereum Classic: the same graphics cards, still mineable
  { id: 'etc', name: 'Ethereum Classic', algo: 'Ethash', unit: 'TH/s', coins: ['etc'], symbol: 'ETC' },
  // ITEM Monero: graphics cards until 2019-11-30, then ordinary computer processors (RandomX)
  { id: 'xmr', name: 'Monero', algo: 'CryptoNight → RandomX', unit: 'H/s', coins: ['xmr'], symbol: 'XMR' },
  // ITEM Zcash: Equihash, speed in GSol/s
  { id: 'zec', name: 'Zcash', algo: 'Equihash', unit: 'GSol/s', coins: ['zec'], symbol: 'ZEC' },
  // ITEM Dash: X11, speed in GH/s
  { id: 'dash', name: 'Dash', algo: 'X11', unit: 'GH/s', coins: ['dash'], symbol: 'DASH' },
];

// ── STEP 3: The machines ──
// DECLARE RIGS: machines that fit on one outlet: speed (in the family's unit), watts at the wall, from/to dates, rough price [S4]
const RIGS = [
  // ITEM Antminer S9: the classic home Bitcoin miner, 13.5 TH/s at 1,323 W
  { id: 's9', name: 'Antminer S9', algos: ['btc', 'bch'], hash: 13.5, shown: '13.5 TH/s', watts: 1323, from: '2016-06-01', price: 2100 },
  // ITEM Antminer S9j: a slightly faster S9, 14.5 TH/s at 1,350 W
  { id: 's9j', name: 'Antminer S9j', algos: ['btc', 'bch'], hash: 14.5, shown: '14.5 TH/s', watts: 1350, from: '2018-08-01', price: 1100 },
  // ITEM Canaan Avalon Nano 3: a quiet heater-miner, 4 TH/s at 140 W
  { id: 'nano3', name: 'Avalon Nano 3', algos: ['btc', 'bch'], hash: 4, shown: '4 TH/s', watts: 140, from: '2024-11-01', price: 200 },
  // ITEM Canaan Avalon Mini 3: a home heater-miner, 37.5 TH/s at 800 W
  { id: 'mini3', name: 'Avalon Mini 3', algos: ['btc', 'bch'], hash: 37.5, shown: '37.5 TH/s', watts: 800, from: '2025-01-01', price: 900 },
  // ITEM Antminer L3+: the classic Scrypt miner, 504 MH/s at 800 W
  { id: 'l3p', name: 'Antminer L3+', algos: ['ltc'], hash: 0.000504, shown: '504 MH/s', watts: 800, from: '2017-04-01', price: 1500 },
  // ITEM Antminer L3++: 580 MH/s at 942 W
  { id: 'l3pp', name: 'Antminer L3++', algos: ['ltc'], hash: 0.00058, shown: '580 MH/s', watts: 942, from: '2018-03-01', price: 700 },
  // ITEM Goldshell Mini-DOGE Pro: a small quiet Scrypt box, 205 MH/s at 220 W
  { id: 'minidoge', name: 'Goldshell Mini-DOGE Pro', algos: ['ltc'], hash: 0.000205, shown: '205 MH/s', watts: 220, from: '2022-01-01', price: 900 },
  // ITEM Elphapex DG Home 1: a home Scrypt miner, 2.1 GH/s at 620 W
  { id: 'dghome', name: 'Elphapex DG Home 1', algos: ['ltc'], hash: 0.0021, shown: '2.1 GH/s', watts: 620, from: '2025-02-01', price: 2000 },
  // ITEM 6 × Radeon RX 480 8 GB: a home graphics-card rig, about 28 MH/s per card
  { id: 'rx480x6', name: '6 × Radeon RX 480 rig', algos: ['eth', 'etc'], hash: 0.000168, shown: '168 MH/s', watts: 900, from: '2016-06-29', price: 1800 },
  // ITEM 6 × GeForce GTX 1070: about 31 MH/s per card, more efficient
  { id: 'gtx1070x6', name: '6 × GeForce GTX 1070 rig', algos: ['eth', 'etc'], hash: 0.000186, shown: '186 MH/s', watts: 750, from: '2016-06-10', price: 2700 },
  // ITEM One GeForce RTX 2080 Ti in an ordinary PC (the card in the owner's own computer): about 45 MH/s
  { id: 'rtx2080ti', name: 'A PC with one RTX 2080 Ti', algos: ['eth', 'etc'], hash: 0.000045, shown: '45 MH/s', watts: 300, from: '2018-09-27', price: 1200 },
  // ITEM Innosilicon A10 ETHMaster: an Ethash machine, 485 MH/s at 850 W
  { id: 'a10', name: 'Innosilicon A10 ETHMaster', algos: ['eth', 'etc'], hash: 0.000485, shown: '485 MH/s', watts: 850, from: '2018-08-01', price: 5600 },
  // ITEM 6 × GeForce RTX 3060 Ti: about 60 MH/s per card
  { id: 'rtx3060tix6', name: '6 × GeForce RTX 3060 Ti rig', algos: ['eth', 'etc'], hash: 0.00036, shown: '360 MH/s', watts: 900, from: '2020-12-02', price: 3500 },
  // ITEM Jasminer X4-Q: a quiet Ethash box, 1,040 MH/s at 370 W
  { id: 'x4q', name: 'Jasminer X4-Q', algos: ['eth', 'etc'], hash: 0.00104, shown: '1,040 MH/s', watts: 370, from: '2022-11-01', price: 2500 },
  // ITEM 6 × Radeon RX 580 on CryptoNight: about 900 H/s per card, only until Monero changed its recipe
  { id: 'rx580x6cn', name: '6 × Radeon RX 580 rig (CryptoNight)', algos: ['xmr'], hash: 5400, shown: '5.4 kH/s', watts: 900, from: '2017-04-18', to: '2019-11-29', price: 1900 },
  // ITEM Ryzen 9 3950X PC on RandomX: about 18 kH/s
  { id: 'r3950x', name: 'Ryzen 9 3950X PC', algos: ['xmr'], hash: 18000, shown: '18 kH/s', watts: 220, from: '2019-11-30', price: 1400 },
  // ITEM Threadripper 2950X PC on RandomX (the processor in the owner's own computer): about 12 kH/s
  { id: 'tr2950x', name: 'Threadripper 2950X PC', algos: ['xmr'], hash: 12000, shown: '12 kH/s', watts: 280, from: '2019-11-30', price: 1700 },
  // ITEM Ryzen 9 7950X PC on RandomX: about 24 kH/s
  { id: 'r7950x', name: 'Ryzen 9 7950X PC', algos: ['xmr'], hash: 24000, shown: '24 kH/s', watts: 230, from: '2022-09-27', price: 1500 },
  // ITEM 6 × GeForce GTX 1070 on Equihash: about 450 Sol/s per card
  { id: 'gtx1070x6z', name: '6 × GeForce GTX 1070 rig (Equihash)', algos: ['zec'], hash: 0.0000027, shown: '2.7 kSol/s', watts: 750, from: '2016-10-28', price: 2700 },
  // ITEM Antminer Z9 mini: 10 kSol/s at 300 W
  { id: 'z9mini', name: 'Antminer Z9 mini', algos: ['zec'], hash: 0.00001, shown: '10 kSol/s', watts: 300, from: '2018-06-20', price: 700 },
  // ITEM Antminer Z11: 135 kSol/s at 1,418 W
  { id: 'z11', name: 'Antminer Z11', algos: ['zec'], hash: 0.000135, shown: '135 kSol/s', watts: 1418, from: '2019-05-01', price: 2700 },
  // ITEM Antminer D3: 19.3 GH/s at 1,350 W
  { id: 'd3', name: 'Antminer D3', algos: ['dash'], hash: 19.3, shown: '19.3 GH/s', watts: 1350, from: '2017-10-01', price: 1800 },
];

// ── STEP 4: Downloading ──
// FUNCTION fetchCoin(asset, start) → every day from start to END, oldest first, following the API's pages [S1]
async function fetchCoin(asset, start) {
  // DECLARE rows: the days collected so far
  const rows = [];
  // DECLARE url: the first page's address
  let url = `${API}?assets=${asset}&metrics=PriceUSD,HashRate,IssTotNtv,FeeTotNtv,BlkCnt&frequency=1d&start_time=${start}&end_time=${END}&page_size=10000&sort=time`;
  // LOOP while there is another page to read
  while (url) {
    // DECLARE res: the server's answer
    const res = await fetch(url);
    // IF the server refused, stop with its message
    if (!res.ok) {
      // STOP with the error
      throw new Error(`${asset}: ${res.status} ${await res.text()}`);
    }
    // DECLARE body: the answer read as data
    const body = await res.json();
    // ADD this page's days to the list
    rows.push(...body.data);
    // SET url: the next page's address, or nothing when this was the last page
    url = body.next_page_url || null;
  }
  // RETURN the days
  return rows;
}

// ── STEP 5: Weeks ──
// FUNCTION toWeeks(rows, weekStarts) → per week: average price, network speed, coins paid per day, dollars per unit of speed per day
function toWeeks(rows, weekStarts) {
  // DECLARE byDay: each day's numbers, looked up by its date
  const byDay = new Map(rows.map((r) => [r.time.slice(0, 10), r]));
  // DECLARE out: one list per measure
  const out = { price: [], hash: [], coins: [], blocks: [], usdPerUnit: [] };
  // LOOP over each week's first day
  for (const start of weekStarts) {
    // DECLARE sums: running totals for the week, and how many days had mining numbers (n) or a price (np)
    const sums = { price: 0, hash: 0, coins: 0, blocks: 0, usdPerUnit: 0, n: 0, np: 0 };
    // LOOP over the week's seven days
    for (let d = 0; d < 7; d++) {
      // DECLARE day: that day's date as text
      const day = new Date(Date.parse(start) + d * 86400000).toISOString().slice(0, 10);
      // DECLARE r: that day's numbers
      const r = byDay.get(day);
      // IF the day has a price, count it (prices go on after mining ends, as with Ethereum) [S6]
      if (r && +r.PriceUSD) {
        // SET sums.price: add the day's price
        sums.price += +r.PriceUSD;
        // SET sums.np: one more day with a price
        sums.np++;
      }
      // IF the day is missing or has no price, speed or coins (before a coin existed, or after mining ended), skip the rest
      if (!r || !+r.PriceUSD || !+r.HashRate || !+r.IssTotNtv) {
        // SKIP to the next day
        continue;
      }
      // DECLARE coins: coins paid to miners that day = new coins + fees
      const coins = +r.IssTotNtv + (+r.FeeTotNtv || 0);
      // SET sums.hash: add the day's network speed
      sums.hash += +r.HashRate;
      // SET sums.coins: add the day's coins
      sums.coins += coins;
      // SET sums.blocks: add the day's blocks
      sums.blocks += +r.BlkCnt || 0;
      // SET sums.usdPerUnit: add what one unit of speed earned that day = coins × price ÷ network speed
      sums.usdPerUnit += (coins * +r.PriceUSD) / +r.HashRate;
      // SET sums.n: one more day counted
      sums.n++;
    }
    // DECLARE ok: the week counts when at least 4 of its 7 days had numbers (chosen: avoids half-empty weeks at the edges)
    const ok = sums.n >= 4;
    // ADD the week's average price (from every day with a price), rounded to 6 significant digits
    out.price.push(sums.np >= 4 ? +(sums.price / sums.np).toPrecision(6) : null);
    // LOOP over the mining measures
    for (const k of ['hash', 'coins', 'blocks', 'usdPerUnit']) {
      // ADD the week's average, rounded to 6 significant digits, or null when the week doesn't count
      out[k].push(ok ? +(sums[k] / sums.n).toPrecision(6) : null);
    }
  }
  // RETURN the weekly lists
  return out;
}

// ── STEP 6: Running it ──
// FUNCTION main() → downloads, checks and writes public/data/mining/mining.json
async function main() {
  // DECLARE endMs: the last day, in milliseconds
  const endMs = Date.parse(END);
  // DECLARE weeks: how many whole weeks fit in DAYS = 522
  const weeks = Math.floor(DAYS / 7);
  // DECLARE weekStarts: each week's first day, oldest first, so the last week ends on END
  const weekStarts = Array.from({ length: weeks }, (_, i) => new Date(endMs - (weeks - i) * 7 * 86400000 + 86400000).toISOString().slice(0, 10));
  // DECLARE families: the weekly data for each family
  const families = {};
  // LOOP over each family
  for (const f of FAMILIES) {
    // DECLARE series: weekly data for each coin of the family
    const series = [];
    // LOOP over the family's coins
    for (const c of f.coins) {
      // CALL a log line so the person running it can see progress
      console.log(`downloading ${c}…`);
      // DECLARE rows: the coin's days
      const rows = await fetchCoin(c, weekStarts[0]);
      // DECLARE weekly: the coin's weekly numbers
      const weekly = toWeeks(rows, weekStarts);
      // SET weekly.lastPrice: the newest price, even after mining ended (for "what the coins are worth now") [S6]
      weekly.lastPrice = +rows.filter((r) => +r.PriceUSD).at(-1).PriceUSD;
      // ADD the coin's weekly numbers
      series.push(weekly);
    }
    // DECLARE main: the family's first coin
    const main = series[0];
    // IF the family earns a second coin (Dogecoin), add its dollars per unit of speed to the first coin's [S5]
    if (series[1]) {
      // SET main.usdPerUnit2: the second coin's own dollars per unit (its network speed is in the same unit)
      main.usdPerUnit2 = series[1].usdPerUnit;
      // SET main.coins2: the second coin's coins paid per day
      main.coins2 = series[1].coins;
      // SET main.price2: the second coin's price
      main.price2 = series[1].price;
      // SET main.hash2: the second coin's network speed
      main.hash2 = series[1].hash;
      // SET main.lastPrice2: the second coin's newest price
      main.lastPrice2 = series[1].lastPrice;
    }
    // SET families[f.id]: the family's description plus its weekly numbers
    families[f.id] = { ...f, ...main };
  }
  // DECLARE checkS9: what an Antminer S9 earned per day in the week of 2018-01-01 (a well-known value, about $25) [S2]
  const checkS9 = families.btc.usdPerUnit[weekStarts.findIndex((w) => w >= '2018-01-01')] * 13.5;
  // DECLARE checkD3: what an Antminer D3 earned per day in the same week (confirms Dash's speed unit is GH/s) [S2]
  const checkD3 = families.dash.usdPerUnit[weekStarts.findIndex((w) => w >= '2018-01-01')] * 19.3;
  // CALL a log line with both checks
  console.log(`check: S9 earned $${checkS9.toFixed(2)}/day, D3 earned $${checkD3.toFixed(2)}/day in early January 2018`);
  // DECLARE data: everything the page needs
  const data = {
    // ITEM when it was built and from what
    meta: { built: new Date().toISOString().slice(0, 10), end: END, outletWatts: OUTLET_W, source: 'Coin Metrics Community Network Data (CC BY-NC 4.0)' },
    // ITEM each week's first day
    weeks: weekStarts,
    // ITEM the families
    families,
    // ITEM the machines
    rigs: RIGS,
  };
  // CALL make the folder if it isn't there
  mkdirSync('public/data/mining', { recursive: true });
  // CALL write the file
  writeFileSync('public/data/mining/mining.json', JSON.stringify(data));
  // CALL a log line saying where it went
  console.log(`wrote public/data/mining/mining.json: ${weeks} weeks, ${FAMILIES.length} families, ${RIGS.length} rigs`);
}

// CALL run the build
await main();
