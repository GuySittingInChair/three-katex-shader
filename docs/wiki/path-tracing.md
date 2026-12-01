---
summary: How a computer finds the light in a scene by sending rays backwards from the camera and bouncing them at random, so shadows fill in and colours bleed; how that differs from classic ray tracing.
added: 2026-12-01
tags: math
---

# Path tracing: light that bounces

**In one sentence:** path tracing works out how bright each spot in a picture is by sending a ray of light
*backwards* from the camera, letting it bounce off the walls in random directions until it finds a lamp (or
gives up), and averaging the results of many such random journeys.

**Picture it:** you are standing in a room with one lamp and you want to know why a patch of floor in the shade
of a box is not completely dark. The honest answer is that light left the lamp, hit the ceiling, bounced onto the
red wall, bounced onto the floor, and ended up in your eye. Real light takes every possible route at once. A
computer cannot follow all of them, so it plays a game: drop a ball at the patch of floor and let it bounce
off the walls in random directions. Sometimes it lands on the lamp. Mostly it does not. Drop thousands of
balls and count how often, and how well, they land on the lamp, and you know how bright the patch is. Each
ball's journey is a **path**. The averaging is a [Monte Carlo](monte-carlo.md) estimate.

**Why sketches need it:** simple 3D drawing lights each surface only by the lamps it can see, so anything out
of a lamp's sight is pitch black, which looks wrong. In a real room, a shadow is never black: light bounces in
from the walls. A white floor next to a red wall has a red glow. Computer graphics calls light that arrives
after bouncing **indirect light**, light straight from a lamp **direct light**, and the lot together **global
illumination** (global because every surface in the scene lights every other, not only the lamps). Path tracing
gets all of it from one simple loop.

**Where you'll see it:** [Path Tracing in Flatland](sketches/pathTracingFlatland.md). Other lighting
pages: [Lights](lights.md) (the simple, direct-only kind used in most sketches).

## Ray tracing and path tracing: what is the difference?

**Ray tracing** is the broad name for any method that follows rays of light through a scene. **Path tracing**
is one kind of ray tracing, so the two words are not rivals. The difference is what the ray does when it hits
something.

- **Classic ray tracing** (Turner Whitted, 1980) sends a ray from the camera. At the first thing it hits, the
  program sends one extra ray toward each lamp ("is anything in the way? if not, the lamp lights this spot")
  and, if the surface is a mirror or glass, one reflected or bent ray. Light that has bounced off ordinary matt
  surfaces is not followed; the method stands in a constant "ambient" glow for it. So a spot out of the
  lamp's sight is lit by that made-up glow, or not at all.
- **Path tracing** (James Kajiya, 1986, in his paper *The Rendering Equation*) sends a ray from the camera,
  and at every hit picks **one random direction** to bounce in, again and again. One random path is a very noisy
  guess; the average of many is right. Because *every* hit is followed, indirect light comes out of the same
  loop as direct light, with no extra rules.

The sketch's last view shows the difference. Row 1 allows only **1 bounce**: each spot is lit only by what the
lamp can see. It has the lamp's glow, and the box's shadow and the right wall are *black*. That is the "direct
light only" look. Rows 2 to 16 allow more bounces, and the black fills in with light and the white floor
turns red near the red wall. That second look is what path tracing adds.

Path tracing is slow and noisy, but simple and correct. Many film studios render their images with path
tracers. Real-time games cannot afford many paths per pixel per frame, so they follow a few and clean up the
noise with a "denoiser".

## Words first

- **Albedo** is how much of the light that lands on a surface it sends back. The rest it soaks up. Albedo 0.75
  means it keeps 75% going and soaks up 25%. In the sketch, white walls are 0.75; on Earth, fresh snow is about 0.8 and the ocean about 0.06. A
  surface can have a different albedo for each colour of light: a red wall has a high albedo for red light and a
  low one for green and blue. That is what makes it look red.
- **Emission** is the light a thing gives out by itself. A lamp has emission. A wall does not.
- **Radiance** is the amount of light coming from a spot toward you, which is the brightness you see. A path
  tracer's job is to find the radiance for every pixel.
- A **matt** (or "diffuse") surface scatters light in every direction, like chalk or paper. A mirror sends it
  one way. Every wall in the sketch is matt.

