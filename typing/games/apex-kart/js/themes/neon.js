// Apex Kart Racing — NEON METROPOLIS scenery (a rainy future city at night).
// Everything here is made in code: the wet reflective road, glowing barriers, skyscrapers with lit
// windows (drawn by a small shader, so thousands of windows cost almost nothing), neon shop signs,
// sky-bridges, a light tunnel, a monorail, flying traffic, an airship and the Apex Spire landmark.
// Repeated things use InstancedMesh (one draw call for many copies) or are merged into one mesh.
import * as THREE from "../../lib/three.module.min.js";
import * as TX from "../textures.js";
import { TIME, at, mergeGeos } from "../scenery.js";

const V3 = THREE.Vector3;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
const idxNear = (T, x, z) => Math.round(T.atOf({ near: [x, z] }) * T.N);
function canvas(w, h = w) { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; }
function ctex(c, o = {}) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = o.data ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = o.clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  t.anisotropy = o.aniso ?? 8; if (o.mapping) t.mapping = o.mapping; t.needsUpdate = true; return t;
}
// a glowing material: plain colour, brighter than white so the bloom pass makes it glow
const glow = (hex, k = 2) => new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(k), side: THREE.DoubleSide });

// The four neon colours used on the barriers (the road shader uses the same list for its reflections).
const NEON = [[0.1, 0.85, 1.0], [1.0, 0.16, 0.68], [0.58, 0.28, 1.0], [1.0, 0.55, 0.12]];
const SEG = 44; // metres per colour section of barrier
const neonIdx = (s, side) => ((Math.floor(s / SEG) + (side > 0 ? 2 : 0)) % 4 + 4) % 4;
const ROAD_REPEAT = 24; // metres of road per repeat of the road texture
const NEON_GLSL = `
vec3 neonCol(float i){ i = mod(i, 4.0); return i < 0.5 ? vec3(0.1,0.85,1.0) : i < 1.5 ? vec3(1.0,0.16,0.68) : i < 2.5 ? vec3(0.58,0.28,1.0) : vec3(1.0,0.55,0.12); }
float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
`;

// ================================================================ reflections
// A painted "environment" (a 360° picture of a neon city at night). Shiny things — the wet road, the
// karts, the glass towers — reflect it, so they pick up pink, cyan and purple light like in the concept art.
let ENV = null;
function neonEnv() {
  const W = 1024, H = 512, c = canvas(W, H), x = c.getContext("2d"), r = rng(31);
  const sky = x.createLinearGradient(0, 0, 0, H / 2); sky.addColorStop(0, "#04061a"); sky.addColorStop(0.75, "#141a4a"); sky.addColorStop(1, "#3a2a70");
  x.fillStyle = sky; x.fillRect(0, 0, W, H / 2);
  const gr = x.createLinearGradient(0, H / 2, 0, H); gr.addColorStop(0, "#1a1430"); gr.addColorStop(1, "#05060c");
  x.fillStyle = gr; x.fillRect(0, H / 2, W, H / 2);
  // skyline silhouettes with windows, from far (light) to near (dark)
  for (const [col, top, n] of [["#1c2050", 150, 60], ["#10132e", 175, 50]]) {
    for (let i = 0; i < n; i++) {
      const bw = 12 + r() * 34, bx = r() * W, bt = top + r() * 70;
      x.fillStyle = col; x.fillRect(bx, bt, bw, H / 2 - bt + 2);
      for (let wy = bt + 4; wy < H / 2 - 4; wy += 5) for (let wx = bx + 2; wx < bx + bw - 3; wx += 4) if (r() < 0.35) { x.fillStyle = ["#ffd8a0", "#a8d8ff", "#ff9ee0", "#80fff0"][Math.floor(r() * 4)]; x.fillRect(wx, wy, 2, 2); }
    }
  }
  // big neon blocks (signs, screens) just above the horizon
  const neon = ["#ff2ab0", "#22e0ff", "#9a4cff", "#ff8a20", "#ff4adc", "#30a0ff"];
  for (let i = 0; i < 46; i++) { x.fillStyle = neon[i % neon.length]; const w = 6 + r() * 26, h = 4 + r() * 22; x.fillRect(r() * W, 196 + r() * 52, w, h); }
  // street-level glow along the horizon
  for (let i = 0; i < 26; i++) { const g = x.createRadialGradient(0, 0, 0, 0, 0, 40); const cx = r() * W; g.addColorStop(0, neon[i % neon.length]); g.addColorStop(1, "rgba(0,0,0,0)"); x.save(); x.translate(cx, H / 2 + 2); x.scale(1.6, 0.4); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 40, 0, 7); x.fill(); x.restore(); }
  x.fillStyle = "#e8eeff"; x.beginPath(); x.arc(W * 0.83, 105, 9, 0, 7); x.fill(); // the moon
  return ctex(c, { mapping: THREE.EquirectangularReflectionMapping, aniso: 1 });
}

// ================================================================ the wet road
// Road picture: dark asphalt, worn edge lines, dashed lane lines. The puddle mask (separate picture)
// says where water lies: shiny and mirror-like there, a bit rougher elsewhere.
let ROADTEX = null;
function roadTextures() {
  if (ROADTEX) return ROADTEX;
  const W = 512, H = 1024, r = rng(17);
  const base = canvas(W, H), b = base.getContext("2d");
  b.fillStyle = "#3a3d48"; b.fillRect(0, 0, W, H);
  for (let i = 0; i < 26000; i++) { const v = 40 + r() * 40; b.fillStyle = `rgba(${v},${v + 2},${v + 10},${0.25 + r() * 0.35})`; b.fillRect(r() * W, r() * H, 1 + r() * 2.5, 1 + r() * 2.5); }
  for (let p = 0; p < 9; p++) { b.fillStyle = `rgba(20,22,30,${0.18 + r() * 0.15})`; b.fillRect(r() * W, r() * H, 40 + r() * 120, 60 + r() * 220); }
  const gutter = canvas(256, 512); gutter.getContext("2d").drawImage(base, 0, 0, 256, 512);
  const road = canvas(W, H), x = road.getContext("2d"); x.drawImage(base, 0, 0);
  // tire wear (darker lines where karts drive)
  for (const u of [0.28, 0.72]) { const g = x.createLinearGradient((u - 0.08) * W, 0, (u + 0.08) * W, 0); g.addColorStop(0, "rgba(10,10,16,0)"); g.addColorStop(0.5, "rgba(10,10,16,.28)"); g.addColorStop(1, "rgba(10,10,16,0)"); x.fillStyle = g; x.fillRect((u - 0.08) * W, 0, 0.16 * W, H); }
  // solid edge lines and dashed lane lines
  for (const u of [0.035, 0.965]) for (let y = 0; y < H; y += 2) { x.fillStyle = `rgba(225,230,240,${0.7 + (r() - 0.5) * 0.3})`; x.fillRect(u * W - 5, y, 10, 2); }
  for (const u of [0.5]) for (let y = 0; y < H; y += 2) if ((y % 512) < 256) { x.fillStyle = `rgba(255,210,90,${0.75 + (r() - 0.5) * 0.3})`; x.fillRect(u * W - 4, y, 8, 2); }
  // puddle mask (white = water)
  const pm = canvas(256, 512), p = pm.getContext("2d");
  p.fillStyle = "#3a3a3a"; p.fillRect(0, 0, 256, 512);
  p.filter = "blur(6px)";
  for (let i = 0; i < 26; i++) { p.fillStyle = `rgba(255,255,255,${0.6 + r() * 0.4})`; p.beginPath(); p.ellipse(r() * 256, r() * 512, 10 + r() * 46, 20 + r() * 90, (r() - 0.5) * 0.4, 0, 7); p.fill(); }
  p.filter = "none";
  // keep the tire lines and edges wetter (water collects in them)
  for (const u of [0.04, 0.28, 0.72, 0.96]) { p.fillStyle = "rgba(255,255,255,.22)"; p.fillRect(u * 256 - 10, 0, 20, 512); }
  ROADTEX = { road: ctex(road, { aniso: 16 }), gutter: ctex(gutter, { aniso: 16 }), puddle: ctex(pm, { data: true }) };
  return ROADTEX;
}
// kind: 0 = road, -1 = left gutter (road edge to barrier), 1 = right gutter
function wetMaterial(kind, T) {
  const RT = roadTextures(), A = TX.asphalt(1);
  const m = new THREE.MeshStandardMaterial({ map: kind ? RT.gutter : RT.road, normalMap: A.normalMap, normalScale: new THREE.Vector2(0.22, 0.22), roughness: 1, metalness: 0.0, envMapIntensity: 1.5, side: kind ? THREE.DoubleSide : THREE.FrontSide });
  m.envMap = ENV;
  const HW = T.halfWidth.toFixed(2), RUN = T.runoff[kind < 0 ? 0 : 1].toFixed(2), RUNL = T.runoff[0].toFixed(2), RUNR = T.runoff[1].toFixed(2);
  const ddExpr = kind === 0 ? `(vMapUv.x - 0.5) * ${HW} * 2.0` : kind < 0 ? `-(${HW} + vMapUv.x * ${RUN})` : `(${HW} + vMapUv.x * ${RUN})`;
  m.onBeforeCompile = (sh) => {
    sh.uniforms.time = TIME; sh.uniforms.puddle = { value: RT.puddle };
    sh.fragmentShader = "uniform float time; uniform sampler2D puddle;\n" + NEON_GLSL + sh.fragmentShader
      .replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>
        float wet = texture2D(puddle, vMapUv * vec2(1.0, 1.0)).r;
        roughnessFactor = mix(0.5, 0.025, wet);`)
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
        float sAl = vMapUv.y * ${ROAD_REPEAT.toFixed(1)};
        float dd = ${ddExpr};
        float dl = dd + ${HW} + ${RUNL}, dr = ${HW} + ${RUNR} - dd;         // metres to the left / right barrier
        vec3 cl = neonCol(floor(sAl / ${SEG.toFixed(1)})), cr = neonCol(floor(sAl / ${SEG.toFixed(1)}) + 2.0);
        // barrier glow reflected in the wet road: soft colour bands that fade away from each barrier,
        // broken into streaks along the road like real reflections on water
        float streak = 0.55 + 0.45 * sin(sAl * 0.9 + dd * 2.7) * sin(sAl * 0.23 + dd * 0.8);
        float panel = 0.65 + 0.35 * smoothstep(0.1, 0.25, fract(sAl / 2.0));
        float wetK = 0.35 + 0.95 * wet;
        vec3 refl = (cl * (exp(-dl * 0.42) * 0.9 + exp(-dl * 1.8) * 1.2) + cr * (exp(-dr * 0.42) * 0.9 + exp(-dr * 1.8) * 1.2)) * panel * streak * wetK;
        // street lamps (every 40 m on each side): a light pool plus a long shiny streak in the water
        float sl = mod(sAl, 40.0) - 20.0, sr = mod(sAl + 20.0, 40.0) - 20.0;
        float lampL = -(${HW} + 1.0), lampR = ${HW} + 1.0;
        float pool = exp(-(sl * sl + (dd - lampL) * (dd - lampL)) / 30.0) + exp(-(sr * sr + (dd - lampR) * (dd - lampR)) / 30.0);
        float shine = exp(-(sl * sl) / 90.0 - (dd - lampL) * (dd - lampL) / 2.5) + exp(-(sr * sr) / 90.0 - (dd - lampR) * (dd - lampR) / 2.5);
        refl += vec3(0.55, 0.75, 1.0) * (pool * 0.10 + shine * 0.55 * wetK);
        // random coloured streaks: neon signs reflected in puddles
        vec2 sc = vec2(floor(sAl / 7.0), floor(dd / 1.3));
        float hs = h21(sc);
        float stk = step(0.86, hs) * smoothstep(0.5, 0.0, abs(fract(dd / 1.3) - 0.5)) * sin(fract(sAl / 7.0) * 3.1416);
        refl += neonCol(floor(hs * 40.0)) * stk * 0.55 * wet;
        totalEmissiveRadiance += refl;
        diffuseColor.rgb *= mix(1.0, 0.45, wet);`);
  };
  m.customProgramCacheKey = () => "neonwet" + kind;
  return m;
}

