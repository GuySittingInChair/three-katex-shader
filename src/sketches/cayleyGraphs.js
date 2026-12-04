/* PLAN ─ Cayley Graphs
 * WHAT: Draws a picture of a group: a dot for every element and a coloured line for every basic move
 *       (generator), turning slowly in 3D, while a green token walks a relation (a word in the moves that
 *       comes back to where it started). Four groups take turns: a ring (Z12), a hexagonal prism (D6),
 *       all shuffles of 4 things (S4), and the even shuffles of 5 things (A5), which comes out as a football.
 * SOURCES:
 *   [S1] Arthur Cayley, "Desiderata and suggestions: No. 2. The theory of groups: graphical representation",
 *        American Journal of Mathematics 1 (1878): drawing a group as dots and arrows.
 *   [S2] The four groups and their relations (Z12, D6, S4, A5), written as shuffles of numbered objects:
 *        standard group theory. The sizes 12, 12, 24 and 60, and every relation leading back to the start,
 *        are computed by cayley() and walk() below and checked in tests/cayleyGraphs.test.mjs.
 *   [S3] The spring layout (lines pull, dots push apart): the force-directed drawing method of Eades (1984)
 *        and Fruchterman and Reingold (1991). Its strengths were chosen by eye for these four groups.
 *   [S4] The smooth start-and-stop of the token, 3f² − 2f³ ("smoothstep"): a standard easing curve.
 * STEPS:
 *   1. Tools: bring in the 2D stage and the caption helper.
 *   2. Settings: timings, colours and every number that shapes the picture.
 *   3. Shuffles: combining, the do-nothing shuffle, and writing a shuffle from its cycles.
 *   4. The groups: the four groups, their moves and their relations.
 *   5. Building the graph: every element and every line, and where a word leads.
 *   6. Laying it out: place the dots in 3D with springs.
 *   7. The sketch: timing, equation panel, setup.
 *   8. Each frame: which word is being walked, turning the shape, and drawing it.
 *   9. Writing a shuffle as cycles: the text in the colour key.
 * NAMES:
 *   createStage   the 2D drawing surface (from lib/stage2d.js)
 *   rng           a repeatable random number maker (from lib/stage2d.js)
 *   caption       a short line of text for the equation panel (from lib/bit.js)
 *   PER           seconds each group stays on screen
 *   LETTER        seconds the token takes per step of a word
 *   COLORS        one colour per generator (orange for the first, blue for the second)
 *   WALK_COLOR    the token's and its trail's green
 *   SPIN          how fast the shape turns, in radians per second
 *   TILT          how far the shape leans toward you, in radians
 *   SIZE          the shape's radius, as a share of the drawing square
 *   SPRING        the spring layout's numbers: rounds, push, pull, rest length, step limits
 *   LOOK          the drawing's numbers: fog, line widths, arrowheads, dot and token sizes
 *   mul           function: do shuffle p, then shuffle q
 *   ident         function: the do-nothing shuffle of n objects
 *   cyc           function: a shuffle written as cycles, e.g. (0 1 2)
 *   GROUPS        the four groups
 *   cayley        function: every element of a group, and where each move takes each element
 *   walk          function: the elements a word visits, starting from the do-nothing element
 *   layout        function: a position in 3D for every element
 *   LIVE          what the equation panel shows right now (shared between the frame and the panel)
 *   cycleText     function: a shuffle written as cycles, as text
 */

// ── STEP 1: Tools ──
// USE createStage (the 2D drawing surface) and rng (repeatable random numbers) from the stage library
import { createStage, rng } from '../lib/stage2d.js';
// USE caption: one line of plain text in the equation panel
import { caption } from '../lib/bit.js';
// see docs/wiki/sketches/cayleyGraphs.md · docs/wiki/groups.md

