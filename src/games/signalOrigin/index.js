// SIGNAL / ORIGIN: real astronomical oddities, and the alien civilizations that could explain them.
// The page: a 3D view of one star system on the left, its signature chart and story on the right, and a timeline
// underneath. see docs/wiki/signal-origin.md for a plain-English tour of this file and its neighbours.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { SYSTEMS, INFO } from './systems.js';
import { createStar } from './star.js';
import { buildStructures } from './structures.js';
import { createChart } from './charts.js';
import { createSound } from './sound.js';
import { makeSwarm, observedTabby, makeRafts, observedRandom, observedSED, sedCurve, hotspots, builtShare } from './models.js';
import { kardashev, L_SUN, blackbodyRGB, shellTemp, peakMicrons, darkTempK, heatWord, opsFromWatts, BRAIN_OPS, lightTime } from './physics.js';

// the share of the star's light each civilization catches and uses, for its Kardashev number
// see docs/wiki/technosignatures.md
const CAPTURE = { tabby: 0.03, przybylski: 0.01, heph1: 0.14, heph2: 0.03, random: 0.0006, vanish: 1, engine: 0.5 };

const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

const CSS = `
.so{position:relative;display:grid;grid-template-columns:minmax(0,1fr) clamp(300px,34vw,440px);height:calc(100svh - 24px);min-height:560px;max-height:1100px;background:#05070b;color:#dfe7f2;border-radius:14px;overflow:hidden;font:14px/1.45 var(--font, system-ui, sans-serif)}
.so:fullscreen{height:100vh;border-radius:0}
.so-stage{position:relative;min-width:0;min-height:0}
.so-stage canvas{display:block;width:100%;height:100%;touch-action:none}
.so-top{position:absolute;left:12px;top:10px;right:12px;display:flex;flex-wrap:wrap;gap:6px;align-items:center;pointer-events:none}
.so-top>*{pointer-events:auto}
.so-brand{font-weight:800;letter-spacing:.18em;font-size:13px;color:#9cc8ff;margin-right:6px}
.so-chip{appearance:none;border:1px solid #2a3a52;background:rgba(10,16,26,.82);color:#cfe0f5;border-radius:999px;padding:5px 11px;font:inherit;font-size:12.5px;cursor:pointer}
.so-chip:hover{border-color:#4f6d94}
.so-chip.on{background:#1d3352;border-color:#6aa2e0;color:#fff}
.so-chip .inv{color:#d3a6ff}
.so-bottom{position:absolute;left:12px;right:12px;bottom:10px;display:flex;flex-direction:column;gap:6px;pointer-events:none}
.so-bottom>*{pointer-events:auto}
.so-row{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.so-era{background:rgba(8,12,20,.85);border:1px solid #1e2b3e;border-radius:10px;padding:7px 10px}
.so-era label{display:flex;gap:10px;align-items:center;font-size:12.5px;color:#9fb2c9}
.so-era input{flex:1;accent-color:#ffad5a}
.so-phase{font-size:13px;color:#ffd7a8;margin-top:2px}
.so-ticks{position:relative;height:8px;margin:0 2px}
.so-ticks i{position:absolute;top:0;width:2px;height:8px;background:#ffad5a;opacity:.55}
.so-btn{appearance:none;border:1px solid #2a3a52;background:rgba(10,16,26,.85);color:#dfe7f2;border-radius:8px;padding:6px 10px;font:inherit;font-size:12.5px;cursor:pointer}
.so-btn.on{background:#3a2410;border-color:#ffad5a;color:#ffd7a8}
.so-btn:hover{border-color:#5b7aa3}
.so-seg{display:inline-flex;border:1px solid #2a3a52;border-radius:8px;overflow:hidden}
.so-seg button{appearance:none;border:0;background:rgba(10,16,26,.85);color:#9fb2c9;padding:6px 10px;font:inherit;font-size:12.5px;cursor:pointer}
.so-seg button.on{background:#1d3352;color:#fff}
.so-speed{font-size:12px;color:#9fb2c9;display:flex;gap:6px;align-items:center;background:rgba(8,12,20,.85);border:1px solid #1e2b3e;border-radius:8px;padding:4px 8px}
.so-speed select{background:#0b1018;color:#dfe7f2;border:1px solid #2a3a52;border-radius:6px;font:inherit;font-size:12px;padding:2px 4px}
.so-tag{position:absolute;pointer-events:none;font-size:11.5px;color:#8fb3dc;white-space:nowrap;transform:translate(-50%,-50%);text-shadow:0 1px 2px #000}
.so-hint{font-size:12.5px;color:#ffd7a8;min-height:18px;margin-top:4px}
.so-card{position:absolute;left:12px;top:92px;width:min(340px,calc(100% - 24px));max-height:calc(100% - 200px);overflow:auto;background:rgba(8,12,20,.94);border:1px solid #2a3a52;border-radius:12px;padding:12px 14px;display:none;z-index:2}
.so-card h3{margin:0 0 6px;font-size:15px;color:#fff}
.so-card dt{color:#ffad5a;font-size:12px;margin-top:7px;text-transform:uppercase;letter-spacing:.05em}
.so-card dd{margin:2px 0 0}
.so-card .x{position:absolute;right:8px;top:6px}
.so-note{font-size:11.5px;color:#7f8ea3;text-align:right;pointer-events:none;text-shadow:0 1px 2px #000}
.so-focus{align-self:center;background:rgba(58,36,16,.9);border:1px solid #ffad5a;color:#ffe2bf;border-radius:999px;padding:4px 12px;font-size:12.5px;opacity:0;transition:opacity .3s;pointer-events:none;white-space:nowrap}
.so-focus.on{opacity:1}
.so-panel{border-left:1px solid #17212f;background:#080c13;overflow-y:auto;min-height:0;display:flex;flex-direction:column}
.so-head{padding:14px 16px 6px}
.so-head h2{margin:0;font-size:20px;color:#fff}
.so-head .cat{color:#7f8ea3;font-size:12.5px}
.so-badge{display:inline-block;font-size:11px;letter-spacing:.06em;text-transform:uppercase;border-radius:4px;padding:1px 6px;margin-right:6px}
.so-badge.real{background:#12324f;color:#9cc8ff}
.so-badge.story{background:#3a2410;color:#ffbf80}
.so-badge.inv{background:#2d1a45;color:#d3a6ff}
.so-sig{padding:4px 16px 8px}
.so-sig h4{margin:6px 0 4px;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:#7f8ea3;display:flex;justify-content:space-between;align-items:center}
.so-sig canvas{width:100%;height:190px;display:block;border-radius:8px;border:1px solid #17212f}
.so-key{display:flex;gap:12px;font-size:11.5px;color:#9fb2c9;margin-top:4px;flex-wrap:wrap}
.so-key i{display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:4px;vertical-align:-1px}
.so-tabs{display:flex;gap:4px;padding:6px 16px 0;border-bottom:1px solid #17212f;position:sticky;top:0;background:#080c13;z-index:1}
.so-tabs button{appearance:none;border:0;border-bottom:2px solid transparent;background:none;color:#9fb2c9;padding:8px 8px;font:inherit;font-size:13px;cursor:pointer}
.so-tabs button.on{color:#fff;border-bottom-color:#ffad5a}
.so-body{padding:10px 16px 20px}
.so-body p{margin:0 0 9px}
.so-body ul{margin:0 0 10px;padding-left:18px}
.so-body li{margin-bottom:5px}
.so-body h5{margin:12px 0 4px;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:#7f8ea3}
.so-measured{border-left:3px solid #4f86c4;padding-left:10px}
.so-fiction{border-left:3px solid #ffad5a;padding-left:10px}
.so-breaks{background:#1a1208;border:1px solid #4a3112;border-radius:8px;padding:8px 10px;margin-top:10px}
.so-civ{display:grid;grid-template-columns:92px 1fr;gap:5px 10px;font-size:13px}
.so-nums{display:grid;grid-template-columns:auto 1fr;gap:3px 10px;font-size:12.5px;margin:4px 0 12px}
.so-nums b{color:#ffd7a8;font-weight:600;white-space:nowrap}
.so-budget{display:flex;height:12px;border-radius:4px;overflow:hidden;margin:4px 0 4px}
.so-budget i{display:block;height:100%}
.so-blist{font-size:12px;color:#b8c6d8;margin:0 0 12px;padding:0;list-style:none}
.so-blist li{display:flex;gap:6px;align-items:center}.so-blist li i{width:9px;height:9px;border-radius:2px;flex:none}
.so-heat{width:100%;border-collapse:collapse;font-size:12.5px;margin:4px 0 6px}
.so-heat td{padding:3px 4px;border-top:1px solid #17212f;vertical-align:top}.so-heat td:nth-child(2){color:#ffd7a8;white-space:nowrap}
.so-alt{border:1px solid #22304a;border-radius:10px;padding:9px 11px;margin:0 0 10px}
.so-alt b{color:#cfe0f5}.so-alt .t{color:#9fd0a8;font-size:12.5px;margin-top:5px}
.so-civ dt{color:#ffad5a}
.so-civ dd{margin:0}
.so-k{display:flex;align-items:baseline;gap:8px;margin:4px 0 10px}
.so-k b{font-size:26px;color:#ffd7a8}
.so-kbar{position:relative;height:8px;background:#141c28;border-radius:4px;margin:2px 0 12px}
.so-kbar i{position:absolute;top:-3px;width:3px;height:14px;border-radius:2px}
.so-about{position:absolute;inset:0;background:rgba(4,6,10,.96);overflow:auto;display:none;z-index:5}
.so-about .in{max-width:760px;margin:0 auto;padding:22px 20px 40px}
.so-about h2{color:#fff;margin:0 0 4px}
.so-about h3{color:#ffd7a8;margin:20px 0 6px;font-size:16px}
.so-about p,.so-about li{color:#c9d4e3}
.so-about .x{position:sticky;top:0;float:right}
@media (max-width:860px){
  .so{grid-template-columns:1fr;grid-template-rows:62svh auto;height:auto;min-height:0}
  .so-stage{height:62svh}
  .so-panel{border-left:0;border-top:1px solid #17212f;overflow:visible}
  .so-note{display:none}
  .so-stage{height:70svh}
  .so{grid-template-rows:70svh auto}
  .so-top{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;padding-bottom:2px}
  .so-top>*{flex:none}
  .so-brand{display:none}
  .so-btn,.so-seg button,.so-speed{font-size:12px;padding:5px 8px}
}`;

