// Apex Kart Racing — the world around the karts: sky, land, road surface, walls, and each track's
// buildings, crowds and trees. Everything is generated from the track data in track.js, so the road you
// see is exactly the road the physics drives on.
import * as THREE from "../lib/three.module.min.js";
import * as TX from "./textures.js";

const V3 = THREE.Vector3;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

// time uniform shared by everything that moves in a shader (crowd, flags, pads)
export const TIME = { value: 0 };

// ================================================================ sky + light
export const SKIES = {
  day: { top: 0x2f6fd8, hor: 0xbfdcf5, bot: 0x8aa6c0, sun: [0.45, 0.62, -0.64], sunCol: 0xfff1d8, sunI: 4.3, hemiSky: 0xc8e0ff, hemiGround: 0x6a7a50, hemiI: 1.45, fog: 0xc4dbee, exposure: 1.18, clouds: 0.55 },
  morning: { top: 0x4a86d8, hor: 0xffd8b0, bot: 0x9aa8b8, sun: [-0.7, 0.32, 0.6], sunCol: 0xffe0b8, sunI: 3.8, hemiSky: 0xd8e4ff, hemiGround: 0x6a6a50, hemiI: 1.3, fog: 0xe8d8c8, exposure: 1.15, clouds: 0.45 },
  sunset: { top: 0x2a3878, hor: 0xffa060, bot: 0x6a4a50, sun: [0.8, 0.12, -0.58], sunCol: 0xffb070, sunI: 3.2, hemiSky: 0xffc8a0, hemiGround: 0x4a3a38, hemiI: 1.0, fog: 0xe8a888, exposure: 1.15, clouds: 0.5 },
  night: { top: 0x040a1c, hor: 0x1a2650, bot: 0x080c18, sun: [-0.35, 0.55, 0.6], sunCol: 0xa8c0ff, sunI: 1.5, hemiSky: 0x6a88c8, hemiGround: 0x20263a, hemiI: 1.25, fog: 0x141c36, exposure: 1.3, clouds: 0.22, stars: 1, moon: 1, cloudCol: 0x2a3456 },
  volcano: { top: 0x24090c, hor: 0xd0582c, bot: 0x3a1a14, sun: [0.25, 0.22, -0.94], sunCol: 0xff9a58, sunI: 2.8, hemiSky: 0xff9068, hemiGround: 0x4a1c12, hemiI: 1.0, fog: 0x7a3426, exposure: 1.15, clouds: 0.75, cloudCol: 0x3a2224 },
  storm: { top: 0x3a4454, hor: 0x8a96a6, bot: 0x4a5462, sun: [0.3, 0.7, -0.6], sunCol: 0xd8e0ea, sunI: 1.8, hemiSky: 0xa8b4c4, hemiGround: 0x3a4438, hemiI: 1.3, fog: 0x8a96a4, exposure: 1.2, clouds: 0.95, cloudCol: 0x5a6474 },
  desert: { top: 0x3a7ad0, hor: 0xf2dcb0, bot: 0xb89870, sun: [0.3, 0.8, -0.5], sunCol: 0xfff0d0, sunI: 4.6, hemiSky: 0xd8e4f8, hemiGround: 0x9a8058, hemiI: 1.4, fog: 0xe8d4b0, exposure: 1.12, clouds: 0.2 },
  space: { top: 0x02030a, hor: 0x0a1030, bot: 0x020308, sun: [0.6, 0.4, -0.7], sunCol: 0xffffff, sunI: 3.2, hemiSky: 0x5060a0, hemiGround: 0x101018, hemiI: 0.8, fog: 0x050818, exposure: 1.2, clouds: 0, stars: 1.6 },
};
export function buildSky(scene, kind = "day", gfx) {
  const S = SKIES[kind] || SKIES.day;
  const sunDir = new V3(...S.sun).normalize();
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color(S.top) }, hor: { value: new THREE.Color(S.hor) }, bot: { value: new THREE.Color(S.bot) }, sunDir: { value: sunDir }, sunCol: { value: new THREE.Color(S.sunCol) }, time: TIME, clouds: { value: gfx.clouds ? S.clouds : Math.min(S.clouds, 0.3) }, stars: { value: S.stars || 0 }, moon: { value: S.moon || 0 }, cloudCol: { value: new THREE.Color(S.cloudCol ?? 0xffffff) }, flash: { value: 0 } },
    vertexShader: "varying vec3 vD; void main(){ vD = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }",
    fragmentShader: `uniform vec3 top, hor, bot, sunDir, sunCol, cloudCol; uniform float time, clouds, stars, moon, flash; varying vec3 vD;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
      float fbm(vec2 p){ float a = 0.0, w = 0.5; for (int i = 0; i < 5; i++){ a += n(p) * w; p *= 2.03; w *= 0.5; } return a; }
      void main(){
        vec3 d = normalize(vD); float y = d.y;
        vec3 c = y > 0.0 ? mix(hor, top, pow(clamp(y, 0.0, 1.0), 0.55)) : mix(hor, bot, pow(clamp(-y, 0.0, 1.0), 0.4));
        float sd = max(dot(d, sunDir), 0.0);
        if (moon > 0.5) c += sunCol * (smoothstep(0.9993, 0.9996, sd) * 2.2 + pow(sd, 60.0) * 0.25); // a round moon with a soft halo
        else c += sunCol * (pow(sd, 900.0) * 30.0 + pow(sd, 40.0) * 0.5 + pow(sd, 6.0) * 0.12);
        if (stars > 0.0 && y > 0.0) { vec3 q = floor(d * 380.0); float st = step(0.9965, h(q.xy + q.z * 7.13)); c += vec3(st) * stars * (0.6 + 0.4 * sin(time * 2.0 + q.x)) * smoothstep(0.0, 0.25, y); }
        if (clouds > 0.0 && y > 0.0) { // soft drifting clouds on a dome
          vec2 uv = d.xz / (y + 0.12) * 1.6 + vec2(time * 0.006, time * 0.002);
          float cl = smoothstep(0.48, 0.78, fbm(uv)) * clouds * smoothstep(0.0, 0.18, y);
          vec3 cc = mix(cloudCol, sunCol, 0.25) * (0.85 + 0.35 * pow(sd, 3.0));
          float shade = fbm(uv * 1.7 + 3.0); cc *= mix(0.78, 1.08, shade);
          c = mix(c, cc, cl);
        }
        c += vec3(0.85, 0.9, 1.0) * flash * smoothstep(-0.1, 0.3, y);
        gl_FragColor = vec4(c, 1.0);
      }`,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(4000, 48, 24), mat); sky.frustumCulled = false; sky.renderOrder = -10;
  scene.add(sky);
  const hemi = new THREE.HemisphereLight(S.hemiSky, S.hemiGround, S.hemiI); scene.add(hemi);
  const sun = new THREE.DirectionalLight(S.sunCol, S.sunI);
  sun.position.copy(sunDir).multiplyScalar(200);
  if (gfx.shadows) {
    sun.castShadow = true; sun.shadow.mapSize.set(gfx.shadows, gfx.shadows);
    const c = sun.shadow.camera; c.left = -70; c.right = 70; c.top = 70; c.bottom = -70; c.near = 10; c.far = 500;
    sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04; sun.shadow.radius = 3;
  }
  scene.add(sun); scene.add(sun.target);
  scene.fog = new THREE.Fog(S.fog, 260, gfx.view * 1.05);
  scene.background = null;
  return { sky, sun, hemi, sunDir, S, mat };
}
// Reflections: bake the sky (plus a few bright shapes) into an environment map for shiny paint
export function skyEnvironment(renderer, skyMat) {
  const s = new THREE.Scene();
  const sky = new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), skyMat.clone()); sky.material.uniforms.clouds.value = 0; s.add(sky);
  const ground = new THREE.Mesh(new THREE.CircleGeometry(48, 24), new THREE.MeshBasicMaterial({ color: 0x4c5a44 })); ground.rotation.x = -Math.PI / 2; ground.position.y = -3; s.add(ground);
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; const p = new THREE.Mesh(new THREE.PlaneGeometry(10, 3), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffffff).multiplyScalar(1.6), side: THREE.DoubleSide })); p.position.set(Math.sin(a) * 30, 10, Math.cos(a) * 30); p.lookAt(0, 0, 0); s.add(p); }
  const pm = new THREE.PMREMGenerator(renderer); const rt = pm.fromScene(s, 0.03); pm.dispose();
  s.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material && o.material !== skyMat) o.material.dispose(); });
  return rt;
}