// glowing curbs on the corners: magenta and white stripes
function neonCurb() {
  const c = canvas(64, 256), x = c.getContext("2d");
  for (let i = 0; i < 4; i++) { x.fillStyle = i % 2 ? "#f4eaff" : "#ff2aa8"; x.fillRect(0, i * 64, 64, 64); }
  const g = x.createLinearGradient(0, 0, 64, 0); g.addColorStop(0, "rgba(0,0,0,.4)"); g.addColorStop(0.3, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,.25)"); x.fillStyle = g; x.fillRect(0, 0, 64, 256);
  const t = ctex(c);
  return new THREE.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.55, roughness: 0.25, metalness: 0.1 });
}

// Options for the shared road builder in scenery.js
export function surface(gfx, T) {
  ENV = neonEnv(); ROADTEX = null; SIDEWALK = null; // fresh pictures for every new world
  return {
    roadMaterial: wetMaterial(0, T), roadRepeat: ROAD_REPEAT,
    vergeMaterial: new THREE.MeshBasicMaterial({ visible: false }), // we draw our own wet gutters (need a side each)
    curbMaterial: neonCurb(), walls: false, noBoards: true,
  };
}

// ================================================================ helpers for strips that follow the track
// sect(k) returns the cross-section as [[d, y], ...] (d = sideways, + = right); col(k, j) optional colour.
function ribbon(T, from, to, step, sect, o = {}) {
  const pos = [], uv = [], col = [], idx = []; let row = 0, R = 0;
  for (let i = from; i <= to; i += step) {
    const k = T.wrapI(i), rx = -T.TZ[k], rz = T.TX[k], b = T.BANK[k];
    const pts = sect(k, i); R = pts.length;
    pts.forEach(([d, y], j) => {
      pos.push(T.X[k] + rx * d, T.Y[k] + d * b + y, T.Z[k] + rz * d);
      uv.push(o.u ? o.u(j, R) : j / (R - 1), i * T.ds / (o.vScale || 1));
      if (o.col) col.push(...o.col(k, j, i));
    });
    if (row) { const p0 = (row - 1) * R, p1 = row * R; for (let j = 0; j < R - 1; j++) o.flip ? idx.push(p0 + j, p0 + j + 1, p1 + j, p0 + j + 1, p1 + j + 1, p1 + j) : idx.push(p0 + j, p1 + j, p0 + j + 1, p0 + j + 1, p1 + j, p1 + j + 1); }
    row++;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  if (o.col) g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx); g.computeVertexNormals(); return g;
}
function mergeIndexed(list) { // merge geometries that may have colours (keeps position/normal/uv/color)
  const parts = list.map((g) => (g.index ? g.toNonIndexed() : g));
  let n = 0; for (const g of parts) n += g.attributes.position.count;
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3), U = new Float32Array(n * 2), C = new Float32Array(n * 3); let o = 0;
  const hasC = parts.some((g) => g.attributes.color);
  for (const g of parts) {
    if (!g.attributes.normal) g.computeVertexNormals(); const c = g.attributes.position.count;
    P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3);
    if (g.attributes.uv) U.set(g.attributes.uv.array.subarray(0, c * 2), o * 2);
    if (g.attributes.color) C.set(g.attributes.color.array, o * 3); else C.fill(1, o * 3, (o + c) * 3);
    o += c;
  }
  const out = new THREE.BufferGeometry(); out.setAttribute("position", new THREE.BufferAttribute(P, 3)); out.setAttribute("normal", new THREE.BufferAttribute(N, 3)); out.setAttribute("uv", new THREE.BufferAttribute(U, 2));
  if (hasC) out.setAttribute("color", new THREE.BufferAttribute(C, 3));
  out.computeBoundingSphere(); return out;
}
const colorGeo = (g, hex, k = 1) => { const c = new THREE.Color(hex).multiplyScalar(k), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } g.setAttribute("color", new THREE.BufferAttribute(a, 3)); return g; };

// ================================================================ glowing barriers + wet gutters + sidewalks
function buildBarriers(group, T) {
  const L = T.N;
  // repeating light-panel pattern for the glowing face (bright panels with thin dark joints)
  const pc = canvas(16, 128), px = pc.getContext("2d");
  const pg = px.createLinearGradient(0, 0, 0, 128); pg.addColorStop(0, "#222"); pg.addColorStop(0.06, "#fff"); pg.addColorStop(0.94, "#fff"); pg.addColorStop(1, "#222");
  px.fillStyle = pg; px.fillRect(0, 0, 16, 128);
  const panelTex = ctex(pc); panelTex.repeat.set(1, 1);
  const body = new THREE.MeshStandardMaterial({ color: 0x161a28, metalness: 0.7, roughness: 0.3, envMapIntensity: 1.2, side: THREE.DoubleSide });
  body.envMap = ENV;
  const glowFace = new THREE.MeshBasicMaterial({ vertexColors: true, map: panelTex, side: THREE.DoubleSide });
  for (const side of [-1, 1]) {
    const run = side < 0 ? T.runoff[0] : T.runoff[1];
    const d0 = (k) => side * (T.HW[k] + run);
    // barrier body: inner face, slanted top, outer face
    const g = ribbon(T, 0, L, 1, (k) => [[d0(k), -0.6], [d0(k), 0.25], [d0(k) + side * 0.12, 1.0], [d0(k) + side * 0.6, 1.08], [d0(k) + side * 0.7, -0.6]], { flip: side < 0 });
    const m = new THREE.Mesh(g, body); m.receiveShadow = true; group.add(m);
    // glowing parts: a lit band on the face and a bright line on top (colour changes every SEG metres)
    const gg = ribbon(T, 0, L, 1, (k) => [[d0(k) - side * 0.03, 0.3], [d0(k) - side * 0.03, 0.62], [d0(k) + side * 0.08, 0.86], [d0(k) + side * 0.1, 0.94]], {
      flip: side < 0, vScale: 6,
      col: (k, j, i) => { const c = NEON[neonIdx(i * T.ds, side)], kk = j < 2 ? 1.25 : 2.6; return [c[0] * kk, c[1] * kk, c[2] * kk]; },
    });
    group.add(new THREE.Mesh(gg, glowFace));
    // bottom glow line just above the road (it lights the water in the gutter)
    const gb = ribbon(T, 0, L, 1, (k) => [[d0(k) - side * 0.04, 0.02], [d0(k) - side * 0.04, 0.1]], {
      flip: side < 0, col: (k, j, i) => { const c = NEON[neonIdx(i * T.ds, side)]; return [c[0] * 2.2, c[1] * 2.2, c[2] * 2.2]; },
    });
    group.add(new THREE.Mesh(gb, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })));
    // wet gutter between the road edge and the barrier (own material: it knows which side it is on)
    const gm = wetMaterial(side, T);
    const gu = ribbon(T, 0, L, 1, (k) => [[side * (T.HW[k] - 0.05), -0.005], [side * (T.HW[k] + run * 0.5), -0.02], [side * (T.HW[k] + run + 0.05), -0.03]], {
      flip: side < 0, u: (j) => j / 2, vScale: ROAD_REPEAT,
    });
    const gmesh = new THREE.Mesh(gu, gm); gmesh.receiveShadow = true; group.add(gmesh);
    // sidewalk behind the barrier (dark wet paving), out to the buildings
    const sw = ribbon(T, 0, L, 2, (k) => [[d0(k) + side * 0.65, 0.12], [d0(k) + side * 10, 0.12], [d0(k) + side * 10.2, -1.2]], { flip: side < 0, u: (j) => [0, 2.4, 2.45][j], vScale: 4 });
    group.add(new THREE.Mesh(sw, sidewalkMat()));
  }
}
let SIDEWALK = null;
function sidewalkMat() {
  if (SIDEWALK) return SIDEWALK;
  const c = canvas(256), x = c.getContext("2d"), r = rng(5);
  x.fillStyle = "#2a2c38"; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4000; i++) { const v = 30 + r() * 30; x.fillStyle = `rgba(${v},${v},${v + 12},.5)`; x.fillRect(r() * 256, r() * 256, 2, 2); }
  x.strokeStyle = "#15161e"; x.lineWidth = 3; for (let i = 0; i <= 256; i += 64) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 256); x.stroke(); x.beginPath(); x.moveTo(0, i); x.lineTo(256, i); x.stroke(); }
  SIDEWALK = new THREE.MeshStandardMaterial({ map: ctex(c), roughness: 0.32, metalness: 0.1, envMapIntensity: 0.9, side: THREE.DoubleSide });
  SIDEWALK.envMap = ENV;
  return SIDEWALK;
}

// ================================================================ chevron boards on the corners
function buildChevrons(group, T) {
  const c = canvas(256, 128), x = c.getContext("2d");
  x.fillStyle = "#0a0612"; x.fillRect(0, 0, 256, 128);
  x.shadowColor = "#ff9a20"; x.shadowBlur = 16;
  for (let i = 0; i < 3; i++) { const ox = 30 + i * 72; x.fillStyle = i === 1 ? "#ffffff" : "#ffd27a"; x.beginPath(); x.moveTo(ox, 18); x.lineTo(ox + 30, 18); x.lineTo(ox + 70, 64); x.lineTo(ox + 30, 110); x.lineTo(ox, 110); x.lineTo(ox + 40, 64); x.closePath(); x.fill(); }
  x.shadowBlur = 0; x.strokeStyle = "#ff8a1a"; x.lineWidth = 6; x.strokeRect(3, 3, 250, 122);
  const tex = ctex(c, { clamp: true });
  const spots = [];
  for (let i = 0; i < T.N; i += 5) {
    const k = T.K[i]; if (Math.abs(k) < 0.017) continue;
    const side = Math.sign(k) > 0 ? 1 : -1; // outside of the turn (K > 0 = turning left, so outside = right)
    const run = side < 0 ? T.runoff[0] : T.runoff[1];
    const f = T.frameAt(i * T.ds, side * (T.HW[i] + run + 0.15));
    // face the road and a bit back toward the karts that are coming
    let nx = -side * f.rx * 0.8 - f.tx * 0.6, nz = -side * f.rz * 0.8 - f.tz * 0.6; const nl = Math.hypot(nx, nz); nx /= nl; nz /= nl;
    const yaw = Math.atan2(nx, nz), lx = Math.cos(yaw), lz = -Math.sin(yaw);
    // the picture's arrows point along its +x: mirror it when +x points backwards
    const flip = lx * f.tx + lz * f.tz < 0 ? -1 : 1;
    spots.push([f.x, f.y + 1.85, f.z, yaw, flip]);
  }
  const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(3.0, 1.5), new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(1.7, 1.7, 1.7), side: THREE.DoubleSide }), spots.length);
  const post = new THREE.InstancedMesh(new THREE.BoxGeometry(0.16, 1.2, 0.16).translate(0, 0.6, 0), new THREE.MeshStandardMaterial({ color: 0x20232e, metalness: 0.6, roughness: 0.4 }), spots.length * 2);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new V3(0, 1, 0), p = new V3(), s = new V3();
  spots.forEach(([x2, y, z, yaw, flip], i) => {
    q.setFromAxisAngle(Y, yaw); m.compose(p.set(x2, y, z), q, s.set(flip, 1, 1)); im.setMatrixAt(i, m);
    const lx = Math.cos(yaw), lz = -Math.sin(yaw);
    for (const e of [-1, 1]) { m.compose(p.set(x2 + lx * e * 1.2, y - 1.85 + 1.0, z + lz * e * 1.2), q, s.set(1, 1, 1)); post.setMatrixAt(i * 2 + (e > 0 ? 1 : 0), m); }
  });
  group.add(im, post);
}