// ── STEP 2: Settings ──
// DECLARE PER: seconds each group stays on screen = 24 (chosen: long enough to walk every relation once)
const PER = 24;
// DECLARE LETTER: seconds per step of the walk = 0.55 (chosen: slow enough to follow by eye)
const LETTER = 0.55;
// DECLARE COLORS: one colour per generator (chosen: orange and blue are easy to tell apart, also for colour-blind eyes)
const COLORS = ['#ff8a3d', '#4dd2ff'];
// DECLARE WALK_COLOR: the token's green (chosen)
const WALK_COLOR = '#7dffb0';
// DECLARE SPIN: turning speed = 0.25 radians per second, one turn in about 25 seconds (chosen)
const SPIN = 0.25;
// DECLARE TILT: lean toward the viewer = 0.35 radians, about 20° (chosen: shows the top of the shape)
const TILT = 0.35;
// DECLARE SIZE: the shape's radius = 0.42 of the drawing square (chosen: leaves room for the colour key)
const SIZE = 0.42;
// DECLARE SPRING: the layout's numbers [S3] (chosen by eye, see each one)
const SPRING = {
  // ITEM rounds: how many times the springs move every dot (700: enough for the 60-dot football to settle)
  rounds: 700,
  // ITEM push: how hard every pair of dots pushes apart (falls off with distance squared)
  push: 0.02,
  // ITEM rest: the length a line's spring wants to be
  rest: 0.25,
  // ITEM pull: how hard a line's spring pulls toward that length
  pull: 0.5,
  // ITEM stepStart: the most a dot may move per round at the start (big moves while it untangles)
  stepStart: 0.05,
  // ITEM stepEnd: the most it may move at the end (tiny moves, so it settles)
  stepEnd: 0.005,
};
// DECLARE LOOK: the drawing's numbers (chosen by eye; each one says what it does)
const LOOK = {
  // ITEM fogBack: how strong a line is at the back of the shape (0.35; the front is 1)
  fogBack: 0.35,
  // ITEM fogRange: how much stronger the front is than the back (0.35 + 0.65 = 1 at the front)
  fogRange: 0.65,
  // ITEM lineAlpha: how solid a line is before fog is added (0.25 + 0.6 × fog: about 0.46 at the back, 0.85 at the front)
  lineAlpha: 0.25,
  // ITEM lineAlphaRange: how much more solid the front lines are
  lineAlphaRange: 0.6,
  // ITEM lineWidth: a line's width in pixels before fog is added (1 + 1.6 × fog: about 1.6 at the back, 2.6 at the front)
  lineWidth: 1,
  // ITEM lineWidthRange: how much wider the front lines are
  lineWidthRange: 1.6,
  // ITEM arrowAt: where on a line its arrowhead sits (0.6 of the way along, toward where the move goes)
  arrowAt: 0.6,
  // ITEM arrowSize: the arrowhead's length in pixels before fog is added (5 + 3 × fog: about 6 at the back, 8 at the front)
  arrowSize: 5,
  // ITEM arrowSizeRange: how much bigger the front arrowheads are
  arrowSizeRange: 3,
  // ITEM arrowSpread: the angle from the arrowhead's tip to its back corners (2.5 radians, about 143°)
  arrowSpread: 2.5,
  // ITEM walkWidth: the token's trail, in pixels
  walkWidth: 4,
  // ITEM startDot: the radius of the start (e) dot, in pixels
  startDot: 6,
  // ITEM dot: every other dot's radius
  dot: 3.2,
  // ITEM dotAlpha: how solid a dot is at the very back (0.35 + 0.55 × closeness: 0.35 at the back, 0.9 at the front)
  dotAlpha: 0.35,
  // ITEM dotAlphaRange: how much more solid the front dots are
  dotAlphaRange: 0.55,
  // ITEM token: the token's radius, in pixels
  token: 8,
  // ITEM glide: the token covers a step in the first 1/1.5 = two thirds of the step's time, then waits
  glide: 1.5,
  // ITEM keyLine: the gap between lines of the colour key, in pixels
  keyLine: 16,
};