// ================================================================ land
// A big height grid. Near the track it sits just under the road; further away it rolls into hills.
export function buildTerrain(scene, track, o = {}) {
  const size = o.size || 2600, res = o.res || 180, cx = o.cx ?? 0, cz = o.cz ?? 0;
  const geo = new THREE.PlaneGeometry(size, size, res, res); geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position, col = new Float32Array(p.count * 3);
  const r = rng(77); const hills = [];
  for (let i = 0; i < 40; i++) hills.push([(r() - 0.5) * size, (r() - 0.5) * size, 60 + r() * 220, 6 + r() * 30]);
  const base = o.base ?? -0.6;
  const c1 = new THREE.Color(o.near || 0x5f9c3a), c2 = new THREE.Color(o.far || 0x4f8a36), c3 = new THREE.Color(o.dry || 0x6f9444);
  const heights = new Float32Array(p.count);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) + cx, z = p.getZ(i) + cz;
    const ni = track.nearest(x, z, -1), dx = x - track.X[ni], dz = z - track.Z[ni], dist = Math.hypot(dx, dz);
    const wall = track.HW[ni] + Math.max(...track.runoff) + 3;
    let hFar = base; for (const [hx, hz, hr, hh] of hills) { const d = Math.hypot(x - hx, z - hz) / hr; if (d < 1) hFar += hh * (1 - d * d) * (1 - d * d); }
    const ty = track.Y[ni] - Math.abs(track.BANK[ni]) * wall - 0.45;
    const w = clamp((dist - wall) / 70, 0, 1), sm = w * w * (3 - 2 * w);
    let h = ty + (hFar - ty) * sm * (o.flatten ? 0.4 : 1);
    for (const L of o.lakes || []) { // dig a bowl for each lake, with a gentle shore
      const e = ((x - L[0]) / L[2]) ** 2 + ((z - L[1]) / L[3]) ** 2;
      if (e < 1) h = Math.min(h, L[4] - 0.3 - 3 * (1 - e)); else if (e < 1.6) h = Math.min(h, L[4] + 0.25 + (h - L[4]) * clamp((e - 1) / 0.6, 0, 1));
    }
    p.setY(i, h); heights[i] = h;
    const tint = (Math.sin(x * 0.013) + Math.cos(z * 0.011)) * 0.25 + 0.5;
    const c = c1.clone().lerp(c2, sm * 0.6).lerp(c3, clamp((h - 12) / 40, 0, 0.6) + tint * 0.12);
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  p.needsUpdate = true; geo.setAttribute("color", new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals();
  const g = TX.grass(false);
  const map = g.map.clone(); map.repeat.set(size / 9, size / 9); map.needsUpdate = true;
  const nm = g.normalMap.clone(); nm.repeat.copy(map.repeat); nm.needsUpdate = true;
  const mat = new THREE.MeshStandardMaterial({ map, normalMap: nm, normalScale: new THREE.Vector2(0.6, 0.6), vertexColors: true, roughness: 0.95, color: 0xffffff });
  mat.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace("#include <map_fragment>", "#include <map_fragment>\n diffuseColor.rgb *= 3.4;"); };
  const mesh = new THREE.Mesh(geo, mat); mesh.position.set(cx, 0, cz); mesh.receiveShadow = true; scene.add(mesh);
  return { mesh, heightAt: (x, z) => sampleGrid(heights, size, res, x - cx, z - cz) };
}
function sampleGrid(h, size, res, x, z) {
  const fx = (x / size + 0.5) * res, fz = (z / size + 0.5) * res;
  const ix = clamp(Math.floor(fx), 0, res - 1), iz = clamp(Math.floor(fz), 0, res - 1), tx = fx - ix, tz = fz - iz, W = res + 1;
  const a = h[iz * W + ix], b = h[iz * W + ix + 1], c = h[(iz + 1) * W + ix], d = h[(iz + 1) * W + ix + 1];
  return (a + (b - a) * tx) + ((c + (d - c) * tx) - (a + (b - a) * tx)) * tz;
}

