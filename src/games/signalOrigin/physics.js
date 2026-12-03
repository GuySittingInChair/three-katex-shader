// SIGNAL / ORIGIN: the physics every part of the page leans on, in one place with no 3D or page code, so the
// tests can check it. Units are SI unless a name says otherwise.

export const C = 2.998e8;            // speed of light, m/s
export const G = 6.674e-11;          // gravitational constant
export const SIGMA = 5.670e-8;       // Stefan–Boltzmann constant: how much heat a surface radiates per kelvin⁴
export const H = 6.626e-34, KB = 1.381e-23;
export const L_SUN = 3.828e26;       // watts
export const R_SUN = 6.957e8;        // metres
export const M_SUN = 1.989e30;       // kg
export const AU = 1.496e11;          // metres
export const YEAR = 3.156e7, DAY = 86400;
export const EARTH_AREA_KM2 = 5.1e8;

// ---- colour of a hot surface -------------------------------------------------------------------------------------
// see docs/wiki/blackbody-colour.md
// Planck's law: how much light a surface at temperature T gives off at wavelength lam (metres).
export function planck(lam, T) {
  return (2 * H * C * C) / lam ** 5 / Math.expm1((H * C) / (lam * KB * T));
}

// How strongly the eye's three colour receptors (as the CIE 1931 standard measures them) respond to each
// wavelength, fitted with a few bell curves (Wyman, Sloan & Shirley 2013). nm in, x̄ ȳ z̄ out.
const g = (x, mu, s1, s2) => Math.exp(-0.5 * ((x - mu) / (x < mu ? s1 : s2)) ** 2);
export function cie(nm) {
  return [
    1.056 * g(nm, 599.8, 37.9, 31.0) + 0.362 * g(nm, 442.0, 16.0, 26.7) - 0.065 * g(nm, 501.1, 20.4, 26.2),
    0.821 * g(nm, 568.8, 46.9, 40.5) + 0.286 * g(nm, 530.9, 16.3, 31.1),
    1.217 * g(nm, 437.0, 11.8, 36.0) + 0.681 * g(nm, 459.0, 26.0, 13.8),
  ];
}

// The colour a perfect radiator at T looks to the eye, as linear sRGB with the brightest channel at 1.
// Add up Planck's light across the visible band, weighted by each receptor, then convert to screen primaries.
export function blackbodyRGB(T) {
  let X = 0, Y = 0, Z = 0;
  for (let nm = 380; nm <= 780; nm += 5) {
    const p = planck(nm * 1e-9, T), [x, y, z] = cie(nm);
    X += p * x; Y += p * y; Z += p * z;
  }
  const r = 3.2406 * X - 1.5372 * Y - 0.4986 * Z;
  const gg = -0.9689 * X + 1.8758 * Y + 0.0415 * Z;
  const b = 0.0557 * X - 0.204 * Y + 1.057 * Z;
  const m = Math.max(r, gg, b);
  return [r, gg, b].map((v) => Math.max(0, v / m));
}

// ---- limb darkening ----------------------------------------------------------------------------------------------
// see docs/wiki/limb-darkening.md
// Near the edge of a star you look through its top layers at a slant and see shallower, cooler gas, so the edge is
// dimmer and redder. Linear law: brightness = 1 − u·(1 − μ), μ = cos(angle between your line of sight and the
// surface). u is bigger in blue light than red. Values are rough fits to published tables (Claret 2000):
// the Sun's edge in green light is about 40 % as bright as its centre (u ≈ 0.6).
export function limbU(T) {
  // cooler stars darken more; clamp to the range the tables cover
  const t = Math.min(1, Math.max(0, (T - 3000) / 5000));       // 0 at 3000 K, 1 at 8000 K
  const green = 0.78 - 0.3 * t;                                // ≈ 0.6 at the Sun's 5772 K
  return [green - 0.12, green, green + 0.14];                  // red, green, blue
}
export const limbIntensity = (mu, u) => 1 - u * (1 - mu);

