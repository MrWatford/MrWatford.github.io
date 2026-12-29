// Building blocks shared by the newer trips: a winding path, one long wall that changes from place to place, and small moving pieces.
import { THREE as T, NOISE } from './stage.js?v=6';
import { sm } from './trip.js?v=6';
export const v3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), hex = (c) => new T.Color(c);
export const rnd = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); }, mod = (a, n) => ((a % n) + n) % n;
/** Smooth steps through a list like [[distance, value], ...]. */
export const steps = (L) => (d) => { let i = 0; while (i < L.length - 2 && d > L[i + 1][0]) i++; return L[i][1] + (L[i + 1][1] - L[i][1]) * sm(L[i][0], L[i + 1][0], d); };
export const tints = (L) => { const C = L.map(([d, c]) => [d, hex(c)]); return (d, o) => { let i = 0; while (i < C.length - 2 && d > C[i + 1][0]) i++; return o.copy(C[i][1]).lerp(C[i + 1][1], sm(C[i][0], C[i + 1][0], d)); }; };

export function makePath(LEN, bend) {
  const pts = [], H = 15; let p = v3(), f = v3(0, 0, -1), r = v3(1, 0, 0), u = v3(0, 1, 0);
  for (let d = 0; d <= LEN + 60; d += H) { pts.push(p.clone()); const [a, b] = bend(d); f.applyAxisAngle(u, a).applyAxisAngle(r, b).normalize(); u.addScaledVector(f, -u.dot(f)).normalize(); r.crossVectors(f, u); p = p.clone().addScaledVector(f, H); }
  const curve = new T.CatmullRomCurve3(pts); curve.arcLengthDivisions = 1200; const len = curve.getLength(), NF = 900, fr = curve.computeFrenetFrames(NF, false), PT = Array.from({ length: NF + 1 }, (_, i) => curve.getPointAt(i / NF));
  const at = (d, x = 0, y = 0, o = v3()) => { const q = Math.max(0, Math.min(.9999, d / len)) * NF, i = Math.floor(q), k = q - i, n = fr.normals, b = fr.binormals; o.lerpVectors(PT[i], PT[i + 1], k); for (const c of ['x', 'y', 'z']) o[c] += (n[i][c] * (1 - k) + n[i + 1][c] * k) * x + (b[i][c] * (1 - k) + b[i + 1][c] * k) * y; return o; };
  const up = (d) => fr.binormals[Math.min(NF, Math.max(0, Math.round(d / len * NF)))], frame = (d) => { const g = at(d + 4).sub(at(d - 4)).normalize(), x = v3().crossVectors(up(d), g).normalize(); return { p: at(d), f: g, x, y: v3().crossVectors(g, x) }; };
  const quat = (d, o = new T.Quaternion()) => { const k = frame(d); return o.setFromRotationMatrix(new T.Matrix4().makeBasis(k.x, k.y, k.f)); };
  return { at, up, frame, quat };
}

