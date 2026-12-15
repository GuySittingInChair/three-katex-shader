---
summary: A stool built to the Bristol scale, with corn in it, watched as it leaves; its firmness decides whether it tears, slumps or stands, and an MLG aimbot can shoot the corn out for blocky chickens to eat.
added: 2026-12-15
---

# Bristol Specimen: in plain English

File: `src/sketches/bristolSpecimen.js` (the aimbot is in `src/lib/bristolMlg.js`, the splatter in
`src/lib/bristolMess.js`, the chickens in `src/lib/blockChicken.js`) · Mode: 3d · Category: Biology

**What you see:** a lifelike stool comes out of a point above a floor, hangs, maybe tears off in pieces, and
lands. Yellow sweet-corn kernels sit in it. Once it has landed you can tap a kernel to look at it and tap it
again to pull it out, tap the stool itself for a microscope view of the bacteria in it, cut it open with a
knife, and colour it by temperature as it cools. An equation panel keeps track of its volume, mass, density,
bacteria count, firmness and temperature. Leave it alone for 10 seconds and it starts examining itself.

There is also a joke button, **MLG aimbot**. It hands the corn over to a game-style "aimbot": a red crosshair
snaps onto each kernel and shoots it out, with hitmarkers, floating meme words, a kill feed and a score. Every
third shot the camera spins all the way round first ("360 NO SCOPE"). Each shot blows a crater in the stool and
sprays what was in it across the floor: soft stool splats flat, firm stool bounces. Then little blocky chickens
wander in, walk round the stool to the kernels that landed, and peck them up. When the last kernel is out,
"GG EZ" appears and pixel sunglasses drop onto the specimen. Once the chickens have eaten everything, a fresh
specimen is made.

**The idea behind it:** the Bristol Stool Form Scale (Lewis and Heaton, 1997) sorts stools into seven types,
from hard separate lumps (type 1) to liquid (type 7). Doctors use it because the type tracks how long food took
to pass through. The sketch builds types 1 to 5, the ones that still have a shape.

The real question the sketch asks is *why* the types look different, and its answer is one number: firmness.
Think of toothpaste. Squeeze a little out and it holds its shape; squeeze out a long ribbon and hold it up, and
at some length it snaps under its own weight. The stress a soft solid can take before it starts to flow is its
**yield stress**. Wetter stool has a far lower yield stress, and that single number decides three things:

- how long a piece can hang before its own weight tears it off;
- how tall a pile can stand before it slumps;
- whether a piece topples stiffly like a rod or folds over and stays folded.

**Where the data comes from:** no live data. The numbers come from published studies, each named in the
file's opening comment:

- The shapes follow the Bristol scale (Lewis & Heaton, *Scandinavian Journal of Gastroenterology*, 1997).
- Stools float because of gas, not fat (Levitt & Duane, *New England Journal of Medicine*, 1972).
- About 0.9 × 10¹¹ bacteria live in each gram (Sender, Fuchs & Milo, *PLoS Biology*, 2016).
- Most mammals take 12 ± 7 seconds to do it, whatever their size (Yang et al., *Soft Matter*, 2017).

The water content of each type, and how firmness falls with water, are the sketch's own model, and it says so:
in the instruments panel each measurement is tagged SIM (simulated), MODEL (an assumption) or REF (from the
literature).

**How it's built:**

- A 3D scene with a camera you can turn, zoom and pan: [Camera and controls](../camera-and-controls.md).
- The stool is one mesh, a skin of triangles, shaped and painted in code:
  [Meshes, geometry and materials](../mesh-geometry-material.md) and [Shaders](../shaders.md).
- Its lumpy, cracked surface comes from noise: [Noise](../noise.md). A seed (a starting number for the
  random numbers) makes each specimen repeatable: [Randomness](../randomness.md).
- The exit is simulated once, then played back: [Simulation](../simulation.md).
- The sliders are [Params](../params.md), and the live equation is [Motion and LaTeX](../motion-and-latex.md).
- The work happens in three places, `setup`, `update` and `dispose`: [The frame loop](../frame-loop.md).
- The aimbot's sounds follow the site's sound rule: [Sketch sound](../sketch-sound.md).
- The aimbot, splatter and chicken files are written in [Plain Steps](../plain-steps.md): every line of code
  has a plain-English line above it.

