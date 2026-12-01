// SIGNAL / ORIGIN: the star. Its colour, edge and surface come from physics, not taste:
//   colour:   the blackbody colour for its temperature (physics.js, blackbodyRGB)       see docs/wiki/blackbody-colour.md
//   edge:     limb darkening, stronger in blue than red, so the edge is dimmer and redder see docs/wiki/limb-darkening.md
//   surface:  granulation, the boiling tops of convection cells, drawn with cellular noise see docs/wiki/noise.md
// Real granules are ~1,000 km wide, millions of them over a star; here they are drawn ~30 times too big so they
// can be seen at all. Red dwarfs get dark starspots and flares.
import * as THREE from 'three';
import { blackbodyRGB, limbU } from './physics.js';

const VERT = /* glsl */ `
varying vec3 vPos; varying vec3 vN; varying vec3 vView;
void main() {
  vPos = position;
  vec4 w = modelMatrix * vec4(position, 1.0);
  vN = normalize(mat3(modelMatrix) * normal);
  vView = normalize(cameraPosition - w.xyz);
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

// see docs/wiki/shaders.md and docs/wiki/glsl-basics.md
const FRAG = /* glsl */ `
uniform vec3 uCol; uniform vec3 uU; uniform float uTime; uniform float uGran; uniform float uSpots;
uniform float uIR; uniform vec4 uFlare; uniform float uExposure; uniform vec4 uHit;
varying vec3 vPos; varying vec3 vN; varying vec3 vView;

vec3 hash3(vec3 p) {
  p = vec3(dot(p, vec3(127.1, 311.7, 74.7)), dot(p, vec3(269.5, 183.3, 246.1)), dot(p, vec3(113.5, 271.9, 124.6)));
  return fract(sin(p) * 43758.5453);
}
// cellular (Worley) noise: distance to the nearest and second-nearest of a scatter of points that wander with
// time. Inside a cell = a granule's hot, rising middle; where two cells meet = a dark lane of sinking gas.
vec2 worley(vec3 p, float t) {
  vec3 i = floor(p), f = fract(p);
  float d1 = 9.0, d2 = 9.0;
  for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) {
    vec3 g = vec3(float(x), float(y), float(z));
    vec3 h = hash3(i + g);
    vec3 o = 0.5 + 0.38 * sin(t + 6.2831 * h);
    float d = length(g + o - f);
    if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d;
  }
  return vec2(d1, d2);
}
float vnoise(vec3 p) {
  vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  float n = mix(mix(mix(hash3(i).x, hash3(i + vec3(1,0,0)).x, f.x), mix(hash3(i + vec3(0,1,0)).x, hash3(i + vec3(1,1,0)).x, f.x), f.y),
                mix(mix(hash3(i + vec3(0,0,1)).x, hash3(i + vec3(1,0,1)).x, f.x), mix(hash3(i + vec3(0,1,1)).x, hash3(i + vec3(1,1,1)).x, f.x), f.y), f.z);
  return n;
}
float fbm(vec3 p) { float a = 0.5, s = 0.0; for (int k = 0; k < 4; k++) { s += a * vnoise(p); p *= 2.03; a *= 0.5; } return s; }

