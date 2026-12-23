// Turns simulation state into a pose. Reads the sim, never changes it. Facing right; y up is negative.
import { clamp, lerp, ease, easeOut } from './util.js'; import { hold } from '../sim/match.js';
const S = Math.sin, K = Math.cos, PI = Math.PI;
const base = () => ({ x: 0, y: 0, sx: 1, sy: 1, rot: 0, hx: 0, hy: 0, tilt: 0, headX: 3, headY: 0, headR: 0, hN: [-22, -44], hF: [27, -46], fN: [-12, 0, 0], fF: [13, 0, 0], kN: 'fist', kF: 'fist', expr: 'focus', over: false, ballBack: false });
function idle(q, t, id) { const b = S(t * 3.2 + id); q.hy = b * 1.4 + 1; q.headY = b * 1.2; q.hN[1] += b * 2; q.hF[1] -= b * 2; if ((t * .43 + id * .37) % 1 > .965) q.expr = 'blink'; }
function run(q, p, sprint) { const v = Math.abs(p.vx), a = p.run / (sprint ? 27 : 24), k = clamp(v / 330, .25, 1.25), back = p.vx * p.face < 0 ? -1 : 1, foot = o => { const s = S(a * back + o), c = K(a * back + o); return [s * 25 * k, -Math.max(0, c) * 19 * k, (s < 0 ? .55 : -.28) * Math.abs(s) * k + (c > 0 ? .25 : 0)]; }; q.fN = foot(0); q.fF = foot(PI); q.fN[0] -= 3; q.fF[0] += 5; q.hy = -Math.abs(S(a)) * 5 * k + 2; q.tilt = (sprint ? .26 : .15) * k * back; q.headX = 5 + k * 5 * back; q.headR = q.tilt * .25; q.headY = -Math.abs(S(a + .5)) * 2.5; const s = S(a); q.hN = [-10 - s * 27 * k, -56 + Math.abs(s) * 10 * k]; q.hF = [20 + s * 25 * k, -56 - s * 8 * k]; q.elbowN = 1; q.elbowF = 1; }
// Celebration dances, looped. Index matches cosmetics CELEBS.
const CE = [
  (q, t) => { const k = Math.abs(S(t * 5)); q.hN = [-34, -96 - k * 5]; q.hF = [38, -96 - k * 5]; q.elbowN = -1; q.elbowF = 1; q.hy = k * 3; q.expr = 'effort'; },
  (q, t) => { q.hF = [26, -168 + S(t * 8) * 4]; q.kF = 'open'; q.hN = [-20, -50]; q.headR = -.2; q.headY = -2; q.over = true; q.fF = [15, 0, 0]; },
  (q, t) => { const k = ease(clamp(S(t * 4) + .4, 0, 1)); q.hN = [-40, -68 - k * 14]; q.hF = [46, -68 - k * 14]; q.kN = q.kF = 'open'; q.rN = PI + .3; q.rF = -.3; q.headR = S(t * 4) * .1; q.headY = k * 3; q.expr = 'smug'; },
  (q, t) => { const s = Math.floor(t * 4) % 4; q.hN = s % 2 ? [-34, -70] : [-34, -112]; q.hF = s % 2 ? [36, -112] : [36, -70]; q.kN = q.kF = 'open'; q.rN = s % 2 ? PI / 2 : -PI / 2; q.rF = s % 2 ? -PI / 2 : PI / 2; q.headR = [0, .12, 0, -.12][s]; q.hx = [0, 3, 0, -3][s]; q.expr = 'focus'; },
  (q, t) => { q.hN = [-54, -84 + S(t * 6) * 8]; q.hF = [58, -84 - S(t * 6) * 8]; q.kN = q.kF = 'open'; q.rN = PI; q.rF = 0; q.tilt = .22; q.headX = 9; q.rot = S(t * 6) * .09; q.fN = [-22, -10 - S(t * 12) * 3, .5]; },
  (q, t) => { const k = ease(clamp(S(t * 2.6) * 1.4, 0, 1)); q.tilt = k * .75; q.headX = 4 + k * 16; q.headY = k * 16; q.headR = k * .5; q.hF = [lerp(28, 8, k), -56]; q.hN = [-34 - k * 6, -64 - k * 8]; q.kN = 'open'; },
  (q, t) => { q.sx = K(t * 9); q.hy = -4; q.hN = [-30, -86]; q.hF = [30, -86]; q.y = -Math.abs(S(t * 4.5)) * 16; },
  (q, t) => { q.hN = [-4, -74 + S(t * 22) * 12]; q.hF = [34, -74 - S(t * 22) * 12]; q.hy = Math.abs(S(t * 11)) * 3; q.headR = S(t * 11) * .08; },
  (q, t) => { q.hF = [34 + S(t * 9) * 14, -150]; q.kF = 'open'; q.rF = -PI / 2 + S(t * 9) * .4; q.over = true; q.headR = -.06; },
  (q, t) => { const k = (t * 2.4) % 1; q.fF = [16, -Math.max(0, S(k * PI)) * 26, 0]; q.hN = [-30, -60]; q.hF = [34, -60 - S(k * PI) * 20]; q.hy = k > .9 ? 5 : 0; q.tilt = .08; q.expr = 'effort'; },
  (q, t) => { const k = Math.abs(S(t * 6)); q.hN = [-24, -146 - k * 18]; q.hF = [38, -146 - k * 18]; q.kN = q.kF = 'open'; q.rN = q.rF = -PI / 2; q.over = true; q.hy = k * 4; },
  (q, t) => { const k = Math.abs(S(t * 6)); q.y = -k * 30; q.sy = 1 + k * .04; q.hN = [-34, -100 - k * 30]; q.hF = [42, -100 - k * 30]; q.fN[2] = q.fF[2] = k * .3; q.fN[1] = -k * 5; },
];
export const CELEB_COUNT = CE.length;
export function celebrate(id, t) { const q = base(); q.expr = 'joy'; CE[id % CE.length](q, t); return q; }
export function sad(t) { const q = base(); q.tilt = .2; q.headX = 10; q.headY = 10; q.headR = .24 + S(t * 2) * .04; q.hN = [-12, -36]; q.hF = [24, -34]; q.expr = 'sad'; return q; }
export function stand(t, id = 0) { const q = base(); idle(q, t, id); return q; }
export function hero(t) { const q = base(); idle(q, t, 0); q.hN = [-30, -58]; q.hF = [38, -72]; q.kF = 'open'; q.fN = [-18, 0, 0]; q.fF = [20, 0, 0]; q.expr = 'happy'; return q; }

