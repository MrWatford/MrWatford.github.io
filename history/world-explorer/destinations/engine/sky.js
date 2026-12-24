// Sky dome with sun, scattering-style gradient and animated cumulus; sun light + time of day.
import * as THREE from '../../lib/three.module.min.js';
import { NOISE, ATMOS } from './shaders.js?v=56';

const SKY_V = /* glsl */`
varying vec3 vDir;
void main(){ vDir = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_Position = p.xyww; }`;
const SKY_F = /* glsl */`
${NOISE}
varying vec3 vDir;
uniform vec3 uSunDir; uniform vec3 uZenith; uniform vec3 uHorizon; uniform vec3 uSunCol; uniform vec3 uGround;
uniform float uTime; uniform float uCloud; uniform vec3 uCloudLit; uniform vec3 uCloudShade; uniform float uCloudOct; uniform float uStars; uniform float uEnv; uniform vec3 uBounce;
float cloudDens(vec2 p){ float n = dFbm(p, int(uCloudOct)); return smoothstep(0.52 - uCloud*0.25, 0.92, n); }
void main(){
  vec3 d = normalize(vDir); float y = d.y;
  float sd = max(dot(d, uSunDir), 0.0);
  // base gradient: horizon brightening, deeper zenith
  float t = pow(clamp(y, 0.0, 1.0), 0.42);
  vec3 col = mix(uHorizon, uZenith, t);
  // warm band near the horizon around the sun
  float az = pow(sd, 3.0) * (1.0 - t);
  col += uSunCol * az * 0.55;
  col += uSunCol * pow(sd, 24.0) * 0.6;            // mie halo
  col += uSunCol * pow(sd, 900.0) * 6.0 * (1.0 - uEnv);            // glare
  col += uSunCol * smoothstep(0.99965, 0.9999, sd) * 60.0 * (1.0 - uEnv); // disc
  // below the horizon: haze into ground colour
  if (y < 0.0) col = mix(uHorizon, uGround, clamp(-y*6.0, 0.0, 1.0));
  // stars at night
  if (uStars > 0.0 && y > 0.0) { vec2 sp = d.xz / (d.y + 0.2) * 220.0; float st = step(0.9965, dHash12(floor(sp))); col += vec3(st) * uStars * y; }
  // cumulus deck: intersect a plane at height 1 in dome space
  if (y > 0.015) {
    vec2 uv = d.xz / (y + 0.08) * 1.4 + vec2(uTime*0.004, uTime*0.0016);
    float c = cloudDens(uv);
    if (c > 0.001) {
      float cs = cloudDens(uv + uSunDir.xz * 0.12);
      float lit = clamp(1.0 - (cs - c) * 2.2 - cs*0.45, 0.0, 1.0);
      vec3 cc = mix(uCloudShade, uCloudLit, lit);
      cc += uSunCol * pow(sd, 6.0) * 0.6 * (1.0 - c);   // silver lining
      float fade = smoothstep(0.015, 0.22, y);
      col = mix(col, cc, c * fade * 0.95);
    }
  }
  if (uEnv > 0.5) { // light the scene receives: softer blue from above, warm sunlight bounced off the ground from below
    col = mix(vec3(dot(col, vec3(0.2126,0.7152,0.0722))), col, 0.5) * 1.45;
    if (y < 0.0) col = mix(col, uBounce, clamp(-y*6.0, 0.0, 1.0));
  }
  gl_FragColor = vec4(col, 1.0);
}`;

