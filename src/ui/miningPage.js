/* PLAN ─ Mining page (/mining)
 * WHAT: A page comparing ten years of cryptocurrency mining at home, using only machines that run on one
 *       ordinary 120-volt household outlet. Charts over time (profit, money earned, coins earned, coin price,
 *       how fast each network grew), a ten-year table, a table of the machines, and a calculator: "buy this
 *       machine on this date and run it until now". Electricity price, pool fee, one machine or a full outlet,
 *       and switching off when losing money are all controls the visitor can change.
 * SOURCES:
 *   [S1] public/data/mining/mining.json, made by tools/mining/build.mjs from Coin Metrics Community Network Data.
 *   [S2] The money arithmetic: src/core/mining.js.
 *   [S3] Line colours: the dark-mode categorical palette of the data-visualisation guide this site follows
 *        (eight hues, checked for colour-blind separation between neighbours).
 * STEPS:
 *   1. Tools: the money arithmetic.
 *   2. Settings: colours, time ranges, chart sizes.
 *   3. Small helpers: escaping text, formatting money and numbers.
 *   4. The line chart: draw lines on an SVG, with a hover line and a tooltip.
 *   5. The page: header, controls, charts, tables, calculator.
 *   6. Updating: redraw everything from the current settings.
 * NAMES:
 *   DEFAULTS, bestRig, tenYears, buyAndRun, rigWeek, available   from core/mining.js
 *   COLORS       one colour per kind of mining
 *   RANGES       the time-range buttons, in years
 *   CHART_H      chart height in pixels
 *   esc          function: text made safe to put inside HTML
 *   money        function: dollars written for people ($1,234 or $0.42)
 *   num          function: a number written with a sensible number of digits
 *   days         function: a number of days written as days or years
 *   lineChart    function: draws a line chart into an element
 *   createMiningPage  function: makes the page; returns { show }
 */

// ── STEP 1: Tools ──
// USE the money arithmetic [S2]
import { DEFAULTS, bestRig, tenYears, buyAndRun, rigWeek, available } from '../core/mining.js';

// ── STEP 2: Settings ──
// DECLARE COLORS: one colour per kind of mining, fixed so a colour always means the same coin [S3]
const COLORS = { btc: '#e76624', bch: '#0aac23', ltc: '#338ced', eth: '#9887ef', etc: '#00a888', xmr: '#eb6263', zec: '#d28e05', dash: '#e24d8b' };
// DECLARE RANGES: the time-range buttons, in years (chosen: all ten, then closer looks)
const RANGES = [10, 5, 2, 1];
// DECLARE CHART_H: chart height in pixels (chosen: tall enough to read, short enough for phones)
const CHART_H = 260;

// ── STEP 3: Small helpers ──
// FUNCTION esc(t) → the text with HTML's special characters made safe
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// FUNCTION money(v) → dollars for people: whole dollars from $100, cents below, a minus sign when negative
function money(v) {
  // IF there is no number, show a dash
  if (v == null || !Number.isFinite(v)) {
    // RETURN a dash
    return '–';
  }
  // DECLARE a: the size without its sign
  const a = Math.abs(v);
  // DECLARE digits: cents only for small amounts
  const digits = a >= 100 ? 0 : 2;
  // RETURN the sign, a dollar sign, and the number with thousands separators
  return `${v < 0 ? '−' : ''}$${a.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits })}`;
}

// FUNCTION num(v) → a number with about 3 significant digits, separators for big numbers
function num(v) {
  // IF there is no number, show a dash
  if (v == null || !Number.isFinite(v)) {
    // RETURN a dash
    return '–';
  }
  // IF it is a whole-ish big number, write it with separators
  if (Math.abs(v) >= 1000) {
    // RETURN with separators, no decimals
    return Math.round(v).toLocaleString('en-US');
  }
  // RETURN 3 significant digits
  return Number(v.toPrecision(3)).toLocaleString('en-US', { maximumSignificantDigits: 3 });
}

// FUNCTION days(d) → days written as "3 days" or "41 years"
function days(d) {
  // IF it is under two years, write days
  if (d < 730) {
    // RETURN days
    return `${num(d)} days`;
  }
  // RETURN years
  return `${num(d / 365.25)} years`;
}