// distant mountain ring (with snowy tops), drawn behind everything
export function buildMountains(scene, o = {}) {
  // A ring of mountains far away. Each column is a ridge profile made from several layers of bumps,
  // so peaks have shoulders and valleys. Colour goes forest -> rock -> snow, with a light blue haze.
  const R = o.radius || 1500, segs = 360, rows = 18, r = rng(o.seed || 5);
  const peaks = []; for (let i = 0; i < 34; i++) peaks.push([r() * Math.PI * 2, 0.03 + r() * 0.08, 90 + r() * 330]);
  const ridge = (a) => {
    let H = 30; for (const [pa, w, ph] of peaks) { let d = Math.abs(a - pa); d = Math.min(d, Math.PI * 2 - d); H += ph * Math.exp(-((d / w) ** 2)); }
    H += Math.abs(Math.sin(a * 31)) * 22 + Math.abs(Math.sin(a * 83 + 2)) * 9 + Math.sin(a * 171) * 4;
    return H;
  };
  const pos = [], col = [], idx = [];
  const forest = new THREE.Color(o.green || 0x2f5a2a), rock = new THREE.Color(o.rock || 0x7a7f88), snow = new THREE.Color(0xf4f8fc), haze = new THREE.Color(o.haze || 0xa9c6e2), dark = new THREE.Color(0x24421f);
  for (let i = 0; i <= segs; i++) {
    const a = i / segs * Math.PI * 2, H = ridge(a);
    for (let j = 0; j <= rows; j++) {
      const t = j / rows; // 0 = foot (near), 1 = ridge top
      const y = -25 + H * Math.pow(t, 0.85) + Math.sin(a * 57 + t * 9) * 6 * t * (1 - t) * 4;
      const rad = R + (1 - t) * -160 + Math.sin(a * 13 + j) * 10;
      pos.push(Math.sin(a) * rad, y, Math.cos(a) * rad);
      const hn = clamp(y / 260, 0, 1), streak = Math.sin(a * 211 + j * 3.1) * 0.5 + 0.5;
      const c = (y < 70 + streak * 40 ? dark.clone().lerp(forest, streak) : forest.clone().lerp(rock, clamp((y - 70) / 90, 0, 1)));
      if (y > 175 + streak * 50) c.lerp(snow, clamp((y - 175 - streak * 50) / 40, 0, 1));
      c.lerp(haze, 0.4 + (1 - t) * 0.08);
      col.push(c.r, c.g, c.b);
    }
  }
  const W = rows + 1;
  for (let i = 0; i < segs; i++) for (let j = 0; j < rows; j++) { const a = i * W + j, b = a + 1, c = a + W, d = c + 1; idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false, emissive: 0x4a6078, emissiveIntensity: 0.18 }));
  m.position.set(o.cx || 0, 0, o.cz || 0); m.renderOrder = -5; scene.add(m); return m;
}

