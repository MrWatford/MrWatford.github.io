// The miniature soldiers: original models at three levels of detail, animated on the graphics card, drawn in big batches.
import { THREE, Build } from './geo.js';
import { FIELD_CAP, FOE_CAP } from '../sim.js';

// Parts: 0 body, 1 left leg, 2 right leg, 3 shield arm, 4 swinging arm, 5 head. Paint: 1 team colour, 2 accent colour, 0 own colour.
function model(kind, lod) {
  const B = new Build(), foe = kind === 1, S = [10, 6, 4][lod], hi = lod === 0, lo = lod === 2;
  const paint = (hex, m = 0, k = 1) => { B.color(hex, k); B.extra[2] = m; return B; }, part = (id, pivot) => { B.tag(id, pivot, 0); };
  const dark = foe ? '#2a2630' : '#33405c', skin = '#f0b98a';
  // legs and boots
  for (const s of [-1, 1]) {
    part(s < 0 ? 1 : 2, .44); paint(foe ? '#3b3542' : '#f4f1e8'); B.at(s * .13, .31, 0).box(lo ? .2 : .19, .3, .21, hi ? .04 : 0, 1.1, true);
    paint(dark); B.at(s * .13, .1, -.035).box(.22, .2, lo ? .3 : .33, hi ? .05 : 0, .9, true);
  }
  // body
  part(0, .44); paint('#ffffff', 1);
  if (lo) B.at(0, .63, 0).box(.52, .5, .36, 0, .86, true); else B.at(0, .4, 0).lathe([[.2, 0], [.265, .06], [.285, .2], [.27, .36], [.17, .47], [.1, .5]], S, { sz: .78 });
  if (!lo) { paint(dark); B.at(0, .47, 0).lathe([[.272, 0], [.29, .02], [.29, .07], [.28, .09]], S, { sz: .8, caps: false }); }
  if (foe) {
    paint('#ffffff', 2); for (const s of [-1, 1]) if (lo) B.at(s * .3, .83, 0).box(.2, .14, .28, 0, .6, true); else B.at(s * .29, .8, 0).ball(.155, S, hi ? 4 : 2, { from: 0, sy: .85 });
    if (!lo) { paint('#e9dfc8'); for (const s of [-1, 1]) B.at(s * .33, .9, 0, 0, 0, -s * .5).cyl(.05, 0, .16, hi ? 6 : 4); paint('#ffffff', 2, .9); B.at(0, .66, -.2).box(.26, .22, .08, hi ? .03 : 0, .9); }
    else { paint('#ffffff', 2); B.at(0, .66, -.18).box(.3, .22, .06, 0); }
  } else {
    // backpack with a bright stripe: this is the side the player sees most
    paint('#ffffff', 2); B.at(0, .69, .24).box(.32, .3, .15, hi ? .045 : 0, .9);
    if (!lo) { paint('#ffffff', 1, .72); B.at(0, .69, .322).box(.09, .24, .02, 0); paint('#ffffff', 2); for (const s of [-1, 1]) B.at(s * .27, .82, 0).ball(.12, S, hi ? 3 : 2, { from: 0, sy: .8 }); }
  }
  // head
  part(5, .88);
  if (lo) { paint(foe ? dark : skin); B.at(0, 1.02, -.02).box(.3, .26, .3, 0); paint('#ffffff', 1); B.at(0, 1.15, .01).box(.42, .24, .42, 0, .72, true); }
  else {
    paint(foe ? '#1d1a22' : skin); B.at(0, 1.03, -.01).ball(.2, S, hi ? 6 : 4, { sy: .95 });
    paint('#ffffff', 1); B.at(0, 1.06, .015).lathe(foe ? [[.25, -.1], [.262, 0], [.24, .12], [.16, .22], [0, .27]] : [[.235, -.06], [.255, .02], [.24, .13], [.16, .225], [0, .26]], S, { caps: false });
    if (!foe) { paint('#ffffff', 2); B.at(0, 1.07, .01).lathe([[.262, -.03], [.29, -.01], [.29, .025], [.255, .04]], S, { caps: false }); }
  }
  if (foe) {
    paint('#efe4cc'); for (const s of [-1, 1]) { if (lo) B.at(s * .24, 1.2, 0, 0, 0, -s * .6).cyl(.075, 0, .3, 3); else { B.at(s * .2, 1.12, 0, 0, 0, -s * 1.15).cyl(.075, .055, .13, hi ? 7 : 4); B.at(s * .315, 1.17, 0, 0, 0, -s * .28).cyl(.056, 0, .24, hi ? 7 : 4); } }
    paint('#ffd76a', 0, 1.6); if (lo) B.at(0, 1.04, -.19).box(.22, .05, .02, 0); else for (const s of [-1, 1]) B.at(s * .078, 1.03, -.196, 0, 0, s * .35).box(.085, .038, .03, 0);
  } else {
    paint('#ffffff', 2); if (lo) B.at(0, 1.3, .04).box(.08, .16, .36, 0, .8, true); else { B.at(0, 1.3, .03).box(.07, .13, .4, hi ? .025 : 0, .8); B.at(0, 1.2, .22, .5).box(.07, .22, .1, hi ? .02 : 0); }
    if (!lo) { paint('#1c2438'); B.at(0, 1.04, -.17).box(.27, .085, .1, hi ? .03 : 0); if (hi) { paint('#9fe8ff', 0, 1.2); B.at(0, 1.05, -.222).box(.2, .035, .012, 0); } }
  }
  // shield arm
  part(3, .82); paint('#ffffff', 1, .9); B.at(-.33, .66, -.02, .35).box(.13, .3, .14, hi ? .04 : 0);
  if (!lo) { paint(foe ? dark : '#f4f1e8'); B.at(-.33, .52, -.1).box(.14, .12, .15, hi ? .04 : 0); }
  if (foe) { paint('#ffffff', 2, .8); B.at(-.35, .58, -.23, 0, .15).box(.34, .4, .07, hi ? .03 : 0, .8); if (!lo) { paint('#ffffff', 1); B.at(-.355, .58, -.27, 0, .15, .785).box(.15, .15, .05, hi ? .02 : 0); } }
  else { paint('#ffffff', 2); B.at(-.36, .6, -.2, -Math.PI / 2, 0, 0).cyl(.23, .2, .06, lo ? 5 : S + 2, { flat: true }); if (!lo) { paint('#ffffff', 1); B.at(-.36, .6, -.25, -Math.PI / 2, 0, 0).cyl(.13, .09, .04, S, { flat: true }); } }
  // swinging arm with a chunky training baton
  part(4, .82); paint('#ffffff', 1, .9); B.at(.33, .66, -.02, .35).box(.13, .3, .14, hi ? .04 : 0);
  if (!lo) { paint(foe ? dark : '#f4f1e8'); B.at(.33, .52, -.1).box(.14, .12, .15, hi ? .04 : 0); }
  if (foe) { paint('#6b5138'); B.at(.33, .52, -.08, -.9).cyl(.035, .035, lo ? .5 : .42, 4); paint('#8d8a96'); B.at(.33, .78, -.41, -.9).box(.2, .17, .2, hi ? .05 : 0); }
  else { paint('#fff3c4', 0, 1.15); B.at(.33, .5, -.06, -.9).cyl(.05, .06, .46, lo ? 3 : hi ? 7 : 5); if (!lo) { paint('#ffffff', 2); B.at(.33, .52, -.09, -.9).cyl(.075, .075, .06, 6); } }
  return B.geometry();
}

