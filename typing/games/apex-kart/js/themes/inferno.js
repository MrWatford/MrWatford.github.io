// Apex Kart Racing — INFERNO CRATER theme (Gold Cup).
// A race inside the crater of a live volcano. This file builds everything you see around the road:
//   * its own crater floor (dark basalt rock with glowing cracks) instead of the shared grassy ground,
//   * a flowing lava sea + a lava river that passes under the track twice (a jump and a stone bridge),
//   * lava falls pouring down the cliffs, the crater rim all around, and an erupting volcano in the distance
//     (glowing crater, smoke plume, lava fountain and flying lava rocks — all far away from the karts),
//   * a lava-lit tunnel, wooden barriers with little lamps, glowing chevron boards, red "A" banners,
//     the "APEX KART RACING" start arch with checkered flags and start lights,
//   * floating embers, falling ash and smoke columns.
// Lava and fire are only decoration (they never hurt the karts).
// Almost everything moves on the graphics card using the shared TIME clock, so update() does no work.
import * as THREE from "../../lib/three.module.min.js";
import * as TX from "../textures.js";
import { TIME, at, mergeGeos } from "../scenery.js";

const V3 = THREE.Vector3;
const LAVA = -4;                 // height of the lava surface (metres)
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
const idxNear = (T, x, z) => Math.round(T.atOf({ near: [x, z] }) * T.N);

// ---------------------------------------------------------------- noise (for shaping the land in JavaScript)
function hash2(i, j) { let h = (Math.imul(i, 374761393) + Math.imul(j, 668265263)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function vnoise(x, z) {
  const i = Math.floor(x), j = Math.floor(z); let fx = x - i, fz = z - j; fx = fx * fx * (3 - 2 * fx); fz = fz * fz * (3 - 2 * fz);
  const a = hash2(i, j), b = hash2(i + 1, j), c = hash2(i, j + 1), d = hash2(i + 1, j + 1);
  return a + (b - a) * fx + (c - a) * fz + (a - b - c + d) * fx * fz;
}
function fbmJ(x, z, oct = 4) { let s = 0, w = 0.5, f = 1; for (let o = 0; o < oct; o++) { s += vnoise(x * f + o * 17.3, z * f - o * 9.1) * w; f *= 2.03; w *= 0.5; } return s / (1 - Math.pow(0.5, oct)); }
const ridged = (x, z) => 1 - Math.abs(fbmJ(x, z, 3) * 2 - 1);

// ---------------------------------------------------------------- noise (the same idea, for shaders)
const GLSL_NOISE = `
float hh13(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float nn3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hh13(i), hh13(i + vec3(1,0,0)), f.x), mix(hh13(i + vec3(0,1,0)), hh13(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hh13(i + vec3(0,0,1)), hh13(i + vec3(1,0,1)), f.x), mix(hh13(i + vec3(0,1,1)), hh13(i + vec3(1,1,1)), f.x), f.y), f.z); }
float hh12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float nn2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hh12(i), hh12(i + vec2(1,0)), f.x), mix(hh12(i + vec2(0,1)), hh12(i + vec2(1,1)), f.x), f.y); }
float fb2(vec2 p){ float a = 0.0, w = 0.5; for (int i = 0; i < 4; i++){ a += nn2(p) * w; p = p * 2.03 + vec2(1.7, 9.2); w *= 0.5; } return a / 0.9375; }
// thin glowing cracks in the rock (lines where the noise crosses 0.5), only in some patches
float cracks(vec3 p){
  float a = nn3(p * 0.16), b = nn3(p * 0.37 + 7.0);
  float l = 1.0 - smoothstep(0.0, 0.016, abs(a - 0.5));
  float l2 = 1.0 - smoothstep(0.0, 0.012, abs(b - 0.5));
  float patchy = smoothstep(0.6, 0.8, nn3(p * 0.025 + 3.0));
  return max(l, l2 * 0.65) * patchy;
}
// molten lava: dark crusty plates floating on bright orange, slowly drifting and changing shape
vec3 lavaColor(vec2 p, float t){
  vec2 q = p * 0.05;
  vec2 w = vec2(fb2(q + vec2(t * 0.035, t * 0.02)), fb2(q * 1.3 - vec2(t * 0.025, -t * 0.03) + 5.2));
  float n = fb2(q * 1.7 + w * 1.8 + vec2(t * 0.04, -t * 0.015));
  float big = fb2(p * 0.0045 + 11.0);
  float lim = mix(0.3, 0.52, smoothstep(0.3, 0.75, big));          // some areas crusted over, some wide open
  float crust = smoothstep(lim - 0.035, lim + 0.05, n);
  float seam = 1.0 - smoothstep(0.0, 0.06, abs(n - lim));            // white-hot seams at the plate edges
  float heat = clamp((lim - n) * 4.0, 0.0, 1.0);
  vec3 hot = mix(vec3(0.8, 0.14, 0.015) * 0.95, vec3(1.0, 0.42, 0.08) * 1.4, heat);
  hot += vec3(1.0, 0.55, 0.2) * seam * 0.7;
  float plate = nn2(p * 0.6) * 0.5 + 0.5;
  vec3 crustC = vec3(0.05, 0.028, 0.024) * plate + vec3(0.45, 0.08, 0.01) * seam * 0.5;
  return mix(hot, crustC, crust);
}
`;

// ---------------------------------------------------------------- textures painted in code
function canvas(w, h = w) { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; }
function texOf(c, srgb = true) { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.needsUpdate = true; return t; }
// Basalt rock: grey-brown speckles with darker veins (used on every rock surface, in world space)
function rockTexture() {
  const S = 512, c = canvas(S), x = c.getContext("2d"), img = x.createImageData(S, S), r = rng(41);
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const u = i / S * 8, v = j / S * 8;
    const n = fbmJ(u, v, 5), vein = Math.abs(fbmJ(u * 0.7 + 4, v * 0.7, 3) - 0.5), sp = r();
    let g = 0.32 + (n - 0.5) * 0.5 + (sp - 0.5) * 0.12;
    if (vein < 0.03) g *= 0.55;
    const k = (j * S + i) * 4; img.data[k] = clamp(g * 1.06, 0, 1) * 255; img.data[k + 1] = clamp(g * 0.95, 0, 1) * 255; img.data[k + 2] = clamp(g * 0.9, 0, 1) * 255; img.data[k + 3] = 255;
  }
  x.putImageData(img, 0, 0); return texOf(c);
}
// Stone blocks for the old bridge
function brickTexture() {
  const c = canvas(256), x = c.getContext("2d"), r = rng(5);
  x.fillStyle = "#2a201c"; x.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 8; row++) for (let col = -1; col < 5; col++) {
    const w = 64, h = 32, ox = (row % 2) * 32; const g = 70 + r() * 40;
    x.fillStyle = `rgb(${g + 18},${g},${g - 8})`; x.fillRect(col * w + ox + 2, row * h + 2, w - 4, h - 4);
    for (let k = 0; k < 30; k++) { x.fillStyle = `rgba(0,0,0,${r() * 0.18})`; x.fillRect(col * w + ox + r() * w, row * h + r() * h, 3, 3); }
  }
  return texOf(c);
}
// Dark basalt road: almost-black asphalt with a warm tint, little stones, worn racing grooves, faint edge lines
function roadTexture() {
  const S = 1024, c = canvas(S), x = c.getContext("2d"), img = x.createImageData(S, S), r = rng(19);
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
    const u = i / S, n = fbmJ(i / S * 10, j / S * 10, 4), st = r();
    let g = 0.36 + (n - 0.5) * 0.08 + (st - 0.5) * 0.05 + (st > 0.985 ? 0.08 : 0);
    const groove = Math.exp(-(((u - 0.3) / 0.08) ** 2)) + Math.exp(-(((u - 0.7) / 0.08) ** 2));
    g -= groove * 0.04;
    const k = (j * S + i) * 4; img.data[k] = g * 255 * 1.12; img.data[k + 1] = g * 255 * 0.97; img.data[k + 2] = g * 255 * 0.92; img.data[k + 3] = 255;
  }
  x.putImageData(img, 0, 0);
  x.strokeStyle = "rgba(8,6,6,.6)"; x.lineWidth = 1.5;
  for (let p = 0; p < 22; p++) { x.beginPath(); let px = S * (0.1 + r() * 0.8), py = r() * S; x.moveTo(px, py); for (let s = 0; s < 8; s++) { px += (r() - 0.5) * 40; py += r() * 30; x.lineTo(px, py); } x.stroke(); }
  for (const ux of [0.04, 0.96]) for (let y = 0; y < S; y += 2) { x.fillStyle = `rgba(230,220,205,${0.55 + (r() - 0.5) * 0.3})`; x.fillRect(ux * S - 6, y, 12, 2); }
  return texOf(c);
}
// Volcanic gravel for the run-off strips, with a few glowing embers in it (emissive map)
function gravelTexture() {
  const S = 256, c = canvas(S), e = canvas(S), x = c.getContext("2d"), y = e.getContext("2d"), r = rng(77);
  x.fillStyle = "#4a3e3a"; x.fillRect(0, 0, S, S); y.fillStyle = "#000"; y.fillRect(0, 0, S, S);
  for (let k = 0; k < 2600; k++) { const g = 45 + r() * 70; x.fillStyle = `rgb(${g + 10},${g},${g - 4})`; const s = 1 + r() * 3; x.fillRect(r() * S, r() * S, s, s); }
  for (let k = 0; k < 40; k++) { const px = r() * S, py = r() * S, s = 1 + r() * 2; y.fillStyle = `rgba(255,${90 + r() * 80},20,1)`; y.fillRect(px, py, s, s); x.fillStyle = "#5a2010"; x.fillRect(px, py, s, s); }
  return { map: texOf(c), emissiveMap: texOf(e) };
}
function woodTexture() {
  const c = canvas(64, 256), x = c.getContext("2d"), r = rng(3);
  x.fillStyle = "#4a3020"; x.fillRect(0, 0, 64, 256);
  for (let i = 0; i < 40; i++) { x.strokeStyle = `rgba(${20 + r() * 30},${12 + r() * 15},8,.5)`; x.lineWidth = 1 + r() * 2; x.beginPath(); const px = r() * 64; x.moveTo(px, 0); x.bezierCurveTo(px + 6, 80, px - 6, 160, px + 3, 256); x.stroke(); }
  return texOf(c);
}
// Chevron board: glowing orange arrows on black (flip = arrows point the other way)
function chevronTexture(flip) {
  const c = canvas(512, 128), x = c.getContext("2d");
  x.fillStyle = "#0c0806"; x.fillRect(0, 0, 512, 128);
  const g = x.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, "#ffd23a"); g.addColorStop(0.5, "#ff9a10"); g.addColorStop(1, "#ffd23a");
  x.fillStyle = g;
  for (let k = 0; k < 4; k++) { const ox = 30 + k * 120; x.beginPath(); x.moveTo(ox, 12); x.lineTo(ox + 44, 12); x.lineTo(ox + 92, 64); x.lineTo(ox + 44, 116); x.lineTo(ox, 116); x.lineTo(ox + 48, 64); x.closePath(); x.fill(); }
  x.strokeStyle = "#3a3a3a"; x.lineWidth = 8; x.strokeRect(4, 4, 504, 120);
  if (flip) { const c2 = canvas(512, 128), x2 = c2.getContext("2d"); x2.translate(512, 0); x2.scale(-1, 1); x2.drawImage(c, 0, 0); return texOf(c2); }
  return texOf(c);
}

