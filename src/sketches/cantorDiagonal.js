import { createStage, rng } from '../lib/stage2d.js';
import { caption } from '../lib/bit.js';

// Cantor's Diagonal (Georg Cantor, 1891): there are more endless strings of 0s and 1s than there are counting
// numbers 1, 2, 3, … Suppose someone hands you a numbered list that claims to hold every such string. Build a
// new string d by walking down the diagonal: d's k-th digit is the opposite of row k's k-th digit,
//     d_k = 1 − a_kk.
// Then d is not row 1 (they differ at digit 1), not row 2 (digit 2), … not row k for any k. The list missed
// one, whatever the list was, so no list can hold them all.
// The loop is the usual objection: "just add d to the list". The sketch puts d on top, moves every row down
// one place (Hilbert's hotel), and runs the diagonal again: a new missing string every time.
// see docs/wiki/sketches/cantorDiagonal.md · docs/wiki/infinity.md

const ROWS = 12;          // rows shown (the list goes on for ever below)
const COLS = 20;          // digits shown (each string goes on for ever to the right)
const STEP = 0.75;        // seconds per diagonal digit
const ROUNDS = 5;         // times d is added to the top before a fresh list is handed over

// Digit j of a made-up "random" row, the same every time it is asked for.
const randomDigit = (seed, row, j) => (rng(seed * 7919 + row * 104729 + j * 31)() < 0.5 ? 0 : 1);

// The list in round `round`, as a function: row(i) is the i-th string (counting from 0), itself a function
// digit(j). The list never ends: the strings found in earlier rounds sit on top (newest first), and below them
// the original made-up list goes on for ever.
export function listFor(seed, round) {
  let row = (i) => (j) => randomDigit(seed, i, j);
  for (let c = 0; c < round; c++) {
    const prev = row, d = diagonal(prev);
    row = (i) => (i === 0 ? d : prev(i - 1));
  }
  return row;
}
// The diagonal string of a list: its digit k flips row k's digit k.
export function diagonal(row) {
  return (k) => 1 - row(k)(k);
}

const LIVE = { k: 0, akk: 0, phase: 'build', round: 0 };