// ================================================================ skyscrapers
// One box (or cylinder) shape, drawn thousands of times. The shader paints floors of windows (some lit,
// warm or cool), shop fronts at street level, glowing corner strips and a neon band at the roof line.
function buildingMaterial(o) {
  const m = new THREE.MeshStandardMaterial({ color: o.base, roughness: o.rough, metalness: o.metal, envMapIntensity: o.envI ?? 1.0 });
  m.envMap = ENV;
  const D = o.win; // [cell width, floor height, x0, x1, y0, y1, brightness]
  m.onBeforeCompile = (sh) => {
    sh.uniforms.time = TIME;
    sh.vertexShader = "attribute vec4 bInfo; varying vec3 vLoc; varying vec3 vNl; varying vec3 vSc; varying vec4 vInfo;\n" + sh.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
      vSc = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
      vLoc = position * vSc; vNl = normal; vInfo = bInfo;`);
    sh.fragmentShader = "uniform float time; varying vec3 vLoc; varying vec3 vNl; varying vec3 vSc; varying vec4 vInfo;\n" + NEON_GLSL + sh.fragmentShader.replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
      vec3 bn = normalize(vNl);
      float side = 1.0 - step(0.6, abs(bn.y));
      ${o.cyl ? `float ang = atan(vLoc.z, vLoc.x); float fx = ang * vSc.x * 0.5; float faceW = 1e4; float fid = 0.0;`
              : `float fx = abs(bn.x) > 0.5 ? vLoc.z * sign(bn.x) : -vLoc.x * sign(bn.z); float faceW = abs(bn.x) > 0.5 ? vSc.z : vSc.x; float fid = bn.x * 3.0 + bn.z * 7.0;`}
      vec2 fc = vec2(fx, vLoc.y + vInfo.w * 0.0);
      vec2 cs = vec2(${D[0].toFixed(2)}, ${D[1].toFixed(2)});
      vec2 cell = floor(fc / cs), f = fract(fc / cs);
      vec2 fw = fwidth(fc / cs);
      float wx = smoothstep(${D[2].toFixed(2)} - fw.x, ${D[2].toFixed(2)} + fw.x, f.x) * smoothstep(${D[3].toFixed(2)} + fw.x, ${D[3].toFixed(2)} - fw.x, f.x);
      float wy = smoothstep(${D[4].toFixed(2)} - fw.y, ${D[4].toFixed(2)} + fw.y, f.y) * smoothstep(${D[5].toFixed(2)} + fw.y, ${D[5].toFixed(2)} - fw.y, f.y);
      float win = wx * wy;
      float far = clamp(max(fw.x, fw.y) * 1.4 - 0.25, 0.0, 1.0);
      float seed = vInfo.x;
      float rr = h21(cell + vec2(seed * 0.173, fid + seed * 0.031));
      float lit = step(1.0 - vInfo.z, rr);
      float rc = h21(cell * 1.7 + vec2(seed * 0.07, 3.0));
      vec3 tint = neonCol(vInfo.y);
      vec3 wc = rc < 0.45 ? vec3(1.0, 0.7, 0.4) : rc < 0.85 ? vec3(0.55, 0.78, 1.0) : tint;
      float area = (${D[3].toFixed(2)} - ${D[2].toFixed(2)}) * (${D[5].toFixed(2)} - ${D[4].toFixed(2)});
      vec3 winE = mix(wc * lit * win * (0.55 + 0.45 * rr), vec3(0.75, 0.75, 0.85) * vInfo.z * area * 0.75, far) * ${D[6].toFixed(2)};
      // unlit glass is a little lighter and shinier than the wall
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.03, 0.05, 0.1), win * (1.0 - lit) * (1.0 - far));
      roughnessFactor = mix(roughnessFactor, 0.08, win * (1.0 - far));
      float H = vSc.y;
      // shop fronts along the street (front-row buildings): a bright band with the building's own colour
      float shop = step(0.9, vLoc.y) * step(vLoc.y, 4.3) * step(0.5, fract(fc.x / 7.0 + 0.1)) * step(0.5, vInfo.w);
      vec3 shopC = mix(vec3(1.0, 0.82, 0.6), tint, 0.5);
      // glowing vertical strips at the corners (half of the buildings) and a neon band at the roof line
      float edge = faceW * 0.5 - abs(fx);
      float ew = max(fwidth(fx) * 1.5, 0.35);
      float trimV = (1.0 - smoothstep(ew * 0.5, ew, edge)) * step(0.5, fract(seed * 7.13)) * step(4.5, vLoc.y);
      float topB = smoothstep(H - 1.7, H - 1.4, vLoc.y) * (1.0 - smoothstep(H - 0.9, H - 0.6, vLoc.y)) * step(0.3, fract(seed * 3.71));
      // a few buildings get horizontal neon bands every 6 floors
      float bandH = step(0.82, fract(seed * 5.31)) * (1.0 - smoothstep(0.0, 0.25 + fwidth(vLoc.y), abs(mod(vLoc.y, ${(D[1] * 6).toFixed(2)}) - 1.0)));
      totalEmissiveRadiance += side * (winE + tint * (trimV * 2.2 + topB * 2.4 + bandH * 1.6) + shopC * shop * 1.5);
      `);
  };
  m.customProgramCacheKey = () => "neonbld" + o.key;
  return m;
}
const STYLES = [
  { key: "office", base: 0x1c2232, rough: 0.45, metal: 0.55, win: [2.6, 3.6, 0.14, 0.86, 0.22, 0.86, 1.25] },
  { key: "glass", base: 0x0f1830, rough: 0.15, metal: 0.85, envI: 1.4, win: [1.5, 4.0, 0.06, 0.94, 0.1, 0.92, 1.0] },
  { key: "apt", base: 0x231e2c, rough: 0.75, metal: 0.1, win: [3.4, 3.1, 0.3, 0.72, 0.3, 0.78, 1.45] },
  { key: "cyl", cyl: true, base: 0x121a30, rough: 0.18, metal: 0.8, envI: 1.3, win: [1.8, 3.8, 0.08, 0.92, 0.15, 0.9, 1.1] },
];

