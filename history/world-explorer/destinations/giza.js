// Pyramids of Giza destination: real terrain + OpenStreetMap layout -> pyramids, Sphinx, tombs, town, old river.
import * as THREE from '../lib/three.module.min.js';
import { startDestination } from './engine/app.js?v=56';
import { loadHeightPNG, HeightField, Terrain } from './engine/terrain.js?v=56';
import { foliageMaterial, leafMaterial } from './engine/materials.js?v=56';
import { boulderGeometry } from './engine/masonry.js?v=56';
import { scatterTrees } from './engine/vegetation.js?v=56';
import { foliageAtlas } from './engine/foliage-atlas.js?v=56';
import { ATMOS } from './engine/shaders.js?v=56';
import { esc } from './engine/hud.js?v=56';
import { loadSurfaces } from './engine/surfaces.js?v=56';
import { ERA, Quads, desertMaterial, limestoneMaterial, casingMaterial, calmWaterMaterial, flatShape, steppedPyramid, smoothPyramid, ruinBlock, boxInto, palmGrove, houseMaterial, houses, boat } from './engine/desert.js?v=56';
import { SOURCES, VIEWPOINTS, QUIZ, OBJECTIVE, SUMMARY, VOCAB, RELATED, REAL_LABEL, GUIDE } from './giza.data.js?v=56';

