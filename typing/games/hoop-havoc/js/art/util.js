// Drawing helpers shared by every art module.
export const TAU = Math.PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
export const ease = t => t * t * (3 - 2 * t), easeOut = t => 1 - (1 - t) ** 3;
export function rgb(h) { if (h[0] !== '#') return h.match(/[\d.]+/g).map(Number); if (h.length === 4) h = '#' + h[1] + h[1] + h[2] + h[2] + h[3] + h[3]; const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
export const hex = a => '#' + a.map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
export const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return hex([0, 1, 2].map(i => lerp(x[i], y[i], t))); };
export const lite = (c, t) => mix(c, '#ffffff', t), dark = (c, t) => mix(c, '#0a0714', t);
export const rgba = (c, a) => { const x = rgb(c); return `rgba(${x[0] | 0},${x[1] | 0},${x[2] | 0},${a})`; };
export const lum = c => { const x = rgb(c); return (x[0] * .3 + x[1] * .59 + x[2] * .11) / 255; };
export function canvas(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; }
export function rnd(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
// Smooth curve through points (Catmull-Rom as beziers).
export function curve(c, p, closed = true, k = .55) { const n = p.length, g = i => closed ? p[(i + n) % n] : p[clamp(i, 0, n - 1)]; c.moveTo(p[0][0], p[0][1]);
  for (let i = 0; i < (closed ? n : n - 1); i++) { const a = g(i - 1), b = g(i), d = g(i + 1), e = g(i + 2); c.bezierCurveTo(b[0] + (d[0] - a[0]) * k / 3, b[1] + (d[1] - a[1]) * k / 3, d[0] - (e[0] - b[0]) * k / 3, d[1] - (e[1] - b[1]) * k / 3, d[0], d[1]); } if (closed) c.closePath(); }
export function blob(c, p, fill, stroke, w = 2.5, k = .55) { c.beginPath(); curve(c, p, true, k); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = w; c.stroke(); } }
export function line(c, p, col, w, k = .55) { c.beginPath(); curve(c, p, false, k); c.strokeStyle = col; c.lineWidth = w; c.stroke(); }
export function poly(c, p, fill, stroke, w = 2) { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = w; c.stroke(); } }
export function oval(c, x, y, rx, ry, fill, stroke, w = 2, rot = 0) { c.beginPath(); c.ellipse(x, y, Math.max(.01, rx), Math.max(.01, ry), rot, 0, TAU); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = w; c.stroke(); } }
export function rrect(c, x, y, w, h, r, fill, stroke, lw = 2) { c.beginPath(); c.roundRect(x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); } }
export function lin(c, x0, y0, x1, y1, ...s) { const g = c.createLinearGradient(x0, y0, x1, y1); s.forEach((v, i) => Array.isArray(v) ? g.addColorStop(v[0], v[1]) : g.addColorStop(i / (s.length - 1), v)); return g; }
export function rad(c, x, y, r, ...s) { const g = c.createRadialGradient(x, y, 0, x, y, r); s.forEach((v, i) => Array.isArray(v) ? g.addColorStop(v[0], v[1]) : g.addColorStop(i / (s.length - 1), v)); return g; }
export function starPts(x, y, r, n = 5, inner = .45, rot = -Math.PI / 2) { const a = []; for (let i = 0; i < n * 2; i++) { const q = rot + i * Math.PI / n, d = i % 2 ? r * inner : r; a.push([x + Math.cos(q) * d, y + Math.sin(q) * d]); } return a; }
// Sticker outline: draws src onto dst with a dark border of w pixels.
export function outline(dst, src, col, w) { const t = canvas(src.width, src.height), x = t.getContext('2d'); x.drawImage(src, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, t.width, t.height); for (let i = 0; i < 16; i++) dst.drawImage(t, Math.cos(i * TAU / 16) * w, Math.sin(i * TAU / 16) * w); dst.drawImage(src, 0, 0); }
// Thin cool light along the back edge of a sprite, as if lit by the arena behind it.
export function rim(src, s, col = 'rgba(170,215,255,.62)', dx = 3.4, dy = 1.6) { const t = canvas(src.width, src.height), x = t.getContext('2d'); x.drawImage(src, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, t.width, t.height); x.globalCompositeOperation = 'destination-out'; x.drawImage(src, dx * s, dy * s); const c = src.getContext('2d'); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop'; c.drawImage(t, 0, 0); c.restore(); }
