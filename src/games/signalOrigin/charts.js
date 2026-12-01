// SIGNAL / ORIGIN: the signature panel. One canvas, five kinds of chart. Two layers on every chart:
//   dots / bars: what was measured (redrawn from the papers)
//   orange line: what the story's structures produce, computed from the same objects as the 3D scene
// Hovering a part of the chart that a structure explains highlights it; clicking flies the camera there.
// see docs/wiki/transits-and-light-curves.md and docs/wiki/dyson-spheres.md
import { BANDS, driftKmS } from './models.js';

const C = { bg: '#0b1018', grid: '#1c2635', axis: '#7f8ea3', text: '#c9d4e3', obs: '#9cc8ff', model: '#ffad5a', hot: 'rgba(255,173,90,0.16)', claimed: '#d3a6ff', now: '#7dffb0' };

export function createChart(canvas, { onPick, onHover }) {
  const g = canvas.getContext('2d');
  let W = 0, Hh = 0, dpr = 1;
  let st = null;         // the latest state passed to draw()
  let spots = [];        // [{ x0, x1, y0, y1, spot }] in canvas pixels
  let hover = null;
  let view = null;       // [from, to] when zoomed into part of a light curve

  function size() {
    dpr = Math.min(2, devicePixelRatio || 1);
    const r = canvas.getBoundingClientRect();
    W = Math.max(200, r.width); Hh = Math.max(120, r.height);
    canvas.width = W * dpr; canvas.height = Hh * dpr;
  }
  const pad = { l: 56, r: 10, t: 14, b: 30 };

  function axes(x0, x1, y0, y1, { xlog = false, ylog = false, xlab = '', ylab = '', xticks, yfmt = (v) => v } = {}) {
    const X = (v) => pad.l + ((xlog ? Math.log10(v) - Math.log10(x0) : v - x0) / (xlog ? Math.log10(x1) - Math.log10(x0) : x1 - x0)) * (W - pad.l - pad.r);
    const Y = (v) => Hh - pad.b - ((ylog ? Math.log10(v) - Math.log10(y0) : v - y0) / (ylog ? Math.log10(y1) - Math.log10(y0) : y1 - y0)) * (Hh - pad.t - pad.b);
    g.fillStyle = C.bg; g.fillRect(0, 0, W, Hh);
    g.strokeStyle = C.grid; g.lineWidth = 1; g.font = '10.5px system-ui, sans-serif'; g.fillStyle = C.axis;
    const xs = xticks ?? niceTicks(x0, x1, 6, xlog);
    for (const v of xs) { const x = X(v); g.beginPath(); g.moveTo(x, pad.t); g.lineTo(x, Hh - pad.b); g.stroke(); g.textAlign = 'center'; g.fillText(fmt(v), x, Hh - pad.b + 13); }
    for (const v of niceTicks(y0, y1, 4, ylog)) { const y = Y(v); g.beginPath(); g.moveTo(pad.l, y); g.lineTo(W - pad.r, y); g.stroke(); g.textAlign = 'right'; g.fillText(yfmt(v), pad.l - 5, y + 3); }
    g.textAlign = 'center'; g.fillText(xlab, pad.l + (W - pad.l - pad.r) / 2, Hh - 4);
    g.save(); g.translate(11, pad.t + (Hh - pad.t - pad.b) / 2); g.rotate(-Math.PI / 2); g.fillText(ylab, 0, 0); g.restore();
    return { X, Y };
  }

  function draw(state) {
    st = state;
    if (!W) size();
    spots = [];
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const { sys } = state;
    const kind = sys.chart.kind;
    if (kind === 'lightcurve' || kind === 'random') lightcurve(state);
    else if (kind === 'abundance') abundance(state);
    else if (kind === 'sed') sed(state);
    else if (kind === 'plates') plates(state);
    else if (kind === 'drift') drift(state);
    // the hovered spot's label
    if (hover) {
      g.fillStyle = C.hot; g.fillRect(hover.x0, pad.t, hover.x1 - hover.x0, Hh - pad.t - pad.b);
    }
  }

  function lightcurve({ sys, observed, model, share, now, fiction, spots: extra }) {
    const c = sys.chart;
    const [x0, x1] = view ?? [c.from, c.to];
    const vis = observed.filter(([t]) => t >= x0 && t <= x1);
    let lo = 1;
    for (const [, f] of vis) lo = Math.min(lo, f);
    lo = Math.min(lo, 1 - (kindRange(sys) * 0.15));
    const margin = (1 - lo) * 0.12;
    const { X, Y } = axes(x0, x1, lo - margin, 1 + margin * 0.6 + (c.kind === 'random' ? 4e-5 : 0.002), {
      xlab: c.unit ?? 'days since K2 began watching (2017)', ylab: 'brightness',
      yfmt: (v) => (c.kind === 'random' ? `${((v - 1) * 1e6).toFixed(0)} ppm` : `${Math.round(v * 100)} %`),
    });
    // measured points
    g.fillStyle = C.obs;
    const step = Math.max(1, Math.floor(vis.length / 1400));
    for (let i = 0; i < vis.length; i += step) { const [t, f] = vis[i]; g.fillRect(X(t) - 1, Y(f) - 1, 2, 2); }
    // the story's prediction
    if (fiction) {
      g.strokeStyle = C.model; g.lineWidth = 1.6; g.beginPath();
      const n = Math.min(1400, Math.round(W));
      for (let k = 0; k <= n; k++) {
        const t = x0 + ((x1 - x0) * k) / n;
        const f = model(t, share);
        k ? g.lineTo(X(t), Y(f)) : g.moveTo(X(t), Y(f));
      }
      g.stroke();
    }
    // the watch clock, if it is inside the chart
    if (now >= x0 && now <= x1) { g.strokeStyle = C.now; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(X(now), pad.t); g.lineTo(X(now), Hh - pad.b); g.stroke(); g.setLineDash([]); }
    for (const s of extra) {
      const w = Math.max(10, X(s.at + s.w / 2) - X(s.at - s.w / 2));
      const x = X(s.at);
      if (x < pad.l - 5 || x > W - pad.r + 5) continue;
      spots.push({ x0: x - w / 2, x1: x + w / 2, spot: s });
    }
  }
  const kindRange = (sys) => (sys.chart.kind === 'random' ? 0.0017 : 0.1);

  function abundance({ sys, share, fiction, spots: extra }) {
    const bars = sys.chart.bars;
    const { X, Y } = axes(0, bars.length, -2, 5, { xticks: [], ylab: 'times the Sun’s share', yfmt: (v) => (v >= 0 ? `×${(10 ** v).toLocaleString('en')}` : `÷${(10 ** -v).toLocaleString('en')}`) });
    const bw = (X(1) - X(0)) * 0.7;
    bars.forEach(([el, v, , claimed], i) => {
      const x = X(i + 0.5);
      g.fillStyle = claimed ? 'transparent' : C.obs;
      g.strokeStyle = claimed ? C.claimed : C.obs;
      g.setLineDash(claimed ? [3, 2] : []);
      const y0 = Y(0), y1 = Y(v);
      g.fillRect(x - bw / 2, Math.min(y0, y1), bw, Math.abs(y1 - y0));
      g.strokeRect(x - bw / 2, Math.min(y0, y1), bw, Math.abs(y1 - y0));
      g.setLineDash([]);
      g.fillStyle = claimed ? C.claimed : C.text; g.textAlign = 'center'; g.fillText(el, x, Hh - pad.b + 13);
      spots.push({ x0: x - bw / 2 - 2, x1: x + bw / 2 + 2, spot: extra[i] });
    });
    g.strokeStyle = C.axis; g.beginPath(); g.moveTo(pad.l, Y(0)); g.lineTo(W - pad.r, Y(0)); g.stroke();
    if (fiction) {
      // what the story adds: the lifters' skimming and the injector's shots, scaled by how far along they are
      g.fillStyle = C.model; g.font = '10.5px system-ui, sans-serif'; g.textAlign = 'left';
      g.fillText(`story: lifting ${Math.round(share.lifter * 100)} % built, injector ${Math.round(share.injector * 100)} %`, pad.l + 6, pad.t + 10);
    }
  }

  function sed({ sys, curve, starOnly, observed, fiction, share, spots: extra }) {
    const { X, Y } = axes(0.4, 40, 0.004, 2, { xlog: true, ylog: true, xticks: [0.5, 1, 2, 5, 10, 20], xlab: 'wavelength (micrometres): visible on the left, infrared to the right', ylab: 'power', yfmt: (v) => fmt(v) });
    for (const s of extra) spots.push({ x0: X(s.from), x1: X(s.to), spot: s });
    // the star alone, dashed
    g.strokeStyle = C.axis; g.setLineDash([4, 3]); g.lineWidth = 1.2; g.beginPath();
    for (let k = 0; k <= 200; k++) { const um = 0.4 * 100 ** (k / 200); const v = Math.max(1e-4, starOnly(um)); k ? g.lineTo(X(um), Y(v)) : g.moveTo(X(um), Y(v)); }
    g.stroke(); g.setLineDash([]);
    if (fiction) {
      g.strokeStyle = C.model; g.lineWidth = 1.8; g.beginPath();
      for (let k = 0; k <= 200; k++) { const um = 0.4 * 100 ** (k / 200); const v = Math.max(1e-4, curve(um)); k ? g.lineTo(X(um), Y(v)) : g.moveTo(X(um), Y(v)); }
      g.stroke();
    }
    g.fillStyle = C.obs; g.strokeStyle = C.obs; g.textAlign = 'center';
    for (const b of observed) {
      const x = X(b.um), y = Y(b.v);
      g.beginPath(); g.moveTo(x, Y(Math.max(1e-4, b.v - b.err))); g.lineTo(x, Y(b.v + b.err)); g.stroke();
      g.beginPath(); g.arc(x, y, 3.2, 0, Math.PI * 2); g.fill();
      g.fillText(b.name, x, y - 8);
    }
    g.fillStyle = C.axis; g.textAlign = 'left'; g.fillText('- - star alone', W - pad.r - 80, pad.t + 10);
  }

  function plates({ sys, fiction, share, spots: extra }) {
    const { X, Y } = axes(1940, 2025, 24, 15, { xlab: 'year', ylab: 'magnitude (bigger = fainter)', yfmt: (v) => v.toFixed(0) });
    for (const s of extra) spots.push({ x0: X(s.from), x1: X(s.to), spot: s });
    for (const [yr, m, kind] of sys.chart.points) {
      const x = X(yr), y = Y(m);
      g.fillStyle = C.obs; g.strokeStyle = C.obs;
      if (kind === 'seen') { g.beginPath(); g.arc(x, y, 4, 0, Math.PI * 2); g.fill(); g.textAlign = 'left'; g.fillText('seen', x + 7, y + 3); }
      else { g.beginPath(); g.moveTo(x - 5, y); g.lineTo(x + 5, y); g.moveTo(x, y); g.lineTo(x, y + 14); g.lineTo(x - 4, y + 9); g.moveTo(x, y + 14); g.lineTo(x + 4, y + 9); g.stroke(); }
    }
    g.fillStyle = C.axis; g.textAlign = 'left'; g.fillText('arrows: not seen; it would have to be fainter than this', pad.l + 6, pad.t + 10);
    if (fiction) {
      g.strokeStyle = C.model; g.lineWidth = 1.8; g.beginPath();
      g.moveTo(X(1940), Y(17)); g.lineTo(X(1953), Y(17)); g.lineTo(X(1956), Y(24)); g.lineTo(X(2025), Y(24)); g.stroke();
    }
  }

  function drift({ sys, era, fiction, spots: extra }) {
    const myr = sys.chart.myr;
    const top = driftKmS(sys, myr * 1e6) * 1.1;
    const { X, Y } = axes(0, myr, 0, top, { xlab: 'millions of years since the mirror was started', ylab: 'speed gained (km/s)', yfmt: (v) => v.toFixed(1) });
    for (const s of extra) spots.push({ x0: X(s.from), x1: X(s.to), spot: s });
    g.strokeStyle = fiction ? C.model : C.obs; g.lineWidth = 1.8; g.beginPath();
    for (let k = 0; k <= 100; k++) { const t = (myr * k) / 100; const v = driftKmS(sys, t * 1e6); k ? g.lineTo(X(t), Y(v)) : g.moveTo(X(t), Y(v)); }
    g.stroke();
    const x = X(era / 1e6);
    g.strokeStyle = C.now; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(x, pad.t); g.lineTo(x, Hh - pad.b); g.stroke(); g.setLineDash([]);
    g.fillStyle = C.axis; g.textAlign = 'left';
    g.fillText('dotted: about the smallest change surveys can see (~0.1 km/s)', pad.l + 6, pad.t + 10);
    g.strokeStyle = C.grid; g.setLineDash([2, 4]); g.beginPath(); g.moveTo(pad.l, Y(0.1)); g.lineTo(W - pad.r, Y(0.1)); g.stroke(); g.setLineDash([]);
  }

  const at = (e) => {
    const r = canvas.getBoundingClientRect();
    const x = e.clientX - r.left;
    return spots.find((s) => x >= s.x0 && x <= s.x1) ?? null;
  };
  canvas.addEventListener('pointermove', (e) => {
    const h = at(e);
    if (h !== hover) { hover = h; canvas.style.cursor = h ? 'pointer' : 'default'; onHover(h?.spot ?? null, e); if (st) draw(st); }
  });
  canvas.addEventListener('pointerleave', () => { hover = null; onHover(null); if (st) draw(st); });
  canvas.addEventListener('click', (e) => {
    const h = at(e);
    if (!h) return;
    // light curves: zoom into the clicked dip so its shape can be seen
    if (st && (st.sys.chart.kind === 'lightcurve' || st.sys.chart.kind === 'random') && h.spot.at != null) {
      const half = st.sys.chart.kind === 'random' ? 0.6 : 9;
      view = [h.spot.at - half, h.spot.at + half];
    }
    onPick(h.spot);
  });
  return {
    draw, resize() { size(); if (st) draw(st); },
    zoomed: () => !!view,
    unzoom() { view = null; if (st) draw(st); },
  };
}

function niceTicks(a, b, n, log) {
  if (log) {
    const out = [];
    for (let e = Math.floor(Math.log10(a)); e <= Math.ceil(Math.log10(b)); e++) { const v = 10 ** e; if (v >= a && v <= b) out.push(v); }
    return out;
  }
  const lo = Math.min(a, b), hi = Math.max(a, b);
  const raw = (hi - lo) / n, mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw);
  const out = [];
  for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-12; v += step) out.push(+v.toPrecision(10));
  return out;
}
function fmt(v) {
  if (Math.abs(v) >= 10000) return v.toLocaleString('en');
  if (Math.abs(v) >= 1 || v === 0) return String(+v.toFixed(2));
  return String(+v.toPrecision(2));
}
export { BANDS };
