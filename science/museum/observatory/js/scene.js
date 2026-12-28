// The 3D view: one camera, one sky, and either the mountaintop or the inside of the dome in front of it.
import * as THREE from '../../../../history/world-explorer/lib/three.module.min.js';
import { Post } from '../../../../history/world-explorer/destinations/engine/post.js?v=56';
import { TONEMAP } from '../../../../history/world-explorer/destinations/engine/shaders.js?v=56';
import { Sky3D } from './sky.js';
import { Mountain, ground } from './mountain.js';
import { Room } from './room.js';
export { THREE, ground };
const D2R = Math.PI / 180;

export const LEVELS = { low: { pr: 1, msaa: 0, bloom: false, ao: false }, medium: { pr: 1.25, msaa: 2, bloom: true, ao: false }, high: { pr: 1.75, msaa: 4, bloom: true, ao: true } };
export function guessLevel(gl) {
  let n = ''; try { const e = gl.getExtension('WEBGL_debug_renderer_info'); n = String(gl.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : gl.RENDERER)); } catch (e) { }
  const weak = /SwiftShader|llvmpipe|softpipe|Mali|PowerVR|Adreno \(TM\) [1-5]\d\d|Intel\(R\) (HD|UHD)|Celeron|Pentium|Mesa Intel/i.test(n), strong = /Apple M\d|Apple GPU|NVIDIA|GeForce|Radeon|RTX|Iris\(R\) Xe|Arc/i.test(n), phone = matchMedia('(pointer: coarse)').matches || /Android|iPhone|iPad|CrOS/i.test(navigator.userAgent);
  return weak || (navigator.hardwareConcurrency || 4) <= 4 || (navigator.deviceMemory || 8) <= 4 ? 'low' : strong && !phone ? 'high' : 'medium';
}