// ---- transits: shadows crossing a star ---------------------------------------------------------------------------
// see docs/wiki/transits-and-light-curves.md
// The star's face as a grid of little squares, each with its limb-darkened brightness. Occluders are circles in
// units of the star's radius (x, y, r) that block a share `cover` of the light behind them (a clump of panels with
// gaps between them blocks less than a solid disc). Returns the share of the star's light that still reaches us.
export function makeDisk(n = 120, u = 0.6) {
  const cells = [];
  let total = 0;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const x = ((i + 0.5) / n) * 2 - 1, y = ((j + 0.5) / n) * 2 - 1, r2 = x * x + y * y;
    if (r2 >= 1) continue;
    const I = limbIntensity(Math.sqrt(1 - r2), u);
    cells.push(x, y, I);
    total += I;
  }
  return { cells: Float64Array.from(cells), total };
}
export function fluxThrough(disk, occluders) {
  const { cells, total } = disk;
  let blocked = 0;
  for (let k = 0; k < cells.length; k += 3) {
    const x = cells[k], y = cells[k + 1];
    let pass = 1;
    for (const o of occluders) {
      const dx = x - o.x, dy = y - o.y;
      if (dx * dx + dy * dy < o.r * o.r) pass *= 1 - o.cover;
    }
    blocked += cells[k + 2] * (1 - pass);
  }
  return 1 - blocked / total;
}

// For a shadow much smaller than the grid squares: its share of the disc's area, times how bright the patch
// behind it is, over the whole disc's average brightness (a limb-darkened disc averages 1 − u/3).
export function smallDip(x, y, r, cover, u) {
  const r2 = x * x + y * y;
  if (r2 >= 1) return 0;
  return (r * r * cover * limbIntensity(Math.sqrt(1 - r2), u)) / (1 - u / 3);
}

// ---- orbits ------------------------------------------------------------------------------------------------------
// Kepler's third law: the time for one lap of an orbit of radius a around a star of mass M.
export const periodDays = (aAU, Msun) => Math.sqrt(aAU ** 3 / Msun) * 365.25;
export const orbitAU = (pDays, Msun) => Math.cbrt(Msun * (pDays / 365.25) ** 2);
export const orbitalSpeed = (aAU, Msun) => Math.sqrt((G * Msun * M_SUN) / (aAU * AU));    // m/s
// A Hohmann transfer: the cheapest two-burn trip between two circular orbits takes half of the in-between ellipse.
export const hohmannDays = (a1AU, a2AU, Msun) => periodDays((a1AU + a2AU) / 2, Msun) / 2;

// ---- heat ----------------------------------------------------------------------------------------------------------
// see docs/wiki/dyson-spheres.md
// A shell around a star at distance r has to radiate the star's whole output from its outside: L = 4πr²σT⁴.
export const shellTemp = (Lsun, rAU) => ((Lsun * L_SUN) / (4 * Math.PI * (rAU * AU) ** 2 * SIGMA)) ** 0.25;
export const shellRadiusAU = (Lsun, T) => Math.sqrt((Lsun * L_SUN) / (4 * Math.PI * SIGMA * T ** 4)) / AU;
// Wien's law: where a warm thing's glow is brightest. 300 K → about 10 micrometres, deep in the infrared.
export const peakMicrons = (T) => 2898 / T;

// ---- material ------------------------------------------------------------------------------------------------------
export const starAreaKm2 = (Rsun) => Math.PI * (Rsun * R_SUN / 1000) ** 2;
// mass of a sheet: area × thickness × density (aluminium foil is 2700 kg per cubic metre)
export const sheetMassKg = (areaKm2, thickM = 1e-6, density = 2700) => areaKm2 * 1e6 * thickM * density;
// radius of a rocky asteroid with that mass (rock about 2700 kg per cubic metre)
export const asteroidKm = (kg, density = 2700) => Math.cbrt((3 * kg) / (4 * Math.PI * density)) / 1000;

// ---- energy and the Kardashev scale --------------------------------------------------------------------------------
// see docs/wiki/technosignatures.md
// Carl Sagan's smooth version: K = (log₁₀ watts − 6) / 10. Humanity today ≈ 0.73; a whole Sun-like star ≈ 2.06.
export const kardashev = (watts) => (Math.log10(watts) - 6) / 10;

