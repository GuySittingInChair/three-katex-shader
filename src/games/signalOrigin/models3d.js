// SIGNAL / ORIGIN: the spacecraft and structures modelled in Blender (tools/signalOrigin/make_models.py), loaded as
// glTF. Each model becomes one geometry with a material per part, ready for an InstancedMesh (many copies drawn in
// one go). The page starts with simple stand-in shapes and swaps these in when they arrive, so it never waits.
// see docs/wiki/signal-origin.md ("The models")
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const NAMES = ['hauler', 'tanker', 'relay', 'statite', 'lifter', 'collector'];
let loading = null;

// Blender builds each model with its long axis (the nose, or a mirror's face) along its own Z; the glTF export turns
// that into Y. A quarter-turn about X puts it back on Z, the way the page's stand-ins point. Then it is centred and
// scaled so its longest side is 1, so each builder only has to say how big it should look.
function prepare(gltf) {
  const geos = [], mats = [];
  gltf.scene.updateMatrixWorld(true);
  gltf.scene.traverse((o) => {
    if (!o.isMesh) return;
    const g = o.geometry.clone().applyMatrix4(o.matrixWorld);
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal'].includes(k)) g.deleteAttribute(k);
    geos.push(g); mats.push(o.material);
  });
  const geometry = mergeGeometries(geos, true);
  geometry.rotateX(Math.PI / 2);
  geometry.computeBoundingBox();
  const box = geometry.boundingBox, size = box.getSize(new THREE.Vector3()), mid = box.getCenter(new THREE.Vector3());
  geometry.translate(-mid.x, -mid.y, -mid.z);
  geometry.scale(1 / Math.max(size.x, size.y, size.z), 1 / Math.max(size.x, size.y, size.z), 1 / Math.max(size.x, size.y, size.z));
  // glowing parts (engines, laser terminals) keep their glow; everything else gets a touch of roughness variety
  for (const m of mats) { m.envMapIntensity = 1.0; if (m.emissiveIntensity > 0 && m.emissive?.getHex()) m.toneMapped = true; }
  return { geometry, materials: mats };
}

export function loadModels(base = `${import.meta.env?.BASE_URL || '/'}games/signal-origin/`) {
  if (loading) return loading;
  const loader = new GLTFLoader();
  loading = Promise.all(NAMES.map((n) => loader.loadAsync(`${base}${n}.glb`).then(prepare).then((m) => [n, m])))
    .then((list) => Object.fromEntries(list))
    .catch((err) => { console.warn('signal-origin models', err); loading = null; return null; });
  return loading;
}

// A model scaled to `size` scene units (its longest side), as a fresh geometry that a builder can own.
export function modelGeometry(model, size) {
  return model.geometry.clone().scale(size, size, size);
}
// Infrared camera: every part glows by its warmth instead (radiators and engines hottest).
export function irMaterials(mats, on, store) {
  mats.forEach((m, i) => {
    store[i] ??= { color: m.color.clone(), emissive: m.emissive.clone(), ei: m.emissiveIntensity };
    if (on) { m.color.setHex(0x220a02); m.emissive.setHex(m.name.includes('radiator') || m.name.includes('glow') ? 0xff6a20 : 0x5a1a06); m.emissiveIntensity = 1; }
    else { m.color.copy(store[i].color); m.emissive.copy(store[i].emissive); m.emissiveIntensity = store[i].ei; }
  });
}
