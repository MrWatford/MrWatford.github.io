// Apex Kart Racing — weather and time of day.
// Weather changes the sky, light, fog, road shine (wet roads reflect), adds rain/snow/dust particles
// around the camera, and lowers grip a little (never enough to make racing frustrating).
// Lightning is gentle: a soft flash at most every 9–16 seconds, and none at all with Reduced Motion.
import * as THREE from "../lib/three.module.min.js";
import { SKIES, skyEnvironment } from "./scenery.js";

export const WEATHER = {
  clear: { name: "Clear", grip: 1 },
  rain:  { name: "Rain", grip: 0.92, wet: 1, fall: "rain", amount: 1, fogFar: 0.45, light: 0.55, clouds: 0.9, cloudCol: 0x8a94a4 },
  storm: { name: "Thunderstorm", grip: 0.9, wet: 1, fall: "rain", amount: 1.6, fogFar: 0.35, light: 0.4, clouds: 1, cloudCol: 0x4a5462, lightning: 1 },
  snow:  { name: "Snow", grip: 0.9, fall: "snow", amount: 1, fogFar: 0.4, light: 0.8, clouds: 0.85, cloudCol: 0xd8dee8, fogCol: 0xd8e0ea, snowy: 1 },
  fog:   { name: "Fog", grip: 1, fogFar: 0.22, fogNear: 0.1, light: 0.75, clouds: 0.7, fogCol: 0xc4ccd6 },
  sand:  { name: "Sandstorm", grip: 0.95, fall: "sand", amount: 1, fogFar: 0.28, fogNear: 0.15, light: 0.75, clouds: 0.4, fogCol: 0xd8b888, cloudCol: 0xd8b888 },
};
export const TIMES = { morning: "Morning", day: "Day", sunset: "Sunset", night: "Night" };

export class Weather {
  constructor(world, renderer, gfx, o = {}) {
    this.w = world; this.r = renderer; this.gfx = gfx; this.fxLevel = o.fxLevel ?? 1; this.reduced = !!o.reduced;
    const sky = world.sky;
    this.base = { // remember the track's own look so it can be restored
      kind: world.def.sky || "day", sunI: sky.sun.intensity, hemiI: sky.hemi.intensity, fogNear: world.scene.fog.near, fogFar: world.scene.fog.far, fogCol: world.scene.fog.color.clone(),
      clouds: sky.mat.uniforms.clouds.value, cloudCol: sky.mat.uniforms.cloudCol.value.clone(),
    };
    // a snapshot of the track's ACTUAL sky (themes may have tuned it), in the same shape as a SKIES preset
    const U0 = sky.mat.uniforms, P0 = SKIES[this.base.kind] || SKIES.day;
    this.own = { top: U0.top.value.getHex(), hor: U0.hor.value.getHex(), bot: U0.bot.value.getHex(), sunCol: U0.sunCol.value.getHex(), sun: sky.sunDir.toArray(), stars: U0.stars.value, moon: U0.moon.value,
      sunI: sky.sun.intensity, hemiSky: sky.hemi.color.getHex(), hemiGround: sky.hemi.groundColor.getHex(), hemiI: sky.hemi.intensity, fog: world.scene.fog.color.getHex(), clouds: U0.clouds.value, cloudCol: U0.cloudCol.value.getHex(), exposure: P0.exposure, lightCol: sky.sun.color.getHex() };
    this.road = []; world.scene.traverse((o) => { if (o.isMesh && o.userData.road && o.material.color) this.road.push({ m: o.material, r: o.material.roughness ?? 1, e: o.material.envMapIntensity ?? 1, c: o.material.color.clone(), n: o.material.normalScale ? o.material.normalScale.clone() : null }); });
    this.kind = "clear"; this.time = this.base.kind; this.flash = 0; this.nextBolt = 10; this.points = null; this.spot = null;
  }

