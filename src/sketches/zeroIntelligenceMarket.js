import { createStage, rng } from '../lib/stage2d.js';
import { caption } from '../lib/bit.js';

// Zero-Intelligence Traders: Dhananjay Gode and Shyam Sunder's experiment (Journal of Political Economy, 1993).
// Twelve buyers each want one unit and would pay up to their own *value*; twelve sellers each have one unit that
// cost them their own *cost*. Line the values up from highest to lowest (the demand curve) and the costs from
// lowest to highest (the supply curve): where the two cross is the competitive price P* and quantity Q*, and the
// most the market could gain is the total of (value − cost) over those Q* trades.
// The traders here have no strategy at all. Each moment one of them, picked at random, shouts a random price into
// a double auction (anyone may bid or ask; a trade happens when a bid meets an ask). The only rule, in the
// "budget-constrained" rounds: never bid above your value, never ask below your cost.
// Gode and Sunder found such traders reach nearly all of the possible gain, close to what the human traders in
// their experiments reached. Without the constraint (the next rounds), the same random traders do far worse.
// The market's rules, not the traders' intelligence, do most of the work.
// Checked in Node (the sketch's own code, 500 markets, one period each; simpler than their set-up, where each
// trader had several units): with the rule, 95% of the possible gain on average and trade prices about 25 from
// P*; without it, about 10 trades in 12 lose someone money, the gain averages −16%, and prices are about 59 off.
// see docs/wiki/sketches/zeroIntelligenceMarket.md · docs/wiki/supply-and-demand.md

const N = 12;                 // buyers, and sellers
const TOP = 200;              // prices run from 1 to 200
const DRAWS = 600;            // shouts per trading period
const RATE = 40;              // shouts a second
const PERIODS = 3;            // periods with the same traders and the same rules

// The traders: values and costs drawn at random between 20 and 190, so each market's curves are different.
export function makeMarket(seed) {
  const r = rng(seed);
  const values = Array.from({ length: N }, () => 20 + Math.floor(r() * 171)).sort((a, b) => b - a);
  const costs = Array.from({ length: N }, () => 20 + Math.floor(r() * 171)).sort((a, b) => a - b);
  let q = 0;
  while (q < N && values[q] >= costs[q]) q++;
  const lo = Math.max(costs[q - 1] ?? 0, values[q] ?? 0), hi = Math.min(values[q - 1] ?? TOP, costs[q] ?? TOP);
  const maxGain = values.slice(0, q).reduce((s, v, i) => s + v - costs[i], 0);
  return { values, costs, q, price: (lo + hi) / 2, lo, hi, maxGain };
}

// One trading period: returns every trade (buyer, seller, price) in order.
export function tradePeriod(mk, constrained, seed) {
  const r = rng(seed);
  const buyerLeft = mk.values.map(() => true), sellerLeft = mk.costs.map(() => true);
  let bid = null, ask = null;                 // the best standing bid and ask: { who, price }
  const trades = [];
  for (let d = 0; d < DRAWS; d++) {
    const isBuyer = r() < 0.5, who = Math.floor(r() * N);
    if (isBuyer) {
      if (!buyerLeft[who]) continue;
      const p = 1 + Math.floor(r() * (constrained ? mk.values[who] : TOP));   // never above your value, if constrained
      if (ask && p >= ask.price) { trades.push({ b: who, s: ask.who, price: ask.price, at: d }); buyerLeft[who] = false; sellerLeft[ask.who] = false; bid = ask = null; }
      else if (!bid || p > bid.price) bid = { who, price: p };
    } else {
      if (!sellerLeft[who]) continue;
      const p = (constrained ? mk.costs[who] : 1) + Math.floor(r() * (TOP - (constrained ? mk.costs[who] : 1) + 1));   // never below your cost
      if (bid && p <= bid.price) { trades.push({ b: bid.who, s: who, price: bid.price, at: d }); buyerLeft[bid.who] = false; sellerLeft[who] = false; bid = ask = null; }
      else if (!ask || p < ask.price) ask = { who, price: p };
    }
  }
  return trades;
}
// The share of the most possible gain that the trades actually made (it can go below 0 if people trade at a loss).
export const efficiency = (mk, trades) => trades.reduce((s, t) => s + mk.values[t.b] - mk.costs[t.s], 0) / mk.maxGain;

const LIVE = { mk: null, constrained: true, done: 0, eff: 0, mean: null };

