// Texture slots. Every material that can use photo textures reads its maps from a named slot.
// Until real image files are loaded the slots hold tiny neutral textures and uTex = 0, so the
// procedural look is used. Call loadSurfaces() later with local files: no shader rework needed.
import * as THREE from '../../lib/three.module.min.js';

const px = (r, g, b, a = 255, srgb = false) => { const t = new THREE.DataTexture(new Uint8Array([r, g, b, a]), 1, 1); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; };
const WHITE = px(255, 255, 255, 255, true), FLAT = px(128, 128, 255), ARM = px(255, 230, 0);
const SLOTS = {};

/** uniforms for one surface: tAlb (colour), tNrm (OpenGL normal), tArm (AO, roughness, metal), uTex (0..1 mix), uSize (metres per tile) */
export function slot(name, size = 2) {
  if (!SLOTS[name]) SLOTS[name] = { tAlb: { value: WHITE }, tNrm: { value: FLAT }, tArm: { value: ARM }, uTex: { value: 0 }, uSize: { value: size } };
  return SLOTS[name];
}
/** prefix the uniform names, e.g. slotUniforms('rubble','R') -> { tAlbR, tNrmR, tArmR, uTexR, uSizeR } */
export function slotUniforms(name, p, size) { const s = slot(name, size); return { ['tAlb' + p]: s.tAlb, ['tNrm' + p]: s.tNrm, ['tArm' + p]: s.tArm, ['uTex' + p]: s.uTex, ['uSize' + p]: s.uSize }; }
export function slotGLSL(p) { return `uniform sampler2D tAlb${p}; uniform sampler2D tNrm${p}; uniform sampler2D tArm${p}; uniform float uTex${p}; uniform float uSize${p};`; }

/**
 * Load local texture files into slots.
 * list = { rubble: { alb: 'path/col.jpg', nrm: 'path/nor_gl.jpg', arm: 'path/arm.jpg', size: 2.5 }, ... }
 * Missing files are skipped. Resolves when every file has loaded or failed.
 */
export function loadSurfaces(list, renderer) {
  const loader = new THREE.TextureLoader(); const aniso = renderer ? Math.min(8, renderer.capabilities.getMaxAnisotropy()) : 4;
  const jobs = [];
  for (const [name, f] of Object.entries(list)) {
    const s = slot(name, f.size || 2); if (f.size) s.uSize.value = f.size;
    const one = (file, key, srgb) => file && jobs.push(new Promise(res => loader.load(file, (t) => {
      t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = aniso; if (srgb) t.colorSpace = THREE.SRGBColorSpace; s[key].value = t; s.uTex.value = 1; res(true);
    }, undefined, () => res(false))));
    one(f.alb, 'tAlb', true); one(f.nrm, 'tNrm', false); one(f.arm, 'tArm', false);
  }
  return Promise.all(jobs);
}
export function hasTextures(name) { return !!(SLOTS[name] && SLOTS[name].uTex.value > 0); }
