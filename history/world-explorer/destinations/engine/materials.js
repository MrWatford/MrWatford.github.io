// Procedural PBR materials (no image textures needed): terrain, masonry, thatch, foliage, water.
// Each is a MeshStandardMaterial with shader injections, so it keeps three.js lighting, shadows and the atmosphere patch.
import * as THREE from '../../lib/three.module.min.js';
import { NOISE, patchMaterial, ATMOS } from './shaders.js?v=56';
import { slotUniforms, slotGLSL } from './surfaces.js?v=56';
// texture sampling with two rotated scales blended by a slow noise, so repeats are hard to see
export const TEXAT = `float tHash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float tNoise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f); return mix(mix(tHash(i), tHash(i + vec2(1, 0)), u.x), mix(tHash(i + vec2(0, 1)), tHash(i + vec2(1, 1)), u.x), u.y); }
vec3 texAT(sampler2D t, vec2 p, float size){ vec3 a = texture2D(t, p / size).rgb; vec2 q = mat2(0.8, -0.6, 0.6, 0.8) * p / (size * 2.3) + 0.37; vec3 b = texture2D(t, q).rgb; float m = smoothstep(0.3, 0.7, tNoise(p / (size * 5.0))); return mix(a, b, m * 0.65); }
vec3 nrmAT(sampler2D t, vec2 p, float size){ return texture2D(t, p / size).xyz * 2.0 - 1.0; }
float lum3(vec3 c){ return dot(c, vec3(0.299, 0.587, 0.114)); }`;

const WORLD_V_PARS = `varying vec3 vWPos; varying vec3 vWNrm;`;
const WORLD_V = `{ vec4 wp4 = vec4(transformed,1.0);
  #ifdef USE_INSTANCING
  wp4 = instanceMatrix * wp4;
  #endif
  wp4 = modelMatrix * wp4; vWPos = wp4.xyz; vWNrm = normalize(mat3(modelMatrix) * objectNormal); }`;

export function injectWorld(shader) {
  shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\n' + WORLD_V_PARS)
    .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n' + WORLD_V);
  shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\n' + WORLD_V_PARS + NOISE);
}
// perturb a world-space normal and write it into view-space `normal`
export const SET_NORMAL = `normal = normalize((viewMatrix * vec4(nW, 0.0)).xyz);`;

/**
 * Terrain. opts.biome: { forest:[dark,light], rock, grass, soil, puna, snowLine, punaLine }, opts.mask: {tex, x0, z0, w, d} (R grass, G path, B floor)
 */