// ── STEP 4: The line chart ──
// FUNCTION lineChart(el, { xs, series, log, fmt, zero }) → draws lines (one per series) over dates xs, with a hover line and tooltip
function lineChart(el, { xs, series, log = false, fmt = num, zero = false }) {
  // DECLARE W: the chart's width = its box's width (at least 280 for tiny phones)
  const W = Math.max(280, el.clientWidth);
  // DECLARE pad: room for the axis labels (chosen)
  const pad = { l: 64, r: 12, t: 10, b: 26 };
  // DECLARE vals: every value that can be drawn (positive only on a log scale)
  const vals = series.flatMap((s) => s.values).filter((v) => v != null && Number.isFinite(v) && (!log || v > 0));
  // IF nothing to draw, say so
  if (!vals.length) {
    // SET the box's contents: a note
    el.innerHTML = '<p class="mine-empty">Nothing to show for these settings.</p>';
    // RETURN without drawing
    return;
  }
  // DECLARE lo: the smallest value (0 when the chart should include zero)
  let lo = Math.min(...vals);
  // DECLARE hi: the largest value
  let hi = Math.max(...vals);
  // IF the chart must show zero, stretch the range to include it
  if (zero) {
    // SET lo: down to zero if needed
    lo = Math.min(lo, 0);
    // SET hi: up to zero if needed
    hi = Math.max(hi, 0);
  }
  // IF top and bottom are equal, open them up so there is something to draw
  if (hi === lo) {
    // SET hi: a little above
    hi = lo + 1;
  }
  // DECLARE tf: turns a value into the scale's units (its logarithm on a log scale)
  const tf = (v) => (log ? Math.log10(v) : v);
  // DECLARE a: the scale's bottom
  const a = tf(lo);
  // DECLARE b: the scale's top
  const b = tf(hi);
  // DECLARE X: week number → pixels across
  const X = (i) => pad.l + (i / Math.max(1, xs.length - 1)) * (W - pad.l - pad.r);
  // DECLARE Y: value → pixels down
  const Y = (v) => pad.t + (1 - (tf(v) - a) / (b - a)) * (CHART_H - pad.t - pad.b);
  // DECLARE ticks: the values with grid lines
  const ticks = [];
  // IF log scale, one line per power of ten
  if (log) {
    // LOOP over the powers of ten in range
    for (let p = Math.floor(a); p <= Math.ceil(b); p++) {
      // IF that power is inside the chart, add it
      if (p >= a - 1e-9 && p <= b + 1e-9) {
        // ADD the power of ten
        ticks.push(10 ** p);
      }
    }
  } else { // ELSE a straight scale: round steps
    // DECLARE raw: the step that would give exactly 5 lines
    const raw = (hi - lo) / 5;
    // DECLARE mag: the step's power of ten
    const mag = 10 ** Math.floor(Math.log10(raw));
    // DECLARE step: 1, 2 or 5 times that power
    const step = [1, 2, 5, 10].map((m) => m * mag).find((s) => s >= raw);
    // LOOP over the round values in range
    for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-9; v += step) {
      // ADD the value (rounded, so 0.30000000004 shows as 0.3)
      ticks.push(+v.toPrecision(10));
    }
  }
  // DECLARE grid: SVG for the grid lines and their labels
  const grid = ticks.map((v) => `<line x1="${pad.l}" x2="${W - pad.r}" y1="${Y(v)}" y2="${Y(v)}" class="${v === 0 ? 'mine-zero' : 'mine-grid'}"/><text x="${pad.l - 6}" y="${Y(v) + 4}" text-anchor="end">${esc(fmt(v))}</text>`).join('');
  // DECLARE labelEvery: label every year, or every second year when years are under 40 pixels apart (phones)
  const labelEvery = (W - pad.l - pad.r) / (xs.length / 52.18) < 40 ? 2 : 1;
  // DECLARE years: SVG tick marks for each new year in range, with its number when it is a year to label
  const years = xs.map((d, i) => (i && d.slice(0, 4) !== xs[i - 1].slice(0, 4) ? `${+d.slice(0, 4) % labelEvery === 0 ? `<text x="${X(i)}" y="${CHART_H - 8}" text-anchor="middle">${d.slice(0, 4)}</text>` : ''}<line x1="${X(i)}" x2="${X(i)}" y1="${CHART_H - pad.b}" y2="${CHART_H - pad.b + 4}" class="mine-grid"/>` : '')).join('');
  // DECLARE paths: one SVG path per series; gaps (no data) break the line
  const paths = series.map((s) => {
    // DECLARE d: the path's drawing instructions
    let d = '';
    // DECLARE pen: whether the pen is down
    let pen = false;
    // LOOP over the weeks
    s.values.forEach((v, i) => {
      // IF there is a value to draw, draw to it
      if (v != null && Number.isFinite(v) && (!log || v > 0)) {
        // SET d: move to the first point, then lines
        d += `${pen ? 'L' : 'M'}${X(i).toFixed(1)},${Y(v).toFixed(1)}`;
        // SET pen: down
        pen = true;
      } else { // ELSE no value: lift the pen
        // SET pen: lifted, so the next point starts a new piece
        pen = false;
      }
    });
    // RETURN the path
    return `<path d="${d}" stroke="${s.color}" class="mine-line"/>`;
  }).join('');
  // SET the box's contents: the SVG, and a hidden tooltip
  el.innerHTML = `<svg width="${W}" height="${CHART_H}" role="img">${grid}${years}${paths}<line class="mine-cross" y1="${pad.t}" y2="${CHART_H - pad.b}" visibility="hidden"/></svg><div class="mine-tip" hidden></div>`;
  // DECLARE svg: the drawing
  const svg = el.querySelector('svg');
  // DECLARE cross: the hover line
  const cross = el.querySelector('.mine-cross');
  // DECLARE tip: the tooltip
  const tip = el.querySelector('.mine-tip');
  // CALL listen for the pointer moving over the chart: show that week's values
  svg.addEventListener('pointermove', (e) => {
    // DECLARE box: where the drawing is on screen
    const box = svg.getBoundingClientRect();
    // DECLARE i: the nearest week to the pointer
    const i = Math.max(0, Math.min(xs.length - 1, Math.round(((e.clientX - box.left - pad.l) / (W - pad.l - pad.r)) * (xs.length - 1))));
    // CALL move the hover line there
    cross.setAttribute('x1', X(i));
    // CALL both ends
    cross.setAttribute('x2', X(i));
    // CALL show it
    cross.setAttribute('visibility', 'visible');
    // DECLARE rows: each series' value that week, biggest first
    const rows = series.map((s) => ({ s, v: s.values[i] })).filter((r) => r.v != null).sort((p, q) => q.v - p.v);
    // SET the tooltip: the week and each value with a colour swatch
    tip.innerHTML = `<strong>Week of ${xs[i]}</strong>${rows.map((r) => `<div><i style="background:${r.s.color}"></i>${esc(r.s.name)} <b>${esc(r.s.fmt ? r.s.fmt(r.v, i) : fmt(r.v))}</b>${r.s.note ? `<span>${esc(r.s.note(i))}</span>` : ''}</div>`).join('') || '<div>No data this week</div>'}`;
    // SET tip.hidden: show it
    tip.hidden = false;
    // DECLARE left: put it right of the pointer, or left of it near the right edge
    const left = X(i) > W * 0.6 ? X(i) - tip.offsetWidth - 12 : X(i) + 12;
    // SET its position
    tip.style.left = `${Math.max(0, left)}px`;
  });
  // CALL hide the hover line and tooltip when the pointer leaves
  svg.addEventListener('pointerleave', () => {
    // CALL hide the line
    cross.setAttribute('visibility', 'hidden');
    // SET tip.hidden: hide the tooltip
    tip.hidden = true;
  });
}