// ================================================================ neon sign atlas (all shop signs in one picture)
const SIGNS = [
  ["NOODLE BAR", "#ff3ab0", "hot ramen", "bowl"], ["PIXEL ARCADE", "#22e0ff", "play all night", "joy"], ["SUNRISE BAKERY", "#ffb030", "fresh bread", "star"],
  ["COMET COFFEE", "#ff8a40", "", "cup"], ["STARLIGHT CINEMA", "#b070ff", "now showing", "star"], ["GALAXY BOOKS", "#40c0ff", "", ""],
  ["TURBO TACOS", "#ffd020", "", ""], ["BUBBLE TEA", "#ff70d0", "", "cup"], ["COSMIC DONUTS", "#ff4a9a", "", "donut"],
  ["ROBO REPAIR", "#40ffb0", "fix it fast", ""], ["MOONLIGHT DINER", "#5ab0ff", "open 24 h", "moon"], ["APEX", "#ff2ab0", "", ""],
  ["KART PARTS", "#ffb020", "", ""], ["SKYLINE HOTEL", "#c080ff", "", "star"], ["ICE CREAM", "#80f0ff", "", ""], ["FLOWER SHOP", "#ff80c0", "", "flower"],
  ["DRIFT ZONE", "#22e0ff", "", ""], ["MR. WATFORD ARCADE", "#ffd23a", "high scores", "joy"], ["VOLT ENERGY", "#9cff40", "", ""], ["SUSHI", "#ff5050", "", ""],
  ["TECH HUB", "#40a0ff", "", ""], ["GOLD CUP", "#ffd23a", "grand prix", "star"], ["HARBOR ST", "#22e0ff", "", ""], ["FRESH FRUIT", "#80ff60", "", ""],
  ["RAMEN", "#ff3a6a", "", "bowl"], ["TURBO CELL", "#ffb020", "", ""], ["HOT COCOA", "#ff9a50", "", "cup"], ["GAME CAFE", "#b070ff", "", "joy"],
  ["PIZZA", "#ff6a20", "", ""], ["LIBRARY", "#5ab0ff", "", ""], ["NEON CITY", "#ff2ab0", "", ""], ["SPACE PORT", "#40ffd0", "", "star"],
];
const ATLAS_C = 4, ATLAS_R = 8;
function signAtlas() {
  const CW = 512, CH = 256, c = canvas(CW * ATLAS_C, CH * ATLAS_R), x = c.getContext("2d");
  x.fillStyle = "#000"; x.fillRect(0, 0, c.width, c.height);
  SIGNS.forEach(([t, col, sub, icon], n) => {
    const ox = (n % ATLAS_C) * CW, oy = Math.floor(n / ATLAS_C) * CH;
    x.save(); x.translate(ox, oy);
    const g = x.createLinearGradient(0, 0, 0, CH); g.addColorStop(0, "#120a24"); g.addColorStop(1, "#06040e");
    x.fillStyle = g; x.fillRect(4, 4, CW - 8, CH - 8);
    // neon tube border
    x.shadowColor = col; x.shadowBlur = 18; x.strokeStyle = col; x.lineWidth = 7; x.strokeRect(16, 16, CW - 32, CH - 32);
    x.shadowBlur = 0; x.strokeStyle = "rgba(255,255,255,.85)"; x.lineWidth = 2; x.strokeRect(16, 16, CW - 32, CH - 32);
    const hasIcon = !!icon, tx = hasIcon ? CW * 0.58 : CW / 2;
    let size = sub ? 84 : 104; x.font = `italic ${size}px "Russo One", "Arial Black", sans-serif`;
    const maxW = hasIcon ? CW * 0.68 : CW * 0.86; while (x.measureText(t).width > maxW && size > 30) { size -= 4; x.font = `italic ${size}px "Russo One", "Arial Black", sans-serif`; }
    x.textAlign = "center"; x.textBaseline = "middle";
    const ty = sub ? CH * 0.42 : CH * 0.52;
    for (let p = 0; p < 2; p++) { x.shadowColor = col; x.shadowBlur = 26; x.fillStyle = col; x.fillText(t, tx, ty); }
    x.shadowBlur = 6; x.fillStyle = "#fff6ff"; x.fillText(t, tx, ty);
    if (sub) { x.font = `italic 40px "Russo One", "Arial Black", sans-serif`; x.shadowBlur = 14; x.shadowColor = col; x.fillStyle = "#ffffff"; x.fillText(sub.toUpperCase(), tx, CH * 0.76); }
    if (hasIcon) { // a little neon picture on the left
      x.save(); x.translate(CW * 0.15, CH * 0.5); x.strokeStyle = "#ffffff"; x.shadowColor = col; x.shadowBlur = 20; x.lineWidth = 8; x.lineCap = "round"; x.beginPath();
      if (icon === "bowl") { x.arc(0, 0, 44, 0, Math.PI); x.closePath(); x.moveTo(-18, -14); x.lineTo(-8, -64); x.moveTo(6, -14); x.lineTo(20, -64); }
      else if (icon === "cup") { x.rect(-30, -34, 54, 70); x.moveTo(24, -18); x.arc(34, 0, 16, -Math.PI / 2, Math.PI / 2); }
      else if (icon === "donut") { x.arc(0, 0, 46, 0, 7); x.moveTo(16, 0); x.arc(0, 0, 16, 0, 7); }
      else if (icon === "moon") { x.arc(0, 0, 44, 0.6, 5.7); x.arc(18, 0, 34, 5.2, 1.1, true); }
      else if (icon === "joy") { x.rect(-46, -20, 92, 52); x.moveTo(-24, -6); x.lineTo(-24, 18); x.moveTo(-36, 6); x.lineTo(-12, 6); x.moveTo(26, 0); x.arc(22, 0, 5, 0, 7); }
      else if (icon === "flower") { for (let a = 0; a < 5; a++) { const aa = a / 5 * Math.PI * 2; x.moveTo(Math.cos(aa) * 30 + 14, Math.sin(aa) * 30); x.arc(Math.cos(aa) * 30, Math.sin(aa) * 30, 14, 0, 7); } }
      else { for (let a = 0; a < 5; a++) { const a1 = a / 5 * Math.PI * 2 - Math.PI / 2, a2 = a1 + Math.PI / 5; x.lineTo(Math.cos(a1) * 48, Math.sin(a1) * 48); x.lineTo(Math.cos(a2) * 20, Math.sin(a2) * 20); } x.closePath(); }
      x.stroke(); x.restore();
    }
    x.restore();
  });
  return ctex(c, { clamp: true, aniso: 8 });
}
// a flat quad facing direction (fx, fz) with picture `cell` of the atlas (rot = text runs downward)
function signQuad(P, U, cx, cy, cz, fx, fz, w, h, cell, rot = false) {
  const rx = fz, rz = -fx; // "right" along the sign face
  const u0 = (cell % ATLAS_C) / ATLAS_C + 0.002, u1 = ((cell % ATLAS_C) + 1) / ATLAS_C - 0.002;
  const v1 = 1 - Math.floor(cell / ATLAS_C) / ATLAS_R - 0.002, v0 = 1 - (Math.floor(cell / ATLAS_C) + 1) / ATLAS_R + 0.002;
  const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  const uvs = rot ? [[u0, v0], [u0, v1], [u1, v1], [u1, v0]] : [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
  const base = P.length / 3;
  corners.forEach(([a, b], i) => { P.push(cx + rx * a * w / 2, cy + b * h / 2, cz + rz * a * w / 2); U.push(...uvs[i]); });
  return [base, base + 1, base + 2, base, base + 2, base + 3];
}

// ================================================================ the city: buildings, roof details, signs
function buildCity(group, T, terrain, gfx, keepOut) {
  const r = rng(2027);
  const lists = STYLES.map(() => []); // per style: [x, y, z, yaw, sx, sy, sz, seed, tint, lit, shop]
  const ac = [], ants = [], tips = [], caps = [];
  const SP = [], SU = [], SI = []; // sign geometry (positions, uvs, indices)
  const RUN = Math.max(...T.runoff);
  // how far a point is from the road (and whether it is on the inside of a tight corner)
  const clearOK = (x, z, need) => {
    const i = T.nearest(x, z, -1); const dx = x - T.X[i], dz = z - T.Z[i]; const d = Math.hypot(dx, dz);
    const sd = dx * -T.TZ[i] + dz * T.TX[i]; const inside = Math.abs(T.K[i]) > 0.02 && Math.sign(sd) === -Math.sign(T.K[i]);
    return d > need + (inside ? 12 : 0);
  };
  const freeOf = (x, z, rad) => { for (const [kx, kz, kr] of keepOut) if ((x - kx) ** 2 + (z - kz) ** 2 < (kr + rad) ** 2) return false; return true; };
  const rectOK = (x, z, yaw, sx, sz, need) => {
    const c = Math.cos(yaw), s = Math.sin(yaw);
    for (const [a, b] of [[0, 0], [1, 1], [1, -1], [-1, 1], [-1, -1], [1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const lx = a * sx / 2, lz = b * sz / 2; const wx = x + lx * c + lz * s, wz = z - lx * s + lz * c;
      if (!clearOK(wx, wz, need)) return false;
    }
    return freeOf(x, z, Math.hypot(sx, sz) / 2);
  };
  const addTower = (x, z, yaw, sx, sz, h, o = {}) => {
    const y = terrain.heightAt(x, z) - 0.6;
    const st = o.style ?? (r() < 0.38 ? 0 : r() < 0.55 ? 1 : 2);
    const tint = Math.floor(r() * 4), lit = 0.25 + r() * 0.45, seed = Math.floor(r() * 997);
    lists[st].push([x, y, z, yaw, sx, h, sz, seed, tint, lit, o.shop ? 1 : 0]);
    let top = y + h, w = sx, d = sz;
    // setbacks: narrower blocks stacked on tall buildings
    if (h > 60 && r() < 0.65) { const k = 0.62 + r() * 0.2, h2 = h * (0.25 + r() * 0.4); w *= k; d *= k; lists[st].push([x, top, z, yaw, w, h2, d, seed + 13, tint, lit, 0]); top += h2;
      if (h > 110 && r() < 0.6) { const k2 = 0.55 + r() * 0.2, h3 = h * (0.15 + r() * 0.25); w *= k2; d *= k2; lists[st].push([x, top, z, yaw, w, h3, d, seed + 29, tint, lit, 0]); top += h3; } }
    // roof details
    if (w > 8 && r() < 0.8) for (let n = 0; n < 1 + Math.floor(r() * 3); n++) ac.push([x + (r() - 0.5) * w * 0.6, top, z + (r() - 0.5) * d * 0.6, yaw, 2 + r() * 3, 1.2 + r() * 1.6, 2 + r() * 3]);
    if (h > 70 && r() < 0.45) { const ah = 8 + r() * 26; ants.push([x, top, z, ah]); tips.push([x, top + ah, z]); }
    else if (st === 1 && h > 60 && r() < 0.5) { const ch = 8 + r() * 22; caps.push([x, top, z, yaw, w, ch, d]); tips.push([x, top + ch + 0.6, z]); }
    return { top, y, st, tint };
  };

  // --- front row: buildings lined up along both sides of the track, facing the road, with shop signs
  const edge = (k, side) => T.HW[k] + (side < 0 ? T.runoff[0] : T.runoff[1]) + 10.5;
  for (const side of [-1, 1]) {
    let s = side > 0 ? 6 : 0;
    while (s < T.length - 8) {
      const w = 13 + r() * 16, sx = 14 + r() * 14, sc = s + w / 2;
      const f = T.frameAt(sc, 0), k = f.i;
      const d = side * (edge(k, side) + sx / 2), cx = f.x + f.rx * d, cz = f.z + f.rz * d;
      if (rectOK(cx, cz, f.yaw, sx, w, T.HW[k] + RUN + 9.5)) {
        let h = 14 + Math.pow(r(), 1.6) * 70; if (r() < 0.22) h += 50 + r() * 70;
        const b = addTower(cx, cz, f.yaw, sx, w, h, { shop: true });
        // signs on the face toward the road
        const fx = -side * f.rx, fz = -side * f.rz; // facing direction (toward the road)
        const px = cx + fx * (sx / 2 + 0.12), pz = cz + fz * (sx / 2 + 0.12);
        const sw = Math.min(w * 0.8, 11), cell = Math.floor(r() * SIGNS.length);
        SI.push(...signQuad(SP, SU, px, b.y + 6.2, pz, fx, fz, sw, sw / 2 * 0.62, cell));
        if (r() < 0.55) { // a tall vertical blade sign sticking out from the corner
          const along = (r() < 0.5 ? -1 : 1) * (w / 2 - 1.2), bx = px + f.tx * along + fx * 1.8, bz = pz + f.tz * along + fx * 0 + fz * 1.8;
          const by = b.y + 10 + r() * 8, cell2 = Math.floor(r() * SIGNS.length);
          for (const e of [-1, 1]) SI.push(...signQuad(SP, SU, bx + f.tx * e * 0.06, by, bz + f.tz * e * 0.06, -e * f.tx, -e * f.tz, 3.2, 6.4, cell2, true));
        }
        if (h > 34 && r() < 0.5) { // a big billboard higher up the face
          const bh = 7 + r() * 4, bw = Math.min(w * 0.85, bh * 2);
          SI.push(...signQuad(SP, SU, px + fx * 0.1, b.y + Math.min(h - bh, 18 + r() * 20), pz + fz * 0.1, fx, fz, bw, bw / 2, Math.floor(r() * SIGNS.length)));
        } else if (h < 34 && r() < 0.6) { // or a big sign standing on the roof
          const bw = Math.min(w * 0.9, 16), bh = bw / 2;
          SI.push(...signQuad(SP, SU, cx + fx * (sx / 2 - 2), b.top + 1.2 + bh / 2, cz + fz * (sx / 2 - 2), fx, fz, bw, bh, Math.floor(r() * SIGNS.length)));
          ac.push([cx + fx * (sx / 2 - 2.4), b.top, cz + fz * (sx / 2 - 2.4), f.yaw, 0.5, 1.3, bw * 0.8]);
        }
      }
      s += w + 0.6 + r() * 2.2;
    }
  }
  // --- second row and the rest of the city: a loose grid of towers (fewer on Low graphics)
  let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (let i = 0; i < T.N; i++) { minX = Math.min(minX, T.X[i]); maxX = Math.max(maxX, T.X[i]); minZ = Math.min(minZ, T.Z[i]); maxZ = Math.max(maxZ, T.Z[i]); }
  const margin = gfx.view > 1200 ? 420 : 240, cell = 36, keep = clamp(0.55 + gfx.trees * 0.45, 0.6, 1);
  const cxm = (minX + maxX) / 2, czm = (minZ + maxZ) / 2;
  for (let gx = minX - margin; gx < maxX + margin; gx += cell) for (let gz = minZ - margin; gz < maxZ + margin; gz += cell) {
    const x = gx + (r() - 0.5) * 8, z = gz + (r() - 0.5) * 8;
    const sx = 16 + r() * 14, sz = 16 + r() * 14;
    const near = !clearOK(x, z, 60);
    if (!near && r() > keep) continue;
    if (!rectOK(x, z, 0, sx, sz, T.HW[0] + RUN + 18)) continue;
    const distC = Math.hypot(x - cxm, z - czm);
    let h = 26 + Math.pow(r(), 2) * 120 + (distC < 500 ? 20 : 0); if (r() < 0.08) h += 80 + r() * 80;
    const cyl = r() < 0.08;
    addTower(x, z, cyl ? 0 : (r() < 0.2 ? 0.3 : 0), sx, sz, h, { style: cyl ? 3 : undefined });
  }
  // --- turn the lists into instanced meshes
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new V3(0, 1, 0), p = new V3(), sc = new V3();
  const boxG = () => new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
  lists.forEach((L, n) => {
    if (!L.length) return;
    const g = STYLES[n].cyl ? new THREE.CylinderGeometry(0.5, 0.5, 1, 20, 1).translate(0, 0.5, 0) : boxG();
    const info = new Float32Array(L.length * 4);
    const im = new THREE.InstancedMesh(g, buildingMaterial(STYLES[n]), L.length);
    L.forEach((b, i) => { q.setFromAxisAngle(Y, b[3]); m4.compose(p.set(b[0], b[1], b[2]), q, sc.set(b[4], b[5], b[6])); im.setMatrixAt(i, m4); info.set([b[7], b[8], b[9], b[10]], i * 4); });
    g.setAttribute("bInfo", new THREE.InstancedBufferAttribute(info, 4));
    im.receiveShadow = true; im.computeBoundingSphere(); group.add(im);
  });
  // roof boxes (air conditioners, water tanks), antennas, pointed caps and blinking red tip lights
  const dark = new THREE.MeshStandardMaterial({ color: 0x2a2e3a, roughness: 0.6, metalness: 0.4 });
  const acM = new THREE.InstancedMesh(boxG(), dark, Math.max(1, ac.length));
  ac.forEach((a, i) => { q.setFromAxisAngle(Y, a[3]); m4.compose(p.set(a[0], a[1], a[2]), q, sc.set(a[4], a[5], a[6])); acM.setMatrixAt(i, m4); }); acM.count = ac.length; group.add(acM);
  const antM = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.12, 0.3, 1, 6).translate(0, 0.5, 0), dark, Math.max(1, ants.length));
  ants.forEach((a, i) => { m4.compose(p.set(a[0], a[1], a[2]), q.identity(), sc.set(1, a[3], 1)); antM.setMatrixAt(i, m4); }); antM.count = ants.length; group.add(antM);
  const capM = new THREE.InstancedMesh(new THREE.ConeGeometry(0.707, 1, 4).rotateY(Math.PI / 4).translate(0, 0.5, 0), new THREE.MeshStandardMaterial({ color: 0x1a2440, metalness: 0.8, roughness: 0.2, envMap: ENV }), Math.max(1, caps.length));
  caps.forEach((a, i) => { q.setFromAxisAngle(Y, a[3]); m4.compose(p.set(a[0], a[1], a[2]), q, sc.set(a[4], a[5], a[6])); capM.setMatrixAt(i, m4); }); capM.count = caps.length; group.add(capM);
  const tipMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.5, 0.25, 0.2) });
  tipMat.onBeforeCompile = (sh) => { sh.uniforms.time = TIME; sh.vertexShader = "uniform float time;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n float on = step(0.45, fract(time * 0.6 + instanceMatrix[3].x * 0.031 + instanceMatrix[3].z * 0.017)); transformed *= on;"); };
  const tipM = new THREE.InstancedMesh(new THREE.SphereGeometry(0.7, 8, 6), tipMat, Math.max(1, tips.length));
  tips.forEach((a, i) => { m4.makeTranslation(a[0], a[1], a[2]); tipM.setMatrixAt(i, m4); }); tipM.count = tips.length; group.add(tipM);
  // all the shop signs: one mesh, one picture
  const sg = new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.Float32BufferAttribute(SP, 3)); sg.setAttribute("uv", new THREE.Float32BufferAttribute(SU, 2)); sg.setIndex(SI); sg.computeVertexNormals();
  const atlas = signAtlas();
  const signs = new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ map: atlas, color: new THREE.Color(1.6, 1.6, 1.6) }));
  group.add(signs);
  return { atlas, count: lists.reduce((a, l) => a + l.length, 0) };
}

