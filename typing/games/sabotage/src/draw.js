// Shared drawing helpers: one outline color, soft three-tone shading, slightly raised overhead boxes.
export const INK = '#0c1322';
const cache = new Map();
export function shade(hex, k) { // k: -1 dark … 1 light
  const key = hex + k; let v = cache.get(key); if (v) return v; const n = parseInt(hex.slice(1), 16), t = k < 0 ? 0 : 255, a = Math.abs(k);
  v = '#' + [n >> 16, (n >> 8) & 255, n & 255].map(c => Math.round(c + (t - c) * a).toString(16).padStart(2, '0')).join(''); cache.set(key, v); return v;
}
export const mix = (a, b, k) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
export function rr(c, x, y, w, h, r = 6) { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); }
export function fs(c, fill, line = INK, lw = 2.4) { if (fill) { c.fillStyle = fill; c.fill(); } if (line) { c.strokeStyle = line; c.lineWidth = lw; c.lineJoin = 'round'; c.stroke(); } }
export const grad = (c, x0, y0, x1, y1, ...s) => { const g = c.createLinearGradient(x0, y0, x1, y1); s.forEach((v, i) => g.addColorStop(i / (s.length - 1), v)); return g; };
export function glow(c, x, y, r, col, a = .5) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, col + '00'); c.save(); c.globalAlpha *= a; c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); }
/** A raised box seen from above and in front. Footprint x,y,w,d; height h. */
export function box(c, x, y, w, d, h, col, o = {}) {
  const r = o.r ?? 5, top = o.top || shade(col, .16);
  rr(c, x, y - h, w, d + h, r); fs(c, grad(c, 0, y + d - h, 0, y + d, shade(col, -.12), shade(col, -.42)));
  rr(c, x, y - h, w, d, r); fs(c, grad(c, x, y - h, x + w, y - h + d, shade(top, .12), top), INK, 2);
  c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x + r, y - h + 2.4); c.lineTo(x + w - r, y - h + 2.4); c.stroke();
}
export function screen(c, x, y, w, h, col = '#35d0c0', kind = 0) {
  rr(c, x, y, w, h, 3); fs(c, grad(c, 0, y, 0, y + h, '#0f2c3a', '#081722'), INK, 1.8); c.save(); rr(c, x + 1, y + 1, w - 2, h - 2, 2); c.clip(); c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 1.3; c.globalAlpha = .9;
  if (kind === 0) { c.beginPath(); for (let i = 0; i <= w; i += 3) c.lineTo(x + i, y + h / 2 + Math.sin(i * .45) * h * .22 * Math.sin(i * .11 + 1)); c.stroke(); }
  else if (kind === 1) for (let i = 0; i < 5; i++) { const b = (.3 + ((i * 37) % 60) / 100) * h; c.fillRect(x + 4 + i * (w - 8) / 5, y + h - b * .8 - 2, (w - 8) / 5 - 2, b * .8); }
  else if (kind === 2) for (let i = 0; i < h / 5 - 1; i++) { c.globalAlpha = .4 + (i % 3) * .2; c.fillRect(x + 4, y + 4 + i * 5, (w - 8) * (.4 + ((i * 53) % 55) / 100), 2); }
  else { c.beginPath(); c.arc(x + w / 2, y + h / 2, h * .32, 0, 7); c.moveTo(x + w / 2 - h * .16, y + h / 2); c.arc(x + w / 2, y + h / 2, h * .16, 3.14, 9.4); c.moveTo(x + 4, y + h / 2); c.lineTo(x + w - 4, y + h / 2); c.stroke(); }
  c.globalAlpha = .13; c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + w * .5, y); c.lineTo(x + w * .2, y + h); c.lineTo(x, y + h); c.fill(); c.restore();
}
export const led = (c, x, y, col, r = 2.2) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = col; c.fill(); c.lineWidth = 1; c.strokeStyle = INK; c.stroke(); };
// Emblems let people tell characters apart without color.
export function emblem(c, i, x, y, r, col = '#fff') {
  c.beginPath(); const poly = (n, a = -Math.PI / 2, k = 1) => { for (let j = 0; j < n; j++) { const q = a + j * Math.PI * 2 / n, s = j % 2 ? k : 1; c.lineTo(x + Math.cos(q) * r * s, y + Math.sin(q) * r * s); } c.closePath(); };
  switch (i % 15) {
    case 0: c.arc(x, y, r * .85, 0, 7); break; case 1: poly(3); break; case 2: c.rect(x - r * .75, y - r * .75, r * 1.5, r * 1.5); break; case 3: poly(4); break; case 4: poly(10, -Math.PI / 2, .45); break; case 5: poly(6); break;
    case 6: c.rect(x - r * .3, y - r, r * .6, r * 2); c.rect(x - r, y - r * .3, r * 2, r * .6); break; case 7: poly(3, Math.PI / 2); break; case 8: c.arc(x, y, r * .95, 0, Math.PI); c.closePath(); break; case 9: c.rect(x - r, y - r * .8, r * 2, r * .55); c.rect(x - r, y + r * .2, r * 2, r * .55); break;
    case 10: poly(5); break; case 11: c.moveTo(x - r, y + r * .5); c.lineTo(x, y - r * .7); c.lineTo(x + r, y + r * .5); c.lineTo(x + r * .5, y + r * .5); c.lineTo(x, y); c.lineTo(x - r * .5, y + r * .5); c.closePath(); break; case 12: poly(8, -Math.PI / 2, .5); break;
    case 13: c.arc(x, y, r, .7, 5.6); c.arc(x + r * .35, y, r * .65, 5.3, 1, true); c.closePath(); break; default: c.arc(x - r * .5, y, r * .5, 0, 7); c.moveTo(x + r, y); c.arc(x + r * .5, y, r * .5, 0, 7);
  }
  c.fillStyle = col; c.fill();
}
