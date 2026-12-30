// The battle itself. Every soldier you see is one entry here: nothing is grouped, estimated or hidden.
// Runs at a fixed 30 steps per second with seeded randomness, so the same steering always gives the same result.
import { compile, gateMath } from './arena.js';
import { rng, clamp } from './util.js';

export const DT = 1 / 30;
export const FIELD_CAP = 6000;      // most allied soldiers on the field at once; extras wait inside the gate
export const FOE_CAP = 5600;
const MAX = FIELD_CAP + FOE_CAP + 64;
const GAP = 0.56, FOE_GAP = 0.6, REACH = 0.86, HC = 0.88;   // spacing, attack reach, search square size
const HP = 3;
const SPEED = 7.2, MARCH = 2.1, CHASE = 4.4;

export class Sim {
  constructor(level, seed = 1) {
    this.level = level; this.A = compile(level); this.rand = rng(seed * 7919 + 17);
    const F = () => new Float32Array(MAX);
    this.n = 0; this.x = F(); this.y = F(); this.px = F(); this.py = F(); this.vx = F(); this.vy = F(); this.face = F();
    this.cd = F(); this.age = F(); this.hit = F(); this.jit = F(); this.crowd = F(); this.move = F(); this.hurt = F();
    this.team = new Uint8Array(MAX); this.hp = new Int8Array(MAX); this.squad = new Int32Array(MAX); this.mask = new Uint32Array(MAX); this.act = new Uint8Array(MAX); this.id = new Uint32Array(MAX); this.grp = new Uint8Array(MAX);
    this.dead = new Uint8Array(MAX); this.tgt = new Int32Array(MAX); this.dx = F(); this.dy = F(); this.nid = 1;
    this.t = 0; this.steps = 0; this.over = null; this.endT = 0; this.lastKill = 0;
    this.count = [0, 0]; this.lost = [0, 0]; this.peak = 0; this.made = 0;
    this.reserve = level.res; this.sq = level.sq || 10; this.cad = level.cad || 1.4; this.nextSquad = 0.8; this.squads = 0; this.deploying = [];
    this.endless = !!level.endless; this.trickle = this.endless;
    const s0 = this.A.out[0]; this.aimMin = s0[1] + 1.6; this.aimMax = s0[2] - 1.6; this.aim = this.want = clamp(level.aim || 0, this.aimMin, this.aimMax);
    this.base = this.baseMax = level.base || 20;
    this.setGates(this.A.gates);
    this.bars = this.A.bars.map(b => ({ ...b, hp: b.max, up: true, hitT: 0 }));
    this.movs = this.A.movs.map(m => ({ ...m, cx: m.x, off: 0, v: 0 }));
    this.adv = level.adv || [6, 1]; this.foes = []; this.pendingFoes = 0;
    this.events = [];     // things the picture and sound react to; cleared by whoever reads them
    const A = this.A, H = A.hx * A.hy;
    this.hunt = [0, 1].map(() => ({ D: new Int16Array(H), vx: new Float32Array(H), vy: new Float32Array(H), q: new Int32Array(H) }));
    this.gx = Math.ceil(A.w / HC) + 4; this.gy = Math.ceil(A.l / HC) + 4; this.gs = new Int32Array(this.gx * this.gy + 1); this.gi = new Int32Array(MAX); this.gc = new Int32Array(MAX); this.sx = F(); this.sy = F(); this.st = new Uint8Array(MAX);
    for (const f of level.foe || []) this.addFoe(f);
    for (const a of level.pre || []) this.block(a, 0);
    this.foeStart = this.count[1] + this.pendingFoes;
    this.updateMovers(0);
  }

  /** Changing gates mid-battle keeps any soldiers still waiting to step out. */
  setGates(list) { const old = this.gates || []; this.gates = list.map((g, i) => ({ ...g, i, q: [], qh: 0, waiting: 0, seen: new Map(), flash: -9, full: false })); old.forEach((g, i) => { if (this.gates[i]) { this.gates[i].q = g.q; this.gates[i].qh = g.qh; for (let k = g.qh + 2; k < g.q.length; k += 3) g.q[k] = 1 << i; } }); this.mask.fill(0); }
  changeGates(raw) { const l = compile({ ...this.level, gates: raw }).gates; this.A.gates = l; this.setGates(l); }

