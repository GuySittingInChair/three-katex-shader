---
summary: A map of the whole project: every sketch, the techniques they use, and where their data comes from.
added: 2026-11-18
---

# Survey of the project

This is the map the wiki is built from. It lists what is actually in the project: the kinds of sketches, the
techniques they share, the science they lean on, and where every data set comes from. The full list of
sketches, oldest first, is at the end.

Update this file whenever a sketch, a data set or a shared technique is added.

## Kinds of sketch

There are two **modes**, which decide how a sketch draws:

| Mode | How many | What it means |
|---|---|---|
| `shader` | 89 | One flat picture filling the screen. A small program, the shader, picks the colour of every pixel. |
| `3d` | 129 | A 3D scene with objects, a camera and often lights. Usually you can drag to look around. |

A `2d` mode is reserved in `src/core/SketchRunner.js`, but no sketch uses it. Flat drawing happens in three
other ways: `shader` mode; drawing onto a hidden 2D canvas that is then used as a picture ("canvas textures",
12 sketches); and the 2D stage (`src/lib/stage2d.js`, 45 sketches), a full-screen 2D canvas with a soft glow,
used by most sketches added since 2026-11-20 (see [The 2D stage](stage-2d.md)).

**Categories.** Each sketch names one category, and `src/core/taxonomy.js` sorts categories into seven groups
(Mathematics, Systems, Fields, Geometry, Rendering, Audio, Experiments). The categories in use: Fractals 43,
Physics 33, Astronomy 18, Biology 9, Chaos 9, Waves 7, Optics 6, Geometry 5, Graphs & Networks 5, Topology 6,
Functional Analysis 4, Algebraic Art 3, Algorithms 3, Chemistry 3, Emergence 3, Fluid Flow 3, Knots 3, Machine
Learning 3, Number Theory 3, Particles 3, Procedural Textures 3, Reaction-Diffusion 3, Shaders 3, Surfaces 3,
Calculus 2, Dynamical Systems 2, Logic 2, Optimization 2, Probability 2, Society 2, Splines 2, and one each for 3D, 4D, Audio-Reactive,
Audio-Reactive Fractal, Cellular Automata, Growth, Linear Algebra, Materials, Meshes, Non-Euclidean, Ray Tracing,
Spectra, Synthesis, Vector Fields, Visualization, Voxels and Waveforms.

## Techniques used in more than one sketch

