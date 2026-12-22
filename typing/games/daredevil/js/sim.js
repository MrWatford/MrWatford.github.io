// Daredevil — deterministic simulation: player physics, collision, trap entities, trigger graph.
// No DOM, no clocks, no randomness: the same level + the same per-frame inputs always give the same result.
// Units: logical 1280 x 720 room space. Time: fixed 60 Hz steps.

export const SIM_VERSION = 2;
export const DT = 1 / 60;

// ---- Movement tuning (derived from jump targets; see README "Physics") ----
// Jump height 100 u, time to apex 0.32 s  =>  g = 2h/t^2, v0 = 2h/t.
const JUMP_H = 100, JUMP_T = 0.32;
export const PHYS = {
  run: 260,                         // u/s top speed
  accelGround: 3000, decelGround: 3800, turnGround: 5200,
  accelAir: 2100, decelAir: 1300,
  accelIce: 700, decelIce: 150, turnIce: 900,   // slippery ground: slow to start, slower to stop
  snowRun: 0.45, snowJump: 0.84,                // deep snow: share of normal running speed and jump speed
  gravity: 2 * JUMP_H / (JUMP_T * JUMP_T),   // ~1953 u/s^2
  jumpV: 2 * JUMP_H / JUMP_T,                // 625 u/s
  jumpCut: 0.45,                    // vertical speed kept when jump is released early
  maxFall: 900,
  coyote: 0.10, buffer: 0.12,
  w: 18, h: 24,                     // collision box (art never changes this)
  maxMove: 6,                       // swept collision sub-step size (u)
};

export const ROOM_W = 1280, ROOM_H = 720, T = 40;

const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const easeInOut = t => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const approach = (v, target, amt) => (v < target ? Math.min(v + amt, target) : Math.max(v - amt, target));

// =====================================================================
// Entities
// =====================================================================
class Entity {
  constructor(d) {
    this.id = d.id || null; this.type = d.type; this.d = d;
    this.x = d.x || 0; this.y = d.y || 0; this.w = d.w || T; this.h = d.h || T;
    this.px = this.x; this.py = this.y; this.dx = 0; this.dy = 0;
    this.slick = !!d.ice; this.deep = !!d.snow;   // surface: ice is slippery, deep snow is slow
  }
  begin() { this.px = this.x; this.py = this.y; }
  end() { this.dx = this.x - this.px; this.dy = this.y - this.py; }
  update() {}
  solids() {}
  hurts() { return false; }
  act() {}
  get rect() { return { x: this.x, y: this.y, w: this.w, h: this.h }; }
}

// Floor/ceiling/wall spikes. Hitbox is the inner part of the teeth (forgiving).
class Spikes extends Entity {
  constructor(d) { super(d); this.dir = d.dir || 'up'; const v = this.dir === 'up' || this.dir === 'down';
    if (v) this.h = d.h || 20; else { this.w = d.w || 20; this.h = d.h || T; } this.hidden = !!d.hidden; }
  hurts(r) {
    if (this.hidden) return false;
    const i = 6, v = this.dir === 'up' || this.dir === 'down';
    const box = v ? { x: this.x + 3, w: this.w - 6, y: this.dir === 'up' ? this.y + i : this.y, h: this.h - i }
                  : { y: this.y + 3, h: this.h - 6, x: this.dir === 'left' ? this.x + i : this.x, w: this.w - i };
    return overlap(r, box);
  }
  act(a) { if (a === 'show') this.hidden = false; if (a === 'hide') this.hidden = true; }
}

// Occupancy-sensitive sinking platform.
class Sink extends Entity {
  constructor(d) { super(d); this.h = d.h || 20; this.home = this.y; this.depth = d.depth ?? 60; this.speed = d.speed ?? 60;
    this.fast = d.fast ?? this.speed; this.fastDepth = d.fastDepth ?? 0; this.ret = d.ret ?? 0; }
  update(dt, rt) {
    if (rt.player.ground === this) {
      const sunk = this.y - this.home;
      const v = sunk < this.fastDepth ? this.fast : this.speed;
      this.y = Math.min(this.home + this.depth, this.y + v * dt);
    } else if (this.ret > 0) this.y = Math.max(this.home, this.y - this.ret * dt);
  }
  solids(out) { out.push({ x: this.x, y: this.y, w: this.w, h: this.h, ent: this }); }
}

// Collapsing tile (style 'crack') or suspended platform (style 'hang').
class Collapse extends Entity {
  constructor(d) { super(d); this.h = d.h || 20; this.delay = d.delay ?? 0.25; this.t = -1; this.vy = 0; this.falling = false; this.style = d.style || 'crack'; this.anchorY = d.anchorY ?? 80; this.after = d.after ?? 1; this.hits = 0; this.plain = !!d.plain; this.tell = !!d.tell; }
  update(dt, rt) {
    const p = rt.player;
    if (this.t < 0 && p.ground === this && p.prevGround !== this) { this.hits++; rt.cue(this.hits >= this.after ? 'crack' : 'creak', this); if (this.hits >= this.after) this.t = 0; }
    if (this.t >= 0 && !this.falling) { this.t += dt; if (this.t >= this.delay) { this.falling = true; rt.cue('drop', this); } }
    if (this.falling) { this.vy = Math.min(this.vy + 1500 * dt, 900); this.y += this.vy * dt; }
  }
  get shaking() { return this.t >= 0 && !this.falling; }
  solids(out) { if (this.y < ROOM_H + 200) out.push({ x: this.x, y: this.y, w: this.w, h: this.h, ent: this }); }
}

// Tweening platform/ledge/block. act 'go' -> to target; returns after `back` s (if >=0).
class Slider extends Entity {
  constructor(d) { super(d); this.hx = this.x; this.hy = this.y; this.tx = d.to ? d.to[0] : this.x; this.ty = d.to ? d.to[1] : this.y;
    this.dur = d.dur ?? 0.3; this.back = d.back ?? -1; this.backDur = d.backDur ?? this.dur; this.p = 0; this.dir = 0; this.hold = 0;
    this.solid = d.solid !== false; this.hidden = !!d.hidden; this.hazard = !!d.hazard; this.style = d.style || 'terrain';
    this.flush = !!d.flush; this.lin = !!d.lin; }   // flush: part of the floor/wall/ceiling until it moves. lin: constant speed
  get home() { return this.p === 0 && this.dir === 0; }
  act(a) {
    if (a === 'go' && this.p < 1) { this.dir = 1; this.hidden = false; }
    if (a === 'back') this.dir = -1;
    if (a === 'show') this.hidden = false;
    if (a === 'hide') this.hidden = true;
  }
  update(dt) {
    if (this.dir === 1) { this.p = Math.min(1, this.p + dt / this.dur); if (this.p >= 1) { this.dir = 0; this.hold = this.back; } }
    else if (this.dir === -1) { this.p = Math.max(0, this.p - dt / this.backDur); if (this.p <= 0) this.dir = 0; }
    else if (this.p >= 1 && this.back >= 0) { this.hold -= dt; if (this.hold <= 0) this.dir = -1; }
    const e = this.lin ? this.p : easeInOut(this.p);
    this.x = this.hx + (this.tx - this.hx) * e; this.y = this.hy + (this.ty - this.hy) * e;
  }
  solids(out) { if (this.solid && !this.hidden) out.push({ x: this.x, y: this.y, w: this.w, h: this.h, ent: this }); }
  hurts(r) { return this.hazard && !this.hidden && overlap(r, { x: this.x + 4, y: this.y + 4, w: this.w - 8, h: this.h - 8 }); }
}

// Spring pad: launches the player on landing.
class Spring extends Entity {
  constructor(d) { super(d); this.h = 14; this.power = d.power ?? 1180; this.squash = 0; this.hidden = !!d.hidden; this.a = this.hidden ? 0 : 1; }
  act(a) { if (a === 'show') this.hidden = false; if (a === 'hide') this.hidden = true; }
  update(dt) { this.squash = Math.max(0, this.squash - dt * 4); this.a = approach(this.a, this.hidden ? 0 : 1, dt * 6); }
  solids(out) { if (!this.hidden) out.push({ x: this.x, y: this.y, w: this.w, h: this.h, ent: this, spring: true }); }
}