  /** foe entry: [x, y, width, depth, count, hold seconds, arrive time] */
  addFoe(f) { const n = Math.min(Math.round(f[4]), FOE_CAP); if (f[6]) { this.foes.push({ f, left: n, at: f[6] }); this.pendingFoes += n; } else this.block([f[0], f[1], f[2], f[3], n, f[5] ?? this.adv[0]], 1); }

  /** Fills a rectangle with soldiers in loose, slightly uneven ranks. */
  block([x, y, w, h, n, hold = 0], team) {
    n = Math.round(n); let gap = clamp(Math.sqrt(w * h / Math.max(n, 1)) * 1.04, .42, .84);
    // A small army stands as a tight block, not thinly spread over the whole space
    const need = n * gap * gap * .9 * 1.1; if (need < w * h) { h = Math.max(Math.min(h, 3), need / w); if (need < w * h) w = Math.max(3, need / h); }
    for (let tries = 0; tries < 14 && n > 0; tries++) {
      const spots = []; let row = 0;
      for (let yy = y - h / 2 + gap / 2; yy < y + h / 2; yy += gap * .9, row++) for (let xx = x - w / 2 + gap / 2 + (row & 1) * gap / 2; xx < x + w / 2; xx += gap) if (this.A.free(xx, yy) > .3) spots.push([xx, yy]);
      if (spots.length < n && gap > .3 && tries < 13) { gap *= .96; continue; }
      if (team === 0) spots.reverse();       // front ranks are always full; any gap is at the back
      const sq = team ? 0 : ++this.squads;
      for (let i = 0; i < Math.min(n, spots.length); i++) { const s = spots[i], j = this.add(s[0] + (this.rand() - .5) * gap * .3, s[1] + (this.rand() - .5) * gap * .3, team, sq); if (j >= 0) { this.age[j] = 9; this.cd[j] = team ? hold + this.rand() * .8 : 0; this.act[j] = team && hold > 0 ? 0 : 1; } }
      break;
    }
  }

  add(x, y, team, squad = 0, mask = 0) {
    if (this.n >= MAX - 1 || this.count[team] >= (team ? FOE_CAP : FIELD_CAP)) return -1;
    const i = this.n++; this.x[i] = this.px[i] = x; this.y[i] = this.py[i] = y; this.vx[i] = 0; this.vy[i] = 0; this.team[i] = team; this.hp[i] = HP; this.squad[i] = squad; this.mask[i] = mask;
    this.cd[i] = this.rand() * .4; this.age[i] = 0; this.hit[i] = this.hurt[i] = -9; this.jit[i] = this.rand(); this.face[i] = team ? Math.PI : 0; this.dead[i] = 0; this.tgt[i] = -1; this.act[i] = 1; this.crowd[i] = 0; this.move[i] = 0; this.id[i] = this.nid++;
    this.count[team]++; if (!team) { this.made++; if (this.count[0] > this.peak) this.peak = this.count[0]; }
    return i;
  }

  get allies() { let w = this.deploying.length; for (const g of this.gates) w += (g.q.length - g.qh) / 3; return this.count[0] + w; }
  get enemies() { return this.count[1] + this.pendingFoes; }

  updateMovers(dt) {
    for (const m of this.movs) {
      const u = (this.t / m.period + m.phase) % 1, e = t => t * t * (3 - 2 * t);
      const o = u < .36 ? 0 : u < .5 ? e((u - .36) / .14) : u < .86 ? 1 : 1 - e((u - .86) / .14);
      const nx = m.x + m.dx * o; m.v = dt ? (nx - m.cx) / dt : 0; m.cx = nx; m.off = o;
    }
  }