export function terrainMaterial(opts) {
  const q = opts.quality; const oct = q.level === 'low' ? 3 : q.level === 'medium' ? 4 : 5;
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, metalness: 0, envMapIntensity: 0.8 });
  const u = {
    uAutumn: { value: opts.autumn || 0 }, uLitter: { value: opts.quality && opts.quality.level === 'low' ? 0 : 1 },
    tMask: { value: opts.mask ? opts.mask.tex : null }, uMaskRect: { value: opts.mask ? new THREE.Vector4(opts.mask.x0, opts.mask.z0, opts.mask.w, opts.mask.d) : new THREE.Vector4(0, 0, 1, 1) },
    uSnow: { value: opts.snowLine || 4900 }, uPuna: { value: opts.punaLine || 3700 },
    ...slotUniforms('grass', 'Gr', 2), ...slotUniforms('path', 'Pa', 1), ...slotUniforms('forest', 'Fo', 3.15), ...slotUniforms('cliff', 'Cl', 2.7),
  };
  m.userData.cacheKey = 'terrain' + oct + (opts.mask ? 'm' : '');
  patchMaterial(m, (shader) => {
    Object.assign(shader.uniforms, u);
    injectWorld(shader);
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>
      uniform float uAutumn; uniform float uLitter; uniform sampler2D tMask; uniform vec4 uMaskRect; uniform float uSnow; uniform float uPuna;
      ${slotGLSL('Gr')} ${slotGLSL('Pa')} ${slotGLSL('Fo')} ${slotGLSL('Cl')}
      ${TEXAT}
      vec3 gTerrainAlbedo; float gRough; vec3 gNW;`)
      .replace('#include <map_fragment>', `
      {
        vec3 P = vWPos; vec3 N = normalize(vWNrm); float camD = length(P - cameraPosition);
        float slope = 1.0 - N.y;
        float lodF = clamp(camD / 2500.0, 0.0, 1.0);
        // canopy crowns: cellular bumps ~7 m, fading out with distance
        vec4 cell = vec4(1.0, 1.0, 0.0, 0.0), cell2 = cell; vec2 cw = P.xz; float crown = 0.5;
        if (camD > 170.0 && camD < 2600.0) { cw += (vec2(dNoise(P.xz / 11.0), dNoise(P.xz / 11.0 + 9.0)) - 0.5) * 7.0; // uneven tree spacing
        cell = dCell(cw / 7.0); cell2 = dCell(cw / 15.0 + 4.7); crown = (1.0 - smoothstep(0.0, 0.75, cell.x)) * 0.6 + (1.0 - smoothstep(0.0, 0.8, cell2.x)) * 0.4; }
        float cid = dHash12(cell.zw);
        float big = dFbm(P.xz / 180.0, ${oct});
        float mid = dFbm(P.xz / 31.0 + 4.0, 3);
        vec3 fDark = vec3(0.014, 0.040, 0.010), fMid = vec3(0.035, 0.085, 0.016), fLight = vec3(0.085, 0.15, 0.028), fYel = vec3(0.13, 0.15, 0.03);
        vec3 forest = mix(fDark, fMid, smoothstep(0.25, 0.75, big));
        forest = mix(forest, fLight, smoothstep(0.55, 0.9, mid) * 0.6);
        forest = mix(forest, fYel, step(0.95, cid) * 0.3 * (1.0 - lodF));
        float nearF = smoothstep(700.0, 180.0, camD); // close up: understory instead of canopy cells
        float crownDetail = (1.0 - lodF) * (1.0 - nearF);
        forest *= mix(1.0, 0.45 + 0.95 * crown, crownDetail) * mix(1.0, 0.8 + 0.4 * dHash12(cell2.zw), crownDetail);
        forest *= 0.85 + 0.3 * cid * crownDetail; // no crowns up close or far away
        if (uAutumn > 0.0) { // October woods: gold, orange and red crowns between dark pines
          float pick = dHash12(cell.zw + 3.7); pick = clamp(pick + (big - 0.5) * 0.35, 0.0, 1.0);
          vec3 ac = mix(vec3(0.030, 0.048, 0.017), vec3(0.105, 0.098, 0.026), smoothstep(0.2, 0.36, pick)); ac = mix(ac, vec3(0.235, 0.135, 0.028), smoothstep(0.42, 0.58, pick)); ac = mix(ac, vec3(0.215, 0.070, 0.020), smoothstep(0.70, 0.80, pick)); ac = mix(ac, vec3(0.115, 0.075, 0.036), smoothstep(0.88, 0.94, pick));
          vec3 mean = mix(vec3(0.150, 0.092, 0.027), vec3(0.190, 0.078, 0.022), smoothstep(0.42, 0.66, dFbm(P.xz / 90.0 + 11.0, 4))); mean = mix(mean, vec3(0.042, 0.056, 0.020), smoothstep(0.48, 0.60, dFbm(P.xz / 70.0 - 6.0, 5)) * 0.85); mean *= 0.55 + 0.9 * dNoise(P.xz / 6.5) * (0.6 + 0.8 * dNoise(P.xz / 14.0 + 3.0));
          ac = mix(ac, mean, smoothstep(0.06, 0.45, lodF)); float sh = mix(1.0, 0.5 + 0.9 * crown, crownDetail) * (0.8 + 0.35 * mid); forest = mix(forest, ac * sh, uAutumn); }
        float us = dFbm(P.xz * 0.21, 4), us2 = dNoise(P.xz * 1.7);
        vec3 under = mix(vec3(0.030, 0.062, 0.014), vec3(0.085, 0.125, 0.030), us) * (0.8 + 0.35 * us2);
        under = mix(under, vec3(0.11, 0.10, 0.05), smoothstep(0.66, 0.85, us) * 0.5);
        vec3 texN = vec3(0.0); float texNW = 0.0;
        if (uTexGr > 0.5 && nearF > 0.01) {
          vec3 gt = texAT(tAlbGr, P.xz, uSizeGr), ft = texAT(tAlbFo, P.xz, uSizeFo);
          float litter = smoothstep(0.45, 0.7, dFbm(P.xz * 0.05 + 7.0, 3));
          vec3 ut = mix(gt / vec3(0.315, 0.233, 0.099) * vec3(0.045, 0.075, 0.02), ft / vec3(0.146, 0.101, 0.054) * vec3(0.06, 0.05, 0.03), litter) * (0.75 + 0.5 * us);
          under = mix(under, ut, smoothstep(700.0, 250.0, camD));
          texN = nrmAT(tNrmGr, P.xz, uSizeGr); texNW = nearF * 0.5;
        }
        if (uAutumn > 0.0) { float li = lum3(under); vec3 lf = mix(vec3(0.125, 0.078, 0.037), vec3(0.235, 0.135, 0.046), us) * (0.45 + clamp(li / 0.07, 0.0, 1.8) * 0.55); under = mix(under, lf, uAutumn * (0.55 + 0.4 * smoothstep(0.35, 0.65, us)));
          if (uLitter > 0.5) { // fallen leaves: single leaves close up, drifts and bare patches farther away
            float fl = 1.0 - smoothstep(25.0, 75.0, camD); vec4 l1 = dCell(P.xz / 0.17 + dNoise(P.xz / 0.3)), l2 = dCell(P.xz / 0.31 + 7.0); float r1 = dHash12(l1.zw + 2.1), r2 = dHash12(l2.zw + 5.3);
            vec3 lc = r1 < 0.3 ? vec3(0.36, 0.205, 0.045) : r1 < 0.55 ? vec3(0.30, 0.105, 0.030) : r1 < 0.8 ? vec3(0.155, 0.090, 0.040) : vec3(0.085, 0.080, 0.032);
            float cover = smoothstep(0.30, 0.62, dFbm(P.xz / 5.0 + 4.0, 3)), on = (1.0 - smoothstep(0.30, 0.42, l1.x)) * step(0.35, r1 * 0.5 + cover * 0.75);
            under = mix(under, lc * (0.6 + 0.6 * r2), on * fl * 0.85); under *= 0.72 + 0.56 * dNoise(P.xz / 1.3) * (0.7 + 0.6 * dNoise(P.xz / 0.5));
            under = mix(under, vec3(0.060, 0.072, 0.026) * (0.6 + 0.8 * dNoise(P.xz / 0.35)), smoothstep(0.52, 0.66, dFbm(P.xz / 7.0 + 21.0, 4)) * 0.75); }
          // low brush: rounded bushes in autumn colours, thicker in some places than others
          float bk = smoothstep(45.0, 170.0, camD); if (bk > 0.0 && uLitter > 0.5) { vec2 bw = P.xz + (vec2(dNoise(P.xz / 3.1), dNoise(P.xz / 3.1 + 5.0)) - 0.5) * 2.2 + (vec2(dNoise(P.xz / 0.7), dNoise(P.xz / 0.7 + 9.0)) - 0.5) * 1.1; vec4 bc = dCell(bw / 2.1); float bid = dHash12(bc.zw + 1.3), dome = 1.0 - smoothstep(0.05, 0.72, bc.x), thick = smoothstep(0.30, 0.52, dFbm(P.xz / 24.0 + 2.0, 3) + bid * 0.25);
            vec3 bcol = bid < 0.38 ? vec3(0.045, 0.060, 0.020) : bid < 0.62 ? vec3(0.112, 0.088, 0.027) : bid < 0.84 ? vec3(0.130, 0.066, 0.025) : vec3(0.090, 0.062, 0.034); under = mix(under * mix(1.0, 0.55, thick * bk), bcol * (0.45 + 0.85 * dome) * (0.55 + 0.9 * dNoise(P.xz / 0.45)), thick * bk * smoothstep(0.0, 0.35, dome)); } }
        forest = mix(forest, under, nearF);
        // granite cliffs with vertical streaks and moss
        float streak = dFbm(vec2(P.x*0.08 + P.z*0.05, P.y*0.05), 4);
        vec3 rock = mix(vec3(0.075, 0.07, 0.06), vec3(0.20, 0.185, 0.16), dFbm(P.xz*0.11 + P.y*0.07, ${oct}));
        rock *= 0.85 + 0.2 * streak;
        rock = mix(rock, vec3(0.05, 0.08, 0.03), smoothstep(0.45, 0.75, dFbm(P.xz*0.05 + vec2(P.y*0.04, -P.y*0.03) + 9.0, 3)) * 0.75);
        float crag = dFbm(vec2(P.x*0.045 + P.y*0.05, P.z*0.045 - P.y*0.05), 4);
        float cliff = smoothstep(0.42, 0.60, slope + (mid - 0.5) * 0.25 + (crag - 0.5) * 0.35);
        cliff *= mix(0.25, 1.0, smoothstep(0.38, 0.52, dFbm(vec2(P.x*0.013 + P.y*0.011, P.z*0.013 - P.y*0.009), 4)));
        float strata = dNoise(vec2(P.x*0.05 + P.z*0.05, P.y*0.45)); rock *= 0.8 + 0.35*strata;
        if (uTexCl > 0.5 && camD < 2500.0) {
          vec3 w3 = pow(abs(N), vec3(4.0)); w3 /= (w3.x + w3.y + w3.z);
          vec3 rt = texAT(tAlbCl, P.zy, uSizeCl) * w3.x + texAT(tAlbCl, P.xz, uSizeCl) * w3.y + texAT(tAlbCl, P.xy, uSizeCl) * w3.z;
          float g = lum3(rt); vec3 rg = mix(vec3(g), rt, 0.3) * vec3(0.98, 1.01, 0.90);
          rg *= 0.8 + 0.4 * dFbm(P.xz * 0.02 + P.y * 0.01, 3);
          rock = mix(rock, rg * 0.55 + rock * 0.35, 1.0 - lodF * 0.8);
          vec2 rp = w3.x > w3.z ? P.zy : P.xy; vec3 rn = nrmAT(tNrmCl, rp, uSizeCl); texN = mix(texN, rn, cliff); texNW = mix(texNW, 0.7, cliff * (1.0 - lodF));
        }
        vec3 col = mix(forest, rock, cliff);
        float rough = mix(0.92, 0.85, cliff);
        // high-altitude puna grass and snow
        float pn = smoothstep(uPuna - 200.0, uPuna + 300.0, P.y + (big-0.5)*300.0);
        col = mix(col, mix(vec3(0.22, 0.19, 0.10), vec3(0.32, 0.27, 0.15), mid) * (cliff > 0.5 ? 0.7 : 1.0), pn * (1.0 - cliff*0.6));
        float sn = smoothstep(uSnow - 150.0, uSnow + 200.0, P.y + (big-0.5)*500.0) * smoothstep(0.75, 0.45, slope);
        col = mix(col, vec3(0.82, 0.85, 0.9), sn); rough = mix(rough, 0.55, sn);
        // site mask: lawns, paths, floors
        vec2 muv = (P.xz - uMaskRect.xy) / uMaskRect.zw;
        if (muv.x > 0.0 && muv.y > 0.0 && muv.x < 1.0 && muv.y < 1.0) {
          vec4 mk = texture2D(tMask, muv);
          float gn = dFbm(P.xz*0.35, 4), gb = dFbm(P.xz*0.04 + 3.0, 3);
          float blade = dNoise(P.xz*6.0) * dNoise(P.xz*2.3 + 1.7);
          vec3 lawn = mix(vec3(0.05, 0.10, 0.018), vec3(0.12, 0.17, 0.035), gb) * (0.7 + 0.45*gn) * (0.85 + 0.3*blade * (1.0 - lodF));
          lawn = mix(lawn, vec3(0.20, 0.19, 0.09), smoothstep(0.62, 0.85, gn)*0.4);
          vec3 path = mix(vec3(0.16, 0.14, 0.11), vec3(0.24, 0.21, 0.17), gn);
          if (uTexGr > 0.5) {
            vec3 gt = texAT(tAlbGr, P.xz, uSizeGr);
            // macro variation: greener and drier patches, darker damp hollows, worn grass near paths
            float dry = smoothstep(0.5, 0.8, dFbm(P.xz * 0.06 + 2.0, 3)), damp = smoothstep(0.55, 0.85, dFbm(P.xz * 0.11 - 5.0, 3));
            vec3 lt = gt / vec3(0.315, 0.233, 0.099) * mix(vec3(0.06, 0.11, 0.022), vec3(0.10, 0.15, 0.035), gb) * (0.85 + 0.3 * gn);
            lt = mix(lt, lt * vec3(1.5, 1.15, 0.8), dry * 0.45); lt *= 1.0 - damp * 0.25;
            lawn = mix(lt, lawn, smoothstep(250.0, 900.0, camD));
            vec3 pt = texAT(tAlbPa, P.xz, uSizePa); float pl = lum3(pt);
            vec3 pth = pt / vec3(0.272, 0.223, 0.125) * vec3(0.15, 0.13, 0.10);
            path = mix(pth, path, smoothstep(200.0, 700.0, camD));
            float lw = mk.r * (1.0 - smoothstep(150.0, 500.0, camD)); texN = mix(texN, nrmAT(tNrmGr, P.xz, uSizeGr), lw); texNW = max(texNW, lw * 0.55);
          }
          vec3 floorC = mix(vec3(0.18, 0.17, 0.12), vec3(0.12, 0.17, 0.06), gb);
          float lawnA = mk.r * (1.0 - cliff*0.7);
          col = mix(col, lawn, lawnA); rough = mix(rough, 0.95, lawnA);
          col = mix(col, floorC, mk.b);
          col = mix(col, path, mk.g * smoothstep(0.55, 0.35, slope)); rough = mix(rough, 0.9, mk.g);
          // steep banks inside the site read as dry-stone terrace walls
          float site = clamp(max(mk.r, mk.b) * 2.0, 0.0, 1.0);
          float wallF = smoothstep(0.32, 0.5, slope) * site * (1.0 - smoothstep(220.0, 420.0, camD));
          if (wallF > 0.01) {
            vec2 th = normalize(vec2(-N.z, N.x) + 1e-4); vec2 wuv = vec2(dot(P.xz, th), P.y);
            vec4 sc = dCell(wuv * vec2(2.0, 3.2)); float sid2 = dHash12(sc.zw); float ed2 = smoothstep(0.02, 0.2, sc.y - sc.x);
            vec3 st = mix(vec3(0.17, 0.16, 0.14), vec3(0.32, 0.30, 0.26), sid2) * (0.85 + 0.2*dNoise(wuv*9.0));
            st = mix(vec3(0.07, 0.065, 0.055), st, ed2);
            col = mix(col, st, wallF); rough = mix(rough, 0.9, wallF);
            crownDetail *= 1.0 - wallF;
          }
          crownDetail *= (1.0 - max(max(mk.r, mk.g), mk.b));
        }
        gTerrainAlbedo = col; gRough = rough;
        // bump: canopy domes + rock grain
        float e = 0.25;
        vec3 nW = N;
        if (crownDetail > 0.01) {
          vec2 dir = (cell.x > 0.001) ? normalize(cw/7.0 - (cell.zw + 0.5)) : vec2(0.0);
          nW = normalize(N + vec3(-dir.x, 0.0, -dir.y) * crown * 0.0 + vec3(dir.x, 0.0, dir.y) * (1.0 - crown) * 0.55 * crownDetail * (1.0 - cliff));
        }
        if (texNW > 0.0) { vec3 Tt = normalize(cross(vec3(0.0, 0.0, 1.0), N)); vec3 Bt = cross(N, Tt); nW = normalize(nW + (Tt * texN.x + Bt * texN.y) * texNW); }
        float rg = dNoise(P.xz*1.3 + P.y*0.9) - 0.5;
        nW = normalize(nW + vec3(rg, 0.0, -rg) * 0.35 * cliff * (1.0 - lodF));
        gNW = nW;
      }
      diffuseColor.rgb = gTerrainAlbedo;`)
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor = gRough;`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n{ vec3 nW = gNW; ${SET_NORMAL} }`);
  });
  return m;
}

/** Inca masonry. Geometry needs attributes: uv = wall-space metres (u along, v up), aStyle (0 rustic fieldstone, 1 fine ashlar, 2 rock). */
export function masonryMaterial(q) {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, metalness: 0, envMapIntensity: 0.8 });
  m.userData.cacheKey = 'masonry' + q.level;
  const UR = slotUniforms('rubble', 'R', 2.5); const UG = slotUniforms('grass', 'Gr', 2);
  patchMaterial(m, (shader) => {
    Object.assign(shader.uniforms, UR, UG);
    injectWorld(shader);
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nattribute float aStyle; varying float vStyle; varying vec2 vWall;')
      .replace('#include <uv_vertex>', '#include <uv_vertex>\nvStyle = aStyle; vWall = uv;');
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>
      varying float vStyle; varying vec2 vWall; vec3 gAlb; float gR; vec3 gN; ${slotGLSL('R')} ${slotGLSL('Gr')} ${TEXAT}`)
      .replace('#include <map_fragment>', `
      {
        vec3 P = vWPos; vec3 N = normalize(vWNrm); vec2 w = vWall; float camD = length(P - cameraPosition);
        float fine = step(0.5, vStyle) * step(vStyle, 1.5);
        float edge, sid; vec2 grad = vec2(0.0);
        if (fine > 0.5) {
          // coursed ashlar: rows 0.32–0.6 m, blocks 0.5–1.3 m, pillowed faces, hairline joints
          float rowH = 0.45; float r = floor(w.y / rowH); float rh = fract(w.y / rowH);
          float bl = 0.65 + 0.6 * dHash12(vec2(r, 3.0)); float off = dHash12(vec2(r, 9.0)) * bl;
          float bu = (w.x + off) / bl; float bi = floor(bu); float bf = fract(bu);
          sid = dHash12(vec2(bi, r));
          float ex = min(bf, 1.0 - bf) * bl, ey = min(rh, 1.0 - rh) * rowH;
          edge = min(ex, ey);
          grad = vec2(bf < 0.5 ? 1.0 : -1.0, rh < 0.5 ? 1.0 : -1.0) * vec2(step(ex, ey), step(ey, ex));
          edge = smoothstep(0.0, 0.05, edge);
        } else {
          // irregular fieldstone in clay mortar
          vec4 c = dCell(w * vec2(2.1, 3.4));
          sid = dHash12(c.zw);
          float d = c.y - c.x; edge = smoothstep(0.02, 0.22, d);
          vec2 cc = (c.zw + 0.5) / vec2(2.1, 3.4); grad = normalize(w - cc + 1e-4) * (1.0 - edge);
        }
        float far = smoothstep(60.0, 220.0, camD);
        vec3 granite = mix(vec3(0.25, 0.235, 0.205), vec3(0.39, 0.365, 0.32), sid);
        granite = mix(granite, vec3(0.30, 0.31, 0.30), step(0.85, sid) * 0.5);
        float spk = dNoise(P.xz * 23.0 + P.y * 31.0); granite *= 0.9 + 0.18 * spk;
        // lichen + weathering streaks + moss near the ground and on rustic walls
        float lich = smoothstep(0.62, 0.8, dFbm(w * 1.7 + sid * 7.0, 4));
        granite = mix(granite, vec3(0.62, 0.58, 0.44), lich * 0.45);
        float streak = dFbm(vec2(w.x * 2.5, w.y * 0.25), 3);
        granite *= 0.86 + 0.24 * streak;
        float moss = smoothstep(0.55, 0.75, dFbm(w * 0.9 + 2.0, 4)) * (1.0 - fine * 0.7);
        granite = mix(granite, vec3(0.08, 0.11, 0.04), moss * 0.5);
        if (vStyle > 1.5) { granite = mix(vec3(0.30, 0.29, 0.26), vec3(0.46, 0.44, 0.40), dFbm(P.xz*0.6 + P.y*0.4, 5)); edge = 1.0; grad = vec2(0.0); }
        vec3 mortar = fine > 0.5 ? granite * 0.35 : vec3(0.16, 0.14, 0.11);
        vec3 col = mix(mortar, granite, mix(edge, 1.0, far * 0.6));
        // contact darkening near the top of the ground (approximate ambient occlusion)
        gAlb = col; gR = mix(0.95, 0.78, fine);
        vec3 T = normalize(cross(vec3(0.0, 1.0, 0.0), N) + vec3(1e-4, 0.0, 0.0)); vec3 B = vec3(0.0, 1.0, 0.0);
        if (abs(N.y) > 0.7) { T = vec3(1.0, 0.0, 0.0); B = vec3(0.0, 0.0, 1.0); }
        float bump = (1.0 - edge) * (1.0 - far) * (fine > 0.5 ? 0.6 : 1.1);
        gN = normalize(N - (T * grad.x + B * grad.y) * bump * 0.6);
        if (uTexR > 0.5 && vStyle < 1.5 && camD < 700.0) {
          // photo rubble wall, pulled toward pale grey granite, with macro variation, lichen and moss
          vec2 tw = w + vec2(dHash12(floor(P.xz / 40.0)) * 9.0, 0.0);
          vec3 rt = texAT(tAlbR, tw, uSizeR); float l = lum3(rt);
          vec3 rc = mix(vec3(l), rt, 0.22) * vec3(1.02, 1.0, 0.95) * (0.62 + 0.25 * dFbm(P.xz * 0.15 + P.y * 0.2, 3));
          rc = mix(rc, vec3(0.66, 0.62, 0.48) * (0.6 + l), lich * 0.3);
          rc = mix(rc, vec3(0.08, 0.11, 0.04), moss * 0.4);
          rc *= mix(0.75, 1.0, smoothstep(0.0, 1.2, w.y));
          float k = 1.0 - smoothstep(350.0, 700.0, camD);
          gAlb = mix(gAlb, rc, k); gR = mix(gR, texture2D(tArmR, tw / uSizeR).g, k);
          vec3 tn = texture2D(tNrmR, tw / uSizeR).xyz * 2.0 - 1.0; gN = normalize(mix(gN, normalize(N + (T * tn.x + B * tn.y) * 0.9), k));
        }
        if (vStyle < -0.5) {
          // terrace walls: turf grows over the top and hangs a little way down the face
          float depth = -1.0 - vStyle;
          float fringe = 0.05 + 0.20 * dFbm(vec2(w.x * 1.3, 2.0), 3) + 0.14 * dNoise(vec2(w.x * 14.0, w.y * 2.0));
          float turf = max(smoothstep(0.55, 0.75, N.y), 1.0 - smoothstep(fringe * 0.7, fringe, depth));
          float gn = dFbm(P.xz * 0.35, 4), gb = dFbm(P.xz * 0.04 + 3.0, 3);
          vec3 lawn = mix(vec3(0.05, 0.10, 0.018), vec3(0.12, 0.17, 0.035), gb) * (0.7 + 0.45 * gn);
          if (uTexGr > 0.5) { vec3 gt = texAT(tAlbGr, P.xz + P.y * 0.6, uSizeGr);
            lawn = mix(gt / vec3(0.315, 0.233, 0.099) * mix(vec3(0.06, 0.11, 0.022), vec3(0.10, 0.15, 0.035), gb) * (0.85 + 0.3 * gn), lawn, smoothstep(250.0, 900.0, camD)); }
          lawn *= mix(0.72, 1.0, smoothstep(0.3, 0.75, N.y));
          gAlb = mix(gAlb, lawn, turf); gR = mix(gR, 0.95, turf); gN = normalize(mix(gN, normalize(N + vec3(0.0, 0.5, 0.0)), turf));
        }
      }
      diffuseColor.rgb = gAlb;`)
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor = gR;`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n{ vec3 nW = gN; ${SET_NORMAL} }`);
  });
  return m;
}