// ================================================================ distant skyline all around (instead of mountains)
function buildSkyline(group, cx, cz, R, seed, tintK) {
  const W = 4096, H = 512, c = canvas(W, H), x = c.getContext("2d"), r = rng(seed);
  x.clearRect(0, 0, W, H);
  let px = 0;
  while (px < W) {
    const bw = 18 + r() * 60, bh = 60 + Math.pow(r(), 1.8) * 380, top = H - bh;
    x.fillStyle = `rgb(${10 + r() * 10},${12 + r() * 10},${30 + r() * 20})`; x.fillRect(px, top, bw, bh);
    if (r() < 0.25) { x.fillRect(px + bw * 0.3, top - 30 - r() * 40, bw * 0.4, 80); } // a setback on top
    if (r() < 0.2) { x.fillRect(px + bw / 2 - 1, top - 60, 2, 60); x.fillStyle = "#ff3030"; x.fillRect(px + bw / 2 - 2, top - 62, 4, 4); } // antenna
    for (let wy = top + 6; wy < H - 4; wy += 7) for (let wx = px + 3; wx < px + bw - 4; wx += 5) if (r() < 0.28) { x.fillStyle = ["#ffcf90", "#9fd0ff", "#ff9ee6", "#7ffff0", "#ffe6b0"][Math.floor(r() * 5)]; x.fillRect(wx, wy, 2, 3); }
    if (r() < 0.3) { x.fillStyle = ["#ff2ab0", "#22e0ff", "#9a4cff", "#ff8a20"][Math.floor(r() * 4)]; x.fillRect(px, top, bw, 3); }
    px += bw + (r() < 0.3 ? r() * 10 : 0);
  }
  const t = ctex(c, { aniso: 4 }); t.wrapS = THREE.RepeatWrapping; t.repeat.set(3, 1);
  const g = new THREE.CylinderGeometry(R, R, R * 0.3, 160, 1, true).translate(0, R * 0.15 - 12, 0);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.4, side: THREE.BackSide, fog: false, color: new THREE.Color(tintK, tintK, tintK * 1.1), depthWrite: true }));
  m.position.set(cx, 0, cz); m.renderOrder = -4; group.add(m);
  return m;
}

// ================================================================ sky-bridges over the track (arched, with glowing rails)
function buildBridges(group, T, list, keepOut) {
  const deck = [], rails = [], under = [], glass = [], pillars = [], pglow = [];
  for (const b of list) {
    const f = T.frameAt(b.s, 0), span = 2 * (T.HW[f.i] + Math.max(...T.runoff)) + 30, H = b.h, rise = b.rise ?? 4, depth = b.depth ?? 7;
    const yaw = Math.atan2(-f.rz, f.rx); // local x = across the track
    const n = 18;
    for (let j = 0; j < n; j++) {
      const a0 = -span / 2 + span * j / n, a1 = a0 + span / n, am = (a0 + a1) / 2;
      const y0 = H + rise * (1 - (2 * a0 / span) ** 2), y1 = H + rise * (1 - (2 * a1 / span) ** 2), ym = (y0 + y1) / 2;
      const slope = Math.atan2(y1 - y0, a1 - a0), len = Math.hypot(a1 - a0, y1 - y0) + 0.05;
      const wx = f.x + f.rx * am, wz = f.z + f.rz * am, wy = f.y + ym;
      deck.push(at(new THREE.BoxGeometry(len, 1.3, depth), wx, wy, wz, 0, yaw, slope));
      for (const e of [-1, 1]) {
        const ox = f.tx * e * (depth / 2 - 0.1), oz = f.tz * e * (depth / 2 - 0.1);
        rails.push(at(new THREE.BoxGeometry(len, 0.14, 0.14), wx + ox, wy + 1.75, wz + oz, 0, yaw, slope));
        rails.push(at(new THREE.BoxGeometry(len, 0.1, 0.1), wx + ox * 1.02, wy - 0.62, wz + oz * 1.02, 0, yaw, slope));
        glass.push(at(new THREE.BoxGeometry(len, 1.1, 0.06), wx + ox, wy + 1.2, wz + oz, 0, yaw, slope));
      }
      under.push(at(new THREE.BoxGeometry(len, 0.12, 0.5), wx, wy - 0.7, wz, 0, yaw, slope));
    }
    // supports at both ends (outside the barriers)
    for (const e of [-1, 1]) {
      const d = e * (span / 2 - 4), px = f.x + f.rx * d, pz = f.z + f.rz * d;
      pillars.push(at(new THREE.BoxGeometry(2.6, H + 1, 2.6), px, f.y + (H + 1) / 2 - 1, pz, 0, yaw, 0));
      for (const c2 of [-1, 1]) pglow.push(at(new THREE.BoxGeometry(0.16, H - 1, 0.16), px - f.rx * e * 1.32 + f.tx * c2 * 0.9, f.y + H / 2, pz - f.rz * e * 1.32 + f.tz * c2 * 0.9, 0, yaw, 0));
      keepOut.push([px, pz, 6]);
    }
  }
  const dm = new THREE.MeshStandardMaterial({ color: 0x1c2030, metalness: 0.6, roughness: 0.35, envMap: ENV });
  const deckM = new THREE.Mesh(mergeGeos([...deck, ...pillars]), dm); deckM.castShadow = true; group.add(deckM);
  group.add(new THREE.Mesh(mergeGeos(rails), glow(0xff3ab8, 2.6)));
  group.add(new THREE.Mesh(mergeGeos([...under, ...pglow]), glow(0x30e0ff, 2.4)));
  group.add(new THREE.Mesh(mergeGeos(glass), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.25, 0.55, 1.0), transparent: true, opacity: 0.22, depthWrite: false })));
}

// ================================================================ the light tunnel
function buildTunnel(group, T, i0, i1) {
  const HH = 8.6;
  const dL = (k) => -(T.HW[k] + T.runoff[0] + 0.75), dR = (k) => T.HW[k] + T.runoff[1] + 0.75;
  const shell = ribbon(T, i0, i1, 1, (k) => [[dL(k), -0.6], [dL(k), HH], [dL(k) + 1.5, HH + 0.4], [dR(k) - 1.5, HH + 0.4], [dR(k), HH], [dR(k), -0.6]], { flip: true, vScale: 4 });
  const outer = ribbon(T, i0, i1, 2, (k) => [[dL(k) - 1, -0.6], [dL(k) - 1, HH + 1.6], [dR(k) + 1, HH + 1.6], [dR(k) + 1, -0.6]], { vScale: 4 });
  const sm = new THREE.MeshStandardMaterial({ color: 0x141826, metalness: 0.5, roughness: 0.4, side: THREE.DoubleSide, envMap: ENV });
  const shellM = new THREE.Mesh(mergeGeos([shell, outer]), sm); shellM.castShadow = true; shellM.receiveShadow = true; group.add(shellM);
  // light strips along the ceiling and the walls
  const strips = [];
  for (const dc of [-6, 0, 6]) strips.push(ribbon(T, i0 + 2, i1 - 2, 2, (k) => [[dc - 0.5, HH + 0.33], [dc + 0.5, HH + 0.33]], { flip: false }));
  for (const side of [-1, 1]) strips.push(ribbon(T, i0 + 2, i1 - 2, 2, (k) => { const d = side > 0 ? dR(k) - 0.05 : dL(k) + 0.05; return [[d, 2.9], [d, 3.2]]; }, { flip: side > 0 }));
  group.add(new THREE.Mesh(mergeGeos(strips), glow(0x40e8ff, 2.6)));
  // glowing arches every 9 m (alternating magenta / purple)
  const archA = [], archB = [];
  for (let i = i0 + 4, n = 0; i < i1 - 2; i += 9, n++) {
    const g = ribbon(T, i, i + 1, 1, (k) => [[dL(k) + 0.08, 0.2], [dL(k) + 0.08, HH - 0.2], [dL(k) + 1.4, HH + 0.25], [dR(k) - 1.4, HH + 0.25], [dR(k) - 0.08, HH - 0.2], [dR(k) - 0.08, 0.2]], { flip: true });
    (n % 2 ? archB : archA).push(g);
  }
  group.add(new THREE.Mesh(mergeGeos(archA), glow(0xff2ab0, 2.4)));
  group.add(new THREE.Mesh(mergeGeos(archB), glow(0x9a50ff, 2.4)));
  // portal fronts at both ends with a glowing frame
  const portal = [], frame = [];
  for (const [i, dir] of [[i0, -1], [i1, 1]]) {
    const k = T.wrapI(i), f = T.frameAt(k * T.ds, 0), yaw = Math.atan2(-f.rz, f.rx), wl = dR(k) - dL(k);
    portal.push(at(new THREE.BoxGeometry(wl + 12, 7, 2), f.x, f.y + HH + 3.5, f.z, 0, yaw, 0));
    for (const e of [-1, 1]) portal.push(at(new THREE.BoxGeometry(5, HH + 7, 2), f.x + f.rx * e * (wl / 2 + 3.5), f.y + (HH + 7) / 2 - 0.6, f.z + f.rz * e * (wl / 2 + 3.5), 0, yaw, 0));
    const fo = dir * 1.05;
    frame.push(at(new THREE.BoxGeometry(wl + 0.6, 0.35, 0.2), f.x + f.tx * fo, f.y + HH + 0.6, f.z + f.tz * fo, 0, yaw, 0));
    for (const e of [-1, 1]) frame.push(at(new THREE.BoxGeometry(0.35, HH + 1, 0.2), f.x + f.rx * e * (wl / 2 + 0.3) + f.tx * fo, f.y + (HH + 1) / 2 - 0.4, f.z + f.rz * e * (wl / 2 + 0.3) + f.tz * fo, 0, yaw, 0));
  }
  const pm = new THREE.Mesh(mergeGeos(portal), sm); pm.castShadow = true; group.add(pm);
  group.add(new THREE.Mesh(mergeGeos(frame), glow(0x40e8ff, 3)));
  return { a: T.frameAt(i0 * T.ds, 0), b: T.frameAt(i1 * T.ds, 0), HH };
}