// ── STEP 3: Shuffles ──
// FUNCTION mul(p, q) → the shuffle "do p, then q": where q sends what p sent each object to [S2]
const mul = (p, q) => p.map((_, i) => q[p[i]]);   // do p, then q
// FUNCTION ident(n) → the do-nothing shuffle of n objects: [0, 1, 2, …, n − 1]
const ident = (n) => [...Array(n).keys()];
// FUNCTION cyc(n, ...cycles) → the shuffle of n objects that moves each cycle round by one: (0 1 2) sends 0→1, 1→2, 2→0
function cyc(n, ...cycles) {
  // DECLARE p: start from the do-nothing shuffle
  const p = ident(n);
  // LOOP over each cycle
  for (const c of cycles) {
    // LOOP over each object in the cycle, by its place i
    for (let i = 0; i < c.length; i++) {
      // SET p: the object at place i goes to the next one in the cycle (the last goes back to the first)
      p[c[i]] = c[(i + 1) % c.length];
    }
  }
  // RETURN the shuffle
  return p;
}

// ── STEP 4: The groups ──
// DECLARE GROUPS: the four groups, each with its size of shuffle n, its generators, their letters, its relations, and the presentation shown in the panel [S2]
export const GROUPS = [
  // ITEM Z12: one move, a twelfth of a turn; doing it 12 times is the same as doing nothing
  { name: 'Z_{12}', n: 12, gens: [cyc(12, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11])], letters: ['a'], relations: ['aaaaaaaaaaaa'], pres: '\\langle a \\mid a^{12} = e \\rangle' },
  // ITEM D6: a sixth of a turn of a hexagon (r) and a flip (f)
  { name: 'D_6', n: 6, gens: [cyc(6, [0, 1, 2, 3, 4, 5]), cyc(6, [1, 5], [2, 4])], letters: ['r', 'f'], relations: ['rrrrrr', 'ff', 'rfrf'], pres: '\\langle r, f \\mid r^6 = f^2 = (rf)^2 = e \\rangle' },
  // ITEM S4: all 24 shuffles of 4 things, from a 4-cycle (a) and a swap (b)
  { name: 'S_4', n: 4, gens: [cyc(4, [0, 1, 2, 3]), cyc(4, [0, 1])], letters: ['a', 'b'], relations: ['aaaa', 'bb', 'ababab'], pres: '\\langle a, b \\mid a^4 = b^2 = (ab)^3 = e \\rangle' },
  // ITEM A5: the 60 even shuffles of 5 things, from a 5-cycle (x) and a double swap (y)
  { name: 'A_5', n: 5, gens: [cyc(5, [0, 1, 2, 3, 4]), cyc(5, [0, 1], [2, 3])], letters: ['x', 'y'], relations: ['xxxxx', 'yy', 'xyxyxy'], pres: '\\langle x, y \\mid x^5 = y^2 = (xy)^3 = e \\rangle' },
];

// ── STEP 5: Building the graph ──
// FUNCTION cayley(group) → { els, edges }: every element (reached from the start by applying moves, nearest first) and where each move takes each element [S1]
export function cayley(group) {
  // FUNCTION key(p) → the shuffle as text, so it can be looked up
  const key = (p) => p.join(',');
  // DECLARE els: the elements found so far, starting with the do-nothing shuffle
  const els = [ident(group.n)];
  // DECLARE index: each element's text → its number in els
  const index = new Map([[key(els[0]), 0]]);
  // LOOP over each element found so far (els grows while this runs, so it reaches them all)
  for (let i = 0; i < els.length; i++) {
    // LOOP over each generator g
    for (const g of group.gens) {
      // DECLARE y: where g takes element i
      const y = mul(els[i], g);
      // IF y is new
      if (!index.has(key(y))) {
        // ADD y to the index, with its number
        index.set(key(y), els.length);
        // ADD y to the elements
        els.push(y);
      }
    }
  }
  // DECLARE edges: for each generator k, a list where edges[k][i] is the number of the element generator k takes element i to
  const edges = group.gens.map((g) => els.map((x) => index.get(key(mul(x, g)))));   // edges[k][i]: where generator k takes element i
  // RETURN the elements and the lines
  return { els, edges };
}
// FUNCTION walk(C, group, word) → the numbers of the elements a word visits, starting from the do-nothing element (number 0)
export function walk(C, group, word) {
  // DECLARE path: the elements visited, starting at 0
  const path = [0];
  // LOOP over each letter of the word
  for (const ch of word) {
    // ADD the element that letter's generator takes the last element to
    path.push(C.edges[group.letters.indexOf(ch)][path[path.length - 1]]);
  }
  // RETURN the path
  return path;
}