export class View {
  constructor(canvas, data, level) {
    this.canvas = canvas; const r = this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false }); this.level = level === 'auto' ? guessLevel(r.getContext()) : level; const Q = this.Q = LEVELS[this.level];
    r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.NoToneMapping; r.shadowMap.enabled = this.level !== 'low'; r.shadowMap.type = THREE.PCFSoftShadowMap; r.shadowMap.autoUpdate = false; r.autoClear = true;
    this.scene = new THREE.Scene(); this.camera = new THREE.PerspectiveCamera(50, 1, 0.1, R_FAR); this.post = new Post(r, { bloom: Q.bloom, msaa: Q.msaa, ao: false }); this.post.final.uniforms.uVignette.value = 0.22; this.post.final.uniforms.uSat.value = 1.05;
    this.sky = new Sky3D(data, { quality: this.level }); this.scene.add(this.sky.group); this.mode = 'mountain'; this.az = 160; this.alt = 20; this.fov = 60; this.exposure = 1;
    this.scope = { az: 180, alt: 40, fov: 1, focus: 0, blur: 0, size: 0, show: false, flat: 1 };
    // small light box for metal reflections
    const env = new THREE.Scene(); env.background = new THREE.Color(0x05070c); const lamp = (c, k, x, y, z, s) => { const m = new THREE.Mesh(new THREE.BoxGeometry(s, s * 0.4, s), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k) })); m.position.set(x, y, z); env.add(m); }; lamp(0xffc080, 9, 5, 3, 4, 2.4); lamp(0xff3a18, 6, -6, 1, 3, 1.6); lamp(0x7fa0e0, 2.2, 0, 8, -4, 7); lamp(0xffb070, 5, -4, 4, -5, 2); const pm = new THREE.PMREMGenerator(r); this.scene.environment = pm.fromScene(env, 0.04).texture; pm.dispose();
    // telescope picture: sky -> texture -> focus blur -> round window
    const rtO = { type: THREE.HalfFloatType, depthBuffer: true, samples: this.level === 'low' ? 0 : 4 }; this.eyeRT = new THREE.WebGLRenderTarget(512, 512, rtO); this.eyeRT2 = new THREE.WebGLRenderTarget(512, 512, { type: THREE.HalfFloatType, depthBuffer: false }); this.eyeCam = new THREE.PerspectiveCamera(1, 1, 10, R_FAR);
    const QV = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }'; this.blurMat = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: null }, uR: { value: 0 } }, vertexShader: QV, fragmentShader: `varying vec2 vUv; uniform sampler2D t; uniform float uR; void main(){ vec3 s = texture2D(t, vUv).rgb; float w = 1.0; if (uR > 0.0004) { float a0 = fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(0.0671, 0.00584)))) * 6.283; for (int i = 0; i < 56; i++) { float f = sqrt((float(i) + 0.5) / 56.0), a = float(i) * 2.399963 + a0 * 0.3; s += texture2D(t, vUv + vec2(cos(a), sin(a)) * f * uR).rgb; w += 1.0; } } gl_FragColor = vec4(s / w, 1.0); }` });
    this.eyeMat = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, transparent: true, uniforms: { t: { value: null }, uK: { value: 1 }, uTint: { value: new THREE.Color(1, 1, 1) }, uCross: { value: 0 } }, vertexShader: QV, fragmentShader: `varying vec2 vUv; uniform sampler2D t; uniform float uK; uniform vec3 uTint; uniform float uCross; ${TONEMAP} void main(){ vec2 q = vUv * 2.0 - 1.0; float r = length(q); if (r > 1.0) discard; vec3 c = texture2D(t, vUv).rgb * uK * uTint; c += vec3(0.004,0.005,0.008); c *= 1.0 - 0.35 * smoothstep(0.75, 1.0, r); c = toSRGB(acesFilmic(c)); if (uCross > 0.5) { float d = min(abs(q.x), abs(q.y)); float l = (1.0 - smoothstep(0.004, 0.010, d)) * step(0.13, max(abs(q.x), abs(q.y))); float o = 1.0 - smoothstep(0.004, 0.011, abs(r - 0.32)); c = mix(c, vec3(1.0,0.34,0.22), max(l, o) * 0.75); } gl_FragColor = vec4(c, 1.0 - smoothstep(0.985, 1.0, r)); }` });
    this.finder = { fov: 5, size: 0 };
  }
  async load(progress) {
    progress(0.2, 'Placing the stars…'); await this.sky.load(this.level); progress(0.45, 'Building the mountaintop…'); this.mountain = new Mountain(this.level); this.scene.add(this.mountain.group); await this.mountain.ready; progress(0.75, 'Setting up the telescope…'); this.room = new Room(this.level); this.room.group.visible = false; this.scene.add(this.room.group);
    await new Promise(r => { let done = false; const f = () => { if (!done) { done = true; r(); } }; THREE.DefaultLoadingManager.onLoad = f; setTimeout(f, 6000); setTimeout(() => { if (!THREE.DefaultLoadingManager.itemStart) f(); }, 0); }); progress(1, 'Ready');
  }
  setMode(m) { this.mode = m; this.mountain.group.visible = m !== 'room'; this.room.group.visible = m === 'room'; this.shadows(); }
  shadows() { this.renderer.shadowMap.needsUpdate = true; }
  setSky(date, place, city) { this.sky.set(date, place, city); this.mountain && this.mountain.light(this.sky); this.shadows(); }
  resize(w, h) { this.w = w; this.h = h; const pr = Math.min(devicePixelRatio || 1, this.Q.pr); this.pr = pr; this.renderer.setPixelRatio(pr); this.renderer.setSize(w, h, false); this.post.setSize(Math.round(w * pr), Math.round(h * pr)); this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); }
  look(az, alt) { this.az = ((az % 360) + 360) % 360; this.alt = Math.max(-25, Math.min(89, alt)); }
  place(pos) { this.camera.position.copy(pos); }
  applyLook() { const c = this.camera, a = this.az * D2R, e = this.alt * D2R; c.rotation.set(e, -a, 0, 'YXZ'); if (c.fov !== this.fov) { c.fov = this.fov; c.updateProjectionMatrix(); } c.updateMatrixWorld(); }
  /** World direction -> page pixels inside the canvas (null when behind the camera). */
  project(v) { const p = this._v || (this._v = new THREE.Vector3()); p.set(v.x, v.y, v.z).multiplyScalar(1000).add(this.camera.position).project(this.camera); return p.z > 1 || p.z < -1 ? null : { x: (p.x * 0.5 + 0.5) * this.w, y: (0.5 - p.y * 0.5) * this.h }; }
  unproject(x, y) { const p = new THREE.Vector3(x / this.w * 2 - 1, 1 - y / this.h * 2, 0.5).unproject(this.camera).sub(this.camera.position).normalize(); return p; }
  render(time, still) {
    const { camera: c, sky, w, h, pr } = this; sky.frame({ camera: c, time, still, px: pr, w: w * pr, h: h * pr, fov: c.fov }); this.mountain.mist.uniforms.uT.value = still ? 0 : time;
    this.post.render(this.scene, c, { exposure: this.exposure, bloom: this.mode === 'room' ? 0.10 : 0.16, threshold: 1.0, time: still ? 0 : time }); if (this.scope.show && this.mode === 'room') this.eyepieces(time, still);
  }
  eyepieces(time, still) {
    const r = this.renderer, s = this.scope; for (const [o, cross] of [[s, 0], [this.finder, 1]]) { if (!o.size || !o.on) continue; const px = Math.min(1100, Math.round(o.size * this.pr)); if (this.eyeRT.width !== px) { this.eyeRT.setSize(px, px); this.eyeRT2.setSize(px, px); }
      const e = this.eyeCam; e.fov = o.fov; e.position.set(0, 3, 0); e.rotation.set(s.alt * D2R, -s.az * D2R, 0, 'YXZ'); e.updateProjectionMatrix(); e.updateMatrixWorld(); const g = [this.room.group.visible, this.mountain.group.visible]; this.room.group.visible = this.mountain.group.visible = false; const sc = this.sky, cm = this.camera;
      sc.frame({ camera: e, time, still: true, px: this.pr * (cross ? 0.9 : 1), w: px, h: px, scope: !cross, finder: !!cross, fov: o.fov }); r.setRenderTarget(this.eyeRT); r.clear(); r.render(this.scene, e); [this.room.group.visible, this.mountain.group.visible] = g;
      let t = this.eyeRT.texture; const q = this.post.quad; if (!cross && s.blur > 0.0004) { this.blurMat.uniforms.t.value = t; this.blurMat.uniforms.uR.value = s.blur; q.material = this.blurMat; r.setRenderTarget(this.eyeRT2); r.render(this.post.qscene, this.post.cam); t = this.eyeRT2.texture; }
      const u = this.eyeMat.uniforms; u.t.value = t; u.uK.value = cross ? 1 : s.gain || 1; u.uTint.value.set(cross ? 0xffffff : s.tint || 0xffffff); u.uCross.value = cross; q.material = this.eyeMat; r.setRenderTarget(null); r.autoClear = false; r.setViewport(o.x, this.h - o.y - o.size, o.size, o.size); r.render(this.post.qscene, this.post.cam); r.setViewport(0, 0, this.w, this.h); r.autoClear = true; sc.group.position.copy(cm.position); }
  }
}
const R_FAR = 90000;