const A = 'assets/giza/', TAG = '?v=4';
const AWARD = (window.DESTINATION_AWARDS || []).find(a => a.id === 'destination.giza');
const rng = (seed) => { let s = seed >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
const inPoly = (x, z, p) => { let c = false; for (let a = 0, b = p.length - 1; a < p.length; b = a++) if (((p[a][1] > z) !== (p[b][1] > z)) && (x < (p[b][0] - p[a][0]) * (z - p[a][1]) / (p[b][1] - p[a][1]) + p[a][0])) c = !c; return c; };
const mid = (p) => { let x = 0, z = 0; p.forEach(q => { x += q[0]; z += q[1]; }); return [x / p.length, z / p.length]; };
// old river arm and harbour basin; negative = in the water (same formula as the bake script)
const riverX = (z) => 1130 + 150 * Math.sin(z / 900 + 0.5) + 55 * Math.sin(z / 370);
const oldRiver = (x, z) => Math.min(Math.abs(x - riverX(z)) - 150, (Math.hypot((x - 905) / 150, (z - 120) / 95) - 1) * 95);
const WATER_Y = 21.3;
let setEra = () => { }, eraPast = false; const eraListeners = [];

async function build(ctx) {
  const { scene, quality: Q, progress, renderer } = ctx; const low = Q.level === 'low', high = Q.level === 'high';
  ATMOS.uHazeBase.value = 20; ATMOS.uHazeDensity.value = 0.000062; ATMOS.uHazeFalloff.value = 0.0016;
  const TX = 'assets/shared/' + (low ? 'tex-512/' : 'tex/'); const tex = (id, size) => ({ alb: TX + id + '-color.jpg', nrm: TX + id + '-normal.jpg', size });
  const texReady = loadSurfaces({ sand: tex('gravelly_sand', 3), dune: tex('sand_03', 2.4), ledge: tex('sandstone_cracks', 5), blocks: tex('large_sandstone_blocks', 3.4) }, renderer);
  const data = await (await fetch(A + 'site.json' + TAG)).json(); await progress(0.12, 'Loading real elevation data…');
  const [nI, fI, sI, sphinxBuf] = await Promise.all([loadHeightPNG(A + data.near.file + TAG), loadHeightPNG(A + data.far.file + TAG), loadHeightPNG(A + data.site.file + TAG), fetch(A + 'sphinx.bin' + TAG).then(r => r.arrayBuffer())]);
  const near = new HeightField(nI, data.near.x0, data.near.z0, data.near.step), far = new HeightField(fI, data.far.x0, data.far.z0, data.far.step), site = new HeightField(sI, data.site.x0, data.site.z0, data.site.step);
  const PY = Object.fromEntries(data.pyramids.map(p => [p.id, p])); const sw = (site.w - 1) * site.step, sd = (site.h - 1) * site.step;

  // ---------- mask: paths (R), planted ground (G), worn floors (B)
  await progress(0.3, 'Shaping the desert plateau…');
  // Shapes are painted sharp, then each layer is blurred once. (One blur per shape jams the graphics chip.)
  const MR = low ? 1.6 : 0.8, MW = Math.round(sw / MR), MH = Math.round(sd / MR), sheet = () => { const c = document.createElement('canvas'); c.width = MW; c.height = MH; return c; };
  const mc = sheet(), out = mc.getContext('2d'), cause = [[158, 4], [636, 124]]; out.fillStyle = '#000'; out.fillRect(0, 0, MW, MH); out.globalCompositeOperation = 'lighter';
  const layer = (blur, draw) => { const c = sheet(), g = c.getContext('2d', { willReadFrequently: true }); g.lineCap = g.lineJoin = 'round';
    const trace = (list, close) => { g.beginPath(); for (const p of list) { p.forEach((q, i) => { const x = (q[0] - site.x0) / MR, y = (q[1] - site.z0) / MR; i ? g.lineTo(x, y) : g.moveTo(x, y); }); if (close) g.closePath(); } };
    draw(g, trace); out.filter = `blur(${blur / MR}px)`; out.drawImage(c, 0, 0); out.filter = 'none'; };
  layer(3, (g, trace) => { trace(data.tombs, true); g.lineWidth = 7 / MR; g.strokeStyle = 'rgb(0,0,60)'; g.stroke(); g.fillStyle = 'rgb(0,0,190)'; g.fill(); g.fillStyle = 'rgb(0,0,230)'; for (const id in PY) { const p = PY[id], h = p.base / 2 + (p.pad ? 14 : 5); g.fillRect((p.x - h - site.x0) / MR, (p.z - h - site.z0) / MR, 2 * h / MR, 2 * h / MR); } });
  layer(0.8, (g, trace) => { trace(data.green, true); g.fillStyle = 'rgb(0,230,0)'; g.fill(); });
  layer(0.8, (g, trace) => { g.strokeStyle = 'rgb(180,0,0)'; g.lineWidth = 3.2 / MR; trace(data.paths); g.stroke(); g.strokeStyle = 'rgb(235,0,0)'; for (const w of [6, 10, 14]) { trace(data.roads.filter(r => r.w === w).map(r => r.p)); g.lineWidth = w / MR; g.stroke(); } trace([cause]); g.lineWidth = 9 / MR; g.stroke(); });
  const maskTex = new THREE.CanvasTexture(mc); maskTex.colorSpace = THREE.NoColorSpace; maskTex.flipY = false; maskTex.anisotropy = 4;

  await progress(0.4, 'Building the terrain…');
  const terrain = new Terrain({ near, far, site, material: desertMaterial({ quality: Q, mask: { tex: maskTex, x0: site.x0, z0: site.z0, w: sw, d: sd } }), farMaterial: desertMaterial({ quality: { level: 'low' } }), chunkPx: 64, siteRes: low ? 6 : high ? 2 : 3, lodDist: Q.lod, detail: 0, maxLod0: Q.lod0, farSegs: low ? 224 : 448 });
  scene.add(terrain.group); const ground = (x, z) => terrain.heightAt(x, z);
  const now = new THREE.Group(), past = new THREE.Group(); scene.add(now, past);
  const add = (geo, mat, parent = scene, cast = true) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast && Q.shadows > 0; m.receiveShadow = true; parent.add(m); return m; };

  // ---------- pyramids
  await progress(0.5, 'Stacking 2 million blocks…');
  const lime = limestoneMaterial({ tint: [0.60, 0.40, 0.215] }), limeJ = limestoneMaterial({ joints: 1.5 }); const pyrMeshes = [], pickables = [terrain.group];
  const ragged = (s, u) => Math.sin(u * 0.19 + s * 1.9) * 3.4 + Math.sin(u * 0.53 + s) * 2.2 + Math.sin(u * 1.3 + s * 3) * 1.1;
  const spec = { khufu: { bw: 1.75, c: [0.55, 1.45], wear: 0.75 }, khafre: { bw: 1.75, c: [0.6, 1.2], wear: 0.75, cased: (y, s, u) => y > 101 + ragged(s, u) }, menkaure: { bw: 1.6, c: [0.7, 1.2], wear: 0.8, cased: (y, s, u) => s === 2 && y < 12 && Math.abs(u) > 12 + y } };
  for (const p of data.pyramids) {
    const y = p.pad || Math.min(ground(p.x - p.base / 2, p.z - p.base / 2), ground(p.x + p.base / 2, p.z + p.base / 2), ground(p.x + p.base / 2, p.z - p.base / 2), ground(p.x - p.base / 2, p.z + p.base / 2)) - 0.3; p.y = y; const sp = spec[p.id] || { bw: 1.7, c: [0.6, 1.1], wear: 1.3 };
    const o = { base: p.base, h0: p.h0, h: p.h, course: sp.c, wear: sp.wear, cased: sp.cased, seed: p.x + 900 | 0 };
    const farM = add(steppedPyramid({ ...o, blockW: low ? 3.4 : 5.2, coarse: low ? 1.6 : 1.9 }), lime, now); farM.position.set(p.x, y, p.z); pickables.push(farM);
    let nearM = null; if (!low) { nearM = add(steppedPyramid({ ...o, blockW: high ? sp.bw : sp.bw * 1.7, coarse: high ? 1 : 1.35 }), lime, now); nearM.position.copy(farM.position); nearM.visible = false; }
    pyrMeshes.push({ p, nearM, farM, y });
    const big = !!p.pad, ch = p.h0; const c = add(smoothPyramid(p.base, ch), casingMaterial({ baseY: y, granite: p.id === 'menkaure' ? 20 : p.id === 'khafre' ? 1.05 : 0 }), past); c.position.set(p.x, y, p.z); if (!big) c.scale.setScalar(1); pickables.push(c);
    await progress(0.5, 'Stacking 2 million blocks…');
  }

  // ---------- tombs, temples, walls, causeway
  await progress(0.62, 'Setting out tombs and temples…');
  const T = new Quads(), R = rng(2560); let ti = 0;
  for (const t of data.tombs) { const c = mid(t); if (c[0] > 540 && c[0] < 690 && c[1] > 45 && c[1] < 175) continue; let mnx = 1e9, mxx = -1e9, mnz = 1e9, mxz = -1e9; t.forEach(q => { mnx = Math.min(mnx, q[0]); mxx = Math.max(mxx, q[0]); mnz = Math.min(mnz, q[1]); mxz = Math.max(mxz, q[1]); }); const w = Math.min(mxx - mnx, mxz - mnz); if (w < 2) continue; ti++;
    const field = c[0] > 420 && c[1] < -140 || c[0] < 130 && c[1] < -200; const h = (field ? 3.2 + R() * 2.6 : 1.5 + R() * 2.2) * Math.min(1, w / 7 + 0.3); ruinBlock(T, t, ground(c[0], c[1]), h, { thick: Math.min(1.6, w * 0.16), seed: ti * 7 + 3, seg: low ? 9 : 3, sink: Math.min(0.5 + R() * 1.2, h * 0.6), ragged: field ? 0.5 : 0.9, blocks: low ? 0 : high ? 1 : 1.7 }); }
  const temple = (p, h, thick, seed, o = {}) => { const c = mid(p); ruinBlock(T, p, ground(c[0], c[1]), h, { thick, seed, seg: low ? 7 : 2.6, sink: h - 0.15, ragged: 0.5, batter: 0.03, k: 1.05, blocks: low ? 0 : 1.35, ...o }); };
  for (const t of data.temples) temple(t.p, /Valley|Sphinx/.test(t.n) ? 8.5 : 5.5, /Valley|Sphinx/.test(t.n) ? 3 : 2.2, t.p.length * 31);
  // granite pillars with lintels in the valley temple, limestone pillars in the Sphinx temple
  const G = new Quads(); data.pillars.forEach(([x, z], i) => { const y = ground(x, z), v = z > 115; boxInto(v ? G : T, x, y, z, v ? 1.15 : 1.9, v ? 4.6 : 3.6 + R() * 1.6, v ? 1.15 : 1.9, -0.05, 1); });
  for (const [x0, x1, z] of [[643.5, 660, 144], [643.5, 652, 140.2]]) boxInto(G, (x0 + x1) / 2, ground(650, 142) + 4.6, z, x1 - x0 + 1.4, 1.1, 1.2, 0, 1);
  // Khafre's causeway: a low stone road from the valley temple to the pyramid temple
  { const [a, b] = cause, L = Math.hypot(b[0] - a[0], b[1] - a[1]), ry = -Math.atan2(b[1] - a[1], b[0] - a[0]), n = Math.round(L / 6); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t, y = ground(x, z); boxInto(T, x, y - 2.5, z, 6.1, 2.9 + R() * 0.12, 6.6, ry, 1.02 + R() * 0.1); for (const s of [-1, 1]) if (R() < 0.72) boxInto(T, x + Math.sin(ry) * s * 3.7, y - 1.5, z + Math.cos(ry) * s * 3.7, 3.4 + R() * 2.4, 2.0 + R() * 1.1, 1.0, ry, 0.9 + R() * 0.2); } }
  // Wall of the Crow: about 200 m of huge blocks with a gateway
  for (let x = 727; x < 911; x += 3.1) { const z = 432 + (x - 727) * 0.02, y = ground(x, z), gate = Math.abs(x - 852) < 3.4; for (let c = 0; c < 5; c++) { if (gate && c < 4) continue; if (c === 4 && R() < 0.3) continue; for (const s of [-1, 1]) boxInto(T, x + (c % 2) * 1.2, y - 0.6 + c * 1.75, z + s * 2.6, 3.0, 1.72, 4.9 - c * 0.35, (R() - 0.5) * 0.03, 0.85 + R() * 0.3); } }
  // builders' town: low excavated walls
  for (let i = 0; i < 90; i++) { const gx = 742 + (i % 15) * 11.5 + R() * 3, gz = 452 + Math.floor(i / 15) * 13 + R() * 3; const w = 7 + R() * 4, d = 7 + R() * 5; if (ground(gx, gz) > 34) continue; ruinBlock(T, [[gx, gz], [gx + w, gz], [gx + w, gz + d], [gx, gz + d]], ground(gx + w / 2, gz + d / 2), 0.7 + R() * 0.6, { thick: 0.7, seg: 5, sink: 0.6, seed: i + 400, ragged: 0.5, k: 0.92 }); }
  // enclosure walls of the great pyramids
  data.walls.forEach((l, wi) => { for (let i = 1; i < l.length; i++) { const a = l[i - 1], b = l[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 5)), ry = -Math.atan2(b[1] - a[1], b[0] - a[0]); for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; if (Math.hypot(x - 595, z - 80) < 60 || x > 700) continue; boxInto(T, x, ground(x, z) - 0.8, z, L / n + 0.2, 1.7 + R() * 0.9, 1.0, ry, 0.88 + R() * 0.2); } } });
  const ruins = add(T.build(), limestoneMaterial({ walls: true, tint: [0.64, 0.475, 0.29] })); pickables.push(ruins);
  add(G.build(), limestoneMaterial({ tint: [0.37, 0.255, 0.205] }));
  // boat pits beside the Great Pyramid
  const pit = new Quads(); for (const [x, z, w, d] of [[402, -418, 9, 52], [404, -293, 9, 52]]) { const y = ground(x, z) + 0.12; pit.quad([x - w / 2, y, z + d / 2], [x + w / 2, y, z + d / 2], [x + w / 2, y, z - d / 2], [x - w / 2, y, z - d / 2], 0.16); for (const s of [-1, 1]) boxInto(pit, x + s * (w / 2 + 0.7), y - 0.6, z, 1.4, 1.3, d + 3, 0, 1); } add(pit.build(), limestoneMaterial({ tint: [0.55, 0.43, 0.29] }));

  // ---------- Sphinx
  await progress(0.68, 'Carving the Great Sphinx…');
  const SX = 550.5, SZ = 80, SY = 20; {
    const dv = new DataView(sphinxBuf), nv = dv.getUint32(0, true), ni = dv.getUint32(4, true), I = new Int16Array(sphinxBuf, 8, nv * 3), pos = new Float32Array(nv * 3), col = new Float32Array(nv * 3).fill(1); for (let i = 0; i < nv * 3; i++) pos[i] = I[i] / 200;
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.setIndex(new THREE.BufferAttribute(new Uint32Array(sphinxBuf.slice(8 + nv * 6, 8 + nv * 6 + ni * 4)), 1)); geo.computeVertexNormals();
    const mat = limestoneMaterial({ beds: true, tint: [0.62, 0.475, 0.31] }); mat.userData.u.uBaseY.value = SY; const m = add(geo, mat); m.position.set(SX, SY, SZ); pickables.push(m); const st = new Quads(); boxInto(st, 611.5, SY - 0.2, 80, 0.7, 3.7, 2.1, 0, 1); pickables.push(add(st.build(), limestoneMaterial({ tint: [0.36, 0.25, 0.20] }))); }

  // ---------- loose stones around the bases
  { const list = [], rr = rng(77), n = low ? 500 : high ? 3600 : 1700; const gs = [1, 2, 3].map(s => boulderGeometry(s, 1)); gs.forEach(b => b.setAttribute('color', new THREE.BufferAttribute(new Float32Array(b.attributes.position.count * 3).fill(1), 3)));
    while (list.length < n) { const p = data.pyramids[Math.floor(rr() * rr() * 9)], h = p.base / 2; const s = Math.floor(rr() * 4), u = (rr() * 2 - 1) * (h + 10), o = h + 0.5 + rr() * rr() * (p.pad ? 26 : 12); let x = p.x + (s < 2 ? u : s === 2 ? o : -o), z = p.z + (s >= 2 ? u : s ? o : -o); if (rr() < 0.35) { x = -300 + rr() * 950; z = -420 + rr() * 950; if (data.pyramids.some(q => Math.max(Math.abs(x - q.x), Math.abs(z - q.z)) < q.base / 2)) continue; if (x > 535 && z > 45 && z < 175) continue; } const k = 0.25 + rr() * rr() * 1.3; list.push([x, ground(x, z) + k * 0.2, z, k, rr()]); }
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color(); gs.forEach((geo, v) => { const l = list.filter((_, i) => i % 3 === v), m = new THREE.InstancedMesh(geo, lime, l.length); l.forEach((t, i) => { e.set(t[4] * 9, t[4] * 31, t[4] * 5); q.setFromEuler(e); m4.compose(new THREE.Vector3(t[0], t[1], t[2]), q, new THREE.Vector3(t[3] * 1.3, t[3] * 0.85, t[3])); m.setMatrixAt(i, m4); const k = 0.8 + t[4] * 0.35; m.setColorAt(i, c.setRGB(k, k, k)); }); m.castShadow = high; m.receiveShadow = true; m.computeBoundingSphere(); scene.add(m); }); }

  // ---------- water: today's Nile (far away) and the old arm of the river
  await progress(0.74, 'Filling the Nile…');
  const wMat = calmWaterMaterial(Q); data.nile.forEach(p => { const m = add(flatShape(p, data.islands.filter(i => { const c = mid(i); return inPoly(c[0], c[1], p); }), 23.2), wMat, scene, false); m.receiveShadow = false; });
  { const L = [], Rr = [], zs = []; for (let z = -11000; z <= 11000; z += 30) zs.push(z); const shift = (z) => { const k = Math.max(0, Math.abs(z) - 3800); return k * k / 14000; }; zs.forEach(z => { L.push([riverX(z) - 150 + shift(z), z]); Rr.push([riverX(z) + 150 + shift(z), z]); });
    const w = add(flatShape(L.concat(Rr.reverse()), [], WATER_Y), wMat, past, false); w.receiveShadow = false; const basin = []; for (let i = 0; i < 48; i++) { const a = i / 48 * 6.2832; basin.push([905 + Math.cos(a) * 150, 120 + Math.sin(a) * 95]); } add(flatShape(basin, [], WATER_Y - 0.02), wMat, past, false); }
  // boats on the old river
  const fleet = []; { const wood = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 }); const { patchMaterial } = await import('./engine/shaders.js?v=56'); patchMaterial(wood); const kinds = [boat(32, true), boat(24, true), boat(36, false, true)]; const rr = rng(40);
    for (let i = 0; i < 24; i++) { const k = i % 5 === 4 ? 2 : i % 2, m = add(kinds[k], wood, past); m.userData = { z: -1100 + i * 105 + rr() * 60, off: (rr() - 0.5) * 190, v: (i % 2 ? 1 : -1) * (1.6 + rr() * 1.4), ph: rr() * 6 }; fleet.push(m); }
    for (const [x, z, r, k] of [[838, 78, 0.2, 2], [846, 158, 2.9, 2], [880, 108, 0.5, 1], [902, 172, -0.4, 0]]) { const m = add(kinds[k], wood, past); m.position.set(x, WATER_Y - 0.3, z); m.rotation.y = r; } }
  // stone quay of the harbour
  { const q = new Quads(), rr = rng(9); for (let z = 52; z < 190; z += 5) { const x = 905 - 150 * Math.sqrt(Math.max(0, 1 - ((z - 120) / 95) ** 2)); boxInto(q, x - 1, 18.5, z, 7, 4.4, 5.1, 0, 0.95 + rr() * 0.15); } for (let i = 0; i < 46; i++) boxInto(q, 724 + rr() * 24, 21.6, 66 + rr() * 108, 2.4, 1.3, 1.6, rr() * 3, 1.2 + rr() * 0.15); add(q.build(), limestoneMaterial({ tint: [0.66, 0.56, 0.41] }), past); }

  // ---------- town today, villages long ago
  await progress(0.8, 'Building the town of Giza…');
  { const rr = rng(1979), list = []; const cols = [[0.44, 0.34, 0.24], [0.36, 0.235, 0.165], [0.50, 0.41, 0.30], [0.40, 0.30, 0.21], [0.53, 0.45, 0.35], [0.34, 0.26, 0.19]]; const roads = new Set(), cell = 7; const mark = (x, z, r) => { for (let a = -r; a <= r; a += cell) for (let b = -r; b <= r; b += cell) roads.add(Math.floor((x + a) / cell) * 8192 + Math.floor((z + b) / cell)); };
    data.roads.forEach(q => { for (let i = 1; i < q.p.length; i++) { const a = q.p[i - 1], b = q.p[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let s = 0; s <= L; s += 5) mark(a[0] + (b[0] - a[0]) * s / L, a[1] + (b[1] - a[1]) * s / L, q.w / 2 + 1); } });
    const greens = data.green.concat(data.cemetery); const ok = (x, z) => { if (roads.has(Math.floor(x / cell) * 8192 + Math.floor(z / cell))) return false; if (x < 745 + 40 * Math.sin(z / 170) + Math.max(0, 260 - Math.abs(z - 480)) * 0.95 + (z < -250 ? -110 : 0)) return false; return !greens.some(p => inPoly(x, z, p)); };
    const size = low ? 21 : 15, ext = low ? 2300 : 3300; for (let x = 640; x < ext; x += size) for (let z = -2700; z < 2500; z += size) { const px = x + (rr() - 0.5) * 3, pz = z + (rr() - 0.5) * 3; if (!ok(px, pz) || rr() < 0.13 + Math.max(0, x - 2200) / 2600) continue; const y = ground(px, pz); if (y > 27) continue; if (Math.floor(x / size) % 6 === 0 || Math.floor(z / size) % 5 === 0) continue; const fl = 1 + Math.floor(rr() * 3 + rr() * rr() * (x > 1100 ? 6 : 3)); const c = cols[Math.floor(rr() * 6)], k = 0.8 + rr() * 0.35; list.push([px, y, pz, size * (0.72 + rr() * 0.24), fl * 3.1 + 0.8, size * (0.72 + rr() * 0.24), 0.06 + (rr() < 0.2 ? 0.1 : 0), c.map(v => v * k)]); if (high && x < 1500 && rr() < 0.5) list.push([px + 2, y + fl * 3.1 + 0.8, pz - 2, 3.4, 2.4, 3, 0.06, c.map(v => v * k * 0.9)]); }
    now.add(houses(list, houseMaterial(false), high));
    const mud = []; const V = [[770, -330], [1390, -420], [1400, 60], [1330, 700], [820, 560], [1480, 1250], [1010, -1250], [800, -900], [1560, -1500]]; for (const [vx, vz] of V) for (let i = 0; i < 46; i++) { const a = rr() * 6.28, r = Math.sqrt(rr()) * 85, x = vx + Math.cos(a) * r * 0.75, z = vz + Math.sin(a) * r * 1.3; if (oldRiver(x, z) < 16) continue; const y = ground(x, z); if (y > 27) continue; const k = 0.85 + rr() * 0.3; mud.push([x, y, z, 6 + rr() * 6, 3 + (rr() < 0.25 ? 3 : 0) + rr() * 0.8, 6 + rr() * 5, rr() < 0.5 ? 0.1 : 0.2, [0.42 * k, 0.29 * k, 0.185 * k]]); } past.add(houses(mud, houseMaterial(true), high)); }

  // ---------- palms and trees
  await progress(0.86, 'Growing the palm groves…');
  { const rr = rng(5), nowL = [], pastL = [], n1 = low ? 260 : high ? 900 : 600, n2 = low ? 900 : high ? 3400 : 2000; const greens = data.green.filter(p => p.length > 3); let tries = 0;
    const put = (l, x, z) => l.push([x, ground(x, z), z, 9 + rr() * 9, rr()]);
    while (nowL.length < n1 && tries++ < n1 * 40) { let x, z; if (greens.length && rr() < 0.6) { const p = greens[Math.floor(rr() * greens.length)], c = mid(p); x = c[0] + (rr() - 0.5) * 260; z = c[1] + (rr() - 0.5) * 260; if (!inPoly(x, z, p)) continue; } else { const q = data.roads[Math.floor(rr() * data.roads.length)].p, a = q[Math.floor(rr() * q.length)]; x = a[0] + 6 + rr() * 5; z = a[1] + 5 + rr() * 5; if (x < 720) continue; } if (ground(x, z) > 30) continue; put(nowL, x, z); }
    tries = 0; while (pastL.length < n2 && tries++ < n2 * 60) { const z = -2600 + rr() * 4800, side = rr() < 0.55 ? -1 : 1; let x = riverX(z) + side * (158 + Math.pow(rr(), 2.2) * 330); if (rr() < 0.2) x = 720 + rr() * 1500; const d = oldRiver(x, z); if (d < 7 || x < 735) continue; const cl = Math.sin(x * 0.021 + Math.sin(z * 0.013) * 2) * Math.cos(z * 0.019 + x * 0.006); if (cl < 0.05 && rr() < 0.85) continue; if (ground(x, z) > 25 || (x < 800 && z > 20 && z < 230)) continue; put(pastL, x, z); }
    const leaf = (map) => leafMaterial({ map, alphaMap: null, normalMap: null, key: 'palm', sway: 0.05, glow: true }); const focus = VIEWPOINTS.map(v => { const a = v.view.az * Math.PI / 180, e = v.view.el * Math.PI / 180; return [v.view.target[0] + Math.sin(a) * Math.cos(e) * v.view.dist, v.view.target[2] + Math.cos(a) * Math.cos(e) * v.view.dist, low ? 200 : high ? 760 : 480]; });
    now.add(palmGrove(nowL, { leaf, focus, cast: Q.shadows > 0 })); past.add(palmGrove(pastL, { leaf, focus, cast: Q.shadows > 0 }));
    await progress(0.89, 'Mixing leaves…'); const PL = 'assets/shared/plants/', atlas = await foliageAtlas(PL + 'tree-leaves-color.jpg', PL + 'tree-branch-color.jpg', low ? 512 : 1024).catch(() => null); const lm = atlas ? leafMaterial({ map: atlas, alphaMap: null, normalMap: null, key: 'leafcards', glow: true }) : null;
    await progress(0.9, 'Planting trees…'); const grove = (parent, count, seed, accept) => scatterTrees({ add: (o) => { o.children.forEach(m => { const M = new THREE.Matrix4(), S = new THREE.Matrix4().makeScale(0.62, 0.55, 0.62); for (let i = 0; i < m.count; i++) { m.getMatrixAt(i, M); M.multiply(S); m.setMatrixAt(i, M); } m.computeBoundingSphere(); }); parent.add(o); } }, { terrain, center: [1250, -150], radius: 1700, count, tile: 420, material: foliageMaterial(Q), leafMaterial: lm, castShadow: high, detailRadius: high ? 900 : 500, richRadius: 1, detailSpots: [[1290, -640, high ? 420 : 200]], seed, accept });
    grove(past, Math.round((high ? 4200 : low ? 700 : 2200)), 31, (x, z, y) => { const d = oldRiver(x, z); return x > 745 && y < 25 && d > 6 && d < 420 && (d < 60 || Math.sin(x * 0.03) * Math.cos(z * 0.024) > 0.45) && !(x < 800 && z > 10 && z < 240); });
    grove(now, Math.round((high ? 1500 : low ? 250 : 800)), 32, (x, z, y) => y < 28 && data.green.some(p => inPoly(x, z, p))); }

  // ---------- era switch
  setEra = (p) => { eraPast = p; now.visible = !p; past.visible = p; ERA.uPast.value = p ? 1 : 0; ctx.sky.sun.shadow.needsUpdate = true; eraListeners.forEach(f => f(p)); };
  setEra(false);

  // ---------- labels & mini-map
  const lab = (text, sub, x, z, y, maxD, era) => ({ text, sub, p: [x, y, z, maxD], era }); const top = (id, up = 12) => PY[id].y + PY[id].h + up;
  const nile = data.nile[0].reduce((b, q) => Math.abs(q[1]) < 900 && q[0] < b[0] ? q : b, [1e9, 0]);
  const L = [lab('Great Pyramid', 'King Khufu', PY.khufu.x, PY.khufu.z, top('khufu'), 5000), lab('Pyramid of Khafre', '', PY.khafre.x, PY.khafre.z, top('khafre'), 5000), lab('Pyramid of Menkaure', '', PY.menkaure.x, PY.menkaure.z, top('menkaure'), 4000), lab('Great Sphinx', '', 602, 80, 46, 1500), lab('Valley Temple', '', 655, 140, 34, 900), lab('Causeway', '', 400, 66, ground(400, 66) + 8, 800), lab('Wall of the Crow', '', 819, 434, 38, 900), lab('Queens’ Pyramids', '', 454, -261, 84, 900), lab('River Nile today', 'about 9 km away', nile[0] + 400, nile[1], 60, 14000), lab('Khufu branch of the Nile', 'reconstructed', 1130, -260, 40, 2600, 1)];
  const MB = [-900, -950, 1500, 1450], MS = 220, mb = document.createElement('canvas'); mb.width = mb.height = MS; const mg = mb.getContext('2d'), img = mg.createImageData(MS, MS); const toMini = (x, z) => [(x - MB[0]) / (MB[2] - MB[0]), (z - MB[1]) / (MB[3] - MB[1])];
  for (let j = 0; j < MS; j++) for (let i = 0; i < MS; i++) { const s = (MB[2] - MB[0]) / MS, x = MB[0] + (i + 0.5) * s, z = MB[1] + (j + 0.5) * s, h = ground(x, z); let l = 0.72 - ((ground(x + s, z) - ground(x - s, z)) + (ground(x, z + s) - ground(x, z - s))) / (2 * s) * 1.1; l = Math.max(0.25, Math.min(1.25, l)); const v = x > 660 && h < 26 ? 1 : 0, k = (j * MS + i) * 4; img.data[k] = (v ? 58 : 150) * l; img.data[k + 1] = (v ? 84 : 118) * l; img.data[k + 2] = (v ? 46 : 74) * l; img.data[k + 3] = 255; } mg.putImageData(img, 0, 0);
  for (const p of data.pyramids) { const [a, b] = toMini(p.x - p.base / 2, p.z - p.base / 2), w = p.base / (MB[2] - MB[0]) * MS, X = a * MS, Y = b * MS; mg.fillStyle = '#f0d596'; mg.fillRect(X, Y, w, w); mg.strokeStyle = 'rgba(70,45,15,.8)'; mg.lineWidth = 0.8; mg.strokeRect(X, Y, w, w); mg.beginPath(); mg.moveTo(X, Y); mg.lineTo(X + w, Y + w); mg.moveTo(X + w, Y); mg.lineTo(X, Y + w); mg.stroke(); }
  { const [a, b] = toMini(552, 70); mg.fillStyle = '#fff3cf'; mg.fillRect(a * MS, b * MS, 7, 2.4); }

  // ---------- tasks & discoveries
  const inP = (x, z, id, m = 6) => Math.max(Math.abs(x - PY[id].x), Math.abs(z - PY[id].z)) < PY[id].base / 2 + m; const near2 = (a, p, r) => Math.hypot(a.x - p.x, a.z - p.z) < r; const NAMES = { khufu: 'Khufu', khafre: 'Khafre', menkaure: 'Menkaure' };
  ctx.cfg.tasks = [
    { id: 'pyramids', type: 'trace', kind: 'Read a map', title: 'Mark the three great pyramids', parts: ['Khufu', 'Khafre', 'Menkaure'],
      prompt: 'Find the pyramids of Khufu, Khafre and Menkaure. Click each one. Notice the line they make across the plateau.', short: 'Click all three great pyramids.', miss: 'That is not one of the three great pyramids. ', again: (p) => `You already marked ${p}’s pyramid. Find another one.`, hit: (p) => `Yes, that is ${p}’s pyramid.`,
      hint: 'Khufu’s is the farthest north. Khafre’s has smooth stones at the top. Menkaure’s is the smallest of the three, in the southwest.', view: { target: [-20, 60, 20], dist: 1500, az: 25, el: 52 },
      check: (x, z) => { for (const id in NAMES) if (inP(x, z, id)) return NAMES[id]; return null; },
      explain: 'The three pyramids step from northeast to southwest along the solid limestone plateau. Rock this strong could hold up millions of tonnes of stone.' },
    { id: 'compare', type: 'compare', kind: 'Compare two heights', title: 'Which pyramid stands on higher ground?', prompt: 'Visit the foot of Khufu’s pyramid and the foot of Khafre’s pyramid. Use the Ground readout at the top of the screen to compare the land under them.',
      short: 'Get close to both pyramids, then choose.', hint: 'Viewpoint 2 is beside Khufu’s pyramid. Viewpoint 3 is beside Khafre’s. Zoom in and read the Ground number at each.', lockedNote: 'Get close to both pyramids first (zoom in near each one).', choices: ['Khufu’s pyramid', 'Khafre’s pyramid', 'They are the same'],
      track: (ex, tg, cam) => { const s = ex.progress = ex.progress || {}, c = s.compare = s.compare || {}; if (near2(cam, PY.khufu, 330)) c.a = 1; if (near2(cam, PY.khafre, 330)) c.b = 1; }, ready: (ex) => !!(ex.progress && ex.progress.compare && ex.progress.compare.a && ex.progress.compare.b), answer: () => 1, wrong: 'Check the Ground number at the foot of each pyramid again.',
      explain: `In this model the ground is about ${PY.khufu.y} m above sea level at Khufu’s pyramid and about ${PY.khafre.y} m at Khafre’s. Those 10 m make Khafre’s pyramid look taller, even though Khufu’s is bigger.` },
    { id: 'find', type: 'find', kind: 'Find the evidence', title: 'Find the last smooth casing stones', at: [PY.khafre.x, PY.khafre.z], radius: 36, prompt: 'One pyramid still wears part of its smooth outer skin. Click the smooth stones.', short: 'Click the smooth stones, not the rough blocks.', hint: 'Look near the very top of the middle pyramid. Viewpoint 3 flies right beside it.',
      explain: 'These casing stones are evidence. They tell us that the rough, stepped sides we see today are the inside of the pyramid, not its original surface.', onStart: () => setEra(false) },
  ];
  ctx.cfg.discoveries = [
    { id: 'ship', title: 'A ship in a pit', at: [404, -293], radius: 30, hint: 'A king might need a boat after death, or so the Egyptians believed. Look for long, narrow pits on the east and south sides of the Great Pyramid… start with the ones on the east.', text: 'Boat-shaped pits were cut into the rock beside the pyramids. In 1954 Kamal el-Mallakh found a sealed pit nearby with a wooden ship inside, taken apart in pieces. Rebuilt, it is 43.4 m long. It is now in the Grand Egyptian Museum. (Encyclopedia)' },
    { id: 'stela', title: 'The stone between the paws', at: [612, 80], radius: 5, hint: 'Something tall and flat stands in a very safe place, guarded by two giant paws.', text: 'A granite slab stands between the Sphinx’s front paws. It is called the Dream Stela, and King Thutmose IV set it up more than a thousand years after the pyramids were built. (Encyclopedia)' },
  ];
  Object.assign(ctx.cfg, { objective: OBJECTIVE, summary: SUMMARY, vocab: VOCAB, related: RELATED, guide: GUIDE, editorialHref: '../../editorial.html', maxPhotos: 6 });
  ctx.cfg.onViewpoint = (i) => setEra(!!VIEWPOINTS[i].past);
  const lodP = (cam) => { for (const m of pyrMeshes) { if (!m.nearM) continue; const d = Math.hypot(Math.max(0, Math.abs(cam.position.x - m.p.x) - m.p.base / 2), Math.max(0, Math.abs(cam.position.z - m.p.z) - m.p.base / 2)); const v = d < (high ? 900 : 300); if (v !== m.nearM.visible) { m.nearM.visible = v; m.farM.visible = !v; } } };
  const haze = ATMOS.uHazeDensity.value;
  ctx.world = {
    ground, bounds: [-3600, -3600, 3600, 3600], miniBase: mb, toMini, labels: L.map(l => ({ text: l.text, sub: l.sub })), labelPoints: L.map(l => l.p), terrain, pickables,
    pick: null, soundMix: (cam) => ({ forest: cam.position.x > 700 || eraPast ? 0.6 : 0.1, river: eraPast ? Math.max(0, 1 - Math.max(0, oldRiver(cam.position.x, cam.position.z)) / 260) * Math.max(0, 1 - (cam.position.y - 20) / 220) * 0.6 : 0 }), setMist: (on) => { ATMOS.uHazeDensity.value = on ? haze : haze * 0.15; },
    update(dt, t, cam) { terrain.update(cam, 2); lodP(cam); if (past.visible) for (const b of fleet) { const u = b.userData; u.z += u.v * dt; if (u.z > 1900) u.z = -1700; if (u.z < -1700) u.z = 1900; const x = riverX(u.z) + u.off, dx = riverX(u.z + 5) - riverX(u.z); b.position.set(x, WATER_Y - 0.35 + Math.sin(t * 0.9 + u.ph) * 0.12, u.z); b.rotation.set(Math.sin(t * 0.7 + u.ph) * 0.02, Math.atan2(-5 * Math.sign(u.v), dx * Math.sign(u.v)), 0); } },
  };
  eraListeners.push((p) => L.forEach((l) => { if (l.era != null) l.p[3] = p ? 2600 : 0.01; else if (l.text === 'River Nile today') l.p[3] = p ? 0.01 : 14000; })); setEra(false);
  const v0 = VIEWPOINTS[0].view; ctx.camera.position.set(v0.target[0] + 700, 205, v0.target[2] + 500); terrain.update(ctx.camera, 999);
  await progress(0.93, 'Loading sand and stone textures…'); await texReady; await progress(0.95, 'Almost ready…');
}

