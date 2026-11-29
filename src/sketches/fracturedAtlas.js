// The Fractured Atlas: an imaginary geological map built from drifting mathematical plates.
//
// Adapted from "Vesper — The Fractured Atlas". Changes from the original:
//   • time comes from motion(), so the speed slider (and pausing, scrubbing,
//     recording) actually drive it; the original declared uClock but nothing set it;
//   • fbm's octave loop runs to 8, so detail's top setting (8) is not silently capped at 6;
//   • the equation is shorter per line (fits a phone) and shows the live settings;
//   • the palette names show in the panel and the equation.
//
// Every pixel, in order:
//   1. the map is bent twice by slow noise (mantle currents, then a finer shear);
//   2. the bent position falls in one of a grid of moving cells, the plates
//      (Voronoi: V₁ = distance to the nearest cell centre, V₂ to the second nearest,
//      B = V₂ − V₁ is small on a boundary between two plates);
//   3. pressure pulses run along the boundaries, fractures and their branches
//      cluster near them, erosion cuts fine channels everywhere;
//   4. a height is made from all of that, cut into 11 bands (strata), and coloured
//      from one of four mineral palettes;
//   5. light from the upper left gives the noise relief, then vignette and grain.

// see docs/wiki/sketches/fracturedAtlas.md
const FRAG = `
  uniform vec2 uResolution;
  uniform float uClock;
  uniform float uScale;
  uniform float uWarp;
  uniform float uDrift;
  uniform float uFracture;
  uniform float uBranching;
  uniform float uErosion;
  uniform float uPressure;
  uniform float uDetail;
  uniform float uPalette;
  uniform float uContrast;
  uniform float uGrain;

  varying vec2 vUv;

  const float TAU = 6.28318530718;

  float hash21(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  vec2 hash22(vec2 p) {
    float n = hash21(p);
    return vec2(n, hash21(p + n + 17.17));
  }

  // see docs/wiki/noise.md
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 r = mat2(0.80, -0.60, 0.60, 0.80);
    for (int i = 0; i < 8; i++) {
      if (float(i) >= uDetail) break;
      v += a * noise(p);
      p = r * p * 2.03 + 13.7;
      a *= 0.5;
    }
    return v;
  }

  // The plates: nearest and second-nearest moving cell centres.
  // see docs/wiki/voronoi.md
  vec2 plates(vec2 p, out vec2 nearestId, out vec2 nearestOffset) {
    vec2 g = floor(p);
    vec2 f = fract(p);
    float d1 = 10.0;
    float d2 = 10.0;
    nearestId = vec2(0.0);
    nearestOffset = vec2(0.0);

    for (int y = -1; y <= 1; y++) {
      for (int x = -1; x <= 1; x++) {
        vec2 cell = vec2(float(x), float(y));
        vec2 id = g + cell;
        vec2 rnd = hash22(id);
        float phase = rnd.x * TAU;
        float orbit = 0.10 + 0.12 * rnd.y;
        vec2 wobble = orbit * vec2(
          sin(uClock * (0.11 + rnd.x * 0.08) + phase),
          cos(uClock * (0.09 + rnd.y * 0.07) + phase * 1.7)
        );
        vec2 centre = cell + 0.5 + (rnd - 0.5) * 0.58 + wobble * uDrift;
        vec2 delta = f - centre;
        float d = dot(delta, delta);
        if (d < d1) {
          d2 = d1;
          d1 = d;
          nearestId = id;
          nearestOffset = delta;
        } else if (d < d2) {
          d2 = d;
        }
      }
    }
    return sqrt(vec2(d1, d2));
  }

  vec3 palette(float t, float family) {
    vec3 abyss = mix(vec3(0.012, 0.025, 0.075), vec3(0.025, 0.34, 0.43), smoothstep(0.05, 0.75, t));
    abyss = mix(abyss, vec3(0.24, 0.67, 0.63), smoothstep(0.48, 0.92, t));

    vec3 copper = mix(vec3(0.035, 0.018, 0.025), vec3(0.48, 0.13, 0.055), smoothstep(0.08, 0.68, t));
    copper = mix(copper, vec3(0.88, 0.48, 0.19), smoothstep(0.55, 0.96, t));

    vec3 glacier = mix(vec3(0.012, 0.035, 0.075), vec3(0.12, 0.31, 0.48), smoothstep(0.05, 0.72, t));
    glacier = mix(glacier, vec3(0.65, 0.82, 0.83), smoothstep(0.58, 0.96, t));

    vec3 ember = mix(vec3(0.025, 0.008, 0.018), vec3(0.39, 0.045, 0.025), smoothstep(0.05, 0.7, t));
    ember = mix(ember, vec3(0.95, 0.30, 0.075), smoothstep(0.58, 0.97, t));

    if (family < 0.5) return abyss;
    if (family < 1.5) return copper;
    if (family < 2.5) return glacier;
    return ember;
  }

  float ridge(float x, float sharpness) {
    float v = 1.0 - abs(x * 2.0 - 1.0);
    return pow(max(v, 0.0), sharpness);
  }

  void main() {
    vec2 uv = vUv;
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
    p *= uScale * 2.0;

    // Large-scale mantle currents bend the plate map.
    // see docs/wiki/glossary.md (domain warping)
    vec2 current = vec2(
      fbm(p * 0.48 + vec2(0.0, uClock * 0.025)),
      fbm(p * 0.48 + vec2(8.3, -uClock * 0.021))
    ) - 0.5;
    vec2 q = p + current * uWarp * 1.65;

    // A second, finer field creates uneven continental edges.
    vec2 shear = vec2(
      fbm(q * 1.35 + vec2(3.1, uClock * 0.018)),
      fbm(q * 1.35 + vec2(-5.7, -uClock * 0.016))
    ) - 0.5;
    q += shear * uWarp * 0.48;

    vec2 cellId;
    vec2 local;
    vec2 ds = plates(q * 1.12, cellId, local);
    float boundary = ds.y - ds.x;

    float identity = hash21(cellId);
    float age = fract(identity * 7.13 + uClock * 0.006);
    float interior = smoothstep(0.025, 0.42, boundary);

    // Pressure travels along plate boundaries in pulses.
    float angle = atan(local.y, local.x);
    float pulse = 0.5 + 0.5 * sin(
      angle * (2.0 + floor(identity * 5.0)) -
      uClock * (0.42 + identity * 0.55) +
      identity * TAU
    );
    float pressureBand = exp(-boundary * (13.0 + 18.0 * uPressure));
    float pressureWave = pressureBand * pow(pulse, 5.0) * uPressure;

    // Fractures: a warped ridged field, concentrated near boundaries.
    vec2 crackP = q * (3.5 + 2.0 * uScale);
    crackP += vec2(fbm(q * 2.2 + 2.0), fbm(q * 2.2 - 7.0)) * uWarp * 1.8;
    float fractureNoise = fbm(crackP * 1.7 + vec2(uClock * 0.012, -uClock * 0.009));
    float fractureRidge = ridge(fractureNoise, 2.2);
    float crackMask = exp(-boundary * (8.0 + 22.0 * uFracture));
    float cracks = smoothstep(0.48, 0.88, fractureRidge) * crackMask * uFracture;

    // Branching tributaries split away from the main fault network.
    float branchField = fbm(crackP * 3.1 + vec2(19.2, -uClock * 0.018));
    float branches = smoothstep(0.67, 0.94, ridge(branchField, 1.6));
    branches *= crackMask * uBranching;

    // Erosion cuts fine channels into plate interiors and softens old seams.
    float erosionField = fbm(q * 8.0 + vec2(uClock * 0.018, uClock * 0.011));
    float erosionLines = ridge(erosionField, 3.0);
    float sediment = fbm(q * 5.0 - vec2(uClock * 0.009, 0.0));
    float worn = smoothstep(0.35, 0.83, erosionLines) * uErosion;

    // Mineral layers are cut into distinct strata, not blended into glow.
    float strata = fbm(q * 2.7 + shear * 1.4);
    float elevation = clamp(
      0.18 + interior * 0.46 + strata * 0.30 + age * 0.08 - cracks * 0.20 - worn * 0.10,
      0.0, 1.0
    );
    float banded = floor(elevation * 11.0) / 10.0;
    float fineBands = smoothstep(0.44, 0.56, fract(elevation * 11.0));
    float materialValue = mix(banded, banded + 0.055, fineBands * 0.32);

    vec3 base = palette(materialValue, uPalette);

    // Slightly different material character for each moving plate.
    base *= 0.82 + 0.18 * hash21(cellId + 41.0);
    base *= 0.82 + 0.18 * smoothstep(0.05, 0.8, sediment);

    // Fault edges stay crisp and dark, with a narrow mineral lip.
    float fault = 1.0 - smoothstep(0.008, 0.055, boundary);
    float faultLip = exp(-pow((boundary - 0.075) * 19.0, 2.0));
    vec3 seamColor = mix(vec3(0.012, 0.018, 0.035), vec3(0.24, 0.55, 0.58), 0.35 + 0.35 * age);
    base = mix(base, seamColor, fault * 0.82);
    base += seamColor * faultLip * 0.16;

    // Fractures are mineral-dark at their centre, with coloured edges.
    float fractureCore = smoothstep(0.64, 0.94, cracks + branches * 0.55);
    float fractureEdge = smoothstep(0.28, 0.72, cracks + branches * 0.4);
    vec3 mineral = mix(vec3(0.015, 0.035, 0.055), vec3(0.30, 0.72, 0.66), 0.45 + 0.35 * pulse);
    if (uPalette > 0.5 && uPalette < 1.5) mineral = mix(vec3(0.045, 0.014, 0.008), vec3(0.91, 0.36, 0.12), pulse);
    if (uPalette > 1.5 && uPalette < 2.5) mineral = mix(vec3(0.018, 0.05, 0.09), vec3(0.62, 0.84, 0.91), pulse);
    if (uPalette > 2.5) mineral = mix(vec3(0.035, 0.008, 0.004), vec3(1.0, 0.23, 0.045), pulse);

    base = mix(base, base * 0.22, fractureCore * 0.82);
    base += mineral * fractureEdge * 0.38;

    // A pressure front travels across faults: a moving event, not a bloom.
    vec3 pressureColor = mix(vec3(0.12, 0.42, 0.55), vec3(0.95, 0.58, 0.23), pulse);
    if (uPalette > 1.5 && uPalette < 2.5) pressureColor = vec3(0.56, 0.82, 0.94);
    base += pressureColor * pressureWave * 0.20;

    // Thin sediment contours and sparse erosion cuts.
    float contour = 1.0 - smoothstep(0.0, 0.025, abs(fract(elevation * 17.0) - 0.5));
    base *= 1.0 - contour * 0.12;
    base *= 1.0 - worn * 0.22;
    base += vec3(0.12, 0.15, 0.17) * worn * 0.08;

    // Light from the upper left gives the plates relief.
    float hL = fbm((q + vec2(0.006, 0.0)) * 2.7);
    float hR = fbm((q - vec2(0.006, 0.0)) * 2.7);
    float hU = fbm((q + vec2(0.0, 0.006)) * 2.7);
    float hD = fbm((q - vec2(0.0, 0.006)) * 2.7);
    vec3 normal = normalize(vec3((hL - hR) * 2.4, (hD - hU) * 2.4, 0.8));
    vec3 lightDir = normalize(vec3(-0.45, 0.62, 0.78));
    base *= 0.72 + 0.28 * max(dot(normal, lightDir), 0.0);

    // A quiet vignette and fine geological grain.
    float vignette = 1.0 - 0.32 * smoothstep(0.25, 0.78, length((uv - 0.5) * vec2(aspect, 1.0)));
    float grain = (hash21(gl_FragCoord.xy + floor(uClock * 12.0)) - 0.5) * uGrain;
    base = max(base * vignette + grain, 0.0);
    base = pow(base, vec3(1.0 / max(uContrast, 0.1)));
    gl_FragColor = vec4(clamp(base, 0.0, 1.0), 1.0);
  }
`;

