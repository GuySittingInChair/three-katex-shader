import { createStage, rng } from '../lib/stage2d.js';
import { caption } from '../lib/bit.js';

// Seven Shuffles: how many riffle shuffles make a deck of 52 cards random? Bayer and Diaconis (1992) answered it
// exactly. A riffle shuffle is modelled the Gilbert–Shannon–Reeds way: cut the deck where a fair coin flipped 52
// times says (a binomial cut), then drop cards one at a time from the two halves, each half's chance being its
// size over the cards left.
//
// After k shuffles, the chance of any particular order depends only on its number of *rising sequences* r
// (runs of cards 1,2,3… that appear left to right in order):
//     P_k(order) = C(2^k + n − r, n) / 2^(nk)
// and how far that is from perfectly random (the total variation distance) can be added up exactly using the
// Eulerian numbers, which count the orders with each r. For n = 52 it stays at 1.000 for four shuffles, then
// 0.924, 0.614, 0.334 (seven), 0.167, 0.085, 0.043: the famous "seven shuffles". Checked in Node against
// their published table.
// The deck is drawn edge-on: 52 bars, each coloured by its card's place in a fresh deck, so a new deck is a
// smooth rainbow and a random one is noise.
// see docs/wiki/sketches/sevenShuffles.md · docs/wiki/permutations.md

const N = 52;
const KMAX = 10;          // shuffles before the deck is replaced
const BEAT = 2.4;         // seconds per shuffle: split, then riffle together

// Eulerian numbers: E[m] = how many orders of n cards have m descents (so m + 1 rising sequences).
function eulerian(n) {
  let A = [1];
  for (let m = 2; m <= n; m++) {
    const B = new Array(m).fill(0);
    for (let k = 0; k < m; k++) B[k] = (k + 1) * (A[k] ?? 0) + (m - k) * (A[k - 1] ?? 0);
    A = B;
  }
  return A;
}
const logChoose = (a, b) => { if (a < b) return -Infinity; let s = 0; for (let i = 1; i <= b; i++) s += Math.log(a - b + i) - Math.log(i); return s; };

// Distance from random after k shuffles: half the sum, over every order, of |P_k(order) − 1/n!|.
export function distanceFromRandom(n, k) {
  const E = eulerian(n);
  let logFact = 0;
  for (let i = 2; i <= n; i++) logFact += Math.log(i);
  let tv = 0;
  for (let r = 1; r <= n; r++) {
    const ratio = Math.exp(logChoose(2 ** k + n - r, n) - n * k * Math.log(2) + logFact);   // P_k ÷ (1/n!)
    tv += E[r - 1] * Math.exp(-logFact) * Math.abs(ratio - 1);
  }
  return tv / 2;
}
const TV = Array.from({ length: KMAX }, (_, i) => distanceFromRandom(N, i + 1));

// One riffle (Gilbert–Shannon–Reeds): returns the new deck and which half each card came from.
export function riffle(deck, r) {
  let cut = 0;
  for (let i = 0; i < deck.length; i++) if (r() < 0.5) cut++;
  const left = deck.slice(0, cut), right = deck.slice(cut);
  const out = [], from = [];
  let a = 0, b = 0;
  while (a < left.length || b < right.length) {
    const nl = left.length - a, nr = right.length - b;
    if (r() < nl / (nl + nr)) { out.push(left[a++]); from.push(0); } else { out.push(right[b++]); from.push(1); }
  }
  return { deck: out, from, cut };
}

// Rising sequences: card c+1 lying to the left of card c starts a new one.
export function risingSequences(deck) {
  const pos = new Array(deck.length);
  deck.forEach((card, i) => (pos[card] = i));
  let r = 1;
  for (let c = 0; c + 1 < deck.length; c++) if (pos[c + 1] < pos[c]) r++;
  return r;
}

const LIVE = { k: 0, r: 1 };
const ease = (x) => x * x * (3 - 2 * x);

