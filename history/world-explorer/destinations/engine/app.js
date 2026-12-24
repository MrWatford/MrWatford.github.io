// Destination runtime: renderer + quality presets + loop + HUD/passport wiring. Each destination supplies a config
// with `build(ctx)` that creates its world (terrain, buildings, viewpoints...).
import * as THREE from '../../lib/three.module.min.js';
import { installAtmosphere, ATMOS } from './shaders.js?v=56';
import { Sky } from './sky.js?v=56';
import { Post } from './post.js?v=56';
import { ExploreControls } from './camera.js?v=56';
import { HUD } from './hud.js?v=56';
import { DestinationPassport } from './passport.js?v=56';
import { Extras } from './extras.js?v=56';

export const PRESETS = {
  low: { level: 'low', pixelRatio: 1, shadows: 0, bloom: false, msaa: 0, env: false, trees: 0.3, siteRes: 3, lod: [450, 1100, 2600], lod0: false, detail: 0, mist: 3 },
  medium: { level: 'medium', pixelRatio: 1.25, shadows: 1024, bloom: true, msaa: 0, env: true, trees: 0.6, siteRes: 1.5, lod: [650, 1600, 3600], lod0: true, detail: 2.5, mist: 4 },
  high: { level: 'high', pixelRatio: 1.75, shadows: 2048, bloom: true, msaa: 4, env: true, trees: 1, siteRes: 1, lod: [900, 2200, 4500], lod0: true, detail: 3.5, mist: 4 },
};

export function webglOK() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2')); } catch (e) { return false; }
}
function settingQuality() {
  const fromUrl = new URLSearchParams(location.search).get('quality'); if (fromUrl && (PRESETS[fromUrl] || fromUrl === 'auto')) return fromUrl;
  let s = null; try { s = localStorage.getItem('mw-destination.quality'); } catch (e) { }
  if (s) return s;
  const g = window.ExplorerPassport && window.ExplorerPassport.getSettings().graphics;
  return g === 'high' ? 'high' : g === 'balanced' ? 'medium' : g === 'low' ? 'low' : 'auto';
}
/** Guess a preset from the GPU name and device hints (Chromebooks and phones start on Low). */
export function autoQuality(gl) {
  let name = '';
  try { const ext = gl.getExtension('WEBGL_debug_renderer_info'); name = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER); } catch (e) { }
  name = String(name);
  const weak = /SwiftShader|llvmpipe|softpipe|Mali|PowerVR|Adreno \(TM\) [1-5]\d\d|Intel\(R\) (HD|UHD) Graphics( [1-6]\d\d)?\b|Intel.*(Celeron|Pentium|Atom)|Mesa Intel\(R\) (HD|UHD)|ANGLE \(Intel, Intel\(R\) (HD|UHD)/i.test(name);
  const strong = /Apple M\d|Apple GPU|NVIDIA|GeForce|Radeon( RX| Pro)|RTX|Iris\(R\) Xe|Arc/i.test(name);
  const cores = navigator.hardwareConcurrency || 4, mem = navigator.deviceMemory || 8; const mobile = /Android|iPhone|iPad|CrOS/i.test(navigator.userAgent) || matchMedia('(pointer: coarse)').matches;
  let q = 'medium';
  if (weak || cores <= 4 || mem <= 4) q = 'low';
  else if (strong && !mobile) q = 'high';
  if (/CrOS/.test(navigator.userAgent) && !strong) q = 'low';
  return { q, name };
}

