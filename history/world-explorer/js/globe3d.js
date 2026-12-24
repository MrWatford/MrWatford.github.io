// World Explorer — real-time 3D Earth (three.js r160, local copy in ../lib).
import * as THREE from '../lib/three.module.min.js';
import { toVec, toLatLon, greatCircle, angleBetween, subsolarPoint } from './geo.js';

const TEX = 'assets/textures/';
export const PRESETS = {
  high:     { pr: 2,   day: 'earth-day-8k.jpg', night: 'earth-night-4k.jpg', seg: [256, 128], stars: 7000, aa: true,  detail: true,  cloudNoise: 1, spec: 1 },
  balanced: { pr: 1.5, day: 'earth-day-4k.jpg', night: 'earth-night-4k.jpg', seg: [160, 80],  stars: 4000, aa: true,  detail: true,  cloudNoise: 1, spec: 1 },
  low:      { pr: 1,   day: 'earth-day-2k.jpg', night: 'earth-night-2k.jpg', seg: [96, 48],   stars: 1500, aa: false, detail: false, cloudNoise: 0, spec: 0 }
};
export function autoPreset() {
  try {
    const c = document.createElement('canvas').getContext('webgl2');
    if (!c) return 'low';
    const max = c.getParameter(c.MAX_TEXTURE_SIZE), cores = navigator.hardwareConcurrency || 4, mem = navigator.deviceMemory || 4;
    const coarse = matchMedia('(pointer: coarse)').matches;
    if (cores < 4 || mem <= 2) return 'low';
    if (max >= 8192 && !coarse && cores >= 8 && mem >= 8) return 'high';
    return 'balanced';
  } catch (e) { return 'low'; }
}
// Region with an extra-sharp satellite patch: lon −93…−29, lat 16…−60 (crop of NASA's 21600 px image).
const DETAIL = { lon0: -93, lon1: -29, lat0: 16, lat1: -60, file: 'detail-south-america.jpg' };