## The room

The sketch's room is *flat*: it has only two dimensions, like the world in the 1884 novel *Flatland*. That lets
you see every ray on one page. The rules are the same as in three dimensions; only some formulas change
(the notes below say where). From `src/sketches/pathTracingFlatland.js`:

```js
const WHITE = [0.75, 0.75, 0.75], RED = [0.78, 0.12, 0.1], GREEN = [0.12, 0.6, 0.15];
export const LAMP_E = [10, 9.2, 7.5];
```

- Each list is `[red, green, blue]`. `WHITE` keeps 75% of every colour. `RED` keeps 78% of red light but
  only 12% of green and 10% of blue, so it sends back mostly red. `GREEN` is the reverse.
- `LAMP_E` is the lamp's emission: 10 units of red, 9.2 of green, 7.5 of blue, a warm white. A "unit" here is
  a size to compare brightnesses with. On this scale the average pixel that is not looking at the lamp (wall, floor
  or box) comes out at about 0.56, so the lamp is about 17 times brighter.

```js
seg(1, LAMP[0], 1, LAMP[1], [0, 0, 0], LAMP_E),
```

This makes the lamp: a straight wall piece (`seg`, a *segment*) at `x = 1`, from height `LAMP[0]` = 0.35 to
`LAMP[1]` = 0.85, with an albedo of `[0, 0, 0]` (it keeps none of the light that lands on it: any path
that finds the lamp ends there) and an emission of `LAMP_E`. The room runs from -1 to 1 both ways; the lamp is a
panel on the right wall, a quarter of the wall's height. A box stands on the floor, between x = 0.25 and 0.6,
tall enough to shade the floor to its left.

The room is loosely modelled on the **Cornell box**, a test room built at Cornell University in 1984 for
checking how well a program imitates real light: a red wall on one side, a green wall on the other, white
elsewhere, a lamp, and boxes. Ever since, scenes like it have been the usual "does the light bounce right?"
test. (The real box has its lamp in the ceiling; this one has it on the right wall, so that the box's shadow
falls where the camera can see it.)

## The camera

The camera is a pinhole close under the ceiling, looking down. Because the world is flat, its picture is only
one pixel tall: a row of 96 pixels. Each pixel looks along its own angle, sweeping from 80° to the left of
straight down to 80° to the right. Each pixel therefore covers 160° ÷ 96 = 1.67°, about three times the width
of the full Moon in the sky. Unrolled, the row shows the left wall, the floor and box, then the right wall and
the lamp, left to right.

```js
const a = (((i + u) / n) * 2 - 1) * CAMERA.fov;
return [Math.sin(a), -Math.cos(a)];
```

- `i` is the pixel number (0 to 95) and `n` is how many pixels there are (96). `u`, between 0 and 1, says where
  inside the pixel the ray goes (a random place, each time, so the average covers the whole pixel).
- `(i + u) / n` is how far along the row the ray is, from 0 (left) to 1 (right). Times 2 minus 1 turns that
  into -1 to 1. Times `CAMERA.fov` (80° written in radians, the angle unit most maths uses, 1.4 of them) gives the
  angle.
- `Math.sin(a)` is how far sideways the ray goes for each step it takes; `-Math.cos(a)` is how far down. At
  `a = 0` that is (0, -1), straight down. Change `80` to `40` in the `CAMERA` line and the pixels would cover
  only the floor and the lower half of the walls, each pixel half as wide (and the lamp, which is seen between 58° and 80°,
  would be out of sight).

## Following one path

A path starts at the camera and goes like this:

1. **Find what the ray hits.** The function `nearest` checks the ray against every wall and keeps the
   closest hit. Two lines do the sum, one for how far along the ray, one for how far along the wall:

```js
const t = (qx * ey - qy * ex) / den;
const u = (qx * dy - qy * dx) / den;
```

   (It solves a pair of equations: "where does the line along the ray cross the line along the wall?" The hit
   counts when `t` is positive, because the wall is in front of the ray, and `u` is between 0 and 1, because
   the crossing is on the wall piece, not the infinite line.)

2. **Pick up light, if it is the lamp.**

