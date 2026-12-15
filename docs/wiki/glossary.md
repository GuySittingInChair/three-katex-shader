---
summary: Every technical word used on the site, explained in a line, with a link to the page that covers it.
added: 2026-11-18
---

# Glossary

One line per word, in alphabetical order, with a link to the page that explains it. Pages marked *(planned)*
don't exist yet; until then the link goes to the closest page that does.

- **A* search**: a shortest-route search that ranks places by steps taken plus a guess of the steps left; with
  a guess that never overestimates, it is guaranteed to find a shortest route. → [Pathfinding Race: in plain
  English](sketches/pathfindingRace.md)
- **absolute magnitude**: how bright a star would look from a standard 10 parsecs away, so stars can be
  compared fairly. → [Parallax: measuring the distance to the stars](parallax-and-distance.md)
- **actions**: extra buttons a sketch adds to the Params panel, like "Poke the dish". → [The sketch format:
  every field](sketch-format.md)
- **adaptive landscape**: a map of possible animals where height is how well each would do; evolution climbs it.
  Also called a fitness landscape. → [Adaptive landscapes](adaptive-landscape.md)
- **additive blending**: overlapping light adds up and gets brighter, like overlapping torch beams. → [Colour
  2: blending, adding, dimming and gain](colour-blending-and-gain.md)
- **agent-based model**: a simulation of many simple individuals (agents), each following its own rules, to
  see what the crowd does. → [Agent-based models: simple rules, surprising crowds](agent-based-models.md)
- **aggregation**: things clumping together and sticking. → [Diffusion-Limited Aggregation: in plain
  English](sketches/diffusionLimitedAggregation.md)
- **aimbot**: a video-game cheat that aims for you. The Bristol Specimen has a joke one that shoots the corn out. → [Bristol Specimen: in plain English](sketches/bristolSpecimen.md)
- **albedo**: the share of sunlight a surface or planet reflects straight back; fresh snow about 0.8, ocean
  about 0.06, Earth as a whole about 0.3. → [Climate: the energy balance](climate-energy-balance.md). In a path tracer, how much of each colour of light a wall sends on at each bounce (white walls 0.75). → [Path tracing: light that bounces](path-tracing.md)
- **aliasing**: something fast, recorded in snapshots too far apart, showing up disguised as something slower or
  backwards. → [Sampling and aliasing: what snapshots miss](sampling-and-aliasing.md)
- **alpha**: a colour's fourth number, how solid it is: 1 solid, 0 invisible. → [Colour 1: RGB, three
  numbers](rgb.md)
- **angle defect (bend)**: a corner's shortfall from a full turn: 360° minus the angles of the faces that meet there (a cube corner: 360° − 270° = 90°). Over a closed surface of flat faces, the bends add up to 360° × (V − E + F). → [Euler characteristic and genus: a number that survives every cut](euler-characteristic.md)
- **attractor**: a state, or set of states, that a system settles onto or keeps circling whatever its start; the Lorenz butterfly is one. → [The Lorenz system: a butterfly from three equations](lorenz-system.md)
- **augmented matrix**: a table of numbers for a linear system: one row per equation, the numbers in front of the unknowns, then the right-hand side after a bar. → [Linear systems: equations that must all be true at once](linear-systems.md)
- **back-substitution**: once the table is a staircase, solving the last row first and putting each answer back into the rows above it. → [Linear systems: equations that must all be true at once](linear-systems.md)
- **Bristol Stool Form Scale**: a 7-type chart of stool shapes, from hard lumps to liquid, that doctors use to judge how long food took to pass through. → [Bristol Specimen: in plain English](sketches/bristolSpecimen.md)
- **butterfly effect**: the idea that a tiny change at the start, such as a butterfly's wingbeat, can grow into a large difference later; another name for sensitive dependence. → [Lyapunov exponents: how fast neighbours part](lyapunov-exponents.md)
- **classification of surfaces**: the standard theorem that every closed, connected, two-sided surface is a ball with some number of handles, so its Euler characteristic 2 − 2g tells you which one it is. → [Euler characteristic and genus: a number that survives every cut](euler-characteristic.md)
- **closed surface**: a surface with no rim: every edge of its mesh is shared by exactly two faces, as on a ball or a doughnut. → [Euler characteristic and genus: a number that survives every cut](euler-characteristic.md)
- **coefficient**: the number multiplied in front of a power in a polynomial: in 3x² − 5x + 2, the
  coefficients are 3, −5 and 2. → [Taylor series: a curve as a sum of powers](taylor-series.md)
- **consistent**: a system of equations that has at least one solution (one, or infinitely many). → [Linear systems: equations that must all be true at once](linear-systems.md)
- **constraint**: one of the limits in a linear program, such as "oven hours used must be at most 24"; each is an inequality. → [Linear programming: the best choice under straight-line limits](linear-programming.md)
- **convergence**: a list of answers closing in on one number as it goes on; a series converges where its
  partial sums do, and diverges where they do not. → [Taylor series: a curve as a sum of
  powers](taylor-series.md)
- **cycle (repeating values)**: a list of values a rule visits again and again in order, such as boom, bust, boom, bust. → [The logistic map: one rule, one dial, every kind of behaviour](logistic-map.md)
- **degree (of a polynomial)**: the biggest power in a polynomial: x + x²/2 has degree 2. → [Taylor series: a
  curve as a sum of powers](taylor-series.md)
- **dependent**: a consistent system with infinitely many solutions, because at least one equation says nothing the others do not. → [Linear systems: equations that must all be true at once](linear-systems.md)
- **differential equation**: a rule saying how fast something is changing, based on where it is now; the Lorenz system is three of them. → [The Lorenz system: a butterfly from three equations](lorenz-system.md)
- **disc (topology)**: a flat patch with no hole in it, like a coin; the counting rule V − E + F needs every face to be one. → [Euler characteristic and genus: a number that survives every cut](euler-characteristic.md)
- **divergence theorem**: a rule that gets the volume inside a closed skin by adding up something over the skin alone. → [Bristol Specimen: in plain English](sketches/bristolSpecimen.md) *(concept page planned)*
- **e (Euler's number)**: a fixed constant, about 2.718, which lets "multiplied by the same factor every step" be written as a rate that adds up: a factor of 2 is e to the power 0.693. → [Exponential growth and logarithms: the maths of "times, times, times"](exponential-growth-and-logs.md)
- **easing**: a curve that shapes a movement over time: starting slow, ending slow, or overshooting and settling back. → [Bristol Specimen: in plain English](sketches/bristolSpecimen.md) *(concept page planned)*
- **Euler characteristic**: the number (corners) − (edges) + (faces) of a mesh on a surface; it is the same for every mesh of that surface: 2 for a ball, 0 for a doughnut, 2 − 2g for g holes. Written χ. → [Euler characteristic and genus: a number that survives every cut](euler-characteristic.md)
- **exponential growth**: growth by multiplying by the same factor again and again, so the quantity changes faster the bigger it already is (and shrinks the same way if the factor is below 1). → [Exponential growth and logarithms: the maths of "times, times, times"](exponential-growth-and-logs.md)
- **factor (multiplier)**: the number you multiply by at each step; above 1 grows, below 1 shrinks, exactly 1 changes nothing. → [Exponential growth and logarithms: the maths of "times, times, times"](exponential-growth-and-logs.md)
- **feasible region**: the set of all plans that obey every limit; in a linear program it is a flat shape with straight edges and corners. → [Linear programming: the best choice under straight-line limits](linear-programming.md)
- **fixed point (resting point)**: a state the rule leaves unchanged, such as a population of 0.6429 at r = 2.8; also called a steady value. → [The logistic map: one rule, one dial, every kind of behaviour](logistic-map.md)
- **Gauss–Bonnet theorem**: the fact that the curvature of a closed smooth surface, added up over all of it, is 2π times its Euler characteristic. → [Euler characteristic and genus: a number that survives every cut](euler-characteristic.md)
- **Gaussian elimination**: solving a linear system by row operations that make zeros, left to right, until the last row has one unknown. → [Linear systems: equations that must all be true at once](linear-systems.md)
- **genus**: the number of holes (handles) of a closed surface: a ball has 0, a doughnut or a coffee mug 1. → [Euler characteristic and genus: a number that survives every cut](euler-characteristic.md)
- **glTF**: the standard file format for 3D models on the web (shape, materials, and sometimes animation), often
  saved as a single .glb file. → [SIGNAL / ORIGIN: in plain English](signal-origin.md)
- **growth rate (per step)**: the natural logarithm of the factor a quantity is multiplied by each step: 0.693 means doubling, 0 means no change, −0.223 means shrinking by a fifth. A Lyapunov exponent is one. → [Exponential growth and logarithms: the maths of "times, times, times"](exponential-growth-and-logs.md)
- **inconsistent**: a system of equations with no solution; elimination ends in a false row such as 0 = −3. → [Linear systems: equations that must all be true at once](linear-systems.md)
- **inequality**: a rule that one side must be at most (≤) or at least (≥) the other, such as 6x + 4y ≤ 24; its picture is one side of a line. → [Linear programming: the best choice under straight-line limits](linear-programming.md)
- **infeasible**: a linear program whose limits contradict each other, so no plan obeys them all and the feasible region is empty. → [Linear programming: the best choice under straight-line limits](linear-programming.md)
- **Lagrange bound**: a guaranteed ceiling on how wrong a Taylor polynomial can be: the next term, taken at
  full size. → [Taylor series: a curve as a sum of powers](taylor-series.md)
- **Landauer limit**: the least energy physics allows for erasing one bit of information, about 3 × 10⁻²¹ joules
  at room temperature; colder computers can go lower. → [SIGNAL / ORIGIN: in plain English](signal-origin.md)
- **light delay**: how long light (and so any message) takes to cross a distance: 8 minutes from the Sun to
  Earth, years between stars. → [SIGNAL / ORIGIN: in plain English](signal-origin.md)
- **Lorenz system**: three linked equations from a 1963 toy model of air heated from below; with the classic settings its point wanders for ever on a butterfly-shaped path and never repeats. → [The Lorenz system: a butterfly from three equations](lorenz-system.md)
- **Lyapunov exponent**: the number λ that says how fast two nearly identical starts drift apart: the gap is multiplied by about e^λ per step. Positive means chaos, negative means settling. → [Lyapunov exponents: how fast neighbours part](lyapunov-exponents.md)
- **mesh edge**: a straight line between two corners of a mesh, shared by two faces on a closed surface. → [Euler characteristic and genus: a number that survives every cut](euler-characteristic.md)
- **mesh face**: one flat piece of a mesh, such as a triangle or a square, bounded by edges. → [Euler characteristic and genus: a number that survives every cut](euler-characteristic.md)
- **physically based material**: a surface described by a few real-world numbers (colour, how metal-like, how
  rough, whether it glows), so any program lights it the same way. → [SIGNAL / ORIGIN: in plain
  English](signal-origin.md)
- **truss**: a lattice beam of struts and diagonal braces, like a crane's arm: stiff and light, the backbone of
  large spacecraft. → [SIGNAL / ORIGIN: in plain English](signal-origin.md)
- **yield stress**: how hard you must push a soft solid (toothpaste, mayonnaise, stool) before it flows instead of holding its shape. → [Bristol Specimen: in plain English](sketches/bristolSpecimen.md) *(concept page planned)*
- **ångström** (Å): a ten-billionth of a metre, the usual unit for distances between atoms; table salt's repeating cube is 5.64 Å across. → [Lattices and mirrors: crystals and folded paper](lattices-and-mirrors.md)
- **arcsecond**: a 3,600th of a degree; a milliarcsecond (mas) is a thousandth of that. → [Parallax: measuring
  the distance to the stars](parallax-and-distance.md)
- **array**: a numbered list of values, written `[ ]`, counting from 0. → [Reading JavaScript 4: lists
  (arrays) and labelled boxes (objects)](js-arrays-and-objects.md)
- **Arrow's impossibility theorem**: no voting rule based on rankings can satisfy a short list of fairness
  conditions all at once (Arrow, 1951). → [Voting systems: same ballots, different counts](voting-systems.md)
- **async / await**: marks a recipe that can pause to wait for a download without freezing the page. →
  [Reading JavaScript 5: loading data (`fetch`, `Promise`, `await`)](js-promises-and-fetch.md)
- **attribute**: a list holding one value per corner of a shape (position, colour). → [Drawing in 3D 2: mesh,
  geometry and material](mesh-geometry-material.md)
- **auxetic**: shrinking in both directions when squeezed in one (most materials bulge out instead); also said as "a negative Poisson's ratio". Folded Miura-ori is auxetic. → [Lattices and mirrors: crystals and folded paper](lattices-and-mirrors.md)
- **bell curve**: the hill shape of heights, exam marks and errors: most near the middle, few at the edges. →
  [Galton Board: in plain English](sketches/galtonBoard.md)
- **binomial coefficient**: "n choose k": the number of ways to choose k things from n, n! ÷ (k! × (n − k)!); the numbers in Pascal's triangle. → [Binomial coefficients and Pascal's triangle](binomial-coefficients.md)
- **bisection**: finding where something crosses zero by repeatedly halving a range and keeping the half where
  the sign changes. → [Lagrange Point Parking: in plain English](sketches/lagrangeParking.md)