// Pass-through-from-below platform.
class OneWay extends Entity {
  constructor(d) { super(d); this.h = d.h || 12; }
  solids(out) { out.push({ x: this.x, y: this.y, w: this.w, h: this.h, ent: this, oneway: true }); }
}

// Solid block that can be hidden/shown (with a short grow animation).
class Block extends Entity {
  constructor(d) { super(d); this.hidden = !!d.hidden; this.a = this.hidden ? 0 : 1; this.style = d.style || 'terrain'; this.solid = d.solid !== false; this.outline = !!d.outline; }
  act(a) { if (a === 'show') this.hidden = false; if (a === 'hide') this.hidden = true; if (a === 'toggle') this.hidden = !this.hidden; }
  update(dt) { this.a = approach(this.a, this.hidden ? 0 : 1, dt * 6); }
  solids(out) { if (!this.hidden && this.solid) out.push({ x: this.x, y: this.y, w: this.w, h: this.h, ent: this }); }
}

// Folding bridge: articulated segments that hinge away, sequentially or individually.
class Fold extends Entity {
  constructor(d) { super(d); this.segW = d.segW || T; this.count = d.count; this.h = d.h || 20; this.w = this.segW * this.count;
    this.interval = d.interval ?? 0.2; this.warn = d.warn ?? 0.12;
    this.seg = Array.from({ length: this.count }, () => ({ t: -1 }));  // t<0 solid; 0..warn shaking; >warn folding
    this.seqT = -1; this.seqFrom = 0; this.unT = -1;
    if (d.folded) for (const s of this.seg) s.t = 9; }
  act(a, p) {
    if (a === 'start' && this.seqT < 0) { this.seqT = 0; this.seqFrom = p?.from ?? 0; }
    if (a === 'fold') for (const i of p.i) if (this.seg[i].t < 0) this.seg[i].t = 0;
    if (a === 'unfold' && this.unT < 0) this.unT = 0;
  }
  update(dt, rt) {
    if (this.unT >= 0) { const was = this.unT; this.unT += dt; const n = Math.floor(this.unT / this.interval);
      for (let i = 0; i <= Math.min(n, this.count - 1); i++) if (this.seg[i].t > 0) { this.seg[i].t = -1; if (i === n && Math.floor(was / this.interval) < n) rt.cue('click', this); } }
    if (this.seqT >= 0) {
      this.seqT += dt;
      const n = Math.floor(this.seqT / this.interval) + this.seqFrom;
      for (let i = this.seqFrom; i <= Math.min(n, this.count - 1); i++) if (this.seg[i].t < 0) { this.seg[i].t = 0; }
    }
    for (const s of this.seg) if (s.t >= 0 && s.t < 9) { const was = s.t; s.t += dt; if (was < this.warn && s.t >= this.warn) rt.cue('fold', this); }
  }
  segSolid(i) { return this.seg[i].t < this.warn; }
  solids(out) {
    for (let i = 0; i < this.count; i++) if (this.segSolid(i)) out.push({ x: this.x + i * this.segW, y: this.y, w: this.segW, h: this.h, ent: this });
  }
}

// Rolling block: released by a trigger, rolls with gravity against static terrain, deadly on contact.
class Roller extends Entity {
  constructor(d) { super(d); this.w = this.h = d.size || 36; this.vx0 = d.vx ?? -240; this.vx = 0; this.vy = 0; this.live = false; this.rot = 0; this.gone = false; }
  act(a) { if (a === 'release' && !this.live) { this.live = true; this.vx = this.vx0; } }
  update(dt, rt) {
    if (!this.live || this.gone) return;
    this.vy = this.d.up ? Math.max(this.vy - PHYS.gravity * dt, -PHYS.maxFall) : Math.min(this.vy + PHYS.gravity * dt, PHYS.maxFall);
    if (this.d.grow && this.w < (this.d.max || 90)) { const q = Math.min(this.d.grow * dt, (this.d.max || 90) - this.w); this.w += q; this.h += q; this.x -= q / 2; this.y -= q + 0.001; }  // a snowball
    this.x += this.vx * dt;
    for (const s of rt.terrain) if (overlap(this, s)) { this.x = this.vx > 0 ? s.x - this.w : s.x + s.w; this.vx = 0; }
    this.y += this.vy * dt;
    for (const s of rt.terrain) if (overlap(this, s)) { if (this.vy > 0) this.y = s.y - this.h; else this.y = s.y + s.h; this.vy = 0; }
    this.rot += (this.vx * dt) / (this.w / 2);
    if (this.y > ROOM_H + 100 || this.y < -140) this.gone = true;
  }
  hurts(r) { return this.live && !this.gone && overlap(r, { x: this.x + 4, y: this.y + 4, w: this.w - 8, h: this.h - 8 }); }
  solids(out) { if (!this.live && !this.d.sneak) out.push({ x: this.x, y: this.y, w: this.w, h: this.h, ent: this }); }
}

// Pivoting arm (tiny corner block that swings into the path, holds, then returns).
class Pivot extends Entity {
  constructor(d) { super(d); this.ax = d.px; this.ay = d.py; this.len = d.len; this.thick = d.thick || 18;
    this.a0 = d.a0 * Math.PI / 180; this.a1 = d.a1 * Math.PI / 180; this.windup = d.windup ?? 0.25; this.swing = d.swing ?? 0.22;
    this.holdT = d.hold ?? 0.8; this.ret = d.ret ?? 0.4; this.t = -1; this.ang = this.a0; this.harmless = !!d.harmless; }
  act(a) { if (a === 'trigger' && this.t < 0) this.t = 0; }
  get phase() { const t = this.t; if (t < 0) return 'rest'; if (t < this.windup) return 'windup';
    if (t < this.windup + this.swing) return 'swing'; if (t < this.windup + this.swing + this.holdT) return 'hold';
    if (t < this.windup + this.swing + this.holdT + this.ret) return 'return'; return 'done'; }
  update(dt, rt) {
    if (this.t < 0) return;
    const before = this.phase; this.t += dt; const ph = this.phase;
    if (before === 'windup' && ph === 'swing') rt.cue('swing', this);
    const w = this.windup, s = this.swing, h = this.holdT;
    let k = 0;
    if (ph === 'swing') k = easeInOut((this.t - w) / s);
    else if (ph === 'hold') k = 1;
    else if (ph === 'return') k = 1 - (this.t - w - s - h) / this.ret;
    else if (ph === 'done') { k = 0; this.t = -1; }
    this.ang = this.a0 + (this.a1 - this.a0) * k;
  }
  tip() { return { x: this.ax + Math.cos(this.ang) * this.len, y: this.ay + Math.sin(this.ang) * this.len }; }
  hurts(r) {
    if (this.harmless || this.t < 0) return false;
    const rad = this.thick / 2 - 3;
    for (let i = 0; i <= 10; i++) {
      const f = i / 10, cx = this.ax + Math.cos(this.ang) * this.len * f, cy = this.ay + Math.sin(this.ang) * this.len * f;
      const nx = clamp(cx, r.x, r.x + r.w), ny = clamp(cy, r.y, r.y + r.h);
      if ((nx - cx) ** 2 + (ny - cy) ** 2 < rad * rad) return true;
    }
    return false;
  }
}