/** Ichu-grass thatch: straw streaks running down the slope. uv.y runs from eave (0) to ridge (1) in metres. */
export function thatchMaterial() {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0, side: THREE.DoubleSide });
  m.userData.cacheKey = 'thatch';
  const UH = slotUniforms('thatch', 'H', 0.54);
  patchMaterial(m, (shader) => {
    Object.assign(shader.uniforms, UH);
    injectWorld(shader);
    shader.vertexShader = shader.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\nvTh = uv;').replace('#include <common>', '#include <common>\nvarying vec2 vTh;');
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vTh; vec3 tA; vec3 tN; ${slotGLSL('H')}`)
      .replace('#include <map_fragment>', `{
        vec2 t = vTh; float s = dNoise(vec2(t.x * 38.0, t.y * 1.2)); float s2 = dNoise(vec2(t.x * 90.0, t.y * 3.0));
        float layer = fract(t.y * 2.4 + dNoise(vec2(t.x*3.0, 0.0))*0.3);
        vec3 straw = mix(vec3(0.30, 0.22, 0.10), vec3(0.55, 0.45, 0.25), s * 0.7 + s2 * 0.3);
        straw *= 0.65 + 0.35 * smoothstep(0.0, 0.5, layer);
        straw = mix(straw, vec3(0.20, 0.18, 0.14), smoothstep(0.6, 0.85, dFbm(t*1.5, 3)) * 0.5);
        tA = straw; vec3 N = normalize(vWNrm); tN = normalize(N + vec3((s2 - 0.5) * 0.5, 0.0, (s - 0.5) * 0.5));
        if (uTexH > 0.5) { vec2 hu = vec2(t.x, t.y) / uSizeH; vec3 ht = texture2D(tAlbH, hu).rgb; tA = ht * (0.8 + 0.3 * dFbm(t * 0.7, 3)) * vec3(1.35, 1.12, 0.78);
          tA = mix(tA, vec3(0.18, 0.16, 0.12), smoothstep(0.62, 0.85, dFbm(t * 1.5, 3)) * 0.4);
          vec3 hn = texture2D(tNrmH, hu).xyz * 2.0 - 1.0; vec3 Tt = normalize(cross(vec3(0.0, 1.0, 0.0), N) + 1e-4); vec3 Bt = cross(N, Tt); tN = normalize(N + (Tt * hn.x + Bt * hn.y) * 0.9); }
      }
      diffuseColor.rgb = tA;`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n{ vec3 nW = tN; if (!gl_FrontFacing) nW = -nW; ${SET_NORMAL} }`);
  });
  return m;
}