// ================================================================ street lamps, banners and cherry-blossom planters
function buildStreet(group, T, gfx, skip) {
  const lamps = [], planters = [];
  for (const side of [-1, 1]) {
    const run = side < 0 ? T.runoff[0] : T.runoff[1];
    for (let s = side < 0 ? 0 : 20; s < T.length; s += 40) {
      const f = T.frameAt(s, 0); if (skip(s)) continue;
      const d = side * (T.HW[f.i] + run + 1.5), g = T.frameAt(s, d);
      lamps.push({ x: g.x, y: g.y, z: g.z, yaw: Math.atan2(-side * f.rx, -side * f.rz), side, f });
    }
    for (let s = side < 0 ? 20 : 0; s < T.length; s += 40 / clamp(gfx.trees + 0.3, 0.7, 1.3)) {
      const f = T.frameAt(s, 0); if (skip(s)) continue;
      const g = T.frameAt(s, side * (T.HW[f.i] + run + 4.6));
      planters.push({ x: g.x, y: g.y, z: g.z, yaw: f.yaw });
    }
  }
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new V3(0, 1, 0), p = new V3(), one = new V3(1, 1, 1);
  const put = (im, list, fn) => { list.forEach((o, i) => { q.setFromAxisAngle(Y, o.yaw); m4.compose(p.set(o.x, o.y, o.z), q, one); im.setMatrixAt(i, m4); if (fn) fn(im, o, i); }); group.add(im); return im; };
  // lamp post: tall pole with an arm reaching over the road (local +z = toward the road)
  const metal = new THREE.MeshStandardMaterial({ color: 0x232838, metalness: 0.75, roughness: 0.3, envMap: ENV });
  const poleG = mergeGeos([at(new THREE.CylinderGeometry(0.13, 0.2, 10, 8), 0, 5, 0), at(new THREE.BoxGeometry(0.16, 0.16, 3.6), 0, 9.8, 1.7), at(new THREE.CylinderGeometry(0.35, 0.45, 0.5, 8), 0, 0.25, 0)]);
  put(new THREE.InstancedMesh(poleG, metal, lamps.length), lamps);
  put(new THREE.InstancedMesh(at(new THREE.BoxGeometry(0.7, 0.18, 1.6), 0, 9.65, 3.1), glow(0xcfeaff, 3.2), lamps.length), lamps);
  // a soft cone of light under each lamp (fake light in the misty air)
  const coneMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.35, 0.55, 0.9), transparent: true, opacity: 0.07, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  put(new THREE.InstancedMesh(at(new THREE.ConeGeometry(3.4, 9.4, 18, 1, true), 0, 4.85, 3.1), coneMat, lamps.length), lamps);
  // hanging banners on every other lamp post (they wave a little)
  const bc = canvas(128, 384), bx = bc.getContext("2d");
  const bg = bx.createLinearGradient(0, 0, 0, 384); bg.addColorStop(0, "#ff2ab0"); bg.addColorStop(1, "#7a1cff"); bx.fillStyle = bg; bx.fillRect(0, 0, 128, 384);
  for (let y = 0; y < 3; y++) for (let x = 0; x < 4; x++) { bx.fillStyle = (x + y) % 2 ? "#1a0630" : "#ffe6ff"; bx.fillRect(x * 32, 300 + y * 28, 32, 28); }
  bx.save(); bx.translate(64, 160); bx.rotate(-Math.PI / 2); bx.font = 'italic 64px "Russo One", "Arial Black", sans-serif'; bx.textAlign = "center"; bx.textBaseline = "middle"; bx.fillStyle = "#fff"; bx.shadowColor = "#ff60e0"; bx.shadowBlur = 12; bx.fillText("APEX", 0, 0); bx.restore();
  bx.strokeStyle = "#fff"; bx.lineWidth = 6; bx.strokeRect(3, 3, 122, 378);
  const bannerMat = new THREE.MeshBasicMaterial({ map: ctex(bc, { clamp: true }), color: new THREE.Color(1.25, 1.25, 1.25), side: THREE.DoubleSide });
  bannerMat.onBeforeCompile = (sh) => { sh.uniforms.time = TIME; sh.vertexShader = "uniform float time;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n transformed.x += sin(time * 3.0 + position.y * 0.8 + instanceMatrix[3].x * 0.2) * 0.12 * (1.0 - uv.y);"); };
  const banners = lamps.filter((_, i) => i % 2 === 0);
  put(new THREE.InstancedMesh(at(new THREE.PlaneGeometry(1.3, 3.6, 1, 6), 0, 6.6, 0.85, 0, Math.PI / 2, 0), bannerMat, banners.length), banners);
  // planters: a stone box with a glowing rim, a small tree full of pink blossoms, flowers in front
  const stone = new THREE.MeshStandardMaterial({ color: 0x2c2a3a, roughness: 0.5, metalness: 0.2 });
  put(new THREE.InstancedMesh(at(new THREE.BoxGeometry(1.8, 0.9, 3.4), 0, 0.45, 0), stone, planters.length), planters);
  put(new THREE.InstancedMesh(mergeGeos([at(new THREE.BoxGeometry(1.86, 0.08, 3.46), 0, 0.93, 0)]), glow(0xff4ac0, 2.0), planters.length), planters);
  put(new THREE.InstancedMesh(mergeGeos([at(new THREE.CylinderGeometry(0.12, 0.2, 2.8, 6), 0, 2.2, 0), at(new THREE.CylinderGeometry(0.06, 0.1, 1.3, 5), 0.4, 3.3, 0.2, 0, 0, -0.7)]), new THREE.MeshStandardMaterial({ color: 0x3a2628, roughness: 0.8 }), planters.length), planters);
  const r = rng(44);
  const blob = (x, y, z, s) => { const g = new THREE.IcosahedronGeometry(s, 1); const pp = g.attributes.position; for (let i = 0; i < pp.count; i++) pp.setXYZ(i, pp.getX(i) * (0.85 + r() * 0.3), pp.getY(i) * (0.75 + r() * 0.3), pp.getZ(i) * (0.85 + r() * 0.3)); g.computeVertexNormals(); return at(g, x, y, z); };
  const bloomG = mergeGeos([blob(0, 4.0, 0, 1.6), blob(0.9, 3.6, 0.6, 1.2), blob(-0.9, 3.7, -0.4, 1.25), blob(0.2, 4.7, -0.3, 1.1), blob(0, 1.15, 1.1, 0.5), blob(0.2, 1.1, -1.0, 0.55), blob(-0.3, 1.1, 0, 0.45)]);
  const blossom = new THREE.MeshStandardMaterial({ color: 0xff9ad8, emissive: 0xff3aa8, emissiveIntensity: 0.35, roughness: 0.7 });
  put(new THREE.InstancedMesh(bloomG, blossom, planters.length), planters, (im, o, i) => im.setColorAt(i, new THREE.Color().setHSL(0.9 + r() * 0.06, 0.75, 0.68 + r() * 0.12)));
  return lamps;
}

// ================================================================ monorail on a raised rail, with a moving train
function buildMonorail(group, T, terrain, pts, keepOut) {
  const curve = new THREE.CatmullRomCurve3(pts.map(([x, z, y]) => new V3(x, y, z)), true, "centripetal");
  const L = curve.getLength();
  const beam = new THREE.TubeGeometry(curve, Math.round(L / 6), 0.95, 4, true);
  const metal = new THREE.MeshStandardMaterial({ color: 0x262c3c, metalness: 0.7, roughness: 0.3, envMap: ENV });
  const bm = new THREE.Mesh(beam, metal); bm.castShadow = true; group.add(bm);
  const low = new THREE.CatmullRomCurve3(pts.map(([x, z, y]) => new V3(x, y - 1.05, z)), true, "centripetal");
  group.add(new THREE.Mesh(new THREE.TubeGeometry(low, Math.round(L / 6), 0.16, 5, true), glow(0x30e0ff, 2.6)));
  // pillars every 30 m (none on the road)
  const cols = [], tmp = new V3();
  for (let u = 0; u < 1; u += 30 / L) {
    curve.getPointAt(u, tmp);
    const i = T.nearest(tmp.x, tmp.z, -1); keepOut.push([tmp.x, tmp.z, 9]);
    if (Math.hypot(tmp.x - T.X[i], tmp.z - T.Z[i]) < T.HW[i] + Math.max(...T.runoff) + 4) continue;
    const gy = terrain.heightAt(tmp.x, tmp.z) - 0.5, h = tmp.y - 1 - gy;
    cols.push(at(new THREE.CylinderGeometry(1.0, 1.3, h, 10), tmp.x, gy + h / 2, tmp.z), at(new THREE.BoxGeometry(3.4, 1.2, 3.4), tmp.x, tmp.y - 1.4, tmp.z));
  }
  for (let u = 0; u < 1; u += 10 / L) { curve.getPointAt(u, tmp); keepOut.push([tmp.x, tmp.z, 9]); }
  const cm = new THREE.Mesh(mergeGeos(cols), metal); cm.castShadow = true; group.add(cm);
  // the train: 4 cars, each a rounded white body with a glowing window band
  const N = 4, carLen = 11;
  const bodyG = mergeGeos([at(new THREE.CapsuleGeometry(1.55, carLen - 3.1, 4, 14), 0, 1.9, 0, Math.PI / 2, 0, 0), at(new THREE.BoxGeometry(1.4, 1.0, carLen - 1), 0, 0.3, 0)]);
  const winG = mergeGeos([at(new THREE.BoxGeometry(3.18, 0.7, carLen - 3.2), 0, 2.25, 0), at(new THREE.BoxGeometry(2.0, 0.12, carLen - 1.5), 0, 0.68, 0)]);
  const body = new THREE.InstancedMesh(bodyG, new THREE.MeshStandardMaterial({ color: 0xe8ecf6, metalness: 0.5, roughness: 0.2, envMap: ENV }), N);
  const wins = new THREE.InstancedMesh(winG, glow(0x7ff0ff, 2.2), N);
  body.frustumCulled = false; wins.frustumCulled = false; group.add(body, wins);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new V3(0, 1, 0), p = new V3(), tg = new V3(), one = new V3(1, 1, 1);
  return {
    curve,
    update(t) {
      const u0 = (t * 22 / L) % 1;
      for (let c = 0; c < N; c++) {
        const u = ((u0 - c * (carLen + 0.6) / L) % 1 + 1) % 1;
        curve.getPointAt(u, p); curve.getTangentAt(u, tg);
        q.setFromAxisAngle(Y, Math.atan2(tg.x, tg.z)); p.y += 0.7; m4.compose(p, q, one);
        body.setMatrixAt(c, m4); wins.setMatrixAt(c, m4);
      }
      body.instanceMatrix.needsUpdate = true; wins.instanceMatrix.needsUpdate = true;
    },
  };
}

