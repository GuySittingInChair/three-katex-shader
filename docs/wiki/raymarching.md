---
summary: How a shader draws 3D shapes with no triangles at all, by walking each ray forward in safe steps measured by a distance formula; with the maths, the measured step counts and every constant of the Metaballs sketch.
added: 2026-12-02
tags: shaders, 3d, math
---

# Ray marching: 3D shapes drawn by a shader

**In one sentence:** ray marching draws a 3D scene by sending one imaginary line of sight (a *ray*) from the
eye through every pixel, and walking along it in steps, each as long as a formula says is safe, until it
reaches a surface.

**Picture it:** you are blindfolded in a dark room, holding a magic gadget that tells you one thing: how far
away the nearest wall is, in any direction. It says "3 metres". You don't know which way the wall is, but you
know you can walk 3 metres straight ahead without touching anything. You do, and ask again: "40 centimetres".
Walk 40 centimetres. "2 centimetres". When it says "almost nothing", you have arrived at a wall, and you know
exactly how far you walked to get there. That gadget is a *distance function*, and the walk is ray marching.

**Why sketches need it:** most 3D graphics are built from flat triangles (see [Mesh, geometry,
material](mesh-geometry-material.md)). Some shapes can't be made that way: a fractal with detail at every
size, blobs that melt into each other, a surface defined by an equation. Ray marching draws any shape for
which you can write "how far away is it?", and that is a much bigger family. It runs entirely inside one
[shader](shaders.md), once per pixel, on the graphics chip.

**Where you'll see it:** 13 sketches, among them Metaballs (`metaballs.js`, the example on this page), Menger
Sponge, Mandelbulb, Mandelbox, Kaleidoscopic IFS, Hydrogen Orbitals and Triply Periodic Surfaces.

**How this page is laid out:** in levels, each one deeper; stop wherever you like. Level 1 is how the walk
works, with a worked example. Level 2 is why it's safe and how blobs merge (the maths). Level 3 is the
measured cost: how many steps real pixels take. Level 4 is every constant in `metaballs.js`. Every number was
worked out by running the sketch's shader, translated line for line into JavaScript, and
`tests/raymarching.test.mjs` checks them again on every change.

## Level 1: how the walk works

### One ray per pixel

Picture the screen as a window. The eye (the *camera*) sits a little behind it. For each pixel, draw an
imaginary straight line from the eye through that pixel and on into the scene: that is the pixel's ray. The
pixel's colour is whatever the ray hits first. A screen 1,920 pixels wide and 1,080 tall has 2,073,600 rays,
walked again for every frame; the graphics chip walks thousands of them at the same moment.

### The distance function

The scene is described by one formula, called `map` in the sketch. Give it any point in space and it answers
with the distance from that point to the nearest surface. It is a *signed distance function* (SDF): "signed"
because the answer is positive outside a shape, zero on its surface and negative inside it.

The simplest one is a ball. The distance from a point to a ball's surface is the distance to its centre minus
its radius. A ball of radius 1 at the centre of the world, seen from a point 4 away: 4 − 1 = 3.

### The walk

1. Start at the eye, having walked 0.
2. Ask the distance function at the current point. Call the answer d.
3. If d is tiny (under 0.001), the ray has reached a surface: stop. The pixel shows that surface.
4. Otherwise walk d further along the ray.
5. If the walk has gone very far (past 12 units), the ray has missed everything: stop; the pixel shows the
   background. Also stop after 90 steps, whatever happens.
6. Go back to step 2.

### Four rays at one ball

