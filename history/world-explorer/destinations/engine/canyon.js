// Canyon country: layered rock whose colours follow real layer heights, sun shadows cast by the land itself,
// a silt-and-green river, rim ledges, and scrub and rocks that appear on the ground around the camera.
import * as THREE from '../../lib/three.module.min.js';
import { NOISE, patchMaterial, ATMOS } from './shaders.js?v=56';
import { TEXAT, injectWorld, SET_NORMAL } from './materials.js?v=56';
import { slotUniforms, slotGLSL } from './surfaces.js?v=56';

export const rng = (seed) => { let s = seed >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
const lin = (v, a, b) => Math.max(0, Math.min(1, (v - a) / (b - a)));
const sm = (v, a, b) => { const t = lin(v, a, b); return t * t * (3 - 2 * t); };

// smooth 2D noise, 0..1
const hsh = (i, j) => { let h = Math.imul(i, 374761393) ^ Math.imul(j, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const vn = (x, z) => { const i = Math.floor(x), j = Math.floor(z), a = x - i, b = z - j, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b); return (hsh(i, j) * (1 - u) + hsh(i + 1, j) * u) * (1 - v) + (hsh(i, j + 1) * (1 - u) + hsh(i + 1, j + 1) * u) * v; };
// uneven ledge heights: [top, bottom, thinnest bed, thickest bed, strength]
const ledges = (() => { const R = (() => { let s = 4242; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; })(), out = []; for (const [a, b, lo, hi, k] of [[2017, 2150, 12, 34, 0.7], [1910, 2017, 107, 107, 0.62], [1572, 1826, 13, 46, 0.85], [1420, 1572, 152, 152, 0.62], [1305, 1420, 12, 30, 0.7], [1138, 1195, 57, 57, 0.7]]) { let y = a; while (y < b - 1) { let t = lo + (hi - lo) * R(); if (b - y - t < lo) t = b - y; out.push([y, y + t, k, 0.18 + 0.2 * R()]); y += t; } } return out; })();

/** Rock layers: bottoms = [[name, height]...] from rim to river; off = grid of height shifts, because the layers tilt and are broken by faults. */
export class Layers {
  constructor(d, near) {
    this.g = d.grid; this.off = d.off; this.x0 = near.x0; this.z0 = near.z0; this.span = d.span; this.b = d.bottoms.map(q => q[1]); this.names = d.bottoms.map(q => q[0]).concat('Vishnu');
    const half = new Uint16Array(this.g * this.g); d.off.forEach((v, i) => { half[i] = THREE.DataUtils.toHalfFloat(v); });
    const t = this.tex = new THREE.DataTexture(half, this.g, this.g, THREE.RedFormat, THREE.HalfFloatType); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true;
  }
  offset(x, z) { const G = this.g, fx = Math.max(0, Math.min(G - 1.001, (x - this.x0) / this.span * (G - 1))), fz = Math.max(0, Math.min(G - 1.001, (z - this.z0) / this.span * (G - 1))), i = fx | 0, j = fz | 0, a = fx - i, b = fz - j, k = j * G + i, o = this.off; return (o[k] * (1 - a) + o[k + 1] * a) * (1 - b) + (o[k + G] * (1 - a) + o[k + G + 1] * a) * b; }
  index(x, y, z) { const h = y - this.offset(x, z); for (let i = 0; i < this.b.length; i++) if (h > this.b[i]) return i; return this.b.length; }
  /** push the ground sideways a little so cliffs break into buttresses and alcoves instead of smooth curves */
  warp(x, z) { const a = vn(x / 62, z / 62) - 0.5, b = vn(x / 62 + 31, z / 62 + 17) - 0.5, c = vn(x / 23 + 5, z / 23) - 0.5, d = vn(x / 23, z / 23 + 9) - 0.5; return [x + a * 34 + c * 15, z + b * 34 + d * 15]; }
  /** sharpen soft elevation data into the ledge-and-slope steps that hard and soft beds make */
  terrace(x, z, h) {
    const o = this.offset(x, z), v = h - o; if (v < 1138 || v > 2150) return h; const w = v + (vn(x / 170, z / 170) - 0.5) * 9; let lo = 0, hi = ledges.length - 1; if (w < ledges[0][0] || w >= ledges[hi][1]) return h;
    while (lo < hi) { const m = (lo + hi + 1) >> 1; if (ledges[m][0] <= w) lo = m; else hi = m - 1; } const L = ledges[lo]; if (w >= L[1]) return h; const p = L[1] - L[0], t = (w - L[0]) / p, n = vn(x / 95 + lo * 7.3, z / 95 - lo * 3.1), k = L[2] * sm(n, 0.12, 0.55); // each ledge comes and goes along the wall
    return h + (sm(t, L[3], L[3] + 0.42) - t) * p * k;
  }
}

/** Which ground can the sun reach? A pass over the height map marches toward the sun; a second one measures open sky. */
export class SunField {
  constructor(renderer, field, size = 1024) {
    this.r = renderer; const f = new Float32Array(field.data), t = new THREE.DataTexture(f, field.w, field.h, THREE.RedFormat, THREE.FloatType); t.magFilter = t.minFilter = THREE.NearestFilter; t.needsUpdate = true;
    const mk = () => new THREE.WebGLRenderTarget(size, size, { type: THREE.UnsignedByteType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false }); this.sun = mk(); this.sky = mk();
    const w = field.w * field.step; this.u = { tH: { value: t }, uN: { value: new THREE.Vector2(field.w, field.h) }, uW: { value: w }, uD: { value: new THREE.Vector3(0, 1, 0) }, uSky: { value: 0 } };
    this.uniforms = { tSunV: { value: this.sun.texture }, tSkyV: { value: this.sky.texture }, uSunR: { value: new THREE.Vector4(field.x0 - field.step / 2, field.z0 - field.step / 2, w, w) } };
    this.mat = new THREE.ShaderMaterial({ uniforms: this.u, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: `precision highp float; varying vec2 v; uniform sampler2D tH; uniform vec2 uN; uniform float uW; uniform vec3 uD; uniform float uSky;
      float H(vec2 p){ vec2 q = p * uN - 0.5; vec2 i = floor(q), f = q - i; ivec2 a = ivec2(clamp(i, vec2(0.0), uN - 2.0)); return mix(mix(texelFetch(tH, a, 0).r, texelFetch(tH, a + ivec2(1, 0), 0).r, f.x), mix(texelFetch(tH, a + ivec2(0, 1), 0).r, texelFetch(tH, a + ivec2(1, 1), 0).r, f.x), f.y); }
      void main(){ float h0 = H(v) + 3.0; if (uSky < 0.5) { vec2 d = uD.xz / max(length(uD.xz), 1e-4); float ta = uD.y / max(length(uD.xz), 1e-4), vis = 1.0, s = 14.0; for (int i = 0; i < 90; i++) { vec2 p = v + d * s / uW; if (p.x < 0.0 || p.y < 0.0 || p.x > 1.0 || p.y > 1.0) break; float y = h0 + ta * s; if (y > 2420.0) break; vis = min(vis, 0.5 + (y - H(p)) / (s * 0.03 + 5.0)); if (vis <= 0.0) break; s *= 1.055; s += 4.0; } gl_FragColor = vec4(vec3(clamp(vis, 0.0, 1.0)), 1.0); }
        else { float o = 0.0; for (int a = 0; a < 12; a++) { float an = float(a) * 0.5236 + 0.2; vec2 d = vec2(cos(an), sin(an)); float m = 0.0, s = 20.0; for (int i = 0; i < 11; i++) { vec2 p = clamp(v + d * s / uW, 0.0, 1.0); m = max(m, (H(p) - h0) / s); s *= 1.65; } o += 1.0 - m / sqrt(1.0 + m * m); } gl_FragColor = vec4(vec3(o / 12.0), 1.0); } }` });
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.scene = new THREE.Scene(); const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.mat); q.frustumCulled = false; this.scene.add(q); this.last = new THREE.Vector3(9, 9, 9); this.pass(this.sky, 1);
  }
  pass(rt, sky) { this.u.uSky.value = sky; const o = this.r.getRenderTarget(), s = this.r.shadowMap.autoUpdate; this.r.shadowMap.autoUpdate = false; this.r.setRenderTarget(rt); this.r.render(this.scene, this.cam); this.r.setRenderTarget(o); this.r.shadowMap.autoUpdate = s; }
  update(dir) { if (this.last.distanceTo(dir) < 0.004) return; this.last.copy(dir); this.u.uD.value.copy(dir).normalize(); this.pass(this.sun, 0); }
  /** make any lit material obey the canyon's own shadows and warm bounce light */
  light(mat) {
    const U = this.uniforms; return patchMaterial(mat, (s) => { Object.assign(s.uniforms, U);
      s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform sampler2D tSunV; uniform sampler2D tSkyV; uniform vec4 uSunR;\nvoid main() {')
        .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        #ifdef USE_FOG
        { vec2 q = (vAtmWorld.xz - uSunR.xy) / uSunR.zw; float inside = step(0.002, q.x) * step(0.002, q.y) * step(q.x, 0.998) * step(q.y, 0.998); float sv = mix(1.0, texture2D(tSunV, q).r, inside), ao = mix(0.85, texture2D(tSkyV, q).r, inside);
          reflectedLight.directDiffuse *= sv; reflectedLight.directSpecular *= sv; reflectedLight.indirectDiffuse *= 0.32 + 0.78 * ao; reflectedLight.indirectSpecular *= ao * ao;
          #if NUM_DIR_LIGHTS > 0
          reflectedLight.indirectDiffuse += diffuseColor.rgb * directionalLights[0].color * vec3(0.060, 0.034, 0.020) * (1.0 - ao * 0.5) * smoothstep(0.0, 0.3, uSunDir.y); // sunlit red walls light the shade
          #endif
        }
        #endif`); });
  }
}

export function canyonMaterial({ quality, layers, mask, sun, far = false }) {
  const bare = quality.level === 'low';
  const low = quality.level === 'low' || far, m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.96, metalness: 0, envMapIntensity: 0.55 }); m.userData.cacheKey = 'canyon' + (low ? 0 : 1);
  const u = { tOff: { value: layers.tex }, uOffR: { value: new THREE.Vector4(layers.x0, layers.z0, layers.span, layers.g) }, uB: { value: layers.b }, uPick: CANYON.uPick, uPickK: CANYON.uPickK, tMask: { value: mask ? mask.tex : null }, uMaskR: { value: mask ? new THREE.Vector4(mask.x0, mask.z0, mask.w, mask.d) : new THREE.Vector4(0, 0, 1, 1) }, uClouds: CANYON.uClouds, ...slotUniforms('cliff', 'Cl', 2.7), ...slotUniforms('cracks', 'Cr', 3), ...slotUniforms('dirt', 'Di', 2.2) };
  patchMaterial(m, (shader) => {
    Object.assign(shader.uniforms, u); injectWorld(shader);
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>
      uniform sampler2D tOff; uniform vec4 uOffR; uniform float uB[9]; uniform float uPick; uniform float uPickK; uniform sampler2D tMask; uniform vec4 uMaskR; uniform float uClouds; vec3 gCol; vec3 gNW; vec3 gGlow; float gHill;
      ${slotGLSL('Cl')} ${slotGLSL('Cr')} ${slotGLSL('Di')} ${TEXAT}`)
      .replace('void main() {', 'float bedN(float h, float s){ return dNoise(vec2(h * s, s * 37.0)); }\nfloat wallN(vec3 P, float w, float s, float v, float o){ float a = w < 0.98 ? dFbm(vec2(P.z / s + o, P.y / v), ' + (low ? 2 : 3) + ') : 0.0, b = w > 0.02 ? dFbm(vec2(P.x / s + o + 5.0, P.y / v), ' + (low ? 2 : 3) + ') : 0.0; return mix(a, b, w); }\nvoid main() {')
      .replace('#include <map_fragment>', `{
        vec3 P = vWPos, N = normalize(vWNrm); float camD = length(P - cameraPosition), slope = 1.0 - N.y; vec2 T2 = normalize(vec2(-N.z, N.x) + 1e-4); float ww = N.z * N.z / max(N.x * N.x + N.z * N.z, 1e-5); ww = smoothstep(0.38, 0.62, ww);
        vec2 ou = (clamp((P.xz - uOffR.xy) / uOffR.z, 0.0, 1.0) * (uOffR.w - 1.0) + 0.5) / uOffR.w; float h = P.y - texture2D(tOff, ou).r;
        float big = dFbm(P.xz / 210.0, 3), mid = dFbm(P.xz / 34.0 + 4.0, ${low ? 2 : 4}), fn = dNoise(P.xz / 2.6 + P.y / 3.0);
        float hw = h + (big - 0.5) * 16.0 + (mid - 0.5) * 5.0; float px = max(1.2, fwidth(hw) * 0.8);
        // bedding: thick beds, thin beds and fine lines, each fading out before it can shimmer
        float ph = fwidth(h); float b1 = bedN(hw, 0.075), b2 = mix(0.5, bedN(hw, 0.29), smoothstep(3.0, 1.0, ph)), b3 = mix(0.5, bedN(h + (mid - 0.5) * 2.0, 1.15), smoothstep(0.8, 0.25, ph));
        float joints = wallN(P, ww, 13.0, 70.0, 0.0), streak = wallN(P, ww, 8.0, 150.0, 9.0), crack = abs(wallN(P, ww, 26.0, 210.0, 4.0) - 0.5); crack = smoothstep(0.060, 0.0, crack); float brk = dFbm(P.xz / 46.0 + P.y / 60.0, 2); b1 = mix(0.5, b1, 0.35 + 0.65 * smoothstep(0.3, 0.6, brk)); b2 = mix(0.5, b2, 0.3 + 0.7 * smoothstep(0.35, 0.65, joints));
        float face = smoothstep(0.16, 0.42, slope + (mid - 0.5) * 0.14);   // bare rock against loose slope
        int L = 9; for (int i = 8; i >= 0; i--) if (hw > uB[i]) L = i;
        vec3 rock, soil; float veg, grain = b1 * 0.5 + b2 * 0.32 + b3 * 0.18, ledge = 0.6, joint = 0.35;
        if (L == 0) { rock = mix(vec3(0.33, 0.265, 0.185), vec3(0.50, 0.435, 0.33), grain); soil = vec3(0.30, 0.225, 0.145); veg = 0.72; }
        else if (L == 1) { rock = mix(vec3(0.36, 0.255, 0.165), vec3(0.47, 0.375, 0.265), grain); soil = vec3(0.33, 0.225, 0.14); veg = 0.7; }
        else if (L == 2) { rock = mix(vec3(0.47, 0.36, 0.235), vec3(0.62, 0.52, 0.375), grain * 0.6 + 0.2); soil = vec3(0.36, 0.24, 0.15); veg = 0.3; ledge = 0.25; joint = 0.8; }
        else if (L == 3) { rock = mix(vec3(0.27, 0.085, 0.040), vec3(0.37, 0.140, 0.070), grain); soil = vec3(0.32, 0.122, 0.064); veg = 0.45; ledge = 0.35; }
        else if (L == 4) { rock = mix(vec3(0.25, 0.082, 0.042), vec3(0.46, 0.215, 0.120), smoothstep(0.25, 0.75, grain)); soil = vec3(0.33, 0.135, 0.075); veg = 0.42; ledge = 1.0; }
        else if (L == 5) { rock = mix(vec3(0.31, 0.105, 0.058), vec3(0.45, 0.205, 0.125), grain * 0.5 + 0.25 * big + 0.1); rock = mix(rock, vec3(0.36, 0.30, 0.245), smoothstep(0.56, 0.74, streak) * 0.55); soil = vec3(0.34, 0.165, 0.10); veg = 0.25; ledge = 0.35; joint = 1.0; }
        else if (L == 6) { rock = mix(vec3(0.27, 0.205, 0.135), vec3(0.40, 0.325, 0.225), grain); rock = mix(rock, vec3(0.36, 0.175, 0.105), smoothstep(0.45, 0.8, streak) * 0.5); soil = vec3(0.30, 0.225, 0.15); veg = 0.4; ledge = 0.9; }
        else if (L == 7) { rock = mix(vec3(0.185, 0.170, 0.115), vec3(0.285, 0.250, 0.165), grain); rock = mix(rock, vec3(0.27, 0.15, 0.09), smoothstep(0.62, 0.8, b1) * 0.5); soil = mix(vec3(0.235, 0.200, 0.130), vec3(0.315, 0.240, 0.155), smoothstep(0.3, 0.7, big * 0.6 + mid * 0.4)); veg = 0.55; ledge = 0.4; }
        else if (L == 8) { rock = mix(vec3(0.215, 0.135, 0.078), vec3(0.36, 0.250, 0.155), grain); soil = vec3(0.27, 0.195, 0.125); veg = 0.4; ledge = 1.0; }
        else { // dark basement rock with pale pink bands standing on edge
          float fol = dFbm(vec2(dot(P.xz, vec2(0.8, -0.6)) / 7.0 + P.y / 42.0, dot(P.xz, vec2(0.6, 0.8)) / 60.0), 4); rock = mix(vec3(0.060, 0.048, 0.046), vec3(0.165, 0.130, 0.112), fol); float vein = abs(dFbm(vec2(dot(P.xz, vec2(0.75, -0.66)) / 48.0 + P.y / 95.0, P.y / 120.0) + 3.0, 4) - 0.5);
          rock = mix(rock, vec3(0.235, 0.140, 0.115), smoothstep(0.022, 0.006, vein) * 0.7 * smoothstep(0.48, 0.62, big) * smoothstep(0.25, 0.5, slope)); soil = vec3(0.185, 0.145, 0.115); veg = 0.35; ledge = 0.0; joint = 0.7; grain = fol; }
        vec3 col = rock * (0.80 + 0.40 * joints * joint + 0.2 * (1.0 - joint)); col *= mix(1.0, 0.62 + 0.62 * smoothstep(0.25, 0.7, b2 * 0.6 + b1 * 0.4), ledge * 0.75);
        col = mix(col, col * vec3(0.46, 0.36, 0.34), smoothstep(0.56, 0.76, streak) * joint * 0.6); col *= 1.0 - 0.32 * crack * max(joint, 0.35); // dark mineral streaks down the cliffs
        // red dust washes down from the Hermit and Supai over the layers below
        soil = mix(soil, vec3(0.335, 0.150, 0.085), (L == 5 || L == 6 ? 0.45 : 0.0) * (0.5 + big * 0.5)); soil *= 0.78 + 0.44 * mid; soil *= 0.90 + 0.2 * fn;
        float gully = wallN(P, ww, 19.0, 170.0, 2.0); soil *= 0.82 + 0.36 * gully;
        vec3 nn = vec3(0.0); float nk = 0.0;
        ${low ? '' : `if (uTexCl > 0.5 && camD < 1400.0) { float tk = smoothstep(1400.0, 160.0, camD); vec3 w3 = pow(abs(N), vec3(4.0)); w3 /= (w3.x + w3.y + w3.z); float sc = camD < 60.0 ? 1.0 : 2.4;
          vec3 rt = texAT(tAlbCl, P.zy, uSizeCl * sc) * w3.x + texAT(tAlbCr, P.xz, uSizeCr * sc) * w3.y + texAT(tAlbCl, P.xy, uSizeCl * sc) * w3.z; float g = lum3(rt); col *= mix(1.0, clamp(g / 0.16, 0.35, 1.75), tk * 0.72);
          vec3 dt = texAT(tAlbDi, P.xz, uSizeDi); soil *= mix(1.0, clamp(lum3(dt) / 0.30, 0.45, 1.6), smoothstep(400.0, 40.0, camD) * 0.85);
          vec2 rp = w3.x > w3.z ? P.zy : P.xy; float pvN = dFbm(P.xz / 6.5 + 11.0, 4) + (dFbm(P.xz / 31.0, 3) - 0.5) * 0.5, pv = smoothstep(0.50, 0.56, pvN + (ledge - 0.6) * 0.12) * smoothstep(420.0, 120.0, camD) * (L == 7 || L == 3 ? 0.35 : 0.9); vec3 pt = texAT(tAlbCr, P.xz, uSizeCr); float lip = smoothstep(0.50, 0.53, pvN) * smoothstep(0.60, 0.54, pvN); soil = mix(soil, rock * (L < 3 ? 0.74 : 1.0) * clamp(lum3(pt) / 0.20, 0.35, 1.5) * (1.0 - 0.45 * lip), pv); soil *= L < 3 ? 0.88 : 1.0;
          nn = mix(mix(nrmAT(tNrmDi, P.xz, uSizeDi), nrmAT(tNrmCr, P.xz, uSizeCr) * 1.4, pv), nrmAT(tNrmCl, rp, uSizeCl * sc), face); nk = smoothstep(900.0, 60.0, camD) * 0.75; }`}
        // scrub: scattered dark dots that keep their distance from one another
        float vg = veg * smoothstep(0.52, 0.22, slope) * smoothstep(${bare ? '25.0, 120.0' : quality.level === 'high' ? '330.0, 560.0' : '220.0, 380.0'}, camD); vec4 c1 = dCell(P.xz / 6.6), c2 = dCell(P.xz / 3.1 + 9.0); float fadeC = smoothstep(4200.0, 1200.0, camD), id = dHash12(c1.zw), id2 = dHash12(c2.zw);
        float dots = (1.0 - smoothstep(0.05 + id * 0.05, 0.13 + id * 0.12 + fn * 0.06, c1.x)) * step(1.0 - vg, id) , dots2 = (1.0 - smoothstep(0.08, 0.16 + id2 * 0.14, c2.x)) * step(1.0 - vg * 0.7, id2); float dv = max(dots, dots2 * 0.8) * fadeC;
        vec3 bush = mix(vec3(0.052, 0.058, 0.034), vec3(0.120, 0.112, 0.072), id2); soil = mix(soil, bush, dv); soil = mix(soil, vec3(0.150, 0.140, 0.082), veg * 0.42 * (1.0 - fadeC) * smoothstep(0.5, 0.2, slope));
        if (h > uB[0] + 18.0 || P.y > 2230.0) { float fo = smoothstep(0.40, 0.18, slope) * smoothstep(0.30, 0.48, big * 0.6 + mid * 0.4); vec4 t1 = dCell((P.xz + (mid - 0.5) * 6.0) / 6.4); float dome = 1.0 - smoothstep(0.0, 0.62, t1.x); vec3 pine = mix(vec3(0.026, 0.040, 0.017), vec3(0.070, 0.086, 0.036), dome * (0.5 + 0.5 * dHash12(t1.zw))); float near = smoothstep(70.0, 330.0, camD); soil = mix(soil, mix(pine, vec3(0.048, 0.060, 0.028), smoothstep(1500.0, 4200.0, camD)), fo * near * mix(smoothstep(0.1, 0.4, dome), 0.82, smoothstep(900.0, 3000.0, camD))); }
        // green oasis and road/trail map
        gHill = face; col = mix(soil, col, face);
        vec2 mu = (P.xz - uMaskR.xy) / uMaskR.zw; if (mu.x > 0.0 && mu.y > 0.0 && mu.x < 1.0 && mu.y < 1.0) { vec4 mk = texture2D(tMask, mu); col = mix(col, vec3(0.115, 0.110, 0.105) * (0.85 + 0.3 * fn), mk.r); col = mix(col, vec3(0.47, 0.315, 0.20), mk.g * 0.75 * smoothstep(20.0, 90.0, camD)); col = mix(col, mix(vec3(0.050, 0.085, 0.022), vec3(0.120, 0.150, 0.042), mid), mk.b * 0.8 * (1.0 - face)); }
        gGlow = vec3(0.0);
        if (uPickK > 0.001) { float is = abs(float(L) - uPick) < 0.5 ? 1.0 : 0.0; float gy = lum3(col); col = mix(col, mix(vec3(gy) * 0.55, col, 0.22), uPickK * (1.0 - is)); col = mix(col, col * 1.12 + vec3(0.030, 0.018, 0.0), is * uPickK); float ed = 1.0 - smoothstep(0.0, px * 2.0, min(uPick < 8.5 ? abs(hw - uB[int(uPick)]) : 99.0, uPick > 0.5 ? abs(hw - uB[int(uPick) - 1]) : 99.0)); gGlow = (vec3(0.17, 0.105, 0.022) * is + vec3(0.9, 0.62, 0.18) * ed * smoothstep(0.05, 0.25, slope)) * uPickK; }
        // slow cloud shadows
        float cs = smoothstep(0.50, 0.66, dFbm(P.xz / 2600.0 + uTime * 0.0035, 2)); col *= 1.0 - 0.42 * cs * uClouds;
        gCol = max(vec3(0.0), mix(vec3(lum3(col)), col, 1.16));
        // relief: beds stick out or cut back, joints split the cliffs
        vec3 nW = N; if (face > 0.02) { float e = 0.9; float d1 = (bedN(hw + e, 0.29) - bedN(hw - e, 0.29)) * smoothstep(3.0, 1.0, ph) + (bedN(hw + 2.5, 0.075) - bedN(hw - 2.5, 0.075)) * 0.7; nW = normalize(nW - vec3(0.0, d1 * 0.95 * max(ledge, 0.25), 0.0) * face); }
        { float Hb = mix(gully * 5.0 * smoothstep(0.05, 0.2, slope), (joints * 7.0 - crack * 0.9) * max(joint, 0.4), face) * smoothstep(7000.0, 1500.0, camD); vec3 px3 = dFdx(P), py3 = dFdy(P), r1 = cross(py3, N), r2 = cross(N, px3); float dt = dot(px3, r1); vec3 gr = sign(dt) * (dFdx(Hb) * r1 + dFdy(Hb) * r2) / max(abs(dt), 1e-6); float gl3 = length(gr); nW = normalize(nW - gr * min(1.0, 0.9 / max(gl3, 1e-4))); }
        if (dv > 0.01) nW = normalize(nW + vec3(P.x / 6.6 - c1.z - 0.5, 0.0, P.z / 6.6 - c1.w - 0.5) * 0.7 * dv);
        if (nk > 0.0) { vec3 Tt = normalize(cross(vec3(0.0, 0.0, 1.0), N)); vec3 Bt = cross(N, Tt); nW = normalize(nW + (Tt * nn.x + Bt * nn.y) * nk); }
        gNW = nW;
      }
      diffuseColor.rgb = gCol;`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += gGlow;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n{ vec3 nW = gNW; ${SET_NORMAL} }`);
    if (!shader.fragmentShader.includes('uniform float uTime')) shader.fragmentShader = shader.fragmentShader.replace('uniform sampler2D tOff;', 'uniform float uTime; uniform sampler2D tOff;');
  });
  return sun ? sun.light(m) : m;
}
export const CANYON = { uPick: { value: 0 }, uPickK: { value: 0 }, uClouds: { value: 1 } };

/** The Colorado: deep green with tan shallows, sliding current lines and white rapids where side canyons have dropped boulders. */
export function canyonWater(q) {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.12, metalness: 0, transparent: true, side: THREE.DoubleSide, envMapIntensity: 0.42 }); m.userData.cacheKey = 'colorado' + q.level;
  patchMaterial(m, (shader) => { shader.uniforms.uTime = ATMOS.uTime; injectWorld(shader);
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nattribute float aFoam; varying float vFoam; varying vec2 vRv;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvRv = uv; vFoam = aFoam;');
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uTime; varying float vFoam; varying vec2 vRv; vec3 wA; vec3 wN; float wK; float wR;')
      .replace('#include <map_fragment>', `{ float camD = length(vWPos - cameraPosition), f1 = 1.0 / (1.0 + camD * 0.0022); vec2 f = vec2(vRv.x * 90.0, vRv.y - uTime * 2.4); float rough = vFoam;
        float n1 = dFbm(f * vec2(0.10, 0.035), 4), n2 = dFbm(vec2(f.x * 0.42, (vRv.y - uTime * 3.4) * 0.16) + 5.0, 4), n3 = dNoise(f * vec2(1.6, 0.8) + uTime * 0.5); float edge = min(vRv.x, 1.0 - vRv.x);
        float foam = smoothstep(0.62, 0.86, n2 * 0.72 + n3 * 0.2 + rough * 0.36) * rough; foam += smoothstep(0.03, 0.0, edge) * 0.35 * n2;
        vec3 V = normalize(cameraPosition - vWPos); float fr = pow(1.0 - max(V.y, 0.0), 4.0); wA = mix(vec3(0.018, 0.050, 0.034), vec3(0.046, 0.088, 0.056), n1); wA = mix(wA, vec3(0.150, 0.150, 0.092), smoothstep(0.17, 0.0, edge) * 0.75); wA = mix(wA, vec3(${q.env ? '0.05, 0.075, 0.07' : '0.24, 0.30, 0.34'}), fr * 0.7); wA = mix(wA, vec3(0.74, 0.77, 0.74), clamp(foam, 0.0, 1.0));
        wR = mix(0.16, 0.8, clamp(foam, 0.0, 1.0)); wK = smoothstep(0.0, 0.035, edge); wN = normalize(vec3((n1 - 0.5) * 0.22 + (n3 - 0.5) * 0.16 * f1 + (n2 - 0.5) * rough * 0.7, 1.0, (n2 - 0.5) * (0.22 + rough * 0.7) * f1)); }
      diffuseColor.rgb = wA; diffuseColor.a = wK;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = wR;').replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n{ vec3 nW = wN; ${SET_NORMAL} }`); });
  return m;
}

