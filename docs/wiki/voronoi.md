---
summary: Split a page into regions, one per dot, each holding every place closer to its own dot than to any other.
added: 2026-11-29
tags: math
---

# Voronoi cells: everyone's nearest

**In one sentence:** scatter some dots on a page, then colour every spot by whichever dot is nearest to it; the
patches you get are *Voronoi cells* (named after the mathematician Georgy Voronoi, 1908), and the lines between
them are where two dots are exactly as near as each other.

**Picture it:** a town with a handful of post offices. Every house sends its letters to whichever post office is
closest. Draw a line around each post office's houses and the town splits into patches with straight edges. Each
edge runs exactly halfway between two post offices: a house standing on it could walk to either one and it
would be the same distance. Where three patches meet, three post offices are equally far away.

The same shape turns up all over nature, because so many things grow outward from scattered starting points
at the same speed until they bump into a neighbour: the cracks in drying mud, a giraffe's patches, soap foam,
the columns of the Giant's Causeway, the cells of a leaf.

**Why sketches need it:** it is the quickest way to cut a picture into natural-looking pieces. Move the dots and
the pieces move, swell and shrink, and their borders stay sharp. A shader (a small program the graphics chip runs
once for every dot of the screen, see [Shaders: two questions](shaders.md)) can do it with no list of shapes at
all: each pixel asks "which dot is nearest me?" and colours itself.

**Where you'll see it:** [The Fractured Atlas](sketches/fracturedAtlas.md) (the plates of a made-up planet),
`voronoiCells.js`, `voronoiMetrics.js` (the same idea with other ways of measuring distance), `giantsCauseway.js`
and `lloydRelaxation.js`. The last two use `src/lib/voronoi.js`, which works out each cell's exact outline as a
polygon instead of asking pixel by pixel.

## The trick that makes it fast in a shader

Checking every dot on the page for every pixel would be slow. So the page is ruled into squares, and each square
gets exactly one dot, at a random spot inside it. Now a pixel's nearest dot must be in its own square or one of
the eight around it, so it only checks nine dots, however big the picture.

## The two nearest, and why the second one matters

If a pixel keeps track of its nearest dot (call that distance V₁) *and* its second-nearest (V₂), then the
difference

  B = V₂ − V₁

says how far the pixel is from a border. In words: *deep inside a cell, the nearest dot is much nearer than the
next one, so B is big; on a border, the two are equally near, so B is 0.* Paint the pixels where B is small dark
and you have crisp lines between the cells, with no outline ever drawn.

## What it looks like in the code

From `src/sketches/fracturedAtlas.js`, inside `plates()`:

```glsl
for (int y = -1; y <= 1; y++) {
  for (int x = -1; x <= 1; x++) {
    vec2 cell = vec2(float(x), float(y));
    vec2 id = g + cell;
    vec2 rnd = hash22(id);
```

- The two loops visit the nine squares: x and y each go −1, 0, 1 (left, here, right; below, here, above).
- `g` is the pixel's own square (its position rounded down), so `id` is the neighbour square's number.
- `hash22(id)` turns that number into two random-looking numbers between 0 and 1. The same square always gets
  the same two numbers (a *hash*), so its dot stays put from one frame to the next.

```glsl
vec2 centre = cell + 0.5 + (rnd - 0.5) * 0.58 + wobble * uDrift;
```

- The dot starts in the middle of its square (`cell + 0.5`), is pushed off-centre by up to 0.29 of a square
  each way (`(rnd - 0.5) * 0.58`), then wanders on a slow loop (`wobble`, scaled by the *drift* slider).

```glsl
if (d < d1) {
  d2 = d1;
  d1 = d;
...
} else if (d < d2) {
  d2 = d;
}
```

- Keeping the two smallest: a new nearest pushes the old nearest down into second place; something between the
  two only replaces second place.

```glsl
float boundary = ds.y - ds.x;
```

- That is B: second-nearest minus nearest. The rest of the sketch uses it to place the dark faults, the
  pressure pulses and the cracks.

## Try this

- In `fracturedAtlas.js`, change `(rnd - 0.5) * 0.58` to `(rnd - 0.5) * 0.0`. Every dot sits in the middle of its
  square, so (with the *warp* and *drift* sliders at 0) the plates become a plain grid of squares. Turn warp
  back up and the grid bends, which shows how much of the "natural" look comes from the bending.
- Set the *warp* slider to 0. The plate edges go straight, as true Voronoi edges are. The wiggly coastlines in
  the default picture come from bending the page before asking for the nearest dot (see
  [domain warping](glossary.md#domain-warping)).

## Related

- [The Fractured Atlas: in plain English](sketches/fracturedAtlas.md)
- [Noise: randomness that looks natural](noise.md) (where `hash` comes from)
- [Spatial hashing: finding neighbours fast](spatial-hash.md): the same "only check the squares next door" trick,
  for a flock of birds