const HEAD = /* glsl */`
attribute vec3 aPart; attribute vec4 iA; attribute vec4 iB; attribute vec4 iC; uniform vec3 uTeam; uniform vec3 uAccent; varying vec3 vPaint; varying float vShade; varying float vHit;
vec3 bend(vec3 p, float piv, float a) { p.y -= piv; float c = cos(a), s = sin(a); p = vec3(p.x, p.y * c - p.z * s, p.y * s + p.z * c); p.y += piv; return p; }
vec3 pose(vec3 p, float pt, float piv, float isN) {
  float ph = iB.x, g = iB.y, atk = iB.z, sw = sin(ph), a = 0.0; float k = isN > .5 ? 0.0 : piv;
  if (pt > .5 && pt < 1.5) a = sw * .95 * g; else if (pt > 1.5 && pt < 2.5) a = -sw * .95 * g;
  else if (pt > 2.5 && pt < 3.5) a = -sw * .4 * g - atk * .35; else if (pt > 3.5 && pt < 4.5) a = sw * .75 * g + iC.w * 2.1 + (atk > 0. ? 2.3 * sin(atk * 3.1416) * (1. - atk * .3) - .3 * atk : 0.);
  else if (pt > 4.5) a = sin(ph * .5 + iC.x * 9.) * .06;
  p = bend(p, k, a);
  if (pt < .5 || pt > 2.5) { float l = -.16 * g - sin(atk * 3.1416) * .3; p = bend(p, isN > .5 ? 0.0 : .4, l); }
  float d = iC.z; if (d > 0.) p = bend(p, 0., min(1., d * 2.2) * 1.45);
  float c = cos(iA.w), s = sin(iA.w); return vec3(p.x * c - p.z * s, p.y, p.x * s + p.z * c);
}`;
const NORMAL = 'vec3 objectNormal = pose(normal, aPart.x, aPart.y, 1.0);';
const BEGIN = /* glsl */`
float sc = iB.w; vec3 q = position; q.xz *= mix(1.15, 1., sc); vec3 transformed = pose(q, aPart.x, aPart.y, 0.0) * sc;
transformed.y += abs(cos(iB.x)) * .085 * iB.y; transformed += iA.xyz;
vPaint = aPart.z > 1.5 ? color * uAccent : aPart.z > .5 ? color * uTeam : color; vPaint *= .88 + .24 * iC.x; vShade = mix(iC.y, 1., smoothstep(.05, .95, position.y)); vHit = iB.z > .0 ? 0. : 0.;`;