/** Stacked, broken limestone ledges like the ones at the rim overlooks. spots: [x, z, size, heading] */
export function rimLedges(spots, ground, mat, seed = 5) {
  const pos = [], R = rng(seed); const tri = (a, b, c) => pos.push(...a, ...b, ...c);
  for (const [cx, cz, size, head, drop = 0] of spots) {
    let y = ground(cx, cz) - size * 0.25 - drop; const n = 15 + Math.floor(R() * 6), ph = R() * 6; let rx = size * (0.8 + R() * 0.3), rz = size * (0.55 + R() * 0.25), ox = 0, oz = 0; const layers = 4 + Math.floor(R() * 4); const co = Math.cos(head), si = Math.sin(head);
    const jag = Array.from({ length: n }, () => 0.9 + R() * 0.16), bite = () => { const at = Math.floor(R() * n), w = 3 + Math.floor(R() * 3), d = 0.68 + R() * 0.2; for (let q = 0; q < w; q++) jag[(at + q) % n] *= q === 0 || q === w - 1 ? (1 + d) / 2 : d; }; bite();
    for (let L = 0; L < layers; L++) {
      const h = size * (R() < 0.35 ? 0.05 + R() * 0.04 : 0.10 + R() * 0.17), k = 1 - L * (0.02 + R() * 0.055), inn = 0.93 + R() * 0.06, tilt = (R() - 0.5) * 0.05; const ring = (r, yy) => jag.map((j, i) => { const a = (i + 0.42 * Math.sin(i * 7 + ph + L * 2)) / n * 6.283, u = Math.cos(a) * rx * j * k * r + ox, v = Math.sin(a) * rz * j * k * r + oz; return [cx + u * co - v * si, yy + u * tilt + (r > 0.9 && yy > y + h * 0.5 ? (R() - 0.6) * h * 0.3 : 0), cz + u * si + v * co]; });
      const low = ring(inn, y), a1 = ring(1.0, y + h * 0.16), a2 = ring(1.0, y + h * 0.88), top = ring(0.95, y + h), c = [cx + ox * co - oz * si, y + h * 1.02, cz + ox * si + oz * co];
      for (let i = 0; i < n; i++) { const j = (i + 1) % n; for (const [A, B] of [[low, a1], [a1, a2], [a2, top]]) { tri(A[i], B[i], B[j]); tri(A[i], B[j], A[j]); } tri(top[i], c, top[j]); }
      y += h * 0.97; ox += (R() - 0.5) * size * 0.16; oz += (R() - 0.5) * size * 0.16; for (let i = 0; i < n; i++) jag[i] = Math.max(0.55, Math.min(1.12, jag[i] + (R() - 0.45) * 0.14)); if (R() < 0.6) bite();
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); g.computeBoundingSphere(); const m = new THREE.Mesh(g, mat); return m;
}
export function ledgeMaterial(tone = 0) {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, metalness: 0, envMapIntensity: 0.6, side: THREE.DoubleSide }); m.userData.cacheKey = 'ledge' + tone; const U = { ...slotUniforms('cliff', 'Cl', 2.7), ...slotUniforms('cracks', 'Cr', 3) };
  return patchMaterial(m, (s) => { Object.assign(s.uniforms, U); injectWorld(s); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n#ifdef USE_INSTANCING\nattribute float aTone;\n#endif\nvarying float vTone;').replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\nvTone = aTone;\n#else\nvTone = ' + tone.toFixed(1) + ';\n#endif');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying float vTone; vec3 gNW; ${slotGLSL('Cl')} ${slotGLSL('Cr')} ${TEXAT}`).replace('#include <map_fragment>', `{ vec3 P = vWPos, N = normalize(vWNrm); vec3 w = pow(abs(N), vec3(4.0)); w /= w.x + w.y + w.z; float g = 0.5; vec3 nn = vec3(0.0); if (uTexCl > 0.5) { vec3 t = texAT(tAlbCl, P.zy, uSizeCl) * w.x + texAT(tAlbCr, P.xz, uSizeCr) * w.y + texAT(tAlbCl, P.xy, uSizeCl) * w.z; g = clamp(lum3(t) / 0.20, 0.35, 1.9) * 0.5; nn = w.y > 0.5 ? nrmAT(tNrmCr, P.xz, uSizeCr) : nrmAT(tNrmCl, w.x > w.z ? P.zy : P.xy, uSizeCl); }
        float bed = dNoise(vec2(P.y * 5.0, 3.0)) * 0.5 + dNoise(vec2(P.y * 13.0, 8.0)) * 0.5, li = dFbm(P.xz * 0.9 + P.y, 4); vec3 pale = mix(vec3(0.33, 0.25, 0.165), vec3(0.56, 0.475, 0.35), li), red = mix(vec3(0.27, 0.100, 0.055), vec3(0.44, 0.215, 0.125), li), dk = mix(vec3(0.085, 0.068, 0.062), vec3(0.20, 0.155, 0.13), li), tan3 = mix(vec3(0.17, 0.115, 0.070), vec3(0.29, 0.205, 0.125), li);
        vec3 c = vTone < 0.5 ? pale : vTone < 1.5 ? red : vTone < 2.5 ? tan3 : dk; c *= 0.30 + 1.4 * g; c *= mix(1.0, 0.55 + 0.7 * bed, 1.0 - w.y); c *= 0.86; c = mix(c, vec3(0.13, 0.115, 0.085), smoothstep(0.60, 0.74, dFbm(P.xz * 2.1 + P.y * 1.7, 4)) * 0.5); c = mix(c, vec3(0.34, 0.33, 0.20), smoothstep(0.66, 0.76, dFbm(P.xz * 3.1 - P.y + 7.0, 4)) * 0.45);
        diffuseColor.rgb = c; vec3 Tt = normalize(cross(vec3(0.0, 0.0, 1.0), N)); gNW = normalize(N + (Tt * nn.x + cross(N, Tt) * nn.y) * 0.75); }`).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n{ vec3 nW = gNW; nW *= gl_FrontFacing ? 1.0 : -1.0; ${SET_NORMAL} }`); });
}

