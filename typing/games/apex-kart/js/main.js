// Apex Kart Racing — main file: loads everything, runs menus, races, camera, HUD and sound.
// Physics runs in fixed 1/120 s steps (race.js / physics.js); this file draws between those steps.
import * as THREE from "../lib/three.module.min.js";
import { STEP, KART, GFX, ASSISTS, DIFFICULTY, CAMERAS, SPEED_TO_MPH, CLASSES } from "./config.js";
import { Track } from "./track.js";
import { Race, fmtTime } from "./race.js";
import { Driver } from "./ai.js";
import { Input, ACTIONS, DEFAULT_KEYS, keyName } from "./input.js";
import { ChaseCam } from "./camera.js";
import { buildKart, poseKart, portrait, disposeKart } from "./kart-model.js";
import { DRIVERS, VEHICLES, driverById, vehicleFor } from "./roster.js";
import { TIME, buildSky, skyEnvironment, buildTerrain, buildMountains, buildTrackSurface, buildLake } from "./scenery.js";
import { THEMES } from "./themes.js";
import { FX, buildCells } from "./fx.js";
import { Post } from "./post.js";
import { ItemView, ICONS } from "./items-view.js";
import { ITEMS, ITEM_IDS } from "./items.js";
import { Weather, WEATHER, TIMES } from "./weather.js";
import { Garage, getLoadout, applyLoadout, PALETTE, RIMS, GLOWS, BOOSTS, FINISHES, HORNS } from "./garage.js";
import { Audio } from "./audio.js";
import * as SAVE from "./save.js";
import SPEEDWAY from "./tracks/speedway.js";
import { loadTracks } from "./tracks/index.js";

let TRACKS = [SPEEDWAY];
const $ = (id) => document.getElementById(id);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerpA = (a, b, t) => { let d = b - a; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return a + d * t; };
const params = new URLSearchParams(location.search);
const ordinal = (n) => (n % 10 === 1 && n % 100 !== 11 ? "st" : n % 10 === 2 && n % 100 !== 12 ? "nd" : n % 10 === 3 && n % 100 !== 13 ? "rd" : "th");

// ---------------------------------------------------------------- save + graphics choice
const D = SAVE.load(); const S = D.settings;
if (!S.gfx) { // first visit: pick graphics for this computer (Chromebooks and phones get lighter settings)
  const cores = navigator.hardwareConcurrency || 4, touch = matchMedia("(pointer: coarse)").matches;
  S.gfx = touch ? "low" : cores <= 4 ? "low" : cores <= 8 ? "medium" : "high";
}
if (params.get("gfx") && GFX[params.get("gfx")]) S.gfx = params.get("gfx");
let Q = GFX[S.gfx] || GFX.medium;
const reduceOS = matchMedia("(prefers-reduced-motion: reduce)").matches;
if (reduceOS && D.firstRun) S.reduced = true;
const persist = () => SAVE.save(D);

// ---------------------------------------------------------------- renderer
const canvas = $("game");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: !Q.bloom, powerPreference: "high-performance", preserveDrawingBuffer: params.has("shot") });
renderer.outputColorSpace = THREE.SRGBColorSpace;
let basePR = Math.min(devicePixelRatio || 1, Q.maxDpr) * Q.scale, prScale = 1;
renderer.setPixelRatio(basePR);
renderer.shadowMap.enabled = !!Q.shadows; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
let post = null;
function setupPost() {
  if (post) { post.dispose(); post = null; }
  if (Q.bloom) { post = new Post(renderer, { msaa: Q.msaa, fxaa: Q.fxaa, bloomHalf: Q.scale < 1, bloomMips: 5 }); post.mComp.uniforms.bloomStr.value = 0.075; post.mComp.uniforms.exposure.value = 1.18; post.mComp.uniforms.vignette.value = 0.45; post.mComp.uniforms.sat.value = 1.22; post.mComp.uniforms.contrast.value = 1.06; renderer.toneMapping = THREE.NoToneMapping; }
  else { renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.2; }
}
setupPost();
const camera = new THREE.PerspectiveCamera(64, 1, 0.1, 6000);
function resize() { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }
addEventListener("resize", resize); resize();

const input = new Input(S);
const G = { mode: "boot", t: 0, paused: false, world: null, race: null, models: [], drivers: [], player: null, cam: null, camMode: S.camera, acc: 0, intro: null, finishT: 0, portraits: {}, fps: 60, hudT: 0, lastPlace: 0, attract: false, setup: { track: "speedway", driver: D.driver, kart: D.kart, diff: S.difficulty, laps: S.laps, assist: S.assist } };
window.__ak = G; // test hook

// ---------------------------------------------------------------- loading
const setLoad = (p, msg) => { $("loadBar").style.width = Math.round(p * 100) + "%"; if (msg) $("loadMsg").textContent = msg; };
// (in a background tab or preview mode, animation frames are paused, so use a timer instead)
const nextFrame = () => new Promise((r) => (params.has("preview") || document.hidden ? setTimeout(r, 0) : requestAnimationFrame(() => setTimeout(r, 0))));

async function boot() {
  try {
    setLoad(0.05, "Warming up the tires…");
    try { await Promise.race([document.fonts.load('italic 40px "Russo One"'), new Promise((r) => setTimeout(r, 2500))]); } catch (e) { /* fonts optional */ }
    await nextFrame();
    TRACKS = await loadTracks();
    if (params.get("preview")) return runPreview();
    setLoad(0.15, "Painting the drivers…");
    for (const d of DRIVERS) G.portraits[d.id] = portrait(renderer, d, 96);
    await nextFrame();
    await buildWorld(SPEEDWAY, (p, m) => setLoad(0.2 + p * 0.75, m));
    setLoad(1, "Ready!");
    input.bindTouch($("touch"));
    applyAudioSettings();
    startAttract();
    showTitle();
    $("loading").hidden = true;
    requestAnimationFrame(loop);
  } catch (e) {
    console.error(e);
    $("loadErr").hidden = false; $("loadErr").textContent = "Sorry, the game could not start on this computer (" + (e.message || e) + "). Try Settings → Low graphics, or a newer browser.";
  }
}

// ---------------------------------------------------------------- the 3D world for one track
async function buildWorld(def, progress = () => {}) {
  if (G.world && G.world.def.id === def.id) return G.world;
  disposeWorld();
  const scene = new THREE.Scene();
  const track = new Track(def);
  progress(0.05, "Laying the asphalt…"); await nextFrame();
  const env = def.env || {};
  const sky = buildSky(scene, def.sky || "day", Q);
  if (post) post.mComp.uniforms.exposure.value = sky.S.exposure || 1.18; else renderer.toneMappingExposure = (sky.S.exposure || 1.18) * 1.02;
  let envRT = null;
  if (Q.env) { envRT = skyEnvironment(renderer, sky.mat); scene.environment = envRT.texture; }
  // a theme lives in themes.js (first two tracks) or in its own file js/themes/<theme>.js
  let builder = THEMES[def.theme], themeMod = null;
  if (!builder) { themeMod = await import(`./themes/${def.theme}.js`); builder = themeMod.build; }
  progress(0.2, "Shaping the land…"); await nextFrame();
  let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (let i = 0; i < track.N; i++) { minX = Math.min(minX, track.X[i]); maxX = Math.max(maxX, track.X[i]); minZ = Math.min(minZ, track.Z[i]); maxZ = Math.max(maxZ, track.Z[i]); }
  const cx = (minX + maxX) / 2, cz = (minZ + maxZ) / 2, span = Math.max(maxX - minX, maxZ - minZ);
  const sc = def.scale || 1, lakes = (def.lakes || []).map((L) => [L[0] * sc, L[1] * sc, L[2] * sc, L[3] * sc, L[4] ?? 0.2]);
  const terrain = buildTerrain(scene, track, { size: span + 1900, res: Q.view > 1500 ? 220 : 150, cx, cz, lakes, ...(env.terrain || {}) });
  if (env.lakes !== false) for (const L of lakes) buildLake(scene, L[0], L[1], L[4], L[2], L[3]);
  if (env.mountains !== false) buildMountains(scene, { radius: Math.min(span / 2 + 1150, Q.view * 0.9), cx, cz, ...(env.mountains || {}) });
  progress(0.4, "Painting the track…"); await nextFrame();
  const surf = themeMod && themeMod.surface ? themeMod.surface(Q, track) : env.surface || {};
  buildTrackSurface(scene, track, Q, surf);
  progress(0.55, "Building the scenery…"); await nextFrame();
  const theme = builder(scene, track, terrain, Q, sky);
  progress(0.85, "Placing turbo cells…"); await nextFrame();
  const fx = new FX(scene, Q);
  const world = { def, scene, track, sky, envRT, terrain, theme, fx, cellsView: null };
  G.world = world;
  // compile shaders now so the first race frame doesn't stutter
  camera.position.set(0, 40, -100); camera.lookAt(0, 0, 0);
  renderer.compile(scene, camera);
  progress(1);
  return world;
}
function disposeWorld() {
  const w = G.world; if (!w) return;
  if (G.weather) { G.weather.dispose(); G.weather = null; }
  clearKarts();
  w.scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) { for (const m of [].concat(o.material)) { for (const k in m) if (m[k] && m[k].isTexture) m[k].dispose(); m.dispose(); } } });
  if (w.envRT) w.envRT.dispose();
  if (w.sky.sun.shadow && w.sky.sun.shadow.map) w.sky.sun.shadow.map.dispose();
  G.world = null;
}
function clearKarts() {
  if (G.itemView) { G.itemView.dispose(); G.itemView = null; }
  for (const m of G.models) { G.world && G.world.scene.remove(m); disposeKart(m); }
  G.models = []; G.drivers = []; G.race = null; G.player = null;
  if (G.world) { G.world.fx.clear(); if (G.world.cellsView) { const cg = G.world.cellsView.group; G.world.scene.remove(cg); cg.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); G.world.cellsView = null; } }
}