// Path platform. mode 'auto' ping-pongs; otherwise moves on act 'go'/'back'. after:'return' auto-returns after endWait.
class Mover extends Entity {
  constructor(d) { super(d); this.h = d.h || 20; this.path = d.path; this.speed = d.speed ?? 120; this.backSpeed = d.backSpeed ?? this.speed;
    this.after = d.after || 'stay'; this.endWait = d.endWait ?? 1; this.mode = d.mode || 'trigger';
    this.seg = 0; this.f = 0; this.dir = this.mode === 'auto' ? 1 : 0; this.wait = 0; this.atEnd = false;
    this.x = this.path[0][0]; this.y = this.path[0][1]; this.limit = d.limit ?? this.path.length - 1; }
  act(a, p, rt) { if (a === 'extend' && this.limit < this.path.length - 1) { this.limit = this.path.length - 1; if (this.atEnd) this.atEnd = false; rt && rt.cue('unlock', this); }
    if (a === 'go' && !this.atEnd) this.dir = 1; if (a === 'back' && (this.atEnd || this.dir === 1)) { this.dir = -1; this.atEnd = false; } }
  get atStart() { return this.seg === 0 && this.f === 0 && this.dir === 0; }
  update(dt, rt) {
    if (this.wait > 0) { this.wait -= dt; if (this.wait <= 0) { if (this.mode === 'auto') this.dir = this.pendingDir; else { this.dir = -1; this.atEnd = false; } } return; }
    if (this.dir === 0) return;
    let move = (this.dir > 0 ? this.speed : this.backSpeed) * dt;
    while (move > 0 && this.dir !== 0) {
      const [ax, ay] = this.path[this.seg], [bx, by] = this.path[this.seg + 1];
      const len = Math.hypot(bx - ax, by - ay); const remain = this.dir > 0 ? (1 - this.f) * len : this.f * len;
      if (move < remain) { this.f += (this.dir * move) / len; move = 0; }
      else {
        move -= remain; this.f = this.dir > 0 ? 1 : 0;
        if (this.dir > 0 && this.seg < this.limit - 1) { this.seg++; this.f = 0; }
        else if (this.dir < 0 && this.seg > 0) { this.seg--; this.f = 1; }
        else if (this.dir > 0 && this.seg >= this.limit) { this.seg = this.limit - 1; this.f = 1; }
        else { // reached an end
          const end = this.dir > 0;
          if (this.mode === 'auto') { this.pendingDir = -this.dir; this.dir = 0; this.wait = this.endWait; }
          else { this.dir = 0; if (end) { this.atEnd = true; rt.cue('dock', this); if (this.after === 'return') this.wait = this.endWait; } }
          move = 0;
        }
      }
    }
    const [ax, ay] = this.path[this.seg], [bx, by] = this.path[this.seg + 1];
    this.x = ax + (bx - ax) * this.f; this.y = ay + (by - ay) * this.f;
  }
  solids(out) { out.push({ x: this.x, y: this.y, w: this.w, h: this.h, ent: this }); }
}

// Timed hazard piston (deterministic function of room time).
class Piston extends Entity {
  constructor(d) { super(d); this.hy = this.y; this.travel = d.travel; this.down = d.down ?? 0.35; this.holdT = d.hold ?? 0.5; this.up = d.up ?? 0.6; this.rest = d.rest ?? 1.2; this.phase = d.phase ?? 0; this.k = 0; this.stopped = false;
    this.clock = 0; this.jam = 0; this.rate = 1; this.boostT = 0; this.warn = false; this.tellT = d.tell ?? 0.35; }
  get period() { return this.down + this.holdT + this.up + this.rest; }
  act(a, p, rt) {
    if (a === 'stop' && !this.stopped) { this.stopped = true; rt && rt.cue('good', this); } if (a === 'start') this.stopped = false;
    if (a === 'jam') { if (this.jam <= 0) rt && rt.cue('jam', this); this.jam = Math.max(this.jam, p?.time ?? 2); const P = this.period; this.clock -= ((this.clock + this.phase) % P + P) % P; }
    if (a === 'boost') { this.rate = p?.mult ?? 2; this.boostT = p?.time ?? 3; rt && rt.cue('rumble', this); }
  }
  update(dt, rt) {
    this.warn = false;
    if (this.stopped || this.jam > 0) { if (this.jam > 0) this.jam -= dt; this.k = Math.max(0, this.k - dt * 2); this.y = this.hy + this.travel * this.k; return; }
    if (this.boostT > 0) { this.boostT -= dt; if (this.boostT <= 0) this.rate = 1; }
    this.clock += dt * this.rate;
    const P = this.period; const t = (this.clock + this.phase) % P;
    this.warn = t < this.rest && t >= this.rest - this.tellT;
    const prev = this.k;
    if (t < this.rest) this.k = 0; else if (t < this.rest + this.down) this.k = easeInOut((t - this.rest) / this.down);
    else if (t < this.rest + this.down + this.holdT) this.k = 1; else this.k = 1 - (t - this.rest - this.down - this.holdT) / this.up;
    if (prev < 1 && this.k >= 1) rt.cue('slam', this);
    this.y = this.hy + this.travel * this.k;
  }
  get warning() { return false; }
  hurts(r) { return overlap(r, { x: this.x + 4, y: this.y + 2, w: this.w - 8, h: this.h - 4 }); }
}

// Pressure plate.
class Plate extends Entity {
  constructor(d) { super(d); this.h = 8; this.w = d.w || 40; this.down = false; this.lit = false; this.n = d.n || 0; this.press = 0; }
  update(dt, rt) {
    const p = rt.player, feet = { x: p.x, y: p.y + p.h, w: p.w, h: 2 };
    const top = { x: this.x, y: this.y - 1, w: this.w, h: 3 };
    const on = (p.grounded && overlap(feet, top)) || rt.ents.some(c => c.type === 'crate' && overlap({ x: c.x, y: c.y + c.h, w: c.w, h: 2 }, top));
    if (on && !this.down) rt.emit('press:' + this.id), rt.cue('plate', this);
    if (!on && this.down) rt.emit('release:' + this.id);
    this.down = on; this.press = approach(this.press, on ? 1 : 0, dt * 10);
  }
  solids(out) { out.push({ x: this.x, y: this.y, w: this.w, h: this.h, ent: this }); }
}

// Ordered pad sequence -> unlock target.
class Sequence extends Entity {
  constructor(d) { super(d); this.pads = d.pads; this.target = d.target; this.next = 0; this.done = false; }
  onEvent(name, rt) {
    if (this.done || !name.startsWith('press:')) return;
    const id = name.slice(6); const idx = this.pads.indexOf(id); if (idx < 0) return;
    if (idx === this.next) { rt.ent(id).lit = true; this.next++; rt.cue('good', rt.ent(id));
      if (this.next === this.pads.length) { this.done = true; rt.ent(this.target).act('unlock', null, rt); } }
    else if (idx >= this.next) { this.next = 0; for (const p of this.pads) rt.ent(p).lit = false; rt.cue('bad', rt.ent(id)); }
  }
}

// Threatening spiky block that calms down when the player waits nearby, then becomes a bridge.
class Friend extends Entity {
  constructor(d) { super(d); this.zone = d.zone; this.need = d.need ?? 0.8; this.calm = 0; this.hx = this.x; this.hy = this.y; this.tx = d.to[0]; this.ty = d.to[1]; this.m = 0; this.settled = false; }
  update(dt, rt) {
    const p = rt.player; const z = { x: this.zone[0], y: this.zone[1], w: this.zone[2], h: this.zone[3] };
    if (this.calm < 1) {
      const waiting = p.grounded && overlap(p, z) && Math.abs(p.vx) < 30;
      this.calm = clamp(this.calm + (waiting ? dt / this.need : -dt * 1.5), 0, 1);
      if (this.calm >= 1) rt.cue('good', this);
    } else if (this.m < 1) { this.m = Math.min(1, this.m + dt / 0.7); if (this.m >= 1) { this.settled = true; rt.cue('dock', this); } }
    const e = easeInOut(this.m); this.x = this.hx + (this.tx - this.hx) * e; this.y = this.hy + (this.ty - this.hy) * e;
  }
  solids(out) { if (this.calm >= 1) out.push({ x: this.x, y: this.y, w: this.w, h: this.h, ent: this }); }
  hurts(r) { if (this.calm >= 1) return false; const s = 14 * (1 - this.calm);
    return overlap(r, { x: this.x - s + 4, y: this.y - s + 4, w: this.w + 2 * s - 8, h: this.h + 2 * s - 8 }); }
}

// One-shot trapdoor: hinges open for `time` seconds, then closes.
class Trapdoor extends Entity {
  constructor(d) { super(d); this.h = d.h || 20; this.time = d.time ?? 1.6; this.t = -1; }
  act(a) { if (a === 'open' && this.t < 0) this.t = 0; }
  update(dt, rt) { if (this.t >= 0) { if (this.t === 0) rt.cue('fold', this); this.t += dt; if (this.t > this.time) this.t = -1; } }
  get openK() { if (this.t < 0) return 0; const a = Math.min(1, this.t / 0.12), b = Math.min(1, (this.time - this.t) / 0.25); return Math.min(a, b); }
  solids(out) { if (this.t < 0) out.push({ x: this.x, y: this.y, w: this.w, h: this.h, ent: this }); }
}