// ── STEP 6: Laying it out ──
// FUNCTION layout(C, seed) → a position [x, y, z] for every element, inside a ball of radius 1, from a spring simulation [S3]
function layout(C, seed) {
  // DECLARE r: random numbers that come out the same every time for the same seed
  const r = rng(seed);
  // DECLARE N: how many dots
  const N = C.els.length;
  // DECLARE P: each dot's position, starting at random in a cube of side 1
  const P = Array.from({ length: N }, () => [r() - 0.5, r() - 0.5, r() - 0.5]);
  // DECLARE pairs: every line, as the pair of dots it joins
  const pairs = [];
  // LOOP over each generator's list of where it takes each element
  C.edges.forEach((e) => {
    // LOOP over each element i and the element j it is taken to
    e.forEach((j, i) => {
      // IF the move does change the element (a move that leaves it in place makes no line)
      if (i !== j) {
        // ADD the line
        pairs.push([i, j]);
      }
    });
  });
  // LOOP SPRING.rounds times, by round number it
  for (let it = 0; it < SPRING.rounds; it++) {
    // DECLARE F: the push and pull on each dot this round, starting at zero
    const F = P.map(() => [0, 0, 0]);
    // DECLARE cool: the most a dot may move this round, shrinking from stepStart + stepEnd to stepEnd
    const cool = SPRING.stepStart * (1 - it / SPRING.rounds) + SPRING.stepEnd;
    // LOOP over each dot i
    for (let i = 0; i < N; i++) {
      // LOOP over each dot j after it (so each pair once)
      for (let j = i + 1; j < N; j++) {
        // DECLARE d: the step from dot j to dot i
        const d = [0, 1, 2].map((k) => P[i][k] - P[j][k]);
        // DECLARE d2: the distance squared (plus a tiny amount, so two dots on top of each other don't divide by zero)
        const d2 = d[0] ** 2 + d[1] ** 2 + d[2] ** 2 + 1e-4;
        // LOOP over each direction k (x, y, z)
        for (let k = 0; k < 3; k++) {
          // SET F[i]: push dot i away from j, weaker with distance
          F[i][k] += (SPRING.push * d[k]) / d2;
          // SET F[j]: push dot j the other way, equally
          F[j][k] -= (SPRING.push * d[k]) / d2;
        }
      }
    }
    // LOOP over each line, joining dots i and j
    for (const [i, j] of pairs) {
      // DECLARE d: the step from dot i to dot j
      const d = [0, 1, 2].map((k) => P[j][k] - P[i][k]);
      // DECLARE len: the line's length (plus a tiny amount, so it is never zero)
      const len = Math.hypot(...d) + 1e-9;
      // DECLARE pull: how hard the spring pulls, positive when the line is longer than its rest length
      const pull = (len - SPRING.rest) * SPRING.pull;
      // LOOP over each direction k
      for (let k = 0; k < 3; k++) {
        // SET F[i]: pull dot i toward j
        F[i][k] += (pull * d[k]) / len;
        // SET F[j]: pull dot j toward i
        F[j][k] -= (pull * d[k]) / len;
      }
    }
    // LOOP over each dot i
    for (let i = 0; i < N; i++) {
      // LOOP over each direction k
      for (let k = 0; k < 3; k++) {
        // SET P: move the dot by its push and pull, but never more than cool
        P[i][k] += Math.max(-cool, Math.min(cool, F[i][k]));
      }
    }
  }
  // DECLARE c: the middle of all the dots
  const c = [0, 1, 2].map((k) => P.reduce((s, p) => s + p[k], 0) / N);
  // DECLARE R: the distance from the middle to the farthest dot
  const R = Math.max(...P.map((p) => Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2])));
  // RETURN every position, moved so the middle is at 0 and scaled so the farthest dot is at distance 1
  return P.map((p) => p.map((v, k) => (v - c[k]) / R));
}