export default {
  name: "Cantor's Diagonal",
  description:
    'Someone claims to have listed every endless string of 0s and 1s. Walk down the diagonal, flip every digit, ' +
    'and you get a string that differs from row k at digit k, for every k: it is not on the list. Add it to the ' +
    'top and try again; it never helps. Some infinities are bigger than others (Cantor, 1891).',
  tags: ['cantor', 'diagonal argument', 'infinity', 'uncountable', 'cardinality', 'set theory', 'proof', 'hilbert hotel', 'logic'],
  category: 'Logic',
  mode: '3d',

  motion(t) {
    const perRound = (ROWS + 4) * STEP;                    // build ROWS digits, then check, then shove down
    const perList = ROUNDS * perRound;
    const list = Math.floor(t / perList), round = Math.floor((t % perList) / perRound), tr = t % perRound;
    const s = tr / STEP;
    const phase = s < ROWS ? 'build' : s < ROWS + 2.5 ? 'check' : 'shove';
    return { list, round, phase, k: Math.min(ROWS, Math.floor(s)), tr, shove: phase === 'shove' ? (s - ROWS - 2.5) / 1.5 : 0 };
  },

  latex: (params, hl) => {
    const k = LIVE.k + 1;
    const line = LIVE.phase === 'build' ? `Digit ${k} of d: the opposite of row ${k}'s digit ${k}.`
      : LIVE.phase === 'check' ? 'Is d on the list? Not row k, for any k: they differ at digit k.'
      : LIVE.round < ROUNDS - 1 ? "Fine. Put d on top, everyone shuffles down a room. Again."
      : 'Still missing one. New list, please.';
    return (
      '\\begin{aligned}' +
      '\\text{row } k &= 0.a_{k1}\\,a_{k2}\\,a_{k3}\\dots \\\\' +
      `d_k &= 1 - a_{kk} \\qquad d_{${hl(k, 0)}} = 1 - ${hl(LIVE.akk, 0)} = ${hl(1 - LIVE.akk, 0)} \\\\` +
      'd &\\neq \\text{row } k \\ \\text{ for every } k \\;\\Rightarrow\\; \\bigl|\\{0,1\\}^{\\mathbb{N}}\\bigr| > |\\mathbb{N}| \\\\' +
      `& ${caption(line)}` +
      '\\end{aligned}'
    );
  },

  params: {
    speed: { value: 1, min: 0, max: 3 },
  },

  setup(ctx) {
    return { stage: createStage(ctx, { glow: 0.8 }), key: '', rows: null, d: null };
  },

  update(ctx, state) {
    const { g } = state.stage.begin(ctx);
    const m = ctx.motion;
    const key = `${m.list}:${m.round}`;
    if (key !== state.key) {
      state.key = key;
      state.rows = listFor(m.list + 1, m.round);
      state.d = diagonal(state.rows);
    }
    const { rows, d } = state;
    LIVE.k = Math.min(ROWS - 1, m.k); LIVE.akk = rows(LIVE.k)(LIVE.k); LIVE.phase = m.phase; LIVE.round = m.round;

    // the grid of digits
    const a = state.stage.area;
    const cell = Math.min(a.w / (COLS + 5), a.h / (ROWS + 5));
    const x0 = a.x + cell * 3.2, y0 = a.y + cell * 1.2;
    const shift = Math.min(1, m.shove) * cell;               // the shove: every row slides down one place
    g.font = `500 ${Math.round(cell * 0.62)}px ui-monospace, monospace`;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const built = m.phase === 'build' ? m.k : ROWS;          // diagonal digits found so far
    for (let i = 0; i < ROWS; i++) {
      const y = y0 + (i + 0.5) * cell + shift;
      g.fillStyle = 'rgba(150,160,180,0.7)';
      g.fillText(`${i + 1}`, a.x + cell * 1.2, y);
      for (let j = 0; j < COLS; j++) {
        const x = x0 + (j + 0.5) * cell, onDiag = i === j;
        if (onDiag && i < built) { g.fillStyle = 'rgba(255,200,60,0.22)'; g.fillRect(x - cell / 2 + 1, y - cell / 2 + 1, cell - 2, cell - 2); }
        if (onDiag && m.phase === 'build' && i === m.k) { g.strokeStyle = '#ffd54a'; g.lineWidth = 2; g.strokeRect(x - cell / 2 + 1, y - cell / 2 + 1, cell - 2, cell - 2); }
        g.fillStyle = onDiag ? (i <= built ? '#ffd54a' : 'rgba(230,235,245,0.9)') : `rgba(200,210,230,${0.85 - 0.5 * (j / COLS)})`;
        g.fillText(String(rows(i)(j)), x, y);
      }
      g.fillStyle = 'rgba(200,210,230,0.35)';
      g.fillText('…', x0 + (COLS + 0.6) * cell, y);
      // checking: a red mark where row i and d disagree, at digit i
      if (m.phase !== 'build' && m.tr / STEP - ROWS > i * (2.5 / ROWS)) {
        g.strokeStyle = 'rgba(255,90,90,0.9)'; g.lineWidth = 2;
        g.beginPath(); g.arc(x0 + (i + 0.5) * cell, y, cell * 0.42, 0, Math.PI * 2); g.stroke();
      }
    }
    g.fillStyle = 'rgba(200,210,230,0.35)';
    g.fillText('⋮', x0 + cell * 2, y0 + (ROWS + 0.4) * cell + shift);

    // d, growing digit by digit under the list; in the shove it rises into row 1
    const dy = y0 + (ROWS + 1.6) * cell, rise = Math.min(1, m.shove);
    const yD = dy + (y0 + 0.5 * cell - dy) * rise * rise;
    g.fillStyle = '#7dffb0';
    g.fillText('d', a.x + cell * 1.2, yD);
    for (let j = 0; j < Math.min(built, COLS); j++) g.fillText(String(d(j)), x0 + (j + 0.5) * cell, yD);
    if (built >= ROWS) g.fillText('…', x0 + (ROWS + 0.6) * cell, yD);
    state.stage.end();
  },

  dispose(ctx, state) {
    state.stage.dispose();
  },
};
