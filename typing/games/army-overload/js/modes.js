// Endless waves and Sandbox battles. Both use exactly the same rules and engine as Classic.
import { rng, clamp } from './util.js';
const D = (x, a, b, t = 1) => [x, a, x, b, t];

/* ---------- Endless ---------- */
const FIELDS = [
  { l: 74, out: [[0, 18], [74, 18]], walls: [D(-6.5, 13, 42), D(6.5, 13, 42)], at: [[-12, 21], [0, 21], [12, 21], [-12, 35], [0, 35], [12, 35]] },
  { l: 76, out: [[0, 15], [40, 15], [48, 19], [76, 19]], walls: [D(0, 12, 42, 1.6)], at: [[-8, 20], [8, 20], [-8, 34], [8, 34]], movs: [[-7.8, 27, 14, 15.6, 9]] },
  { l: 76, out: [[0, 19], [76, 19]], pils: [[-6.5, 20, 2.6], [6.5, 20, 2.6]], walls: [D(-6.5, 32, 44), D(6.5, 32, 44)], at: [[-14, 20], [0, 20], [14, 20], [-13, 38], [0, 38], [13, 38]] },
  { l: 78, out: [[0, 19], [78, 19]], walls: [D(-10, 12, 44), D(0, 12, 44), D(10, 12, 44)], at: [[-14.5, 20], [-5, 20], [5, 20], [14.5, 20], [-14.5, 36], [-5, 36], [5, 36], [14.5, 36]], movs: [[-5, 28, 9, 10, 9]] },
  { l: 80, out: [[0, 16], [14, 16], [26, 21], [80, 21]], walls: [[-3, 14, -9, 34, 1.2], [3, 14, 9, 34, 1.2], D(-9, 34, 48, 1.2), D(9, 34, 48, 1.2)], at: [[-12, 24], [0, 24], [12, 24], [-15, 42], [0, 42], [15, 42]] },
];
const ROWS = i => FIELDS[i].at.length / (FIELDS[i].at.filter(a => a[1] === FIELDS[i].at[0][1]).length);
function gateSet(f, wave, rand) {
  const at = FIELDS[f].at, per = at.length / ROWS(f), good = ['x3', 'x4', 'x2', '+15', '+20', 'x3'], late = ['x2', 'x3', '+30', 'x2', '/2', '-10', '+40', 'x3']; const out = []; let star = Math.floor(rand() * per);
  for (let i = 0; i < at.length; i++) { const row = Math.floor(i / per), lane = i % per; let v = (row ? late : good)[Math.floor(rand() * (row ? late.length : good.length))]; if (lane === star) v = row ? 'x3' : 'x4'; out.push([at[i][0], at[i][1], v]); if (lane === per - 1 && rand() < .35) star = Math.floor(rand() * per); }
  return out;
}
export const waveSize = w => Math.round(45 * Math.pow(1.24, w - 1) / 5) * 5;
export class Endless {
  constructor(env, seed) {
    this.env = env; this.rand = rng(seed); this.wave = 0; this.next = 4; const f = FIELDS[env], top = Math.max(...f.at.map(a => a[1])) + 2;
    this.level = { ...f, id: 200 + env, n: 'Endless', endless: true, env, gates: gateSet(env, 1, this.rand), res: 0, sq: 10, cad: 1.2, base: 30, foe: [], adv: [0, 1.15], h: env % 2 ? [[0, 0], [top, 0], [top + 5, 1.3], [f.l, 1.3]] : [[0, .9], [7, .9], [11, 0], [f.l, 0]] };
  }
  /** Called every step. Sends the next wave when the last is nearly beaten or time runs out. Returns true when gates change. */
  update(sim) {
    if (sim.over) return false; const n = waveSize(this.wave); if (!(sim.t >= this.next || (this.wave > 0 && sim.enemies < n * .12 && sim.t > this.sent + 6))) return false;
    this.wave++; this.sent = sim.t; this.next = sim.t + 30; const N = waveSize(this.wave), L = this.level, W = L.out[L.out.length - 1][1] * 2 - 3, y = L.l - 8, k = this.wave % 4, t = sim.t + .4;
    const F = k === 1 || N < 60 ? [[0, y, W * .6, 11, N]] : k === 2 ? [[-W * .33, y, W * .3, 13, N / 2], [W * .33, y, W * .3, 13, N / 2]] : k === 3 ? [[0, y, W, 9, N]] : [[-W * .36, y, W * .22, 13, N * .3], [0, y, W * .24, 13, N * .4], [W * .36, y, W * .22, 13, N * .3]];
    for (const f of F) sim.addFoe([f[0], f[1], f[2], f[3], Math.round(f[4]), 0, t]); if (this.wave > 1) sim.reserveNote = 0;
    if (this.wave > 1 && this.wave % 2 === 1) { this.pending = gateSet(this.env, this.wave, this.rand); return true; } return false;
  }
}