// Exit gate. decoy:true = a harmless cardboard fake that folds flat when touched.
// path: [[x,y]...] = the gate slides back and forth until act 'dock' {i} parks it at path[i].
class Exit extends Entity {
  constructor(d) { super(d); this.w = 40; this.h = 56; this.locked = !!d.locked; this.unlockT = 0; this.decoy = !!d.decoy; this.real = !!d.real; this.flat = 0; this.folded = false;
    this.path = d.path || null; this.speed = d.speed ?? 120; this.pf = 0; this.pdir = 1; this.dock = null; this.dk = 0; }
  act(a, p, rt) {
    if (a === 'unlock' && this.locked) { this.locked = false; rt && rt.cue('unlock', this); }
    if (a === 'lock') this.locked = true;
    if (a === 'move') { this.dock = { fx: this.x, fy: this.y, tx: p.to[0], ty: p.to[1], dur: p.dur ?? 0.3 }; this.dk = 0; this.docked = false; rt && rt.cue('swing', this); }
    if (a === 'dock' && this.path && !this.dock) { this.dock = { fx: this.x, fy: this.y, tx: this.path[p?.i ?? 0][0], ty: this.path[p?.i ?? 0][1] }; this.dk = 0; }
  }
  update(dt, rt) {
    if (!this.locked) this.unlockT += dt;
    if (this.decoy) {
      if (!this.folded && overlap(rt.player, this.zone)) { this.folded = true; rt.cue('decoy', this); rt.emit('decoy:' + this.id); }
      if (this.folded) this.flat = Math.min(1, this.flat + dt * 4);
      return;
    }
    if (this.dock) { this.dk = Math.min(1, this.dk + dt / (this.dock.dur || 0.6)); const e = easeInOut(this.dk);
      this.x = this.dock.fx + (this.dock.tx - this.dock.fx) * e; this.y = this.dock.fy + (this.dock.ty - this.dock.fy) * e;
      if (this.dk >= 1 && !this.docked) { this.docked = true; rt.cue('dock', this); } return; }
    if (this.path) { // ping-pong between the first two points
      const [a, b] = this.path; const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      this.pf += this.pdir * this.speed * dt / len; if (this.pf >= 1) { this.pf = 1; this.pdir = -1; } if (this.pf <= 0) { this.pf = 0; this.pdir = 1; }
      this.x = a[0] + (b[0] - a[0]) * this.pf; this.y = a[1] + (b[1] - a[1]) * this.pf;
    }
  }
  get zone() { return { x: this.x + 8, y: this.y + 10, w: this.w - 16, h: this.h - 10 }; }
}

// Pictogram sign (no words): arrow / check / cross / warn. act 'flip' swaps to its `flip` form.
class Sign extends Entity {
  constructor(d) { super(d); this.kind = d.kind || 'arrow'; this.dir = d.dir || 'right'; this.alt = d.flip || null; this.spin = 0; }
  act(a, p, rt) { if (a === 'flip' && this.alt) { const { kind, dir } = this; this.kind = this.alt.kind || kind; this.dir = this.alt.dir || dir; this.alt = null; this.spin = 1; rt && rt.cue('flip', this); } }
  update(dt) { this.spin = Math.max(0, this.spin - dt * 3); }
}

// Door that retracts upward into its housing. act open {time?} / close / toggle. Never closes on the player.
class Gate extends Entity {
  constructor(d) { super(d); this.w = d.w || 20; this.open = !!d.open; this.k = this.open ? 1 : 0; this.timer = 0; this.speed = d.speed ?? 5; }
  act(a, p, rt) {
    const was = this.open;
    if (a === 'open') { this.open = true; this.timer = p?.time || 0; }
    if (a === 'close') this.open = false;
    if (a === 'toggle') { this.open = !this.open; this.timer = 0; }
    if (was !== this.open && rt) rt.cue(this.open ? 'door' : 'doorShut', this);
  }
  update(dt, rt) {
    if (this.open && this.timer > 0) { this.timer -= dt; if (this.timer <= 0) { this.open = false; rt.cue('doorShut', this); } }
    let target = this.open ? 1 : 0;
    // never close onto the player: hold while they stand in the doorway
    if (target < this.k && overlap(rt.player, { x: this.x - 2, y: this.y, w: this.w + 4, h: this.h })) target = this.k;
    this.k = approach(this.k, target, dt * this.speed);
  }
  solids(out) { const h = this.h * (1 - this.k); if (h > 2) out.push({ x: this.x, y: this.y, w: this.w, h, ent: this }); }
}

// Reversible lever: touching it flips it. Each flip runs its on/off actions and emits on:id / off:id.
class Lever extends Entity {
  constructor(d) { super(d); this.w = 24; this.h = d.h || 30; this.on = !!d.on; this.actions = d.actions || []; this.inside = false; this.k = this.on ? 1 : 0; }
  act(a, p) { if (a === 'set') this.on = !!p?.on; }
  update(dt, rt) {
    const inside = overlap(rt.player, { x: this.x - 4, y: this.y, w: this.w + 8, h: this.h });
    if (inside && !this.inside) {
      this.on = !this.on; rt.cue('lever', this); rt.emit((this.on ? 'on:' : 'off:') + this.id);
      for (const a of this.actions) { const name = this.on ? a.on : a.off; if (name) rt.runAction({ t: a.t, a: name, p: a.p }); }
    }
    this.inside = inside; this.k = approach(this.k, this.on ? 1 : 0, dt * 8);
  }
}

// Phase block: solid only while the room's phase equals its group. Won't materialise inside the player.
class Phase extends Entity {
  constructor(d) { super(d); this.h = d.h || 20; this.group = d.group || 'a'; this.solid = false; this.a = 0; }
  update(dt, rt) {
    const want = rt.phase === this.group;
    if (want && !this.solid) { if (!overlap(rt.player, this)) this.solid = true; }
    else if (!want) this.solid = false;
    this.a = approach(this.a, this.solid ? 1 : 0, dt * 8);
  }
  solids(out) { if (this.solid) out.push({ x: this.x, y: this.y, w: this.w, h: this.h, ent: this }); }
}

// Conveyor belt: solid surface that carries whatever stands on it. speed > 0 = rightward.
// act reverse / set {speed} / boost {mult,time}.
class Conveyor extends Entity {
  constructor(d) { super(d); this.h = d.h || 20; this.base = d.speed ?? 120; this.belt = this.base; this.boostT = 0; this.scroll = 0; }
  act(a, p, rt) {
    if (a === 'reverse') { this.base = -this.base; this.belt = -this.belt; rt && rt.cue('lever', this); }
    if (a === 'set') { this.base = p.speed; this.belt = p.speed; }
    if (a === 'boost') { this.belt = this.base * (p?.mult ?? 2); this.boostT = p?.time ?? 3; rt && rt.cue('rumble', this); }
  }
  update(dt) { if (this.boostT > 0) { this.boostT -= dt; if (this.boostT <= 0) this.belt = this.base; } this.scroll += this.belt * dt; }
  solids(out) { out.push({ x: this.x, y: this.y, w: this.w, h: this.h, ent: this }); }
}

