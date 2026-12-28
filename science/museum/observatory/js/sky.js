// The 3D night sky: air glow, Milky Way, real stars, Moon, planets and constellation lines. Everything sits on a far sphere
// that turns with the real rotation for the chosen place and time. The telescope looks at this same sky.
import * as THREE from '../../../../history/world-explorer/lib/three.module.min.js';
import * as S from './astro.js';
import { FAR, paint, faintGain } from './targets.js';

export const R = 60000; // sphere radius (m); only directions matter
const tex = (loader, url, srgb) => new Promise((ok) => loader.load(url, (t) => { t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 4; ok(t); }, undefined, () => ok(null)));

/** B-V colour index to a gentle display colour. */
export function starColor(bv) {
  const stops = [[-0.3, [0.66, 0.77, 1]], [0, [0.8, 0.88, 1]], [0.4, [1, 0.98, 0.96]], [0.8, [1, 0.9, 0.74]], [1.2, [1, 0.78, 0.55]], [1.7, [1, 0.62, 0.38]]];
  if (bv <= stops[0][0]) return stops[0][1]; for (let i = 1; i < stops.length; i++) if (bv <= stops[i][0]) { const [a, p] = stops[i - 1], [b, q] = stops[i], t = (bv - a) / (b - a); return p.map((v, k) => v + (q[k] - v) * t); }
  return stops.at(-1)[1];
}

const STAR_V = `attribute float mag; attribute vec3 tint; attribute float seed; uniform float uLim; uniform float uPx; uniform float uTime; uniform float uTwinkle; uniform float uGain; varying vec3 vC; varying float vB; varying float vS;
void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vec3 d = normalize(w.xyz - cameraPosition); float alt = max(d.y, 0.0);
  float air = 1.0 / (alt + 0.025 * exp(-11.0 * alt)); float m = mag + 0.12 * (min(air, 30.0) - 1.0);
  float over = uLim - m; vS = 0.0; vB = 0.0; gl_Position = projectionMatrix * viewMatrix * w;
  if (over < -0.4) { gl_PointSize = 0.0; gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
  float b = smoothstep(-0.4, 0.6, over);
  float tw = 1.0 + uTwinkle * 0.34 * sin(uTime * (3.0 + seed * 5.0) + seed * 40.0) * clamp(0.25 + (air - 1.0) * 0.25, 0.0, 1.0);
  float s = 1.5 + 0.75 * pow(max(6.4 - mag, 0.0), 1.12) * 0.62; 
  vS = clamp((2.2 - mag) / 3.4, 0.0, 1.0); gl_PointSize = (s + vS * 7.0) * uPx; vC = tint;
  vB = b * tw * (0.42 + 0.34 * max(0.0, 5.2 - mag)) * uGain; }`;
const STAR_F = `uniform float uDeep; varying vec3 vC; varying float vB; varying float vS; void main(){ vec2 q = gl_PointCoord * 2.0 - 1.0; float r = length(q); if (r > 1.0) discard;
  float core = exp(-r * r * mix(4.5, 34.0, vS)); float halo = vS * 0.10 * pow(1.0 - r, 2.4); float spike = 0.0;
  vec3 c = mix(mix(vC, vC * vC * vC, uDeep), vec3(1.0), core * 0.55 * (1.0 - uDeep)); gl_FragColor = vec4(c * vB * (core + halo + spike), 1.0); }`;

