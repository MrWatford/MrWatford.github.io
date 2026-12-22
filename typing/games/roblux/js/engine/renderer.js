// Roblux — renderer: WebGL setup, painted sky dome with drifting clouds, sun + soft shadows that follow
// the player, sky-matched environment lighting, fog, HDR glow + filmic colour (post.js), quality presets,
// resize / high-DPI handling and WebGL context-loss recovery.
import * as THREE from "../../lib/three.module.min.js";
import { Post } from "./post.js";
import { QUALITY } from "../config.js";

const SKY_VS = `varying vec3 vDir; void main(){ vDir = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }`;
const SKY_FS = `uniform vec3 top, hor, bot, sunDir, sunCol, cloudCol, cloudShade; uniform float time, clouds; varying vec3 vDir;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++){ s += a * n(p); p *= 2.03; a *= 0.5; } return s; }
void main(){
  vec3 d = normalize(vDir); float y = d.y;
  vec3 c = y > 0.0 ? mix(hor, top, pow(clamp(y, 0.0, 1.0), 0.55)) : mix(hor, bot, pow(clamp(-y, 0.0, 1.0), 0.35));
  float sd = max(dot(d, sunDir), 0.0);
  c += sunCol * (pow(sd, 900.0) * 18.0 + pow(sd, 60.0) * 0.35 + pow(sd, 6.0) * 0.12);
  if (y > 0.0 && clouds > 0.0) {
    vec2 uv = d.xz / (y + 0.12) * 1.4 + vec2(time * 0.006, time * 0.002);
    float f = fbm(uv * 1.3); float m = smoothstep(0.52 - clouds * 0.18, 0.86, f) * smoothstep(0.0, 0.18, y);
    float lit = fbm(uv * 1.3 + sunDir.xz * 0.08);
    vec3 cc = mix(cloudShade, cloudCol, clamp(0.55 + (f - lit) * 4.0, 0.0, 1.0)) + sunCol * pow(sd, 8.0) * 0.6;
    c = mix(c, cc, m * 0.92);
  }
  gl_FragColor = vec4(c, 1.0);
}`;

