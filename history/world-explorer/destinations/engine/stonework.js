// Fine Inca masonry built from real fitted blocks. Each block is its own prism that follows the
// wall path (so curved walls have no gaps), with irregular lengths, courses that get lower toward
// the top, trapezoid openings cut along their slanted sides, and a lintel block over each opening.
// The shader adds tight dark joints, bevelled (pillowed) edges, grain, lichen and moss.
import * as THREE from '../../lib/three.module.min.js';
import { NOISE, patchMaterial } from './shaders.js?v=56';
import { slotUniforms, slotGLSL } from './surfaces.js?v=56';

const rngOf = (seed) => { let s = seed >>> 0 || 1; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };

export class FittedBuilder {
  constructor() { this.pos = []; this.nrm = []; this.blk = []; this.tan = []; this.sd = []; this.cur = 0; this.n = 0; }
  // one face (quad) with per-vertex block coordinates
  quad(p, n, b, t) { // p: 4 points (Vector3), b: 4 [s,v,L,H], t: tangent Vector3
    for (const k of [0, 1, 2, 0, 2, 3]) { this.pos.push(p[k].x, p[k].y, p[k].z); this.nrm.push(n.x, n.y, n.z); this.blk.push(...b[k]); this.tan.push(t.x, t.y, t.z); this.sd.push(this.cur); }
  }
  /**
   * Lay fitted courses along path(u) -> {x, z, angle} for u in [0, L].
   * rows: course heights (cycled, shrinking upward). openings: [{u0, u1, sill, lintel, taper}] (taper narrows each side at the top).
   * batter: inward lean in metres per metre of height.
   */
  wall({ path, L, y0, height, thick, rows, openings = [], seed = 1, batter = 0.06, minLen = 0.45, maxLen = 1.5 }) {
    const r = rngOf(seed * 7919 + 13);
    // course boundaries, snapped so every sill and lintel is a course edge
    const marks = new Set(); openings.forEach(o => { marks.add(o.sill || 0); marks.add(o.lintel); });
    const ys = [0]; let y = 0, row = 0;
    while (y < height - 0.06) {
      let h = rows[row % rows.length] * (1 - 0.22 * y / height) * (0.92 + r() * 0.16); let ny = Math.min(height, y + h);
      for (const m of marks) if (m > y + 0.12 && Math.abs(ny - m) < h * 0.45) ny = m;
      if (height - ny < 0.15) ny = height;
      ys.push(ny); y = ny; row++;
    }
    for (let c = 0; c < ys.length - 1; c++) {
      const ya = ys[c], yb = ys[c + 1];
      // solid intervals [a(y), b(y)] between openings that cut this course
      const cuts = openings.filter(o => ya >= (o.sill || 0) - 0.01 && yb <= o.lintel + 0.01).sort((p, q) => p.u0 - q.u0);
      const edge = (o, yy, side) => { const t = (yy - (o.sill || 0)) / (o.lintel - (o.sill || 0)); return side < 0 ? o.u0 + o.taper * t : o.u1 - o.taper * t; };
      let start = { a: 0, b: 0 }; const spans = [];
      for (const o of cuts) { spans.push([start, { a: edge(o, ya, -1), b: edge(o, yb, -1) }]); start = { a: edge(o, ya, 1), b: edge(o, yb, 1) }; }
      spans.push([start, { a: L, b: L }]);
      // forced joints: lintels in the course right above an opening span the opening plus a margin
      const lintels = openings.filter(o => Math.abs(ya - o.lintel) < 0.01).map(o => [o.u0 - 0.28 - r() * 0.15, o.u1 + 0.28 + r() * 0.15]);
      for (const [s0, s1] of spans) {
        let ua = s0, u = Math.min(s0.a, s0.b);
        const lo = Math.max(s0.a, s0.b), hi = Math.min(s1.a, s1.b); if (hi - lo < 0.05) continue;
        let first = true; u = lo + (r() - 0.5) * 0.0;
        let cur = { a: s0.a, b: s0.b };
        while (true) {
          let len = minLen + r() * (maxLen - minLen); if (first) len *= 0.4 + r() * 0.8; first = false;
          let nu = u + len;
          for (const [l0, l1] of lintels) { if (u < l0 - 0.1 && nu > l0) nu = l0; if (u >= l0 - 0.1 && u < l1 - 0.1) nu = l1; }
          if (nu > hi - minLen * 0.5) nu = hi;
          const end = nu >= hi ? { a: s1.a, b: s1.b } : { a: nu + (r() - 0.5) * 0.06, b: nu + (r() - 0.5) * 0.06 };
          this.block(path, cur, end, y0 + ya, y0 + yb, thick, batter, ya, yb);
          if (nu >= hi) break; cur = end; u = nu;
        }
      }
    }
  }
  /** a prism from (u at bottom, u at top) left edge to right edge, between heights; follows the path */
  block(path, L0, R0, yA, yB, thick, batter, ra, rb) {
    const bl = Math.max(0.05, ((R0.a - L0.a) + (R0.b - L0.b)) / 2), H = yB - yA; this.n++; this.cur = ((this.n * 2654435761) >>> 0) % 10007 / 10007;
    const nSeg = Math.max(1, Math.ceil(bl / 0.35));
    const ht = thick / 2;
    const P = (u, yy, side, rel) => { const p = path(u); const nx = Math.cos(p.angle + Math.PI / 2), nz = Math.sin(p.angle + Math.PI / 2); const lean = batter * rel; const off = side * (ht - lean) - lean * 0.0; return new THREE.Vector3(p.x + nx * off, yy, p.z + nz * off); };
    const T = (u) => { const p = path(u); return new THREE.Vector3(Math.cos(p.angle), 0, Math.sin(p.angle)); };
    const N = (u, side) => { const p = path(u); return new THREE.Vector3(Math.cos(p.angle + Math.PI / 2) * side, 0.06 * side * 0 + batter * 0.5, Math.sin(p.angle + Math.PI / 2) * side).normalize(); };
    for (let k = 0; k < nSeg; k++) {
      const f0 = k / nSeg, f1 = (k + 1) / nSeg;
      const ua0 = L0.a + (R0.a - L0.a) * f0, ua1 = L0.a + (R0.a - L0.a) * f1, ub0 = L0.b + (R0.b - L0.b) * f0, ub1 = L0.b + (R0.b - L0.b) * f1;
      const s0 = bl * f0, s1 = bl * f1;
      for (const side of [1, -1]) {
        const p = [P(ua0, yA, side, ra), P(ua1, yA, side, ra), P(ub1, yB, side, rb), P(ub0, yB, side, rb)];
        const b = [[s0, 0, bl, H], [s1, 0, bl, H], [s1, H, bl, H], [s0, H, bl, H]];
        const n = N((ua0 + ua1) / 2, side); const t = T((ua0 + ua1) / 2);
        if (side < 0) { p.reverse(); b.reverse(); }
        this.quad(p, n, b, side > 0 ? t : t.clone().negate());
      }
      // top face
      const q = [P(ub0, yB, -1, rb), P(ub1, yB, -1, rb), P(ub1, yB, 1, rb), P(ub0, yB, 1, rb)];
      const tb = [[s0, 0, bl, -1], [s1, 0, bl, -1], [s1, 0, bl, -1], [s0, 0, bl, -1]];
      this.quad([q[0], q[3], q[2], q[1]], new THREE.Vector3(0, 1, 0), [tb[0], tb[3], tb[2], tb[1]], T(ub0));
    }
    // end faces (seen at openings and wall ends)
    for (const [E, sg] of [[L0, -1], [R0, 1]]) {
      const p = [P(E.a, yA, -1, ra), P(E.a, yA, 1, ra), P(E.b, yB, 1, rb), P(E.b, yB, -1, rb)];
      const t = T(E.a); const n = t.clone().multiplyScalar(sg); n.x += (E.b - E.a) * -sg * 0; n.normalize();
      const b = [[0, 0, thick, H], [thick, 0, thick, H], [thick, H, thick, H], [0, H, thick, H]];
      if (sg < 0) this.quad(p, n, b, new THREE.Vector3(0, 0, 0).add(N(E.a, 1))); else this.quad([p[1], p[0], p[3], p[2]], n, [b[1], b[0], b[3], b[2]], N(E.a, -1));
    }
  }
  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nrm, 3));
    g.setAttribute('aBlk', new THREE.Float32BufferAttribute(this.blk, 4));
    g.setAttribute('aTan', new THREE.Float32BufferAttribute(this.tan, 3));
    g.setAttribute('aSeed', new THREE.Float32BufferAttribute(this.sd, 1));
    g.computeBoundingSphere(); return g;
  }
}