// ---------------------------------------------------------------- starting races
function pickRivals(playerId, n) {
  const pool = DRIVERS.filter((d) => d.id !== playerId && d.unlocked);
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  return pool.slice(0, n);
}
function spawnRace(o) {
  const w = G.world, T = w.track;
  clearKarts();
  const racers = [];
  const total = o.free ? 1 : 8;
  const playerSlot = o.attract ? -1 : o.free ? 0 : 5;
  const rivals = pickRivals(o.driver, 7);
  let ri = 0;
  for (let slot = 0; slot < total; slot++) {
    const isP = slot === playerSlot;
    const drv = isP ? driverById(o.driver) : (o.attract && slot === 0 ? driverById("watford") : rivals[ri++ % rivals.length]);
    const veh = isP ? vehicleFor(o.kart) : vehicleFor(drv.kart);
    racers.push({ isPlayer: isP, driver: drv, vehicle: veh, cls: veh.cls, assist: isP ? o.assist : "standard" });
  }
  const race = new Race(T, { laps: o.free ? 999 : o.laps, racers, countdown: o.free ? 1.2 : 3.6, items: o.items !== false, seed: 1 + Math.floor(Math.random() * 1e6) });
  G.race = race; G.opts = o;
  race.karts.forEach((k, i) => {
    const r = racers[i];
    // the player's kart uses their Garage paint job; computer racers use their own colours
    const lo = r.isPlayer ? getLoadout(D, r.vehicle, r.driver) : null;
    const m = lo ? applyLoadout(buildKart({ driver: r.driver, body: r.vehicle.body, paint: lo.paint, number: lo.number, finish: lo.finish }), lo) : buildKart({ driver: r.driver, body: r.vehicle.body, paint: r.driver.paint, number: r.driver.number });
    if (lo) { k.boostColor = lo.boost ? parseInt(lo.boost.slice(1), 16) : undefined; G.hornKind = lo.horn || 0; }
    w.scene.add(m); G.models.push(m);
    k.driver = r.driver; k.vehicle = r.vehicle;
    G.drivers.push(r.isPlayer ? null : new Driver(k, race, o.attract ? "pro" : o.diff, 1000 + i * 37 + Math.floor(Math.random() * 1000)));
    if (r.isPlayer) G.player = k;
  });
  w.cellsView = buildCells(w.scene, race.cells); w.cellsView.group = w.scene.children[w.scene.children.length - 1];
if (race.items) G.itemView = new ItemView(w.scene, race.items, Q, w.fx);
// weather + time of day ("track" = what this track normally looks like)
if (G.weather) G.weather.dispose();
G.weather = new Weather(w, renderer, Q, { fxLevel: S.weatherFx ?? 1, reduced: S.reduced });
const wid = !o.weather || o.weather === "track" ? w.def.weather || "clear" : o.weather;
const wres = G.weather.set(wid, !o.time || o.time === "track" ? null : o.time);
for (const k of race.karts) k.gripMul = wres.grip;
if (post) post.mComp.uniforms.exposure.value = wres.exposure; else renderer.toneMappingExposure = wres.exposure * 1.02;
  G.cam = new ChaseCam(camera, T);
  G.lastPlace = 0; G.finishT = 0; G.acc = 0; G.resultShown = false; G.autoPilot = null;
  w.theme.gantry && w.theme.gantry.set(0, false);
}

async function startRace(o) {
  G.attract = false;
  hideAll(); $("loading").hidden = false; setLoad(0.1, "Loading " + (TRACKS.find((t) => t.id === o.track) || SPEEDWAY).name + "…");
  await nextFrame();
  await buildWorld(TRACKS.find((t) => t.id === o.track) || SPEEDWAY, (p, m) => setLoad(0.1 + p * 0.8, m));
  spawnRace(o);
  $("loading").hidden = true;
  G.mode = "race"; G.paused = false; input.capture = true;
  $("hud").hidden = false; $("driverCard").hidden = true;
  document.body.classList.toggle("simple", !!S.simpleHud);
  $("touch").hidden = !isTouch(); document.body.classList.toggle("touch", isTouch());
  $("hStand").hidden = !!o.free; $("hPos").hidden = !!o.free; $("hLapOf").textContent = o.free ? "∞" : o.laps;
  buildMinimap();
  G.intro = o.free || params.has("nointro") ? null : { t: 0, len: 6.5 };
  if (G.intro) { showBig("", G.world.def.name.toUpperCase(), "blue"); }
  document.body.classList.toggle("intro", !!G.intro);
  Audio.init(); Audio.music("race"); Audio.ambience(G.world.def.theme === "speedway" ? "stadium" : "wind"); Audio.pause(false);
  try { if (window.PlayCount && !o.free) window.PlayCount.hit("apex-kart"); } catch (e) { /* counter optional */ }
  help(o.free ? "Free Drive: practice anything. Esc for the menu." : (ASSISTS[o.assist].autoGas ? "Beginner mode: the kart drives itself. Steer with A/D or ←/→. Space = drift, E = turbo cell." : "W = gas, A/D = steer, Space = drift, E = turbo cell, R = recover."));
}
const isTouch = () => matchMedia("(pointer: coarse)").matches || input.active === "touch";

function startAttract() {
  G.attract = true; G.mode = "menu";
  spawnRace({ attract: true, driver: "watford", laps: 99, diff: "pro" });
  G.race.countdown = 0.01;
  G.menuCam = { t: 0, shot: 0 };
  input.capture = false;
}

// ---------------------------------------------------------------- main loop
let last = performance.now(), fpsT = 0, fpsN = 0, slowT = 0;
function loop(now) {
  requestAnimationFrame(loop);
  let dt = Math.min(0.1, (now - last) / 1000); last = now;
  if (document.hidden) return;
  frame(dt);
  // frame-rate meter + adaptive resolution (keeps steering responsive on slow computers)
  fpsT += dt; fpsN++;
  if (fpsT >= 1) {
    G.fps = fpsN / fpsT; fpsT = 0; fpsN = 0;
    $("fps").hidden = !S.showFps; if (S.showFps) $("fps").textContent = G.fps.toFixed(0) + " fps · " + S.gfx + " · " + Math.round(prScale * 100) + "% res";
    if (G.mode === "race" && !G.paused) {
      if (G.fps < 45) slowT++; else if (G.fps > 58) slowT--;
      if (slowT >= 3 && prScale > 0.6) { prScale -= 0.1; renderer.setPixelRatio(basePR * prScale); slowT = 0; }
      if (slowT <= -6 && prScale < 1) { prScale = Math.min(1, prScale + 0.1); renderer.setPixelRatio(basePR * prScale); slowT = 0; }
    }
  }
}
function frame(dt) {
  const inp = input.read(dt);
  if (G.mode === "garage" && garage) { // the garage is its own little 3D scene
    G.t += dt; garage.update(dt, G.t, innerWidth, innerHeight);
    if (inp.pause || inp.back) closeGarage();
    if (post) post.render(garage.scene, garage.camera, G.t); else renderer.render(garage.scene, garage.camera);
    return;
  }
  const w = G.world; if (!w) return;
  if (G.mode === "race" && inp.pause && !G.resultShown) { togglePause(); }
  if (G.mode === "race" && inp.horn && !G.paused && G.player) Audio.horn(G.hornKind || 0);
  if (!G.paused) {
    G.t += dt; TIME.value = G.t;
    if (G.mode === "race" && G.intro) { runIntro(dt, inp); }
    else simulate(dt, inp);
  }
  // camera
  if (G.mode === "menu") menuCamera(dt);
  else if (G.mode === "race" && !G.intro && !G.camOverride) raceCamera(dt, inp);
  drawKarts(dt);
  w.theme.update(G.t);
  if (w.cellsView) w.cellsView.update(G.t);
  if (G.weather) { const fl = G.weather.update(G.paused ? 0 : dt, G.t, camera.position); if (post) post.mComp.uniforms.flash.value = fl * 0.12; G.weather.playerLight(G.player ? G.models[G.race.karts.indexOf(G.player)] : null); }
  if (G.itemView && G.race) G.itemView.update(G.paused ? 0 : dt, G.t, G.race.karts, G.models, camera.position);
  w.fx.update(G.paused ? 0 : dt);
  // shadows follow the camera focus
  const sun = w.sky.sun, f = G.focus || camera.position;
  sun.target.position.set(Math.round(f.x), f.y, Math.round(f.z)); sun.position.copy(sun.target.position).addScaledVector(w.sky.sunDir, 220);
  if (G.mode === "race") updateHud(dt);
  sounds(dt);
  if (post) post.render(w.scene, camera, G.t); else renderer.render(w.scene, camera);
}