const SPEEDS = [['real time', 1 / 86400], ['1 hour each second', 1 / 24], ['1 day each second', 1], ['5 days each second', 5], ['30 days each second', 30], ['1 year each second', 365]];

export function createSignalOrigin(container) {
  container.textContent = '';
  const style = el('style'); style.textContent = CSS;
  const root = el('div', 'so');
  container.append(style, root);

  // ---- layout ----
  const stage = el('div', 'so-stage');
  const panel = el('div', 'so-panel');
  root.append(stage, panel);
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;
  stage.append(renderer.domElement);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x020306);
  const camera = new THREE.PerspectiveCamera(45, 1, 0.01, 2000);
  camera.position.set(0, 3.5, 15);
  // Lighting for the Blender models. Metal and foil need something to reflect, so a soft studio environment is
  // blurred into a reflection map, but kept dim (0.18): in space nearly all light comes straight from the star.
  // Then bloom: bright things (the star, engine throats, laser terminals) bleed a little light around them, the
  // way a camera lens does. see docs/wiki/signal-origin.md ("The models")
  // The reflection map is a dim space sky made here: near-black, with a faint band where a galaxy's stars would be.
  // (A studio map put square ceiling lights in every mirror.)
  const pmrem = new THREE.PMREMGenerator(renderer);
  const skyScene = new THREE.Scene();
  const skyGeo = new THREE.SphereGeometry(10, 64, 32), sc = [];
  const sp = skyGeo.attributes.position;
  for (let i = 0; i < sp.count; i++) {
    const y = sp.getY(i) / 10, x = sp.getX(i) / 10, band = Math.exp(-((y - 0.25 * x) ** 2) / 0.02);
    sc.push(0.012 + 0.10 * band, 0.014 + 0.09 * band, 0.022 + 0.08 * band);
  }
  skyGeo.setAttribute('color', new THREE.Float32BufferAttribute(sc, 3));
  skyScene.add(new THREE.Mesh(skyGeo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  scene.environment = pmrem.fromScene(skyScene, 0.02).texture;
  scene.environmentIntensity = 1.0;
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.3, 0.3, 2.2);   // only truly blazing things (well past white) bloom
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  const controls = new OrbitControls(camera, renderer.domElement);
  // a read-mostly handle for automated checks (puppeteer screenshots): where the camera is and what is built
  if (typeof window !== 'undefined') window.__signalOrigin = { camera, controls, get structs() { return structs; } };
  controls.enableDamping = true; controls.minDistance = 1.25; controls.maxDistance = 60;
  scene.add(new THREE.AmbientLight(0x8899bb, 0.12));
  scene.add(starfield());

  const top = el('div', 'so-top');
  top.append(el('span', 'so-brand', 'SIGNAL / ORIGIN'));
  const pick = {};
  for (const s of SYSTEMS) {
    const b = el('button', 'so-chip', s.real ? esc(s.name) : `${esc(s.name.replace(' (invented)', ''))} <span class="inv">invented</span>`);
    b.onclick = () => { sound.play('whoosh'); load(s.id); };
    pick[s.id] = b; top.append(b);
  }
  const note = el('div', 'so-note', 'Distances squeezed about 20× so everything fits. Orbits run at their real speeds.');
  const focusTag = el('div', 'so-focus');
  const tip = el('div', 'so-hint');
  const card = el('div', 'so-card');
  const earthTag = el('div', 'so-tag', 'light to Earth →');
  const bottom = el('div', 'so-bottom');
  const eraBox = el('div', 'so-era');
  const eraLabel = el('label');
  const eraText = el('span', '', 'Construction');
  const era = el('input'); era.type = 'range'; era.min = 0; era.max = 1000; era.step = 1;
  const eraYears = el('span');
  eraLabel.append(eraText, era, eraYears);
  const ticks = el('div', 'so-ticks');
  const phase = el('div', 'so-phase');
  eraBox.append(eraLabel, ticks, phase);
  const row = el('div', 'so-row');
  const mode = el('div', 'so-seg');
  const seeBtn = el('button', '', 'What we see'), couldBtn = el('button', 'on', 'What it could be');
  mode.append(seeBtn, couldBtn);
  const irBtn = el('button', 'so-btn', 'Infrared camera');
  const soundBtn = el('button', 'so-btn on', 'Silly sounds: on');
  const aboutBtn = el('button', 'so-btn', 'About the science');
  const fsBtn = el('button', 'so-btn', 'Full screen');
  const speedBox = el('label', 'so-speed', 'Watch speed ');
  const speed = el('select');
  SPEEDS.forEach(([t, v], i) => { const o = el('option', '', t); o.value = i; speed.append(o); });
  speed.value = 3;
  speedBox.append(speed);
  row.append(mode, speedBox, irBtn, soundBtn, aboutBtn, fsBtn);
  bottom.append(focusTag, note, eraBox, row);
  const about = el('div', 'so-about', aboutHTML());
  stage.append(top, earthTag, card, bottom);
  root.append(about);

  // ---- the panel ----
  const head = el('div', 'so-head');
  const sig = el('div', 'so-sig');
  const sigTitle = el('h4');
  const chartCanvas = el('canvas');
  const key = el('div', 'so-key');
  sig.append(sigTitle, chartCanvas, key, tip);
  const tabs = el('div', 'so-tabs');
  const body = el('div', 'so-body');
  const TABS = [['measured', 'What we measured'], ['story', 'The story'], ['who', 'Who are they?'], ['alts', 'Other possibilities']];
  let tab = 'measured';
  for (const [id, t] of TABS) {
    const b = el('button', id === tab ? 'on' : '', t); b.dataset.tab = id;
    b.onclick = () => { tab = id; for (const x of tabs.children) x.classList.toggle('on', x.dataset.tab === id); renderBody(); };
    tabs.append(b);
  }
  panel.append(head, sig, tabs, body);

  const sound = createSound();
  let destroyed = false;

  // ---- state for the current system ----
  let sys = null, star = null, structs = [], models = {}, observed = null, spots = [];
  let days = 0, eraYrs = 0, fiction = true, ir = false;
  let focus = null;        // { target, follow, dist } the camera is flying to
  let flyT = 1;
  const flyFrom = { pos: new THREE.Vector3(), target: new THREE.Vector3() };
  const flyTo = { pos: new THREE.Vector3(), target: new THREE.Vector3() };
  const world = new THREE.Group();
  scene.add(world);

  function load(id) {
    sys = SYSTEMS.find((s) => s.id === id);
    for (const [k, b] of Object.entries(pick)) b.classList.toggle('on', k === id);
    // clear the old system
    star?.dispose();
    world.traverse((o) => { if (o.isMesh || o.isPoints || o.isLine) { o.geometry?.dispose(); } });
    world.clear();
    card.style.display = 'none';
    // models first: the 3D clumps and rafts are built from them
    models = {};
    if (sys.chart.kind === 'lightcurve') { models.swarm = makeSwarm(sys); observed = observedTabby(sys); }
    else if (sys.chart.kind === 'random') { models.rafts = makeRafts(sys); observed = observedRandom(sys, models.rafts); }
    else if (sys.chart.kind === 'sed') observed = observedSED(sys);
    else observed = null;
    star = createStar(sys.star);
    world.add(star.group);
    structs = buildStructures(sys, models);
    for (const s of structs) world.add(s.group);
    spots = hotspots(sys);
    if (sys.chart.kind === 'random') spots = models.rafts.rafts.map((k, i) => ({ at: k.t, w: 0.5, focus: 'rafts', index: i, time: k.t, label: `Dip on day ${k.t.toFixed(1)}: ${(k.depth * 1e6).toFixed(0)} parts per million` }));
    eraYrs = sys.story.now;
    era.value = Math.round((eraYrs / sys.story.span) * 1000);
    ticks.innerHTML = sys.story.phases.map(([y]) => `<i style="left:${(y / sys.story.span) * 100}%"></i>`).join('');
    days = sys.chart.kind === 'lightcurve' ? 700 : sys.chart.kind === 'random' ? 0 : 0;
    setIR(false);
    chart.unzoom();
    flyHome();
    renderHead(); renderBody(); updateEra();
    tip.textContent = hintText();
    note.textContent = sys.id === 'random' ? 'Distances squeezed; rafts drawn 4× bigger than they are. Orbits run at their real speeds.' : 'Distances squeezed so everything fits. Orbits run at their real speeds.';
  }

  function renderHead() {
    head.innerHTML = `<div>${sys.real ? '<span class="so-badge real">real star</span>' : '<span class="so-badge inv">invented star</span>'}</div>
      <h2>${esc(sys.name)}</h2><div class="cat">${esc(sys.catalog)}${sys.star.ly ? ` · ~${sys.star.ly.toLocaleString('en')} light-years away` : ''}</div>`;
    const titles = { lightcurve: 'Light curve: brightness over time', random: 'Light curve: brightness over time', abundance: 'Spectrum: which elements its light shows', sed: 'Colours of its light, out to the infrared', plates: 'Sky photographs, 1950 to now', drift: 'Speed gained (simulated)' };
    sigTitle.innerHTML = `<span>${titles[sys.chart.kind]}</span><button class="so-btn" style="padding:2px 8px;font-size:11px;display:none">Show all</button>`;
    sigTitle.querySelector('button').onclick = () => { chart.unzoom(); sigTitle.querySelector('button').style.display = 'none'; };
    key.innerHTML = `${sys.real ? '<span><i style="background:#9cc8ff"></i>measured (redrawn)</span>' : ''}${sys.chart.kind === 'abundance' ? '<span><i style="border:1px dashed #d3a6ff"></i>claimed, disputed</span>' : ''}<span><i style="background:#ffad5a"></i>what the story's structures produce</span>`;
  }

  function renderBody() {
    const o = sys.observed, st = sys.story, c = st.civ;
    if (tab === 'measured') {
      body.innerHTML = `<div class="so-measured"><p><b>${esc(o.headline)}</b></p><ul>${o.facts.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>
        <h5>The leading natural explanation</h5><p>${esc(o.natural)}</p></div>
        <p style="color:#7f8ea3;font-size:12.5px">${esc(o.approx)}</p>`;
    } else if (tab === 'story') {
      body.innerHTML = `<div><span class="so-badge story">story</span><b>${esc(st.title)}</b></div>
        <div class="so-fiction" style="margin-top:8px">${st.lore.map((p) => `<p>${esc(p)}</p>`).join('')}</div>
        <div class="so-breaks"><b>Where the story strains against the data.</b> ${esc(st.breaks)}</div>
        <h5>Timeline</h5><ul>${st.phases.map(([y, t]) => `<li><b>${yearsText(y)}</b>: ${esc(t)}</li>`).join('')}</ul>`;
    } else if (tab === 'alts') {
      // rival explanations for the same measurements, and what would tell them apart. see docs/wiki/signal-origin.md
      body.innerHTML = `<p style="font-size:13px;color:#b8c6d8">The same measurements, explained other ways. The last one is this page's story. Each says what observation would tell it apart.</p>
        ${st.alts.map((a) => `<div class="so-alt"><b>${esc(a.title)}</b><div>${esc(a.idea)}</div><div class="t">How to tell: ${esc(a.test)}</div></div>`).join('')}`;
    } else {
      const BCOL = ['#ffad5a', '#7fb8ff', '#9fd0a8', '#d3a6ff', '#e6d28a'];
      body.innerHTML = `<div><span class="so-badge story">story</span><b>${esc(st.title)}</b></div>
        <h5>Kardashev number (how much power they use)</h5><div class="so-k"><b data-k></b><span data-kw style="color:#9fb2c9"></span></div>
        <div class="so-kbar"><i style="left:${(0.73 / 3) * 100}%;background:#9cc8ff" title="humanity today"></i><i data-kmark style="background:#ffad5a"></i></div>
        <p style="font-size:12.5px;color:#9fb2c9;margin-top:-6px">Blue: humanity today (0.73). 1 = all the sunlight reaching a planet; 2 = all of a star; 3 = a whole galaxy. It measures power only, at this one star: how far a civilization reaches and how much it thinks are separate, below.</p>
        <h5>What the numbers say (worked out from the power, live)</h5><div class="so-nums" data-nums></div>
        <h5>Where the power goes</h5>
        <div class="so-budget">${c.budget.map(([f], i) => `<i style="width:${f * 100}%;background:${BCOL[i % BCOL.length]}"></i>`).join('')}</div>
        <ul class="so-blist">${c.budget.map(([f, what], i) => `<li><i style="background:${BCOL[i % BCOL.length]}"></i>${Math.round(f * 100)} % ${esc(what)}</li>`).join('')}</ul>
        <h5>Heat check: how hot a dark object gets there</h5>
        <table class="so-heat">${c.heatAt.map(([what, au]) => { const K = darkTempK(sys.star.L, au); return `<tr><td>${esc(what)} (${au < 0.1 ? au.toFixed(2) : au < 10 ? au.toFixed(1) : Math.round(au)} × Earth’s distance from the Sun)</td><td>${Math.round(K - 273.15).toLocaleString('en')} °C</td><td>${esc(heatWord(K))}</td></tr>`; }).join('')}</table>
        <p style="font-size:13px">${esc(c.heat)}</p>
        <dl class="so-civ">
          <dt>Where from</dt><dd>${esc(c.origin)}</dd><dt>What kind</dt><dd>${esc(c.kind)}</dd><dt>How many</dt><dd>${esc(c.agents)}</dd>
          <dt>Minds</dt><dd>${esc(c.minds)}</dd><dt>Bodies</dt><dd>${esc(c.bodies)}</dd>
          <dt>What for</dt><dd>${esc(c.purpose)}</dd><dt>Made of</dt><dd>${esc(c.materials)}</dd>
          <dt>What holds it up</dt><dd>${esc(c.hold)}</dd><dt>Who decides</dt><dd>${esc(c.coord)}</dd>
          <dt>What's out there</dt><dd>${c.objects.map(([n, what]) => `${n >= 1e4 ? `~10<sup>${Math.round(Math.log10(n))}</sup>` : n.toLocaleString('en')} ${esc(what)}`).join('; ')}</dd>
        </dl>`;
      updateK();
    }
  }
  function updateK() {
    const kEl = body.querySelector('[data-k]');
    if (!kEl) return;
    const share = Math.max(...structs.filter((s) => s.spec.type !== 'traffic').map((s) => builtShare(eraYrs, s.spec.era)), 0);
    const watts = Math.max(1e7, CAPTURE[sys.id] * share * sys.star.L * L_SUN);
    const k = kardashev(watts);
    kEl.textContent = k.toFixed(2);
    body.querySelector('[data-kw]').textContent = `${watts.toExponential(1).replace('e+', ' × 10^')} watts, ${(watts / 1.9e13).toExponential(0).replace('e+', ' × 10^')} times humanity's use`;
    body.querySelector('[data-kmark]').style.left = `${Math.min(100, (k / 3) * 100)}%`;
    // the numbers that follow from the power: thinking it buys, per mind, across all their stars, and light delay
    const c = sys.story.civ, nums = body.querySelector('[data-nums]');
    if (!nums) return;
    const sci = (x) => { const e = Math.floor(Math.log10(x)); const m = x / 10 ** e; return e < 4 ? Math.round(x).toLocaleString('en') : `${m >= 9.95 ? '' : `${m.toFixed(1)} × `}10<sup>${m >= 9.95 ? e + 1 : e}</sup>`; };
    const compute = c.budget.filter(([, w]) => /computer|mind/.test(w)).reduce((a, [f]) => a + f, 0);
    const brains = opsFromWatts(compute * watts) / BRAIN_OPS, all = watts * c.stars;
    nums.innerHTML = `<span>Thinking it buys</span><b>${sci(brains)} human brains’ worth</b>
      <span>Per mind (${sci(c.population)} of them)</span><b>${sci(Math.max(brains / c.population, 0))} human brains each</b>
      <span>Power per mind</span><b>${sci(watts / c.population)} watts (a human body: ~100)</b>
      ${c.stars > 1 ? `<span>All ${c.stars} of their stars</span><b>${sci(all)} watts: Kardashev ${kardashev(all).toFixed(2)}</b>` : ''}
      <span>Light across their space</span><b>${lightTime(c.reach_ly)}</b>`;
  }

  // ---- timeline ----
  function updateEra() {
    eraYears.textContent = yearsText(eraYrs);
    let p = sys.story.phases[0][1];
    for (const [y, t] of sys.story.phases) if (eraYrs >= y) p = t;
    phase.textContent = p;
    updateK();
  }
  era.oninput = () => { eraYrs = (era.value / 1000) * sys.story.span; updateEra(); sound.play('pick'); };

  // ---- the chart ----
  const chart = createChart(chartCanvas, {
    onPick(spot) {
      sound.play('pick');
      if (sys.chart.kind === 'lightcurve' || sys.chart.kind === 'random') sigTitle.querySelector('button').style.display = '';
      if (!fiction) setFiction(true);
      if (spot.ir != null) setIR(spot.ir);
      const s = spot.focus === 'star' ? null : structs.find((x) => x.spec.type === spot.focus);
      if (spot.focus === 'star') return flyTo3({ target: new THREE.Vector3(), dist: 2.1, note: 'The star itself' });
      if (!s) return;
      const f = s.focus(spot.index);
      if (f.time != null) { days = f.time; speed.value = 2; }
      if (f.ir) setIR(true);
      flyTo3(f);
    },
    onHover(spot) {
      tip.textContent = spot ? spot.label : hintText();
    },
  });
  const hintText = () => (sys.chart.kind === 'lightcurve' || sys.chart.kind === 'random' ? 'Click a dip to fly to what casts it.' : sys.chart.kind === 'abundance' ? 'Click a bar to see what the story says made it.' : sys.chart.kind === 'sed' ? 'Click the bump on the right (infrared) to see the shell.' : 'Click the chart to fly to the cause.');
  function chartState() {
    const share = {};
    for (const s of structs) share[s.spec.type] = builtShare(eraYrs, s.spec.era);
    const base = { sys, fiction, era: eraYrs, now: days, spots };
    if (sys.chart.kind === 'lightcurve') return { ...base, observed, model: models.swarm.flux, share: share.swarm };
    if (sys.chart.kind === 'random') return { ...base, observed, model: models.rafts.flux, share: share.rafts };
    if (sys.chart.kind === 'sed') return { ...base, observed, curve: sedCurve(sys, sys.chart.cover * share.shell), starOnly: sedCurve(sys, 0), share: share.shell };
    return { ...base, share };
  }

  // ---- camera moves ----
  function flyTo3(f) {
    focus = f;
    flyFrom.pos.copy(camera.position); flyFrom.target.copy(controls.target);
    const tgt = f.follow ? f.follow().clone() : f.target.clone();
    let dir;
    if (f.view === 'earth') dir = new THREE.Vector3(0, 0.08, 1);
    else if (f.dir) dir = f.dir.clone();
    else dir = camera.position.clone().sub(controls.target).normalize();
    flyTo.target.copy(tgt);
    flyTo.pos.copy(tgt).addScaledVector(dir.normalize(), f.dist);
    flyT = 0;
    focusTag.textContent = f.note ?? '';
    focusTag.classList.toggle('on', !!f.note);
    clearTimeout(flyTo3.t); flyTo3.t = setTimeout(() => focusTag.classList.remove('on'), 4200);
  }
  function flyHome() {
    focus = null;
    const far = sys.story.structures.some((s) => s.type === 'swarm' || s.type === 'cloak') ? 17 : 11;
    flyFrom.pos.copy(camera.position); flyFrom.target.copy(controls.target);
    flyTo.target.set(0, 0, 0); flyTo.pos.set(far * 0.45, far * 0.32, far * 0.85);
    flyT = 0;
  }
  controls.addEventListener('start', () => { flyT = 1; if (focus && !focus.follow) focus = null; });

  // ---- clicking things in 3D ----
  const ray = new THREE.Raycaster();
  let down = null;
  renderer.domElement.addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY]; sound.wake(); });
  renderer.domElement.addEventListener('pointerup', (e) => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5) return;
    const r = renderer.domElement.getBoundingClientRect();
    ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), camera);
    const targets = [star.mesh, ...(fiction ? structs.map((s) => s.pick).filter(Boolean) : [])];
    const hit = ray.intersectObjects(targets, true)[0];
    if (!hit) { card.style.display = 'none'; return; }
    sound.play('pick');
    let o = hit.object;
    while (o && !o.userData.info) o = o.parent;
    showCard(o?.userData.info ?? 'star', hit.point);
  });
  function showCard(key, point) {
    let info = INFO[key];
    if (key === 'star') {
      const s = sys.star;
      const [r, g, b] = blackbodyRGB(s.T);
      info = {
        name: `${sys.name}: the star`, made: s.type,
        size: `${s.R} times the Sun’s width, ${s.M} times its mass, ${s.L >= 0.1 ? s.L : s.L.toFixed(3)} times its brightness.`,
        holds: `${s.T.toLocaleString('en')} K at the surface. The colour you see is what a surface that hot gives off: rgb(${[r, g, b].map((v) => Math.round(v * 255)).join(', ')}) before the edge darkening.`,
        does: s.spots ? 'Small red stars have dark starspots and sudden flares. Watch for a bright flash.' : 'The grainy surface is granulation: hot gas rising in the middle of each cell and sinking at the dark edges, drawn ~30× bigger than real cells.',
      };
    }
    card.innerHTML = `<button class="so-btn x">Close</button><h3>${esc(info.name)}</h3><dl>
      <dt>Made of</dt><dd>${esc(info.made)}</dd><dt>Size</dt><dd>${esc(info.size)}</dd>
      <dt>${key === 'star' ? 'Temperature' : 'What keeps it there'}</dt><dd>${esc(info.holds)}</dd><dt>${key === 'star' ? 'Watch for' : 'What it does'}</dt><dd>${esc(info.does)}</dd></dl>
      <button class="so-btn" data-go>Fly closer</button>`;
    card.style.display = 'block';
    card.querySelector('.x').onclick = () => { card.style.display = 'none'; };
    card.querySelector('[data-go]').onclick = () => flyTo3({ target: point.clone(), dist: key === 'star' ? 2.4 : 0.8, note: info.name });
  }

  // ---- toggles ----
  function setFiction(on) {
    fiction = on;
    seeBtn.classList.toggle('on', !on); couldBtn.classList.toggle('on', on);
    for (const s of structs) s.group.visible = on;
    if (!on) card.style.display = 'none';
  }
  seeBtn.onclick = () => { setFiction(false); sound.play('pick'); };
  couldBtn.onclick = () => { setFiction(true); sound.play('pick'); };
  function setIR(on) {
    ir = on;
    irBtn.classList.toggle('on', on);
    irBtn.textContent = on ? 'Infrared camera: on' : 'Infrared camera';
    star?.setIR(on);
    for (const s of structs) s.setIR?.(on);
    scene.background.set(on ? 0x07030a : 0x020306);
  }
  irBtn.onclick = () => { setIR(!ir); sound.play('pick'); };
  soundBtn.onclick = () => { sound.on = !sound.on; soundBtn.classList.toggle('on', sound.on); soundBtn.textContent = `Silly sounds: ${sound.on ? 'on' : 'off'}`; };
  aboutBtn.onclick = () => { about.style.display = 'block'; };
  about.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) about.style.display = 'none'; });
  fsBtn.onclick = () => (document.fullscreenElement ? document.exitFullscreen() : root.requestFullscreen?.());

  // ---- sizing ----
  function resize() {
    const r = stage.getBoundingClientRect();
    renderer.setSize(r.width, r.height, false);
    composer.setSize(r.width, r.height);
    camera.aspect = r.width / Math.max(1, r.height); camera.updateProjectionMatrix();
    chart.resize();
  }
  const ro = new ResizeObserver(resize);
  ro.observe(stage); ro.observe(chartCanvas);

  // ---- the loop ----
  let last = performance.now(), raf = 0, chartTick = 0, seconds = 0;
  const v = new THREE.Vector3();
  function frame(now) {
    if (destroyed) return;
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    seconds += dt;
    days += dt * SPEEDS[speed.value][1];
    // the light curve's clock loops over the stretch Kepler/K2 watched
    if (sys.chart.kind === 'lightcurve' && days > sys.chart.to) days = sys.chart.from;
    if (sys.chart.kind === 'random' && days > sys.chart.to) days = sys.chart.from;
    const events = [];
    const ev = star.update(days, seconds);
    if (ev) events.push({ kind: ev });
    if (fiction) for (const s of structs) s.update(days, eraYrs, dt, events);
    for (const e of events) {
      if (e.kind === 'zap') { star.hit(e.hit); sound.play('zap'); }
      else if (e.kind === 'dock') { if (e.pos.distanceTo(camera.position) < 9) sound.play('dock'); }
      else sound.play(e.kind);
    }
    // camera flight: ease from where it was to where it is going over ~1.2 s
    if (flyT < 1) {
      flyT = Math.min(1, flyT + dt / 1.2);
      const k = flyT * flyT * (3 - 2 * flyT);
      if (focus?.follow) { const p = focus.follow(); flyTo.pos.add(v.copy(p).sub(flyTo.target)); flyTo.target.copy(p); }
      camera.position.lerpVectors(flyFrom.pos, flyTo.pos, k);
      controls.target.lerpVectors(flyFrom.target, flyTo.target, k);
    } else if (focus?.follow) {
      const p = focus.follow();
      camera.position.add(v.copy(p).sub(controls.target));
      controls.target.copy(p);
    }
    controls.update();
    // the "light to Earth" label sits out along +z
    v.set(0, 0, 8.5).project(camera);
    const r = stage.getBoundingClientRect();
    earthTag.style.display = v.z < 1 && Math.abs(v.x) < 1 && Math.abs(v.y) < 1 ? 'block' : 'none';
    earthTag.style.left = `${((v.x + 1) / 2) * r.width}px`; earthTag.style.top = `${((1 - v.y) / 2) * r.height}px`;
    composer.render();
    if ((chartTick += dt) > 0.12) { chartTick = 0; chart.draw(chartState()); }
  }

  load('tabby');
  resize();
  requestAnimationFrame(() => root.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  raf = requestAnimationFrame(frame);

  return {
    destroy() {
      destroyed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      sound.dispose();
      star?.dispose();
      scene.traverse((o) => { o.geometry?.dispose?.(); });
      renderer.dispose();
      container.textContent = '';
    },
  };
}