export async function startDestination(cfg) {
  const stage = document.getElementById('dx-stage');
  const loader = document.getElementById('dx-loader'); const bar = loader && loader.querySelector('.dx-bar i'); const msg = loader && loader.querySelector('.dx-load-msg');
  const times = []; // load timing, ms since navigation start (shown with ?debug)
  const progress = (p, text) => { times.push([text, Math.round(performance.now())]); if (bar) bar.style.width = Math.round(p * 100) + '%'; if (msg && text) msg.textContent = text; return new Promise(r => setTimeout(r, 0)); };
  stage.classList.add('dx-loading');
  if (!webglOK() || /[?&]nowebgl/.test(location.search)) { cfg.fallback(stage, 'This computer or browser cannot draw 3D graphics (WebGL 2 is turned off or missing). You can still read every viewpoint card below.'); loader && loader.remove(); return; }

  installAtmosphere();
  const canvas = document.createElement('canvas'); canvas.className = 'dx-canvas'; canvas.tabIndex = 0; canvas.setAttribute('aria-label', cfg.canvasLabel); canvas.setAttribute('role', 'application');
  stage.prepend(canvas);
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false }); }
  catch (e) { canvas.remove(); cfg.fallback(stage, 'The 3D view could not start on this device. Here are the viewpoint cards instead.'); loader && loader.remove(); return; }
  const auto = autoQuality(renderer.getContext());
  let choice = settingQuality(); let Q = PRESETS[choice === 'auto' ? auto.q : choice] || PRESETS.medium;
  if (/[?&]debug\b/.test(location.search)) { Q = { ...Q }; for (const [k, v] of new URLSearchParams(location.search)) if (k.startsWith('q.')) Q[k.slice(2)] = +v; } // tests only: ?debug&q.msaa=0
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.NoToneMapping;
  renderer.shadowMap.enabled = Q.shadows > 0; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  // graphics chip gave up (weak or busy computer): explain it and offer a lighter setting instead of a blank screen
  let lost = false;
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); if (lost) return; lost = true; times.push(["CONTEXT LOST", Math.round(performance.now())]); const lower = Q.level === 'high' ? 'medium' : 'low';
    loader && loader.remove(); stage.classList.remove('dx-loading');
    const b = document.createElement('div'); b.className = 'dx-modal'; b.setAttribute('role', 'alertdialog'); b.setAttribute('aria-modal', 'true'); b.setAttribute('aria-labelledby', 'dx-lost-h');
    b.innerHTML = '<div class="dx-modal-in"><small class="dx-kick">3D view stopped</small><h2 id="dx-lost-h">This computer needs a lighter picture</h2><p>The graphics became too much for this device. Your progress is saved. Open the page again with simpler graphics.</p><div class="dx-modal-foot"><button type="button" class="dx-btn">Open in a lighter setting</button></div></div>';
    stage.appendChild(b); const btn = b.querySelector('button'); btn.focus(); btn.addEventListener('click', () => { try { localStorage.setItem('mw-destination.quality', lower); } catch (err) { } const u = new URL(location.href); u.searchParams.delete('quality'); location.replace(u.toString()); }); });
  const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2(0xffffff, 0.0001); // fog flag turns on the atmosphere patch
  const camera = new THREE.PerspectiveCamera(50, 1, 2, 90000);
  const post = new Post(renderer, { bloom: Q.bloom, msaa: Q.msaa, ao: Q.level !== 'low' });
  const sky = new Sky({ renderer, scene, lat: cfg.lat, day: cfg.day || 172, quality: Q, golden: cfg.golden || 0 });
  const ctx = { THREE, renderer, scene, camera, sky, quality: Q, progress, stage, cfg };
  progress(0.05, 'Loading real elevation data…');
  try { await cfg.build(ctx); }
  catch (e) { console.error(e); canvas.remove(); cfg.fallback(stage, 'Something went wrong while building the 3D scene. Here are the viewpoint cards instead.'); loader && loader.remove(); return; }
  const world = ctx.world;
  { const hide = /[?&]debug\b/.test(location.search) && new URLSearchParams(location.search).get("hide"); if (hide) scene.traverse(o => { if (o.isMesh && hide.split(",").some(h => (o.material.userData.cacheKey || o.material.type).startsWith(h))) o.visible = false; }); } // tests only

  const controls = new ExploreControls(camera, canvas, (x, z) => world.ground(x, z), { bounds: world.bounds, minDist: cfg.minDist || 15, maxDist: 6500, clearance: cfg.clearance || 3 });
  const hud = new HUD(stage, cfg);
  const passport = new DestinationPassport({ id: cfg.id, award: cfg.award, stage, quiz: cfg.quiz, count: cfg.viewpoints.length, passportHref: cfg.passportHref });
  let active = null;
  hud.setVisited(passport.visited, active);
  hud.setQuality(choice, Q.level, choice === 'auto' ? `Auto picked ${Q.level} for this device.` : '');
  if (world.miniBase) hud.setMiniBase(world.miniBase, world.toMini, cfg.viewpoints.map((v, i) => ({ x: v.view.target[0], z: v.view.target[2], done: () => passport.visited.has(i) })));
  if (world.labels) hud.setLabels(world.labels);

  // ---- extras: tasks, guide, sound, photos, study notebook, pause/reset/fullscreen/Esc
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  if (!world.pick) world.pick = (cx, cy) => { const r = canvas.getBoundingClientRect(); ndc.set((cx - r.left) / r.width * 2 - 1, -(cy - r.top) / r.height * 2 + 1); ray.setFromCamera(ndc, camera); const hit = ray.intersectObjects(world.pickables || [], true)[0]; return hit ? hit.point : null; };
  const markMat = new THREE.MeshBasicMaterial({ color: 0xf6dc9a, toneMapped: false });
  if (!world.marker) world.marker = (p) => { const m = new THREE.Mesh(new THREE.TorusGeometry(14, 2.2, 8, 32), markMat); m.rotation.x = -Math.PI / 2; m.position.set(p.x, p.y + 3, p.z); scene.add(m); markers.push(m); };
  const markers = []; world.clearMarkers = () => { for (const m of markers.splice(0)) { scene.remove(m); m.geometry.dispose(); } };
  cfg.introActive = () => introOn;
  const extras = new Extras({ stage, hud, cfg, controls, canvas, passport, world,
    renderFrame: () => { post.render(scene, camera, { exposure: sky.exposure * (cfg.exposure || 1), bloom: 0.1, threshold: 1.6, time: 0 }); return canvas; },
    getView: () => cfg.title + ' — ' + (active != null ? cfg.viewpoints[active].name : 'my own view') + ', ' + hud.el.hourOut.textContent.split(' · ')[0] });
  if (cfg.onReady) cfg.onReady({ stage, hud, extras, controls, world, sky });
  const quizState = () => hud.setQuizReady(extras.allDone(), extras.allDone() ? '' : 'Finish the field tasks first');
  extras.onChange = quizState; quizState();

  // ---- time of day
  let hour = cfg.startHour || 9.2, hourAnim = null;
  const label = (h) => { const e = sky.sunInfo ? sky.sunInfo.elevation : 30; return e < 0 ? 'twilight' : e < 9 ? (h < 12 ? 'dawn' : 'golden hour') : e < 22 ? (h < 12 ? 'morning' : 'golden hour') : 'midday'; };
  const setHour = (h) => { hour = h; sky.setHour(h); world.onLight && world.onLight(sky.key, sky.sunInfo); hud.setHour(h, label(h)); };
  setHour(hour);
  hud.on('hour', (h) => { hourAnim = null; setHour(h); });
  hud.on('hourAnim', (h) => { hourAnim = { from: hour, to: h, t: 0 }; });

  // ---- viewpoints
  const go = (i) => {
    const n = cfg.viewpoints.length; i = ((i % n) + n) % n; active = i; const v = cfg.viewpoints[i];
    controls.flyTo(v.view, v.dur || 3.4, () => {
      const isNew = passport.visit(i); hud.setVisited(passport.visited, active);
      if (isNew && passport.visited.size === n && !passport.earned()) hud.toast(`All ${n} viewpoints visited! ${extras.allDone() ? 'Press <b>Passport check</b> for your stamp.' : 'Now try the <b>Field tasks</b>.'}`, 6500);
      extras.refresh();
    });
    if (v.hour != null && !matchMedia('(prefers-reduced-motion: reduce)').matches) hourAnim = { from: hour, to: v.hour, t: 0 };
    hud.showCard(i); hud.setVisited(passport.visited, active); extras.say('viewpoint:' + i);
    if (cfg.onViewpoint) cfg.onViewpoint(i);
  };
  hud.on('viewpoint', go); hud.on('step', (d) => go(active == null ? 0 : active + d));
  hud.on('north', () => { controls.interrupt(); controls.goal.az = Math.round(controls.az / (Math.PI * 2)) * Math.PI * 2; });
  hud.on('quiz', () => { if (!extras.allDone()) { hud.toast('Finish the field tasks first (checklist button).'); return; } passport.openQuiz(() => { hud.setVisited(passport.visited, active); quizState(); }); });
  hud.on('mist', (on) => world.setMist && world.setMist(on));
  let spin = false; hud.on('spin', (on) => { spin = on; });
  hud.on('quality', (q) => { try { localStorage.setItem('mw-destination.quality', q); } catch (e) { } const u = new URL(location.href); u.searchParams.delete('quality'); location.replace(u.toString()); });

  // ---- intro flyover
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches || (window.ExplorerPassport && window.ExplorerPassport.reducedMotion && window.ExplorerPassport.reducedMotion());
  const endIntro = () => { if (!introOn) return; introOn = false; hud.intro(false); extras.say('start'); controls.anim = null; controls.flyTo(cfg.home, 2.2); canvas.focus({ preventScroll: true }); };
  let introOn = false;
  const startIntro = () => { introOn = true; hud.intro(true); controls.flyover(cfg.intro, () => { introOn = false; hud.intro(false); extras.say('start'); controls.snapGoal(); controls.flyTo(cfg.home, 1.5); }); };
  hud.on('skip', endIntro); hud.on('replay', () => { document.getElementById('dx-settings').hidden = true; startIntro(); });
  controls.onInteract = () => { if (introOn) endIntro(); };
  addEventListener('keydown', (e) => { if (introOn && (e.key === 'Escape' || e.key === ' ')) { e.preventDefault(); endIntro(); } });
  const skipIntro = reduced || new URLSearchParams(location.search).has('nointro') || (window.ExplorerPassport && window.ExplorerPassport.getSettings().skipIntro);
  if (skipIntro) { controls.setView(cfg.home); setTimeout(() => extras.say('start'), 600); } else { controls.setView(cfg.home); startIntro(); }
  const vpParam = new URLSearchParams(location.search).get('vp'); if (vpParam != null && cfg.viewpoints[+vpParam]) { introOn = false; hud.intro(false); controls.anim = null; go(+vpParam); }

  // ---- size
  // the fact card covers part of the screen: shift the projection so the subject sits in the clear area
  let baseFov = 50; const view = { w: 1, h: 1, x: 0, y: 0, tx: 0, ty: 0 };
  const applyView = () => { const { w, h, x, y } = view;
    if (x > 0.5 || y > 0.5) { camera.aspect = (w + x) / (h + y); camera.fov = 2 * Math.atan(Math.tan(baseFov * Math.PI / 360) * (h + y) / h) * 180 / Math.PI; camera.setViewOffset(w + x, h + y, x, y, w, h); }
    else { camera.clearViewOffset(); camera.aspect = w / h; camera.fov = baseFov; }
    camera.updateProjectionMatrix(); };
  const resize = () => {
    const w = stage.clientWidth, h = stage.clientHeight; const pr = Math.min(devicePixelRatio || 1, Q.pixelRatio);
    renderer.setPixelRatio(pr); renderer.setSize(w, h, false); baseFov = w < 700 ? 62 : 50; view.w = w; view.h = h; applyView();
    post.setSize(Math.floor(w * pr), Math.floor(h * pr));
  };
  new ResizeObserver(resize).observe(stage); resize();

  // ---- loop
  const occl = []; let ready = false; const clock = new THREE.Clock(); let fpsT = 0, fpsN = 0, slow = 0; const dbg = { post, renderer, scene, camera, controls, world, sky, hud, passport, extras, go, setHour, Q, auto, fps: 0, info: () => renderer.info.render };
  const v3 = new THREE.Vector3(); let hidden = false; document.addEventListener('visibilitychange', () => { hidden = document.hidden; });
  renderer.setAnimationLoop(() => {
    if (!ready || hidden || lost || extras.paused) return;
    try { frame(); } catch (e) { if (!dbg.err) { dbg.err = e; console.error(e); } }
  });
  dbg.step = (n = 1, dt = 1 / 30) => { for (let i = 0; i < n; i++) { fixedDt = dt; frame(); } fixedDt = 0; };
  if (/[?&]debug\b/.test(location.search)) window.__dx = dbg; // test hooks only with ?debug
  dbg.times = times;

  let fixedDt = 0;
  // keep the loading screen up until shaders are compiled and a real frame has been drawn
  await progress(0.97, 'Preparing the 3D view…');
  try { if (renderer.compileAsync) await renderer.compileAsync(scene, camera); } catch (e) { }
  times.push(['shaders compiled', Math.round(performance.now())]);
  try { fixedDt = 1 / 30; frame(); frame(); fixedDt = 0; } catch (e) { dbg.err = e; console.error(e); }
  times.push(['first frame', Math.round(performance.now())]);
  ready = true; progress(1, 'Ready'); stage.classList.remove('dx-loading'); loader && loader.classList.add('done'); setTimeout(() => loader && loader.remove(), 900);
  function frame() {
    const dt = fixedDt || Math.min(clock.getDelta(), 0.1); const t = clock.elapsedTime; ATMOS.uTime.value = t;
    if (hourAnim) { hourAnim.t += dt / 2.5; const k = Math.min(1, hourAnim.t); const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; setHour(hourAnim.from + (hourAnim.to - hourAnim.from) * e); if (k >= 1) hourAnim = null; }
    if (spin && !controls.anim && !introOn) controls.goal.az += dt * 0.05;
    { const c = hud.el.card; let tx = 0, ty = 0; if (!c.hidden && !introOn) { const r = c.getBoundingClientRect(), sr = stage.getBoundingClientRect(); if (sr.width > 860) tx = Math.max(0, sr.right - r.left); else ty = Math.max(0, sr.bottom - r.top - 60); }
      const k = Math.min(1, dt * 5); const nx = view.x + (tx - view.x) * k, ny = view.y + (ty - view.y) * k; if (Math.abs(nx - view.x) > 0.05 || Math.abs(ny - view.y) > 0.05 || (tx === 0 && ty === 0 && (view.x || view.y))) { view.x = Math.abs(nx - tx) < 0.5 ? tx : nx; view.y = Math.abs(ny - ty) < 0.5 ? ty : ny; applyView(); } }
    controls.update(dt);
    world.update && world.update(dt, t, camera);
    extras.update(controls.target, performance.now(), world.soundMix ? world.soundMix(camera) : { forest: 0.5, river: 0 }, camera.position);
    sky.cameraPos = camera.position; sky.update(controls.target, controls.dist * 1.1 + 80, performance.now());
    post.render(scene, camera, { exposure: sky.exposure * (cfg.exposure || 1), bloom: 0.1, threshold: 1.6, time: t });
    // HUD
    camera.getWorldDirection(v3); const heading = (Math.atan2(v3.x, -v3.z) * 180 / Math.PI + 360) % 360;
    hud.setReadout(camera.position.y, world.ground(camera.position.x, camera.position.z), heading);
    if ((fpsN & 3) === 0) hud.drawMini(camera.position, heading, camera.fov * camera.aspect);
    if (world.labelPoints) {
      const w = stage.clientWidth, h = stage.clientHeight;
      const cp = camera.position, recheck = (fpsN % 6) === 0;
      hud.placeLabels(world.labelPoints.map((p, li) => { v3.set(p[0], p[1], p[2]).project(camera); const d = cp.distanceTo(new THREE.Vector3(p[0], p[1], p[2]));
        // hidden behind a ridge or wall of ground? sample the terrain along the line of sight
        if (recheck || occl[li] === undefined) { let hid = false; for (let k = 1; k < 28 && !hid; k++) { const t = k / 28; const x = cp.x + (p[0] - cp.x) * t, z = cp.z + (p[2] - cp.z) * t, y = cp.y + (p[1] - cp.y) * t; if (world.ground(x, z) > y + 1.5) hid = true; } occl[li] = hid; }
        const vis = v3.z > -1 && v3.z < 1 && Math.abs(v3.x) < 1.05 && Math.abs(v3.y) < 1.05 && d < (p[3] || 2500) && !introOn && !occl[li]; return { vis, x: (v3.x * 0.5 + 0.5) * w, y: (-v3.y * 0.5 + 0.5) * h, o: Math.min(1, ((p[3] || 2500) - d) / 400) }; }));
    }
    // FPS + adaptive step-down on auto
    fpsT += dt; fpsN++;
    if (fpsT > 2) { const fps = fpsN / fpsT; dbg.fps = Math.round(fps); fpsT = 0; fpsN = 0;
      if (choice === 'auto' && !introOn && fps < 22 && Q.level !== 'low') { slow++; if (slow >= 3) { const nq = Q.level === 'high' ? 'medium' : 'low'; Q = PRESETS[nq]; renderer.setPixelRatio(Math.min(devicePixelRatio, Q.pixelRatio)); resize(); slow = 0; hud.setQuality(choice, Q.level, `Auto lowered the resolution to keep things smooth (${nq}). Reload to apply all ${nq} settings.`); } } else slow = 0; }
  }
}