function simulate(dt, inp) {
  const R = G.race; if (!R) return;
  G.acc += dt; let steps = 0;
  while (G.acc >= STEP && steps < 12) {
    G.acc -= STEP; steps++;
    const inputs = R.karts.map((k, i) => {
      if (k === G.player && !k.finished && G.testDrive) { if (!G.autoPilot) G.autoPilot = new Driver(k, R, G.testDrive, 5); return G.autoPilot.think(STEP); }
      if (k === G.player && !k.finished) {
        const p = G.forceInput ? { ...G.forceInput } : { throttle: inp.throttle, brake: inp.brake, steer: inp.steer, drift: inp.drift, boost: inp.boost, recover: inp.recover };
        if (input.active === "touch" && p.brake < 0.1) p.throttle = 1; // phones: automatic gas
        inp.boost = false; inp.recover = false; // one press = one use
        return p;
      }
      if (k === G.player && k.finished) { if (!G.autoPilot) G.autoPilot = new Driver(k, R, "pro", 5); return G.autoPilot.think(STEP); }
      return G.drivers[i] ? G.drivers[i].think(STEP) : {};
    });
    R.step(inputs);
    handleEvents();
  }
  if (steps === 12) G.acc = 0;
  G.alpha = G.acc / STEP;
  if (G.mode === "race") {
    // countdown lights + numbers
    if (R.state === "countdown") {
      const c = R.countdown, n = Math.ceil(c);
      if (n !== G.cdShown && n <= 3) { G.cdShown = n; showBig(String(n), "", "cd"); Audio.countdown(n); w().theme.gantry && w().theme.gantry.set([0, 5, 3, 1][n] ?? 0, false); }
    }
    // after the player finishes: celebrate, then results
    if (G.player && G.player.finished && !G.resultShown && !G.opts.free) {
      G.finishT += dt;
      if (G.finishT > 5.5) showResults();
    }
  }
}
const w = () => G.world;

function handleEvents() {
  const R = G.race, P = G.player, W = G.world;
  for (const e of R.events) {
    if (G.mode !== "race") continue;
    if (e.type === "go") { showBig("GO!", "", "go"); Audio.go(); W.theme.gantry && W.theme.gantry.set(5, true); G.cdShown = 0; setTimeout(() => W.theme.gantry && W.theme.gantry.set(0, false), 2500); }
    if (e.type === "finalLap" && e.kart === P) { showBanner("FINAL LAP!"); Audio.finalLap(); }
    if (e.type === "lap" && e.kart === P) { if (!(G.opts.free)) { if (P.lap <= R.laps) toast("Lap " + e.lap + "  " + fmtTime(e.time)); } else toast("Lap " + e.lap + "  " + fmtTime(e.time) + (e.time <= P.bestLap ? "  ★ best" : "")); Audio.lap(); }
    if (e.type === "lap" && e.kart === R.order[0] && W.theme.screen) W.theme.screen.draw([`LAP ${Math.min(R.laps, e.lap + 1)}/${R.laps}`, "LEADER: " + e.kart.driver.name.toUpperCase()]);
    if (e.type === "finish" && e.kart === P) {
      showBig(P.place + ordinal(P.place), "FINISH!", P.place <= 3 ? "go" : "cd");
      Audio.finish(P.place); Audio.cheer(P.place <= 3 ? 1 : 0.5); Audio.music("victory");
      W.theme.excite.value = 1;
    }
  }
R.events.length = 0;
// power-up events
if (R.items) {
  for (const e of R.items.events) {
    if (G.mode !== "race") continue;
    const me = e.kart === P, mi = e.kart ? R.karts.indexOf(e.kart) : -1, pos = mi >= 0 ? G.models[mi].position : null;
    if (e.type === "box" && pos) W.fx.burst(pos.clone().setY(pos.y + 1.2), 0x9fe8ff, 18, { speed: 5, life: 0.45, size: 0.16 });
    if (e.type === "box" && me) Audio.pickup();
    if (e.type === "gotItem" && me) { Audio.uiSelect(); toast(ITEMS[e.item].name + "!"); }
    if (e.type === "use" && me) { if (e.item === "disc") Audio.slipstream(); else if (e.item === "turbo" || e.item === "rocket") Audio.boost(e.item === "rocket" ? 3 : 2); else Audio.pickup(); }
    if (e.type === "hit" && pos) { W.fx.burst(pos.clone().setY(pos.y + 1), e.kind === "shock" ? 0xffe066 : 0xc88cff, 26, { speed: 5, life: 0.5, size: 0.2 }); if (me) { Audio.wallHit(0.7); toast(e.kind === "shock" ? "Zapped! Hang on…" : e.kind === "slick" ? "Slippery!" : "Whoosh!"); G.cam && (G.cam.shake = Math.max(G.cam.shake, 0.5)); } else if (e.from === P) toast("Got " + e.kart.driver.name.split(" ")[0] + "!"); }
    if (e.type === "shieldPop" && pos) { W.fx.burst(pos.clone().setY(pos.y + 1), 0x7de8ff, 30, { speed: 6, life: 0.5, size: 0.2 }); if (me) { Audio.pickup(); toast("Shield blocked it!"); } }
    if (e.type === "gust" && pos) W.fx.burst(pos.clone().setY(pos.y + 0.8), 0xcfeaff, 40, { speed: 12, life: 0.45, size: 0.22, up: 0.5, grav: 0 });
    if (e.type === "magnet" && pos) { W.fx.burst(pos.clone().setY(pos.y + 1), 0xff6a6a, 30, { speed: 9, life: 0.4, size: 0.18, grav: 0 }); if (me) toast("Magnet: +" + Math.max(1, e.got) + " turbo cells"); }
    if (e.type === "discHit") W.fx.burst(new THREE.Vector3(e.x, e.y, e.z), 0xffe066, 30, { speed: 7, life: 0.5, size: 0.2 });
  }
  R.items.events.length = 0;
}
  for (let i = 0; i < R.karts.length; i++) {
    const k = R.karts[i], m = G.models[i];
    for (const e of k.events) {
      const me = k === P;
      if (G.mode !== "race") continue;
      const pos = m.position;
      switch (e.type) {
        case "stage": if (me) Audio.drift(true, e.v); break;
        case "driftBoost": if (me) { Audio.boost(e.v); Audio.drift(false, 0); toast(["", "Mini Turbo!", "Super Turbo!", "ULTRA TURBO!"][e.v]); } break;
        case "driftEnd": if (me) Audio.drift(false, 0); break;
        case "driftStart": if (me) Audio.drift(true, 0); break;
        case "pad": if (me) Audio.boostPad(); break;
        case "slip": if (me) { Audio.slipstream(); toast("Slipstream boost!"); } break;
        case "landBoost": if (me) { Audio.boost(1); toast("Landing boost!"); } break;
        case "rocket": if (me) { Audio.boost(2); toast("Rocket start!"); } break;
        case "useCell": if (me) Audio.boost(2); break;
        case "cell": if (me) { Audio.pickup(); } W.fx.burst(pos.clone().setY(pos.y + 1), 0x6ad0ff, 24, { speed: 4, life: 0.5, size: 0.18 }); break;
        case "wall": if (me) { Audio.wallHit(e.v); G.cam && (G.cam.shake = Math.max(G.cam.shake, e.v * 0.8)); } if (e.v > 0.25) W.fx.burst(pos.clone().setY(pos.y + 0.4), 0xffe0a0, 12 * e.v, { speed: 5, life: 0.3, size: 0.1, grav: 10 }); break;
        case "bump": if (me) Audio.bump(e.v); break;
        case "jump": if (me) Audio.jump(); break;
        case "land": if (me) { Audio.land(e.v); G.cam && (G.cam.shake = Math.max(G.cam.shake, e.v * 0.6)); } W.fx.burst(pos.clone().setY(pos.y + 0.2), 0xb8b0a0, 14 * e.v + 4, { smoke: true, speed: 3, life: 0.8, size: 0.8, grow: 2, alpha: 0.35, up: 0.8, grav: 0 }); break;
        case "recover": if (me) { Audio.recover(); toast("Back on track!"); } break;
      }
    }
    k.events.length = 0;
  }
}