/** Foliage: vertex-coloured crowns, soft wrapped normals, gentle wind sway, per-instance tint. */
export function foliageMaterial(q) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0 });
  m.userData.cacheKey = 'foliage';
  patchMaterial(m, (shader) => {
    shader.uniforms.uTime = ATMOS.uTime;
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        { float hgt = max(position.y, 0.0); vec3 ip = vec3(0.0);
          #ifdef USE_INSTANCING
          ip = instanceMatrix[3].xyz;
          #endif
          float ph = ip.x * 0.05 + ip.z * 0.07; transformed.x += sin(uTime * 1.1 + ph) * 0.03 * hgt; transformed.z += cos(uTime * 0.9 + ph) * 0.025 * hgt; }`);
  });
  return m;
}

/** River water: flow-aligned ripples, foam on rapids, fresnel sky reflection. uv.x across (0..1), uv.y along (m). */
export function waterMaterial() {
  const m = new THREE.MeshStandardMaterial({ color: 0x2c3a2a, roughness: 0.08, metalness: 0, transparent: true });
  m.userData.cacheKey = 'water';
  patchMaterial(m, (shader) => {
    shader.uniforms.uTime = ATMOS.uTime;
    injectWorld(shader);
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nattribute float aFoam; varying float vFoam; varying vec2 vRv;')
      .replace('#include <uv_vertex>', '#include <uv_vertex>\nvRv = uv; vFoam = aFoam;');
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uTime; varying float vFoam; varying vec2 vRv; vec3 wA; vec3 wN; float wAlpha; float wR;')
      .replace('#include <map_fragment>', `{
        vec2 f = vec2(vRv.x * 30.0, vRv.y - uTime * 3.2);
        float n1 = dFbm(f * vec2(0.35, 0.12), 4), n2 = dFbm(f * vec2(0.9, 0.35) + 5.0 - uTime * 0.4, 3);
        float edge = min(vRv.x, 1.0 - vRv.x);
        float foam = smoothstep(0.55, 0.8, n2 * 0.6 + n1 * 0.5 + vFoam * 0.45) * (0.4 + vFoam);
        foam += smoothstep(0.12, 0.0, edge) * 0.5 * n2;
        vec3 deep = vec3(0.045, 0.065, 0.045), silt = vec3(0.13, 0.13, 0.09);
        wA = mix(deep, silt, smoothstep(0.0, 0.4, edge) * 0.4 + n1 * 0.3);
        wA = mix(wA, vec3(0.75, 0.78, 0.76), clamp(foam, 0.0, 1.0));
        wR = mix(0.06, 0.7, clamp(foam, 0.0, 1.0));
        wAlpha = smoothstep(0.0, 0.08, edge) * 0.95;
        vec3 N = normalize(vWNrm);
        wN = normalize(N + vec3((n1 - 0.5) * 0.35, 0.0, (n2 - 0.5) * 0.35));
      }
      diffuseColor.rgb = wA; diffuseColor.a = wAlpha;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = wR;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n{ vec3 nW = wN; ${SET_NORMAL} }`);
  });
  return m;
}

/** Alpha-tested foliage (leaf cards, plant models) with a photo map, optional normal map, vertex tint and wind sway. */
/** For tinted autumn leaves: bark keeps its own colour, and low sun glows through the leaves. */
function leafLight(shader) {
  shader.fragmentShader = shader.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
    float isBark = step(0.5, vMapUv.x) * step(vMapUv.y, 0.5); if (isBark > 0.5) diffuseColor.rgb = sampledDiffuseColor.rgb * vec3(0.50, 0.44, 0.38);`)
    .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
    reflectedLight.indirectDiffuse += diffuseColor.rgb * 0.10;
    #if NUM_DIR_LIGHTS > 0
    { float through = pow(max(0.0, dot(normalize(-vViewPosition), directionalLights[0].direction)), 3.0); reflectedLight.directDiffuse += diffuseColor.rgb * vec3(1.0, 0.9, 0.5) * directionalLights[0].color * through * 0.3 * (1.0 - isBark); }
    #endif`);
}
export function leafMaterial({ map, alphaMap, normalMap, vertexColors = true, sway = 0.03, key = 'leaf', glow = false, bark = false }) {
  const m = new THREE.MeshStandardMaterial({ map, alphaMap, normalMap: normalMap || null, vertexColors, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.85, metalness: 0 });
  m.userData.cacheKey = key;
  patchMaterial(m, (shader) => {
    if (bark) leafLight(shader);
    shader.uniforms.uTime = ATMOS.uTime;
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        { float hgt = max(position.y, 0.0); vec3 ip = vec3(0.0);
          #ifdef USE_INSTANCING
          ip = instanceMatrix[3].xyz;
          #endif
          float ph = ip.x * 0.05 + ip.z * 0.07 + position.x * 3.0; transformed.x += sin(uTime * 1.3 + ph) * ${sway.toFixed(3)} * hgt; transformed.z += cos(uTime * 1.1 + ph) * ${(sway * 0.8).toFixed(3)} * hgt; }`)
      // light shining through leaves: soften the back side instead of making it black
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        reflectedLight.indirectDiffuse += diffuseColor.rgb * 0.12;
        ${glow ? `#if NUM_DIR_LIGHTS > 0
        { float through = pow(max(0.0, dot(normalize(-vViewPosition), directionalLights[0].direction)), 3.0); reflectedLight.directDiffuse += diffuseColor.rgb * vec3(0.9, 1.0, 0.45) * directionalLights[0].color * through * 0.22; }
        #endif` : ''}`);
  });
  return m;
}
