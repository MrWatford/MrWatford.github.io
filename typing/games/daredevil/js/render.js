import { HC_PALETTE } from './controls.js';
import { localSpeed } from './sim.js';
// gravity direction: the runner's drawing angle, and which way is down
const ANG = { d: 0, u: Math.PI, r: -Math.PI / 2, l: Math.PI / 2 }, DOWN = { d: [0, 1], u: [0, -1], r: [1, 0], l: [-1, 0] };
const feet = p => { const d = DOWN[p.g || 'd']; return [p.x + p.w / 2 + d[0] * 12, p.y + p.h / 2 + d[1] * 12]; };
// Daredevil — Canvas 2D renderer. Reads simulation state; never changes it.
import { ROOM_W, ROOM_H, PHYS } from './sim.js';

const lerp = (a, b, t) => a + (b - a) * t;

export class Renderer {
  constructor(canvas) {
    this.c = canvas; this.g = canvas.getContext('2d');
    this.parts = []; this.shake = 0; this.camX = 0; this.flash = 0;
    this.settings = { reduceMotion: false, shake: true, particles: true, cosmeticsFx: true };
    this.anim = { squash: 0, runT: 0, lastGround: true, spawnT: 1, winT: 0 };
    this.cos = { trail: "none", respawn: "none", land: "none", victory: "v-band" }; this.skin = null; this.trailPts = [];
  }

  resize() {
    const r = this.c.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    this.c.width = Math.round(r.width * dpr); this.c.height = Math.round(r.height * dpr);
    this.scale = this.c.width / ROOM_W;
  }