void main() {
  vec3 n = normalize(vN);
  float mu = clamp(dot(n, normalize(vView)), 0.0, 1.0);
  // limb darkening: brightness = 1 - u (1 - mu), one u per colour, bigger for blue
  vec3 limb = 1.0 - uU * (1.0 - mu);
  vec3 p = normalize(vPos);
  // granulation, two sizes; lanes darker, middles brighter; fades towards the edge, where we see it side-on
  // the noise is pushed around by a smoother noise first, so cells come out irregular, like real granules
  vec3 q = p * 26.0 + vec3(fbm(p * 6.0 + uTime * 0.05), fbm(p * 6.0 + 7.3), fbm(p * 6.0 - 3.1)) * 1.6;
  vec2 w1 = worley(q, uTime);
  vec2 w2 = worley(q * 2.3 + 3.1, uTime * 1.3);
  // bright, rounded middles (small distance to the cell's own point) and wide, soft lanes between cells
  float cell = 0.55 * smoothstep(0.0, 0.42, w1.y - w1.x) + 0.45 * (1.0 - clamp(w1.x * 1.15, 0.0, 1.0));
  cell = mix(cell, smoothstep(0.0, 0.3, w2.y - w2.x), 0.18);
  float gran = mix(1.0, 0.8 + 0.34 * cell, uGran * (0.3 + 0.7 * mu));
  // larger, slower patterns: supergranulation and bright faculae near the edge
  float big = fbm(p * 4.0 + uTime * 0.02);
  gran *= 0.96 + 0.08 * big;
  gran += (1.0 - mu) * smoothstep(0.6, 0.8, fbm(p * 9.0)) * 0.25;
  // starspots: cooler, darker patches where the magnetic field blocks the heat from below
  float spot = smoothstep(0.62, 0.7, fbm(p * 3.0 + 11.0)) * uSpots;
  float umbra = smoothstep(0.69, 0.74, fbm(p * 3.0 + 11.0)) * uSpots;
  gran *= 1.0 - 0.45 * spot - 0.35 * umbra;
  vec3 col = uCol * limb * gran * uExposure;
  // a flare: a small, very bright patch that fades
  float fd = distance(p, uFlare.xyz);
  col += vec3(1.0, 0.95, 1.0) * uFlare.w * exp(-fd * fd * 900.0) * 6.0;
  // an injector shot landing (Przybylski's Star)
  float hd = distance(p, uHit.xyz);
  col += vec3(0.7, 1.0, 0.8) * uHit.w * exp(-hd * hd * 1500.0) * 4.0;
  // infrared camera: the star is still bright, but at 10 micrometres it is far dimmer than warm structures
  col = mix(col, vec3(0.55, 0.22, 0.12) * (0.6 + 0.4 * mu) * gran, uIR);
  gl_FragColor = vec4(col, 1.0);
}`;

// soft glow around the disc: light scattered in the camera and eye, not a real atmosphere
function glowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.36, 'rgba(255,255,255,0.55)');
  grad.addColorStop(0.42, 'rgba(255,255,255,0.18)');
  grad.addColorStop(0.6, 'rgba(255,255,255,0.05)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function createStar(spec) {
  const rgb = blackbodyRGB(spec.T);
  const u = limbU(spec.T);
  const uniforms = {
    uCol: { value: new THREE.Vector3(...rgb) },
    uU: { value: new THREE.Vector3(...u) },
    uTime: { value: 0 },
    uGran: { value: spec.granules ?? 1 },
    uSpots: { value: spec.spots ? 1 : 0 },
    uIR: { value: 0 },
    uFlare: { value: new THREE.Vector4(0, 1, 0, 0) },
    uHit: { value: new THREE.Vector4(0, 0, 1, 0) },
    uExposure: { value: 0.95 },
  };
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 160, 120), new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms }));
  mesh.userData.info = 'star';
  const glowMat = new THREE.SpriteMaterial({ map: glowTexture(), color: new THREE.Color(...rgb), transparent: true, opacity: 0.32, blending: THREE.AdditiveBlending, depthWrite: false });
  const glow = new THREE.Sprite(glowMat);
  glow.scale.setScalar(4.4);
  const group = new THREE.Group();
  group.add(glow, mesh);
  // the light the structures are lit by, the star's own colour
  const light = new THREE.PointLight(new THREE.Color(...rgb), 40, 0, 1.6);
  group.add(light);

  let flareLeft = 0;
  const rotDays = spec.spots ? 40 : 25;   // about how long one turn takes; rough
  return {
    group, mesh, light, rgb,
    // simDays: the watch clock; seconds: real time for the boiling (granules change over ~10 minutes, too slow to
    // watch, so they are sped up to look alive at any watch speed)
    update(simDays, seconds) {
      uniforms.uTime.value = seconds * 0.25;
      mesh.rotation.y = (simDays / rotDays) * Math.PI * 2;
      if (spec.spots) {
        if (flareLeft <= 0 && Math.random() < 0.0015) {
          flareLeft = 1;
          const v = new THREE.Vector3().randomDirection();
          uniforms.uFlare.value.set(v.x, v.y, v.z, 1);
          return 'flare';
        }
        if (flareLeft > 0) { flareLeft -= 0.012; uniforms.uFlare.value.w = Math.max(0, flareLeft) ** 2; }
      }
      if (uniforms.uHit.value.w > 0) uniforms.uHit.value.w = Math.max(0, uniforms.uHit.value.w - 0.02);
      return null;
    },
    hit(dirWorld) {
      const v = mesh.worldToLocal(dirWorld.clone()).normalize();
      uniforms.uHit.value.set(v.x, v.y, v.z, 1);
    },
    setIR(on) { uniforms.uIR.value = on ? 1 : 0; glowMat.opacity = on ? 0.08 : 0.32; light.intensity = on ? 0 : 40; },
    dispose() { mesh.geometry.dispose(); mesh.material.dispose(); glowMat.map.dispose(); glowMat.dispose(); },
  };
}