// ---------------------------------------------------------------- drawing karts (between physics steps)
const mtx = new THREE.Matrix4(), vx = new THREE.Vector3(), vy = new THREE.Vector3(), vz = new THREE.Vector3();
function drawKarts(dt) {
  const R = G.race; if (!R) return;
  const a = G.paused ? 1 : clamp(G.alpha ?? 1, 0, 1);
  R.karts.forEach((k, i) => {
    const m = G.models[i]; if (!m) return;
    const x = k.px + (k.x - k.px) * a, y = k.py + (k.y - k.py) * a, z = k.pz + (k.z - k.pz) * a;
    const yaw = lerpA(k.pyaw, k.yaw, a) + k.vis.slide;
    m.position.set(x, y, z);
    vy.set(k.vis.upX, k.vis.upY, k.vis.upZ).normalize();
    vz.set(Math.sin(yaw), 0, Math.cos(yaw)); vz.addScaledVector(vy, -vz.dot(vy)).normalize();
    if (!k.grounded) { vz.y += clamp(k.vy * 0.012, -0.25, 0.2); vz.normalize(); }
    vx.crossVectors(vy, vz).normalize(); vy.crossVectors(vz, vx);
    m.quaternion.setFromRotationMatrix(mtx.makeBasis(vx, vy, vz));
    const vic = k.finished && k.place <= 3 ? Math.min(1, (m.userData.victory || 0) + dt * 1.5) : Math.max(0, (m.userData.victory || 0) - dt * 2);
    poseKart(m, k.vis, { time: G.t + i, braking: k.input.brake > 0.3 && k.speed > 2, victory: vic, reduced: S.reduced }, dt);
    // blink after a recovery
    m.visible = !(k.recoverT > 0 && Math.floor(G.t * 12) % 2 === 0);
    m.userData.blob.visible = k.grounded || k.y - k.q.y < 3;
    if (!G.paused) G.world.fx.kart(m, k, dt, camera.position);
  });
}

// ---------------------------------------------------------------- cameras
function raceCamera(dt, inp) {
  const P = G.player; if (!P) return;
  if (inp.camera) { const list = Object.keys(CAMERAS); G.camMode = list[(list.indexOf(G.camMode) + 1) % list.length]; S.camera = G.camMode; persist(); toast(CAMERAS[G.camMode].name); }
  const a = clamp(G.alpha ?? 1, 0, 1), m = G.models[G.race.karts.indexOf(P)];
  let mode = G.camMode;
  // after finishing, slowly orbit the player's kart
  if (P.finished && !G.opts.free) {
    G.finishOrbit = (G.finishOrbit || 0) + dt * 0.35;
    const r = 7.5, an = P.yaw + Math.PI * 0.8 + G.finishOrbit;
    camera.position.set(m.position.x + Math.sin(an) * r, m.position.y + 2.4, m.position.z + Math.cos(an) * r);
    camera.fov = 50; camera.updateProjectionMatrix(); camera.lookAt(m.position.x, m.position.y + 1, m.position.z);
    G.focus = m.position; return;
  }
  G.cam.update(dt, { x: m.position.x, y: P.py + (P.y - P.py) * a, z: m.position.z, yaw: lerpA(P.pyaw, P.yaw, a), speed: P.speed, yawRate: P.yawRate, boost: P.boostT > 0, grounded: P.grounded, s: P.q.s, up: new THREE.Vector3(P.vis.upX, P.vis.upY, P.vis.upZ) }, mode, { reduced: S.reduced });
  G.focus = m.position;
  if (!S.reduced) G.world.fx.speedLines(camera, P.boostT > 0 ? 1 : P.inSlip ? 0.4 : 0, dt);
}
// pre-race fly-over: landmark sweep -> starting grid -> behind your kart. Any key skips.
function runIntro(dt, inp) {
  const I = G.intro, T = G.world.track; I.t += dt;
  const skip = inp.throttle || inp.drift || inp.boost || inp.pause || inp.steer !== 0 || inp.ok || I.skip;
  const P = G.player, pi = G.race.karts.indexOf(P), m = G.models[pi];
  drawKarts(0);
  const t = I.t, ease = (x) => x * x * (3 - 2 * x);
  const f0 = T.frameAt(-30, 0), fg = T.frameAt(15, 0);
  if (t < 2.4) { // high sweep over the stadium toward the gantry
    const u = ease(t / 2.4), s = 140 - u * 110;
    const f = T.frameAt(s, 0); camera.position.set(f.x - f.rx * (75 - u * 10), f.y + 38 - u * 14, f.z - f.rz * (75 - u * 10));
    camera.lookAt(fg.x, fg.y + 8, fg.z); camera.fov = 55;
  } else if (t < 4.6) { // low sweep along the grid
    const u = ease((t - 2.4) / 2.2), s = 2 - u * 46;
    const f = T.frameAt(s, -T.halfWidth - 2); camera.position.set(f.x, f.y + 2.2, f.z);
    camera.lookAt(f0.x + f0.tx * (-10 * u), f0.y + 1, f0.z + f0.tz * (-10 * u)); camera.fov = 50;
  } else { // swing in behind the player
    const u = ease(clamp((t - 4.6) / 1.9, 0, 1));
    const yaw = P.yaw, back = new THREE.Vector3(m.position.x - Math.sin(yaw) * 6.2, m.position.y + 2.45, m.position.z - Math.cos(yaw) * 6.2);
    const front = new THREE.Vector3(m.position.x + Math.sin(yaw + 0.6) * 4.5, m.position.y + 1.2, m.position.z + Math.cos(yaw + 0.6) * 4.5);
    camera.position.lerpVectors(front, back, u); camera.lookAt(m.position.x, m.position.y + 0.9 + u * 0.2, m.position.z); camera.fov = 50 + u * 14;
  }
  camera.updateProjectionMatrix();
  G.focus = camera.position;
  if (t > I.len || (skip && t > 0.4)) { G.intro = null; G.cam.reset(); document.body.classList.remove("intro"); $("hBig").innerHTML = ""; $("hSub").textContent = ""; }
}
function menuCamera(dt) {
  const R = G.race, C = G.menuCam; if (!R) return;
  C.t += dt;
  if (C.t > 7) { C.t = 0; C.shot = (C.shot + 1) % 4; }
  const lead = R.order[0] || R.karts[0], li = R.karts.indexOf(lead), m = G.models[li];
  const T = G.world.track;
  if (C.shot === 0) { // low chase alongside the leader
    const yaw = lead.yaw + 0.5 + Math.sin(C.t * 0.2) * 0.3;
    camera.position.set(m.position.x - Math.sin(yaw) * 7, m.position.y + 1.6, m.position.z - Math.cos(yaw) * 7); camera.lookAt(m.position.x + Math.sin(lead.yaw) * 4, m.position.y + 0.8, m.position.z + Math.cos(lead.yaw) * 4); camera.fov = 50;
  } else if (C.shot === 1) { // high drone shot of the stadium
    const f = T.frameAt(C.t * 12 + 60, 0); camera.position.set(f.x + f.rx * 70, f.y + 55, f.z + f.rz * 70); camera.lookAt(f.x - f.rx * 20, f.y, f.z - f.rz * 20); camera.fov = 55;
  } else if (C.shot === 2) { // TV camera on the pack
    if (!G.menuTV) G.menuTV = new ChaseCam(camera, T);
    G.menuTV.update(dt, { x: m.position.x, y: m.position.y, z: m.position.z, yaw: lead.yaw, speed: lead.speed, s: lead.q.s }, "spectator", {});
  } else { // in front, looking back at the karts coming
    const yaw = lead.yaw + Math.PI + Math.sin(C.t * 0.3) * 0.4;
    camera.position.set(m.position.x + Math.sin(lead.yaw) * 9 + Math.sin(yaw) * 2, m.position.y + 1.3, m.position.z + Math.cos(lead.yaw) * 9 + Math.cos(yaw) * 2); camera.lookAt(m.position.x, m.position.y + 0.7, m.position.z); camera.fov = 48;
  }
  camera.updateProjectionMatrix(); G.focus = m.position;
}
function simulateAttractOnly(dt) { if (G.mode === "menu") simulate(dt, { throttle: 0, brake: 0, steer: 0 }); }

// ---------------------------------------------------------------- sound each frame
function sounds(dt) {
  Audio.update(dt);
  if (G.mode !== "race" || G.paused || !G.race) { Audio.engines([]); Audio.offroad(false); return; }
  const list = [];
  G.race.karts.forEach((k, i) => {
    const d = G.models[i].position.distanceTo(camera.position);
    const g = k === G.player ? 1 : clamp(1 - d / 90, 0, 1);
    if (g <= 0) return;
    list.push({ id: k === G.player ? 0 : i + 1, voice: k.cls.voice, speed01: clamp(Math.abs(k.speed) / (KART.top * 1.3), 0, 1), throttle01: k.input.throttle || (k.assist.autoGas && k.isPlayer ? 1 : 0), boost: k.boostT > 0, airborne: !k.grounded, gain01: g * (G.intro ? 0.5 : 1) });
  });
  Audio.engines(list);
  const P = G.player; if (P) Audio.offroad(P.surface === "grass" && Math.abs(P.speed) > 4 && P.grounded);
}