/** Ball material for the Moon: photo colour + real slopes, lit from the true Sun direction. */
const BALL_V = `varying vec2 vUv; varying vec3 vN; varying vec3 vE; varying vec3 vNo; varying vec3 vW; void main(){ vUv = uv; vN = normalize(mat3(modelMatrix) * normal);
  vec3 p = normalize(position); vec3 e = length(p.xz) > 1e-4 ? normalize(vec3(p.z, 0.0, -p.x)) : vec3(1.0,0.0,0.0); vE = normalize(mat3(modelMatrix) * e); vNo = normalize(mat3(modelMatrix) * cross(p, e)); vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
export function moonMaterial() {
  return new THREE.ShaderMaterial({ vertexShader: BALL_V, uniforms: { map: { value: null }, nmap: { value: null }, uSun: { value: new THREE.Vector3(1, 0, 0) }, uGain: { value: 1 }, uRelief: { value: 1 }, uFade: { value: 1 }, uSkyC: { value: new THREE.Color(0) } },
    fragmentShader: `varying vec2 vUv; varying vec3 vN; varying vec3 vE; varying vec3 vNo; varying vec3 vW; uniform sampler2D map; uniform sampler2D nmap; uniform vec3 uSun; uniform float uGain; uniform float uRelief; uniform float uFade; uniform vec3 uSkyC;
    void main(){ vec3 N = normalize(vN); vec3 t = texture2D(nmap, vUv).xyz * 2.0 - 1.0; vec3 n = normalize(vE * t.x * uRelief + vNo * t.y * uRelief + N * t.z);
      float g = dot(N, uSun), l = max(dot(n, uSun), 0.0) * smoothstep(-0.02, 0.03, g); vec3 V = normalize(cameraPosition - vW); float mu = max(dot(N, V), 0.05);
      float ls = l * 2.0 / (max(g, 0.0) + mu + 0.12); // the full Moon looks flat, not shaded like a ball
      vec3 c = texture2D(map, vUv).rgb; c = pow(c, vec3(1.15)) * mix(l * 1.5, ls, 0.75); c += texture2D(map, vUv).rgb * vec3(0.5,0.62,0.85) * 0.006;
      gl_FragColor = vec4(c * uGain * uFade + uSkyC, 1.0); }` });
}
const NOISE = `float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); } float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); } float fb(vec2 p){ float a=0.5,s=0.0; for(int i=0;i<5;i++){ s+=a*vn(p); p=p*2.03+17.0; a*=0.5; } return s; }`;
/** Drawn (not photographed) cloud bands for Jupiter and Saturn. */
export function bandedMaterial(kind) {
  return new THREE.ShaderMaterial({ vertexShader: BALL_V, uniforms: { uSun: { value: new THREE.Vector3(1, 0, 0) }, uGain: { value: 1 }, uPole: { value: new THREE.Vector3(0, 1, 0) }, uC: { value: new THREE.Vector3() }, uRad: { value: 1 } },
    fragmentShader: `varying vec2 vUv; varying vec3 vN; varying vec3 vW; uniform vec3 uSun; uniform float uGain; uniform vec3 uPole; uniform vec3 uC; uniform float uRad; ${NOISE}
    void main(){ float lat = (vUv.y - 0.5) * 180.0; float w = (fb(vec2(vUv.x * 40.0, lat * 0.35)) - 0.5); vec3 c;
      ${kind === 'Jupiter' ? `float L = lat + w * 4.0; vec3 zone = vec3(0.93,0.87,0.76), belt = vec3(0.66,0.45,0.30), pole = vec3(0.62,0.57,0.52);
        float b = smoothstep(5.0,8.0,L)*(1.0-smoothstep(16.0,20.0,L)) + smoothstep(-21.0,-17.0,L)*(1.0-smoothstep(-9.0,-6.0,L)) + 0.45*smoothstep(25.0,27.0,L)*(1.0-smoothstep(29.0,32.0,L)) + 0.45*smoothstep(-34.0,-31.0,L)*(1.0-smoothstep(-28.0,-26.0,L));
        c = mix(zone, belt, clamp(b,0.0,1.0) * (0.75 + w)); c = mix(c, pole, smoothstep(38.0,62.0,abs(lat)));
        vec2 g = vec2((fract(vUv.x - 0.32 + 0.5) - 0.5) * 360.0 / 9.0, (lat + 22.0) / 5.5); c = mix(c, vec3(0.76,0.38,0.24), 0.85 * (1.0 - smoothstep(0.7, 1.05, length(g))));`
      : `float L = lat + w * 1.4; c = mix(vec3(0.90,0.80,0.60), vec3(0.78,0.66,0.46), 0.5 + 0.5 * sin(L * 0.34)); c = mix(c, vec3(0.95,0.88,0.72), exp(-L*L/90.0)); c = mix(c, vec3(0.66,0.62,0.50), smoothstep(52.0,80.0,abs(lat)));`}
      vec3 N = normalize(vN), V = normalize(cameraPosition - vW); float l = max(dot(N, uSun), 0.0); float limb = pow(max(dot(N, V), 0.0), 0.45);
      ${kind === 'Saturn' ? `// thin shadow of the rings on the globe
        vec3 p = (vW - uC) / uRad; float d = dot(uSun, uPole); if (abs(d) > 1e-3) { float t = -dot(p, uPole) / d; if (t > 0.0) { float r = length(p + uSun * t); l *= 1.0 - 0.6 * smoothstep(1.24,1.5,r) * (1.0 - smoothstep(2.2,2.27,r)); } }` : ''}
      gl_FragColor = vec4(c * l * limb * uGain, 1.0); }` });
}
/** Drawn Mars: orange dust, a few soft dark areas, a pale cap at the north pole. */
function marsMaterial() {
  return new THREE.ShaderMaterial({ vertexShader: BALL_V, uniforms: { uSun: { value: new THREE.Vector3(1, 0, 0) }, uGain: { value: 1 } },
    fragmentShader: `varying vec2 vUv; varying vec3 vN; uniform vec3 uSun; uniform float uGain; ${NOISE}
    void main(){ float lat = (vUv.y - 0.5) * 180.0, w = fb(vec2(sin(vUv.x * 6.2832) * 2.4 + 5.0, cos(vUv.x * 6.2832) * 2.4 + lat * 0.05)); vec3 c = mix(vec3(0.60,0.20,0.065), vec3(0.20,0.075,0.04), smoothstep(0.50, 0.64, w + 0.10 * exp(-pow((lat + 22.0) / 20.0, 2.0)))); c = mix(c, vec3(0.75,0.72,0.68), smoothstep(66.0, 74.0, lat + (w - 0.5) * 12.0));
      gl_FragColor = vec4(c * max(dot(normalize(vN), uSun), 0.0) * uGain, 1.0); }` });
}
function ringMaterial() {
  return new THREE.ShaderMaterial({ transparent: true, side: THREE.DoubleSide, depthWrite: false, uniforms: { uSun: { value: new THREE.Vector3(1, 0, 0) }, uGain: { value: 1 }, uC: { value: new THREE.Vector3() }, uRad: { value: 1 } },
    vertexShader: `varying vec3 vP; varying vec3 vW; void main(){ vP = position; vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `varying vec3 vP; varying vec3 vW; uniform vec3 uSun; uniform float uGain; uniform vec3 uC; uniform float uRad; ${NOISE}
    void main(){ float r = length(vP.xy); // Saturn radii: C 1.24-1.53, B 1.53-1.95, Cassini gap 1.95-2.03, A 2.03-2.27
      float a = 0.0; a += 0.22 * smoothstep(1.235,1.26,r) * (1.0 - smoothstep(1.51,1.53,r)); a += 0.96 * smoothstep(1.51,1.56,r) * (1.0 - smoothstep(1.945,1.955,r)); a += 0.72 * smoothstep(2.02,2.03,r) * (1.0 - smoothstep(2.262,2.27,r)); a += 0.05 * step(1.95,r) * step(r,2.03);
      float g = 0.82 + 0.3 * (vn(vec2(r * 60.0, 1.0)) - 0.5) + 0.18 * (vn(vec2(r * 210.0, 4.0)) - 0.5); vec3 p = (vW - uC) / uRad; float along = dot(p, uSun); vec3 q = p - uSun * along; float sh = along < 0.0 ? smoothstep(0.93, 1.0, length(q)) : 1.0;
      gl_FragColor = vec4(vec3(0.90,0.82,0.67) * g * uGain * mix(0.03, 1.0, sh), a); }` });
}

