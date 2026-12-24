// Desert kit: sand/valley ground, limestone, polished casing, calm river water, date palms, stepped pyramids, mud-brick and town houses.
import * as THREE from '../../lib/three.module.min.js';
import { patchMaterial, ATMOS } from './shaders.js?v=56';
import { TEXAT, injectWorld, SET_NORMAL } from './materials.js?v=56';
import { slotUniforms, slotGLSL } from './surfaces.js?v=56';

/** 0 = today, 1 = long ago. Shared by the ground so fields and town can trade places. */
export const ERA = { uPast: { value: 0 } };
const rng = (seed) => { let s = seed >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };

/** Sand, ledges of rock, paths, and the green valley floor. mask: R paths, G planted ground, B worn rock/ruin floors */
export function desertMaterial({ quality, mask, valleyX = 640, valleyY = 25 }) {
  const oct = quality.level === 'low' ? 3 : 5;
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, metalness: 0, envMapIntensity: 0.7 });
  const u = { tMask: { value: mask ? mask.tex : null }, uMaskRect: { value: mask ? new THREE.Vector4(mask.x0, mask.z0, mask.w, mask.d) : new THREE.Vector4(0, 0, 1, 1) }, uVal: { value: new THREE.Vector2(valleyX, valleyY) }, uPast: ERA.uPast,
    ...slotUniforms('sand', 'Sa', 3), ...slotUniforms('ledge', 'Le', 5), ...slotUniforms('dune', 'Du', 2.4) };
  m.userData.cacheKey = 'desert' + oct + (mask ? 'm' : '');
  patchMaterial(m, (shader) => {
    Object.assign(shader.uniforms, u); injectWorld(shader);
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>
      uniform sampler2D tMask; uniform vec4 uMaskRect; uniform vec2 uVal; uniform float uPast; ${slotGLSL('Sa')} ${slotGLSL('Le')} ${slotGLSL('Du')} ${TEXAT}
      vec3 gA; float gR; vec3 gN;`)
      .replace('#include <map_fragment>', `{
        vec3 P = vWPos, N = normalize(vWNrm); float camD = length(P - cameraPosition);
        // today the old river bank is buried under flat city ground
        N = normalize(mix(N, vec3(0.0, 1.0, 0.0), 0.96 * (1.0 - uPast) * smoothstep(uVal.x + 40.0, uVal.x + 75.0, P.x) * (1.0 - smoothstep(22.1, 23.2, P.y)))); float slope = 1.0 - N.y;
        float big = dFbm(P.xz / 260.0, ${oct}), mid = dFbm(P.xz / 34.0 + 3.0, 4), fine = dNoise(P.xz * 0.9);
        float nearT = 1.0 - smoothstep(90.0, 480.0, camD);
        vec3 sand = mix(vec3(0.50, 0.325, 0.165), vec3(0.66, 0.46, 0.255), big) * (0.86 + 0.26 * mid);
        sand = mix(sand, vec3(0.41, 0.25, 0.125), smoothstep(0.55, 0.8, dFbm(P.xz / 85.0 + 11.0, 4)) * 0.45);
        vec3 tn = vec3(0.0); float tw = 0.0;
        if (uTexSa > 0.5 && camD < 480.0) {
          vec3 a = texAT(tAlbSa, P.xz, uSizeSa), b = texAT(tAlbDu, P.xz, uSizeDu); float w = smoothstep(0.42, 0.62, mid);
          float la = lum3(a) / 0.30, lb = lum3(b) / 0.34; sand *= mix(1.0, clamp(mix(la, lb, w), 0.45, 1.6), nearT * 0.85);
          tn = mix(nrmAT(tNrmSa, P.xz, uSizeSa), nrmAT(tNrmDu, P.xz, uSizeDu), w); tw = 0.75 * (1.0 - smoothstep(60.0, 420.0, camD));
        }
        // wind ripples up close, soft drifts far away
        float rp = camD < 80.0 ? sin(dot(P.xz, vec2(0.86, 0.5)) * 7.5 + dFbm(P.xz * 0.22, 3) * 16.0) : 0.0; float rpW = (1.0 - smoothstep(18.0, 80.0, camD)) * smoothstep(0.52, 0.66, mid) * (1.0 - smoothstep(0.05, 0.16, slope));
        // bedrock: pale limestone in level beds
        vec2 muv = (P.xz - uMaskRect.xy) / uMaskRect.zw; vec4 k = vec4(0.0);
        ${mask ? 'if (muv.x > 0.0 && muv.y > 0.0 && muv.x < 1.0 && muv.y < 1.0) k = texture2D(tMask, muv);' : ''}
        float rk = smoothstep(0.10, 0.27, slope + (mid - 0.5) * 0.14); vec3 rock = vec3(0.6, 0.46, 0.3);
        if (rk > 0.003 || k.b > 0.02) { float bed = dNoise(vec2(P.y * 1.35 + dFbm(P.xz / 30.0, 3) * 2.2, 3.0)); rock = mix(vec3(0.40, 0.27, 0.15), vec3(0.66, 0.485, 0.30), bed) * (0.82 + 0.3 * dFbm(P.xz * 0.3 + P.y * 0.4, 4));
        if (uTexLe > 0.5 && camD < 1600.0) { vec3 w3 = pow(abs(N), vec3(3.0)); w3 /= w3.x + w3.y + w3.z;
          vec3 t = texAT(tAlbLe, P.zy, uSizeLe) * w3.x + texAT(tAlbLe, P.xz, uSizeLe) * w3.y + texAT(tAlbLe, P.xy, uSizeLe) * w3.z; rock *= mix(1.0, clamp(lum3(t) / 0.36, 0.4, 1.5), nearT);
          tn = mix(tn, nrmAT(tNrmLe, P.xz, uSizeLe), rk); tw = mix(tw, 0.9 * (1.0 - smoothstep(250.0, 900.0, camD)), rk); } }
        vec3 col = mix(sand, rock, rk); float rough = 0.95; float green = 0.0;
        // valley floor: farm plots long ago, town and fields today
        float edge = P.x - uVal.x + (dFbm(P.xz / 120.0, 3) - 0.5) * 190.0;
        float val = smoothstep(0.0, 70.0, edge) * smoothstep(uVal.y + 3.0, uVal.y, P.y);
        if (val > 0.0) {
          float farm = max(uPast, smoothstep(0.45, 0.6, dFbm(P.xz / 1500.0 + vec2(2.3, 0.4), 3) + (P.x - 4200.0) / 9000.0 + P.z / 16000.0));
          float ang = floor(dNoise(P.xz / 700.0) * 3.0) * 0.5; vec2 q = mat2(cos(ang), -sin(ang), sin(ang), cos(ang)) * P.xz; q.x += floor(q.y / 95.0) * 37.0; vec2 cs = vec2(150.0, 95.0); vec2 id = floor(q / cs), f = fract(q / cs);
          float h = dHash12(id), h2 = dHash12(id + 9.1); vec3 crop = mix(vec3(0.062, 0.095, 0.026), vec3(0.15, 0.185, 0.055), h); crop = mix(crop, vec3(0.30, 0.255, 0.075), step(0.80, h2)); crop = mix(crop, vec3(0.115, 0.075, 0.043), step(h2, 0.13));
          float rows = sin((h > 0.5 ? q.x : q.y) * 1.6); crop *= 1.0 + rows * 0.16 * (1.0 - smoothstep(150.0, 520.0, camD)); crop *= 0.78 + 0.42 * dFbm(P.xz * 0.09, 4);
          vec2 e = min(f, 1.0 - f) * cs; float bank = 1.0 - smoothstep(1.6, 3.4, min(e.x, e.y)); crop = mix(crop, vec3(0.045, 0.065, 0.018), bank * 0.75);
          vec3 town = mix(vec3(0.33, 0.235, 0.145), vec3(0.50, 0.375, 0.24), fine * 0.35 + mid * 0.65);
          if (camD > 2300.0) { vec4 cc = dCell(P.xz / 46.0); town = mix(town, mix(vec3(0.20, 0.155, 0.12), vec3(0.50, 0.43, 0.34), dHash12(cc.zw)), smoothstep(2300.0, 3600.0, camD)); }
          vec3 v = mix(town, crop, farm); col = mix(col, v, val); green = val * farm; tw *= 1.0 - val * 0.6; }
        ${mask ? `if (k.r + k.g + k.b > 0.01) {
          vec3 lawn = mix(vec3(0.05, 0.09, 0.02), vec3(0.12, 0.17, 0.045), mid) * (0.8 + 0.4 * fine); col = mix(col, lawn, k.g * (1.0 - uPast) * 0.9);
          vec3 worn = vec3(0.55, 0.435, 0.30) * (0.82 + 0.3 * mid) * (0.92 + 0.16 * fine); col = mix(col, worn, k.r * 0.72 * (1.0 - rk * 0.6) * (1.0 - 0.85 * uPast)); // today's tracks fade out long ago
          vec3 fl = rock * 1.05; col = mix(col, fl, k.b * 0.55); rpW *= 1.0 - max(k.r, k.b); }` : ''}
        gA = col; gR = rough; vec3 nW = N;
        if (tw > 0.001) { vec3 Tt = normalize(cross(vec3(0.0, 0.0, 1.0), N)), Bt = cross(N, Tt); nW = normalize(nW + (Tt * tn.x + Bt * tn.y) * tw); }
        nW = normalize(nW + vec3(0.86, 0.0, 0.5) * rp * 0.10 * rpW); gN = nW; }
        diffuseColor.rgb = gA;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = gR;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n{ vec3 nW = gN; ${SET_NORMAL} }`);
  });
  return m;
}

/** Weathered limestone. Vertex colour tints each block. joints: draw block lines (simple meshes); walls: photo of large blocks on upright faces; beds: rock layers (Sphinx) */
export function limestoneMaterial({ joints = 0, walls = false, beds = false, tint = [0.60, 0.425, 0.24] } = {}) {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.93, metalness: 0, vertexColors: true, envMapIntensity: 0.7, side: THREE.FrontSide });
  m.userData.cacheKey = 'lime' + joints + walls + beds;
  const u = { uTint: { value: new THREE.Color(...tint) }, uBaseY: { value: 0 }, ...slotUniforms('ledge', 'Le', 5), ...slotUniforms('blocks', 'Bl', 3.4) }; m.userData.u = u;
  patchMaterial(m, (shader) => {
    Object.assign(shader.uniforms, u); injectWorld(shader);
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>\nuniform vec3 uTint; uniform float uBaseY; ${slotGLSL('Le')} ${slotGLSL('Bl')} ${TEXAT}\nvec3 gN;`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n{
        vec3 P = vWPos, N = normalize(vWNrm); float camD = length(P - cameraPosition), nr = 1.0 - smoothstep(260.0, 1300.0, camD);
        vec3 w3 = pow(abs(N), vec3(4.0)); w3 /= w3.x + w3.y + w3.z; vec2 fp = w3.x > w3.z ? P.zy : P.xy; vec3 nt = vec3(0.0); float k = 1.0;
        float st = dFbm(fp * vec2(0.16, 0.5) + P.y * 0.1, 4), pt = dFbm(P.xz * 0.045 + P.y * 0.06, 3);
        if (uTexLe > 0.5 && nr > 0.0) { vec3 t = texAT(tAlbLe, P.zy, uSizeLe * 0.6) * w3.x + texAT(tAlbLe, P.xz, uSizeLe * 0.6) * w3.y + texAT(tAlbLe, P.xy, uSizeLe * 0.6) * w3.z; k = mix(1.0, clamp(lum3(t) / 0.37, 0.42, 1.45), nr * 0.9); nt = nrmAT(tNrmLe, w3.y > 0.5 ? P.xz : fp, uSizeLe * 0.6) * 0.75; }
        ${walls ? `if (uTexBl > 0.5 && w3.y < 0.5) { vec3 t = texture2D(tAlbBl, fp / uSizeBl).rgb; k = mix(1.0, clamp(lum3(t) / 0.40, 0.3, 1.4), nr); nt = nrmAT(tNrmBl, fp, uSizeBl) * 1.1; }` : ''}
        vec3 c = uTint * k * (0.74 + 0.42 * st) * (0.84 + 0.3 * pt);
        ${joints ? `{ float cy = (P.y - uBaseY) / ${joints.toFixed(3)}, row = floor(cy); float along = (w3.x > w3.z ? P.z : P.x) / 1.9 + dHash12(vec2(row, 3.0)) * 7.0; float bx = floor(along); float v = dHash12(vec2(bx, row));
          float jf = 1.0 - smoothstep(300.0, 1500.0, camD); vec2 g = vec2(fract(along), fract(cy)); float ln = min(smoothstep(0.0, 0.05, min(g.x, 1.0 - g.x)), smoothstep(0.0, 0.09, min(g.y, 1.0 - g.y))); c *= mix(1.0, (0.78 + 0.4 * v) * (0.45 + 0.55 * ln), jf * (1.0 - w3.y)); }` : ''}
        ${beds ? `{ float yy = P.y - uBaseY + dFbm(P.xz * 0.07, 3) * 1.3; float b = dNoise(vec2(yy * 1.5, 7.0)), b2 = dNoise(vec2(yy * 5.0, 2.0)); c *= 0.72 + 0.42 * b + 0.14 * b2; c = mix(c, uTint * 1.12 * k, smoothstep(14.5, 16.0, P.y - uBaseY) * 0.6);
          float low = 1.0 - smoothstep(3.2, 4.6, P.y - uBaseY + st); float row = floor(yy / 0.42), al = (fp.x + row * 0.37) / 0.95; vec2 g = vec2(fract(al), fract(yy / 0.42)); float ln = min(smoothstep(0.0, 0.05, min(g.x, 1.0 - g.x)), smoothstep(0.0, 0.1, min(g.y, 1.0 - g.y))); c = mix(c, uTint * k * (0.86 + 0.26 * dHash12(vec2(floor(al), row))) * (0.6 + 0.4 * ln), low * (1.0 - w3.y) * (1.0 - smoothstep(120.0, 400.0, camD))); }` : ''}
        diffuseColor.rgb *= c; vec3 Tt = normalize(cross(vec3(0.03, 1.0, 0.02), N)), Bt = cross(N, Tt); gN = normalize(N + (Tt * nt.x + Bt * nt.y) * (1.0 - smoothstep(150.0, 600.0, camD))); }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n{ vec3 nW = gN; ${SET_NORMAL} }`);
  });
  return m;
}

/** Smooth white casing (long ago). granite = height in metres of a red granite skirt at the bottom */
export function casingMaterial({ baseY, granite = 0 }) {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.42, metalness: 0, envMapIntensity: 0.8 }); m.userData.cacheKey = 'casing';
  const u = { uBaseY: { value: baseY }, uGr: { value: granite }, uSunD: ATMOS.uSunDir };
  patchMaterial(m, (shader) => { Object.assign(shader.uniforms, u); injectWorld(shader);
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uBaseY; uniform float uGr; uniform vec3 uSunD;')
      .replace('#include <color_fragment>', `{ vec3 P = vWPos, N = normalize(vWNrm); float y = P.y - uBaseY, camD = length(P - cameraPosition); float row = floor(y / 1.05); float al = (abs(N.x) > abs(N.z) ? P.z : P.x) / 2.1 + dHash12(vec2(row, 1.0)) * 5.0; float v = dHash12(vec2(floor(al), row));
        vec2 g = vec2(fract(al), fract(y / 1.05)); float ln = min(smoothstep(0.0, 0.025, min(g.x, 1.0 - g.x)), smoothstep(0.0, 0.04, min(g.y, 1.0 - g.y))); float nr = 1.0 - smoothstep(80.0, 320.0, camD);
        vec3 c = vec3(0.86, 0.755, 0.585) * (0.93 + 0.1 * v * nr) * (0.94 + 0.1 * dFbm(P.xz * 0.05 + P.y * 0.03, 4)); float gr = 1.0 - smoothstep(uGr - 0.05, uGr + 0.05, y);
        c = mix(c, vec3(0.36, 0.17, 0.125) * (0.8 + 0.35 * v) * (0.85 + 0.3 * dNoise(P.xz * 5.0 + P.y * 7.0)), gr * step(0.01, uGr)); c *= mix(1.0, 0.72 + 0.28 * ln, nr); c *= mix(vec3(1.0), vec3(1.20, 0.98, 0.70), 1.0 - smoothstep(-0.1, 0.25, dot(N, uSunD))); diffuseColor.rgb = c; }`); });
  return m;
}

/** Wide calm river. */
export function calmWaterMaterial(q) {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.1, metalness: 0, envMapIntensity: 0.72 }); m.userData.cacheKey = 'calm' + q.level;
  patchMaterial(m, (shader) => { shader.uniforms.uTime = ATMOS.uTime; injectWorld(shader);
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uTime; vec3 gN;')
      .replace('#include <color_fragment>', `{ vec3 P = vWPos; float camD = length(P - cameraPosition); float f = 1.0 / (1.0 + camD * 0.0016); vec2 p = P.xz; float t = uTime;
        vec2 a = vec2(dFbm(p * 0.09 + vec2(t * 0.10, t * 0.05), 3), dFbm(p * 0.09 + vec2(-t * 0.06, t * 0.09) + 17.0, 3)) - 0.44; vec2 b = vec2(dNoise(p * 0.75 + vec2(t * 0.7, t * 0.3)), dNoise(p * 0.75 - vec2(t * 0.4, t * 0.6) + 5.0)) - 0.5;
        gN = normalize(vec3(a.x * 0.26 + b.x * 0.20 * f, 1.0, a.y * 0.26 + b.y * 0.20 * f)); vec3 V = normalize(cameraPosition - P); float fr = pow(1.0 - max(V.y, 0.0), 3.0);
        vec3 deep = mix(vec3(0.030, 0.062, 0.058), vec3(0.075, 0.095, 0.070), dFbm(p / 90.0, 3)); diffuseColor.rgb = mix(deep, vec3(${q.env ? '0.05, 0.09, 0.11' : '0.22, 0.32, 0.42'}), fr); }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = 0.2;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n{ vec3 nW = gN; ${SET_NORMAL} }`); });
  return m;
}

/** Flat polygon (with holes) at height y. */
export function flatShape(outer, holes, y) {
  const V = (p) => p.map(q => new THREE.Vector2(q[0], q[1])); const o = V(outer), hs = holes.map(V); if (THREE.ShapeUtils.isClockWise(o)) o.reverse(); hs.forEach(h => { if (!THREE.ShapeUtils.isClockWise(h)) h.reverse(); });
  const tris = THREE.ShapeUtils.triangulateShape(o, hs), all = o.concat(...hs); const pos = new Float32Array(all.length * 3), nrm = new Float32Array(all.length * 3); all.forEach((p, i) => { pos[i * 3] = p.x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = p.y; nrm[i * 3 + 1] = 1; });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3)); g.setIndex(tris.flatMap(t => [t[0], t[2], t[1]])); g.computeBoundingSphere(); return g;
}

class Quads { // flat-shaded quads with per-quad colour
  constructor() { this.p = []; this.n = []; this.c = []; }
  quad(a, b, c, d, k, tint) { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l; const t = tint || [1, 1, 1];
    for (const q of [a, b, c, a, c, d]) { this.p.push(q[0], q[1], q[2]); this.n.push(nx, ny, nz); this.c.push(k * t[0], k * t[1], k * t[2]); } }
  build() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.computeBoundingSphere(); return g; }
}
export { Quads };

/**
 * Pyramid built course by course around (0,0,0). o: { base, h0 (original height), h (height today), blockW, course [min,max], wear 0..1, cased(y,side,u)->bool, seed, coarse }
 * Each side is a list of blocks set back a little by weathering; blocks that keep their casing lie on the smooth original face.
 */
export function steppedPyramid(o) {
  const R = rng(o.seed || 3), Q = new Quads(), H = o.base / 2, slope = H / o.h0; const ys = [0]; while (ys[ys.length - 1] < o.h) { const y = ys[ys.length - 1]; ys.push(Math.min(o.h, y + (o.course[0] + (o.course[1] - o.course[0]) * (R() * 0.55 + 0.45 * Math.max(0, 1 - y / (o.h0 * 0.3)))) * (o.coarse ? o.coarse : 1))); if (o.h - ys[ys.length - 1] < 0.15) break; }
  const dirs = [[0, 1], [1, 0], [0, -1], [-1, 0]]; // outward normals: south, east, north, west
  const scar = (s, u, y) => { const v = Math.sin(u * 0.09 + s * 2.1 + Math.sin(y * 0.11) * 1.7) * Math.cos(y * 0.07 + u * 0.023 + s); return Math.max(0, v - 0.45) * 1.6; };
  for (let i = 0; i < ys.length - 1; i++) {
    const y0 = ys[i], y1 = ys[i + 1], w0 = H - y0 * slope, w1 = H - y1 * slope, core = 1.3 * (o.cased ? 1 : 0), rowK = 0.9 + R() * 0.2;
    for (let s = 0; s < 4; s++) {
      const [nx, nz] = dirs[s], tx = nz, tz = -nx; const at = (u, w, y) => [tx * u + nx * w, y, tz * u + nz * w]; // u runs so that quads face outward
      const bw = o.blockW, n = Math.max(1, Math.round(2 * w0 / bw)); let u0 = -w0;
      for (let b = 0; b < n; b++) {
        const u1 = b === n - 1 ? w0 : -w0 + 2 * w0 * (b + 1 + (R() - 0.5) * 0.45) / n; const um = (u0 + u1) / 2;
        if (o.cased && o.cased(y0, s, um)) { const j = R() * 0.05, k = 1.12 + R() * 0.14; const cl = (u, w) => Math.max(-w, Math.min(w, u)); Q.quad(at(cl(u0, w0), w0 - j, y0), at(cl(u1, w0), w0 - j, y0), at(cl(u1, w1), w1 - j, y1), at(cl(u0, w1), w1 - j, y1), k, [1.05, 1.03, 1.0]); Q.quad(at(u0, w0 - 2.6, y0), at(u1, w0 - 2.6, y0), at(u1, w0, y0), at(u0, w0, y0), 0.6); if (R() < 0.2) Q.quad(at(u0, w1 - 2, y1), at(u0, w1, y1), at(u0, w0, y0), at(u0, w0 - 2, y0), 0.7); u0 = u1; continue; }
        const wear = o.wear * (R() * 0.85 + R() * R() * 0.5 + scar(s, um, y0)); const f = w0 - core - 0.04 - Math.min(wear, (y1 - y0) * slope * 1.6), back = w1 - core - (y1 - y0) * slope * 2.2 - 0.6, top = y1 - o.wear * R() * R() * 0.16; const k = rowK * (0.64 + R() * 0.5) * (1 - 0.18 * Math.min(1, scar(s, um, y0))), g = 0.03;
        const a = u0 + g, c = u1 - g; Q.quad(at(a, f, y0 - 0.05), at(c, f, y0 - 0.05), at(c, f - 0.05, top), at(a, f - 0.05, top), k);
        Q.quad(at(a, f - 0.05, top), at(c, f - 0.05, top), at(c, back, top), at(a, back, top), k * 1.02);
        if (!o.coarse) { Q.quad(at(c, f, y0), at(c, back, y0), at(c, back, top), at(c, f - 0.05, top), k * 0.9); Q.quad(at(a, back, y0), at(a, f, y0), at(a, f - 0.05, top), at(a, back, top), k * 0.9); }
        u0 = u1;
      }
    }
  }
  { const d = (o.cased ? 1.3 : 0) + 1.7, B = H - d, t = Math.max(0.1, H - o.h * slope - d), y = o.h - 0.4; for (const [nx, nz] of dirs) { const P = (u, w, yy) => [nz * u + nx * w, yy, -nx * u + nz * w]; Q.quad(P(-B, B, 0), P(B, B, 0), P(t, t, y), P(-t, t, y), 0.55); } } // solid heart, so no daylight shows through the joints
  const t = H - o.h * slope; Q.quad([-t - 1, o.h - 0.1, t + 1], [t + 1, o.h - 0.1, t + 1], [t + 1, o.h - 0.1, -t - 1], [-t - 1, o.h - 0.1, -t - 1], 0.9);
  return Q.build();
}
/** Smooth pyramid: 4 faces */
export function smoothPyramid(base, h) { const H = base / 2, Q = new Quads(), t = [0, h, 0], c = [[-H, 0, H], [H, 0, H], [H, 0, -H], [-H, 0, -H]]; for (let i = 0; i < 4; i++) { const a = c[i], b = c[(i + 1) % 4]; Q.quad(a, b, t, t, 1); } return Q.build(); }

/** Tomb or ruined building from an outline: battered walls with uneven tops around a sunken roof */
export function ruinBlock(Q, poly, base, h, { thick = 1.4, batter = 0.12, seed = 1, seg = 3.2, sink = 0.9, ragged = 0.7, k = 1, blocks = 0 } = {}) {
  let p = poly.slice(); if (Math.hypot(p[0][0] - p[p.length - 1][0], p[0][1] - p[p.length - 1][1]) < 0.3) p.pop(); let A = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; A += a[0] * b[1] - b[0] * a[1]; } if (A > 0) p.reverse(); if (p.length < 3) return;
  const R = rng(seed), n = p.length; const inset = (d) => p.map((q, i) => { const a = p[(i + n - 1) % n], b = p[(i + 1) % n]; let e1 = [q[0] - a[0], q[1] - a[1]], e2 = [b[0] - q[0], b[1] - q[1]]; const l1 = Math.hypot(...e1) || 1, l2 = Math.hypot(...e2) || 1; e1 = [e1[0] / l1, e1[1] / l1]; e2 = [e2[0] / l2, e2[1] / l2]; const m1 = [e1[1] * -1, e1[0]], m2 = [-e2[1], e2[0]]; let mx = m1[0] + m2[0], mz = m1[1] + m2[1]; const dd = mx * m1[0] + mz * m1[1]; const s = Math.min(2.2, 1 / Math.max(0.35, dd)); return [q[0] - mx * d * s, q[1] - mz * d * s]; });
  const o = inset(0), t = inset(Math.min(h * batter, 1.2)), ii = inset(Math.min(h * batter, 1.2) + thick); const roof = base + h - sink; const kk = k * (0.85 + R() * 0.25); let prev = null;
  for (let i = 0; i < n; i++) { const j = (i + 1) % n, L = Math.hypot(p[j][0] - p[i][0], p[j][1] - p[i][1]), m = Math.max(1, Math.round(L / seg)); const lp = (a, b, f) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; const tops = [];
    for (let q = 0; q < m; q++) { const f0 = q / m, f1 = (q + 1) / m, top = base + h - R() * R() * ragged * h * 0.5, c = kk * (0.9 + R() * 0.2); tops.push(top); const a = lp(o[i], o[j], f0), b = lp(o[i], o[j], f1), a2 = lp(t[i], t[j], f0), b2 = lp(t[i], t[j], f1), a3 = lp(ii[i], ii[j], f0), b3 = lp(ii[i], ii[j], f1);
      Q.quad([a[0], base - 2.5, a[1]], [b[0], base - 2.5, b[1]], [b2[0], top, b2[1]], [a2[0], top, a2[1]], c * (blocks ? 0.6 : 1)); Q.quad([a2[0], top, a2[1]], [b2[0], top, b2[1]], [b3[0], top, b3[1]], [a3[0], top, a3[1]], c * 1.05); Q.quad([b3[0], base - 1, b3[1]], [a3[0], base - 1, a3[1]], [a3[0], top, a3[1]], [b3[0], top, b3[1]], c * 0.9);
      if (prev != null && Math.abs(prev - top) > 0.05) { const hi = Math.max(prev, top), lo = Math.min(prev, top); Q.quad([a2[0], lo, a2[1]], [a3[0], lo, a3[1]], [a3[0], hi, a3[1]], [a2[0], hi, a2[1]], c * 0.85); Q.quad([a3[0], lo, a3[1]], [a2[0], lo, a2[1]], [a2[0], hi, a2[1]], [a3[0], hi, a3[1]], c * 0.85); } prev = top; }
    if (blocks && L > 1.5) { // rough single stones laid in courses on the outside of the wall
      const ex = (p[j][0] - p[i][0]) / L, ez = (p[j][1] - p[i][1]) / L, nx = -ez, nz = ex, rows = Math.max(1, Math.round(h / 1.05)), ch = h / rows;
      for (let c = 0; c < rows; c++) { const y0 = base + c * ch - (c ? 0 : 0.8), y1 = base + (c + 1) * ch; let u = -0.1; while (u < L - 0.3) { let len = (1.0 + R() * 1.7) * blocks; if (L - u - len < 0.8) len = L - u + 0.1; const f = Math.min(0.999, Math.max(0, (u + len / 2) / L)), tp = tops[Math.floor(f * m)]; const u1 = u + len; if (y1 < tp + ch * 0.45 && R() > 0.05) { const d = 0.05 + R() * R() * 0.42, g = 0.03, yt = Math.min(y1, tp + 0.12) - 0.02 - R() * 0.07, kc = kk * (0.74 + R() * 0.44); const P = (uu, y, dd) => { const F = uu / L, r = Math.max(0, (y - base) / h), a = lp(o[i], o[j], F), b = lp(t[i], t[j], F); return [a[0] + (b[0] - a[0]) * r + nx * dd, y, a[1] + (b[1] - a[1]) * r + nz * dd]; };
        const A = u + g, B = u1 - g; Q.quad(P(A, y0, d), P(B, y0, d), P(B, yt, d - 0.04), P(A, yt, d - 0.04), kc); Q.quad(P(A, yt, d - 0.04), P(B, yt, d - 0.04), P(B, yt, -0.5), P(A, yt, -0.5), kc * 1.06); Q.quad(P(B, y0, d), P(B, y0, -0.2), P(B, yt, -0.2), P(B, yt, d - 0.04), kc * 0.9); Q.quad(P(A, y0, -0.2), P(A, y0, d), P(A, yt, d - 0.04), P(A, yt, -0.2), kc * 0.9); } u = u1; } } } }
  const sh = ii.map(q => new THREE.Vector2(q[0], q[1])); for (const f of THREE.ShapeUtils.triangulateShape(sh, [])) { const [a, b, c] = f.map(z => [ii[z][0], roof, ii[z][1]]); const up = (b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0]) < 0; up ? Q.quad(a, b, c, c, kk) : Q.quad(a, c, b, b, kk); }
}
export function boxInto(Q, x, y, z, w, h, d, ry, k = 1, taper = 0) { const c = Math.cos(ry), s = Math.sin(ry), P = (a, b, e) => [x + a * c + e * s, y + b, z - a * s + e * c]; const w2 = w / 2, d2 = d / 2, u = w2 - taper, v = d2 - taper; const B = [P(-w2, 0, d2), P(w2, 0, d2), P(w2, 0, -d2), P(-w2, 0, -d2)], T = [P(-u, h, v), P(u, h, v), P(u, h, -v), P(-u, h, -v)]; for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; Q.quad(B[i], B[j], T[j], T[i], k); } Q.quad(T[0], T[1], T[2], T[3], k * 1.05); }

// ---------------------------------------------------------------- date palms
export function frondTexture() { // one feather-shaped leaf, tip at the top
  const c = document.createElement('canvas'); c.width = 128; c.height = 512; const g = c.getContext('2d'); const R = rng(8); g.lineCap = 'round';
  g.fillStyle = 'rgba(70,92,38,0)'; for (let i = 0; i < 74; i++) { const t = i / 74, y = 500 - t * 480; const L = 60 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.92)), 0.6); for (const s of [-1, 1]) { const v = R(); g.strokeStyle = `rgb(${78 + v * 46 + t * 22},${100 + v * 44 + t * 18},${40 + v * 26})`; g.lineWidth = 4.6 - t * 1.6; g.beginPath(); g.moveTo(64, y); g.quadraticCurveTo(64 + s * L * 0.6, y - 8 - R() * 6, 64 + s * L * (0.88 + R() * 0.14), y - 24 - R() * 12); g.stroke(); } }
  g.strokeStyle = 'rgb(150,140,82)'; g.lineWidth = 5; g.beginPath(); g.moveTo(64, 512); g.lineTo(64, 18); g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
/** unit-height palm: returns { trunk, crown } geometries */
export function palm(v, detail) {
  const R = rng(40 + v * 13), pos = [], nrm = [], uv = [], col = [], tp = [], tn = [], tc = []; const lean = (R() - 0.5) * 0.16, la = R() * 6.28, top = 1; const seg = detail > 1 ? 16 : 5, rad = detail > 1 ? 7 : 4;
  const cx = (y) => [Math.cos(la) * lean * y * y, Math.sin(la) * lean * y * y]; const ring = (y, r) => { const c = cx(y); return Array.from({ length: rad }, (_, i) => { const a = i / rad * 6.283; return [c[0] + Math.cos(a) * r, y, c[1] + Math.sin(a) * r, Math.cos(a), Math.sin(a)]; }); };
  let last = null; for (let i = 0; i <= seg; i++) { const y = i / seg * top; for (const e of detail > 1 ? [0, 1] : [0]) { const r = (0.019 + 0.012 * Math.exp(-y * 9) + (y > 0.9 ? (y - 0.9) * 0.13 : 0)) * (e ? 1.22 : 1); const q = ring(y + (e ? 0.004 : 0), r); if (last) for (let k = 0; k < rad; k++) { const j = (k + 1) % rad; for (const w of [last[k], q[j], last[j], last[k], q[k], q[j]]) { tp.push(w[0], w[1], w[2]); tn.push(w[3], 0.15, w[4]); const s = e ? 1 : 0.7; tc.push(0.21 * s, 0.155 * s, 0.10 * s); } } last = q; } }
  const n = detail > 1 ? 34 : detail ? 20 : 11, T = cx(1); const S = detail > 1 ? 6 : detail ? 4 : 3;
  for (let i = 0; i < n; i++) { const f = i / n, a = i * 2.39996 + R() * 0.3, up = 1.25 - f * 1.75 + (R() - 0.5) * 0.15, L = 0.40 * (0.84 + R() * 0.28), W = 0.062 * (detail ? 1 : 1.7), dir = [Math.cos(a), Math.sin(a)], sd = [-dir[1], dir[0]]; const roll = (R() - 0.5) * 0.7, dead = f > 0.93 && R() < 0.8; let x = 0.01, y = 1, e = up; const pts = [[x, y, e]]; for (let s = 1; s <= S; s++) { x += Math.cos(e) * L / S; y += Math.sin(e) * L / S; e -= (1.55 - f * 0.45) / S; pts.push([x, y, e]); }
    const V = (s, k) => { const [px, py, pe] = pts[s]; const w = W * k; return [T[0] + dir[0] * px + sd[0] * w * Math.cos(roll), py + w * Math.sin(roll) - Math.abs(k) * 0.012, T[1] + dir[1] * px + sd[1] * w * Math.cos(roll), pe]; };
    const put = (s, k) => { const q = V(s, k); pos.push(q[0], q[1], q[2]); const ny = Math.cos(q[3]) * 0.6 + 0.55, nh = -Math.sin(q[3]) * 0.4 + 0.45; const l = Math.hypot(ny, nh); nrm.push(dir[0] * nh / l, ny / l, dir[1] * nh / l); uv.push(k * 0.5 + 0.5, s / S); const sh = 0.6 + 0.4 * s / S; dead ? col.push(1.1 * sh, 0.75 * sh, 0.45 * sh) : col.push(0.62 * sh, 0.68 * sh, 0.55 * sh); };
    for (let s = 0; s < S; s++) for (const [k0, k1] of detail ? [[-1, 0], [0, 1]] : [[-1, 1]]) { put(s, k0); put(s, k1); put(s + 1, k1); put(s, k0); put(s + 1, k1); put(s + 1, k0); } }
  const mk = (p, n, c, u) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); if (u) g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); return g; };
  return { trunk: mk(tp, tn, tc), crown: mk(pos, nrm, col, uv) };
}
/** list: [[x,y,z,height,rand]], focus: [[x,z,r]] places seen from close up */
export function palmGrove(list, { leaf, focus, cast, tile = 420 }) {
  const tMat = palmGrove.t || (palmGrove.t = patchMaterial(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }))); const map = palmGrove.m || (palmGrove.m = frondTexture()), lMat = palmGrove.l || (palmGrove.l = leaf(map));
  const geo = palmGrove.g || (palmGrove.g = [0, 1, 2].map(d => [0, 1, 2].map(v => palm(v, d)))); const group = new THREE.Group(), bins = new Map();
  for (const t of list) { const d = Math.min(...focus.map(f => Math.hypot(t[0] - f[0], t[2] - f[1]) / f[2])); const det = d < 0.5 ? 2 : d < 1 ? 1 : 0; const k = Math.floor(t[0] / tile) + ',' + Math.floor(t[2] / tile) + ',' + det + ',' + Math.floor(t[4] * 2.999); if (!bins.has(k)) bins.set(k, []); bins.get(k).push(t); }
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), c = new THREE.Color();
  for (const [k, l] of bins) { const [, , det, v] = k.split(',').map(Number); for (const part of ['trunk', 'crown']) { const m = new THREE.InstancedMesh(geo[det][v][part], part === 'trunk' ? tMat : lMat, l.length); l.forEach((t, i) => { q.setFromAxisAngle(up, t[4] * 37); const w = 11 + (t[3] - 11) * 0.35; m4.compose(new THREE.Vector3(t[0], t[1] - 0.2, t[2]), q, new THREE.Vector3(w, t[3], w)); if (part === 'crown') { /* keep crowns round on tall trees */ } m.setMatrixAt(i, m4); const s = 0.8 + ((t[4] * 97) % 1) * 0.4; c.setRGB(s, s, s * 0.95); m.setColorAt(i, c); }); m.computeBoundingSphere(); m.castShadow = !!(cast && det); m.receiveShadow = det > 0; group.add(m); } }
  return group;
}

/** Simple houses: instanced boxes with windows drawn by the shader. */
export function houseMaterial(mud) {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95 }); m.userData.cacheKey = 'house' + !!mud;
  patchMaterial(m, (s) => { injectWorld(s); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLoc; varying vec3 vSz; varying vec3 vLN;').replace('#include <worldpos_vertex>', `#include <worldpos_vertex>\nvLN = normal; vSz = vec3(1.0);\n#ifdef USE_INSTANCING\nvSz = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));\n#endif\nvLoc = position * vSz;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vLoc; varying vec3 vSz; varying vec3 vLN;').replace('#include <color_fragment>', `#include <color_fragment>
      { float n = dFbm(vWPos.xz * 0.4 + vWPos.y * 0.5, 4); diffuseColor.rgb *= 0.78 + 0.4 * n; float camD = length(vWPos - cameraPosition);
        if (abs(vLN.y) < 0.5) { float u = abs(vLN.x) > 0.5 ? vLoc.z : vLoc.x, hw = (abs(vLN.x) > 0.5 ? vSz.z : vSz.x) * 0.5; float fl = ${mud ? '3.0' : '3.1'}; vec2 g = vec2(fract(u / 2.9 + 0.5), fract(vLoc.y / fl)); float id = dHash12(floor(vec2(u / 2.9 + 0.5, vLoc.y / fl)) + floor(vWPos.xz / 40.0));
          float w = step(0.33, g.x) * step(g.x, 0.67) * step(0.36, g.y) * step(g.y, ${mud ? '0.62' : '0.78'}) * step(${mud ? '0.55' : '0.25'}, id) * step(abs(u), hw - 0.7); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.045, 0.04, 0.038), w * 0.85 * (1.0 - smoothstep(900.0, 2600.0, camD)));
          ${mud ? '' : 'float sl = step(0.93, g.y); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.36, 0.33, 0.29), sl * 0.6 * (1.0 - smoothstep(500.0, 1500.0, camD)));'} } else { vec2 q = vSz.xz * 0.5 - abs(vLoc.xz); float rim = 1.0 - smoothstep(0.32, 0.42, min(q.x, q.y)); diffuseColor.rgb *= mix(0.62 + 0.25 * dNoise(vWPos.xz * 0.8), 1.08, rim); diffuseColor.rgb *= mix(1.0, 0.55, (1.0 - rim) * (1.0 - smoothstep(0.42, 1.3, min(q.x, q.y)))); } }`); });
  return m;
}
export function houses(list, mat, cast) { // [x,y,z,w,h,d,ry,[r,g,b]]
  const g = new THREE.BoxGeometry(1, 1, 1); g.translate(0, 0.5, 0); const bins = new Map(); for (const b of list) { const k = Math.floor(b[0] / 700) + ',' + Math.floor(b[2] / 700); if (!bins.has(k)) bins.set(k, []); bins.get(k).push(b); } const G = new THREE.Group(), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), c = new THREE.Color();
  for (const l of bins.values()) { const m = new THREE.InstancedMesh(g, mat, l.length); l.forEach((b, i) => { q.setFromAxisAngle(up, b[6]); m4.compose(new THREE.Vector3(b[0], b[1] - 1, b[2]), q, new THREE.Vector3(b[3], b[4] + 1, b[5])); m.setMatrixAt(i, m4); m.setColorAt(i, c.setRGB(...b[7])); }); m.computeBoundingSphere(); m.castShadow = cast; m.receiveShadow = true; G.add(m); } return G;
}

/** Wooden river boat with one tall sail; length L along +x */
export function boat(L = 24, sail = true, cargo = false) {
  const Q = new Quads(), W = L * 0.17, S = 14; const sec = (t) => { const x = (t - 0.5) * L, k = Math.pow(Math.sin(Math.PI * Math.min(0.985, Math.max(0.015, t))), 0.55), rise = Math.pow(Math.abs(t - 0.5) * 2, 3) * L * 0.12; return { x, w: W / 2 * k, y: rise + 1.1, b: rise * 0.8 - 0.5 }; }; const wood = [0.36, 0.22, 0.12];
  for (let i = 0; i < S; i++) { const a = sec(i / S), b = sec((i + 1) / S); for (const s of [1, -1]) { const A = [a.x, a.b, s * a.w * 0.35], B = [b.x, b.b, s * b.w * 0.35], C = [b.x, b.y, s * b.w], D = [a.x, a.y, s * a.w]; s > 0 ? Q.quad(A, B, C, D, 1, wood) : Q.quad(B, A, D, C, 1, wood); } Q.quad([a.x, a.y - 0.25, a.w], [b.x, b.y - 0.25, b.w], [b.x, b.y - 0.25, -b.w], [a.x, a.y - 0.25, -a.w], 1, [0.5, 0.35, 0.2]); }
  boxInto(Q, L * 0.06, 0.8, 0, 0.35, L * 0.72, 0.35, 0, 0.3, 0.08); boxInto(Q, -L * 0.22, 0.9, 0, L * 0.14, 2.2, W * 0.6, 0, 0.55);
  if (cargo) for (let i = 0; i < 4; i++) boxInto(Q, L * (0.13 + i * 0.065), 0.9, 0, L * 0.05, 1.3, W * 0.5, 0, 0.95);
  if (sail) { const n = 8, h = L * 0.62, w = L * 0.30, P = (i, j) => { const u = i / n - 0.5, v = j / n; return [L * 0.06 + 0.4 + Math.cos(u * 2.6) * L * 0.05 * Math.sin(Math.PI * (0.15 + v * 0.7)), 2.6 + v * h, u * w * (1 - v * 0.28)]; }; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1); Q.quad(a, b, c, d, 1, [0.86, 0.78, 0.62]); Q.quad(b, a, d, c, 1, [0.86, 0.78, 0.62]); } }
  return Q.build();
}