/** Wet, slightly bumpy living surface. "move" is shader code that shifts a point, "paint" is shader code that colors it. */
export function living(color, { U = {}, head = '', move = '', paint = '', glow = '', bump = 0, scale = .18, ...o } = {}) {
  const m = new T.MeshStandardMaterial({ color, roughness: .32, envMapIntensity: .5, side: T.DoubleSide, ...o });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U); const H = `varying vec3 vP;\n${head}`;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + H).replace('#include <begin_vertex>', `#include <begin_vertex>\n${move}\n#ifdef USE_INSTANCING\nvP=(instanceMatrix*vec4(position,1.)).xyz;\n#else\nvP=(modelMatrix*vec4(position,1.)).xyz;\n#endif`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + H.replace(/attribute [^;]+;/g, '') + NOISE).replace('#include <color_fragment>', `#include <color_fragment>\nfloat fade=1.-smoothstep(60.,220.,length(vViewPosition));diffuseColor.rgb*=.78+.44*(n3(vP*${scale})*.6+n3(vP*${scale * 4.2})*.4);\n${paint}`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor*=mix(.5,1.5,n3(vP*.3));')
      .replace('#include <normal_fragment_maps>', bump ? `#include <normal_fragment_maps>\n{float hg=(n3(vP*.5)*.6+n3(vP*1.2)*.32)*fade*${bump.toFixed(2)};vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition),r1=cross(py,normal),r2=cross(normal,px);float dt=dot(px,r1);normal=normalize(abs(dt)*normal-sign(dt)*(dFdx(hg)*r1+dFdy(hg)*r2));}` : '#include <normal_fragment_maps>')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n{float f=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.4);totalEmissiveRadiance+=diffuseColor.rgb*(f*.4+.05);}\n${glow}`);
  }; m.customProgramCacheKey = () => move + paint + glow + head + bump + scale; return m;
}

/** One long wall around the path. shape(d, angle) gives its distance from the middle. */
export function wall({ scene, path, LEN, lite, shape, radius, tint, shade = () => 1, mat }) {
  const step = lite ? 5 : 2.8, K = lite ? 44 : 80, R = Math.ceil((LEN - 5) / step), P = [], C = [], S = [], A = [], X = [], ix = [], k = new T.Color(), V = v3();
  for (let i = 0; i <= R; i++) { const d = i * step, r = radius(d); tint(d, k); for (let j = 0; j <= K; j++) { const a = j / K * Math.PI * 2, w = shape(d, a), l = shade(d, a, w / r); path.at(d, Math.cos(a) * w, Math.sin(a) * w, V); P.push(V.x, V.y, V.z); S.push(d); X.push(r); A.push(a); C.push(k.r * l, k.g * l, k.b * l); if (i < R && j < K) { const q = i * (K + 1) + j; ix.push(q, q + 1, q + K + 1, q + 1, q + K + 2, q + K + 1); } } }
  const g = new T.BufferGeometry(), f = (n, a, z) => g.setAttribute(n, new T.Float32BufferAttribute(a, z)); f('position', P, 3); f('color', C, 3); f('aS', S, 1); f('aR', X, 1); f('aA', A, 1); g.setIndex(ix); g.computeVertexNormals(); const m = new T.Mesh(g, mat); m.frustumCulled = false; scene.add(m); return m;
}

/** Many copies of one small shape. put(n, position, size, spin) places one of them. */
export function many(scene, geo, mat, n) {
  const m = new T.InstancedMesh(geo, mat, n), M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), S = v3(), at = Array.from({ length: n }, () => Object.assign(v3(), { r: 0 })); m.frustumCulled = false; scene.add(m); for (let i = 0; i < n; i++) { M.makeScale(.0001, .0001, .0001); m.setMatrixAt(i, M); }
  return { m, at, put(i, p, s, spin = 0, q = null, sy = 1) { if (q) Q.copy(q); else Q.setFromEuler(E.set(spin, spin * 1.3, i)); S.set(Math.max(.0001, s), Math.max(.0001, s * sy), Math.max(.0001, s)); M.compose(p, Q, S); m.setMatrixAt(i, M); at[i].copy(p); at[i].r = s; }, done() { m.instanceMatrix.needsUpdate = true; }, color(f) { for (let i = 0; i < n; i++) m.setColorAt(i, f(i)); } };
}
/** Join several shapes into one. Each item is [geometry, color]. */
export function join(list) {
  const P = [], N = [], C = [], k = new T.Color(); for (const [g0, c] of list) { const g = g0.index ? g0.toNonIndexed() : g0; k.set(c); P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); for (let i = 0; i < g.attributes.position.count; i++) C.push(k.r, k.g, k.b); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); return g;
}
export const ball = (x, y, z, r, d = 2) => new T.IcosahedronGeometry(r, d).translate(x, y, z);
/** Drifting specks that make speed easy to feel. */
export function specks(scene, path, n, radius, color = 'rgba(255,245,225,') {
  const P = new Float32Array(n * 3), g = new T.BufferGeometry(), c = document.createElement('canvas'), V = v3(); g.setAttribute('position', new T.BufferAttribute(P, 3)); c.width = c.height = 32; const x = c.getContext('2d'), q = x.createRadialGradient(16, 16, 0, 16, 16, 16); q.addColorStop(0, color + '1)'); q.addColorStop(1, color + '0)'); x.fillStyle = q; x.fillRect(0, 0, 32, 32);
  const p = new T.Points(g, new T.PointsMaterial({ map: new T.CanvasTexture(c), size: .9, transparent: true, opacity: .5, depthWrite: false, blending: T.AdditiveBlending })); p.frustumCulled = false; scene.add(p);
  return (d, go) => { for (let i = 0; i < n; i++) { const s = d + mod(rnd(i, 31) * 190 + go - d, 190) - 14, r = Math.min(60, radius(s)), a = rnd(i, 32) * 6.283, k = Math.sqrt(rnd(i, 33)) * .85; path.at(s, Math.cos(a) * r * k, Math.sin(a) * r * k, V); P[i * 3] = V.x; P[i * 3 + 1] = V.y; P[i * 3 + 2] = V.z; } g.attributes.position.needsUpdate = true; };
}
/** Finds what the student tapped. test(point, size, name) once for each thing, then hit(). */
export function finder(ray) { const V = v3(), W = v3(); let best = 1e9, hit = null; return { test(p, R, id, i, bonus = 0) { const w = V.subVectors(p, ray.origin).dot(ray.direction); if (w < 1 || w > 230 || w - bonus > best) return; if (W.copy(ray.origin).addScaledVector(ray.direction, w).distanceTo(p) < R + w * .018) { best = w - bonus; hit = { id, i }; } }, get hit() { return hit; } }; }
export { T, sm };