// Lake with moving ripples and sky reflection (cheap: no extra rendering pass)
export function buildLake(scene, x, z, y, rx, rz) {
  const g = new THREE.CircleGeometry(1, 64); g.rotateX(-Math.PI / 2); g.scale(rx, 1, rz);
  const mat = new THREE.MeshPhysicalMaterial({ color: 0x1f5a7a, metalness: 0.1, roughness: 0.06, clearcoat: 1, transparent: true, opacity: 0.92 });
  mat.onBeforeCompile = (sh) => { sh.uniforms.time = TIME; sh.fragmentShader = "uniform float time;\n" + sh.fragmentShader.replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\n vec3 wp = vViewPosition; float w1 = sin(gl_FragCoord.x * 0.0 + vNormal.x + time * 1.3 + vViewPosition.x * 0.9) * 0.04 + sin(time * 0.9 + vViewPosition.z * 1.3) * 0.04; normal = normalize(normal + vec3(w1, 0.0, w1 * 0.7));"); };
  const m = new THREE.Mesh(g, mat); m.position.set(x, y, z); m.receiveShadow = true; scene.add(m);
  const shore = new THREE.Mesh(new THREE.RingGeometry(0.97, 1.08, 64), new THREE.MeshStandardMaterial({ color: 0xc9b98a, roughness: 0.95 })); shore.rotation.x = -Math.PI / 2; shore.scale.set(rx, rz, 1); shore.position.set(x, y + 0.02, z); scene.add(shore);
  return m;
}

// ================================================================ road, grass verges, curbs, walls
function stripGeometry(track, d0f, d1f, segs, yOff, uvFn, step = 1) {
  const N = track.N, pos = [], uv = [], idx = [];
  let row = 0;
  for (let i = 0; i <= N; i += step) {
    const k = i % N, cx = track.X[k], cz = track.Z[k], cy = track.Y[k], rx = -track.TZ[k], rz = track.TX[k], b = track.BANK[k];
    const d0 = d0f(k), d1 = d1f(k);
    for (let j = 0; j <= segs; j++) {
      const d = d0 + (d1 - d0) * j / segs;
      pos.push(cx + rx * d, cy + d * b + (typeof yOff === "function" ? yOff(k, j / segs, d) : yOff), cz + rz * d);
      const u = uvFn(k, j / segs, i); uv.push(u[0], u[1]);
    }
    if (row > 0) { const a = (row - 1) * (segs + 1), c = row * (segs + 1); for (let j = 0; j < segs; j++) idx.push(a + j, a + j + 1, c + j, a + j + 1, c + j + 1, c + j); }
    row++;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}

export function buildTrackSurface(scene, track, gfx, theme = {}) {
  const group = new THREE.Group(); scene.add(group);
  const T = track, ds = T.ds;
  // road
  const A = TX.asphalt(gfx.scale);
  const roadMat = theme.roadMaterial || new THREE.MeshStandardMaterial({ map: A.map, normalMap: A.normalMap, roughnessMap: A.roughnessMap, normalScale: new THREE.Vector2(0.35, 0.35), roughness: 1, metalness: 0.0, color: theme.road || 0xffffff, envMapIntensity: 0.6 });
  const road = new THREE.Mesh(stripGeometry(T, (k) => -T.HW[k], (k) => T.HW[k], 12, 0, (k, f, i) => [f, i * ds / (theme.roadRepeat || 26)]), roadMat);
  road.receiveShadow = true; road.userData.road = true; group.add(road);
  // grass verges between road and wall
  const G = TX.grass(true);
  const vergeMat = theme.vergeMaterial || new THREE.MeshStandardMaterial({ map: G.map, normalMap: G.normalMap, roughness: 0.95, color: theme.verge || 0xbfe0a0 });
  for (const side of [-1, 1]) {
    const run = side < 0 ? T.runoff[0] : T.runoff[1];
    const g = stripGeometry(T, (k) => side * T.HW[k], (k) => side * (T.HW[k] + run + 0.6), 3, (k, f) => -0.02 - f * 0.03, (k, f, i) => [f * run / 8, i * ds / 8]);
    if (side < 0) flipIndex(g);
    const m = new THREE.Mesh(g, vergeMat); m.receiveShadow = true; group.add(m);
  }
  flipIndex(road.geometry, true);
  // curbs on corners: red/white, slightly raised
  const curbMat = theme.curbMaterial || new THREE.MeshStandardMaterial({ map: TX.curb(), roughness: 0.55 });
  for (const side of theme.curbs === false ? [] : [-1, 1]) {
    const runs = []; let start = -1;
    for (let i = 0; i < T.N; i++) { const on = Math.abs(T.K[i]) > 0.008 && Math.sign(T.K[i]) === -side; if (on && start < 0) start = i; if (!on && start >= 0) { if (i - start > 8) runs.push([start, i]); start = -1; } }
    if (start >= 0) runs.push([start, T.N]);
    // inside of the turn gets a curb (and exit/outside for wide sweepers)
    for (const [a, b] of runs) {
      const pos = [], uv = [], idx = []; let row = 0;
      for (let i = a - 6; i <= b + 6; i++) {
        const k = T.wrapI(i), rx = -T.TZ[k], rz = T.TX[k], bk = T.BANK[k], hw = T.HW[k];
        for (const [d, y, u] of [[hw - 0.25, 0.0, 0], [hw + 0.05, 0.06, 0.3], [hw + 1.1, 0.07, 0.8], [hw + 1.35, -0.02, 1]]) {
          const dd = side * d; pos.push(T.X[k] + rx * dd, T.Y[k] + dd * bk + y + 0.005, T.Z[k] + rz * dd); uv.push(u, i * ds / 4);
        }
        if (row > 0) { const p0 = (row - 1) * 4, p1 = row * 4; for (let j = 0; j < 3; j++) side > 0 ? idx.push(p0 + j, p0 + j + 1, p1 + j, p0 + j + 1, p1 + j + 1, p1 + j) : idx.push(p0 + j, p1 + j, p0 + j + 1, p0 + j + 1, p1 + j, p1 + j + 1); }
        row++;
      }
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
      const m = new THREE.Mesh(g, curbMat); m.receiveShadow = true; group.add(m);
    }
  }
  // walls: concrete base + ad boards on top, both sides
  const boards = theme.boards || [
    TX.banner([{ t: "APEX" }], { bg: ["#0a2a7a", "#1466ff"], checker: true, w: 1024, h: 128 }),
    TX.banner([{ t: "RACE. DRIFT. DOMINATE.", size: 64 }], { bg: ["#101418", "#262c36"], w: 1024, h: 128 }),
    TX.banner([{ t: "MR. WATFORD ARCADE", size: 62, color: "#ffc23a" }], { bg: ["#0b1430", "#14306a"], w: 1024, h: 128 }),
    TX.banner([{ t: "APEX SPEEDWAY", size: 66 }], { bg: ["#c8102e", "#ff3a3a"], stripes: true, w: 1024, h: 128 }),
    TX.banner([{ t: "TURBO CELL", size: 70, color: "#111" }], { bg: ["#ffb020", "#ffd23a"], w: 1024, h: 128 }),
  ];
  const wallH = theme.wallH ?? 1.05, boardH = 0.9;
  const boardBack = new THREE.MeshStandardMaterial({ color: 0x2a3140, roughness: 0.7, side: THREE.BackSide });
  const concrete = theme.wallMaterial || new THREE.MeshStandardMaterial({ map: TX.panels("#d9dde4", "#a7aebb"), roughness: 0.85 });
  // theme.walls === false: the theme draws its own barriers (the physics walls are still there)
  for (const side of theme.walls === false ? [] : [-1, 1]) {
    const run = side < 0 ? T.runoff[0] : T.runoff[1];
    const dIn = (k) => side * (T.HW[k] + run), dOut = (k) => side * (T.HW[k] + run + 0.5);
    const yOf = (k, d) => T.Y[k] + d * T.BANK[k];
    // concrete: inner face, top, outer face as one strip "around" the wall
    const pos = [], uv = [], idx = [], bpos = [], buv = [], bidx = [];
    let row = 0;
    for (let i = 0; i <= T.N; i++) {
      const k = i % T.N, rx = -T.TZ[k], rz = T.TX[k], a = dIn(k), b = dOut(k), ya = yOf(k, a), yb = yOf(k, b);
      const P = (d, y) => [T.X[k] + rx * d, y, T.Z[k] + rz * d];
      const ring = [P(a, ya - 1.5), P(a, ya + wallH), P((a + b) / 2, ya + wallH + 0.08), P(b, yb + wallH), P(b, yb - 1.5)];
      ring.forEach((p, j) => { pos.push(...p); uv.push(j / 4, i * ds / 6); });
      if (row > 0) { const p0 = (row - 1) * 5, p1 = row * 5; for (let j = 0; j < 4; j++) side < 0 ? idx.push(p0 + j, p0 + j + 1, p1 + j, p0 + j + 1, p1 + j + 1, p1 + j) : idx.push(p0 + j, p1 + j, p0 + j + 1, p0 + j + 1, p1 + j, p1 + j + 1); }
      // ad board: a panel standing on the wall, facing the track
      const bd = a - side * 0.02, by = ya + wallH + 0.05;
      bpos.push(...P(bd, by), ...P(bd, by + boardH)); buv.push(i * ds / 14, 0, i * ds / 14, 1);
      if (row > 0) { const p0 = (row - 1) * 2, p1 = row * 2; side < 0 ? bidx.push(p0, p0 + 1, p1, p0 + 1, p1 + 1, p1) : bidx.push(p0, p1, p0 + 1, p0 + 1, p1, p1 + 1); }
      row++;
    }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const wm = new THREE.Mesh(g, concrete); wm.castShadow = wm.receiveShadow = true; group.add(wm);
    // boards: split into chunks so each chunk uses a different advert
    const bg = new THREE.BufferGeometry(); bg.setAttribute("position", new THREE.Float32BufferAttribute(bpos, 3)); bg.setAttribute("uv", new THREE.Float32BufferAttribute(buv, 2));
    const chunk = 28; // samples per advert
    for (let c = 0; !theme.noBoards && c * chunk < T.N; c++) {
      const ii = []; for (let r2 = c * chunk; r2 < Math.min(T.N, (c + 1) * chunk); r2++) { const p0 = r2 * 2, p1 = (r2 + 1) * 2; side < 0 ? ii.push(p0, p0 + 1, p1, p0 + 1, p1 + 1, p1) : ii.push(p0, p1, p0 + 1, p0 + 1, p1, p1 + 1); }
      const g2 = bg.clone(); g2.setIndex(ii); g2.computeVertexNormals();
      const tex = boards[(c + (side > 0 ? 2 : 0)) % boards.length].clone(); tex.wrapS = THREE.RepeatWrapping; tex.repeat.set(1 / (chunk * ds / 14), 1); tex.offset.x = -c; if (side > 0) { tex.repeat.x = -tex.repeat.x; tex.offset.x = c + 1; } tex.needsUpdate = true;
      const bm = new THREE.Mesh(g2, new THREE.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.35, roughness: 0.5 }));
      bm.castShadow = true; group.add(bm);
      group.add(new THREE.Mesh(g2, boardBack)); // plain back so the text is never seen mirrored
    }
  }
  // start/finish line + grid boxes
  const fl = T.frameAt(0, 0);
  const finish = new THREE.Mesh(new THREE.PlaneGeometry(T.halfWidth * 2, 2.4), new THREE.MeshStandardMaterial({ map: TX.checker(16, 2), roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2 }));
  finish.rotation.x = -Math.PI / 2; finish.rotation.z = fl.yaw; finish.position.set(fl.x, fl.y + 0.02, fl.z);
  // orient: plane's local X should run across the road
  finish.rotation.set(-Math.PI / 2, 0, 0); finish.rotateZ(fl.yaw + Math.PI / 2 - Math.PI / 2); finish.quaternion.premultiply(new THREE.Quaternion());
  orientFlat(finish, fl); group.add(finish);
  const lineMat = new THREE.MeshStandardMaterial({ color: 0xf2f2f2, roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -2 });
  for (let k = 0; k < 8; k++) {
    const g = T.gridSlot(k); const f = T.frameAt(T.query(g.x, g.z, -1).s + 1.4, T.query(g.x, g.z, -1).d);
    const box = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.18), lineMat); orientFlat(box, f); group.add(box);
    const num = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.4), new THREE.MeshStandardMaterial({ map: TX.numberDecal(k + 1, "#fff", "rgba(0,0,0,0)"), transparent: true, polygonOffset: true, polygonOffsetFactor: -2 }));
    const f2 = T.frameAt(T.query(g.x, g.z, -1).s - 1.2, T.query(g.x, g.z, -1).d); orientFlat(num, f2); group.add(num);
  }
  // boost pads (scrolling chevrons)
  const padTex = TX.boostPad();
  const padMat = new THREE.MeshStandardMaterial({ map: padTex, emissive: 0xffa020, emissiveMap: padTex, emissiveIntensity: 2.2, roughness: 0.3, transparent: true, polygonOffset: true, polygonOffsetFactor: -3 });
  padMat.onBeforeCompile = (sh) => { sh.uniforms.time = TIME; sh.fragmentShader = "uniform float time;\n" + sh.fragmentShader.replace("#include <map_fragment>", "vec2 pu = vMapUv + vec2(0.0, -time * 2.2);\n vec4 sampledDiffuseColor = texture2D(map, pu); diffuseColor *= sampledDiffuseColor;").replace("#include <emissivemap_fragment>", "totalEmissiveRadiance *= texture2D(emissiveMap, pu).rgb;"); };
  for (const p of T.pads) {
    const pos = [], uv = [], idx = []; const steps = 6;
    for (let j = 0; j <= steps; j++) { const s = p.s + p.len * j / steps; for (const e of [-1, 1]) { const f = T.frameAt(s, p.d + e * p.w / 2); pos.push(f.x, f.y + 0.03, f.z); uv.push(e < 0 ? 1 : 0, j / steps * p.len / 3.5); } if (j) { const a = (j - 1) * 2, c = j * 2; idx.push(a, c, a + 1, a + 1, c, c + 1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, padMat); group.add(m);
  }
  return group;
}
function flipIndex(g, check) { // make sure the surface faces up
  if (check) { g.computeVertexNormals(); const n = g.attributes.normal; if (n.getY(0) > 0) return; }
  const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 2]; ix[i + 2] = t; } g.index.needsUpdate = true; g.computeVertexNormals();
  if (!check && g.attributes.normal.getY(0) < 0) { for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 2]; ix[i + 2] = t; } g.computeVertexNormals(); }
}
function orientFlat(mesh, f, extraYaw = 0) { // lay a plane flat on the road, its x axis across the road
  mesh.position.set(f.x, f.y + 0.025, f.z);
  const m = new THREE.Matrix4(); const xAxis = new V3(f.rx, 0, f.rz), zAxis = new V3(0, 1, 0), yAxis = new V3(f.tx, 0, f.tz);
  // plane is in XY: x across, y along track, normal (z) up
  m.makeBasis(xAxis, yAxis, new V3().crossVectors(xAxis, yAxis).normalize());
  mesh.quaternion.setFromRotationMatrix(m);
  if (extraYaw) mesh.rotateZ(extraYaw);
}

