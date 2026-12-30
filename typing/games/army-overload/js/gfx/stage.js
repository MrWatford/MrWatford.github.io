// Camera, lights, picture quality and the link between a battle and everything drawn on screen.
import { THREE } from './geo.js';
import { THEMES, ALLY_COLORS, foeFor } from './themes.js';
import { Crowd } from './soldiers.js';
import { ArenaView, solidMat } from './arena-view.js';
import { buildScenery } from './scenery.js';
import { Fx } from './fx.js';
import { clamp, lerp } from '../util.js';

/* Picture presets change only how things are drawn, never how a battle plays out. */
export const PRESETS = {
  high: { name: 'High', dpr: 2, shadow: 2048, cast: true, budget: [1600, 9000], scenery: 1 },
  balanced: { name: 'Balanced', dpr: 1.35, shadow: 1024, cast: false, budget: [500, 2600], scenery: .7 },
  performance: { name: 'Performance', dpr: 1, shadow: 1024, cast: false, budget: [0, 700], scenery: .4 },
};
const ORDER = ['performance', 'balanced', 'high'];

export class Stage {
  constructor(canvas) {
    this.canvas = canvas; const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', stencil: false });
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping; r.info.autoReset = true;
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(30, 1, 5, 420); this.sun = new THREE.DirectionalLight('#fff', 3); this.sun.castShadow = true; this.scene.add(this.sun, this.sun.target); this.hemi = new THREE.HemisphereLight('#fff', '#888', 1); this.scene.add(this.hemi); this.scene.fog = new THREE.Fog('#fff', 100, 300);
    this.crowd = new Crowd(this.scene); this.fx = new Fx(this.scene); this.time = 0; this.shake = 0; this.calm = false; this.env = {}; this.preset = 'high'; this.safe = { top: .1, bottom: .04 }; this.intro = 1; this.color = 'blue'; this.sparks = 0; this.scale = 1; this.side = 0;
    this.setPreset('high'); this.resize();
  }
  setPreset(p) { this.preset = p; const q = PRESETS[p]; this.crowd.budget = q.budget; this.crowd.setCast(q.cast); if (this.sun.shadow.mapSize.x !== q.shadow) { this.sun.shadow.mapSize.set(q.shadow, q.shadow); this.sun.shadow.map?.dispose(); this.sun.shadow.map = null; } this.r.shadowMap.autoUpdate = q.cast; this.r.shadowMap.needsUpdate = true; this.resize(); }
  lower() { const i = ORDER.indexOf(this.preset); if (i <= 0) return false; this.setPreset(ORDER[i - 1]); return true; }
  resize() { const w = this.canvas.clientWidth || innerWidth, h = this.canvas.clientHeight || innerHeight; if (!w || !h) return; this.w = w; this.h = h; this.r.setPixelRatio(Math.min(devicePixelRatio || 1, PRESETS[this.preset].dpr) * this.scale); this.r.setSize(w, h, false); this.cam.aspect = w / h; this.slide(this.side); if (this.sim) this.frameArena(); }

  /** Moves the arena sideways on screen so the main menu does not cover it. */
  slide(k = 0) { this.side = k; if (k) this.cam.setViewOffset(this.w, this.h, -this.w * k, 0, this.w, this.h); else this.cam.clearViewOffset(); }