export default {
  name: 'Zero-Intelligence Traders',
  description:
    'Twelve buyers and twelve sellers shouting random prices into a market. Their only rule: never trade at a ' +
    'loss. They still find roughly the right price and make nearly all the gains a perfect market could. Drop ' +
    'that one rule and the same random traders do much worse. Gode and Sunder, 1993.',
  tags: ['supply and demand', 'market price', 'double auction', 'economics', 'equilibrium', 'zero intelligence', 'agent-based', 'social systems'],
  category: 'Society',
  mode: '3d',

  motion(t) {
    const per = DRAWS / RATE, period = Math.floor(t / per);
    const block = Math.floor(period / PERIODS);
    return { period, block, inBlock: period % PERIODS, draws: Math.floor((t % per) * RATE) };
  },

  latex: (params, hl) => {
    const mk = LIVE.mk;
    if (!mk) return '';
    const line = LIVE.constrained
      ? 'Random prices, one rule: never trade at a loss.'
      : 'Same random traders, no rule: some trade at a loss.';
    return (
      '\\begin{aligned}' +
      `D(P^*) &= S(P^*) \\;\\Rightarrow\\; Q^* = ${hl(mk.q, 0)},\\ \\ P^* \\approx ${hl(mk.price, 0)} \\\\` +
      (LIVE.constrained
        ? '\\text{bid} &\\sim U(1, v_i), \\quad \\text{ask} \\sim U(c_j, 200) \\\\'
        : '\\text{bid} &\\sim U(1, 200), \\quad \\text{ask} \\sim U(1, 200) \\\\') +
      `\\text{trades so far} &= ${hl(LIVE.done, 0)}` + (LIVE.mean != null ? `,\\ \\text{average price } ${hl(LIVE.mean, 0)}` : '') + ' \\\\' +
      `\\text{gain made} &= \\frac{\\sum (v - c)}{\\text{most possible}} = ${hl(LIVE.eff * 100, 0)}\\% \\\\` +
      `& ${caption(line)}` +
      '\\end{aligned}'
    );
  },

  params: {
    speed: { value: 1, min: 0, max: 4 },
  },

  setup(ctx) {
    return { stage: createStage(ctx, { glow: 0.6 }), key: '', mk: null, trades: [] };
  },

  update(ctx, state) {
    const { g } = state.stage.begin(ctx);
    const m = ctx.motion;
    const constrained = m.block % 2 === 0;                           // blocks alternate: with the rule, without
    const marketSeed = 300 + Math.floor(m.block / 2);                // the same traders for both, so they compare fairly
    const key = `${m.period}`;
    if (key !== state.key) {
      state.key = key;
      state.mk = makeMarket(marketSeed);
      state.trades = tradePeriod(state.mk, constrained, 7000 + m.period);
    }
    const mk = state.mk, shown = state.trades.filter((t) => t.at <= m.draws);
    LIVE.mk = mk; LIVE.constrained = constrained; LIVE.done = shown.length;
    LIVE.eff = efficiency(mk, shown);
    LIVE.mean = shown.length ? shown.reduce((s, t) => s + t.price, 0) / shown.length : null;

    const a = state.stage.area;
    const cw = a.w * 0.46, ch = a.h * 0.62, cx = a.x, cy = a.y + a.h * 0.08;
    const PX = (q, x0) => x0 + (q / N) * cw, PY = (p) => cy + ch - (p / TOP) * ch;

    // supply and demand: steps; a unit already traded is drawn faint
    const tradedB = new Set(shown.map((t) => t.b)), tradedS = new Set(shown.map((t) => t.s));
    const steps = (list, used, color) => {
      g.strokeStyle = color; g.globalAlpha = 0.35; g.lineWidth = 1;          // the whole curve, thin
      g.beginPath(); list.forEach((p, i) => { i ? g.lineTo(PX(i, cx), PY(p)) : g.moveTo(PX(0, cx), PY(p)); g.lineTo(PX(i + 1, cx), PY(p)); }); g.stroke();
      list.forEach((p, i) => {                                                // each trader's unit, thick until it is traded
        g.globalAlpha = used.has(i) ? 0.3 : 1; g.lineWidth = 3;
        g.beginPath(); g.moveTo(PX(i, cx), PY(p)); g.lineTo(PX(i + 1, cx), PY(p)); g.stroke();
      });
      g.globalAlpha = 1;
    };
    g.fillStyle = 'rgba(255,213,74,0.12)'; g.fillRect(cx, PY(mk.hi), cw, Math.max(2, PY(mk.lo) - PY(mk.hi)));
    steps(mk.values, tradedB, '#4dabf7');
    steps(mk.costs, tradedS, '#ff6b6b');
    g.strokeStyle = 'rgba(255,213,74,0.8)'; g.setLineDash([4, 4]); g.lineWidth = 1;
    g.beginPath(); g.moveTo(PX(mk.q, cx), cy); g.lineTo(PX(mk.q, cx), cy + ch); g.stroke(); g.setLineDash([]);
    g.font = state.stage.font(11); g.textAlign = 'left';
    g.fillStyle = '#4dabf7'; g.fillText('demand: what buyers would pay', cx, cy - 6);
    g.fillStyle = '#ff6b6b'; g.fillText('supply: what sellers paid', cx, cy + ch + 16);

    // trade prices in order, against the competitive price
    const tx = a.x + a.w * 0.54, tw = a.w * 0.46;
    g.strokeStyle = 'rgba(200,210,230,0.25)'; g.lineWidth = 1; g.strokeRect(tx, cy, tw, ch);
    g.strokeStyle = 'rgba(255,213,74,0.8)'; g.beginPath(); g.moveTo(tx, PY(mk.price)); g.lineTo(tx + tw, PY(mk.price)); g.stroke();
    shown.forEach((t, i) => {
      const loss = mk.values[t.b] < t.price || mk.costs[t.s] > t.price;
      g.fillStyle = loss ? '#ff6b6b' : '#7dffb0';
      g.beginPath(); g.arc(tx + ((i + 0.5) / N) * tw, PY(t.price), 4, 0, Math.PI * 2); g.fill();
    });
    g.fillStyle = 'rgba(210,220,240,0.75)';
    g.fillText(`trade prices, in order (red: someone lost money)`, tx, cy - 6);
    g.fillText(`${constrained ? 'never trade at a loss' : 'no rule'} · period ${m.inBlock + 1} of ${PERIODS}`, tx, cy + ch + 16);
    state.stage.end();
  },

  dispose(ctx, state) {
    state.stage.dispose();
  },
};