  // particles (bounded)
  burst(x, y, color, n, speed, life, kind = 'sq') {
    if (!this.settings.particles) return;
    if (this.settings.reduceMotion) n = Math.ceil(n / 3);
    for (let i = 0; i < n && this.parts.length < 160; i++) {
      const a = Math.random() * Math.PI * 2, s = speed * (0.4 + Math.random() * 0.6);
      this.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - speed * 0.3, life, t: 0, color, size: 3 + Math.random() * 4, kind, rot: Math.random() * 6 });
    }
  }
  kick(amount) { if (this.settings.shake && !this.settings.reduceMotion) this.shake = Math.max(this.shake, amount); }

  handleCues(cues, room, pal) {
    for (const c of cues) {
      if (c.name === 'land') { this.burst(...feet(room.player), pal.edge, 5, 90, 0.25, 'dust'); this.anim.squash = 1; this.landFx(room, pal, this.skin); }
      else if (c.name === 'shatter') { this.burst(c.x, c.y - 8, pal.hazard, 9, 170, 0.4); this.burst(c.x, c.y - 8, pal.ice || pal.goal, 6, 130, 0.35); }
      else if (c.name === 'flip') { this.burst(room.player.x + 9, room.player.y + 12, pal.band, 10, 170, 0.35); }
      else if (c.name === 'jump') { this.burst(...feet(room.player), pal.edge, 3, 60, 0.2, 'dust'); this.anim.squash = -1; }
      else if (c.name === 'die') { this.burst(room.player.x + 9, room.player.y + 12, pal.ink, 14, 260, 0.45); this.burst(room.player.x + 9, room.player.y + 12, pal.hazard, 6, 200, 0.4); this.kick(6); }
      else if (c.name === 'spring') { this.burst(c.x, c.y, pal.hazard, 6, 140, 0.3); }
      else if (c.name === 'drop' || c.name === 'fold') { this.burst(c.x, c.y + 10, pal.edge, 4, 70, 0.3, 'dust'); }
      else if (c.name === 'slam') { this.kick(3); }
      else if (c.name === 'rumble') { this.kick(4); }
      else if (c.name === 'win') { this.winFx(c.x, c.y + 28, pal, this.skin); }
      else if (c.name === 'checkpoint') { this.burst(c.x, c.y, pal.band, 10, 160, 0.4); }
      else if (c.name === 'unlock') { this.burst(c.x, c.y + 20, pal.band, 10, 150, 0.4); }
    }
  }

  draw(room, alpha, pal, dt, opts = {}) {
    if (this.settings.contrast) pal = HC_PALETTE;
    const g = this.g, L = room.level, p = room.player;
    const s = this.scale;
    // camera
    const px = lerp(p.px, p.x, alpha);
    if (opts.camX != null) this.camX = opts.camX;   // the Level Creator scrolls its own view
    else if (L.camera === 'scroll') {
      const target = Math.max(0, Math.min(L.width - ROOM_W, px - ROOM_W * 0.4));
      this.camX = opts.snap ? target : lerp(this.camX, target, Math.min(1, dt * 8));
    } else this.camX = 0;
    let sx = 0, sy = 0;
    if (this.shake > 0) { sx = (Math.random() - 0.5) * this.shake; sy = (Math.random() - 0.5) * this.shake; this.shake = Math.max(0, this.shake - dt * 30); }
    g.setTransform(s, 0, 0, s, 0, 0);
    g.fillStyle = pal.bg; g.fillRect(0, 0, ROOM_W, ROOM_H);
    g.translate(Math.round((-this.camX + sx) * s) / s, Math.round(sy * s) / s);

    // terrain edges land on whole screen pixels, so neighbouring pieces never show a hairline between them
    const off = Math.round((-this.camX + sx) * s), offY = Math.round(sy * s), qx = v => (Math.round(v * s + off) - off) / s, qy = v => (Math.round(v * s + offY) - offY) / s;
    this.solid = (x, y, w, h) => { const a = qx(x), b = qy(y); g.fillRect(a, b, qx(x + w) - a, qy(y + h) - b); };
    // the top of icy or snowy ground. Glints sit on a fixed grid, so a loose piece of ice shows no seam.
    this.lip = (e, x, y, w) => {
      if (e.slick) { g.fillStyle = pal.ice || pal.edge; this.solid(x, y, w, 8); g.fillStyle = pal.goal; for (let q = Math.floor(e.x / 64) * 64 + 12; q < e.x + w; q += 64) { const a = Math.max(q, e.x), b = Math.min(q + 26, e.x + w); if (b > a) this.solid(x + a - e.x, y + 2, b - a, 2); } }
      else if (e.deep) { g.fillStyle = pal.snow || pal.goal; this.solid(x, y, w, 14); g.fillStyle = pal.edge; this.solid(x, y, w, 2); for (let q = Math.floor(e.x / 40) * 40 + 20; q < e.x + w - 3; q += 40) if (q >= e.x) this.solid(x + q - e.x, y + 8, 3, 3); }
      else { g.fillStyle = pal.edge; this.solid(x, y, w, 4); }
    };
    // gravity fields sit behind everything: a tint, a dashed edge and arrows drifting the way you will fall
    for (const e of room.ents) if (e.type === 'field' && e.on) this.field(e, room, pal);
    // entities that sit "behind" terrain (sliders tucked into walls etc.)
    for (const e of room.ents) if (e.type === 'slider' || e.type === 'block' || e.type === 'piston') this.ent(e, room, pal, alpha);
    // static terrain
    g.fillStyle = pal.terrain;
    for (const r of room.statics) this.solid(r.x, r.y, r.w, r.h);
    // top lips on terrain faces that are open to the room
    g.fillStyle = pal.edge;
    for (const r of room.statics) if (r.y > 80 && r.y < L.height - 40) this.solid(r.x, r.y, r.w, 4);
    for (const e of room.ents) if (!(e.type === 'slider' || e.type === 'block' || e.type === 'piston')) this.ent(e, room, pal, alpha);

    // Speedrun ghost: the player's own best run, replayed from its verified inputs (drawn faint, behind the runner)
    if (this.ghost && room.frame > 0) {
      const pts = this.ghost.pts, i = Math.min(room.frame, pts.length / 2) - 1;
      g.save(); g.globalAlpha = 0.28; g.translate(pts[i * 2] + PHYS.w / 2, pts[i * 2 + 1] + PHYS.h); drawAvatar(g, null, pal, { sq: 1 }); g.restore();
    }
    if (room.state !== 'dead') this.player(room, alpha, pal, dt, this.skin);

    // particles
    for (let i = this.parts.length - 1; i >= 0; i--) {
      const q = this.parts[i]; q.t += dt; if (q.t >= q.life) { this.parts.splice(i, 1); continue; }
      q.vy += (q.grav ?? 900) * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.rot += dt * 8;
      const k = 1 - q.t / q.life; g.globalAlpha = q.kind === 'dust' ? k * 0.6 : Math.min(1, k * 1.5);
      g.fillStyle = q.color; g.strokeStyle = q.color; g.lineWidth = 2;
      this.part(g, q, k);
    }
    g.globalAlpha = 1;
    g.setTransform(1, 0, 0, 1, 0, 0);
  }

  part(g, q, k) {
    const sz = q.size * (q.kind === 'dust' ? 1 + (1 - k) : 1);
    switch (q.kind) {
      case 'ring': g.beginPath(); g.arc(q.x, q.y, q.size * (1 - k) + 4 + q.i * 6, 0, 7); g.stroke(); break;
      case 'flatring': g.beginPath(); g.ellipse(q.x, q.y, 6 + q.size * (1 - k), 2 + 3 * (1 - k), 0, 0, 7); g.stroke(); break;
      case 'diamond': case 'star': {
        g.save(); g.translate(q.x, q.y); g.rotate(q.kind === 'star' ? q.rot : Math.PI / 4); const r = q.kind === 'star' ? 4 : 3.5;
        if (q.kind === 'star') { g.beginPath(); for (let j = 0; j < 8; j++) { const rr = j % 2 ? r * 0.45 : r; g.lineTo(Math.cos(j * Math.PI / 4) * rr, Math.sin(j * Math.PI / 4) * rr); } g.fill(); }
        else g.fillRect(-r, -r, r * 2, r * 2);
        g.restore(); break;
      }
      case 'spiral': { const a = q.rot + (1 - k) * 5, r = 30 * k; g.fillRect(q.x + Math.cos(a) * r - 2, q.y + Math.sin(a) * r - 2, 4, 4); break; }
      case 'line': { const L = 8; const m = Math.hypot(q.vx, q.vy) || 1; g.beginPath(); g.moveTo(q.x, q.y); g.lineTo(q.x - q.vx / m * L, q.y - q.vy / m * L); g.stroke(); break; }
      case 'chev': { const d = (1 - k) * 18 + q.i * 6; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(q.x + s * d, q.y - 4); g.lineTo(q.x + s * (d + 4), q.y); g.lineTo(q.x + s * d, q.y + 4); g.stroke(); } break; }
      case 'stack': { const w = 18 - q.i * 4; g.fillRect(q.x - w / 2, q.y - q.i * 5 - (1 - k) * 10, w, 4); break; }
      case 'confetti': g.save(); g.translate(q.x, q.y); g.rotate(q.rot); g.fillRect(-1.5, -3.5, 3, 7); g.restore(); break;
      default: g.save(); g.translate(q.x, q.y); g.rotate(q.rot); g.fillRect(-sz / 2, -sz / 2, sz, sz); g.restore();
    }
  }

  // ---- the avatar: rounded trapezoid body, one visor band, split feet ----
  // Poses: idle, run, takeoff, fall, land squash, skid, respawn pop, victory hop. The hitbox never changes.
  player(room, alpha, pal, dt, skin) {
    const g = this.g, p = room.player, a = this.anim;
    const x = lerp(p.px, p.x, alpha), y = lerp(p.py, p.y, alpha);
    a.squash = a.squash > 0 ? Math.max(0, a.squash - dt * 7) : Math.min(0, a.squash + dt * 6);
    if (this.settings.reduceMotion) a.squash = 0;
    const [lvx, lvy] = localSpeed(p), running = p.grounded && Math.abs(lvx) > 20;
    a.runT = running ? a.runT + dt * Math.abs(lvx) / 22 : 0;
    const inp = room.input || {};
    const want = (inp.right ? 1 : 0) - (inp.left ? 1 : 0);
    const skid = p.grounded && Math.abs(lvx) > 90 && want !== 0 && Math.sign(want) !== Math.sign(lvx);
    if (skid) { a.skidT = (a.skidT || 0) + dt; if (a.skidT > 0.06) { a.skidT = 0; this.burst(...feet(p), pal.edge, 1, 50, 0.22, 'dust'); } }
    let sq = a.squash > 0 ? 1 - a.squash * 0.18 : 1 + -a.squash * 0.12;   // vertical scale
    if (!p.grounded) sq = lvy < 0 ? 1.08 : 1.02;
    if (skid) sq = 0.9;
    let pop = 1, hop = 0;
    if (a.spawnT < 0.2 && !this.settings.reduceMotion) { a.spawnT += dt; const k = Math.min(1, a.spawnT / 0.2); pop = k < 0.7 ? k / 0.7 * 1.12 : 1.12 - (k - 0.7) / 0.3 * 0.12; }
    if (room.state === 'won') { a.winT = (a.winT || 0) + dt; if (!this.settings.reduceMotion) hop = Math.abs(Math.sin(a.winT * 9)) * 7 * Math.max(0, 1 - a.winT * 0.8); }
    else a.winT = 0;
    const cx = x + p.w / 2, cy = y + p.h / 2;
    const goal = ANG[p.g] || 0; a.turn = a.turn === undefined || this.settings.reduceMotion || room.frame < 2 ? goal : a.turn + Math.sign(goal - a.turn) * Math.min(Math.abs(goal - a.turn), dt * 18);
    this.trail(cx, cy + 2, dt, pal, skin, room.state === 'play' && (Math.abs(p.vx) > 40 || !p.grounded));
    g.save(); g.translate(cx, cy); g.rotate(a.turn); g.translate(0, PHYS.h / 2 - hop); g.scale(pop, pop); if (Math.abs(a.turn) > 2) g.scale(-1, 1);   // upside down: still faces the way it runs
    if (skid) g.transform(1, 0, lvx / 900, 1, 0, 0);                                   // lean back against the slide
    else if (Math.abs(lvx) > 30 && p.grounded) g.transform(1, 0, -lvx / 2600, 1, 0, 0); // slight lean
    if (p.face < 0) g.scale(-1, 1);
    drawAvatar(g, skin, pal, { sq, grounded: p.grounded, step: running ? Math.sin(a.runT) * 3 : 0, win: room.state === 'won' });
    g.restore();
  }

  // cosmetic trail: a short history of positions; never drawn with reduced motion or with effects off
  trail(x, y, dt, pal, skin, moving) {
    const kind = this.cos.trail, h = this.trailPts;
    if (!kind || kind === 'none' || !this.settings.particles || this.settings.reduceMotion || !this.settings.cosmeticsFx) { h.length = 0; return; }
    this.trailAcc = (this.trailAcc || 0) + dt;
    if (moving && this.trailAcc > 0.03) { this.trailAcc = 0; h.push({ x, y, t: 0, r: Math.random() }); if (h.length > 14) h.shift(); }
    const g = this.g, c1 = skinColor(skin, pal).visor, c2 = pal.band;
    for (let i = h.length - 1; i >= 0; i--) { h[i].t += dt; if (h[i].t > 0.42) h.splice(i, 1); }
    h.forEach((q, i) => {
      const k = 1 - q.t / 0.42; g.globalAlpha = k * 0.55; const s = 2 + k * 4;
      g.fillStyle = i % 2 ? c2 : c1; g.strokeStyle = g.fillStyle; g.lineWidth = 2;
      switch (kind) {
        case 'dots': g.beginPath(); g.arc(q.x, q.y, s * 0.6, 0, 7); g.fill(); break;
        case 'squares': g.fillRect(q.x - s / 2, q.y - s / 2, s, s); break;
        case 'sparks': g.fillRect(q.x + (q.r - 0.5) * 10, q.y + (q.r - 0.5) * 12 + q.t * 30, 2, 2); break;
        case 'dashes': g.fillRect(q.x - 4, q.y + 6, 6, 2); break;
        case 'rings': g.beginPath(); g.arc(q.x, q.y, 2 + (1 - k) * 7, 0, 7); g.stroke(); break;
        case 'diamonds': g.save(); g.translate(q.x, q.y); g.rotate(Math.PI / 4); g.fillRect(-s / 3, -s / 3, s / 1.5, s / 1.5); g.restore(); break;
        case 'confetti': g.fillStyle = CONFETTI[i % CONFETTI.length]; g.save(); g.translate(q.x + (q.r - 0.5) * 8, q.y + q.t * 20); g.rotate(q.r * 6 + q.t * 9); g.fillRect(-1.5, -3, 3, 6); g.restore(); break;
        case 'ribbon': if (i > 0) { const o = h[i - 1]; g.lineWidth = 1 + k * 4; g.beginPath(); g.moveTo(o.x, o.y); g.lineTo(q.x, q.y); g.stroke(); } break;
      }
    });
    g.globalAlpha = 1;
  }

  // called on every fresh spawn / respawn: pop-in pose plus the equipped respawn effect
  spawned(room, pal, skin) {
    this.anim.spawnT = 0; this.trailPts.length = 0;
    const kind = this.cos.respawn; if (!kind || kind === 'none' || !this.settings.cosmeticsFx) return;
    const p = room.player, x = p.x + 9, y = p.y + 12, c = skinColor(skin, pal).visor;
    const fx = { 'r-ring': () => this.fx(x, y, { kind: 'ring', n: 2, life: 0.4, color: c, size: 22 }),
      'r-pop': () => this.burst(x, y, c, 10, 160, 0.35),
      'r-diamond': () => this.fx(x, y, { kind: 'diamond', n: 8, life: 0.4, color: c, speed: 150, grav: 0 }),
      'r-spiral': () => this.fx(x, y, { kind: 'spiral', n: 10, life: 0.45, color: c }),
      'r-confetti': () => this.fx(x, y, { kind: 'confetti', n: 16, life: 0.6, speed: 200 }),
      'r-lines': () => this.fx(x, y, { kind: 'line', n: 8, life: 0.3, color: pal.band, speed: 260, grav: 0 }),
      'r-stack': () => this.fx(x, y + 12, { kind: 'stack', n: 3, life: 0.35, color: c }) };
    fx[kind]?.();
  }
  landFx(room, pal, skin) {
    const kind = this.cos.land; if (!kind || kind === 'none' || !this.settings.cosmeticsFx) return;
    const p = room.player, [x, y] = feet(p), c = skinColor(skin, pal).visor;
    if (kind === 'l-wave') this.fx(x, y, { kind: 'flatring', n: 1, life: 0.3, color: c, size: 26 });
    else if (kind === 'l-puff') this.burst(x, y, pal.edge, 10, 130, 0.35, 'dust');
    else if (kind === 'l-sparks') this.fx(x, y, { kind: 'sq', n: 8, life: 0.3, color: c, speed: 170, up: true });
    else if (kind === 'l-chevrons') this.fx(x, y - 4, { kind: 'chev', n: 2, life: 0.3, color: c });
    else if (kind === 'l-stars') this.fx(x, y, { kind: 'star', n: 5, life: 0.45, color: c, speed: 120, up: true });
  }
  winFx(cx, cy, pal, skin) {
    const kind = this.settings.cosmeticsFx ? this.cos.victory : 'v-band', c = skinColor(skin, pal).visor;
    if (kind === 'v-confetti') this.fx(cx, cy, { kind: 'confetti', n: 30, life: 0.9, speed: 280, up: true });
    else if (kind === 'v-rings') { this.fx(cx, cy - 20, { kind: 'ring', n: 3, life: 0.6, color: pal.band, size: 40 }); this.burst(cx, cy, c, 10, 200, 0.5); }
    else if (kind === 'v-streamers') this.fx(cx, cy, { kind: 'line', n: 14, life: 0.7, color: c, speed: 300, up: true, grav: 400 });
    else if (kind === 'v-star') this.fx(cx, cy - 10, { kind: 'star', n: 14, life: 0.7, color: pal.band, speed: 240, grav: 0 });
    else { this.burst(cx, cy, pal.band, 18, 240, 0.6); this.burst(cx, cy, pal.goal, 10, 180, 0.5); }
  }
  // shaped particles for cosmetics (bounded like burst)
  fx(x, y, o) {
    if (!this.settings.particles) return;
    let n = o.n; if (this.settings.reduceMotion) n = Math.ceil(n / 3);
    for (let i = 0; i < n && this.parts.length < 160; i++) {
      const ang = o.kind === 'spiral' || o.kind === 'line' || o.kind === 'diamond' || o.kind === 'star' ? (i / n) * Math.PI * 2 : Math.random() * Math.PI * 2;
      let sp = (o.speed || 0) * (o.kind === 'confetti' || o.kind === 'sq' ? 0.5 + Math.random() * 0.5 : 1);
      let vx = Math.cos(ang) * sp, vy = Math.sin(ang) * sp; if (o.up) vy = -Math.abs(vy) - sp * 0.4;
      this.parts.push({ x, y, vx, vy, life: o.life, t: 0, kind: o.kind, i, n, size: o.size || 4, rot: ang, grav: o.grav ?? (o.kind === 'confetti' || o.kind === 'sq' ? 700 : 0),
        color: o.kind === 'confetti' ? CONFETTI[i % CONFETTI.length] : o.color });
    }
  }

  ent(e, room, pal, alpha) {
    const g = this.g;
    const x = lerp(e.px, e.x, alpha), y = lerp(e.py, e.y, alpha);
    switch (e.type) {
      case 'spikes': {
        if (e.hidden) return;
        if (e.dir === 'left' || e.dir === 'right') { this.teeth(e.x, e.y, e.w, e.h, e.dir, pal); break; }
        g.fillStyle = pal.hazard;
        const v = e.dir === 'up' || e.dir === 'down', n = Math.max(1, Math.round((v ? e.w : e.h) / 20));
        g.beginPath();
        for (let i = 0; i < n; i++) {
          if (e.dir === 'up') { const bx = e.x + i * (e.w / n); g.moveTo(bx, e.y + e.h); g.lineTo(bx + e.w / n / 2, e.y + 2); g.lineTo(bx + e.w / n, e.y + e.h); }
          else if (e.dir === 'down') { const bx = e.x + i * (e.w / n); g.moveTo(bx, e.y); g.lineTo(bx + e.w / n / 2, e.y + e.h - 2); g.lineTo(bx + e.w / n, e.y); }
        }
        g.fill(); break;
      }
      case 'sink': case 'oneway': case 'collapse': case 'mover': {
        let ox = 0;
        if (e.type === 'collapse' && e.shaking && !this.settings.reduceMotion) ox = Math.sin(e.t * 90) * 1.6;
        // proximity tell: weak stones twitch when the runner is near (a quick flicker of the seams even with reduced motion)
        const near = e.type === 'collapse' && e.tell && e.t < 0 && Math.abs(room.player.x + 9 - (e.x + e.w / 2)) < 140 && Math.abs(room.player.y - e.y) < 120;
        if (near && !this.settings.reduceMotion) ox = Math.sin(room.time * 50) * 1.2;
        if (e.type === 'collapse' && e.style === 'hang' && !e.falling) {
          g.fillStyle = pal.edge; g.fillRect(x + 8, e.anchorY, 2, y - e.anchorY); g.fillRect(x + e.w - 10, e.anchorY, 2, y - e.anchorY);
        }
        if (e.type === 'oneway') {
          g.fillStyle = pal.terrain; g.globalAlpha = 0.35; g.fillRect(x, y, e.w, e.h); g.globalAlpha = 1;
          g.fillStyle = pal.terrain; for (let i = 0; i < e.w; i += 16) g.fillRect(x + i, y, 10, 4);
          break;
        }
        g.fillStyle = pal.terrain; g.fillRect(x + ox, y, e.w, e.h);
        g.fillStyle = pal.edge; g.fillRect(x + ox, y, e.w, 4);
        if (e.type === 'collapse' && e.style !== 'hang' && !e.plain) { // hairline seams: the honest tell
          g.fillStyle = pal.bg; g.globalAlpha = e.t >= 0 ? 0.9 : 0.35;
          g.fillRect(x + ox + e.w * 0.33, y + 6, 2, e.h - 8); g.fillRect(x + ox + e.w * 0.66, y + 8, 2, e.h - 10); g.globalAlpha = 1;
        }
        if (e.type === 'sink') { g.fillStyle = pal.bg; g.globalAlpha = 0.5; g.fillRect(x + 6, y + e.h - 6, e.w - 12, 2); g.globalAlpha = 1; }
        if (e.type === 'mover') { if (e.slick) this.lip(e, x, y, e.w); g.fillStyle = pal.band; g.fillRect(x + e.w / 2 - 8, y + 11, 16, 4); }
        break;
      }
      case 'slider': {
        if (e.hidden) return;
        if (e.style === 'crate') {
          g.fillStyle = pal.terrain; g.fillRect(x, y, e.w, e.h); g.fillStyle = pal.edge; g.fillRect(x, y, e.w, 4);
          g.strokeStyle = pal.goal; g.lineWidth = 2; g.beginPath(); g.arc(x + e.w / 2, y + e.h / 2 + 2, 9, 0, Math.PI * 2);
          g.moveTo(x + e.w / 2, y + e.h / 2 + 2); g.lineTo(x + e.w / 2, y + e.h / 2 - 4); g.moveTo(x + e.w / 2, y + e.h / 2 + 2); g.lineTo(x + e.w / 2 + 5, y + e.h / 2 + 2); g.stroke();
          break;
        }
        if (e.style === 'float') {   // openly loose: a banded block with an up-and-down mark
          g.fillStyle = pal.terrain; g.fillRect(x, y, e.w, e.h); g.strokeStyle = pal.band; g.lineWidth = 3; g.strokeRect(x + 3, y + 3, e.w - 6, e.h - 6);
          if (e.h > 60) { this.arrow(x + e.w / 2, y + e.h / 2 - 16, 'u', 9, pal.band); this.arrow(x + e.w / 2, y + e.h / 2 + 16, 'd', 9, pal.band); } break;
        }
        if (e.style === 'avalanche') {   // a churning wall of snow with a hard red front edge
          const right = e.d.dir !== 'left', front = right ? x + e.w : x, t = this.settings.reduceMotion ? 0 : room.time * 5, back = right ? Math.min(x, this.camX) - 12 : Math.max(x + e.w, this.camX + ROOM_W) + 12;
          const edge = (inset, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(back, y); for (let i = 0; i <= 16; i++) { const yy = y + e.h * i / 16, b = 10 * Math.sin(i * 1.7 + t) - 10 - inset; g.lineTo(front + (right ? b : -b), yy); } g.lineTo(back, y + e.h); g.closePath(); g.fill(); };
          edge(0, pal.hazard); edge(8, pal.snow || pal.goal);
          g.fillStyle = pal.bg2 || pal.bg; for (let i = 0; i < 9; i++) { const yy = y + 40 + (i * 97) % (e.h - 80), xx = front - (right ? 1 : -1) * (46 + (i * 53) % 110); g.beginPath(); g.arc(xx, yy, 12 + (i * 7) % 14, 0, 7); g.fill(); }
          break;
        }
        if (e.style === 'teeth') { this.teeth(x, y, e.w, e.h, e.d.dir || 'up', pal); break; }
        g.fillStyle = pal.terrain; this.solid(x, y, e.w, e.h); if (!e.d.plain) this.lip(e, x, y, e.w); break;
      }
      case 'block': {
        if (e.a <= 0.01) {
          if (e.outline) { g.strokeStyle = pal.edge; g.lineWidth = 2; g.setLineDash([6, 6]); g.globalAlpha = 0.55; g.strokeRect(x + 1, y + 1, e.w - 2, e.h - 2); g.setLineDash([]); g.globalAlpha = 1; }
          return;
        }
        if (e.style === 'box') { // hollow cardboard box: open front, room for one small runner
          g.globalAlpha = e.a; g.fillStyle = pal.hazardDark; g.fillRect(x, y, e.w, 6); g.fillRect(x, y, 6, e.h); g.fillRect(x + e.w - 6, y, 6, e.h);
          g.fillStyle = pal.hazard; g.fillRect(x - 6, y - 4, 22, 4); g.fillRect(x + e.w - 16, y - 4, 22, 4); g.globalAlpha = 1; break;
        }
        const hh = e.h * e.a; g.fillStyle = pal.terrain; g.fillRect(x, y + e.h - hh, e.w, hh); g.fillStyle = pal.edge; g.fillRect(x, y + e.h - hh, e.w, 4);
        if (e.style === 'fake') { // the honest tell: a painted wall has no seam where it meets the floor, and faint brush strokes
          g.fillStyle = pal.bg; g.globalAlpha = 0.16; for (let i = 10; i < e.h - 10; i += 18) g.fillRect(x + 8 + (i % 3) * 6, y + i, e.w - 24, 3); g.globalAlpha = 1;
        }
        break;
      }
      case 'conveyor': { // graphite belt with moving chevrons showing direction and speed (shape, not colour alone)
        g.fillStyle = pal.terrain; g.fillRect(x, y, e.w, e.h); g.fillStyle = pal.edge; g.fillRect(x, y, e.w, 4);
        const dir = Math.sign(e.belt) || 1, off = this.settings.reduceMotion ? 0 : ((e.scroll % 24) + 24) % 24;
        g.save(); g.beginPath(); g.rect(x, y, e.w, e.h); g.clip(); g.strokeStyle = e.boostT > 0 ? pal.hazard : pal.goal; g.lineWidth = 2; g.globalAlpha = 0.7;
        g.beginPath(); for (let i = -24; i < e.w + 24; i += 24) { const cx = x + i + off; g.moveTo(cx - 4 * dir, y + 8); g.lineTo(cx + 3 * dir, y + 12); g.lineTo(cx - 4 * dir, y + 16); } g.stroke(); g.restore();
        g.fillStyle = pal.edge; g.beginPath(); g.arc(x + 8, y + e.h / 2, 6, 0, Math.PI * 2); g.arc(x + e.w - 8, y + e.h / 2, 6, 0, Math.PI * 2); g.fill(); break;
      }
      case 'crate': {
        g.fillStyle = pal.hazardDark; g.fillRect(x, y, e.w, e.h); g.fillStyle = pal.hazard; g.fillRect(x + 4, y + 4, e.w - 8, e.h - 8);
        g.strokeStyle = pal.hazardDark; g.lineWidth = 4; g.beginPath(); g.moveTo(x + 6, y + 6); g.lineTo(x + e.w - 6, y + e.h - 6); g.moveTo(x + e.w - 6, y + 6); g.lineTo(x + 6, y + e.h - 6); g.stroke();
        g.fillStyle = pal.terrain; g.fillRect(x, y, e.w, 4); break;
      }
      case 'cylinder': { // dispenser housing above the release point + the rolling drum
        g.fillStyle = pal.terrain; g.fillRect(e.hx - 6, e.hy - 26, e.w + 12, 22); g.fillStyle = e.warning && (Math.floor(room.time * 10) % 2 === 0 || this.settings.reduceMotion) ? pal.hazard : pal.edge; g.fillRect(e.hx + 4, e.hy - 12, e.w - 8, 6);
        if (!e.live) break;
        g.save(); g.translate(x + e.w / 2, y + e.h / 2); g.rotate(e.rot); g.fillStyle = pal.hazard; g.beginPath(); g.arc(0, 0, e.w / 2, 0, Math.PI * 2); g.fill();
        g.fillStyle = pal.hazardDark; g.fillRect(-e.w / 2 + 3, -3, e.w - 6, 6); g.fillRect(-3, -e.w / 2 + 3, 6, e.w - 6); g.restore(); break;
      }
      case 'ratchet': {
        g.save(); g.translate(e.ax, e.ay); g.rotate(e.ang);
        g.fillStyle = e.harmless ? pal.terrain : pal.hazard; g.fillRect(0, -e.thick / 2, e.len, e.thick);
        if (!e.harmless) { g.fillStyle = pal.hazardDark; for (let i = 16; i < e.len; i += 20) g.fillRect(i, -e.thick / 2, 8, e.thick); }
        g.restore();
        g.fillStyle = pal.terrain; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + e.ang; g.rect(e.ax + Math.cos(a) * 14 - 4, e.ay + Math.sin(a) * 14 - 4, 8, 8); } g.fill();
        g.beginPath(); g.arc(e.ax, e.ay, 13, 0, Math.PI * 2); g.fill(); g.fillStyle = pal.goal; g.beginPath(); g.arc(e.ax, e.ay, 4, 0, Math.PI * 2); g.fill();
        // notch counter: pips under the hub
        g.fillStyle = pal.band; for (let i = 0; i < Math.min(e.notchN, 6); i++) g.fillRect(e.ax - 18 + i * 7, e.ay + 22, 5, 5); break;
      }
      case 'weight': {
        g.fillStyle = pal.edge; g.fillRect(x + e.w / 2 - 1, 80, 2, y - 80); // cable to the ceiling pulley
        g.fillStyle = pal.terrain; g.fillRect(x, y, e.w, e.h); g.fillStyle = e.k > 0.02 && e.leader || e.k < -0.02 && !e.leader ? pal.hazard : pal.band; g.fillRect(x, y, e.w, 4);
        g.beginPath(); g.fillStyle = pal.edge; g.arc(x + e.w / 2, 86, 7, 0, Math.PI * 2); g.fill(); break;
      }
      case 'sign': {
        const cx = e.x + 20, top = e.y; g.fillStyle = pal.edge; g.fillRect(cx - 2, top + 20, 4, 40);
        const sx = e.spin > 0 && !this.settings.reduceMotion ? Math.cos(e.spin * Math.PI) : 1;
        g.save(); g.translate(cx, top + 14); g.scale(Math.abs(sx) < 0.08 ? 0.08 : Math.abs(sx), 1);
        g.fillStyle = pal.goal; g.fillRect(-20, -14, 40, 28); g.strokeStyle = pal.terrain; g.lineWidth = 2; g.strokeRect(-20, -14, 40, 28);
        g.fillStyle = pal.terrain; g.strokeStyle = pal.terrain; g.lineWidth = 4; g.lineCap = 'round';
        if (e.kind === 'arrow') { const r = { right: 0, down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2 }[e.dir] || 0; g.rotate(r);
          g.beginPath(); g.moveTo(-11, 0); g.lineTo(6, 0); g.stroke(); g.beginPath(); g.moveTo(12, 0); g.lineTo(3, -8); g.lineTo(3, 8); g.closePath(); g.fill(); }
        else if (e.kind === 'check') { g.strokeStyle = pal.band; g.beginPath(); g.moveTo(-9, 1); g.lineTo(-3, 7); g.lineTo(10, -7); g.stroke(); }
        else if (e.kind === 'cross') { g.strokeStyle = pal.hazard; g.beginPath(); g.moveTo(-8, -7); g.lineTo(8, 7); g.moveTo(8, -7); g.lineTo(-8, 7); g.stroke(); }
        else if (e.kind === 'warn') { g.fillStyle = pal.hazard; g.beginPath(); g.moveTo(0, -10); g.lineTo(11, 9); g.lineTo(-11, 9); g.closePath(); g.fill(); g.fillStyle = pal.goal; g.fillRect(-1.5, -3, 3, 7); g.fillRect(-1.5, 6, 3, 2); }
        else if (e.kind === 'lamp' || e.kind === 'lampOn') { g.fillStyle = e.kind === 'lampOn' ? pal.band : pal.bg2; g.beginPath(); g.arc(0, -1, 8, 0, Math.PI * 2); g.fill(); g.fillStyle = pal.terrain; g.fillRect(-4, 7, 8, 3); }
        g.lineCap = 'butt'; g.restore(); break;
      }
      case 'gate': {
        const h = e.h * (1 - e.k); g.fillStyle = pal.edge; g.fillRect(x - 4, y - 6, e.w + 8, 6);
        if (h > 1) { g.fillStyle = pal.terrain; g.fillRect(x, y, e.w, h); g.fillStyle = pal.band; for (let yy = y + 12; yy < y + h - 6; yy += 24) g.fillRect(x + 4, yy, e.w - 8, 4); }
        break;
      }
      case 'lever': {
        const hang = e.h > 40; // hanging switch: a cord from above, toggled by touching it mid-air
        if (hang) { g.fillStyle = pal.edge; g.fillRect(x + e.w / 2 - 1, y, 2, e.h - 18); }
        const by = hang ? y + e.h - 18 : y + e.h - 8;
        g.fillStyle = pal.terrain; g.fillRect(x, by, e.w, hang ? 18 : 8);
        const ang = (-0.6 + e.k * 1.2); g.save(); g.translate(x + e.w / 2, by + (hang ? 9 : 0)); g.rotate(ang);
        g.fillStyle = pal.edge; g.fillRect(-2, -20, 4, 20); g.fillStyle = e.on ? pal.band : pal.hazard; g.fillRect(-5, -26, 10, 8); g.restore(); break;
      }
      case 'phase': {
        const room2 = room; const mine = room2.phase === e.group;
        if (e.a > 0.02) { g.globalAlpha = e.a; g.fillStyle = pal.terrain; g.fillRect(x, y, e.w, e.h); g.fillStyle = e.group === 'a' ? pal.band : pal.hazard; g.fillRect(x, y, e.w, 4); g.globalAlpha = 1; }
        if (!mine || e.a < 0.98) { g.strokeStyle = e.group === 'a' ? pal.band : pal.hazard; g.lineWidth = 2; g.setLineDash([5, 5]); g.strokeRect(x + 1, y + 1, e.w - 2, e.h - 2); g.setLineDash([]); }
        break;
      }
      case 'fold': {
        for (let i = 0; i < e.count; i++) {
          const sg = e.seg[i], sx = e.x + i * e.segW;
          if (sg.t < 0) { g.fillStyle = pal.terrain; g.fillRect(sx + 1, e.y, e.segW - 2, e.h); g.fillStyle = pal.edge; g.fillRect(sx + 1, e.y, e.segW - 2, 4); continue; }
          if (sg.t < e.warn) { const j = this.settings.reduceMotion ? 0 : Math.sin(sg.t * 80) * 1.5; g.fillStyle = pal.terrain; g.fillRect(sx + 1, e.y + j, e.segW - 2, e.h); g.fillStyle = pal.hazard; g.fillRect(sx + 1, e.y, e.segW - 2, 3); continue; }
          const k = Math.min(1, (sg.t - e.warn) / 0.35); if (k >= 1) continue;
          g.save(); g.translate(sx + 1, e.y); g.rotate(k * Math.PI / 2); g.globalAlpha = 1 - k * 0.6;
          g.fillStyle = pal.terrain; g.fillRect(0, 0, e.segW - 2, e.h); g.restore(); g.globalAlpha = 1;
        }
        // hinge pins
        g.fillStyle = pal.edge; for (let i = 0; i <= e.count; i++) if (i === e.count || e.seg[i].t < e.warn) g.fillRect(e.x + i * e.segW - 1, e.y + e.h - 5, 2, 5);
        break;
      }
      case 'trapdoor': {
        const k = e.openK; g.fillStyle = pal.terrain;
        if (k <= 0) { g.fillRect(x, y, e.w, e.h); g.fillStyle = pal.edge; g.fillRect(x, y, e.w, 4); g.fillStyle = pal.bg; g.globalAlpha = 0.35; g.fillRect(x + e.w / 2 - 1, y + 4, 2, e.h - 4); g.globalAlpha = 1; break; }
        const half = e.w / 2;
        g.save(); g.translate(x, y); g.rotate(k * Math.PI / 2); g.fillRect(0, 0, half, e.h); g.restore();
        g.save(); g.translate(x + e.w, y); g.rotate(-k * Math.PI / 2); g.fillRect(-half, 0, half, e.h); g.restore();
        break;
      }
      case 'spring': {
        if (e.a <= 0.02) return; g.globalAlpha = e.a;
        const c = e.squash * 6; g.fillStyle = pal.terrain; g.fillRect(x, y + 10, e.w, 4);
        g.strokeStyle = pal.hazard; g.lineWidth = 3; g.beginPath();
        for (let i = 0; i < 4; i++) { const yy = y + 10 - (i + 1) * (8 - c) / 4 * 1.2; g.moveTo(x + 6, yy); g.lineTo(x + e.w - 6, yy); }
        g.stroke(); g.fillStyle = pal.hazard; g.fillRect(x + 2, y - 1 + c, e.w - 4, 5); g.globalAlpha = 1; break;
      }
      case 'roller': {
        if (e.gone || (e.d.sneak && !e.live)) return;
        if (e.d.snow) { // snowball: white, with a red rim because it is deadly
          g.save(); g.translate(x + e.w / 2, y + e.h / 2); g.rotate(e.rot); g.fillStyle = pal.hazard; g.beginPath(); g.arc(0, 0, e.w / 2, 0, 7); g.fill(); g.fillStyle = pal.snow || pal.goal; g.beginPath(); g.arc(0, 0, e.w / 2 - 4, 0, 7); g.fill();
          g.fillStyle = pal.hazard; g.fillRect(-e.w / 4, -e.w / 6, e.w / 5, 3); g.fillRect(e.w / 12, e.w / 8, e.w / 5, 3); g.restore(); break;
        }
        g.save(); g.translate(x + e.w / 2, y + e.h / 2); g.rotate(e.rot);
        g.fillStyle = pal.hazard; g.fillRect(-e.w / 2, -e.h / 2, e.w, e.h);
        g.fillStyle = pal.hazardDark; g.fillRect(-e.w / 2, -3, e.w, 6); g.fillRect(-3, -e.h / 2, 6, e.h); g.restore(); break;
      }
      case 'pivot': {
        const jit = e.phase === 'windup' && !this.settings.reduceMotion ? Math.sin(e.t * 70) * 0.08 : 0;
        const ang = e.ang + jit;
        g.save(); g.translate(e.ax, e.ay); g.rotate(ang);
        g.fillStyle = e.harmless ? pal.terrain : pal.hazard; g.fillRect(0, -e.thick / 2, e.len, e.thick);
        if (!e.harmless) { g.fillStyle = pal.hazardDark; for (let i = 14; i < e.len; i += 20) g.fillRect(i, -e.thick / 2, 8, e.thick); }
        g.restore();
        g.fillStyle = e.harmless ? pal.edge : pal.hazard; g.fillRect(e.ax - 11, e.ay - 11, 22, 22);
        g.fillStyle = pal.terrain; g.fillRect(e.ax - 4, e.ay - 4, 8, 8);
        break;
      }
      case 'piston': {
        g.fillStyle = pal.hazard; g.fillRect(x, y, e.w, e.h);
        g.fillStyle = pal.hazardDark; for (let yy = y + e.h - 16; yy > 80 - 40; yy -= 28) g.fillRect(x, yy, e.w, 10);
        g.fillStyle = pal.hazardDark; g.fillRect(x - 4, y + e.h - 8, e.w + 8, 8);
        if (e.warn) { const on = this.settings.reduceMotion || Math.floor(room.time * 12) % 2 === 0; if (on) { g.fillStyle = pal.goal; g.fillRect(x - 4, y + e.h - 6, e.w + 8, 3); } } // windup tell
        if (e.jam > 0) { g.fillStyle = pal.band; g.fillRect(x - 6, y + e.h - 14, e.w + 12, 5); } // jammed: a teal brace
        break;
      }
      case 'plate': {
        const d = e.press * 4; g.fillStyle = e.lit ? pal.band : pal.hazard; g.fillRect(x + 2, y + d, e.w - 4, e.h - d);
        if (e.n) { g.fillStyle = pal.goal; for (let i = 0; i < e.n; i++) g.fillRect(x + e.w / 2 - (e.n * 6 - 2) / 2 + i * 6, y - 10, 4, 4); }
        break;
      }
      case 'friend': {
        const k = e.calm, sp = 14 * (1 - k);
        g.fillStyle = k >= 1 ? pal.terrain : pal.hazardDark; g.fillRect(x, y, e.w, e.h);
        if (k >= 1) { g.fillStyle = pal.edge; g.fillRect(x, y, e.w, 4); }
        if (sp > 0.5) {
          g.fillStyle = pal.hazard; g.beginPath();
          for (let i = 0; i < e.w; i += 20) { g.moveTo(x + i, y); g.lineTo(x + i + 10, y - sp); g.lineTo(x + i + 20, y); g.moveTo(x + i, y + e.h); g.lineTo(x + i + 10, y + e.h + sp); g.lineTo(x + i + 20, y + e.h); }
          for (let j = 0; j < e.h; j += 20) { g.moveTo(x, y + j); g.lineTo(x - sp, y + j + 10); g.lineTo(x, y + j + 20); g.moveTo(x + e.w, y + j); g.lineTo(x + e.w + sp, y + j + 10); g.lineTo(x + e.w, y + j + 20); }
          g.fill();
        }
        // a calm meter: two visor slits that relax into one
        g.fillStyle = pal.goal; const vy = y + e.h * 0.4;
        g.fillRect(x + e.w / 2 - 34, vy - 3 + k * 3, 24, 6 - k * 3); g.fillRect(x + e.w / 2 + 10, vy - 3 + k * 3, 24, 6 - k * 3);
        break;
      }
      case 'ice': {
        if (e.k <= 0.04) return;
        if (!e.melts) { g.fillStyle = pal.terrain; this.solid(x, y, e.w, e.h); this.lip(e, x, y, e.w); break; }
        g.fillStyle = pal.ice || pal.edge; g.fillRect(x, y, e.w, e.h); g.fillStyle = pal.terrain; g.globalAlpha = 0.35; g.fillRect(x, y, 4, e.h); g.fillRect(x + e.w - 4, y, 4, e.h); g.globalAlpha = 1;
        g.fillStyle = pal.goal; g.fillRect(x + 4, y + 3, e.w - 8, 3); for (let q = 18; q < e.h - 24; q += 56) g.fillRect(x + 12 + (q % 3) * 6, y + q, 4, 20);
        if (e.k < 1 && e.goal === 0) { g.fillStyle = pal.ice || pal.edge; for (let i = 8; i < e.w; i += 22) g.fillRect(x + i, y + e.h, 3, 6 + ((room.time * 40 + i * 7) % 14)); }
        break;
      }
      case 'wind': { // streaks show where a gust blows and which way
        if (!e.on) return; const s = Math.sign(e.force); g.fillStyle = pal.edge; g.globalAlpha = 0.45;
        for (let i = 0; i < 14; i++) { const len = 26 + (i * 17) % 34, yy = Math.max(e.y, 80) + 24 + (i * 83) % (560 - Math.max(e.y, 80) - 40), sp = this.settings.reduceMotion ? 0 : e.flow * 3; const xx = e.x + ((((i * 131) + sp) % e.w) + e.w) % e.w; g.fillRect(xx, yy, Math.min(len, e.x + e.w - xx), 2); if (len > 40) g.fillRect(xx + (s > 0 ? 6 : 0), yy + 6, Math.min(len / 2, Math.max(0, e.x + e.w - xx - 6)), 2); }
        g.globalAlpha = 1; break;
      }
      case 'icicle': {
        if (e.gone) return; g.fillStyle = pal.hazard; g.beginPath(); g.moveTo(x, y); g.lineTo(x + e.w, y); g.lineTo(x + e.w / 2, y + e.h); g.closePath(); g.fill();
        g.fillStyle = pal.snow || pal.goal; g.globalAlpha = 0.75; g.beginPath(); g.moveTo(x + 5, y); g.lineTo(x + 10, y); g.lineTo(x + e.w / 2 - 1, y + e.h * 0.7); g.closePath(); g.fill(); g.globalAlpha = 1; break;
      }
      case 'field': break;   // drawn first, see draw()
      case 'flip': {
        if (e.hidden) return; const cx = x + e.w / 2, to = e.to === 'flip' ? (room.base === 'u' ? 'd' : 'u') : e.to, t = this.settings.reduceMotion ? 0 : room.time * 60;
        g.fillStyle = pal.band; g.globalAlpha = 0.25; g.fillRect(x - 4, y, e.w + 8, e.h); g.globalAlpha = 1; g.fillRect(cx - 2, y, 4, e.h);
        for (let q = 0; q < e.h; q += 80) { const s = to === 'u' ? -1 : 1, yy = y + ((q + s * t) % e.h + e.h) % e.h; if (yy > y + 14 && yy < y + e.h - 14) this.arrow(cx, yy, to, 11, pal.band); }
        break;
      }
      case 'orbit': {
        g.strokeStyle = pal.edge; g.globalAlpha = 0.35; g.lineWidth = 2; g.beginPath(); g.arc(e.d.cx, e.d.cy, e.d.r, 0, 7); g.stroke(); g.globalAlpha = 1;
        g.fillStyle = pal.edge; g.beginPath(); g.arc(e.d.cx, e.d.cy, 9, 0, 7); g.fill(); g.fillStyle = pal.terrain; g.fillRect(x, y, e.w, e.h); g.fillStyle = pal.band; g.fillRect(x, y, e.w, 4); break;
      }
      case 'core': {
        const cx = x + e.w / 2, cy = y + e.h / 2, t = this.settings.reduceMotion ? 0 : room.time * (e.calm ? 0.8 : 5), col = e.calm ? pal.band : pal.hazard;
        g.fillStyle = pal.terrain; g.beginPath(); g.arc(cx, cy, e.w / 2, 0, 7); g.fill(); g.strokeStyle = col; g.lineWidth = 4;
        for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(cx, cy, e.w / 2 - 9 - i * 9, t * (i % 2 ? -1 : 1) + i, t * (i % 2 ? -1 : 1) + i + (e.calm ? 5 : 2.6)); g.stroke(); }
        g.fillStyle = col; g.beginPath(); g.arc(cx, cy, 7, 0, 7); g.fill(); break;
      }
      case 'exit': if (e.d.flip) { g.save(); g.translate(0, 2 * y + e.h); g.scale(1, -1); this.gate(e, room, pal); g.restore(); } else this.gate(e, room, pal); break;
      case 'secret': {   // a small recess with a dashed frame and a diamond over it: findable, never required
        g.fillStyle = pal.bg2 || pal.bg; g.fillRect(e.x, e.y, e.w, e.h);
        g.strokeStyle = pal.edge; g.lineWidth = 2; g.setLineDash([5, 4]); g.strokeRect(e.x + 1, e.y + 1, e.w - 2, e.h - 2); g.setLineDash([]);
        const bob = this.settings.reduceMotion ? 0 : Math.sin(room.time * 3) * 2;
        g.fillStyle = pal.band; g.save(); g.translate(e.x + e.w / 2, (e.y < 100 ? e.y + e.h + 10 : e.y - 10) + bob); g.rotate(Math.PI / 4); g.fillRect(-4, -4, 8, 8); g.restore(); break;
      }
      case 'checkpoint': {
        g.fillStyle = pal.terrain; g.fillRect(e.x + 8, e.y, 4, e.h);
        g.fillStyle = e.on ? pal.band : pal.edge; g.beginPath(); g.moveTo(e.x + 12, e.y); g.lineTo(e.x + 30, e.y + 8); g.lineTo(e.x + 12, e.y + 16); g.fill(); break;
      }
      case 'mark': {
        if (e.kind === 'pause') { g.fillStyle = pal.hazard; g.fillRect(e.x + 10, e.y - 3, 7, 3); g.fillRect(e.x + 23, e.y - 3, 7, 3); g.fillRect(e.x + 10, e.y + 4, 7, 14); g.fillRect(e.x + 23, e.y + 4, 7, 14); }
        if (e.kind === 'edge') { g.fillStyle = pal.edge; for (let i = 0; i < e.w; i += 10) g.fillRect(e.x + i, e.y + 6, 5, 6); }
        if (e.kind === 'scan') { g.fillStyle = pal.band; g.globalAlpha = 0.5 + 0.3 * Math.sin(room.time * 4); for (let i = 0; i < e.w; i += 12) g.fillRect(e.x + i, e.y - 6, 6, 6); g.globalAlpha = 1; }
        if (e.kind === 'yield') { g.fillStyle = pal.goal; g.strokeStyle = pal.hazard; g.lineWidth = 3; g.beginPath(); g.moveTo(e.x + 2, e.y - 26); g.lineTo(e.x + 38, e.y - 26); g.lineTo(e.x + 20, e.y - 4); g.closePath(); g.fill(); g.stroke(); }
        break;
      }
    }
  }

  // a strip of spikes pointing up, down, left or right (used by moving spike walls)
  teeth(x, y, w, h, dir, pal) {
    const g = this.g, v = dir === 'up' || dir === 'down', n = Math.max(1, Math.round((v ? w : h) / 20)), s = (v ? w : h) / n;
    g.fillStyle = pal.hazard; g.beginPath();
    for (let i = 0; i < n; i++) {
      if (dir === 'up') { g.moveTo(x + i * s, y + h); g.lineTo(x + (i + 0.5) * s, y); g.lineTo(x + (i + 1) * s, y + h); }
      if (dir === 'down') { g.moveTo(x + i * s, y); g.lineTo(x + (i + 0.5) * s, y + h); g.lineTo(x + (i + 1) * s, y); }
      if (dir === 'right') { g.moveTo(x, y + i * s); g.lineTo(x + w, y + (i + 0.5) * s); g.lineTo(x, y + (i + 1) * s); }
      if (dir === 'left') { g.moveTo(x + w, y + i * s); g.lineTo(x, y + (i + 0.5) * s); g.lineTo(x + w, y + (i + 1) * s); }
    }
    g.fill();
  }

  // Original exit: chamfered gate with a scrolling activation band. Locked = bars + no band.
  arrow(x, y, to, s, color) {
    const g = this.g, [dx, dy] = DOWN[to] || DOWN.d; g.fillStyle = color; g.beginPath();
    g.moveTo(x + dx * s, y + dy * s); g.lineTo(x - dx * s * 0.5 - dy * s * 0.8, y - dy * s * 0.5 + dx * s * 0.8); g.lineTo(x - dx * s * 0.5 + dy * s * 0.8, y - dy * s * 0.5 - dx * s * 0.8); g.closePath(); g.fill();
  }
  field(e, room, pal) {
    const g = this.g, to = e.dir || room.base, [dx, dy] = DOWN[to], t = this.settings.reduceMotion ? 0 : room.time * 50 * e.scale, light = e.scale < 1, heavy = e.scale > 1;
    g.save(); g.fillStyle = pal.band; g.globalAlpha = heavy ? 0.26 : 0.14; g.fillRect(e.x, e.y, e.w, e.h);
    g.globalAlpha = 0.8; g.strokeStyle = pal.band; g.lineWidth = 2; g.setLineDash([10, 8]); g.strokeRect(e.x + 1, e.y + 1, e.w - 2, e.h - 2); g.setLineDash([]);
    g.beginPath(); g.rect(e.x, e.y, e.w, e.h); g.clip(); g.globalAlpha = 0.5;
    const n = heavy ? 60 : 90, wrap = (v, m) => ((v % m) + m) % m, W = Math.ceil(e.w / n) * n, H = Math.ceil(e.h / n) * n;
    for (let a = n / 2; a < W; a += n) for (let b = n / 2; b < H; b += n) { const xx = e.x + wrap(a + dx * t, W), yy = e.y + wrap(b + dy * t, H);
      if (light) { g.strokeStyle = pal.band; g.beginPath(); g.arc(xx, yy, 6, 0, 7); g.stroke(); } else this.arrow(xx, yy, to, heavy ? 10 : 8, pal.band); }
    g.restore();
  }
  gate(e, room, pal) {
    const g = this.g, x = e.x, y = e.y, w = e.w, c = 10;
    if (e.decoy && e.real && e.flat > 0 && e.flat >= 1) return;
    if (e.decoy && !(e.real && !e.folded)) { // flat cardboard stand-in: no inner depth, a prop foot, folds flat when touched
      const k = e.flat; if (k >= 1) { g.fillStyle = pal.hazardDark; g.fillRect(x - 6, y + e.h - 4, w + 12, 4); return; }
      g.save(); g.translate(x, y + e.h); g.scale(1, 1 - k);
      g.fillStyle = pal.edge; g.beginPath(); g.moveTo(c, -e.h); g.lineTo(w - c, -e.h); g.lineTo(w, -e.h + c); g.lineTo(w, 0); g.lineTo(0, 0); g.lineTo(0, -e.h + c); g.closePath(); g.fill();
      g.fillStyle = pal.bg2; g.fillRect(6, -e.h + 6, w - 12, e.h - 6); g.fillStyle = pal.band; g.globalAlpha = 0.55; g.fillRect(6, -e.h + 22, w - 12, 4); g.globalAlpha = 1;
      g.fillStyle = pal.hazardDark; g.fillRect(w - 2, -18, 10, 3); g.restore(); return;
    }
    const h = e.h;
    g.fillStyle = pal.terrain;
    g.beginPath(); g.moveTo(x + c, y); g.lineTo(x + w - c, y); g.lineTo(x + w, y + c); g.lineTo(x + w, y + h); g.lineTo(x, y + h); g.lineTo(x, y + c); g.closePath(); g.fill();
    const ix = x + 6, iy = y + 6, iw = w - 12, ih = h - 6, ic = 6;
    g.fillStyle = pal.goal;
    g.beginPath(); g.moveTo(ix + ic, iy); g.lineTo(ix + iw - ic, iy); g.lineTo(ix + iw, iy + ic); g.lineTo(ix + iw, iy + ih); g.lineTo(ix, iy + ih); g.lineTo(ix, iy + ic); g.closePath(); g.fill();
    if (e.locked) {
      g.fillStyle = pal.terrain; for (let i = 1; i < 4; i++) g.fillRect(ix + (iw / 4) * i - 2, iy, 4, ih);
      g.fillRect(ix, iy + ih / 2 - 2, iw, 4);
    } else {
      const t = room.time * (this.settings.reduceMotion ? 0 : 1);
      g.fillStyle = pal.band; const by = iy + 6 + ((t * 26) % (ih - 12));
      g.fillRect(ix, by, iw, 4); g.globalAlpha = 0.35; g.fillRect(ix, iy + ih - 6, iw, 6); g.globalAlpha = 1;
    }
  }
}

