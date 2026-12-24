// Valley mist sheets and drifting cloud puffs. Both read a height texture so they fade softly
// where they touch the mountainsides instead of cutting a hard line through them.
import * as THREE from '../../lib/three.module.min.js';
import { NOISE, ATMOS } from './shaders.js?v=56';

export function heightTexture(field) {
  const n = field.w * field.h, half = new Uint16Array(n);
  for (let i = 0; i < n; i++) half[i] = THREE.DataUtils.toHalfFloat(field.data[i]);
  const t = new THREE.DataTexture(half, field.w, field.h, THREE.RedFormat, THREE.HalfFloatType);
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearFilter; t.needsUpdate = true;
  return { tex: t, origin: new THREE.Vector2(field.x0, field.z0), size: new THREE.Vector2((field.w) * field.step, (field.h) * field.step) };
}

const COMMON = /* glsl */`
uniform sampler2D tHeight; uniform vec2 uHOrigin; uniform vec2 uHSize;
uniform vec3 uSunDir; uniform vec3 uLit; uniform vec3 uShade; uniform vec3 uSunHaze; uniform float uTime; uniform float uOpacity;
float groundAt(vec2 xz){ vec2 uv = (xz - uHOrigin) / uHSize; return texture2D(tHeight, uv).r; }
`;

export class Mist {
  constructor(scene, hm, { layers = [2140, 2190, 2245, 2300], extent = 9000, center = new THREE.Vector2(0, 0), quality }) {
    this.group = new THREE.Group(); this.group.name = 'mist'; scene.add(this.group);
    this.uniforms = { tHeight: { value: hm.tex }, uHOrigin: { value: hm.origin }, uHSize: { value: hm.size }, uSunDir: ATMOS.uSunDir,
      uLit: { value: new THREE.Color(1, 1, 1) }, uShade: { value: new THREE.Color(0.6, 0.65, 0.72) }, uSunHaze: ATMOS.uSunHaze, uTime: ATMOS.uTime, uOpacity: { value: 0.5 } };
    const oct = quality.level === 'low' ? 3 : 5;
    const mat = (i) => new THREE.ShaderMaterial({
      uniforms: { ...this.uniforms, uLayer: { value: i } }, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: `${NOISE}${COMMON} uniform float uLayer; varying vec3 vW;
        void main(){
          vec2 p = vW.xz / 520.0 + vec2(uTime*0.006 + uLayer*3.1, uTime*0.0025 - uLayer*1.7);
          float n = dFbm(p, ${oct}); float n2 = dFbm(p*3.1 + 7.0 + uTime*0.01, 3);
          float d = smoothstep(0.5, 0.86, n*0.8 + n2*0.32);
          float g = groundAt(vW.xz);
          d *= smoothstep(4.0, 60.0, vW.y - g);                  // soft contact with slopes
          float cd = length(vW - cameraPosition); d *= smoothstep(25.0, 260.0, cd) * (1.0 - smoothstep(9000.0, 16000.0, cd));
          if (d < 0.004) discard;
          vec3 rd = normalize(vW - cameraPosition); float s = pow(max(dot(rd, uSunDir), 0.0), 5.0);
          float lit = clamp(uSunDir.y*2.0 + 0.3, 0.0, 1.0) * (0.75 + 0.25*n2);
          vec3 c = mix(uShade, uLit, lit) + uSunHaze * s * 0.55;
          gl_FragColor = vec4(c, d * uOpacity * (0.55 + 0.15*uLayer));
        }` });
    const g = new THREE.PlaneGeometry(extent, extent, 1, 1); g.rotateX(-Math.PI / 2);
    layers.forEach((y, i) => { const m = new THREE.Mesh(g, mat(i)); m.position.set(center.x, y, center.y); m.renderOrder = 5 + i; m.frustumCulled = false; this.group.add(m); });
    this.layers = layers;
  }
  setLight(key) {
    this.uniforms.uLit.value.setRGB(key.cl[0] * 1.05, key.cl[1] * 1.05, key.cl[2] * 1.05);
    this.uniforms.uShade.value.setRGB(key.cs[0] * 1.1 + 0.05, key.cs[1] * 1.1 + 0.05, key.cs[2] * 1.1 + 0.06);
  }
  setDensity(v) { this.uniforms.uOpacity.value = v; this.group.visible = v > 0.01; }
}

/** Soft billboard cloud puffs that drift around the peaks. */
export class Puffs {
  constructor(scene, hm, mist, { spots = [], count = 18, quality }) {
    const geo = new THREE.InstancedBufferGeometry();
    const base = new THREE.PlaneGeometry(1, 1); geo.index = base.index; geo.attributes.position = base.attributes.position; geo.attributes.uv = base.attributes.uv;
    const off = new Float32Array(count * 4), seed = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const s = spots[i % spots.length]; const a = (i * 2.399) % (Math.PI * 2), r = 120 + (i * 37 % 260);
      off[i * 4] = s[0] + Math.cos(a) * r; off[i * 4 + 1] = s[1] + ((i * 53) % 120); off[i * 4 + 2] = s[2] + Math.sin(a) * r; off[i * 4 + 3] = 380 + (i * 71 % 360);
      seed[i] = i * 1.618;
    }
    geo.setAttribute('aOff', new THREE.InstancedBufferAttribute(off, 4)); geo.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seed, 1));
    geo.instanceCount = count;
    const mat = new THREE.ShaderMaterial({ uniforms: mist.uniforms, transparent: true, depthWrite: false,
      vertexShader: `attribute vec4 aOff; attribute float aSeed; varying vec2 vUv; varying vec3 vW; varying float vSeed; uniform float uTime;
        void main(){ vUv = uv; vSeed = aSeed; vec3 c = aOff.xyz + vec3(sin(uTime*0.02 + aSeed)*80.0 + uTime*0.9, sin(uTime*0.03+aSeed*2.0)*12.0, cos(uTime*0.017 + aSeed)*60.0);
          vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]); vec3 up = vec3(0,1,0);
          vec3 w = c + right * position.x * aOff.w + up * position.y * aOff.w * 0.45; vW = w; gl_Position = projectionMatrix * viewMatrix * vec4(w,1.0); }`,
      fragmentShader: `${NOISE}${COMMON} varying vec2 vUv; varying vec3 vW; varying float vSeed;
        void main(){ vec2 q = vUv*2.0-1.0;
          vec2 w = vUv*2.2 + vSeed + vec2(uTime*0.012, 0.0);
          vec2 warp = vec2(dFbm(w + 3.1, 4), dFbm(w + 7.7, 4));
          float n = dFbm(w*1.3 + warp*1.6, 6);
          float r = length(q*vec2(1.0, 1.9));
          float d = smoothstep(0.15, 0.75, n - r*0.55 + 0.12) ;
          d *= smoothstep(1.0, 0.6, r);
          d *= smoothstep(2.0, 45.0, vW.y - groundAt(vW.xz));
          float cd = length(vW - cameraPosition); d *= smoothstep(60.0, 420.0, cd);
          if (d < 0.004) discard;
          float lit = clamp(0.45 + q.y*0.4 + (n-0.5)*0.8, 0.0, 1.0);
          vec3 rd = normalize(vW - cameraPosition); float s = pow(max(dot(rd, uSunDir), 0.0), 4.0);
          vec3 c = mix(uShade, uLit, lit) + uSunHaze * s * 0.7;
          gl_FragColor = vec4(c, d * 0.55 * uOpacity); }` });
    this.mesh = new THREE.Mesh(geo, mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = 9; scene.add(this.mesh);
  }
}
