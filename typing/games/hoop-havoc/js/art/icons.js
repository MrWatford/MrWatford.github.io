// Power icons: each has its own shape as well as its own color.
import { TAU, poly, blob, line, oval, starPts, rrect, dark, lite } from './util.js'; import { POWERS } from '../data/powers.js';
const I = {
  inferno(c, A, B) { blob(c, [[0, 34], [-24, 24], [-27, 0], [-15, -14], [-13, 3], [-3, -36], [12, -15], [14, -2], [22, -11], [27, 8], [21, 26]], A, '#140c1c', 4); blob(c, [[0, 30], [-12, 20], [-10, 8], [1, -10], [6, 6], [13, 10], [11, 23]], B); },
  freeze(c, A, B) { poly(c, [[0, -36], [13, -14], [9, 32], [-9, 32], [-13, -14]], B, '#140c1c', 4); poly(c, [[-20, -8], [-12, 6], [-13, 32], [-28, 32], [-30, 8]], A, '#140c1c', 4); poly(c, [[20, -14], [29, 4], [26, 32], [12, 32], [12, 4]], A, '#140c1c', 4); },
  thunder(c, A, B) { poly(c, [[10, -36], [-24, 5], [-4, 5], [-12, 36], [25, -9], [4, -9]], A, '#140c1c', 4.5); },
  mega(c, A, B) { [16, -4, -24].forEach((y, i) => poly(c, [[-26 + i * 3, y + 16], [0, y - 8], [26 - i * 3, y + 16], [26 - i * 3, y + 3], [0, y - 22], [-26 + i * 3, y + 3]], i ? A : B, '#140c1c', 3.5)); },
  speed(c, A, B) { [[-34, -18, 34], [-24, 0, 44], [-34, 18, 30]].forEach(([x, y, w]) => rrect(c, x, y - 5, w, 10, 5, B, '#140c1c', 3)); poly(c, [[2, -28], [34, 0], [2, 28], [10, 0]], A, '#140c1c', 4); },
  magnet(c, A, B) { c.beginPath(); c.arc(0, 2, 22, Math.PI, 0); c.lineTo(22, 26); c.moveTo(-22, 2); c.lineTo(-22, 26); c.strokeStyle = '#140c1c'; c.lineWidth = 22; c.lineCap = 'butt'; c.stroke(); c.strokeStyle = A; c.lineWidth = 14; c.stroke(); c.fillStyle = B; c.fillRect(-29, 16, 14, 12); c.fillRect(15, 16, 14, 12); line(c, [[-10, 34], [0, 28], [10, 34]], B, 4); },
  phantom(c, A, B) { [-14, -2].forEach((x, i) => { c.globalAlpha = .4 + i * .25; oval(c, x, 0, 18, 22, B); }); c.globalAlpha = 1; blob(c, [[12, -32], [32, -14], [32, 28], [22, 20], [12, 30], [2, 20], [-8, 28], [-8, -14]], A, '#140c1c', 4); oval(c, 6, -8, 4, 6, '#140c1c'); oval(c, 20, -8, 4, 6, '#140c1c'); },
  superblock(c, A, B) { rrect(c, -20, -4, 38, 34, 11, A, '#140c1c', 4); [-20, -10, 0, 10].forEach((x, i) => rrect(c, x, -30 + Math.abs(i - 1.5) * 4, 9, 34, 4.5, i % 2 ? A : B, '#140c1c', 3)); rrect(c, 14, 2, 18, 11, 5.5, B, '#140c1c', 3); },
  double(c, A, B) { poly(c, starPts(0, 0, 38, 12, .8), A, '#140c1c', 4); c.font = '36px "Havoc Display"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#3a1a08'; c.fillText('X2', 0, 3); },
  gravity(c, A, B) { oval(c, 0, 0, 17, 17, A, '#140c1c', 4); c.lineCap = 'round'; for (const [w, k] of [[10, '#140c1c'], [5, B]]) { c.beginPath(); c.ellipse(0, 0, 36, 12, -.5, .3, TAU - .8); c.strokeStyle = k; c.lineWidth = w; c.stroke(); } oval(c, 27, -17, 6, 6, B, '#140c1c', 3); },
  shield(c, A, B) { blob(c, [[0, -34], [28, -24], [27, 8], [0, 34], [-27, 8], [-28, -24]], A, '#140c1c', 4.5, .3); blob(c, [[0, -22], [17, -16], [16, 5], [0, 20]], B, null, 0, .3); },
  aim(c, A, B) { oval(c, 0, 0, 27, 27, null, '#140c1c', 11); oval(c, 0, 0, 27, 27, null, A, 6); [[0, -1], [0, 1], [1, 0], [-1, 0]].forEach(([x, y]) => { line(c, [[x * 18, y * 18], [x * 37, y * 37]], '#140c1c', 9); line(c, [[x * 18, y * 18], [x * 37, y * 37]], B, 4.5); }); oval(c, 0, 0, 7, 7, A, '#140c1c', 3); },
};
export function powerIcon(c, id, x, y, r) { const P = POWERS[id]; c.save(); c.translate(x, y); c.scale(r / 40, r / 40); c.lineJoin = c.lineCap = 'round'; I[id](c, P.color, P.c2); c.restore(); }
