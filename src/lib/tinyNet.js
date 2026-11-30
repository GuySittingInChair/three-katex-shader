// A tiny neural network, written out by hand so every step can be read: 2 inputs → H → H → 1 output.
//     h1 = tanh(W1·x + b1),  h2 = tanh(W2·h1 + b2),  ŷ = σ(w3·h2 + b3)
// trained on "is this point blue?" by gradient descent on the cross-entropy loss, using Adam (Kingma and Ba,
// 2014) to set each weight's step size. No libraries, no GPU: about 300 multiplications per point.
// Used by src/sketches/neuralSpirals.js. see docs/wiki/neural-networks.md
import { rng } from './stage2d.js';

export function createNet(H, seed = 1) {
  const r = rng(seed);
  const init = (n, fanIn) => Float64Array.from({ length: n }, () => (r() * 2 - 1) * Math.sqrt(3 / fanIn));   // Xavier-style start
  const net = { H, W1: init(2 * H, 2), b1: new Float64Array(H), W2: init(H * H, H), b2: new Float64Array(H), w3: init(H, H), b3: new Float64Array(1), t: 0 };
  net.params = ['W1', 'b1', 'W2', 'b2', 'w3', 'b3'];
  net.m = {}; net.v = {};
  for (const k of net.params) { net.m[k] = new Float64Array(net[k].length); net.v[k] = new Float64Array(net[k].length); }
  return net;
}

// The forward pass for one point; keeps the hidden values for the backward pass.
export function forward(net, x, y, keep) {
  const { H, W1, b1, W2, b2, w3, b3 } = net;
  const h1 = keep?.h1 ?? new Float64Array(H), h2 = keep?.h2 ?? new Float64Array(H);
  for (let i = 0; i < H; i++) h1[i] = Math.tanh(W1[2 * i] * x + W1[2 * i + 1] * y + b1[i]);
  let z = b3[0];
  for (let i = 0; i < H; i++) {
    let s = b2[i];
    for (let j = 0; j < H; j++) s += W2[i * H + j] * h1[j];
    h2[i] = Math.tanh(s);
    z += w3[i] * h2[i];
  }
  return 1 / (1 + Math.exp(-z));
}

// One step of gradient descent over all the points: returns the average loss before the step.
export function trainStep(net, points, lr = 0.02) {
  const { H, W2, w3 } = net;
  const g = {};
  for (const k of net.params) g[k] = new Float64Array(net[k].length);
  const keep = { h1: new Float64Array(H), h2: new Float64Array(H) }, d2 = new Float64Array(H), d1 = new Float64Array(H);
  let loss = 0;
  for (const p of points) {
    const yhat = forward(net, p.x, p.y, keep);
    loss -= p.c ? Math.log(yhat + 1e-12) : Math.log(1 - yhat + 1e-12);
    const dz = yhat - p.c;                                    // ∂loss/∂z for a sigmoid with cross-entropy
    g.b3[0] += dz;
    for (let i = 0; i < H; i++) { g.w3[i] += dz * keep.h2[i]; d2[i] = dz * w3[i] * (1 - keep.h2[i] ** 2); }
    d1.fill(0);
    for (let i = 0; i < H; i++) {
      g.b2[i] += d2[i];
      for (let j = 0; j < H; j++) { g.W2[i * H + j] += d2[i] * keep.h1[j]; d1[j] += d2[i] * W2[i * H + j]; }
    }
    for (let j = 0; j < H; j++) {
      const d = d1[j] * (1 - keep.h1[j] ** 2);
      g.W1[2 * j] += d * p.x; g.W1[2 * j + 1] += d * p.y; g.b1[j] += d;
    }
  }
  // Adam: each weight moves against its own averaged gradient, scaled by how noisy that gradient has been
  net.t++;
  const B1 = 0.9, B2 = 0.999, n = points.length;
  for (const k of net.params) {
    const w = net[k], m = net.m[k], v = net.v[k], gk = g[k];
    for (let i = 0; i < w.length; i++) {
      const gi = gk[i] / n;
      m[i] = B1 * m[i] + (1 - B1) * gi;
      v[i] = B2 * v[i] + (1 - B2) * gi * gi;
      w[i] -= (lr * (m[i] / (1 - B1 ** net.t))) / (Math.sqrt(v[i] / (1 - B2 ** net.t)) + 1e-8);
    }
  }
  return loss / n;
}

// Two interleaved spirals (Lang and Witbrock, 1988): the classic test a straight line can't pass.
export function twoSpirals(n = 100, turns = 1.6, seed = 7) {
  const r = rng(seed), pts = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * turns * 2 * Math.PI, rad = 0.08 + 0.82 * (i / n);
    const jx = (r() - 0.5) * 0.04, jy = (r() - 0.5) * 0.04;
    pts.push({ x: rad * Math.cos(t) + jx, y: rad * Math.sin(t) + jy, c: 1 });
    pts.push({ x: -rad * Math.cos(t) - jx, y: -rad * Math.sin(t) - jy, c: 0 });
  }
  return pts;
}

export const accuracy = (net, pts) => pts.filter((p) => (forward(net, p.x, p.y) > 0.5) === (p.c === 1)).length / pts.length;