export default {
  name: 'Seven Shuffles',
  description:
    'A fresh deck of 52 cards, riffle-shuffled again and again. Every order of the deck is a permutation, and ' +
    'after k shuffles the chance of each one depends only on how many rising runs it has. Bayer and Diaconis ' +
    'added it all up exactly: four shuffles barely scratch the order, seven get it close to random.',
  tags: ['permutations', 'card shuffle', 'riffle shuffle', 'probability', 'eulerian numbers', 'markov chain', 'group theory', 'bayer diaconis'],
  category: 'Probability',
  mode: '3d',

  motion(t) {
    const total = KMAX * BEAT + 2 * BEAT;        // ten shuffles, then a pause, then a new deck
    const cycle = Math.floor(t / total), tc = t % total;
    return { cycle, shuffle: Math.min(KMAX, Math.floor(tc / BEAT)), phase: tc / BEAT - Math.floor(tc / BEAT) };
  },

  latex: (params, hl) => {
    const k = LIVE.k, d = k ? TV[k - 1] : 1;
    const line = k === 0 ? 'A new deck, in factory order.'
      : k < 5 ? `Looks shuffled. Isn't: at most ${2 ** k} rising runs are possible.`
      : k < 7 ? 'Getting there.'
      : k === 7 ? 'Seven: close enough for a casino.'
      : 'Further shuffles buy less and less.';
    return (
      '\\begin{aligned}' +
      'P_k(\\pi) &= \\binom{2^k + n - r}{n} \\Big/ 2^{nk} \\qquad n = 52 \\\\' +
      `k &= ${hl(k, 0)} \\text{ shuffles},\\quad r = ${hl(LIVE.r, 0)} \\text{ rising runs} \\\\` +
      `\\lVert P_k - \\text{random} \\rVert &= ${hl(d, 3)} \\\\` +
      `& ${caption(line)}` +
      '\\end{aligned}'
    );
  },

  params: {
    speed: { value: 1, min: 0, max: 3 },
  },

  setup(ctx) {
    return { stage: createStage(ctx, { glow: 0.7 }), key: -1, decks: [], froms: [], cuts: [] };
  },

  update(ctx, state) {
    const { g } = state.stage.begin(ctx);
    const m = ctx.motion;

    // a new deck each cycle; all ten shuffles of it are made up front from a seed
    if (m.cycle !== state.key) {
      state.key = m.cycle;
      const r = rng(1000 + m.cycle);
      state.decks = [Array.from({ length: N }, (_, i) => i)];
      for (let k = 1; k <= KMAX; k++) {
        const s = riffle(state.decks[k - 1], r);
        state.decks.push(s.deck); state.froms.push(s.from); state.cuts.push(s.cut);
      }
    }
    const k = m.shuffle;                       // shuffles finished
    const moving = k < KMAX;                   // shuffle k+1 is being animated
    LIVE.k = k; LIVE.r = risingSequences(state.decks[k]);

    // the deck: 52 bars edge-on
    const a = state.stage.area;
    const deckW = a.w, barW = deckW / (N + 6), base = a.y + a.h * 0.42, barH = a.h * 0.3;
    const before = state.decks[k], after = moving ? state.decks[k + 1] : before;
    const posAfter = new Map(after.map((c, i) => [c, i]));
    const cut = moving ? state.cuts[k] : 0;
    const split = moving ? ease(Math.min(1, m.phase * 2)) : 0;                 // first half: pull the halves apart
    const merge = moving ? ease(Math.max(0, m.phase * 2 - 1)) : 0;             // second half: riffle together
    for (let i = 0; i < N; i++) {
      const card = before[i], half = i < cut ? 0 : 1;
      const x0 = a.x + 3 * barW + i * barW, x1 = a.x + 3 * barW + posAfter.get(card) * barW;
      const lift = (half ? 1 : -1) * barW * 2.2 * split * (1 - merge);          // the two halves part sideways
      const x = x0 + (x1 - x0) * merge + lift;
      const y = base - barH * 0.25 * split * (1 - merge) * (half ? 1 : 0.6);
      g.fillStyle = `hsl(${Math.round((card / N) * 300)}, 85%, ${58 + 10 * (1 - merge) * split}%)`;
      g.fillRect(x, y - barH / 2, barW * 0.78, barH);
    }

    // the exact distance from random, one bar per number of shuffles
    const cy = a.y + a.h * 0.98, ch = a.h * 0.34, cw = a.w / (KMAX + 1);
    g.font = state.stage.font(11);
    g.textAlign = 'center';
    for (let j = 1; j <= KMAX; j++) {
      const h = ch * TV[j - 1], x = a.x + (j - 0.5) * cw;
      g.fillStyle = j === k ? '#ffd54a' : j < k ? 'rgba(122,162,255,0.85)' : 'rgba(122,162,255,0.25)';
      g.fillRect(x - cw * 0.3, cy - h, cw * 0.6, h);
      g.fillStyle = 'rgba(210,220,240,0.75)';
      g.fillText(String(j), x, cy + 14);
      if (j === 7) g.fillText(TV[6].toFixed(3), x, cy - h - 6);
    }
    g.textAlign = 'left';
    g.fillText('distance from random after k shuffles', a.x, cy - ch - 12);
    state.stage.end();
  },

  dispose(ctx, state) {
    state.stage.dispose();
  },
};