function yearsText(y) {
  if (y >= 1e6) return `${+(y / 1e6).toFixed(1)} million years`;
  if (y >= 1e4) return `${Math.round(y / 1000).toLocaleString('en')},000 years`;
  return `${Math.round(y).toLocaleString('en')} years`;
}

// a sky of faint stars, each coloured by a random temperature, most of them cool (as real stars are)
function starfield() {
  const n = 4000, pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
  let s = 7;
  const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  for (let i = 0; i < n; i++) {
    const u = r() * 2 - 1, a = r() * Math.PI * 2, d = 600;
    pos.set([Math.sqrt(1 - u * u) * Math.cos(a) * d, u * d, Math.sqrt(1 - u * u) * Math.sin(a) * d], i * 3);
    const T = 2800 + r() ** 2.2 * 12000;
    const c = blackbodyRGB(T), b = 0.25 + r() ** 3 * 0.75;
    col.set(c.map((x) => x * b), i * 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return new THREE.Points(g, new THREE.PointsMaterial({ size: 1.6, sizeAttenuation: false, vertexColors: true, depthWrite: false }));
}

// see docs/wiki/technosignatures.md and docs/wiki/dyson-spheres.md
function aboutHTML() {
  const sunShell = shellTemp(1, 1).toFixed(0);
  return `<div class="in"><button class="so-btn x" data-close>Close</button>
  <h2>About the science</h2>
  <p>Every star on this page has two layers. <b style="color:#9cc8ff">Blue</b> is what telescopes really measured, with the explanation most astronomers favour. <b style="color:#ffad5a">Orange</b> is a story: an alien civilization that would produce the same measurements. The stories are made up. The physics they lean on is not.</p>

  <h3>Technosignatures</h3>
  <p>A technosignature is any sign of technology we could detect from far away: a radio signal, a laser flash, a strange shadow, the heat of machines. The idea is old (Freeman Dyson, 1960), and the rule astronomers follow is older: <i>aliens are the explanation of last resort</i>. Every candidate so far has turned out to have a likelier natural cause, or no explanation yet. "We don't know" is not the same as "aliens".</p>

  <h3>Dyson spheres and swarms</h3>
  <p>A civilization that needs more power than a planet can collect could surround its star with collectors. A solid shell would not work (it would drift into the star), so the realistic version is a swarm: billions of separate collectors, each in its own orbit. Two things give it away. It blocks starlight (dips, or a dimmer star), and it has to get rid of the energy as heat. A swarm around the Sun at Earth’s distance would glow at about ${sunShell} K, in the infrared, where the WISE telescope looked for exactly that.</p>

  <h3>The Kardashev scale</h3>
  <p>Nikolai Kardashev (1964) sorted civilizations by power. Type I uses all the sunlight that reaches its planet (about 10<sup>16</sup>–10<sup>17</sup> watts), Type II all of its star’s light (about 10<sup>26</sup> watts), and Type III a galaxy’s. Carl Sagan made it a smooth number: K = (log<sub>10</sub> of the watts − 6) ÷ 10. Humanity uses about 19 trillion watts, which makes us about 0.73.</p>

  <h3>Why red dwarfs</h3>
  <p>Small red stars are the best places to build. A red dwarf gives out 1/60 to 1/1000 of the Sun’s light, so the distance where things sit at room temperature is much closer in, and a shell needs far less material. They last over a trillion years (the Sun: about ten billion). Three out of four stars near us are red dwarfs, and in the far future nearly every star will be. Their weak point is flares, which a builder has to shield against.</p>

  <h3>How the star is drawn</h3>
  <ul>
    <li><b>Colour</b> is calculated, not picked: Planck’s law gives how much light a surface at the star’s temperature sends out at each colour, and the eye’s colour response turns that into a screen colour. That is why red dwarfs look orange (they are not red like a traffic light) and hot stars look bluish-white.</li>
    <li><b>The darker, redder edge</b> is limb darkening: at the edge you see shallower, cooler gas. Its strength in each colour comes from published tables.</li>
    <li><b>The grainy surface</b> is granulation: cells of rising hot gas. Real cells are about 1,000 km across; here they are ~30 times bigger, or they would be invisible.</li>
    <li>Red dwarfs get starspots and flares; the others don’t.</li>
  </ul>

  <h3>The questions that make a structure believable</h3>
  <ul>
    <li><b>Where does the energy come from, and where does the heat go?</b> Every machine here has radiators, because in space nothing carries heat away except glowing.</li>
    <li><b>What holds it up?</b> Everything either orbits (falls around the star forever) or is a statite (light pushes out as hard as gravity pulls in).</li>
    <li><b>What is it made of, and where did that come from?</b> The Tabby swarm needs about one 12-km asteroid of aluminium; a mining world and a mass driver supply it.</li>
    <li><b>How long does a trip take?</b> Ships fly the cheapest route between two orbits (a Hohmann transfer), timed by Kepler’s laws. Speed up the watch to see them.</li>
    <li><b>Who is in charge?</b> A swarm of billions can’t be steered by hand: simple local rules (copy your neighbours, keep your distance) do it.</li>
  </ul>

  <h3>What is to scale</h3>
  <p>Orbits run at their real speeds; use "Watch speed" to speed them up. Distances are squeezed about 20 times, or the star would be a dot. The shadow clumps and rafts in the light curves are calculated from the same objects you see in 3D, at their true size compared with the star (rafts are drawn 4 times bigger so you can see them). Because the orbits are squeezed, a clump takes longer to cross the star in 3D than in the chart.</p>

  <h3>About the sound</h3>
  <p>Space is silent: sound needs air. The boops are for fun.</p>
  </div>`;
}