// ---------------------------------------------------------------- materials
// Rock: world-space texture (so cliffs never look stretched) + glowing lava cracks + hot glow near the lava
// + warm light bouncing up from the lava onto surfaces that face down. Options: cracks, texScale, tex,
// haze (for far-away pieces drawn without fog), glowAttr (per-vertex lava streams for the volcano).
function rockMat(o = {}) {
  const m = new THREE.MeshStandardMaterial({ color: o.color ?? 0xffffff, vertexColors: !!o.vc, roughness: o.rough ?? 0.9, metalness: 0, fog: o.fog !== false, side: o.side ?? THREE.FrontSide, envMapIntensity: 0.4 });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.time = TIME; sh.uniforms.rockTex = { value: o.tex }; sh.uniforms.crackAmt = { value: o.cracks ?? 1 }; sh.uniforms.texScale = { value: o.texScale ?? 0.07 }; sh.uniforms.crackScale = { value: o.crackScale ?? 1 }; sh.uniforms.warm = { value: o.warm ?? 0 };
    sh.uniforms.hazeCol = { value: new THREE.Color(o.haze ?? 0) }; sh.uniforms.hazeAmt = { value: o.hazeAmt ?? 0 };
    sh.vertexShader = "varying vec3 vWPos; varying vec3 vWN;\n" + (o.glowAttr ? "attribute float aGlow; varying float vGlow;\n" : "") + sh.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
      #ifdef USE_INSTANCING
        vWPos = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz; vWN = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * objectNormal);
      #else
        vWPos = (modelMatrix * vec4(transformed, 1.0)).xyz; vWN = normalize(mat3(modelMatrix) * objectNormal);
      #endif
      ${o.glowAttr ? "vGlow = aGlow;" : ""}`);
    sh.fragmentShader = "uniform float time, crackAmt, texScale, hazeAmt, crackScale, warm; uniform vec3 hazeCol; uniform sampler2D rockTex; varying vec3 vWPos; varying vec3 vWN;\n" + (o.glowAttr ? "varying float vGlow;\n" : "") + GLSL_NOISE + sh.fragmentShader
      .replace("#include <map_fragment>", `vec3 bw = pow(abs(vWN), vec3(4.0)); bw /= (bw.x + bw.y + bw.z);
        vec3 tp = texture2D(rockTex, vWPos.zy * texScale).rgb * bw.x + texture2D(rockTex, vWPos.xz * texScale).rgb * bw.y + texture2D(rockTex, vWPos.xy * texScale).rgb * bw.z;
        vec3 tp2 = texture2D(rockTex, vWPos.zy * texScale * 0.21 + 0.37).rgb * bw.x + texture2D(rockTex, vWPos.xz * texScale * 0.21 + 0.37).rgb * bw.y + texture2D(rockTex, vWPos.xy * texScale * 0.21 + 0.37).rgb * bw.z;
        tp = tp * tp2 * 11.0; // two sizes mixed, so the repeat isn't visible
        diffuseColor.rgb *= tp * 5.0;`)
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
        float ck = cracks(vWPos * crackScale) * crackAmt * (0.25 + 0.75 * smoothstep(0.92, 0.55, vWN.y)); // mostly on steep rock
        float pulse = 0.7 + 0.3 * sin(time * 1.6 + vWPos.x * 0.05 + vWPos.z * 0.07);
        float hot = smoothstep(${(LAVA + 2.6).toFixed(1)}, ${(LAVA + 0.1).toFixed(1)}, vWPos.y);
        float under = max(0.0, -vWN.y) * smoothstep(${(LAVA + 26).toFixed(1)}, ${LAVA.toFixed(1)}, vWPos.y);
        totalEmissiveRadiance += vec3(0.5, 0.2, 0.08) * warm * diffuseColor.rgb * 4.0;
        totalEmissiveRadiance += vec3(1.0, 0.3, 0.05) * (ck * 2.2 * pulse + hot * 1.3 + under * 0.5);
        ${o.glowAttr ? "float fl = 0.65 + 0.35 * nn2(vec2(vGlow * 3.0, vWPos.y * 0.08 + time * 0.6)); totalEmissiveRadiance += mix(vec3(1.0, 0.25, 0.03), vec3(1.0, 0.6, 0.18), vGlow * 0.5) * vGlow * 3.2 * fl;" : ""}`)
      .replace("#include <fog_fragment>", `#include <fog_fragment>
        if (hazeAmt > 0.0) { float hz = hazeAmt * smoothstep(120.0, 1500.0, length(vWPos - cameraPosition)); gl_FragColor.rgb = mix(gl_FragColor.rgb, hazeCol, hz); }`);
  };
  m.customProgramCacheKey = () => "inferno-rock" + (o.glowAttr ? "g" : "") + (o.hazeAmt ? "h" : "");
  return m;
}
// Lava surface (no lighting needed: lava makes its own light). Uses world x/z so pieces join up seamlessly.
function lavaMat(o = {}) {
  const m = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: o.fog !== false, side: o.side ?? THREE.FrontSide });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.time = TIME;
    sh.vertexShader = "varying vec3 vWPos;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n vWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    sh.fragmentShader = "uniform float time; varying vec3 vWPos;\n" + GLSL_NOISE + sh.fragmentShader.replace("#include <color_fragment>", "#include <color_fragment>\n diffuseColor.rgb = lavaColor(vWPos.xz, time);");
  };
  m.customProgramCacheKey = () => "inferno-lava";
  return m;
}
// Lava fall: bright streaks sliding downhill (v = metres down the fall), soft see-through edges
function fallMat() {
  const m = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4 });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.time = TIME;
    sh.vertexShader = "varying vec2 vFallUv;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n vFallUv = uv;");
    sh.fragmentShader = "uniform float time; varying vec2 vFallUv;\n" + GLSL_NOISE + sh.fragmentShader.replace("#include <color_fragment>", `#include <color_fragment>
      float u = vFallUv.x, v = vFallUv.y;
      float flow = v * 0.11 - time * 0.55;
      float s1 = fb2(vec2(u * 7.0, flow * 3.0)), s2 = nn2(vec2(u * 19.0, flow * 7.0 + 3.0));
      float crust = smoothstep(0.55, 0.72, s1 * 0.7 + s2 * 0.4);
      vec3 hot = mix(vec3(0.9, 0.22, 0.02) * 1.2, vec3(1.0, 0.55, 0.15) * 2.0, smoothstep(0.35, 0.75, s2));
      diffuseColor.rgb = mix(hot, vec3(0.12, 0.04, 0.02), crust * 0.85);
      float edge = smoothstep(0.0, 0.18, u) * smoothstep(1.0, 0.82, u);
      float ragged = smoothstep(0.15, 0.45, nn2(vec2(u * 5.0, flow * 1.5)) + edge * 0.6);
      diffuseColor.a = edge * ragged * (0.7 + 0.3 * s1) * smoothstep(0.0, 4.0, v);`);
  };
  m.customProgramCacheKey = () => "inferno-fall";
  return m;
}