// ================================================================ flying traffic (hover cars on sky lanes)
function buildFlyers(group, cx, cz, gfx) {
  const r = rng(9), lanes = [];
  for (let i = 0; i < 7; i++) lanes.push({ R: 260 + r() * 520, y: 45 + r() * 80, w: (0.035 + r() * 0.03) * (i % 2 ? 1 : -1), cx: cx + (r() - 0.5) * 120, cz: cz + (r() - 0.5) * 120, tilt: (r() - 0.5) * 0.08 });
  const N = Math.round(84 * clamp(gfx.particles, 0.4, 1.3));
  const cars = []; for (let i = 0; i < N; i++) cars.push({ lane: lanes[i % lanes.length], ph: r() * Math.PI * 2 });
  // body (dark) + white headlights + red tail lights + a cyan glow strip, coloured per vertex
  const g = mergeIndexed([
    colorGeo(at(new THREE.BoxGeometry(2.2, 0.9, 4.6), 0, 0, 0), 0x1a1c28, 1),
    colorGeo(at(new THREE.BoxGeometry(1.6, 0.6, 2.2), 0, 0.6, -0.3), 0x262a3a, 1),
    colorGeo(at(new THREE.BoxGeometry(2.0, 0.22, 0.1), 0, 0.05, 2.32), 0xffffff, 4),
    colorGeo(at(new THREE.BoxGeometry(2.0, 0.25, 0.1), 0, 0.05, -2.32), 0xff2020, 4),
    colorGeo(at(new THREE.BoxGeometry(2.24, 0.08, 4.0), 0, -0.48, 0), 0x30e0ff, 3),
  ]);
  const im = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ vertexColors: true }), N); im.frustumCulled = false; group.add(im);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new V3(), sc = new V3(1.4, 1.4, 1.4);
  return {
    update(t) {
      for (let i = 0; i < N; i++) {
        const c = cars[i], L = c.lane, a = c.ph + t * L.w;
        p.set(L.cx + Math.sin(a) * L.R, L.y + Math.sin(a * 3 + c.ph) * 3, L.cz + Math.cos(a) * L.R);
        e.set(0, a + (L.w > 0 ? Math.PI / 2 : -Math.PI / 2), L.w > 0 ? -0.12 : 0.12); q.setFromEuler(e);
        m4.compose(p, q, sc); im.setMatrixAt(i, m4);
      }
      im.instanceMatrix.needsUpdate = true;
    },
  };
}

// ================================================================ the airship (with a glowing APEX screen)
function buildAirship(group) {
  const g = new THREE.Group(); group.add(g);
  const pts = []; for (let i = 0; i <= 24; i++) { const t = i / 24; pts.push(new THREE.Vector2(Math.sin(t * Math.PI) * 8 * (t < 0.5 ? 1 : 1 - (t - 0.5) * 0.35), (t - 0.5) * 46)); }
  const hull = new THREE.Mesh(new THREE.LatheGeometry(pts, 32).rotateZ(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x2a2f5a, metalness: 0.4, roughness: 0.35, envMap: ENV }));
  g.add(hull);
  const stripe = new THREE.Mesh(new THREE.TorusGeometry(8.05, 0.22, 6, 40).rotateY(Math.PI / 2), glow(0xff3ab8, 3)); g.add(stripe);
  const stripe2 = stripe.clone(); stripe2.position.x = 10; stripe2.scale.setScalar(0.93); g.add(stripe2);
  const stripe3 = stripe.clone(); stripe3.position.x = -10; stripe3.scale.setScalar(0.9); g.add(stripe3);
  const c = canvas(1024, 256), x = c.getContext("2d");
  x.fillStyle = "#08041a"; x.fillRect(0, 0, 1024, 256);
  x.font = 'italic 170px "Russo One", "Arial Black", sans-serif'; x.textAlign = "center"; x.textBaseline = "middle";
  x.shadowColor = "#ff3ab8"; x.shadowBlur = 30; x.fillStyle = "#ff8ad8"; x.fillText("APEX", 512, 132); x.shadowBlur = 8; x.fillStyle = "#ffffff"; x.fillText("APEX", 512, 132);
  const tex = ctex(c, { clamp: true });
  for (const e of [-1, 1]) { const s = new THREE.Mesh(new THREE.PlaneGeometry(26, 6.5), new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(1.6, 1.6, 1.6) })); s.position.set(0, 0.5, e * 8.4); if (e < 0) s.rotation.y = Math.PI; g.add(s); }
  const gond = new THREE.Mesh(new THREE.CapsuleGeometry(1.5, 6, 4, 10).rotateZ(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x14182a, roughness: 0.4 })); gond.position.y = -8.4; g.add(gond);
  const gw = new THREE.Mesh(new THREE.BoxGeometry(6, 0.5, 3.1), glow(0x7ff0ff, 2.5)); gw.position.y = -8.2; g.add(gw);
  const fin = new THREE.MeshStandardMaterial({ color: 0x3a2a7a, roughness: 0.4 });
  for (let i = 0; i < 4; i++) { const f = new THREE.Mesh(new THREE.BoxGeometry(6, 0.3, 6), fin); f.position.x = -20; f.rotation.x = i * Math.PI / 2; f.translateZ(5.5); f.rotation.y = 0; g.add(f); }
  return g;
}

// ================================================================ the Apex Spire (the landmark you see from the grid)
function buildSpire(group, x, z, y) {
  const g = new THREE.Group(); g.position.set(x, y, z); group.add(g);
  const c = canvas(256, 1024), cx = c.getContext("2d"), r = rng(77);
  cx.fillStyle = "#0a0f22"; cx.fillRect(0, 0, 256, 1024);
  for (let yy = 0; yy < 1024; yy += 12) for (let xx = 0; xx < 256; xx += 8) { const lit = r() < 0.5; cx.fillStyle = lit ? (r() < 0.6 ? "#9fd6ff" : "#ffd6a0") : "#141c38"; cx.fillRect(xx + 1, yy + 2, 6, 8); }
  const t = ctex(c); t.repeat.set(4, 6);
  const mat = new THREE.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.9, metalness: 0.6, roughness: 0.2, envMap: ENV });
  const parts = [[20, 15, 70], [15, 12, 60], [11, 8.5, 55], [7.5, 5, 40]];
  let yy = 0; const rings = [];
  for (const [r0, r1, h] of parts) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, h, 8, 1), mat); m.position.y = yy + h / 2; g.add(m);
    rings.push(at(new THREE.TorusGeometry(r1 + 0.6, 0.45, 6, 32), 0, yy + h, 0, Math.PI / 2, 0, 0));
    rings.push(at(new THREE.TorusGeometry((r0 + r1) / 2 + 0.4, 0.25, 6, 32), 0, yy + h / 2, 0, Math.PI / 2, 0, 0));
    yy += h;
  }
  const tipG = new THREE.Mesh(new THREE.ConeGeometry(3.5, 55, 8), new THREE.MeshStandardMaterial({ color: 0x2a3050, metalness: 0.9, roughness: 0.2, envMap: ENV })); tipG.position.y = yy + 27; g.add(tipG);
  g.add(new THREE.Mesh(mergeGeos(rings), glow(0xff2ab0, 3)));
  // vertical light lines up the tower
  const lines = []; for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * Math.PI * 2; lines.push(at(new THREE.BoxGeometry(0.5, yy, 0.5), Math.sin(a) * 15.4, yy / 2, Math.cos(a) * 15.4, 0, a, 0, [1, 1, 1])); }
  const lm = new THREE.Mesh(mergeGeos(lines), glow(0x40e8ff, 2.2)); lm.scale.set(0.8, 1, 0.8); g.add(lm);
  // two big spinning hologram rings near the top and a beacon at the very tip
  const holo = new THREE.Group(); holo.position.y = yy - 30; g.add(holo);
  const h1 = new THREE.Mesh(new THREE.TorusGeometry(26, 0.6, 6, 64), glow(0x30e0ff, 3)); holo.add(h1);
  const h2 = new THREE.Mesh(new THREE.TorusGeometry(22, 0.5, 6, 64), glow(0xb060ff, 3)); h2.rotation.x = Math.PI / 2; holo.add(h2);
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(1.6, 12, 8), glow(0xff3030, 4)); beacon.position.y = yy + 55; g.add(beacon);
  // the APEX logo on four sides
  const lc = canvas(512, 256), lx = lc.getContext("2d");
  lx.font = 'italic 200px "Russo One", "Arial Black", sans-serif'; lx.textAlign = "center"; lx.textBaseline = "middle"; lx.shadowColor = "#ff2ab0"; lx.shadowBlur = 30; lx.fillStyle = "#ff9ae0"; lx.fillText("APEX", 256, 132); lx.shadowBlur = 6; lx.fillStyle = "#fff"; lx.fillText("APEX", 256, 132);
  const lt = ctex(lc, { clamp: true });
  const logoM = new THREE.MeshBasicMaterial({ map: lt, color: new THREE.Color(1.7, 1.7, 1.7), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 8; const p = new THREE.Mesh(new THREE.PlaneGeometry(28, 14), logoM); p.position.set(Math.sin(a) * 13.5, 152, Math.cos(a) * 13.5); p.rotation.y = a; g.add(p); }
  return { holo, height: yy + 55 };
}