```js
if (s.emit) { r += tr * s.emit[0]; g += tg * s.emit[1]; b += tb * s.emit[2]; if (path) path.fate = 'lamp'; }
```

   If the wall has an `emit`, add its emission to the answer, multiplied by `tr`, `tg` and `tb`. These are the
   **weights**: how much of each colour the path has kept so far. They begin at 1 and shrink at every bounce. A
   path that found the lamp straight away counts the lamp in full. One that bounced twice first counts it at
   0.75 × 0.75 = 0.56.

3. **Stop if the path is long enough.**

```js
if (k >= maxBounces) break;
```

   `maxBounces` is the **bounces** slider. A bounce means leaving a wall for another one. 1 means "direct light
   only"; 16 is more than enough (see the numbers below).

4. **The wall soaks up some light.**

```js
tr *= s.alb[0]; tg *= s.alb[1]; tb *= s.alb[2];
```

   Each weight is multiplied by that wall's albedo for the colour. After one bounce off white, 0.75 is left
   (75%); after two, 0.5625 (56%); after three, 0.42 (42%). A bounce off the red wall multiplies the red weight
   by 0.78 but the green by only 0.12 and the blue by 0.10: a path that has touched red is mostly red.

5. **Maybe stop early (Russian roulette).**

```js
if (rand() >= Math.min(0.95, top)) { if (path) path.fate = 'died'; break; }
const q = Math.min(0.95, top); tr /= q; tg /= q; tb /= q;
```

   From the third wall a path meets onwards, a path whose weight has shrunk to `top` (the biggest of the three weights, say 0.42) is
   stopped at random with probability 1 − `top`, since a faint path is not worth following. If it survives
   (probability `top`, capped at 0.95), its weights are divided by that probability, brightening them to
   make up for the paths that were stopped. On average the answer is unchanged: stopping 58% of such
   paths and multiplying the weight of the other 42% by 2.4 (1 ÷ 0.42) gives the same total as following them all. This is called
   **Russian roulette**, the name coming from the deadly game with a revolver. Its only job is saving time: a
   path that could go on for ever is given a fair chance of ending.

6. **Bounce in a random direction.**

```js
const phi = cosineAngle(rand()), c = Math.cos(phi), sn = Math.sin(phi);
```

   `phi` is the new direction's angle away from the wall's *normal* (the line sticking straight out of the
   wall). It is not chosen evenly. From `cosineAngle`:

```js
export const cosineAngle = (u) => Math.asin(2 * u - 1);
```

   - `u` is a random number from 0 to 1. `2 * u - 1` stretches it to run from -1 to 1. `Math.asin` ("arcsine")
     turns that into an angle from -90° to +90°.
   - The effect is that rays leave more often near the normal than along the wall: half of them within 30° of
     the normal, and only about 13% within 30° of the wall's own line (1 − sin 60°). (The tests check this: the share within 30° of
     the normal is `sin 30° = 1/2`.) This matches how a matt wall actually scatters light, which is brightest
     straight out and fades toward the surface.
   - It also has a useful side effect. With directions picked in proportion to cos(angle), each bounce's weight is
     exactly the albedo, with no other factors. That is why step 4 is a plain multiplication.
   - Note for the curious: in three dimensions the same idea uses a different formula (the direction is
     chosen on a half-sphere, not along a half-circle), but it has the same effect.

7. **Repeat from step 1** from the new place, in the new direction.

The path ends when it finds the lamp, runs out of bounces, or loses the roulette. It brings back the lamp's
colour multiplied by the weights, or zero.

## The rendering equation, in words

In 1986, James Kajiya wrote down the problem every renderer solves. In words: *the light leaving a spot toward
you is the light the spot gives out itself, plus the light that arrives from every direction and gets
reflected your way, each direction counting for more when it hits the surface head-on.* As a formula, for this
flat room:

`light out = light emitted + (albedo ÷ 2) × (the total of light in × cos(angle), over every angle in)`

- "Light in" from a direction is the light *leaving* whatever the ray from that direction hits. So the formula
  contains itself: a wall's brightness depends on every other wall's brightness. That is why direct
  formulas are not enough, and why the sum has no end.
