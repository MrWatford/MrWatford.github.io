// Small glTF plant models (Poly Haven, CC0) loaded with a tiny parser (no extensions needed),
// then scattered as instanced meshes near the camera's usual area.
import * as THREE from '../../lib/three.module.min.js';

const COMP = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array };
const SIZE = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };

/** Returns one BufferGeometry per glTF mesh (each file holds several variants side by side). */
export async function loadGLTFVariants(url) {
  const base = url.slice(0, url.lastIndexOf('/') + 1);
  const gl = await (await fetch(url)).json();
  const bins = await Promise.all(gl.buffers.map(b => fetch(base + b.uri).then(r => r.arrayBuffer())));
  const read = (i) => { const a = gl.accessors[i], v = gl.bufferViews[a.bufferView]; const T = COMP[a.componentType], n = SIZE[a.type];
    const off = (v.byteOffset || 0) + (a.byteOffset || 0); const stride = v.byteStride || 0, el = n * T.BYTES_PER_ELEMENT;
    if (!stride || stride === el) return new T(bins[v.buffer], off, a.count * n).slice();
    const out = new T(a.count * n), dv = new T(bins[v.buffer]); for (let k = 0; k < a.count; k++) for (let c = 0; c < n; c++) out[k * n + c] = dv[(off + k * stride) / T.BYTES_PER_ELEMENT + c]; return out; };
  return gl.meshes.map(mesh => {
    const parts = mesh.primitives.map(p => { const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(read(p.attributes.POSITION), 3));
      if (p.attributes.NORMAL != null) g.setAttribute('normal', new THREE.BufferAttribute(read(p.attributes.NORMAL), 3));
      if (p.attributes.TEXCOORD_0 != null) g.setAttribute('uv', new THREE.BufferAttribute(read(p.attributes.TEXCOORD_0), 2));
      if (p.indices != null) g.setIndex(new THREE.BufferAttribute(read(p.indices), 1));
      return g; });
    const g = parts[0]; g.computeBoundingBox(); if (!g.attributes.normal) g.computeVertexNormals(); return g;
  });
}

/**
 * Scatter instances of geometry variants. opts: { count, center:[x,z], radius, accept(x,z)->bool, ground(x,z), scale:[min,max], seed, tile, cast }
 * Instances are grouped into tiles so the renderer can skip tiles outside the view.
 */
export function scatterPlants(scene, variants, material, opts) {
  let s = (opts.seed || 1) >>> 0; const R = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const tile = opts.tile || 120, tiles = new Map(); let placed = 0, tries = 0;
  while (placed < opts.count && tries < opts.count * 25) {
    tries++; const a = R() * 6.283, r = Math.sqrt(R()) * opts.radius; const sp = opts.sample && opts.sample(R); const x = sp ? sp[0] : opts.center[0] + Math.cos(a) * r, z = sp ? sp[1] : opts.center[1] + Math.sin(a) * r;
    if (opts.accept && !opts.accept(x, z, R)) continue;
    const k = Math.floor(x / tile) + ',' + Math.floor(z / tile); if (!tiles.has(k)) tiles.set(k, []);
    tiles.get(k).push([x, opts.ground(x, z), z, opts.scale[0] + R() * (opts.scale[1] - opts.scale[0]), R() * 6.283, Math.floor(R() * variants.length), R()]); placed++;
  }
  const group = new THREE.Group(); group.name = opts.name || 'plants'; const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), col = new THREE.Color();
  for (const list of tiles.values()) for (let v = 0; v < variants.length; v++) {
    const items = list.filter(t => t[5] === v); if (!items.length) continue;
    const mesh = new THREE.InstancedMesh(variants[v], material, items.length);
    items.forEach((t, i) => { q.setFromAxisAngle(up, t[4]); m4.compose(new THREE.Vector3(t[0], t[1] - 0.03, t[2]), q, new THREE.Vector3(t[3], t[3] * (0.85 + t[6] * 0.3), t[3])); mesh.setMatrixAt(i, m4); const c = 0.8 + t[6] * 0.35; col.setRGB(c, c, c * 0.92); mesh.setColorAt(i, col); });
    mesh.castShadow = !!opts.cast; mesh.receiveShadow = true; mesh.computeBoundingSphere(); group.add(mesh);
  }
  scene.add(group); return { group, count: placed };
}
