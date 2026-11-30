import { createStage } from '../lib/stage2d.js';
import { caption } from '../lib/bit.js';

// The Wagon-Wheel Effect: why wheels in films turn backwards. A camera doesn't watch continuously; it takes
// separate snapshots, F of them a second. A wheel with 8 identical spokes looks the same after every eighth of
// a turn, so all the camera can tell is how far the nearest spoke moved between snapshots, and it always assumes
// the smallest move. If the wheel turns a little less than an eighth between frames, it looks as if it turned a
// little *backwards*; exactly an eighth, and it looks frozen.
// In numbers: spokes pass a fixed point s = 8 × (turns a second) times a second. The camera sees
//     s_seen = s − F · round(s / F)
// which is the true s only while s is under F/2, the *Nyquist limit* (Nyquist 1928, Shannon 1949). Anything
// faster is *aliased*: it masquerades as something slower. The same rule is why digital audio samples 44,100
// times a second (to record sounds up to 22,050 Hz) and why fine patterns shimmer on screens.
// Left, the true wheel (drawn every screen frame); right, the camera's view, a snapshot held until the next one.
// The camera here takes 6 snapshots a second of slowed-down time, so that the real wheel never moves faster
// than the screen itself can show without aliasing.
// see docs/wiki/sketches/wagonWheel.md · docs/wiki/sampling-and-aliasing.md

const SPOKES = 8;
const F = 6;                  // camera snapshots a second
const PERIOD = 48;            // seconds for the wheel to speed up and slow down again
const TOP = 1.6;              // fastest, in turns a second

// The wheel's speed over time (turns a second): up and back down, a slow triangle.
export function wheelSpeed(t) {
  const u = (t % PERIOD) / PERIOD;
  return TOP * (u < 0.5 ? u * 2 : 2 - u * 2);
}
// The angle it has turned through by time t (the area under the triangle), in turns.
export function wheelAngle(t) {
  const n = Math.floor(t / PERIOD), u = (t % PERIOD) / PERIOD, half = PERIOD / 2, perCycle = TOP * half;
  const within = u < 0.5 ? (TOP / half) * (u * PERIOD) ** 2 / 2 : perCycle - (TOP / half) * ((1 - u) * PERIOD) ** 2 / 2;
  return n * perCycle + within;
}
// How fast the camera makes it seem to turn (turns a second; negative = backwards).
export function seenSpeed(turnsPerSecond) {
  const s = SPOKES * turnsPerSecond;
  return (s - F * Math.round(s / F)) / SPOKES;
}

const LIVE = { f: 0, seen: 0 };

function drawWheel(g, x, y, R, turns, tint) {
  g.save(); g.translate(x, y); g.rotate(turns * 2 * Math.PI);
  g.strokeStyle = tint; g.lineWidth = Math.max(3, R * 0.06);
  g.beginPath(); g.arc(0, 0, R, 0, Math.PI * 2); g.stroke();
  g.lineWidth = Math.max(2, R * 0.035);
  for (let k = 0; k < SPOKES; k++) { const a = (k / SPOKES) * 2 * Math.PI; g.beginPath(); g.moveTo(0, 0); g.lineTo(R * Math.cos(a), R * Math.sin(a)); g.stroke(); }
  g.fillStyle = tint; g.beginPath(); g.arc(0, 0, R * 0.1, 0, Math.PI * 2); g.fill();
  g.restore();
}