## A tour of the file

**Firmness from water.** Near the top, the file sets the assumed water content of each type:

```js
const WATER = [0.66, 0.7, 0.73, 0.76, 0.8]; // assumed water fraction, types 1–5
```

So type 1 is 66% water and type 5 is 80%. Then one line turns water into yield stress:

```js
const yieldStress = (water) => TAU_REF * Math.exp(-(water - W_REF) / W_SCALE); // Pa
```

In words: start at 1,500 pascals (`TAU_REF`) for stool that is 76% water (`W_REF`). For every 1.5% more water
(`W_SCALE = 0.015`), divide the firmness by e, about 2.7. For every 1.5% less water, multiply it by 2.7. That
is a steep curve: going from type 4 (76%) to type 5 (80%) is 4% more water, about 2.7 steps of 1.5%, so the
firmness drops about fourteenfold, from 1,500 Pa to about 104 Pa. If you changed `W_SCALE` to `0.03`, the
curve would be half as steep and the five types would look much more alike.

**Tearing and slumping.** The exit simulation, `bakeExit`, turns firmness into two lengths:

```js
const Lbreak = (Math.sqrt(3) * tauC) / rhoG;
const hmax = (2 * tauC) / rhoG;
```

`tauC` is the yield stress (converted to the file's centimetre units), and `rhoG` is density times gravity,
which says how heavy each centimetre of height is. The first line says: a hanging piece tears once its own
weight stretches it past its yield stress. The √3 comes from how stretching relates to the shear that makes a
soft solid flow. The second line says: a pile can't stand taller than twice its yield stress divided by its
weight per centimetre of height. Taller than that, the bottom gives way and it slumps.

**Volume, from the skin alone.** To measure the volume, the file adds up a small amount for every triangle of
the skin:

```js
v += a.dot(b.clone().cross(c)) / 6;
```

Each triangle, joined to the centre of the scene, makes a thin pyramid. That line works out the pyramid's
volume. Pyramids on the far side of the centre count as negative, so when every triangle is added, the
pieces outside the shape cancel out and what's left is exactly the volume inside. (This is the divergence
theorem, the "V = ⅓∮" row in the equation.) The holes left by pulled kernels are part of the skin, so
they are counted too.

**Pulling a kernel.** Tapping a kernel twice calls `pluck`:

```js
k.state = 'tug';
```

From then on, `update` moves the kernel through its states: a tug, a short flight, then it settles on the
floor. The socket it sat in stays in the stool, because the socket was carved into the skin when the specimen
was made.

**The autopilot.** When nobody has touched anything for 10 seconds:

```js
const idle = w.clock - w.lastUser > IDLE;
```

the sketch flies to a random kernel, pulls it out, steps back, and once all the corn is gone (or it has gone
cold) makes a fresh specimen.

**The MLG aimbot.** The button and the matching action both call `mlg.toggle()`. Every frame, the sketch
first decides whether the aimbot may shoot, then keeps the autopilot out of the way:

```js
w.mlgReady = P.rise >= 30 && !play.paused && !w.fly;
if (state.mlg.isOn()) w.lastUser = w.clock;
state.mlg.update(dt);
```

The first line says the aimbot may shoot only after the specimen has landed, while playback isn't paused and
the camera isn't mid-flight. The second tells the autopilot "someone is busy here", so the two don't fight
over the corn.

Inside `src/lib/bristolMlg.js`, the aimbot cycles through four phases: *hunt* (pick the kernel nearest the
crosshair), *spin* (sometimes), *snap* and *fire*. Which shots get a spin is decided by one line:

```js
m.spun = m.shots % 3 === 0;
```

`%` gives the remainder after dividing, so this is true on shots 3, 6, 9 and so on: every third shot. Change
`3` to `1` and it spins before every shot.