- **bit**: one binary digit, 0 or 1: the smallest piece of information. → [Maxwell's Demon: in plain
  English](sketches/maxwellsDemon.md)
- **black hole shadow**: the dark disc where light aimed too close to a black hole falls in, about 5.2 of its
  mass units across. → [Black Hole Lensing: in plain English](sketches/blackHoleLensing.md)
- **black ring**: a black hole shaped like a ring (a doughnut), possible only with an extra dimension of
  space; its spin keeps it from collapsing. → [Dark Saturn: in plain English](sketches/darkSaturn.md)
- **black Saturn**: an exact solution of Einstein's equations in five-dimensional spacetime: a round black
  hole inside a black ring, in balance (Elvang and Figueras, 2007). → [Dark Saturn: in plain
  English](sketches/darkSaturn.md)
- **blackbody**: something that glows only because it is hot, not because it reflects light; its colour depends only on its temperature. Stars are close to blackbodies. → [Blackbody colour](blackbody-colour.md)
- **boids**: Craig Reynolds's simulated birds (1987): separation, alignment and cohesion with nearby
  neighbours make a flock. → [Hawks and Boids: in plain English](sketches/hawksAndBoids.md)
- **Borda count**: a voting rule giving points for every place on every ballot (4, 3, 2, 1, 0 for five
  candidates). → [Voting systems: same ballots, different counts](voting-systems.md)
- **Born rule**: in quantum mechanics, the chance of finding a particle somewhere is the square of its wave's
  size there. → [Double Slit, With Eraser: in plain English](sketches/doubleSlitEraser.md)
- **bounded confidence**: being swayed only by people whose opinion is already close to yours (Hegselmann and
  Krause, 2002). → [Hawks and Boids: in plain English](sketches/hawksAndBoids.md)
- **Box–Muller method**: a recipe that turns two evenly spread random numbers into one bell-curve (normal) random number. → [Clustering: finding groups nobody labelled](clustering.md)
- **breadth-first search**: exploring a network in rings: everything one step away, then two steps, and so on;
  finds the fewest steps to everywhere. → [Six Degrees of Poop: in plain English](sketches/smallWorld.md)
- **buoyancy**: the upward push on something lighter than what surrounds it, such as warm air in cool air. →
  [Schlieren: Seeing Hot Air: in plain English](sketches/schlierenPlume.md)
- **butterfly diagram**: a chart of where on the Sun the sunspots were, year by year; each 11-year cycle makes
  a pair of wing shapes as spots start far from the equator and drift towards it. → [The Sun's Eleven-Year
  Heartbeat: in plain English](sketches/sunCycle.md)
- **Bézier curve**: a smooth curve pulled towards a few control points, as in drawing programs. → [De
  Casteljau Bézier: in plain English](sketches/bezierDeCasteljau.md)
- **bifurcation**: the moment one steady behaviour splits into two, like a population starting to boom and
  bust. → [Bifurcation Diagram: in plain English](sketches/bifurcationDiagram.md)
- **binary file (`.bin`)**: numbers packed as raw bytes to keep downloads small. → [Reading JavaScript 5:
  loading data (`fetch`, `Promise`, `await`)](js-promises-and-fetch.md)
- **binomial distribution**: how often you get each number of heads from a set of coin flips. → [Galton Board:
  in plain English](sketches/galtonBoard.md)
- **bloom**: another name for glow. → [Glow: making bright things shine](glow.md)
- **burn-in**: running a rule many times and throwing the results away, so it settles first. → [Bifurcation
  Diagram: in plain English](sketches/bifurcationDiagram.md)
- **camera**: the viewpoint the 3D scene is photographed from. → [Drawing in 3D 1: the scene and the
  camera](scene-and-camera.md)
- **Cantor's diagonal argument**: the proof that no list can hold every endless string of 0s and 1s: flip the
  list's diagonal digits and you get a string it missed. → [Cantor's Diagonal: in plain
  English](sketches/cantorDiagonal.md)
- **CanvasTexture**: a picture drawn on a hidden flat canvas, then used in the scene. → [Textures: pictures a
  shader can look things up in](textures.md)
- **Carrington rotation**: one turn of the Sun as seen from the Earth, 27.3 days, numbered since 1853; also
  the Sun's own map grid (Carrington longitude). → [The Sun's Eleven-Year Heartbeat: in plain
  English](sketches/sunCycle.md)
- **cascade**: a chain of failures, each one causing the next. → [Cascading Blackout: in plain
  English](sketches/cascadingBlackout.md)
- **category**: the gallery shelf a sketch sits on. → [The sketch format: every field](sketch-format.md)
- **catenoid**: the hourglass-shaped soap film stretched between two rings held apart. → [Helicoid ↔ Catenoid:
  in plain English](sketches/helicoidCatenoid.md)
- **caustic**: bright lines of light focused by a curved surface, like sunlight on a pool floor. → [Caustics:
  in plain English](sketches/causticsLight.md)
- **Cayley graph**: a picture of a group: a dot for every element, an arrow for every generator. → [Groups: the
  mathematics of symmetry](groups.md)
- **cellular automaton**: a grid of squares that each update by a simple rule about their neighbours. →
  [Conway's Game of Life: in plain English](sketches/gameOfLife.md)
- **centrifugal effect**: in a turning frame, the apparent outward push felt by everything, like on a
  roundabout. → [Lagrange Point Parking: in plain English](sketches/lagrangeParking.md)
- **centroid**: the average position of a group of points, its balance point. → [Clustering: finding groups
  nobody labelled](clustering.md)
- **Chandra**: NASA's X-ray space telescope, in orbit since 1999; it photographs X-rays from hot gas and other
  violent places. → [Sounds of Space: in plain English](sketches/soundsOfSpace.md)
- **chaos**: behaviour that follows fixed rules, with no dice, but never settles or repeats, because tiny differences in the start grow until the futures differ completely; it has a positive Lyapunov exponent. → [Lyapunov exponents: how fast neighbours part](lyapunov-exponents.md)
- **clamp**: keep a number between a lowest and highest value. → [GLSL basics: reading a
  shader](glsl-basics.md)
- **Clifford torus**: the perfectly balanced doughnut in the Hopf fibration, where every pair of its circles
  links once. → [Hopf Fibration: in plain English](sketches/hopfFibration.md)
- **clustering**: sorting things into groups of similar things when nobody has said what the groups are. →
  [Clustering: finding groups nobody labelled](clustering.md)
- **clustering coefficient**: how often two of someone's friends are also friends with each other, averaged
  over a network. → [Six Degrees of Poop: in plain English](sketches/smallWorld.md)
- **code notes**: the hand-written explanations, line by line, that make a sketch's code and equation
  clickable. → [Clickable code and symbols: how it works](clickable-code.md)
- **colour scale**: a rule turning a measured number into a colour you can read back. → [Colour 4: colour
  scales for data, and how they are chosen](colour-scales.md)
- **colour-matching functions**: three curves (CIE 1931) saying how strongly each wavelength of light looks
  red, green and blue to a typical eye; used to turn a spectrum into a colour. → [Soap Film Colours: in plain
  English](sketches/soapFilmColours.md)
- **comedy formula**: a true equation × an absurd noun, told deadpan (`src/lib/bit.js`).
- **comment**: a note for people, after `//` or between `/*` and `*/`, ignored by the computer. → [Reading
  JavaScript 1: values, names and comments](js-values-and-variables.md)
- **complex number**: two numbers bundled together, like a position across and up, that can be multiplied. →
  [Audio-Reactive Julia Set: in plain English](sketches/audioReactiveJulia.md) (math page *(planned)*) · [Complex numbers and escape-time fractals](complex-numbers-and-fractals.md)
- **compression**: storing information in fewer bits by squeezing out repetition and predictability. → [She
  Sells Sea Shells, Compressed: in plain English](sketches/huffmanSeaShells.md)
- **Condorcet winner**: the candidate who would beat every other one in a head-to-head vote; sometimes there
  isn't one. → [Voting systems: same ballots, different counts](voting-systems.md)
- **confusion effect**: a predator facing a crowd of identical prey struggles to pick and keep one target, so prey
  in dense groups are safer. → [Hawks and Boids: in plain English](sketches/hawksAndBoids.md)
- **connectome**: a wiring diagram of a brain: every neuron and who it talks to. → [Fly Connectome: in plain
  English](sketches/flyConnectome.md)
- **const / let**: make a named value; `const` never changes, `let` can. → [Reading JavaScript 1: values,
  names and comments](js-values-and-variables.md)
- **constraint propagation**: after making one decision, crossing off options elsewhere that no longer fit,
  and following on from those. → [Wave Function Collapse: in plain English](sketches/waveFunctionCollapse.md)
- **continued fraction**: a number written as a whole number plus 1 over (a whole number plus 1 over …); cutting
  it short gives the number's best fractions. → [Fractions and best approximations](rational-numbers.md)
- **control point**: a point that pulls a curve towards it. A Bézier curve starts on the first control point
  and ends on the last, but usually misses the ones in between. → [De Casteljau Bézier: in plain
  English](sketches/bezierDeCasteljau.md)
- **convergent**: one of a number's best fractions, found by cutting its continued fraction short; 22/7 and
  355/113 are convergents of π. → [Fractions and best approximations](rational-numbers.md)
- **Coriolis effect**: in a turning frame (like the spinning Earth), the apparent sideways push on anything
  moving. → [Lagrange Point Parking: in plain English](sketches/lagrangeParking.md)
- **Cornell box**: a test room (a red wall, a green wall, white elsewhere, a lamp and a box) first built at Cornell University in 1984 to check how well a program imitates real light bouncing. → [Path tracing: light that bounces](path-tracing.md)
- **cosine palette**: the one-line rainbow recipe: red, green and blue each rise and fall, out of step. →
  [Colour 3: the cosine palette (the rainbow trick)](cosine-palette.md)
- **cosmic microwave background**: the faint glow left over from the Big Bang, filling the whole sky; moving
  through it is the universe's own way of measuring "standing still". → [Galaxy motions and the shapes they
  leave](galaxy-motions.md)
- **Cosmicflows-4**: a catalogue of about 56,000 galaxy distances, and the map of matter and motion worked out
  from it (Courtois et al. 2023). → [Galaxy motions and the shapes they leave](galaxy-motions.md)
- **cross product**: an arrow at right angles to two other arrows, as long as the area they span. → [Hawks and
  Boids: in plain English](sketches/hawksAndBoids.md)
- **crystal**: a solid whose atoms or molecules are arranged in a regular repeating pattern. → [Snowflake
  Growth: in plain English](sketches/snowflakeGrowth.md)
- **crystal lattice**: the grid of repeats in a crystal: where copies of the unit cell go, one step along each direction at a time. → [Lattices and mirrors: crystals and folded paper](lattices-and-mirrors.md)
- **ctx**: the bag of useful things the app hands a sketch: camera, scene, sliders, time. → [The frame loop:
  setup, update, dispose](frame-loop.md)
