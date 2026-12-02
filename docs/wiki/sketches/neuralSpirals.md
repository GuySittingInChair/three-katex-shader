---
summary: A neural network with 337 adjustable numbers learning, live, to tell two interleaved spirals apart.
added: 2026-11-30
---

# Neural Spirals: in plain English

File: `src/sketches/neuralSpirals.js` (the network itself is in `src/lib/tinyNet.js`) · Mode: 3d (drawn on the
[2D stage](../stage-2d.md)) · Category: Machine Learning

**What you see:** a square with two spirals of dots wound into each other, orange and blue. Behind them the
square is coloured too: orange where the network currently says "orange", blue where it says "blue", darker
where it is unsure. At first the background is a vague blur cut by one or two straight-ish edges. Over the next
half minute the edge bends, curls round, and wraps itself between the two spirals until every dot sits on its
own colour. A yellow line underneath, the *loss*, falls as it learns. Every 50 seconds it forgets everything
and starts again.

**The idea behind it:** a [neural network](../neural-networks.md) is a big formula full of adjustable numbers
(here 337 of them), tuned until it gives the right answers on examples. This one takes a spot (x, y) and
answers a number between 0 and 1: near 1 means "orange", near 0 "blue".

Two interleaved spirals are a classic test (Lang and Witbrock, 1988), because no straight line can split them.
The network gets around that with layers. The first layer draws 16 soft-edged lines across the square; the
second layer mixes those into 16 bent shapes; the output mixes those again. Each layer bends the previous
layer's answer a bit more.

The tuning is *gradient descent*. The loss measures how wrong the network is on all 200 dots. For every one of
the 337 numbers, the network works out which way to nudge it to make the loss a little smaller (that "which
way" is the gradient, found by *backpropagation*: running the calculation backwards from the answer), and
nudges it. Twenty nudges a second; nobody ever tells it what a spiral is.

**Where the data comes from:** made up: 100 dots along each spiral, with a little random wobble.

**How it's built:**
- `src/lib/tinyNet.js` is the whole network, written out by hand with no machine-learning library: the forward
  pass (an answer), the backward pass (the gradient) and the update.
- The update uses *Adam* (Kingma and Ba, 2014), a popular recipe that gives each number its own step size,
  based on how steady its gradient has been.
- The background is the network's answer at 72 × 72 spots, worked out every frame and smoothed up to the
  square's size.
- The learning rate slider (η) sets how big the nudges are.

## The equation

- **ŷ = σ(…):** the network. x is the spot, W₁ and b₁ the first layer's numbers, W₂ and b₂ the second's, w₃ and
  b₃ the output's. tanh squashes any number into −1 to 1 (it is what makes the lines "soft"), and σ, the
  [sigmoid](../glossary.md#sigmoid), squashes the final number into 0 to 1.
- **L:** the loss, the *cross-entropy*: it punishes confident wrong answers hardest. Guessing 0.5 everywhere
  scores 0.693.
- **W ← W − η ∂L/∂W:** the nudge. ∂L/∂W says how the loss changes when W changes; stepping against it lowers
  the loss.
- **step, L, % right:** how many nudges so far, the loss now, and the share of the 200 dots on the right colour.

## A tour of the file

The first layer, in `forward()` in `src/lib/tinyNet.js`:

```js
for (let i = 0; i < H; i++) h1[i] = Math.tanh(W1[2 * i] * x + W1[2 * i + 1] * y + b1[i]);
```

- Each of the 16 neurons takes a weighted sum of x and y plus its own offset, which is the recipe for a straight
  line across the square, and `tanh` turns it into a soft step: −1 on one side, +1 on the other.

The most important line of the backward pass:

```js
const dz = yhat - p.c;                                    // ∂loss/∂z for a sigmoid with cross-entropy
```

- How wrong the answer was for this dot: the guess minus the truth (1 for orange, 0 for blue). With a sigmoid
  and cross-entropy, the gradient at the output comes out that simple. Every other gradient is this number
  passed backwards through the layers.

The Adam step:

```js
w[i] -= (lr * (m[i] / (1 - B1 ** net.t))) / (Math.sqrt(v[i] / (1 - B2 ** net.t)) + 1e-8);
```

- `m[i]` is a running average of this number's gradient (which way to go) and `v[i]` a running average of its
  square (how big and jumpy the gradient is). Dividing one by the square root of the other makes the step
  roughly the same size for every number, scaled by the learning rate `lr`.

Keeping up with the clock, in `neuralSpirals.js`:

```js
for (let n = 0; state.done < m.steps && n < 40; n++, state.done++) state.losses.push(trainStep(state.net, POINTS, lr));
```

- The clock says how many steps should have happened (20 a second); the loop catches up, but never more than 40
  in one frame, so a slow computer slows the learning instead of freezing.

## Numbers worth knowing

Measured by running `src/lib/tinyNet.js` in Node:

- **337:** the adjustable numbers: 2 × 16 + 16 in the first layer, 16 × 16 + 16 in the second, 16 + 1 at the
  output.
- **220 to 480 steps:** when it first gets all 200 dots right, from three different random starts (11 to 24
  seconds at 20 steps a second). One run is 1,000 steps.
- **0.693 → 0.003:** the loss from guessing to done (0.693 is ln 2, the loss of answering 0.5 everywhere).
- **0.5 milliseconds:** one training step on all 200 dots, on an ordinary laptop.

**Try this:** move the **learningRate** slider. At **0.1** the network gets every dot right in 77 to 123 steps
(4 to 7 seconds). At **0.002** it needs about 1,400 steps, more than a whole
50-second run, so it never quite finishes before forgetting. Or change `const H = 16;` to `const H = 4;`: with 4
neurons per layer it struggles, still at 96 to 99.5% after 3,000 steps. (All measured with the sketch's own code,
three random starts each.)

**Words on this page:** [neural network](../glossary.md#neural-network), [gradient
descent](../glossary.md#gradient-descent), [loss](../glossary.md#loss), [learning rate](../glossary.md#learning-rate),
[sigmoid](../glossary.md#sigmoid), [decision boundary](../glossary.md#decision-boundary)
