// Machu Picchu destination: real terrain + OpenStreetMap layout -> procedural citadel.
import * as THREE from '../lib/three.module.min.js';
import { startDestination } from './engine/app.js?v=56';
import { loadHeightPNG, HeightField, Terrain } from './engine/terrain.js?v=56';
import { terrainMaterial, masonryMaterial, thatchMaterial, foliageMaterial, waterMaterial, leafMaterial } from './engine/materials.js?v=56';
import { WallBuilder, blockGeometry, boulderGeometry, stoneMaterial, blockCourses, instanceBlocks, thatchRoof, carvedStone } from './engine/masonry.js?v=56';
import { FittedBuilder, fittedStoneMaterial } from './engine/stonework.js?v=56';
import { scatterTrees } from './engine/vegetation.js?v=56';
import { foliageAtlas } from './engine/foliage-atlas.js?v=56';
import { loadGLTFVariants, scatterPlants } from './engine/plants.js?v=56';
import { River } from './engine/water.js?v=56';
import { Mist, Puffs, heightTexture } from './engine/clouds.js?v=56';
import { patchMaterial } from './engine/shaders.js?v=56';
import { SOURCES, VIEWPOINTS, QUIZ, view, OBJECTIVE, SUMMARY, VOCAB, RELATED, REAL_LABEL, GUIDE } from './machu-picchu.data.js?v=56';
import { esc } from './engine/hud.js?v=56';
import { loadSurfaces } from './engine/surfaces.js?v=56';

const A = 'assets/machu-picchu/';
const AWARD = (window.DESTINATION_AWARDS || []).find(a => a.id === 'destination.machu-picchu') || {
  id: 'destination.machu-picchu', dept: 'destination', kind: 'stamp', title: 'Machu Picchu', place: 'Peru', icon: 'mountain', shape: 'hex', lat: -13.1633, lon: -72.545,
  how: 'Complete the 3 field tasks in the 3D Machu Picchu destination, then pass the 3-question check.', href: 'history/world-explorer/destinations/machu-picchu.html' };

function rng(seed) { let s = seed >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function inPoly(x, z, p) { let c = false; for (let a = 0, b = p.length - 1; a < p.length; b = a++) { if (((p[a][1] > z) !== (p[b][1] > z)) && (x < (p[b][0] - p[a][0]) * (z - p[a][1]) / (p[b][1] - p[a][1]) + p[a][0])) c = !c; } return c; }
function centroid(p) { let x = 0, z = 0; p.forEach(q => { x += q[0]; z += q[1]; }); return [x / p.length, z / p.length]; }
function distToPoly(x, z, p) { let best = 1e9; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const a = p[j], b = p[i]; const dx = b[0] - a[0], dz = b[1] - a[1]; const L2 = dx * dx + dz * dz || 1; let t = ((x - a[0]) * dx + (z - a[1]) * dz) / L2; t = Math.max(0, Math.min(1, t)); best = Math.min(best, Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t)); } return best; }