  /** Distance to the nearest opponent, spreading out from every opposing soldier around walls. */
  updateHunt(team) {
    const { A, n } = this, h = this.hunt[team], { D, vx, vy, q } = h, W = A.hx, pass = A.hpass; D.fill(9999); let a = 0, b = 0;
    for (let i = 0; i < n; i++) if (this.team[i] !== team) { const k = ((this.y[i] - A.hy0) | 0) * W + ((this.x[i] - A.hx0) | 0); if (k >= 0 && k < D.length && D[k]) { D[k] = 0; q[b++] = k; } }
    while (a < b) { const k = q[a++], d = D[k] + 1; for (const o of [1, -1, W, -W]) { const p = k + o; if (p >= 0 && p < D.length && pass[p] && D[p] > d) { D[p] = d; q[b++] = p; } } }
    for (let j = 1; j < A.hy - 1; j++) for (let i = 1; i < W - 1; i++) {
      const k = j * W + i; if (D[k] > 9000) { vx[k] = vy[k] = 0; continue; }
      let sx = 0, sy = 0; const c = D[k];
      const L = D[k - 1], R = D[k + 1], U = D[k + W], B = D[k - W]; if (L < c) sx -= 1; if (R < c) sx += 1; if (U < c) sy += 1; if (B < c) sy -= 1;
      if (L < c && R < c) sx = (k & 1) ? 1 : -1; if (U < c && B < c) sy = (k & 1) ? 1 : -1;
      const m = Math.hypot(sx, sy) || 1; vx[k] = sx / m; vy[k] = sy / m;
    }
  }

  hashBuild() {
    const { gx, gy, gs, gi, gc, n, x, y } = this; (this.fresh || (this.fresh = new Uint8Array(gx * gy))).fill(0); const ox = -this.A.w / 2 - HC, oy = -HC; gs.fill(0);
    for (let i = 0; i < n; i++) { const c = clamp(((y[i] - oy) / HC) | 0, 1, gy - 2) * gx + clamp(((x[i] - ox) / HC) | 0, 1, gx - 2); gc[i] = c; gs[c + 1]++; }
    for (let c = 0, m = gx * gy; c < m; c++) gs[c + 1] += gs[c];
    const at = this.at || (this.at = new Int32Array(gs.length)); at.set(gs);
    for (let i = 0; i < n; i++) { const p = at[gc[i]]++; gi[p] = i; this.sx[p] = x[i]; this.sy[p] = y[i]; this.st[p] = this.team[i]; }
  }
  roomAt(x, y) { const { gx, gy, gs } = this, ox = -this.A.w / 2 - HC, c = clamp(((y + HC) / HC) | 0, 1, gy - 2) * gx + clamp(((x - ox) / HC) | 0, 1, gx - 2); this.rc = c; return gs[c + 1] - gs[c] + this.fresh[c]; }

  pairs() {
    const { gx, gs, gi, sx, sy, st, n, dx, dy, tgt, crowd } = this; dx.fill(0, 0, n); dy.fill(0, 0, n); tgt.fill(-1, 0, n);
    const best = this.best || (this.best = new Float32Array(MAX)); best.fill(REACH * REACH, 0, n);
    for (let i = 0; i < n; i++) crowd[i] *= .8;
    const FOE_GAP = Math.sqrt(.4), nbr = [1, gx - 1, gx, gx + 1], G2 = GAP * GAP, R2 = REACH * REACH;
    for (let c = gx + 1, m = gx * (this.gy - 1); c < m; c++) {
      const e = gs[c + 1];
      for (let p = gs[c]; p < e; p++) {
        const X = sx[p], Y = sy[p], T = st[p], i = gi[p]; let ox = 0, oy = 0, near = 0;
        for (let k = -1; k < 4; k++) {
          let q, f; if (k < 0) { q = p + 1; f = e; } else { const d = c + nbr[k]; q = gs[d]; f = gs[d + 1]; }
          for (; q < f; q++) {
            const ax = sx[q] - X, ay = sy[q] - Y, d2 = ax * ax + ay * ay; let root = GAP;
            if (T === st[q]) { if (d2 >= G2) continue; }                       // teammates only matter when they touch
            else { if (d2 >= R2) continue; const j = gi[q]; if (d2 < best[i]) { best[i] = d2; tgt[i] = j; } if (d2 < best[j]) { best[j] = d2; tgt[j] = i; } if (d2 >= .4) continue; root = FOE_GAP; }
            const j = gi[q]; near++; crowd[j] += .05;
            const d = Math.sqrt(d2) || .01, g = (root - d) * .3 / d;
            if (d2 > 1e-6) { const mx = ax * g, my = ay * g; ox -= mx; oy -= my; dx[j] += mx; dy[j] += my; }
            else { const g0 = (root - .01) * .3, mx = ((i * 7 + j) & 1 ? .7 : -.7) * g0, my = .7 * g0; ox -= mx; oy -= my; dx[j] += mx; dy[j] += my; }
          }
        }
        dx[i] += ox; dy[i] += oy; crowd[i] += near * .05;
      }
    }
  }

