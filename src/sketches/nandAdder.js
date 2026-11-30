import { createStage } from '../lib/stage2d.js';
import { caption } from '../lib/bit.js';

// Everything from NAND: a full adder, the circuit that adds three bits (A + B + a carry in), built from nine
// NAND gates and nothing else. NAND ("not and") outputs 0 only when both inputs are 1. It is *universal*: NOT, AND,
// OR and XOR can all be made from it (Henry Sheffer, 1913; Charles Peirce noticed it in 1880), so every chip could
// in principle be built from this one gate.
//     NOT A = A NAND A,   A AND B = NOT (A NAND B),   A OR B = (NOT A) NAND (NOT B)
// The adder works through the eight possible inputs. Each gate takes one tick to respond to its inputs, the way
// real transistors take a moment, so the answer ripples through from left to right. The longest path to S runs
// through 6 gates; in the eight changes shown, S settles within 5 ticks and the carry within 2. On two of them
// (001 → 010 and 101 → 110) S flips the wrong way for a moment before settling: a *hazard*, a real effect that
// chip designers have to wait out. (Checked in Node with the sketch's own ripple().)
// Below, four adders in a chain add two 4-bit numbers: 36 NAND gates, the carry passing from each to the next.
// see docs/wiki/sketches/nandAdder.md · docs/wiki/boolean-logic.md

const TICK = 0.28;            // seconds per gate delay
const ROW = 2.6;              // seconds per input combination
export const nand = (a, b) => (a && b ? 0 : 1);

// The circuit: gate name → its two inputs. A, B, C are the inputs; S and Cout the outputs.
export const GATES = [
  ['n1', 'A', 'B'],
  ['n2', 'A', 'n1'],
  ['n3', 'B', 'n1'],
  ['n4', 'n2', 'n3'],           // n4 = A XOR B
  ['n5', 'n4', 'C'],
  ['n6', 'n4', 'n5'],
  ['n7', 'C', 'n5'],
  ['S', 'n6', 'n7'],            // S = A XOR B XOR C
  ['Cout', 'n5', 'n1'],         // Cout = (A AND B) OR (C AND (A XOR B))
];

// The settled outputs for some inputs.
export function settle(A, B, C) {
  const v = { A, B, C };
  for (const [name, x, y] of GATES) v[name] = nand(v[x], v[y]);
  return v;
}
// Tick by tick after the inputs change from `before` to (A, B, C): every gate answers what its inputs were one tick
// earlier. Returns the list of states, tick 0 first.
export function ripple(before, A, B, C, ticks = 8) {
  const states = [{ ...before, A, B, C }];
  for (let t = 1; t <= ticks; t++) {
    const prev = states[t - 1], v = { A, B, C };
    for (const [name, x, y] of GATES) v[name] = nand(prev[x], prev[y]);
    states.push(v);
  }
  return states;
}

// Where things sit, in a 1 × 1 box: inputs on the left, gates by how many gates deep they are.
const POS = {
  A: [0.02, 0.16], B: [0.02, 0.4], C: [0.02, 0.76],
  n1: [0.17, 0.28], n2: [0.32, 0.14], n3: [0.32, 0.42], n4: [0.47, 0.28], n5: [0.6, 0.56],
  n6: [0.73, 0.4], n7: [0.73, 0.72], S: [0.87, 0.56], Cout: [0.87, 0.88],
};
const ORDER = [[0, 0, 0], [0, 0, 1], [0, 1, 0], [0, 1, 1], [1, 0, 0], [1, 0, 1], [1, 1, 0], [1, 1, 1]];

const LIVE = { row: 0, v: settle(0, 0, 0), a: 0, b: 0 };