- **damping**: losing a little speed every step, like moving through honey, so things settle. →
  [Force-Directed Graph: in plain English](sketches/forceDirectedGraph.md)
- **DataTexture**: a grid of numbers made in code and handed to a shader as a picture. → [Textures: pictures a
  shader can look things up in](textures.md)
- **decision boundary**: the line where a classifier changes its answer from one class to the other. → [Neural
  Spirals: in plain English](sketches/neuralSpirals.md)
- **deep-water wave**: a wave on water deeper than about half its wavelength, where the bottom doesn't matter
  and the speed depends only on the wavelength. → [Ocean waves: why the water goes round](ocean-waves.md)
- **delta (`ctx.delta`)**: seconds since the last frame, about 0.017. → [The frame loop: setup, update,
  dispose](frame-loop.md)
- **density**: how much mass is packed into each unit of volume (water: 1,000 kg per cubic metre). → [Roche
  Limit Shredder: in plain English](sketches/rocheShredder.md)
- **derivative**: how fast something is changing at one instant; the slope of the tangent line to its graph. Written f′(x) or df/dx. → [Derivatives: how fast something changes right now](derivative.md)
- **destructuring**: taking several named values out of an object in one line, `const { a, b } = …`. →
  [Reading JavaScript 4: lists (arrays) and labelled boxes (objects)](js-arrays-and-objects.md)
- **diffusion**: spreading out from where there is more to where there is less, like ink in water. →
  [Belousov–Zhabotinsky: in plain English](sketches/belousovZhabotinsky.md)
- **Dijkstra's algorithm**: a shortest-route search that always explores the nearest unexplored place next,
  spreading out in rings. → [Pathfinding Race: in plain English](sketches/pathfindingRace.md)
- **direct light**: light that reaches a surface straight from a lamp, without bouncing off anything first. Lamps alone give black shadows. → [Path tracing: light that bounces](path-tracing.md)
- **dispersion**: waves of different wavelengths travelling at different speeds. For light in glass it bends
  colours by different amounts, making a prism's rainbow (→ [Prism Dispersion: in plain
  English](sketches/prismDispersion.md)); on deep water, longer waves travel faster (→ [Ocean waves: why the
  water goes round](ocean-waves.md)).
- **dispose**: the clean-up step when you leave a sketch. → [The frame loop: setup, update,
  dispose](frame-loop.md)
- **distance estimator**: a formula that says, for any point, a distance it is safe to step without reaching a fractal's surface; never more than the true distance. → [Ray marching: 3D shapes drawn by a shader](raymarching.md)
- **diverging scale**: a colour scale with two colours meeting at a pale middle, for "above or below average".
  → [Colour 4: colour scales for data, and how they are chosen](colour-scales.md)
- **domain warping**: looking up noise at a position that has itself been pushed by noise; makes fake fluids.
  → [Fluid Dye: in plain English](sketches/fluidDye.md)
- **Doppler effect**: a moving source looks bluer and brighter coming towards you and redder going away, like
  a passing siren's pitch. → [Black Hole Lensing: in plain English](sketches/blackHoleLensing.md)
- **dot product**: multiply two arrows' matching parts and add: big and positive when they point the same way,
  negative when opposite. → [Hawks and Boids: in plain English](sketches/hawksAndBoids.md)
- **double auction**: a market where anyone may shout a bid to buy or an ask to sell, and a trade happens when
  they meet. → [Zero-Intelligence Traders: in plain English](sketches/zeroIntelligenceMarket.md)
- **Dyson sphere**: collectors surrounding a star to catch its light (Freeman Dyson, 1960); realistically a swarm of separate orbiting collectors, not a solid shell. → [Dyson spheres, statites and stellar engines](dyson-spheres.md)
- **eccentricity**: how stretched an oval orbit is: 0 is a circle, near 1 a very long thin oval. → [Kepler's
  Pizza: in plain English](sketches/keplersPizza.md)
- **ecological incumbency**: whoever already holds a way of life keeps it, because newcomers must out-compete an
  animal already good at the job. → [The Empty Throne: in plain English](sketches/emptyThrone.md)
- **economic surplus**: the total gain from trades: what each unit was worth to its buyer minus what it cost its
  seller. → [Supply and demand: where the price comes from](supply-and-demand.md)
- **edge (graph)**: a link between two dots in a network. → [Force-Directed Graph: in plain
  English](sketches/forceDirectedGraph.md)
- **elbow method**: choosing how many groups to look for by finding where adding one more group stops lowering the total distance much. → [Clustering: finding groups nobody labelled](clustering.md)
- **ellipse**: an oval: the shape of every planet's orbit, with the star at one of two special points inside
  it (a focus), not the centre. → [Kepler's Pizza: in plain English](sketches/keplersPizza.md)
- **emergence**: order arising from simple local rules, with no leader. → [Boids Flock: in plain
  English](sketches/boidsFlock.md)
- **entropy**: a measure of disorder, or of how much information is missing about the details; the second law
  says it never decreases overall. → [Maxwell's Demon: in plain English](sketches/maxwellsDemon.md)
- **epicycle**: a circle riding on the rim of another circle; Ptolemy used them for planets, Fourier showed
  any closed drawing is made of them. → [Fourier Epicycles: in plain English](sketches/fourierEpicycles.md)
- **equilibrium price**: the price at which the quantity buyers want equals the quantity sellers offer; where
  supply meets demand. → [Supply and demand: where the price comes from](supply-and-demand.md)
- **escape time**: how many rounds of a rule a point survives before flying off; it colours most fractals. →
  [Audio-Reactive Julia Set: in plain English](sketches/audioReactiveJulia.md) · [Complex numbers and escape-time fractals](complex-numbers-and-fractals.md)
- **Euler's method**: the simplest way to step a simulation forward: new value = old value + speed × time
  step. → [Kuramoto–Sivashinsky: in plain English](sketches/kuramotoSivashinsky.md)
- **event file**: an X-ray telescope's raw data: a list of every single X-ray particle that hit the camera, with
  where, when and how energetic. → [Sounds of Space: in plain English](sketches/soundsOfSpace.md)
- **event horizon**: the point of no return round a black hole; nothing that crosses it comes back out. →
  [Black Hole Lensing: in plain English](sketches/blackHoleLensing.md)
- **excitable**: quiet until sparked, then it fires a wave and needs time to recover. → [Belousov–Zhabotinsky:
  in plain English](sketches/belousovZhabotinsky.md)
- **exoplanet**: a planet orbiting a star other than the Sun. The first were confirmed in 1992; over 6,000 are
  known now. → [Six Thousand Worlds: in plain English](sketches/exoplanets.md)
- **exploration and exploitation**: the trade-off between trying something new that might be better and doing
  what is known to work. → [Reinforcement learning: learning from rewards](reinforcement-learning.md)
- **exposure map**: how long each spot of the sky was really watched in an observation, so gaps between camera
  chips don't look like dark sky. → [Sounds of Space: in plain English](sketches/soundsOfSpace.md)
- **extra dimensions**: directions of space beyond the three we know; physicists study what gravity would do
  with more of them. → [Dark Saturn: in plain English](sketches/darkSaturn.md)
- **factorial**: n! = 1 × 2 × 3 × … × n, the number of ways to put n things in order; 4! = 24. → [Binomial coefficients and Pascal's triangle](binomial-coefficients.md)
- **fbm**: noise stacked in layers, each twice as detailed and half as strong. → [Noise: randomness that looks
  natural](noise.md)
- **fetch**: ask for a file over the network. → [Reading JavaScript 5: loading data (`fetch`, `Promise`,
  `await`)](js-promises-and-fetch.md)
- **Fibonacci numbers**: 1, 1, 2, 3, 5, 8, 13, …, each the sum of the two before; they also add up along the shallow diagonals of Pascal's triangle. → [Pascal's Triangle: in plain English](sketches/pascalTriangle.md)
- **field**: one labelled box in a sketch file, like `name` or `update`. → [The sketch format: every
  field](sketch-format.md)
- **fitness**: in biology, how many surviving young a kind of body leaves; not how athletic it is. → [Adaptive
  landscapes](adaptive-landscape.md)
- **flat shading**: lighting each triangle as one flat face, for a cut-gem look. → [Displaced Icosphere: in
  plain English](sketches/displacedIcosphere.md)
- **float**: in GLSL, one number with a decimal point; write `1.0`, not `1`. → [GLSL basics: reading a
  shader](glsl-basics.md)
- **force-directed layout**: drawing a network by letting dots repel and links pull like springs. →
  [Force-Directed Graph: in plain English](sketches/forceDirectedGraph.md)
- **Ford circle**: a circle standing on the number line at a fraction p/q, 1/q² across; no two overlap. → [Ford
  Circles: in plain English](sketches/fordCircles.md)
- **Foucault pendulum**: a long pendulum whose swing slowly turns as the Earth turns beneath it, once a day at
  the poles; first shown in Paris in 1851. → [Foucault's Pendulum: in plain
  English](sketches/foucaultPendulum.md)
- **Fourier coefficient**: the size and starting angle of one circle (one wave) in a Fourier sum. → [Fourier
  Epicycles: in plain English](sketches/fourierEpicycles.md)
- **Fourier transform**: splitting a pattern into a mix of plain waves, like an equaliser splits music into
  bass and treble. → [Kuramoto–Sivashinsky: the bug that froze the flame](sketches/kuramotoSivashinsky-fix.md)
- **fractal**: a shape with detail at every zoom level, often made by repeating one simple step many times. →
  [Life-Warped Fractal: in plain English](sketches/lifeWarpedFractal.md)
- **fractional residual**: how much brighter or dimmer each spot is than its smooth surroundings (0.05 = 5%
  brighter); it makes faint ripples visible. → [Sounds of Space: in plain English](sketches/soundsOfSpace.md)
- **fragment shader**: the shader that picks the colour of each pixel. → [Shaders: two questions](shaders.md)
- **frame**: one picture of the animation; about 60 are drawn each second. → [The frame loop: setup, update,
  dispose](frame-loop.md)
- **frame dragging**: a spinning mass dragging space round with it, so nearby things are turned too. → [Dark
  Saturn: in plain English](sketches/darkSaturn.md)
- **frequency**: how many waves (or swings, or turns) happen per second, measured in hertz (Hz). → [Sonic
  Boom: in plain English](sketches/sonicBoom.md)
- **Fresnel effect**: surfaces seen edge-on reflect more than surfaces seen face-on, like a lake at a low
  angle. → [Iridescent Sphere: in plain English](sketches/iridescentSphere.md)
- **full adder**: a small circuit that adds three bits (two digits and a carry) and gives a sum bit and a carry
  out. → [Everything from NAND: in plain English](sketches/nandAdder.md)
- **function**: a named, reusable recipe with inputs and a result. → [Reading JavaScript 2: functions and
  arrows (`=>`)](js-functions.md)
- **gain**: multiplying brightness up, like a microphone's gain knob. → [Colour 2: blending, adding, dimming
  and gain](colour-blending-and-gain.md)
- **galaxy cluster**: hundreds to thousands of galaxies held together by gravity, all bathed in one huge cloud
  of gas at tens of millions of degrees. → [Sounds of Space: in plain English](sketches/soundsOfSpace.md)
- **Gaussian curvature**: how strongly a surface curves at a spot, in a way bending without stretching can't
  change. → [Helicoid ↔ Catenoid: in plain English](sketches/helicoidCatenoid.md)
- **gamma**: the curve that converts the light a program works out into the numbers a screen is sent, because screens do not show brightness evenly; in code, raising to the power 1 ÷ 2.2. → [Path tracing: light that bounces](path-tracing.md)
- **Gaussian mixture model**: a description of data as several overlapping bell-shaped clouds; k-means is its special case with round, equal clouds and no sharing. → [Clustering: finding groups nobody labelled](clustering.md)
- **gene**: in a genetic algorithm, one number of a candidate's recipe (a size, a timing, a grip) that its
  children inherit, slightly changed. → [Silly Walks, Evolved: in plain
  English](sketches/sillyWalksEvolved.md)
- **general relativity**: Einstein's theory of gravity, in which mass bends space and time, and so bends
  light. → [Black Hole Lensing: in plain English](sketches/blackHoleLensing.md)
- **generator**: one of a few moves in a group that, combined, make every other move. → [Groups: the mathematics
  of symmetry](groups.md)
- **genetic algorithm**: evolution by natural selection on a computer: test many candidates, keep the best,
  copy them with small random changes, repeat. → [Silly Walks, Evolved: in plain
  English](sketches/sillyWalksEvolved.md)
- **genetic drift**: random change in a species from the luck of who happens to breed. → [Adaptive
  landscapes](adaptive-landscape.md)
- **geometry**: an object's shape, as corners and triangles. → [Drawing in 3D 2: mesh, geometry and
  material](mesh-geometry-material.md)