/* ---------- Sandbox ---------- */
const GS = { off: null, low: ['x2', '+10', 'x2', 'x3', '+5', 'x2'], normal: ['x3', '+20', 'x4', 'x2', '-5', 'x3'], high: ['x5', '+50', 'x8', 'x3', 'x2', 'x5'] };
export const LAYOUTS = [
  { id: 'open', name: 'Open Field', l: 72, w: 21, at: [[-11, 20, 12], [11, 20, 12]] },
  { id: 'gates', name: 'Branching Gates', l: 74, w: 19, walls: [D(-6.5, 12, 44), D(6.5, 12, 44)], at: [[-12, 20], [0, 20], [12, 20], [-12, 34], [0, 34], [12, 34]] },
  { id: 'narrow', name: 'Narrow Pass', l: 74, w: 20, out: [[0, 14], [14, 14], [24, 5.5], [38, 5.5], [48, 20], [74, 20]], at: [[0, 27], [0, 35]] },
  { id: 'course', name: 'Obstacle Course', l: 78, w: 19, walls: [[-19, 16, 6, 16, 1.2], [19, 30, -6, 30, 1.2]], movs: [[-14, 23, 9, 14, 9]], bars: [[0, 40, 120]], at: [[12.5, 16], [-12.5, 30], [0, 46]] },
  { id: 'fronts', name: 'Two Fronts', l: 76, w: 20, walls: [D(0, 10, 76, 2.4)], at: [[-10, 22], [10, 22], [-10, 34], [10, 34]] },
  { id: 'towers', name: 'Tower Yard', l: 74, w: 20, pils: [[-10, 18, 3], [10, 18, 3], [0, 28, 3.6], [-10, 38, 3], [10, 38, 3]], at: [[0, 18, 14], [-15.5, 38], [15.5, 38], [0, 40, 14]] },
];
export function sandboxLevel(o) {
  const L = LAYOUTS.find(x => x.id === o.layout) || LAYOUTS[0], g = GS[o.gates], out = L.out || [[0, L.w], [L.l, L.w]], W = L.w * 2 - 3, two = L.id === 'fronts';
  const depth = n => clamp(n / (W * 2.6), 6, 24), dF = depth(o.foes), y = L.l - 1.5 - dF / 2; const split = (y, d, n, h) => two ? [[-L.w / 2 - .4, y, L.w - 4, d, n / 2, h], [L.w / 2 + .4, y, L.w - 4, d, n / 2, h]] : [[0, y, W, d, n, h]];
  const lv = { id: 300, n: 'Sandbox', env: o.env, l: L.l, out, walls: L.walls || [], pils: L.pils || [], movs: o.watch ? [] : L.movs || [], bars: o.watch ? [] : L.bars || [], gates: g && !o.watch ? L.at.map((a, i) => a[2] ? [a[0], a[1], g[i % 6], a[2]] : [a[0], a[1], g[i % 6]]) : [], foe: split(y, dF, o.foes, 5), adv: [5, 1], base: 30, res: o.allies, h: [[0, 0], [L.l, 0]] };
  lv.sq = clamp(Math.round(o.allies / 28), 5, 60); lv.cad = 1.2;
  if (o.watch) { lv.res = 0; const lw = L.id === 'narrow' ? 24 : W, d = clamp(o.allies / (lw * 2.6), 5, L.id === 'narrow' ? 11 : 22); lv.pre = two ? split(3 + d / 2, d, o.allies, 0) : [[0, 2.5 + d / 2, lw, d, o.allies]]; lv.battle = 2; }
  return lv;
}