  step() {
    if (this.over && this.endT > 4) { this.t += DT; return; }
    const { A, x, y, px, py, vx, vy, face, team, cd, age, act, tgt, hp, dead, rand } = this;
    this.t += DT; this.steps++; this.updateMovers(DT);
    this.aim += clamp(this.want - this.aim, -48 * DT, 48 * DT); this.aim = clamp(this.aim, this.aimMin, this.aimMax);
    this.deploy();
    if (this.steps % 6 === 1) this.updateHunt(0); if (this.steps % 6 === 4 || this.steps === 1) this.updateHunt(1);
    // If nothing has happened for a while, everyone closes in, so a battle can never stall
    const rush = this.t - this.lastKill > 7 && this.reserve <= 0 && !this.endless;
    this.hashBuild(); this.pairs();
    const n = this.n, up = A.up, down = A.down;
    for (let i = 0; i < n; i++) {
      const T = team[i]; px[i] = x[i]; py[i] = y[i]; age[i] += DT; cd[i] -= DT;
      const h = this.hunt[T], hk = ((y[i] - A.hy0) | 0) * A.hx + ((x[i] - A.hx0) | 0), hd = h.D[hk];
      let wx = 0, wy = 0, sp = 0, turn = .22;
      const j = tgt[i];
      if (T && !act[i]) { if (cd[i] <= 0 || hd < 9 || rush) { act[i] = 1; cd[i] = 0; } }
      if (j >= 0) {
        const ax = x[j] - x[i], ay = y[j] - y[i], d = Math.hypot(ax, ay) || 1; wx = ax / d; wy = ay / d; sp = d > .62 ? 2.2 : .5; turn = .4;
        if (cd[i] <= 0) { cd[i] = .34 + rand() * .22; this.hit[i] = this.t; if (this.t - this.hurt[j] > .3) { this.hurt[j] = this.t; hp[j]--; } if (hp[j] <= 0 && !dead[j]) { dead[j] = 1; this.lastKill = this.t; this.events.push({ k: 'die', x: x[j], y: y[j], T: team[j], f: face[j], dx: wx, dy: wy, j: this.jit[j] }); } }
      } else if (act[i]) {
        if (!T && y[i] > A.battle) act[i] = 2;      // past the gates: free to chase enemies anywhere
        const range = T ? 24 : (act[i] === 2 ? 9000 : 6);
        if (hd <= range || (rush && hd < 9000)) { wx = h.vx[hk]; wy = h.vy[hk]; sp = T ? CHASE : SPEED; if (hd < 2) sp *= .7; }
        else { const f = T ? down : up, k = (((y[i] - A.y0) / .5) | 0) * A.nx + (((x[i] - A.x0) / .5) | 0); wx = f.vx[k]; wy = f.vy[k]; sp = T ? MARCH * this.adv[1] : SPEED; }
        const s = Math.sin(this.jit[i] * 40 + this.t * (1 + this.jit[i])) * .16; const ox = wx; wx += -wy * s; wy += ox * s; sp *= .9 + this.jit[i] * .2;
      }
      vx[i] += (wx * sp - vx[i]) * turn; vy[i] += (wy * sp - vy[i]) * turn;
      let mx = vx[i] * DT + clamp(this.dx[i], -.13, .13), my = vy[i] * DT + clamp(this.dy[i], -.13, .13);
      if (T && !act[i]) { if (Math.abs(mx) + Math.abs(my) < .012) mx = my = 0; }
      let X = x[i] + mx, Y = y[i] + my;
      for (const b of this.bars) if (b.up) { const qx = b.w / 2 + .3 - Math.abs(X - b.x), qy = b.h / 2 + .3 - Math.abs(Y - b.y); if (qx > 0 && qy > 0) { Y = b.y + Math.sign(y[i] - b.y || -1) * (b.h / 2 + .3); vy[i] *= .3; if (cd[i] <= 0) { cd[i] = .34 + rand() * .22; this.hit[i] = this.t; b.hitT = this.t; if (--b.hp <= 0) { b.up = false; this.lastKill = this.t; this.events.push({ k: 'break', b }); } } } }
      for (const m of this.movs) { const rx = X - m.cx, ry = Y - m.y, qx = m.w / 2 + .3 - Math.abs(rx), qy = m.h / 2 + .3 - Math.abs(ry); if (qx > 0 && qy > 0) { if (qx < qy && Math.abs(m.v) > .1) X = m.cx + Math.sign(rx) * (m.w / 2 + .3); else { Y = m.y + (Math.sign(y[i] - m.y) || -1) * (m.h / 2 + .3); vy[i] *= .3; } } }
      // Solid walls: push straight back out of anything solid
      const fr = A.free(X, Y);
      if (fr < .3) { const e = .3, gx = A.free(X + e, Y) - A.free(X - e, Y), gy = A.free(X, Y + e) - A.free(X, Y - e), m = Math.hypot(gx, gy); if (m > 1e-4) { X += gx / m * (.3 - fr); Y += gy / m * (.3 - fr); const vn = vx[i] * gx / m + vy[i] * gy / m; if (vn < 0) { vx[i] -= vn * gx / m; vy[i] -= vn * gy / m; } } if (A.free(X, Y) < -.05) { X = x[i]; Y = y[i]; } }
      if (T === 0 && Y > y[i]) this.cross(i, X, Y);
      if (!T && Y < .3) Y = .3;
      const dX = X - x[i], dY = Y - y[i]; x[i] = X; y[i] = Y;
      const spd = Math.hypot(dX, dY) / DT; this.move[i] += (spd - this.move[i]) * .25;
      const want = j >= 0 ? Math.atan2(wx, wy) : spd > .8 ? Math.atan2(vx[i], vy[i]) : face[i]; let df = want - face[i]; df -= Math.round(df / 6.2831853) * 6.2831853; face[i] += df * (j >= 0 ? .35 : .18);
      if (T && Y < 1.7 && !dead[i]) { dead[i] = 2; if (this.base > 0) { this.base--; this.events.push({ k: 'base', x: X, y: Y }); } }
    }
    this.emit(); this.arrive();
    for (let i = this.n - 1; i >= 0; i--) if (dead[i]) this.remove(i);
    this.judge();
  }