export default {
  name: 'Everything from NAND',
  description:
    'Nine copies of one tiny gate, NAND, wired into a circuit that adds. Signals ripple through gate by gate, ' +
    'sometimes flickering wrong for an instant before they settle. Chain four of these and you can add numbers ' +
    'up to 15; every computer is this idea, many billions of times over.',
  tags: ['boolean logic', 'logic gate', 'logic gates', 'nand', 'truth table', 'full adder', 'binary', 'computer architecture'],
  category: 'Logic',
  mode: '3d',

  motion(t) {
    const step = Math.floor(t / ROW);
    return { step, row: step % 8, since: t - step * ROW, round: Math.floor(step / 8) };
  },

  latex: (params, hl) => {
    const v = LIVE.v, r = LIVE.row;
    const cell = (i, x) => (i === r ? `\\textcolor{#ffd54a}{${x}}` : `${x}`);
    const rows = ORDER.map(([A, B, C], i) => { const s = settle(A, B, C); return `${cell(i, A)} & ${cell(i, B)} & ${cell(i, C)} & ${cell(i, s.S)} & ${cell(i, s.Cout)}`; }).join(' \\\\ ');
    return (
      '\\begin{aligned}' +
      '\\overline{A\\cdot B} &= 0 \\text{ only if } A = B = 1 \\\\' +
      'S &= A \\oplus B \\oplus C_{in} \\qquad C_{out} = AB + C_{in}(A \\oplus B) \\\\' +
      `\\end{aligned}\\\\[2pt] \\begin{array}{ccc|cc} A & B & C_{in} & S & C_{out} \\\\ \\hline ${rows} \\end{array}` +
      `\\quad \\begin{aligned} &${hl(LIVE.a, 0)} + ${hl(LIVE.b, 0)} = ${hl(LIVE.a + LIVE.b, 0)} \\\\ &${caption(`${v.A} + ${v.B} + ${v.C}: the answer so far is ${v.Cout}${v.S}`)}\\end{aligned}`
    );
  },

  params: {
    speed: { value: 1, min: 0, max: 3 },
  },

  setup(ctx) {
    return { stage: createStage(ctx, { glow: 0.9 }) };
  },

  update(ctx, state) {
    const { g } = state.stage.begin(ctx);
    const m = ctx.motion;
    const [A, B, C] = ORDER[m.row], [pA, pB, pC] = ORDER[(m.row + 7) % 8];
    const states = ripple(settle(pA, pB, pC), A, B, C);
    const v = states[Math.min(states.length - 1, Math.floor(m.since / TICK))];
    LIVE.row = m.row; LIVE.v = v;

    const a = state.stage.area;
    const W = a.w, H = a.h * 0.62, X = (x) => a.x + x * W, Y = (y) => a.y + y * H;
    const gw = W * 0.075, gh = H * 0.13;
    const on = '#7dffb0', off = 'rgba(120,135,160,0.55)';
    const outPt = (name) => (POS[name][0] < 0.1 ? [X(POS[name][0]) + 18, Y(POS[name][1])] : [X(POS[name][0]) + gw + 7, Y(POS[name][1])]);

    // wires: from each source to the gate input, in three straight pieces
    g.lineWidth = 2.2;
    for (const [name, x, y] of GATES) {
      [x, y].forEach((src, k) => {
        const [x1, y1] = outPt(src), x2 = X(POS[name][0]), y2 = Y(POS[name][1]) + (k ? 1 : -1) * gh * 0.22;
        const mid = x2 - 10 - (k ? 6 : 0);
        g.strokeStyle = v[src] ? on : off;
        g.beginPath(); g.moveTo(x1, y1); g.lineTo(mid, y1); g.lineTo(mid, y2); g.lineTo(x2, y2); g.stroke();
      });
    }
    // gates: a D shape and the little NOT bubble
    for (const [name] of GATES) {
      const x = X(POS[name][0]), y = Y(POS[name][1]);
      g.fillStyle = '#10141c'; g.strokeStyle = v[name] ? on : 'rgba(200,210,230,0.8)'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(x, y - gh / 2); g.lineTo(x + gw * 0.5, y - gh / 2);
      g.arc(x + gw * 0.5, y, gh / 2, -Math.PI / 2, Math.PI / 2); g.lineTo(x, y + gh / 2); g.closePath(); g.fill(); g.stroke();
      g.beginPath(); g.arc(x + gw * 0.5 + gh / 2 + 4, y, 4, 0, Math.PI * 2); g.stroke();
      if (name === 'S' || name === 'Cout') {
        g.font = state.stage.font(14, '700'); g.fillStyle = v[name] ? on : 'rgba(200,210,230,0.85)'; g.textAlign = 'left';
        g.fillText(`${name === 'S' ? 'S' : 'Cout'} = ${v[name]}`, x + gw + 14, y + 5);
      }
    }
    // inputs
    for (const n of ['A', 'B', 'C']) {
      const x = X(POS[n][0]), y = Y(POS[n][1]);
      g.font = state.stage.font(14, '700'); g.textAlign = 'left';
      g.fillStyle = v[n] ? on : 'rgba(200,210,230,0.85)'; g.fillText(`${n === 'C' ? 'Cin' : n} ${v[n]}`, x - 4, y - 10);
      g.beginPath(); g.arc(x + 8, y, 5, 0, Math.PI * 2); g.fill();
    }

    // four adders in a chain: a + b with the carries passing along
    const round = m.round, av = (5 + 7 * round) % 16, bv = (9 + 3 * round) % 16;
    LIVE.a = av; LIVE.b = bv;
    const y0 = a.y + a.h * 0.8, bw = W / 6.2;
    let carry = 0;
    g.font = state.stage.font(12); g.textAlign = 'center';
    for (let bit = 0; bit < 4; bit++) {
      const x = a.x + W - (bit + 1) * bw * 1.25, ai = (av >> bit) & 1, bi = (bv >> bit) & 1, s = settle(ai, bi, carry);
      g.strokeStyle = 'rgba(200,210,230,0.6)'; g.lineWidth = 1.5; g.strokeRect(x, y0, bw, bw * 0.62);
      g.fillStyle = 'rgba(200,210,230,0.85)'; g.fillText(`${ai} + ${bi} + ${carry}`, x + bw / 2, y0 + bw * 0.25);
      g.fillStyle = s.S ? on : 'rgba(200,210,230,0.85)'; g.fillText(`S ${s.S}`, x + bw / 2, y0 + bw * 0.5);
      if (s.Cout) { g.strokeStyle = on; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x, y0 + bw * 0.31); g.lineTo(x - bw * 0.25, y0 + bw * 0.31); g.stroke(); }
      carry = s.Cout;
    }
    g.fillStyle = 'rgba(200,210,230,0.7)'; g.textAlign = 'left';
    g.fillText(`four adders, 36 NAND gates: ${av} + ${bv} = ${av + bv}${carry ? ' (the last carry is the 16s)' : ''}`, a.x, y0 + bw * 0.62 + 20);
    state.stage.end();
  },

  dispose(ctx, state) {
    state.stage.dispose();
  },
};