- **Gerstner wave**: a model of a sea wave in which every bit of water goes round a circle that shrinks with
  depth (Gerstner, 1802). → [Ocean waves: why the water goes round](ocean-waves.md)
- **glider**: a five-square pattern in the Game of Life that crawls diagonally forever. → [Conway's Game of
  Life: in plain English](sketches/gameOfLife.md)
- **global illumination**: lighting that counts light that has bounced off other surfaces, not only light straight from lamps; it gives shadows that are not black and colour that spills from one wall to another. → [Path tracing: light that bounces](path-tracing.md)
- **glow**: blurring the brightest parts of the picture and adding them back, so bright things shine. → [Glow:
  making bright things shine](glow.md)
- **GLSL**: the language shaders are written in. → [GLSL basics: reading a shader](glsl-basics.md)
- **golden angle**: about 137.5°, the turn that spaces sunflower seeds; used so loops never repeat exactly. →
  [Belousov–Zhabotinsky: in plain English](sketches/belousovZhabotinsky.md)
- **golden ratio**: (1 + √5) ÷ 2 = 1.618…, the number whose continued fraction is all 1s, so fractions
  approximate it worst of all. → [Fractions and best approximations](rational-numbers.md)
- **gradient descent**: improving a formula by nudging each adjustable number a small step in whichever
  direction lowers its error. → [Neural networks: a formula that tunes itself](neural-networks.md)
- **granulation**: the grainy pattern on a star's surface: cells of hot gas rising in the middle and sinking at the dark edges, each about 1,000 km wide on the Sun. → [SIGNAL / ORIGIN: in plain English](signal-origin.md)
- **graph (network)**: dots joined by links, like a metro map. → [Force-Directed Graph: in plain
  English](sketches/forceDirectedGraph.md)
- **gravitational wave**: a ripple in space itself, stretching and squeezing it, sent out by heavy objects
  such as merging black holes. → [Sounds of Space: in plain English](sketches/soundsOfSpace.md)
- **greenhouse effect**: gases in the air absorbing some of the heat a planet radiates and sending part of it
  back down, warming the surface. → [Climate: the energy balance](climate-energy-balance.md)
- **group**: a set of moves that can be combined (giving another move in the set), with a do-nothing move and an
  undo for every move. → [Groups: the mathematics of symmetry](groups.md)
- **growth factor**: one number saying how far gravity has pulled the universe's lumps along since the
  beginning: 0 at the start, 1 today. → [Galaxy motions and the shapes they leave](galaxy-motions.md)
- **habitable zone**: the band round a star where a planet like Earth could keep liquid water on its surface.
  → [Six Thousand Worlds: in plain English](sketches/exoplanets.md)
- **handle (topology)**: a loop you could put a finger through, like the grip of a mug; adding one to a closed surface lowers its Euler characteristic by 2. → [Euler characteristic and genus: a number that survives every cut](euler-characteristic.md)
- **hash**: a scrambler that turns a position into a random-looking but repeatable number. → [Noise:
  randomness that looks natural](noise.md)
- **hazard (logic)**: a brief wrong output from a circuit while its signals are still arriving at different
  times. → [Everything from NAND: in plain English](sketches/nandAdder.md)
- **helicoid**: the spiral-staircase soap film you'd get on a twisted wire. → [Helicoid ↔ Catenoid: in plain
  English](sketches/helicoidCatenoid.md)
- **helioseismology**: studying the inside of the Sun from the sound waves ringing through it, seen as its
  surface moving up and down. → [Sounds of Space: in plain English](sketches/soundsOfSpace.md)
- **heuristic**: a rule of thumb or educated guess that speeds up a search. → [Pathfinding Race: in plain
  English](sketches/pathfindingRace.md)
- **hexagonal grid**: a grid of six-sided cells, each with six neighbours at equal distances, like a
  honeycomb. → [Snowflake Growth: in plain English](sketches/snowflakeGrowth.md)
- **histogram**: a bar chart counting how often each result happened. → [Galton Board: in plain
  English](sketches/galtonBoard.md)
- **Hohmann transfer**: the cheapest two-push route between two circular orbits: half of an ellipse that touches both. → [SIGNAL / ORIGIN: in plain English](signal-origin.md)
- **Hopf fibration**: the "3-sphere" (the three-dimensional surface of a ball in four dimensions) split into
  circles, every pair of them linked like chain links. → [Hopf Fibration: in plain
  English](sketches/hopfFibration.md)
- **HSL**: a colour as hue (place on the colour wheel), saturation (vividness) and lightness. → [Colour 1:
  RGB, three numbers](rgb.md)
- **Huffman coding**: a compression code that gives common symbols short codes and rare ones long codes, built
  by repeatedly joining the two rarest. → [She Sells Sea Shells, Compressed: in plain
  English](sketches/huffmanSeaShells.md)
- **Huygens' principle**: every point a wave reaches acts as a new source of little ripples, and the wave
  ahead is their sum. → [Double Slit, With Eraser: in plain English](sketches/doubleSlitEraser.md)
- **hyperbolic geometry**: a world with more room the further out you go, like a crinkly lettuce leaf. →
  [Hyperbolic Tiling: in plain English](sketches/hyperbolicTiling.md)
- **hysteresis**: when where a system ends up depends on the path it took, so undoing a change doesn't undo its
  effect. → [Climate: the energy balance](climate-energy-balance.md)
- **if / else, `? :`**: choose what to do depending on a question. → [Reading JavaScript 3: decisions (`if`)
  and loops (`for`)](js-decisions-and-loops.md)
- **infinity (point at)**: in the complex plane drawn on a sphere, the single extra point where everything far
  away meets; it is the top of the sphere. → [Stereographic Projection: in plain
  English](sketches/stereographicMobius.md)
- **indirect light**: light that reaches a surface after bouncing off other surfaces; it is why a shadow is not pitch black. → [Path tracing: light that bounces](path-tracing.md)
- **information cascade**: people copying what those around them do instead of checking for themselves, so one
  belief sweeps a crowd. → [Hawks and Boids: in plain English](sketches/hawksAndBoids.md)
- **infrared**: light with wavelengths too long for our eyes, which warm things give off; a 300 K object glows brightest at about 10 micrometres. → [Dyson spheres, statites and stellar engines](dyson-spheres.md)
- **instancing**: drawing many copies of one shape in a single go. → [Drawing in 3D 6: many copies of one
  shape (instancing)](instancing.md)
- **instant-runoff voting**: a voting rule that repeatedly drops the candidate with fewest first choices until
  someone has a majority. → [Voting systems: same ballots, different counts](voting-systems.md)
- **integral**: in calculus, a running total; the integral of a wave is another, shifted wave. → [Radian628
  Integral-Warped GLSL Fractal: in plain English](sketches/different-this-time.md) (math page *(planned)*)
- **interference**: waves adding up where they agree and cancelling where they don't. → [Caustics: in plain
  English](sketches/causticsLight.md)
- **ion**: an atom that has given away or taken an electron, so it carries an electric charge: sodium ions are positive, chloride ions negative. → [Folding a Crystal: in plain English](sketches/foldingCrystal.md)
- **iridescence**: rainbow colours that change with the angle you look from, as on a soap bubble. →
  [Iridescent Sphere: in plain English](sketches/iridescentSphere.md)
- **isometry**: a bend that changes a shape without stretching or squashing any part of it. → [Helicoid ↔
  Catenoid: in plain English](sketches/helicoidCatenoid.md)
- **JSON**: a text format of labelled values, used for `meta.json` files. → [Reading JavaScript 5: loading
  data (`fetch`, `Promise`, `await`)](js-promises-and-fetch.md)
- **Julia set**: under the rule "square it, add c", the points that never fly off fill a shape (the *filled*
  Julia set); the Julia set is that shape's edge, where the fine lace is. → [Audio-Reactive Julia Set: in
  plain English](sketches/audioReactiveJulia.md) · [Complex numbers and escape-time fractals](complex-numbers-and-fractals.md)
- **Kardashev scale**: a ranking of civilizations by power: I uses all the sunlight reaching its planet, II all of its star, III a galaxy; humanity is about 0.73. → [Technosignatures and the Kardashev scale](technosignatures.md)
- **Kawasaki's theorem**: a corner of creases folds flat only if its angles, taken alternately, add up to 180°. → [Lattices and mirrors: crystals and folded paper](lattices-and-mirrors.md)
- **k-means**: a clustering method: points join their nearest centre, centres move to the middle of their
  points, repeat. → [Clustering: finding groups nobody labelled](clustering.md)
- **kaleidoscope fold**: cutting the picture into wedges and folding them all onto one. → [Radian628 — Abyssal
  Bloom: in plain English](sketches/chatgpt-quantum.md)
- **kelvin**: the temperature scale that starts at absolute zero: 0 K = −273.15 °C, and 293 K is 20 °C. →
  [Mirage: in plain English](sketches/mirage.md). Path tracing is a kind of ray tracing. → [Path tracing: light that bounces](path-tracing.md)
- **Kepler's laws**: three rules for orbits found by Johannes Kepler (1609, 1619): orbits are ellipses; equal
  areas are swept in equal times; the time per orbit squared equals the size cubed (T² = a³, in years and AU).
  → [Kepler's Pizza: in plain English](sketches/keplersPizza.md)
- **kiloparsec**: (kpc) a thousand parsecs, about 3,260 light-years; a handy ruler for the insides of galaxies
  and clusters. → [Sounds of Space: in plain English](sketches/soundsOfSpace.md)
- **Klein bottle**: a bottle whose inside is its outside; in three dimensions it must pass through itself. →
  [Klein Bottle: in plain English](sketches/kleinBottle.md)
- **k-means++**: a way to place k-means' starting centres far apart, each next one chosen with a chance growing with its squared distance from the others. → [Clustering: finding groups nobody labelled](clustering.md)
- **Kuramoto–Sivashinsky equation**: the classic equation for a wrinkling flame front that never settles. →
  [Kuramoto–Sivashinsky: in plain English](sketches/kuramotoSivashinsky.md)
- **light curve**: a chart of a star's brightness over time. → [Transits and light curves](transits-and-light-curves.md)
- **limb darkening**: a star's edge looks dimmer and redder than its middle, because at the edge you see shallower, cooler gas. → [Limb darkening](limb-darkening.md)
- **L-system**: a rewriting rule (replace every letter by a phrase, again and again) whose result is read as
  drawing instructions; invented to model plant growth. → [L-System Botanical Garden: in plain
  English](sketches/lSystemGarden.md)
- **Lagrange point**: one of five places near two orbiting bodies where a small object can stay put relative
  to them, gravity and the orbit's turning balancing. → [Lagrange Point Parking: in plain
  English](sketches/lagrangeParking.md)
