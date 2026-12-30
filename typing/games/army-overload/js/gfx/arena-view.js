// Builds the 3D arena for a battle: floor, walls, gates, barricades, moving barriers, both bases and the aiming guide.
import { THREE, Build } from './geo.js';
import { floorMaps, grainMap } from './textures.js';
import { gateLabel, gateGood } from '../arena.js';
import { rng, clamp, lerp } from '../util.js';

/** Painted solid material: corner colours, a little grain so nothing looks like flat plastic, and optional glow. */
export function solidMat(o = {}, grainK = .3) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .84, metalness: 0, envMapIntensity: .3, ...o });
  m.onBeforeCompile = s => {
    s.uniforms.grain = { value: grainMap() }; s.uniforms.uT = solidMat.time;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aGlow; varying float vGlow; varying vec3 vWP; varying vec3 vWN;').replace('#include <project_vertex>', '#include <project_vertex>\nvGlow = aGlow.x; vec4 wq = vec4(transformed, 1.); vec3 wn = objectNormal;\n#ifdef USE_INSTANCING\nwq = instanceMatrix * wq; wn = mat3(instanceMatrix) * wn;\n#endif\nvWP = (modelMatrix * wq).xyz; vWN = mat3(modelMatrix) * wn;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D grain; uniform float uT; varying float vGlow; varying vec3 vWP; varying vec3 vWN;').replace('#include <color_fragment>', `#include <color_fragment>
vec3 an = abs(vWN); vec2 gu = an.y > max(an.x, an.z) ? vWP.xz : an.x > an.z ? vWP.zy : vWP.xy; vec2 gr = texture2D(grain, gu * .11).rg; float gf = texture2D(grain, gu * .43).g;
if (vGlow < .5) diffuseColor.rgb *= ${(1 - grainK / 2).toFixed(3)} + ${grainK.toFixed(3)} * (gr.r * .9 + (gf - .5) * 1.1);`).replace('#include <opaque_fragment>', 'if (vGlow > .5) outgoingLight = vColor.rgb * vGlow * (.93 + .07 * sin(uT * 2. + vWP.x + vWP.z));\n#include <opaque_fragment>');
  };
  return m;
}
solidMat.time = { value: 0 };

const FONT = '"Overload Display", "Arial Black", sans-serif';
export const GATE_LOOK = { mul: ['#ffb000', '#8a4b00'], add: ['#19b765', '#0a5a35'], sub: ['#ea3a4d', '#6f1020'], div: ['#ea3a4d', '#6f1020'] };

function labelTexture(text, [face, edge], bad, aspect) {
  const h = 256, w = Math.round(h * aspect), c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffffff'); gr.addColorStop(.02, face); gr.addColorStop(1, edge); g.fillStyle = face; g.fillRect(0, 0, w, h); g.globalAlpha = .28; g.fillStyle = gr; g.fillRect(0, 0, w, h); g.globalAlpha = 1;
  if (bad) { g.save(); g.globalAlpha = .3; g.fillStyle = '#3a0610'; for (let x = -h; x < w + h; x += 64) { g.beginPath(); g.moveTo(x, h); g.lineTo(x + 32, h); g.lineTo(x + 32 + h * .5, 0); g.lineTo(x + h * .5, 0); g.fill(); } g.restore(); }
  let size = 206; g.font = `${size}px ${FONT}`; const m = g.measureText(text).width; if (m > w * .86) { size *= w * .86 / m; g.font = `${size}px ${FONT}`; }
  g.textAlign = 'center'; g.textBaseline = 'alphabetic'; const y = h / 2 + size * .35; g.lineJoin = 'round'; g.lineWidth = 34; g.strokeStyle = bad ? '#4b0a16' : edge; g.strokeText(text, w / 2, y); g.fillStyle = '#ffffff'; g.fillText(text, w / 2, y);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

const energyMat = (color, bad) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { t: solidMat.time, c: { value: new THREE.Color(color) }, f: { value: 0 }, bad: { value: bad ? 1 : 0 } },
  vertexShader: 'varying vec2 v; void main() { v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `varying vec2 v; uniform float t, f, bad; uniform vec3 c; void main() { float y = bad > .5 ? 1. - v.y : v.y; float ch = fract(y * 2.2 + abs(v.x - .5) * 1.6 - t * .55); float a = .2 + .22 * smoothstep(.55, .62, ch) * (1. - smoothstep(.8, .87, ch)); float e = smoothstep(.0, .06, v.x) * smoothstep(1., .94, v.x); a += (1. - e) * .35 + (1. - smoothstep(0., .16, v.y)) * .35; a += f * .5; gl_FragColor = vec4(c * (1.05 + f * .9), min(a, .9)); #include <colorspace_fragment>
}`.replace(' #include', '\n#include') });

export class ArenaView {
  constructor(sim, theme, team, foe, q) {
    this.sim = sim; this.A = sim.A; this.th = theme; this.group = new THREE.Group(); this.trash = []; this.rand = rng(sim.level.id * 131 + 7 || 7); this.q = q;
    this.B = new Build(); this.mat = this.keep(solidMat()); this.metal = this.keep(solidMat({ roughness: .38, metalness: .55, envMapIntensity: 1 }, .16)); this.hard = theme.id === 'neon' ? this.metal : this.mat;
    this.floor(); this.walls(); this.bases(team, foe);
    this.addMesh(this.B, this.hard); this.gateSet(sim.gates); this.barSet(); this.movSet(); this.launcher(team); this.guide(team);
  }
  keep(x) { this.trash.push(x); return x; }
  addMesh(B, mat, parent = this.group, cast = true) { const g = this.keep(B.geometry('aGlow')), m = new THREE.Mesh(g, mat); m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m; }
  outAt(y) { const o = this.A.out; if (y <= o[0][0]) return [o[0][1], o[0][2]]; for (let i = 1; i < o.length; i++) if (y <= o[i][0]) { const t = (y - o[i - 1][0]) / (o[i][0] - o[i - 1][0] || 1); return [lerp(o[i - 1][1], o[i][1], t), lerp(o[i - 1][2], o[i][2], t)]; } const e = o[o.length - 1]; return [e[1], e[2]]; }

  floor() {
    const { A, th } = this, ys = new Set([-6, 0, A.l, A.l + 7]); for (let y = 0; y < A.l; y += 1) ys.add(y); for (const p of A.out) { ys.add(p[0]); ys.add(p[0] + .001); } for (const p of A.level.h || []) ys.add(p[0]);
    const Y = [...ys].sort((a, b) => a - b), P = [], U = [], I = [], N = [];
    Y.forEach((y, i) => { let [a, b] = this.outAt(y); a -= .7; b += .7; const h = A.height(y), s = (A.height(y + .5) - A.height(y - .5)), l = Math.hypot(1, s); for (const x of [a, (a + b) / 2, b]) { P.push(x, h, -y); U.push(x / 9, y / 9); N.push(0, 1 / l, s / l); } if (i) { const k = i * 3; for (const e of [0, 1]) I.push(k - 3 + e, k - 2 + e, k + e, k - 2 + e, k + 1 + e, k + e); } });
    const g = this.keep(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I);
    const F = floorMaps(th.floor), neon = th.id === 'neon', m = this.keep(new THREE.MeshStandardMaterial({ map: F.map, normalMap: F.normal, normalScale: new THREE.Vector2(.9, .9), color: th.floorTint, roughness: neon ? .5 : .88, metalness: neon ? .35 : 0, envMapIntensity: neon ? .7 : .25 }));
    if (F.glow) { m.emissiveMap = F.glow; m.emissive = new THREE.Color(th.trim); m.emissiveIntensity = .55; }
    // Free-space map gives soft dark edges wherever floor meets wall
    const n = A.nx * A.ny, d = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { d[i * 4] = clamp(A.sdf[i] / 3, 0, 1) * 255; d[i * 4 + 3] = 255; } const sd = this.keep(new THREE.DataTexture(d, A.nx, A.ny)); sd.magFilter = sd.minFilter = THREE.LinearFilter; sd.needsUpdate = true;
    const big = grainMap(), foeY = A.battle, L = A.l;
    m.onBeforeCompile = s => { Object.assign(s.uniforms, { sd: { value: sd }, big: { value: big }, box: { value: new THREE.Vector4(A.x0, A.y0, A.nx * .5, A.ny * .5) } });
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vA;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvA = vec2(position.x, -position.z);');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vA; uniform sampler2D sd, big; uniform vec4 box;').replace('#include <map_fragment>', `#include <map_fragment>
float fr = texture2D(sd, (vA - box.xy) / box.zw).r * 3.; float ao = mix(.42, 1., smoothstep(-.1, 1.7, fr)); if (vA.y < 0. || vA.y > ${L.toFixed(1)}) ao = .85; float bg = texture2D(big, vA * .021).r; diffuseColor.rgb *= ao * (.78 + .44 * bg);`); };
    const mesh = new THREE.Mesh(g, m); mesh.receiveShadow = true; this.group.add(mesh);
  }

  /** One stretch of wall between two arena points, split into blocks that follow the floor. */
  run(x1, y1, x2, y2, t, H, outer) {
    const B = this.B, th = this.th, L = Math.hypot(x2 - x1, y2 - y1); if (L < .2) return; const n = Math.max(1, Math.round(L / 2.6)), len = L / n, ang = Math.atan2(y2 - y1, x2 - x1);
    for (let i = 0; i < n; i++) {
      const u = (i + .5) / n, x = lerp(x1, x2, u), y = lerp(y1, y2, u), h = Math.max(this.A.height(y), this.A.height(clamp(y + Math.sin(ang) * len / 2, -9, 999)), this.A.height(y - Math.sin(ang) * len / 2)), r = this.rand;
      B.at(x, h, -y, 0, ang).push(); this.piece(len, H, t, i, outer, r); B.pop();
    }
  }
  piece(len, H, t, i, outer, r) {
    const B = this.B, th = this.th, st = th.stone[(r() * 3) | 0], k = .94 + r() * .1; B.glow = 0; B.extra = [0, 0, 0];
    if (th.id === 'forest') {
      B.color(th.plinth, k); B.at(0, -.1, 0).box(len * .99, 1, t * 1.12, .1); B.color(th.plinth, .9 + r() * .2); B.at(len * .2, .3, 0).box(len * .42, .5, t * 1.24, .12);
      if (outer) { const m = Math.max(2, Math.round(len / .58)); for (let j = 0; j < m; j++) { const h = H + .35 + r() * .35; B.color(th.stone[(r() * 3) | 0], .85 + r() * .3); B.at((j + .5) * len / m - len / 2, 0, 0).lathe([[.3, 0], [.29, h - .35], [.02, h]], 7, { flat: true, caps: false }); } B.color('#d8c08a'); B.at(0, H * .72, t * .02).box(len, .16, .72, .04); }
      else for (let j = 0; j < 3; j++) { B.color(th.stone[(r() * 3) | 0], .9 + r() * .25); B.at(-len / 2, .55 + j * .42, 0, 0, 0, -Math.PI / 2).cyl(.26, .26, len, 7, { caps: true }); }
      if (r() < .3) { B.color('#6f9a3c'); B.at((r() - .5) * len, .25, t * .55 * (r() < .5 ? 1 : -1), 0, r() * 3).box(.8, .5, .4, .2); }
      return;
    }
    if (th.id === 'neon') {
      B.color(th.plinth); B.at(0, .05, 0).box(len, .8, t * 1.2, .1); B.color(st, k); B.at(0, H / 2, 0).box(len * .96, H, t, .1); B.color(th.cap); B.at(0, H, 0).box(len * .99, .22, t * 1.12, .07);
      B.glow = 1.5; B.color(th.trim); B.at(0, H + .115, 0).box(len, .03, t * .22, 0); for (const s of [-1, 1]) B.at(0, H * .55, s * (t / 2 + .005)).box(len * .6, .09, .05, 0); B.glow = 0;
      if (outer && i % 3 === 1) { B.color(th.post); B.at(0, H * .75, 0).box(.9, H * 1.5, t * 1.35, .14); B.glow = 1.5; B.color('#ff4fd8'); B.at(0, H * 1.5 + .02, 0).box(.4, .06, t * .8, 0); B.glow = 0; }
      return;
    }
    B.color(th.plinth, k); B.at(0, .1, 0).box(len * .995, .7, t * 1.18, .09); B.color(st, k); B.at(0, H / 2, 0).box(len * .985, H, t, .07);
    if (r() < .55) { B.color(th.stone[(r() * 3) | 0], .9 + r() * .2); for (const s of [-1, 1]) B.at((r() - .5) * len * .5, H * (.45 + r() * .3), s * t * .5).box(.7 + r() * .5, .36, .12, .05); }
    B.color(th.cap, k); B.at(0, H, 0).box(len * .998, .26, t * 1.18, .08);
    if (th.id === 'desert' && outer) { B.color(th.trim); B.at(0, H * .74, 0).box(len, .13, t * 1.04, .02); }
    if (outer) { const w = len * .3; for (const s of [-1, 1]) { B.color(st, k * 1.04); B.at(s * len * .25, H + .42, 0).box(w * 1.5, .62, t * .92, .08); if (th.id === 'desert') B.at(s * len * .25, H + .85, 0).box(w * .8, .32, t * .8, .06); if (th.id === 'grass') { B.color(th.cap); B.at(s * len * .25, H + .77, 0).box(w * 1.65, .13, t * 1.05, .05); } if (th.id === 'frost') { B.color('#f4f9ff'); B.at(s * len * .25, H + .78, 0).box(w * 1.6, .2 + r() * .1, t * 1.02, .1); } } }
    if (th.id === 'frost') { B.color('#f4f9ff', .97 + r() * .03); B.at((r() - .5) * .3, H + .15, (r() - .5) * .06).box(len * (.75 + r() * .25), .17 + r() * .1, t * 1.12, .09); if (r() < .5) { B.color('#e8f2fd'); B.at((r() - .5) * len, .12, (r() < .5 ? 1 : -1) * t * .62, 0, r()).box(1 + r() * .8, .34, .5, .16); } }
    if (th.id === 'grass' && r() < .4) { B.color(r() < .5 ? '#6da33f' : '#5b9138'); B.at((r() - .5) * len, .16, (r() < .5 ? 1 : -1) * t * .6, 0, r() * 3).box(.7 + r() * .5, .42, .42, .18); }
    if (th.id === 'desert' && r() < .35) { B.color('#f0d29a'); B.at((r() - .5) * len, .02, (r() < .5 ? 1 : -1) * t * .66, 0, r() * .3).box(1.4 + r(), .3, .7, .14); }
  }
  post(x, y, t, H, big) {
    const B = this.B, th = this.th, h = this.A.height(y), r = this.rand; B.at(x, h, -y).push(); B.glow = 0;
    if (th.id === 'forest') { B.color(th.plinth); B.at(0, .15, 0).box(t * 1.7, .9, t * 1.7, .14); B.color(th.post); B.at(0, 0, 0).cyl(t * .55, t * .5, H + .5, 8); B.color('#d8c08a'); B.at(0, H * .7, 0).cyl(t * .6, t * .6, .2, 8); B.color(th.cap); B.at(0, H + .5, 0).cyl(t * .75, 0, .6, 8); }
    else if (th.id === 'neon') { B.color(th.post); B.at(0, H * .55, 0).box(t * 1.5, H * 1.1, t * 1.5, .16); B.glow = 1.7; B.color(th.trim); B.at(0, H * 1.1 + .1, 0).box(t * .8, .2, t * .8, .05); B.glow = 0; }
    else { B.color(th.plinth); B.at(0, .15, 0).box(t * 1.75, .9, t * 1.75, .12); B.color(th.post); B.at(0, H * .55, 0).box(t * 1.45, H * 1.1, t * 1.45, .1); B.color(th.cap); B.at(0, H * 1.1, 0).box(t * 1.75, .28, t * 1.75, .09);
      if (th.id === 'grass') { B.color(th.trim); B.at(0, H * 1.1 + .12, 0, 0, Math.PI / 4).cyl(t * .95, 0, .8, 4); } else if (th.id === 'desert') { B.color('#e8b04a'); B.at(0, H * 1.1 + .1, 0).ball(t * .62, 10, 4, { from: 0 }); } else { B.color('#f6faff'); B.at(0, H * 1.1 + .2, 0).box(t * 1.6, .3, t * 1.6, .14); B.at(0, H * 1.1 + .3, 0, 0, Math.PI / 4).cyl(t * .85, 0, .7, 4); } }
    B.pop();
  }
  walls() {
    const { A } = this, o = A.out, H = 2, t = 1.2;
    for (const s of [1, 2]) for (let i = 1; i < o.length; i++) { const a = o[i - 1], b = o[i], sgn = s === 1 ? -1 : 1, dx = b[s] - a[s], dy = b[0] - a[0], l = Math.hypot(dx, dy) || 1, ox = sgn * dy / l * t / 2, oy = -sgn * dx / l * t / 2; this.run(a[s] + ox, a[0] + oy, b[s] + ox, b[0] + oy, t, H, true); }
    for (const s of [1, 2]) for (let i = 0; i < o.length; i++) this.post(o[i][s] + (s === 1 ? -.6 : .6), o[i][0], 1.15, H + .3);
    for (const w of A.walls) { const T = w[4] || 1; this.run(w[0], w[1], w[2], w[3], T, 1.45, false); this.post(w[0], w[1], Math.min(T, 1.2), 1.6); this.post(w[2], w[3], Math.min(T, 1.2), 1.6); }
    for (const b of A.blocks) this.keepBlock(...b);
    for (const p of A.pils) this.tower(...p);
    // Foundation courses under the outer edge give the arena its raised-platform depth
    const B = this.B, F = this.th.foundation, pts = [...o.map(p => [p[1] - 1.1, p[0]]), ...o.slice().reverse().map(p => [p[2] + 1.1, p[0]])];
    for (let i = 1; i < pts.length; i++) { if (i === o.length) continue; const [x1, y1] = pts[i - 1], [x2, y2] = pts[i], L = Math.hypot(x2 - x1, y2 - y1), n = Math.max(1, Math.round(L / 3)), a = Math.atan2(y2 - y1, x2 - x1); for (let j = 0; j < n; j++) for (let c = 0; c < 3; c++) { const u = (j + .5) / n, x = lerp(x1, x2, u), y = lerp(y1, y2, u); B.glow = 0; B.color(F[(this.rand() * 3) | 0], .85 + this.rand() * .2); B.at(x, A.height(y) - .55 - c * 1.15, -y, 0, a).box(L / n * .99, 1.12, 1.3 + c * .5 + this.rand() * .14, .1); } }
  }
  keepBlock(x, y, w, h) {
    const B = this.B, th = this.th, r = this.rand, hh = this.A.height(y); B.at(x, hh, -y).push(); B.glow = 0; const H = 1.7; B.color(th.plinth); B.at(0, .1, 0).box(w + .25, .9, h + .25, .14);
    if (th.id === 'forest') { const n = Math.round(h / .55); for (let j = 0; j < n; j++) { B.color(th.stone[(r() * 3) | 0], .85 + r() * .3); B.at(-w / 2, H * .75 + (r() - .5) * .1, (j + .5) * h / n - h / 2, 0, 0, -Math.PI / 2).cyl(.36, .36, w, 7, { caps: true }); } B.color(th.stone[1]); B.at(0, H * .4, 0).box(w * .97, H * .8, h * .97, .1); }
    else {
      B.color(th.stone[0]); B.at(0, H / 2, 0).box(w, H, h, .12); B.color(th.cap); B.at(0, H, 0).box(w + .2, .28, h + .2, .1);
      const nx = Math.max(1, Math.round(w / 1.5)), nz = Math.max(1, Math.round(h / 1.5)); B.color(th.id === 'neon' ? th.stone[2] : th.stone[1]);
      for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) if ((i === 0 || j === 0 || i === nx || j === nz) && (i + j) % 2 === 0) { B.color(th.stone[(r() * 3) | 0]); B.at((i / nx - .5) * (w - .7), H + .36, (j / nz - .5) * (h - .7)).box(.7, .5, .7, .08); if (th.id === 'frost') { B.color('#f6faff'); B.at((i / nx - .5) * (w - .7), H + .66, (j / nz - .5) * (h - .7)).box(.76, .2, .76, .09); } }
      if (th.id === 'frost') { B.color('#f2f8ff'); B.at(0, H + .16, 0).box(w - .9, .22, h - .9, .1); } if (th.id === 'grass') { B.color('#7fb548'); B.at(0, H + .12, 0).box(w - 1, .16, h - 1, .07); } if (th.id === 'desert') { B.color('#f0d29a'); B.at(0, H + .12, 0).box(w - 1, .16, h - 1, .07); }
      if (th.id === 'neon') { B.glow = 1.4; B.color(th.trim); B.at(0, H + .16, 0).box(w - 1.4, .06, .14, 0); B.at(0, H + .16, 0).box(.14, .06, h - 1.4, 0); for (const s of [-1, 1]) B.at(0, H * .6, s * (h / 2 + .01)).box(w * .7, .1, .06, 0); B.glow = 0; }
    }
    B.pop();
  }
  tower(x, y, R) {
    const B = this.B, th = this.th, r = this.rand; B.at(x, this.A.height(y), -y).push(); B.glow = 0; const s = R > 2.5 ? 18 : 12, H = 1.7 + Math.min(1.1, R * .16);
    B.color(th.plinth); B.at().lathe([[R + .2, -.3], [R + .2, .42], [R + .05, .55]], s, { flat: true, caps: false });
    if (th.id === 'forest') { B.color(th.stone[2]); B.at().cyl(R, R * .97, H, s, { flat: true }); B.color('#d9b987'); B.at(0, H, 0).cyl(R * .92, R * .92, .06, s, { flat: true }); B.color('#b48d59'); B.at(0, H + .03, 0).cyl(R * .6, R * .6, .06, s, { flat: true }); B.color('#d9b987'); B.at(0, H + .06, 0).cyl(R * .3, R * .3, .06, s, { flat: true }); B.color('#6f9a3c'); B.at(R * .5, H, R * .4, 0, 1).box(R * .7, .3, R * .5, .13); }
    else {
      B.color(th.stone[0]); B.at().lathe([[R, .4], [R * .97, H]], s, { flat: true, caps: false }); B.color(th.cap); B.at(0, H, 0).lathe([[R * .97, 0], [R + .14, .08], [R + .14, .3], [R, .36]], s, { flat: true });
      const n = Math.max(5, Math.round(R * 2.6)); for (let i = 0; i < n; i++) { const a = i / n * 6.283; B.color(th.stone[i % 3]); B.at(Math.cos(a) * (R - .28), H + .58, Math.sin(a) * (R - .28), 0, -a).box(.5, .5, R * 3.2 / n, .07); if (th.id === 'frost') { B.color('#f6faff'); B.at(Math.cos(a) * (R - .28), H + .87, Math.sin(a) * (R - .28), 0, -a).box(.55, .18, R * 3.3 / n, .07); } }
      if (th.id === 'grass') { B.color('#7fb548'); B.at(0, H + .34, 0).cyl(R * .74, R * .7, .12, s, { flat: true }); if (R > 3) this.blobTree(0, H + .4, 0, R * .36); } else if (th.id === 'desert') { if (R > 3) { B.color('#2fa7b5'); B.at(0, H + .3, 0).cyl(R * .7, R * .7, .1, s, { flat: true }); } else { B.color('#e8b04a'); B.at(0, H + .3, 0).ball(R * .62, 12, 5, { from: 0 }); } }
      else if (th.id === 'frost') { B.color('#f4f9ff'); B.at(0, H + .3, 0).cyl(R * .74, R * .6, .2, s, { flat: true }); if (R > 2) for (let i = 0; i < 5; i++) { const a = i * 1.257; B.color(i % 2 ? '#9fe3fb' : '#c9f1ff'); B.at(Math.cos(a) * R * .22, H + .3, Math.sin(a) * R * .22, Math.cos(a) * .35, 0, -Math.sin(a) * .35).lathe([[.22, 0], [.3, R * .35], [0, R * .62 + i % 2 * .5]], 6, { flat: true, caps: false }); } }
      else { B.glow = 1.5; B.color('#ff4fd8'); B.at(0, H + .34, 0).lathe([[R * .56, 0], [R * .56, .1], [R * .48, .1]], s, { flat: true, caps: false }); B.color(th.trim); B.at(0, H * .55, 0).lathe([[R * .99 + .02, 0], [R * .99 + .02, .1]], s, { flat: true, caps: false }); B.at(0, H + .3, 0).cyl(R * .2, R * .1, .8, 8); B.glow = 0; }
    }
    B.pop();
  }
  blobTree(x, y, z, s) { const B = this.B; B.color('#7a5a3a'); B.at(x, y, z).cyl(s * .18, s * .12, s, 6); B.color('#5f9c3a'); B.at(x, y + s * 1.2, z).ball(s * .8, 7, 4, { flat: true }); B.color('#79b84a'); B.at(x + s * .2, y + s * 1.7, z + s * .1).ball(s * .55, 7, 4, { flat: true }); }

  bases(team, foe) {
    const { A, B, th } = this, [a, b] = this.outAt(A.l), h = A.height(A.l), y = A.l + 1.4, mid = (a + b) / 2, W = b - a; B.glow = 0;
    // enemy stronghold across the far end
    this.run(a, A.l + .6, b, A.l + .6, 1.4, 2.3, true);
    const banner = (x, yy, z, s, c) => { B.color('#6b5138'); B.at(x, yy, z).cyl(.09 * s, .07 * s, 4.6 * s, 6); B.color(c.main); B.at(x + .85 * s, yy + 3.7 * s, z).box(1.6 * s, 1.3 * s, .07, .03); B.color(c.accent); B.at(x + .85 * s, yy + 3.7 * s, z + .04).box(.55 * s, .55 * s, .05, .02); B.color('#f2c14b'); B.at(x, yy + 4.6 * s, z).ball(.16 * s, 7, 4); };
    const tower = (x, yy, R, H, c) => { B.at(x, h - 3, -yy).push(); B.color(th.plinth); B.at().lathe([[R + .5, 0], [R + .4, 3.4], [R, 3.8]], 14, { flat: true, caps: false }); B.color(th.stone[0]); B.at().lathe([[R, 3], [R * .94, H + 3]], 14, { flat: true, caps: false }); B.color(th.cap); B.at(0, H + 3, 0).lathe([[R * .94, 0], [R + .35, .35], [R + .35, 1], [R + .1, 1.05]], 14, { flat: true }); for (let i = 0; i < 8; i++) { const q = i / 8 * 6.283; B.color(th.stone[i % 3]); B.at(Math.cos(q) * R, H + 4.3, Math.sin(q) * R, 0, -q).box(.5, .7, .9, .08); } B.color(c.main); B.at(0, H + 4, 0).lathe([[R * .95, 0], [R * .5, 1.5], [.05, 3.1]], 14, { flat: true, caps: false }); if (th.id === 'neon') { B.glow = 1.6; B.color(c.main); B.at(0, H + 2.2, 0).lathe([[R + .02, 0], [R + .02, .16]], 14, { flat: true, caps: false }); B.glow = 0; } B.pop(); };
    tower(a - 1.2, A.l + 3, 2.4, 4.4, foe); tower(b + 1.2, A.l + 3, 2.4, 4.4, foe); tower(mid - 6.4, A.l + 4.6, 1.9, 4, foe); tower(mid + 6.4, A.l + 4.6, 1.9, 4, foe);
    B.at(mid, h, -(A.l + 5.4)).push(); B.color(th.stone[1]); B.at(0, 1.6, 0).box(12, 6, 3.4, .16); B.color(th.cap); B.at(0, 4.6, 0).box(12.5, .4, 3.8, .12); B.color('#241c28'); B.at(0, 1.2, 1.6).box(4.6, 3.6, .4, .1); B.color(foe.main); B.at(-3.9, 2.4, 1.75).box(1.5, 2.6, .1, .04); B.at(3.9, 2.4, 1.75).box(1.5, 2.6, .1, .04); B.color(foe.accent); B.at(-3.9, 2.6, 1.82, 0, 0, .785).box(.7, .7, .06, .02); B.at(3.9, 2.6, 1.82, 0, 0, .785).box(.7, .7, .06, .02); for (let i = 0; i < 6; i++) { B.color(th.stone[i % 3]); B.at(-5.2 + i * 2.08, 5.1, 1.2).box(1.1, .8, .9, .1); } B.pop();
    for (const s of [-1, 1]) banner(mid + s * W * .34, h + 1.6, -(A.l + 1.4), .8, foe);
    // allied ramparts beside the deployment rail
    const [c, d] = this.outAt(0), h0 = A.height(0); this.run(c - .6, -5.5, c - .6, 0, 1.2, 1.7, true); this.run(d + .6, -5.5, d + .6, 0, 1.2, 1.7, true); this.post(c - .6, -5.5, 1.3, 2.4); this.post(d + .6, -5.5, 1.3, 2.4);
    banner(c - .6, h0 + 1.5, -.6, .55, team); banner(d + .6, h0 + 1.5, -.6, .55, team);
    B.color(th.id === 'neon' ? '#20244a' : '#4e4a48'); B.at((c + d) / 2, h0 + .03, .15).box(d - c, .07, 1.1, .02); B.color(th.id === 'neon' ? th.trim : '#b9b3a6'); for (const s of [-1, 1]) B.at((c + d) / 2, h0 + .1, .15 + s * .38).box(d - c, .08, .1, .02);
    B.color(team.main); B.at((c + d) / 2, h0 + .05, -1.35).box(d - c, .05, .22, .01);   // home line
  }

  launcher(team) {
    const B = new Build(), g = this.launch = new THREE.Group(); B.color('#454b5c'); for (const s of [-1, 1]) { B.at(s * 1.75, .3, .1).box(.7, .44, 1.5, .1); B.color('#20242e'); for (const z of [-.42, .5]) B.at(s * 1.75 - .42, .28, z, 0, 0, -Math.PI / 2).cyl(.26, .26, .84, 10, { flat: false }); B.color('#454b5c'); }
    for (const s of [-1, 1]) { B.color('#dfe3ec'); B.at(s * 1.75, 1.35, .1).box(.46, 2, .6, .12, .86); B.color(team.main); B.at(s * 1.75, 1.35, -.21).box(.24, 1.3, .08, .03); B.at(s * 1.75, 1.35, .41).box(.24, 1.3, .08, .03); }
    B.color('#eef1f7'); B.at(0, 2.5, .1).box(4.1, .56, .74, .14); B.color(team.main); B.at(0, 2.5, .1).box(2.4, .36, .84, .06); B.color(team.accent); B.at(0, 2.96, .1, 0, 0, .785).box(.62, .62, .5, .08); for (const s of [-1, 1]) B.at(s * 1.75, 2.92, .1).ball(.24, 9, 5);
    this.addMesh(B, this.metal, g); const p = new THREE.Mesh(this.keep(new THREE.PlaneGeometry(3, 2)), this.keep(energyMat(team.main))); p.position.set(0, 1.3, .1); g.add(p); this.portal = p; g.position.y = this.A.height(0); this.group.add(g);
  }

  guide(team) {
    const s = new THREE.Shape(); s.moveTo(0, .55); s.lineTo(.62, -.1); s.lineTo(.62, -.42); s.lineTo(0, .2); s.lineTo(-.62, -.42); s.lineTo(-.62, -.1); const g = this.keep(new THREE.ShapeGeometry(s)); g.rotateX(-Math.PI / 2);
    const m = this.keep(new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .95, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 })); this.arrows = new THREE.InstancedMesh(g, m, 30); this.arrows.frustumCulled = false; this.arrows.renderOrder = 2; this.arrows.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(90), 3); this.group.add(this.arrows); this.gc = new THREE.Color(team.main).lerp(new THREE.Color('#ffffff'), .7);
  }
  /** Shows where the next squad will walk, by following the same path map the soldiers use. */
  updateGuide(t, on) {
    const { A, sim } = this, M = this.arrows; M.visible = on; if (!on) return; const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), S = new THREE.Vector3(), P = new THREE.Vector3(), c = new THREE.Color();
    let x = sim.aim, y = 2, n = 0, d = (t * 4) % 2.3, end = Math.min(A.battle + 2, A.l - 8); let left = d;
    for (let i = 0; i < 700 && n < 30 && y < end; i++) { const k = (((y - A.y0) / .5) | 0) * A.nx + (((x - A.x0) / .5) | 0), vx = A.up.vx[k], vy = A.up.vy[k]; if (!vx && !vy) break; x += vx * .12; y += vy * .12; const f = A.free(x, y); if (f < .4) { const e = .3, gx = A.free(x + e, y) - A.free(x - e, y), gy = A.free(x, y + e) - A.free(x, y - e), l = Math.hypot(gx, gy) || 1; x += gx / l * (.4 - f); y += gy / l * (.4 - f); }
      left -= .12; if (left <= 0) { left = 2.3; const fade = clamp((y - 2) / 2, 0, 1) * clamp((end - y) / 5, .15, 1), s = 1.25 * (.55 + .45 * fade); P.set(x, A.height(y) + .06, -y); q.setFromAxisAngle(up, -Math.atan2(vx, vy)); S.set(s, 1, s); m.compose(P, q, S); M.setMatrixAt(n, m); M.setColorAt(n, c.copy(this.gc)); n++; } }
    M.count = n; M.instanceMatrix.needsUpdate = true; M.instanceColor.needsUpdate = true;
  }

  gateSet(gates) {
    if (this.gg) { this.group.remove(this.gg); this.gg.traverse(o => { o.geometry?.dispose(); if (o.userData.own) { o.material.map?.dispose(); o.material.dispose(); } }); } const G = this.gg = new THREE.Group(); this.group.add(G); this.gates = gates.map(g => {
      const good = gateGood(g), look = GATE_LOOK[g.op], o = new THREE.Group(), B = new Build(), w = g.w, s = clamp(w / 5.4, 1, 1.3); o.position.set(g.x, this.A.height(g.y), -g.y);
      const frame = '#eceef4', dark = '#3b4052'; for (const e of [-1, 1]) { const X = e * (w / 2 - .28); B.color(dark); B.at(X, .22, 0).box(.74, .5, 1, .1); B.color(frame); B.at(X, 1.25, 0).box(.5, 2, .62, .11); B.glow = 1.15; B.color(look[0]); B.at(X, 1.25, .3).box(.18, 1.5, .08, .02); B.glow = 0; B.color(look[0]); if (good) B.at(X, 2.4, 0).ball(.3, 10, 6); else { B.at(X, 2.2, 0, 0, Math.PI / 4).cyl(.34, 0, .75, 4); } }
      B.color(frame); B.at(0, 2.02, 0).box(w - .5, .3, .5, .09); B.glow = 1.1; B.color(look[0]); B.at(0, .03, .0).box(w - .5, .04, .34, 0); B.glow = 0;
      const mesh = new THREE.Mesh(B.geometry('aGlow'), this.metal); mesh.castShadow = mesh.receiveShadow = true; o.add(mesh);
      // number plate: points up for gains, down for losses
      const pw = Math.min(w * .96, 5.4 * s), ph = 2.05 * s, tip = .34 * s, sh = new THREE.Shape(), k = good ? 1 : -1; sh.moveTo(-pw / 2, -ph / 2); if (!good) sh.lineTo(0, -ph / 2 - tip); sh.lineTo(pw / 2, -ph / 2); sh.lineTo(pw / 2, ph / 2); if (good) sh.lineTo(0, ph / 2 + tip); sh.lineTo(-pw / 2, ph / 2); sh.closePath();
      const plate = new THREE.Group(), pg = new THREE.ExtrudeGeometry(sh, { depth: .22, bevelEnabled: true, bevelSize: .12, bevelThickness: .1, bevelSegments: 2, curveSegments: 1 }), n = pg.attributes.position.count; pg.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).fill(.86), 3)); pg.setAttribute('aGlow', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); const back = new THREE.Mesh(pg, this.metal); back.castShadow = true; plate.add(back);
      const fg = new THREE.ShapeGeometry(sh), uv = fg.attributes.uv, ps = fg.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, ps.getX(i) / pw + .5, clamp(ps.getY(i) / ph + .5, 0, 1)); const face = new THREE.Mesh(fg, new THREE.MeshBasicMaterial({ map: labelTexture(gateLabel(g), look, !good, pw / ph), toneMapped: false })); face.userData.own = 1; face.position.z = .335; face.scale.setScalar(.95); plate.add(face);
      plate.position.set(0, 2.55 + ph * .32, .1); plate.rotation.x = -.62; o.add(plate); const cur = new THREE.Mesh(new THREE.PlaneGeometry(w - .8, 1.9), energyMat(look[0], !good)); cur.userData.own = 1; cur.position.y = .97; o.add(cur); G.add(o); return { g, o, plate, cur, y0: plate.position.y };
    });
  }

  barSet() {
    this.bars = this.sim.bars.map(b => {
      const o = new THREE.Group(), th = this.th, neon = th.id === 'neon', n = Math.max(4, Math.round(b.w / .85)), parts = []; o.position.set(b.x, this.A.height(b.y), -b.y);
      for (let i = 0; i < n; i++) { const B = new Build(), r = this.rand, x = (i + .5) / n * b.w - b.w / 2, w = b.w / n; if (neon) { B.color(i % 2 ? '#5b628c' : '#6d75a3'); B.at(0, .85, 0).box(w * .94, 1.7, 1, .1); B.glow = 1.3; B.color('#ffb02e'); B.at(0, 1.15, .51).box(w * .6, .12, .05, 0); B.at(0, 1.71, 0).box(w * .5, .05, .5, 0); B.glow = 0; } else { B.color(['#9a6b3d', '#86592f', '#ad7b48'][i % 3]); B.at(0, .95, .1, 0, 0, (r() - .5) * .12).box(w * .84, 1.9 + r() * .3, .34, .07); B.at((r() - .5) * .1, .75, -.32, 0, 0, (r() - .5) * .14).box(w * .8, 1.5, .3, .07); B.color('#6d4826'); B.at(0, 1.35, .32, 0, 0, .05).box(w * 1.02, .26, .16, .05); B.at(0, .6, .32, 0, 0, -.05).box(w * 1.02, .26, .16, .05); B.color('#c9cdd8'); B.at(0, 1.35, .42).ball(.09, 6, 3); B.color('#7b5230'); B.at(0, 1.85, .1).box(w * .5, .5, .3, .08, .1); }
        const m = this.addMesh(B, neon ? this.metal : this.mat, o); m.position.x = x; parts.push({ m, x, k: Math.abs(i - (n - 1) / 2) + r2(i) }); }
      function r2(i) { return ((i * 7) % 5) * .3; } parts.sort((p, q) => p.k - q.k);
      const c = document.createElement('canvas'); c.width = 256; c.height = 128; const t = this.keep(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; const sp = new THREE.Mesh(this.keep(new THREE.PlaneGeometry(2.7, 1.35)), this.keep(new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false, depthWrite: false }))); sp.position.set(0, 2.75, .3); sp.rotation.x = -.7; sp.renderOrder = 5; o.add(sp); this.group.add(o); return { b, o, parts, c, t, sp, shown: -1 };
    });
  }
  movSet() {
    this.movs = this.sim.movs.map(m => {
      const o = new THREE.Group(), B = new Build(), w = m.w, a = Math.min(m.x, m.x + m.dx) - w / 2, b = Math.max(m.x, m.x + m.dx) + w / 2, h = this.A.height(m.y), R = new Build(); const [ol, or] = this.outAt(m.y), ra = Math.max(a, ol), rb = Math.min(b, or); R.color('#3a3d49'); R.at((ra + rb) / 2, h + .03, -m.y).box(rb - ra, .06, .9, .02); R.color('#c3c7d2'); for (const s of [-1, 1]) R.at((ra + rb) / 2, h + .07, -m.y + s * .24).box(rb - ra, .07, .1, .02); this.addMesh(R, this.metal, this.group, false);
      B.color('#d8dce6'); B.at(0, .98, 0).box(w, 1.5, .78, .12); B.color('#3b4052'); B.at(0, .3, 0).box(w * .98, .34, .98, .1); B.at(0, 1.74, 0).box(w * 1.01, .24, .98, .09); const n = Math.max(3, Math.round(w / .95)), dir = Math.sign(m.dx);
      for (const f of [-1, 1]) for (let i = 0; i < n; i++) { const x = (i + .5) / n * w - w / 2; B.color(i % 2 ? '#ffb400' : '#2c3040'); for (const s of [-1, 1]) B.at(x, 1.02 + s * .28, f * .4, 0, 0, -s * dir * .7).box(.3, .82, .06, .01); } B.color('#5a6178'); for (let i = 0; i < Math.max(2, Math.round(w / 3)); i++) B.at((i + .5) / Math.max(2, Math.round(w / 3)) * w - w / 2, .24, -.5, Math.PI / 2).cyl(.24, .24, 1, 10);
      this.addMesh(B, this.metal, o); o.position.set(m.cx, h, -m.y); this.group.add(o); return { m, o };
    });
  }

  update(t, dt, k, playing) {
    const s = this.sim; this.launch.position.x = s.aim; const next = clamp((s.nextSquad - s.t) / s.cad, 0, 1); this.portal.material.uniforms.f.value = (s.reserve > 0 || s.trickle) && next > .7 ? .5 : 0;
    for (const v of this.gates) { const u = s.t - v.g.flash, f = u >= 0 && u < .35 ? 1 - u / .35 : 0; v.cur.material.uniforms.f.value = f; const sc = 1 + f * .1; v.plate.scale.setScalar(sc); }
    for (const v of this.bars) { const b = v.b, vis = b.up ? Math.ceil(b.hp / b.max * v.parts.length) : 0; const sh = s.t - b.hitT < .12 && b.up ? Math.sin(t * 70) * .05 : 0; v.o.position.x = b.x + sh; if (vis !== v.vis) { v.parts.forEach((p, i) => p.m.visible = i >= v.parts.length - vis); if (v.vis !== undefined && this.onChip) for (let i = v.parts.length - v.vis; i < v.parts.length - vis; i++) this.onChip(b.x + v.parts[i].x, b.y); v.vis = vis; } if (b.hp !== v.shown) { v.shown = b.hp; v.sp.visible = b.up; const g = v.c.getContext('2d'); g.clearRect(0, 0, 256, 128); g.fillStyle = 'rgba(28,24,34,.88)'; g.beginPath(); g.roundRect(12, 12, 232, 104, 26); g.fill(); g.fillStyle = '#ffcf5c'; g.beginPath(); g.roundRect(26, 92, 204 * Math.max(0, b.hp / b.max), 12, 6); g.fill(); g.font = `66px ${FONT}`; g.textAlign = 'center'; g.fillStyle = '#fff'; g.fillText(Math.max(0, b.hp), 128, 80); v.t.needsUpdate = true; } }
    for (const v of this.movs) v.o.position.x = v.m.cx - v.m.v * (1 - k) / 30;
    this.updateGuide(t, playing && !s.over && (s.reserve > 0 || s.trickle));
  }
  dispose() { this.gg.traverse(o => { o.geometry?.dispose(); if (o.userData.own) { o.material.map?.dispose(); o.material.dispose(); } }); this.group.traverse(o => { if (o.isInstancedMesh) o.dispose(); }); for (const x of this.trash) x.dispose(); this.group.removeFromParent(); }
}
