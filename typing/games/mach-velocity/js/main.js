// Starts the game, runs the frame loop and moves between menus and flights.
import { Stage, TIERS } from './gfx/stage.js';
import { World } from './world.js';
import { ENVS } from './envs.js';
import { Input } from './input.js';
import { Audio } from './audio.js';
import { Game } from './game.js';
import { UI } from './ui.js';
import { store } from './store.js';
import { LEVELS } from './levels.js';
import { ROSTER } from './roster.js';
import { steer } from './combat.js';
import * as T from '../lib/three.module.min.js';
const $ = s => document.querySelector(s), canvas = $('#view'), load = $('#load'), bar = $('#load em'), msg = $('#load p');
const wait = () => new Promise(r => requestAnimationFrame(() => r()));
class App {
  async start() {
    this.input = new Input(canvas, () => store); this.audio = new Audio(() => store);
    try { this.stage = new Stage(canvas, store.tier === 'auto' ? 'high' : store.tier); } catch { return this.fail('This device could not start the 3D picture. Try a newer browser, or check that graphics acceleration is turned on.'); }
    if (!this.stage.ok) return this.fail('Mach Velocity needs WebGL 2 graphics, and this device does not have them.');
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.dead = true; this.audio.sleep(true); this.fail('The graphics stopped for a moment.', true); });
    this.world = new World(this.stage); await this.world.init(p => this.progress(p * .5)); this.game = new Game(this.stage, this.world, this.input, this.audio, () => store); this.ui = new UI(this); this.game.ui = this.ui; await this.world.load('alpine', {}, p => this.progress(.5 + p * .4)); this.wear(store.jet);
    this.attract(); if (store.tier === 'auto') await this.measure(); this.progress(1); this.ui.home(); load.classList.add('done');
    addEventListener('resize', () => this.stage.size(innerWidth, innerHeight)); document.addEventListener('visibilitychange', () => { if (document.hidden) { if (this.playing) this.pause(); this.audio.sleep(true); } else { this.audio.sleep(this.state !== 'play'); this.t = 0; } }); addEventListener('blur', () => { if (this.playing && !this.input.touch) this.pause(); });
    let drag = null; canvas.addEventListener('pointerdown', e => { this.audio.wake(); if (this.state === 'hangar') { drag = [e.clientX, e.clientY]; canvas.setPointerCapture(e.pointerId); } }); canvas.addEventListener('pointermove', e => { if (!drag) return; const o = this.game.orbit; o.yaw -= (e.clientX - drag[0]) * .008; o.pitch = Math.max(-.35, Math.min(.9, o.pitch + (e.clientY - drag[1]) * .006)); o.hold = 3; drag = [e.clientX, e.clientY]; }); for (const t of ['pointerup', 'pointercancel']) canvas.addEventListener(t, () => { drag = null; });
    this.t = 0; requestAnimationFrame(t => this.frame(t));
  }
  progress(p) { bar.style.width = Math.round(p * 100) + '%'; }
  fail(text, again) { load.classList.remove('done'); load.innerHTML = `<div><h1>Mach <span>Velocity</span></h1><p style="max-width:460px">${text}</p><p>${again ? '<button class="btn go" onclick="location.reload()">Start again</button> ' : ''}<a class="btn" href="../../../arcade/index.html">Return to Arcade</a></p></div>`; }
  // time a few real frames to suggest a quality level
  async measure() { const s = this.stage, gl = s.r.getContext(), px = new Uint8Array(4), run = n => { const t = performance.now(); for (let i = 0; i < n; i++) { this.game.update(1 / 60); this.world.update(1 / 60, s.cam); this.game.render(1 / 60); } gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return (performance.now() - t) / n; }; run(3); await wait(); const ms = run(8); this.bench = ms; this.auto = ms < 13.5 ? 'high' : ms < 34 ? 'balanced' : 'performance'; if (this.auto !== s.tier) this.tier(this.auto); }
  tier(t) { this.stage.dyn = 1; this.stage.setTier(t); this.world.tier(); this.stage.cut(); this.slow = 0; }
  apply(k) { if (k === 'tier' || k === 'all') this.tier(store.tier === 'auto' ? this.auto || 'high' : store.tier); if (k === 'volume' || k === 'mute' || k === 'all') this.audio.volume(); if (k === 'all') this.wear(store.jet); }
  wear(id) { this.game.setJet(id, store.skins[id] || {}, store.tunes[id]); }
  // the menu background: your own jet cruising down the alpine valley
  attract() { const g = this.game, P = ENVS.alpine.path[0].slice(3, 12); g.god = true; g.ui = null; g.start({ mode: 'free', env: 'alpine', start: ENVS.alpine.start, name: '' }); g.ui = this.ui; this.audio.fly(false); g.rig.view = 3; g.rig.ang = 5.6; let i = 1; const to = new T.Vector3(); g.auto = (C, dt) => { const p = P[i]; to.set(p[0], 210, p[1]); if (Math.hypot(C.pos.x - to.x, C.pos.z - to.z) < 420) { i++; if (i >= P.length) { i = 1; g.place(ENVS.alpine.start[0], ENVS.alpine.start[1], ENVS.alpine.start[2], .2); } } steer(C, to, g.surfF, 60, 1.1); C.in.boost = false; C.in.brake = false; }; g.orbit = null; this.state = 'menu'; this.offset(true); }
  offset(on) { const c = this.stage.cam, W = innerWidth, H = innerHeight; if (on && W > 760) c.setViewOffset(W, H, this.state === 'hangar' ? -W * .12 : -W * .15, this.state === 'hangar' ? H * .03 : 0, W, H); else if (on && this.state === 'hangar') c.setViewOffset(W, H, 0, H * .20, W, H); else c.clearViewOffset(); }
  async home() { this.playing = false; if (this.world.id !== 'alpine' || this.world.endless) await this.open('alpine'); this.wear(store.jet); if (this.state !== 'menu' || !this.game.auto) this.attract(); this.game.orbit = null; this.state = 'menu'; this.audio.sleep(false); this.offset(true); this.ui.home(); }
  hangar() { const g = this.game; this.state = 'hangar'; g.orbit = { yaw: .7, pitch: .16, hold: 0 }; g.craft.reset(-420, 620, 6200, 2.4); g.ribs.forEach(r => r.clear()); g.parts.clear(); this.stage.cut(); }
  async open(env, endless) { msg.textContent = ENVS[env].name; load.classList.remove('done'); this.progress(0); await wait(); await wait(); await this.world.load(env, { endless }, p => this.progress(p)); this.progress(1); load.classList.add('done'); }
  async launch(def, jet) {
    if (def.mode === 'dogfight' && ROSTER[jet || store.jet].recon) return this.ui.swap(def); if (this.busy) return; this.busy = true; this.playing = false; const end = def.mode === 'endless' ? { seed: 1 + Math.floor(Math.random() * 998) } : null; if (end || this.world.id !== def.env || this.world.endless) await this.open(def.env, end); this.busy = false; const g = this.game; if (jet || g.jet.id !== store.jet) { const id = jet || store.jet; g.setJet(id, store.skins[id] || {}, store.tunes[id]); } this.jet = jet;
    g.god = false; g.auto = null; g.orbit = null; g.rig.view = 0; g.mode?.end?.(); const e = ENVS[def.env]; g.weather.set(e.rain ? 1 : e.snowfall ? 2 : 0); this.state = 'play'; this.offset(false); g.start(def); this.ui.play(); this.playing = true; this.audio.sleep(false); this.t = 0;
  }
  retry() { this.launch(this.game.def, this.jet); } next() { this.launch(LEVELS[LEVELS.indexOf(this.game.def) + 1], this.jet); }
  pause() { if (!this.playing || this.game.over) return; this.playing = false; this.state = 'pause'; this.audio.play('back'); setTimeout(() => this.state === 'pause' && this.audio.sleep(true), 120); this.input.clear(); this.ui.pause(); }
  resume() { this.state = 'play'; this.playing = true; this.audio.sleep(false); this.t = 0; this.ui.play(); }
  frame(t) {
    if (this.dead) return; requestAnimationFrame(q => this.frame(q)); const dt = this.t ? Math.min(.1, (t - this.t) / 1000) : 1 / 60; this.t = t; if (this.busy || document.hidden) return; const g = this.game, run = this.state !== 'pause'; this.input.on = this.state === 'play' && !!this.playing;
    if (this.input.on && this.input.take('pause')) { this.pause(); } if (this.state === 'hangar') { const o = g.orbit; o.hold = Math.max(0, o.hold - dt); if (!o.hold) o.yaw += dt * .28; g.pose(dt); this.world.update(dt, this.stage.cam); } else if (run) { g.update(dt); if (this.world.endless && this.state === 'play') { const dz = this.world.flow(g.craft.pos.z); if (dz) g.rebase(dz); } this.world.update(dt, this.stage.cam); } else if (this.still === this.stage.W + 'x' + this.stage.H) return;
    if (this.state === 'menu' || this.state === 'hangar') this.offset(true); g.render(run ? dt : 0); this.still = run ? null : this.stage.W + 'x' + this.stage.H; if (this.playing) { this.ui.hud(g); this.audio.ear = g.stage.cam.position; this.audio.update(g); } this.pace(dt);
  }
  // Automatic quality: lower the drawing size a little when frames run long, then step down a level
  pace(dt) { if (store.tier !== 'auto' || dt > .09) return; this.avg = this.avg ? this.avg * .97 + dt * .03 : dt; this.pt = (this.pt || 0) + dt; if (this.pt < 2) return; this.pt = 0; const ms = this.avg * 1000, s = this.stage; if (ms > 24) { this.slow = (this.slow || 0) + 1; if (s.dyn > .72) { s.dyn = Math.max(.7, s.dyn - .15); s.size(innerWidth, innerHeight); s.cut(); } else if (this.slow > 5) { const L = ['high', 'balanced', 'performance'], i = L.indexOf(s.tier); if (i >= 0 && i < 2) { this.auto = L[i + 1]; this.tier(this.auto); } } } else if (ms < 17.4 && s.dyn < 1) { this.good = (this.good || 0) + 1; if (this.good > 5) { this.good = 0; s.dyn = Math.min(1, s.dyn + .1); s.size(innerWidth, innerHeight); s.cut(); } } }
}
const app = new App(); if (/[?&]test\b/.test(location.search)) window.app = app; app.start().then(() => { app.ready = true; }).catch(e => { console.error(e); app.fail('Something went wrong while loading.', true); });