// ------------------------------------------------------------------ avatar drawing (shared with the cosmetics preview)
export const CONFETTI = ['#f2802a', '#22a99a', '#f2c14e', '#e0607e', '#5aa7d6'];
const lum = hex => { const n = parseInt(hex.slice(1), 16); return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255; };
export function skinColor(skin, pal) { return { body: skin?.body || pal.ink, visor: skin?.visor || pal.hazard }; }

// Draws at the origin = bottom centre of the 18 x 24 footprint, facing right. o: { sq, grounded, step, win }
export function drawAvatar(g, skin, pal, o = {}) {
  const { body, visor } = skinColor(skin, pal);
  const sq = o.sq ?? 1, W = PHYS.w, H = PHYS.h, hw = (W / 2) * (1 / Math.sqrt(sq)), bh = (H - 5) * sq;
  const top = -4 - bh, shape = skin?.shape, r = shape === 'box' ? 1 : shape === 'round' ? 9 : 5;
  // feet
  g.fillStyle = body;
  const step = o.step || 0;
  if (o.grounded !== false) { g.fillRect(-hw + 1 + step, -4, 6, 4); g.fillRect(hw - 7 - step, -4, 6, 4); }
  else { g.fillRect(-hw + 2, -5, 5, 4); g.fillRect(hw - 6, -7, 5, 4); }
  // top accent behind the body
  if (skin?.top === 'fin') { g.fillStyle = visor; g.beginPath(); g.moveTo(-hw + 3, top + 2); g.lineTo(-hw + 1, top - 6); g.lineTo(2, top + 1); g.fill(); }
  // body outline path
  const path = () => {
    g.beginPath();
    if (shape === 'peak') { g.moveTo(-hw, -4); g.lineTo(-hw + 2, top + 5); g.lineTo(0, top - 1); g.lineTo(hw - 2, top + 5); g.lineTo(hw, -4); }
    else if (shape === 'notch') { g.moveTo(-hw, -4); g.lineTo(-hw + 2, top + 3); g.lineTo(-hw + 5, top + 3); g.lineTo(-hw + 5, top); g.lineTo(hw - 5, top); g.lineTo(hw - 5, top + 3); g.lineTo(hw - 2, top + 3); g.lineTo(hw, -4); }
    else { g.moveTo(-hw, -4); g.lineTo(-hw + 2, top + r); g.quadraticCurveTo(-hw + 2, top, -hw + 2 + r, top); g.lineTo(hw - 2 - r, top); g.quadraticCurveTo(hw - 2, top, hw - 2, top + r); g.lineTo(hw, -4); }
    g.closePath();
  };
  path(); g.fillStyle = body; g.fill();
  // pattern / material, clipped to the body
  if (skin?.pat || skin?.mat) { g.save(); path(); g.clip(); bodyPattern(g, skin, hw, top, bh); g.restore(); }
  if (lum(body) > 0.62) { path(); g.strokeStyle = pal.ink; g.lineWidth = 1.2; g.stroke(); }
  if (skin?.mat === 'chalk') { path(); g.strokeStyle = '#f4f1e8'; g.lineWidth = 1; g.stroke(); }
  // face
  const vy = top + bh * 0.28, face = skin?.face;
  g.fillStyle = visor; g.strokeStyle = visor; g.lineWidth = 1.5;
  if (o.win && !face) { g.fillRect(-hw + 5, vy - 1, hw * 2 - 6, 6); }
  else if (!face) g.fillRect(-hw + 6, vy, hw * 2 - 7, 4);
  else if (face === 'wide') g.fillRect(-hw + 3, vy - 1, hw * 2 - 4, 6);
  else if (face === 'eyes') { g.fillRect(-1, vy, 3, 4); g.fillRect(4, vy, 3, 4); }
  else if (face === 'wink') { g.fillRect(-1, vy + 1.5, 3, 1.5); g.fillRect(4, vy, 3, 4); }
  else if (face === 'happy') { for (const ex of [0.5, 5.5]) { g.beginPath(); g.moveTo(ex - 2, vy + 3); g.lineTo(ex, vy + 0.5); g.lineTo(ex + 2, vy + 3); g.stroke(); } }
  else if (face === 'sleepy') { g.fillRect(-1, vy + 2, 3, 1.5); g.fillRect(4, vy + 2, 3, 1.5); }
  else if (face === 'shades') { g.fillRect(-hw + 4, vy - 0.5, hw * 2 - 5, 5); g.fillStyle = '#ffffff'; g.fillRect(hw - 5, vy + 0.5, 2, 1.5); }
  else if (face === 'oo') { for (const ex of [0.5, 5.5]) { g.beginPath(); g.arc(ex, vy + 2, 2, 0, 7); g.fill(); } g.fillStyle = body; for (const ex of [0.5, 5.5]) g.fillRect(ex - 0.6, vy + 1.4, 1.2, 1.2); }
  else if (face === 'brow') { g.fillRect(-1, vy + 1, 3, 3); g.fillRect(4, vy + 1, 3, 3); g.beginPath(); g.moveTo(-2, vy - 2); g.lineTo(2, vy - 0.5); g.moveTo(8, vy - 2); g.lineTo(4, vy - 0.5); g.stroke(); }
  // top accents in front
  g.fillStyle = visor;
  if (skin?.top === 'antenna') { g.fillStyle = body; g.fillRect(-0.75, top - 6, 1.5, 6); g.fillStyle = visor; g.beginPath(); g.arc(0, top - 7, 2.2, 0, 7); g.fill(); }
  else if (skin?.top === 'ears') { for (const s of [-1, 1]) { g.fillStyle = body; g.beginPath(); g.arc(s * (hw - 4), top + 1, 3.6, 0, 7); g.fill(); g.fillStyle = visor; g.beginPath(); g.arc(s * (hw - 4), top + 1, 1.6, 0, 7); g.fill(); } }
  else if (skin?.top === 'crest') { for (let i = 0; i < 3; i++) g.fillRect(-4 + i * 3, top - 3 + (i % 2), 2, 3); }
}