// ── STEP 7: The sketch ──
// DECLARE LIVE: what the equation panel shows: the group's number g, the word, how many letters are done, and the group's size
const LIVE = { g: 0, word: '', done: 0, at: 0 };

// DECLARE the sketch: its name, description, timing, equation panel, settings and drawing
export default {
  // ITEM name
  name: 'Cayley Graphs',
  // ITEM description: the text shown under the sketch
  description:
    'Pictures of groups: a dot for every move in the group, an arrow for each basic move. A ring for turning a ' +
    'clock, a prism for a hexagon\'s turns and flips, and for the even shuffles of five things, a football. A ' +
    'token walks loops like x⁵ = e, the rules that make each group what it is.',
  // ITEM tags: words search finds it by
  tags: ['group theory', 'cayley graph', 'cayley graphs', 'symmetry', 'permutations', 'abstract algebra', 'icosahedral', 'graph'],
  // ITEM category: its shelf in the gallery
  category: 'Algebraic Art',
  // ITEM mode: drawn on the stage
  mode: '3d',

  // FUNCTION motion(t) → { g, tg, t }: which group is on (g), and how many seconds into it (tg), at time t
  motion(t) {
    // DECLARE g: the group's number: one more every PER seconds, back to the first after the last
    const g = Math.floor(t / PER) % GROUPS.length;
    // DECLARE tg: seconds since this group came on
    const tg = t % PER;
    // RETURN them, with the time
    return { g, tg, t };
  },

  // FUNCTION latex(params, hl) → the equation panel: the group, its size, and the word being walked
  latex: (params, hl) => {
    // DECLARE G: the group on screen
    const G = GROUPS[LIVE.g];
    // DECLARE w: the word being walked
    const w = LIVE.word;
    // DECLARE n: how many of its letters are done
    const n = Math.min(LIVE.done, w.length);
    // DECLARE shown: the letters done (green)
    const shown = w.slice(0, n);
    // DECLARE rest: the letters still to go (grey)
    const rest = w.slice(n);
    // DECLARE back: true when the whole word is done, so the token is back at the start
    const back = n === w.length && w.length;
    // RETURN the panel's equations
    return (
      '\\begin{aligned}' +
      `G &= ${G.name} = ${G.pres} \\\\` +
      `|G| &= ${hl(LIVE.size, 0)} \\text{ elements} \\\\` +
      `\\text{walk} &: \\ \\textcolor{#7dffb0}{${shown || '\\,'}}\\textcolor{#5d6573}{${rest}} \\\\` +
      `& ${caption(back ? 'Back where it started: a relation, a loop in the picture.' : 'Each step: do one more basic move.')}` +
      '\\end{aligned}'
    );
  },

  // ITEM params: the sliders
  params: {
    // ITEM speed: how fast time runs, from 0 (stopped) to 3
    speed: { value: 1, min: 0, max: 3 },
  },

  // FUNCTION setup(ctx) → the sketch's memory: the stage, which group is laid out (gi), its graph (C) and positions (P)
  setup(ctx) {
    // RETURN a fresh memory, with no group laid out yet
    return { stage: createStage(ctx, { glow: 0.85 }), gi: -1, C: null, P: null };
  },

  // ── STEP 8: Each frame ──
  // FUNCTION update(ctx, state): draws one frame
  update(ctx, state) {
    // DECLARE g: the stage's drawing pen for this frame
    const { g } = state.stage.begin(ctx);
    // DECLARE m: the time (from motion() above)
    const m = ctx.motion;
    // DECLARE G: the group on screen
    const G = GROUPS[m.g];
    // IF the group changed, build its graph and lay it out (once per group)
    if (m.g !== state.gi) {
      // SET state.gi: remember which group is laid out
      state.gi = m.g;
      // SET state.C: the group's graph
      state.C = cayley(G);
      // SET state.P: the dots' positions (a different seed per group, so each settles its own way)
      state.P = layout(state.C, 5 + m.g);
    }
    // DECLARE C and P: the graph and the positions
    const { C, P } = state;

    // the walk: each relation in turn, from the identity
    // DECLARE words: the group's relations, walked one after the other
    const words = G.relations;
    // DECLARE per: seconds each word takes: one LETTER per letter, plus 3 more to rest at the end
    const per = words.map((w) => (w.length + 3) * LETTER);
    // DECLARE total: seconds for all the words
    const total = per.reduce((s, x) => s + x, 0);
    // DECLARE tw: seconds into the current word (counting from the first word, then taking off whole words)
    let tw = m.tg % total;
    // DECLARE wi: which word
    let wi = 0;
    // LOOP while tw is past the end of word wi
    while (tw > per[wi]) {
      // SET tw: take off that word's time
      tw -= per[wi];
      // SET wi: on to the next word
      wi++;
    }
    // DECLARE word: the word being walked
    const word = words[wi];
    // DECLARE done: how many letters are finished (never more than the word has)
    const done = Math.min(word.length, Math.floor(tw / LETTER));
    // DECLARE frac: how far through the current step the token is, 0 to 1 (it arrives early, then waits)
    const frac = Math.min(1, (tw / LETTER) % 1 * LOOK.glide);
    // DECLARE path: the elements the word visits
    const path = walk(C, G, word);
    // SET LIVE.g: tell the equation panel the group
    LIVE.g = m.g;
    // SET LIVE.word: the word
    LIVE.word = word;
    // SET LIVE.done: the letters done
    LIVE.done = done;
    // SET LIVE.size: the group's size
    LIVE.size = C.els.length;

    // turn the shape slowly and project it
    // DECLARE sq: the biggest square that fits on the stage, 10 pixels in from the edges
    const sq = state.stage.square(10);
    // DECLARE R: the shape's radius in pixels
    const R = sq.s * SIZE;
    // DECLARE cx: the square's middle, across
    const cx = sq.x + sq.s / 2;
    // DECLARE cy: the square's middle, down
    const cy = sq.y + sq.s / 2;
    // DECLARE th: how far the shape has turned
    const th = m.t * SPIN;
    // DECLARE ph: how far it leans toward the viewer
    const ph = TILT;
    // FUNCTION proj(p) → [x, y, z] on screen: turn point p by th around the up axis, lean it by ph, then scale and centre it (z is depth: bigger is nearer)
    const proj = (p) => {
      // DECLARE x: across, after turning
      const x = p[0] * Math.cos(th) + p[2] * Math.sin(th);
      // DECLARE z0: depth, after turning
      const z0 = -p[0] * Math.sin(th) + p[2] * Math.cos(th);
      // DECLARE y: down, after leaning
      const y = p[1] * Math.cos(ph) - z0 * Math.sin(ph);
      // DECLARE z: depth, after leaning
      const z = p[1] * Math.sin(ph) + z0 * Math.cos(ph);
      // RETURN the point on screen, and its depth
      return [cx + x * R, cy + y * R, z];
    };
    // DECLARE Q: every dot's place on screen
    const Q = P.map(proj);

    // edges, farthest first; a generator that isn't its own undo gets a small arrowhead
    // DECLARE lines: every line to draw, as [from, to, generator, depth]
    const lines = [];
    // LOOP over each generator k, with e[i] = where k takes element i
    C.edges.forEach((e, k) => {
      // LOOP over each element i, and j = where generator k takes it
      e.forEach((j, i) => {
        // IF this line isn't already in the list from its other end (a move that is its own undo makes one line, not two)
        if (i < j || e[j] !== i) {
          // ADD the line, with its depth (the middle of its two ends)
          lines.push([i, j, k, (Q[i][2] + Q[j][2]) / 2]);
        }
      });
    });
    // CALL sort: farthest lines first, so nearer ones are drawn over them
    lines.sort((u, v) => u[3] - v[3]);
    // LOOP over each line: from dot i to dot j, for generator k, at depth z
    for (const [i, j, k, z] of lines) {
      // DECLARE fog: how strong the line is, from fogBack at the back (z = −1) to 1 at the front (z = 1)
      const fog = LOOK.fogBack + LOOK.fogRange * (z + 1) / 2;
      // SET g.strokeStyle: the generator's colour
      g.strokeStyle = COLORS[k];
      // SET g.globalAlpha: fainter at the back
      g.globalAlpha = LOOK.lineAlpha + LOOK.lineAlphaRange * fog;
      // SET g.lineWidth: thinner at the back
      g.lineWidth = LOOK.lineWidth + LOOK.lineWidthRange * fog;
      // DRAW start a new line
      g.beginPath();
      // DRAW from dot i
      g.moveTo(Q[i][0], Q[i][1]);
      // DRAW to dot j
      g.lineTo(Q[j][0], Q[j][1]);
      // DRAW the line
      g.stroke();
      // IF going back along the line is a different move (the move isn't its own undo), show its direction with an arrowhead
      if (C.edges[k][j] !== i) {
        // DECLARE mx: the arrowhead's tip, across: arrowAt of the way from i to j
        const mx = (Q[i][0] * (1 - LOOK.arrowAt) + Q[j][0] * LOOK.arrowAt);
        // DECLARE my: the tip, down
        const my = (Q[i][1] * (1 - LOOK.arrowAt) + Q[j][1] * LOOK.arrowAt);
        // DECLARE ang: the line's direction, as an angle
        const ang = Math.atan2(Q[j][1] - Q[i][1], Q[j][0] - Q[i][0]);
        // DECLARE s: the arrowhead's size, bigger at the front
        const s = LOOK.arrowSize + LOOK.arrowSizeRange * fog;
        // SET g.fillStyle: the generator's colour
        g.fillStyle = COLORS[k];
        // DRAW start the arrowhead's outline
        g.beginPath();
        // DRAW its tip, s pixels ahead of (mx, my)
        g.moveTo(mx + s * Math.cos(ang), my + s * Math.sin(ang));
        // DRAW to one back corner
        g.lineTo(mx + s * Math.cos(ang + LOOK.arrowSpread), my + s * Math.sin(ang + LOOK.arrowSpread));
        // DRAW to the other back corner
        g.lineTo(mx + s * Math.cos(ang - LOOK.arrowSpread), my + s * Math.sin(ang - LOOK.arrowSpread));
        // DRAW fill the triangle
        g.fill();
      }
    }
    // SET g.globalAlpha: solid again
    g.globalAlpha = 1;

    // the walk so far
    // SET g.strokeStyle: the walk's green
    g.strokeStyle = WALK_COLOR;
    // SET g.lineWidth: the trail's width
    g.lineWidth = LOOK.walkWidth;
    // DRAW start the trail
    g.beginPath();
    // LOOP over each finished step s
    for (let s = 0; s < done; s++) {
      // DECLARE p0: where the step starts
      const p0 = Q[path[s]];
      // DECLARE p1: where it ends
      const p1 = Q[path[s + 1]];
      // IF it's the first step, put the pen down at its start
      if (!s) {
        // DRAW move the pen to the start
        g.moveTo(p0[0], p0[1]);
      }
      // DRAW along the step
      g.lineTo(p1[0], p1[1]);
    }
    // DRAW the trail
    g.stroke();

    // dots, the identity marked e
    // LOOP over each dot q, by its number i
    Q.forEach((q, i) => {
      // SET g.fillStyle: white for the start dot, otherwise pale blue, fainter at the back
      g.fillStyle = i === 0 ? '#ffffff' : `rgba(220,230,245,${LOOK.dotAlpha + LOOK.dotAlphaRange * (q[2] + 1) / 2})`;
      // DRAW start the dot
      g.beginPath();
      // DRAW a circle: bigger for the start dot
      g.arc(q[0], q[1], i === 0 ? LOOK.startDot : LOOK.dot, 0, Math.PI * 2);
      // DRAW fill it
      g.fill();
    });
    // SET g.font: bold, 13 pixels
    g.font = state.stage.font(13, '700');
    // SET g.fillStyle: white
    g.fillStyle = '#ffffff';
    // SET g.textAlign: text starts at the point given
    g.textAlign = 'left';
    // DRAW the letter e beside the start dot
    g.fillText('e', Q[0][0] + 9, Q[0][1] - 7);

    // the token, gliding along its current step
    // DECLARE from: the dot the token leaves
    const from = Q[path[done]];
    // DECLARE to: the dot it goes to (the last dot, once the word is done)
    const to = Q[path[Math.min(path.length - 1, done + 1)]];
    // DECLARE e: how far along, 0 to 1, starting and stopping gently (smoothstep [S4]); 0 once the word is done
    const e = done < word.length ? frac * frac * (3 - 2 * frac) : 0;
    // SET g.fillStyle: green
    g.fillStyle = WALK_COLOR;
    // DRAW start the token
    g.beginPath();
    // DRAW a circle, e of the way from one dot to the next
    g.arc(from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e, LOOK.token, 0, Math.PI * 2);
    // DRAW fill it
    g.fill();

    // a key for the colours
    // SET g.font: 12 pixels
    g.font = state.stage.font(12);
    // SET g.textAlign: text starts at the point given
    g.textAlign = 'left';
    // LOOP over each generator's letter l, by number k
    G.letters.forEach((l, k) => {
      // SET g.fillStyle: the generator's colour
      g.fillStyle = COLORS[k];
      // DRAW e.g. "x = (0 1 2 3 4)" under the square, one line per generator
      g.fillText(`${l} = (${cycleText(G.gens[k])})`, sq.x, sq.y + sq.s + LOOK.keyLine + k * LOOK.keyLine);
    });
    // CALL state.stage.end: finish the frame
    state.stage.end();
  },

  // FUNCTION dispose(ctx, state): clean up when the sketch closes
  dispose(ctx, state) {
    // CALL state.stage.dispose: free the drawing surface
    state.stage.dispose();
  },
};

// ── STEP 9: Writing a shuffle as cycles ──
// FUNCTION cycleText(p) → a shuffle written as cycles, e.g. "0 1 2 3 4" or "0 1)(2 3"; objects that stay put are left out
function cycleText(p) {
  // DECLARE seen: objects already written in some cycle
  const seen = new Set();
  // DECLARE out: the cycles, as text
  const out = [];
  // LOOP over each object i
  for (let i = 0; i < p.length; i++) {
    // IF it is already written, or the shuffle leaves it in place, go on to the next
    if (seen.has(i) || p[i] === i) {
      // SKIP to the next object
      continue;
    }
    // DECLARE c: the cycle that starts at i
    const c = [];
    // LOOP from i, following the shuffle, until coming back to an object already seen
    for (let j = i; !seen.has(j); j = p[j]) {
      // ADD j to the seen objects
      seen.add(j);
      // ADD j to the cycle
      c.push(j);
    }
    // ADD the cycle, as text
    out.push(c.join(' '));
  }
  // RETURN the cycles, joined as )(
  return out.join(')(');
}