- **Landauer's principle**: erasing one bit of information always produces at least k ln 2 of entropy (as
  heat). → [Maxwell's Demon: in plain English](sketches/maxwellsDemon.md)
- **Laplacian (∇²)**: how different a spot is from the average of its neighbours. → [Kuramoto–Sivashinsky: in
  plain English](sketches/kuramotoSivashinsky.md)
- **LaTeX**: a way of writing math as text so it can be shown as a neat equation. → [Motion and the live
  equation](motion-and-latex.md)
- **latitude**: how far north or south of the equator a place is, as an angle: 0° at the equator, 90° at the
  poles. → [Foucault's Pendulum: in plain English](sketches/foucaultPendulum.md)
- **lead (aiming)**: aiming ahead of a moving target, at where it will be when the shot arrives. → [Intercept:
  in plain English](sketches/intercept.md)
- **leaky integrate-and-fire**: a neuron as a leaky bucket that fires when it overflows. → [Fly Connectome: in
  plain English](sketches/flyConnectome.md)
- **learning rate**: how big each gradient-descent nudge is; too small and learning crawls, too big and it
  overshoots. → [Neural networks: a formula that tunes itself](neural-networks.md)
- **lerp / mix**: blend between two values by a fraction from 0 to 1. → [Colour 2: blending, adding, dimming
  and gain](colour-blending-and-gain.md)
- **lesion**: damage to part of a brain. → [Fly Connectome: in plain English](sketches/flyConnectome.md)
- **light**: makes solid objects look solid; directional (Sun), ambient (glow), point (bulb), spot (torch),
  hemisphere (sky and ground). → [Drawing in 3D 4: lights](lights.md)
- **limit**: the number that a list of answers settles on as something shrinks towards nothing; the derivative is the limit of average rates as the gap shrinks. → [Derivatives: how fast something changes right now](derivative.md)
- **linear equation**: an equation whose unknowns each appear alone, times a plain number, and added, such as x + 2y = 5; with two unknowns its picture is a straight line. → [Linear systems: equations that must all be true at once](linear-systems.md)
- **linear programming**: choosing the plan that makes a straight-line quantity, such as profit, as large (or small) as possible among all plans that obey straight-line limits. → [Linear programming: the best choice under straight-line limits](linear-programming.md)
- **linear system**: several linear equations that must all be true at once; a solution is a point on every line. → [Linear systems: equations that must all be true at once](linear-systems.md)
- **lines (fat lines)**: lines with a fixed width in pixels, from `src/lib/fatLines.js`. → [Drawing in 3D 3:
  lines and points](lines-and-points.md)
- **local minimum**: a spot that is lower than everywhere nearby, but not the lowest overall; step-by-step
  methods can get stuck in one. → [k-Means, Step by Step: in plain English](sketches/kMeans.md)
- **locality**: things close together in one arrangement staying close in another, such as points near each
  other along a curve staying near each other in the square. → [Hilbert's Infinite Noodle: in plain
  English](sketches/hilbertNoodle.md)
- **logarithmic scale**: an axis or distance where each equal step means ten times more (1, 10, 100, 1,000),
  so tiny and huge things fit on one chart. → [Six Thousand Worlds: in plain English](sketches/exoplanets.md)
- **logarithmic spiral**: a spiral that looks the same at every size, like a snail shell. → [Radian628 —
  Abyssal Bloom: in plain English](sketches/chatgpt-quantum.md)
- **logic gate**: a tiny circuit that takes bits in and gives a bit out by a fixed rule, such as AND, OR or NOT.
  → [Boolean logic: thinking in 1s and 0s](boolean-logic.md)
- **logistic growth**: growth that is fast while there is plenty of room and slows to a stop as the room runs out, tracing an S-shaped curve; it is fastest when half full. → [Derivatives: how fast something changes right now](derivative.md)
- **logistic map**: the simplest rule for a population that grows but crowds itself: next = r × this × (1 − this). Turning r takes it from steady to cycles to chaos. → [The logistic map: one rule, one dial, every kind of behaviour](logistic-map.md)
- **loop (`for`)**: repeat a block of code a set number of times. → [Reading JavaScript 3: decisions (`if`)
  and loops (`for`)](js-decisions-and-loops.md)
- **loss**: one number saying how wrong a model's answers are on its examples; training tries to make it small.
  → [Neural networks: a formula that tunes itself](neural-networks.md)
- **LZ77**: a compression method that replaces a repeated chunk with 'go back d, copy n'; the idea inside zip
  files and PNG images. → [She Sells Sea Shells, Compressed: in plain English](sketches/huffmanSeaShells.md)
- **Mach cone**: the cone of piled-up sound trailing behind something faster than sound; its edge passing you
  is the sonic boom. → [Sonic Boom: in plain English](sketches/sonicBoom.md)
- **Mach number**: a speed divided by the speed of sound: Mach 1 is the speed of sound, Mach 2 twice it. →
  [Sonic Boom: in plain English](sketches/sonicBoom.md)
- **Maekawa's theorem**: at every corner of a flat fold, the mountain folds and valley folds differ in number by exactly 2. → [Lattices and mirrors: crystals and folded paper](lattices-and-mirrors.md)
- **magnetar**: a pulsar with an extremely strong magnetic field, usually spinning slowly (once every few
  seconds). → [Sounds of Space: in plain English](sketches/soundsOfSpace.md)
- **Mandelbrot set**: the points c for which repeating "square it, add c" from 0 never flies off; its edge is the famous infinitely detailed boundary. → [Complex numbers and escape-time fractals](complex-numbers-and-fractals.md)
- **Manhattan distance**: the distance between two points counted in straight-line moves along a grid, across
  plus up, like walking city blocks. → [Pathfinding Race: in plain English](sketches/pathfindingRace.md)
- **material**: how a surface looks: colour, gloss, how it reacts to light. → [Drawing in 3D 2: mesh, geometry
  and material](mesh-geometry-material.md)
- **matrix**: a block of 16 numbers storing where something is, how it is turned and how big it is. → [Drawing
  in 3D 6: many copies of one shape (instancing)](instancing.md)
- **megafauna**: big animals, usually meaning over 44 kg. → [The Empty Throne: in plain
  English](sketches/emptyThrone.md)
- **mesh**: a visible solid object: geometry plus material. → [Drawing in 3D 2: mesh, geometry and
  material](mesh-geometry-material.md)
- **metric neighbours**: everyone within a fixed distance counts as a neighbour (Reynolds's 1987 rule). → [Hawks
  and Boids: in plain English](sketches/hawksAndBoids.md)
- **microlensing**: a star's gravity (and its planet's) bending and briefly brightening the light of a more
  distant star behind it. → [Six Thousand Worlds: in plain English](sketches/exoplanets.md)
- **minimal surface**: a surface as small as possible for its edges, like a soap film. → [Enneper Surface: in
  plain English](sketches/enneperSurface.md)
- **minimum spanning tree**: the shortest set of links that joins every point of a network, with no loops. →
  [Slime Mould Rail Planner: in plain English](sketches/physarumRail.md)
- **mirage**: an image displaced by light bending through layers of air at different temperatures: a 'puddle'
  on a hot road, or ships looming over a cold sea. → [Mirage: in plain English](sketches/mirage.md)
- **mirror plane**: a flat plane through a shape or crystal that it looks the same reflected in (a mirror line, in 2D); salt has 9. → [Lattices and mirrors: crystals and folded paper](lattices-and-mirrors.md)
- **Misiurewicz point**: a point c whose path under "square it, add c" lands exactly on a loop after a few steps; near it the Mandelbrot set repeats itself. → [Complex numbers and escape-time fractals](complex-numbers-and-fractals.md)
- **Miura-ori**: a fold pattern of parallelograms, designed by Koryo Miura for packing solar panels; it folds in one motion and shrinks both ways at once. → [Folding a Crystal: in plain English](sketches/foldingCrystal.md)
- **mountain and valley folds**: a mountain fold points up at you like a ridge, a valley fold dips away like a gutter; turning the paper over swaps them. → [Lattices and mirrors: crystals and folded paper](lattices-and-mirrors.md)
- **murmuration**: a huge flock of starlings swirling as one at dusk. → [Hawks and Boids: in plain
  English](sketches/hawksAndBoids.md)
- **Möbius strip**: a strip with a half-twist taped into a loop: it has only one side. → [Klein Bottle: in
  plain English](sketches/kleinBottle.md)
- **mode**: `'shader'` (one flat picture) or `'3d'` (a scene). → [What a sketch is](what-is-a-sketch.md)
- **matt surface**: a surface that scatters light in every direction, like chalk or paper (as opposed to a mirror, which sends it one way); also called diffuse. → [Path tracing: light that bounces](path-tracing.md)
- **Monte Carlo method**: finding an answer by averaging many random tries; the typical error shrinks like 1 ÷ √N, so four times the tries halves it. → [Monte Carlo: finding answers by averaging random tries](monte-carlo.md)
- **Monte Carlo sample**: one random try in a Monte Carlo method (in path tracing, one random path of light); the average of many samples is the estimate. → [Monte Carlo: finding answers by averaging random tries](monte-carlo.md)
- **model**: a made-up but realistic recipe (a formula) for how something behaves, used to explore it; not a measurement. → [Derivatives: Slope at a Moment: in plain English](sketches/derivativeSlope.md)
- **motion**: the sketch's "time in, numbers out" recipe that drives the animation and the equation. → [Motion
  and the live equation](motion-and-latex.md)
- **Möbius transformation**: a map of the complex plane of the form f(z) = (az + b)/(cz + d); it turns circles
  and lines into circles and lines. → [Stereographic Projection: in plain
  English](sketches/stereographicMobius.md)
- **NAND gate**: a logic gate whose output is 0 only when both inputs are 1; every other gate can be built from
  it. → [Boolean logic: thinking in 1s and 0s](boolean-logic.md)
- **natural logarithm (ln)**: the power of e that gives a number: ln 2 = 0.693, ln 10 = 2.303, ln 1 = 0, and below 1 it is negative. It turns multiplying into adding. → [Exponential growth and logarithms: the maths of "times, times, times"](exponential-growth-and-logs.md)
- **neural network**: a formula built from layers of simple units with many adjustable numbers, tuned on
  examples by gradient descent. → [Neural networks: a formula that tunes itself](neural-networks.md)
- **neuron**: a nerve cell, which collects signals and fires when they add up past a threshold. → [Fly
  Connectome: in plain English](sketches/flyConnectome.md)
- **Newton's method**: a way to solve an equation that can't be rearranged: guess, see how wrong the guess is,
  correct it, repeat. Each round roughly doubles the correct digits. → [Kepler's Pizza: in plain
  English](sketches/keplersPizza.md)
- **niche**: a way of making a living: what an animal eats, where, and how. → [Adaptive
  landscapes](adaptive-landscape.md)
- **node**: a dot in a network. → [Force-Directed Graph: in plain English](sketches/forceDirectedGraph.md)
- **noise**: smooth, natural-looking randomness, like a rumpled bedsheet rather than TV static. → [Noise:
  randomness that looks natural](noise.md)
- **non-orientable**: one-sided: you can't paint an inside and an outside different colours. → [Klein Bottle:
  in plain English](sketches/kleinBottle.md)
- **normal**: the direction a bit of surface faces, needed for shading. → [Drawing in 3D 2: mesh, geometry and
  material](mesh-geometry-material.md)
- **normalise**: shrink or stretch an arrow to length 1, keeping only its direction. → [Audio-Reactive Mesh:
  in plain English](sketches/audioReactiveMesh.md)
- **Nyquist limit**: half the sampling rate: the fastest repeating change that snapshots can record faithfully.
  → [Sampling and aliasing: what snapshots miss](sampling-and-aliasing.md)
- **object**: a set of labelled values, written `{ }`. → [Reading JavaScript 4: lists (arrays) and labelled
  boxes (objects)](js-arrays-and-objects.md)
- **objective**: the quantity a linear program tries to make as large (or as small) as possible, such as profit 5x + 4y. → [Linear programming: the best choice under straight-line limits](linear-programming.md)
- **octave**: one layer of fbm noise, twice the detail of the last (as an octave doubles a note's pitch). →
  [Noise: randomness that looks natural](noise.md)
- **Ollama**: a program that runs AI models on your own computer, with no internet and no account. → [Getting
  a second opinion on an explanation](getting-a-second-opinion.md)
- **orbit (of a rule)**: the list of values you get by applying a rule over and over from a start: 0.2, 0.64, 0.9216 … → [The logistic map: one rule, one dial, every kind of behaviour](logistic-map.md)
- **orbit controls**: drag to turn the camera around the scene's centre. → [Drawing in 3D 5: how the camera
  moves](camera-and-controls.md)