const PALETTES = ['Abyssal minerals', 'Oxidized copper', 'Glacial strata', 'Ember geology'];

// see docs/wiki/sketches/fracturedAtlas.md (what each dial does)
const KNOBS = ['scale', 'warp', 'drift', 'fracture', 'branching', 'erosion', 'pressure', 'detail', 'palette', 'contrast', 'grain'];
const uName = (k) => 'u' + k[0].toUpperCase() + k.slice(1);

export default {
  name: 'The Fractured Atlas',
  description:
    'An imaginary geological world built from drifting mathematical plates. Continental cells shear and ' +
    'collide, pressure travels along their boundaries, and branching mineral fractures slowly form, erode ' +
    'and reform.',
  tags: ['procedural', 'shader', 'glsl', 'tectonic', 'voronoi', 'domain-warp', 'fractures', 'erosion', 'mineral', 'cellular', 'generative'],
  category: 'Procedural Textures',
  mode: 'shader',
  shaderLang: 'glsl',

  // see docs/wiki/motion-and-latex.md
  motion(t) {
    return { clock: t };
  },

  latex: (params, hl, m) =>
    '\\begin{aligned}' +
    'q &= x + a\\,F_1(x,t) + b\\,F_2(x,t) \\\\' +
    'V_i(q,t) &= i\\text{th nearest plate centre} \\\\' +
    'B &= V_2 - V_1 \\quad(\\text{0 on a fault}) \\\\' +
    '\\text{stress} &= e^{-kB}\\,\\text{pulse}(\\omega t) \\\\' +
    '\\text{cracks} &= \\operatorname{ridge}(\\operatorname{fbm}(q))\\,e^{-kB} \\\\' +
    '\\text{atlas} &= \\operatorname{palette}(B,\\text{cracks},\\text{erosion}) \\\\' +
    `&\\text{${PALETTES[Math.round(params.palette ?? 0)] ?? ''}},\\ t = ${hl(m.clock ?? 0, 0)}\\,\\text{s}` +
    '\\end{aligned}',

  params: {
    speed: { value: 1.0, min: 0, max: 3, step: 0.05, help: 'How fast the plates drift and the pulses run.' },
    scale: { value: 2.2, min: 0.5, max: 5, step: 0.05, help: 'Zoom out: more, smaller plates.' },
    warp: { value: 0.65, min: 0, max: 1.5, step: 0.01, help: 'How much the slow currents bend the plate edges. 0 gives straight-edged cells.' },
    drift: { value: 0.55, min: 0, max: 1.5, step: 0.01, help: 'How far each plate centre wanders.' },
    fracture: { value: 0.72, min: 0, max: 1.5, step: 0.01, help: 'Strength of the dark cracks near the faults.' },
    branching: { value: 0.58, min: 0, max: 1.5, step: 0.01, help: 'Side cracks splitting off the main ones.' },
    erosion: { value: 0.42, min: 0, max: 1.5, step: 0.01, help: 'Fine worn channels across the plates.' },
    pressure: { value: 0.65, min: 0, max: 2, step: 0.01, help: 'The glowing pulses that run along the faults.' },
    detail: { value: 5, min: 2, max: 8, step: 1, help: 'Layers of noise (octaves). More is finer and slower.' },
    palette: { value: 0, min: 0, max: 3, step: 1, options: PALETTES },
    contrast: { value: 1.15, min: 0.5, max: 2, step: 0.01 },
    grain: { value: 0.18, min: 0, max: 0.6, step: 0.01, help: 'Film-like speckle.' },
  },

  fragmentShader: FRAG,

  uniforms() {
    const u = { uClock: { value: 0 } };
    for (const k of KNOBS) u[uName(k)] = { value: 0 };
    return u;
  },

  update(ctx, state) {
    const u = state.uniforms;
    u.uClock.value = ctx.motion?.clock ?? ctx.time;
    for (const k of KNOBS) u[uName(k)].value = ctx.params[k];
  },
};
