// One flight: the player's aircraft, effects, cameras and whichever mode is running.
import * as T from '../lib/three.module.min.js';
import { G } from './gfx/glsl.js';
import { Craft, clamp, damp, lerp, ss, sweep, MACH1 } from './flight.js';
import { Rig } from './camera.js';
import { Jet, SelfShadow } from './gfx/jet.js';
import { Cockpit } from './gfx/cockpit.js';
import { Particles, Plume, Ribbon, Gates, Bolts, Vapor, Weather, P } from './gfx/fx.js';
import { Combat, steer } from './combat.js';
import { MODES } from './modes.js';
const a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), q = new T.Quaternion(), H = 1 / 120;
export class Game {
  constructor(stage, world, input, audio, opt) {
    Object.assign(this, { stage, w: world, input, audio, opt }); const s = stage; this.craft = new Craft('f18'); this.jet = new Jet(s.r, 'f18', {}, true); s.scene.add(this.jet.g); this.rig = new Rig(s.cam); this.cock = new Cockpit(); s.scene.add(this.cock.m); s.fx.add(this.cock.rain); this.parts = new Particles(7000); this.plumes = [new Plume(), new Plume()]; this.ribs = [new Ribbon(), new Ribbon()]; this.gates = new Gates(); this.bolts = new Bolts(); this.vapor = new Vapor(); this.weather = new Weather(); s.fx.add(this.parts.m, ...this.plumes.map(p => p.m), ...this.ribs.map(r => r.m), this.gates.m, this.bolts.m, this.vapor.m, ...this.vapor.w, this.weather.m); s.fx.traverse(o => { if (o.isMesh) o.geometry.boundingSphere = new T.Sphere(new T.Vector3(), 1e9); }); this.shadow = new SelfShadow(s.q.shadow); s.pre.push(r => { if (this.jet.g.visible) this.shadow.render(r, this.jet); });
    this.surfF = (x, z) => Math.max(0, world.land.height(x, z)); this.combat = new Combat(this); this.ac = 0; this.time = 0; this.boom = 2; this.stats = { hits: 0 }; this.camVel = new T.Vector3(); this.auto = null; this.flash = 0; this.nextBolt = 5; this.over = false; this.on = false;
  }
  surf(x, z) { return this.surfF(x, z); }
  setJet(id, skin, tune) { this.jet.set(id, skin); this.craft.type(id, tune); this.craft.jetSpan = this.jet.d.span; }
  start(def) { // def: see levels.js
    this.def = def; this.combat.clear(); this.parts.clear(); this.ribs.forEach(r => r.clear()); this.gates.set([]); this.ward = null; this.time = 0; this.ac = 0; this.over = false; this.result = null; this.meter = 1; this.health = this.craft.s.armor; this.lastHit = -9; this.stats = { hits: 0, kills: 0 }; this.boom = 2; this.wasMach = false; this.gear = 0; this.crashT = 0; this.dead = false; this.jet.g.visible = true; this.canFire = !this.jet.d.recon && def.mode !== 'race' || (def.mode === 'race' && def.targets && !this.jet.d.recon); this.msg = []; this.mode = new MODES[def.mode](this, def); this.mode.begin(); this.sync(1); this.rig.cut(); this.stage.cut(); this.on = true; this.input.clear(); this.audio.fly(true, this.jet.d);
  }
  place(x, alt, z, yaw, kmh) { const g = this.surf(x, z); this.craft.reset(x, g + alt, z, yaw, kmh); this.rig.cut(); this.stage.cut(); this.ribs.forEach(r => r.clear()); this.gear = 0; this.dead = false; this.jet.g.visible = true; this.health = this.craft.s.armor; }
  say(text, kind = '', t = 2.4) { this.ui?.say(text, kind, t); }
  hurt(d) { if (this.over || this.dead || this.craft.roll > 0 || this.god) return; this.health -= d; this.lastHit = this.time; this.rig.shake = Math.max(this.rig.shake, .55); this.audio.play('hit'); this.ui?.flash(); this.combat.sparks(this.craft.pos, 8); if (this.health <= 0) this.crash('Your jet took too many hits.'); }
  hurtWard(d) { if (!this.ward || this.over) return; this.ward.hp -= d; if (this.ward.hp <= 0) this.mode.wardLost(); }
  onKill(f) { this.stats.kills++; this.mode.onKill?.(f); }
  crash(why) { if (this.dead || this.over || this.god) return; this.dead = true; this.why = why; this.crashT = 0; this.jet.g.visible = false; this.combat.boom(this.craft.pos, 1.1, a.copy(this.craft.vel).multiplyScalar(-.1)); this.rig.shake = 1; }
  finish(r) { if (this.over) return; this.over = true; this.result = r; this.audio.play(r.win ? 'win' : 'lose'); setTimeout(() => this.on && this.ui?.results(r), r.win ? 900 : 350); }
  // one fixed step of the simulation
  step(dt) {
    const C = this.craft, I = this.input; this.time += dt;
    if (this.dead) { this.crashT += dt; if (this.crashT > 1.1 && !this.over) this.mode.onCrash(this.why); if (this.combat.foes.length) this.combat.step(dt); return; }
    if (this.auto) this.auto(C, dt); else if (this.over) { C.in.x = damp(C.in.x, 0, 2, dt); C.in.y = clamp((this.surf(C.pos.x + C.f.x * 900, C.pos.z + C.f.z * 900) + 220 - C.pos.y) / 300, -.2, .7); C.in.boost = false; C.in.brake = false; } else { C.in.x = I.x; C.in.y = I.y; C.in.boost = I.boost; C.in.brake = I.brake; }
    // boost meter: fills by itself; free flight is unlimited
    const free = this.def.mode === 'free'; if (C.in.boost && (this.meter > 0 || free)) { if (!free) this.meter = Math.max(0, this.meter - dt / 8.5); if (this.meter <= 0) this.empty = true; } else { C.in.boost = false; this.meter = Math.min(1, this.meter + dt / 9); } if (this.empty) { C.in.boost = false; if (this.meter > .22) this.empty = false; }
    if (this.time - this.lastHit > 6) this.health = Math.min(C.s.armor, this.health + dt * 5);
    if (!this.mode.fly?.(dt)) {
      // gentle ground help: pulls up when the way ahead is blocked and the player is not pushing down
      if (this.opt().assist && !this.auto && C.in.y > -.35) { const v = C.kmh / 3.6; let need = 0; for (const t of [.45, .9, 1.4, 2.1]) { const x = C.pos.x + C.vel.x * t, z = C.pos.z + C.vel.z * t, h = this.surf(x, z) + 14 - (C.pos.y + C.vel.y * t); if (h > 0) need = Math.max(need, clamp(h / (v * t * .28), 0, 1) * (t > 2 ? .7 : 1)); } C.in.y = clamp(C.in.y + need * .85, -1, 1); }
      const R = this.w.radius; if (!this.w.endless && !this.auto) { const d = Math.hypot(C.pos.x, C.pos.z); this.edge = d > R - 200 && !this.mode.land; if (d > R) { const yaw = Math.atan2(C.f.x, -C.f.z); let e = Math.atan2(-C.pos.x, C.pos.z) - yaw; while (e > Math.PI) e -= 6.28318; while (e < -Math.PI) e += 6.28318; const k = clamp((d - R) / 500, 0, 1); C.in.x = lerp(C.in.x, clamp(e * 2, -1, 1), k); } } else this.edge = false;
      const top = this.w.env.ceiling || 5200; if (C.pos.y > top) C.in.y = Math.min(C.in.y, -clamp((C.pos.y - top) / 250, 0, .8) * Math.sign(C.up.y || 1)); C.step(dt); this.collide();
    }
    if (C.kmh > MACH1 && !this.wasMach && C.boostK > .4) { this.wasMach = true; this.boom = 0; this.rig.shake = Math.max(this.rig.shake, .75); this.audio.play('sonic'); this.say('MACH 1', 'mach', 1.5); } if (C.kmh < MACH1 - 90) this.wasMach = false;
    if (this.combat.foes.length || this.combat.shots.length || this.combat.rockets.length || (this.canFire && I.fire)) this.combat.step(dt); else { this.combat.target = null; }
    if (!this.over) this.mode.step(dt);
  }
  collide() {
    const C = this.craft; if (this.god) { const g = this.surf(C.pos.x, C.pos.z) + 6; if (C.pos.y < g) C.pos.y = g; return; } if (this.w.props.solid(C.pos, 2.5) || this.w.props.solid(a.lerpVectors(C.prev, C.pos, .5), 2.5)) { this.crash('You clipped a structure.'); return; }
    const hit = sweep(this.surfF, C.prev, C.pos, 2.6); if (!hit) return; const land = this.w.land.height(C.pos.x, C.pos.z), wet = land < 0; const n = wet ? b.set(0, 1, 0) : this.w.land.normal(C.pos.x, C.pos.z, b); const into = -c.copy(C.vel).normalize().dot(n);
    if (into < .34 && C.up.y > .1) { // a glancing touch skips off instead of ending the run
      C.pos.y = Math.max(C.pos.y, this.surf(C.pos.x, C.pos.z) + 3.4); const yaw = Math.atan2(C.f.x, -C.f.z), p = Math.max(Math.asin(C.f.y), .05 + Math.asin(clamp(n.y < .999 ? -(n.x * Math.sin(yaw) - n.z * Math.cos(yaw)) : 0, -.3, .6))); C.q.setFromAxisAngle(a.set(0, 1, 0), -yaw).multiply(q.setFromAxisAngle(a.set(1, 0, 0), p)).multiply(q.setFromAxisAngle(a.set(0, 0, -1), C.bank * .6)); C.axes(); C.kmh *= .985; if (this.time - (this.skip || -9) > .5) { this.skip = this.time; this.hurt(wet ? 8 : 16); for (let i = 0; i < 14; i++) this.parts.add(wet ? P.spray : i & 1 ? P.spark : P.dust, C.pos, a.set((Math.random() - .5) * 40 + C.vel.x * .3, 10 + Math.random() * 26, (Math.random() - .5) * 40 + C.vel.z * .3), .9, wet ? 1 : .12, wet ? 5 : 4, wet ? .8 : 1, wet ? .85 : .6, wet ? .9 : .3, .8); } return; }
    this.crash(wet ? 'You hit the water.' : 'You hit the ground.');
  }
  update(dt) { // called once a frame
    dt = Math.min(dt, .1); this.input.poll(dt); const I = this.input; if (!this.over && !this.dead) { if (I.take('rollL') && this.craft.barrel(-1)) { this.audio.play('roll'); this.mode.onRoll?.(-1); } if (I.take('rollR') && this.craft.barrel(1)) { this.audio.play('roll'); this.mode.onRoll?.(1); } if (I.take('reset')) this.mode.reset(); } if (I.take('cam')) { this.rig.next(); this.stage.cut(); this.ui?.cam(this.rig.view); }
    this.ac += dt; let n = 0; while (this.ac >= H && n < 14) { this.step(H); this.ac -= H; n++; } if (n >= 14) this.ac = 0; this.sync(this.ac / H, dt);
  }
  sync(k, dt = 0) {
    const C = this.craft, J = this.jet, s = this.stage, u = J.mat.U; J.g.position.lerpVectors(C.prev, C.pos, k); J.g.quaternion.slerpQuaternions(C.pq, C.vq, k); J.controls(clamp(C.sx - C.bank * .25, -1, 1) + (C.roll > 0 ? C.rollDir : 0), C.sy, C.sx, this.gear); J.g.updateMatrixWorld(true); this.burn = damp(this.burn || 0, C.ground && C.kmh < 5 ? .12 : C.in.brake ? .16 : .34 + C.boostK * .85, 7, dt || .016); u.uBurn.value = this.burn * (.94 + Math.random() * .12);
    if (this.orbit) { const o = this.orbit, R = J.d.L * (s.cam.aspect < 1 ? 1.75 : 1.12); s.cam.position.set(Math.sin(o.yaw) * Math.cos(o.pitch) * R, Math.sin(o.pitch) * R, Math.cos(o.yaw) * Math.cos(o.pitch) * R).add(J.g.position); s.cam.up.set(0, 1, 0); s.cam.lookAt(J.g.position); s.cam.fov = 46; s.cam.near = 1; this.burn = .3; } else if (!this.dead) this.rig.update(dt, C, J, this.surfF, { shake: this.opt().shake }); else { this.rig.shake = Math.max(0, this.rig.shake - dt); s.cam.position.addScaledVector(a.subVectors(s.cam.position, C.pos).normalize().setY(.4), dt * 9); }
    const v = this.rig.view, inside = v === 1 && !this.dead && !this.orbit, alive = !this.dead; J.glass.visible = !inside; J.solid.visible = true; this.cock.m.visible = inside; this.cock.rain.visible = inside && !!this.w.env.rain; if (inside) { this.cock.m.position.copy(s.cam.position); this.cock.m.quaternion.copy(J.g.quaternion); this.cock.m.updateMatrixWorld(true); this.cock.m.material.uniforms.uSunL.value.copy(G.uSun.value).applyQuaternion(q.copy(J.g.quaternion).invert()); this.cock.draw(dt, { bank: C.bank, pitch: Math.asin(clamp(C.f.y, -1, 1)), kmh: C.kmh, max: C.s.boost, boost: C.boostK, meter: this.meter, alt: C.pos.y - this.surf(C.pos.x, C.pos.z) }); }
    this.plumes.forEach((p, i) => { p.set(J, i, alive && !inside ? this.burn : 0, { x: -C.sx * .02, y: -C.sy * .05 }); if (!alive || inside) p.m.visible = false; });
    // vortices, wing cloud and contrails
    const hard = alive ? ss(.62, 1.25, C.g) : 0, high = ss(1900, 2700, C.pos.y) * .5; J.tips.forEach((t, i) => { a.copy(t).applyMatrix4(J.g.matrixWorld); if (dt > 0) this.ribs[i].push(a, alive ? clamp(hard * .85 + C.boostK * .10 + high * .5 + (C.roll > 0 ? .7 : 0), 0, 1) : 0, .07, .35 + high * 1.6, 1.0 + high * 1.4, dt); }); this.boom = Math.min(3, this.boom + dt / .75); this.vapor.set(J, inside || !alive ? 2 : this.boom, inside || !alive ? 0 : Math.max(ss(.85, 1.5, C.g) * .85, this.boom < 1 ? (1 - this.boom) * .7 : 0));
    // wake over water, dust over land
    const h = this.w.land.height(C.pos.x, C.pos.z), alt = C.pos.y - Math.max(0, h); const w = this.w.water.material.uniforms.uJet.value; w.set(C.pos.x - C.f.x * 26, C.pos.z - C.f.z * 26, 0, alive && h < 0 ? ss(38, 8, alt) : 0); if (alive && dt > 0 && alt < 34 && C.kmh > 300 && Math.random() < dt * 90 * ss(34, 8, alt)) { const wet = h < 0, sd = this.w.env.dustC || [.42, .36, .28]; b.copy(C.pos).addScaledVector(C.f, -14 - Math.random() * 10); b.x += (Math.random() - .5) * 9; b.z += (Math.random() - .5) * 9; b.y = Math.max(0, this.w.land.height(b.x, b.z)) + .6; this.parts.add(wet ? P.spray : P.dust, b, c.copy(C.vel).multiplyScalar(.12).add(a.set((Math.random() - .5) * 14, 7 + Math.random() * 9, (Math.random() - .5) * 14)), wet ? 1.1 : 2.2, 1.2, wet ? 6 : 11, wet ? .85 : sd[0], wet ? .9 : sd[1], wet ? .95 : sd[2], wet ? .55 : .38); }
    if (dt > 0) { this.combat.render(k, dt); this.parts.update(dt); } this.mode?.draw(dt); this.weather.update(dt, this.rig.vel);
    if (this.w.env.lightning && dt > 0) { this.nextBolt -= dt; if (this.nextBolt < 0) { this.nextBolt = 5 + Math.random() * 8; this.fl = .55; this.audio.play('thunder'); } this.fl = Math.max(0, (this.fl || 0) - dt); G.uFlash.value = this.opt().flash === false ? 0 : ss(0, .5, this.fl) * .8 * (this.w.env.lightning); } else G.uFlash.value = 0;
    // engine heat shimmer behind the nozzles
    const U = s.U; U.uHeatK.value = v === 0 || v === 3 ? (alive ? this.opt().blur ? .35 + C.boostK * .65 : 0 : 0) : 0; s.cam.updateMatrixWorld(); for (let i = 0; i < 2; i++) { const nz = J.noz[Math.min(i, J.noz.length - 1)]; a.copy(nz.p).applyMatrix4(J.g.matrixWorld); b.copy(nz.p); b.z += J.d.L * 1.4; b.applyMatrix4(J.g.matrixWorld); a.project(s.cam); b.project(s.cam); if (a.z > 1 || b.z > 1) U.uHeat.value[i].set(9, 9, 9, 9); else U.uHeat.value[i].set(a.x * .5 + .5, a.y * .5 + .5, b.x * .5 + .5, b.y * .5 + .5); }
    this.fast = ss(C.s.cruise * .8, C.s.boost, C.kmh);
  }
  pose(dt) { this.craft.prev.copy(this.craft.pos); this.craft.pq.copy(this.craft.vq); this.craft.boostK = 0; this.craft.g = 0; this.sync(1, dt); }
  rebase(dz) { const C = this.craft; C.pos.z += dz; C.prev.z += dz; this.rig.last.z += dz; this.parts.rebase(dz); this.ribs.forEach(r => r.rebase(dz)); for (const f of this.combat.foes) { f.cr.pos.z += dz; f.cr.prev.z += dz; f.rib.rebase(dz); } for (const s of [...this.combat.shots, ...this.combat.rockets]) { s.p.z += dz; if (s.prev) s.prev.z += dz; } this.mode.rebase?.(dz); this.stage.cam.position.z += dz; this.stage.cut(); }
  render(dt) { const o = this.opt(); this.stage.blurOn = o.blur; this.stage.render(dt, this.dead ? .4 : .62 + this.fast * .5, this.rig.view === 1 ? .08 * this.fast : .04 + .15 * this.fast * this.craft.boostK); }
}