// Crate: solid box with gravity. Rides belts, can be pushed by walking into it, fills slots to make crossings.
// respawn:true puts it back at its start if it falls out of the room.
class Crate extends Entity {
  constructor(d) { super(d); this.w = d.w || 60; this.h = d.h || 60; this.hx = this.x; this.hy = this.y; this.vy = 0; this.push = d.push ?? 120;
    this.pushable = d.pushable !== false; this.respawn = !!d.respawn; this.settled = false; }
  others(rt) { const out = rt.statics.slice(); for (const e of rt.ents) if (e !== this && e.type !== 'crate') e.solids(out); for (const e of rt.ents) if (e !== this && e.type === 'crate') out.push({ x: e.x, y: e.y, w: e.w, h: e.h, ent: e }); return out; }
  update(dt, rt) {
    const sol = this.others(rt), p = rt.player, inp = rt.input || {};
    let dx = 0;
    // what am I standing on?
    const feet = { x: this.x, y: this.y + this.h, w: this.w, h: 1 };
    const under = sol.find(s => !s.oneway && overlap(feet, s));
    const belt = sol.find(s => s.ent && s.ent.belt && overlap(feet, s));   // a belt pulls even while part of the crate is still on plain floor
    if (belt) dx += belt.ent.belt * dt;
    if (under && under.ent && under.ent.dx) dx += under.ent.dx;
    // pushed by the runner walking into a side
    if (this.pushable && under && p.grounded && p.y + p.h > this.y + 6 && p.y < this.y + this.h) {
      const dir = (inp.right ? 1 : 0) - (inp.left ? 1 : 0);
      if (dir > 0 && Math.abs(p.x + p.w - this.x) < 4) dx += this.push * dt;
      if (dir < 0 && Math.abs(p.x - (this.x + this.w)) < 4) dx -= this.push * dt;
    }
    if (dx) { this.x += dx; for (const s of sol) if (!s.oneway && overlap(this, s)) {
      const lip = this.y + this.h - s.y; // ride up onto low lips such as pads
      if (lip > 0 && lip <= 10) { const oy = this.y; this.y = s.y - this.h; if (!sol.some(o => o !== s && !o.oneway && overlap(this, o))) continue; this.y = oy; }
      this.x = dx > 0 ? s.x - this.w : s.x + s.w; } }
    this.vy = under ? 0 : Math.min(this.vy + PHYS.gravity * dt, PHYS.maxFall);
    if (this.vy) { this.y += this.vy * dt; for (const s of sol) if (overlap(this, s) && !(s.oneway && this.y + this.h - this.vy * dt > s.y + 1)) { if (this.vy > 0) { this.y = s.y - this.h; if (this.vy > 300) rt.cue('land', this); } this.vy = 0; } }
    if (this.y > ROOM_H + 100 && this.respawn) { this.x = this.hx; this.y = this.hy; this.vy = 0; rt.cue('drop', this); }
  }
  solids(out) { if (this.y < ROOM_H + 100) out.push({ x: this.x, y: this.y, w: this.w, h: this.h, ent: this }); }
}

// Rolling cylinder dispenser: releases a cylinder every `period` s (first at `offset`), with a blinking tell just before.
class Cylinder extends Entity {
  constructor(d) { super(d); this.w = this.h = d.size || 36; this.hx = this.x; this.hy = this.y; this.vx0 = d.vx ?? -200; this.period = d.period ?? 3;
    this.offset = d.offset ?? 1; this.live = false; this.vx = 0; this.vy = 0; this.rot = 0; this.tell = 0.5; this.next = this.offset; this.clock = 0; this.on = d.on !== false; }
  act(a) { if (a === 'stop') this.on = false; if (a === 'start') this.on = true; }
  get warning() { return this.on && !this.live && this.next - this.clock < this.tell; }
  update(dt, rt) {
    this.clock += dt;
    if (!this.live) { if (this.on && this.clock >= this.next) { this.live = true; this.x = this.hx; this.y = this.hy; this.vx = this.vx0; this.vy = 0; rt.cue('swing', this); } else return; }
    this.vy = Math.min(this.vy + PHYS.gravity * dt, PHYS.maxFall);
    this.x += this.vx * dt; let stop = false;
    for (const s of rt.terrain) if (overlap(this, s)) { this.x = this.vx > 0 ? s.x - this.w : s.x + s.w; stop = true; }
    this.y += this.vy * dt;
    for (const s of rt.terrain) if (overlap(this, s)) { if (this.vy > 0) this.y = s.y - this.h; else this.y = s.y + s.h; this.vy = 0; }
    this.rot += (this.vx * dt) / (this.w / 2);
    if (stop || this.y > ROOM_H + 60) { this.live = false; this.next = this.offset + Math.ceil((this.clock - this.offset) / this.period) * this.period; if (stop) rt.cue('slam', this); }
  }
  hurts(r) { if (!this.live) return false; const cx = this.x + this.w / 2, cy = this.y + this.h / 2, rad = this.w / 2 - 4;
    const nx = clamp(cx, r.x, r.x + r.w), ny = clamp(cy, r.y, r.y + r.h); return (nx - cx) ** 2 + (ny - cy) ** 2 < rad * rad; }
}

// Ratchet arm: a hazard bar on a pivot that advances one notch (step degrees) per act 'notch'.
class Ratchet extends Entity {
  constructor(d) { super(d); this.ax = d.px; this.ay = d.py; this.len = d.len; this.thick = d.thick || 18; this.step = (d.step ?? 90) * Math.PI / 180;
    this.notchN = 0; this.ang = (d.a0 ?? 0) * Math.PI / 180; this.from = this.ang; this.to = this.ang; this.k = 1; this.harmless = !!d.harmless; }
  act(a, p, rt) { if (a === 'notch') { this.from = this.ang; this.to = this.to + this.step; this.k = 0; this.notchN++; rt && rt.cue('lever', this); } }
  update(dt) { if (this.k < 1) { this.k = Math.min(1, this.k + dt / 0.3); this.ang = this.from + (this.to - this.from) * easeInOut(this.k); } }
  hurts(r) {
    if (this.harmless) return false;
    const rad = this.thick / 2 - 3;
    for (let i = 0; i <= 12; i++) { const f = i / 12, cx = this.ax + Math.cos(this.ang) * this.len * f, cy = this.ay + Math.sin(this.ang) * this.len * f;
      const nx = clamp(cx, r.x, r.x + r.w), ny = clamp(cy, r.y, r.y + r.h); if ((nx - cx) ** 2 + (ny - cy) ** 2 < rad * rad) return true; }
    return false;
  }
}

// Counterweight pair. The leader (has `pair`) sinks while stood on, lifting its partner; the reverse when the partner is stood on.
// Left alone, both drift back to level. List the leader before its partner.
class Weight extends Entity {
  constructor(d) { super(d); this.h = d.h || 20; this.hy = this.y; this.travel = d.travel ?? 120; this.speed = d.speed ?? 0.8; this.back = d.back ?? 0.25; this.k = 0; this.leader = !!d.pair; }
  update(dt, rt) {
    if (this.leader) {
      const g = rt.player.ground, other = rt.ent(this.d.pair);
      const target = g === this ? 1 : g === other ? -1 : 0;
      this.k = approach(this.k, target, dt * (target === 0 ? this.back : this.speed));
      this.y = this.hy + this.k * this.travel;
    } else {
      const lead = rt.ents.find(e => e.type === 'weight' && e.d.pair === this.id);
      if (lead) { this.k = -lead.k; this.y = this.hy + this.k * this.travel; }
    }
  }
  solids(out) { out.push({ x: this.x, y: this.y, w: this.w, h: this.h, ent: this }); }
}

// Frozen ground or a free-standing ice block (melts: true). act melt / freeze.
// Ground keeps its shape and only loses its slipperiness; a melting block shrinks from the top until it is gone.
class Ice extends Entity {
  constructor(d) { super(d); this.hy = this.y; this.hh = this.h; this.melts = !!d.melts; this.flush = !this.melts; this.slick = !d.snow && !d.wet; this.k = 1; this.goal = 1; this.time = d.time ?? 0.8; }
  get home() { return true; }
  get gone() { return this.k <= 0.04; }
  act(a, p, rt) {
    if (a === 'melt') { if (this.melts) { if (this.goal) rt && rt.cue('drop', this); this.goal = 0; } else this.slick = false; }
    if (a === 'freeze') { if (this.melts) this.goal = 1; else if (!this.deep) this.slick = true; }
  }
  update(dt) { if (!this.melts) return; this.k = approach(this.k, this.goal, dt / this.time); this.y = this.hy + this.hh * (1 - this.k); this.h = this.hh * this.k; }
  solids(out) { if (this.k > 0.04) out.push({ x: this.x, y: this.y, w: this.w, h: this.h, ent: this }); }
}

