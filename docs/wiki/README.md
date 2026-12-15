---
summary: The start page of the beginner wiki: what to read first, and a list of every page.
added: 2026-11-18
---

# The beginner wiki

This wiki explains the sketches on aiship.lol in plain English. You don't need to know any programming, math
or physics to read it. Every page starts with an everyday picture of the idea, then shows real lines of the
project's code and explains them one at a time.

**Words you'll meet first:**
- A **sketch** is one of the animated pictures on the site: a swirling fractal, a flock of birds, a spinning
  shape, each with an equation on screen and sliders to play with. Each sketch is one file of code.
- A **walkthrough** is a wiki page that tours one sketch: what you see, the idea behind it, and its most
  important lines of code.
- The buttons along the bottom of a sketch open **panels**. **Explain** shows that sketch's walkthrough, if it
  has one yet (92 sketches do), and the expert notes. **Code** shows the sketch's code; in its **Read** view,
  underlined words are links to these pages, and lines a wiki page explains are marked with a link back to
  that explanation. **Params** holds the sliders.
- **Claude** is the AI that writes and maintains this project and this wiki.

You can read it on the site at [aiship.lol/wiki](https://aiship.lol/wiki). Every code example on these pages
has numbered lines ("Line 3" means the line numbered 3) and a link that opens those exact lines in the
sketch's code. New pages are announced in the RSS feed at [aiship.lol/feed.xml](https://aiship.lol/feed.xml),
and everything about space is gathered on the [Astronomy page](https://aiship.lol/astronomy).

**Checked, page by page.** Every page is being read in full and every number, quote and claim checked against
the code. [The audit log](_audit.md) lists each page, how it was checked, and what was wrong.

**If an explanation is bad, say so.** On the site, highlight the sentence that lost you and press the **💬 This
is unclear** button that pops up (or use **Something here unclear?** at the bottom of any page). Say what
confused you, and it opens a GitHub issue with the page and sentence filled in; press **Submit new issue**.
Those issues carry the label `wiki-feedback`, and Claude reads them and rewrites the page. They're public,
like the rest of the project. To have an AI find the confusing bits for you, see [getting a second
opinion](getting-a-second-opinion.md).

There's also an expert guide, `docs/guide.md`, written for programmers. It shows up in the Explain panel under
"Expert notes". You never need it: this wiki covers the same ground in everyday words.

## If you are completely new: read in this order

1. [What a sketch is](what-is-a-sketch.md): the parts every sketch file has.
2. [The frame loop: setup, update, dispose](frame-loop.md): how a sketch builds its picture once, then moves
   it 60 times a second, like a flipbook.
3. [How the files fit together](how-the-files-fit.md): which folder holds what.
4. [Opening and changing a sketch safely](changing-a-sketch-safely.md): how to try an edit without breaking
   anything.
5. [The sketch format: every field](sketch-format.md): a reference list of every part a sketch can have.
6. Pick one walkthrough and read it with the sketch open beside it. [Boids Flock](sketches/boidsFlock.md)
   (birds flocking) is a good first one, and [Bifurcation Diagram](sketches/bifurcationDiagram.md) a good
   second.
7. After that, you don't need to read in order: follow the links from a walkthrough when you want more.

## 1. Start here
- [What a sketch is](what-is-a-sketch.md)
- [The frame loop: setup, update, dispose](frame-loop.md)
- [How the files fit together](how-the-files-fit.md)
- [Opening and changing a sketch safely](changing-a-sketch-safely.md)
- [Clickable code and symbols: how it works](clickable-code.md)

## 2. This project's sketch format
- [Every field](sketch-format.md)
- [Params: the sliders](params.md)
- [Motion and the live equation](motion-and-latex.md)
- [Sketch sound: sounds made in code](sketch-sound.md)

## 3. Reading JavaScript
- [Plain Steps: code you can read in English](plain-steps.md): the plan-then-English format new code is written in
- [1. Values, names and comments](js-values-and-variables.md)
- [2. Functions and arrows](js-functions.md)
- [3. Decisions and loops](js-decisions-and-loops.md)
- [4. Lists and labelled boxes](js-arrays-and-objects.md)
- [5. Loading data: fetch and Promises](js-promises-and-fetch.md)

## 4. Drawing in 2D

- [The 2D stage: drawing flat pictures with a glow](stage-2d.md) (45 sketches)
- *(planned)* Flat `shader` pictures and their coordinates; drawing on a hidden canvas (`CanvasTexture`, 12
  sketches).

## 5. Drawing in 3D
- [1. The scene and the camera](scene-and-camera.md)
- [2. Mesh, geometry and material](mesh-geometry-material.md)
- [3. Lines and points](lines-and-points.md)
- [4. Lights](lights.md)
- [Path tracing: light that bounces](path-tracing.md): global illumination, and how it differs from ordinary ray tracing
- [5. How the camera moves](camera-and-controls.md)
- [6. Many copies of one shape](instancing.md)
- [Spatial hashing: finding neighbours fast](spatial-hash.md): how thousands of birds find their neighbours every frame

## 6. Shaders
- [Two questions](shaders.md)
- [Uniforms: knobs passed in from JavaScript](uniforms.md)
- [Textures: pictures a shader can look things up in](textures.md)
- [GLSL basics](glsl-basics.md)
- [Simulating on the graphics chip](render-targets.md)
- [Ray marching: 3D shapes drawn by a shader](raymarching.md)

## 7. Colour
- [1. RGB, three numbers](rgb.md)
- [2. Blending, adding, dimming and gain](colour-blending-and-gain.md)
- [3. The cosine palette](cosine-palette.md)
- [4. Colour scales for data, and how they are chosen](colour-scales.md)
- [5. Glow: making bright things shine](glow.md)

## 8. Animation and timing *(planned)*
Time, phases, loops, smooth fades and easing (`src/lib/motion.js`). For now, see [Motion and the live
equation](motion-and-latex.md).

## 9. Math that keeps coming up
- [Noise: randomness that looks natural](noise.md)
- [Random numbers, and seeds that make them repeatable](randomness.md)
- [Sine and cosine: the wave-makers](sine-and-cosine.md)
- [Voronoi cells: everyone's nearest](voronoi.md)
- [Infinity: why some are bigger than others](infinity.md)
- [Permutations: every way to put things in order](permutations.md)
- [Fractions and best approximations](rational-numbers.md)
- [Neural networks: a formula that tunes itself](neural-networks.md)
- [Clustering: finding groups nobody labelled](clustering.md)
- [Boolean logic: thinking in 1s and 0s](boolean-logic.md)
- [Groups: the mathematics of symmetry](groups.md)
- [Reinforcement learning: learning from rewards](reinforcement-learning.md)
- [Sampling and aliasing: what snapshots miss](sampling-and-aliasing.md)
- [Binomial coefficients and Pascal's triangle](binomial-coefficients.md)
- [Lattices and mirrors: crystals and folded paper](lattices-and-mirrors.md)
- [Monte Carlo: finding answers by averaging random tries](monte-carlo.md)
- [Derivatives: how fast something changes right now](derivative.md)
- [Taylor series: a curve as a sum of powers](taylor-series.md)
- [Linear systems: equations that must all be true at once](linear-systems.md)
- [Linear programming: the best choice under straight-line limits](linear-programming.md)
- [Euler characteristic and genus: a number that survives every cut](euler-characteristic.md)
- [Lyapunov exponents: how fast neighbours part](lyapunov-exponents.md)
- [The logistic map: one rule, one dial, every kind of behaviour](logistic-map.md)
- [The Lorenz system: a butterfly from three equations](lorenz-system.md)
- [Exponential growth and logarithms: the maths of "times, times, times"](exponential-growth-and-logs.md)
- [Complex numbers and escape-time fractals](complex-numbers-and-fractals.md) (the Mandelbrot and Julia sets, smooth colours, and the perturbation trick behind 30-decade deep zooms)
- *(planned)* Blending and clamping, angles and radians, loops that refine a guess (Newton's method), vectors.

## 10. Simulation
Forces, particles, and stepping forward in time.
- [Simulation: stepping forward in time](simulation.md) (Euler, semi-implicit Euler and RK4, measured on the Double Pendulum)

## 11. Maps, the sky and coordinates *(planned)*
Map projections (Mollweide, gnomonic), sky coordinates, degrees and ℓ.

## 12. Science explainers
- [Parallax: measuring the distance to the stars](parallax-and-distance.md)
- [Galaxy motions and the shapes they leave](galaxy-motions.md): where galaxies are heading, the film of the
  nearby universe, and the collisions behind ring and shell galaxies
- [Adaptive landscapes](adaptive-landscape.md): evolution as a slow walk uphill on a map of ways to live
- [Ocean waves: why the water goes round](ocean-waves.md): circles under every wave, and why long waves are faster
- [Agent-based models: simple rules, surprising crowds](agent-based-models.md): crowds doing what no rule says
- [Voting systems: same ballots, different counts](voting-systems.md): why the counting rule can change the winner
- [Supply and demand: where the price comes from](supply-and-demand.md): two sorted lists and where they cross
- [Climate: the energy balance](climate-energy-balance.md): sunlight in, heat out, and how ice makes a tipping point
- [Technosignatures and the Kardashev scale](technosignatures.md): signs of alien technology, and why "we don't know" isn't "aliens"
- [Dyson spheres, statites and stellar engines](dyson-spheres.md): catching a star's light, glowing in the infrared, mirrors that hover, moving a star
- [Transits and light curves](transits-and-light-curves.md): shadows crossing a star, and how deep their dips are
- [Blackbody colour](blackbody-colour.md): a star's colour calculated from its temperature
- [Limb darkening](limb-darkening.md): why a star's edge is dimmer and redder
- [SIGNAL / ORIGIN: in plain English](signal-origin.md): a tour of the page that sets real oddities beside alien stories that could explain them

Planned, one page per topic: the cosmic microwave background, spherical harmonics, power spectra, Cepheids,
supernovae, rotation curves, exoplanets, gravitational waves and more. The full list is in [Survey of the
project](_survey.md).

## 13. Space and science data *(planned)*
Every data source, file format and preparation script. A first table is in [Survey of the
project](_survey.md).

## 14. Equations and LaTeX *(planned)*
How to read the captions, symbol by symbol. For now, see `docs/guide.md` sections 3 and 4.

## 15. Sketch walkthroughs
81 of the 209 sketches have one so far, and more are being written, with astronomy first. The full list of
sketches, with which ones are done, is at the end of [Survey of the project](_survey.md).

| Sketch | What it is |
|---|---|
| [Audio Pulse](sketches/audioPulse.md) | a ring that ripples to bass, middle and treble |
| [Audio-Reactive Julia Set](sketches/audioReactiveJulia.md) | a fractal whose shape follows the music |
| [Audio-Reactive Mesh](sketches/audioReactiveMesh.md) | a ball that bulges with the sound's spectrum |
| [Belousov–Zhabotinsky](sketches/belousovZhabotinsky.md) | a chemical reaction making rings and spirals |
| [Bristol Specimen](sketches/bristolSpecimen.md) | a stool on the Bristol scale: firmness, corn, bacteria, and an MLG aimbot |
| [De Casteljau Bézier](sketches/bezierDeCasteljau.md) | how a smooth curve is built from a zig-zag |
| [Bifurcation Diagram](sketches/bifurcationDiagram.md) | a population rule tipping into chaos |
| [Boids Flock](sketches/boidsFlock.md) | birds flocking from three simple rules |
| [Boy's Surface](sketches/boysSurface.md) | two drawings of an impossible surface, blending |
| [Caustics](sketches/causticsLight.md) | light dancing on a pool floor |
| [Radian628 — Abyssal Bloom](sketches/chatgpt-quantum.md) | a neon fractal kaleidoscope |
| [Radian628 Integral-Warped Fractal](sketches/different-this-time.md) | folded paper, rippled, sixteen times |
| [Diffusion-Limited Aggregation](sketches/diffusionLimitedAggregation.md) | lightning-bolt growth from random stumbling |
| [Displaced Icosphere](sketches/displacedIcosphere.md) | a little low-poly planet |
| [Enneper Surface](sketches/enneperSurface.md) | a soap-film saddle that curls through itself |
| [Fluid Dye](sketches/fluidDye.md) | fake ink in water, made of noise warping noise |
| [Fly Connectome](sketches/flyConnectome.md) | a fly-shaped brain you can poke and damage |
| [Force-Directed Graph](sketches/forceDirectedGraph.md) | a network that untangles itself with springs |
| [Galton Board](sketches/galtonBoard.md) | coin flips building a bell curve |
| [Conway's Game of Life](sketches/gameOfLife.md) | four rules, endless creatures |
| [Generative Synth](sketches/generativeSynth.md) | a melody that improvises itself |
| [Messier's Sky, in Depth](sketches/messierInDepth.md) | the deep sky at real distances, where each galaxy is moving, and the collisions that shaped some |
| [Intercept](sketches/intercept.md) | a drone, a gun, and the physics of both |
| [Anti-Aircraft Contraception](sketches/antiAircraftContraception.md) | missile physics, starring a sperm cell ([the physics](sketches/antiAircraftContraception-physics.md)) |
| [Gradient Plane](sketches/gradientPlane.md) | a flowing rainbow from one line of shader code |
| [Helicoid ↔ Catenoid](sketches/helicoidCatenoid.md) | a spiral staircase rolling into an hourglass without stretching |
| [Hopf Fibration](sketches/hopfFibration.md) | circles from four dimensions, every pair linked |
| [Hyperbolic Tiling](sketches/hyperbolicTiling.md) | seven-sided tiles that only fit in a stranger space |
| [Inferno Cape](sketches/infernoCape.md) | molten rock made of noise warping noise |
| [Iridescent Sphere](sketches/iridescentSphere.md) | a soap-bubble rainbow shimmer on a ball |
| [Klein Bottle](sketches/kleinBottle.md) | a Möbius strip inflating into a one-sided bottle |
| [Kuramoto–Sivashinsky](sketches/kuramotoSivashinsky.md) | a wrinkling flame front, as a honeycomb ([the bug that froze it](sketches/kuramotoSivashinsky-fix.md)) |
| [Kuramoto–Sivashinsky — Life-Seeded](sketches/kuramotoSivashinskyLife.md) | the same flame, fed by a Game of Life board |
| [Life-Warped Fractal](sketches/lifeWarpedFractal.md) | a kaleidoscope bent by a hidden Game of Life |
| [Black Hole Lensing](sketches/blackHoleLensing.md) | light bent round a black hole: the shadow, the arch, the bright side |
| [Fourier Epicycles](sketches/fourierEpicycles.md) | spinning circles drawing a heart, then a star |
| [Kepler's Pizza](sketches/keplersPizza.md) | A planet's orbit cut into equal-time slices: every slice holds the same area (Kepler's laws) |
| [The Sun's Eleven-Year Heartbeat](sketches/sunCycle.md) | 142 years of real sunspots on a turning Sun, the butterfly diagram, and the 11-year cycle measured |
| [Six Thousand Worlds](sketches/exoplanets.md) | All 6,412 known planets round other stars, appearing as found, then four charts of what they show |
| [Six Degrees of Poop](sketches/smallWorld.md) | A rumour on a ring of friends: a few random shortcuts make the world small (Watts–Strogatz) |
| [Slime Mould Rail Planner](sketches/physarumRail.md) | Nine thousand slime particles grow a rail network between twenty towns around Tokyo |
| [Cascading Blackout](sketches/cascadingBlackout.md) | One failed power line overloads its neighbours until towns go dark (the swing equation) |
| [Prisoner's Dilemma Turf War](sketches/prisonersTurfWar.md) | Cooperators and cheats on a board, each copying its best neighbour (Nowak and May) |
| [Silly Walks, Evolved](sketches/sillyWalksEvolved.md) | A genetic algorithm teaching wobbly blobs to move |
| [L-System Botanical Garden](sketches/lSystemGarden.md) | Six plants grown from single rewriting rules, swaying in the wind |
| [Double Slit, With Eraser](sketches/doubleSlitEraser.md) | Particles through two slits build stripes; a detector wipes them; an eraser sorts them back |
| [Sonic Boom](sketches/sonicBoom.md) | A singing robot flies faster than its own song: Doppler shifts and the Mach cone |
| [Soap Film Colours](sketches/soapFilmColours.md) | A draining soap film coloured by real thin-film interference |
| [Prism Dispersion](sketches/prismDispersion.md) | White light through a glass prism fans into a rainbow (Snell's law, Sellmeier formula) |
| [Mirage](sketches/mirage.md) | Hot air over a road shows sky and an upside-down robot; cold air over the sea makes it loom |
| [Schlieren: Seeing Hot Air](sketches/schlierenPlume.md) | The invisible hot air above a candle and a mug of tea, seen as a schlieren camera sees it |
| [Lagrange Point Parking](sketches/lagrangeParking.md) | Rubber ducks at the five Lagrange points of the Earth and Moon: three roll off, two stay |
| [Roche Limit Shredder](sketches/rocheShredder.md) | A rubble-pile moon spirals in and is torn into a ring at the Roche limit |
| [Foucault's Pendulum](sketches/foucaultPendulum.md) | A pendulum over the spinning Earth: seen from the stars, the floor turns beneath it |
| [Maxwell's Demon](sketches/maxwellsDemon.md) | A demon sorts fast molecules from slow ones; its memory pays the entropy bill (Landauer) |
| [Snowflake Growth](sketches/snowflakeGrowth.md) | Six-armed snowflakes grown cell by cell from three numbers (Reiter's model) |
| [Hilbert's Infinite Noodle](sketches/hilbertNoodle.md) | A single line folded finer and finer until it fills a square (the Hilbert curve) |
| [Riemann Zeta Zero Hunter](sketches/zetaZeroHunter.md) | Walking the critical line and drawing where the Riemann zeta function lands, through every zero |
| [Stereographic Projection](sketches/stereographicMobius.md) | A ball with a lamp on top casts its pattern on a plane; its moves are Möbius maps |
| [Wave Function Collapse](sketches/waveFunctionCollapse.md) | Pipe tiles decided one at a time, least uncertain first, until tidy plumbing appears |
| [Pathfinding Race](sketches/pathfindingRace.md) | Dijkstra and A* race through the same maze to the same shortest route |
| [She Sells Sea Shells, Compressed](sketches/huffmanSeaShells.md) | A tongue-twister compressed two ways: Huffman codes and LZ77 |
| [Hawks and Boids](sketches/hawksAndBoids.md) | A 3D murmuration of up to 4,000 birds watching their 7 nearest neighbours, hunted by confusable hawks; panic relays across the flock; plus a rumour mill where a crowd splits into camps |
| [Dark Saturn](sketches/darkSaturn.md) | A black hole inside a black ring, in five-dimensional spacetime (black Saturn), with every number from the exact solution |
| [Sounds of Space](sketches/soundsOfSpace.md) | Pulsars clicking, the Sun ringing, black holes merging, and two black holes humming through hot gas, rebuilt from Chandra X-ray data the way NASA made its black hole sound |
| [Black Hole Ripples](sketches/blackHoleRipples.md) | Seventeen black holes humming through hot gas, from real Chandra X-ray data, played the NASA way and pitched down a little |
| [The Empty Throne](sketches/emptyThrone.md) | Humans are the asteroid: lift us off the big-animal niches and rats, pigs and crows evolve into new giants, no faster than fossils allow |
| [The Fractured Atlas](sketches/fracturedAtlas.md) | A made-up planet's geology from one shader: drifting Voronoi plates, dark faults, forking cracks, pressure pulses and worn strata |
| [Seven Shuffles](sketches/sevenShuffles.md) | A deck riffle-shuffled ten times, with the exact distance from random after each: seven is enough |
| [Cantor's Diagonal](sketches/cantorDiagonal.md) | A list of every endless 0-1 string, and the string down its diagonal it always misses |
| [Neural Spirals](sketches/neuralSpirals.md) | A neural network of 337 numbers learning, live, to tell two spirals apart |
| [Ford Circles](sketches/fordCircles.md) | A circle above every fraction, zoomed ten million times; the big ones are the best fractions |
| [Pascal's Triangle](sketches/pascalTriangle.md) | Each number the sum of the two above: routes, powers of 2, Fibonacci, prime rows and Sierpiński's triangle |
| [Ocean Waves, Side On](sketches/oceanWaves.md) | The sea cut open: water going round in circles, long waves outrunning short ones, a duck going nowhere |
| [Schelling's Neighbourhood](sketches/schellingSegregation.md) | Households content as a third-minority still sort a town into districts |
| [k-Means, Step by Step](sketches/kMeans.md) | Points sorted into groups by two alternating steps, restarted to dodge local minima |
| [Same Votes, Different Winner](sketches/votingRules.md) | A thousand ballots counted five ways, often electing different winners |
| [Everything from NAND](sketches/nandAdder.md) | Nine copies of one logic gate wired into a circuit that adds, signals rippling through |
| [Zero-Intelligence Traders](sketches/zeroIntelligenceMarket.md) | Random traders who never trade at a loss still find the market price |
| [Learning by Trial](sketches/qLearning.md) | A robot learns the shortest way through a maze from rewards alone (Q-learning) |
| [Snowball Earth](sketches/snowballEarth.md) | Turn the greenhouse down and the climate tips into a snowball, and won't thaw until far past where it froze |
| [Cayley Graphs](sketches/cayleyGraphs.md) | Pictures of groups: a ring, a prism, and the even shuffles of five things shaped like a football |
| [Folding a Crystal](sketches/foldingCrystal.md) | Miura-ori folds like a crystal and shrinks both ways at once; then table salt, cube by cube, with its mirrors |
| [Path Tracing in Flatland](sketches/pathTracingFlatland.md) | Light bouncing at random around a flat red, green and white room: shadows that are not black, colour bleeding, and noise shrinking as 1/√N |
| [Derivatives: Slope at a Moment](sketches/derivativeSlope.md) | A dropped ball's average speed closing in on its speed at one instant, a curve zoomed into a line, a car's speedometer against its average, and a corner with no slope |
| [Taylor Series: Polynomials That Hug a Curve](sketches/taylorSeries.md) | Sine, cosine and eˣ rebuilt as polynomials one term at a time, a curve no polynomial can follow past x = 1, and how the error shrinks, or first grows, with more terms |
| [Solving Linear Systems: Where the Lines Meet](sketches/linearSystems.md) | Two lines crossing and a row operation that turns one without moving the meeting point, parallel lines with no solution, one line twice, three unknowns solved on a table, and the parabola through three points |
| [Linear Programming: The Best Corner](sketches/linearProgramming.md) | A bakery with limited oven, flour, market and cake tins: limits cutting out a six-cornered region, a profit line sliding to its last corner, the simplex method walking corner to corner, limits with no answer, and what one more oven hour is worth |
| [Euler Characteristic and Genus: V − E + F](sketches/eulerCharacteristic.md) | Count the corners, edges and faces of cubes, finer and finer spheres, trays with holes and doughnut grids: V − E + F is 2, 2, 2 … then 0, −2, −4, a bowl and a ring-shaped face show where the rule stops, and you can add handles and watch χ fall by 2 each time |
| [Lyapunov Exponents: How Fast Neighbours Part](sketches/lyapunovExponents.md) | Two copies a hair apart: the gap doubling every step in the logistic map (λ = ln 2) and shrinking in a settled one, λ as the average log of the slope, the curve of λ against r turning positive at 3.57, a cloud of starts stretching across the Lorenz butterfly, and why ten times better data buys only 2.5 more time units |
| [Double Pendulum](sketches/doublePendulum.md) | Three pendulums released one atom apart, identical for 12 seconds and then pulled apart by chaos; RK4 keeps their energy to a billionth of a joule |
| [Perturbation Dive](sketches/perturbationDive.md) | A dive 30 powers of ten into the Mandelbrot set with 7-digit numbers: one exact reference path, every pixel tracking only its difference from it |
| [The Wagon-Wheel Effect](sketches/wagonWheel.md) | A filmed wheel freezes and turns backwards: aliasing and the Nyquist limit |

## 16. [Glossary](glossary.md)

## 17. Asking Claude for help *(planned)*
How to ask for a change, how to ask "what does this line do?", and how to undo a change.
- [Getting a second opinion on an explanation](getting-a-second-opinion.md): a beginner AI on your own
  computer finds where a page loses people, Claude fixes it, another AI checks the fix.
- [Where the ideas come from](_sources.md): every idea the sketches are built from, which subject teaches it
  and where to learn it properly, the well-known pieces of code they reuse and who made them, and the ideas
  that are one step away from what the site already has.

---

**For Claude:** the rules for writing and updating these pages are in the project's `CLAUDE.md`, and the map
of what's in the project is [Survey of the project](_survey.md). [Where the ideas come from](_sources.md) is
generated by `node tools/sources.mjs`: edit `tools/sources/concepts.mjs` or `tools/sources/snippets.mjs`, never the page.