// ---------------------------------------------------------------- HUD
let mapBase = null, mapXf = null;
function buildMinimap() {
  const T = G.world.track, c = document.createElement("canvas"); c.width = c.height = 380; const x = c.getContext("2d");
  let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (let i = 0; i < T.N; i++) { minX = Math.min(minX, T.X[i]); maxX = Math.max(maxX, T.X[i]); minZ = Math.min(minZ, T.Z[i]); maxZ = Math.max(maxZ, T.Z[i]); }
  const sc = 330 / Math.max(maxX - minX, maxZ - minZ), ox = 190 - (minX + maxX) / 2 * sc, oz = 190 - (minZ + maxZ) / 2 * sc;
  mapXf = (px, pz) => [380 - (px * sc + ox), 380 - (pz * sc + oz)]; // mirrored so "up" = +z and left matches the screen
  const path = () => { x.beginPath(); for (let i = 0; i <= T.N; i += 2) { const [a, b] = mapXf(T.X[i % T.N], T.Z[i % T.N]); i ? x.lineTo(a, b) : x.moveTo(a, b); } x.closePath(); };
  x.lineJoin = "round"; x.lineCap = "round";
  path(); x.strokeStyle = "rgba(0,0,0,.55)"; x.lineWidth = 22; x.stroke();
  path(); x.strokeStyle = "rgba(255,255,255,.92)"; x.lineWidth = 12; x.stroke();
  path(); x.strokeStyle = "rgba(160,180,210,.9)"; x.lineWidth = 6; x.stroke();
  const [sx, sz] = mapXf(T.X[0], T.Z[0]); x.fillStyle = "#111"; x.fillRect(sx - 9, sz - 9, 18, 18); x.fillStyle = "#fff"; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) if ((a + b) % 2) x.fillRect(sx - 9 + a * 6, sz - 9 + b * 6, 6, 6);
  mapBase = c;
}
function drawMinimap() {
  const c = $("mapCanvas"), x = c.getContext("2d"); x.clearRect(0, 0, 380, 380); x.drawImage(mapBase, 0, 0);
  const R = G.race;
  for (const k of [...R.karts].sort((a, b) => (a === G.player) - (b === G.player))) {
    const [a, b] = mapXf(k.x, k.z), me = k === G.player;
    x.beginPath(); x.arc(a, b, me ? 13 : 9, 0, Math.PI * 2); x.fillStyle = me ? "#ffc23a" : k.driver.paint[0]; x.fill(); x.lineWidth = 3; x.strokeStyle = me ? "#000" : "#fff"; x.stroke();
    if (me) { x.fillStyle = "#000"; x.font = "bold 14px sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("▲", a, b + 1); }
  }
}
let lastStand = "";
function updateHud(dt) {
  const R = G.race, P = G.player; if (!R || !P) return;
  document.documentElement.style.setProperty("--hud", (S.hudScale || 1) * (innerWidth < 760 || innerHeight < 520 ? 0.68 : 1));
  G.hudT += dt;
  // position
  const place = P.finished ? P.place : P.place;
  $("hPosN").textContent = place; $("hPosS").textContent = ordinal(place); $("hPosOf").textContent = "/" + R.karts.length;
  if (G.lastPlace && place !== G.lastPlace && R.state === "race") { const el = $("hPos"); el.classList.remove("flash"); void el.offsetWidth; el.classList.add("flash"); }
  G.lastPlace = place;
  // lap + timer
  $("hLapN").textContent = clamp(P.lap, 1, G.opts.free ? 999 : R.laps);
  $("hTime").textContent = fmtTime(P.finished ? P.finishTime : R.state === "countdown" ? 0 : R.time);
  if (G.hudT > 0.25) {
    G.hudT = 0;
    $("hLaps").innerHTML = P.lapTimes.slice(-3).map((t, i, arr) => `<div class="${t === P.bestLap ? "best" : ""}">Lap ${P.lapTimes.length - arr.length + i + 1}  ${fmtTime(t)}</div>`).join("") + (G.opts.free && isFinite(P.bestLap) ? `<div class="best">Best ${fmtTime(P.bestLap)}</div>` : "");
    // standings (top list)
    const html = R.order.map((k, i) => `<div class="st ${k === P ? "me" : ""} ${k.finished ? "fin" : ""}"><i>${i + 1}</i><img src="${G.portraits[k.driver.id]}" alt=""><span>${k === P ? "You" : k.driver.name.split(" ")[0]}</span></div>`).join("");
    if (html !== lastStand) { $("hStand").innerHTML = html; lastStand = html; }
    drawMinimap();
  }
  // speed
  const mph = Math.round(Math.abs(P.speed) * SPEED_TO_MPH);
  $("hSpd").textContent = mph;
  $("spArc").setAttribute("stroke-dasharray", `${clamp(Math.abs(P.speed) / (KART.top * 1.35), 0, 1) * 100} 100`);
  // drift charge ring + turbo cells (charge stage shown by colour AND number of diamonds)
  const dr = P.drift, st = dr.on ? dr.stage : 0, D2 = KART.drift.stages;
  const prog = dr.on ? (st >= 3 ? 1 : (dr.t - (st ? D2[st - 1] : 0)) / (D2[st] - (st ? D2[st - 1] : 0))) : P.boostT > 0 ? P.boostT / 1.6 : 0;
  const ring = $("dRing"); ring.style.setProperty("--dp", Math.round(clamp(prog, 0, 1) * 100)); ring.style.setProperty("--dc", ["#ffffff", "#39b6ff", "#ff9a1a", "#d04dff"][st] || "#39b6ff");
  ring.querySelectorAll(".stg i").forEach((el, i) => el.classList.toggle("on", i < st));
  $("hCells").querySelectorAll("i").forEach((el, i) => el.classList.toggle("on", i < P.cells));
// power-up slot (spins through icons while choosing)
const slot = $("hItem");
if (G.race.items) {
  slot.hidden = false;
  const id = P.itemRoll > 0 ? ITEM_IDS[Math.floor(G.t * 12) % ITEM_IDS.length] : P.item;
  const key = id ? id + (P.itemRoll > 0 ? "r" : "") : "";
  if (key !== G.itemKey) { G.itemKey = key; $("hItemIco").innerHTML = id ? ICONS[id] : ""; $("hItemName").textContent = P.itemRoll > 0 ? "…" : id ? ITEMS[id].name : "No item"; slot.classList.toggle("has", !!P.item && P.itemRoll <= 0); }
} else slot.hidden = true;
$("hSmoke").style.opacity = P.smokeT > 0 ? 0.75 : 0;
  // wrong way + guidance arrow
  $("hWrong").hidden = !(P.wrongT > 1.0);
  const A = P.assist, q = P.q;
  const off = Math.atan2(q.tx, q.tz) - P.yaw; const along = Math.cos(off);
  const guide = $("hGuide");
  if (A.guideArrow && R.state === "race" && (along < 0.25 || P.wrongT > 0.5)) { guide.style.opacity = 1; guide.style.transform = `translateX(-50%) rotate(${(-off) * 180 / Math.PI}deg)`; }
  else guide.style.opacity = 0;
  if (G.mode === "race" && G.world.theme.excite) G.world.theme.excite.value = Math.max(0.3, G.world.theme.excite.value - dt * 0.1);
  if (G.toastT > 0) { G.toastT -= dt; if (G.toastT <= 0) $("hToast").textContent = ""; }
  if (G.bigT > 0) { G.bigT -= dt; if (G.bigT <= 0 && !G.intro) { $("hBig").innerHTML = ""; $("hSub").textContent = ""; } }
  if (G.helpT > 0) { G.helpT -= dt; $("hHelp").style.opacity = G.helpT < 1 ? Math.max(0, G.helpT) : 1; }
}
function showBig(text, sub, cls) { $("hBig").innerHTML = text ? `<div class="big ${cls || ""}">${text}</div>` : ""; $("hSub").textContent = sub || ""; G.bigT = text === "GO!" ? 1.0 : 1.6; if (sub === "FINISH!") G.bigT = 99; }
function showBanner(text) { $("hBig").innerHTML = `<div class="banner">${text}</div>`; $("hSub").textContent = ""; G.bigT = 2.2; }
function toast(t) { $("hToast").textContent = t; G.toastT = 1.6; }
function help(t) { $("hHelp").textContent = t; G.helpT = 9; $("hHelp").style.opacity = 1; }

// ---------------------------------------------------------------- results
function showResults() {
  const R = G.race, P = G.player; G.resultShown = true;
  R.estimateFinish();
  const res = SAVE.recordRace(D, G.world.def.id, { bestLap: P.bestLap, time: P.finishTime, place: P.place, laps: R.laps });
  $("rTitle").textContent = P.place === 1 ? "🏆 Victory!" : P.place <= 3 ? "Podium finish!" : "Race complete";
  $("rSub").textContent = `${G.world.def.name} · ${R.laps} laps · ${DIFFICULTY[G.opts.diff].name} · ${ASSISTS[G.opts.assist].name} mode`;
  $("rTable").innerHTML = R.finishOrder.map((k) => `<tr class="${k === P ? "me" : ""}"><td class="p">${k.place}${ordinal(k.place)}</td><td><img src="${G.portraits[k.driver.id]}" alt="">${k === P ? k.driver.name + " (you)" : k.driver.name}</td><td>${fmtTime(k.finishTime)}</td><td>${isFinite(k.bestLap) ? "best " + fmtTime(k.bestLap) : ""}</td></tr>`).join("");
  const rec = D.records[G.world.def.id];
  $("rRecords").innerHTML = `Your best lap here: <b>${fmtTime(rec.bestLap)}</b>${res.newLap ? " ★ new record!" : ""}${rec.bestRace ? ` · Best 3-lap race: <b>${fmtTime(rec.bestRace)}</b>${res.newRace ? " ★ new record!" : ""}` : ""}`;
  $("result").hidden = false; input.capture = false;
  focusFirst($("result"));
}

// ---------------------------------------------------------------- menus
function hideAll() { for (const id of ["title", "setup", "settings", "help", "pause", "result"]) $(id).hidden = true; }
function showTitle() {
  hideAll(); $("title").hidden = false; $("hud").hidden = true; $("touch").hidden = true; $("driverCard").hidden = false;
  const d = driverById(D.driver); $("dcImg").src = G.portraits[d.id]; $("dcName").textContent = d.name; $("dcKart").textContent = vehicleFor(D.kart).name;
  focusFirst($("mainMenu"));
}
function focusFirst(root) { const b = root.querySelector("button, a"); if (b) setTimeout(() => b.focus(), 30); }
function togglePause(force) {
  const p = force !== undefined ? force : !G.paused;
  if (p === G.paused) return;
  G.paused = p; $("pause").hidden = !p; Audio.pause(p); input.capture = !p;
  if (p) focusFirst($("pause"));
}
addEventListener("blur", () => { if (!G.noBlurPause && G.mode === "race" && !G.resultShown && !G.intro) togglePause(true); });

async function quitToMenu() {
  hideAll(); G.paused = false; Audio.pause(false); Audio.drift(false, 0); Audio.offroad(false); Audio.music("menu"); Audio.ambience(null);
  if (G.world.def.id !== "speedway") { $("loading").hidden = false; await buildWorld(SPEEDWAY, (p, m) => setLoad(p, m)); $("loading").hidden = true; }
  startAttract(); showTitle();
}

const quickOpts = () => ({ track: G.setup.track, driver: D.driver, kart: D.kart, diff: S.difficulty, laps: S.laps, assist: S.assist, items: S.items !== false, weather: "track", time: "track" });
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-act]"); if (!b) return;
  Audio.init(); Audio.uiSelect();
  const a = b.dataset.act;
  if (a === "quick") startRace({ ...quickOpts(), track: "speedway" });
  if (a === "setup") openSetup();
  if (a === "closeSetup") { $("setup").hidden = true; $("driverCard").hidden = G.mode !== "menu"; focusFirst($("mainMenu")); }
  if (a === "startSetup") { const s = G.setup; D.driver = s.driver; D.kart = s.kart; S.difficulty = s.diff; S.laps = s.laps; S.assist = s.assist; S.items = s.items; S.weather = s.weather; S.time = s.time; persist(); startRace({ ...s }); }
  if (a === "free") startRace({ track: "proving", driver: D.driver, kart: D.kart, diff: "rookie", laps: 999, assist: S.assist, free: true });
  if (a === "help") { $("help").hidden = false; focusFirst($("help")); }
  if (a === "garage") openGarage();
  if (a === "garageDone") closeGarage();
  if (a === "closeHelp") { $("help").hidden = true; }
  if (a === "settings") openSettings();
  if (a === "closeSettings") { $("settings").hidden = true; persist(); }
  if (a === "resume") togglePause(false);
  if (a === "restart") { $("pause").hidden = true; $("result").hidden = true; G.paused = false; Audio.pause(false); startRace(G.opts); }
  if (a === "quit") quitToMenu();
  if (a === "setupFromResult") { quitToMenu().then(openSetup); }
  if (a === "resetKeys") { S.keys = null; persist(); fillKeys(); }
});
// first click/keypress anywhere starts menu music (browsers block sound until then)
const firstGesture = () => { Audio.init(); if (G.mode === "menu") Audio.music("menu"); removeEventListener("pointerdown", firstGesture); removeEventListener("keydown", firstGesture); };
addEventListener("pointerdown", firstGesture); addEventListener("keydown", firstGesture);
// keyboard / gamepad menu navigation with arrow keys
addEventListener("keydown", (e) => {
  if (G.mode === "race" && !G.paused && !G.resultShown) return;
  if (input.listening) return;
  const open = ["result", "pause", "settings", "help", "setup", "title"].map($).find((el) => !el.hidden);
  if (!open) return;
  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    const items = [...open.querySelectorAll(".mbtn, .btn, .card, .seg button, a.back")].filter((x) => x.offsetParent);
    const i = items.indexOf(document.activeElement); const n = items[(i + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length];
    if (n) { n.focus(); Audio.uiMove(); e.preventDefault(); }
  }
  if (e.key === "Escape") {
    if (!$("settings").hidden) { $("settings").hidden = true; persist(); }
    else if (!$("help").hidden) $("help").hidden = true;
    else if (!$("setup").hidden) $("setup").hidden = true;
  }
});