// A gust: pushes the runner sideways at `force` u/s while on. act on / off / set {force}.
class Wind extends Entity {
  constructor(d) { super(d); this.on = !!d.on; this.force = d.force ?? 120; this.flow = 0; }
  act(a, p, rt) { if (a === 'on' && !this.on) { this.on = true; rt && rt.cue('gust', this); } if (a === 'off') this.on = false; if (a === 'set') { this.force = p.force; if (!this.on) { this.on = true; } rt && rt.cue('gust', this); } }
  update(dt) { if (this.on) this.flow += this.force * dt; }
}

// Icicle: hangs until act 'fall', then drops and shatters on the ground. Deadly either way.
class Icicle extends Entity {
  constructor(d) { super(d); this.w = d.w || 24; this.h = d.h || 56; this.live = false; this.vy = 0; this.gone = false; }
  act(a, p, rt) { if (a === 'fall' && !this.live) { this.live = true; rt && rt.cue('crack', this); } }
  update(dt, rt) {
    if (!this.live || this.gone) return;
    this.vy = Math.min(this.vy + PHYS.gravity * dt, PHYS.maxFall); this.y += this.vy * dt;
    for (const s of rt.terrain) if (s.y > 80 && overlap(this, s)) { this.gone = true; rt.cue('shatter', { x: this.x, y: s.y, w: this.w }); return; }
    if (this.y > ROOM_H + 60) this.gone = true;
  }
  hurts(r) { return !this.gone && overlap(r, { x: this.x + 6, y: this.y, w: this.w - 12, h: this.h - 6 }); }
}

// Gravity field: while the runner's centre is inside, gravity points `dir` (d/u/l/r) at strength `scale`. act on / off / set.
class Field extends Entity {
  constructor(d) { super(d); this.on = d.on !== false; this.dir = d.dir || null; this.scale = d.scale ?? 1; }
  act(a, p, rt) { const was = this.on; if (a === 'on') this.on = true; if (a === 'off') this.on = false; if (a === 'set') { if (p.dir) this.dir = p.dir; if (p.scale) this.scale = p.scale; this.on = true; } if (was !== this.on || a === 'set') rt && rt.cue('field', this); }
  has(p) { const x = p.x + p.w / 2, y = p.y + p.h / 2; return this.on && x >= this.x && x < this.x + this.w && y >= this.y && y < this.y + this.h; }
}
// Flip line: passing through it changes the runner's gravity until something else does. to: d/u/l/r, or 'flip' to swap up and down.
class Flip extends Entity {
  constructor(d) { super(d); this.w = d.w || 12; this.to = d.to || 'flip'; this.hidden = !!d.hidden; this.inside = false; }
  act(a, p) { if (a === 'show') this.hidden = false; if (a === 'hide') this.hidden = true; if (a === 'set') this.to = p.to; }
  update(dt, rt) {
    const now = !this.hidden && overlap(rt.player, this);
    if (now && !this.inside) rt.setGravity(this.to === 'flip' ? (rt.base === 'u' ? 'd' : 'u') : this.to);
    this.inside = now;
  }
}
// A shelf that circles a hub.
class Orbit extends Entity {
  constructor(d) { super(d); this.h = d.h || 20; this.a = (d.phase || 0) * Math.PI / 180; this.speed = d.speed ?? 1; this.place(); this.begin(); }
  act(a, p) { if (a === 'set') this.speed = p.speed; }
  place() { this.x = this.d.cx + Math.cos(this.a) * this.d.r - this.w / 2; this.y = this.d.cy + Math.sin(this.a) * this.d.r - this.h / 2; }
  update(dt) { this.a += this.speed * dt; this.place(); }
  solids(out) { out.push({ x: this.x, y: this.y, w: this.w, h: this.h, ent: this }); }
}
// Field emitter: the Gravity Engine's machinery. Scenery only; act calm shows it has been stabilized.
class Core extends Entity { constructor(d) { super(d); this.calm = false; } act(a, p, rt) { if (a === 'calm' && !this.calm) { this.calm = true; rt && rt.cue('unlock', this); } } }

class Checkpoint extends Entity {
  constructor(d) { super(d); this.w = 20; this.h = 48; this.on = false; }
}

// secret hatch: an optional, clearly drawn recess that leads to a bonus room. Entering it ends the room without clearing it.
class Secret extends Entity { constructor(d) { super(d); this.w = d.w || 28; this.h = d.h || 36; this.bonus = d.bonus; } }

class Mark extends Entity { constructor(d) { super(d); this.kind = d.kind; } }

const TYPES = { spikes: Spikes, sink: Sink, collapse: Collapse, slider: Slider, spring: Spring, oneway: OneWay, block: Block,
  fold: Fold, roller: Roller, pivot: Pivot, mover: Mover, piston: Piston, plate: Plate, sequence: Sequence, friend: Friend,
  trapdoor: Trapdoor, exit: Exit, checkpoint: Checkpoint, mark: Mark, sign: Sign, gate: Gate, lever: Lever, phase: Phase,
  conveyor: Conveyor, crate: Crate, cylinder: Cylinder, ratchet: Ratchet, weight: Weight, secret: Secret, ice: Ice, wind: Wind, icicle: Icicle, field: Field, flip: Flip, orbit: Orbit, core: Core };
export const ENTITY_TYPES = Object.keys(TYPES);

// =====================================================================
// Player
// =====================================================================
class Player {
  constructor(x, y) {
    this.x = x; this.y = y; this.w = PHYS.w; this.h = PHYS.h; this.vx = 0; this.vy = 0;
    this.grounded = false; this.ground = null; this.coyote = 0; this.buffer = 0; this.cut = false;
    this.face = 1; this.jumped = false; this.landed = false; this.landSpeed = 0; this.airTime = 0; this.px = x; this.py = y;
    this.g = 'd'; this.gs = 1;   // gravity direction and strength
  }
}

// Gravity directions. The movement code always runs in a frame where gravity points down: these turn boxes and speeds
// into that frame and back. Running "right" on the right wall is up, and on the left wall is down, as if the runner had turned with it.
const TURN = {
  u: { box: s => [s.x, -(s.y + s.h), s.w, s.h], back: p => [p.x, -(p.y + p.h)], v: (x, y) => [x, -y], vb: (x, y) => [x, -y] },
  r: { box: s => [-(s.y + s.h), s.x, s.h, s.w], back: p => [p.y, -(p.x + p.w)], v: (x, y) => [-y, x], vb: (x, y) => [y, -x] },
  l: { box: s => [s.y, -(s.x + s.w), s.h, s.w], back: p => [-(p.y + p.h), p.x], v: (x, y) => [y, -x], vb: (x, y) => [-y, x] },
};
export const localSpeed = p => (TURN[p.g] ? TURN[p.g].v(p.vx, p.vy) : [p.vx, p.vy]);

// =====================================================================
// Room runtime
// =====================================================================
export class Room {
  constructor(level, opts = {}) {
    this.level = level; this.cues = []; this.opts = opts;
    this.checkpoint = opts.checkpoint || null;
    this.reset();
  }

  reset() {
    const L = this.level;
    this.time = 0; this.frame = 0; this.state = 'play'; this.deathT = 0; this.cause = null; this.events = []; this.queue = [];
    this.statics = L.solids.map(([x, y, w, h]) => ({ x, y, w, h, ent: null }));
    this.ents = L.entities.map(d => new TYPES[d.type](d));
    this.byId = new Map(); for (const e of this.ents) if (e.id) this.byId.set(e.id, e);
    this.exit = this.ents.find(e => e.type === 'exit' && !e.decoy); this.phase = L.phase || 'a';
    const sp = this.checkpoint || L.spawn;
    this.player = new Player(sp.x, sp.y); this.base = L.gravity || 'd'; this.baseScale = L.gravityScale || 1;
    if (this.checkpoint) for (const e of this.ents) if (e.type === 'checkpoint' && e.x <= this.checkpoint.x + 40) e.on = true;
    this.trig = (L.triggers || []).map(t => ({ def: t, fired: false, inside: false, stand: 0 }));
    this.prevInput = { left: false, right: false, jump: false };
  }

  ent(id) { return this.byId.get(id); }
  cue(name, src) { this.cues.push({ name, x: src ? src.x + (src.w || 0) / 2 : this.player.x, y: src ? src.y : this.player.y }); }
  emit(name) { this.events.push(name); }