export function poseFor(p, m, t) {
  const q = base(), b = m.ball, has = b.holder === p, v = Math.abs(p.vx), at = p.at, k = clamp(at / (p.ad || 1), 0, 1), H = has ? hold(p) : null, bx = H ? H[0] / p.h : 0, by = H ? -H[1] / p.h : 0;
  if (m.phase === 'over') { const T = m.pt + p.i * .2; const c = m.winner < 0 ? stand(t, p.id) : m.winner === p.team ? celebrate(p.celeb, T) : sad(T); c.y -= p.y; return c; }
  if (m.phase === 'reset' && p.celebT != null && p.celebT < .95 && p.ground && v < 90) { const c = celebrate(p.celeb, p.celebT + .15); return c; }
  if (m.phase === 'intro') { idle(q, t, p.id); q.fN = [-19, 0, 0]; q.fF = [21, 0, 0]; q.hy = 6 + S(t * 6 + p.id) * 1.6; q.tilt = .14; q.hN = [-26, -58]; q.hF = [36, -62]; q.kN = q.kF = 'open'; return q; }
  if (p.ground) { if (v > 34) run(q, p, v > 372); else idle(q, t, p.id); } else { const u = clamp(p.vy / 700, -1, 1); q.fN = [-15, -8 - 9 * Math.max(0, u), .5]; q.fF = [12, -16 - 6 * u, -.1 + u * .3]; q.hN = [-30, -70 + u * 14]; q.hF = [34, -80 + u * 10]; q.sy = 1 + Math.abs(u) * .06; q.sx = 1 - Math.abs(u) * .04; q.kN = q.kF = 'open'; }
  if (p.stance) { q.fN[0] -= 9; q.fF[0] += 9; q.hy += 8; q.tilt = .12; const s = S(t * 7) * 5; q.hN = [-30, -70 + s]; q.hF = [46, -84 - s]; q.kN = q.kF = 'open'; q.rN = -PI * .7; q.rF = -.5; }
  if (has) { const top = 24 + 62; if (['shoot', 'pump', 'layup', 'dunk', 'pass', 'catch'].includes(p.act) || p.still || !p.ground) { q.hF = [bx + 15, by + 10]; q.hN = [bx - 17, by + 12]; q.kF = q.kN = 'grip'; q.rF = -PI / 2 - .5; q.rN = -PI / 2 + .5; if (by < -120) q.over = true; } else { const hy = Math.min(-52, by - 25); q.hF = [bx - 2, clamp(hy, -96, -52)]; q.kF = 'open'; q.rF = .9; q.farFront = true; if (p.act !== 'cross') q.hN = [q.hN[0] - 4, -56]; } }
  switch (p.act) {
    case 'shoot': { const g = p.ground ? ease(clamp(at / .1, 0, 1)) : 0; q.hy = g * 11; if (p.ground) { q.sy = 1 - g * .06; q.sx = 1 + g * .05; } else { q.fN = [-9, -5, .75]; q.fF = [9, -9, .6]; } q.tilt = -.05; q.headR = -.13; q.headX = 1; q.expr = 'focus'; q.hF = [bx + 6, by + 24]; q.hN = [bx - 21, by + 7]; q.rF = -PI / 2; break; }
    case 'follow': { q.over = true; q.hF = [54, -186 + k * 30]; q.kF = 'open'; q.rF = .6; q.hN = [40, -160 + k * 50]; q.kN = 'open'; q.headR = -.14; q.fN = [-9, -4, .7]; q.fF = [9, -7, .55]; if (p.ground) q.fN[1] = q.fF[1] = 0, q.fN[2] = q.fF[2] = 0; break; }
    case 'pump': q.headR = -.1; q.hy = S(k * PI) * -4; q.expr = 'smug'; break;
    case 'layup': q.fN = [-4, -30, -.2]; q.fF = [4, 2, .9]; q.tilt = .06; q.hN = [-26, -72]; q.kN = 'open'; delete q.rN; q.hF = [bx - 2, by + 26]; q.kF = 'open'; q.rF = -PI / 2; q.over = true; q.headR = -.18; q.expr = 'effort'; break;
    case 'dunk': { const n = ease(clamp(k / .4, 0, 1)), z = clamp((k - .72) / .28, 0, 1); q.tilt = lerp(.1, -.16, n) + z * .5; q.headR = -.16 + z * .4; q.headX = 4 + z * 8; q.fN = [-22 - 8 * n, -14 - 24 * n + z * 14, 1.0]; q.fF = [14 + 8 * n, -20 - 20 * n + z * 20, .1]; q.expr = k > .5 ? 'joy' : 'effort'; q.sy = 1.05; if (!has) { q.hF = [40, -200]; q.hN = [20, -196]; q.kF = q.kN = 'open'; q.over = true; break; }
      if (p.trick === 'one' || p.trick === 'tomahawk' || p.trick === 'windmill') { q.hF = [bx - 10, by + 14]; q.rF = -PI / 3; q.hN = [-34, -66 - n * 22]; q.kN = 'open'; delete q.rN; } if (p.trick === 'spin') { q.sx = K(k * PI * 2) || .05; q.tilt *= .4; } if (p.trick === 'tomahawk') { q.ballBack = k > .1 && k < .72; q.tilt -= .16 * n * (1 - z); } if (p.trick === 'double') { q.fN = [-10, -46, .4]; q.fF = [20, -46, -.2]; } break; }
    case 'hang': { const w = S(at * 16) * .16 * (1 - k); q.rot = w; q.over = true; q.hF = [58, -224]; q.hN = [46, -222]; q.kF = q.kN = 'grip'; q.rF = q.rN = -PI / 2; q.fN = [-22, -26, .8]; q.fF = [10, -34, .4]; q.expr = 'joy'; q.headR = -.06; break; }
    case 'pass': { const e = easeOut(clamp(at / .1, 0, 1)); q.tilt = .16; q.hF = [30 + e * 34, -88]; q.hN = [16 + e * 36, -80]; q.kF = q.kN = 'open'; q.rF = q.rN = 0; q.fF[0] += 8; q.expr = 'shock'; if (at > .14) q.expr = 'focus'; break; }
    case 'steal': { const e = S(clamp(at / .24, 0, 1) * PI); q.tilt = .12 + e * .34; q.hF = [34 + e * 44, -58 + e * 6]; q.kF = 'open'; q.rF = .1; q.fF = [22 + e * 12, 0, 0]; q.fN = [-24, 0, .2]; q.hy = 6 + e * 5; q.headX = 6 + e * 11; q.farFront = true; q.expr = 'effort'; break; }
    case 'block': { const e = easeOut(clamp(at / .12, 0, 1)), a = p.y > 4 ? 1 : 1 - k; q.over = true; q.hF = [30, lerp(-90, -226, e * a)]; q.hN = [2, lerp(-80, -210, e * a)]; q.kF = q.kN = 'open'; q.rF = -PI / 2 + .1; q.rN = -PI / 2 - .1; q.headR = -.16; q.expr = 'effort'; q.fN = [-14, -8, .7]; q.fF = [12, -16, .4]; q.sy = 1.05; break; }
    case 'cross': { const w = K(k * PI * 2); q.tilt = .1 + w * .12; q.hx = w * 9; q.hy = 8; q.fN = [-28 * w - 6, -Math.max(0, S(k * PI)) * 8, 0]; q.fF = [26 * w + 4, 0, 0]; q.hF = [bx + 4, by - 24]; q.hN = [bx - 6, by - 22]; q.kN = q.kF = 'open'; q.rF = q.rN = PI / 2; q.farFront = true; q.expr = 'smug'; break; }
    case 'stumble': { const w = 1 - k; q.tilt = -.36 * w; q.rot = S(at * 18) * .07 * w; q.hN = [-48, -92 + S(at * 26) * 16]; q.hF = [46, -100 - S(at * 26) * 16]; q.kN = q.kF = 'open'; q.fN = [-20 + S(at * 22) * 14, -4, 0]; q.fF = [22 - S(at * 22) * 14, -4, 0]; q.expr = 'shock'; q.headR = -.2 * w; break; }
    case 'land': { const w = S(k * PI); q.sy = 1 - w * .1; q.sx = 1 + w * .07; q.hy += w * 9; break; }
  }
  if (p.flash > 0) { const w = p.flash / .5; q.hN = [-40, -124 - w * 12]; q.hF = [46, -124 - w * 12]; q.kN = q.kF = 'fist'; q.elbowN = -1; q.expr = 'joy'; if (has) { q.hF = [bx, by - 16]; } }
  if (p.celebT != null && p.celebT < 1.1 && q.expr === 'focus') q.expr = 'joy'; if (p.slow > 0 && q.expr === 'focus') q.expr = 'squeeze';
  return q;
}