/** Fine granite for fitted blocks. Uses the 'fitted' texture slot when photo textures are loaded. */
export function fittedStoneMaterial() {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.78, metalness: 0, envMapIntensity: 0.7, side: THREE.DoubleSide });
  m.userData.cacheKey = 'fitted';
  const U = slotUniforms('fitted', 'F', 1.9);
  patchMaterial(m, (shader) => {
    Object.assign(shader.uniforms, U);
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aBlk; attribute vec3 aTan; attribute float aSeed; varying float vSeed; varying vec4 vBlk; varying vec3 vTanW; varying vec3 vFP; varying vec3 vFN;')
      .replace('#include <worldpos_vertex>', `#include <worldpos_vertex>
        vSeed = aSeed; vBlk = aBlk; vTanW = normalize(mat3(modelMatrix) * aTan); vFP = (modelMatrix * vec4(transformed, 1.0)).xyz; vFN = normalize(mat3(modelMatrix) * objectNormal);`);
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>
      varying float vSeed; varying vec4 vBlk; varying vec3 vTanW; varying vec3 vFP; varying vec3 vFN; ${slotGLSL('F')}
      ${NOISE}
      vec3 gFN; float gFR;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      {
        vec3 N = normalize(vFN); vec3 T = normalize(vTanW - N * dot(vTanW, N) + 1e-5); vec3 B = cross(N, T);
        float s = vBlk.x, v = vBlk.y, L = vBlk.z, H = vBlk.w; bool face = H > 0.0;
        // a block id from its size and position (stable per block)
        float h1 = fract(vSeed * 7.31 + 0.13), h2 = fract(vSeed * 13.7 + 0.71);
        vec3 granite = mix(vec3(0.20, 0.195, 0.18), vec3(0.34, 0.325, 0.295), h1 * h1);
        granite *= mix(vec3(0.96, 0.98, 1.0), vec3(1.06, 1.0, 0.9), h2); granite *= 0.9 + 0.2 * dNoise(vFP.xz * 0.7 + vFP.y * 0.5);
        float grain = dNoise(vFP.xz * 31.0 + vFP.y * 27.0) * 0.6 + dNoise(vFP.xz * 9.0 - vFP.y * 7.0) * 0.4;
        granite *= 0.86 + 0.22 * grain;
        float e = 1.0; vec2 dir = vec2(0.0);
        if (face) {
          float dl = s, dr = L - s, db = v, dt = H - v; e = min(min(dl, dr), min(db, dt));
          float bev = 0.055 + 0.03 * h2;
          dir = vec2(-(1.0 - smoothstep(0.0, bev, dl)) + (1.0 - smoothstep(0.0, bev, dr)), -(1.0 - smoothstep(0.0, bev, db)) + (1.0 - smoothstep(0.0, bev, dt)));
          // gentle pillow toward the middle of the block
          vec2 c = vec2(s / L - 0.5, v / H - 0.5); dir += c * 0.35;
          float joint = smoothstep(0.004, 0.022, e);
          granite *= mix(0.22, 1.0, joint);
          granite *= mix(0.82, 1.0, smoothstep(0.0, 0.09, e));
        }
        // weathering: dark rain streaks below block tops, lichen, moss low down and on tops
        float streak = dFbm(vec2(dot(vFP.xz, T.xz) * 3.0, vFP.y * 0.4), 3);
        granite *= 1.0 - 0.18 * smoothstep(0.55, 0.8, streak);
        float lich = smoothstep(0.62, 0.78, dFbm(vFP.xz * 1.7 + vFP.y * 1.9 + 4.0, 4));
        granite = mix(granite, vec3(0.70, 0.68, 0.55), lich * 0.35);
        float moss = (smoothstep(0.6, 0.95, N.y) * 0.7 + (1.0 - smoothstep(0.0, 0.03, e)) * 0.3) * smoothstep(0.5, 0.72, dFbm(vFP.xz * 0.8 + 1.0, 3));
        granite = mix(granite, vec3(0.12, 0.15, 0.06), moss * 0.55);
        // optional photo texture
        vec2 tuv = (face ? vec2(s, v) : vFP.xz) / uSizeF + vec2(h1, h2) * 5.0;
        vec3 tex = texture2D(tAlbF, tuv).rgb; vec3 arm = texture2D(tArmF, tuv).rgb;
        float tl = dot(tex, vec3(0.299, 0.587, 0.114)); vec3 det = granite * mix(1.0, tl / 0.15, 0.6);
        det = mix(det, tex * 0.75, smoothstep(0.02, 0.12, tex.g - tex.b) * 0.25);
        diffuseColor.rgb = mix(granite, det, uTexF);
        gFR = mix(0.74 + 0.1 * grain, arm.g, uTexF);
        vec3 tn = texture2D(tNrmF, tuv).xyz * 2.0 - 1.0;
        gFN = normalize(N + (T * dir.x + B * dir.y) * 0.75 + (T * tn.x + B * tn.y) * 0.8 * uTexF);
      }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = gFR;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n normal = normalize((viewMatrix * vec4(gFN, 0.0)).xyz);`);
  });
  return m;
}