// ================================================================ shared scenery pieces
// Trees (pines and round leafy trees) drawn with instancing: one draw call per tree part for thousands of trees
export function buildTrees(scene, spots, o = {}) {
  const r = rng(o.seed || 3);
  const pine = [], leafy = [];
  for (const s of spots) (r() < (o.pineShare ?? 0.55) ? pine : leafy).push(s);
  const group = new THREE.Group(); scene.add(group);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5a3e28, roughness: 0.9 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 });
  const sway = (m) => { m.onBeforeCompile = (sh) => { sh.uniforms.time = TIME; sh.vertexShader = "uniform float time;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n float ph = instanceMatrix[3].x * 0.05 + instanceMatrix[3].z * 0.07; transformed.x += sin(time * 1.3 + ph) * 0.03 * max(0.0, position.y);"); }; };
  sway(leafMat);
  const make = (list, parts) => {
    if (!list.length) return;
    for (const [geo, mat, colorize] of parts) {
      const im = new THREE.InstancedMesh(geo, mat, list.length); im.castShadow = !!o.shadows; im.receiveShadow = false;
      const m = new THREE.Matrix4(), c = new THREE.Color();
      list.forEach((s, i) => {
        const sc = s.s || (1.1 + r() * 1.1);
        m.compose(new V3(s.x, s.y, s.z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, r() * 6.28, 0)), new V3(sc, sc * (0.85 + r() * 0.3), sc));
        im.setMatrixAt(i, m);
        if (colorize) { c.setHSL((o.hue ?? 0.3) + (r() - 0.5) * 0.06, 0.45 + r() * 0.2, 0.22 + r() * 0.1); im.setColorAt(i, c); }
      });
      group.add(im);
    }
  };
  const pineLeaves = mergeGeos([at(new THREE.ConeGeometry(2.6, 4.2, 9), 0, 4.0, 0), at(new THREE.ConeGeometry(2.1, 3.6, 9), 0, 6.0, 0), at(new THREE.ConeGeometry(1.5, 3.0, 9), 0, 7.9, 0), at(new THREE.ConeGeometry(0.9, 2.2, 8), 0, 9.5, 0)]);
  make(pine, [[at(new THREE.CylinderGeometry(0.22, 0.35, 3, 7), 0, 1.5, 0), trunkMat, false], [pineLeaves, leafMat, true]]);
  const blob = (x, y, z, s) => { const g = new THREE.IcosahedronGeometry(s, 1); jitter(g, s * 0.18, r); return at(g, x, y, z); };
  const leafyG = mergeGeos([blob(0, 5.2, 0, 2.6), blob(1.5, 4.4, 0.6, 1.9), blob(-1.3, 4.6, -0.5, 2.0), blob(0.2, 6.6, -0.4, 1.8), blob(-0.4, 4.2, 1.4, 1.6)]);
  make(leafy, [[at(new THREE.CylinderGeometry(0.25, 0.4, 4.2, 7), 0, 2.1, 0), trunkMat, false], [leafyG, leafMat, true]]);
  return group;
}
function jitter(g, amt, r) { const p = g.attributes.position; const map = new Map(); for (let i = 0; i < p.count; i++) { const k = p.getX(i).toFixed(3) + p.getY(i).toFixed(3) + p.getZ(i).toFixed(3); if (!map.has(k)) map.set(k, [(r() - 0.5) * amt, (r() - 0.5) * amt, (r() - 0.5) * amt]); const j = map.get(k); p.setXYZ(i, p.getX(i) + j[0], p.getY(i) + j[1], p.getZ(i) + j[2]); } g.computeVertexNormals(); }
export function at(g, x, y, z, rx = 0, ry = 0, rz = 0, s = 1) { g.applyMatrix4(new THREE.Matrix4().compose(new V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), typeof s === "number" ? new V3(s, s, s) : new V3(...s))); return g; }
export function mergeGeos(list) {
  const parts = list.map((g) => (g.index ? g.toNonIndexed() : g));
  let n = 0; for (const g of parts) n += g.attributes.position.count;
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3), U = new Float32Array(n * 2); let o = 0;
  for (const g of parts) { if (!g.attributes.normal) g.computeVertexNormals(); const c = g.attributes.position.count; P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3); if (g.attributes.uv) U.set(g.attributes.uv.array.subarray(0, c * 2), o * 2); o += c; }
  const out = new THREE.BufferGeometry(); out.setAttribute("position", new THREE.BufferAttribute(P, 3)); out.setAttribute("normal", new THREE.BufferAttribute(N, 3)); out.setAttribute("uv", new THREE.BufferAttribute(U, 2)); out.computeBoundingSphere(); return out;
}