/** Scrub and loose rocks on the ground near the camera only. Each tile always grows the same plants, so nothing moves when you come back. */
export class NearField {
  constructor(scene, { ground, kinds, tile = 34, reach = 5, accept, inner = -1, up = 420 }) { // kinds: [{geos, mat, max, per, size:[a,b], rule(x,y,z)->0..1, tint(r), tone(x,y,z), sink}]
    this.o = { ground, tile, reach, accept, inner, up }; this.key = ''; this.cache = new Map(); this.group = new THREE.Group(); this.group.name = 'nearfield'; scene.add(this.group);
    this.kinds = kinds.map(k => ({ ...k, m: k.geos.map(g => { const c = Math.ceil(k.max / k.geos.length); if (k.tone) { g = g.clone(); g.setAttribute('aTone', new THREE.InstancedBufferAttribute(new Float32Array(c), 1)); } const m = new THREE.InstancedMesh(g, k.mat, c); m.count = 0; m.frustumCulled = false; m.castShadow = !!k.cast; m.receiveShadow = true; m.setColorAt(0, new THREE.Color(1, 1, 1)); this.group.add(m); return m; }) }));
  }
  make(i, j) {
    const R = rng((i * 73856093) ^ (j * 19349663) ^ 77), t = this.o.tile, g = this.o.ground, out = []; R(); R();
    this.kinds.forEach((k, ki) => { for (let n = 0; n < k.per; n++) { const x = (i + R()) * t, z = (j + R()) * t, a = R(), s = R(), v = R(), c = R(); const y = g(x, z), dx = g(x + 1.5, z) - g(x - 1.5, z), dz = g(x, z + 1.5) - g(x, z - 1.5), sl = Math.hypot(dx, dz) / 3; if (a > k.rule(x, y, z, sl)) continue; if ((this.o.accept && !this.o.accept(x, z)) || (k.ok && !k.ok(x, z))) continue; out.push([ki, x, y, z, k.size[0] + (k.size[1] - k.size[0]) * s * s, v * 6.283, Math.floor(c * k.geos.length), c, sl]); } }); return out;
  }
  update(cam) {
    const t = this.o.tile, r = this.o.reach, ci = Math.floor(cam.position.x / t), cj = Math.floor(cam.position.z / t); const hi = cam.position.y - this.o.ground(cam.position.x, cam.position.z) > this.o.up; const key = hi ? 'off' : ci + ',' + cj; if (key === this.key) return; this.key = key; this.group.visible = !hi; if (hi) return;
    const want = []; for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (a * a + b * b <= r * r + 1 && a * a + b * b > this.o.inner * this.o.inner * Math.sign(this.o.inner)) want.push([a * a + b * b, ci + a, cj + b]); want.sort((p, q) => p[0] - q[0]);
    const n = this.kinds.map(k => k.m.map(() => 0)), M = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), P = new THREE.Vector3(), S = new THREE.Vector3(), col = new THREE.Color();
    for (const [, i, j] of want) { const kk = i + ',' + j; let L = this.cache.get(kk); if (!L) { L = this.make(i, j); this.cache.set(kk, L); if (this.cache.size > 600) this.cache.delete(this.cache.keys().next().value); }
      for (const [ki, x, y, z, s, a, v, c] of L) { const k = this.kinds[ki], m = k.m[v], id = n[ki][v]; if (id >= m.instanceMatrix.count) continue; q.setFromAxisAngle(up, a); M.compose(P.set(x, y - s * (k.sink || 0.05), z), q, S.set(s * (0.85 + c * 0.4), s * (k.flat || 1) * (0.8 + c * 0.4), s)); m.setMatrixAt(id, M); const w = k.tint ? k.tint(c, x, y, z) : [1, 1, 1]; m.setColorAt(id, col.setRGB(...w)); if (k.tone) m.geometry.attributes.aTone.setX(id, k.tone(x, y, z)); n[ki][v]++; } }
    this.kinds.forEach((k, ki) => k.m.forEach((m, v) => { m.count = n[ki][v]; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; if (k.tone) m.geometry.attributes.aTone.needsUpdate = true; }));
  }
}