  // static terrain plus trap pieces that are still posing as terrain (rolling hazards treat both the same)
  get terrain() { const out = this.statics.slice(); for (const e of this.ents) if (e.flush && e.home && !e.hidden) out.push(e); return out; }

  collectSolids() {
    const out = this.statics.slice();
    for (const e of this.ents) e.solids(out);
    return out;
  }

  step(input) {
    this.input = input;
    if (this.state !== 'play') { this.deathT += DT; this.frame++; return; }
    const p = this.player;
    this.time += DT; this.frame++;
    p.px = p.x; p.py = p.y;

    // 1. delayed actions
    for (let i = this.queue.length - 1; i >= 0; i--) {
      const q = this.queue[i]; q.d -= DT;
      if (q.d <= 0) { this.queue.splice(i, 1); this.runAction(q.a); }
    }
    // 2. entities move
    for (const e of this.ents) e.begin();
    for (const e of this.ents) e.update(DT, this);
    for (const e of this.ents) e.end();
    // 3. carry the player with whatever they stand on
    if (p.ground && p.ground !== 'static' && (p.ground.dx || p.ground.dy)) {
      p.x += p.ground.dx; p.y += p.ground.dy;
    }
    const solids = this.collectSolids();
    // 4. player physics
    this.applyGravity();
    if (p.g === 'd') this.movePlayer(input, solids); else this.moveTurned(input, solids);
    // 5. crush check
    for (const s of solids) {
      if (s.oneway) continue;
      if (overlap(p, s) && !this.pushOut(p, s, solids)) { this.die('crush'); break; }
    }
    // 6. hazards
    if (this.state === 'play') {
      const hurt = { x: p.x + 2, y: p.y + 3, w: p.w - 4, h: p.h - 4 };
      for (const e of this.ents) if (e.hurts(hurt)) { this.die(e.type); break; }
    }
    if (this.state === 'play' && (p.y > this.level.height + 40 || p.y < -80 || p.x < -80 || p.x > this.level.width + 80)) this.die('fall');
    // 7. triggers & events
    if (this.state === 'play') this.runTriggers(input);
    let guard = 0;
    while (this.events.length && guard++ < 64) {
      const ev = this.events.shift();
      for (const e of this.ents) if (e.onEvent) e.onEvent(ev, this);
      for (const t of this.trig) if ((!t.fired || t.def.rearm) && t.def.when.type === 'event' && t.def.when.name === ev && this.cond(t.def)) this.fire(t);
      for (const t of this.trig) if ((!t.fired || t.def.rearm) && t.def.when.type === 'press' && 'press:' + t.def.when.id === ev && this.cond(t.def)) this.fire(t);
    }
    this.events.length = 0;
    // 8. checkpoints & exit
    if (this.state === 'play') {
      for (const e of this.ents) if (e.type === 'checkpoint' && !e.on && overlap(p, { x: e.x - 10, y: e.y - 20, w: e.w + 20, h: e.h + 20 })) {
        e.on = true; this.checkpoint = { x: e.d.spawnX ?? e.x, y: e.y + e.h - p.h }; this.cue('checkpoint', e);
      }
      if (this.exit && !this.exit.locked && overlap(p, this.exit.zone)) { this.state = 'won'; this.cue('win', this.exit); }
      else for (const e of this.ents) if (e.type === 'secret' && overlap(p, e)) { this.state = 'won'; this.secret = e.bonus; this.cue('secret', e); break; }
    }
    this.prevInput = { ...input };
  }

  setGravity(to, scale) { if (to) { if (to !== this.base) this.cue('flip'); this.base = to; } if (scale) this.baseScale = scale; }
  applyGravity() {
    const p = this.player; let g = this.base, k = this.baseScale;
    for (const e of this.ents) if (e.type === 'field' && e.has(p)) { if (e.dir) g = e.dir; k = e.scale; }
    p.gs = k; if (g === p.g) return;
    const side = q => q === 'l' || q === 'r';
    if (side(g) !== side(p.g)) { const cx = p.x + p.w / 2, cy = p.y + p.h / 2; [p.w, p.h] = [p.h, p.w]; p.x = cx - p.w / 2; p.y = cy - p.h / 2; }
    p.g = g; p.grounded = false; p.ground = null; p.coyote = 0; p.cut = true; p.launched = false;
  }
  moveTurned(input, solids) {
    const p = this.player, t = TURN[p.g], n = this.cues.length;
    const put = ([x, y, w, h]) => { p.x = x; p.y = y; p.w = w; p.h = h; };
    put(t.box(p)); [p.vx, p.vy] = t.v(p.vx, p.vy);
    this.movePlayer(input, solids.map(s => { const [x, y, w, h] = t.box(s); return { ...s, x, y, w, h }; }), true);
    const [x, y] = t.back(p), w = p.w; if (p.g !== 'u') { p.w = p.h; p.h = w; } p.x = x; p.y = y; [p.vx, p.vy] = t.vb(p.vx, p.vy);
    for (let i = n; i < this.cues.length; i++) if (this.cues[i].name !== 'spring') { this.cues[i].x = p.x; this.cues[i].y = p.y; }
  }

  pushOut(p, s, solids) {
    // resolve along the smallest axis; fail if it pushes into another solid
    const dl = p.x + p.w - s.x, dr = s.x + s.w - p.x, du = p.y + p.h - s.y, dd = s.y + s.h - p.y;
    const m = Math.min(dl, dr, du, dd);
    const lift = du > 0 && du <= 40 && s.ent && s.ent.dy < 0 && p.y + p.h - du <= s.y + 1 && du < p.h + 8 && dl > 4 && dr > 4;
    if (lift) { const oy = p.y; p.y = s.y - p.h; if (p.vy > 0) p.vy = 0; if (solids.some(o => o !== s && !o.oneway && overlap(p, o))) { p.y = oy; return false; } p.grounded = true; p.ground = s.ent; return true; }
    if (m > 14) return false;
    const ox = p.x, oy = p.y;
    if (m === du) { p.y = s.y - p.h; if (p.vy > 0) p.vy = 0; } else if (m === dd) { p.y = s.y + s.h; if (p.vy < 0) p.vy = 0; }
    else if (m === dl) p.x = s.x - p.w; else p.x = s.x + s.w;
    for (const o of solids) if (o !== s && !o.oneway && overlap(p, o)) { p.x = ox; p.y = oy; return false; }
    return true;
  }