// Find free spots for trees: away from the track and away from buildings (rects = [[cx, cz, halfW, halfD, yaw]])
export function treeSpots(track, terrain, o) {
  const r = rng(o.seed || 9), out = [];
  const keep = (x, z) => { for (const b of o.avoid || []) { const dx = x - b[0], dz = z - b[1], c = Math.cos(b[4] || 0), s = Math.sin(b[4] || 0); const lx = dx * c - dz * s, lz = dx * s + dz * c; if (Math.abs(lx) < b[2] && Math.abs(lz) < b[3]) return false; } return true; };
  let tries = 0;
  while (out.length < o.count && tries++ < o.count * 30) {
    const x = o.cx + (r() - 0.5) * o.size, z = o.cz + (r() - 0.5) * o.size;
    const i = track.nearest(x, z, -1), d = Math.hypot(x - track.X[i], z - track.Z[i]);
    const wall = track.HW[i] + Math.max(...track.runoff) + (o.gap ?? 10);
    if (d < wall || !keep(x, z)) continue;
    // clumps: accept more often near other trees for natural groves
    if (out.length > 10 && r() < 0.78) { const n = out[Math.floor(r() * out.length)]; const nx = n.x + (r() - 0.5) * 22, nz = n.z + (r() - 0.5) * 22; const ni = track.nearest(nx, nz, -1); if (Math.hypot(nx - track.X[ni], nz - track.Z[ni]) > wall && keep(nx, nz)) { out.push({ x: nx, z: nz, y: terrain.heightAt(nx, nz) - 0.2 }); continue; } }
    out.push({ x, z, y: terrain.heightAt(x, z) - 0.2 });
  }
  return out;
}