/** A footpath: flat tread with a low edge on the open side, laid on the ground as it is drawn. pts: [x, z, y] */
export function trailMesh(pts, width, mat, tone) {
  const col = [], pos = [], uv = [], idx = []; let s = 0; const n = pts.length;
  for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)]; let tx = b[0] - a[0], tz = b[1] - a[1]; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l; const p = pts[i]; if (i) s += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]); const w = width / 2; for (const [o, d] of [[-w - 0.7, -3.2], [-w, 0], [0, 0.03], [w, 0], [w + 0.7, -3.2]]) { pos.push(p[0] - tz * o, p[2] + d, p[1] + tx * o); col.push(...tone(p)); uv.push(o, s); } if (i < n - 1) for (let k = 0; k < 4; k++) { const v = i * 5 + k; idx.push(v, v + 1, v + 5, v + 1, v + 6, v + 5); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('aTc', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); g.computeBoundingSphere(); const m = new THREE.Mesh(g, mat); m.receiveShadow = true; return m;
}
export function trailMaterial() {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.97, metalness: 0, envMapIntensity: 0.5, side: THREE.DoubleSide }); m.userData.cacheKey = 'trail'; const U = slotUniforms('dirt', 'Di', 2.2);
  return patchMaterial(m, (s) => { Object.assign(s.uniforms, U); injectWorld(s); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aTc; varying vec3 uTone; varying vec2 vT;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvT = uv; uTone = aTc;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vT; varying vec3 uTone; vec3 gNW; ${slotGLSL('Di')} ${TEXAT}`)
    .replace('#include <map_fragment>', `{ vec3 P = vWPos; float g = 0.5, e = abs(vT.x); vec3 nn = vec3(0.0); if (uTexDi > 0.5) { g = clamp(lum3(texAT(tAlbDi, P.xz, uSizeDi)) / 0.30, 0.4, 1.7) * 0.5; nn = nrmAT(tNrmDi, P.xz, uSizeDi); } vec3 c = uTone * (0.5 + g) * (0.85 + 0.3 * dFbm(P.xz * 0.7, 4)); c = mix(c, uTone * vec3(0.62, 0.58, 0.56), smoothstep(0.55, 1.0, e) * 0.6); float st = dCell(vec2(vT.y * 1.5, e * 2.0 + P.y)).x; c = mix(c, uTone * (0.45 + 0.75 * st), step(1.06, e)); diffuseColor.rgb = c; gNW = normalize(normalize(vWNrm) * (vWNrm.y < 0.0 ? -1.0 : 1.0) + vec3(nn.x, 0.0, nn.y) * 0.5); }`).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n{ vec3 nW = gNW; ${SET_NORMAL} }`); });
}