function bodyPattern(g, skin, hw, top, bh) {
  const c = skin.patc || '#ffffff', x0 = -hw, x1 = hw, y0 = top, y1 = -4, w = x1 - x0;
  g.fillStyle = c; g.strokeStyle = c;
  switch (skin.pat || skin.mat) {
    case 'stripes': for (let x = x0; x < x1; x += 6) g.fillRect(x, y0, 3, bh); break;
    case 'pin': for (let x = x0 + 2; x < x1; x += 4) g.fillRect(x, y0, 0.8, bh); break;
    case 'dots': for (let y = y0 + 3; y < y1; y += 5) for (let x = x0 + 2 + ((y / 5) % 2) * 2.5; x < x1; x += 5) { g.beginPath(); g.arc(x, y, 1.2, 0, 7); g.fill(); } break;
    case 'check': for (let y = y0; y < y1; y += 4) for (let x = x0; x < x1; x += 4) if (((x - x0) / 4 + (y - y0) / 4) % 2 < 1) g.fillRect(x, y, 4, 4); break;
    case 'half': g.fillRect(x0, y0, w / 2, bh); break;
    case 'chev': g.lineWidth = 1.5; for (let y = y0 + 8; y < y1 + 6; y += 6) { g.beginPath(); g.moveTo(x0, y); g.lineTo(0, y - 4); g.lineTo(x1, y); g.stroke(); } break;
    case 'band': g.fillRect(-2.5, y0, 5, bh); break;
    case 'speck': case 'stone': { const cs = skin.mat === 'stone' ? ['#8a857f', '#57534f'] : [c]; let n = 7; for (let i = 0; i < 18; i++) { n = (n * 37 + 11) % 97; g.fillStyle = cs[i % cs.length]; g.fillRect(x0 + (n % w), y0 + ((n * 7) % bh), 1.6, 1.6); } break; }
    case 'steps': g.fillRect(x0, y0 + bh * 0.66, w, bh); g.fillRect(x0, y0 + bh * 0.45, w * 0.5, bh); break;
    case 'plaid': g.globalAlpha *= 0.6; for (let x = x0 + 2; x < x1; x += 6) g.fillRect(x, y0, 2, bh); for (let y = y0 + 3; y < y1; y += 6) g.fillRect(x0, y, w, 2); g.globalAlpha /= 0.6; break;
    case 'paper': g.fillStyle = '#d9cfb8'; g.beginPath(); g.moveTo(x1, y0); g.lineTo(x1, y0 + 6); g.lineTo(x1 - 6, y0); g.fill(); g.strokeStyle = '#d9cfb8'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(x0, y0 + bh * 0.6); g.lineTo(x1, y0 + bh * 0.5); g.stroke(); break;
    case 'metal': g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(x0 + 3, y0, 2.5, bh); g.fillStyle = '#4b535b'; for (const x of [x0 + 3, x1 - 4]) g.fillRect(x, y1 - 4, 1.6, 1.6); break;
    case 'wood': g.strokeStyle = '#6b4226'; g.lineWidth = 0.9; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(x0, y0 + 6 + i * 5); g.quadraticCurveTo(0, y0 + 3 + i * 5, x1, y0 + 7 + i * 5); g.stroke(); } break;
    case 'chalk': g.strokeStyle = 'rgba(244,241,232,.45)'; g.lineWidth = 0.7; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(x0 + 2, y1 - 3 - i * 4); g.lineTo(x1 - 3, y1 - 5 - i * 4); g.stroke(); } break;
    case 'clay': g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(x0, y0, w, bh * 0.35); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(x0, y1 - 4, w, 4); break;
    case 'marble': g.strokeStyle = '#a9a39b'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(x0, y0 + 4); g.quadraticCurveTo(0, y0 + 10, x1 - 2, y0 + 6); g.moveTo(x0 + 4, y1); g.quadraticCurveTo(2, y0 + 12, x1, y0 + 14); g.stroke(); break;
    case 'gold': g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.moveTo(x0 + 2, y1); g.lineTo(x0 + 6, y1); g.lineTo(x1 - 2, y0 + 2); g.lineTo(x1 - 6, y0); g.fill(); g.fillStyle = 'rgba(120,80,0,.25)'; g.fillRect(x0, y1 - 4, w, 4); break;
  }
}