// Crowd: thousands of little cheering people (body + head), animated in the shader
export function buildCrowd(group, seats, o = {}) {
  if (!seats.length) return null;
  const body = at(new THREE.CapsuleGeometry(0.2, 0.35, 2, 6), 0, 0.42, 0);
  const head = at(new THREE.IcosahedronGeometry(0.15, 1), 0, 0.92, 0);
  const shirt = new THREE.MeshLambertMaterial({ color: 0xffffff }), skin = new THREE.MeshLambertMaterial({ color: 0xffffff });
  const anim = (m) => { m.onBeforeCompile = (sh) => { sh.uniforms.time = TIME; sh.uniforms.excite = o.excite || { value: 0.3 }; sh.vertexShader = "uniform float time; uniform float excite;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n float ph = fract(sin(float(gl_InstanceID) * 12.9898) * 43758.5453); float jump = max(0.0, sin(time * (5.0 + ph * 3.0) + ph * 6.28)); transformed.y += jump * (0.05 + excite * 0.28) * step(0.35 - excite * 0.3, ph);"); }; };
  anim(shirt); anim(skin);
  const ib = new THREE.InstancedMesh(body, shirt, seats.length), ih = new THREE.InstancedMesh(head, skin, seats.length);
  const r = rng(o.seed || 21), m = new THREE.Matrix4(), c = new THREE.Color();
  const shirts = o.colors || [0x1f6bff, 0x1f6bff, 0xffffff, 0xd8202a, 0xffc23a, 0x2a2a2a, 0x3ab0ff, 0x7b2fd6, 0x2fa84a, 0xff7a1a];
  const skins = [0xf3cfa8, 0xe0ac7e, 0xc68a5e, 0x8d5a3a, 0xf6dccb, 0x6a4028];
  seats.forEach((s, i) => {
    const sc = 0.92 + r() * 0.2;
    m.compose(new V3(s.x, s.y, s.z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, s.yaw + (r() - 0.5) * 0.4, 0)), new V3(sc, sc, sc));
    ib.setMatrixAt(i, m); ih.setMatrixAt(i, m);
    ib.setColorAt(i, c.set(shirts[Math.floor(r() * shirts.length)])); ih.setColorAt(i, c.set(skins[Math.floor(r() * skins.length)]));
  });
  group.add(ib, ih);
  return { ib, ih };
}