export default {
  name: 'The Wagon-Wheel Effect',
  description:
    'A wheel speeds up and slows down. Beside it, the same wheel filmed by a camera that takes 6 snapshots a ' +
    'second: it freezes, crawls backwards, then lurches forwards again. Anything faster than half the camera\'s ' +
    'rate gets disguised as something slower: aliasing, the reason wheels turn backwards in films.',
  tags: ['sampling', 'aliasing', 'nyquist', 'wagon wheel', 'stroboscopic', 'signals', 'frame rate'],
  category: 'Waves',
  mode: '3d',

  motion(t) {
    const shot = Math.floor(t * F) / F;                    // the time of the camera's latest snapshot
    return { t, shot };
  },

  latex: (params, hl) => {
    const s = SPOKES * LIVE.f, seen = LIVE.seen;
    const line = s < F / 2 - 0.05 ? 'Slow enough: the camera keeps up.'
      : Math.abs(seen) < 0.01 ? 'Exactly a spoke per snapshot: frozen.'
      : seen < 0 ? 'Turning forwards. Filmed: backwards.'
      : 'Much too fast: the camera invents a slower wheel.';
    return (
      '\\begin{aligned}' +
      's_{\\text{seen}} &= s - F\\cdot\\operatorname{round}(s/F), \\qquad s = 8 \\times \\text{turns/s} \\\\' +
      `F &= ${F} \\text{ snapshots/s}, \\quad \\text{Nyquist limit } F/2 = ${F / 2} \\text{ spokes/s} \\\\` +
      `\\text{real} &= ${hl(LIVE.f, 2)} \\text{ turns/s} \\quad (s = ${hl(s, 1)}) \\\\` +
      `\\text{filmed} &= ${hl(seen, 2)} \\text{ turns/s} \\\\` +
      `& ${caption(line)}` +
      '\\end{aligned}'
    );
  },

  params: {
    speed: { value: 1, min: 0, max: 2 },
  },

  setup(ctx) {
    return { stage: createStage(ctx, { glow: 0.8 }) };
  },

  update(ctx, state) {
    const { g } = state.stage.begin(ctx);
    const m = ctx.motion, a = state.stage.area;
    LIVE.f = wheelSpeed(m.t); LIVE.seen = seenSpeed(LIVE.f);
    const R = Math.min(a.w * 0.2, a.h * 0.2), y = a.y + R + 18;
    const xL = a.x + a.w * 0.25, xR = a.x + a.w * 0.75;
    drawWheel(g, xL, y, R, wheelAngle(m.t), '#e9eef7');
    drawWheel(g, xR, y, R, wheelAngle(m.shot), '#ffd54a');
    // a film frame round the camera's view
    g.strokeStyle = 'rgba(255,213,74,0.35)'; g.lineWidth = 2; g.strokeRect(xR - R * 1.25, y - R * 1.25, R * 2.5, R * 2.5);
    for (let k = 0; k < 5; k++) { const hy = y - R * 1.1 + k * R * 0.55; g.fillStyle = 'rgba(255,213,74,0.25)'; g.fillRect(xR - R * 1.45, hy, R * 0.12, R * 0.22); g.fillRect(xR + R * 1.33, hy, R * 0.12, R * 0.22); }
    g.font = state.stage.font(12); g.textAlign = 'center'; g.fillStyle = 'rgba(210,220,240,0.8)';
    g.fillText('the real wheel', xL, y + R + 22);
    g.fillText(`filmed, ${F} snapshots a second`, xR, y + R + 22);

    // filmed speed against real speed: a sawtooth, with the current moment marked
    const gx = a.x, gy = y + R * 1.25 + 44, gw = a.w, gh = a.h - (gy - a.y) - 20;
    const FX = (f) => gx + (f / TOP) * gw, SY = (v) => gy + gh / 2 - (v / (F / SPOKES / 2)) * (gh / 2) * 0.9;
    g.strokeStyle = 'rgba(200,210,230,0.25)'; g.lineWidth = 1; g.strokeRect(gx, gy, gw, gh);
    g.beginPath(); g.moveTo(gx, SY(0)); g.lineTo(gx + gw, SY(0)); g.stroke();
    // the true speed, as the camera would show it without aliasing: a straight line, leaving the box at the top
    g.save(); g.beginPath(); g.rect(gx, gy, gw, gh); g.clip();
    g.strokeStyle = 'rgba(200,210,230,0.55)'; g.setLineDash([5, 5]); g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(FX(0), SY(0)); g.lineTo(FX(TOP), SY(TOP)); g.stroke(); g.setLineDash([]); g.restore();
    g.strokeStyle = '#ffd54a'; g.lineWidth = 2; g.beginPath();
    for (let i = 0; i <= 400; i++) {
      const f = (i / 400) * TOP, v = seenSpeed(f), prev = seenSpeed(((i - 1) / 400) * TOP);
      if (i && Math.abs(v - prev) > 0.2) g.moveTo(FX(f), SY(v)); else if (i) g.lineTo(FX(f), SY(v)); else g.moveTo(FX(f), SY(v));
    }
    g.stroke();
    g.fillStyle = '#7dffb0'; g.beginPath(); g.arc(FX(LIVE.f), SY(LIVE.seen), 6, 0, Math.PI * 2); g.fill();
    g.textAlign = 'left'; g.fillStyle = 'rgba(210,220,240,0.75)';
    g.fillText(`filmed speed against real speed (0 to ${TOP} turns a second)`, gx, gy - 8);
    g.fillText('dashed: what it would be without aliasing', gx, gy + gh + 16);
    state.stage.end();
  },

  dispose(ctx, state) {
    state.stage.dispose();
  },
};