  /** Applies a gate to one soldier. Added up over a squad this gives exactly gateMath(gate, squad size). */
  cross(i, X, Y) {
    for (const g of this.gates) {
      if (this.y[i] >= g.y || Y < g.y || this.dead[i]) continue;
      const t = (g.y - this.y[i]) / (Y - this.y[i]), cx = this.x[i] + (X - this.x[i]) * t; if (cx < g.a - .3 || cx > g.b + .3) continue;
      const bit = 1 << g.i; if (this.mask[i] & bit) continue; this.mask[i] |= bit;
      const s = this.squad[i]; let c = g.seen.get(s); const first = !c; if (first) g.seen.set(s, c = { n: 0, out: 0 }); c.n++;
      const goal = gateMath(g, c.n); let extra = goal - c.out - 1;                 // soldiers this one adds (or -1 if it is lost)
      if (extra < 0) { this.dead[i] = 3; this.events.push({ k: 'zap', x: cx, y: g.y, f: this.face[i], j: this.jit[i] }); } else if (extra > 0) for (let e = 0; e < extra; e++) g.q.push(cx, s, this.mask[i]);
      c.out = goal; g.flash = this.t;
      this.events.push({ k: 'gate', g, first, extra });
    }
  }

  /** New soldiers step out just past the gate as room opens up. */
  emit() {
    for (const g of this.gates) {
      g.full = false; let left = (g.q.length - g.qh) / 3; if (!left) { if (g.qh) { g.q.length = 0; g.qh = 0; } continue; }
      let budget = Math.min(30, 4 + left * .2) | 0, miss = 0;
      while (budget > 0 && left > 0 && miss < 26) {
        if (this.count[0] >= FIELD_CAP) { g.full = true; break; }
        const cx = g.q[g.qh], r = this.rand(); let X = cx + (this.rand() - .5) * Math.min(g.w, 3 + miss * .4), Y = g.y + .35 + r * (1.4 + miss * .12); X = clamp(X, g.a + .3, g.b - .3);
        if (this.A.free(X, Y) < .3 || this.roomAt(X, Y) > 3 + (miss > 14 ? 1 : 0)) { miss++; continue; }
        const j = this.add(X, Y, 0, g.q[g.qh + 1], g.q[g.qh + 2]); if (j < 0) break;
        this.vy[j] = SPEED * .9; this.vx[j] = (this.rand() - .5) * 2; this.fresh[this.rc]++; g.qh += 3; left--; budget--;
      }
    }
  }