const EARTH_VS = /* glsl */`
attribute vec2 guv;
varying vec2 vUv; varying vec2 vGuv; varying vec3 vN; varying vec3 vPos;
void main(){
  vUv = uv; vGuv = guv;
  vN = normalize(mat3(modelMatrix) * normal);
  vec4 wp = modelMatrix * vec4(position,1.0); vPos = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;
const EARTH_FS = /* glsl */`
uniform sampler2D dayMap; uniform sampler2D nightMap; uniform sampler2D overlayMap; uniform sampler2D cloudMap;
uniform vec3 sunDir; uniform float nightOn; uniform float overlayOn; uniform float dimDay; uniform float spec;
uniform float isPatch; uniform float cloudRot; uniform float cloudShadow; uniform float patchFade;
varying vec2 vUv; varying vec2 vGuv; varying vec3 vN; varying vec3 vPos;
void main(){
  vec3 N = normalize(vN); vec3 V = normalize(cameraPosition - vPos);
  vec3 day = texture2D(dayMap, vUv).rgb;
  float lum0 = dot(day, vec3(0.299, 0.587, 0.114));
  day = max(mix(vec3(lum0), day, 1.22) * 1.12, 0.0);
  float ndl = dot(N, sunDir);
  float lit = nightOn > 0.5 ? smoothstep(-0.10, 0.22, ndl) : 1.0;
  float shade = nightOn > 0.5 ? (0.04 + 1.12 * pow(max(ndl, 0.0), 0.55)) : (0.86 + 0.14 * max(dot(N, V), 0.0));
  // ocean mask from the image colour (dark, blue-dominant pixels)
  float lum = dot(day, vec3(0.299, 0.587, 0.114));
  float water = smoothstep(0.015, 0.05, day.b - max(day.r, day.g) * 0.9) * (1.0 - smoothstep(0.10, 0.22, lum));
  float sh = 0.0;
  if (cloudShadow > 0.0) {
    vec2 cu = vec2(fract(vGuv.x + cloudRot + 0.0015), vGuv.y + 0.001);
    sh = texture2D(cloudMap, cu).r * cloudShadow * lit;
  }
  vec3 col = day * shade * (1.0 - sh * 0.45) * dimDay;
  // deepen and brighten the oceans toward a rich blue
  col = mix(col, col * vec3(0.8, 1.1, 1.5) + vec3(0.008, 0.035, 0.095) * shade, water * dimDay);
  if (spec > 0.0) {
    vec3 H = normalize(sunDir + V);
    float nh = max(dot(N, H), 0.0);
    float s = (pow(nh, 60.0) * 0.45 + pow(nh, 8.0) * 0.06) * water * lit;
    col += vec3(1.0, 0.93, 0.80) * s * spec;
    col += vec3(0.08, 0.18, 0.35) * water * pow(1.0 - max(dot(N, V), 0.0), 3.0) * lit * spec;
  }
  // twilight warmth near the day/night line
  if (nightOn > 0.5) col += vec3(0.30, 0.12, 0.04) * day * smoothstep(0.18, 0.0, abs(ndl)) * 0.5;
  // city lights on the night side
  float n = texture2D(nightMap, vGuv).r;
  col += vec3(1.0, 0.74, 0.40) * pow(n, 1.5) * 1.35 * (1.0 - lit) * nightOn;
  // overlay (political colours, selection) — readable on both day and night sides
  vec4 ov = texture2D(overlayMap, vGuv);
  col = mix(col, ov.rgb * mix(max(lit, 0.42), 1.0, 0.35), ov.a * overlayOn);
  // inner atmosphere rim
  float fres = pow(1.0 - max(dot(N, V), 0.0), 3.0);
  float sunSide = nightOn > 0.5 ? smoothstep(-0.35, 0.4, ndl) : 1.0;
  col += vec3(0.28, 0.52, 1.0) * fres * 0.55 * (0.15 + 0.85 * sunSide);
  float a = 1.0;
  if (isPatch > 0.5) {
    float e = min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y));
    a = smoothstep(0.0, 0.035, e) * patchFade;
  }
  gl_FragColor = vec4(col, a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
const CLOUD_VS = /* glsl */`
varying vec2 vUv; varying vec3 vN; varying vec3 vPos; varying vec3 vObj;
void main(){ vUv = uv; vObj = position; vN = normalize(mat3(modelMatrix) * normal);
  vec4 wp = modelMatrix * vec4(position,1.0); vPos = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }`;
const CLOUD_FS = /* glsl */`
uniform sampler2D cloudMap; uniform vec3 sunDir; uniform float nightOn; uniform float rot; uniform float noiseOn; uniform float opacity;
varying vec2 vUv; varying vec3 vN; varying vec3 vPos; varying vec3 vObj;
float h(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float vn(vec3 x){ vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h(i), h(i + vec3(1,0,0)), f.x), mix(h(i + vec3(0,1,0)), h(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h(i + vec3(0,0,1)), h(i + vec3(1,0,1)), f.x), mix(h(i + vec3(0,1,1)), h(i + vec3(1,1,1)), f.x), f.y), f.z); }
float fbm(vec3 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++){ s += a * vn(p); p *= 2.07; a *= 0.5; } return s; }
void main(){
  vec2 uv = vec2(fract(vUv.x + rot), vUv.y);
  float c = texture2D(cloudMap, uv).r;
  float a = smoothstep(0.10, 0.85, c);
  if (noiseOn > 0.5) {
    // extra fine detail so cloud edges stay crisp when zoomed in (illustrative)
    float d = fbm(vObj * 70.0) * 0.6 + fbm(vObj * 210.0) * 0.4;
    a = clamp(a * (0.55 + 0.9 * d) - (1.0 - a) * 0.15, 0.0, 1.0);
  }
  vec3 N = normalize(vN); vec3 V = normalize(cameraPosition - vPos);
  float ndl = dot(N, sunDir);
  float lit = nightOn > 0.5 ? smoothstep(-0.12, 0.30, ndl) : 1.0;
  vec3 col = mix(vec3(0.03, 0.05, 0.09), vec3(1.0), lit);
  col = mix(col, vec3(1.0, 0.62, 0.38), smoothstep(0.22, 0.0, abs(ndl)) * 0.45 * nightOn);
  float edge = smoothstep(0.0, 0.25, max(dot(N, V), 0.0));
  gl_FragColor = vec4(col, a * opacity * (0.25 + 0.75 * lit) * edge);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
const ATMO_VS = /* glsl */`
varying vec3 vN; varying vec3 vPos;
void main(){ vN = normalize(mat3(modelMatrix) * normal); vec4 wp = modelMatrix * vec4(position,1.0); vPos = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp; }`;
const ATMO_FS = /* glsl */`
uniform vec3 sunDir; uniform float nightOn; uniform float limbK;
varying vec3 vN; varying vec3 vPos;
void main(){
  vec3 N = normalize(vN); vec3 V = normalize(cameraPosition - vPos);
  // 0 at the outer edge of the air, 1 where it touches the edge of the Earth
  float t = clamp(-dot(N, V) / limbK, 0.0, 1.0);
  float glow = pow(t, 3.0) * 0.95 + pow(t, 14.0) * 0.5;
  float ndl = dot(N, sunDir);
  float day = nightOn > 0.5 ? smoothstep(-0.45, 0.35, ndl) : 1.0;
  vec3 blue = vec3(0.30, 0.58, 1.0);
  vec3 sunset = vec3(1.0, 0.55, 0.22);
  float dusk = smoothstep(0.35, 0.0, abs(ndl)) * nightOn;
  // forward scattering when looking toward the sun past the limb
  float fwd = pow(max(dot(-V, sunDir), 0.0), 8.0) * nightOn;
  vec3 col = blue * day * 1.1 + sunset * dusk * 0.8 + vec3(1.0, 0.85, 0.6) * fwd * 1.2;
  gl_FragColor = vec4(col * glow, glow * (0.25 + 0.75 * max(day, dusk)));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

function sunSprite() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d'), grd = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  grd.addColorStop(0, 'rgba(255,255,255,1)'); grd.addColorStop(0.08, 'rgba(255,246,220,0.95)');
  grd.addColorStop(0.22, 'rgba(255,214,150,0.35)'); grd.addColorStop(0.5, 'rgba(255,170,90,0.08)'); grd.addColorStop(1, 'rgba(255,150,80,0)');
  g.fillStyle = grd; g.fillRect(0, 0, 256, 256);
  g.globalCompositeOperation = 'lighter';
  for (const [w, a] of [[3, 0.35], [1.5, 0.25]]) { // soft star-burst spikes
    g.fillStyle = `rgba(255,240,210,${a})`;
    g.fillRect(0, 128 - w / 2, 256, w); g.fillRect(128 - w / 2, 0, w, 256);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function dotSprite(color) {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d'), grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grd.addColorStop(0, '#fff'); grd.addColorStop(0.25, color); grd.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grd; g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const ease = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

export class Globe3D {
  constructor(host, opts) {
    this.host = host; this.opts = opts; this.presetName = opts.preset; this.q = PRESETS[opts.preset];
    this.listeners = {}; this.dirty = true; this.anim = null; this.vel = { lat: 0, lon: 0 };
    this.cam = { lat: 8, lon: -40, dist: 3.2 };
    this.limits = { min: 1.12, max: 6 };
    this.sunMode = 'studio'; this.sunTime = new Date(); this.timeSpeed = 0; this.cloudRot = 0; this.cloudsMove = true;
    this.arcs = new Map(); this.pins = new Map(); this.frameTimes = []; this.lastFrame = performance.now();
    this.renderer = new THREE.WebGLRenderer({ antialias: this.q.aa, powerPreference: 'high-performance' });
    this.renderer.setClearColor(0x02040a, 1);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping; this.renderer.toneMappingExposure = 1.05;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.canvas = this.renderer.domElement; this.canvas.className = 'we-canvas';
    this.canvas.setAttribute('aria-hidden', 'true');
    host.prepend(this.canvas);
    this.canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.lost = true; this.emit('contextlost'); });
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(38, 1, 0.01, 400);
    this.loader = new THREE.TextureLoader();
    this.build();
    this.bindInput();
    this.resize();
    this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(host);
    this.loop = this.loop.bind(this); this.raf = requestAnimationFrame(this.loop);
    document.addEventListener('visibilitychange', this.onVis = () => { if (!document.hidden) { this.lastFrame = performance.now(); this.dirty = true; } });
  }
  on(t, fn) { (this.listeners[t] ||= []).push(fn); }
  emit(t, d) { (this.listeners[t] || []).forEach(f => f(d)); }

  tex(file, srgb = true, cb) {
    const t = this.loader.load(TEX + file, () => { this.dirty = true; cb && cb(t); }, undefined, () => this.emit('texerror', file));
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
    return t;
  }
  build() {
    const q = this.q;
    // overlay canvas texture (drawn by overlay.js)
    this.overlayTex = new THREE.CanvasTexture(this.opts.overlayCanvas);
    this.overlayTex.colorSpace = THREE.SRGBColorSpace; this.overlayTex.anisotropy = 4;
    const cloud = this.tex('clouds-2k.jpg', false); cloud.wrapS = THREE.RepeatWrapping;
    // start with the small images so the Earth appears quickly, then swap in sharper ones
    const dayLow = this.tex('earth-day-2k.jpg'), nightLow = this.tex('earth-night-2k.jpg', false);
    this.uniforms = {
      dayMap: { value: dayLow }, nightMap: { value: nightLow }, overlayMap: { value: this.overlayTex }, cloudMap: { value: cloud },
      sunDir: { value: new THREE.Vector3(1, 0, 0) }, nightOn: { value: 1 }, overlayOn: { value: 1 }, dimDay: { value: 1 },
      spec: { value: q.spec }, isPatch: { value: 0 }, cloudRot: { value: 0 }, cloudShadow: { value: 0.6 }, patchFade: { value: 1 }
    };
    if (q.day !== 'earth-day-2k.jpg') this.tex(q.day, true, t => { this.uniforms.dayMap.value = t; });
    if (q.night !== 'earth-night-2k.jpg') this.tex(q.night, false, t => { this.uniforms.nightMap.value = t; });
    const g = new THREE.SphereGeometry(1, q.seg[0], q.seg[1]);
    g.setAttribute('guv', g.attributes.uv.clone());
    this.earthMat = new THREE.ShaderMaterial({ uniforms: this.uniforms, vertexShader: EARTH_VS, fragmentShader: EARTH_FS });
    this.earth = new THREE.Mesh(g, this.earthMat); this.scene.add(this.earth);

    this.cloudUniforms = { cloudMap: { value: cloud }, sunDir: this.uniforms.sunDir, nightOn: this.uniforms.nightOn,
      rot: { value: 0 }, noiseOn: { value: q.cloudNoise }, opacity: { value: 0.95 } };
    this.clouds = new THREE.Mesh(new THREE.SphereGeometry(1.0065, q.seg[0] / 2, q.seg[1] / 2),
      new THREE.ShaderMaterial({ uniforms: this.cloudUniforms, vertexShader: CLOUD_VS, fragmentShader: CLOUD_FS, transparent: true, depthWrite: false }));
    this.clouds.renderOrder = 2; this.scene.add(this.clouds);

    const AR = 1.045;
    this.atmo = new THREE.Mesh(new THREE.SphereGeometry(AR, 128, 64),
      new THREE.ShaderMaterial({ uniforms: { sunDir: this.uniforms.sunDir, nightOn: this.uniforms.nightOn, limbK: { value: Math.sqrt(1 - 1 / (AR * AR)) } }, vertexShader: ATMO_VS, fragmentShader: ATMO_FS,
        side: THREE.BackSide, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    this.atmo.renderOrder = 2; this.scene.add(this.atmo);

    // decorative star background (not a star chart)
    const n = q.stars, pos = new Float32Array(n * 3), colr = new Float32Array(n * 3);
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < n; i++) {
      const u = rnd() * 2 - 1, th = rnd() * Math.PI * 2, s = Math.sqrt(1 - u * u), b = 0.35 + Math.pow(rnd(), 3) * 0.9;
      pos.set([150 * s * Math.cos(th), 150 * u, 150 * s * Math.sin(th)], i * 3);
      const warm = rnd(); colr.set([b * (0.85 + warm * 0.15), b * 0.92, b * (1.05 - warm * 0.2)], i * 3);
    }
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); sg.setAttribute('color', new THREE.BufferAttribute(colr, 3));
    this.stars = new THREE.Points(sg, new THREE.PointsMaterial({ size: 1.6, sizeAttenuation: false, vertexColors: true, transparent: true, depthWrite: false }));
    this.scene.add(this.stars);

    this.sun = new THREE.Sprite(new THREE.SpriteMaterial({ map: sunSprite(), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
    this.sun.scale.set(14, 14, 1); this.scene.add(this.sun);

    this.lineGroup = new THREE.Group(); this.lineGroup.renderOrder = 2; this.scene.add(this.lineGroup); // drawn after the sharp image patch
    this.dotTex = dotSprite('#f5c84c');
  }
  // ---------- lines ----------
  ringsToSegments(rings, r) {
    const pts = [];
    for (const ring of rings) {
      for (let i = 0; i + 3 < ring.length; i += 2) {
        const a = { lon: ring[i], lat: ring[i + 1] }, b = { lon: ring[i + 2], lat: ring[i + 3] };
        if (Math.abs(a.lon - b.lon) > 180) continue;
        const steps = Math.max(1, Math.ceil(Math.max(Math.abs(a.lon - b.lon), Math.abs(a.lat - b.lat)) / 1.0));
        let prev = toVec(a.lat, a.lon, r);
        for (let s = 1; s <= steps; s++) {
          const t = s / steps, v = toVec(a.lat + (b.lat - a.lat) * t, a.lon + (b.lon - a.lon) * t, r);
          pts.push(...prev, ...v); prev = v;
        }
      }
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); return geo;
  }
  setBorders(countries) {
    const rings = []; countries.forEach(c => c.p.forEach(poly => rings.push(poly[0])));
    this.borders = new THREE.LineSegments(this.ringsToSegments(rings, 1.0012),
      new THREE.LineBasicMaterial({ color: 0xf6dfa0, transparent: true, opacity: 0.42, depthWrite: false }));
    this.lineGroup.add(this.borders); this.dirty = true;
  }
  setBorderStyle(style) { // 'satellite' | 'political'
    if (!this.borders) return;
    this.borders.material.color.set(style !== 'satellite' ? 0x3b3424 : 0xf6dfa0);
    this.borders.material.opacity = style !== 'satellite' ? 0.75 : 0.42; this.dirty = true;
  }
  outline(key, rings, color, opacity = 1, r = 1.0019) {
    const old = this[key]; if (old) { this.lineGroup.remove(old); old.geometry.dispose(); old.material.dispose(); this[key] = null; }
    if (rings && rings.length) {
      this[key] = new THREE.LineSegments(this.ringsToSegments(rings, r), new THREE.LineBasicMaterial({ color, transparent: true, opacity, depthWrite: false }));
      this.lineGroup.add(this[key]);
    }
    this.dirty = true;
  }
  setSelected(c) { this.outline('selLine', c ? c.p.map(p => p[0]) : null, 0xffd25a, 1); }
  setHover(c) { if (c === this.hovered) return; this.hovered = c; this.outline('hoverLine', c ? c.p.map(p => p[0]) : null, 0xffffff, 0.85, 1.0016); }
  setLines(key, segsLatLon, color, opacity, visible = true) {
    // segsLatLon: array of rings as flat [lon,lat,...]
    this.outline('L_' + key, visible ? segsLatLon : null, color, opacity, 1.0011);
  }
  setStars(on) { this.stars.visible = on; this.dirty = true; }
  setClouds(on) { this.clouds.visible = on; this.uniforms.cloudShadow.value = on ? 0.6 : 0; this.dirty = true; }
  setCloudsMove(on) { this.cloudsMove = on; }
  setLayer(layer) { // satellite | political
    this.uniforms.dimDay.value = layer === 'political' ? 0.55 : 1;
    this.setBorderStyle(layer); this.dirty = true;
  }
  overlayChanged() { this.overlayTex.needsUpdate = true; this.dirty = true; }
  setNight(mode) { this.sunMode = mode; this.uniforms.nightOn.value = mode === 'off' ? 0 : 1; this.dirty = true; }
  setTime(date) { this.sunTime = new Date(date); this.dirty = true; }

  // ---------- detail patch ----------
  maybeDetail() {
    if (!this.q.detail || this.patch || this.patchLoading) return;
    const { lat, lon, dist } = this.cam;
    if (dist > 2.4 || lon < DETAIL.lon0 - 25 || lon > DETAIL.lon1 + 25 || lat > DETAIL.lat0 + 20 || lat < DETAIL.lat1 - 15) return;
    this.patchLoading = true;
    this.tex(DETAIL.file, true, t => {
      const D = Math.PI / 180;
      const g = new THREE.SphereGeometry(1.0003, 96, 112, (DETAIL.lon0 + 180) * D, (DETAIL.lon1 - DETAIL.lon0) * D, (90 - DETAIL.lat0) * D, (DETAIL.lat0 - DETAIL.lat1) * D);
      const uv = g.attributes.uv, guv = new Float32Array(uv.count * 2);
      for (let i = 0; i < uv.count; i++) {
        guv[i * 2] = (DETAIL.lon0 + uv.getX(i) * (DETAIL.lon1 - DETAIL.lon0) + 180) / 360;
        guv[i * 2 + 1] = (DETAIL.lat1 + uv.getY(i) * (DETAIL.lat0 - DETAIL.lat1) + 90) / 180;
      }
      g.setAttribute('guv', new THREE.BufferAttribute(guv, 2));
      const u = { ...this.uniforms, dayMap: { value: t }, isPatch: { value: 1 }, patchFade: { value: 0 } };
      this.patchUniforms = u;
      this.patch = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: u, vertexShader: EARTH_VS, fragmentShader: EARTH_FS, transparent: true, depthWrite: false }));
      this.patch.renderOrder = 1; this.scene.add(this.patch);
      this.patchFadeStart = performance.now();
    });
  }

  // ---------- arcs and pins ----------
  setArc(id, a, b, { color = 0xffd25a, lift = true, dashed = false, progress = 1 } = {}) {
    this.removeArc(id);
    const n = 160, pts = greatCircle(a, b, n), ang = angleBetween(a, b), h = lift ? Math.min(0.22, 0.02 + ang * 0.13) : 0.003;
    const last = Math.max(2, Math.round(n * Math.max(0.01, progress)) + 1);
    const v3 = pts.slice(0, last).map((p, i) => new THREE.Vector3(...toVec(p.lat, p.lon, 1.003 + Math.sin(Math.PI * i / n) * h)));
    const group = new THREE.Group();
    const curve = new THREE.CatmullRomCurve3(v3);
    const segs = Math.max(8, last * 2);
    // bright core + soft glow, drawn as thin tubes so they look like the gold routes in the brand art
    const core = new THREE.Mesh(new THREE.TubeGeometry(curve, segs, dashed ? 0.0016 : 0.0024, 6, false),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: dashed ? 0.65 : 1, depthWrite: false, toneMapped: false }));
    const glow = new THREE.Mesh(new THREE.TubeGeometry(curve, segs, dashed ? 0.005 : 0.008, 8, false),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: dashed ? 0.12 : 0.22, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
    group.add(glow, core);
    if (dashed) { // dotted look: small glowing beads along the path
      const beads = new THREE.InstancedMesh(new THREE.SphereGeometry(0.0034, 8, 6), new THREE.MeshBasicMaterial({ color, toneMapped: false }), Math.ceil(v3.length / 6));
      const m = new THREE.Matrix4(); let k = 0;
      for (let i = 0; i < v3.length; i += 6) { m.makeTranslation(v3[i].x, v3[i].y, v3[i].z); beads.setMatrixAt(k++, m); }
      beads.count = k; group.add(beads);
    }
    this.lineGroup.add(group); this.arcs.set(id, { line: group, a, b, h }); this.dirty = true;
  }
  removeArc(id) {
    const o = this.arcs.get(id); if (!o) return;
    this.lineGroup.remove(o.line); o.line.traverse(m => { m.geometry && m.geometry.dispose(); m.material && m.material.dispose(); });
    this.arcs.delete(id); this.dirty = true;
  }
  clearArcs(prefix = '') { [...this.arcs.keys()].filter(k => k.startsWith(prefix)).forEach(k => this.removeArc(k)); }
  setPin(id, lat, lon, size = 0.035) {
    this.removePin(id);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.dotTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false }));
    s.position.set(...toVec(lat, lon, 1.004)); s.scale.set(size, size, 1); s.userData.base = size; s.renderOrder = 3;
    this.scene.add(s); this.pins.set(id, s); this.dirty = true;
  }
  removePin(id) { const s = this.pins.get(id); if (s) { this.scene.remove(s); s.material.dispose(); this.pins.delete(id); this.dirty = true; } }

  // ---------- camera ----------
  applyCamera() {
    const { lat, lon, dist } = this.cam;
    this.camera.position.set(...toVec(lat, lon, dist));
    this.camera.up.set(0, 1, 0); this.camera.lookAt(0, 0, 0);
    this.dirty = true; this.emit('camera', this.cam);
  }
  view() { return { ...this.cam }; }
  setView(lat, lon, dist) { this.cam = { lat: Math.max(-85, Math.min(85, lat)), lon: ((lon + 540) % 360) - 180, dist: Math.max(this.limits.min, Math.min(this.limits.max, dist)) }; this.applyCamera(); }
  zoomBy(f) { this.stopAnim(); this.setView(this.cam.lat, this.cam.lon, this.cam.dist * f); }
  rotateBy(dLat, dLon) { this.stopAnim(); this.setView(this.cam.lat + dLat, this.cam.lon + dLon, this.cam.dist); }
  stopAnim() { if (this.anim && this.anim.cancelable !== false) { const a = this.anim; this.anim = null; a.onCancel && a.onCancel(); } }
  /** Smooth camera flight. Returns a handle with skip() and cancel(). */
  flyTo(lat, lon, dist, { duration, arcBoost = true, onDone, onProgress, instant } = {}) {
    this.stopAnim(); this.vel = { lat: 0, lon: 0 };
    const from = { ...this.cam }, to = { lat, lon: ((lon + 540) % 360) - 180, dist: dist ?? from.dist };
    const ang = angleBetween(from, to);
    const dur = instant ? 0 : (duration ?? Math.min(3600, 900 + ang * 900));
    const A = toVec(from.lat, from.lon), B = toVec(to.lat, to.lon);
    const w = Math.acos(Math.max(-1, Math.min(1, A[0] * B[0] + A[1] * B[1] + A[2] * B[2])));
    const boost = arcBoost ? Math.min(1.8, ang * 0.9) : 0;
    const handle = { t0: performance.now(), dur, done: false,
      step: (now) => {
        const t = dur ? Math.min(1, (now - handle.t0) / dur) : 1, e = ease(t);
        let p = A;
        if (w > 1e-6) { const s1 = Math.sin((1 - e) * w) / Math.sin(w), s2 = Math.sin(e * w) / Math.sin(w); p = [A[0] * s1 + B[0] * s2, A[1] * s1 + B[1] * s2, A[2] * s1 + B[2] * s2]; }
        const ll = toLatLon(...p);
        this.cam = { lat: ll.lat, lon: ll.lon, dist: from.dist + (to.dist - from.dist) * e + boost * Math.sin(Math.PI * e) };
        this.applyCamera(); onProgress && onProgress(t, e);
        if (t >= 1) { handle.done = true; this.anim = null; onDone && onDone(); }
      },
      skip: () => { if (!handle.done) { handle.t0 = -1e9; handle.step(performance.now()); } },
      cancel: () => { if (!handle.done) { handle.done = true; this.anim = null; handle.onCancel && handle.onCancel(); } }
    };
    this.anim = handle;
    if (!dur) handle.step(performance.now());
    return handle;
  }

  // ---------- picking / projection ----------
  rayLatLon(clientX, clientY) {
    const r = this.canvas.getBoundingClientRect();
    const ndc = new THREE.Vector2(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
    const ray = new THREE.Raycaster(); ray.setFromCamera(ndc, this.camera);
    const o = ray.ray.origin, d = ray.ray.direction, b = o.dot(d), c = o.dot(o) - 1, disc = b * b - c;
    if (disc < 0) return null;
    const t = -b - Math.sqrt(disc); if (t < 0) return null;
    const p = o.clone().addScaledVector(d, t);
    return toLatLon(p.x, p.y, p.z);
  }
  centerLatLon() { return { lat: this.cam.lat, lon: this.cam.lon }; }
  /** Screen position for a lat/lon. facing: >0 means on the visible side. */
  project(lat, lon, r = 1.0) {
    const v = new THREE.Vector3(...toVec(lat, lon, r));
    const facing = v.clone().normalize().dot(this.camera.position.clone().sub(v).normalize());
    v.project(this.camera);
    return { x: (v.x + 1) / 2 * this.w, y: (1 - v.y) / 2 * this.h, facing };
  }
  kmPerPixel() { // rough, at screen centre
    const alt = this.cam.dist - 1, fov = this.camera.fov * Math.PI / 180;
    return (2 * alt * Math.tan(fov / 2) * 6371) / this.h;
  }

  // ---------- input ----------
  bindInput() {
    const el = this.canvas, pts = new Map(); let drag = null, pinch = null, moved = 0, downT = 0;
    el.style.touchAction = 'none';
    el.addEventListener('pointerdown', e => {
      el.setPointerCapture(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      this.stopAnim(); this.emit('interact'); this.vel = { lat: 0, lon: 0 };
      if (pts.size === 1) { drag = { x: e.clientX, y: e.clientY, t: performance.now() }; moved = 0; downT = performance.now(); }
      if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), dist: this.cam.dist }; drag = null; }
    });
    el.addEventListener('pointermove', e => {
      if (!pts.has(e.pointerId)) {
        if (e.pointerType === 'mouse') this.emit('hover', { x: e.clientX, y: e.clientY, ll: this.rayLatLon(e.clientX, e.clientY) });
        return;
      }
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pinch && pts.size === 2) {
        const [a, b] = [...pts.values()], d = Math.hypot(a.x - b.x, a.y - b.y);
        this.setView(this.cam.lat, this.cam.lon, pinch.dist * pinch.d / Math.max(20, d)); moved = 99; return;
      }
      if (!drag) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y, now = performance.now();
      moved += Math.abs(dx) + Math.abs(dy);
      const k = (this.cam.dist - 1) * 0.0028 * (700 / Math.max(400, this.h)) * 60;
      const dLon = -dx * k / Math.max(0.25, Math.cos(this.cam.lat * Math.PI / 180) * 0.6 + 0.4), dLat = dy * k;
      this.setView(this.cam.lat + dLat, this.cam.lon + dLon, this.cam.dist);
      const dt = Math.max(8, now - drag.t);
      this.vel = { lat: dLat / dt * 16, lon: dLon / dt * 16 };
      drag = { x: e.clientX, y: e.clientY, t: now };
    });
    const up = e => {
      if (!pts.has(e.pointerId)) return;
      pts.delete(e.pointerId);
      if (pts.size < 2) pinch = null;
      if (pts.size === 0) {
        if (moved < 7 && performance.now() - downT < 600) { this.vel = { lat: 0, lon: 0 }; this.emit('pick', { x: e.clientX, y: e.clientY, ll: this.rayLatLon(e.clientX, e.clientY), pointer: e.pointerType }); }
        else if (!this.opts.inertia() || performance.now() - (drag?.t || 0) > 90) this.vel = { lat: 0, lon: 0 };
        drag = null;
      }
    };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('pointerleave', () => this.emit('hover', null));
    el.addEventListener('wheel', e => { e.preventDefault(); this.emit('interact'); this.zoomBy(Math.exp(e.deltaY * (e.ctrlKey ? 0.01 : 0.0012))); }, { passive: false });
  }

  resize() {
    const r = this.host.getBoundingClientRect(); this.w = Math.max(1, r.width); this.h = Math.max(1, r.height);
    this.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, this.q.pr));
    this.renderer.setSize(this.w, this.h, false);
    this.camera.aspect = this.w / this.h;
    // keep the whole globe in view on narrow screens
    this.camera.fov = this.w < this.h ? 38 * Math.min(1.45, this.h / this.w * 0.8) : 38;
    this.applyOffset(); this.applyCamera();
  }
  /** Shift the picture so the globe is centred in the part of the screen not covered by a panel. */
  setOffset(x, y) { this.offset = { x, y }; this.applyOffset(); this.dirty = true; }
  applyOffset() {
    const o = this.offset || { x: 0, y: 0 };
    if (o.x || o.y) this.camera.setViewOffset(this.w, this.h, o.x, o.y, this.w, this.h); else this.camera.clearViewOffset();
    this.camera.updateProjectionMatrix();
  }

  sunDirection() {
    if (this.sunMode === 'off') return toVec(this.cam.lat + 20, this.cam.lon - 30);
    // 'studio': light from the upper right of the view so the day side faces you and the sunrise line shows on the left
    if (this.sunMode === 'studio') return toVec(Math.max(-60, Math.min(60, this.cam.lat + 20)), this.cam.lon + 38);
    if (this.introSun) return this.introSun;
    const s = subsolarPoint(this.sunTime); return toVec(s.lat, s.lon);
  }
  loop(now) {
    this.raf = requestAnimationFrame(this.loop);
    if (document.hidden || this.lost) return;
    const dt = Math.min(100, now - this.lastFrame);
    // when idle on lower settings, draw at ~30 fps to save battery
    if (!this.anim && !this.busy && this.presetName !== 'high' && dt < 30 && !this.dirty) return;
    this.lastFrame = now;
    if (this.anim) this.anim.step(now);
    else if (Math.abs(this.vel.lat) + Math.abs(this.vel.lon) > 0.0005) {
      this.setView(this.cam.lat + this.vel.lat * dt / 16, this.cam.lon + this.vel.lon * dt / 16, this.cam.dist);
      this.vel.lat *= Math.pow(0.92, dt / 16); this.vel.lon *= Math.pow(0.92, dt / 16);
    }
    if (this.timeSpeed && this.sunMode === 'real') { this.sunTime = new Date(this.sunTime.getTime() + dt * this.timeSpeed); this.emit('time', this.sunTime); }
    if (this.cloudsMove && this.clouds.visible) this.cloudRot = (this.cloudRot + dt * 0.0000012) % 1;
    this.cloudUniforms.rot.value = this.cloudRot; this.uniforms.cloudRot.value = this.cloudRot;
    // clouds fade away as you zoom in, so the land stays sharp and clear up close
    const cz = Math.max(0, Math.min(1, (this.cam.dist - 1.75) / 0.7)), cf = cz * cz * (3 - 2 * cz);
    this.cloudUniforms.opacity.value = 0.95 * cf; this.uniforms.cloudShadow.value = this.clouds.visible ? 0.6 * cf : 0;
    const sd = this.sunDirection(); this.uniforms.sunDir.value.set(...sd).normalize();
    this.sun.position.copy(this.uniforms.sunDir.value).multiplyScalar(60);
    this.sun.visible = this.sunMode !== 'off';
    this.maybeDetail();
    if (this.patch) {
      const f = Math.min(1, (now - this.patchFadeStart) / 700), near = 1 - Math.max(0, Math.min(1, (this.cam.dist - 1.9) / 0.6));
      this.patchUniforms.patchFade.value = f * near; this.patch.visible = near > 0.01;
    }
    const pulse = 1 + 0.25 * Math.sin(now / 380);
    this.pins.forEach(s => s.scale.setScalar(s.userData.base * pulse * Math.max(0.6, this.cam.dist / 2.2)));
    // borders fade a little when far away
    if (this.borders) this.borders.visible = this.showBorders !== false;
    this.renderer.render(this.scene, this.camera);
    this.dirty = false;
    this.frameTimes.push(dt); if (this.frameTimes.length > 120) this.frameTimes.shift();
    this.emit('frame', dt);
  }
  fps() { const a = this.frameTimes; if (a.length < 10) return 0; return Math.round(1000 / (a.reduce((s, x) => s + x, 0) / a.length)); }
  dispose() {
    cancelAnimationFrame(this.raf); this.ro.disconnect(); document.removeEventListener('visibilitychange', this.onVis);
    this.scene.traverse(o => { o.geometry && o.geometry.dispose(); if (o.material) { Object.values(o.material.uniforms || {}).forEach(u => u.value && u.value.dispose && u.value.dispose()); o.material.map && o.material.map.dispose(); o.material.dispose(); } });
    this.renderer.dispose(); this.canvas.remove();
  }
}