- The `cos(angle)` ("head-on counts more") is why the random directions are picked with the cosine rule above.
- The `÷ 2` makes the matt wall give back exactly its albedo in total. In three dimensions this divisor is π
  (3.14159…) for the same reason. (Half a circle of directions, the flat room's version, adds up to 2 once each
  is weighted by cos(angle); half a sphere, the real one, adds up to π.)

Path tracing solves this by the dice game of the [Monte Carlo method](monte-carlo.md): pick one direction at
random, follow it, and let the average of many such picks stand in for the total.

## The image

Each pixel is the average of many paths ([Monte Carlo](monte-carlo.md)). Then the numbers, which can be any
size (the lamp is 10, a wall is 0.5), have to become screen colours between 0 and 255:

```js
export const toneMap = (v, exposure) => Math.round(255 * (1 - Math.exp(-exposure * Math.max(0, v))) ** (1 / 2.2));
```

- `Math.max(0, v)` stops negative values. `Math.exp(-exposure * v)` shrinks from 1 toward 0 as the light `v`
  grows, so `1 - Math.exp(...)` rises from 0 toward 1 and levels off: very bright light is white, not an overflow.
- `** (1 / 2.2)` is **gamma**: screens show brightness unevenly, so pictures are stored to compensate. Without it
  a half-bright wall would look too dark.
- With the default exposure of 0.35, a light level of 1 becomes 146 out of 255; the lamp's 10 becomes 251.
  Raising **exposure** brightens everything, like opening a camera's shutter for longer.

## What this sketch leaves out

It is a teaching model. Real renderers work in three dimensions with a 2-D picture. They also handle mirrors,
glass and shiny paint, many lamps, and textures. They help the dice along: instead of waiting for a random path
to find a small lamp by luck, they aim a ray at the lamp on purpose at every bounce (called *next-event
estimation*, which makes the picture far less noisy). They also use a "denoiser" to clean up leftover grain.
None of that changes the basic idea shown here.

## What it looks like in the code

The loop of seven steps above is the function `radiance` in `src/sketches/pathTracingFlatland.js`, the quoted
lines being its core. `pixel` calls it many times for one pixel and averages (quoted on the [Monte
Carlo](monte-carlo.md) page); `row` does that for every pixel of the picture.

## Try this

- **show: one path.** Watch a single ray leave the camera. A line gets fainter at every bounce, the amount
  being the share of light left. When it finds the lamp the lamp flashes and the gold bar on the chart is
  how much that path brought back. Most paths find nothing: grey bars with no height.
- **show: more bounces.** Row 1 (direct light only) against row 16: black patches fill in, and the floor by the
  red wall turns red. Between 6 and 16 bounces the picture hardly changes (0.548 to 0.561, about 2%). Direct light
  makes up only 42% of what the walls show at 16 bounces: the other 58% is bounced light.
- Set **bounces** to 1 while **show** is on one path. A path now stops after its first wall, so only a path
  that lands on the lamp with its very first bounce counts. For the shadow pixel the lamp is out of sight, so
  none do: every bar is flat.
- Move **exposure** up to 1 to see the dim parts of the picture, or down to 0.1 to see only the brightest.

## Related

- [Monte Carlo: finding answers by averaging random tries](monte-carlo.md)
- [Drawing in 3D 4: lights](lights.md): the direct-only lights used in most sketches.
- [Random numbers, and seeds that make them repeatable](randomness.md)
- [Path Tracing in Flatland: in plain English](sketches/pathTracingFlatland.md)
- To read more: Peter Shirley's free book *Ray Tracing in One Weekend* (raytracing.github.io), and the free book
  *Physically Based Rendering* (pbr-book.org).

## Words on this page

[path tracing](glossary.md#path-tracing) · [ray tracing](glossary.md#ray-tracing) ·
[global illumination](glossary.md#global-illumination) · [direct light](glossary.md#direct-light) ·
[indirect light](glossary.md#indirect-light) · [albedo](glossary.md#albedo) ·
[radiance](glossary.md#radiance) · [matt surface](glossary.md#matt-surface) ·
[rendering equation](glossary.md#rendering-equation) · [Russian roulette](glossary.md#russian-roulette) ·
[Cornell box](glossary.md#cornell-box) · [gamma](glossary.md#gamma) · [normal](glossary.md#normal)