export class Renderer {
  constructor(canvas, onLost) {
    this.canvas = canvas;
    let r;
    try { r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance", stencil: false }); }
    catch (e) { throw new Error("WebGL is not available on this browser or device."); }
    this.r = r; r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.NoToneMapping;
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(60, 1, 0.1, 600);
    // sky
    this.skyMat = new THREE.ShaderMaterial({ vertexShader: SKY_VS, fragmentShader: SKY_FS, side: THREE.BackSide, depthWrite: false,
      uniforms: { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, bot: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3(0.4, 0.6, 0.3).normalize() }, sunCol: { value: new THREE.Color() }, cloudCol: { value: new THREE.Color() }, cloudShade: { value: new THREE.Color() }, time: { value: 0 }, clouds: { value: 1 } } });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(500, 48, 24), this.skyMat); this.sky.frustumCulled = false; this.sky.renderOrder = -10;
    // lights
    this.sun = new THREE.DirectionalLight(0xffffff, 3); this.sun.castShadow = true;
    this.sun.shadow.bias = -0.0004; this.sun.shadow.normalBias = 0.03;
    const sc = this.sun.shadow.camera; sc.left = -34; sc.right = 34; sc.top = 34; sc.bottom = -34; sc.near = 1; sc.far = 200;
    this.hemi = new THREE.HemisphereLight(0xbfe0ff, 0x6a5a40, 0.9);
    this.post = null; this.time = 0; this.atmo = null; this.lost = false;
    canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); this.lost = true; onLost && onLost(true); });
    canvas.addEventListener("webglcontextrestored", () => { this.lost = false; this.setQuality(this.qname); onLost && onLost(false); });
    this.resetScene();
  }
  resetScene() {
    const s = this.scene; while (s.children.length) s.remove(s.children[0]);
    s.add(this.sky, this.sun, this.sun.target, this.hemi);
  }
  setQuality(name) {
    this.qname = name; const q = this.q = QUALITY[name] || QUALITY.medium;
    this.r.setPixelRatio(Math.min(window.devicePixelRatio || 1, q.pixelRatio));
    this.r.shadowMap.enabled = q.shadows; this.sun.castShadow = q.shadows;
    if (q.shadows) { this.sun.shadow.mapSize.set(q.shadowMap, q.shadowMap); if (this.sun.shadow.map) { this.sun.shadow.map.dispose(); this.sun.shadow.map = null; } }
    this.scene.traverse((o) => { if (o.material) { const m = Array.isArray(o.material) ? o.material : [o.material]; m.forEach((mm) => (mm.needsUpdate = true)); } });
    if (this.post) this.post.dispose();
    this.post = q.bloom ? new Post(this.r, { msaa: q.msaa, fxaa: false, bloomMips: q.bloomMips, bloomHalf: name !== "high" }) : null;
    if (this.post) this.applyGrade();
    this.camera.far = q.drawFar + 200; this.camera.updateProjectionMatrix();
    this.resize();
  }
  // Per-world look: sky colours, sun, fog, exposure and grading
  setAtmosphere(a) {
    this.atmo = a; const u = this.skyMat.uniforms;
    u.top.value.set(a.top); u.hor.value.set(a.horizon); u.bot.value.set(a.bottom || a.horizon); u.sunCol.value.set(a.sunColor || 0xfff0d0).multiplyScalar(a.sunGlow ?? 1);
    u.cloudCol.value.set(a.cloud || 0xffffff); u.cloudShade.value.set(a.cloudShade || 0xb8c4dc); u.clouds.value = a.clouds ?? 1;
    const sd = new THREE.Vector3(...(a.sunDir || [0.5, 0.55, 0.35])).normalize(); u.sunDir.value.copy(sd); this.sunDir = sd;
    this.sun.color.set(a.sunColor || 0xfff0d0); this.sun.intensity = a.sunIntensity ?? 3.0;
    this.hemi.color.set(a.skyLight || 0xbfe0ff); this.hemi.groundColor.set(a.groundLight || 0x6a5a40); this.hemi.intensity = a.hemi ?? 0.9;
    this.scene.fog = new THREE.Fog(a.fog || a.horizon, a.fogNear ?? 60, a.fogFar ?? 320);
    this.makeEnvironment(a);
    this.applyGrade();
  }
  applyGrade() {
    if (!this.post || !this.atmo) return; const c = this.post.mComp.uniforms, a = this.atmo;
    c.exposure.value = (a.exposure ?? 1.0) * 1.15; c.bloomStr.value = a.bloom ?? 0.08; c.sat.value = a.saturation ?? 1.12; c.contrast.value = a.contrast ?? 1.04; c.vignette.value = a.vignette ?? 0.4;
    this.post.mPre.uniforms.threshold.value = a.bloomThreshold ?? 1.6;
  }
  makeEnvironment(a) {
    const s = new THREE.Scene(); const m = this.skyMat.clone(); m.uniforms.clouds.value = 0; m.uniforms.sunCol.value = this.skyMat.uniforms.sunCol.value.clone().multiplyScalar(0.5);
    const sky = new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), m); s.add(sky);
    const gnd = new THREE.Mesh(new THREE.CircleGeometry(48, 24), new THREE.MeshBasicMaterial({ color: new THREE.Color(a.groundLight || 0x6a5a40).multiplyScalar(0.8) })); gnd.rotation.x = -Math.PI / 2; gnd.position.y = -2; s.add(gnd);
    const pm = new THREE.PMREMGenerator(this.r); const rt = pm.fromScene(s, 0.04); pm.dispose();
    sky.geometry.dispose(); m.dispose(); gnd.geometry.dispose(); gnd.material.dispose();
    if (this.envRT) this.envRT.dispose(); this.envRT = rt; this.scene.environment = rt.texture;
    this.scene.environmentIntensity = a.envIntensity ?? 0.55; // r160 supports scene.environmentIntensity? keep material fallback
  }
  // Keep the shadow box centred on the player (snapped to texels to avoid shimmering).
  followShadow(p) {
    const d = this.sunDir || new THREE.Vector3(0.5, 0.6, 0.3), q = this.q || QUALITY.medium;
    const span = 68, tex = span / (q.shadowMap || 1024);
    const x = Math.round(p.x / tex) * tex, z = Math.round(p.z / tex) * tex;
    this.sun.target.position.set(x, p.y, z); this.sun.position.set(x + d.x * 80, p.y + d.y * 80, z + d.z * 80);
  }
  resize() {
    const w = window.innerWidth, h = window.innerHeight; this.r.setSize(w, h, false);
    this.camera.aspect = w / Math.max(1, h); this.camera.fov = w < h ? 72 : 60; this.camera.updateProjectionMatrix();
  }
  render(dt) {
    if (this.lost) return;
    this.time += dt; this.skyMat.uniforms.time.value = this.time;
    this.sky.position.copy(this.camera.position);
    if (this.post) this.post.render(this.scene, this.camera, this.time);
    else { this.r.setRenderTarget(null); this.r.toneMapping = THREE.ACESFilmicToneMapping; this.r.toneMappingExposure = ((this.atmo && this.atmo.exposure) || 1) * 0.78; /* three.js brightens ACES by 1/0.6; this matches Medium/High */ this.r.render(this.scene, this.camera); }
    if (this.post) this.r.toneMapping = THREE.NoToneMapping;
  }
}