// ================================================================ start gantry (neon arch with start lights)
function buildGantry(group, T) {
  const f = T.frameAt(0, 0);
  const span = T.halfWidth * 2 + T.runoff[0] + T.runoff[1] + 3;
  const g = new THREE.Group(); g.position.set(f.x, f.y, f.z); g.rotation.y = f.yaw; group.add(g);
  const steel = new THREE.MeshStandardMaterial({ color: 0x1a1e2c, metalness: 0.8, roughness: 0.25, envMap: ENV });
  const cyan = glow(0x30e0ff, 3), pink = glow(0xff2ab0, 3);
  for (const s of [-1, 1]) {
    const tower = new THREE.Mesh(new THREE.BoxGeometry(1.8, 13, 1.8), steel); tower.position.set(s * span / 2, 6.5, 0); tower.castShadow = true; g.add(tower);
    for (const e of [-1, 1]) { const strip = new THREE.Mesh(new THREE.BoxGeometry(0.12, 12, 0.12), s > 0 ? pink : cyan); strip.position.set(s * span / 2 - s * 0.92, 6.5, e * 0.92); g.add(strip); }
  }
  const beam = new THREE.Mesh(new THREE.BoxGeometry(span + 1.8, 3.6, 1.2), steel); beam.position.set(0, 11.2, 0); beam.castShadow = true; g.add(beam);
  for (const yy of [9.3, 13.1]) for (const zz of [0.62, -0.62]) { const l = new THREE.Mesh(new THREE.BoxGeometry(span + 1.8, 0.14, 0.08), yy < 10 ? cyan : pink); l.position.set(0, yy, zz); g.add(l); }
  const c = canvas(2048, 256), x = c.getContext("2d");
  const bg = x.createLinearGradient(0, 0, 2048, 0); bg.addColorStop(0, "#1a0638"); bg.addColorStop(0.5, "#0a0a2a"); bg.addColorStop(1, "#1a0638"); x.fillStyle = bg; x.fillRect(0, 0, 2048, 256);
  x.font = 'italic 150px "Russo One", "Arial Black", sans-serif'; x.textAlign = "center"; x.textBaseline = "middle";
  x.shadowColor = "#22e0ff"; x.shadowBlur = 30; x.fillStyle = "#7ff0ff"; x.fillText("NEON METROPOLIS", 1024, 132); x.shadowBlur = 6; x.fillStyle = "#ffffff"; x.fillText("NEON METROPOLIS", 1024, 132);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { x.fillStyle = (i + j) % 2 ? "#fff" : "#111"; x.fillRect(20 + i * 28, 72 + j * 56, 28, 56); x.fillRect(1916 + i * 28, 72 + j * 56, 28, 56); }
  const front = ctex(c, { clamp: true });
  for (const zz of [0.62, -0.62]) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(span + 1, 3.2), new THREE.MeshBasicMaterial({ map: front, color: new THREE.Color(1.5, 1.5, 1.5) }));
    p.position.set(0, 11.2, zz); if (zz < 0) p.rotation.y = Math.PI; g.add(p);
  }
  const lights = [];
  const housing = new THREE.MeshStandardMaterial({ color: 0x0c0e14, roughness: 0.5 });
  for (let i = 0; i < 5; i++) {
    const xx = (i - 2) * 1.6;
    const box = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.1, 0.5), housing); box.position.set(xx, 8.2, -0.3); g.add(box);
    const lamps = [];
    for (let j = 0; j < 2; j++) { const l = new THREE.Mesh(new THREE.CircleGeometry(0.36, 20), new THREE.MeshStandardMaterial({ color: 0x220000, emissive: 0xff1010, emissiveIntensity: 0 })); l.position.set(xx, 8.65 - j * 0.88, -0.56); l.rotation.y = Math.PI; g.add(l); lamps.push(l); }
    lights.push(lamps);
  }
  return {
    set(n, go) {
      lights.forEach((lamps, i) => lamps.forEach((l) => { const on = go || i < n; l.material.emissive.set(go ? 0x20ff40 : 0xff1010); l.material.emissiveIntensity = on ? 5 : 0; l.material.color.set(on ? (go ? 0x20ff40 : 0xff2020) : 0x220000); }));
    },
  };
}

// ================================================================ hero billboards near the start
function heroBillboard(kind) {
  const c = canvas(1024, 512), x = c.getContext("2d");
  if (kind === "apex") {
    const g = x.createLinearGradient(0, 0, 1024, 512); g.addColorStop(0, "#3a0a8a"); g.addColorStop(0.5, "#7a1cff"); g.addColorStop(1, "#2a0a6a"); x.fillStyle = g; x.fillRect(0, 0, 1024, 512);
    x.fillStyle = "rgba(255,255,255,.07)"; for (let i = -512; i < 1024; i += 70) { x.beginPath(); x.moveTo(i, 512); x.lineTo(i + 35, 512); x.lineTo(i + 547, 0); x.lineTo(i + 512, 0); x.fill(); }
    x.save(); x.translate(512, 250); x.rotate(-0.08); x.textAlign = "center"; x.textBaseline = "middle";
    x.font = 'italic 250px "Russo One", "Arial Black", sans-serif'; x.shadowColor = "#20e0ff"; x.shadowBlur = 30; x.fillStyle = "#ffffff"; x.fillText("APEX", 0, -40);
    x.font = 'italic 104px "Russo One", "Arial Black", sans-serif'; x.shadowColor = "#ff3ab8"; x.fillStyle = "#ffe6ff"; x.fillText("KART RACING", 0, 140); x.restore();
    x.shadowBlur = 0; x.strokeStyle = "#ff3ab8"; x.lineWidth = 14; x.strokeRect(7, 7, 1010, 498);
  } else {
    const g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, "#14063a"); g.addColorStop(1, "#300a5a"); x.fillStyle = g; x.fillRect(0, 0, 1024, 512);
    // a neon line drawing of a city skyline
    x.strokeStyle = "#ff5ae0"; x.lineWidth = 7; x.shadowColor = "#ff2ab0"; x.shadowBlur = 20; x.beginPath();
    let px = 160; x.moveTo(px, 300); const r = rng(3);
    for (let i = 0; i < 14; i++) { const h = 80 + r() * 150, w = 30 + r() * 30; x.lineTo(px, 300 - h); if (r() < 0.4) { x.lineTo(px + w / 2, 300 - h - 40); } x.lineTo(px + w, 300 - h); x.lineTo(px + w, 300); px += w + 8; }
    x.stroke();
    x.textAlign = "center"; x.textBaseline = "middle"; x.font = 'italic 120px "Russo One", "Arial Black", sans-serif';
    x.shadowColor = "#22e0ff"; x.shadowBlur = 28; x.fillStyle = "#9ff4ff"; x.fillText("NEON", 512, 360); x.fillText("METROPOLIS", 512, 460);
    x.shadowBlur = 5; x.fillStyle = "#fff"; x.fillText("NEON", 512, 360); x.fillText("METROPOLIS", 512, 460);
    x.shadowBlur = 0; x.strokeStyle = "#22e0ff"; x.lineWidth = 12; x.strokeRect(6, 6, 1012, 500);
  }
  return ctex(c, { clamp: true });
}
function placeBillboard(group, T, s, side, yaw0, w, y0, kind, keepOut) {
  const f = T.frameAt(s, 0), run = side < 0 ? T.runoff[0] : T.runoff[1];
  const d = side * (T.HW[f.i] + run + 9);
  const cx = f.x + f.rx * d, cz = f.z + f.rz * d;
  // face the road, turned toward the karts coming up the track
  let fx = -side * f.rx * Math.cos(yaw0) - f.tx * Math.sin(yaw0), fz = -side * f.rz * Math.cos(yaw0) - f.tz * Math.sin(yaw0);
  const yaw = Math.atan2(fx, fz);
  const g = new THREE.Group(); g.position.set(cx, f.y, cz); g.rotation.y = yaw; group.add(g);
  const h = w / 2;
  const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 1.2, h + 1.2, 1.0), new THREE.MeshStandardMaterial({ color: 0x141826, metalness: 0.7, roughness: 0.3, envMap: ENV })); frame.position.set(0, y0 + h / 2, -0.55); g.add(frame);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: heroBillboard(kind), color: new THREE.Color(1.35, 1.35, 1.35) })); scr.position.set(0, y0 + h / 2, 0); g.add(scr);
  for (const e of [-1, 1]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(1.2, y0, 1.2), frame.material); leg.position.set(e * w * 0.3, y0 / 2, -0.6); g.add(leg); }
  const edge = new THREE.Mesh(new THREE.BoxGeometry(w + 1.4, 0.18, 0.2), glow(kind === "apex" ? 0xff3ab8 : 0x30e0ff, 3)); edge.position.set(0, y0 - 0.2, 0); g.add(edge);
  const e2 = edge.clone(); e2.position.y = y0 + h + 0.6; g.add(e2);
  keepOut.push([cx, cz, w * 0.6]);
}

// ================================================================ BUILD
export function build(scene, T, terrain, gfx, sky) {
  if (!ENV) ENV = neonEnv();
  const group = new THREE.Group(); scene.add(group);
  if (gfx.env) scene.environment = ENV; // karts and shiny paint reflect the neon city instead of the plain night sky
  // the moon light is cool blue; make the fill light a little purple for the neon mood
  if (sky && sky.hemi) { sky.hemi.color.set(0x6a5ad0); sky.hemi.groundColor.set(0x241838); sky.hemi.intensity = 0.85; }
  if (scene.fog) scene.fog.color.set(0x1a1640);
  const keepOut = [];
  const i0 = (x, z) => idxNear(T, x, z), sc = T.def.scale || 1;
  // bounding box / centre of the city
  let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (let i = 0; i < T.N; i++) { minX = Math.min(minX, T.X[i]); maxX = Math.max(maxX, T.X[i]); minZ = Math.min(minZ, T.Z[i]); maxZ = Math.max(maxZ, T.Z[i]); }
  const cx = (minX + maxX) / 2, cz = (minZ + maxZ) / 2;

  buildBarriers(group, T);
  buildChevrons(group, T);
  const gantry = buildGantry(group, T);
  { const f = T.frameAt(0, 0); keepOut.push([f.x, f.z, 22]); }

  // tunnel on the back straight
  let ta = i0(298, -84), tb = i0(292, -186); if (tb < ta) tb += T.N;
  const tunnel = buildTunnel(group, T, ta, tb);
  for (let i = ta; i <= tb; i += 8) { const k = T.wrapI(i); keepOut.push([T.X[k], T.Z[k], T.HW[k] + 16]); }
  const inTunnel = (s) => { const i = Math.round(s / T.ds); return (i >= ta - 6 && i <= tb + 6) || (i + T.N >= ta - 6 && i + T.N <= tb + 6); };

  // sky-bridges: one right in front of the grid, more around the lap
  const L = T.length;
  buildBridges(group, T, [{ s: 120, h: 13, rise: 4 }, { s: 175, h: 17, rise: 3, depth: 6 }, { s: L * 0.41, h: 14, rise: 5 }, { s: L * 0.78, h: 15, rise: 4 }], keepOut);

  // monorail loop that swings over the track in a few places
  const mono = buildMonorail(group, T, terrain, [
    [-60, -320, 26], [-70, -40, 27], [-60, 220, 27], [40, 330, 26], [210, 330, 26], [330, 210, 26], [310, 60, 26],
    [420, -60, 26], [430, -240, 26], [330, -400, 26], [160, -360, 26], [40, -420, 26],
  ].map(([x, z, y]) => [x * sc, z * sc, y]), keepOut);

  // the Apex Spire straight ahead of the grid (beyond turn 1)
  const spireX = -30 * sc, spireZ = 330 * sc;
  keepOut.push([spireX, spireZ, 34]);
  const spire = buildSpire(group, spireX, spireZ, terrain.heightAt(spireX, spireZ) - 0.5);

  // hero billboards in view of the start
  placeBillboard(group, T, 70, -1, 0.75, 22, 9, "apex", keepOut);
  placeBillboard(group, T, 40, 1, 0.55, 20, 11, "neon", keepOut);

  const lamps = buildStreet(group, T, gfx, inTunnel);
  const city = buildCity(group, T, terrain, gfx, keepOut);

  // skyline rings all around (two layers for depth), kept inside the camera's view distance
  const R1 = Math.min(1250, gfx.view * 0.9), R2 = Math.min(1700, gfx.view * 1.02);
  buildSkyline(group, cx, cz, R2, 91, 0.75);
  buildSkyline(group, cx, cz, R1, 57, 1.0);

  const flyers = buildFlyers(group, cx, cz, gfx);
  const ship = buildAirship(group);

  return {
    group, gantry, screen: null, excite: { value: 0 }, people: 0,
    update(t) {
      mono.update(t);
      flyers.update(t);
      const a = t * 0.03; ship.position.set(cx + Math.sin(a) * 520, 150, cz + Math.cos(a) * 520); ship.rotation.y = a + Math.PI;
      spire.holo.rotation.y = t * 0.3; spire.holo.rotation.z = Math.sin(t * 0.2) * 0.15;
    },
    dispose() { group.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); ROADTEX = null; SIDEWALK = null; ENV = null; },
  };
}