  // weatherId: key of WEATHER; time: key of SKIES (or null = the track's own)
  set(weatherId, time) {
    const W = WEATHER[weatherId] || WEATHER.clear, w = this.w, sky = w.sky, U = sky.mat.uniforms;
    this.kind = weatherId; this.W = W;
    // time of day: copy a sky preset into the sky shader and lights
    const kind = time && SKIES[time] ? time : this.base.kind, S = time && SKIES[time] ? SKIES[time] : this.own; this.time = kind;
    U.top.value.set(S.top); U.hor.value.set(S.hor); U.bot.value.set(S.bot); U.sunCol.value.set(S.sunCol); U.stars.value = S.stars || 0; U.moon.value = S.moon || 0;
    sky.sunDir.set(...S.sun).normalize(); U.sunDir.value.copy(sky.sunDir);
    const light = W.light ?? 1;
    sky.sun.color.set(S.lightCol ?? S.sunCol); sky.sun.intensity = S.sunI * light; sky.hemi.color.set(S.hemiSky); sky.hemi.groundColor.set(S.hemiGround); sky.hemi.intensity = S.hemiI * (0.7 + 0.3 * light);
    U.clouds.value = Math.max(S === this.own ? S.clouds : S.clouds * (this.gfx.clouds ? 1 : 0.5), W.clouds || 0);
    U.cloudCol.value.set(W.cloudCol ?? S.cloudCol ?? 0xffffff);
    const fog = w.scene.fog; fog.color.set(W.fogCol ?? S.fog); if (light < 1) fog.color.multiplyScalar(0.55 + 0.45 * light * (kind === "night" ? 0.6 : 1));
    fog.near = this.base.fogNear * (W.fogNear ?? 1); fog.far = this.base.fogFar * (W.fogFar ?? 1);
    // keep the expensive reflection map in step with the new sky
    if (w.envRT && (kind !== this.envKind || weatherId !== this.envW)) { const old = w.envRT; w.envRT = skyEnvironment(this.r, sky.mat); w.scene.environment = w.envRT.texture; old.dispose(); this.envKind = kind; this.envW = weatherId; }
    // wet roads: darker and much shinier, so lights and sky reflect in them
    for (const rd of this.road) { rd.m.roughness = W.wet ? rd.r * 0.32 : W.snowy ? rd.r * 0.9 : rd.r; rd.m.envMapIntensity = W.wet ? 1.6 : rd.e; rd.m.color.copy(rd.c).multiplyScalar(W.wet ? 0.7 : W.snowy ? 1.15 : 1); if (rd.n) rd.m.normalScale.copy(rd.n).multiplyScalar(W.wet ? 0.35 : 1); }
    this.buildFall(W);
    this.exposure = S.exposure || 1.18;
    return { grip: W.grip, exposure: this.exposure };
  }

