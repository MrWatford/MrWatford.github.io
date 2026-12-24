// Small illustration toolkit used to paint the game's sprites. Runs in Chrome when the art is baked, not in the game.
export const TAU = Math.PI * 2;
export const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };
export const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const hex = c => { if (Array.isArray(c)) return c; c = c.replace('#', ''); if (c.length === 3) c = [...c].map(x => x + x).join(''); return [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16)); };
export const mix = (a, b, t) => { a = hex(a); b = hex(b); return '#' + a.map((v, i) => Math.max(0, Math.min(255, Math.round(v + (b[i] - v) * t))).toString(16).padStart(2, '0')).join(''); };
export const alpha = (c, a) => { const h = hex(c); return `rgba(${h[0]},${h[1]},${h[2]},${a})`; };
export const lite = (c, t) => mix(c, '#fff4e0', t), dark = (c, t) => mix(c, '#1a0a12', t);
// Some browsers cannot blur a drawing. There, the soft shape is drawn off to the side and only its blurry shadow is kept.
export const how = { blur: typeof CanvasRenderingContext2D !== 'undefined' && 'filter' in CanvasRenderingContext2D.prototype };
const AWAY = 4000, ghost = (c, col, px, go) => { const m = c.getTransform(); c.shadowColor = typeof col === 'string' ? col : 'rgba(0,0,0,.3)'; c.shadowBlur = px * 2; c.shadowOffsetX = AWAY; c.shadowOffsetY = 0; c.setTransform(m.a, m.b, m.c, m.d, m.e - AWAY, m.f); c.fillStyle = c.strokeStyle = '#000'; go(); };
export class Brush {
  constructor(c, scale) { this.c = c; this.s = scale; c.lineJoin = c.lineCap = 'round'; }
  path(d) { return typeof d === 'string' ? new Path2D(d) : d; }
  lin(x0, y0, x1, y1, ...st) { const g = this.c.createLinearGradient(x0, y0, x1, y1); st.forEach((s, i) => Array.isArray(s) ? g.addColorStop(s[0], s[1]) : g.addColorStop(i / (st.length - 1), s)); return g; }
  rad(x, y, r, ...st) { const g = this.c.createRadialGradient(x, y, 0, x, y, r); st.forEach((s, i) => Array.isArray(s) ? g.addColorStop(s[0], s[1]) : g.addColorStop(i / (st.length - 1), s)); return g; }
  fill(d, col, a = 1) { const c = this.c; c.save(); c.globalAlpha *= a; c.fillStyle = col; c.fill(this.path(d)); c.restore(); }
  soft(d, col, blur, a = 1, op) { const c = this.c; c.save(); c.globalAlpha *= a; if (op) c.globalCompositeOperation = op; if (!how.blur) { ghost(c, col, blur * this.s, () => c.fill(this.path(d))); c.restore(); return; } c.filter = `blur(${blur * this.s}px)`; c.fillStyle = col; c.fill(this.path(d)); c.restore(); }
  line(d, col, w, a = 1, blur = 0) { const c = this.c; c.save(); c.globalAlpha *= a; if (blur && !how.blur) { c.lineWidth = w; ghost(c, col, blur * this.s, () => c.stroke(this.path(d))); c.restore(); return; } if (blur) c.filter = `blur(${blur * this.s}px)`; c.strokeStyle = col; c.lineWidth = w; c.stroke(this.path(d)); c.restore(); }
  clip(d, fn) { const c = this.c; c.save(); c.clip(this.path(d)); fn(); c.restore(); }
  oval(x, y, rx, ry, rot = 0) { const p = new Path2D(); p.ellipse(x, y, rx, ry, rot, 0, TAU); return p; }
  // a line that swells and tapers, like a brush pen
  ink(pts, col, w0, w1 = 0, a = 1, wm = null) { const [p0, p1, p2] = pts, n = 14, L = [], R = []; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t, x = u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], y = u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1], dx = 2 * u * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]), dy = 2 * u * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1]), l = Math.hypot(dx, dy) || 1; const w = (wm == null ? w0 + (w1 - w0) * t : t < .5 ? w0 + (wm - w0) * Math.sin(t * Math.PI) : w1 + (wm - w1) * Math.sin(t * Math.PI)) / 2; L.push([x - dy / l * w, y + dx / l * w]); R.unshift([x + dy / l * w, y - dx / l * w]); }
    const c = this.c; c.save(); c.globalAlpha *= a; c.fillStyle = col; c.beginPath(); [...L, ...R].forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); c.fill(); c.restore(); }
}