function patch(mat, U, lit) {
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + (lit ? '' : 'attribute vec3 color;\n') + HEAD).replace('#include <beginnormal_vertex>', NORMAL).replace('#include <begin_vertex>', BEGIN).replace('#include <color_vertex>', '').replace('#include <color_pars_vertex>', 'attribute vec3 color;');
    if (lit) s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vPaint; varying float vShade;').replace('#include <color_fragment>', 'diffuseColor.rgb = vPaint;').replace('#include <opaque_fragment>', 'outgoingLight *= vShade; outgoingLight += vPaint * max(0., max(vPaint.r, max(vPaint.g, vPaint.b)) - 1.05) * .8;\n#include <opaque_fragment>');
  };
  return mat;
}

const CAP = [FIELD_CAP + 700, FOE_CAP + 700];
export class Crowd {
  constructor(scene) {
    this.scene = scene; this.group = new THREE.Group(); scene.add(this.group); this.teams = []; this.camPos = new THREE.Vector3(); this.budget = [1400, 6000]; this.px = 20; this.cast = true; this.tris = 0; this.drawn = 0;
    for (const T of [0, 1]) {
      const U = { uTeam: { value: new THREE.Color('#2a8dff') }, uAccent: { value: new THREE.Color('#ffc93c') } };
      const mat = patch(new THREE.MeshStandardMaterial({ roughness: .4, metalness: 0, envMapIntensity: .5 }), U, true), dep = patch(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), U, false);
      const lods = [0, 1, 2].map(l => {
        const g = new THREE.InstancedBufferGeometry().copy(model(T, l)), n = l === 0 ? 2600 : CAP[T];
        const at = ['iA', 'iB', 'iC'].map(k => { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); return a; });
        const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.customDepthMaterial = dep; m.castShadow = true; m.receiveShadow = true; this.group.add(m); return { g, m, at, n: 0, max: n, tris: g.index.count / 3 };
      });
      this.teams.push({ U, mat, lods });
    }
    // soft contact shadow under every soldier
    const bg = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2); bg.index = q.index; bg.setAttribute('position', q.attributes.position); bg.setAttribute('uv', q.attributes.uv);
    this.blobA = new THREE.InstancedBufferAttribute(new Float32Array((CAP[0] + CAP[1]) * 4), 4); this.blobA.setUsage(THREE.DynamicDrawUsage); bg.setAttribute('iA', this.blobA);
    this.blobs = new THREE.Mesh(bg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: { k: { value: .5 } }, vertexShader: 'attribute vec4 iA; varying vec2 v; void main() { v = uv * 2. - 1.; gl_Position = projectionMatrix * viewMatrix * vec4(iA.xyz + position * vec3(1., 1., .85) * iA.w + vec3(.03, .03, .0), 1.); }', fragmentShader: 'varying vec2 v; uniform float k; void main() { float d = 1. - min(1., dot(v, v)); gl_FragColor = vec4(.02, .03, .07, d * d * k); }' }));
    this.blobs.frustumCulled = false; this.blobs.renderOrder = 1; this.group.add(this.blobs);
    this.corpses = [];
  }
  colors(ally, foe) { [ally, foe].forEach((c, i) => { this.teams[i].U.uTeam.value.set(c.main); this.teams[i].U.uAccent.value.set(c.accent); }); }
  setCast(v) { this.cast = v; for (const t of this.teams) for (const l of t.lods) { l.m.castShadow = v; l.m.receiveShadow = v; } this.blobs.material.uniforms.k.value = v ? .42 : .62; }
  fall(e) { if (this.corpses.length > 640) this.corpses.shift(); this.corpses.push({ x: e.x, y: e.y, T: e.T || 0, a: e.f, t: 0, dx: (e.dx || 0) * 1.6, dy: (e.dy || 0) * 1.6, j: e.j || .5, zap: e.k === 'zap' }); }
  clear() { this.corpses.length = 0; }

  /** Copies the battle into the drawing buffers. k = how far we are between two simulation steps. */
  update(sim, k, dt, cam, pxPerUnit, time) {
    const H = sim.A.height, cp = cam.position, n = sim.n, L = this.teams, B = this.blobA.array; let bn = 0;
    for (const t of L) for (const l of t.lods) l.n = 0;
    const near = pxPerUnit, lim0 = this.budget[0] / 2, lim1 = this.budget[1];
    const put = (T, x, h, z, a, ph, g, at, sc, tint, ao, de, up) => {
      const d = Math.sqrt((x - cp.x) ** 2 + (h - cp.y) ** 2 + (z - cp.z) ** 2), px = near / d * 1.3, S = L[T].lods; let l = px > 34 && S[0].n < lim0 ? S[0] : px > 15 && S[1].n < lim1 ? S[1] : S[2]; if (l.n >= l.max) return;
      const o = l.n++ * 4, A = l.at[0].array, Q = l.at[1].array, C = l.at[2].array; A[o] = x; A[o + 1] = h; A[o + 2] = z; A[o + 3] = a; Q[o] = ph; Q[o + 1] = g; Q[o + 2] = at; Q[o + 3] = sc; C[o] = tint; C[o + 1] = ao; C[o + 2] = de; C[o + 3] = up;
    };
    for (let i = 0; i < n; i++) {
      const x = sim.px[i] + (sim.x[i] - sim.px[i]) * k, y = sim.py[i] + (sim.y[i] - sim.py[i]) * k, T = sim.team[i], j = sim.jit[i], mv = sim.move[i], h = H(y), age = sim.age[i];
      const s = age < .3 ? (age / .3) : 1, sc = (age < .3 ? 1 + 2.7 * (s - 1) ** 3 + 1.7 * (s - 1) ** 2 : 1) * (.95 + j * .1) * (T ? 1.04 : 1), g = mv > .35 ? Math.min(1, mv / 4.2) : 0, tH = sim.t - sim.hit[i], at = tH < .3 ? Math.max(.001, tH / .3) : 0;
      const idle = !sim.act[i], hop = idle ? Math.max(0, Math.sin(time * 3.2 + j * 60)) : 0, up = idle && ((sim.id[i] * 13) & 7) === 0 ? hop : 0;
      put(T, x, h + (up ? up * .18 : 0), -y, sim.face[i] , j * 6.283 + (T ? sim.t * (4 + mv * 1.6) : sim.t * (6 + mv * 1.35)), g, at, sc, j, 1 - Math.min(.62, sim.crowd[i] * .75), 0, up);
      const o = bn++ * 4; B[o] = x; B[o + 1] = h + .02; B[o + 2] = -y; B[o + 3] = 1.05 * sc;
    }
    for (let i = this.corpses.length - 1; i >= 0; i--) {
      const c = this.corpses[i]; c.t += dt; const u = c.t / (c.zap ? .45 : .75); if (u >= 1) { this.corpses.splice(i, 1); continue; }
      const e = 1 - (1 - u) ** 2, h = H(c.y) + Math.sin(Math.min(1, u * 1.6) * Math.PI) * .45; put(c.T, c.x + c.dx * e, h, -(c.y + c.dy * e), c.a, c.j * 6, 0, 0, u > .55 ? 1 - (u - .55) / .45 : 1, c.j * (c.zap ? 2 : 1), 1, c.zap ? .001 : u, c.zap ? 1 : 0);
    }
    this.tris = 0; this.drawn = 0;
    for (const t of L) for (const l of t.lods) { l.g.instanceCount = l.n; l.m.visible = l.n > 0; this.tris += l.n * l.tris; this.drawn += l.n; for (const a of l.at) { a.clearUpdateRanges(); a.addUpdateRange(0, l.n * 4); a.needsUpdate = true; } }
    this.blobs.geometry.instanceCount = bn; this.blobA.clearUpdateRanges(); this.blobA.addUpdateRange(0, bn * 4); this.blobA.needsUpdate = true;
  }
}