- **orbit trap**: a tally of how often a point passes near a chosen shape while being folded; used for colour.
  → [Radian628 — Abyssal Bloom: in plain English](sketches/chatgpt-quantum.md)
- **order of a method**: how fast a simulation method's error shrinks as its steps get shorter: halve the step and a first-order method's error halves, a fourth-order one's falls 16 times. → [Simulation: stepping forward in time](simulation.md)
- **orientable**: a surface with two distinct sides, so you could paint one side red and the other blue; a ball and a doughnut are, a Möbius strip is not. → [Euler characteristic and genus: a number that survives every cut](euler-characteristic.md)
- **orthographic camera**: a camera with no perspective; used by flat `shader` sketches. → [Drawing in 3D 1:
  the scene and the camera](scene-and-camera.md)
- **parabola**: the cup-shaped curve y = ax² + bx + c; exactly one passes through any three points with different x. → [Linear systems: equations that must all be true at once](linear-systems.md)
- **parallax**: the small yearly shift of a nearby star against the far background, as the Earth goes round
  the Sun; its size gives the distance. → [Parallax: measuring the distance to the
  stars](parallax-and-distance.md)
- **parametric surface**: a surface made by a formula that says where each point of a flat square goes. →
  [Enneper Surface: in plain English](sketches/enneperSurface.md)
- **params**: a sketch's sliders. → [Params: the sliders](params.md)
- **parsec**: the distance at which a star's parallax is one arcsecond: 3.26 light-years. → [Parallax:
  measuring the distance to the stars](parallax-and-distance.md)
- **Pascal's triangle**: a triangle of numbers with 1s down the edges, where each other number is the sum of the two above it; row n holds the binomial coefficients n choose 0, 1, 2, …. → [Pascal's Triangle: in plain English](sketches/pascalTriangle.md)
- **peculiar motion**: a galaxy's own motion, left over once the expansion of the universe is taken out;
  usually a few hundred km/s. → [Galaxy motions and the shapes they leave](galaxy-motions.md)
- **path tracing**: finding how bright each spot is by following rays backwards from the camera, bouncing them in random directions, and averaging the light they find; a kind of ray tracing that gets bounced light for free. → [Path tracing: light that bounces](path-tracing.md)
- **pentatonic scale**: a five-note scale (C D E G A) in which no notes clash, like the piano's black keys. →
  [Generative Synth: in plain English](sketches/generativeSynth.md)
- **perihelion**: an orbit's closest point to the Sun (or star). → [Kepler's Pizza: in plain
  English](sketches/keplersPizza.md)
