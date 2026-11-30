---
summary: A neural network is a big formula full of adjustable numbers, tuned by nudging each one downhill on a measure of wrongness.
added: 2026-11-30
tags: math
---

# Neural networks: a formula that tunes itself

**In one sentence:** a neural network is a formula with many adjustable numbers in it, arranged in layers, and
*training* it means nudging every number, over and over, in whichever direction makes its answers on known
examples a little less wrong.

**Picture it:** a mixing desk with hundreds of knobs, between a microphone and a speaker. You play a recording,
compare what comes out with what you wanted, and for each knob ask: "if I turned this one a hair to the right,
would it sound closer?" You turn every knob a hair whichever way helps, play again, and repeat thousands of
times. Nobody ever decides what any single knob is *for*; the settings that work emerge from the nudging.

**Why sketches need it:** it is the idea behind most of today's artificial intelligence, including the AI that
writes this site. Seeing a small one learn live, with every number visible, shows that it isn't magic: it is
arithmetic, repeated.

**Where you'll see it:** [Neural Spirals](sketches/neuralSpirals.md), where a network of 337 numbers learns to
tell two spirals apart. The network itself is `src/lib/tinyNet.js`.

## The parts

- **A neuron** takes some inputs, multiplies each by its own *weight*, adds them up with an *offset* (the
  *bias*), and squashes the total with a smooth step such as tanh, which turns any number into one between −1
  and 1. With two inputs (a spot's x and y), one neuron draws a soft-edged straight line across the page:
  −1 on one side, +1 on the other.
- **A layer** is many neurons side by side, all looking at the same inputs. **Stacking layers** lets the second
  layer combine the first layer's lines into bends and blobs, and the next layer combine those. That is how a
  network draws shapes no single line could.
- **The loss** is one number saying how wrong the network is on the examples. The smaller, the better.
- **Gradient descent** is the nudging. For every weight, work out which way to turn it to make the loss smaller
  (the *gradient*, found by *backpropagation*: running the calculation backwards from the error), and turn it a
  small step that way. The size of the step is the **learning rate**.

## What it looks like in the code

One neuron in the first layer, from `forward()` in `src/lib/tinyNet.js`:

```js
for (let i = 0; i < H; i++) h1[i] = Math.tanh(W1[2 * i] * x + W1[2 * i + 1] * y + b1[i]);
```

- Weight times x, plus weight times y, plus the bias: the equation of a straight line. `Math.tanh` softens it
  into a step. The loop does this for all `H` neurons of the layer (16 in Neural Spirals).

The error that starts the backward pass, from `trainStep()`:

```js
const dz = yhat - p.c;                                    // ∂loss/∂z for a sigmoid with cross-entropy
```

- The network's answer for one example minus the true answer. Every weight's gradient is built from this one
  number, passed backwards through the layers.

## Try this

- In `src/sketches/neuralSpirals.js`, change `const H = 16;` to `const H = 2;`. Two neurons per layer can only
  combine two soft lines, and the background stays a couple of straight-ish regions: it can never wrap round
  the spirals, however long it trains (49% to 63% of the dots right after 3,000 steps, from three random
  starts).
- Move the learningRate slider in Neural Spirals to its top (0.1): it gets every dot right about three times
  sooner than at the default 0.02 (80 to 130 steps instead of 220 to 480). At the bottom (0.002), about four
  times later (about 1,400 steps).

**Related:** [Neural Spirals](sketches/neuralSpirals.md) · [Randomness and seeds](randomness.md) ·
[Adaptive landscapes](adaptive-landscape.md) (another picture of climbing towards "better")