The spin turns the camera's position round the vertical axis through the specimen, a sliver more each frame,
so its distance never changes. The snap slides the crosshair from where it was to the kernel using an
"ease out back" curve (Robert Penner's easing equations, 2001):

```js
const e = 1 + 2.70158 * (u - 1) ** 3 + 1.70158 * (u - 1) ** 2;
```

`u` runs from 0 to 1 over the 0.14-second snap. Most smooth moves stop exactly on target. This curve goes
about 10% past the kernel (it peaks at 1.100, a little over halfway through the snap, 0.081 s in) and then
settles back. The overshoot is what makes it look like a twitchy aimbot instead of a polite animation.

To know where a kernel is *on the screen*, the file projects its 3D position through the camera, the same sum
the sketch uses to place its labels. That's also why the badge says "WALLHACK: ON": the aimbot aims at
kernels even when they are hidden behind the stool, since projection doesn't care what's in the way.

Firing uses the sketch's own `pluck`, so every kernel it shoots really is pulled out, and the equation panel's
corn count drops. The score is:

```js
m.score += 100 * m.combo * (m.spun ? 2 : 1);
```

100 points a kernel, times the combo (how many kills in a row, each less than 1.5 seconds after the last),
doubled for a 360.

The sounds (a sniper crack, the hitmarker tick and an air horn) are made in code from tones and noise, with no
sound files. Like every sketch sound on the site, they stay silent unless the **Sound** button is on:

```js
if (!isSoundOn() || Tone.getContext().state !== 'running') {
```

That's why the Bristol Specimen now shows a Sound button. The aimbot is the only thing in it that makes a
noise.

**The mess a shot makes.** `src/lib/bristolMess.js` runs when the aimbot fires. First it dents the stool's
skin round the kernel: every corner of the skin within 1.6 cm of the hit is pushed inward, by up to 1.0 cm at
the middle and less towards the rim, so the dent is bowl-shaped. Then it works out how much stool that removed:

```js
return 0.5 * Math.PI * CRATER_R * CRATER_R * CRATER_D;
```

That is the volume of a bowl-shaped dent (a paraboloid, as Archimedes worked out): half of π × radius² ×
depth, about 4.02 cm³ here. The lumps that fly out are given random sizes, many small and a few big, then all
scaled together so they add up to exactly that volume:

```js
const k = Math.cbrt(volume / total);
```

`Math.cbrt` is the cube root. Volume goes as size cubed, so to make the total volume `volume / total` times
bigger, every lump's size is scaled by the cube root of that. No stool is invented or lost.

Each lump flies under gravity and air drag. When it hits the floor, the file asks one question: did it land
hard enough to make the stool flow? The landing's energy, per cubic centimetre of lump, is ½ × density ×
speed². If that's less than the yield stress, the lump stays solid and bounces (keeping 35% of its downward
speed), then rolls to a stop. If it's more, the lump flows and sticks. The extra energy is used up squashing
it, so the harder it lands, the flatter it ends up:

```js
const strain = energy / tau;
```

```js
const h = Math.max(0.15 * d, Math.min(d * Math.exp(-strain), hmax));
```

In words: the lump's new height is its size shrunk by e to the power of minus the strain. Twice the strain
means it ends up e (2.7) times flatter. It can be no taller than the pile limit from the tour above, and no
thinner than 15% of its size, because stool is sticky and holds together. As it flattens, it spreads sideways
so its volume stays the same, and it stretches out along the way it was sliding. This is a simple model of
how a soft solid splats, and the file says so. What it gets right is the trend: wetter stool splats at lower
speeds and ends up thinner. `tests/bristolMess.test.mjs` checks that.

**The chickens.** `src/lib/blockChicken.js` builds each chicken out of boxes: a body, a head with a beak,
a wattle and two one-pixel eyes, two wings and two legs. Each box turns about its own joint, the way a puppet's
limbs do. The feathers are tiny 8 × 8 pictures with lighter and darker specks, kept blocky when enlarged, which
gives the pixel-art look. One "pixel" of the model is

```js
const PX = 0.4;
```