// ---------------------------------------------------------------- GPU particles (billboards that always face the camera)
// One instanced quad per particle. All motion is worked out in the vertex shader from TIME, so the CPU does nothing.
// modes: "box" = drifts around the camera wherever it goes (embers, ash) | "rise" = rises from a spot, grows and fades
// (smoke) | "arc" = thrown up and falls back down (lava fountain, flying lava rocks)
function particles(n, o) {
  const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, 1);
  g.index = q.index; g.setAttribute("position", q.attributes.position); g.setAttribute("uv", q.attributes.uv);
  const P = new Float32Array(n * 3), Vv = new Float32Array(n * 3), S = new Float32Array(n * 4), C = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) o.init(i, P, Vv, S, C);
  g.setAttribute("aP", new THREE.InstancedBufferAttribute(P, 3)); g.setAttribute("aV", new THREE.InstancedBufferAttribute(Vv, 3));
  g.setAttribute("aS", new THREE.InstancedBufferAttribute(S, 4)); g.setAttribute("aC", new THREE.InstancedBufferAttribute(C, 3));
  g.instanceCount = n;
  const modes = {
    box: `float life = fract(time * aS.z + aS.y);
      vec3 p = aP + aV * time + vec3(sin(time * 0.7 + aS.y * 40.0) * 1.6, 0.0, cos(time * 0.55 + aS.y * 23.0) * 1.6);
      vec3 rel = mod(p - cameraPosition + BOX * 0.5, BOX) - BOX * 0.5;
      wp = cameraPosition + rel;
      size = aS.x * (0.55 + 0.45 * sin(time * 5.0 + aS.y * 60.0));
      float dd = length(rel); alpha = (1.0 - smoothstep(BOX.x * 0.28, BOX.x * 0.48, dd)) * smoothstep(1.0, 3.0, dd) * aS.w;`,
    rise: `float life = fract(time * aS.z + aS.y);
      wp = aP + aV * life + WIND * life * life;
      size = aS.x * (0.3 + life * 1.1);
      alpha = smoothstep(0.0, 0.1, life) * (1.0 - smoothstep(0.5, 1.0, life)) * aS.w;
      col = mix(COLA, COLB, smoothstep(0.0, 0.45, life)) * aC;
      rot = aS.y * 6.28 + time * 0.06 * (aS.y > 0.5 ? 1.0 : -1.0);`,
    arc: `float life = fract(time * aS.z + aS.y);
      float lag = aC.x; float tt = max(0.0, life * aS.w - lag);
      wp = aP + aV * tt + vec3(0.0, -0.5 * GRAV * tt * tt, 0.0);
      size = aS.x * (1.0 - lag * 2.5);
      alpha = smoothstep(0.0, 0.03, life) * (1.0 - smoothstep(0.8, 1.0, life)) * step(0.001, life * aS.w - lag);
      col = COLA;`,
  };
  const defs = Object.entries(o.defs || {}).map(([k, v]) => `#define ${k} ${v}`).join("\n");
  const mat = new THREE.ShaderMaterial({
    uniforms: { time: TIME, map: { value: o.tex }, fogCol: { value: new THREE.Color(o.fogCol ?? 0x7a3426) }, fogNear: { value: o.fogNear ?? 260 }, fogFar: { value: o.fogFar ?? 2000 } },
    vertexShader: `${defs}
      uniform float time, fogNear, fogFar; attribute vec3 aP, aV, aC; attribute vec4 aS;
      varying vec2 vUv; varying float vA, vF; varying vec3 vC;
      void main(){
        vec3 wp; float size; float alpha; vec3 col = aC; float rot = 0.0;
        ${modes[o.mode]}
        vec4 mv = viewMatrix * vec4(wp, 1.0);
        float cr = cos(rot), sr = sin(rot); vec2 pp = vec2(position.x * cr - position.y * sr, position.x * sr + position.y * cr);
        mv.xy += pp * size;
        gl_Position = projectionMatrix * mv;
        vUv = uv; vA = alpha; vC = col; vF = smoothstep(fogNear, fogFar, -mv.z);
      }`,
    fragmentShader: `${defs}
      uniform sampler2D map; uniform vec3 fogCol; varying vec2 vUv; varying float vA, vF; varying vec3 vC;
      void main(){
        vec4 t = texture2D(map, vUv);
        #ifdef ADD
          gl_FragColor = vec4(vC * t.a * (1.0 - vF), vA);
        #else
          gl_FragColor = vec4(mix(vC * t.rgb, fogCol, vF), t.a * vA);
        #endif
        if (gl_FragColor.a < 0.004) discard;
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    transparent: true, depthWrite: false, blending: o.defs && o.defs.ADD ? THREE.AdditiveBlending : THREE.NormalBlending,
  });
  const mesh = new THREE.Mesh(g, mat); mesh.frustumCulled = false; mesh.renderOrder = o.order ?? 3;
  return mesh;
}
const vec3s = (c) => `vec3(${c.r.toFixed(3)}, ${c.g.toFixed(3)}, ${c.b.toFixed(3)})`;

// ---------------------------------------------------------------- shared track bits
// sweep: a cross-section shape pulled along the track (rails, tunnel, bridge walls...). prof(k) returns [[d, y], ...]
// where d = sideways offset from the centre line (+ = right) and y = height above the road centre.
function sweep(T, i0, i1, step, prof, o = {}) {
  const pos = [], uv = [], idx = []; let rows = 0, M = 0;
  const list = []; for (let i = i0; i < i1; i += step) list.push(i); list.push(i1);
  for (const i of list) {
    // i may be a fraction (e.g. every half metre): blend between the two nearest samples
    const fi = Math.floor(i), fr = i - fi, k = T.wrapI(fi), k2 = T.wrapI(fi + 1), L = (A) => A[k] + (A[k2] - A[k]) * fr;
    let tx = L(T.TX), tz = L(T.TZ); const tl = Math.hypot(tx, tz) || 1; tx /= tl; tz /= tl;
    const rx = -tz, rz = tx, cX = L(T.X), cY = L(T.Y), cZ = L(T.Z), bk = L(T.BANK), P = prof(k, i); M = P.length; let ul = 0;
    P.forEach(([d, y], j) => {
      if (j) ul += Math.hypot(d - P[j - 1][0], y - P[j - 1][1]);
      pos.push(cX + rx * d, cY + (o.bank === false ? 0 : d * bk) + y, cZ + rz * d);
      uv.push(o.uLen ? ul * o.uLen : j / (M - 1), (i - i0) * T.ds * (o.vScale ?? 1));
    });
    if (rows) { const a = (rows - 1) * M, c = rows * M; for (let j = 0; j < M - 1; j++) idx.push(a + j, c + j, a + j + 1, a + j + 1, c + j, c + j + 1); }
    rows++;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
// Where the special sections are (computed from the track, so the road surface and the scenery always agree)
function sections(T) {
  if (T._inferno) return T._inferno;
  const tun = [idxNear(T, 274, -122), idxNear(T, 271, -26)];
  const j = T.jumps[0] || { i0: idxNear(T, 252, 40), len: 20 };
  const jumpEnd = j.i0 + j.len + 3;
  const c1 = jumpEnd + 15;               // the lava canyon right after the jump
  const c2 = idxNear(T, 160, 222);       // the old stone bridge over the lava river
  return (T._inferno = { tun, jumpEnd, c1, c2, wall: T.halfWidth + Math.max(...T.runoff) });
}

// ================================================================ ROAD SURFACE OPTIONS (used by the shared road builder)
export function surface(gfx, T) {
  const S = sections(T), rep = 24;
  const s0 = S.tun[0] * T.ds, s1 = S.tun[1] * T.ds;
  const A = TX.asphalt(gfx.scale);
  const roadMat = new THREE.MeshStandardMaterial({ map: roadTexture(), normalMap: A.normalMap, roughnessMap: A.roughnessMap, normalScale: new THREE.Vector2(0.45, 0.45), roughness: 0.62, metalness: 0.05, envMapIntensity: 1.25, color: 0xffffff });
  // inside the tunnel the road gets darker (it's indoors), with warm pools of lamp light; along both edges
  // thin cracks glow with lava underneath
  roadMat.onBeforeCompile = (sh) => {
    sh.uniforms.time = TIME;
    sh.fragmentShader = `uniform float time;\n${GLSL_NOISE}\n` + sh.fragmentShader
      .replace("#include <map_fragment>", `#include <map_fragment>
        float sAl = vMapUv.y * ${rep.toFixed(1)};
        float inT = smoothstep(${(s0 - 4).toFixed(1)}, ${(s0 + 6).toFixed(1)}, sAl) * (1.0 - smoothstep(${(s1 - 6).toFixed(1)}, ${(s1 + 4).toFixed(1)}, sAl));
        diffuseColor.rgb *= 1.0 - inT * 0.55;`)
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
        float ru = vMapUv.x, edge = min(ru, 1.0 - ru);
        float cn = nn2(vec2(ru * 60.0, sAl * 0.45)) * 0.7 + nn2(vec2(ru * 150.0, sAl * 1.3)) * 0.3;
        float crk = (1.0 - smoothstep(0.0, 0.035, abs(cn - 0.5))) * (1.0 - smoothstep(0.012, 0.03, edge)) * smoothstep(0.35, 0.6, nn2(vec2(3.0, sAl * 0.08)));
        float lampPool = pow(0.5 + 0.5 * cos(sAl * 0.6981), 6.0);
        totalEmissiveRadiance += vec3(1.0, 0.3, 0.04) * crk * 2.6 * (0.75 + 0.25 * sin(time * 2.0 + sAl)) + vec3(1.0, 0.42, 0.12) * inT * (0.025 + lampPool * 0.07);`);
  };
  roadMat.customProgramCacheKey = () => "inferno-road";
  const G = gravelTexture();
  const vergeMat = new THREE.MeshStandardMaterial({ map: G.map, emissive: 0xff5a10, emissiveMap: G.emissiveMap, emissiveIntensity: 1.6, roughness: 0.95 });
  vergeMat.onBeforeCompile = (sh) => {
    sh.uniforms.time = TIME;
    sh.fragmentShader = "uniform float time;\n" + sh.fragmentShader.replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
      totalEmissiveRadiance *= 0.6 + 0.4 * sin(time * 2.3 + vMapUv.y * 9.0 + vMapUv.x * 5.0);
      float sAv = vMapUv.y * 8.0; float inTv = smoothstep(${(s0 - 4).toFixed(1)}, ${(s0 + 6).toFixed(1)}, sAv) * (1.0 - smoothstep(${(s1 - 6).toFixed(1)}, ${(s1 + 4).toFixed(1)}, sAv));
      diffuseColor.rgb *= 1.0 - inTv * 0.5;`);
  };
  vergeMat.customProgramCacheKey = () => "inferno-verge";
  return { roadMaterial: roadMat, roadRepeat: rep, vergeMaterial: vergeMat, walls: false, noBoards: true };
}

// ================================================================ BUILD
export function build(scene, T, terrain, gfx, sky) {
  const group = new THREE.Group(); scene.add(group);
  const S = sections(T), r = rng(1234);
  const fogCol = new THREE.Color(sky && sky.S ? sky.S.fog : 0x7a3426), hazeCol = fogCol.clone().lerp(new THREE.Color(sky && sky.S ? sky.S.hor : 0xd0582c), 0.35);
  const view = gfx.view || 1500, P = gfx.particles ?? 1, high = view > 1500;
  const rockTex = rockTexture();
  const wall = S.wall;
  // more contrast than the shared "volcano" sky: smoky dark top, bright orange glow at the horizon,
  // and thinner haze close to the track (only changes this track's own copy of the sky)
  if (sky && sky.mat && sky.mat.uniforms) {
    const u = sky.mat.uniforms; u.top.value.set(0x120a0c); u.hor.value.set(0xffa858); u.bot.value.set(0x2a140e);
    u.cloudCol.value.set(0x1e1a1a); u.clouds.value = 0.7; // dark smoke, less red
  }
  // warm lava light filling the crater (stronger ambient from below, so the dark rock still reads)
  if (sky && sky.hemi) { sky.hemi.color.set(0xffc8a8); sky.hemi.groundColor.set(0x9a4a2a); sky.hemi.intensity = 2.7; }
  if (sky && sky.sun) sky.sun.intensity = 3.3;
  if (scene.fog) { scene.fog.color.set(0x5e3428); scene.fog.near = 380; scene.fog.far = view * 1.5; fogCol.set(0x5e3428); }

  // ---------- track bounds
  let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (let i = 0; i < T.N; i++) { minX = Math.min(minX, T.X[i]); maxX = Math.max(maxX, T.X[i]); minZ = Math.min(minZ, T.Z[i]); maxZ = Math.max(maxZ, T.Z[i]); }
  const cx = (minX + maxX) / 2, cz = (minZ + maxZ) / 2;
  let Rtrack = 0; for (let i = 0; i < T.N; i++) Rtrack = Math.max(Rtrack, Math.hypot(T.X[i] - cx, T.Z[i] - cz));
  const Rf = Rtrack + 280;               // where the crater rim cliffs start
  const half = Rf + 60;                  // our ground grid covers this square (half size)

  // ---------- "where is the track?" lookup, fast: a coarse grid of nearest centre-line samples
  const cs = 12, cn = Math.ceil(half * 2 / cs) + 1, coarse = new Int32Array(cn * cn);
  for (let gz = 0; gz < cn; gz++) for (let gx = 0; gx < cn; gx++) {
    const x = cx - half + gx * cs, z = cz - half + gz * cs; let bd = Infinity, bi = 0;
    for (let i = 0; i < T.N; i += 3) { const d2 = (x - T.X[i]) ** 2 + (z - T.Z[i]) ** 2; if (d2 < bd) { bd = d2; bi = i; } }
    coarse[gz * cn + gx] = bi;
  }
  const nearOut = { i: 0, dist: 0, d: 0 };
  function near(x, z) {
    const gx = clamp(Math.round((x - cx + half) / cs), 0, cn - 1), gz = clamp(Math.round((z - cz + half) / cs), 0, cn - 1);
    const c0 = coarse[gz * cn + gx]; let bd = Infinity, bi = c0;
    for (let k = -14; k <= 14; k++) { const i = T.wrapI(c0 + k), d2 = (x - T.X[i]) ** 2 + (z - T.Z[i]) ** 2; if (d2 < bd) { bd = d2; bi = i; } }
    nearOut.i = bi; nearOut.dist = Math.sqrt(bd); nearOut.d = (x - T.X[bi]) * -T.TZ[bi] + (z - T.Z[bi]) * T.TX[bi];
    return nearOut;
  }

  // ---------- the lava river: a smooth path that crosses under the track twice (the jump canyon + the stone bridge)
  const f1 = T.frameAt(S.c1 * T.ds, 0), f2 = T.frameAt(S.c2 * T.ds, 0);
  const P1 = (a) => [f1.x + f1.rx * a, f1.z + f1.rz * a], P2 = (a) => [f2.x + f2.rx * a, f2.z + f2.rz * a];
  const m1 = P1(95), m2 = P2(95);
  const ctrl = [[...P1(-Rf), 34], [...P1(-150), 20], [...P1(-45), 8.5], [...P1(0), 7.5], [...P1(45), 9], [...m1, 13],
    [(m1[0] + m2[0]) / 2 - 18, (m1[1] + m2[1]) / 2 - 10, 15], [...m2, 16], [...P2(50), 24], [...P2(0), 31], [...P2(-50), 26], [...P2(-150), 24], [...P2(-Rf), 34]];
  const riv = []; // dense points [x, z, halfWidth]
  for (let i = 0; i < ctrl.length - 1; i++) {
    const a = ctrl[Math.max(0, i - 1)], b = ctrl[i], c = ctrl[i + 1], d = ctrl[Math.min(ctrl.length - 1, i + 2)];
    const L = Math.hypot(c[0] - b[0], c[1] - b[1]), n = Math.max(2, Math.round(L / 6));
    for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t; const cr = (p0, p1, p2, p3) => 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3); riv.push([cr(a[0], b[0], c[0], d[0]), cr(a[1], b[1], c[1], d[1]), cr(a[2], b[2], c[2], d[2])]); }
  }
  riv.push(ctrl[ctrl.length - 1]);
  function riverEdge(x, z) { // distance outside the river's edge (negative = inside the river)
    let best = Infinity;
    for (let i = 0; i < riv.length - 1; i++) {
      const a = riv[i], b = riv[i + 1], ex = b[0] - a[0], ez = b[1] - a[1], L2 = ex * ex + ez * ez;
      let t = ((x - a[0]) * ex + (z - a[1]) * ez) / L2; t = clamp(t, 0, 1);
      const px = a[0] + ex * t - x, pz = a[1] + ez * t - z; const d = Math.sqrt(px * px + pz * pz) - (a[2] + (b[2] - a[2]) * t);
      if (d < best) best = d;
    }
    return best;
  }
  // the two places where the river cuts under the road: the road there is carried by a bridge
  const bridgeRange = (c) => { let a = c, b = c; while (a > c - 80 && riverEdge(T.X[T.wrapI(a)], T.Z[T.wrapI(a)]) < 7.5) a--; while (b < c + 80 && riverEdge(T.X[T.wrapI(b)], T.Z[T.wrapI(b)]) < 7.5) b++; return [a - 2, b + 2]; };
  const gapB = bridgeRange(S.c1), stoneB = bridgeRange(S.c2);
  const inRange = (i, R) => { const k = T.wrapI(i - R[0]); return k <= R[1] - R[0]; };

  // lava pools in the infield (s along lap, sideways d, radius)
  const pools = [[-150, 62, 24], [60, 58, 20], [330, 70, 26], [1500 % T.length, 70, 22]].map(([s, d, rr]) => { const f = T.frameAt(s, d); return [f.x, f.z, rr]; });
  // lava lakes outside the track [x, z, radiusX, radiusZ] (s along lap, sideways d, size)
  const lakes = [[470, -78, 170, 48], [660, -82, 110, 52], [-200, -110, 70, 50], [1650 % T.length, -150, 90, 60], [1250, -140, 70, 55]].map(([s, d, a, b]) => { const f = T.frameAt(s, d); return [f.x, f.z, a, b]; });

  // ---------- the height of the crater floor at any point
  function H(x, z) {
    const R = Math.hypot(x - cx, z - cz); if (R > Rf + 40) return LAVA - 8;
    const nb = near(x, z), i = nb.i, dist = nb.dist, inside = nb.d > 0;
    const wl = T.HW[i] + Math.max(...T.runoff) + 1.5;
    const trackG = T.Y[i] - 0.45 - Math.abs(T.BANK[i]) * wl;
    const n1 = fbmJ(x * 0.011, z * 0.011), rg = ridged(x * 0.02 + 5, z * 0.02);
    let land = inside ? LAVA + 4.5 + n1 * 13 + rg * 5 : LAVA + 4 + n1 * 8 + rg * 3;
    let lava = 0;
    if (inside) { for (const p of pools) { const e = Math.hypot(x - p[0], z - p[1]) - p[2] * (0.8 + 0.4 * vnoise(x * 0.05, z * 0.05)); lava = Math.max(lava, smooth(6, 0, e)); } }
    else {
      // outside the track: rock, with a few lava lakes (one big one under the cliff-top run)
      for (const L of lakes) { const e = Math.hypot((x - L[0]) / L[2], (z - L[1]) / L[3]) - 1 + (vnoise(x * 0.03, z * 0.03) - 0.5) * 0.35; lava = Math.max(lava, smooth(0.12, -0.02, e)); }
      land += smooth(Rtrack - 20, Rf + 20, R) * 70 * (0.5 + n1);   // the floor climbs towards the crater wall
    }
    const re = riverEdge(x, z), rv = smooth(6, 0, re);
    lava = Math.max(lava, rv);
    const isl = smooth(0.58, 0.72, fbmJ(x * 0.007 + 9, z * 0.007 + 3, 3)) * (inside ? 0 : 1) * (1 - rv);
    lava *= 1 - isl; land += isl * (8 + rg * 22);
    const natural = land + (LAVA - 4 - land) * lava;
    const B = inside ? 36 : 13;
    const t = smooth(0, 1, (dist - wl) / B);
    let h = trackG + (natural - trackG) * t;
    if ((inRange(i, gapB) || inRange(i, stoneB)) && rv > 0) h = h + (LAVA - 4.5 - h) * rv;
    return h;
  }

  // ---------- 1) the crater floor mesh (replaces the shared grass ground, which we hide)
  if (terrain && terrain.mesh) terrain.mesh.visible = false;
  const res = high ? 330 : 190;
  const gg = new THREE.PlaneGeometry(half * 2, half * 2, res, res); gg.rotateX(-Math.PI / 2);
  const gp = gg.attributes.position, gcol = new Float32Array(gp.count * 3), heights = new Float32Array(gp.count);
  const cAsh = new THREE.Color(0xb8a89e), cDark = new THREE.Color(0x6e625c), cRed = new THREE.Color(0xa05a40), tmpC = new THREE.Color();
  for (let i = 0; i < gp.count; i++) {
    const x = gp.getX(i) + cx, z = gp.getZ(i) + cz, h = H(x, z); gp.setY(i, h); heights[i] = h;
    const n = vnoise(x * 0.03, z * 0.03);
    tmpC.copy(cAsh).lerp(cDark, n * 0.8).lerp(cRed, clamp((LAVA + 7 - h) / 6, 0, 0.7) + vnoise(x * 0.008, z * 0.008) * 0.2);
    gcol[i * 3] = tmpC.r; gcol[i * 3 + 1] = tmpC.g; gcol[i * 3 + 2] = tmpC.b;
  }
  gg.setAttribute("color", new THREE.BufferAttribute(gcol, 3)); gg.computeVertexNormals();
  // steep slopes get darker (fresh basalt cliffs), flat ground keeps a dusting of ash
  const gn = gg.attributes.normal; for (let i = 0; i < gp.count; i++) { const k = 0.55 + 0.45 * smooth(0.55, 0.9, gn.getY(i)); gcol[i * 3] *= k; gcol[i * 3 + 1] *= k; gcol[i * 3 + 2] *= k; }
  const ground = new THREE.Mesh(gg, rockMat({ tex: rockTex, vc: true, cracks: 0.55, texScale: 0.06 }));
  ground.position.set(cx, 0, cz); ground.receiveShadow = true; group.add(ground);
  const heightAt = (x, z) => { // read the ground mesh height (same as what you see)
    const fx = ((x - cx) / (half * 2) + 0.5) * res, fz = ((z - cz) / (half * 2) + 0.5) * res;
    const ix = clamp(Math.floor(fx), 0, res - 1), iz = clamp(Math.floor(fz), 0, res - 1), tx = fx - ix, tz = fz - iz, W = res + 1;
    const a = heights[iz * W + ix], b = heights[iz * W + ix + 1], c = heights[(iz + 1) * W + ix], d = heights[(iz + 1) * W + ix + 1];
    return (a + (b - a) * tx) + ((c + (d - c) * tx) - (a + (b - a) * tx)) * tz;
  };

  // ---------- 2) the lava sea (one big disc; the ground hides it wherever the ground is higher)
  const lavaM = lavaMat();
  const sea = new THREE.Mesh(new THREE.CircleGeometry(Rf + 60, 120), lavaM); sea.rotation.x = -Math.PI / 2; sea.position.set(cx, LAVA, cz); group.add(sea);

  // ---------- 3) crater rim: a ring of jagged basalt cliffs all around (drawn without fog, with its own haze)
  const vdir = (() => { const s = sky && sky.sunDir ? sky.sunDir : new V3(0.25, 0.22, -0.94); const L = Math.hypot(s.x, s.z) || 1; return [s.x / L, s.z / L]; })();
  const aVol = Math.atan2(vdir[0], vdir[1]);
  const rimSegs = high ? 400 : 240, rimRows = 16, rimP = [], rimC = [], rimI = [], rimTop = [];
  const crest = (a) => {
    let dA = Math.abs(a - aVol); dA = Math.min(dA, Math.PI * 2 - dA);
    const low = 0.4 + 0.6 * smooth(0.15, 0.75, dA);         // lower towards the volcano so you can see it
    return (80 + fbmJ(Math.cos(a) * 3 + 10, Math.sin(a) * 3, 4) * 150 + ridged(Math.cos(a) * 14, Math.sin(a) * 14) * 70 + Math.pow(vnoise(a * 90, 3), 3) * 45) * low;
  };
  const cR1 = new THREE.Color(0x4a3c36), cR2 = new THREE.Color(0x7a665c), cHot = new THREE.Color(0x9a3a18);
  for (let i = 0; i <= rimSegs; i++) {
    const a = i / rimSegs * Math.PI * 2, Hc = crest(a), sa = Math.sin(a), ca = Math.cos(a);
    rimTop.push(Hc);
    for (let j = 0; j <= rimRows; j++) {
      const t = j / rimRows; let rad, y;
      if (t <= 0.7) { const u = t / 0.7; rad = Rf - 30 + u * 85 + Math.sin(a * 23 + u * 5) * 8 * u; y = LAVA - 6 + (Hc + 6) * Math.pow(u, 0.75) + (vnoise(a * 40, u * 6) - 0.5) * 16 * u * (1 - u) * 4; }
      else { const u = (t - 0.7) / 0.3; rad = Rf + 55 + u * 320; y = Hc * (1 - u * 0.75); }
      rimP.push(cx + sa * rad, y, cz + ca * rad);
      const c = cR1.clone().lerp(cR2, vnoise(a * 60, t * 8) * 0.8 + t * 0.2); if (t < 0.12) c.lerp(cHot, (0.12 - t) / 0.12);
      rimC.push(c.r, c.g, c.b);
    }
  }
  for (let i = 0; i < rimSegs; i++) for (let j = 0; j < rimRows; j++) { const a = i * (rimRows + 1) + j, b = a + 1, c = a + rimRows + 1, d = c + 1; rimI.push(a, c, b, b, c, d); }
  const rg2 = new THREE.BufferGeometry(); rg2.setAttribute("position", new THREE.Float32BufferAttribute(rimP, 3)); rg2.setAttribute("color", new THREE.Float32BufferAttribute(rimC, 3)); rg2.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(rimP.length / 3 * 2), 2)); rg2.setIndex(rimI); rg2.computeVertexNormals();
  const rim = new THREE.Mesh(rg2, rockMat({ tex: rockTex, vc: true, cracks: 0.9, texScale: 0.025, fog: false, haze: hazeCol, hazeAmt: 0.55, side: THREE.DoubleSide }));
  rim.renderOrder = -4; group.add(rim);

  // ---------- 4) lava falls: curtains of lava that follow the shape of a cliff down to the lava below
  const fallPos = [], fallUv = [], fallIdx = [], fallBases = [];
  function addFall(path, w) { // path = [[x, y, z], ...] from top to bottom
    if (path.length < 3) return;
    const base = fallPos.length / 3; let v = 0; const seed = r() * 10;
    for (let k = 0; k < path.length; k++) {
      const p = path[k], q = path[Math.min(path.length - 1, k + 1)], o = path[Math.max(0, k - 1)];
      let dx = q[0] - o[0], dz = q[2] - o[2]; const L = Math.hypot(dx, dz) || 1; dx /= L; dz /= L;
      if (k) v += Math.hypot(p[0] - path[k - 1][0], p[1] - path[k - 1][1], p[2] - path[k - 1][2]);
      const ww = w * (0.75 + 0.35 * Math.sin(k * 0.5 + seed) - k / path.length * 0.35) / 2;
      const wob = Math.sin(v * 0.22 + seed * 3) * w * 0.18; // the stream wanders a little sideways
      const px = p[0] - dz * wob, pz = p[2] + dx * wob;
      fallPos.push(px - dz * ww, p[1], pz + dx * ww, px + dz * ww, p[1], pz - dx * ww); fallUv.push(0, v, 1, v);
      if (k) { const a = base + (k - 1) * 2; fallIdx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    }
    const last = path[path.length - 1]; fallBases.push([last[0], LAVA, last[2], w]);
  }
  // falls from the road's cliff edge down to the lava sea / river (march outwards and downhill)
  function cliffFall(i, side, w) {
    const f = T.frameAt(i * T.ds, side * (wall + 2.5)); let x = f.x, z = f.z; const dx = f.rx * side, dz = f.rz * side;
    const path = []; let y0 = heightAt(x, z);
    for (let k = 0; k < 45; k++) {
      const h = heightAt(x, z); path.push([x, Math.max(h, LAVA) + 0.7, z]);
      if (h <= LAVA + 0.2) break;
      x += dx * 2; z += dz * 2;
    }
    const last = path[path.length - 1], horiz = (path.length - 1) * 2;
    if (heightAt(last[0], last[2]) <= LAVA + 0.3 && y0 - LAVA > 8 && horiz < (y0 - LAVA) * 1.3) addFall(path, w);
  }
  for (let i = 300; i < 1010; i += 14 + Math.floor(r() * 30)) if (!inRange(i, [S.tun[0] - 10, S.tun[1] + 10]) && r() < 0.6) cliffFall(i, -1, 4 + r() * 11);
  for (const c of [gapB, stoneB]) for (const side of [-1, 1]) { cliffFall(c[0] - 4, side, 6 + r() * 4); cliffFall(c[1] + 4, side, 6 + r() * 4); }
  // falls down the inside of the crater rim
  for (let n = 0; n < 0; n++) {
    const i = Math.floor((n + r() * 0.6) / 16 * rimSegs), path = [];
    for (let j = Math.floor(rimRows * 0.62); j >= 0; j--) { const v = (i * (rimRows + 1) + j) * 3; const a = i / rimSegs * Math.PI * 2; path.push([rimP[v] - Math.sin(a) * 2, rimP[v + 1] + 0.5, rimP[v + 2] - Math.cos(a) * 2]); }
    addFall(path, 14 + r() * 18);
  }
  const fg = new THREE.BufferGeometry(); fg.setAttribute("position", new THREE.Float32BufferAttribute(fallPos, 3)); fg.setAttribute("uv", new THREE.Float32BufferAttribute(fallUv, 2)); fg.setIndex(fallIdx);
  const falls = new THREE.Mesh(fg, fallMat()); falls.renderOrder = 1; group.add(falls);

  // ---------- 5) the volcano: a tall cone with a glowing crater and lava streams running down its front
  const vd = Math.min(Rf + 620, view * 1.4 + 200);
  const gridF = T.frameAt(-30, 0);
  const VX = gridF.x + vdir[0] * (vd + Math.hypot(gridF.x - cx, gridF.z - cz) * 0.4), VZ = gridF.z + vdir[1] * (vd + Math.hypot(gridF.x - cx, gridF.z - cz) * 0.4);
  const Hv = 430, Rb = 620, Rc = 70;
  const vRings = high ? 70 : 44, vSegs = high ? 260 : 150, vp = [], vc = [], vgl = [], vi = [];
  const aFront = Math.atan2(cx - VX, cz - VZ);
  const streams = []; for (let k = 0; k < 4; k++) streams.push([aFront + (k - 1.5) * 0.42 + (r() - 0.5) * 0.25, 0.3 + r() * 0.45, r() * 10]);
  const vcA = new THREE.Color(0x3a302c), vcB = new THREE.Color(0x1c1716), vcT = new THREE.Color(0x5a2818);
  for (let ri = 0; ri <= vRings; ri++) {
    const u = ri / vRings, rad = u < 0.1 ? Rc * (u / 0.1) : Rc + (Rb - Rc) * Math.pow((u - 0.1) / 0.9, 1.25);
    for (let si = 0; si <= vSegs; si++) {
      const a = si / vSegs * Math.PI * 2;
      const fl = rad <= Rc ? 0 : (rad - Rc) / (Rb - Rc);
      let h = rad <= Rc ? Hv - 55 + 55 * Math.pow(rad / Rc, 3) : Hv * Math.pow(1 - fl, 1.9);
      const gully = Math.sin(a * 29 + fbmJ(a * 3, fl * 4) * 6) * 0.5 + 0.5;
      h += (gully * 22 + (fbmJ(a * 9, fl * 7) - 0.5) * 40) * Math.sin(Math.min(1, fl * 1.2) * Math.PI) * (rad > Rc ? 1 : 0);
      if (rad > Rc && rad < Rc + 12) h += 8; // rim lip
      vp.push(VX + Math.sin(a) * rad, h - 40, VZ + Math.cos(a) * rad);
      const c = vcA.clone().lerp(vcB, gully * 0.7).lerp(vcT, clamp(1 - fl * 3, 0, 1) * 0.8); vc.push(c.r, c.g, c.b);
      let gl = rad <= Rc ? 1.6 : 0;
      for (const [sa, len, ph] of streams) {
        const wig = sa + Math.sin(fl * 7 + ph) * 0.09 + Math.sin(fl * 19 + ph * 2) * 0.03;
        let dA = Math.abs(a - wig); dA = Math.min(dA, Math.PI * 2 - dA);
        const w = 2.5 + rad * 0.012; const across = dA * rad / w;
        if (fl < len) gl = Math.max(gl, Math.exp(-across * across) * (1 - smooth(len * 0.6, len, fl)) * (1.4 - fl));
      }
      vgl.push(gl);
    }
  }
  for (let ri = 0; ri < vRings; ri++) for (let si = 0; si < vSegs; si++) { const a = ri * (vSegs + 1) + si, b = a + 1, c = a + vSegs + 1, d = c + 1; vi.push(a, b, c, b, d, c); }
  const vg = new THREE.BufferGeometry(); vg.setAttribute("position", new THREE.Float32BufferAttribute(vp, 3)); vg.setAttribute("color", new THREE.Float32BufferAttribute(vc, 3)); vg.setAttribute("aGlow", new THREE.Float32BufferAttribute(vgl, 1)); vg.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(vp.length / 3 * 2), 2)); vg.setIndex(vi); vg.computeVertexNormals();
  const volcano = new THREE.Mesh(vg, rockMat({ tex: rockTex, vc: true, cracks: 0.3, texScale: 0.02, fog: false, haze: hazeCol, hazeAmt: 0.18, glowAttr: true, side: THREE.DoubleSide }));
  volcano.renderOrder = -6; group.add(volcano);
  const craterTop = new V3(VX, Hv - 30, VZ);
  // glow above the crater
  const glowMat = new THREE.SpriteMaterial({ map: TX.glowDot(), color: new THREE.Color(1.0, 0.42, 0.12).multiplyScalar(2.2), blending: THREE.AdditiveBlending, depthWrite: false, fog: false, transparent: true });
  const glow = new THREE.Sprite(glowMat); glow.scale.set(420, 260, 1); glow.position.copy(craterTop).add(new V3(0, 10, 0)); glow.renderOrder = -3; group.add(glow);

  // ---------- 6) particles: volcano plume, lava fountain, flying lava rocks, smoke columns, embers, ash
  const smokeTex = TX.smokePuff(), dotTex = TX.glowDot();
  const awayX = -Math.sin(aFront), awayZ = -Math.cos(aFront);
  // big smoke plume rising out of the crater and drifting sideways
  const nPlume = Math.round(46 * Math.max(0.6, P));
  group.add(particles(nPlume, {
    mode: "rise", tex: smokeTex, fogNear: 1e6, fogFar: 2e6, order: -2,
    defs: { WIND: "vec3(260.0, 60.0, 90.0)", COLA: vec3s(new THREE.Color(0.55, 0.2, 0.08)), COLB: vec3s(new THREE.Color(0.11, 0.085, 0.08)) },
    init(i, Pp, Vv, Ss, Cc) { Pp.set([VX + (r() - 0.5) * 70, Hv - 40, VZ + (r() - 0.5) * 70], i * 3); Vv.set([(r() - 0.5) * 120, 420 + r() * 260, (r() - 0.5) * 120], i * 3); Ss.set([130 + r() * 110, i / nPlume + r() * 0.02, 1 / (26 + r() * 6), 0.75], i * 4); const k = 0.8 + r() * 0.4; Cc.set([k, k, k], i * 3); },
  }));
  // lava fountain spraying out of the crater
  const nFount = Math.round(110 * Math.max(0.5, P));
  group.add(particles(nFount, {
    mode: "arc", tex: dotTex, fogNear: 1e6, fogFar: 2e6, order: -1, defs: { ADD: 1, GRAV: "40.0", COLA: vec3s(new THREE.Color(1.0, 0.45, 0.1).multiplyScalar(3)) },
    init(i, Pp, Vv, Ss, Cc) { const a = r() * 6.28, sp = 8 + r() * 26; Pp.set([VX, Hv - 30, VZ], i * 3); Vv.set([Math.sin(a) * sp, 55 + r() * 55, Math.cos(a) * sp], i * 3); Ss.set([5 + r() * 7, r(), 1 / (3 + r() * 2), 3 + r() * 2], i * 4); Cc.set([0, 0, 0], i * 3); },
  }));
  // flying lava rocks with fiery trails, thrown sideways/away so they always land far from the track
  const nRocks = 9, trail = 7;
  group.add(particles(nRocks * trail, {
    mode: "arc", tex: dotTex, fogNear: 1e6, fogFar: 2e6, order: -1, defs: { ADD: 1, GRAV: "30.0", COLA: vec3s(new THREE.Color(1.0, 0.5, 0.14).multiplyScalar(3.5)) },
    init(i, Pp, Vv, Ss, Cc) {
      const rk = Math.floor(i / trail), tj = i % trail, rr = rng(900 + rk);
      const side = rk % 2 ? 1 : -1, ang = Math.atan2(awayX, awayZ) + side * (0.6 + rr() * 0.9), sp = 45 + rr() * 35;
      Pp.set([VX, Hv - 20, VZ], i * 3); Vv.set([Math.sin(ang) * sp, 85 + rr() * 35, Math.cos(ang) * sp], i * 3);
      Ss.set([(tj ? 16 : 22) - tj * 1.6, rk / nRocks + rr() * 0.05, 1 / (11 + rr() * 6), 7.5], i * 4); Cc.set([tj * 0.07, 0, 0], i * 3);
    },
  }));
  // smoke columns rising from the lava sea and from the bottoms of the lava falls
  const smokeSpots = [];
  for (let n = 0; n < 9; n++) { const a = r() * 6.28, d = Rtrack + 60 + r() * 180; const x = cx + Math.sin(a) * d, z = cz + Math.cos(a) * d; if (heightAt(x, z) < LAVA + 0.5) smokeSpots.push([x, z, 1]); }
  for (let n = 0; n < fallBases.length; n += 3) smokeSpots.push([fallBases[n][0], fallBases[n][2], 0.6]);
  const perCol = Math.round(12 * Math.max(0.5, P)), nSmoke = smokeSpots.length * perCol;
  if (nSmoke) group.add(particles(nSmoke, {
    mode: "rise", tex: smokeTex, fogCol, fogNear: 380, fogFar: view * 1.5, order: 2,
    defs: { WIND: "vec3(30.0, 0.0, 12.0)", COLA: vec3s(new THREE.Color(0.42, 0.2, 0.12)), COLB: vec3s(new THREE.Color(0.1, 0.085, 0.08)) },
    init(i, Pp, Vv, Ss, Cc) { const s = smokeSpots[Math.floor(i / perCol)], k = s[2]; Pp.set([s[0] + (r() - 0.5) * 8, LAVA, s[1] + (r() - 0.5) * 8], i * 3); Vv.set([(r() - 0.5) * 20, (90 + r() * 60) * k, (r() - 0.5) * 20], i * 3); Ss.set([(22 + r() * 16) * k, (i % perCol) / perCol + r() * 0.03, 1 / (16 + r() * 5), 0.55], i * 4); Cc.set([1, 1, 1], i * 3); },
  }));
  // glowing embers floating up all around the camera
  const nEmb = Math.round(900 * P);
  group.add(particles(nEmb, {
    mode: "box", tex: dotTex, fogCol, fogNear: 60, fogFar: 140, order: 4, defs: { ADD: 1, BOX: "vec3(110.0, 40.0, 110.0)" },
    init(i, Pp, Vv, Ss, Cc) { Pp.set([r() * 110, r() * 40, r() * 110], i * 3); Vv.set([0.6 + r() * 1.2, 1.2 + r() * 2.2, 0.3 + r() * 0.8], i * 3); Ss.set([0.12 + r() * 0.22, r(), 0, 1], i * 4); const c = new THREE.Color(1, 0.35 + r() * 0.35, 0.08).multiplyScalar(4 + r() * 4); Cc.set([c.r, c.g, c.b], i * 3); },
  }));
  // grey ash flakes slowly falling
  const nAsh = Math.round(700 * P);
  group.add(particles(nAsh, {
    mode: "box", tex: dotTex, fogCol, fogNear: 60, fogFar: 140, order: 4, defs: { BOX: "vec3(90.0, 36.0, 90.0)" },
    init(i, Pp, Vv, Ss, Cc) { Pp.set([r() * 90, r() * 36, r() * 90], i * 3); Vv.set([0.9 + r() * 0.8, -(0.6 + r() * 0.9), 0.4 + r() * 0.5], i * 3); Ss.set([0.07 + r() * 0.08, r(), 0, 0.6], i * 4); const g = 0.25 + r() * 0.2; Cc.set([g * 1.1, g, g * 0.95], i * 3); },
  }));
  // ember sparks rising from the bottoms of the lava falls and the river under the bridges
  const sparkSpots = fallBases.filter((b) => Math.hypot(b[0] - cx, b[2] - cz) < Rtrack + 120);
  const perS = Math.round(26 * P), nSpark = sparkSpots.length * perS;
  if (nSpark) group.add(particles(nSpark, {
    mode: "rise", tex: dotTex, fogCol, fogNear: 200, fogFar: view, order: 4, defs: { ADD: 1, WIND: "vec3(4.0, 0.0, 2.0)", COLA: vec3s(new THREE.Color(1, 0.6, 0.2).multiplyScalar(5)), COLB: vec3s(new THREE.Color(1, 0.25, 0.05).multiplyScalar(2)) },
    init(i, Pp, Vv, Ss, Cc) { const s = sparkSpots[Math.floor(i / perS)]; Pp.set([s[0] + (r() - 0.5) * s[3], LAVA + 0.5, s[2] + (r() - 0.5) * s[3]], i * 3); Vv.set([(r() - 0.5) * 8, 14 + r() * 22, (r() - 0.5) * 8], i * 3); Ss.set([0.5 + r() * 0.5, r(), 1 / (2.5 + r() * 2), 1], i * 4); Cc.set([1, 1, 1], i * 3); },
  }));

  // ---------- 7) jagged rock spires with glowing cracks (instanced: a few shapes, many copies)
  const spireMat = rockMat({ tex: rockTex, color: 0x8a7a72, cracks: 1.3, texScale: 0.09 });
  function spireGeo(seed, parts) {
    const rr = rng(seed), list = [];
    for (let p = 0; p < parts; p++) {
      const h = 6 + rr() * 10, g = new THREE.CylinderGeometry(0.4 + rr() * 0.8, 2.2 + rr() * 1.6, h, 7, 5);
      const pa = g.attributes.position;
      for (let k = 0; k < pa.count; k++) { const y = pa.getY(k); const j = (vnoise(pa.getX(k) * 0.9 + seed, y * 0.6 + p * 7) - 0.5) * 1.4; pa.setX(k, pa.getX(k) * (1 + j * 0.5)); pa.setZ(k, pa.getZ(k) * (1 + j * 0.5)); }
      g.computeVertexNormals();
      list.push(at(g, (rr() - 0.5) * 4 * (p ? 1 : 0), h / 2 - 1, (rr() - 0.5) * 4 * (p ? 1 : 0), (rr() - 0.5) * 0.35, rr() * 6, (rr() - 0.5) * 0.35, p ? 0.6 + rr() * 0.4 : 1));
    }
    return mergeGeos(list);
  }
  const spireGeos = [spireGeo(3, 3), spireGeo(8, 4), spireGeo(13, 2)];
  const spots = [[], [], []];
  const keepOut = []; // places the spires must not cover (gantry, tunnel mouths, bridges)
  for (const i of [0, S.tun[0], S.tun[1], gapB[0], gapB[1], stoneB[0], stoneB[1]]) { const f = T.frameAt(i * T.ds, 0); keepOut.push([f.x, f.z, 40]); }
  const nSp = Math.round(420 * (gfx.trees ?? 1));
  for (let tries = 0; spots[0].length + spots[1].length + spots[2].length < nSp && tries < nSp * 30; tries++) {
    const a = r() * 6.28, d = r() < 0.65 ? r() * (Rtrack + 40) : Rtrack + r() * 240, x = cx + Math.sin(a) * d, z = cz + Math.cos(a) * d;
    const nb = near(x, z), inside = nb.d > 0, gap = nb.dist - (T.HW[nb.i] + Math.max(...T.runoff));
    if (gap < (inside ? 26 : 7)) continue;
    if (keepOut.some((k) => Math.hypot(x - k[0], z - k[1]) < k[2])) continue;
    const y = heightAt(x, z); if (y < LAVA + 0.5 && r() < 0.6) continue;
    const big = gap > 60 ? 1.6 + r() * 2.4 : 0.6 + r() * 1.1;
    spots[Math.floor(r() * 3)].push([x, Math.max(y, LAVA) - 0.8, z, big * (inside ? 0.8 : 1), r() * 6.28]);
  }
  const mtx = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new V3(), pv = new V3(), eu = new THREE.Euler();
  spots.forEach((list, k) => {
    if (!list.length) return;
    const im = new THREE.InstancedMesh(spireGeos[k], spireMat, list.length);
    list.forEach((s, i) => { q.setFromEuler(eu.set(0, s[4], 0)); sc.set(s[3], s[3] * (0.8 + hash2(i, k) * 0.7), s[3]); mtx.compose(pv.set(s[0], s[1], s[2]), q, sc); im.setMatrixAt(i, mtx); });
    im.castShadow = true; im.receiveShadow = true; group.add(im);
  });

  // ---------- 8) the tunnel through the summit rock (lava-lit inside)
  const dW = wall + 1.6, tA = S.tun[0], tB = S.tun[1];
  const tubeProf = (k, i) => {
    const pts = [[-dW, -1.2], [-dW, 3.6]];
    for (let a = 1; a < 15; a++) { const th = Math.PI - a / 15 * Math.PI; pts.push([Math.cos(th) * dW, 3.6 + Math.sin(th) * 7.4]); }
    pts.push([dW, 3.6], [dW, -1.2]);
    return pts.map(([d, y], j) => { const n = (vnoise(i * 0.12, j * 0.9) - 0.5) * 1.6; const L = Math.hypot(d, y - 3.6) || 1; return j === 0 || j === pts.length - 1 ? [d, y] : [d + d / L * n * 0.6, y + (y - 3.6) / L * n * 0.6]; });
  };
  const tunnelMat = rockMat({ tex: rockTex, color: 0x6a5a54, cracks: 0.9, crackScale: 2.6, warm: 1, texScale: 0.12, side: THREE.DoubleSide });
  const tube = new THREE.Mesh(sweep(T, tA, tB, 2, tubeProf, { uLen: 0.1, vScale: 0.1 }), tunnelMat); tube.castShadow = tube.receiveShadow = true; group.add(tube);
  const sideG = (k, side) => { const f = T.frameAt(k * T.ds, side * (dW + 55)); return heightAt(f.x, f.z) - T.Y[T.wrapI(k)] - 3; };
  const moundProf = (k, i) => {
    const pts = [[-(dW + 55), sideG(k, -1)], [-(dW + 34), 7], [-(dW + 16), 14.5], [-(dW + 3), 15.8], [0, 18], [dW + 3, 15.8], [dW + 16, 14.5], [dW + 34, 7], [dW + 55, sideG(k, 1)]];
    return pts.map(([d, y], j) => [d, y + (j && j < pts.length - 1 ? vnoise(i * 0.08 + 3, j * 1.3) * 7 : 0)]);
  };
  const mound = new THREE.Mesh(sweep(T, tA, tB, 3, moundProf, { uLen: 0.1, vScale: 0.1 }), rockMat({ tex: rockTex, color: 0x7a6a62, cracks: 1.2, texScale: 0.07, side: THREE.DoubleSide }));
  mound.castShadow = mound.receiveShadow = true; group.add(mound);
  // the two tunnel mouths: rock faces joining the inside shape to the outside shape
  function resample(pts, n) {
    const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const out = []; for (let k = 0; k < n; k++) { const s = k / (n - 1) * L[L.length - 1]; let j = 1; while (j < L.length - 1 && L[j] < s) j++; const t = (s - L[j - 1]) / Math.max(1e-6, L[j] - L[j - 1]); out.push([pts[j - 1][0] + (pts[j][0] - pts[j - 1][0]) * t, pts[j - 1][1] + (pts[j][1] - pts[j - 1][1]) * t]); }
    return out;
  }
  const portalPos = [], portalIdx = [];
  for (const i of [tA, tB]) {
    const k = T.wrapI(i), A = resample(tubeProf(k, i), 30), B = resample(moundProf(k, i), 30), rx = -T.TZ[k], rz = T.TX[k], base = portalPos.length / 3;
    for (const [pts, push] of [[A, 0], [B, 0]]) for (const [d, y] of pts) portalPos.push(T.X[k] + rx * d, T.Y[k] + d * T.BANK[k] + y, T.Z[k] + rz * d);
    for (let j = 0; j < 29; j++) portalIdx.push(base + j, base + 30 + j, base + j + 1, base + j + 1, base + 30 + j, base + 31 + j);
  }
  const pg = new THREE.BufferGeometry(); pg.setAttribute("position", new THREE.Float32BufferAttribute(portalPos, 3)); pg.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(portalPos.length / 3 * 2), 2)); pg.setIndex(portalIdx); pg.computeVertexNormals();
  const portals = new THREE.Mesh(pg, rockMat({ tex: rockTex, color: 0x7a6a62, cracks: 1.4, texScale: 0.09, side: THREE.DoubleSide })); portals.castShadow = true; group.add(portals);
  // stone arch frames around each mouth + a sign over the entrance
  const darkSteel = new THREE.MeshStandardMaterial({ color: 0x2a2624, metalness: 0.6, roughness: 0.45 });
  const stoneMat = rockMat({ tex: brickTexture(), color: 0xb8a8a0, cracks: 0.25, texScale: 0.22 });
  for (const [i, dir] of [[tA, -1], [tB, 1]]) {
    const f = T.frameAt(i * T.ds + dir * 0.6, 0), pts = [];
    for (let a = 0; a <= 20; a++) { const th = Math.PI - a / 20 * Math.PI; pts.push(new V3(Math.cos(th) * (dW + 0.6), 3.6 + Math.sin(th) * 8.0, 0)); }
    pts.unshift(new V3(-(dW + 0.6), -1, 0)); pts.push(new V3(dW + 0.6, -1, 0));
    const frame = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 1.1, 6), stoneMat);
    frame.position.set(f.x, f.y, f.z); frame.rotation.y = f.yaw + Math.PI / 2 - Math.PI / 2; frame.castShadow = true;
    const g = new THREE.Group(); g.position.set(f.x, f.y, f.z); g.rotation.y = f.yaw - Math.PI / 2 + Math.PI / 2; frame.position.set(0, 0, 0);
    frame.rotation.set(0, Math.PI / 2 - Math.PI / 2, 0); g.add(frame); g.rotation.y = f.yaw + Math.PI / 2; frame.rotation.y = -Math.PI / 2; group.add(g);
    if (dir < 0) {
      const tex = TX.banner([{ t: "INFERNO TUNNEL", size: 84 }], { w: 1024, h: 160, bg: ["#3a0608", "#c8121e", "#3a0608"], checker: true });
      const sign = new THREE.Mesh(new THREE.PlaneGeometry(16, 2.5), new THREE.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.55, roughness: 0.5 }));
      sign.position.set(0, 13.4, -1.4); sign.rotation.y = Math.PI / 2; g.add(sign);
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.4, 3.0, 16.6), darkSteel); back.position.set(0.25 - 1.4 * 0, 13.4, 0); back.position.x = 0; back.position.z = 0; g.add(back);
      sign.position.set(0.25, 13.4, 0); sign.rotation.y = Math.PI / 2;
    }
  }
  // lava gutters along the tunnel walls (just outside the driving area)
  const gut = new THREE.Mesh(sweep(T, tA - 3, tB + 3, 2, () => [[-(dW - 0.1), -0.55], [-(wall + 0.35), -0.55]]), lavaM); group.add(gut);
  const gut2 = new THREE.Mesh(sweep(T, tA - 3, tB + 3, 2, () => [[wall + 0.35, -0.55], [dW - 0.1, -0.55]]), lavaM); group.add(gut2);
  const kerb = (side) => sweep(T, tA - 3, tB + 3, 2, () => side < 0 ? [[-(wall + 0.35), -0.6], [-(wall + 0.35), 0.35], [-(wall), 0.35], [-wall, -0.3]] : [[wall, -0.3], [wall, 0.35], [wall + 0.35, 0.35], [wall + 0.35, -0.6]]);
  for (const s of [-1, 1]) { const m = new THREE.Mesh(kerb(s), stoneMat); m.receiveShadow = true; group.add(m); }

  // ---------- 9) bridges: the old stone arch bridge (wide river) and the steel bridge over the jump canyon
  const brickMat = stoneMat;
  { // stone bridge with three arches
    const [b0, b1] = stoneB, L = (b1 - b0) * T.ds, pw = 5, span = (L - 4 * pw) / 3, dO = wall + 1.4, dI = wall + 0.25;
    const intrados = (i) => {
      const s = (i - b0) * T.ds; if (s < pw || s > L - pw) return LAVA - 6;
      const sl = s - pw, k = Math.floor(sl / (span + pw)), w = sl - k * (span + pw); if (w > span || k > 2) return LAVA - 6;
      const crown = T.Y[T.wrapI(Math.floor(i))] - 2.4, spring = LAVA + 2.5, x = (w - span / 2) / (span / 2);
      return spring + (crown - spring) * Math.sqrt(Math.max(0, 1 - x * x));
    };
    const step = 0.5;
    for (const side of [-1, 1]) {
      // outer face (the arch "spandrel" wall), top cap, inner parapet face
      const g = sweep(T, b0, b1, step, (k, i) => { const y0 = intrados(i) - (T.Y[k] + (T.Y[T.wrapI(k + 1)] - T.Y[k]) * (i - Math.floor(i))); return [[side * dO, y0], [side * dO, 1.3], [side * dI, 1.3], [side * dI, 0.0]]; }, { bank: false, uLen: 0.25, vScale: 0.25 });
      const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial()); m.material = brickMat; m.material.side = THREE.DoubleSide; m.castShadow = m.receiveShadow = true; group.add(m);
    }
    const under = new THREE.Mesh(sweep(T, b0, b1, step, (k, i) => { const y0 = intrados(i) - (T.Y[k] + (T.Y[T.wrapI(k + 1)] - T.Y[k]) * (i - Math.floor(i))); return [[-dO, y0], [dO, y0]]; }, { bank: false, uLen: 0.25, vScale: 0.25 }), brickMat); under.receiveShadow = true; group.add(under);
    // a slab under the road (closes the gap between the road and the arch top)
    const slab = new THREE.Mesh(sweep(T, b0, b1, 1, () => [[-dO, -0.5], [-dO, -1.6], [dO, -1.6], [dO, -0.5]], { uLen: 0.25, vScale: 0.25 }), brickMat); group.add(slab);
  }
  { // steel bridge over the canyon after the jump
    const [b0, b1] = gapB, dO = wall + 0.9;
    const side = (s) => sweep(T, b0, b1, 1, () => [[s * (wall + 0.2), 0.0], [s * (wall + 0.2), 1.0], [s * dO, 1.0], [s * dO, -2.6], [s * (wall - 2), -2.6], [s * (wall - 2), -0.6]], { uLen: 0.3, vScale: 0.3 });
    for (const s of [-1, 1]) { const m = new THREE.Mesh(side(s), darkSteel); m.material.side = THREE.DoubleSide; m.castShadow = true; group.add(m); }
    const deck = new THREE.Mesh(sweep(T, b0, b1, 1, () => [[-dO, -0.6], [dO, -0.6]]), darkSteel); group.add(deck);
    // glowing warning stripe on the girders
    const stripeMat = new THREE.MeshStandardMaterial({ color: 0x331100, emissive: 0xff7a10, emissiveIntensity: 2.2 });
    for (const s of [-1, 1]) group.add(new THREE.Mesh(sweep(T, b0, b1, 1, () => [[s * (dO + 0.02), 0.35], [s * (dO + 0.02), 0.6]]), stripeMat));
  }

  // ---------- 10) barriers: wooden posts + planks with a steel top rail, lamps on the posts, chevrons on corners
  const skip = (i) => inRange(i, [tA - 2, tB + 2]) || inRange(i, stoneB) || inRange(i, gapB);
  const posts = [], lamps = [];
  const runs = []; let st = -1;
  for (let i = 0; i <= T.N; i++) { const on = i < T.N && !skip(i); if (on && st < 0) st = i; if ((!on || i === T.N) && st >= 0) { runs.push([st, i - 1]); st = -1; } }
  const woodMat = new THREE.MeshStandardMaterial({ map: woodTexture(), roughness: 0.85, side: THREE.DoubleSide });
  const railMat = new THREE.MeshStandardMaterial({ color: 0x9a948e, metalness: 0.75, roughness: 0.35, side: THREE.DoubleSide });
  const railGeos = [], plankGeos = [];
  for (const [a, b] of runs) for (const s of [-1, 1]) {
    const d = s * (wall + 0.4);
    const plank = (y0, y1) => sweep(T, a, b, 2, () => [[d - s * 0.1, y0], [d - s * 0.1, y1], [d + s * 0.05, y1]], { uLen: 1, vScale: 0.25 });
    plankGeos.push(plank(0.35, 0.62), plank(0.8, 1.07));
    railGeos.push(sweep(T, a, b, 2, () => [[d - s * 0.12, 1.22], [d, 1.32], [d + s * 0.12, 1.22]], { vScale: 0.25 }));
    for (let i = a; i <= b; i += 3) { const f = T.frameAt(i * T.ds, d); posts.push([f.x, f.y, f.z, f.yaw]); if ((i / 3) % 2 === 0) lamps.push([f.x, f.y + 1.42, f.z]); }
  }
  const mergeIdx = (list) => { const parts = list.map((g) => g.toNonIndexed()); const out = mergeGeos(parts); out.computeVertexNormals(); return out; };
  const planks = new THREE.Mesh(mergeIdx(plankGeos), woodMat); planks.castShadow = planks.receiveShadow = true; group.add(planks);
  group.add(new THREE.Mesh(mergeIdx(railGeos), railMat));
  const postG = mergeGeos([at(new THREE.BoxGeometry(0.26, 1.5, 0.26), 0, 0.6, 0), at(new THREE.CylinderGeometry(0.07, 0.07, 0.12, 6), 0, 1.38, 0)]);
  const postIm = new THREE.InstancedMesh(postG, woodMat, posts.length);
  posts.forEach((p, i) => { q.setFromEuler(eu.set(0, p[3], 0)); mtx.compose(pv.set(p[0], p[1], p[2]), q, sc.set(1, 1, 1)); postIm.setMatrixAt(i, mtx); });
  postIm.castShadow = true; group.add(postIm);
  // lamps on the stone bridge parapet too
  for (let i = stoneB[0]; i <= stoneB[1]; i += 6) for (const s of [-1, 1]) { const f = T.frameAt(i * T.ds, s * (S.wall + 0.8)); lamps.push([f.x, T.Y[T.wrapI(i)] + 1.55, f.z]); }
  for (let i = tA; i <= tB; i += 9) for (const s of [-1, 1]) { const f = T.frameAt(i * T.ds, s * (dW - 0.4)); lamps.push([f.x, f.y + 5.2, f.z]); }
  const lampIm = new THREE.InstancedMesh(new THREE.SphereGeometry(0.11, 8, 6), new THREE.MeshStandardMaterial({ color: 0xffc080, emissive: 0xffa040, emissiveIntensity: 6 }), lamps.length);
  lamps.forEach((p, i) => { mtx.makeTranslation(p[0], p[1], p[2]); lampIm.setMatrixAt(i, mtx); }); group.add(lampIm);
  // tunnel wall lamps (long glowing strips)
  const tl = []; for (let i = tA + 4; i <= tB - 4; i += 9) for (const s of [-1, 1]) tl.push(T.frameAt(i * T.ds, s * (dW - 0.25)));
  const tlIm = new THREE.InstancedMesh(new THREE.BoxGeometry(0.2, 0.35, 2.2), new THREE.MeshStandardMaterial({ color: 0xffb070, emissive: 0xff8a30, emissiveIntensity: 5 }), tl.length);
  tl.forEach((f, i) => { q.setFromEuler(eu.set(0, f.yaw, 0)); mtx.compose(pv.set(f.x, f.y + 5.2, f.z), q, sc.set(1, 1, 1)); tlIm.setMatrixAt(i, mtx); }); group.add(tlIm);
  // chevron boards on the outside of corners
  const chevL = [], chevR = [];
  for (let i = 0; i < T.N; i += 5) {
    if (skip(i) || Math.abs(T.K[i]) < 0.011) continue;
    const out = T.K[i] > 0 ? 1 : -1; // turning left -> outside is the right side
    const f = T.frameAt(i * T.ds, out * (wall + 0.75)); (out < 0 ? chevL : chevR).push(f);
  }
  const chevGeo = new THREE.PlaneGeometry(4.6, 1.15);
  for (const [list, flip] of [[chevL, false], [chevR, true]]) {
    if (!list.length) continue;
    const tex = chevronTexture(flip);
    const im = new THREE.InstancedMesh(chevGeo, new THREE.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 1.8, roughness: 0.5, side: THREE.DoubleSide }), list.length);
    const m4 = new THREE.Matrix4();
    list.forEach((f, i) => {
      const fwd = new V3(f.tx, 0, f.tz), up = new V3(0, 1, 0), xA = flip ? fwd.clone().negate() : fwd, zA = new V3().crossVectors(xA, up).normalize();
      m4.makeBasis(xA, up, zA); m4.setPosition(f.x, f.y + 0.95, f.z); im.setMatrixAt(i, m4);
    });
    group.add(im);
  }

  // ---------- 11) red "A" banners on poles (feather flags), waving
  const flagTex = TX.banner([{ t: "A", size: 190 }], { w: 256, h: 640, bg: ["#8a0a14", "#e4202c", "#8a0a14"] });
  const flagM = new THREE.MeshStandardMaterial({ map: flagTex, side: THREE.DoubleSide, roughness: 0.6, emissive: 0xff2010, emissiveIntensity: 0.12 });
  flagM.onBeforeCompile = (sh) => { sh.uniforms.time = TIME; sh.vertexShader = "uniform float time;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n float ph = instanceMatrix[3].x * 0.13 + instanceMatrix[3].z * 0.07; transformed.z += sin(time * 3.4 + uv.x * 3.5 + ph) * 0.22 * uv.x;"); };
  flagM.customProgramCacheKey = () => "inferno-flag";
  const flags = [];
  for (let i = 20, n = 0; i < T.N - 10; i += 34, n++) {
    if (inRange(i, [tA - 12, tB + 6])) continue;
    const s = n % 2 ? 1 : -1, f = T.frameAt(i * T.ds, s * (wall + 1.7)); flags.push([f, s]);
  }
  const flagGeo = new THREE.PlaneGeometry(1.5, 4.4, 6, 4); flagGeo.translate(0.78, 0, 0);
  const flagIm = new THREE.InstancedMesh(flagGeo, flagM, flags.length), poleIm = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.06, 0.08, 7, 6), new THREE.MeshStandardMaterial({ color: 0x2a2624, metalness: 0.7, roughness: 0.4 }), flags.length);
  flags.forEach(([f, s], i) => {
    q.setFromEuler(eu.set(0, f.yaw + Math.PI / 2 + (s > 0 ? 0.35 : -0.35) + Math.PI, 0));
    mtx.compose(pv.set(f.x, f.y + 4.2, f.z), q, sc.set(1, 1, 1)); flagIm.setMatrixAt(i, mtx);
    mtx.compose(pv.set(f.x, f.y + 3.5, f.z), q, sc.set(1, 1, 1)); poleIm.setMatrixAt(i, mtx);
  });
  flagIm.castShadow = true; group.add(flagIm, poleIm);

  // ---------- 12) the APEX KART RACING start arch with checkered flags and start lights
  const gantry = buildArch(group, T, wall);

  // nothing heavy happens per frame: all animation is in the shaders (TIME)
  return {
    group, gantry, excite: { value: 0 }, people: 0, screen: null,
    update() {},
    dispose() { group.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); },
  };
}

// ---------------------------------------------------------------- start arch
function buildArch(group, T, wall) {
  const f = T.frameAt(0, 0), span = wall * 2 + 3.4;
  const g = new THREE.Group(); g.position.set(f.x, f.y, f.z); g.rotation.y = f.yaw; group.add(g);
  const steel = new THREE.MeshStandardMaterial({ color: 0x1e1a1a, metalness: 0.7, roughness: 0.4 });
  const red = new THREE.MeshStandardMaterial({ color: 0xc8121e, metalness: 0.3, roughness: 0.35 });
  const glowO = new THREE.MeshStandardMaterial({ color: 0x331000, emissive: 0xff7a18, emissiveIntensity: 3 });
  for (const s of [-1, 1]) {
    const tower = new THREE.Mesh(new THREE.BoxGeometry(1.8, 14, 1.8), steel); tower.position.set(s * span / 2, 7, 0); tower.castShadow = true; g.add(tower);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(1.86, 14, 0.25), red); trim.position.set(s * span / 2, 7, 0); g.add(trim);
    for (const zz of [-0.95, 0.95]) { const strip = new THREE.Mesh(new THREE.BoxGeometry(0.18, 12, 0.06), glowO); strip.position.set(s * span / 2 - s * 0.5, 7, zz); g.add(strip); }
    // checkered flag on top of each tower
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 4, 6), steel); pole.position.set(s * span / 2, 16, 0); g.add(pole);
    const ft = TX.checker(6, 4);
    const fm = new THREE.MeshStandardMaterial({ map: ft, side: THREE.DoubleSide, roughness: 0.6 });
    fm.onBeforeCompile = (sh) => { sh.uniforms.time = TIME; sh.vertexShader = "uniform float time;\n" + sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n transformed.z += sin(time * 4.0 + uv.x * 5.0) * 0.25 * uv.x;"); };
    const flag = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.7, 8, 2), fm); flag.geometry.translate(1.3, 0, 0); flag.position.set(s * span / 2, 17.1, 0); flag.rotation.y = s > 0 ? 0 : Math.PI; g.add(flag);
  }
  const beam = new THREE.Mesh(new THREE.BoxGeometry(span + 1.8, 4.2, 1.2), steel); beam.position.set(0, 11.6, 0); beam.castShadow = true; g.add(beam);
  const front = TX.banner([{ t: "APEX", size: 150 }, { t: "KART RACING", size: 66, color: "#ffd23a" }], { w: 2048, h: 288, bg: ["#3a0408", "#d8121e", "#3a0408"], checker: true });
  for (const zz of [0.62, -0.62]) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(span + 1.4, 3.9), new THREE.MeshStandardMaterial({ map: front, emissive: 0xffffff, emissiveMap: front, emissiveIntensity: 0.7, roughness: 0.4 }));
    p.position.set(0, 11.6, zz); if (zz < 0) p.rotation.y = Math.PI; g.add(p);
  }
  for (const yy of [9.4, 13.8]) { const s2 = new THREE.Mesh(new THREE.BoxGeometry(span + 1.8, 0.2, 1.3), glowO); s2.position.set(0, yy, 0); g.add(s2); }
  const lights = [];
  const housing = new THREE.MeshStandardMaterial({ color: 0x111317, roughness: 0.6 });
  for (let i = 0; i < 5; i++) {
    const x = (i - 2) * 1.5;
    const box = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.0, 0.5), housing); box.position.set(x, 8.2, -0.3); g.add(box);
    const lamps = [];
    for (let j = 0; j < 2; j++) { const l = new THREE.Mesh(new THREE.CircleGeometry(0.34, 20), new THREE.MeshStandardMaterial({ color: 0x220000, emissive: 0xff1010, emissiveIntensity: 0 })); l.position.set(x, 8.65 - j * 0.85, -0.56); l.rotation.y = Math.PI; g.add(l); lamps.push(l); }
    lights.push(lamps);
  }
  return {
    set(n, go) {
      lights.forEach((lamps, i) => lamps.forEach((l) => { const on = go || i < n; l.material.emissive.set(go ? 0x20ff40 : 0xff1010); l.material.emissiveIntensity = on ? 5 : 0; l.material.color.set(on ? (go ? 0x20ff40 : 0xff2020) : 0x220000); }));
    },
  };
}