// A grandstand along a list of track samples: stepped seating, back wall, roof on columns, crowd on the steps.
// side = +1 (right of the racing direction) / -1. Returns a footprint for tree avoidance.
export function buildGrandstand(group, track, terrain, o) {
  const { from, to, side, rows = 14, gap = 3, rowD = 0.95, rowH = 0.52 } = o;
  const T = track, step = 3;
  const seatTex = TX.seats(); seatTex.repeat.set(1, 1);
  const standMat = new THREE.MeshStandardMaterial({ map: seatTex, roughness: 0.8 });
  const concrete = new THREE.MeshStandardMaterial({ color: 0xcfd5de, roughness: 0.85 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0xeef2f8, metalness: 0.5, roughness: 0.35, side: THREE.DoubleSide });
  const steel = new THREE.MeshStandardMaterial({ color: 0x9aa6b8, metalness: 0.8, roughness: 0.35 });
  const blue = new THREE.MeshStandardMaterial({ color: 0x1650d0, metalness: 0.2, roughness: 0.4 });
  const pos = [], uv = [], idx = [], back = [], seats = [];
  const run = side < 0 ? T.runoff[0] : T.runoff[1];
  let row = 0; const prof = [];
  for (let i = from; i <= to; i += step) {
    const k = T.wrapI(i), rx = -T.TZ[k] * side, rz = T.TX[k] * side;
    const d0 = T.HW[k] + run + gap, baseY = T.Y[k] + side * (T.HW[k] + run) * T.BANK[k] + 1.6;
    const cx = T.X[k] + rx * d0, cz = T.Z[k] + rz * d0;
    const ring = [];
    ring.push([cx - rx * 0.5, baseY - 2.5, cz - rz * 0.5]);
    for (let r2 = 0; r2 < rows; r2++) {
      const a = r2 * rowD, y = baseY + r2 * rowH;
      ring.push([cx + rx * a, y, cz + rz * a], [cx + rx * (a + rowD), y, cz + rz * (a + rowD)]);
      if (r2 < rows) for (let s = 0; s < 3; s++) { const along = (s - 1) * 1.0; seats.push({ x: cx + rx * (a + rowD * 0.55) + T.TX[k] * along, y: y, z: cz + rz * (a + rowD * 0.55) + T.TZ[k] * along, yaw: Math.atan2(-rx, -rz) }); }
      if (r2 < rows - 1) ring.push([cx + rx * (a + rowD), y + rowH, cz + rz * (a + rowD)]);
    }
    const topA = rows * rowD, topY = baseY + (rows - 1) * rowH;
    ring.push([cx + rx * topA, topY + 2.2, cz + rz * topA], [cx + rx * (topA + 0.5), topY + 2.2, cz + rz * (topA + 0.5)], [cx + rx * (topA + 0.5), baseY - 2.5, cz + rz * (topA + 0.5)]);
    ring.forEach((p, j) => { pos.push(...p); uv.push(j / ring.length * 4, i * T.ds / 8); });
    prof.push({ k, cx, cz, rx, rz, baseY, topA, topY });
    if (row > 0) { const R = ring.length, p0 = (row - 1) * R, p1 = row * R; for (let j = 0; j < R - 1; j++) side > 0 ? idx.push(p0 + j, p1 + j, p0 + j + 1, p0 + j + 1, p1 + j, p1 + j + 1) : idx.push(p0 + j, p0 + j + 1, p1 + j, p0 + j + 1, p1 + j + 1, p1 + j); }
    row++;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const stand = new THREE.Mesh(g, standMat); stand.castShadow = stand.receiveShadow = true; group.add(stand);
  // roof: a cantilever sheet over the top rows, held by columns and angled beams
  const rp = [], ri = [];
  prof.forEach((p, n) => {
    const yR = p.topY + 7.5, a0 = p.topA + 0.6, a1 = Math.max(0, p.topA * 0.25);
    rp.push(p.cx + p.rx * a0, yR, p.cz + p.rz * a0, p.cx + p.rx * a1, yR + 1.8, p.cz + p.rz * a1);
    if (n) { const a = (n - 1) * 2, c = n * 2; ri.push(a, c, a + 1, a + 1, c, c + 1); }
    if (n % 4 === 0) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, yR - p.baseY + 2.5, 8), steel); col.position.set(p.cx + p.rx * (p.topA + 0.3), (yR + p.baseY - 2.5) / 2, p.cz + p.rz * (p.topA + 0.3)); col.castShadow = true; group.add(col);
      const beam = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.4, Math.hypot(a0 - a1, 1.8) + 0.4), steel);
      beam.position.set(p.cx + p.rx * (a0 + a1) / 2, yR + 0.9 + 0.2, p.cz + p.rz * (a0 + a1) / 2); beam.lookAt(p.cx + p.rx * a1, yR + 2.0, p.cz + p.rz * a1); group.add(beam);
    }
  });
  const rg = new THREE.BufferGeometry(); rg.setAttribute("position", new THREE.Float32BufferAttribute(rp, 3)); rg.setIndex(ri); rg.computeVertexNormals();
  const roof = new THREE.Mesh(rg, roofMat); roof.castShadow = true; group.add(roof);
  // blue fascia band along the roof edge with stadium lights under it
  const fp = [], fi = [];
  prof.forEach((p, n) => { const a1 = Math.max(0, p.topA * 0.25), yR = p.topY + 7.5 + 1.8; fp.push(p.cx + p.rx * a1, yR + 0.9, p.cz + p.rz * a1, p.cx + p.rx * a1, yR - 0.4, p.cz + p.rz * a1); if (n) { const a = (n - 1) * 2, c = n * 2; side > 0 ? fi.push(a, c, a + 1, a + 1, c, c + 1) : fi.push(a, a + 1, c, a + 1, c + 1, c); } });
  const fg = new THREE.BufferGeometry(); fg.setAttribute("position", new THREE.Float32BufferAttribute(fp, 3)); fg.setIndex(fi); fg.computeVertexNormals();
  group.add(new THREE.Mesh(fg, blue));
  // crowd
  const keep = Math.min(1, o.crowd ?? 1);
  const r = rng(o.seed || 5); const chosen = seats.filter(() => r() < 0.82 * keep);
  const crowd = buildCrowd(group, chosen, { seed: o.seed, excite: o.excite });
  // footprint for tree avoidance
  const a = prof[0], b = prof[prof.length - 1];
  const mid = prof[Math.floor(prof.length / 2)];
  const cx = (a.cx + b.cx) / 2 + mid.rx * 8, cz = (a.cz + b.cz) / 2 + mid.rz * 8;
  const len = Math.hypot(b.cx - a.cx, b.cz - a.cz) / 2 + 20;
  return { crowd, rect: [cx, cz, len, 40, Math.atan2(b.cx - a.cx, b.cz - a.cz) - Math.PI / 2 + Math.PI / 2], count: chosen.length };
}