  deploy() {
    if (this.over) return;
    if (this.t >= this.nextSquad && (this.trickle || this.reserve > 0) && this.count[0] < FIELD_CAP - 50) {
      const k = this.trickle ? this.sq : Math.min(this.sq, this.reserve); if (!this.trickle) this.reserve -= k;
      this.nextSquad = this.t + this.cad; const s = ++this.squads, cols = Math.max(3, Math.min(7, Math.ceil(Math.sqrt(k * 1.4))));
      for (let i = 0; i < k; i++) { const c = i % cols, r = (i / cols) | 0, inRow = Math.min(cols, k - r * cols); this.deploying.push({ at: this.t + r * .09, ox: (c - (inRow - 1) / 2) * .6, s }); }
      this.events.push({ k: 'deploy', n: k });
    }
    while (this.deploying.length && this.deploying[0].at <= this.t) { const d = this.deploying.shift(), X = clamp(this.aim + d.ox, this.aimMin - 1.2, this.aimMax + 1.2), j = this.add(X, 1.1 + this.rand() * .15, 0, d.s); if (j >= 0) this.vy[j] = SPEED; }
  }

  arrive() {
    for (const w of this.foes) if (w.left > 0 && this.t >= w.at) {
      const [x, y, W, H] = w.f; let budget = Math.min(w.left, Math.max(6, Math.ceil(w.f[4] / 50))), miss = 0;
      if (!w.said) { w.said = 1; this.events.push({ k: 'wave', x, y, n: w.left }); }
      while (budget > 0 && miss < 40) { const X = x + (this.rand() - .5) * W, Y = y + (this.rand() - .5) * H; if (this.A.free(X, Y) < .3 || this.roomAt(X, Y) > 3) { miss++; continue; } if (this.add(X, Y, 1) < 0) break; this.fresh[this.rc]++; const i = this.n - 1; this.act[i] = 1; w.left--; this.pendingFoes--; budget--; }
    }
  }

  remove(i) {
    this.lost[this.team[i]]++; this.count[this.team[i]]--; const l = --this.n; if (i === l) return;
    for (const a of this.cols || (this.cols = [this.x, this.y, this.px, this.py, this.vx, this.vy, this.face, this.cd, this.age, this.hit, this.hurt, this.jit, this.crowd, this.move, this.team, this.hp, this.squad, this.mask, this.act, this.id, this.grp, this.dead])) a[i] = a[l];
  }

  judge() {
    if (this.over) { this.endT += DT; return; }
    if (this.base <= 0) this.finish('lose', 'base');
    else if (!this.endless && this.enemies === 0) this.finish('win');
    else if (!this.endless && this.reserve <= 0 && this.allies === 0) this.finish('lose', 'army');
  }
  finish(r, why) { this.over = r; this.why = why; this.events.push({ k: r }); }
}