- **period doubling**: the way, as a dial is turned up, a steady value splits into a two-step cycle, then four, eight, and so on, faster each time, until chaos. → [The logistic map: one rule, one dial, every kind of behaviour](logistic-map.md)
- **periodic window**: a calm stretch inside the chaotic range of a dial, where the rule is back to a repeating cycle, such as the three-year cycle near r = 3.83. → [The logistic map: one rule, one dial, every kind of behaviour](logistic-map.md)
- **periodogram**: a test of which rhythm fits a record best: try every possible period and score each one. →
  [The Sun's Eleven-Year Heartbeat: in plain English](sketches/sunCycle.md)
- **permutation**: one way of putting a set of things in order, or the rearrangement that produces it; n things
  have n! of them. → [Permutations: every way to put things in order](permutations.md)
- **perspective camera**: a camera where far things look smaller, like real life. → [Drawing in 3D 1: the
  scene and the camera](scene-and-camera.md)
- **perturbation** (deep zoom): following one exact reference path and having each pixel track only its tiny difference from it, so 7-digit numbers can zoom 30 powers of ten deep. → [Complex numbers and escape-time fractals](complex-numbers-and-fractals.md)
- **phase**: how far through a loop we are, from 0 to 1. → [Motion and the live equation](motion-and-latex.md)
- **photon orbit**: the distance (3 mass units) at which light can circle a black hole. → [Black Hole Lensing:
  in plain English](sketches/blackHoleLensing.md)
- **pinch point**: a spot where a surface comes to a sharp crease. → [Boy's Surface: in plain
  English](sketches/boysSurface.md)
- **ping-pong**: drawing back and forth between two hidden pictures, one simulation tick each time. →
  [Simulating on the graphics chip: render targets and ping-pong](render-targets.md)
- **pivot**: the number in a row that is used to cancel the numbers beneath it during elimination. → [Linear systems: equations that must all be true at once](linear-systems.md)
- **pixel**: one tiny dot of the screen. → [Shaders: two questions](shaders.md)
- **Plain Steps**: the way code on this site is written so it reads in English: a plan at the top, then a line of English starting with a fixed verb (DECLARE, LOOP, IF, …) above every line of code, checked by a program. → [Plain Steps: code you can read in English](plain-steps.md)
- **Platonic solid**: one of the five solids whose faces are all the same flat shape and whose corners all look alike: tetrahedron, cube, octahedron, dodecahedron, icosahedron. → [Euler characteristic and genus: a number that survives every cut](euler-characteristic.md)
- **plurality voting**: the candidate with the most first choices wins, even without a majority ("first past the
  post"). → [Voting systems: same ballots, different counts](voting-systems.md)
- **Poincaré disk**: a round map of hyperbolic space where things shrink towards a rim that's infinitely far
  away. → [Hyperbolic Tiling: in plain English](sketches/hyperbolicTiling.md)
- **point source**: something so far away or small it shows as a dot, like a star or a distant galaxy, rather
  than a spread-out glow. → [Sounds of Space: in plain English](sketches/soundsOfSpace.md)
- **points (`THREE.Points`)**: a cloud of dots, for stars, sparks and data. → [Drawing in 3D 3: lines and
  points](lines-and-points.md)
- **polarisation (flocking)**: how much a group moves as one: the length of the average of everyone's heading,
  1 when all go the same way. → [Hawks and Boids: in plain English](sketches/hawksAndBoids.md)
- **polyhedron**: a solid whose skin is made of flat faces, such as a cube. → [Euler characteristic and genus: a number that survives every cut](euler-characteristic.md)
- **polynomial**: a sum of whole-number powers of x, each with a number in front, such as 1 + x + x²/2; the
  only curves you can draw with nothing but multiplying and adding. → [Taylor series: a curve as a sum of
  powers](taylor-series.md)
- **power (of a number)**: a number multiplied by itself some number of times: x² is x × x, x³ is x × x × x. →
  [Taylor series: a curve as a sum of powers](taylor-series.md)
- **prediction horizon**: how far ahead a forecast stays useful when the start has an error: (1 ÷ λ) × ln(tolerable error ÷ starting error). Ten times better data buys only (ln 10) ÷ λ more. → [Lyapunov exponents: how fast neighbours part](lyapunov-exponents.md)
- **prime number**: a whole number greater than 1 that can only be divided exactly by 1 and itself: 2, 3, 5,
  7, 11, …. → [Riemann Zeta Zero Hunter: in plain English](sketches/zetaZeroHunter.md)
- **Prisoner's Dilemma**: a two-player game where cheating always pays more for you, yet two cheats do worse
  than two cooperators. → [Prisoner's Dilemma Turf War: in plain English](sketches/prisonersTurfWar.md)
- **probability**: how likely something is, from 0 (never) to 1 (certain). → [Galton Board: in plain
  English](sketches/galtonBoard.md)
- **procedural**: made by a recipe each time it's drawn, not painted or stored. → [Inferno Cape: in plain
  English](sketches/infernoCape.md)
- **projective plane**: the surface you'd get by gluing each edge point of a disc to its opposite; it can't be
  built in 3D without crossing itself. → [Boy's Surface: in plain English](sketches/boysSurface.md)
- **Promise**: a ticket for a result that will arrive later. → [Reading JavaScript 5: loading data (`fetch`,
  `Promise`, `await`)](js-promises-and-fetch.md)
- **proportional navigation**: homing by steering to keep the target's direction from changing. →
  [Anti-Aircraft Contraception: in plain English](sketches/antiAircraftContraception.md)
- **psychoacoustics**: the science of how sounds feel to people: loud, sharp, rough or pleasant, rather than how
  they measure. → [Black Hole Ripples: in plain English](sketches/blackHoleRipples.md)
- **pulsar**: a spinning neutron star, about 20 km across, sweeping a beam of radio waves past us once per
  turn, like a lighthouse. → [Sounds of Space: in plain English](sketches/soundsOfSpace.md)
- **Q-learning**: a reinforcement-learning method keeping a table of how good each action is in each state,
  nudged after every step. → [Reinforcement learning: learning from rewards](reinforcement-learning.md)
- **quantum eraser**: an experiment where which-path information is recorded and then erased; sorting the
  particles by the eraser's answer brings back interference stripes. → [Double Slit, With Eraser: in plain
  English](sketches/doubleSlitEraser.md)
- **quaternion**: how 3D programs store which way something faces. → [Drawing in 3D 6: many copies of one
  shape (instancing)](instancing.md)
- **radial velocity**: a star's speed towards or away from us, seen as a tiny shift in its light's colour; a
  planet makes it wobble back and forth. → [Six Thousand Worlds: in plain English](sketches/exoplanets.md)
- **radiance**: the amount of light coming from a spot toward your eye, which is the brightness you see; a path tracer's job is to find it for every pixel. → [Path tracing: light that bounces](path-tracing.md)
- **radians**: a way of measuring angles; a full turn is about 6.28 (2π), a quarter turn about 1.57. → [Sine
  and cosine: the wave-makers](sine-and-cosine.md)
- **radius of convergence**: how far from its centre a Taylor series keeps working; infinite for sin, cos and
  eˣ, exactly 1 for 1/(1 + x²). → [Taylor series: a curve as a sum of powers](taylor-series.md)
- **radius valley**: the gap in exoplanet sizes near 1.6 Earth radii, between rocky cores and planets wrapped
  in gas. → [Six Thousand Worlds: in plain English](sketches/exoplanets.md)
- **random**: see *seed*. `Math.random()` gives a fresh number between 0 and 1 each time. → [Random numbers,
  and seeds that make them repeatable](randomness.md)
- **random walk**: moving by random steps, like a stumbling drunk. → [Diffusion-Limited Aggregation: in plain
  English](sketches/diffusionLimitedAggregation.md)
- **rank**: how many of a system's equations say something new, counted by the pivots after elimination. → [Linear systems: equations that must all be true at once](linear-systems.md)
- **rate of change**: how fast something is changing: the change divided by the time it took. The average over a stretch, or the instant rate (the derivative) at one moment. → [Derivatives: how fast something changes right now](derivative.md)
- **ray marching**: drawing 3D shapes by walking each pixel's line of sight forward in safe steps until it reaches a surface. → [Ray marching: 3D shapes drawn by a shader](raymarching.md)
- **ray tracing**: working out a picture by following individual rays of light step by step through a scene. →
  [Mirage: in plain English](sketches/mirage.md). Path tracing is a kind of ray tracing. → [Path tracing: light that bounces](path-tracing.md)
- **reaction–diffusion**: chemicals that react where they are and spread to their neighbours, making waves and
  spots. → [Belousov–Zhabotinsky: in plain English](sketches/belousovZhabotinsky.md)
- **rebuild (slider)**: a slider that restarts the sketch with the new value when you let go. → [Params: the
  sliders](params.md)
- **recursion**: defining something in terms of smaller copies of itself, as each order of the Hilbert curve
  is four copies of the one before. → [Hilbert's Infinite Noodle: in plain English](sketches/hilbertNoodle.md)
- **redshift**: light from something moving away from us, stretched to longer, redder wavelengths; how much
  gives its speed along our line of sight. → [Galaxy motions and the shapes they leave](galaxy-motions.md)
- **reflection in a circle**: a mirror that's a circle: points near its edge stay near, points deep inside are
  flung far out. → [Hyperbolic Tiling: in plain English](sketches/hyperbolicTiling.md)
- **refraction**: light bending as it passes from one material into another, because it travels at different
  speeds in them. → [Prism Dispersion: in plain English](sketches/prismDispersion.md)
- **refractive index**: how much a material slows light: light travels n times slower than in empty space (air
  about 1.0003, water 1.33, glass about 1.5). → [Prism Dispersion: in plain
  English](sketches/prismDispersion.md)
- **reinforcement learning**: learning what to do from rewards and penalties alone, by trial and error. →
  [Reinforcement learning: learning from rewards](reinforcement-learning.md)
- **relation**: a combination of a group's generators that does nothing overall, like doing a quarter turn four
  times. → [Groups: the mathematics of symmetry](groups.md)
- **remainder**: what is left over after dividing as many whole times as you can: 17 ÷ 5 is 3, remainder 2. In code, `17 % 5`. → [Binomial coefficients and Pascal's triangle](binomial-coefficients.md)
- **render target**: a hidden picture a shader can draw into instead of the screen. → [Simulating on the
  graphics chip: render targets and ping-pong](render-targets.md)
- **rendering equation**: James Kajiya's 1986 statement of what every renderer solves: the light leaving a spot is the light it gives out plus all the light arriving, weighted by how head-on it arrives. → [Path tracing: light that bounces](path-tracing.md)
- **reward**: the score a reinforcement learner receives after an action: positive for good, negative for bad. →
  [Reinforcement learning: learning from rewards](reinforcement-learning.md)
- **Reynolds number**: tells you whether a swimmer lives in "honey world" (under 1) or "splashy world"
  (large). → [Anti-Aircraft Contraception: in plain English](sketches/antiAircraftContraception.md)
- **RGB**: a colour as three numbers: red, green and blue. → [Colour 1: RGB, three numbers](rgb.md)
- **Riemann hypothesis**: the unproved guess (Riemann, 1859) that all the important zeros of the zeta function
  have real part ½. → [Riemann Zeta Zero Hunter: in plain English](sketches/zetaZeroHunter.md)
- **Riemann zeta function**: ζ(s) = 1 + 1/2ˢ + 1/3ˢ + …, extended to complex numbers s; its zeros are tied to
  how prime numbers are spread out. → [Riemann Zeta Zero Hunter: in plain English](sketches/zetaZeroHunter.md)
- **ridged noise**: noise folded over at its middle value, so smooth hills become sharp crests; used for cracks and
  mountain ridges. → [The Fractured Atlas: in plain English](sketches/fracturedAtlas.md)
- **riffle shuffle**: cutting a deck in two and letting the halves fall together, interleaved, keeping each
  half's own order. → [Seven Shuffles: in plain English](sketches/sevenShuffles.md)
- **ring galaxy**: a galaxy with a bright ring, made when a smaller galaxy dropped straight through its disk,
  like a ripple from a stone in a pond. → [Galaxy motions and the shapes they leave](galaxy-motions.md)
- **rising sequence**: a run of cards 1, 2, 3, … that appear left to right in order, perhaps with other cards
  between them. → [Permutations: every way to put things in order](permutations.md)
- **RK4 (Runge–Kutta)**: a careful way to step a simulation forward: four test measurements per step,
  averaged. → [Black Hole Lensing: in plain English](sketches/blackHoleLensing.md)
- **Roche limit**: the distance inside which a planet's tides pull a moon held together only by its own
  gravity apart. → [Roche Limit Shredder: in plain English](sketches/rocheShredder.md)
- **rotating frame**: describing motion from a viewpoint that turns (like standing on the Earth), where extra
  apparent pushes (centrifugal, Coriolis) appear. → [Foucault's Pendulum: in plain
  English](sketches/foucaultPendulum.md)
- **roughness**: (sound) the grating feel of a sound whose loudness flutters about 70 times a second, like a
  buzzing alarm or a dentist's drill. → [Black Hole Ripples: in plain English](sketches/blackHoleRipples.md)
- **rounding error**: the tiny mistake (about 1 part in 10 million billion) a computer makes on every sum. →
  [Kuramoto–Sivashinsky: the bug that froze the flame](sketches/kuramotoSivashinsky-fix.md)
- **row operation**: a rewrite of a system that cannot change its solutions: swap two rows, or take a multiple of one row away from another. → [Linear systems: equations that must all be true at once](linear-systems.md)
- **rubble pile**: a moon or asteroid made of loose boulders held together only by their own gravity. → [Roche
  Limit Shredder: in plain English](sketches/rocheShredder.md)
- **saddle**: a surface curving up one way and down the other, like a pringle. → [Enneper Surface: in plain
  English](sketches/enneperSurface.md)
- **Russian roulette**: stopping a faint path at random (and brightening the survivors to make up) so that no path goes on for ever, without changing the average. → [Path tracing: light that bounces](path-tracing.md)
- **sample (sound)**: one number in a digital sound: the wave's height at one instant; 22,050 or more of them
  make a second. → [Sounds of Space: in plain English](sketches/soundsOfSpace.md)
- **sampling rate**: how many snapshots or measurements are taken each second: frames for video, samples for
  sound. → [Sampling and aliasing: what snapshots miss](sampling-and-aliasing.md)
- **scene**: the 3D world holding every object, light and camera. → [Drawing in 3D 1: the scene and the
  camera](scene-and-camera.md)
- **Schelling model**: Thomas Schelling's simulation in which mildly choosy households sort a town into separate
  districts (1971). → [Schelling's Neighbourhood: in plain English](sketches/schellingSegregation.md)
- **schlieren**: a way of photographing invisible changes in air (heat, shock waves) by catching the tiny
  bending of light on a knife edge. → [Schlieren: Seeing Hot Air: in plain
  English](sketches/schlierenPlume.md)
- **secant**: a straight line joining two points of a curve; its slope is the average rate of change between them. → [Derivatives: how fast something changes right now](derivative.md)
- **second law of thermodynamics**: left alone, the total entropy of a system never decreases: heat flows from
  hot to cold, not back. → [Maxwell's Demon: in plain English](sketches/maxwellsDemon.md)
- **seed**: a starting number that makes "random" results come out the same every time. → [Random numbers, and
  seeds that make them repeatable](randomness.md)
- **semi-implicit Euler**: Euler's method with one change, the speed is updated first and the move uses the new speed; its energy wobbles but never drifts. → [Simulation: stepping forward in time](simulation.md)
- **semitone**: the smallest step in Western music, from one piano key to the very next (white or black); 12
  make an octave, and each multiplies the pitch by about 1.06. → [Black Hole Ripples: in plain
  English](sketches/blackHoleRipples.md)
- **sensitive dependence on initial conditions**: the property that a tiny difference between two starts grows quickly until their futures differ completely; the mark of chaos. → [Lyapunov exponents: how fast neighbours part](lyapunov-exponents.md)
- **sequential scale**: a colour scale running dark to light in one direction, for "how much". → [Colour 4:
  colour scales for data, and how they are chosen](colour-scales.md)
- **setup**: the build-once step when a sketch starts. → [The frame loop: setup, update,
  dispose](frame-loop.md)
- **shader**: a small program on the graphics chip that answers "where does this corner go?" or "what colour
  is this pixel?". → [Shaders: two questions](shaders.md)
- **shadow price**: what one more unit of a limit would add to the best result, such as 0.75 profit per extra oven hour; it holds only for small changes. → [Linear programming: the best choice under straight-line limits](linear-programming.md)
- **shell galaxy**: a big round galaxy with thin arcs of stars round it: the remains of a small galaxy that
  fell straight in and was torn apart. → [Galaxy motions and the shapes they leave](galaxy-motions.md)
- **Shkadov thruster**: a stellar engine: a huge mirror on one side of a star bounces its light back, so the star (and the mirror) drift slowly the other way. → [Dyson spheres, statites and stellar engines](dyson-spheres.md)
- **shock front**: a single sharp jump in pressure racing outwards faster than sound, like the bang from an
  explosion; around black holes, it marks where an outburst slammed into the gas. → [Black Hole Ripples: in
  plain English](sketches/blackHoleRipples.md)
- **sidereal day**: one turn of the Earth measured against the stars: 23 h 56 min, a little shorter than a day
  measured by the Sun. → [Foucault's Pendulum: in plain English](sketches/foucaultPendulum.md)
- **Sierpiński triangle**: a triangle with a triangular hole in the middle and the same pattern in each of the three corners, at every size (Wacław Sierpiński, 1915); the odd numbers of Pascal's triangle draw it. → [Pascal's Triangle: in plain English](sketches/pascalTriangle.md)
- **sigmoid**: an S-shaped switch that goes smoothly from 0 to 1 around a chosen point. → [The Empty Throne: in
  plain English](sketches/emptyThrone.md)
- **signed distance function** (SDF): a formula giving the distance from any point to the nearest surface: positive outside, zero on it, negative inside. → [Ray marching: 3D shapes drawn by a shader](raymarching.md)
- **simplex method**: a way to solve a linear program by walking from corner to corner of the feasible region, always to a neighbour that earns more, until none does. → [Linear programming: the best choice under straight-line limits](linear-programming.md)
- **simulation state**: everything a simulation needs to know about the present moment, e.g. a pendulum's angles and how fast they are turning. → [Simulation: stepping forward in time](simulation.md)
- **sine (`sin`)**: a calculation that turns a steadily growing number into a smooth wave between −1 and +1;
  cosine (`cos`) is the same wave a quarter-turn ahead. → [Sine and cosine: the
  wave-makers](sine-and-cosine.md)
- **simulation step**: moving a simulation forward by one small slice of time. → [Boids Flock: in plain
  English](sketches/boidsFlock.md) (simulation page *(planned)*)
- **slack**: a number that says how much of a limit is still unused (oven hours left); adding it turns a ≤ into an equation. → [Linear programming: the best choice under straight-line limits](linear-programming.md)
- **slime mould**: a single-celled creature that crawls as a network of tubes; Physarum polycephalum can link
  food sources with efficient networks. → [Slime Mould Rail Planner: in plain
  English](sketches/physarumRail.md)
- **slope**: how steep a line is: how far it rises for each step along, "rise over run". On a distance-against-time graph it is a speed. → [Derivatives: how fast something changes right now](derivative.md)
- **small world**: a network where friend groups are tight but any two members are linked by a short chain; a
  few random shortcuts are enough to make one. → [Six Degrees of Poop: in plain
  English](sketches/smallWorld.md)
- **Smarr relation**: an identity linking a black hole's mass to its temperature, entropy, spin and angular
  velocity; in five dimensions, ⅔M = TS + ΩJ. → [Dark Saturn: in plain English](sketches/darkSaturn.md)
- **smooth iteration count**: an escape time in fractions of a step, n + 1 − log₂(log |z|), which turns colour stripes into smooth gradients. → [Complex numbers and escape-time fractals](complex-numbers-and-fractals.md)
- **smooth minimum** (smin): like taking the smaller of two numbers, but rounded off where they are close, so shapes melt into each other. → [Ray marching: 3D shapes drawn by a shader](raymarching.md)
- **smoothstep**: a soft switch from 0 to 1 between two values. → [GLSL basics: reading a
  shader](glsl-basics.md)
- **Snell's law**: the rule for refraction: n₁ sin θ₁ = n₂ sin θ₂, with θ the angle from straight-on on each
  side. → [Prism Dispersion: in plain English](sketches/prismDispersion.md)
- **snowflake**: an ice crystal grown from water vapour; six-armed because ice's molecules pack in hexagons. →
  [Snowflake Growth: in plain English](sketches/snowflakeGrowth.md)
- **solar cycle**: the Sun's roughly 11-year rise and fall in sunspots, driven by its magnetic field. → [The
  Sun's Eleven-Year Heartbeat: in plain English](sketches/sunCycle.md)
- **sonification**: turning data or numbers into sound, so you can hear a pattern. → [Dark Saturn: in plain
  English](sketches/darkSaturn.md)
- **space-filling curve**: a curve that, refined over and over, passes through every point of an area. →
  [Hilbert's Infinite Noodle: in plain English](sketches/hilbertNoodle.md)
- **spatial hash**: sorting things into numbered buckets by position so each only checks nearby buckets for
  neighbours. → [Spatial hashing: finding neighbours fast](spatial-hash.md)
- **spectrum**: how loud each pitch in a sound is, from low to high. → [Audio-Reactive Mesh: in plain
  English](sketches/audioReactiveMesh.md)
- **speed of sound**: how fast a pressure wave crosses a material; faster in hotter gas (about 343 m/s in room
  air, over 1,000 km/s in a cluster's gas). → [Sounds of Space: in plain English](sketches/soundsOfSpace.md)
- **sphere tracing**: another name for ray marching with a distance function: each step is as long as the empty ball around the current point. → [Ray marching: 3D shapes drawn by a shader](raymarching.md)
- **standard error**: how far the average of N random tries typically is from the true answer: the spread of one try divided by √N. → [Monte Carlo: finding answers by averaging random tries](monte-carlo.md)
- **state**: the things `setup` built, handed back to `update` on every frame. → [The frame loop: setup,
  update, dispose](frame-loop.md)
- **statite**: a sheet so light that a star's light pushes it outward exactly as hard as gravity pulls it in, so it hovers without orbiting (Robert Forward, 1989). → [Dyson spheres, statites and stellar engines](dyson-spheres.md)
- **Stefan–Boltzmann law**: a warm body radiates heat in proportion to the fourth power of its temperature:
  twice as hot (in kelvin), sixteen times the heat. → [Climate: the energy balance](climate-energy-balance.md)
- **stereographic projection**: a shadow map of a sphere, as if lit by a lamp at its pole; circles stay
  circles. → [Hopf Fibration: in plain English](sketches/hopfFibration.md)
- **strata**: layers of rock; in a shader, a smooth height cut into flat steps so it reads as layers. → [The
  Fractured Atlas: in plain English](sketches/fracturedAtlas.md)
- **string**: text in quotes. → [Reading JavaScript 1: values, names and comments](js-values-and-variables.md)
- **sunspot**: a dark patch on the Sun where a knot of magnetic field holds back heat, so it's cooler than the
  surface round it. → [The Sun's Eleven-Year Heartbeat: in plain English](sketches/sunCycle.md)
- **sunspot number**: the standard count of sunspots: 10 × groups + single spots (Wolf's count, 1848), kept
  monthly since 1749. → [The Sun's Eleven-Year Heartbeat: in plain English](sketches/sunCycle.md)
- **supply and demand**: how many people want to buy, and to sell, at each price; the price settles where the
  two match. → [Supply and demand: where the price comes from](supply-and-demand.md)
- **surface**: a shape with no thickness, like a soap film or a sheet. → [Boy's Surface: in plain
  English](sketches/boysSurface.md)
- **swing equation**: a simple model of a power grid: each machine's spin speeds up or slows down depending on
  the power it makes and sends out along its lines. → [Cascading Blackout: in plain
  English](sketches/cascadingBlackout.md)
- **swizzling**: picking parts of a GLSL value by letter: `.xy`, `.rgb`, `.xyx`. → [GLSL basics: reading a
  shader](glsl-basics.md)
- **symplectic method**: a way of stepping a simulation whose energy wobbles slightly but never drifts away, even over millions of steps. → [Simulation: stepping forward in time](simulation.md)
- **synthesiser**: a machine (here, code) that makes musical tones electronically. → [Generative Synth: in
  plain English](sketches/generativeSynth.md)
- **tags**: keywords the gallery search looks through. → [The sketch format: every field](sketch-format.md)
- **tangent**: the straight line that touches a curve at one point and has the same slope as the curve has there; its slope is the derivative. → [Derivatives: how fast something changes right now](derivative.md)
- **Taylor polynomial**: a Taylor series stopped after a chosen number of terms: the polynomial that matches a
  curve's height, slope, bend and so on at one point. → [Taylor series: a curve as a sum of
  powers](taylor-series.md)
- **Taylor series**: a smooth curve written as an endless sum of powers of x whose numbers come from its
  derivatives at one point; sin x = x − x³/6 + x⁵/120 − … → [Taylor series: a curve as a sum of
  powers](taylor-series.md)
- **technosignature**: any sign of technology we could detect from far away: a signal, a shadow, waste heat, odd chemistry. → [Technosignatures and the Kardashev scale](technosignatures.md)
- **temperature**: for a gas, a measure of the average energy of motion of its molecules. → [Maxwell's Demon:
  in plain English](sketches/maxwellsDemon.md)
- **terminal velocity**: the steady speed a falling thing reaches when air resistance balances gravity. →
  [Anti-Aircraft Contraception: in plain English](sketches/antiAircraftContraception.md)
- **texture**: a picture a shader can look things up in; often data in disguise. → [Textures: pictures a
  shader can look things up in](textures.md)
- **thermal**: a rising column of warm air that birds ride upwards without flapping. → [Hawks and Boids: in plain
  English](sketches/hawksAndBoids.md)
- **thin-film interference**: the colours of soap bubbles and oil films: light reflecting off a film's front
  and back surfaces adds up for some wavelengths and cancels for others, depending on the thickness. → [Soap
  Film Colours: in plain English](sketches/soapFilmColours.md)
- **three-body problem**: working out the motion of three bodies under each other's gravity; with no general
  formula, it is solved step by step. → [Lagrange Point Parking: in plain
  English](sketches/lagrangeParking.md)
- **three.js (`THREE`)**: the toolbox for 3D drawing the whole project is built on. → [Drawing in 3D 1: the
  scene and the camera](scene-and-camera.md)
- **threshold**: the line a value must cross before something happens (a neuron firing, a pixel glowing). →
  [Fly Connectome: in plain English](sketches/flyConnectome.md)
- **tide**: the stretching caused by gravity pulling harder on the near side of something than on its far
  side. → [Roche Limit Shredder: in plain English](sketches/rocheShredder.md)
- **tiling**: covering a floor (or a stranger space) with shapes, no gaps and no overlaps. → [Hyperbolic
  Tiling: in plain English](sketches/hyperbolicTiling.md)
- **time step**: how far forward in time a simulation jumps at once; shorter steps are more accurate and cost more work. → [Simulation: stepping forward in time](simulation.md)
- **tipping point**: a threshold past which a system falls into a different state, often one that is hard to
  come back from. → [Climate: the energy balance](climate-energy-balance.md)
- **tone map**: squeezing very bright colours back into what a screen can show, like a camera does. →
  [Radian628 — Abyssal Bloom: in plain English](sketches/chatgpt-quantum.md)
- **topological invariant**: a number or property of a shape that does not change when the shape is stretched or re-cut without tearing or gluing; the Euler characteristic is one. → [Euler characteristic and genus: a number that survives every cut](euler-characteristic.md)
- **topological neighbours**: a fixed number of nearest others count as neighbours, however far away (real
  starlings use about 7). → [Hawks and Boids: in plain English](sketches/hawksAndBoids.md)
- **topology**: the study of shapes that only cares about what's joined to what, not about size or angles. →
  [Boy's Surface: in plain English](sketches/boysSurface.md)
- **torus**: the surface of a doughnut: one hole, Euler characteristic 0. → [Euler characteristic and genus: a number that survives every cut](euler-characteristic.md)
- **total internal reflection**: light inside glass or water meeting the surface too steeply to get out, and
  reflecting back completely instead. → [Prism Dispersion: in plain English](sketches/prismDispersion.md)
- **total variation distance**: how far one set of chances is from another: 0 if identical, 1 if you could
  always tell them apart. → [Seven Shuffles: in plain English](sketches/sevenShuffles.md)
- **transit**: something (usually a planet) passing in front of its star as seen from Earth, dimming it
  slightly; the most common way exoplanets are found. → [Transits and light curves](transits-and-light-curves.md)
  · [Six Thousand Worlds: in plain English](sketches/exoplanets.md)
- **tropism**: a plant bending towards something, such as the light or the ground. → [L-System Botanical
  Garden: in plain English](sketches/lSystemGarden.md)
- **truth table**: a table listing a logic gate's or circuit's output for every possible combination of inputs.
  → [Boolean logic: thinking in 1s and 0s](boolean-logic.md)
- **turtle graphics**: drawing with an imaginary pen (the turtle) that only knows how to go forward and turn.
  → [L-System Botanical Garden: in plain English](sketches/lSystemGarden.md)
- **typed array (`Float32Array`)**: a long list holding only numbers, packed for speed. → [Reading JavaScript
  4: lists (arrays) and labelled boxes (objects)](js-arrays-and-objects.md)
- **unbounded**: a linear program in which the best result can be made as large as you like, because the region has no far end; usually a limit has been left out. → [Linear programming: the best choice under straight-line limits](linear-programming.md)
- **uncountable**: too many to be put in a numbered list, even an endless one; the numbers between 0 and 1 are
  uncountable. → [Infinity: why some are bigger than others](infinity.md)
- **uniform**: a number handed from JavaScript to a shader, the same for every pixel. → [Uniforms: knobs
  passed in from JavaScript](uniforms.md)
- **unit cell**: the smallest block of a repeating pattern that builds the whole thing when copied along the lattice: a tile of a floor, a cube of salt. → [Lattices and mirrors: crystals and folded paper](lattices-and-mirrors.md)
- **unknown**: a number the equations are asking for, such as x and y in x + 2y = 5. → [Linear systems: equations that must all be true at once](linear-systems.md)
- **update**: the step that runs on every frame. → [The frame loop: setup, update, dispose](frame-loop.md)
- **uTime, uResolution**: the two uniforms every `shader` sketch gets for free: the time and the screen size.
  → [Uniforms: knobs passed in from JavaScript](uniforms.md)
- **variance explained**: the share of the data's total spread that a model accounts for; 1 − J(k groups) ÷ J(one group) for k-means. → [Clustering: finding groups nobody labelled](clustering.md)
- **vec2, vec3, vec4**: GLSL bundles of 2, 3 or 4 numbers (positions, colours). → [GLSL basics: reading a
  shader](glsl-basics.md)
- **vector**: an arrow with a direction and a length, stored as numbers (x, y, z). → [Boids Flock: in plain
  English](sketches/boidsFlock.md) (math page *(planned)*)
- **velocity**: which way something is heading and how fast. → [Boids Flock: in plain
  English](sketches/boidsFlock.md)
- **Verlet integration**: a way to move things step by step that works out each new position from the last
  two, so speed doesn't need storing separately. → [Silly Walks, Evolved: in plain
  English](sketches/sillyWalksEvolved.md)
- **vertex**: a corner of a triangle in a shape (plural: vertices). → [Drawing in 3D 2: mesh, geometry and
  material](mesh-geometry-material.md)
- **vertex shader**: the shader that says where each corner lands on screen. → [Shaders: two
  questions](shaders.md)
- **vignette**: darkening towards the edges of the picture. → [Caustics: in plain
  English](sketches/causticsLight.md)
- **Voronoi cells**: the patches you get by giving every spot on a page to its nearest dot; their borders run
  halfway between two dots. → [Voronoi cells: everyone's nearest](voronoi.md)
- **vorticity**: how much a fluid is spinning at each point: its swirliness. → [Schlieren: Seeing Hot Air: in
  plain English](sketches/schlierenPlume.md)
- **vUv**: a pixel's position on screen, two numbers from 0 to 1. → [Shaders: two questions](shaders.md)
- **wave function collapse (algorithm)**: a way to generate patterns from local rules: repeatedly decide the
  least uncertain cell, then cross off whatever no longer fits next door. → [Wave Function Collapse: in plain
  English](sketches/waveFunctionCollapse.md)
- **wavelength**: the distance from one crest of a wave to the next; for light it sets the colour (about 400
  nm violet to 700 nm red). → [Soap Film Colours: in plain English](sketches/soapFilmColours.md)
- **Web Worker**: a separate helper inside the browser that runs code in parallel with the drawing. → [Fly
  Connectome: in plain English](sketches/flyConnectome.md)

- **X-ray**: light with about a thousand times more energy than visible light; our eyes can't see it, and air
  blocks it, so X-ray telescopes fly in space. → [Sounds of Space: in plain English](sketches/soundsOfSpace.md)
- **Zel'dovich approximation**: a shortcut for gravity's growth of structure: every bit of matter moves along
  a straight line, further as time goes on. → [Galaxy motions and the shapes they leave](galaxy-motions.md)