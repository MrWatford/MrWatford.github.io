// The penalty shootout. No drawing here. It is a Match with its own turns, so the scoreboard, pause and sound all work the same.
// The shooter picks a height and lets go of kick in the green. The goalie guesses. Nobody is told the other one's choice.
import { Match, C, DT, NONE } from './sim.js';
export const SPOT = 820, KEEP = C.GR - 52, AIM = [45, 110, 178], NAMES = ['Low', 'Middle', 'High'], LAST = 15, CLOCK = 10, DIVE = .2;
// miss = how far off the green the shots land. tell = how often the eyes give the shot away. learn = how often the goalie plays your habits. lag = time to see a slow shot.
export const SKILL = [{ miss: .15, tell: .95, learn: 0, lag: .5 }, { miss: .1, tell: .8, learn: .2, lag: .42 }, { miss: .065, tell: .66, learn: .4, lag: .34 }, { miss: .042, tell: .5, learn: .6, lag: .28 }, { miss: .026, tell: .4, learn: .8, lag: .24 }];
const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), near = v => AIM.reduce((b, h, i) => Math.abs(h - v) < Math.abs(AIM[b] - v) ? i : b, 0);
// Who has won? shots = two lists of true and false. Returns 0, 1, or -1 while it is still open.
export function decided(shots) { const g = shots.map(l => l.filter(Boolean).length), n = shots.map(l => l.length), left = n.map(v => Math.max(0, 5 - v)); for (const i of [0, 1]) if (g[i] > g[1 - i] + left[1 - i] && (n[0] === n[1] || left[1 - i] > 0 || n[1 - i] > n[i])) return i; return -1; }
export class Shootout extends Match {
  constructor({ bots = [null, 1], seed = 1, ...o } = {}) { super({ ...o, seed, power: false, golden: false }); Object.assign(this, { pens: true, bots, R: rng(seed * 31 + 7), shots: [[], []], habit: [[], []], pp: [{}, {}], turn: 0, extra: false, coin: false, clock: 0, perfect: 0 }); this.first = this.R() < .5 ? 0 : 1; this.p.forEach(p => { p.stat = { goals: 0, saves: 0, perfect: 0 }; }); this.line(); }
  get kicker() { return this.p[(this.first + this.turn) % 2]; } get keeper() { return this.p[1 - this.kicker.i]; }
  // the green part of the power bar. Good control makes it a little wider.
  get green() { return [.7 - (this.kicker.star.ctl - 1) * .5, .86]; }
  // everyone to their places for the next kick
  line() { this.kickoff(0); const k = this.kicker, g = this.keeper; Object.assign(k, { x: 700, dir: 1, look: 'calm-fwd' }); Object.assign(g, { x: KEEP, dir: -1, look: 'calm-fwd' }); Object.assign(this.b, { x: SPOT, y: C.R, vx: 0, vy: 0, rot: 0 }); Object.assign(this, { sel: 1, guess: 1, bar: 0, hold: 0, pow: null, dive: null, T: 0, fly: 0, res: '', plan: null, eyed: false }); this.set('line'); this.emit('turn', { i: k.i }); }
  // the computer shooter decides before it moves, and its eyes may give it away
  decide() { const L = SKILL[this.bots[this.kicker.i]], R = this.R, last = this.habit[this.kicker.i].at(-1); let h = R() * 3 | 0; if (h === last && R() < .5) h = (h + 1 + (R() * 2 | 0)) % 3; const off = (R() + R() + R() - 1.5) * 2 * L.miss, eye = R() < L.tell ? h : R() * 3 | 0; this.plan = { h, p: clamp(.78 + off, .2, 1), at: .8 + R() * .9, eye }; this.sel = h; }
  // the computer goalie only knows where you shot before
  predict() { const L = SKILL[this.bots[this.keeper.i]], R = this.R, H = this.habit[this.kicker.i]; if (H.length > 1 && R() < L.learn) { const w = [1, 1, 1].map((v, i) => .4 + H.reduce((s, h, n) => s + (h === i ? .75 ** (H.length - 1 - n) : 0), 0)), t = w[0] + w[1] + w[2]; let r = R() * t; for (let i = 0; i < 3; i++) if ((r -= w[i]) <= 0) return i; } return R() * 3 | 0; }
  step(inA, inB) { this.time += DT; this.pt += DT; const ins = [inA || NONE, inB || NONE], hit = (i, k) => ins[i][k] && !this.pp[i][k], k = this.kicker, g = this.keeper, auto = i => this.bots[i] != null, up = i => hit(i, 'jump') ? 1 : hit(i, 'tackle') ? -1 : 0;
    this.p.forEach(p => { if (p.kt >= 0) { p.kt += DT; if (p.kt > .36) p.kt = -1; } });
    if (this.phase === 'line') { if (this.pt > 1.3) { this.set('aim'); this.emit('whistle', {}); if (auto(k.i)) this.decide(); } }
    else if (this.phase === 'aim') { if (auto(k.i)) { const P = this.plan; k.look = ['calm-down', 'calm-fwd', 'calm-up'][P.eye]; if (this.pt > P.at) { this.hold = 1; this.bar = Math.min(P.p, this.pt - P.at); if (this.bar >= P.p) this.shoot(P.p); } } else { const v = up(k.i); if (v) { this.sel = clamp(this.sel + v, 0, 2); this.emit('pick', { i: k.i }); } if (hit(k.i, 'kick')) this.hold = DT; else if (this.hold && ins[k.i].kick) this.hold += DT; const u = this.hold % 2; this.bar = u > 1 ? 2 - u : u; if (this.hold && !ins[k.i].kick) this.shoot(this.bar); else if (this.pt > CLOCK) this.shoot(this.hold ? this.bar : .3); } }
    else if (this.phase === 'run' || this.phase === 'fly') { if (!auto(g.i) && !this.dive) { const v = up(g.i); if (v) { this.guess = clamp(this.guess + v, 0, 2); this.emit('pick', { i: g.i }); } }
      if (this.phase === 'run') { k.vx = 170; k.x = Math.min(778, k.x + k.vx * DT); k.run += k.vx * DT; if (this.pt > .5) this.strike(); } else this.flight(); }
    else if (this.phase === 'done') { this.settle(); if (this.pt > 1.9) this.next(); }
    else if (this.phase === 'end') this.settle();
    this.p.forEach((p, i) => { this.pp[i] = { ...ins[i] }; }); }
  shoot(p) { this.pow = p; this.hold = 0; this.set('run'); this.shot = this.sel; if (this.bots[this.keeper.i] != null) this.guess = this.predict(); const [lo, hi] = this.green; this.good = p >= lo && p <= hi; if (this.good) this.kicker.stat.perfect++; this.emit('swing', { i: this.kicker.i, x: 700 }); }
  // Too little power is slow. Too much makes the ball rise: low turns into middle, and high goes over the bar.
  strike() { const k = this.kicker, b = this.b, [lo, hi] = this.green, q = clamp(this.pow / lo, 0, 1); k.vx = 0; k.kt = .06; k.ktype = 'drive'; k.kpow = this.pow; this.T = (.88 - .48 * q) / (1 + (k.star.power - 1) * .5); this.y = AIM[this.shot] + Math.max(0, this.pow - hi) / (1 - hi) * 115 + (this.R() - .5) * 10; b.vx = (C.GR - SPOT) / this.T; b.vy = (this.y - C.R) / this.T + .5 * 500 * this.T; b.w = b.vx / 60; b.by = k.i; this.last = k.i; this.reach = 40 * (1 + ((this.keeper.star.def + this.keeper.star.jump) / 2 - 1) * .7) + Math.max(0, this.T - .45) * 55; this.set('fly'); this.emit('kick', { i: k.i, x: b.x, y: b.y, pow: this.pow, type: 'drive' }); }
  // where the goalie's hands are, s seconds into the dive. The ball is still rising here: low, middle and high shots pass at about 46, 98 and 152
  hands(s) { return this.dive.h === 2 ? 98 + this.lift(s) : this.dive.h === 0 ? 98 - 56 * clamp(s / .16, 0, 1) : 98; }
  lift(s) { return s < DIVE ? 62 * Math.sin(s / DIVE * Math.PI / 2) : s < .34 ? 62 : 62 * Math.max(0, 1 - ((s - .34) / .2) ** 2); }
  pose() { const g = this.keeper, D = this.dive; if (!D) return; D.t += DT; if (this.phase === 'fly') g.look = D.h === 2 ? 'effort-up' : 'effort-fwd'; if (D.h === 2) { g.y = this.lift(D.t); g.ground = D.t > .54; g.vy = D.t < DIVE ? 400 : D.t < .34 ? 0 : -300; if (g.ground) g.y = g.vy = 0; } else if (D.h === 0) { g.slide = D.t < .5 ? D.t : -1; } else g.guard = D.t < .44 ? D.t : -1; }
  flight() { const b = this.b, g = this.keeper, bot = this.bots[g.i], t = this.pt; if (bot != null && !this.eyed && t > SKILL[bot].lag) { this.eyed = true; if (this.T - t > DIVE * .7) this.guess = near(this.y); }
    if (!this.dive && t >= this.T - DIVE - .02) { this.dive = { h: this.guess, t: 0 }; this.emit(this.guess === 2 ? 'jump' : this.guess ? 'guard' : 'slide', { i: g.i, x: g.x }); } this.pose();
    const x0 = b.x; b.vy -= 500 * DT; b.x += b.vx * DT; b.y = Math.max(C.R, b.y + b.vy * DT); b.rot += b.w * DT;
    const line = g.x - 26; if (x0 < line && b.x >= line && this.dive && Math.abs(b.y - this.hands(this.dive.t)) < this.reach) { b.x = line; b.vx = -240 - this.R() * 160; b.vy = 150 + this.R() * 220; b.w = -9; g.stat.saves++; this.over1('save'); this.emit('save', { i: g.i, x: b.x, y: b.y }); return; }
    if (b.x > C.GR + 8 && b.y > C.BAR + C.R) { this.over1('over'); return; } const v = b.vx; if (b.x > C.GR - 40) this.frame(b, 0); if (b.vx < v * .5) { this.over1('post'); return; }
    if (b.x > C.GR + C.R * .7 && b.y < C.BAR) this.over1('goal'); else if (t > 2) this.over1('over'); }
  over1(res) { const k = this.kicker, g = this.keeper, ok = res === 'goal'; this.res = res; this.shots[k.i].push(ok); this.habit[k.i].push(this.shot); this.set('done'); if (ok) { this.score[k.i]++; k.stat.goals++; this.scored = k.i; } k.mood = ok ? 'joy' : 'sad'; g.mood = ok ? 'sad' : 'joy'; k.celeb = this.turn % 3; g.celeb = (this.turn + 1) % 3; k.look = g.look = ''; this.emit(ok ? 'pengoal' : 'penmiss', { i: k.i, res, s: 1, good: this.good }); }
  settle() { const b = this.b; this.pose(); if (this.res === 'over') { b.vy -= C.grav * .5 * DT; b.x += b.vx * DT; b.y += b.vy * DT; b.rot += b.w * DT; } else this.ball(); }
  next() { let w = decided(this.shots); const n = this.shots.map(l => l.length); if (w < 0 && n[0] === n[1] && n[0] >= LAST) { w = this.R() < .5 ? 0 : 1; this.coin = true; } if (w >= 0) { this.winner = w; this.done(w); return; } this.turn++; if (!this.extra && n[0] === n[1] && n[0] >= 5) { this.extra = true; this.emit('extra'); } this.line(); }
  done(w) { this.kickoff(0); this.p.forEach((p, i) => Object.assign(p, { x: i ? 980 : 770, dir: i ? -1 : 1, look: '', mood: i === w ? 'joy' : 'sad', celeb: 0 })); Object.assign(this.b, { x: 640, y: C.R, vx: 0, vy: 0 }); this.dive = null; this.res = ''; this.scored = -1; this.set('end'); this.emit('end', { winner: w }); }
  snap() { const s = super.snap(); s.p.forEach((q, i) => { q.look = this.p[i].look || ''; }); return s; }
}