A ball of radius 1 at the centre, the eye 4 away (where the sketch's camera sits). Each row is one ray; the
numbers are the distances the walk measured, one per step.

| Ray | Steps | Distances measured, step by step | Result |
|---|---|---|---|
| Straight at the centre | 2 | 3, 0 | hit, after walking 3 |
| A little to the side | 5 | 3, 0.089, 0.011, 0.001, 0 | hit, after walking 3.101 |
| Grazing the edge | 17 | 3, 0.31, 0.125, 0.067, 0.041, 0.027, 0.018, 0.013, … | hit, after walking 3.634 |
| Narrowly missing | 12 | 3, 0.447, 0.25, 0.199, 0.196, 0.224, 0.292, 0.431, … | missed: walked past 12 |

What to notice:

- **Straight at it**, the first answer (3) is exactly the gap, so one step lands on the surface and the second
  measurement says 0.
- **A little to the side**, the first step of 3 stops short (the ball's nearest point is not straight ahead),
  and a few quick small steps finish the job.
- **Grazing**, the ray passes the ball at a shallow angle. It comes within 0.97 of the centre, so it does touch
  the ball, but every measurement only sees the ball beside it, so the steps keep shrinking: 17 steps.
- **Narrowly missing**, the ray's closest pass is 1.193 from the centre, 0.193 outside the ball. The distances shrink
  towards that (0.199, 0.196) and then grow again as the ray leaves. After 12 steps it is past the far limit.

## Level 2: why it works (the maths)

### Why a step can never jump through a surface

The distance function promises that nothing is closer than d to the current point, in any direction. So a
ball of radius d around the point is empty space. Walking d along the ray stays inside that empty ball (at
most touching its edge). The walk can land exactly on a surface, but it can never pass through one. This is
why the method is also called *sphere tracing*: each step is a safe empty sphere.

The promise works the other way too: a function that sometimes answers less than the true distance is still
safe (steps are shorter than they could be, so it is slower), but one that ever answers more is not (a step
could carry the ray through a thin wall). Every trick below has to keep this promise.

### Why the ball's formula is right

For a point p and a ball with centre c and radius r: every point on the ball's surface is exactly r from c.
The nearest surface point lies on the straight line from c towards p, so the gap is (distance from p to c) − r.
In the code, `length(p - center) - r`. Inside the ball, the distance to the centre is less than r, so the
answer comes out negative: that is the "signed".

### Several shapes: the nearest one wins

For a scene of several shapes, the distance to the nearest surface is the smallest of the distances to each
shape: min(d₀, d₁, d₂, …). Each shape's answer is safe on its own, and the smallest of safe answers is safe.
With plain min, two balls that overlap look like two balls stuck together, with a sharp crease where they meet.

### The smooth minimum: how blobs melt together

Metaballs replaces min with a *smooth minimum*, `smin`, which rounds off the crease. In words: when one
distance is much smaller than the other, take it, like min. When they are close to each other, take a little
less than either, so the surface swells out to fill the gap between the shapes. The formula:

- h = clamp(0.5 + 0.5 × (b − a) ÷ k, 0, 1): how much a should count, from 0 (only b) to 1 (only a). "Clamp"
  means: keep it between 0 and 1.
- smin = (mix of b and a by h) − k × h × (1 − h). "Mix by h" means b × (1 − h) + a × h.

k is the blend width (the sketch's **blend** slider, 0.4 to start). Worked through with k = 0.4:

| a | b | min(a, b) | smin(a, b) | why |
|---|---|---|---|---|
| 0 | 0.5 | 0 | 0 | b − a = 0.5 is more than k: h = 1, plain min |
| 0 | 0.4 | 0 | 0 | b − a = 0.4 equals k: h = 1, plain min |
| 0 | 0.2 | 0 | −0.025 | h = 0.75: mix gives 0.05, then 0.4 × 0.75 × 0.25 = 0.075 taken off |
| 0.3 | 0.1 | 0.1 | 0.075 | h = 0.25: mix gives 0.15, minus 0.4 × 0.25 × 0.75 = 0.075 |
| 1 | 1 | 1 | 0.9 | equal: h = 0.5, minus 0.4 × 0.5 × 0.5 = 0.1 |
| 0 | 0 | 0 | −0.1 | equal, on both surfaces: 0.1 inside the new blob |

Two rules come out of the formula, and the table shows both:

- **When the two distances differ by k or more, smin is exactly min.** So shapes further apart than the blend
  width don't affect each other at all.
- **When they are equal, smin is k ÷ 4 less.** At a point equally near two balls, the surface swells out by up
  to k ÷ 4 = 0.1: that bulge is the bridge you see forming between two blobs as they approach.

Is it still safe? The amount taken off, k × h × (1 − h), is never negative, and the mix lands between a and b,
so the answer is never more than min(a, b): smin never claims more empty space than there is. It does answer
less than the true distance to the blended surface: measured between the balls, the field changes by 0.696
for every 1 unit walked, where a true distance would change by 1. The walk stays safe, at the cost of some
extra steps near the bridges.

### Which way the surface faces: the normal

Shading needs the direction a surface faces, its *normal* (see the [glossary](glossary.md#normal)). A
distance function gives it for free: the distance grows fastest in the direction pointing straight away from
the surface. The code measures that growth in each of the three directions: it asks `map` at points 0.001 to
either side and divides the difference by the 0.002 between them (a *central difference*, the same slope
estimate as in [Derivatives](derivative.md)). For a true distance function the resulting arrow has length
exactly 1 (measured on the ball: 1.000); for the blended field it is shorter (0.696 between the balls), which
is why the code then `normalize`s it to length 1.

## Level 3: the measured cost

The sketch's own scene, at the start (time 0), rendered at 192 × 108 pixels (the same shape as a 16:9 screen),
with the shader's loop translated into JavaScript:

| | at time 0 | at time 5 |
|---|---|---|
| Pixels | 20,736 | 20,736 |
| Rays that hit a blob | 6.9% | 5.7% |
| Average steps per ray | 6.30 | 6.63 |
| Rays that used all 90 steps | 1 | 2 |

How the step counts spread out, at time 0:

| Steps | 1 to 10 | 11 to 20 | 21 to 40 | 41 to 89 | 90 (gave up) |
|---|---|---|---|---|---|
| Rays | 19,319 | 1,217 | 174 | 25 | 1 |

What to read from this:

- **Most rays are cheap.** 93% of the rays miss everything; they leave the blobs behind in a few long steps.
- **The expensive rays are the grazing ones,** passing close to a blob's edge or through the narrow gap between
  two, where every measurement is small. A tiny share of rays takes most of the extra work.
- **The 90-step cap almost never matters here,** 1 ray in 20,736. A ray that hits the cap is treated as a miss
  and shows background: in busier scenes (the fractals) the cap is what causes thin dark fringes along edges.
- **The cost of a frame** is roughly pixels × average steps × the cost of one `map`. On a 1920 × 1080 screen,
  2,073,600 rays × 6.3 steps is about 13 million calls of `map`, each measuring four balls: about 52 million
  ball distances, 60 times a second. Graphics chips manage that because every pixel runs at the same moment
  on thousands of small processors.

## Level 4: the code, every constant

From `src/sketches/metaballs.js` (its shader is written in [GLSL](glsl-basics.md)).

```js
    float sdSphere(vec3 p, vec3 center, float r) {
      return length(p - center) - r;
    }
```

- The ball's distance: distance to the centre, minus the radius (level 2).

```js
    float smin(float a, float b, float k) {
      float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
      return mix(b, a, h) - k * h * (1.0 - h);
    }
```

- The smooth minimum, exactly as worked through in level 2. `mix(b, a, h)` is b × (1 − h) + a × h.

```js
    vec3 ballPos(float t, float freq, float phase, float radius) {
      return radius * vec3(cos(t * freq + phase), sin(t * freq * 0.7 + phase), sin(t * freq * 1.3));
    }
```

- Each ball drifts along a looping path: across with one speed, up and down at 0.7 of it, in and out at 1.3
  of it. Because 0.7 and 1.3 don't divide evenly into each other, the path takes a long time to repeat, so the
  dance doesn't look mechanical. (See [Sine and cosine](sine-and-cosine.md).)

```js
      float d0 = sdSphere(p, p0, 0.55);
      float d1 = sdSphere(p, p1, 0.5);
      float d2 = sdSphere(p, p2, 0.45);
      float d3 = sdSphere(p, p3, 0.4);
```

- Four balls of radius 0.55, 0.5, 0.45 and 0.4: different sizes, so their merging looks less regular. The
  first three move up to 0.9 along each of the three directions (so up to 1.56 from the centre when all three
  peak together), the fourth up to 0.7, so they keep meeting.

```js
      vec2 eps = vec2(0.001, 0.0);
```

- The normal's measuring gap, 0.001 to either side: small enough to see fine curves, large enough that
  the graphics chip's limited decimal precision doesn't turn the difference into noise.

```js
      vec3 ro = vec3(0.0, 0.0, 4.0);
      vec3 rd = normalize(vec3(uv, -1.6));
```

- `ro` is the ray's origin, the eye, 4 units from the centre of the scene. `rd` is the ray's direction: the
  pixel's position on the screen (from −1 to 1 up the screen, wider across) and 1.6 forward. That 1.6 sets the
  zoom, like a lens: the view spans 2 × the angle whose tangent is 1 ÷ 1.6, which is 64° from top to bottom,
  and on a 16:9 screen 96° from side to side. Change 1.6 to 3.2 and the view narrows to about 35° top to
  bottom, a zoomed-in look.

```js
      for (int i = 0; i < 90; i++) {
        p = ro + rd * dist;
        float d = map(p, t);
        if (d < 0.001) { hit = true; break; }
        dist += d;
        if (dist > 12.0) break;
      }
```

- The walk of level 1. 90 is the step limit (rarely reached, level 3). 0.001 is "close enough to call it a
  hit": a thousandth of a unit, about a thousandth of a ball's width. A smaller number gives crisper edges and
  costs steps. 12 is the far limit: the eye is 4 from the centre, and no ball's surface gets further than about
  2.1 from it (1.56 out, plus a radius of 0.55), so a ray that has walked past 12 can't reach a ball.

```js
        float rim = pow(1.0 - max(dot(normal, -rd), 0.0), 2.0);
```

- A glowing rim: `dot(normal, -rd)` is 1 where the surface faces the eye and 0 at the silhouette, so 1 minus it
  is bright at the edges. Squaring it (`pow(…, 2.0)`) keeps the glow to a thin band near the edge.

```js
        vec3 base = 0.5 + 0.5 * cos(6.2831 * (hue + vec3(0.0, 0.33, 0.67)));
```

- The colour, from a [cosine palette](cosine-palette.md): three waves a third of a turn apart for red, green
  and blue. 6.2831 is 2π, one full turn.

```js
        color *= 1.0 - dist * 0.03;
```

- Fog: surfaces further away are darker, by 3% per unit walked. In the frames measured in level 3, rays hit a ball
  after walking between 2.83 and 4.81, so the balls dim by between 8.5% and 14.4%, which helps the eye read
  depth.

## What it is not

- **Not ray tracing in the photographic sense.** [Path tracing](path-tracing.md) also follows rays, but to work
  out how light bounces. Ray marching is about *finding* the surface; this sketch then lights it with a simple
  formula.
- **Not triangles.** Nothing here has corners or a fixed resolution: zoom in and a ball stays perfectly round,
  because it is computed from its formula at every pixel.
- **Not only for balls.** Any shape with a distance formula works: boxes, rings, twisted and repeated shapes,
  and fractals, whose distance formulas (called *distance estimators*) give a safe lower bound instead of the
  exact distance, like the smooth minimum above.

## Try this

- In Metaballs, drag **blend** to its lowest (0.1): the blobs touch with almost sharp creases, close to plain
  min. Drag it to 1.5: they merge from far apart, since shapes closer than the blend width start to swell
  towards each other.
- Watch the edges of the blobs: the thin bright rim is the `rim` term, strongest where the surface turns away
  from you.

**Related:** [Shaders: two questions](shaders.md) · [GLSL basics](glsl-basics.md) · [Uniforms](uniforms.md) ·
[Derivatives](derivative.md) · [Path tracing](path-tracing.md) · [Cosine palette](cosine-palette.md)