  movePlayer(input, solids, turned = false) {
    const p = this.player, P = PHYS;
    p.jumped = false; p.landed = false; p.prevGround = p.ground;
    const wasGrounded = p.grounded;
    // timers
    if (input.jump && !this.prevInput.jump) p.buffer = P.buffer; else p.buffer = Math.max(0, p.buffer - DT);
    if (p.grounded) p.coyote = P.coyote; else p.coyote = Math.max(0, p.coyote - DT);
    // horizontal
    const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    if (dir) p.face = dir;
    const on = p.grounded && p.ground ? p.ground : null, slick = on && on.slick, deep = on && on.deep;
    const target = dir * P.run * (deep ? P.snowRun : 1);
    let rate;
    if (slick) rate = dir === 0 ? P.decelIce : (Math.sign(p.vx) && Math.sign(p.vx) !== dir ? P.turnIce : P.accelIce);
    else if (p.grounded) rate = dir === 0 ? P.decelGround : (Math.sign(p.vx) && Math.sign(p.vx) !== dir ? P.turnGround : P.accelGround);
    else rate = dir === 0 ? P.decelAir : P.accelAir;
    p.vx = approach(p.vx, target, rate * DT);
    // jump
    if (p.buffer > 0 && (p.grounded || p.coyote > 0)) {
      p.vy = -P.jumpV * (deep ? P.snowJump : 1); p.grounded = false; p.ground = null; p.coyote = 0; p.buffer = 0; p.cut = false; p.jumped = true;
      this.cue('jump');
    }
    if (!input.jump && p.vy < 0 && !p.cut && !p.launched) { p.vy *= P.jumpCut; p.cut = true; }
    // gravity
    p.vy = Math.min(p.vy + P.gravity * p.gs * DT, P.maxFall);
    if (p.vy >= 0) p.launched = false;
    // swept move, X then Y, in small sub-steps
    const belt = p.grounded && p.ground && p.ground.belt ? p.ground.belt * DT : 0;
    let gust = 0; if (!turned) for (const e of this.ents) if (e.type === 'wind' && e.on && overlap(p, e)) gust += e.force * DT;
    const mx = p.vx * DT + belt + gust, my = p.vy * DT;
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(mx), Math.abs(my)) / P.maxMove));
    let hitGround = null;
    for (let i = 0; i < n; i++) {
      p.x += mx / n;
      for (const s of solids) {
        if (s.oneway || !overlap(p, s)) continue;
        // step-up: walk onto low lips (pads, springs) up to 16 u tall instead of stopping
        const lip = p.y + p.h - s.y;
        if (p.grounded && mx !== 0 && lip > 0 && lip <= 16) {
          const oy = p.y; p.y = s.y - p.h;
          if (!solids.some(o => o !== s && !o.oneway && overlap(p, o))) continue;
          p.y = oy;
        }
        if (mx > 0) p.x = s.x - p.w; else if (mx < 0) p.x = s.x + s.w;
        else { /* moved into us: handled by pushOut */ continue; }
        p.vx = 0;
      }
      const prevBottom = p.y + p.h;
      p.y += my / n;
      for (const s of solids) {
        if (!overlap(p, s)) continue;
        if (s.oneway) { if (my >= 0 && prevBottom <= s.y + 0.5) { p.y = s.y - p.h; hitGround = s; } continue; }
        if (my > 0) { p.y = s.y - p.h; hitGround = s; }
        else if (my < 0) { p.y = s.y + s.h; p.vy = 0; }
      }
      if (hitGround) break;
    }
    if (hitGround) {
      p.landSpeed = p.vy; p.vy = 0;
      p.grounded = true; p.ground = hitGround.ent || 'static';
      if (!wasGrounded) { p.landed = true; if (p.airTime > 0.08) this.cue('land'); }
      if (hitGround.spring) {
        p.vy = -hitGround.ent.power; p.grounded = false; p.ground = null; p.coyote = 0; p.launched = true; p.cut = true;
        hitGround.ent.squash = 1; this.cue('spring', hitGround.ent);
      }
    } else {
      // still supported? (walking off an edge ends grounded state)
      const feet = { x: p.x, y: p.y + p.h, w: p.w, h: 1 };
      let sup = null;
      if (p.vy >= 0) for (const s of solids) if (overlap(feet, s) && (!s.oneway || Math.abs(p.y + p.h - s.y) < 1)) { sup = s; break; }
      if (sup) { p.grounded = true; p.ground = sup.ent || 'static'; p.vy = 0; }
      else { p.grounded = false; p.ground = null; }
    }
    p.airTime = p.grounded ? 0 : p.airTime + DT;
  }

  runTriggers(input) {
    const p = this.player;
    for (const t of this.trig) {
      const w = t.def.when;
      if (w.type === 'event' || w.type === 'press') continue;
      if (t.fired && !t.def.rearm) continue;
      if (w.type === 'landOn') { if (p.ground === this.ent(w.id) && p.prevGround !== p.ground && this.cond(t.def)) this.fire(t); continue; }
      // timer: fires once the room has run for w.at seconds (creator rooms)
      if (w.type === 'time') { if (this.time >= w.at && this.cond(t.def)) this.fire(t); continue; }
      // no rect = anywhere in the room (creator rooms); authored rooms always give one
      const z = w.rect ? { x: w.rect[0], y: w.rect[1], w: w.rect[2], h: w.rect[3] } : { x: -1e4, y: -1e4, w: 3e4, h: 3e4 };
      const inside = overlap(p, z);
      let ok = false;
      if (w.type === 'enter') ok = inside && !t.inside && (!w.grounded || p.grounded) && (!w.dir || Math.sign(p.vx) === w.dir);
      else if (w.type === 'inside') ok = inside && (!w.grounded || p.grounded);
      else if (w.type === 'jump') ok = inside && p.jumped;
      else if (w.type === 'land') ok = inside && p.landed;
      else if (w.type === 'stand') {
        const still = p.grounded && inside && !input.left && !input.right && Math.abs(p.vx) < 5;
        t.stand = still ? t.stand + DT : 0; ok = t.stand >= w.time;
      }
      if (w.type !== 'enter' || !w.grounded || p.grounded) t.inside = inside;
      if (t.fired && t.def.rearm && !inside && this.cond(t.def)) t.fired = false;
      if (ok && !t.fired && this.cond(t.def)) this.fire(t);
    }
  }
  cond(def) {
    if (def.ifHome) { const e = this.ent(def.ifHome); if (!e.home) return false; }
    if (def.ifFired && !this.trig.find(x => x.def.id === def.ifFired)?.fired) return false;
    if (def.ifStart) { const e = this.ent(def.ifStart); if (!e.atStart) return false; }
    if (def.ifAtEnd) { const e = this.ent(def.ifAtEnd); if (!e.atEnd) return false; }
    return true;
  }
  fire(t) {
    t.fired = true; t.stand = 0;
    for (const a of t.def.do) { if (a.d) this.queue.push({ d: a.d, a }); else this.runAction(a); }
  }
  runAction(a) {
    if (a.emit) { this.emit(a.emit); return; }
    if (a.cue) { this.cue(a.cue, this.ent(a.t)); return; }
    if (a.t === '@phase') { this.phase = a.p?.to || (this.phase === 'a' ? 'b' : 'a'); this.cue('phase'); return; }
    if (a.t === '@grav') { this.setGravity(a.p?.to, a.p?.scale); return; }
    const e = this.ent(a.t); if (e) e.act(a.a, a.p, this);
  }

  die(cause) {
    if (this.state !== 'play') return;
    this.state = 'dead'; this.cause = cause; this.deathT = 0; this.cue('die');
  }
}

// =====================================================================
// Validation (Tier 1 structural checks)
// =====================================================================
export function validateLevel(L) {
  const errs = [];
  const fin = v => typeof v === 'number' && Number.isFinite(v);
  if (!L.id || !L.name) errs.push('missing id/name');
  if (!fin(L.width) || !fin(L.height)) errs.push('bad bounds');
  if (!L.spawn || !fin(L.spawn.x) || !fin(L.spawn.y)) errs.push('bad spawn');
  const ids = new Set();
  let exits = 0;
  for (const e of L.entities) {
    if (!TYPES[e.type]) errs.push('unknown type ' + e.type);
    if (e.id) { if (ids.has(e.id)) errs.push('dup id ' + e.id); ids.add(e.id); }
    if (e.type === 'exit' && !e.decoy) exits++;
    if (e.type === 'secret' && !e.bonus) errs.push('secret without bonus id');
    for (const k of ['x', 'y', 'w', 'h']) if (k in e && !fin(e[k])) errs.push(`${e.type}.${k} not finite`);
  }
  if (exits !== 1) errs.push('needs exactly one exit, has ' + exits);
  for (const s of L.solids) if (s.length !== 4 || !s.every(fin)) errs.push('bad solid ' + s);
  for (const t of L.triggers || []) {
    for (const a of t.do) if (a.t && a.t !== '@phase' && a.t !== '@grav' && !ids.has(a.t)) errs.push(`trigger ${t.id} -> missing ${a.t}`);
    if (t.when.id && !ids.has(t.when.id)) errs.push(`trigger ${t.id} watches missing ${t.when.id}`);
  }
  for (const e of L.entities) if (e.type === 'sequence') { for (const p of e.pads) if (!ids.has(p)) errs.push('sequence pad missing ' + p); if (!ids.has(e.target)) errs.push('sequence target missing'); }
  // spawn must be clear of terrain
  const sp = { x: L.spawn.x, y: L.spawn.y, w: PHYS.w, h: PHYS.h };
  for (const [x, y, w, h] of L.solids) if (overlap(sp, { x, y, w, h })) errs.push('spawn inside terrain');
  if (!L.hints || L.hints.length < 2) errs.push('needs 2 hints');
  if (!L.solution) errs.push('needs solution description');
  return errs;
}
