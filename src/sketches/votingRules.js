import { createStage, rng } from '../lib/stage2d.js';
import { caption } from '../lib/bit.js';

// Same Votes, Different Winner: 1,001 voters on a map of opinions (left–right across, a second issue up–down)
// each rank five candidates from nearest to farthest. The same ballots are then counted five common ways:
//   plurality    most first choices wins (UK and US elections)
//   two-round    the top two by first choices go to a head-to-head (French presidential elections)
//   instant runoff  drop whoever has fewest first choices, move their ballots on, repeat (Australia's lower house)
//   Borda        4 points for a first choice, 3 for second … 0 for last (Jean-Charles de Borda, 1770)
//   Condorcet    the candidate who beats every other one head-to-head, if there is one (Condorcet, 1785)
// The candidates drift slowly, so the winners change. Arrow's theorem (1951) says no ranking-based rule can
// satisfy a short list of fair-sounding conditions all at once, so disagreements like these are unavoidable.
// see docs/wiki/sketches/votingRules.md · docs/wiki/voting-systems.md

const NV = 1001;              // voters (odd, so head-to-heads can't tie)
const NC = 5;                 // candidates
const ERA = 60;               // seconds per electorate
const NAMES = ['A', 'B', 'C', 'D', 'E'];
const COLORS = ['#ff6b6b', '#4dabf7', '#51cf66', '#fcc419', '#cc5de8'];

// An electorate: two camps and a broad middle, the shape of many real opinion surveys.
export function makeVoters(seed) {
  const r = rng(seed), v = [];
  const gauss = () => Math.sqrt(-2 * Math.log(r() + 1e-12)) * Math.cos(2 * Math.PI * r());
  const camps = [{ x: -0.45, y: (r() - 0.5) * 0.6, s: 0.22 }, { x: 0.45, y: (r() - 0.5) * 0.6, s: 0.22 }, { x: 0, y: 0, s: 0.45 }];
  for (let i = 0; i < NV; i++) {
    const c = camps[r() < 0.3 ? 0 : r() < 0.6 ? 1 : 2];
    v.push({ x: c.x + gauss() * c.s, y: c.y + gauss() * c.s });
  }
  return v;
}
// Each candidate wanders slowly on its own loop.
export function candidates(t) {
  return NAMES.map((_, j) => ({
    x: 0.55 * Math.sin(0.021 * t * (1 + 0.37 * j) + j * 1.9),
    y: 0.5 * Math.cos(0.017 * t * (1 + 0.23 * j) + j * 2.7),
  }));
}
// Every voter's ranking, nearest candidate first.
export function ballots(voters, cands) {
  return voters.map((v) => cands.map((c, j) => [(v.x - c.x) ** 2 + (v.y - c.y) ** 2, j]).sort((a, b) => a[0] - b[0]).map((x) => x[1]));
}

const firsts = (B, alive) => {
  const n = new Array(NC).fill(0);
  for (const b of B) { const top = b.find((j) => alive.has(j)); n[top]++; }
  return n;
};
const headToHead = (B, a, c) => B.reduce((s, b) => s + (b.indexOf(a) < b.indexOf(c) ? 1 : 0), 0);   // voters preferring a to c
const argmax = (arr, ok = () => true) => arr.reduce((best, x, i) => (ok(i) && (best < 0 || x > arr[best]) ? i : best), -1);

// The five counts. Returns the winner of each (Condorcet: -1 if nobody beats everyone).
export function count(B) {
  const all = new Set(NAMES.map((_, j) => j));
  const f = firsts(B, all);
  const plurality = argmax(f);
  const [a, b] = f.map((x, j) => [x, j]).sort((p, q) => q[0] - p[0]).map((x) => x[1]);
  const twoRound = headToHead(B, a, b) * 2 > B.length ? a : b;
  const alive = new Set(all);
  let irv;
  while (true) {
    const g = firsts(B, alive);
    const top = argmax(g, (j) => alive.has(j));
    if (g[top] * 2 > B.length || alive.size === 1) { irv = top; break; }
    let low = -1;
    for (const j of alive) if (low < 0 || g[j] < g[low]) low = j;
    alive.delete(low);
  }
  const borda = new Array(NC).fill(0);
  for (const bal of B) bal.forEach((j, rank) => (borda[j] += NC - 1 - rank));
  let condorcet = -1;
  for (let x = 0; x < NC && condorcet < 0; x++) {
    let wins = true;
    for (let y = 0; y < NC; y++) if (y !== x && headToHead(B, x, y) * 2 < B.length) { wins = false; break; }
    if (wins) condorcet = x;
  }
  return { plurality, twoRound, irv, borda: argmax(borda), condorcet, firsts: f };
}