// ---- a stellar engine ----------------------------------------------------------------------------------------------
// see docs/wiki/dyson-spheres.md
// A Shkadov thruster: a huge curved mirror on one side bounces light back past the star, so more light leaves one
// way than the other. Light carries push (power ÷ c). The star and mirror are pulled together by gravity, so the
// whole system drifts. `share` is the part of the light the mirror redirects.
export const shkadovAccel = (Lsun, Msun, share = 0.5) => (share * Lsun * L_SUN / C) / (Msun * M_SUN);   // m/s²

// The light from a star plus a warm shell that soaks up `cover` of it and glows at Tw: flux at wavelength lam
// (metres), with the star's own peak at 1 so different stars plot on one chart.
export function sedModel(lamM, Tstar, Tw, cover) {
  const lamPeak = 2.898e-3 / Tstar, peak = planck(lamPeak, Tstar);
  const star = (1 - cover) * planck(lamM, Tstar) / peak;
  if (!cover) return (lamM / lamPeak) * star;
  // the shell gives off the same total power it absorbs: scale its curve by (σT*⁴ / σTw⁴) × cover
  const warm = cover * (Tstar / Tw) ** 4 * planck(lamM, Tw) / peak;
  return (lamM / lamPeak) * (star + warm);   // λ·F: the usual way astronomers draw these, so equal powers have equal height
}

// a small seeded random-number generator, so the same system always looks the same
export function rng(seed = 1) {
  let s = seed >>> 0 || 1;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

// ---- heat, thinking and distance: the numbers behind "Who are they?" ----------------------------------------------
// see docs/wiki/signal-origin.md ("Who are they? the numbers")
// How hot a dark object gets at `au` from a star of luminosity `L` (in Suns): it soaks up starlight on the side
// facing the star and radiates heat from all over, so it settles where the two balance. Earth's distance from the
// Sun gives 278.6 K (about 5 °C). Further away it cools as 1/√distance; a brighter star heats it as L^¼.
export const darkTempK = (L, au) => (278.6 * L ** 0.25) / Math.sqrt(au);
// What some familiar things do at a given temperature, to make a number mean something.
export function heatWord(K) {
  const C = K - 273.15;
  if (C < -100) return 'colder than any Antarctic night';
  if (C < 0) return 'below freezing';
  if (C < 60) return 'about room temperature to a hot desert';
  if (C < 100) return 'hot, short of boiling water';
  if (C < 330) return 'hotter than boiling water (lead melts at 327 °C)';
  if (C < 660) return 'past lead’s melting point (aluminium melts at 660 °C)';
  if (C < 1540) return 'hot enough to melt aluminium (iron melts at 1,538 °C)';
  if (C < 3420) return 'hot enough to melt iron (only tungsten and carbon survive, to ~3,400 °C)';
  return 'hotter than any solid material survives';
}
// Thinking. A human brain does very roughly 10^16 operations a second on 20 watts (estimates range from 10^13 to
// 10^17). Today's computers spend about 10^-12 joules per operation; physics allows far less. The stories assume
// mature computers at 10^-18 J per operation, still about 300 times above the bare physical limit at room
// temperature (Landauer's limit, kT ln 2 ≈ 3 × 10^-21 J per bit erased). Colder computers can go lower still.
export const J_PER_OP = 1e-18;
export const BRAIN_OPS = 1e16;
export const opsFromWatts = (w) => w / J_PER_OP;
// light-years to light-travel time, as words
export function lightTime(ly) {
  const s = ly * 365.25 * 86400;
  if (s < 3600) return `${Math.round(s / 60)} minutes`;
  if (s < 86400 * 3) return `${(s / 3600).toFixed(1)} hours`;
  if (ly < 1) return `${Math.round(s / 86400)} days`;
  return `${ly < 10 ? ly.toFixed(1) : Math.round(ly)} years`;
}
export const AU_LY = 1 / 63241;   // light-years in one astronomical unit (Earth–Sun distance)