function onReady({ stage }) {
  const css = document.createElement('style'); css.textContent = '.dx-era{display:inline-flex;margin-top:8px;padding:3px;border-radius:999px;background:rgba(9,22,16,.86);border:1px solid rgba(233,196,111,.5)}.dx-era button{min-height:36px;padding:0 15px;border:0;border-radius:999px;background:none;color:#f3e6bf;font:600 13.5px/1 system-ui,sans-serif;cursor:pointer}.dx-era button[aria-pressed=true]{background:linear-gradient(180deg,#f3d98f,#d2a64a);color:#1b2a1e}.dx-era button:focus-visible{outline:3px solid #fff3cf;outline-offset:2px}'; document.head.appendChild(css);
  const box = document.createElement('div'); box.className = 'dx-era'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Choose a time in history'); box.innerHTML = '<button type="button" data-e="0">Today</button><button type="button" data-e="1">Long ago (about 2500 BC)</button>'; stage.querySelector('.dx-title').appendChild(box);
  const sync = (p) => box.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String((b.dataset.e === '1') === p))); eraListeners.push(sync); sync(eraPast); box.querySelectorAll('button').forEach(b => b.addEventListener('click', () => setEra(b.dataset.e === '1')));
}
function fallback(stage, message) {
  stage.classList.add('dx-fallback');
  stage.innerHTML = `<div class="dx-fb"><div class="dx-fb-head"><small>World Explorer · Destination</small><h1>The Pyramids of Giza, Egypt</h1><p class="dx-fb-msg" role="alert">${esc(message)}</p>
    <a class="dx-btn" href="../index.html?place=egypt">Back to the globe</a></div>
    <ol class="dx-fb-list">${VIEWPOINTS.map((v, i) => `<li><article><small>Viewpoint ${i + 1} · ${esc(v.kicker)}</small><h2>${esc(v.name)}</h2>${v.body.map(p => `<p>${esc(p)}</p>`).join('')}
      <p class="dx-src">Sources: ${v.sources.map(s => `<a href="${esc(SOURCES[s].url)}" target="_blank" rel="noopener">${esc(SOURCES[s].short)}</a>`).join(' · ')}</p></article></li>`).join('')}</ol></div>`;
}
startDestination({
  id: 'giza', title: 'Pyramids of Giza', kicker: 'World Explorer · Destination', subtitle: 'Giza Plateau and the Nile valley, Egypt', introLine: 'Three kings, millions of blocks, and a river that moved away',
  canvasLabel: '3D view of the Giza pyramids. Drag to look around, scroll to zoom, or use the viewpoint buttons.', backHref: '../index.html?place=egypt', passportHref: '../../passport/index.html#passport-map',
  lat: 29.976, day: 345, startHour: 7.6, golden: 1, exposure: 1.0, viewpoints: VIEWPOINTS, quiz: QUIZ, sources: SOURCES, award: AWARD, mistLabel: 'Desert haze', realLabel: REAL_LABEL,
  soundWords: { start: 'A dry wind blows across the plateau.', bird: 'Birds call from the palm trees.', river: 'Water laps against the riverbank.' },
  credits: 'Terrain: Mapzen/Tilezen Terrain Tiles (SRTM and other public data). Layout and today’s Nile: © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors (ODbL). Textures: Poly Haven (CC0). Old river arm: our reconstruction. 3D: three.js (MIT).',
  timePresets: [{ hour: 7.15, label: 'Dawn', icon: 'dawn' }, { hour: 12.0, label: 'Midday', icon: 'sun' }, { hour: 16.4, label: 'Golden hour', icon: 'gold' }], home: VIEWPOINTS[0].view,
  intro: [{ pos: [3300, 620, -1500], look: [500, 60, -100], t: 0 }, { pos: [2000, 330, -900], look: [300, 80, -100], t: 5 }, { pos: [900, 210, -620], look: [150, 100, -150], t: 10 }, { pos: [160, 270, -760], look: [40, 110, -60], t: 15 }, { pos: [-520, 260, -60], look: [120, 90, 40], t: 20 }, { pos: [240, 190, 640], look: [160, 80, 60], t: 25 }, { pos: [1010, 205, 560], look: [60, 78, 20], t: 30 }],
  build, fallback, onReady,
});