  buildFall(W) {
    if (this.points) { this.w.scene.remove(this.points); this.points.geometry.dispose(); this.points.material.dispose(); this.points = null; }
    if (!W.fall || this.fxLevel <= 0) return;
    const n = Math.round((W.fall === "rain" ? 4200 : W.fall === "snow" ? 3200 : 2600) * (W.amount || 1) * this.gfx.particles * this.fxLevel);
    const box = this.box = W.fall === "snow" ? [60, 30, 60] : [44, 26, 44];
    const g = new THREE.BufferGeometry(), p = new Float32Array(n * 3), seed = new Float32Array(n);
    for (let i = 0; i < n; i++) { p[i * 3] = (Math.random() - 0.5) * box[0]; p[i * 3 + 1] = Math.random() * box[1]; p[i * 3 + 2] = (Math.random() - 0.5) * box[2]; seed[i] = Math.random(); }
    g.setAttribute("position", new THREE.BufferAttribute(p, 3)); g.setAttribute("seed", new THREE.BufferAttribute(seed, 1));
    // all movement happens in the shader: each particle falls in a loop inside a box that follows the camera
    const mode = W.fall === "rain" ? 0 : W.fall === "snow" ? 1 : 2;
    const col = mode === 0 ? new THREE.Color(0xbcd4f0) : mode === 1 ? new THREE.Color(0xffffff) : new THREE.Color(0xd8b888);
    const mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, fog: false,
      uniforms: { time: { value: 0 }, center: { value: new THREE.Vector3() }, box: { value: new THREE.Vector3(...box) }, col: { value: col }, mode: { value: mode }, scale: { value: 500 } },
      vertexShader: `uniform float time, mode, scale; uniform vec3 center, box; attribute float seed; varying float vA;
        void main(){
          vec3 p = position;
          float speed = mode < 0.5 ? 26.0 : mode < 1.5 ? 2.2 : 3.0;
          p.y = mod(p.y - time * speed * (0.8 + seed * 0.4), box.y);
          if (mode > 0.5 && mode < 1.5) { p.x += sin(time * 0.8 + seed * 40.0) * 1.2; p.z += cos(time * 0.6 + seed * 30.0) * 1.2; }
          if (mode > 1.5) { p.x = mod(p.x + time * 22.0 * (0.6 + seed), box.x) - box.x * 0.5; p.y = mod(position.y + sin(time + seed * 20.0) * 2.0, box.y); }
          // wrap the box around the camera so particles are always nearby
          vec3 w = center + vec3(mod(p.x - center.x + box.x * 0.5, box.x) - box.x * 0.5, p.y - box.y * 0.35, mod(p.z - center.z + box.z * 0.5, box.z) - box.z * 0.5);
          vec4 mv = modelViewMatrix * vec4(w, 1.0);
          float s = mode < 0.5 ? 1.2 : mode < 1.5 ? 1.5 : 1.6;
          gl_PointSize = min(s * scale / max(0.5, -mv.z), 9.0);
          vA = mode < 0.5 ? 0.45 : mode < 1.5 ? 0.85 : 0.5;
          gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform vec3 col; uniform float mode; varying float vA;
        void main(){ vec2 q = gl_PointCoord - 0.5; float a;
          if (mode < 0.5) a = smoothstep(0.08, 0.0, abs(q.x)) * smoothstep(0.5, 0.2, abs(q.y)); // rain = thin streak
          else a = smoothstep(0.5, 0.15, length(q));
          gl_FragColor = vec4(col, a * vA); }`,
    });
    this.points = new THREE.Points(g, mat); this.points.frustumCulled = false; this.points.renderOrder = 6; this.w.scene.add(this.points);
  }

  // headlight for the player's kart at night / in storms
  playerLight(model) {
    const want = this.time === "night" || this.kind === "storm" || this.kind === "fog";
    if (want && !this.spot && model) { this.spot = new THREE.SpotLight(0xfff2dd, 60, 45, 0.55, 0.6, 1.4); this.spot.position.set(0, 0.6, 0.9); this.spot.target.position.set(0, 0, 14); model.add(this.spot); model.add(this.spot.target); this.spotModel = model; }
    if (this.spot && (!want || model !== this.spotModel)) { this.spotModel.remove(this.spot); this.spotModel.remove(this.spot.target); this.spot.dispose(); this.spot = null; if (want && model) this.playerLight(model); }
  }

  // returns 0..1 screen flash for lightning (the sky and lights also brighten)
  update(dt, t, camPos) {
    if (this.points) { const u = this.points.material.uniforms; u.time.value = t; u.center.value.copy(camPos); }
    // at night a soft light rides with the camera so nearby karts stay easy to see
    const dark = this.time === "night" || this.kind === "storm";
    if (dark && !this.fill) { this.fill = new THREE.PointLight(0xc8d8ff, 55, 38, 1.6); this.w.scene.add(this.fill); }
    if (this.fill) { this.fill.visible = dark; this.fill.position.copy(camPos); this.fill.position.y += 2; }
    const sky = this.w.sky;
    if (this.W && this.W.lightning && !this.reduced) {
      this.nextBolt -= dt;
      if (this.nextBolt <= 0) { this.flash = 1; this.nextBolt = 9 + Math.random() * 7; }
    }
    this.flash = Math.max(0, this.flash - dt * 2.5);
    sky.mat.uniforms.flash.value = this.flash * 0.8;
    return this.flash;
  }

  dispose() { this.set("clear", null); // put the track back the way it was
    if (this.fill) { this.w.scene.remove(this.fill); this.fill.dispose(); this.fill = null; }
    if (this.points) { this.w.scene.remove(this.points); this.points.geometry.dispose(); this.points.material.dispose(); } if (this.spot && this.spotModel) { this.spotModel.remove(this.spot); this.spot.dispose(); } }
}