// ── STEP 5: The page ──
// FUNCTION createMiningPage(el) → { show }: builds the page inside el the first time it is shown
export function createMiningPage(el) {
  // DECLARE data: the loaded data file (null until loaded)
  let data = null;
  // DECLARE opts: the visitor's current settings, starting from the defaults
  const opts = { ...DEFAULTS, years: 10, hidden: new Set(), calcRig: 's9', calcStart: '2017-01-01' };
  // DECLARE built: whether the page's frame exists yet
  let built = false;
  // DECLARE E: the page's elements that have an id, by name (mine-kwh-out → E.kwhOut)
  let E = {};

  // FUNCTION frame() → writes the page's fixed parts (header, controls, empty boxes)
  function frame() {
    // SET the page's HTML
    el.innerHTML = `
      <div class="page-inner mine-inner">
        <header class="page-head">
          <a class="brand" href="/" data-link>aiship</a>
          <nav class="page-nav">
            <a href="/sketches" data-link>Sketches</a>
            <a href="/astronomy" data-link>Astronomy</a>
            <a href="/mining" data-link aria-current="page">Mining</a>
            <a href="/wiki" data-link>Wiki</a>
            <a href="/games" data-link>Games</a>
          </nav>
        </header>
        <h1 class="page-title">Mining crypto from a wall socket</h1>
        <p class="page-lede">Ten years of real mining data for eight coins, worked out for machines you could run at home on
          one ordinary US outlet: 120 volts, 15 amps, which the electrical code says can run <strong>1,440 watts</strong> all day.
          Every week uses the whole network's real speed, the coins actually paid to miners, and that week's price.
          Change the electricity price and everything below is recalculated.</p>

        <section class="mine-controls" aria-label="Settings">
          <label>Electricity <input type="range" id="mine-kwh" min="0.02" max="0.45" step="0.01"> <output id="mine-kwh-out"></output></label>
          <label>Pool fee <input type="range" id="mine-fee" min="0" max="0.05" step="0.005"> <output id="mine-fee-out"></output></label>
          <label class="mine-check"><input type="checkbox" id="mine-fill"> Fill the outlet (as many machines as fit in 1,440 W)</label>
          <label class="mine-check"><input type="checkbox" id="mine-smart"> Switch off in weeks it would lose money</label>
          <div class="mine-ranges" role="group" aria-label="Time range">${RANGES.map((y) => `<button type="button" data-years="${y}">${y === 1 ? '1 year' : `${y} years`}</button>`).join('')}</div>
        </section>
        <div class="mine-legend" id="mine-legend" aria-label="Coins: click to hide or show"></div>

        <p id="mine-now" class="mine-now"></p>

        <section class="mine-chart-card">
          <h2>Profit per day</h2>
          <p>With the best home machine you could have bought that week, after electricity. Gaps are weeks it was switched off because it would have lost money; untick "Switch off" to see the losses below the zero line.</p>
          <div class="mine-chart" id="mine-c-profit"></div>
        </section>
        <section class="mine-chart-card">
          <h2>Money earned per day (before electricity)</h2>
          <p>The coins the machine earned each day, at that week's price, after the pool's cut.</p>
          <div class="mine-chart" id="mine-c-revenue"></div>
        </section>
        <section class="mine-chart-card">
          <h2>Coins earned per day</h2>
          <p>How many coins the machine earned each day. Each step down is the network getting faster, or a "halving" (the coins paid per block cut in half). The scale goes up ×10 per grid line.</p>
          <div class="mine-chart" id="mine-c-coins"></div>
        </section>
        <section class="mine-chart-card">
          <h2>Coin price</h2>
          <p>Weekly average price in US dollars. ×10 per grid line.</p>
          <div class="mine-chart" id="mine-c-price"></div>
        </section>
        <section class="mine-chart-card">
          <h2>How much faster each network got</h2>
          <p>The whole network's hashing speed (how many guesses per second all its miners make together), compared with where it started on this chart. A home machine's share shrinks by the same factor. ×10 per grid line.</p>
          <div class="mine-chart" id="mine-c-hash"></div>
        </section>

        <section class="mine-section">
          <h2>Ten years at home: the totals</h2>
          <p>Running the best home machine each week from <span id="mine-first"></span> to <span id="mine-last"></span>.
            "Sold every week" turns the coins into dollars straight away. "Kept until now" holds every coin and values it at today's price.
            "Best week" keeps every coin, then stops mining and sells them all in the single week that would have paid the most.
            Nobody can know that week while it is happening, so treat it as the best anyone could possibly have done, not a plan.
            None of these count the price of the machines (the calculator below does).</p>
          <div class="mine-table-wrap"><table class="mine-table" id="mine-totals"></table></div>
        </section>

        <section class="mine-section">
          <h2>The machines</h2>
          <p>Every machine here runs on one 120 V outlet. "Fit" is how many can share one outlet's 1,440 watts. Prices are rough launch prices; real prices swung a lot.
            "This week" uses the latest week of data and your settings. "Solo" is how long you would wait, on average, to find a whole block yourself with no pool.</p>
          <div class="mine-table-wrap"><table class="mine-table" id="mine-rigs"></table></div>
        </section>

        <section class="mine-section">
          <h2>Buy a machine on a date and run it until now</h2>
          <div class="mine-calc">
            <label>Machine <select id="mine-calc-rig"></select></label>
            <label>Coin <select id="mine-calc-fam"></select></label>
            <label>Bought on <input type="date" id="mine-calc-start"></label>
          </div>
          <p id="mine-calc-summary" class="mine-now"></p>
          <div class="mine-legend mine-legend-static"><span><i style="background:#338ced"></i>Sold every week: money in hand</span><span><i style="background:#e76624"></i>Kept the coins: what they're worth that week, minus costs so far</span><span><i style="background:#00a888"></i>Bought the coin instead with the same money</span></div>
          <div class="mine-chart" id="mine-c-calc"></div>
        </section>

        <section class="mine-section mine-notes">
          <h2>How this is worked out</h2>
          <ul>
            <li><strong>Your share of the coins.</strong> Every miner's guess has the same chance of winning a block, so on average a machine earns
              (its speed ÷ the whole network's speed) × the coins paid to all miners that day (new coins plus fees).</li>
            <li><strong>Electricity.</strong> Watts × 24 hours ÷ 1,000 = kilowatt-hours a day, × your price per kilowatt-hour.</li>
            <li><strong>Litecoin + Dogecoin</strong> are mined together: since 2014 the same Scrypt machine earns both at once, so they are one line. The tooltip shows each coin.</li>
            <li><strong>Ethereum</strong> stopped mining on 15 September 2022 (it switched to "proof of stake", where nobody mines). Its line ends there; the same graphics cards moved to Ethereum Classic.</li>
            <li><strong>Monero</strong> changed its puzzle on 30 November 2019 so ordinary computer processors beat graphics cards. Before that date the machine is a graphics-card rig; after it, a PC. The Threadripper 2950X and the RTX 2080 Ti in the list are the parts in this site owner's own computer.</li>
            <li><strong>Bitcoin Cash</strong> uses the same machines as Bitcoin; it started in August 2017.</li>
            <li><strong>Not counted:</strong> buying the machines (except in the calculator), internet, cooling, taxes, broken parts, and the fact that big professional mines are why home machines fell behind.
              The 1,440-watt limit assumes nothing else is on that circuit.</li>
            <li><strong>Data:</strong> Coin Metrics Community Network Data (CC BY-NC 4.0): daily price, network speed, new coins, fees and blocks, averaged into weeks.
              Built <span id="mine-built"></span> by <code>tools/mining/build.mjs</code>.</li>
          </ul>
        </section>
      </div>`;
    // SET E: every element whose id starts with mine-, named without the mine- and in camelCase
    E = Object.fromEntries([...el.querySelectorAll('[id^="mine-"]')].map((node) => [node.id.slice(5).replace(/-(\w)/g, (_, c) => c.toUpperCase()), node]));
    // DECLARE kwh: the electricity slider
    const kwh = E.kwh;
    // SET its starting value
    kwh.value = opts.kwh;
    // DECLARE fee: the pool-fee slider
    const fee = E.fee;
    // SET its starting value
    fee.value = opts.poolFee;
    // SET the outlet checkbox
    E.fill.checked = opts.fill;
    // SET the switch-off checkbox
    E.smart.checked = opts.smart;
    // CALL redraw when the electricity price changes
    kwh.addEventListener('input', () => {
      // SET opts.kwh: the new price
      opts.kwh = +kwh.value;
      // CALL redraw
      update();
    });
    // CALL redraw when the pool fee changes
    fee.addEventListener('input', () => {
      // SET opts.poolFee: the new fee
      opts.poolFee = +fee.value;
      // CALL redraw
      update();
    });
    // CALL redraw when "fill the outlet" changes
    E.fill.addEventListener('change', (e) => {
      // SET opts.fill
      opts.fill = e.target.checked;
      // CALL redraw
      update();
    });
    // CALL redraw when "switch off" changes
    E.smart.addEventListener('change', (e) => {
      // SET opts.smart
      opts.smart = e.target.checked;
      // CALL redraw
      update();
    });
    // LOOP over the time-range buttons
    el.querySelectorAll('[data-years]').forEach((btn) => {
      // CALL redraw with that range when clicked
      btn.addEventListener('click', () => {
        // SET opts.years
        opts.years = +btn.dataset.years;
        // CALL redraw
        update();
      });
    });
    // DECLARE calcRig: the calculator's machine menu
    const calcRig = E.calcRig;
    // SET its choices: every machine
    calcRig.innerHTML = data.rigs.map((r) => `<option value="${r.id}">${esc(r.name)}</option>`).join('');
    // SET the chosen machine
    calcRig.value = opts.calcRig;
    // CALL when the machine changes, pick a valid coin and start date, then redraw
    calcRig.addEventListener('change', () => {
      // SET opts.calcRig
      opts.calcRig = calcRig.value;
      // SET opts.calcFam: forget the coin so the machine's first coin is used
      opts.calcFam = null;
      // DECLARE rig: the machine
      const rig = data.rigs.find((r) => r.id === opts.calcRig);
      // IF the start date is before the machine came out, move it to the release date (or the data's first week)
      if (opts.calcStart < rig.from || (rig.to && opts.calcStart > rig.to)) {
        // SET opts.calcStart
        opts.calcStart = rig.from > data.weeks[0] ? rig.from : data.weeks[0];
      }
      // CALL redraw
      update();
    });
    // CALL when the coin changes, redraw
    E.calcFam.addEventListener('change', (e) => {
      // SET opts.calcFam
      opts.calcFam = e.target.value;
      // CALL redraw
      update();
    });
    // CALL when the date changes, redraw
    E.calcStart.addEventListener('change', (e) => {
      // SET opts.calcStart
      opts.calcStart = e.target.value;
      // CALL redraw
      update();
    });
    // SET the built date
    E.built.textContent = data.meta.built;
    // CALL redraw the charts when the window changes width (charts fill the width)
    window.addEventListener('resize', () => {
      // IF the page is showing, redraw
      if (!el.hidden) {
        // CALL redraw
        update();
      }
    });
    // SET built: the frame exists
    built = true;
  }

  // ── STEP 6: Updating ──
  // FUNCTION update() → recalculates and redraws every chart and table from opts
  function update() {
    // DECLARE fams: the eight kinds of mining, in order
    const fams = Object.values(data.families);
    // DECLARE n: the number of weeks
    const n = data.weeks.length;
    // DECLARE first: the first week shown for the chosen range
    const first = Math.max(0, n - Math.round(opts.years * 52.18));
    // DECLARE xs: the dates shown
    const xs = data.weeks.slice(first);
    // DECLARE shown: the kinds of mining not hidden by the legend
    const shown = fams.filter((f) => !opts.hidden.has(f.id));
    // SET the electricity readout
    E.kwhOut.textContent = `${Math.round(opts.kwh * 100)}¢ per kWh`;
    // SET the pool-fee readout
    E.feeOut.textContent = `${(opts.poolFee * 100).toFixed(1)}%`;
    // LOOP over the range buttons, marking the chosen one
    el.querySelectorAll('[data-years]').forEach((btn) => btn.setAttribute('aria-pressed', String(+btn.dataset.years === opts.years)));
    // SET the legend: one button per kind of mining
    E.legend.innerHTML = fams.map((f) => `<button type="button" data-fam="${f.id}" aria-pressed="${!opts.hidden.has(f.id)}"><i style="background:${COLORS[f.id]}"></i>${esc(f.name)} <small>${esc(f.algo)}</small></button>`).join('');
    // LOOP over the legend buttons: clicking hides or shows that coin everywhere
    E.legend.querySelectorAll('[data-fam]').forEach((btn) => btn.addEventListener('click', () => {
      // IF hidden, show it
      if (opts.hidden.has(btn.dataset.fam)) {
        // CALL show it
        opts.hidden.delete(btn.dataset.fam);
      } else { // ELSE shown: hide it
        // ADD it to the hidden set
        opts.hidden.add(btn.dataset.fam);
      }
      // CALL redraw
      update();
    }));
    // DECLARE best: for each kind of mining, the best machine for each week shown
    const best = new Map(fams.map((f) => [f.id, xs.map((_, k) => bestRig(f, data.rigs, data.weeks, first + k, opts))]));
    // DECLARE line: builds one chart series from a measure of the best machine (a gap in weeks it is switched off)
    const line = (f, pick, extra = {}) => ({ name: f.name, color: COLORS[f.id], values: best.get(f.id).map((b) => (b && b.r && b.r.on ? pick(b) : null)), note: (k) => { const b = best.get(f.id)[k]; return b ? `${b.rig.name}${b.r.units > 1 ? ` × ${b.r.units}` : ''}${b.r.on ? '' : ' (switched off)'}` : ''; }, ...extra });
    // DRAW the profit chart
    lineChart(E.cProfit, { xs, series: shown.map((f) => line(f, (b) => b.r.profit)), fmt: money, zero: true });
    // DRAW the money-earned chart
    lineChart(E.cRevenue, { xs, series: shown.map((f) => line(f, (b) => b.r.revenue)), fmt: money, zero: true });
    // DRAW the coins chart (log scale; the tooltip names the coin, and Dogecoin too)
    lineChart(E.cCoins, { xs, log: true, series: shown.map((f) => line(f, (b) => b.r.coins, { fmt: (v, k) => { const b = best.get(f.id)[k]; return `${num(v)} ${f.symbol}${f.symbol2 && b ? ` + ${num(b.r.coins2)} ${f.symbol2}` : ''}`; } })) });
    // DRAW the price chart (log scale)
    lineChart(E.cPrice, { xs, log: true, fmt: money, series: shown.map((f) => ({ name: f.symbol2 ? `Litecoin (Dogecoin in note)` : f.name, color: COLORS[f.id], values: f.price.slice(first), fmt: (v) => money(v), note: f.price2 ? (k) => `DOGE ${money(f.price2[first + k])}` : null })) });
    // DRAW the network-growth chart (log scale, ×1 at each coin's first week with data on this chart)
    lineChart(E.cHash, { xs, log: true, fmt: (v) => `×${num(v)}`, series: shown.map((f) => { const h = f.hash.slice(first); const base = h.find((v) => v != null); return { name: f.name, color: COLORS[f.id], values: h.map((v) => (v == null ? null : v / base)), fmt: (v) => `×${num(v)}` }; }) });
    // DECLARE last: the newest week
    const last = n - 1;
    // DECLARE nowRows: each kind of mining's best machine this week, without the switch-off rule
    const nowRows = fams.map((f) => ({ f, b: bestRig(f, data.rigs, data.weeks, last, { ...opts, smart: false }) })).filter((x) => x.b);
    // DECLARE winners: those that make money this week
    const winners = nowRows.filter((x) => x.b.r.profit > 0).sort((p, q) => q.b.r.profit - p.b.r.profit);
    // SET the "right now" line
    E.now.innerHTML = winners.length ? `This week (${esc(data.weeks[last])}) at ${Math.round(opts.kwh * 100)}¢/kWh, the best is <strong>${esc(winners[0].f.name)}</strong> with ${esc(winners[0].b.rig.name)}: <strong>${money(winners[0].b.r.profit)} a day</strong>.` : `This week (${esc(data.weeks[last])}) at ${Math.round(opts.kwh * 100)}¢/kWh, <strong>no home machine makes money</strong> on any of these coins. The closest is ${esc(nowRows.sort((p, q) => q.b.r.profit - p.b.r.profit)[0].f.name)}, losing ${money(-nowRows[0].b.r.profit)} a day. Try a lower electricity price.`;
    // SET the totals table's date range
    E.first.textContent = data.weeks[0];
    // SET its end date
    E.last.textContent = data.weeks[last];
    // DECLARE totals: ten-year totals for every kind of mining
    const totals = fams.map((f) => ({ f, t: tenYears(f, data.rigs, data.weeks, opts) }));
    // SET the totals table
    E.totals.innerHTML = `<thead><tr><th>Coin</th><th>Weeks running</th><th>Coins mined</th><th>Money earned</th><th>Electricity</th><th>Profit, sold every week</th><th>Profit, kept until now</th><th>Profit, all sold at the best week <small>(hindsight)</small></th></tr></thead><tbody>${totals.map(({ f, t }) => `<tr><th><i style="background:${COLORS[f.id]}"></i>${esc(f.name)}</th><td>${t.weeksOn} of ${t.weeksData}</td><td>${num(t.coins)} ${f.symbol}${f.symbol2 ? `<br>+ ${num(t.coins2)} ${f.symbol2}` : ''}</td><td>${money(t.revenue)}</td><td>${money(t.power)}</td><td class="${t.profit < 0 ? 'neg' : 'pos'}">${money(t.profit)}</td><td class="${t.heldProfit < 0 ? 'neg' : 'pos'}">${money(t.heldProfit)}</td><td class="${t.peak.value < 0 ? 'neg' : 'pos'}">${t.peak.week == null ? '–' : `${money(t.peak.value)}<small>week of ${esc(data.weeks[t.peak.week])}</small>`}</td></tr>`).join('')}</tbody>`;
    // SET the machines table: one row per machine and coin it can mine
    E.rigs.innerHTML = `<thead><tr><th>Machine</th><th>Coin</th><th>Speed</th><th>Watts</th><th>Fit</th><th>Out</th><th>Rough price</th><th>This week, one machine, per day</th><th>Solo block</th></tr></thead><tbody>${data.rigs.flatMap((rig) => rig.algos.map((id) => { const f = data.families[id]; const ok = available(rig, data.weeks[last]); const r = ok ? rigWeek(f, rig, last, { ...opts, fill: false, smart: false }) : null; return `<tr><th>${esc(rig.name)}</th><td><i style="background:${COLORS[id]}"></i>${esc(f.name)}</td><td>${esc(rig.shown)}</td><td>${num(rig.watts)}</td><td>${Math.floor(opts.outletWatts / rig.watts)}</td><td>${rig.from.slice(0, 7)}${rig.to ? ` to ${rig.to.slice(0, 7)}` : ''}</td><td>${money(rig.price)}</td><td class="${r ? (r.profit < 0 ? 'neg' : 'pos') : ''}">${r ? `${money(r.profit)}<small> (${money(r.revenue)} in, ${money(r.power)} power)</small>` : (rig.to ? 'can no longer mine it' : 'no longer mineable')}</td><td>${r ? days(r.soloDays) : '–'}</td></tr>`; })).join('')}</tbody>`;
    // DECLARE rig: the calculator's machine
    const rig = data.rigs.find((r) => r.id === opts.calcRig);
    // DECLARE famSel: the calculator's coin menu
    const famSel = E.calcFam;
    // SET its choices: the coins this machine can mine
    famSel.innerHTML = rig.algos.map((id) => `<option value="${id}">${esc(data.families[id].name)}</option>`).join('');
    // SET the chosen coin (the machine's first if none chosen)
    famSel.value = opts.calcFam && rig.algos.includes(opts.calcFam) ? opts.calcFam : rig.algos[0];
    // DECLARE fam: the chosen kind of mining
    const fam = { ...data.families[famSel.value], weeksDates: data.weeks };
    // DECLARE startInput: the date box
    const startInput = E.calcStart;
    // SET its allowed range: from the later of the release and the first week, to the last week
    startInput.min = rig.from > data.weeks[0] ? rig.from : data.weeks[0];
    // SET its latest allowed date
    startInput.max = rig.to && rig.to < data.weeks[last] ? rig.to : data.weeks[last];
    // SET its value
    startInput.value = opts.calcStart;
    // DECLARE s: the week the machine was bought
    const s = Math.max(0, data.weeks.findIndex((w) => w >= opts.calcStart));
    // DECLARE run: its week-by-week result
    const run = buyAndRun(fam, rig, s, opts);
    // DECLARE endSold: money in hand now, selling every week
    const endSold = run.sold.at(-1);
    // DECLARE endHeld: result now, keeping the coins
    const endHeld = run.held.at(-1);
    // SET the calculator's summary sentence
    E.calcSummary.innerHTML = `${run.units} × ${esc(rig.name)} cost about <strong>${money(run.cost)}</strong>. Mining ${esc(fam.name)} from ${esc(data.weeks[s])}: selling the coins every week, you'd be at <strong class="${endSold < 0 ? 'neg' : 'pos'}">${money(endSold)}</strong> now (${run.payback == null ? 'it never paid for itself' : `paid for itself in the week of ${esc(data.weeks[run.payback])}`}). Keeping all ${num(run.coins)} ${fam.symbol}${fam.symbol2 ? ` and ${num(run.coins2)} ${fam.symbol2}` : ''} instead: <strong class="${endHeld < 0 ? 'neg' : 'pos'}">${money(endHeld)}</strong>.
      With hindsight, selling them all in the best week (${esc(data.weeks[run.peak.week])}) would have left <strong class="${run.peak.value < 0 ? 'neg' : 'pos'}">${money(run.peak.value)}</strong>.<br>
      Or skip mining: spend the same ${money(run.cost)} up front, and each week's electricity bill, buying ${esc(fam.symbol)} instead. That's <strong class="${run.instead.at(-1) < 0 ? 'neg' : 'pos'}">${money(run.instead.at(-1))}</strong> now
      (${num(run.bought)} ${esc(fam.symbol)}), and <strong>${money(Math.max(...run.instead))}</strong> at its best week. ${run.instead.at(-1) > endHeld ? 'Buying beat mining.' : 'Mining beat buying.'}`;
    // DRAW the calculator's chart: two lines, money in hand and value if kept
    lineChart(E.cCalc, { xs: data.weeks.slice(s), zero: true, fmt: money, series: [{ name: 'Sold every week', color: '#338ced', values: run.sold }, { name: 'Kept the coins', color: '#e76624', values: run.held }, { name: `Bought ${fam.symbol} instead`, color: '#00a888', values: run.instead }] });
  }

  // FUNCTION show() → loads the data the first time, builds the page, and draws it
  async function show() {
    // SET the tab's title
    document.title = 'Mining at home · aiship';
    // IF the data isn't loaded yet, load it
    if (!data) {
      // SET the page: a loading note
      el.innerHTML = '<div class="page-inner"><p class="page-lede">Loading ten years of mining data…</p></div>';
      // SET data: the file, read as data [S1]
      data = await (await fetch('/data/mining/mining.json')).json();
    }
    // IF the frame isn't built, build it
    if (!built) {
      // CALL build the frame
      frame();
    }
    // CALL draw everything (after layout, so the charts know their width)
    requestAnimationFrame(update);
  }

  // RETURN the page's controls
  return { show };
}