centimetres, so the 16-pixel-tall chicken stands about 6.4 cm, about as tall as a chick a couple of weeks
old. Change it to `0.8` and the chickens come in twice as tall, about 12.8 cm.

A chicken arrives from 60 cm away whenever a kernel is lying on the floor that no chicken has claimed, up to 4
at a time. Each walks to the nearest free kernel, turning at most 5 radians a second. It steers outward and
round when it gets near the stool, and away from any other chicken closer than 5 cm. Its legs swing, and its
head drifts back and then snaps forward once a step, the head-bob real birds use to keep their view steady.
Close enough, it pecks three times, and on the second peck the kernel is gone:

```js
h.k.state = 'eaten';
```

When there's nothing left to eat, the chickens walk away from the stool and disappear 75 cm out. The aimbot's
celebration waits for them:

```js
if ((m.t >= GG_S && !flock.busy(w.kernels || [])) || m.t >= GG_MAX) {
```

That means: move on to a fresh specimen once 4 seconds have passed *and* no kernel is left lying on the floor,
or after 30 seconds whatever happens, so one stuck chicken can't hold up the show.

## Numbers worth knowing

With the default 3% gas, the stool's density is 1.07 × (1 − 0.03) = 1.038 g/cm³, so it sinks. Above about
6.5% gas it would float.

Firmness, tear length and the tallest pile for each type (default water, default gas):

| Type | Water | Yield stress | Tears when hanging past | Tallest pile |
|---|---|---|---|---|
| 1 | 66% | about 1.18 million Pa | about 200 m | about 230 m |
| 2 | 70% | about 82,000 Pa | about 14 m | about 16 m |
| 3 | 73% | about 11,000 Pa | about 1.9 m | about 2.2 m |
| 4 | 76% | 1,500 Pa | 25.5 cm | 29.5 cm |
| 5 | 80% | about 104 Pa | 1.8 cm | 2.0 cm |

So types 1 to 3 never tear from the default 15 cm drop height, type 4 tears only if more than 25.5 cm of it
hangs at once, and type 5 can't hang more than about the width of a thumb before a piece drops off. That
matches the scale's description of type 5, "soft blobs".

For the aimbot: one full camera turn takes 0.7 s, the crosshair snap 0.14 s, the pause after each shot 0.3 s,
and the celebration at least 4 s.

For the splatter: each shot's crater holds about 4.02 cm³ of stool. The landing speed at which a lump stops
bouncing and starts to splat is √(2 × yield stress ÷ density). For type 3 that is about 462 cm/s, faster
than almost any lump flies, so type 3 mostly bounces. For type 4 it is about 170 cm/s, so some lumps splat and
some bounce. For type 5 it is about 45 cm/s, so nearly every lump splats.

## Words on this page

- **Bristol Stool Form Scale**: a 7-type chart of stool shapes that doctors use to judge how long food took to
  pass through.
- **Yield stress**: how hard you must push a soft solid (toothpaste, mayonnaise, stool) before it starts to
  flow instead of holding its shape.
- **Mesh**: a 3D shape made of a skin of triangles. See [Meshes, geometry and materials](../mesh-geometry-material.md).
- **Divergence theorem**: a rule that lets you get the volume inside a closed skin by adding up something
  over the skin alone.
- **Seed**: the starting number for a run of random numbers. The same seed gives the same specimen. See
  [Randomness](../randomness.md).
- **Projection**: turning a 3D position into a 2D spot on the screen, the way a camera does. See
  [Camera and controls](../camera-and-controls.md).
- **Easing**: a curve that shapes a movement over time, such as starting slow, ending slow or overshooting.
- **Aimbot, hitmarker, 360 no scope**: video-game slang. An aimbot is a cheat that aims for you; a hitmarker is
  the little × that flashes when a shot lands; a 360 no scope is spinning all the way round before a shot,
  to show off.
- **Air drag**: the push of the air against something moving through it; it grows with the square of the speed.
- **Strain**: how much something has been squashed or stretched, compared with its size.
- **Plain Steps**: the site's way of writing code with an English line above every line. See
  [Plain Steps](../plain-steps.md).