  envMap(th) {
    if (this.env[th.id]) return this.env[th.id]; const s = new THREE.Scene(), m = new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { a: { value: new THREE.Color(th.sky[0]) }, b: { value: new THREE.Color(th.sky[1]) }, g: { value: new THREE.Color(th.ground[0]) }, d: { value: new THREE.Vector3(...th.sunDir).normalize() } }, vertexShader: 'varying vec3 p; void main() { p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec3 p; uniform vec3 a, b, g, d; void main() { vec3 n = normalize(p); vec3 c = n.y > 0. ? mix(b, a, pow(n.y, .6)) : mix(b * .7, g * .45, min(1., -n.y * 3.)); c += vec3(1., .95, .85) * (smoothstep(.93, .99, dot(n, d)) * 5. + smoothstep(.5, 1., dot(n, d)) * .35); c += vec3(.8) * smoothstep(.12, .0, abs(n.y - .45)) * .35; gl_FragColor = vec4(c, 1.); }' }); s.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 24), m)); const p = new THREE.PMREMGenerator(this.r), t = p.fromScene(s, .02).texture; p.dispose(); m.dispose(); return this.env[th.id] = t;
  }
  setColor(id) { this.color = id; this.crowd.colors(this.ally = ALLY_COLORS.find(c => c.id === id) || ALLY_COLORS[0], this.foe = foeFor(id)); }

  load(sim, env) {
    this.unload(); const th = this.th = THEMES[env]; this.sim = sim; this.setColor(this.color); this.scene.environment = this.envMap(th); this.scene.background = new THREE.Color(th.fog); this.scene.fog.color.set(th.fog); this.sun.color.set(th.sun); this.sun.intensity = th.sunI * 1.02; this.hemi.color.set(th.hemi[0]); this.hemi.groundColor.set(th.hemi[1]); this.hemi.intensity = th.hemi[2] * .42; this.r.toneMappingExposure = th.exposure;
    this.view = new ArenaView(sim, th, this.ally, this.foe, this.preset); this.view.onChip = (x, y) => this.fx.chip(x, sim.A.height(y) + .9, -y, th.id === 'neon' ? '#7a82b0' : '#a87748', this.calm ? 3 : 7, 6, .34); this.scene.add(this.view.group); this.scenery = buildScenery(sim.A, th, sim.level.id || 3, PRESETS[this.preset].scenery); this.scene.add(this.scenery.group); this.crowd.clear(); this.fx.clear(); this.intro = this.calm ? 1 : 0; this.frameArena();
    const A = sim.A, R = Math.max(A.w / 2 + 6, A.l / 2 + 8), c = this.sun.shadow.camera; this.sun.target.position.set(0, 0, -A.l / 2 + 1); const d = new THREE.Vector3(...th.sunDir).normalize(); this.sun.position.copy(this.sun.target.position).addScaledVector(d, 120); c.left = -A.w / 2 - 12; c.right = A.w / 2 + 12; c.top = R; c.bottom = -R; c.near = 20; c.far = 220; c.updateProjectionMatrix(); this.sun.shadow.bias = -.0006; this.sun.shadow.normalBias = .05; this.sun.shadow.radius = 2.5; this.r.shadowMap.needsUpdate = true;
  }
  unload() { this.view?.dispose(); this.scenery?.dispose(); this.view = this.scenery = null; this.r.renderLists.dispose(); }

  /** Finds the closest camera position that keeps the whole arena inside the safe part of the screen. */
  frameArena() {
    const A = this.sim.A, asp = this.w / this.h, t = clamp((asp - .6) / 1.1, 0, 1), pitch = lerp(60, 43, t) * Math.PI / 180, cam = this.cam; cam.fov = lerp(34, 30, t); cam.updateProjectionMatrix();
    const pts = []; for (const p of A.out) for (const x of [p[1] - 1, p[2] + 1]) pts.push([x, A.height(p[0]) + 1.6, -p[0]]); const e = A.out[A.out.length - 1], s = A.out[0]; pts.push([e[1], A.height(A.l) + 3.4, -A.l - 2], [e[2], A.height(A.l) + 3.4, -A.l - 2], [s[1] - 1, 0, 2.4], [s[2] + 1, 0, 2.4]);
    const dir = new THREE.Vector3(0, Math.sin(pitch), Math.cos(pitch)), look = new THREE.Vector3(0, 0, -A.l / 2), v = new THREE.Vector3(); let D = 120; const top = 1 - this.safe.top * 2, bot = -1 + this.safe.bottom * 2;
    for (let it = 0; it < 40; it++) { cam.position.copy(look).addScaledVector(dir, D); cam.lookAt(look); cam.updateMatrixWorld(); let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const p of pts) { v.set(...p).project(cam); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); } const k = Math.max((x1 - x0) / 1.95, (y1 - y0) / (top - bot)); D *= 1 + (k - 1) * .7; const my = (y0 + y1) / 2 - (top + bot) / 2; look.z -= my * D * Math.tan(cam.fov * Math.PI / 360) * .9; look.x += ((x0 + x1) / 2 - this.side * 2) * D * Math.tan(cam.fov * Math.PI / 360) * asp * .7; }
    this.base = { look, dir, D }; this.scene.fog.near = D * 1.25; this.scene.fog.far = D * 3.1; cam.near = Math.max(2, D * .25); cam.far = D * 4.5; cam.updateProjectionMatrix(); this.k = this.h * this.r.getPixelRatio() / (2 * Math.tan(cam.fov * Math.PI / 360));
  }
  /** Horizontal arena position under a screen point, measured along the deployment line. */
  aimAt(cx) { const v = this.vv || (this.vv = new THREE.Vector3()), y = this.sim.A.height(1); const f = x => v.set(x, y, -1).project(this.cam).x; const a = f(-10), b = f(10); return -10 + 20 * ((cx / this.w * 2 - 1) - a) / (b - a); }
  toScreen(x, h, y) { const v = (this.vv || (this.vv = new THREE.Vector3())).set(x, h, -y).project(this.cam); return [(v.x * .5 + .5) * this.w, (-v.y * .5 + .5) * this.h]; }

  react(e) {
    const H = this.sim.A.height, fx = this.fx;
    if (e.k === 'die') { this.crowd.fall(e); if (this.sparks < 7) { this.sparks++; fx.star(e.x, H(e.y) + .8, -e.y + .3, .9 + Math.random() * .5); if (!this.calm && Math.random() < .3) fx.puff(e.x, H(e.y) + .3, -e.y, 1.3, this.dust(), .35); } }
    else if (e.k === 'zap') this.crowd.fall(e);
    else if (e.k === 'break') { this.shake = Math.max(this.shake, .5); for (let i = 0; i < 9; i++) fx.puff(e.b.x + (Math.random() - .5) * e.b.w, H(e.b.y) + .5, -e.b.y + (Math.random() - .5), 2.4, this.dust(), .5, .9); }
    else if (e.k === 'win') { fx.confetti(0, 5, -this.sim.A.l * .55, this.sim.A.w * .8); }
    else if (e.k === 'base') { this.shake = Math.max(this.shake, .3); fx.star(e.x, H(0) + 1, 0, 1.6, [1, .4, .4]); }
  }
  dust() { return this._d && this._t === this.th ? this._d : (this._t = this.th, this._d = new THREE.Color(this.th.ground[1]).lerp(new THREE.Color('#fff'), .35).toArray()); }

  draw(k, dt, playing = true) {
    if (!this.sim) return; this.time += dt; solidMat.time.value = this.time; this.sparks = Math.max(0, this.sparks - dt * 90); const b = this.base, cam = this.cam; this.intro = Math.min(1, this.intro + dt / 1.1); const u = 1 - (1 - this.intro) ** 3; this.shake = Math.max(0, this.shake - dt * 1.6); const sh = this.calm ? 0 : this.shake * this.shake * .5;
    cam.position.copy(b.look).addScaledVector(b.dir, b.D * (1 + (1 - u) * .16)); cam.position.x += Math.sin(this.time * 47) * sh; cam.position.y += Math.sin(this.time * 61) * sh; cam.lookAt(b.look.x, b.look.y, b.look.z); cam.updateMatrixWorld();
    this.view.update(this.time, dt, k, playing); this.crowd.update(this.sim, k, dt, cam, this.k, this.time); this.fx.update(dt); this.r.render(this.scene, cam);
  }
}