export class Sky3D {
  constructor(data, { quality = 'high' } = {}) {
    this.data = data; this.quality = quality; this.group = new THREE.Group(); this.eq = new THREE.Group(); this.eq.matrixAutoUpdate = false; this.group.add(this.eq);
    this.byHip = new Map(data.stars.map(s => [s[0], s])); this.vec = new Map(data.stars.map(s => [s[0], S.raDecVec(s[1], s[2])]));
    this.M = [[1, 0, 0], [0, 1, 0], [0, 0, 1]]; this.city = 0; this.bodies = {}; this.date = new Date(); this.place = S.PLACES[0];
    // air: one big ball coloured by the Sun's height, moonlight and city glow
    this.air = new THREE.Mesh(new THREE.SphereGeometry(R * 1.1, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, uniforms: { uSun: { value: new THREE.Vector3(0, -1, 0) }, uMoon: { value: new THREE.Vector3(0, -1, 0) }, uMoonB: { value: 0 }, uCity: { value: 0 }, uGain: { value: 1 } },
      vertexShader: `varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: `varying vec3 vD; uniform vec3 uSun; uniform vec3 uMoon; uniform float uMoonB; uniform float uCity; uniform float uGain;
      void main(){ vec3 d = normalize(vD); float h = max(d.y, 0.0), s = uSun.y; float low = exp(-h * 5.0), hz = exp(-h * 14.0);
        vec3 c = mix(vec3(0.0045,0.0075,0.017), vec3(0.010,0.016,0.030), low); c += vec3(0.006,0.010,0.009) * hz; 
        float day = smoothstep(-0.10, 0.22, s), tw = smoothstep(-0.32, -0.02, s); float to = max(dot(normalize(vec3(d.x,0.0,d.z)+1e-5), normalize(vec3(uSun.x,0.0,uSun.z)+1e-5)), -0.2) * 0.5 + 0.5;
        c += tw * (1.0 - day) * (vec3(0.05,0.10,0.24) * (0.35 + 0.65 * low) + hz * to * to * vec3(1.1,0.42,0.13) * 0.9 + low * to * vec3(0.30,0.14,0.13));
        c += day * mix(vec3(0.10,0.27,0.72), vec3(0.62,0.80,1.0), pow(low, 1.4)) * (0.6 + 0.6 * max(s, 0.0)) ; c += day * pow(max(dot(d,uSun),0.0), 90.0) * vec3(1.0,0.85,0.6);
        float md = max(dot(d,uMoon),0.0); c += uMoonB * (vec3(0.012,0.020,0.040) + pow(md, 18.0) * vec3(0.03,0.035,0.045) + pow(md, 900.0) * vec3(0.12));
        c += uCity * (vec3(0.040,0.034,0.030) + low * vec3(0.24,0.15,0.075) + hz * vec3(0.22,0.12,0.05));
        gl_FragColor = vec4(c * uGain, 1.0); }` }));
    this.air.renderOrder = -10; this.group.add(this.air);
    // stars
    const n = data.stars.length, pos = new Float32Array(n * 3), mag = new Float32Array(n), tint = new Float32Array(n * 3), seed = new Float32Array(n);
    data.stars.forEach((s, i) => { const v = this.vec.get(s[0]); pos.set(v.map(q => q * R), i * 3); mag[i] = s[3]; tint.set(starColor(s[4]), i * 3); seed[i] = (i * 0.618034) % 1; });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('mag', new THREE.BufferAttribute(mag, 1)); g.setAttribute('tint', new THREE.BufferAttribute(tint, 3)); g.setAttribute('seed', new THREE.BufferAttribute(seed, 1));
    this.starMat = new THREE.ShaderMaterial({ vertexShader: STAR_V, fragmentShader: STAR_F, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: true, transparent: true, uniforms: { uLim: { value: 6 }, uPx: { value: 1 }, uTime: { value: 0 }, uTwinkle: { value: 1 }, uGain: { value: 1 }, uDeep: { value: 0 } } });
    this.stars = new THREE.Points(g, this.starMat); this.stars.frustumCulled = false; this.stars.renderOrder = -7; this.eq.add(this.stars);
    // planets as points
    const pg = new THREE.BufferGeometry(); const m = S.PLANETS.length; pg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(m * 3), 3)); pg.setAttribute('mag', new THREE.BufferAttribute(new Float32Array(m), 1)); pg.setAttribute('seed', new THREE.BufferAttribute(new Float32Array(m), 1));
    pg.setAttribute('tint', new THREE.BufferAttribute(new Float32Array([[.9, .86, .8], [1, .97, .9], [1, .62, .42], [1, .94, .82], [1, .9, .7]].flat()), 3)); this.planetMat = this.starMat.clone(); this.planetMat.uniforms.uTwinkle.value = 0; this.planetPts = new THREE.Points(pg, this.planetMat); this.planetPts.frustumCulled = false; this.planetPts.renderOrder = -6; this.eq.add(this.planetPts);
    // Milky Way (NASA Deep Star Maps 2020)
    const mw = new THREE.BufferGeometry(), P = [], U = [], I = [], nx = 96, ny = 48; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const u = i / nx, v = j / ny, q = S.raDecVec((0.5 - u) * 360, (0.5 - v) * 180); P.push(q[0] * R * 1.05, q[1] * R * 1.05, q[2] * R * 1.05); U.push(u, 1 - v); }
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + nx + 1; I.push(a, b, a + 1, b, b + 1, a + 1); }
    mw.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); mw.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); mw.setIndex(I);
    this.mwMat = new THREE.ShaderMaterial({ side: THREE.DoubleSide, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, uniforms: { map: { value: null }, uGain: { value: 0 } },
      vertexShader: `varying vec2 vUv; varying float vA; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position,1.0); vA = normalize(w.xyz - cameraPosition).y; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: `varying vec2 vUv; varying float vA; uniform sampler2D map; uniform float uGain; void main(){ vec3 s = texture2D(map, vUv, 2.6).rgb, f = texture2D(map, vUv, 0.6).rgb; vec3 c = max(s * 0.8 + f * 0.2 - 0.022, 0.0); float l = dot(c, vec3(0.3,0.5,0.2)); c = l * mix(vec3(0.80,0.90,1.14), c / max(l, 1e-4), 1.25); c = max(c, 0.0) * (0.55 + 2.6 * l); c /= 1.0 + 2.4 * dot(c, vec3(0.4)); gl_FragColor = vec4(c * uGain * smoothstep(0.0, 0.35, vA), 1.0); }` });
    this.mw = new THREE.Mesh(mw, this.mwMat); this.mw.frustumCulled = false; this.mw.renderOrder = -9; this.eq.add(this.mw);
    // constellation lines: thin ribbons that keep the same width on screen
    this.lineMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uRes: { value: new THREE.Vector2(1, 1) }, uW: { value: 1.6 }, uPick: { value: -1 }, uShow: { value: 0 } },
      vertexShader: `attribute vec3 other; attribute vec2 se; attribute float con; uniform vec2 uRes; uniform float uW; uniform float uPick; uniform float uShow; varying float vO; varying float vA;
        void main(){ vec3 a = position, b = other; float L = length(a - b); vec3 p = a + (b - a) * min(0.2, ${(R * 0.0095).toFixed(1)} / L); vec4 w = modelMatrix * vec4(p,1.0); vA = normalize(w.xyz - cameraPosition).y; vec4 c = projectionMatrix * viewMatrix * w, d = projectionMatrix * modelViewMatrix * vec4(mix(a,b,0.6),1.0);
          float on = abs(con - uPick) < 0.5 ? 1.0 : 0.0; vO = on > 0.5 ? 0.95 : uShow * 0.42; vec2 dir = normalize((d.xy / d.w - c.xy / c.w) * uRes + 1e-6) * se.y; vec2 nrm = vec2(-dir.y, dir.x) * se.x; c.xy += nrm * uW * (1.0 + on * 0.7) / uRes * c.w; gl_Position = (vO < 0.01 || c.w < 0.0) ? vec4(2.0,2.0,2.0,1.0) : c; }`,
      fragmentShader: `varying float vO; varying float vA; void main(){ gl_FragColor = vec4(vec3(0.34,0.56,1.0) * vO * smoothstep(-0.02,0.04,vA), 1.0); }` });
    const lp = [], lo = [], ls = [], lc = [], li = []; data.constellations.forEach((c, k) => c.lines.forEach(seg => { for (let i = 1; i < seg.length; i++) { const a = this.vec.get(seg[i - 1]), b = this.vec.get(seg[i]); const o = lp.length / 3; for (const [p, q, e] of [[a, b, 1], [b, a, -1]]) for (const s of [-1, 1]) { lp.push(...p.map(x => x * R * 0.99)); lo.push(...q.map(x => x * R * 0.99)); ls.push(s, e); lc.push(k); } li.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); } }));
    const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3)); lg.setAttribute('other', new THREE.Float32BufferAttribute(lo, 3)); lg.setAttribute('se', new THREE.Float32BufferAttribute(ls, 2)); lg.setAttribute('con', new THREE.Float32BufferAttribute(lc, 1)); lg.setIndex(li);
    this.lines = new THREE.Mesh(lg, this.lineMat); this.lines.frustumCulled = false; this.lines.renderOrder = -8; this.eq.add(this.lines);
    // Moon, Jupiter and Saturn as real balls at their true size on the sky
    this.balls = {}; const ball = (name, mat, seg) => { const b = new THREE.Mesh(new THREE.SphereGeometry(1, seg, seg / 2), mat); b.matrixAutoUpdate = false; b.frustumCulled = false; b.renderOrder = -5; b.visible = false; this.eq.add(b); this.balls[name] = b; return b; };
    this.moonMat = moonMaterial(); Object.assign(this.moonMat, { transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }); ball('Moon', this.moonMat, 96); ball('Jupiter', bandedMaterial('Jupiter'), 64); ball('Saturn', bandedMaterial('Saturn'), 64);
    const mk = (c) => new THREE.ShaderMaterial({ vertexShader: BALL_V, uniforms: { uSun: { value: new THREE.Vector3(1, 0, 0) }, uGain: { value: 1 }, c: { value: new THREE.Color(c) } }, fragmentShader: `varying vec3 vN; uniform vec3 uSun; uniform float uGain; uniform vec3 c; void main(){ gl_FragColor = vec4(c * max(dot(normalize(vN), uSun), 0.0) * uGain, 1.0); }` });
    ball('Venus', mk(0xfff4d8), 48); ball('Mars', marsMaterial(), 48);
    this.ring = new THREE.Mesh(new THREE.RingGeometry(1.2, 2.3, 160, 1), ringMaterial()); this.ring.matrixAutoUpdate = false; this.ring.frustumCulled = false; this.ring.renderOrder = -4; this.eq.add(this.ring);
    const jg = new THREE.BufferGeometry(); jg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(12), 3)); this.jm = new THREE.Points(jg, new THREE.PointsMaterial({ color: 0xffffff, size: 3, sizeAttenuation: false, depthWrite: false, transparent: true })); this.jm.frustumCulled = false; this.jm.renderOrder = -4; this.eq.add(this.jm);
    // faint clouds and galaxies: drawn views at their true place and size, only for the telescope
    this.far = new THREE.Group(); this.far.visible = false; this.eq.add(this.far);
    for (const t of FAR) { const k = R * 0.96, r = Math.tan(t.size / 2 * Math.PI / 180) * k, a = t.ra * Math.PI / 180, d = t.dec * Math.PI / 180, W = [Math.sin(a), -Math.cos(a), 0], N = [-Math.sin(d) * Math.cos(a), -Math.sin(d) * Math.sin(a), Math.cos(d)]; const tx = new THREE.CanvasTexture(paint(t.id)); tx.colorSpace = THREE.SRGBColorSpace;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ map: tx, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })); m.matrixAutoUpdate = false; m.frustumCulled = false; m.renderOrder = -7; m.matrix.set(W[0] * r, N[0] * r, t.v[0], t.v[0] * k, W[1] * r, N[1] * r, t.v[1], t.v[1] * k, W[2] * r, N[2] * r, t.v[2], t.v[2] * k, 0, 0, 0, 1); this.far.add(m); }
  }
  async load(level) {
    const L = new THREE.TextureLoader(), hi = level === 'high', a = 'assets/'; const [mw, mc, mn] = await Promise.all([tex(L, a + (hi ? 'milkyway-4k.jpg' : 'milkyway-2k.jpg'), true), tex(L, a + 'moon-color-2k.jpg', true), tex(L, a + 'moon-normal-2k.jpg', false)]);
    this.mwMat.uniforms.map.value = mw; this.moonMat.uniforms.map.value = mc; this.moonMat.uniforms.nmap.value = mn;
  }
  async sharpMoon() { if (this.sharp || this.quality === 'low') return; this.sharp = true; const L = new THREE.TextureLoader(); const [c, n] = await Promise.all([tex(L, 'assets/moon-color-4k.jpg', true), tex(L, 'assets/moon-normal-4k.jpg', false)]); if (c && n) { const o = this.moonMat.uniforms; o.map.value.dispose(); o.nmap.value.dispose(); c.anisotropy = 8; o.map.value = c; o.nmap.value = n; } }
  /** Turn the sky for a moment and place. */
  set(date, place, city = this.city) {
    this.date = date; this.place = place; this.city = city; const M = this.M = S.skyMatrix(date, place); this.eq.matrix.set(...M[0], 0, ...M[1], 0, ...M[2], 0, 0, 0, 0, 1); this.eq.matrixWorldNeedsUpdate = true;
    for (const b of S.BODIES) this.bodies[b] = S.body(b, date, place);
    const w = (v) => new THREE.Vector3(...S.mul(M, v)); const sun = w(this.bodies.Sun.dir), moon = w(this.bodies.Moon.dir); this.sun = sun; this.moonDir = moon; const sa = Math.asin(sun.y) / Math.PI * 180, ma = Math.asin(moon.y) / Math.PI * 180; this.sunAlt = sa; this.moonAlt = ma;
    this.limit = S.faintest({ sun: sa, moonAlt: ma, moonLit: this.bodies.Moon.lit, city }); const u = this.air.material.uniforms; u.uSun.value.copy(sun); u.uMoon.value.copy(moon); this.moonB = ma > 0 ? Math.pow(this.bodies.Moon.lit, 1.5) * Math.min(1, ma / 25) : 0; u.uMoonB.value = this.moonB; u.uCity.value = city;
    this.starMat.uniforms.uLim.value = this.planetMat.uniforms.uLim.value = this.limit; this.mwMat.uniforms.uGain.value = 0.62 * Math.max(0, Math.min(1, (this.limit - 3.9) / 2.1));
    S.PLANETS.forEach((p, i) => { const b = this.bodies[p]; this.planetPts.geometry.attributes.position.setXYZ(i, ...b.dir.map(q => q * R)); this.planetPts.geometry.attributes.mag.setX(i, b.mag); }); this.planetPts.geometry.attributes.position.needsUpdate = this.planetPts.geometry.attributes.mag.needsUpdate = true;
    const basis = new THREE.Matrix4(); for (const [n, mesh] of Object.entries(this.balls)) { const b = this.bodies[n], k = R * 0.97, r = Math.tan(b.radiusDeg * Math.PI / 180) * k, c = b.dir.map(q => q * k);
      // three.js spheres: +y is the pole; longitude 0 faces +x with longitude growing toward -z
      const X = b.axes.x, Y = b.axes.z, Z = b.axes.y.map(q => -q); basis.set(X[0] * r, Y[0] * r * b.flat, Z[0] * r, c[0], X[1] * r, Y[1] * r * b.flat, Z[1] * r, c[1], X[2] * r, Y[2] * r * b.flat, Z[2] * r, c[2], 0, 0, 0, 1); mesh.matrix.copy(basis); mesh.matrixWorldNeedsUpdate = true;
      const mu = mesh.material.uniforms; mu.uSun.value.copy(w(b.toSun)); if (mu.uPole) { mu.uPole.value.copy(w(Y)); mu.uC.value.copy(w(c)); mu.uRad.value = r; }
      if (n === 'Saturn') { const Q = b.axes.y; this.ring.matrix.set(X[0] * r, Q[0] * r, Y[0] * r, c[0], X[1] * r, Q[1] * r, Y[1] * r, c[1], X[2] * r, Q[2] * r, Y[2] * r, c[2], 0, 0, 0, 1); this.ring.matrixWorldNeedsUpdate = true; const ru = this.ring.material.uniforms; ru.uSun.value.copy(w(b.toSun)); ru.uC.value.copy(w(c)); ru.uRad.value = r; }
      if (n === 'Jupiter') S.jupiterMoons(date).forEach((m, i) => this.jm.geometry.attributes.position.setXYZ(i, ...c.map((q, j) => q + m.off[j] * r))); }
    this.jm.geometry.attributes.position.needsUpdate = true;
  }
  dirOf(v) { return new THREE.Vector3(...S.mul(this.M, v)); }
  /** scope = looking through the telescope (balls instead of dots, brighter faint stars) */
  frame({ camera, time, still, px, w, h, scope = false, finder = false, fov = 60, gain = 1 }) {
    this.group.position.copy(camera.position); const s = this.starMat.uniforms, p = this.planetMat.uniforms; s.uTime.value = time; s.uTwinkle.value = still ? 0 : 1; s.uPx.value = p.uPx.value = px * (scope ? 3.4 : THREE.MathUtils.clamp(Math.pow(60 / fov, 0.3), 0.8, 1.7)); s.uGain.value = p.uGain.value = gain; this.lineMat.uniforms.uRes.value.set(w, h); this.lineMat.uniforms.uW.value = 1.25 * px;
    s.uLim.value = p.uLim.value = this.limit + (scope ? 3 : 0); const near = scope || fov < 12; this.planetPts.visible = !near || finder; s.uDeep.value = scope ? 0.85 : 0; for (const n in this.balls) this.balls[n].visible = n === 'Moon' || near; this.ring.visible = this.jm.visible = near; this.mw.visible = !near; const fg = faintGain(this.limit); this.far.visible = near && fg > 0; for (const m of this.far.children) m.material.color.setScalar(fg * (scope ? 1 : 0.8)); this.moonMat.uniforms.uRelief.value = scope ? 1.35 : 1;
    const day = THREE.MathUtils.smoothstep(this.sunAlt, -8, 6); this.moonMat.uniforms.uGain.value = scope ? 0.95 : THREE.MathUtils.lerp(1.9, 0.85, day); this.moonMat.uniforms.uSkyC.value.setRGB(0, 0, 0); for (const n in this.balls) if (n !== 'Moon') this.balls[n].material.uniforms.uGain.value = 1; this.ring.material.uniforms.uGain.value = 0.95; this.air.material.uniforms.uGain.value = scope ? 0.35 : 1; this.lines.visible = !scope && (this.lineMat.uniforms.uShow.value > 0 || this.lineMat.uniforms.uPick.value >= 0);
  }
}