async function build(ctx) {
  const { scene, quality: Q, progress, renderer } = ctx;
  // photo textures (Poly Haven, CC0) load in parallel; smaller maps on Low
  const TX = 'assets/shared/' + (Q.level === 'low' ? 'tex-512/' : 'tex/'), TA = 'assets/shared/tex/';
  const tex = (id, size, arm = false, nrm = true) => ({ alb: TX + id + '-color.jpg', nrm: nrm ? TX + id + '-normal.jpg' : null, arm: arm ? TA + id + '-arm.jpg' : null, size });
  const texReady = loadSurfaces({ grass: tex('leafy_grass', 2), path: tex('grass_path_2', 1, false, false), forest: tex('forest_ground_04', 3.15, false, false), cliff: tex('rock_face_03', 2.7),
    rubble: tex('castle_wall_slates', 2.5, true), fitted: tex('mossy_rock', 3, true), thatch: tex('thatch_roof_angled', 0.54) }, renderer);
  const data = await (await fetch(A + 'site.json?v=6')).json(); await progress(0.12, 'Loading real elevation data…');
  const [nImg, fImg, sImg] = await Promise.all([loadHeightPNG(A + data.near.file), loadHeightPNG(A + data.far.file), loadHeightPNG(A + data.site.file + '?v=6')]);
  await progress(0.3, 'Shaping the mountains…');
  const near = new HeightField(nImg, data.near.x0, data.near.z0, data.near.step);
  const far = new HeightField(fImg, data.far.x0, data.far.z0, data.far.step);
  const site = new HeightField(sImg, data.site.x0, data.site.z0, data.site.step);
  const river = new River(data.river, (x, z) => near.bicubic(x, z), { width: 34 });

  // ---------- site mask (lawns / paths / floors) ----------
  const MR = 0.5, mw = Math.round((site.w - 1) / MR), md = Math.round((site.h - 1) / MR);
  const mc = document.createElement('canvas'); mc.width = mw; mc.height = md; const g = mc.getContext('2d');
  const tx = (p) => [(p[0] - site.x0) / MR, (p[1] - site.z0) / MR];
  const fillPoly = (p, style) => { g.beginPath(); p.forEach((q, i) => { const [a, b] = tx(q); i ? g.lineTo(a, b) : g.moveTo(a, b); }); g.closePath(); g.fillStyle = style; g.fill(); };
  g.fillStyle = '#000'; g.fillRect(0, 0, mw, md);
  g.globalCompositeOperation = 'lighter';
  g.filter = 'blur(6px)'; fillPoly(data.citadel, 'rgb(200,0,0)'); g.filter = 'none';
  // skip mapped lawns far down the mountainside: they would show as hard-edged patches on the forest slope
  const cc = centroid(data.citadel); data.grass.filter(p => { const c = centroid(p); return Math.hypot(c[0] - cc[0], c[1] - cc[1]) < 210; }).forEach(p => fillPoly(p, 'rgb(255,0,0)'));
  // terraces: lawn on every tread (retaining wall buffer)
  g.lineCap = 'round'; g.lineJoin = 'round';
  g.strokeStyle = 'rgb(255,0,0)'; g.lineWidth = 9 / MR; data.retain.forEach(l => { g.beginPath(); l.forEach((q, i) => { const [a, b] = tx(q); i ? g.lineTo(a, b) : g.moveTo(a, b); }); g.stroke(); });
  g.globalCompositeOperation = 'source-over';
  data.buildings.forEach(b => { g.save(); g.globalCompositeOperation = 'lighter'; fillPoly(b.p, 'rgb(0,0,150)'); g.restore(); });
  g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgb(0,230,0)'; g.lineWidth = 1.7 / MR;
  data.paths.forEach(pp => { g.beginPath(); pp.p.forEach((q, i) => { const [a, b] = tx(q); i ? g.lineTo(a, b) : g.moveTo(a, b); }); g.stroke(); });
  g.lineWidth = 5.5 / MR; data.roads.forEach(l => { g.beginPath(); l.forEach((q, i) => { const [a, b] = tx(q); i ? g.lineTo(a, b) : g.moveTo(a, b); }); g.stroke(); });
  const maskTex = new THREE.CanvasTexture(mc); maskTex.colorSpace = THREE.NoColorSpace; maskTex.flipY = false; maskTex.anisotropy = 4;
  const maskData = g.getImageData(0, 0, mw, md).data;
  const maskAt = (x, z) => { const i = Math.round((x - site.x0) / MR), j = Math.round((z - site.z0) / MR); if (i < 0 || j < 0 || i >= mw || j >= md) return [0, 0, 0]; const k = (j * mw + i) * 4; return [maskData[k] / 255, maskData[k + 1] / 255, maskData[k + 2] / 255]; };

  // ---------- terrain ----------
  await progress(0.4, 'Building the terrain…');
  const tMat = terrainMaterial({ quality: Q, mask: { tex: maskTex, x0: site.x0, z0: site.z0, w: (site.w - 1), d: (site.h - 1) }, snowLine: 4950, punaLine: 3750 });
  const farMat = terrainMaterial({ quality: { level: 'low' }, snowLine: 4950, punaLine: 3750 });
  const terrain = new Terrain({ near, far, site, material: tMat, farMaterial: farMat, chunkPx: 64, siteRes: Q.siteRes, snap: { lines: data.retain, half: 0.24 }, lodDist: Q.lod, detail: Q.detail, maxLod0: Q.lod0,
    carve: (x, z, h) => river.carve(x, z, h) });
  scene.add(terrain.group);
  const ground = (x, z) => terrain.heightAt(x, z);

  // ---------- river, road ----------
  scene.add(river.mesh(waterMaterial()));
  // Hiram Bingham road: a pale ribbon draped on the ground (outside the site the mask cannot show it)
  {
    const pos = [], idx = []; const W = 3.2;
    data.roads.forEach(l => { const base = pos.length / 3; for (let i = 0; i < l.length; i++) { const a = l[Math.max(0, i - 1)], b = l[Math.min(l.length - 1, i + 1)]; let dx = b[0] - a[0], dz = b[1] - a[1]; const L = Math.hypot(dx, dz) || 1; dx /= L; dz /= L;
      for (const s of [-1, 1]) { const x = l[i][0] - dz * s * W, z = l[i][1] + dx * s * W; pos.push(x, ground(x, z) + 0.35, z); } if (i) { const k = base + i * 2; idx.push(k - 2, k, k - 1, k - 1, k, k + 1); } } });
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, patchMaterial(new THREE.MeshStandardMaterial({ color: 0x6e6352, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -2 }))); m.receiveShadow = true; scene.add(m);
  }

  // ---------- ruins ----------
  await progress(0.55, 'Laying the stone walls…');
  const P = data.poi; const special = ['Temple of the Sun', 'Temple of the Three Windows', 'Principal Temple'].map(n => P[n]);
  const fineZone = [P['Sacred Plaza'], P['Royal Palace'], P['Temple of the Sun'], P['Principal Temple'], P['Intihuantana']];
  const R = rng(1450);
  const wb = new WallBuilder();
  data.retain.forEach(l => wb.polyline(l, 0.55, -1));
  data.walls.forEach(l => wb.polyline(l, 0.8, 0));
  const thatchList = []; const capBlocks = [];
  // pick reconstructed thatched houses: the Guardhouse + rectangular houses on the upper farming terraces
  const rects = data.buildings.filter(b => b.p.length === 4);
  const agri = rects.filter(b => { const c = centroid(b.p); return c[1] > 165 && !b.thatch; }).sort((a, b) => centroid(b.p)[1] - centroid(a.p)[1]).slice(0, 7);
  agri.forEach(b => { b.thatch = true; });
  for (const b of data.buildings) {
    const c = centroid(b.p);
    if (special.some(s => Math.hypot(s[0] - c[0], s[1] - c[1]) < 7)) continue;
    const fine = fineZone.some(s => Math.hypot(s[0] - c[0], s[1] - c[1]) < 26) ? 1 : 0;
    const p = b.p; const n = p.length; const base = b.f - 0.25;
    const hgt = b.thatch ? 2.7 : 2.2 + R() * 1.3;
    // ridge along the long side; gables on the short sides of rectangles
    const e = p.map((q, i) => Math.hypot(p[(i + 1) % n][0] - q[0], p[(i + 1) % n][1] - q[1]));
    const longSide = n === 4 ? (e[0] + e[2] >= e[1] + e[3] ? 0 : 1) : -1;
    const gabled = n === 4 && (b.thatch || R() < 0.6);
    const doorSide = longSide >= 0 ? longSide + (R() < 0.5 ? 0 : 2) : 0;
    for (let i = 0; i < n; i++) {
      const a = p[i], bb = p[(i + 1) % n]; const L = e[i];
      const ops = (i === doorSide && L > 3.2) ? [{ u0: L / 2 - 0.55, u1: L / 2 + 0.55, sill: 0, lintel: 1.95, taper: 0.12 }] : [];
      // a few trapezoid windows/niches on long walls of fine buildings
      if (fine && i !== doorSide && L > 5 && R() < 0.6) ops.push({ u0: L * 0.3 - 0.3, u1: L * 0.3 + 0.3, sill: 1.0, lintel: 1.75, taper: 0.07 }, { u0: L * 0.7 - 0.3, u1: L * 0.7 + 0.3, sill: 1.0, lintel: 1.75, taper: 0.07 });
      wb.segment(a, bb, base, base, base + hgt, base + hgt, fine ? 0.85 : 0.75, fine, ops);
      if (gabled && (i % 2) !== longSide) { const w = L; wb.gable(a, bb, base + hgt, base + hgt + w * 0.55, fine ? 0.85 : 0.75, fine); }
      else if (false) { // ragged tops: a few loose blocks
        for (let u = 0.3; u < L - 0.3; u += 0.65 + R() * 0.4) { if (R() < 0.45) continue; const t = u / L; capBlocks.push({ x: a[0] + (bb[0] - a[0]) * t, y: base + hgt + 0.15, z: a[1] + (bb[1] - a[1]) * t, ry: -Math.atan2(bb[1] - a[1], bb[0] - a[0]), sx: 0.5 + R() * 0.4, sy: 0.3 + R() * 0.15, sz: 0.6, c: 0.85 + R() * 0.25 }); }
      }
    }
    if (b.thatch && n === 4) thatchList.push({ rect: p, top: base + hgt });
  }
  const masonry = masonryMaterial(Q); const wallMesh = new THREE.Mesh(wb.build(), masonry); wallMesh.castShadow = Q.shadows > 0; wallMesh.receiveShadow = true; scene.add(wallMesh);
  const sMat = stoneMaterial(); const bGeo = blockGeometry(Q.level === 'low' ? 1 : 2);
  if (capBlocks.length) scene.add(instanceBlocks(capBlocks, bGeo, sMat, { cast: false }));
  // thatched roofs
  const thMat = thatchMaterial();
  thatchList.forEach(t => { const r = thatchRoof(t.rect, t.top, { pitch: 55 }); const m = new THREE.Mesh(r.geo, thMat); m.castShadow = Q.shadows > 0; m.receiveShadow = true; scene.add(m); });

  // --- showpieces built from individual cut blocks
  const blocks = []; const fb = new FittedBuilder();
  // fitted walls always reach the ground: extend the lowest course down to the lowest ground under the wall
  const fwall = (o) => { let m = 1e9; for (let u = 0; u <= o.L; u += 0.4) { const p = o.path(u); m = Math.min(m, ground(p.x, p.z)); } const yb = Math.min(o.y0, m - 0.3), dh = o.y0 - yb;
    fb.wall({ ...o, y0: yb, height: o.height + dh, rows: dh > 0.25 ? [Math.min(1.1, dh + 0.2), ...o.rows] : o.rows, openings: (o.openings || []).map(q => ({ ...q, sill: (q.sill || 0) + dh, lintel: q.lintel + dh })) }); };
  // Temple of the Sun: D-shaped tower on a carved boulder, curved side facing east/south-east
  {
    const [cx, cz] = P['Temple of the Sun']; const y0 = site.bilinear(cx, cz) + 1.4, rad = 5.4, a0 = -1.9, a1 = 1.9;
    const path = (u) => { const a = a0 + (a1 - a0) * u / (rad * (a1 - a0)); return { x: cx + Math.cos(a) * rad, z: cz + Math.sin(a) * rad, angle: a + Math.PI / 2 }; };
    const L = rad * (a1 - a0);
    fwall({ path, L, y0, height: 3.3, thick: 0.95, rows: [0.46, 0.41, 0.37, 0.33], openings: [{ u0: L * 0.5 - 0.36, u1: L * 0.5 + 0.36, sill: 1.15, lintel: 2.05, taper: 0.1 }, { u0: L * 0.7 - 0.34, u1: L * 0.7 + 0.34, sill: 1.15, lintel: 2.05, taper: 0.1 }], seed: 11, batter: 0.05, minLen: 0.5, maxLen: 1.25 });
    // straight back wall (west)
    const pA = path(0), pB = path(L); const dx = pB.x - pA.x, dz = pB.z - pA.z, LL = Math.hypot(dx, dz);
    fwall({ path: (u) => ({ x: pA.x + dx * u / LL, z: pA.z + dz * u / LL, angle: Math.atan2(dz, dx) }), L: LL, y0, height: 3.3, thick: 0.9, rows: [0.46, 0.41, 0.37], openings: [{ u0: LL / 2 - 0.55, u1: LL / 2 + 0.55, sill: 0, lintel: 2.1, taper: 0.14 }], seed: 12, batter: 0.05 });
    const rock = new THREE.Mesh(boulderGeometry(7, Q.level === 'low' ? 1 : 3), sMat); rock.scale.set(5.6, 2.2, 4.6); rock.position.set(cx - 0.6, y0 - 1.0, cz); rock.castShadow = rock.receiveShadow = true; scene.add(rock);
    const plat = new THREE.Mesh(boulderGeometry(9, 2), sMat); plat.scale.set(2.2, 0.9, 1.6); plat.position.set(cx + 0.5, y0 + 0.4, cz); scene.add(plat);
  }
  let twCenter = null;
  // Temple of the Three Windows: window wall on the east side of the Sacred Plaza
  const axisNear = (x, z) => { let best = null, bd = 1e9; for (const b of rects) { const c = centroid(b.p); const d = Math.hypot(c[0] - x, c[1] - z); if (d < bd) { bd = d; best = b; } } const p = best.p; const e0 = Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]), e1 = Math.hypot(p[2][0] - p[1][0], p[2][1] - p[1][1]); const [a, b] = e0 > e1 ? [p[0], p[1]] : [p[1], p[2]]; return Math.atan2(b[1] - a[1], b[0] - a[0]); };
  {
    const [cx, cz] = P['Temple of the Three Windows']; const sp = P['Sacred Plaza'];
    let ang = axisNear(cx, cz); let nx = -Math.sin(ang), nz = Math.cos(ang); if ((cx - sp[0]) * nx + (cz - sp[1]) * nz < 0) { nx = -nx; nz = -nz; }
    const y0 = site.bilinear(sp[0], sp[1]); const L = 10.6; const ox = cx + nx * 1.5 - Math.cos(ang) * L / 2, oz = cz + nz * 1.5 - Math.sin(ang) * L / 2;
    twCenter = [ox + Math.cos(ang) * L / 2, oz + Math.sin(ang) * L / 2];
    const ops = [0.22, 0.5, 0.78].map(t => ({ u0: L * t - 0.66, u1: L * t + 0.66, sill: 0.95, lintel: 2.4, taper: 0.2 }));
    fwall({ path: (u) => ({ x: ox + Math.cos(ang) * u, z: oz + Math.sin(ang) * u, angle: ang }), L, y0, height: 3.4, thick: 1.0, rows: [0.7, 0.55, 0.47, 0.42, 0.38], openings: ops, seed: 21, batter: 0.04, minLen: 0.6, maxLen: 2.0 });
    // side walls running back toward the plaza
    for (const end of [0, L]) { const sx = ox + Math.cos(ang) * end, sz = oz + Math.sin(ang) * end; const a2 = Math.atan2(-nz, -nx);
      fwall({ path: (u) => ({ x: sx - nx * u, z: sz - nz * u, angle: a2 }), L: 4.6, y0, height: 3.2, thick: 0.9, rows: [0.55, 0.46, 0.4], seed: 22 + end, batter: 0.04 }); }
    // Main Temple: three fine walls open toward the plaza
    const [mx, mz] = P['Principal Temple']; let ang2 = axisNear(mx, mz);
    let fx = -Math.sin(ang2), fz = Math.cos(ang2); if ((sp[0] - mx) * fx + (sp[1] - mz) * fz > 0) { fx = -fx; fz = -fz; }
    const W2 = 11, D2 = 7.5; const c0 = [mx - Math.cos(ang2) * W2 / 2 + fx * D2 / 2, mz - Math.sin(ang2) * W2 / 2 + fz * D2 / 2];
    const c1 = [c0[0] + Math.cos(ang2) * W2, c0[1] + Math.sin(ang2) * W2]; const yb = site.bilinear(mx, mz) - 0.2;
    const lineP = (a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], LL = Math.hypot(dx, dz); return { L: LL, path: (u) => ({ x: a[0] + dx * u / LL, z: a[1] + dz * u / LL, angle: Math.atan2(dz, dx) }) }; };
    const wA = lineP([c0[0] - fx * D2, c0[1] - fz * D2], c0), wB = lineP(c0, c1), wC = lineP(c1, [c1[0] - fx * D2, c1[1] - fz * D2]);
    fwall({ ...wA, y0: yb, height: 3.5, thick: 1.1, rows: [0.95, 0.7, 0.55, 0.48, 0.42], seed: 31, batter: 0.04, minLen: 0.7, maxLen: 2.4 });
    fwall({ ...wB, y0: yb, height: 3.6, thick: 1.2, rows: [1.1, 0.75, 0.58, 0.5, 0.44], seed: 32, batter: 0.04, minLen: 0.8, maxLen: 2.8 });
    fwall({ ...wC, y0: yb, height: 3.2, thick: 1.1, rows: [0.95, 0.7, 0.55, 0.48], seed: 33, batter: 0.04, minLen: 0.7, maxLen: 2.4 });
    blocks.push({ x: mx + fx * 1.5, y: yb + 0.45, z: mz + fz * 1.5, ry: -ang2, sx: 4.2, sy: 0.9, sz: 1.3, c: 1.0 }); // altar stone
  }
  // Intihuatana: carved granite outcrop with its upright corner post
  {
    const [x, z] = P['Intihuantana']; const y = site.bilinear(x, z);
    const inti = new THREE.Mesh(carvedStone([
      { p: [[-2.5, -0.9], [-2.1, 1.0], [-0.9, 1.75], [0.9, 1.6], [2.3, 0.9], [2.6, -0.5], [1.5, -1.6], [-0.4, -1.8]], y0: -0.9, y1: 0.42, taper: 0.1, bevel: 0.16, tx: 0.03, tz: -0.02 },   // living rock
      { p: [[-1.75, -0.7], [-1.6, 0.8], [-0.3, 1.15], [1.35, 0.85], [1.6, -0.35], [0.5, -1.1]], y0: 0.3, y1: 0.86, taper: 0.07, bevel: 0.09, tz: 0.02 },                                    // lower bench
      { p: [[1.3, -0.3], [1.25, 0.6], [2.0, 0.55], [2.05, -0.3]], y0: 0.3, y1: 0.66, taper: 0.06 },                                                                                         // side step
      { p: [[-1.1, -0.55], [-1.0, 0.55], [0.55, 0.7], [0.8, -0.5]], y0: 0.8, y1: 1.12, taper: 0.06, bevel: 0.07, tx: 0.03 },                                                                 // upper bench
      { p: [[-0.42, -0.36], [-0.4, 0.3], [0.24, 0.36], [0.3, -0.3]], y0: 1.06, y1: 2.02, taper: 0.2, dx: 0.08, dz: -0.05, bevel: 0.05, tx: 0.16, tz: 0.05 },                               // upright post
    ]), sMat);
    inti.position.set(x, y, z); inti.rotation.y = 0.5; inti.castShadow = inti.receiveShadow = true; scene.add(inti);
  }
  // Sacred Rock, granite quarry boulders and the Condor rock
  {
    const [x, z] = P['Roca Sagrada']; const y = site.bilinear(x, z);
    const slab = new THREE.Mesh(boulderGeometry(41, 3), sMat); slab.scale.set(3.8, 3.2, 0.9); slab.rotation.y = 0.9; slab.position.set(x, y + 1.6, z); slab.castShadow = slab.receiveShadow = true; scene.add(slab);
    const [qx, qz] = P['Caos Granatico']; const qgeo = boulderGeometry(5, Q.level === 'low' ? 1 : 2); const rr = rng(77); const list = [];
    for (let i = 0; i < (Q.level === 'low' ? 18 : 45); i++) { const a = rr() * 6.28, d = rr() * 16; const bx = qx + Math.cos(a) * d, bz = qz + Math.sin(a) * d; const s = 0.4 + rr() * rr() * 2.4; list.push({ x: bx, y: ground(bx, bz) + s * 0.3, z: bz, ry: rr() * 6, rx: rr() * 0.4, sx: s * (1 + rr() * 0.6), sy: s * 0.8, sz: s, c: 0.9 + rr() * 0.2 }); }
    scene.add(instanceBlocks(list, qgeo, sMat));
    const [cx, cz] = P['Temple of the Condor']; const cr = new THREE.Mesh(boulderGeometry(53, 2), sMat); cr.scale.set(3.2, 1.2, 2.2); cr.position.set(cx, ground(cx, cz) + 0.6, cz); cr.castShadow = true; scene.add(cr);
  }
  const blockMesh = instanceBlocks(blocks, bGeo, sMat, { cast: Q.shadows > 0 }); scene.add(blockMesh);
  const fittedMesh = new THREE.Mesh(fb.build(), fittedStoneMaterial()); fittedMesh.castShadow = Q.shadows > 0; fittedMesh.receiveShadow = true; scene.add(fittedMesh);

  // ---------- forest ----------
  await progress(0.7, 'Growing the cloud forest…');
  const cit = data.citadel;
  const PL = 'assets/shared/plants/', tl = new THREE.TextureLoader();
  const ltex = (f, srgb) => new Promise(res => tl.load(PL + f, t => { if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; res(t); }, undefined, () => res(null)));
  const atlas = await foliageAtlas(PL + 'tree-leaves-color.jpg', PL + 'tree-branch-color.jpg', Q.level === 'low' ? 512 : 1024).catch(() => null);
  const leafMat = atlas ? leafMaterial({ map: atlas, alphaMap: null, normalMap: null, key: 'leafcards', glow: true }) : null;
  const tree = scatterTrees(scene, {
    terrain, center: [80, -150], radius: 2300, count: Math.round(16000 * Q.trees), tile: 500, material: foliageMaterial(Q), leafMaterial: leafMat, castShadow: Q.shadows >= 2048, detailRadius: Q.level === 'high' ? 900 : 550, richRadius: Q.level === 'high' ? 420 : Q.level === 'low' ? 1 : 300, detailSpots: [[1120, 660, Q.level === 'high' ? 420 : 260]], seed: 1911,
    accept: (x, z, y, n) => {
      if (Math.abs(x) < 380 && Math.abs(z - 30) < 380) { if (inPoly(x, z, cit) || distToPoly(x, z, cit) < 6) return false; const m = maskAt(x, z); if (m[0] > 0.15 || m[1] > 0.1 || m[2] > 0.1) return false; }
      const q = river.query(x, z); if (q && q.d < 24) return false;
      return y < 3300;
    },
  });

  // ---------- ground plants near the city (stand-ins from Poly Haven) ----------
  const plantGroups = [];
  if (Q.level !== 'low') {
    const k = Q.level === 'high' ? 1 : 0.5;
    const pmat = async (id) => { const [c, a, n] = await Promise.all([ltex(id + '-color.jpg', true), ltex(id + '-alpha.jpg'), ltex(id + '-normal.jpg')]); return leafMaterial({ map: c, alphaMap: a, normalMap: n, vertexColors: false, sway: 0.08, key: 'plant-' + id }); };
    const [gV, fV, sV, wV] = await Promise.all(['grass_medium_01', 'fern_02', 'shrub_03', 'weed_plant_02'].map(id => loadGLTFVariants(PL + id + '.gltf').catch(() => null)));
    const [gM, fM, sM, wM] = await Promise.all([pmat('grass_medium_01'), pmat('fern_02'), pmat('shrub_03'), pmat('weed_plant_02')]);
    const notBuilt = (x, z) => { const m = maskAt(x, z); return m[1] < 0.1 && m[2] < 0.1; };
    const clump = (x, z) => Math.sin(x * 0.11 + Math.sin(z * 0.07) * 2.0) * Math.cos(z * 0.09 + x * 0.03);
    if (gV) plantGroups.push(scatterPlants(scene, [0, 2, 6, 7].map(i => gV[i]).filter(Boolean), gM, { name: 'grass', count: Math.round(1100 * k), center: [0, 60], radius: 330, ground, scale: [2.4, 4.2], seed: 5,
      accept: (x, z, R) => { const m = maskAt(x, z); return m[0] > 0.3 && notBuilt(x, z) && clump(x, z) > 0.1 + R() * 0.5; } }));
    if (wV) plantGroups.push(scatterPlants(scene, wV, wM, { name: 'weeds', count: Math.round(500 * k), center: [0, 60], radius: 330, ground, scale: [3.0, 5.0], seed: 6,
      accept: (x, z, R) => { const m = maskAt(x, z); return m[0] > 0.3 && notBuilt(x, z) && R() < 0.5; } }));
    const wild = (x, z, R) => { const m = maskAt(x, z); if (m[0] > 0.15 || !notBuilt(x, z)) return false; if (inPoly(x, z, cit) && R() < 0.7) return false; const n = terrain.normalAt(x, z, 2); return n.y > 0.45; };
    if (fV) plantGroups.push(scatterPlants(scene, fV, fM, { name: 'ferns', count: Math.round(420 * k), center: [0, 60], radius: 520, ground, scale: [1.1, 1.9], seed: 7, accept: wild }));
    if (sV) plantGroups.push(scatterPlants(scene, sV, sM, { name: 'shrubs', count: Math.round(380 * k), center: [0, 60], radius: 560, ground, scale: [2.6, 4.4], seed: 8, cast: Q.shadows >= 2048, accept: wild }));
  }
  const plantVis = (cam) => { for (const pg of plantGroups) for (const m of pg.group.children) { const c = m.boundingSphere.center; m.visible = Math.hypot(c.x - cam.position.x, c.z - cam.position.z, (c.y - cam.position.y) * 0.5) < 420; } };

  // ---------- mist & clouds ----------
  const hm = heightTexture(near);
  let mistOn = true;
  const mist = new Mist(scene, hm, { layers: [2090, 2140, 2190, 2245], extent: 9200, center: new THREE.Vector2(near.x0 + 4760, near.z0 + 4760), quality: Q });
  const puffs = new Puffs(scene, hm, mist, { spots: [[-260, 2520, -620], [420, 2480, -420], [-620, 2380, 300], [700, 2560, 650], [180, 2650, -1100], [-900, 2500, -250]], count: Q.level === 'low' ? 10 : 22, quality: Q });

  // ---------- labels & mini-map ----------
  const lab = (text, sub, x, z, up, maxD) => ({ text, sub, p: [x, ground(x, z) + up, z, maxD] });
  const rv = data.river[Math.floor(data.river.length * 0.52)];
  const L = [lab('Huayna Picchu', '≈2,690 m', data.peaks[0].x, data.peaks[0].z, 40, 6000), lab('Machu Picchu Mountain', 'Old peak', data.peaks[1].x, data.peaks[1].z, 40, 6000),
    lab('Temple of the Sun', '', P['Temple of the Sun'][0], P['Temple of the Sun'][1], 9, 700), lab('Intihuatana', '', P['Intihuantana'][0], P['Intihuantana'][1], 6, 700),
    lab('Sacred Plaza', '', P['Sacred Plaza'][0], P['Sacred Plaza'][1], 8, 600), lab('Main Plaza', '', -30, -48, 6, 900), lab('Guardhouse', '', 34, 218, 9, 900),
    lab('Urubamba River', '', rv[0], rv[1], 30, 5000), lab('Intipunku · Sun Gate', '', P['Intipunku (Sun gate)'][0], P['Intipunku (Sun gate)'][1], 12, 4000), lab('Sacred Rock', '', P['Roca Sagrada'][0], P['Roca Sagrada'][1], 6, 600)];
  const MB = [-1250, -1350, 1550, 1450]; const MS = 220; const mb = document.createElement('canvas'); mb.width = mb.height = MS; const mg = mb.getContext('2d'); const img = mg.createImageData(MS, MS);
  const toMini = (x, z) => [(x - MB[0]) / (MB[2] - MB[0]), (z - MB[1]) / (MB[3] - MB[1])];
  for (let j = 0; j < MS; j++) for (let i = 0; i < MS; i++) {
    const x = MB[0] + (i + 0.5) / MS * (MB[2] - MB[0]), z = MB[1] + (j + 0.5) / MS * (MB[3] - MB[1]); const s = (MB[2] - MB[0]) / MS;
    const h = near.bilinear(x, z), hx = near.bilinear(x + s, z) - near.bilinear(x - s, z), hz = near.bilinear(x, z + s) - near.bilinear(x, z - s);
    let l = (-hx * 0.7 - hz * 0.7) / (2 * s) * 0.6 + 0.62; l = Math.max(0.1, Math.min(1.2, l)); const e = (h - 1950) / 1100;
    const k = (j * MS + i) * 4; img.data[k] = (18 + 60 * e) * l; img.data[k + 1] = (44 + 70 * e) * l; img.data[k + 2] = (28 + 30 * e) * l; img.data[k + 3] = 255;
  }
  mg.putImageData(img, 0, 0);
  const line = (l, col, w) => { mg.beginPath(); l.forEach((q, i) => { const [u, v] = toMini(q[0], q[1]); i ? mg.lineTo(u * MS, v * MS) : mg.moveTo(u * MS, v * MS); }); mg.strokeStyle = col; mg.lineWidth = w; mg.stroke(); };
  line(data.river, 'rgba(120,180,200,.9)', 2.6); data.roads.forEach(r => line(r, 'rgba(230,215,180,.55)', 1));
  mg.beginPath(); cit.forEach((q, i) => { const [u, v] = toMini(q[0], q[1]); i ? mg.lineTo(u * MS, v * MS) : mg.moveTo(u * MS, v * MS); }); mg.closePath(); mg.fillStyle = 'rgba(233,196,111,.35)'; mg.fill(); mg.strokeStyle = 'rgba(246,220,154,.9)'; mg.lineWidth = 1; mg.stroke();
  const vg = mg.createRadialGradient(MS / 2, MS / 2, MS * 0.3, MS / 2, MS / 2, MS * 0.75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.45)'); mg.fillStyle = vg; mg.fillRect(0, 0, MS, MS);

  let mistMul = 1, mistD = 1; const setMistLevel = (v) => { mistMul = v == null ? 1 : v; mist.setDensity(mistOn ? mistD * mistMul : 0); puffs.mesh.visible = mistOn && mistMul > 0.5; };
  // ---------- field tasks ----------
  const gh = P['Roca Funeraria'] ? [34, 217] : [34, 217]; const gH = site.bilinear(34, 217), iH = site.bilinear(P['Intihuantana'][0], P['Intihuantana'][1]);
  const near2 = (a, x, z, r) => Math.hypot(a.x - x, a.z - z) < r;
  ctx.cfg.tasks = [
    { id: 'trace', type: 'trace', kind: 'Trace a river', title: 'Trace the Urubamba River', parts: ['north', 'east', 'west'],
      prompt: 'The Urubamba River wraps around the mountain. Click the river in three places: north of Huayna Picchu, east of the city, and west of the city.',
      short: 'Click the river water on the north, east and west sides.', hint: 'Zoom out (scroll or pinch) until you can see the whole loop. The river is the dark ribbon at the very bottom of the gorge. Viewpoint 7 shows it well.',
      view: { target: [300, 2000, -300], dist: 5600, az: 0, el: 62 }, onStart: () => setMistLevel(0.08), onEnd: () => setMistLevel(null),
      check: (x, z) => { const q = river.query(x, z); if (!q || q.d > 70) return null; return z < -1300 ? 'north' : x > 300 ? 'east' : x < -300 ? 'west' : null; },
      explain: 'The river loops around three sides of the ridge, so the city sits almost like an island of rock high above the water.' },
    { id: 'compare', type: 'compare', kind: 'Compare two heights', title: 'Which place is higher?',
      prompt: 'Visit the Guardhouse and the Intihuatana stone. Use the Ground readout at the top of the screen to decide which one stands higher above sea level.',
      short: 'Get close to both places, then choose the higher one.', hint: 'Viewpoint 1 starts near the Guardhouse. Viewpoint 5 takes you to the Intihuatana. Zoom in close and read the Ground number at each.',
      lockedNote: 'Get close to both the Guardhouse and the Intihuatana first (zoom in near each one).',
      choices: ['The Intihuatana stone', 'The Guardhouse', 'They are the same height'],
      track: (ex, tg, cam) => { const s = ex.progress = ex.progress || {}; const c = s.compare = s.compare || {}; for (const a of [tg, cam]) { if (near2(a, 34, 217, 70)) c.g = 1; if (near2(a, P['Intihuantana'][0], P['Intihuantana'][1], 60)) c.i = 1; } },
      ready: (ex) => !!(ex.progress && ex.progress.compare && ex.progress.compare.g && ex.progress.compare.i),
      answer: () => Math.abs(gH - iH) < 3 ? 2 : (gH > iH ? 1 : 0), wrong: 'Compare the Ground numbers again at each place.',
      explain: `In our elevation model the Guardhouse stands at about ${Math.round(gH).toLocaleString('en-US')} m and the Intihuatana at about ${Math.round(iH).toLocaleString('en-US')} m. The Guardhouse sits at the top of the farming terraces, about ${Math.round(Math.abs(gH - iH))} m higher, which is why it gives the classic view over the city.` },
    { id: 'find', type: 'find', kind: 'Find a named building', title: 'Find the Temple of the Three Windows', at: twCenter, radius: 10,
      prompt: 'Find the Temple of the Three Windows and click its window wall.', short: 'Click the wall with three trapezoid windows.',
      hint: 'It stands on the east side of the Sacred Plaza, just below the Intihuatana hill. Viewpoint 4 flies there. Look for three big openings that are wider at the bottom.',
      explain: 'Its three trapezoid windows look east over the Main Plaza. The shape, wider at the bottom than the top, appears in doors, windows and niches all over the city.' },
  ];
  ctx.cfg.discoveries = [
    { id: 'condor', title: 'Temple of the Condor', at: P['Temple of the Condor'], radius: 16, hint: 'On the east side of the city, a big carved stone is often said to look like a bird with spread wings. Click near it.',
      text: 'This group of rocks and small caves is called the Temple of the Condor. Many experts think the large carved stone shows a condor, a huge Andean bird. (Encyclopedia)' },
    { id: 'quarry', title: 'The stone quarry', at: P['Caos Granatico'], radius: 20, hint: 'Builders did not carry most stone up the mountain. Look for a jumble of loose boulders between the two halves of the city and click it.',
      text: 'This field of broken granite was a quarry. Inca builders cut stone right here on the ridge, using large blocks from this natural pile of granite. (Encyclopedia)' },
  ];
  Object.assign(ctx.cfg, { objective: OBJECTIVE, summary: SUMMARY, vocab: VOCAB, related: RELATED, guide: GUIDE, editorialHref: '../../editorial.html', maxPhotos: 6 });

  // thin the valley cloud for the long view from the Sun Gate so the city can be seen
  ctx.cfg.onViewpoint = (i) => setMistLevel(VIEWPOINTS[i].clearMist ? 0.35 : null);
  // ---------- world interface for the engine ----------
  ctx.world = {
    ground, bounds: [-4200, -4200, 4200, 4200], miniBase: mb, toMini, labels: L.map(l => ({ text: l.text, sub: l.sub })), labelPoints: L.map(l => l.p),
    terrain, trees: tree, pickables: [terrain.group, wallMesh, blockMesh, fittedMesh],
    soundMix(cam) { const q = river.query(cam.position.x, cam.position.z); const above = cam.position.y - ground(cam.position.x, cam.position.z); const rv = q ? Math.max(0, 1 - q.d / 80) * Math.max(0, 1 - (above) / 400) : 0; return { forest: above < 600 ? 1 : 0.3, river: Math.min(1, rv * 1.5) }; },
    setMist(on) { mistOn = on; mist.group.visible = on; puffs.mesh.visible = on; },
    onLight(key, sun) { mist.setLight(key); const e = sun.elevation; mistD = e < 2 ? 1.0 : e < 15 ? 1.0 - (e - 2) / 13 * 0.6 : 0.4; mist.setDensity(mistOn ? mistD * mistMul : 0); },
    update(dt, t, cam) { terrain.update(cam, 2); if (((t * 10) | 0) % 3 === 0) plantVis(cam); },
  };
  // pre-build the starting chunks so the first frame is complete
  ctx.camera.position.set(96, 2536, 318); terrain.update(ctx.camera, 999);
  await progress(0.9, 'Loading stone and grass textures…'); await texReady;
  await progress(0.95, 'Almost ready…');
}