// ----- quick race setup screen
let kartPics = {};
function kartPicture(veh, drv) { // render the real kart model to a picture
  const key = veh.id + drv.id; if (kartPics[key]) return kartPics[key];
  const sc = new THREE.Scene(); sc.environment = G.world.scene.environment;
  const m = buildKart({ driver: drv, body: veh.body, paint: veh.paint || drv.paint, number: drv.number }); m.rotation.y = -0.7; sc.add(m);
  poseKart(m, { bounce: 0, lean: 0, steer: 0.15, spin: 0, slide: 0, hop: 0 }, { time: 0 }, 0);
  sc.add(new THREE.HemisphereLight(0xffffff, 0x445566, 1.6)); const l = new THREE.DirectionalLight(0xffffff, 3); l.position.set(3, 5, 4); sc.add(l);
  const cam = new THREE.PerspectiveCamera(30, 1.6, 0.1, 50); cam.position.set(0, 1.7, 4.4); cam.lookAt(0, 0.5, 0);
  const W = 320, H = 200, rt = new THREE.WebGLRenderTarget(W, H, { samples: 4, colorSpace: THREE.SRGBColorSpace });
  const tm = renderer.toneMapping; renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.setRenderTarget(rt); renderer.setClearColor(0x0c1424, 1); renderer.clear(); renderer.render(sc, cam); renderer.setRenderTarget(null); renderer.toneMapping = tm; renderer.setClearColor(0x000000, 1);
  const px = new Uint8Array(W * H * 4); renderer.readRenderTargetPixels(rt, 0, 0, W, H, px); rt.dispose();
  const c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d"), img = x.createImageData(W, H);
  for (let y = 0; y < H; y++) img.data.set(px.subarray((H - 1 - y) * W * 4, (H - y) * W * 4), y * W * 4);
  x.putImageData(img, 0, 0); disposeKart(m);
  return (kartPics[key] = c.toDataURL());
}
function trackPicture(def) {
  const T = new Track(def), c = document.createElement("canvas"); c.width = 320; c.height = 200; const x = c.getContext("2d");
  const g = x.createLinearGradient(0, 0, 320, 200); g.addColorStop(0, def.theme === "speedway" ? "#12306e" : "#1e3a2a"); g.addColorStop(1, "#0a0f1a"); x.fillStyle = g; x.fillRect(0, 0, 320, 200);
  let a = [Infinity, -Infinity, Infinity, -Infinity]; for (let i = 0; i < T.N; i++) { a[0] = Math.min(a[0], T.X[i]); a[1] = Math.max(a[1], T.X[i]); a[2] = Math.min(a[2], T.Z[i]); a[3] = Math.max(a[3], T.Z[i]); }
  const sc = 170 / Math.max(a[1] - a[0], a[3] - a[2]);
  x.beginPath(); for (let i = 0; i <= T.N; i += 3) { const px = 160 - (T.X[i % T.N] - (a[0] + a[1]) / 2) * sc, pz = 100 - (T.Z[i % T.N] - (a[2] + a[3]) / 2) * sc; i ? x.lineTo(px, pz) : x.moveTo(px, pz); }
  x.closePath(); x.lineJoin = "round"; x.strokeStyle = "rgba(0,0,0,.5)"; x.lineWidth = 14; x.stroke(); x.strokeStyle = "#e8eef8"; x.lineWidth = 7; x.stroke();
  x.fillStyle = "#ffc23a"; x.font = 'italic 20px "Russo One"'; x.fillText(def.name.toUpperCase(), 12, 190);
  return c.toDataURL();
}
function seg(el, items, cur, onPick) {
  el.innerHTML = items.map(([v, t]) => `<button data-v="${v}" class="${v == cur ? "on" : ""}">${t}</button>`).join("");
  el.onclick = (e) => { const b = e.target.closest("button"); if (!b) return; el.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b)); Audio.uiMove(); onPick(b.dataset.v); };
}
function openSetup() {
  const s = G.setup; s.driver = D.driver; s.kart = D.kart; s.diff = S.difficulty; s.laps = S.laps; s.assist = S.assist; s.items = S.items !== false; s.weather = S.weather || "track"; s.time = S.time || "track";
  $("setup").hidden = false; $("driverCard").hidden = true;
  const tc = $("trackCards"); tc.innerHTML = TRACKS.map((t) => { const r = D.records[t.id]; return `<button class="card ${t.id === s.track ? "on" : ""}" data-track="${t.id}"><img src="${trackPicture(t)}" alt=""><b>${t.name}</b><span>${t.blurb}</span><br><span>${r && r.bestLap ? "Best lap " + fmtTime(r.bestLap) : "No record yet"}</span></button>`; }).join("");
  tc.onclick = (e) => { const b = e.target.closest("[data-track]"); if (!b) return; s.track = b.dataset.track; tc.querySelectorAll(".card").forEach((c) => c.classList.toggle("on", c === b)); Audio.uiMove(); };
  const dc = $("driverCards"); dc.innerHTML = DRIVERS.map((d) => `<button class="card drv ${d.id === s.driver ? "on" : ""} ${d.unlocked ? "" : "locked"}" data-drv="${d.id}" ${d.unlocked ? "" : "disabled"} title="${d.bio}"><img src="${G.portraits[d.id]}" alt=""><b>${d.unlocked ? d.name : "???"}</b><span>${d.unlocked ? d.title : "Win championships to unlock"}</span></button>`).join("");
  dc.onclick = (e) => { const b = e.target.closest("[data-drv]"); if (!b || b.disabled) return; s.driver = b.dataset.drv; dc.querySelectorAll(".card").forEach((c) => c.classList.toggle("on", c === b)); fillKarts(); Audio.uiMove(); };
  fillKarts();
  seg($("diffSeg"), Object.entries(DIFFICULTY).map(([k, v]) => [k, v.name]), s.diff, (v) => (s.diff = v));
  seg($("lapSeg"), [[1, "1"], [2, "2"], [3, "3"], [5, "5"]], s.laps, (v) => (s.laps = +v));
  seg($("weatherSeg"), [["track", "Track's own"], ...Object.entries(WEATHER).map(([k, v]) => [k, v.name])], s.weather, (v) => (s.weather = v));
  seg($("timeSeg"), [["track", "Track's own"], ...Object.entries(TIMES)], s.time, (v) => (s.time = v));
  seg($("itemSeg"), [["on", "On"], ["off", "Off (pure racing)"]], s.items ? "on" : "off", (v) => (s.items = v === "on"));
  seg($("assistSeg"), Object.entries(ASSISTS).map(([k, v]) => [k, v.name]), s.assist, (v) => { s.assist = v; $("assistDesc").textContent = ASSISTS[v].desc; });
  $("assistDesc").textContent = ASSISTS[s.assist].desc;
  focusFirst($("setup"));
}
function fillKarts() {
  const s = G.setup, drv = driverById(s.driver), kc = $("kartCards");
  kc.innerHTML = VEHICLES.map((v) => `<button class="card ${v.id === s.kart ? "on" : ""}" data-kart="${v.id}"><img src="${kartPicture(v, drv)}" alt=""><b>${v.name}</b><span>${CLASSESname(v.cls)}</span></button>`).join("");
  kc.onclick = (e) => { const b = e.target.closest("[data-kart]"); if (!b) return; s.kart = b.dataset.kart; kc.querySelectorAll(".card").forEach((c) => c.classList.toggle("on", c === b)); kartStats(); Audio.uiMove(); };
  kartStats();
}
const CLASSESname = (c) => CLASSES[c].name;
function kartStats() {
  const v = vehicleFor(G.setup.kart), c = CLASSES[v.cls];
  const bar = (n, val) => `<span>${n}</span><i><b style="width:${clamp((val - 0.85) / 0.3, 0.1, 1) * 100}%"></b></i>`;
  $("kartStats").innerHTML = bar("Speed", c.speed) + bar("Acceleration", c.accel) + bar("Handling", c.handling) + bar("Traction", c.traction) + bar("Boost", c.boost) + bar("Weight", 0.85 + (c.weight - 0.85) * 0.6);
  $("kartDesc").textContent = v.desc;
}

