import { createStage } from '../lib/stage2d.js';
import { caption } from '../lib/bit.js';
import { createNet, trainStep, forward, twoSpirals, accuracy } from '../lib/tinyNet.js';

// Neural Spirals: a neural network with 337 numbers in it learns to tell two interleaved spirals apart, live.
// The background is the network's answer for every spot ("blue" or "orange", and how sure); the dots are the
// 200 points it is trained on. A straight line can't separate two spirals; two layers of 16 bent lines can.
// It trains 20 steps a second by gradient descent (Adam), on all 200 points at once. Checked in Node (tests/neuralNetworks.test.mjs):
// from the first five episodes' random starts (seeds 11 to 15) it gets every point right after 219 to 480 steps.
// Every 50 seconds it forgets everything and starts again from new random numbers.
// see docs/wiki/sketches/neuralSpirals.md · docs/wiki/neural-networks.md

const H = 16;                 // neurons in each hidden layer
const RATE = 20;              // training steps a second
const EPISODE = 50;           // seconds before starting again
const GRID = 72;              // the background is worked out on a 72 × 72 grid
const POINTS = twoSpirals();

const LIVE = { step: 0, loss: Math.log(2), acc: 0.5, lr: 0.02, episode: 0 };

export default {
  name: 'Neural Spirals',
  description:
    'A neural network with 337 adjustable numbers learns to tell two interleaved spirals apart, one small ' +
    'nudge at a time. The background is its guess for every spot. It starts as a blur, finds the big swirl, ' +
    'then bends its boundary until every point is right. Then it forgets and starts again.',
  tags: ['neural network', 'machine learning', 'deep learning', 'gradient descent', 'backpropagation', 'classification', 'two spirals'],
  category: 'Machine Learning',
  mode: '3d',

  motion(t) {
    return { episode: Math.floor(t / EPISODE), steps: Math.floor((t % EPISODE) * RATE), tEp: t % EPISODE };
  },

  latex: (params, hl) => {
    const line = LIVE.step < 15 ? 'Forgot everything. Random numbers again.'
      : LIVE.acc < 0.65 ? 'Guessing.'
      : LIVE.acc < 0.97 ? 'Found the big swirl. Still fooled near the middle.'
      : LIVE.acc < 1 ? 'Nearly. A few stubborn points.'
      : 'All 200 right. It was never told what a spiral is.';
    return (
      '\\begin{aligned}' +
      '\\hat y &= \\sigma\\!\\big(w_3 \\cdot \\tanh(W_2 \\tanh(W_1 x + b_1) + b_2) + b_3\\big) \\\\' +
      'L &= -\\tfrac{1}{n}\\textstyle\\sum \\big[y \\log \\hat y + (1-y)\\log(1-\\hat y)\\big] \\\\' +
      `W &\\leftarrow W - \\eta\\,\\tfrac{\\partial L}{\\partial W} \\quad \\eta = ${hl(LIVE.lr, 3)} \\\\` +
      `\\text{step } ${hl(LIVE.step, 0)}: \\ L &= ${hl(LIVE.loss, 3)},\\ \\ ${hl(LIVE.acc * 100, 0)}\\% \\text{ right} \\\\` +
      `& ${caption(line)}` +
      '\\end{aligned}'
    );
  },

  params: {
    speed: { value: 1, min: 0, max: 3 },
    learningRate: { value: 0.02, min: 0.002, max: 0.1, step: 0.001 },
  },

  setup(ctx) {
    const img = document.createElement('canvas');
    img.width = img.height = GRID;
    const ig = img.getContext('2d');
    return { stage: createStage(ctx, { glow: 0.6 }), img, ig, data: ig.createImageData(GRID, GRID), episode: -1, net: null, done: 0, losses: [] };
  },

  update(ctx, state) {
    const { g } = state.stage.begin(ctx);
    const m = ctx.motion, lr = ctx.params.learningRate ?? 0.02;
    if (m.episode !== state.episode || m.steps < state.done) {
      state.episode = m.episode; state.net = createNet(H, 11 + m.episode); state.done = 0; state.losses = [];
    }
    // catch up with the clock, at most 40 steps a frame so a slow computer doesn't stall
    for (let n = 0; state.done < m.steps && n < 40; n++, state.done++) state.losses.push(trainStep(state.net, POINTS, lr));
    LIVE.step = state.done; LIVE.lr = lr; LIVE.episode = m.episode;
    LIVE.loss = state.losses.length ? state.losses[state.losses.length - 1] : Math.log(2);
    if (state.done % 5 === 0 || LIVE.step < 5) LIVE.acc = accuracy(state.net, POINTS);

    // the network's answer everywhere: orange for "class 1", blue for "class 0", brighter where it is sure,
    // and a white line where it can't decide (ŷ near 0.5): the decision boundary
    const px = state.data.data;
    for (let j = 0; j < GRID; j++) for (let i = 0; i < GRID; i++) {
      const x = (i / (GRID - 1)) * 2 - 1, y = 1 - (j / (GRID - 1)) * 2;
      const p = forward(state.net, x, y), sure = Math.abs(p - 0.5) * 2, edge = 0.55 * Math.max(0, 1 - Math.abs(p - 0.5) * 9);
      const o = 4 * (j * GRID + i);
      px[o] = (p > 0.5 ? 255 : 50) * (0.18 + 0.32 * sure) + 200 * edge;
      px[o + 1] = (p > 0.5 ? 140 : 120) * (0.18 + 0.32 * sure) + 200 * edge;
      px[o + 2] = (p > 0.5 ? 40 : 255) * (0.18 + 0.32 * sure) + 200 * edge;
      px[o + 3] = 255;
    }
    state.ig.putImageData(state.data, 0, 0);
    const sq = state.stage.square(30);
    g.imageSmoothingEnabled = true;
    g.drawImage(state.img, sq.x, sq.y, sq.s, sq.s);

    // the training points
    for (const p of POINTS) {
      const x = sq.x + ((p.x + 1) / 2) * sq.s, y = sq.y + ((1 - p.y) / 2) * sq.s;
      g.beginPath(); g.arc(x, y, Math.max(2.5, sq.s / 150), 0, Math.PI * 2);
      g.fillStyle = p.c ? '#ffa94d' : '#6ea8ff'; g.fill();
      g.lineWidth = 1.2; g.strokeStyle = 'rgba(0,0,0,0.75)'; g.stroke();
    }

    // the loss so far, a small line under the square
    const L = state.losses, lx = sq.x, ly = sq.y + sq.s + 34, lw = sq.s, lh = 24;
    g.strokeStyle = 'rgba(255,213,74,0.9)'; g.lineWidth = 1.5; g.beginPath();
    for (let k = 0; k < L.length; k += Math.max(1, Math.floor(L.length / 300))) {
      const x = lx + (k / (EPISODE * RATE)) * lw, y = ly + lh - Math.min(1, L[k] / Math.log(2)) * lh;
      k ? g.lineTo(x, y) : g.moveTo(x, y);
    }
    g.stroke();
    g.font = state.stage.font(11); g.fillStyle = 'rgba(210,220,240,0.7)'; g.textAlign = 'left';
    g.fillText('loss L over this run', lx, ly - 6);
    state.stage.end();
  },

  dispose(ctx, state) {
    state.stage.dispose();
  },
};
