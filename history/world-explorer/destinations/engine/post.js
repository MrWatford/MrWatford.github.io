// HDR pipeline: scene -> half-float target -> (optional) bloom mip chain -> ACES + sRGB + grade + vignette.
import * as THREE from '../../lib/three.module.min.js';
import { TONEMAP } from './shaders.js?v=56';

const QUAD_V = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

export class Post {
  constructor(renderer, { bloom = true, msaa = 0, ao = false } = {}) {
    this.renderer = renderer; this.bloomOn = bloom;
    const type = THREE.HalfFloatType;
    this.rt = new THREE.WebGLRenderTarget(4, 4, { type, samples: msaa, depthBuffer: true });
    this.aoOn = ao;
    if (ao) { this.rt.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType); this.aoRT = new THREE.WebGLRenderTarget(4, 4, { type, depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); }
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.quad.frustumCulled = false;
    this.qscene = new THREE.Scene(); this.qscene.add(this.quad);
    this.mips = [];
    this.prefilter = new THREE.ShaderMaterial({ vertexShader: QUAD_V, uniforms: { tSrc: { value: null }, uThresh: { value: 1.0 }, uTexel: { value: new THREE.Vector2() } },
      fragmentShader: `varying vec2 vUv; uniform sampler2D tSrc; uniform float uThresh; uniform vec2 uTexel;
        void main(){ vec3 c = texture2D(tSrc, vUv + uTexel*vec2(-1,-1)).rgb + texture2D(tSrc, vUv + uTexel*vec2(1,-1)).rgb + texture2D(tSrc, vUv + uTexel*vec2(-1,1)).rgb + texture2D(tSrc, vUv + uTexel*vec2(1,1)).rgb; c *= 0.25;
          float br = max(c.r, max(c.g, c.b)); float k = smoothstep(uThresh, uThresh*2.5, br); gl_FragColor = vec4(min(c * k, vec3(40.0)), 1.0); }`, depthTest: false, depthWrite: false });
    this.down = new THREE.ShaderMaterial({ vertexShader: QUAD_V, uniforms: { tSrc: { value: null }, uTexel: { value: new THREE.Vector2() } },
      fragmentShader: `varying vec2 vUv; uniform sampler2D tSrc; uniform vec2 uTexel;
        void main(){ vec3 c = texture2D(tSrc, vUv).rgb*4.0; c += texture2D(tSrc, vUv + uTexel*vec2(-1,-1)).rgb; c += texture2D(tSrc, vUv + uTexel*vec2(1,-1)).rgb; c += texture2D(tSrc, vUv + uTexel*vec2(-1,1)).rgb; c += texture2D(tSrc, vUv + uTexel*vec2(1,1)).rgb; gl_FragColor = vec4(c/8.0, 1.0); }`, depthTest: false, depthWrite: false });
    this.up = new THREE.ShaderMaterial({ vertexShader: QUAD_V, uniforms: { tSrc: { value: null }, uTexel: { value: new THREE.Vector2() } },
      fragmentShader: `varying vec2 vUv; uniform sampler2D tSrc; uniform vec2 uTexel;
        void main(){ vec3 c = vec3(0); c += texture2D(tSrc, vUv + uTexel*vec2(-2,0)).rgb; c += texture2D(tSrc, vUv + uTexel*vec2(2,0)).rgb; c += texture2D(tSrc, vUv + uTexel*vec2(0,-2)).rgb; c += texture2D(tSrc, vUv + uTexel*vec2(0,2)).rgb;
          c += texture2D(tSrc, vUv + uTexel*vec2(-1,-1)).rgb*2.0; c += texture2D(tSrc, vUv + uTexel*vec2(1,-1)).rgb*2.0; c += texture2D(tSrc, vUv + uTexel*vec2(-1,1)).rgb*2.0; c += texture2D(tSrc, vUv + uTexel*vec2(1,1)).rgb*2.0; gl_FragColor = vec4(c/12.0, 1.0); }`,
      blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false, transparent: true });
    // Contact shadows (screen-space ambient occlusion): darkens corners and wall feet within about 2.5 m, half resolution
    this.aoMat = new THREE.ShaderMaterial({ vertexShader: QUAD_V, uniforms: { tDepth: { value: null }, uInv: { value: new THREE.Matrix4() }, uProj: { value: new THREE.Matrix4() }, uTexel: { value: new THREE.Vector2() } },
      fragmentShader: `varying vec2 vUv; uniform sampler2D tDepth; uniform mat4 uInv; uniform mat4 uProj; uniform vec2 uTexel;
        vec3 vp(vec2 uv){ vec4 p = uInv * vec4(uv*2.0-1.0, texture2D(tDepth, uv).r*2.0-1.0, 1.0); return p.xyz / p.w; }
        void main(){ vec3 P = vp(vUv); float z = -P.z; if (z > 900.0) { gl_FragColor = vec4(1.0, z, 0.0, 1.0); return; }
          vec3 r = vp(vUv + vec2(uTexel.x,0.0)) - P, l = P - vp(vUv - vec2(uTexel.x,0.0)), u = vp(vUv + vec2(0.0,uTexel.y)) - P, d = P - vp(vUv - vec2(0.0,uTexel.y));
          vec3 N = normalize(cross(abs(r.z) < abs(l.z) ? r : l, abs(u.z) < abs(d.z) ? u : d));
          float R = 2.5; vec2 sr = vec2(uProj[0][0], uProj[1][1]) * 0.5 * R / z; sr *= min(1.0, 0.12 / sr.y);
          float a0 = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 6.2831853, occ = 0.0;
          for (int i = 0; i < 12; i++) { float f = (float(i) + 0.5) / 12.0, a = a0 + float(i) * 2.399963;
            vec3 v = vp(vUv + vec2(cos(a), sin(a)) * sr * sqrt(f)) - P; float L = length(v);
            occ += max(0.0, dot(v / max(L, 1e-3), N) - 0.12) * smoothstep(R * 1.6, R * 0.4, L); }
          float ao = clamp(1.0 - occ / 12.0 * 2.4, 0.0, 1.0);
          gl_FragColor = vec4(mix(ao, 1.0, smoothstep(350.0, 900.0, z)), z, 0.0, 1.0); }`, depthTest: false, depthWrite: false });
    this.final = new THREE.ShaderMaterial({ vertexShader: QUAD_V,
      uniforms: { tScene: { value: null }, tBloom: { value: null }, uBloom: { value: 0.0 }, uExposure: { value: 1 }, uVignette: { value: 0.32 }, uSat: { value: 1.14 }, uTime: { value: 0 }, uLift: { value: new THREE.Vector3(0, 0, 0) }, tAO: { value: null }, uAO: { value: 0 }, uAOTexel: { value: new THREE.Vector2() } },
      fragmentShader: `varying vec2 vUv; uniform sampler2D tScene; uniform sampler2D tBloom; uniform float uBloom; uniform float uExposure; uniform float uVignette; uniform float uSat; uniform float uTime; uniform vec3 uLift; uniform sampler2D tAO; uniform float uAO; uniform vec2 uAOTexel;
        ${TONEMAP}
        void main(){ vec3 c = texture2D(tScene, vUv).rgb;
          if (uAO > 0.0) { float z0 = texture2D(tAO, vUv).g, s = 0.0, w = 0.0;
            for (int y = -1; y <= 2; y++) for (int x = -1; x <= 2; x++) { vec2 q = texture2D(tAO, vUv + (vec2(x, y) - 0.5) * uAOTexel).rg; float k = max(0.001, 1.0 - abs(q.g - z0) / (0.6 + z0 * 0.02)); s += q.r * k; w += k; }
            c *= mix(1.0, s / w, uAO); }
          if (uBloom > 0.0) c += texture2D(tBloom, vUv).rgb * uBloom;
          c *= uExposure; c = acesFilmic(c);
          float l = dot(c, vec3(0.2126,0.7152,0.0722)); c = mix(vec3(l), c, uSat); c += uLift * (1.0 - c);
          vec2 q = vUv - 0.5; c *= 1.0 - uVignette * smoothstep(0.25, 0.85, dot(q,q)*2.2);
          c = toSRGB(clamp(c,0.0,1.0));
          c += (fract(sin(dot(gl_FragCoord.xy + uTime, vec2(12.9898,78.233))) * 43758.5453) - 0.5) / 255.0;
          gl_FragColor = vec4(c, 1.0); }`, depthTest: false, depthWrite: false });
    this.final.toneMapped = false;
  }
  setSize(w, h) {
    this.w = w; this.h = h; this.rt.setSize(w, h); if (this.aoOn) this.aoRT.setSize(Math.max(1, w >> 1), Math.max(1, h >> 1));
    this.mips.forEach(m => m.dispose()); this.mips = [];
    if (!this.bloomOn) return;
    let mw = Math.max(1, w >> 1), mh = Math.max(1, h >> 1);
    for (let i = 0; i < 5; i++) { this.mips.push(new THREE.WebGLRenderTarget(mw, mh, { type: THREE.HalfFloatType, depthBuffer: false })); mw = Math.max(1, mw >> 1); mh = Math.max(1, mh >> 1); }
  }
  pass(mat, target) { this.quad.material = mat; this.renderer.setRenderTarget(target); this.renderer.render(this.qscene, this.cam); }
  render(scene, camera, { exposure = 1, bloom = 0.12, threshold = 1.2, time = 0 } = {}) {
    const r = this.renderer;
    r.setRenderTarget(this.rt); r.render(scene, camera);
    const f = this.final.uniforms; f.tScene.value = this.rt.texture; f.uExposure.value = exposure; f.uTime.value = time % 100;
    if (this.aoOn) { const a = this.aoMat.uniforms; a.tDepth.value = this.rt.depthTexture; a.uInv.value.copy(camera.projectionMatrixInverse); a.uProj.value.copy(camera.projectionMatrix); a.uTexel.value.set(1 / this.aoRT.width, 1 / this.aoRT.height); this.pass(this.aoMat, this.aoRT); f.tAO.value = this.aoRT.texture; f.uAOTexel.value.copy(a.uTexel.value); f.uAO.value = 0.9; }
    if (this.bloomOn && this.mips.length) {
      const m = this.mips;
      this.prefilter.uniforms.tSrc.value = this.rt.texture; this.prefilter.uniforms.uThresh.value = threshold; this.prefilter.uniforms.uTexel.value.set(1 / this.w, 1 / this.h);
      this.pass(this.prefilter, m[0]);
      for (let i = 1; i < m.length; i++) { this.down.uniforms.tSrc.value = m[i - 1].texture; this.down.uniforms.uTexel.value.set(1 / m[i - 1].width, 1 / m[i - 1].height); this.pass(this.down, m[i]); }
      r.autoClear = false;
      for (let i = m.length - 1; i > 0; i--) { this.up.uniforms.tSrc.value = m[i].texture; this.up.uniforms.uTexel.value.set(1 / m[i].width, 1 / m[i].height); this.pass(this.up, m[i - 1]); }
      r.autoClear = true;
      f.tBloom.value = m[0].texture; f.uBloom.value = bloom;
    } else f.uBloom.value = 0;
    this.pass(this.final, null);
  }
}