| Technique | Sketches | Wiki page |
|---|---|---|
| Full-screen shader picture (`shader` mode) | 88 | [Shaders: two questions](shaders.md) |
| Shader programs inside 3D scenes (`ShaderMaterial`) | 38 more | [Shaders: two questions](shaders.md) |
| Uniforms: numbers handed from JavaScript to a shader | nearly all | [Uniforms: knobs passed in from JavaScript](uniforms.md) |
| A closed-form loop (`motion(t)`, `src/lib/motion.js`) | 123 | *(planned: animation and timing)* |
| Smooth steps and fades (`smoothstep`, `smooth`) | about 95 | *(planned: animation and timing)* |
| Blending two values (`mix`, `lerp`) | about 100 | [Colour 2: blending, adding, dimming and gain](colour-blending-and-gain.md) |
| The cosine colour palette | 43 | [Colour 3: the cosine palette (the rainbow trick)](cosine-palette.md) |
| Sine and cosine waves | 151 | [Sine and cosine: the wave-makers](sine-and-cosine.md) |
| Colour scales for data (CMB, temperature, density) | the data sketches | [Colour 4: colour scales for data, and how they are chosen](colour-scales.md) |
| Meshes, geometry and materials | all `3d` sketches | [Drawing in 3D 2: mesh, geometry and material](mesh-geometry-material.md) |
| Screen-width lines and dots (`src/lib/fatLines.js`) | 41 | [Drawing in 3D 3: lines and points](lines-and-points.md) |
| Clouds of points (`THREE.Points`) | 20 | [Drawing in 3D 3: lines and points](lines-and-points.md) |
| Many copies of one shape (`InstancedMesh`) | 13 | [Drawing in 3D 6: many copies of one shape (instancing)](instancing.md) |
| Lights | 13 | [Drawing in 3D 4: lights](lights.md) |
| Path tracing: random bounces averaged to find the light (flat room, CPU) | 1 (Path Tracing in Flatland) | [Path tracing: light that bounces](path-tracing.md), [Monte Carlo](monte-carlo.md) |
| A star drawn from physics (blackbody colour, limb darkening, granulation) | 1 (SIGNAL / ORIGIN) | [Blackbody colour](blackbody-colour.md), [Limb darkening](limb-darkening.md) |
| Dips worked out from shadows on a limb-darkened disc | 1 (SIGNAL / ORIGIN) | [Transits and light curves](transits-and-light-curves.md) |
| Orbit camera you can drag (`controls: 'orbit'`) | 61 | [Drawing in 3D 5: how the camera moves](camera-and-controls.md) |
| Textures: pictures a shader looks things up in | many | [Textures: pictures a shader can look things up in](textures.md) |
| Drawing on a hidden 2D canvas (`CanvasTexture`) | 12 | *(planned: drawing in 2D)* |
| The 2D stage: a glowing full-screen canvas (`src/lib/stage2d.js`) | 45 | [The 2D stage](stage-2d.md) |
| Sound made in code (`sound: 'live'`, `src/lib/spaceSound.js`) | 5 (Sounds of Space, Black Hole Ripples, Dark Saturn, Lighthouses of the Galaxy, The First Chirp) | [Sketch sound](sketch-sound.md) |
| Grids of numbers stored as a picture (`DataTexture`) | 15 | [Textures: pictures a shader can look things up in](textures.md) |
| Finding neighbours with buckets (spatial hash) | 1 (Hawks and Boids) | [Spatial hashing: finding neighbours fast](spatial-hash.md) |
| Solving equations by row operations, with exact fractions (Gaussian elimination) | 1 (Solving Linear Systems) | [Linear systems: equations that must all be true at once](linear-systems.md) |
| Linear programming: inequalities cut a region, the best choice is a corner, the simplex method walks corners on a table | 1 (Linear Programming) | [Linear programming: the best choice under straight-line limits](linear-programming.md) |
| Counting corners, edges and faces of a mesh (Euler characteristic V − E + F, genus, adding handles, angle defect, classification of surfaces) | 1 (Euler Characteristic and Genus) | [Euler characteristic and genus: a number that survives every cut](euler-characteristic.md) |
| Measuring chaos: Lyapunov exponents (average log of the slope, pairs of neighbours, clouds of starts, the three exponents of the Lorenz system, the prediction horizon) | 1 (Lyapunov Exponents) | [Lyapunov exponents: how fast neighbours part](lyapunov-exponents.md), [The logistic map](logistic-map.md), [The Lorenz system](lorenz-system.md), [Exponential growth and logarithms](exponential-growth-and-logs.md) |
| Simulating on the GPU by rendering back and forth (`WebGLRenderTarget`) | 5 | [Simulating on the graphics chip: render targets and ping-pong](render-targets.md) |
| Ray marching distance fields (3D shapes drawn by a shader) | 13 | [raymarching.md](raymarching.md) |
| Escape-time fractals (repeat z → z² + c) | many of the 43 fractals | [Complex numbers and escape-time fractals](complex-numbers-and-fractals.md) |
| Surfaces that change shape on the GPU (`src/lib/morphSurface.js`) | 5 | [Drawing in 3D 2: mesh, geometry and material](mesh-geometry-material.md) |
| Stepping a simulation forward in time (Euler, Runge–Kutta, Verlet) | about 20 | [Simulation: stepping forward in time](simulation.md) |
| Loops that refine a guess (Newton's method) | 10 | *(planned: math)* |
| Realistic scenes (`src/lib/environment.js`) | 9 | *(planned)*; also docs/guide.md §13 |
| The comedy formula (`src/lib/bit.js`) | 33 | docs/guide.md §12 |
| Soft glow (`src/lib/glow.js`) | 13 | [Glow: making bright things shine](glow.md) |
| Noise and fbm (home-made smooth randomness) | 14 | [Noise: randomness that looks natural](noise.md) |
| Random numbers and seeds (`Math.random`, seeded generators) | many | [Random numbers, and seeds that make them repeatable](randomness.md) |
| Sliders that rebuild the sketch (`rebuild: true`) | 9 | [Params: the sliders](params.md) |
| Kuramoto–Sivashinsky solver (`src/lib/kuramotoSivashinsky.js`, `ksSpectral.js`) | 7 | *(planned: science)* |
| Voronoi cells (`src/lib/voronoi.js`, and per-pixel in shaders) | 5 | [Voronoi cells: everyone's nearest](voronoi.md) |
| Live sound input (`ctx.audio`) | 8 | *(planned: audio)* |
| Loading data files (`fetch`) | 16 | [Reading JavaScript 5: loading data (`fetch`, `Promise`, `await`)](js-promises-and-fetch.md) |
| Map projections (Mollweide, gnomonic) | 2 | *(planned: maps and the sky)* |
| Code notes: clickable lines, pieces and equation symbols (`docs/wiki/code/`) | 1 so far (Gradient Plane) | [Clickable code and symbols: how it works](clickable-code.md) |
| Buttons on a sketch (`actions`) | 7 | [The sketch format: every field](sketch-format.md) |

Techniques found in only one sketch (for example the 3D galaxy engine in `src/lib/galaxy/`, used by Messier in
Depth and described in `docs/galaxy-engine.md`) are explained in that sketch's walkthrough.

## Science and math topics

The full catalogue, idea by idea with the subject each belongs to and where it is taught, is generated into
[Where the ideas come from](_sources.md) by `node tools/sources.mjs` (from `tools/sources/concepts.mjs`); it
also lists the well-known code snippets the sketches reuse and who made them. Re-run it after adding sketches.

- **Path tracing and Monte Carlo (added 2026-12-01):** global illumination in a flat room: random bounces of light, direct
  against indirect light, colour bleeding, Russian roulette, the rendering equation, and the 1/√N shrinking of
  noise (σ = 1.44 against a mean of 0.46 for the shadow pixel).
- **Folding and crystals (added 2026-12-01, a subject-map bridge):** Miura-ori's crease pattern, rigid folding,
  Kawasaki's and Maekawa's theorems, auxetic shrinking (area = cos θ), and the rock-salt lattice with its 48
  symmetries and 9 mirror planes.
- **Calculus (added 2026-12-01):** the derivative as a rate of change: average speed over a shrinking gap
  closing in on 9.8 m/s for a dropped ball, zooming a curve into its tangent, the slope drawn as its own graph
  (sin → cos), a car's speedometer against its average (22.5 against 15 m/s), logistic growth fastest at half
  full, and the corner of |x| where no derivative exists.
- **Taylor series (added 2026-12-01):** smooth curves as polynomials built one derivative at a time: sin, cos and eˣ around 0,
  sin around 1, 1/(1 + x²) and its edge at |x| = 1 (radius of convergence), and the error against the number of terms
  (x = 6 gets worse for three steps before it improves; Lagrange's ceiling).
- **Linear programming (added 2026-12-01):** a bakery with four straight-line limits: the feasible region cut one limit at a time (six corners, area 6), a profit line
  sliding out to its last touching corner (3, 1.5), the simplex method walking (0, 0) → (4, 0) → (3, 1.5) on a table of exact fractions, infeasible and unbounded
  cases, and the shadow price of an oven hour (0.75).
- **Topology (added 2026-12-02):** the Euler characteristic V − E + F counted on the five Platonic solids (always 2), on an icosahedron cut finer twice and inflated (162 corners, still 2, with the corner angle shortfalls adding to 4π), on trays of blocks with 0 to 5 holes (2 − 2g), on doughnut grids (0), and on two shapes where the rule changes (a bowl: 1, a ring-shaped face: 3 until one edge is added). Second pass (2026-12-01): a seventh view adds handles one by one, with a glowing marker on the line χ = 2 − 2g, the corners, edges and faces each handle adds (0, 4, 2 for the first; 16, 36, 18 after), a tray that bends and stretches while its counts stay put, and a "handles" slider that lets the viewer choose g.
- **Dynamical systems (added 2026-12-02):** Lyapunov exponents. Two neighbours 0.0001 apart on the logistic map at r = 4 (the gap about doubles every step: measured 0.688 against the exact ln 2 = 0.693) and at r = 2.8 (it shrinks: −0.224 against ln 0.8 = −0.223); λ as the average of ln|slope| (r = 3.2: ½ ln 0.16 = −0.916); λ against r from 2.5 to 4 (zero near the 3.5699 pile-up of period doublings, negative in the three-year window at 3.83); a cloud of 150 starts in a ball 0.0002 across stretching over the Lorenz butterfly (about 0.9 per time unit; all three exponents +0.906, 0, −14.57 add to −13.667); and the forecast horizon, 5.1 more time units per hundredfold better measurement.
- **Linear algebra (added 2026-12-01):** solving linear systems by Gaussian elimination: two lines and a row operation that never moves their
  meeting point, the same answer as arrows, parallel lines (no solution, `0 = −3`), one line twice (infinitely many, `0 = 0`), three unknowns
  with exact fractions and back-substitution, and the one parabola through three points.
- **Counting (added 2026-12-01):** Pascal's triangle and binomial coefficients: routes on a grid, row sums 2ⁿ,
  Fibonacci along the shallow diagonals, prime rows, and remainders drawing Sierpiński's triangle.
- **Logic, algebra and numbers (added 2026-11-30):** Cantor's diagonal argument and the sizes of infinity,
  permutations and the riffle shuffle (Bayer and Diaconis's seven shuffles), Ford circles, continued fractions
  and best approximations.
- **Machine learning, earth science and society (added 2026-11-30):** a neural network trained live by gradient
  descent, k-means clustering, deep-water ocean waves (Gerstner), Schelling's segregation model, five voting rules
  on the same ballots, and zero-intelligence traders in a double auction (Gode and Sunder).
- **Computing:** a full adder built from NAND gates, with gate delays and hazards.
- **Technosignatures (added 2026-11-30, the SIGNAL / ORIGIN page under Games, `src/games/signalOrigin/`):** transit
  dips worked out from 3D shadows, limb darkening, blackbody colour from Planck's law, Dyson swarms and their
  infrared glow, statites, the Shkadov stellar engine, Hohmann transfers and the Kardashev scale. Its measurements
  are redrawn by hand from papers (Boyajian 2016, Suazo 2024, Rappaport 2019, Villarroel 2016/2020, Gopka 2008),
  not loaded from `public/data/`. Tour: [SIGNAL / ORIGIN](signal-origin.md).
- **More added 2026-11-30:** Q-learning in a maze, a Budyko–Sellers energy-balance climate with a snowball tipping
  point, Cayley graphs of four groups (A₅ as a truncated icosahedron), and the wagon-wheel effect (aliasing).
- **Fractals:** Julia and Mandelbrot sets, Newton's fractal, Kali-style folding fractals (the `kali*`
  sketches), Radian628's integral-warped fractals (the `radian628*` sketches), the Mandelbulb, Mandelbox,
  Menger sponge, Kleinian and pseudo-Kleinian sets, iterated function systems, the dragon curve.
- **Chaos and dynamical systems:** the logistic map and bifurcation, Lyapunov exponents (how fast neighbours part: the gap per step, λ as the average log of the slope, the curve of λ against r, a cloud of starts on the Lorenz butterfly, the prediction horizon), the Lorenz attractor, the double
  pendulum, the Kuramoto–Sivashinsky equation, synchronisation (fireflies), predator and prey.
- **Patterns in chemistry and biology:** reaction–diffusion (Belousov–Zhabotinsky, Brusselator, Gray–Scott),
  Liesegang rings, diffusion-limited growth, phyllotaxis (sunflowers), flocking (boids; in 3D with 7 nearest neighbours and panic waves in Hawks and Boids), a fruit-fly
  connectome, epidemic models (SIR), evolution on an adaptive landscape with a fossil speed limit (The Empty
  Throne; see [Adaptive landscapes](adaptive-landscape.md)).
- **Geometry and topology:** surfaces (Möbius strip, Klein bottle, Boy's surface, Enneper, helicoid, minimal
  surfaces), knots, the Hopf fibration, the tesseract (4D), hyperbolic and Penrose tilings, Voronoi cells,
  Bézier and NURBS curves, the brachistochrone.
- **Waves, signals and Fourier:** Fourier series and epicycles, Chladni plates, wave interference, caustics,
  oscilloscopes and spectra, orthogonal polynomials (Gram–Schmidt), weak convergence.
- **Physics:** Newtonian gravity (n-body, orbits), fluids (Navier–Stokes), the Ising model, special relativity
  (Lorentz boosts, the twin paradox, relativistic flight, the Terrell rotation), general relativity
  (black-hole lensing, Einstein rings, wormholes, Penrose diagrams, spaghettification), quantum mechanics
  (tunnelling, hydrogen orbitals, coherent states), Noether's theorem.
- **Astronomy, with real data** (explained so far: [parallax](parallax-and-distance.md)): the cosmic microwave
  background and its power spectrum, spherical harmonics, Cepheid variable stars and the distance ladder, Type
  Ia supernovae and the accelerating universe, galaxy rotation curves and missing mass, the cosmic web of
  galaxies, exoplanets and the transit method, Kepler's laws, pulsars, gravitational waves, the Sun's spot
  cycle, the asteroid belt, Gaia's map of nearby stars, the Voyager flybys, the Messier catalogue, the JWST
  deep field.

## Data sources

Every data set lives in `public/data/<folder>/` and is made once, on this computer, by a Python script in
`tools/<folder>/`. The site never contacts the original archives; it loads the prepared files.

| Folder | Used by | Original source | Published by |
|---|---|---|---|
| `cmb` | The Oldest Light (`cmbPlanck.js`) | Planck 2015 Commander CMB map (HEALPix), via IRSA | ESA Planck team; IRSA at Caltech/IPAC |
| `cepheids` | `cepheids.js` | Gaia DR3 Cepheid table | ESA Gaia |
| `gaia` | `gaiaNeighbourhood.js` | Gaia DR3 stars within 100 parsecs | ESA Gaia |
| `stars` | `messierInDepth.js` | Hipparcos catalogue, IAU star names | ESA; International Astronomical Union |
| `asteroids` | `asteroidBelt.js` | JPL Small-Body Database | NASA JPL |
| `exoplanets` | `exoplanets.js` | NASA Exoplanet Archive (pscomppars) | NASA / Caltech IPAC |
| `kepler` | `keplerEleven.js` | Kepler-11 light curve | NASA Kepler mission, via MAST |
| `pulsars` | `pulsars.js` | ATNF Pulsar Catalogue v2.6.1 | CSIRO Australia Telescope National Facility |
| `gw` | `gwChirp.js` | LIGO strain data for GW150914 | LIGO / GWOSC |
| `blackholes` | `soundsOfSpace.js`, `blackHoleRipples.js` | Chandra X-ray event files for 17 black holes in galaxy clusters, groups and nearby galaxies (Perseus 3209, 4289; Centaurus 4954, 4955, 5310; fifteen more chosen by `bh_fetch.py`, listed in `meta.json`); ripple spacings from Fabian et al. 2003, Sanders & Fabian 2008 | NASA Chandra X-ray Center archive |
| `sn` | `snAcceleration.js` | Pantheon+ supernova distances | Scolnic, Brout et al. 2022 (public release) |
| `sparc` | `missingMass.js` | SPARC galaxy rotation curves | Lelli, McGaugh & Schombert 2016 |
| `sdss` | `sdssCosmicWeb.js` | SDSS DR18 galaxy spectra | Sloan Digital Sky Survey |
| `sun` | `sunCycle.js` | Greenwich sunspot groups (1874–2016); SILSO sunspot number | NASA MSFC archive; Royal Observatory of Belgium |
| `voyager` | `voyagerTour.js` | JPL Horizons positions | NASA JPL |
| `deepfield` | `webbDeepField.js` | JADES DR2 images and DR4 spectra | JWST JADES team, via MAST |
| `zoom` | `skyZoom.js` | Gaia DR3, DSS2 plates via SkyView, JADES | ESA; NASA SkyView |
| `messier` | `messierInDepth.js` | Wikipedia (facts, CC BY-SA); DSS2 plates via SkyView | Wikipedia; NASA SkyView |
| `deepsky`, `arp`, `pairs`, `motion` | `messierInDepth.js` | NED (positions, redshifts, distances), Wikipedia, DSS via SkyView, published papers, Cosmicflows-4 velocity and density grids (Zenodo), DESI Legacy Imaging Surveys DR10 cutouts (ring and shell galaxies) | NASA/IPAC NED; Courtois et al. 2023; legacysurvey.org |
| `galaxies/m51` | `messierInDepth.js` | DSS2 plates, NED, Wikipedia, published fits | as above |

**File formats in `public/data/`:**
- `meta.json`: a text file of labelled numbers and notes (counts, fitted values, sources).
- `*.bin`: long runs of numbers packed tightly as raw bytes, to keep downloads small. Each build script's
  opening comment says exactly how they are packed.
- `sky.png` (CMB): a picture used as data. Its red, green and blue channels hold three different versions of
  the temperature map, not colours.
- `atlas.jpg`: many small pictures packed into one big one.
- `*.jpg` in `img/`: ordinary photographs (sky-survey plates turned into colour).

**Formats the scripts read (never sent to the browser):** FITS (astronomy's standard image and table format),
CSV (tables as text), HEALPix (a way of cutting the sphere of the sky into equal-area pixels, used by the
Planck map), HTML and JSON answers from NED, Wikipedia and SkyView.

## Shared code in `src/lib/`

`motion.js` (loop timing), `fatLines.js` (lines and dots), `stage2d.js` (the 2D stage), `spaceSound.js` (sound
made in code), `morphSurface.js` + `surfaceMaterial.js` (GPU surfaces), `environment.js` (realistic scenes),
`bit.js` (comedy timing), `glow.js`, `voronoi.js`, `kuramotoSivashinsky.js`, `curves.js`, `parametric.js`,
`equation.js`, `hopf.js`, `skullHead.js`, `flyConnectome.js`, `galaxy/` (galaxy engine) and `sky/` (star
layer).

## Existing documentation (kept as it is)

- `docs/guide.md`: the field guide shown in the app's Explain panel (press E). Written for experts; its
  "annotated" sections are deep dives into single sketches. The wiki links to it but does not replace it.
- `docs/galaxy-engine.md`: how the galaxy engine works.

## Writing plan

1. Foundations (done first): start here, the sketch format, reading JavaScript, drawing in 3D, shaders,
   colour, glossary.
2. Walkthroughs in batches of about ten, oldest first, in the order of the table below.
3. Remaining sections: drawing in 2D, animation and timing, math, simulation, maps and the sky, science
   explainers, data, equations, asking Claude for help.

## Every sketch, oldest first

The first 75 arrived together in the initial commit (2026-09-21) and are listed alphabetically within that
day. "Walkthrough" links to the plain-English page where one exists.

| Added | File | Name | Mode | Category | Walkthrough |
|---|---|---|---|---|---|
| 2026-09-21 | `audioPulse.js` | Audio Pulse | shader | Audio-Reactive | [walkthrough](sketches/audioPulse.md) |
| 2026-09-21 | `audioReactiveJulia.js` | Audio-Reactive Julia Set | shader | Audio-Reactive Fractal | [walkthrough](sketches/audioReactiveJulia.md) |
| 2026-09-21 | `audioReactiveMesh.js` | Audio-Reactive Mesh | 3d | Visualization | [walkthrough](sketches/audioReactiveMesh.md) |
| 2026-09-21 | `belousovZhabotinsky.js` | Belousov–Zhabotinsky | shader | Reaction-Diffusion | [walkthrough](sketches/belousovZhabotinsky.md) |
| 2026-09-21 | `bezierDeCasteljau.js` | De Casteljau Bézier | 3d | Splines | [walkthrough](sketches/bezierDeCasteljau.md) |
| 2026-09-21 | `bifurcationDiagram.js` | Bifurcation Diagram | shader | Chaos | [walkthrough](sketches/bifurcationDiagram.md) |
| 2026-09-21 | `boidsFlock.js` | Boids Flock | 3d | Emergence | [walkthrough](sketches/boidsFlock.md) |
| 2026-09-21 | `boysSurface.js` | Boy's Surface | 3d | Topology | [walkthrough](sketches/boysSurface.md) |
| 2026-09-21 | `causticsLight.js` | Caustics | shader | Optics | [walkthrough](sketches/causticsLight.md) |
| 2026-09-21 | `chatgpt-quantum.js` | Radian628 — Abyssal Bloom (Hyper-Vibrant Log Spiral) | shader | Fractals | [walkthrough](sketches/chatgpt-quantum.md) |
| 2026-09-21 | `different-this-time.js` | Radian628 Integral-Warped GLSL Fractal | shader | Fractals | [walkthrough](sketches/different-this-time.md) |
| 2026-09-21 | `diffusionLimitedAggregation.js` | Diffusion-Limited Aggregation | shader | Growth | [walkthrough](sketches/diffusionLimitedAggregation.md) |
| 2026-09-21 | `displacedIcosphere.js` | Displaced Icosphere | 3d | Meshes | [walkthrough](sketches/displacedIcosphere.md) |
| 2026-09-21 | `enneperSurface.js` | Enneper Surface | 3d | Surfaces | [walkthrough](sketches/enneperSurface.md) |
| 2026-09-21 | `fluidDye.js` | Fluid Dye | shader | Fluid Flow | [walkthrough](sketches/fluidDye.md) |
| 2026-09-21 | `flyConnectome.js` | Fly Connectome | 3d | Graphs & Networks | [walkthrough](sketches/flyConnectome.md) |
| 2026-09-21 | `forceDirectedGraph.js` | Force-Directed Graph | 3d | Graphs & Networks | [walkthrough](sketches/forceDirectedGraph.md) |
| 2026-09-21 | `galtonBoard.js` | Galton Board | 3d | Probability | [walkthrough](sketches/galtonBoard.md) |
| 2026-09-21 | `gameOfLife.js` | Conway's Game of Life | shader | Cellular Automata | [walkthrough](sketches/gameOfLife.md) |
| 2026-09-21 | `generativeSynth.js` | Generative Synth | shader | Synthesis | [walkthrough](sketches/generativeSynth.md) |
| 2026-09-21 | `gradientPlane.js` | Gradient Plane | shader | Shaders | [walkthrough](sketches/gradientPlane.md) |
| 2026-09-21 | `helicoidCatenoid.js` | Helicoid ↔ Catenoid | 3d | Surfaces | [walkthrough](sketches/helicoidCatenoid.md) |
| 2026-09-21 | `hopfFibration.js` | Hopf Fibration | 3d | Topology | [walkthrough](sketches/hopfFibration.md) |
| 2026-09-21 | `hyperbolicTiling.js` | Hyperbolic Tiling | shader | Non-Euclidean | [walkthrough](sketches/hyperbolicTiling.md) |
| 2026-09-21 | `infernoCape.js` | Inferno Cape | shader | Procedural Textures | [walkthrough](sketches/infernoCape.md) |
| 2026-09-21 | `iridescentSphere.js` | Iridescent Sphere | 3d | Materials | [walkthrough](sketches/iridescentSphere.md) |
| 2026-09-21 | `kleinBottle.js` | Klein Bottle | 3d | Topology | [walkthrough](sketches/kleinBottle.md) |
| 2026-09-21 | `kuramotoSivashinsky.js` | Kuramoto–Sivashinsky | shader | Chaos | [walkthrough](sketches/kuramotoSivashinsky.md) |
| 2026-09-21 | `kuramotoSivashinskyLife.js` | Kuramoto–Sivashinsky — Life-Seeded | shader | Chaos | [walkthrough](sketches/kuramotoSivashinskyLife.md) |
| 2026-09-21 | `lifeWarpedFractal.js` | Life-Warped Fractal | shader | Fractals | [walkthrough](sketches/lifeWarpedFractal.md) |
| 2026-09-21 | `lissajousKnot.js` | Lissajous Knot | 3d | Knots |  |
| 2026-09-21 | `lorenzAttractor.js` | Lorenz Attractor | 3d | Dynamical Systems |  |
| 2026-09-21 | `mandelbulb.js` | Mandelbulb | shader | Fractals |  |
| 2026-09-21 | `marbleTexture.js` | Marble Texture | shader | Procedural Textures |  |
| 2026-09-21 | `mengerSponge.js` | Menger Sponge | shader | Fractals |  |
| 2026-09-21 | `metaballs.js` | Metaballs | shader | 3D |  |
| 2026-09-21 | `mobiusStrip.js` | Möbius Strip | 3d | Topology |  |
| 2026-09-21 | `navierStokesVortex.js` | Navier–Stokes Vortex | shader | Fluid Flow |  |
| 2026-09-21 | `nBodyGravity.js` | N-Body Gravity | 3d | Physics |  |
| 2026-09-21 | `newtonFractal.js` | Newton Fractal | shader | Algebraic Art |  |
| 2026-09-21 | `nurbsWeightPatch.js` | NURBS Weight Patch | 3d | Splines |  |
| 2026-09-21 | `oscilloscope.js` | Oscilloscope | shader | Waveforms |  |
| 2026-09-21 | `particleFountain.js` | Particle Fountain | 3d | Particles |  |
| 2026-09-21 | `particleSwarmOptimization.js` | Particle Swarm Optimization | 3d | Optimization |  |
| 2026-09-21 | `penroseTiling.js` | Penrose Multigrid | shader | Geometry |  |
| 2026-09-21 | `plasmaWaves.js` | Plasma Waves | shader | Shaders |  |
| 2026-09-21 | `radian-628-gemini.js` | Radian628 — Abyssal Bloom | shader | Fractals |  |
| 2026-09-21 | `radian-628-quantum-neural-network.js` | Radian628 — Quantum Abyss Neural | shader | Fractals |  |
| 2026-09-21 | `radian628-gpt.js` | Radian628 — Abyssal Bloom | shader | Fractals |  |
| 2026-09-21 | `radian628-log.js` | Radian628 — Abyssal Bloom (Hyper-Vibrant Log Spiral) | shader | Fractals |  |
| 2026-09-21 | `radian628-quantum-abyss-bezier.js` | Radian628 — Quantum Abyss Bézier | shader | Fractals |  |
| 2026-09-21 | `radian628Audio.js` | Radian628 — Audio Reactive | shader | Fractals |  |
| 2026-09-21 | `radian628Classic.js` | Radian628 — Classic | shader | Fractals |  |
| 2026-09-21 | `radian628Glow.js` | Radian628 — Glow | shader | Fractals |  |
| 2026-09-21 | `radian628Julia.js` | Radian628 — Julia Hybrid | shader | Fractals |  |
| 2026-09-21 | `radian628Kaleidoscope.js` | Radian628 — Kaleidoscope | shader | Fractals |  |
| 2026-09-21 | `radian628LogSpiral.js` | Radian628 — Log Spiral | shader | Fractals |  |
| 2026-09-21 | `radian628Mirror.js` | Radian628 — Mirror Tile | shader | Fractals |  |
| 2026-09-21 | `radian628MultiFreq.js` | Radian628 — Multi-Frequency | shader | Fractals |  |
| 2026-09-21 | `radian628Polar.js` | Radian628 — Polar Bloom | shader | Fractals |  |
| 2026-09-21 | `radian628Raymarch.js` | Radian628 — Raymarched | shader | Fractals |  |
| 2026-09-21 | `reactionDiffusion.js` | Reaction-Diffusion | shader | Reaction-Diffusion |  |
| 2026-09-21 | `reflectiveSpheres.js` | Reflective Spheres | shader | Ray Tracing |  |
| 2026-09-21 | `rippleWaves.js` | Ripple Waves | 3d | Waves |  |
| 2026-09-21 | `spectrumBars.js` | Spectrum Bars | shader | Spectra |  |
| 2026-09-21 | `tesseract.js` | Tesseract | 3d | 4D |  |
| 2026-09-21 | `torusKnot.js` | Torus Knot | 3d | Knots |  |
| 2026-09-21 | `trefoilKnot.js` | Trefoil Knot | 3d | Knots |  |
| 2026-09-21 | `triplyPeriodicSurfaces.js` | Triply Periodic Surfaces | shader | Surfaces |  |
| 2026-09-21 | `ulamSpiral.js` | Ulam Spiral | shader | Number Theory |  |
| 2026-09-21 | `vectorFieldFlow.js` | Vector Field Flow | shader | Vector Fields |  |
| 2026-09-21 | `voronoiCells.js` | Voronoi Cells | shader | Shaders |  |
| 2026-09-21 | `voxelSdfMorph.js` | Voxel SDF Morph | 3d | Voxels |  |
| 2026-09-21 | `x.js` | Radian628 — Quantum Abyss | shader | Fractals |  |
| 2026-09-21 | `xyz.js` | Radian628 Integral-Warped GLSL Fractal | shader | Fractals |  |
| 2026-09-27 | `rocketToAlien.js` | Rocket → Alien | 3d | Particles |  |
| 2026-09-29 | `brachistochrone.js` | Brachistochrone Race | 3d | Physics |  |
| 2026-09-29 | `chladniPlate.js` | Chladni Plate | shader | Waves |  |
| 2026-09-29 | `dragonCurve.js` | Dragon Curve Unfolding | 3d | Fractals |  |
| 2026-09-29 | `fourierEpicycles.js` | Fourier Epicycles | 3d | Waves | [walkthrough](sketches/fourierEpicycles.md) |
| 2026-09-29 | `pendulumWave.js` | Pendulum Wave | 3d | Physics |  |
| 2026-09-29 | `poopRocket.js` | Poop → Robot Rocket | 3d | Particles |  |
| 2026-09-30 | `blackHoleLensing.js` | Black Hole Lensing | shader | Physics | [walkthrough](sketches/blackHoleLensing.md) |
| 2026-09-30 | `coherentState.js` | Coherent State | 3d | Functional Analysis |  |
| 2026-09-30 | `einsteinRing.js` | Einstein Ring | shader | Physics |  |
| 2026-09-30 | `fourierProjection.js` | Fourier Projection | 3d | Functional Analysis |  |
| 2026-09-30 | `gramSchmidtLegendre.js` | Gram–Schmidt → Legendre | 3d | Functional Analysis |  |
| 2026-09-30 | `hydrogenOrbitals.js` | Hydrogen Orbitals | shader | Physics |  |
| 2026-09-30 | `lorentzBoost.js` | Lorentz Boost | 3d | Physics |  |
| 2026-09-30 | `penroseDiagram.js` | Minkowski → Penrose | 3d | Physics |  |
| 2026-09-30 | `poopEinsteinRing.js` | Einstein Ring of Poop | shader | Physics |  |
| 2026-09-30 | `relativisticFlight.js` | Relativistic Flight | 3d | Physics |  |
| 2026-09-30 | `terrellRotation.js` | Terrell Rotation | shader | Physics |  |
| 2026-09-30 | `twinParadox.js` | Twin Paradox | 3d | Physics |  |
| 2026-09-30 | `weakConvergence.js` | Weak ≠ Strong Convergence | 3d | Functional Analysis |  |
| 2026-09-30 | `wormhole.js` | Wormhole | shader | Physics |  |
| 2026-10-01 | `duckSpaghettification.js` | Spaghettification of a Rubber Duck | shader | Physics |  |
| 2026-10-01 | `friendlyRobots.js` | Friendly Robots Fall In | shader | Physics |  |
| 2026-10-01 | `isingMoodRing.js` | Ising Mood Ring | shader | Physics |  |
| 2026-10-01 | `noetherDance.js` | Noether’s Dancing Robot | shader | Physics |  |
| 2026-10-01 | `poopBlackHole.js` | Poop Hard Drive Black Hole | shader | Physics |  |
| 2026-10-01 | `poopStackFold.js` | Poop Tower Catastrophe | 3d | Dynamical Systems |  |
| 2026-10-01 | `robotHeadlight.js` | Relativistic Robot Headlight | shader | Physics |  |
| 2026-10-01 | `robotSneeze.js` | Navier–Stokes of a Sneeze | shader | Fluid Flow |  |
| 2026-10-04 | `elephantToothpaste.js` | Elephant's Toothpaste | 3d | Chemistry |  |
| 2026-10-04 | `fireflySync.js` | Firefly Sync | 3d | Biology |  |
| 2026-10-04 | `rabbitsVsFoxes.js` | Rabbits vs Foxes | 3d | Biology |  |
| 2026-10-04 | `robotPicksAShape.js` | Robot Picks a Shape | shader | Algebraic Art |  |
| 2026-10-05 | `cellularFlame.js` | Cellular Flame | 3d | Chaos |  |
| 2026-10-05 | `doublePendulum.js` | Double Pendulum | 3d | Chaos | [walkthrough](sketches/doublePendulum.md) |
| 2026-10-05 | `giantsCauseway.js` | Giant's Causeway | 3d | Geometry |  |
| 2026-10-05 | `ksSoapFilm.js` | Kuramoto–Sivashinsky Soap Film | shader | Optics |  |
| 2026-10-05 | `ksSpacetime.js` | Kuramoto–Sivashinsky Spacetime | 3d | Chaos |  |
| 2026-10-05 | `ksSpiral.js` | Kuramoto–Sivashinsky Spiral | 3d | Chaos |  |
| 2026-10-05 | `ksTorus.js` | Kuramoto–Sivashinsky on a Torus | 3d | Chaos |  |
| 2026-10-05 | `liesegangRings.js` | Liesegang Rings | 3d | Chemistry |  |
| 2026-10-05 | `lloydRelaxation.js` | Lloyd's Relaxation | 3d | Geometry |  |
| 2026-10-05 | `quantumTunnelling.js` | Quantum Tunnelling | 3d | Physics |  |
| 2026-10-05 | `sunflowerPhyllotaxis.js` | Sunflower Phyllotaxis | 3d | Biology |  |
| 2026-10-05 | `voronoiMetrics.js` | Voronoi Metrics | shader | Geometry |  |
| 2026-10-06 | `voodooDoll.js` | Voodoo Doll | 3d | Physics |  |
| 2026-10-07 | `intercept.js` | Intercept | 3d | Physics | [walkthrough](sketches/intercept.md) |
| 2026-10-07 | `radarShadow.js` | Radar Shadow | 3d | Physics |  |
| 2026-10-07 | `supernovaRemnant.js` | Supernova Remnant | 3d | Physics |  |
| 2026-10-14 | `radian628ShapeMirror.js` | Radian628 — Shape Mirror | shader | Fractals |  |
| 2026-10-16 | `kaliAccretion.js` | Kali Accretion | shader | Fractals |  |
| 2026-10-16 | `kaliDrift.js` | Kali Drift | shader | Fractals |  |
| 2026-10-16 | `kaliInk.js` | Kali Ink | shader | Fractals |  |
| 2026-10-16 | `kaliMart.js` | Kali Mart | shader | Fractals |  |
| 2026-10-16 | `kaliPearls.js` | Kali Pearls | shader | Fractals |  |
| 2026-10-16 | `kaliRun.js` | Kali Run | shader | Fractals |  |
| 2026-10-16 | `kaliScribble.js` | Kali Scribble | shader | Fractals |  |
| 2026-10-16 | `kaliSilk.js` | Kali Silk | shader | Fractals |  |
| 2026-10-16 | `kaliTangle.js` | Kali Tangle | shader | Fractals |  |
| 2026-10-16 | `radian628PrismMirror.js` | Radian628 — Prism Mirror | shader | Fractals |  |
| 2026-10-17 | `kaliDrape.js` | Kali Drape | shader | Fractals |  |
| 2026-10-17 | `mocalocky.js` | Mocalocky | shader | Fractals |  |
| 2026-10-19 | `brusselatorDish.js` | Brusselator Dish | shader | Reaction-Diffusion |  |
| 2026-10-19 | `earwormSir.js` | Earworm SIR | 3d | Biology |  |
| 2026-10-19 | `fractalLab.js` | Fractal Lab | shader | Fractals |  |
| 2026-10-19 | `hybridFractal.js` | Hybrid Fractal | shader | Fractals |  |
| 2026-10-19 | `kaleidoscopicIfs.js` | Kaleidoscopic IFS | shader | Fractals |  |
| 2026-10-19 | `keplersPizza.js` | Kepler's Pizza | 3d | Physics | [walkthrough](sketches/keplersPizza.md) |
| 2026-10-19 | `kleinianNecklace.js` | Kleinian Necklace | 3d | Fractals |  |
| 2026-10-19 | `mandelbox.js` | Mandelbox | shader | Fractals |  |
| 2026-10-19 | `perturbationDive.js` | Perturbation Dive | shader | Fractals | [walkthrough](sketches/perturbationDive.md) |
| 2026-10-19 | `pseudoKleinian.js` | Pseudo-Kleinian | shader | Fractals |  |
| 2026-10-21 | `bristolSpecimen.js` | Bristol Specimen | 3d | Biology | [walkthrough](sketches/bristolSpecimen.md) |
| 2026-11-10 | `asteroidBelt.js` | Every Asteroid We've Numbered | 3d | Astronomy |  |
| 2026-11-10 | `cepheids.js` | The Cosmic Yardstick | 3d | Astronomy |  |
| 2026-11-10 | `cmbPlanck.js` | The Oldest Light | 3d | Astronomy |  |
| 2026-11-10 | `gaiaNeighbourhood.js` | The Stars Within 100 Parsecs | 3d | Astronomy |  |
| 2026-11-10 | `gwChirp.js` | The First Chirp | 3d | Astronomy |  |
| 2026-11-10 | `keplerEleven.js` | Six Planets in a Star's Flicker | 3d | Astronomy |  |
| 2026-11-10 | `missingMass.js` | The Missing Mass | 3d | Astronomy |  |
| 2026-11-10 | `pulsars.js` | Lighthouses of the Galaxy | 3d | Astronomy |  |
| 2026-11-10 | `sdssCosmicWeb.js` | The Cosmic Web, Measured | 3d | Astronomy |  |
| 2026-11-10 | `skyZoom.js` | From the Whole Sky to One Galaxy | 3d | Astronomy |  |
| 2026-11-10 | `snAcceleration.js` | The Universe Is Speeding Up | 3d | Astronomy |  |
| 2026-11-10 | `sunCycle.js` | The Sun's Eleven-Year Heartbeat | 3d | Astronomy | [walkthrough](sketches/sunCycle.md) |
| 2026-11-10 | `voyagerTour.js` | The Grand Tour | 3d | Astronomy |  |
| 2026-11-10 | `webbDeepField.js` | Webb Deep Field in Depth | 3d | Astronomy |  |
| 2026-11-10 | `whereOrbitingStops.js` | Where Orbiting Stops | 3d | Physics |  |
| 2026-11-12 | `exoplanets.js` | Six Thousand Worlds | 3d | Astronomy | [walkthrough](sketches/exoplanets.md) |
| 2026-11-12 | `messierInDepth.js` | Messier's Sky, in Depth | 3d | Astronomy | [walkthrough](sketches/messierInDepth.md) |
| 2026-11-18 | `antiAircraftContraception.js` | Anti-Aircraft Contraception | 3d | Physics | [walkthrough](sketches/antiAircraftContraception.md) |
| 2026-11-20 | `smallWorld.js` | Six Degrees of Poop | 3d | Graphs & Networks | [walkthrough](sketches/smallWorld.md) |
| 2026-11-20 | `physarumRail.js` | Slime Mould Rail Planner | 3d | Graphs & Networks | [walkthrough](sketches/physarumRail.md) |
| 2026-11-20 | `cascadingBlackout.js` | Cascading Blackout | 3d | Graphs & Networks | [walkthrough](sketches/cascadingBlackout.md) |
| 2026-11-20 | `prisonersTurfWar.js` | Prisoner's Dilemma Turf War | 3d | Biology | [walkthrough](sketches/prisonersTurfWar.md) |
| 2026-11-20 | `sillyWalksEvolved.js` | Silly Walks, Evolved | 3d | Biology | [walkthrough](sketches/sillyWalksEvolved.md) |
| 2026-11-20 | `lSystemGarden.js` | L-System Botanical Garden | 3d | Biology | [walkthrough](sketches/lSystemGarden.md) |
| 2026-11-20 | `doubleSlitEraser.js` | Double Slit, With Eraser | 3d | Waves | [walkthrough](sketches/doubleSlitEraser.md) |
| 2026-11-20 | `sonicBoom.js` | Sonic Boom | 3d | Waves | [walkthrough](sketches/sonicBoom.md) |
| 2026-11-20 | `soapFilmColours.js` | Soap Film Colours | shader | Optics | [walkthrough](sketches/soapFilmColours.md) |
| 2026-11-20 | `prismDispersion.js` | Prism Dispersion | 3d | Optics | [walkthrough](sketches/prismDispersion.md) |
| 2026-11-20 | `mirage.js` | Mirage | 3d | Optics | [walkthrough](sketches/mirage.md) |
| 2026-11-20 | `schlierenPlume.js` | Schlieren: Seeing Hot Air | 3d | Optics | [walkthrough](sketches/schlierenPlume.md) |
| 2026-11-20 | `lagrangeParking.js` | Lagrange Point Parking | 3d | Physics | [walkthrough](sketches/lagrangeParking.md) |
| 2026-11-20 | `rocheShredder.js` | Roche Limit Shredder | 3d | Physics | [walkthrough](sketches/rocheShredder.md) |
| 2026-11-20 | `foucaultPendulum.js` | Foucault's Pendulum | 3d | Physics | [walkthrough](sketches/foucaultPendulum.md) |
| 2026-11-20 | `maxwellsDemon.js` | Maxwell's Demon | 3d | Physics | [walkthrough](sketches/maxwellsDemon.md) |
| 2026-11-20 | `snowflakeGrowth.js` | Snowflake Growth | 3d | Chemistry | [walkthrough](sketches/snowflakeGrowth.md) |
| 2026-11-20 | `hilbertNoodle.js` | Hilbert's Infinite Noodle | 3d | Geometry | [walkthrough](sketches/hilbertNoodle.md) |
| 2026-11-20 | `zetaZeroHunter.js` | Riemann Zeta Zero Hunter | 3d | Number Theory | [walkthrough](sketches/zetaZeroHunter.md) |
| 2026-11-20 | `stereographicMobius.js` | Stereographic Projection | 3d | Topology | [walkthrough](sketches/stereographicMobius.md) |
| 2026-11-20 | `waveFunctionCollapse.js` | Wave Function Collapse | 3d | Algorithms | [walkthrough](sketches/waveFunctionCollapse.md) |
| 2026-11-20 | `pathfindingRace.js` | Pathfinding Race | 3d | Algorithms | [walkthrough](sketches/pathfindingRace.md) |
| 2026-11-20 | `huffmanSeaShells.js` | She Sells Sea Shells, Compressed | 3d | Algorithms | [walkthrough](sketches/huffmanSeaShells.md) |
| 2026-11-20 | `hawksAndBoids.js` | Hawks and Boids | 3d | Emergence | [walkthrough](sketches/hawksAndBoids.md) |
| 2026-11-21 | `darkSaturn.js` | Dark Saturn | 3d | Physics | [walkthrough](sketches/darkSaturn.md) |
| 2026-11-21 | `soundsOfSpace.js` | Sounds of Space | 3d | Astronomy | [walkthrough](sketches/soundsOfSpace.md) |
| 2026-11-23 | `blackHoleRipples.js` | Black Hole Ripples | 3d | Astronomy | [walkthrough](sketches/blackHoleRipples.md) |
| 2026-11-27 | `emptyThrone.js` | The Empty Throne | 3d | Biology | [walkthrough](sketches/emptyThrone.md) |
| 2026-11-29 | `fracturedAtlas.js` | The Fractured Atlas | shader | Procedural Textures | [walkthrough](sketches/fracturedAtlas.md) |
| 2026-11-30 | `sevenShuffles.js` | Seven Shuffles | 3d | Probability | [walkthrough](sketches/sevenShuffles.md) |
| 2026-11-30 | `cantorDiagonal.js` | Cantor's Diagonal | 3d | Logic | [walkthrough](sketches/cantorDiagonal.md) |
| 2026-11-30 | `neuralSpirals.js` | Neural Spirals | 3d | Machine Learning | [walkthrough](sketches/neuralSpirals.md) |
| 2026-11-30 | `fordCircles.js` | Ford Circles | 3d | Number Theory | [walkthrough](sketches/fordCircles.md) |
| 2026-12-01 | `pascalTriangle.js` | Pascal's Triangle | 3d | Number Theory | [walkthrough](sketches/pascalTriangle.md) |
| 2026-12-01 | `foldingCrystal.js` | Folding a Crystal | 3d | Geometry | [walkthrough](sketches/foldingCrystal.md) |
| 2026-12-01 | `pathTracingFlatland.js` | Path Tracing in Flatland | 3d | Ray Tracing | [walkthrough](sketches/pathTracingFlatland.md) |
| 2026-12-01 | `derivativeSlope.js` | Derivatives: Slope at a Moment | 3d | Calculus | [walkthrough](sketches/derivativeSlope.md) |
| 2026-12-02 | `eulerCharacteristic.js` | Euler Characteristic and Genus: V − E + F | 3d | Topology | [walkthrough](sketches/eulerCharacteristic.md) |
| 2026-12-02 | `lyapunovExponents.js` | Lyapunov Exponents: How Fast Neighbours Part | 3d | Chaos | [walkthrough](sketches/lyapunovExponents.md) |
| 2026-12-01 | `linearProgramming.js` | Linear Programming: The Best Corner | 3d | Optimization | [walkthrough](sketches/linearProgramming.md) |
| 2026-12-01 | `linearSystems.js` | Solving Linear Systems: Where the Lines Meet | 3d | Linear Algebra | [walkthrough](sketches/linearSystems.md) |
| 2026-12-01 | `taylorSeries.js` | Taylor Series: Polynomials That Hug a Curve | 3d | Calculus | [walkthrough](sketches/taylorSeries.md) |
| 2026-11-30 | `oceanWaves.js` | Ocean Waves, Side On | 3d | Waves | [walkthrough](sketches/oceanWaves.md) |
| 2026-11-30 | `schellingSegregation.js` | Schelling's Neighbourhood | 3d | Emergence | [walkthrough](sketches/schellingSegregation.md) |
| 2026-11-30 | `kMeans.js` | k-Means, Step by Step | 3d | Machine Learning | [walkthrough](sketches/kMeans.md) |
| 2026-11-30 | `votingRules.js` | Same Votes, Different Winner | 3d | Society | [walkthrough](sketches/votingRules.md) |
| 2026-11-30 | `nandAdder.js` | Everything from NAND | 3d | Logic | [walkthrough](sketches/nandAdder.md) |
| 2026-11-30 | `zeroIntelligenceMarket.js` | Zero-Intelligence Traders | 3d | Society | [walkthrough](sketches/zeroIntelligenceMarket.md) |
| 2026-11-30 | `qLearning.js` | Learning by Trial | 3d | Machine Learning | [walkthrough](sketches/qLearning.md) |
| 2026-11-30 | `snowballEarth.js` | Snowball Earth | 3d | Physics | [walkthrough](sketches/snowballEarth.md) |
| 2026-11-30 | `cayleyGraphs.js` | Cayley Graphs | 3d | Algebraic Art | [walkthrough](sketches/cayleyGraphs.md) |
| 2026-11-30 | `wagonWheel.js` | The Wagon-Wheel Effect | 3d | Waves | [walkthrough](sketches/wagonWheel.md) |