// ----- settings screen
function applyAudioSettings() { Audio.setVolumes({ master: S.master, music: S.music, sfx: S.sfx, engine: S.engine, ambient: S.ambient }); Audio.mute(!!S.muted); }
function openSettings() {
  $("settings").hidden = false;
  seg($("sAssist"), Object.entries(ASSISTS).map(([k, v]) => [k, v.name]), S.assist, (v) => { S.assist = v; G.setup.assist = v; $("sAssistDesc").textContent = ASSISTS[v].desc; if (G.player) G.player.assist = ASSISTS[v]; persist(); });
  $("sAssistDesc").textContent = ASSISTS[S.assist].desc;
  seg($("sCam"), Object.entries(CAMERAS).map(([k, v]) => [k, v.name.replace(" chase", "")]), G.camMode, (v) => { G.camMode = S.camera = v; persist(); });
  seg($("sGfx"), Object.entries(GFX).map(([k, v]) => [k, v.name]), S.gfx, (v) => { S.gfx = v; persist(); if (confirm("The game needs to reload to change graphics quality. Reload now?")) location.reload(); });
  const bind = (id, key, fn) => { const el = $(id); if (el.type === "checkbox") { el.checked = !!S[key]; el.onchange = () => { S[key] = el.checked; persist(); fn && fn(); }; } else { el.value = S[key]; el.oninput = () => { S[key] = +el.value; persist(); fn && fn(); }; } };
  bind("sFps", "showFps"); bind("sMute", "muted", applyAudioSettings);
  for (const [id, k] of [["sMaster", "master"], ["sMusic", "music"], ["sSfx", "sfx"], ["sEngine", "engine"], ["sAmbient", "ambient"]]) bind(id, k, applyAudioSettings);
  seg($("sWeatherFx"), [["1", "Full"], ["0.5", "Reduced"], ["0", "Off"]], String(S.weatherFx ?? 1), (v) => { S.weatherFx = +v; persist(); });
  bind("sReduced", "reduced"); bind("sSimple", "simpleHud", () => document.body.classList.toggle("simple", !!S.simpleHud)); bind("sHud", "hudScale");
  bind("sDead", "deadzone"); bind("sSens", "padSens");
  fillKeys(); focusFirst($("settings"));
}
function fillKeys() {
  const K = S.keys || DEFAULT_KEYS;
  $("keyList").innerHTML = ACTIONS.map(([a, label]) => `<span>${label}</span><button data-key="${a}">${(K[a] || []).map(keyName).join(" / ")}</button>`).join("");
  $("keyList").onclick = (e) => {
    const b = e.target.closest("[data-key]"); if (!b) return; b.classList.add("wait"); b.textContent = "press a key…";
    input.listen((code) => {
      const keys = JSON.parse(JSON.stringify(S.keys || DEFAULT_KEYS)), a = b.dataset.key;
      for (const k in keys) keys[k] = keys[k].filter((c) => c !== code); // a key can only do one thing
      keys[a] = [code, ...(keys[a] || []).filter((c) => c !== code)].slice(0, 2);
      S.keys = keys; persist(); fillKeys();
    });
  };
}