const LIVE = { res: null };

export default {
  name: 'Same Votes, Different Winner',
  description:
    'A thousand voters on a map of opinions rank five drifting candidates by closeness. The same ballots are ' +
    'counted five common ways: plurality, two rounds, instant runoff, Borda points and Condorcet head-to-heads. ' +
    'Often they pick different winners. Arrow proved in 1951 that no ranking rule can be fair in every way at once.',
  tags: ['voting', 'election', "arrow's theorem", 'ranked choice', 'condorcet', 'borda count', 'social choice', 'social systems'],
  category: 'Society',
  mode: '3d',

  motion(t) {
    return { era: Math.floor(t / ERA), t };
  },

  latex: () => {
    const r = LIVE.res;
    if (!r) return '';
    const c = (j) => (j < 0 ? '\\text{nobody (a cycle)}' : `\\textcolor{${COLORS[j]}}{\\textbf{${NAMES[j]}}}`);
    const ws = new Set([r.plurality, r.twoRound, r.irv, r.borda, r.condorcet].filter((j) => j >= 0));
    const line = ws.size === 1 ? 'Every rule agrees. Enjoy it while it lasts.'
      : `Same ballots, ${ws.size} different winners.`;
    return (
      '\\begin{array}{l|c}' +
      `\\text{Plurality: most first choices} & ${c(r.plurality)} \\\\` +
      `\\text{Two rounds: top two, head to head} & ${c(r.twoRound)} \\\\` +
      `\\text{Instant runoff: drop the last, repeat} & ${c(r.irv)} \\\\` +
      `\\text{Borda: } 4, 3, 2, 1, 0 \\text{ points} & ${c(r.borda)} \\\\` +
      `\\text{Condorcet: beats everyone head to head} & ${c(r.condorcet)}` +
      '\\end{array} \\\\[4pt]' +
      caption(line)
    );
  },

  params: {
    speed: { value: 1, min: 0, max: 4 },
  },

  setup(ctx) {
    return { stage: createStage(ctx, { glow: 0.6 }), era: -1, voters: null };
  },

  update(ctx, state) {
    const { g } = state.stage.begin(ctx);
    const m = ctx.motion;
    if (m.era !== state.era) { state.era = m.era; state.voters = makeVoters(40 + m.era); }
    const cands = candidates(m.t + 200 * m.era), B = ballots(state.voters, cands);
    const res = count(B);
    LIVE.res = res;

    const sq = state.stage.square(26);
    const P = (x, y) => [sq.x + ((x + 1.1) / 2.2) * sq.s, sq.y + ((1.1 - y) / 2.2) * sq.s];
    g.strokeStyle = 'rgba(200,210,230,0.18)'; g.lineWidth = 1; g.strokeRect(sq.x, sq.y, sq.s, sq.s);
    g.font = state.stage.font(11); g.fillStyle = 'rgba(200,210,230,0.5)'; g.textAlign = 'center';
    g.fillText('← one issue →', sq.x + sq.s / 2, sq.y + sq.s + 14);

    // voters, coloured by their first choice
    state.voters.forEach((v, i) => {
      const [x, y] = P(v.x, v.y);
      g.fillStyle = COLORS[B[i][0]]; g.globalAlpha = 0.6;
      g.fillRect(x - 1.3, y - 1.3, 2.6, 2.6);
    });
    g.globalAlpha = 1;
    // candidates
    const winners = new Set([res.plurality, res.twoRound, res.irv, res.borda, res.condorcet]);
    cands.forEach((c, j) => {
      const [x, y] = P(c.x, c.y), r = Math.max(11, sq.s / 34);
      g.fillStyle = '#0b0d12'; g.beginPath(); g.arc(x, y, r + 3, 0, Math.PI * 2); g.fill();
      g.strokeStyle = COLORS[j]; g.lineWidth = winners.has(j) ? 4 : 2; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke();
      g.fillStyle = COLORS[j]; g.font = state.stage.font(14, '700'); g.textBaseline = 'middle';
      g.fillText(NAMES[j], x, y + 1); g.textBaseline = 'alphabetic';
    });
    // first-choice shares, as one stacked bar
    let x0 = sq.x;
    const by = sq.y + sq.s + 26;
    res.firsts.forEach((n, j) => {
      const w = (n / NV) * sq.s;
      g.fillStyle = COLORS[j]; g.fillRect(x0, by, w, 10);
      if (w > 26) { g.fillStyle = '#0b0d12'; g.font = state.stage.font(10, '700'); g.fillText(`${Math.round((100 * n) / NV)}%`, x0 + w / 2, by + 9); }
      x0 += w;
    });
    state.stage.end();
  },

  dispose(ctx, state) {
    state.stage.dispose();
  },
};