// colour keys by sun elevation (degrees). Linear-light values.
const KEYS = [
  { e: -8, zen: [0.010, 0.016, 0.045], hor: [0.06, 0.06, 0.10], sun: [0.25, 0.08, 0.04], light: [0.0, 0.0, 0.0], li: 0, amb: 0.08, haze: [0.05, 0.06, 0.10], hs: [0.20, 0.10, 0.08], cl: [0.12, 0.11, 0.14], cs: [0.03, 0.035, 0.06], stars: 1, exp: 1.6 },
  { e: -2, zen: [0.035, 0.06, 0.16], hor: [0.55, 0.30, 0.22], sun: [1.0, 0.35, 0.12], light: [1.0, 0.45, 0.25], li: 0.3, amb: 0.22, haze: [0.38, 0.30, 0.34], hs: [1.0, 0.45, 0.25], cl: [0.9, 0.48, 0.36], cs: [0.16, 0.13, 0.2], stars: 0.2, exp: 1.25 },
  { e: 4, zen: [0.07, 0.14, 0.34], hor: [0.95, 0.62, 0.40], sun: [1.0, 0.55, 0.25], light: [1.0, 0.62, 0.38], li: 2.4, amb: 0.28, haze: [0.70, 0.60, 0.58], hs: [1.0, 0.62, 0.35], cl: [1.0, 0.72, 0.52], cs: [0.32, 0.30, 0.38], stars: 0, exp: 1.05 },
  { e: 14, zen: [0.07, 0.19, 0.52], hor: [0.66, 0.72, 0.80], sun: [1.0, 0.82, 0.58], light: [1.0, 0.82, 0.60], li: 3.8, amb: 0.25, haze: [0.60, 0.66, 0.76], hs: [1.0, 0.85, 0.62], cl: [1.0, 0.94, 0.86], cs: [0.45, 0.48, 0.56], stars: 0, exp: 0.95 },
  { e: 40, zen: [0.045, 0.15, 0.55], hor: [0.42, 0.58, 0.86], sun: [1.0, 0.95, 0.86], light: [1.0, 0.90, 0.76], li: 4.6, amb: 0.24, haze: [0.50, 0.62, 0.82], hs: [0.95, 0.92, 0.85], cl: [1.0, 1.0, 1.0], cs: [0.55, 0.60, 0.70], stars: 0, exp: 0.85 },
  { e: 90, zen: [0.04, 0.14, 0.55], hor: [0.40, 0.56, 0.86], sun: [1.0, 0.97, 0.92], light: [1.0, 0.93, 0.82], li: 4.7, amb: 0.24, haze: [0.50, 0.62, 0.82], hs: [0.95, 0.94, 0.88], cl: [1.0, 1.0, 1.0], cs: [0.58, 0.62, 0.72], stars: 0, exp: 0.82 },
];
function lerpKey(e) {
  let a = KEYS[0], b = KEYS[KEYS.length - 1];
  for (let i = 0; i < KEYS.length - 1; i++) if (e >= KEYS[i].e && e <= KEYS[i + 1].e) { a = KEYS[i]; b = KEYS[i + 1]; break; }
  if (e < KEYS[0].e) b = a; if (e > KEYS[KEYS.length - 1].e) a = b;
  const t = a === b ? 0 : (e - a.e) / (b.e - a.e); const o = {};
  for (const k in a) { if (k === 'e') continue; o[k] = Array.isArray(a[k]) ? a[k].map((v, i) => v + (b[k][i] - v) * t) : a[k] + (b[k] - a[k]) * t; }
  return o;
}

/** Sun direction for a latitude, day of year and local solar hour. Returns {dir (+x east, +y up, -z north), elevation°, azimuth°} */
export function sunPosition(latDeg, day, hour) {
  const rad = Math.PI / 180; const decl = -23.44 * Math.cos(2 * Math.PI / 365 * (day + 10)) * rad;
  const lat = latDeg * rad; const ha = (hour - 12) * 15 * rad;
  const sinEl = Math.sin(lat) * Math.sin(decl) + Math.cos(lat) * Math.cos(decl) * Math.cos(ha);
  const el = Math.asin(sinEl);
  const az = Math.atan2(-Math.sin(ha) * Math.cos(decl), Math.cos(lat) * Math.sin(decl) - Math.sin(lat) * Math.cos(decl) * Math.cos(ha)); // from north, clockwise
  const dir = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el));
  return { dir, elevation: el / rad, azimuth: ((az / rad) + 360) % 360 };
}