// ---------------------------------------------------------------- the Apex Garage screen
let garage = null, gTab = "body";
function openGarage() {
  hideAll(); $("driverCard").hidden = true;
  if (!garage) garage = new Garage(renderer, Q);
  G.mode = "garage"; Audio.music("menu");
  $("garage").hidden = false;
  const drv = driverById(D.driver);
  garage.setDriver(drv);
  const others = VEHICLES.filter((v) => v.id !== D.kart).slice(0, 3).map((v, i) => ({ vehicle: v, driver: DRIVERS[(i * 3 + 1) % 11] }));
  garage.setSide(others);
  refreshGarageKart(); fillGarage();
}
function refreshGarageKart() {
  const veh = vehicleFor(D.kart), drv = driverById(D.driver);
  garage.setKart(veh, drv, getLoadout(D, veh, drv));
  $("gName").textContent = veh.name; $("gClass").textContent = CLASSES[veh.cls].name; $("gDesc").textContent = veh.desc;
  const c = CLASSES[veh.cls], bar = (n, val) => `<span>${n}</span><i><b style="width:${clamp((val - 0.85) / 0.3, 0.1, 1) * 100}%"></b></i>`;
  $("gStats").innerHTML = bar("Speed", c.speed) + bar("Acceleration", c.accel) + bar("Handling", c.handling) + bar("Traction", c.traction) + bar("Boost", c.boost) + bar("Weight", 0.85 + (c.weight - 0.85) * 0.6);
}
function saveLoadout(change) {
  const veh = vehicleFor(D.kart), drv = driverById(D.driver), lo = { ...getLoadout(D, veh, drv), ...change };
  D.loadouts = D.loadouts || {}; D.loadouts[veh.id] = lo; persist(); refreshGarageKart(); fillGarage();
}
function swatches(list, cur, key, labelNone) {
  return `<div class="swatches">${list.map((c) => `<button class="sw ${c === cur ? "on" : ""}" data-g="${key}" data-v="${c ?? ""}" title="${c ?? labelNone}" style="--c:${c ?? "transparent"}">${c ? "" : "✕"}</button>`).join("")}</div>`;
}
function fillGarage() {
  const veh = vehicleFor(D.kart), drv = driverById(D.driver), lo = getLoadout(D, veh, drv), box = $("gOptions");
  document.querySelectorAll("#gTabs button").forEach((b) => b.classList.toggle("on", b.dataset.tab === gTab));
  if (gTab === "body") box.innerHTML = `<div class="gcards">${VEHICLES.map((v) => `<button class="gcard ${v.id === veh.id ? "on" : ""}" data-g="kart" data-v="${v.id}"><b>${v.name}</b><span>${CLASSES[v.cls].name}</span></button>`).join("")}</div>`;
  if (gTab === "paint") box.innerHTML = `<p>Main colour</p>${swatches(PALETTE, lo.paint[0], "p0")}<p>Stripe colour</p>${swatches(PALETTE, lo.paint[1], "p1")}<p>Trim colour</p>${swatches(PALETTE, lo.paint[2], "p2")}`;
  if (gTab === "finish") box.innerHTML = `<div class="seg">${Object.entries(FINISHES).map(([k, n]) => `<button class="${lo.finish === k ? "on" : ""}" data-g="finish" data-v="${k}">${n}</button>`).join("")}</div>`;
  if (gTab === "wheels") box.innerHTML = `<p>Rim colour</p>${swatches([null, ...RIMS], lo.rim, "rim", "Kart's own")}`;
  if (gTab === "glow") box.innerHTML = `<p>Underglow</p>${swatches(GLOWS, lo.glow, "glow", "Off")}`;
  if (gTab === "boost") box.innerHTML = `<p>Boost flame colour</p>${swatches(BOOSTS, lo.boost, "boost", "Normal (changes with drift level)")}`;
  if (gTab === "number") box.innerHTML = `<div class="seg"><button data-g="num" data-v="-1">−</button><b class="gnum">#${lo.number}</b><button data-g="num" data-v="1">+</button></div>`;
  if (gTab === "horn") box.innerHTML = `<div class="seg">${HORNS.map((n, i) => `<button class="${lo.horn === i ? "on" : ""}" data-g="horn" data-v="${i}">🔊 ${n}</button>`).join("")}</div><p class="hint">Press H while racing.</p>`;
}
document.addEventListener("click", (e) => {
  const t = e.target.closest("#gTabs button"); if (t) { gTab = t.dataset.tab; Audio.uiMove(); fillGarage(); return; }
  const b = e.target.closest("[data-g]"); if (!b || G.mode !== "garage") return;
  const veh = vehicleFor(D.kart), drv = driverById(D.driver), lo = getLoadout(D, veh, drv), v = b.dataset.v;
  Audio.uiSelect();
  switch (b.dataset.g) {
    case "kart": D.kart = v; persist(); refreshGarageKart(); fillGarage(); break;
    case "p0": case "p1": case "p2": { const p = [...lo.paint]; p[+b.dataset.g[1]] = v; saveLoadout({ paint: p }); break; }
    case "finish": saveLoadout({ finish: v }); break;
    case "rim": saveLoadout({ rim: v || null }); break;
    case "glow": saveLoadout({ glow: v || null }); break;
    case "boost": saveLoadout({ boost: v || null }); break;
    case "num": saveLoadout({ number: ((lo.number - 1 + +v + 99) % 99) + 1 }); break;
    case "horn": Audio.horn(+v); saveLoadout({ horn: +v }); break;
  }
});
canvas.addEventListener("pointerdown", (e) => { if (G.mode === "garage") garage.pointer("down", e.clientX); });
addEventListener("pointermove", (e) => { if (G.mode === "garage") garage.pointer("move", e.clientX); });
addEventListener("pointerup", () => { if (G.mode === "garage") garage.pointer("up"); });
function closeGarage() { $("garage").hidden = true; G.mode = "menu"; showTitle(); }

// ---------------------------------------------------------------- preview mode (for checking art)
// index.html?preview=<trackId>&s=40&d=0&h=3&look=25&fov=60  -> one still picture, then title = "READY"
// index.html?preview=<trackId>&cam=aerial   |   index.html?preview=karts  (every vehicle body in rows)
async function runPreview() {
  const id = params.get("preview"), num = (k, v) => (params.has(k) ? +params.get(k) : v);
  $("loading").hidden = true; $("title").hidden = true; $("driverCard").hidden = true;
  G.t = num("t", 10); TIME.value = G.t;
  if (id === "karts") {
    const scene = new THREE.Scene(); const sky = buildSky(scene, params.get("sky") || "day", Q);
    const env = skyEnvironment(renderer, sky.mat); scene.environment = env.texture;
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({ color: 0x3a3f48, roughness: 0.6 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
    const only = params.get("only"), list = only ? VEHICLES.filter((v) => only.split(",").includes(v.id)) : VEHICLES; const cols = Math.min(num("cols", 4), list.length);
    list.forEach((v, i) => {
      const d = DRIVERS[i % 11]; const m = buildKart({ driver: d, body: v.body, paint: v.paint || d.paint, number: d.number });
      m.position.set(((i % cols) - (cols - 1) / 2) * 3.4, 0, -Math.floor(i / cols) * 4.2); m.rotation.y = num("yaw", 0.6); scene.add(m);
      poseKart(m, { bounce: 0, lean: 0, steer: 0.2, spin: 0, slide: 0, hop: 0 }, { time: 0 }, 0);
    });
    const rows = Math.ceil(list.length / cols);
    camera.position.set(num("cx", 0), num("cy", 4 + rows * 1.5), num("cz", 7 + rows * 2.2)); camera.fov = num("fov", 45); camera.updateProjectionMatrix(); camera.lookAt(0, 0.5, -(rows - 1) * 2.1);
    G.focus = new THREE.Vector3(0, 0, -(rows - 1) * 2.1);
    G.world = { scene, sky, def: { id: "karts" } };
  } else {
    const def = TRACKS.find((t) => t.id === id); if (!def) { document.title = "NO TRACK " + id; return; }
    await buildWorld(def);
    spawnRace({ attract: true, driver: "watford", laps: 3, diff: "pro" });
    // one or more camera spots: ?s=..&h=.. or &multi=name@s=420,h=2.7;name2@cam=aerial,ay=400
    const shots = params.get("multi") ? params.get("multi").split(";").map((e) => { const [n, kv] = e.split("@"); const o = {}; (kv || "").split(",").forEach((p) => { const [k, v] = p.split("="); if (k) o[k] = v; }); return { name: n + ".png", o }; }) : [{ name: params.get("save"), o: {} }];
    for (const shot of shots) {
      const get = (k, v) => (k in shot.o ? +shot.o[k] : num(k, v)), cam = shot.o.cam || params.get("cam");
      const T = G.world.track, s0 = get("s", 30), d0 = get("d", 0), h0 = get("h", 3), look = get("look", 25);
      if (params.get("karts") !== "0") G.race.karts.forEach((k, i) => { const f = T.frameAt(s0 + 9 + Math.floor(i / 2) * 5, (i % 2 ? 1 : -1) * 2.5 + d0 * 0.3); k.reset(f); });
      G.alpha = 1; drawKarts(0);
      if (cam === "aerial") {
        let mx = 0, mz = 0; for (let i = 0; i < T.N; i++) { mx += T.X[i]; mz += T.Z[i]; } mx /= T.N; mz /= T.N;
        camera.position.set(mx + get("ax", 0), get("ay", 380), mz + get("az", -380)); camera.lookAt(mx, 0, mz); camera.fov = get("fov", 55);
      } else {
        const f = T.frameAt(s0, d0), g = T.frameAt(s0 + look, d0 * 0.3);
        camera.position.set(f.x, f.y + h0, f.z); camera.lookAt(g.x, g.y + get("ly", 1), g.z); camera.fov = get("fov", 62);
      }
      camera.updateProjectionMatrix(); G.focus = camera.position.clone();
      G.world.theme.update(G.t, camera.position);
      await shoot(shot.name);
    }
    window.__previewInfo = { calls: renderer.info.render.calls, tris: renderer.info.render.triangles, geos: renderer.info.memory.geometries };
    document.title = "READY"; return;
  }
  await shoot(params.get("save"));
  window.__previewInfo = { calls: renderer.info.render.calls, tris: renderer.info.render.triangles, geos: renderer.info.memory.geometries };
  document.title = "READY";
}
async function shoot(name) {
  const w = G.world, sun = w.sky.sun;
  sun.target.position.copy(G.focus); sun.position.copy(G.focus).addScaledVector(w.sky.sunDir, 220);
  const draw = () => { if (post) post.render(w.scene, camera, G.t); else renderer.render(w.scene, camera); };
  for (let i = 0; i < 2; i++) { draw(); await nextFrame(); }
  draw();
  if (name) { // write the picture into proof/ through the local test server
    const url = canvas.toDataURL("image/png");
    try { await fetch("/__save?name=" + encodeURIComponent(name), { method: "POST", body: url }); } catch (e) { console.warn(e); }
  }
}

// test helpers for automated checks in the browser pane
G.api = { startRace, quitToMenu, frame: (dt) => frame(dt), skipIntro: () => { if (G.intro) G.intro.skip = true; }, S, D, renderer, camera, get world() { return G.world; } };
boot();
