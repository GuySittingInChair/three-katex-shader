---
summary: A neural network is a big formula full of adjustable numbers, tuned by nudging each one downhill on a measure of wrongness; worked by hand on a three-number network, with backpropagation derived and checked, Adam explained, and measured training runs of the 337-number network in Neural Spirals.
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

**How this page is laid out:** in levels, each one deeper; stop wherever you like. Level 1 is the parts, and a
network small enough to run by hand: one example, forwards and backwards, one nudge. Level 2 is the maths:
where every line of the backward pass comes from, and what Adam adds. Level 3 is measurements of the real
337-number network training on the spirals. Level 4 is every constant. Every number was worked out by running
code (`tinyNet.js` itself where possible), and `tests/neuralNetworks.test.mjs` checks them again on every change.

## Level 1: the parts, and one nudge by hand

### The parts

- **A neuron** takes some inputs, multiplies each by its own *weight*, adds them up with an *offset* (the
  *bias*), and squashes the total with a smooth step such as tanh, which turns any number into one between −1
  and 1. With two inputs (a spot's x and y), one neuron draws a soft-edged straight line across the page:
  −1 on one side, +1 on the other. Worked: weights 1.5 and −2, bias 0.25, at the spot (0.5, −0.2): 1.5 × 0.5 +
  (−2) × (−0.2) + 0.25 = 1.4, and tanh(1.4) = 0.8854: fairly firmly on the +1 side.
- **A layer** is many neurons side by side, all looking at the same inputs. **Stacking layers** lets the second
  layer combine the first layer's lines into bends and blobs, and the next layer combine those. That is how a
  network draws shapes no single line could.
- **The output** is squashed once more, by the *sigmoid* σ(z) = 1 ÷ (1 + e^−z), into a number between 0 and 1:
  how sure the network is that the answer is "yes" (in Neural Spirals: "this spot is blue").
- **The loss** is one number saying how wrong the network is on the examples. For a yes/no answer it is the
  *cross-entropy*: −ln(ŷ) when the true answer is yes, −ln(1 − ŷ) when it is no, where ŷ ("y-hat") is the
  network's answer. It is 0 for a confident right answer and grows without limit for a confident wrong one.
- **Gradient descent** is the nudging. For every weight, work out which way to turn it to make the loss smaller
  (the *gradient*, found by *backpropagation*: running the calculation backwards from the error), and turn it a
  small step that way. The size of the step is the **learning rate**.

### A network small enough to run by hand

One input x, one hidden neuron, one output: four adjustable numbers (w₁ and b₁ for the hidden neuron, w₂ and b₂
for the output). Start them at w₁ = 0.5, b₁ = 0, w₂ = −1, b₂ = 0.2. One example: x = 1, and the right answer is
yes (y = 1).

**Forwards:**

| Step | Formula | Value |
|---|---|---|
| hidden total | a = w₁ × x + b₁ = 0.5 × 1 + 0 | 0.5 |
| hidden neuron | h = tanh(a) | 0.4621 |
| output total | z = w₂ × h + b₂ = −1 × 0.4621 + 0.2 | −0.2621 |
| answer | ŷ = σ(z) | 0.4348 |
| loss | −ln(ŷ) | 0.8328 |

The network says 43% "yes" when the answer is yes: wrong-ish, loss 0.8328.

**Backwards** (each line reuses the one above; level 2 shows where each comes from):

| What | Formula | Value |
|---|---|---|
| error at the output | dz = ŷ − y = 0.4348 − 1 | −0.5652 |
| slope for w₂ | dz × h | −0.2612 |
| slope for b₂ | dz | −0.5652 |
| error reaching the hidden neuron | dh = dz × w₂ | 0.5652 |
| through tanh | da = dh × (1 − h²) = 0.5652 × 0.7864 | 0.4445 |
| slope for w₁ | da × x | 0.4445 |
| slope for b₁ | da | 0.4445 |

**The nudge.** Move each number against its slope, by a learning rate of 0.5: w₁ = 0.5 − 0.5 × 0.4445 = 0.2778,
b₁ = −0.2222, w₂ = −1 − 0.5 × (−0.2612) = −0.8694, b₂ = 0.4826. Run forwards again: ŷ = 0.6069, loss 0.4994. One
nudge took "43% yes" to "61% yes". After 5 nudges it says 84% (loss 0.1704); after 20, 95% (loss 0.049).

Notice w₁ went *down*. The hidden neuron feeds the output through a negative weight (w₂ = −1), so turning the hidden
neuron up would push the answer towards "no". Nobody told the network that; the backward pass worked it out, through
the minus sign in dh = dz × w₂.

## Level 2: why it works (the maths)

### The chain rule: how a nudge travels

Every slope in the backward table answers one question: "if this number changed by a tiny amount, how much would
the loss change?" The loss depends on w₁ only through a chain: w₁ changes a, a changes h, h changes z, z changes ŷ,
ŷ changes the loss. The *chain rule* of [derivatives](derivative.md) says the overall rate is the product of the
rates along the chain. Backpropagation is that product, computed from the loss end backwards, so that each link's
rate is computed once and shared by everything upstream of it. That sharing is why training a network with millions
of weights costs only about twice as much as running it.

### The links

- **Sigmoid and cross-entropy together give ŷ − y.** The loss for a "yes" example is −ln σ(z). The rate of change of
  σ(z) is σ(z)(1 − σ(z)), so the rate of change of −ln σ(z) is −(1 − σ(z)) = ŷ − 1. For a "no" example the same
  working gives ŷ − 0. Both are ŷ − y: the network's answer minus the truth. That is the line
  `const dz = yhat - p.c;` in the code, and why this pairing of output squash and loss is the standard one: the
  complicated parts cancel.
- **A sum's rate.** z = w₂ × h + b₂ changes by h for each unit of w₂, by 1 for each unit of b₂, and by w₂ for each
  unit of h. So the slopes are dz × h, dz, and dz × w₂.
- **tanh's rate.** The rate of change of tanh(a) is 1 − tanh(a)², which is 1 − h²: available for free from the
  forward pass. It is near 1 when h is near 0, and near 0 when the neuron is saturated (h near ±1), which is why
  saturated neurons learn slowly.

### Checking it: the slope, measured directly

The backward pass can be checked without any calculus: nudge one weight up by 0.000001, run forwards, nudge it
down by the same, run forwards, and divide the change in loss by 0.000002. For the hand-worked network that gives
0.4445 for w₁ and −0.2612 for w₂: the same as the table. On the real 337-number network (seed 3, all 200 spiral
points), backpropagation and the direct measurement agree to six significant figures on every weight tried: for
example −0.00211129 for the first weight of the first layer, both ways. (The direct way needs two full runs over all
the data for *each* weight, 674 runs for one round of slopes; backpropagation gets all 337 in about the cost of two.)

### Adam: a step size for each weight

Plain gradient descent moves every weight by (learning rate) × (slope). `tinyNet.js` uses *Adam* (Diederik Kingma
and Jimmy Ba, 2014), which keeps two running averages per weight: **m**, the average slope (so the direction is
steadier than any single round's), and **v**, the average *squared* slope (how big the slopes have been). Each step
moves by learning rate × m ÷ √v. A weight whose slopes are consistently small still moves at about the learning
rate per step; a weight whose slopes jump around moves more cautiously.

Both averages start at 0, which would make the first steps far too small, so each is divided by a correction
(1 − 0.9^t and 1 − 0.999^t at step t). At the first step, with a slope of 0.3: m = 0.1 × 0.3 = 0.03, corrected to
0.03 ÷ 0.1 = 0.3; v = 0.001 × 0.09 = 0.00009, corrected to 0.09; the step is the learning rate × 0.3 ÷ √0.09 =
exactly 1 learning rate. Adam's first step moves every weight by the learning rate, whatever the size of its slope.

## Level 3: measured on Neural Spirals

The network: 2 inputs → 16 neurons → 16 neurons → 1 output, which is 2 × 16 + 16 (first layer) + 16 × 16 + 16
(second) + 16 + 1 (output) = 337 adjustable numbers. The data: 200 points on two interleaved spirals, 100 each.
The sketch starts each 50-second episode from new random numbers (seeds 11, 12, 13, …) and trains 20 steps a
second at learning rate 0.02.

### Five episodes

| Starting seed | Loss after 1 step | after 100 | after 300 | after 1,000 | All 200 right from step |
|---|---|---|---|---|---|
| 11 | 0.682 | 0.615 | 0.061 | 0.002 | 334 |
| 12 | 0.711 | 0.644 | 0.374 | 0.003 | 480 |
| 13 | 0.722 | 0.609 | 0.017 | 0.001 | 219 |
| 14 | 0.666 | 0.538 | 0.092 | 0.002 | 388 |
| 15 | 0.693 | 0.594 | 0.05 | 0.002 | 322 |

What to read from it:

- **The start is a coin toss.** A random network answers close to 50% everywhere, and the loss of a 50% answer is
  ln 2 = 0.693. The first-step losses sit around it.
- **Then a long plateau, then a plunge.** For the first hundred steps the loss barely moves (the network finds the
  big swirl but the two arms stay tangled); then it finds a way to bend its boundary round the arms and the loss
  falls fast: by step 300 four of the five episodes are down from about 0.6 to between 0.017 and 0.092. Episode 12
  found the way later (0.374 at step 300).
- **Every episode gets there,** between step 219 and 480: 11 to 24 seconds into its 50.

### Points it never saw

A second set of 200 spiral points, made with different random jitter, that the network was never trained on: each
of the five trained networks (after 1,000 steps) gets all 200 right. It learned the spirals, not a list of points.

### What the size and the step size do

- **Two neurons per layer instead of 16** (three starting seeds, 3,000 steps each): 48.5% to 63% right, never
  better. Two soft lines can't wrap round a spiral.
- **The learning rate** (five seeds each): at 0.1, every point right after 77 to 133 steps; at the default 0.02,
  219 to 480; at 0.002, 1,009 to 1,440.

### The cost

One answer from the network is 2 × 16 + 16 × 16 + 16 = 304 multiplications. A training step runs forwards and
backwards over all 200 points. The background picture asks the network about 72 × 72 = 5,184 spots, about 1.6
million multiplications each time it is redrawn: easy work for a computer, and the reason "every number visible"
is possible here and not for networks with billions of weights.

## Level 4: the code, every constant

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

- The network's answer for one example minus the true answer: the ŷ − y of level 2. Every weight's gradient is
  built from this one number, passed backwards through the layers.

```js
  const init = (n, fanIn) => Float64Array.from({ length: n }, () => (r() * 2 - 1) * Math.sqrt(3 / fanIn));   // Xavier-style start
```

- The starting weights: random, evenly spread between −√(3/fanIn) and +√(3/fanIn), where fanIn is how many inputs
  the neuron has (2 for the first layer, 16 for the others). That spread makes each neuron's starting total about
  as big as one of its inputs, so tanh starts in its responsive middle, neither flat nor saturated.

```js
  const B1 = 0.9, B2 = 0.999, n = points.length;
```

- Adam's two memories: m forgets 10% per step (it reflects the last ten or so steps), v forgets 0.1% (about the last
  thousand). These are the values Kingma and Ba recommend, and the usual ones.

```js
    loss -= p.c ? Math.log(yhat + 1e-12) : Math.log(1 - yhat + 1e-12);
```

- The cross-entropy loss. The tiny 1e-12 stops it taking the logarithm of exactly 0 (minus infinity) when the
  network is perfectly, wrongly sure.

In `src/sketches/neuralSpirals.js`:

```js
const H = 16;                 // neurons in each hidden layer
const RATE = 20;              // training steps a second
const EPISODE = 50;           // seconds before starting again
const GRID = 72;              // the background is worked out on a 72 × 72 grid
```

- 16 neurons per layer: enough to wrap the spirals reliably (two are not, level 3). 20 steps a second over 50
  seconds is 1,000 steps per episode, two to four and a half times what it needs, so each episode ends with a few quiet seconds
  of "all right". The 72 × 72 background is coarse enough to redraw smoothly, fine enough to show the boundary.

## Try this

- In `src/sketches/neuralSpirals.js`, change `const H = 16;` to `const H = 2;`. Two neurons per layer can only
  combine two soft lines, and the background stays a couple of straight-ish regions: it can never wrap round
  the spirals, however long it trains (48.5% to 63% of the dots right after 3,000 steps, from three random
  starts).
- Move the learningRate slider in Neural Spirals to its top (0.1): it gets every dot right about three times
  sooner than at the default 0.02 (77 to 133 steps instead of 219 to 480). At the bottom (0.002), about four
  times later (1,009 to 1,440 steps).
- Watch the loss number in the panel during an episode: flat near 0.6 for a few seconds, then a plunge. That plunge
  is the boundary finding its way round the arms.

**Related:** [Neural Spirals](sketches/neuralSpirals.md) · [Derivatives](derivative.md) · [Randomness and
seeds](randomness.md) · [Adaptive landscapes](adaptive-landscape.md) (another picture of climbing towards "better")
· [Reinforcement learning](reinforcement-learning.md)