export class Sky {
  constructor({ renderer, scene, lat, day = 172, quality, golden = 0 }) {
    Object.assign(this, { renderer, scene, lat, day, quality, golden });
    this.uniforms = {
      uSunDir: ATMOS.uSunDir, uZenith: { value: new THREE.Color() }, uHorizon: { value: new THREE.Color() }, uSunCol: { value: new THREE.Color() },
      uGround: { value: new THREE.Color(0.2, 0.22, 0.24) }, uTime: ATMOS.uTime, uCloud: { value: 0.35 }, uCloudLit: { value: new THREE.Color() }, uCloudShade: { value: new THREE.Color() },
      uCloudOct: { value: quality.level === 'low' ? 4 : 6 }, uStars: { value: 0 }, uEnv: { value: 0 }, uBounce: { value: new THREE.Color() },
    };
    const mat = new THREE.ShaderMaterial({ vertexShader: SKY_V, fragmentShader: SKY_F, uniforms: this.uniforms, side: THREE.BackSide, depthWrite: false });
    this.mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24), mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = -10;
    this.mesh.scale.setScalar(50000);
    scene.add(this.mesh);
    this.sun = new THREE.DirectionalLight(0xffffff, 3);
    this.sun.castShadow = quality.shadows > 0;
    if (this.sun.castShadow) {
      this.sun.shadow.mapSize.set(quality.shadows, quality.shadows);
      this.sun.shadow.bias = -0.0004; this.sun.shadow.normalBias = 0.6;
      this.sun.shadow.camera.near = 10; this.sun.shadow.camera.far = 6000;
    }
    scene.add(this.sun); scene.add(this.sun.target);
    this.hemi = new THREE.HemisphereLight(0x9fc0ff, 0x3a4a2a, 0.5); scene.add(this.hemi);
    this.exposure = 1; this.hour = -1;
    // environment map from the sky only (cheap PMREM refresh when time changes)
    this.pmrem = new THREE.PMREMGenerator(renderer);
    this.envScene = new THREE.Scene();
    const envMat = mat.clone(); envMat.uniforms = { ...this.uniforms, uEnv: { value: 1 } };
    this.envSky = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), envMat); this.envSky.scale.setScalar(100); this.envScene.add(this.envSky);
    this.envDirty = true; this.lastEnv = 0;
  }
  setHour(hour) {
    if (Math.abs(hour - this.hour) < 1e-4) return; this.hour = hour;
    const sp = sunPosition(this.lat, this.day, hour); this.sunInfo = sp;
    let k = lerpKey(sp.elevation);
    if (this.golden) { const g = this.golden * (1 - THREE.MathUtils.smoothstep(sp.elevation, 8, 38)) * THREE.MathUtils.smoothstep(sp.elevation, -6, 1), t = (c, m) => c.map((v, i) => v * (1 + (m[i] - 1) * g)); // dusty desert air: warmer light when the sun is low
      k = { ...k, light: t(k.light, [1.12, 0.90, 0.62]), hor: t(k.hor, [1.22, 0.98, 0.68]), haze: t(k.haze, [1.20, 0.97, 0.68]), hs: t(k.hs, [1.25, 0.95, 0.6]), cl: t(k.cl, [1.18, 0.95, 0.7]) }; }
    this.key = k;
    const u = this.uniforms;
    // keep the light from going below the horizon (twilight uses a low fill from the glow)
    const d = sp.dir.clone(); if (d.y < 0.03) { d.y = 0.03; d.normalize(); }
    ATMOS.uSunDir.value.copy(sp.dir.y > -0.2 ? sp.dir : d);
    u.uZenith.value.setRGB(...k.zen); u.uHorizon.value.setRGB(...k.hor); u.uSunCol.value.setRGB(...k.sun);
    u.uCloudLit.value.setRGB(...k.cl); u.uCloudShade.value.setRGB(...k.cs); u.uStars.value = k.stars;
    u.uGround.value.setRGB(k.haze[0] * 0.55, k.haze[1] * 0.58, k.haze[2] * 0.6);
    { const b = 0.05 + k.li * 0.085 * Math.min(1, 0.35 + sp.dir.y); u.uBounce.value.setRGB(k.light[0] * b * 1.1 + k.haze[0] * 0.08, k.light[1] * b + k.haze[1] * 0.08, k.light[2] * b * 0.62 + k.haze[2] * 0.06); }
    this.sunDir = d;
    this.sun.color.setRGB(...k.light); this.sun.intensity = k.li;
    this.hemi.color.setRGB(k.zen[0] * 1.8 + 0.2, k.zen[1] * 1.8 + 0.2, k.zen[2] * 0.9 + 0.17); this.hemi.groundColor.setRGB(0.24, 0.21, 0.13); this.hemi.intensity = k.amb * (this.quality.env ? 1 : 17.0); // no sky reflections on Low, so more fill light
    if (this.golden && !this.quality.env) { const c = this.hemi.color, l = (c.r + c.g + c.b) / 3; c.lerp(new THREE.Color(l * 1.22, l * 0.98, l * 0.74), 0.85 * this.golden); this.hemi.intensity *= 0.82; } // sand-coloured fill in the desert
    ATMOS.uHazeColor.value.setRGB(...k.haze); ATMOS.uSunHaze.value.setRGB(...k.hs);
    this.exposure = k.exp;
    this.envDirty = true;
  }
  /** follow a focus point so the shadow map covers what the camera sees */
  update(focus, radius, now) {
    const r = THREE.MathUtils.clamp(radius, 120, 1400);
    this.sun.target.position.copy(focus);
    this.sun.position.copy(focus).addScaledVector(this.sunDir, 3000);
    if (this.sun.castShadow) {
      const c = this.sun.shadow.camera; if (c.right !== r) { c.left = -r; c.right = r; c.top = r; c.bottom = -r; c.updateProjectionMatrix(); }
    }
    this.mesh.position.copy(this.cameraPos || focus);
    if (this.envDirty && this.quality.env && now - this.lastEnv > 400) {
      this.envDirty = false; this.lastEnv = now;
      const sc = this.uniforms.uCloud.value; this.uniforms.uCloud.value = 0.1;
      if (this.envRT) this.envRT.dispose();
      this.envRT = this.pmrem.fromScene(this.envScene, 0, 1, 1000);
      this.uniforms.uCloud.value = sc;
      this.scene.environment = this.envRT.texture;
    }
  }
}