// ---------- fallback (no WebGL) ----------
function fallback(stage, message) {
  stage.classList.add('dx-fallback');
  stage.innerHTML = `<div class="dx-fb"><div class="dx-fb-head"><small>World Explorer · Destination</small><h1>Machu Picchu, Peru</h1><p class="dx-fb-msg" role="alert">${esc(message)}</p>
    <a class="dx-btn" href="../index.html?place=peru">Back to the globe</a></div>
    <ol class="dx-fb-list">${VIEWPOINTS.map((v, i) => `<li><article><small>Viewpoint ${i + 1} · ${esc(v.kicker)}</small><h2>${esc(v.name)}</h2>${v.body.map(p => `<p>${esc(p)}</p>`).join('')}
      <p class="dx-src">Sources: ${v.sources.map(s => `<a href="${esc(SOURCES[s].url)}" target="_blank" rel="noopener">${esc(SOURCES[s].short)}</a>`).join(' · ')}</p></article></li>`).join('')}</ol></div>`;
}

const credits = 'Terrain: Mapzen/Tilezen Terrain Tiles (SRTM and other public data). Layout: © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors (ODbL). Summit of Huayna Picchu raised to its published height; river channel and terraces shaped by hand from these sources. 3D: three.js (MIT).';

startDestination({
  id: 'machu-picchu', title: 'Machu Picchu', kicker: 'World Explorer · Destination', subtitle: 'Historic Sanctuary · Cusco Region, Peru', introLine: 'An Inca city on a mountain saddle, 2,430 m above the sea',
  canvasLabel: '3D view of Machu Picchu. Drag to look around, scroll to zoom, or use the viewpoint buttons.',
  backHref: '../index.html?place=peru', passportHref: '../../passport/index.html#passport-map',
  lat: -13.1633, day: 172, startHour: 9.0, exposure: 1.2,
  viewpoints: VIEWPOINTS, quiz: QUIZ, sources: SOURCES, award: AWARD, credits,
  realLabel: REAL_LABEL,
  timePresets: [{ hour: 6.55, label: 'Dawn', icon: 'dawn' }, { hour: 12.0, label: 'Midday', icon: 'sun' }, { hour: 16.95, label: 'Golden hour', icon: 'gold' }],
  home: VIEWPOINTS[0].view,
  intro: [
    { pos: [2600, 3900, -3600], look: [-30, 2500, -600], t: 0 },
    { pos: [1700, 3150, -2300], look: [-20, 2450, -500], t: 5 },
    { pos: [700, 2700, -1500], look: [-40, 2440, -250], t: 10 },
    { pos: [-650, 2640, -900], look: [-20, 2440, -60], t: 15 },
    { pos: [-420, 2580, 260], look: [-10, 2440, -30], t: 20 },
    { pos: [96, 2536, 318], look: [-22, 2436, -60], t: 25 },
  ],
  build, fallback,
});
